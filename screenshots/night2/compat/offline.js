const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
const OUT = ROOT + '/screenshots/night2/compat/';
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  // normal load: list requests
  let page = await br.newPage({ viewport: { width: 1440, height: 900 } });
  const reqs = [];
  page.on('request', r => { if (!r.url().startsWith('file:')) reqs.push(r.url()); });
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  console.log('EXTERNAL REQUESTS (' + reqs.length + '):\n' + reqs.join('\n'));
  await page.close();
  // offline
  const ctx = await br.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  await page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', r => logs.push('requestfailed: ' + r.url()));
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForTimeout(8000);
  const st = await page.evaluate(() => ({ nf: !!window.NF, inst: !!(window.NF && NF.appInstance), loading: document.getElementById('loading').textContent, cls: document.getElementById('loading').className, font: document.fonts.check('14px Inter'), bodyF: getComputedStyle(document.body).fontFamily }));
  console.log('OFFLINE', JSON.stringify(st)); console.log(logs.join('\n'));
  await page.screenshot({ path: OUT + 'offline_chrome.jpg', type: 'jpeg', quality: 80 });
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
