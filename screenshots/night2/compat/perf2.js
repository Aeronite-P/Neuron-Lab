// Independent fps via rAF counting, render cost with gl.finish; optional software GL (swiftshader) as a weak-GPU proxy.
const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
const mode = process.argv[2]; // metal | swift
(async () => {
  const args = mode === 'swift' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--ignore-gpu-blocklist'];
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args });
  const confs = mode === 'swift' ? [['DPR1 no-throttle', 1, 1], ['DPR2 throttle4', 2, 4]] : [['DPR1 no-throttle', 1, 1], ['DPR2 no-throttle', 2, 1], ['DPR1 throttle4', 1, 4], ['DPR2 throttle4', 2, 4]];
  const cases = [['stage4', 3], ['stage9', 8], ['stage10', 9], ['race', 'race'], ['noise', 'noise']];
  for (const [cn, dpr, rate] of confs) {
    const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto('file://' + ROOT + '/index.html');
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 60000 });
    if (rate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const res = [];
    for (const [n, c] of cases) {
      await page.evaluate((c) => { const a = NF.appInstance; if (a.mode === 'explore') a.exitScenario(); if (typeof c === 'number') a.enterStage(c, { jump: true, fromAfar: true }); else a.enterScenario(c); }, c);
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => new Promise(res => {
        let n = 0, t0 = performance.now(), worst = 0, prev = t0;
        const a = NF.appInstance;
        function f(t) { n++; worst = Math.max(worst, t - prev); prev = t; if (t - t0 < 5000) requestAnimationFrame(f); else {
          const gl = a.ctx.renderer.getContext(); const m = [];
          for (let i = 0; i < 8; i++) { const s = performance.now(); a.ctx.render(); gl.finish(); m.push(performance.now() - s); }
          m.sort((x, y) => x - y);
          res({ fps: n / ((t - t0) / 1000), worstFrameMs: worst, renderMsMedian: m[4], fpsHook: a.fps.value, info: JSON.stringify(a.ctx.renderer.info.render) }); } }
        requestAnimationFrame(f);
      }));
      res.push(`${n}: rAF fps ${r.fps.toFixed(1)} worstFrame ${r.worstFrameMs.toFixed(0)}ms render+finish median ${r.renderMsMedian.toFixed(1)}ms hook ${r.fpsHook.toFixed(1)} ${r.info}`);
    }
    console.log(`== ${mode} ${cn}\n  ` + res.join('\n  '));
    await ctx.close();
  }
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
