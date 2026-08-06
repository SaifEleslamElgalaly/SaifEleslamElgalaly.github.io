/**
 * Saif Elgalaly — selected work.
 *
 * A projects-only showcase. No personal details live here by design: the CV
 * links to this page, not the other way round.
 *
 * Content is data at the top of the file so the markup stays structural. Every
 * figure is traceable to the project's own output; nothing is estimated.
 * No localStorage / sessionStorage is used anywhere.
 */
(function () {
  'use strict';

  /* ====================================================== content =========
   * ADDING REPO LINKS: each project has a `links` array. Add an entry like
   *   { label: 'Repository', href: 'https://github.com/…' }
   * and it renders on the card and in the dialog. Link to the specific repo or
   * notebook, not the profile root.
   * ====================================================================== */

  /* Sales figures below are read directly out of the workbook's `setup`
     worksheet — the values its five PivotCharts are plotted from. Monthly,
     category and year each independently total 1,064,624.75 EGP. */
  var EXCEL = {
    monthly: [['January', 91239], ['February', 81082.75], ['March', 130313.25],
              ['April', 96853], ['May', 60320.5], ['June', 114048.75],
              ['July', 53010.5], ['August', 61684.25], ['September', 61368],
              ['October', 110495.25], ['November', 72248], ['December', 131961.5]],
    category: [['Furniture', 531126.5], ['Technology', 491668.5], ['Office Supplies', 41829.75]],
    year: [['2022', 488776.75], ['2023', 340514], ['2024', 235334]],
    cities: [['Cairo', 133], ['Alexandria', 40], ['Tanta', 23], ['Port Said', 21],
             ['Giza', 20], ['Aswan', 19], ['Mansoura', 17], ['Luxor', 13], ['Suez', 13]],
    products: [['Laptop Pro 15"', 313110], ['Standing Desk', 290950], ['Corner Desk', 108430],
               ['Ergonomic Office Chair', 105480], ['External SSD 1TB', 63030]],
  };

  /* The cleaning steps documented inside the workbook itself. */
  var EXCEL_CLEANING = [
    'Found 5 duplicate rows with identical values across every column (SAL-0006, SAL-0013, ' +
    'SAL-0031, SAL-0056, SAL-0081) — removed duplicates to keep only unique records.',
    'Found inconsistent capitalisation in the Category column ("furniture" instead of ' +
    '"Furniture" on row 16) — capitalised each word for consistency.',
    'Found null TotalAmount values on rows that had valid Quantity, UnitPrice and Discount — ' +
    'built a calculated column in Power Query, ' +
    'if [TotalAmount] = null then [Quantity] * [UnitPrice] * (1 - [Discount]) else [TotalAmount], ' +
    'then replaced the original column with it.',
    'SAL-0119 had a Date/Time format mismatch that made it appear as (blank) in the ' +
    'PivotTable — removed the row from Fact_Sales in Power Query.',
  ];

  var PROJECTS = [
    {
      id: 'solarscan',
      flag: 'Graduation project',
      name: 'SolarScan',
      tagline: 'Smart Mobile AI Solar Panel Inspection System',
      metrics: [
        { v: '0.91', l: 'weighted accuracy' },
        { v: '0.86', l: 'macro-F1' },
      ],
      metricNote: 'Faster R-CNN with ResNet-50 FPN — benchmark result',
      problem:
        'Solar panels lose output when they are soiled or damaged, but inspection is still ' +
        'done by hand — periodic site visits that are slow, costly and hard to scale across ' +
        'a large farm.',
      data:
        '930 curated RGB images across six panel-condition classes — Bird-drop, Clean, Dusty, ' +
        'Electrical-damage, Physical-Damage and Snow-Covered — split 726 train / 204 ' +
        'validation, with a 3.65:1 class imbalance.',
      approach:
        'Led a five-member team and owned the whole ML pipeline: dataset preparation, ' +
        'annotation, training, benchmarking and evaluation across three architectures — ' +
        'YOLOv8n-cls, ResNet-50, and Faster R-CNN with a ResNet-50 FPN backbone.',
      result:
        'Faster R-CNN reached 0.91 weighted accuracy and 0.86 macro-F1. YOLOv8n-cls was the ' +
        'model deployed — 91.67% top-1 on validation — because it performed best on real ' +
        'smartphone photos and was far simpler to serve. It runs behind FastAPI with a Flutter ' +
        'app and a PHP/MySQL backend, returning a class, a confidence score and a maintenance ' +
        'recommendation, with an analytics dashboard, anomaly alerts and CSV reporting.',
      stack: ['PyTorch', 'Faster R-CNN', 'YOLOv8', 'ResNet-50', 'FastAPI', 'Flutter', 'PHP / MySQL'],
      // Runs the exported model in the visitor's browser. demo.js and its ~17 MB
      // of runtime + weights load only when someone asks for a prediction.
      demo: true,
      cover: { src: 'solarscan-predictions-cover', w: 520, h: 1040,
               alt: 'Solar panel photographs labelled by the model with its predicted class and confidence score.' },
      links: [
        { label: 'Repository', href: 'https://github.com/SaifEleslamElgalaly/solarscan' },
        { label: 'Kaggle notebook — leakage audit', href: 'https://www.kaggle.com/code/saifeleslamelgalaly/solarscan-benchmarking-three-architectures' },
        // Separate earlier exploration of the same problem, on a different
        // dataset — kept as a link here rather than its own card so it
        // supports the SolarScan story instead of competing with it.
        { label: 'Earlier take — dust detection with InceptionV3', href: 'https://www.kaggle.com/code/saifeleslamelgalaly/dust-detection-on-solar-panel-using-inceptionv3' },
        { label: 'Model on Hugging Face', href: 'https://huggingface.co/saifElgalaly/solarscan-yolov8n-cls' },
        { label: 'Defense presentation (PPTX, 4.0 MB)', href: 'assets/files/solarscan-defense-presentation.pptx' },
      ],
      /* Live demo. Once the Hugging Face Space is published, set this to its
         embed URL (https://<user>-<space>.hf.space) and the case study renders
         the working model inline. Loaded lazily, so it costs nothing until the
         dialog is opened. */
      embed: null,
      embedLabel: 'Try the model — upload a solar panel photo',
      figures: [
        { src: 'solarscan-confusion-matrix', ext: 'png', w: 1400, h: 1050,
          cap: 'Validation confusion matrix across the six classes (n = 204).',
          alt: 'Six-by-six confusion matrix showing a strong diagonal, with the main confusion between Clean and Dusty.' },
        { src: 'solarscan-predictions', ext: 'jpg', w: 896, h: 896,
          cap: 'Model predictions on held-out validation images, with confidences.',
          alt: 'Sixteen solar panel photographs, each labelled with a predicted condition class and a confidence value.' },
        { src: 'solarscan-training-samples', ext: 'jpg', w: 896, h: 896,
          cap: 'A training batch — the visual range the model had to cope with.',
          alt: 'Grid of solar panel training images in varied lighting, angles and soiling conditions.' },
        { src: 'solarscan-dashboard', ext: 'jpg', w: 1600, h: 796,
          cap: 'Admin dashboard: per-class counts and fleet condition, read from the scan database.',
          alt: 'Dark analytics dashboard showing counts per defect class and a bar chart of detections.' },
        { src: 'solarscan-mobile-history', ext: 'jpg', w: 540, h: 1170,
          cap: 'Scan history in the Flutter app.',
          alt: 'Mobile phone screen listing previous panel scans with their classification and date.' },
        { src: 'solarscan-mobile-login', ext: 'jpg', w: 540, h: 1170,
          cap: 'Technician sign-in.',
          alt: 'Mobile phone login screen for the SolarScan app.' },
        { src: 'solarscan-dataflow', ext: 'png', w: 1600, h: 640,
          cap: 'End-to-end data flow, capture through to dashboard.',
          alt: 'Architecture diagram tracing an image from the mobile app through the API and model to the database.' },
        { src: 'solarscan-erd', ext: 'png', w: 1600, h: 626,
          cap: 'Database schema.',
          alt: 'Entity relationship diagram of the SolarScan MySQL database.' },
      ],
      video: {
        src: 'assets/files/solarscan-demo.mp4',
        poster: 'assets/img/solarscan-demo-poster.jpg',
        cap: 'End-to-end demo: capture a panel photo, classify it, log it to the dashboard.',
      },
      caveat:
        'The 91.67% is a validation figure on a split that leaked. The original code shuffled ' +
        'filenames and cut at 80%, but the dataset holds duplicate images under different ' +
        'names, so copies landed on both sides and the model was scored on pictures it had ' +
        'memorised — the team documented 35.8% train/val overlap and no held-out test set. ' +
        'So I re-ran it properly: hashing every file found 91 redundant copies across 869 ' +
        'images (10.5%), two of them carrying two different labels. Splitting on content hash ' +
        'instead of filename makes leakage impossible, and retraining on that clean split ' +
        'gives 85.5% top-1 and 0.83 macro-F1. That lower number is the honest one. The whole ' +
        'audit is reproducible in the Kaggle notebook below.',
    },

    {
      id: 'powerbi',
      name: 'Sales Performance Dashboard',
      tagline: 'Power BI — star schema and DAX measures',
      metrics: [{ v: '5', l: 'DAX measures' }],
      metricNote: 'Total Sales · Orders · Customers · Quantity · Average Order Value',
      problem:
        'Sales performance was spread across raw order data with no single place to compare ' +
        'it by time, geography, category or customer segment.',
      data:
        'Order data modelled as a calendar dimension and a sales fact table, with the measures ' +
        'kept in their own dedicated table.',
      approach:
        'Built the model in Power BI and wrote DAX measures for the five headline KPIs, then ' +
        'wired slicers so the whole page filters interactively.',
      result:
        'A single Sales Performance Dashboard page carrying nine visuals — clustered bar, line, ' +
        'area, pie, funnel, a KPI card and two slicers — sliceable by category, city, product, ' +
        'segment and year.',
      stack: ['Power BI', 'DAX', 'Star schema', 'Data modelling'],
      links: [
        { label: 'Repository', href: 'https://github.com/SaifEleslamElgalaly/sales-performance-powerbi' },
        { label: 'Power BI file (PBIX, 100 KB)', href: 'assets/files/sales-performance-dashboard.pbix' },
      ],
      /* PUBLISHING THE LIVE REPORT: in Power BI Service open the report and choose
         File → Embed report → Publish to web (public). Paste the src URL it gives
         you here and the card renders it as a live interactive report.
         Note it makes the report and its underlying data public to anyone. */
      embed: null,
      model: {
        tables: ['Dim_Calendar', 'Fact_System Order', 'Key Measures'],
        measures: ['Total Sales', 'Total Orders', 'Total Customers', 'Total Quantity', 'Average Order Value'],
        dims: ['Category', 'City', 'Product', 'Segment', 'Year'],
        visuals: ['Clustered bar', 'Line', 'Area', 'Pie', 'Funnel', 'KPI card', '2 slicers', 'Text box'],
      },
      note: 'Publish-to-web URL to be added — see README.',
    },

    {
      id: 'excel',
      name: 'Sales Analytics Dashboard',
      tagline: 'Excel Power Pivot — star schema and time intelligence',
      metrics: [{ v: '1.06M', l: 'EGP revenue analysed' }],
      metricNote: 'Across 299 orders, 3 categories and 9 cities',
      problem:
        'Transactional sales data arrived messy — duplicates, missing totals, inconsistent ' +
        'capitalisation and a broken date — and had to become something a manager could read.',
      data:
        'Transactional sales data modelled in Power Pivot as a Fact_Sales table related to a ' +
        'Dim_Calendar date dimension, carrying product, customer, category and city attributes.',
      approach:
        'Audited the raw data and documented every fix, then cleaned it in Power Query — ' +
        'de-duplicating, rebuilding null totals from Quantity × UnitPrice × (1 − Discount), ' +
        'normalising category casing and dropping a malformed date row — before writing DAX ' +
        'measures for revenue, profitability and time intelligence.',
      result:
        'An interactive dashboard of five PivotCharts driven by four slicers, covering ' +
        '1,064,624.75 EGP of revenue across 299 orders — by month, category, year, city and ' +
        'top products.',
      stack: ['Excel', 'Power Pivot', 'Power Query', 'DAX', 'Star schema'],
      links: [
        { label: 'Repository', href: 'https://github.com/SaifEleslamElgalaly/sales-analytics-excel' },
        { label: 'Workbook (XLSX, 456 KB)', href: 'assets/files/sales-analytics-dashboard.xlsx' },
      ],
      charts: true,
    },

    {
      id: 'food101',
      // `tier: 'early'` drops a project below the "Earlier work" divider.
      // Strong work, but from March 2025 — framed as such rather than mixed in.
      tier: 'early',
      name: 'Food-101 Image Classification',
      tagline: 'Fine-tuned CNNs on a deliberately hard dataset',
      metrics: [{ v: '73.9%', l: 'validation accuracy' }],
      metricNote: 'InceptionV3, 101 classes — best epoch',
      problem:
        'Food-101 is a standard stress test for image classification: 101 classes, and ' +
        'photographs that vary wildly in lighting, plating and angle. Random guessing ' +
        'scores under 1%.',
      data:
        'The full Food-101 dataset — 68,175 training images and 7,575 validation across all ' +
        '101 categories, with 25,250 held back as a test set.',
      approach:
        'Transfer learning from InceptionV3 at 299×299, then progressive fine-tuning in ' +
        'several stages, with an augmentation and preprocessing pipeline for robustness. ' +
        'Classical baselines — SVM, KNN, random forest, XGBoost and naive Bayes on ' +
        'PCA-reduced features — were trained first for comparison.',
      result:
        'Validation accuracy climbed across the fine-tuning stages to 73.9%, against a ' +
        '1% random baseline on 101 classes.',
      stack: ['Python', 'TensorFlow / Keras', 'InceptionV3', 'Transfer learning', 'scikit-learn'],
      links: [
        { label: 'Repository', href: 'https://github.com/SaifEleslamElgalaly/food-101-classification' },
        { label: 'Kaggle notebook', href: 'https://www.kaggle.com/code/saifeleslamelgalaly/food-101-classification' },
      ],
    },
  ];

  var COMPETITIONS = [
    {
      name: 'EVER Autonomous Cars Competition',
      role: 'Participant · Cairo, Egypt',
      when: 'Sep 2024 – Oct 2024',
      points: [
        'Developed perception modules using LiDAR and computer vision to improve vehicle autonomy.',
        'Applied robotics frameworks and navigation algorithms to improve real-time system performance.',
      ],
    },
    {
      name: 'ICMTC 2024 — 8th International Competition of the Military Technical College',
      role: 'Team member — Brainiacs · Cairo, Egypt',
      when: 'Jul 2024 – Aug 2024',
      points: [
        'Engineered an autonomous drone navigation system integrating control algorithms and sensor data.',
        'Collaborated with a multidisciplinary team on complex UAV operational challenges.',
      ],
    },
  ];

  /* Real SolarScan validation confusion matrix. Rows = predicted, columns =
     actual, in the model's alphabetical class order. Column totals match the
     published per-class validation counts and the diagonal sums to 187/204. */
  var CM_LABELS = ['Bird-drop', 'Clean', 'Dusty', 'Electrical-damage', 'Physical-Damage', 'Snow-Covered'];
  var CM = [
    [67, 0, 2, 1, 1, 1],
    [0, 37, 5, 0, 0, 1],
    [0, 2, 31, 0, 1, 2],
    [0, 0, 0, 20, 1, 0],
    [0, 0, 0, 0, 11, 0],
    [0, 0, 0, 0, 0, 21],
  ];

  /* ======================================================= helpers ======== */

  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  function el(tag, className, html) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var fmt = function (n) { return n.toLocaleString('en-US'); };

  /** Compact axis labels: 1.06M / 131K / 299. */
  function compact(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.00$/, '') + 'M';
    if (n >= 1e3) return Math.round(n / 1e3) + 'K';
    return String(Math.round(n));
  }

  /** Round an axis maximum up to a clean number. */
  function niceMax(v) {
    var mag = Math.pow(10, Math.floor(Math.log10(v)));
    return Math.ceil(v / (mag / 2)) * (mag / 2);
  }

  function picture(fig, cls, eager) {
    return (
      '<picture>' +
      '<source type="image/webp" srcset="assets/img/' + fig.src + '.webp">' +
      '<img src="assets/img/' + fig.src + '.' + (fig.ext || 'jpg') + '" alt="' + esc(fig.alt) + '"' +
      ' width="' + fig.w + '" height="' + fig.h + '"' +
      ' loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async" class="' + cls + '">' +
      '</picture>'
    );
  }

  function externalLink(href) {
    return /^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : '';
  }

  /* ========================================================= charts =======
   * Inline SVG, no library. Single-series magnitude/trend data, so the colour
   * job is sequential — one hue (--chart-mark), no legend, and labels applied
   * selectively rather than on every mark. Bars cap at 24px with a 4px rounded
   * data-end that stays square at the baseline.
   * ===================================================================== */

  var MARK_CAP = 24;   // max bar thickness
  var END_R = 4;       // rounded data-end radius

  /** Rounded only on the data-end; square where it meets the baseline. */
  function colPath(x, y, w, h) {
    var r = Math.min(END_R, w / 2, h);
    return 'M' + x + ',' + (y + h) + 'V' + (y + r) +
           'a' + r + ',' + r + ' 0 0 1 ' + r + ',' + -r +
           'h' + (w - 2 * r) +
           'a' + r + ',' + r + ' 0 0 1 ' + r + ',' + r +
           'V' + (y + h) + 'Z';
  }

  function barPath(x, y, w, h) {
    var r = Math.min(END_R, h / 2, w);
    return 'M' + x + ',' + y + 'H' + (x + w - r) +
           'a' + r + ',' + r + ' 0 0 1 ' + r + ',' + r +
           'v' + (h - 2 * r) +
           'a' + r + ',' + r + ' 0 0 1 ' + -r + ',' + r +
           'H' + x + 'Z';
  }

  /** Vertical columns — used for the time series (month, year).
   *  The viewBox is sized near the slot's real width so 1 unit ≈ 1 CSS px:
   *  that keeps label type legible and the 24px bar cap honest after scaling. */
  function columnChart(rows, opts) {
    var W = opts.w || 640, H = opts.h || 240, padL = 46, padR = 8, padT = 18, padB = 30;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var max = niceMax(Math.max.apply(null, rows.map(function (r) { return r[1]; })));
    var band = plotW / rows.length;
    var bw = Math.min(MARK_CAP, band - 8);
    var peak = rows.reduce(function (a, b) { return b[1] > a[1] ? b : a; });

    var ticks = [0, max / 2, max].map(function (t) {
      var y = padT + plotH - (t / max) * plotH;
      return '<line class="cx-grid" x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '"/>' +
             '<text class="cx-tick" x="' + (padL - 8) + '" y="' + (y + 3.5) + '" text-anchor="end">' + compact(t) + '</text>';
    }).join('');

    var marks = rows.map(function (r, i) {
      var h = Math.max(1, (r[1] / max) * plotH);
      var x = padL + i * band + (band - bw) / 2;
      var y = padT + plotH - h;
      var isPeak = r === peak;
      return '<path class="cx-mark' + (isPeak ? ' cx-peak' : '') + '" d="' + colPath(x, y, bw, h) + '"' +
             ' tabindex="0" role="img" aria-label="' + esc(r[0]) + ': ' + fmt(r[1]) + ' ' + esc(opts.unit) + '"' +
             ' data-label="' + esc(r[0]) + '" data-value="' + fmt(r[1]) + ' ' + esc(opts.unit) + '"/>';
    }).join('');

    // Label only the peak — a value on every column is unreadable.
    var px = padL + rows.indexOf(peak) * band + band / 2;
    var py = padT + plotH - (peak[1] / max) * plotH - 6;
    var peakLabel = '<text class="cx-value" x="' + px + '" y="' + py + '" text-anchor="middle">' + compact(peak[1]) + '</text>';

    var xLabels = rows.map(function (r, i) {
      if (rows.length > 6 && i % 2 !== 0) return '';   // thin out crowded axes
      // Abbreviate long names (month → Jan) but never truncate a year.
      var lab = String(r[0]);
      if (lab.length > 5 && !/^\d+$/.test(lab)) lab = lab.slice(0, 3);
      return '<text class="cx-tick" x="' + (padL + i * band + band / 2) + '" y="' + (H - 10) +
             '" text-anchor="middle">' + esc(lab) + '</text>';
    }).join('');

    return '<svg class="cx" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.alt) + '">' +
           ticks + marks + peakLabel + xLabels +
           '<line class="cx-axis" x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '"/>' +
           '</svg>';
  }

  /** Horizontal bars — used where the category names are long or numerous. */
  function barChart(rows, opts) {
    var W = opts.w || 640, rowH = 30, padL = opts.padL || 148, padR = 58, padT = 6;
    var H = padT + rows.length * rowH + 6;
    var plotW = W - padL - padR;
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var bh = Math.min(MARK_CAP - 6, rowH - 10);

    var marks = rows.map(function (r, i) {
      var w = Math.max(2, (r[1] / max) * plotW);
      var y = padT + i * rowH + (rowH - bh) / 2;
      return '<path class="cx-mark' + (i === 0 ? ' cx-peak' : '') + '" d="' + barPath(padL, y, w, bh) + '"' +
             ' tabindex="0" role="img" aria-label="' + esc(r[0]) + ': ' + fmt(r[1]) + ' ' + esc(opts.unit) + '"' +
             ' data-label="' + esc(r[0]) + '" data-value="' + fmt(r[1]) + ' ' + esc(opts.unit) + '"/>' +
             '<text class="cx-cat" x="' + (padL - 10) + '" y="' + (y + bh / 2 + 3.5) + '" text-anchor="end">' + esc(r[0]) + '</text>' +
             '<text class="cx-value" x="' + (padL + w + 8) + '" y="' + (y + bh / 2 + 3.5) + '">' + compact(r[1]) + '</text>';
    }).join('');

    return '<svg class="cx" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.alt) + '">' +
           marks + '</svg>';
  }

  /** Chart + caption + a collapsible table so the values are never colour-gated. */
  function figure(title, rows, opts, kind) {
    var svg = kind === 'col' ? columnChart(rows, opts) : barChart(rows, opts);
    return (
      '<figure class="cx-fig">' +
        '<figcaption class="mb-3"><span class="eyebrow block">' + esc(title) + '</span></figcaption>' +
        svg +
        '<details class="mt-2">' +
          '<summary class="cursor-pointer font-mono text-[0.7rem] text-muted transition hover:text-accent">table</summary>' +
          '<table class="cx-table"><thead><tr><th scope="col">' + esc(opts.cat) + '</th>' +
          '<th scope="col">' + esc(opts.unit) + '</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + fmt(r[1]) + '</td></tr>';
          }).join('') +
          '</tbody></table>' +
        '</details>' +
      '</figure>'
    );
  }

  var EGP = { unit: 'EGP', cat: 'Period' };

  function excelCardChart() {
    // Narrower viewBox: the card slot is ~340px, so this renders about 1:1.
    return figure('Revenue by month · EGP', EXCEL.monthly,
      { unit: 'EGP', cat: 'Month', w: 340, h: 210,
        alt: 'Column chart of monthly revenue; December is the highest month at about 132,000 EGP.' }, 'col');
  }

  function excelAllCharts() {
    return (
      '<div class="mt-8 grid gap-8">' +
        figure('Revenue by month · EGP', EXCEL.monthly,
          { unit: 'EGP', cat: 'Month', alt: 'Column chart of monthly revenue across twelve months.' }, 'col') +
        figure('Revenue by year · EGP', EXCEL.year,
          { unit: 'EGP', cat: 'Year', alt: 'Column chart of revenue by year, declining from 2022 to 2024.' }, 'col') +
        figure('Revenue by category · EGP', EXCEL.category,
          { unit: 'EGP', cat: 'Category', alt: 'Bar chart of revenue by category; Furniture and Technology dominate.' }, 'bar') +
        figure('Orders by city', EXCEL.cities,
          { unit: 'orders', cat: 'City', alt: 'Bar chart of order counts by city; Cairo leads with 133 orders.' }, 'bar') +
        figure('Top 5 products by revenue · EGP', EXCEL.products,
          { unit: 'EGP', cat: 'Product', alt: 'Bar chart of the top five products by revenue.' }, 'bar') +
      '</div>'
    );
  }

  /* ======================================================== render ======== */

  function metricBlock(p, big) {
    var size = big ? 'text-metric' : 'text-4xl';
    return (
      '<div class="flex flex-wrap items-end gap-x-8 gap-y-3">' +
        p.metrics.map(function (m) {
          return (
            '<div>' +
              '<div class="font-display ' + size + ' font-bold leading-none tracking-tight text-accent">' + esc(m.v) + '</div>' +
              '<div class="eyebrow mt-2">' + esc(m.l) + '</div>' +
            '</div>'
          );
        }).join('') +
      '</div>' +
      (p.metricNote ? '<p class="mt-3 font-mono text-[0.72rem] leading-relaxed text-muted">' + esc(p.metricNote) + '</p>' : '')
    );
  }

  function pdarRow(label, text) {
    return (
      '<div class="grid gap-1 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-4">' +
        '<dt class="eyebrow sm:pt-1">' + label + '</dt>' +
        '<dd class="text-sm leading-relaxed text-muted">' + esc(text) + '</dd>' +
      '</div>'
    );
  }

  function renderProjects() {
    var host = $('#project-grid');
    var earlyStarted = false;

    PROJECTS.forEach(function (p, i) {
      // Competitions, then a divider, sit between the current work and the
      // early projects — so the page's weakest cards are framed, not buried.
      if (p.tier === 'early' && !earlyStarted) {
        earlyStarted = true;
        host.appendChild(competitionsCard());
        var divider = el('div', 'reveal mt-6 lg:col-span-2');
        divider.innerHTML =
          '<div class="flex items-center gap-4 border-t border-line pt-6">' +
            '<span class="eyebrow">Earlier work</span>' +
            '<span class="text-sm text-muted">An earlier project, kept for the record.</span>' +
          '</div>';
        host.appendChild(divider);
      }

      var featured = i === 0;
      var wide = featured || p.charts;
      var card = el('article',
        'reveal group flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition ' +
        'duration-200 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[var(--shadow)] ' +
        (wide ? 'lg:col-span-2' : ''));
      card.style.transitionDelay = Math.min(i, 4) * 60 + 'ms';

      var head =
        '<div class="flex flex-wrap items-center gap-3">' +
          '<span class="font-mono text-xs text-muted">' + String(i + 1).padStart(2, '0') + '</span>' +
          (p.flag ? '<span class="rounded-full border border-accent/40 bg-[var(--accent-soft)] px-2.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-wider text-accent">' + esc(p.flag) + '</span>' : '') +
        '</div>' +
        '<h3 class="mt-3 font-display text-title font-bold">' + esc(p.name) + '</h3>' +
        '<p class="mt-1.5 text-sm text-muted">' + esc(p.tagline) + '</p>';

      var body =
        '<div class="mt-7">' + metricBlock(p, featured) + '</div>' +
        '<dl class="mt-7 space-y-3.5">' +
          pdarRow('Problem', p.problem) +
          pdarRow('Data', p.data) +
          pdarRow('Approach', p.approach) +
          pdarRow('Result', p.result) +
        '</dl>' +
        '<ul class="mt-6 flex flex-wrap gap-1.5">' +
          p.stack.map(function (s) {
            return '<li class="rounded border border-line px-2 py-0.5 font-mono text-[0.68rem] text-muted">' + esc(s) + '</li>';
          }).join('') +
        '</ul>';

      var hasDetail = !!(p.figures || p.video || p.caveat || p.charts || p.model);
      var actions =
        '<div class="mt-7 flex flex-wrap items-center gap-2.5">' +
          (hasDetail
            ? '<button type="button" data-open="' + p.id + '" class="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-bg transition hover:opacity-90">Case study</button>'
            : '') +
          p.links.map(function (l) {
            return '<a href="' + l.href + '"' + externalLink(l.href) +
              ' class="rounded-md border border-line px-4 py-2 text-sm transition hover:border-accent hover:text-accent">' + esc(l.label) + '</a>';
          }).join('') +
        '</div>';
      // `note` is a maintenance marker, deliberately not rendered — a live CV
      // link should never show the reader a to-do list. See README.md.

      if (featured && p.cover) {
        card.innerHTML =
          '<div class="grid gap-0 lg:grid-cols-[minmax(0,1fr)_20rem]">' +
            '<div class="order-2 p-6 sm:p-8 lg:order-1">' + head + body + actions + '</div>' +
            '<div class="order-1 border-b border-line bg-raised lg:order-2 lg:border-b-0 lg:border-l">' +
              // Anchor left: each tile's class label starts at its left edge, so a
              // centred crop would clip exactly the thing the image is here to show.
              picture(p.cover, 'h-60 w-full object-cover object-left-top sm:h-80 lg:h-full', true) +
            '</div>' +
          '</div>';
      } else if (p.charts) {
        // The Excel card leads with a chart drawn from the workbook's own figures.
        card.innerHTML =
          '<div class="grid gap-0 lg:grid-cols-[minmax(0,1fr)_22rem]">' +
            '<div class="p-6 sm:p-8">' + head + body + actions + '</div>' +
            '<div class="flex flex-col justify-center border-t border-line bg-raised p-6 lg:border-l lg:border-t-0">' +
              excelCardChart() +
            '</div>' +
          '</div>';
      } else {
        card.innerHTML = '<div class="flex h-full flex-col p-6 sm:p-8">' + head + body +
          '<div class="mt-auto">' + actions + '</div></div>';
      }

      host.appendChild(card);
    });

    // Only if the early-work divider never fired — otherwise Competitions has
    // already been placed above it.
    if (!earlyStarted) host.appendChild(competitionsCard());
  }

  /** Competitions: one compact combined card. Unnumbered — it isn't a project
   *  slot, and numbering it would collide with the early-work cards after it. */
  function competitionsCard() {
    var comp = el('article', 'reveal rounded-lg border border-line bg-surface p-6 sm:p-8 lg:col-span-2');
    comp.innerHTML =
      '<div class="flex flex-wrap items-center gap-3">' +
        '<span class="eyebrow">Competitions</span>' +
      '</div>' +
      '<div class="mt-6 grid gap-8 md:grid-cols-2">' +
        COMPETITIONS.map(function (c) {
          return (
            '<div>' +
              '<h3 class="font-display text-lg font-bold leading-snug">' + esc(c.name) + '</h3>' +
              '<p class="mt-1.5 text-sm text-muted">' + esc(c.role) + '</p>' +
              '<p class="mt-0.5 font-mono text-xs text-muted">' + esc(c.when) + '</p>' +
              '<ul class="mt-3.5 space-y-2">' +
                c.points.map(function (t) {
                  return '<li class="flex gap-2.5 text-sm leading-relaxed text-muted">' +
                    '<span aria-hidden="true" class="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-accent"></span>' +
                    esc(t) + '</li>';
                }).join('') +
              '</ul>' +
            '</div>'
          );
        }).join('') +
      '</div>';
    return comp;
  }

  /* ============================================== confusion matrix ======== */

  function renderMatrix() {
    var host = $('#confusion-matrix');
    if (!host) return;

    var max = 0;
    CM.forEach(function (row) { row.forEach(function (n) { if (n > max) max = n; }); });

    // The grid is one image to assistive tech (role="img" is a leaf role, so its
    // children must not be interactive). Cells carry a title for pointer users;
    // the full data is exposed in the sr-only table built below.
    CM.forEach(function (row, r) {
      row.forEach(function (n, c) {
        var cell = el('div', 'cm-cell');
        cell.style.setProperty('--v', n === 0 ? 0 : Math.pow(n / max, 0.45).toFixed(3));
        cell.style.setProperty('--i', r * 6 + c);
        cell.dataset.n = n;
        if (r === c) cell.dataset.hit = '1';
        cell.textContent = n === 0 ? '' : n;
        cell.setAttribute('aria-hidden', 'true');
        if (n > 0) {
          cell.title = n + (n === 1 ? ' image' : ' images') + ' of actual ' + CM_LABELS[c] +
            ' predicted as ' + CM_LABELS[r] + (r === c ? ' — correct' : '');
        }
        host.appendChild(cell);
      });
    });

    // Screen-reader equivalent. Must sit in a block wrapper — `sr-only` clips via
    // width:1px + overflow:hidden, and an auto-layout <table> ignores both, which
    // would push the page into horizontal overflow.
    var srWrap = el('div', 'sr-only');
    var table = el('table');
    table.innerHTML =
      '<caption>SolarScan validation confusion matrix. Rows are the predicted class, ' +
      'columns the actual class. 187 of 204 images correct.</caption>' +
      '<thead><tr><th scope="col">Predicted \\ actual</th>' +
      CM_LABELS.map(function (l) { return '<th scope="col">' + l + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      CM.map(function (row, r) {
        return '<tr><th scope="row">' + CM_LABELS[r] + '</th>' +
          row.map(function (n) { return '<td>' + n + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody>';
    srWrap.appendChild(table);
    host.parentNode.insertBefore(srWrap, host.nextSibling);

    var toggle = $('#cm-toggle');
    toggle.addEventListener('click', function () {
      var on = host.classList.toggle('cm-show');
      toggle.textContent = on ? 'hide counts' : 'show counts';
    });
  }

  /* ========================================================= dialog ======== */

  var dialog, lastFocus;

  function openProject(id) {
    var p = PROJECTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;

    $('#dialog-eyebrow').textContent = p.flag || 'Project';
    $('#dialog-title').textContent = p.name;

    var html =
      '<p class="max-w-measure text-muted">' + esc(p.tagline) + '</p>' +
      '<div class="mt-7 rounded-lg border border-line bg-raised p-5">' + metricBlock(p, false) + '</div>' +
      '<dl class="mt-8 space-y-4">' +
        pdarRow('Problem', p.problem) +
        pdarRow('Data', p.data) +
        pdarRow('Approach', p.approach) +
        pdarRow('Result', p.result) +
      '</dl>';

    if (p.caveat) {
      html +=
        '<div class="mt-8 rounded-lg border-l-2 border-accent bg-[var(--accent-soft)] px-5 py-4">' +
          '<p class="eyebrow mb-1.5 text-accent">How to read these numbers</p>' +
          '<p class="text-sm leading-relaxed text-muted">' + esc(p.caveat) + '</p>' +
        '</div>';
    }

    // Excel: the workbook's five PivotCharts, redrawn from its own values.
    if (p.charts) {
      html += '<p class="mt-9 text-sm text-muted">' +
        'The workbook\'s five PivotCharts, drawn here from the figures in its own data model.</p>' +
        excelAllCharts() +
        '<div class="mt-9"><p class="eyebrow mb-3">Cleaning log — documented in the workbook</p>' +
        '<ul class="space-y-2.5">' +
          EXCEL_CLEANING.map(function (t) {
            return '<li class="flex gap-2.5 text-sm leading-relaxed text-muted">' +
              '<span aria-hidden="true" class="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-accent"></span>' +
              esc(t) + '</li>';
          }).join('') +
        '</ul></div>';
    }

    // In-browser model demo. The container is injected now; demo.js is fetched
    // on first open and renders into it.
    if (p.demo) html += '<div id="solarscan-demo"></div>';

    // A live embed, if one has been published for this project (Hugging Face
    // Space, Power BI publish-to-web, …). Lazy so it costs nothing until opened.
    if (p.embed) {
      html +=
        '<div class="mt-9">' +
          (p.embedLabel ? '<p class="eyebrow mb-3">' + esc(p.embedLabel) + '</p>' : '') +
          '<div class="aspect-[16/10] w-full overflow-hidden rounded-lg border border-line">' +
            '<iframe src="' + p.embed + '" class="h-full w-full" loading="lazy" frameborder="0" ' +
            'allowfullscreen title="' + esc(p.name) + ' — live demo"></iframe>' +
          '</div>' +
        '</div>';
    }

    // Power BI: the verified model behind the report.
    if (p.model) {
      html += '<div class="mt-9 grid gap-5 sm:grid-cols-2">' +
        [['Model tables', p.model.tables], ['DAX measures', p.model.measures],
         ['Slice by', p.model.dims], ['Visuals on the page', p.model.visuals]]
          .map(function (pair) {
            return '<div class="rounded-lg border border-line bg-raised p-4">' +
              '<p class="eyebrow mb-2.5">' + pair[0] + '</p>' +
              '<ul class="flex flex-wrap gap-1.5">' +
                pair[1].map(function (t) {
                  return '<li class="rounded border border-line px-2 py-0.5 font-mono text-[0.68rem] text-muted">' + esc(t) + '</li>';
                }).join('') +
              '</ul></div>';
          }).join('') +
        '</div>';
    }

    if (p.video) {
      // preload="none" — the 4 MB file is only fetched on an explicit play.
      html +=
        '<figure class="mt-9">' +
          '<video class="w-full rounded-lg border border-line" controls preload="none" ' +
            'poster="' + p.video.poster + '">' +
            '<source src="' + p.video.src + '" type="video/mp4">' +
            'Your browser cannot play this video. ' +
            '<a class="underline" href="' + p.video.src + '">Download it instead</a>.' +
          '</video>' +
          '<figcaption class="mt-2.5 text-xs text-muted">' + esc(p.video.cap) + '</figcaption>' +
        '</figure>';
    }

    if (p.figures) {
      html +=
        '<div class="mt-9 grid gap-6 sm:grid-cols-2">' +
          p.figures.map(function (f) {
            return (
              '<figure class="' + (f.w > 1000 ? 'sm:col-span-2' : '') + '">' +
                picture(f, 'w-full rounded-lg border border-line bg-raised') +
                '<figcaption class="mt-2.5 text-xs leading-relaxed text-muted">' + esc(f.cap) + '</figcaption>' +
              '</figure>'
            );
          }).join('') +
        '</div>';
    }

    if (p.links.length) {
      html +=
        '<div class="mt-9 flex flex-wrap gap-2.5 border-t border-line pt-7">' +
          p.links.map(function (l) {
            return '<a href="' + l.href + '"' + externalLink(l.href) +
              ' class="rounded-md border border-line px-4 py-2 text-sm transition hover:border-accent hover:text-accent">' + esc(l.label) + '</a>';
          }).join('') +
        '</div>';
    }

    $('#dialog-body').innerHTML = html;
    lastFocus = document.activeElement;
    dialog.showModal();
    $('#dialog-close').focus();

    if (p.demo) mountDemo();
  }

  /** Fetch demo.js once, then render the demo into its container. */
  var demoScript = null;
  function mountDemo() {
    var host = $('#solarscan-demo');
    if (!host) return;

    if (window.SolarScanDemo) { window.SolarScanDemo.render(host); return; }

    if (!demoScript) {
      demoScript = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'assets/js/demo.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    demoScript
      .then(function () {
        // The dialog may have been closed and reopened while this loaded.
        var h = $('#solarscan-demo');
        if (h && window.SolarScanDemo) window.SolarScanDemo.render(h);
      })
      .catch(function () {
        demoScript = null;   // allow a retry on the next open
      });
  }

  function initDialog() {
    dialog = $('#project-dialog');

    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-open]');
      if (opener) {
        e.preventDefault();
        openProject(opener.dataset.open);
      }
    });

    $('#dialog-close').addEventListener('click', function () { dialog.close(); });

    // Click on the backdrop (outside the panel) closes.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener('close', function () {
      $('#dialog-body').innerHTML = '';   // stops any playing video
      if (lastFocus) lastFocus.focus();
    });
  }

  /* ======================================================== tooltip ======== */

  function initChartTooltip() {
    var tip = el('div', 'cx-tip');
    tip.setAttribute('role', 'presentation');
    document.body.appendChild(tip);

    function show(mark) {
      tip.innerHTML = '<span class="cx-tip-k">' + esc(mark.dataset.label) + '</span>' +
                      '<span class="cx-tip-v">' + esc(mark.dataset.value) + '</span>';
      var r = mark.getBoundingClientRect();
      tip.classList.add('is-on');
      var t = tip.getBoundingClientRect();
      var x = Math.min(Math.max(8, r.left + r.width / 2 - t.width / 2), window.innerWidth - t.width - 8);
      tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(r.top - t.height - 8) + 'px)';
    }
    function hide() { tip.classList.remove('is-on'); }

    // Delegated so it covers charts injected into the dialog later.
    document.addEventListener('pointerover', function (e) {
      var m = e.target.closest && e.target.closest('.cx-mark');
      if (m) show(m);
    });
    document.addEventListener('pointerout', function (e) {
      if (e.target.closest && e.target.closest('.cx-mark')) hide();
    });
    document.addEventListener('focusin', function (e) {
      var m = e.target.closest && e.target.closest('.cx-mark');
      if (m) show(m); else hide();
    });
    window.addEventListener('scroll', hide, { passive: true });
  }

  /* ========================================================== theme ======== */

  function initTheme() {
    var btn = $('#theme-toggle');
    var sun = $('[data-icon="sun"]');
    var moon = $('[data-icon="moon"]');

    function sync() {
      var dark = document.documentElement.dataset.theme !== 'light';
      sun.classList.toggle('hidden', !dark);
      moon.classList.toggle('hidden', dark);
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }

    btn.addEventListener('click', function () {
      var dark = document.documentElement.dataset.theme !== 'light';
      document.documentElement.dataset.theme = dark ? 'light' : 'dark';
      sync();
    });

    sync();
  }

  /* ========================================================= reveal ======== */

  function initReveal() {
    var nodes = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(function (n) { n.classList.add('reveal-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    nodes.forEach(function (n) { io.observe(n); });
  }

  /* =========================================================== init ======== */

  function init() {
    renderProjects();
    renderMatrix();
    initDialog();
    initChartTooltip();
    initTheme();
    initReveal();
    $('#year').textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
