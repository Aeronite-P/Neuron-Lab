// Opens index.html straight from disk (file://) in the installed Google Chrome, runs a script of
// actions, and saves screenshots. A development check, not part of the page.
//   node tools/shot.js <out.png> [js to run in the page first] [ms to wait]     (env W, H)
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const out = process.argv[2] || 'shot.png', pre = process.argv[3] || '', wait = +(process.argv[4] || 1500);
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 1000) }, deviceScaleFactor: +(process.env.DPR || 1) });
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NVApp && NVApp.state.cell, null, { timeout: 15000 });
  if (pre) { const r = await page.evaluate(pre); if (r !== undefined) console.log('result:', JSON.stringify(r)); }
  await page.waitForTimeout(wait);
  await page.screenshot({ path: out, fullPage: !!process.env.FULL });
  await browser.close();
  console.log('shot:', out, errs.length ? '\n' + [...new Set(errs)].join('\n') : '| console clean');
})().catch(e => { console.error(e); process.exit(1); });
