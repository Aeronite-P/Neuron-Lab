const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
(async () => {
  const br = await pw.webkit.launch({ headless: true });
  const ctx = await br.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage(); const logs = [];
  page.on('console', m => { if (['error','warning'].includes(m.type())) logs.push(m.text()); }); page.on('pageerror', e => logs.push(e.message));
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  for (const [sel, n] of [['#cNext','next'],['#btnMath','math'],['#btnMath','mathclose'],['#btnExplore','explore']]) { await page.touchscreen.tap(...(await page.locator(sel).boundingBox().then(b => [b.x + b.width/2, b.y + b.height/2]))); await page.waitForTimeout(400); console.log(n, JSON.stringify(await page.evaluate(() => ({ stage: NF.appInstance.T.i, math: document.getElementById('math').classList.contains('open'), explore: document.getElementById('explore').classList.contains('open'), vw: innerWidth, sw: document.documentElement.scrollWidth })))); }
  await page.screenshot({ path: 'webkit_tab1024_explore.jpg', type: 'jpeg', quality: 80 });
  console.log('logs', logs.join('|') || 'clean');
  await br.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
