// Test W1 of VALIDATION_PLAN.md: the page's Web Worker, in a real browser, gives the same numbers
// as Node. Opens index.html from disk in the installed Google Chrome, asks the page to run cases
// C4, D2 and R1.3 in a Worker made from app/sim.bundle.js, and compares every recorded voltage
// with the Node run of the same case. Writes validation/w1.json.
//   Run:  node tools/w1.js       (needs Google Chrome and `npm install` in tools/)
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright-core')); } catch (e) { console.log('  W1: playwright-core is not installed (cd tools && npm install)'); process.exit(1); }
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!fs.existsSync(CHROME)) { console.log('  W1: Google Chrome was not found'); process.exit(1); }
const L = require('../validation/lib');
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const page = await browser.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NVApp && NVApp.state.cell, null, { timeout: 20000 });
  const bundle = await page.evaluate(() => NVApp.bundle);
  const byId = new Map(L.runs().map(c => [c.id, c])), results = [];
  for (const id of ['C4', 'D2', 'R1.3']) {
    const c = byId.get(id), node = L.runSim(c);
    const web = await page.evaluate((spec) => NVApp.runCase(spec), L.exportForWorker(c));
    let max = 0, samples = 0;
    if (web.t.length !== node.t.length || web.v.length !== node.v.length) throw new Error(`${id}: the browser returned a different number of samples`);
    for (let q = 0; q < node.v.length; q++) for (let i = 0; i < node.t.length; i++) { max = Math.max(max, Math.abs(web.v[q][i] - node.v[q][i])); samples++; }
    results.push({ case: id, samples, sites: node.v.length, maxDV_mV: max });
    console.log(`  W1 ${id}: ${samples} samples, max |dV| = ${max} mV  ${max <= 1e-9 ? 'PASS' : 'FAIL'}`);
  }
  const out = { browser: `Google Chrome ${browser.version()} (headless), page opened from disk (file://)`, node: process.version, bundle, pageErrors: errs, results };
  await browser.close();
  fs.writeFileSync(path.join(__dirname, '..', 'validation', 'w1.json'), JSON.stringify(out, null, 1));
})().catch(e => { console.log('  W1 failed to run: ' + e.message); process.exit(1); });
