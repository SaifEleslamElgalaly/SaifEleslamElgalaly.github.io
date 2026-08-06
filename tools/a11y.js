/** axe-core audit in both themes, plus a keyboard-tab walk and an alt-text sweep. */
const puppeteer = require('puppeteer-core');
const axePath = require.resolve('axe-core/axe.min.js');
const fs = require('fs');
const AXE = fs.readFileSync(axePath, 'utf8');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function audit(browser, theme, openDialog) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }]);
  await page.goto((process.env.BASE || 'http://127.0.0.1:8080/'), { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  if (openDialog) {
    await page.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
    await new Promise(r => setTimeout(r, 700));
  }

  await page.evaluate(AXE);
  const res = await page.evaluate(async () =>
    await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));

  const label = theme + (openDialog ? ' + dialog' : '');
  console.log(`\n=== axe: ${label} ===`);
  if (!res.violations.length) {
    console.log('  no violations');
  } else {
    res.violations.forEach(v => {
      console.log(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
      v.nodes.slice(0, 3).forEach(n => console.log('      ' + n.html.slice(0, 130)));
    });
  }
  await page.close();
  return res.violations.length;
}

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });

  let bad = 0;
  bad += await audit(b, 'dark', false);
  bad += await audit(b, 'light', false);
  bad += await audit(b, 'dark', true);

  // Keyboard walk: every stop must be visible and have an accessible name.
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto((process.env.BASE || 'http://127.0.0.1:8080/'), { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));

  const stops = [];
  for (let i = 0; i < 34; i++) {
    await p.keyboard.press('Tab');
    stops.push(await p.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return null;
      const s = getComputedStyle(a);
      return {
        tag: a.tagName,
        name: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 42),
        outline: s.outlineStyle + ' ' + s.outlineWidth,
      };
    }));
  }
  const named = stops.filter(Boolean);
  const unnamed = named.filter(s => !s.name);
  console.log(`\n=== keyboard ===`);
  console.log(`  ${named.length} focus stops reached`);
  console.log(`  stops with no accessible name: ${unnamed.length}`);
  console.log('  first 8: ' + named.slice(0, 8).map(s => s.tag + '“' + s.name + '”').join(', '));

  // Alt text sweep across every image on the page and in the dialog.
  await p.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
  await new Promise(r => setTimeout(r, 700));
  const imgs = await p.evaluate(() =>
    [...document.querySelectorAll('img')]
      .filter(i => i.getAttribute('src'))   // skip placeholders with no src yet
      .map(i => ({ src: i.getAttribute('src').split('/').pop(), alt: i.getAttribute('alt') })));
  // alt="" is correct for decorative images inside an already-labelled control;
  // only a *missing* alt attribute is a defect.
  const missing = imgs.filter(i => i.alt === null);
  const decorative = imgs.filter(i => i.alt === '').length;
  console.log(`\n=== images ===\n  ${imgs.length} images, ${missing.length} missing alt attribute, ${decorative} decorative (alt="")`);
  missing.forEach(m => console.log('   MISSING: ' + m.src));

  await b.close();
  console.log(`\nTOTAL axe violations: ${bad}`);
})();
