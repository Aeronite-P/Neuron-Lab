const { chromium } = require('/Users/aeronite/Personal Projects/neuron-firing/tools/node_modules/playwright-core');
exports.launch = async (opts = {}) => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, opts));
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.type(), m.text()); });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///Users/aeronite/Personal Projects/neuron-firing/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(1500);
  return { browser, page, ctx };
};
exports.S = '/Users/aeronite/Personal Projects/neuron-firing/screenshots/night2/bughunt4/';
