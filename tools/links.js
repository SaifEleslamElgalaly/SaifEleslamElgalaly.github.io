/** Load the page + dialog, collect every request, then HEAD every link target. */
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://127.0.0.1:8080/';

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  const p = await b.newPage();
  const bad = [];
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });

  await p.goto(BASE, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
  await new Promise(r => setTimeout(r, 1500));

  // Every href on the page, including inside the open dialog.
  const hrefs = await p.evaluate(() =>
    [...document.querySelectorAll('a[href], source[src], video source')]
      .map(e => e.getAttribute('href') || e.getAttribute('src'))
      .filter(h => h && !h.startsWith('#') && !h.startsWith('mailto') && !/^https?:/.test(h)));

  const results = await p.evaluate(async (list, base) => {
    const out = [];
    for (const h of [...new Set(list)]) {
      try {
        const r = await fetch(new URL(h, base), { method: 'HEAD' });
        out.push({ h, status: r.status, len: r.headers.get('content-length') });
      } catch (e) { out.push({ h, status: 'ERR', len: 0 }); }
    }
    return out;
  }, hrefs, BASE);

  console.log('=== local link targets ===');
  results.forEach(r => console.log(`  ${String(r.status).padEnd(4)} ${((r.len || 0) / 1024).toFixed(0).padStart(6)} KB  ${r.h}`));
  console.log('\n=== failed requests during load ===');
  console.log(bad.length ? bad.join('\n') : '  none');
  const fails = results.filter(r => r.status !== 200);
  console.log(`\n${fails.length ? '** ' + fails.length + ' BROKEN **' : 'All link targets OK'}`);
  await b.close();
})();
