/**
 * SolarScan in-browser demo.
 *
 * Runs the real trained model — YOLOv8n-cls exported to ONNX — entirely in the
 * visitor's browser via onnxruntime-web. Nothing is uploaded anywhere and there
 * is no server to cold-start.
 *
 * Loaded lazily by site.js: the runtime (11.8 MB) and the model (5.5 MB) are
 * fetched only when someone actually asks for a prediction, so the page itself
 * stays ~250 KB.
 */
window.SolarScanDemo = (function () {
  'use strict';

  var MODEL_URL = 'assets/model/solarscan-yolov8n-cls.onnx';
  var ORT_URL = 'assets/vendor/ort.wasm.min.js';
  var IMGSZ = 224;
  var CONF_FLOOR = 0.5;   // same floor the deployed service uses

  // Index order is baked into the weights: verified alphabetical.
  var CLASSES = ['Bird-drop', 'Clean', 'Dusty', 'Electrical-damage', 'Physical-Damage', 'Snow-Covered'];
  var RECOMMENDATIONS = {
    'Bird-drop': 'Cleaning required',
    'Clean': 'No action needed',
    'Dusty': 'Cleaning required',
    'Electrical-damage': 'Technician inspection required',
    'Physical-Damage': 'Panel replacement required',
    'Snow-Covered': 'Remove snow',
  };

  var SAMPLES = [
    ['clean', 'Clean'], ['dusty', 'Dusty'], ['bird_drop', 'Bird-drop'],
    ['snow_covered', 'Snow-Covered'], ['electrical_damage', 'Electrical-damage'],
    ['physical_damage', 'Physical-Damage'],
  ];

  var session = null;
  var loading = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /** Load the ORT script once. */
  function loadOrt() {
    if (window.ort) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = ORT_URL;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Could not load the inference runtime.')); };
      document.head.appendChild(s);
    });
  }

  /** Create the inference session once, reused for every subsequent image. */
  function getSession(onStage) {
    if (session) return Promise.resolve(session);
    if (loading) return loading;

    loading = loadOrt().then(function () {
      onStage('Loading model…');
      // GitHub Pages cannot send the COOP/COEP headers that SharedArrayBuffer
      // needs, so pin to a single thread — the same wasm runs fine that way.
      window.ort.env.wasm.numThreads = 1;
      // Must be absolute: ORT dynamically imports the wasm glue module, and a
      // bare relative path is parsed as a module specifier and fails to resolve.
      window.ort.env.wasm.wasmPaths = new URL('assets/vendor/', document.baseURI).href;
      return window.ort.InferenceSession.create(MODEL_URL, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
    }).then(function (s) {
      session = s;
      return s;
    }).catch(function (e) {
      loading = null;              // allow a retry
      throw e;
    });

    return loading;
  }

  /**
   * Precompute filter taps for one axis of a triangle-filter resample.
   *
   * This is what PIL does inside `Image.resize(..., BILINEAR)` — and therefore
   * what torchvision's `T.Resize` did at training time. The key detail canvas
   * gets wrong is that when downscaling, the filter support widens by the
   * reduction factor so every source pixel contributes. `drawImage` samples far
   * more sparsely, which shifts confidences on borderline images.
   */
  function taps(inSize, outSize) {
    var scale = inSize / outSize;
    var fscale = Math.max(1, scale);      // widen support when shrinking
    var support = fscale;                 // triangle filter has support 1.0
    var out = [];
    for (var x = 0; x < outSize; x++) {
      var center = (x + 0.5) * scale;
      var lo = Math.max(0, Math.floor(center - support + 0.5));
      var hi = Math.min(inSize, Math.ceil(center + support + 0.5));
      var w = [];
      var sum = 0;
      for (var i = lo; i < hi; i++) {
        var t = Math.abs((i + 0.5 - center) / fscale);
        var v = t < 1 ? 1 - t : 0;        // triangle
        w.push(v);
        sum += v;
      }
      if (sum > 0) for (var k = 0; k < w.length; k++) w[k] /= sum;
      out.push({ lo: lo, w: w });
    }
    return out;
  }

  /**
   * Resize the shortest side to 224, centre-crop, scale to 0..1, emit NCHW —
   * the same pipeline used at training time.
   */
  function preprocess(img) {
    var w = img.naturalWidth || img.width;
    var h = img.naturalHeight || img.height;

    // Read the source at its natural size; no browser resampling involved.
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    var src = ctx.getImageData(0, 0, w, h).data;

    // Shortest edge -> 224, matching torchvision's Resize(int) behaviour.
    var rw, rh;
    if (w <= h) { rw = IMGSZ; rh = Math.round(h * IMGSZ / w); }
    else { rh = IMGSZ; rw = Math.round(w * IMGSZ / h); }

    // Horizontal pass: w x h -> rw x h, RGB only.
    var hz = taps(w, rw);
    var tmp = new Float32Array(rw * h * 3);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < rw; x++) {
        var t = hz[x], r = 0, g = 0, b = 0;
        for (var i = 0; i < t.w.length; i++) {
          var s = (y * w + t.lo + i) * 4, wt = t.w[i];
          r += src[s] * wt; g += src[s + 1] * wt; b += src[s + 2] * wt;
        }
        var d = (y * rw + x) * 3;
        tmp[d] = r; tmp[d + 1] = g; tmp[d + 2] = b;
      }
    }

    // Vertical pass, writing only the centre-cropped rows/cols straight into
    // the NCHW planes — no separate crop step needed.
    var vt = taps(h, rh);
    var offX = Math.floor((rw - IMGSZ) / 2);
    var offY = Math.floor((rh - IMGSZ) / 2);
    var n = IMGSZ * IMGSZ;
    var out = new Float32Array(3 * n);
    for (var oy = 0; oy < IMGSZ; oy++) {
      var tv = vt[oy + offY];
      for (var ox = 0; ox < IMGSZ; ox++) {
        var sx = ox + offX, rr = 0, gg = 0, bb = 0;
        for (var j = 0; j < tv.w.length; j++) {
          var si = ((tv.lo + j) * rw + sx) * 3, wv = tv.w[j];
          rr += tmp[si] * wv; gg += tmp[si + 1] * wv; bb += tmp[si + 2] * wv;
        }
        var o = oy * IMGSZ + ox;
        out[o] = rr / 255;
        out[n + o] = gg / 255;
        out[2 * n + o] = bb / 255;
      }
    }
    return new window.ort.Tensor('float32', out, [1, 3, IMGSZ, IMGSZ]);
  }

  function classify(img, onStage) {
    return getSession(onStage).then(function (s) {
      onStage('Running…');
      var feeds = {};
      feeds[s.inputNames[0]] = preprocess(img);
      return s.run(feeds);
    }).then(function (out) {
      var probs = out[Object.keys(out)[0]].data;
      var ranked = CLASSES.map(function (name, i) { return { name: name, p: probs[i] }; })
        .sort(function (a, b) { return b.p - a.p; });
      return ranked;
    });
  }

  /* ----------------------------------------------------------------- UI --- */

  function render(host) {
    host.innerHTML =
      '<div class="mt-9">' +
        '<p class="eyebrow mb-1.5">Try the model</p>' +
        '<p class="mb-4 max-w-measure text-sm leading-relaxed text-muted">' +
          'The trained model runs here in your browser — nothing is uploaded. ' +
          'Pick a sample or drop in your own photo of a solar panel.' +
        '</p>' +

        '<div class="grid gap-5 sm:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">' +
          '<div>' +
            // The label is already interactive because it wraps the input —
            // giving it its own role/tabindex nests two controls. The input
            // stays in the tab order and carries the accessible name.
            '<label class="ss-drop">' +
              '<input type="file" accept="image/*" class="sr-only" id="ss-file" ' +
                     'aria-label="Choose a solar panel image to classify">' +
              '<img id="ss-preview" alt="" hidden>' +
              '<span id="ss-drop-text">Drop an image, or click to choose</span>' +
            '</label>' +
            '<ul class="ss-samples" aria-label="Sample images">' +
              SAMPLES.map(function (s) {
                return '<li><button type="button" class="ss-sample" data-sample="' + s[0] + '" ' +
                  'title="' + esc(s[1]) + '" aria-label="Try the ' + esc(s[1]) + ' sample">' +
                  '<img src="assets/img/samples/' + s[0] + '.jpg" alt="" loading="lazy" width="70" height="70">' +
                  '</button></li>';
              }).join('') +
            '</ul>' +
          '</div>' +

          '<div id="ss-out" class="ss-out">' +
            '<p class="text-sm text-muted">Results will appear here.</p>' +
          '</div>' +
        '</div>' +

        '<p class="mt-4 font-mono text-[0.7rem] leading-relaxed text-muted/90">' +
          'Runs client-side, so image resizing uses the browser\'s canvas rather than the ' +
          'training library\'s. The predicted class matches the server model on every image ' +
          'tested; the confidence can differ by a point or two.' +
        '</p>' +
      '</div>';

    wire(host);
  }

  function wire(host) {
    var fileInput = host.querySelector('#ss-file');
    var drop = host.querySelector('.ss-drop');
    var preview = host.querySelector('#ss-preview');
    var dropText = host.querySelector('#ss-drop-text');
    var out = host.querySelector('#ss-out');

    function stage(msg) {
      out.innerHTML = '<p class="ss-stage"><span class="ss-spin" aria-hidden="true"></span>' +
        esc(msg) + '</p>';
    }

    function show(ranked) {
      var top = ranked[0];
      var unknown = top.p < CONF_FLOOR;
      var action = unknown
        ? 'Not clearly a solar panel — make sure the panel fills most of the frame.'
        : RECOMMENDATIONS[top.name];

      out.innerHTML =
        '<div class="ss-verdict' + (unknown ? ' is-unknown' : '') + '">' +
          '<p class="eyebrow mb-1">' + (unknown ? 'Below the 0.5 confidence floor' : 'Predicted condition') + '</p>' +
          '<p class="ss-verdict-name">' + esc(unknown ? 'Unknown' : top.name) + '</p>' +
          '<p class="ss-verdict-act">' + esc(action) + '</p>' +
        '</div>' +
        '<ul class="ss-bars">' +
          ranked.map(function (r) {
            return '<li>' +
              '<span class="ss-bar-l">' + esc(r.name) + '</span>' +
              '<span class="ss-bar-t"><span class="ss-bar-f" style="width:' +
                (r.p * 100).toFixed(1) + '%"></span></span>' +
              '<span class="ss-bar-v">' + (r.p * 100).toFixed(1) + '%</span>' +
            '</li>';
          }).join('') +
        '</ul>';
    }

    function run(img) {
      preview.src = img.src;
      preview.alt = 'The solar panel image being classified';
      preview.hidden = false;
      dropText.hidden = true;
      stage('Loading runtime…');
      classify(img, stage).then(show).catch(function (e) {
        out.innerHTML = '<p class="ss-err">' + esc(e.message || 'Something went wrong.') +
          ' <button type="button" class="underline" id="ss-retry">Try again</button></p>';
        var r = out.querySelector('#ss-retry');
        if (r) r.addEventListener('click', function () { run(img); });
      });
    }

    function fromFile(file) {
      if (!file || !/^image\//.test(file.type)) return;
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { run(img); };
      img.src = url;
    }

    fileInput.addEventListener('change', function (e) { fromFile(e.target.files[0]); });

    // No keydown handler needed: focus sits on the input, which opens the
    // picker on Enter/Space natively.
    ['dragenter', 'dragover'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('is-over'); });
    });
    drop.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files.length) fromFile(e.dataTransfer.files[0]);
    });

    host.querySelectorAll('.ss-sample').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var img = new Image();
        img.onload = function () { run(img); };
        img.src = 'assets/img/samples/' + btn.dataset.sample + '.jpg';
      });
    });
  }

  return { render: render };
})();
