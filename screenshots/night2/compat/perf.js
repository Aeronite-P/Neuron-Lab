const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const confs = [['DPR1 no-throttle', 1, 1], ['DPR2 no-throttle', 2, 1], ['DPR1 throttle4', 1, 4], ['DPR2 throttle4', 2, 4]];
  const cases = [['stage4', 3], ['stage9', 8], ['stage10', 9], ['race', 'race'], ['noise', 'noise']];
  for (const [cn, dpr, rate] of confs) {
    const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto('file://' + ROOT + '/index.html');
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const res = [];
    for (const [n, c] of cases) {
      await page.evaluate((c) => { const a = NF.appInstance; if (a.mode === 'explore') a.exitScenario(); if (typeof c === 'number') a.enterStage(c, { jump: true, fromAfar: true }); else a.enterScenario(c); }, c);
      await page.waitForTimeout(1500);
      // sample fps over 5s, several reads
      const fs = [];
      for (let k = 0; k < 5; k++) { await page.waitForTimeout(1000); fs.push(await page.evaluate(() => NF.appInstance.fps.value)); }
      const pr = await page.evaluate(() => NF.appInstance.ctx.renderer.getPixelRatio());
      // JS cost per sim frame (fastForward 1s)
      const ms = await page.evaluate(() => { const a = NF.appInstance; const t0 = performance.now(); a.fastForward(1); return performance.now() - t0; });
      res.push(`${n}: fps ${fs.map(f => f.toFixed(0)).join('/')} pr=${pr} ff(1s)=${ms.toFixed(0)}ms (${(ms / 60).toFixed(2)} ms/frame)`);
    }
    console.log('== ' + cn + '\n  ' + res.join('\n  '));
    await ctx.close();
  }
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
