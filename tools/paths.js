/**
 * Exercise the code paths the earlier runs never entered:
 * reduced-motion reveal, the theme toggle button, video decode,
 * axe in light + dialog, and a check that no card shows a TODO note.
 */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const URL = 'http://127.0.0.1:8080/';

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });

  /* 1. reduced motion — content must still be visible */
  let p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  const rm = await p.evaluate(() => {
    const n = [...document.querySelectorAll('.reveal')];
    const hidden = n.filter(e => parseFloat(getComputedStyle(e).opacity) < 0.99);
    return { total: n.length, hidden: hidden.length,
             sample: hidden.slice(0, 3).map(e => e.tagName + '.' + e.className.slice(0, 40)) };
  });
  console.log('=== prefers-reduced-motion: reduce ===');
  console.log(`  .reveal elements: ${rm.total},  still hidden: ${rm.hidden}` +
              (rm.hidden ? '  ** CONTENT INVISIBLE **' : '  ok'));
  if (rm.hidden) console.log('  ', rm.sample.join(' | '));
  await p.close();

  /* 2. theme toggle button */
  p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const readState = () => p.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    bg: getComputedStyle(document.body).backgroundColor,
    sunHidden: document.querySelector('[data-icon="sun"]').classList.contains('hidden'),
    moonHidden: document.querySelector('[data-icon="moon"]').classList.contains('hidden'),
    label: document.querySelector('#theme-toggle').getAttribute('aria-label'),
  }));
  const before = await readState();
  await p.click('#theme-toggle');
  await new Promise(r => setTimeout(r, 350));
  const after = await readState();
  await p.click('#theme-toggle');
  await new Promise(r => setTimeout(r, 350));
  const back = await readState();
  console.log('\n=== theme toggle (button click) ===');
  console.log(`  before: ${before.theme} bg=${before.bg} sunHidden=${before.sunHidden} "${before.label}"`);
  console.log(`  after : ${after.theme} bg=${after.bg} sunHidden=${after.sunHidden} "${after.label}"`);
  console.log(`  back  : ${back.theme} bg=${back.bg}`);
  console.log(`  ${before.theme !== after.theme && before.bg !== after.bg && back.theme === before.theme
    ? 'toggle works both ways' : '** TOGGLE BROKEN **'}`);
  console.log(`  icons swap: ${after.sunHidden !== before.sunHidden && after.moonHidden !== before.moonHidden ? 'yes' : '** NO **'}`);

  /* 3. video actually decodes */
  await p.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
  await new Promise(r => setTimeout(r, 700));
  const vid = await p.evaluate(async () => {
    const v = document.querySelector('#project-dialog video');
    try { await v.play(); } catch (e) { return { err: e.message }; }
    await new Promise(r => setTimeout(r, 1200));
    return { t: v.currentTime, dur: v.duration, w: v.videoWidth, h: v.videoHeight, paused: v.paused };
  });
  console.log('\n=== demo video ===');
  console.log(vid.err ? '  play() rejected: ' + vid.err
    : `  ${vid.w}x${vid.h}, duration ${vid.dur.toFixed(1)}s, played to ${vid.t.toFixed(2)}s ` +
      (vid.t > 0 ? '— decodes' : '** DID NOT ADVANCE **'));

  /* 4. axe in light + dialog (the one combination not yet covered) */
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await p.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  await new Promise(r => setTimeout(r, 300));
  await p.evaluate(AXE);
  const res = await p.evaluate(async () => await window.axe.run(document,
    { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
  console.log('\n=== axe: light + dialog ===');
  console.log(res.violations.length
    ? res.violations.map(v => `  [${v.impact}] ${v.id}: ${v.help}`).join('\n')
    : '  no violations');

  /* 5. no visible to-do text anywhere on the page */
  const todo = await p.evaluate(() => {
    const t = document.body.innerText;
    return ['to be added', 'see README', 'TODO', 'coming soon', 'placeholder']
      .filter(s => t.toLowerCase().includes(s.toLowerCase()));
  });
  console.log('\n=== visible to-do text ===');
  console.log(todo.length ? '  ** FOUND: ' + todo.join(', ') + ' **' : '  none');

  await b.close();
})();
