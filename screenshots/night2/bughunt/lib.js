const path = require('path');
const { chromium } = require('/Users/aeronite/Personal Projects/neuron-firing/tools/node_modules/playwright-core');
exports.launch = async (opts = {}) => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1440, height: opts.h || 900 }, deviceScaleFactor: opts.dsf || 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { logs.push(m.type() + ': ' + m.text()); console.log('CONSOLE', m.type(), m.text()); } });
  page.on('pageerror', e => { logs.push('PAGEERROR ' + e.message); console.log('PAGEERROR', e.message, (e.stack||'').split('\n')[1]); });
  await page.goto('file:///Users/aeronite/Personal Projects/neuron-firing/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(600);
  return { browser, page, ctx, logs };
};
exports.OUT = '/Users/aeronite/Personal Projects/neuron-firing/screenshots/night2/bughunt/';
exports.st = (page) => page.evaluate(() => { const a = NF.appInstance; const c = a.ctx.camera.position; return { i: a.T.i, t: +a.T.t.toFixed(2), done: a.T.done, mode: a.mode, playing: a.playing, V: +a.MS.V.toFixed(1), cam: [c.x, c.y, c.z].map(v => +v.toFixed(3)), title: (document.querySelector('#narr h2,#narrTitle')||{}).innerText }; });
