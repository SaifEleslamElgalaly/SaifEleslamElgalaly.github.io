/** axe audit of the SolarScan dialog with the demo mounted and a result shown. */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  let total = 0;

  for (const mode of ['dark', 'light']) {
    const p = await b.newPage();
    await p.setViewport({ width: 1440, height: 1000 });
    await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: mode }]);
    await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle0' });
    await p.evaluate(() => document.querySelector('[data-open="solarscan"]').click());
    await p.waitForSelector('.ss-drop', { timeout: 20000 });
    await p.evaluate(() => document.querySelector('[data-sample="clean"]').click());
    await p.waitForSelector('.ss-verdict-name', { timeout: 180000 });
    await new Promise(r => setTimeout(r, 400));

    await p.evaluate(AXE);
    const res = await p.evaluate(async () =>
      await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
    console.log(`=== axe: solarscan dialog + demo (${mode}) ===`);
    console.log(res.violations.length
      ? res.violations.map(v => `  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})\n      ${v.nodes[0].html.slice(0, 140)}`).join('\n')
      : '  no violations');
    total += res.violations.length;

    // Keyboard reachability of the demo controls.
    const kb = await p.evaluate(() => {
      const drop = document.querySelector('.ss-drop');
      const samples = [...document.querySelectorAll('.ss-sample')];
      return {
        dropFocusable: document.querySelector("#ss-file") !== null,
        dropLabel: document.querySelector("#ss-file").getAttribute("aria-label") || "",
        samplesLabelled: samples.every(s => s.getAttribute('aria-label')),
        sampleCount: samples.length,
      };
    });
    console.log(`  drop focusable=${kb.dropFocusable} "${kb.dropLabel}"  samples=${kb.sampleCount} all labelled=${kb.samplesLabelled}`);
    await p.close();
  }

  await b.close();
  console.log(`\nTOTAL violations: ${total}`);
  process.exit(total ? 1 : 0);
})();
