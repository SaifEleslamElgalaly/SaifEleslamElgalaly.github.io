/**
 * End-to-end test of the in-browser demo: open the dialog, run every sample
 * through the real ONNX model in Chrome, and check each predicted class against
 * the class the sample actually came from.
 */
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

// sample id -> the class the image was drawn from (ground truth)
const EXPECTED = {
  clean: 'Clean',
  dusty: 'Dusty',
  bird_drop: 'Bird-drop',
  snow_covered: 'Snow-Covered',
  electrical_damage: 'Electrical-damage',
  physical_damage: 'Physical-Damage',
};

// Confidences measured server-side with the PyTorch model, for comparison.
const SERVER = {
  clean: 0.9990, dusty: 0.9999, bird_drop: 0.9962,
  snow_covered: 0.9811, electrical_damage: 0.6921, physical_damage: 0.9358,
};

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 1000 });

  const errors = [];
  p.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

  const transfers = [];
  p.on('response', async r => {
    const u = r.url();
    if (/\.(wasm|onnx)$/.test(u)) {
      try { transfers.push({ u: u.split('/').pop(), len: (await r.buffer()).length }); } catch (_) {}
    }
  });

  await p.goto(process.env.BASE || 'http://127.0.0.1:8080/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  await p.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
  await p.waitForSelector('.ss-drop', { timeout: 15000 });
  console.log('demo mounted\n');

  let pass = 0, fail = 0;
  console.log('sample                 predicted            browser   server    Δ');
  console.log('-'.repeat(72));

  for (const [id, truth] of Object.entries(EXPECTED)) {
    await p.evaluate(s => document.querySelector(`[data-sample="${s}"]`).click(), id);
    await p.waitForFunction(
      () => document.querySelector('.ss-verdict-name') || document.querySelector('.ss-err'),
      { timeout: 180000 }
    );
    const res = await p.evaluate(() => {
      const err = document.querySelector('.ss-err');
      if (err) return { err: err.textContent.trim() };
      const bars = [...document.querySelectorAll('.ss-bars li')].map(li => ({
        name: li.querySelector('.ss-bar-l').textContent,
        v: parseFloat(li.querySelector('.ss-bar-v').textContent),
      }));
      return { name: document.querySelector('.ss-verdict-name').textContent.trim(), top: bars[0] };
    });

    if (res.err) { console.log(`${id.padEnd(22)} ERROR: ${res.err}`); fail++; continue; }

    const ok = res.name === truth;
    const bConf = res.top.v / 100;
    const d = Math.abs(bConf - SERVER[id]);
    console.log(
      `${id.padEnd(22)} ${res.name.padEnd(20)} ${(bConf * 100).toFixed(1).padStart(6)}%  ` +
      `${(SERVER[id] * 100).toFixed(1).padStart(6)}%  ${(d * 100).toFixed(1).padStart(5)}pt` +
      (ok ? '' : `   ** expected ${truth} **`)
    );
    ok ? pass++ : fail++;

    // Reset so the next wait doesn't read the previous verdict.
    await p.evaluate(() => { document.querySelector('#ss-out').innerHTML = ''; });
  }

  console.log('-'.repeat(72));
  console.log(`labels correct: ${pass}/6   failures: ${fail}`);
  console.log('\non-demand payload actually fetched:');
  transfers.forEach(t => console.log(`   ${(t.len / 1024 / 1024).toFixed(2).padStart(6)} MB  ${t.u}`));
  console.log(`   ${(transfers.reduce((a, t) => a + t.len, 0) / 1024 / 1024).toFixed(2).padStart(6)} MB  total`);
  console.log('\nconsole errors: ' + (errors.length ? errors.join(' | ') : 'none'));

  await p.screenshot({ path: __dirname + '\\shots\\demo.png' });
  await b.close();
  process.exit(fail ? 1 : 0);
})();
