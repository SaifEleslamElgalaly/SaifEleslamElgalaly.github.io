/**
 * Render the site in real Chrome and check the things that actually matter:
 * transferred bytes, horizontal overflow at each breakpoint, console errors,
 * and whether the heavy files stay unfetched until asked for.
 */
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL = process.env.BASE || 'http://127.0.0.1:8080/';
const OUT = __dirname + '\\shots';
fs.mkdirSync(OUT, { recursive: true });

const BREAKPOINTS = [
  { name: '375', width: 375, height: 812 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--force-color-profile=srgb', '--hide-scrollbars'],
  });

  for (const bp of BREAKPOINTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: bp.width, height: bp.height, deviceScaleFactor: 1 });

    const errors = [];
    const transfers = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
    page.on('response', async res => {
      try {
        const len = (await res.buffer()).length;
        transfers.push({ url: res.url().replace(URL, ''), len });
      } catch (_) {}
    });

    await page.goto(URL, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 700));

    const total = transfers.reduce((a, t) => a + t.len, 0);
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
      offenders: [...document.querySelectorAll('*')]
        .filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1)
        .slice(0, 5)
        .map(e => e.tagName + '.' + (e.className.toString().slice(0, 60) || '(none)')),
    }));

    console.log(`\n=== ${bp.name}px ===`);
    console.log(`  transferred : ${(total / 1024).toFixed(1)} KB across ${transfers.length} requests`);
    console.log(`  scrollWidth : ${overflow.scrollW} vs client ${overflow.clientW}` +
                (overflow.scrollW > overflow.clientW + 1 ? '  ** HORIZONTAL OVERFLOW **' : '  ok'));
    if (overflow.offenders.length) console.log('  offenders   :', overflow.offenders.join(' | '));
    console.log(`  console err : ${errors.length ? errors.join(' | ') : 'none'}`);

    const video = transfers.find(t => t.url.includes('.mp4'));
    console.log(`  demo video  : ${video ? '** FETCHED ' + video.len + 'b **' : 'not fetched (correct)'}`);

    if (bp.name === '1440') {
      console.log('\n  --- top 12 by size ---');
      transfers.sort((a, b) => b.len - a.len).slice(0, 12)
        .forEach(t => console.log(`    ${(t.len / 1024).toFixed(1).padStart(8)} KB  ${t.url || '(document)'}`));
    }

    await page.screenshot({ path: `${OUT}\\${bp.name}-top.png` });
    await page.screenshot({ path: `${OUT}\\${bp.name}-full.png`, fullPage: true });
    await page.close();
  }

  // Light theme + dialog, at desktop width.
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  console.log(`\n=== light mode ===\n  data-theme resolved to: ${theme}`);

  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      loaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight),
      h1: getComputedStyle(document.querySelector('h1')).fontFamily,
      grotesk: document.fonts.check('700 48px "Space Grotesk"'),
    };
  });
  console.log(`  fonts loaded : ${fonts.loaded.join(', ') || 'none'}`);
  console.log(`  h1 family    : ${fonts.h1}`);
  console.log(`  Space Grotesk usable: ${fonts.grotesk}`);
  await page.screenshot({ path: `${OUT}\\light-top.png` });

  // Open the SolarScan case study and confirm the dialog renders.
  await page.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
  await new Promise(r => setTimeout(r, 600));
  const dlg = await page.evaluate(() => {
    const d = document.querySelector('#project-dialog');
    return { open: d.open, imgs: d.querySelectorAll('img').length, video: d.querySelectorAll('video').length };
  });
  console.log(`  dialog open=${dlg.open} images=${dlg.imgs} video=${dlg.video}`);
  await page.screenshot({ path: `${OUT}\\dialog.png` });

  await browser.close();
  console.log('\nScreenshots in ' + OUT);
})();
