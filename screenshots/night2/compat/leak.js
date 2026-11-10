const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  const rows = [];
  for (let k = 0; k < 8; k++) {
    await page.evaluate(() => { const a = NF.appInstance; for (let s = 0; s < 150; s++) a.fastForward(1); });
    rows.push(await page.evaluate(() => { gc(); const a = NF.appInstance; return JSON.stringify({ t: a.T.i, heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), gl: a.ctx.renderer.info.memory, progs: a.ctx.renderer.info.programs.length }); }));
  }
  console.log(rows.join('\n'));
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
