const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  for (const touch of [false, true]) {
    const ctx = await br.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: touch, isMobile: touch });
    const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
    await page.goto('file://' + ROOT + '/index.html');
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
    for (const stage of [0, 3, 8]) {
      await page.evaluate(s => { const a = NF.appInstance; a.enterStage(s, { jump: true, fromAfar: true, instant: true }); a.fastForward(2); }, stage);
      await page.waitForTimeout(3500);
      const info = () => page.evaluate(() => { const a = NF.appInstance, r = a.ctx.rig; const c = a.ctx.camera.position; return { cam: [c.x, c.y, c.z].map(v => +v.toFixed(2)), len: +c.length().toFixed(2), enabled: a.ctx.controls ? a.ctx.controls.enabled : 'n/a' }; });
      const a0 = await info();
      const cx = 700, cy = 400;
      if (!touch) { await page.mouse.move(cx, cy); await page.mouse.down(); for (let i = 1; i <= 15; i++) { await page.mouse.move(cx + i * 8, cy + i * 2); await page.waitForTimeout(16); } await page.mouse.up(); }
      else { const tp = (t, pts) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) }); await tp('touchStart', [[cx, cy]]); for (let i = 1; i <= 15; i++) { await tp('touchMove', [[cx + i * 8, cy + i * 2]]); await page.waitForTimeout(16); } await tp('touchEnd', []); }
      await page.waitForTimeout(700);
      const a1 = await info();
      // zoom
      if (!touch) { await page.mouse.move(cx, cy); await page.mouse.wheel(0, -400); }
      else { const tp = (t, pts) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) }); await tp('touchStart', [[cx - 40, cy], [cx + 40, cy]]); for (let i = 1; i <= 20; i++) { await tp('touchMove', [[cx - 40 - i * 8, cy], [cx + 40 + i * 8, cy]]); await page.waitForTimeout(16); } await tp('touchEnd', []); }
      await page.waitForTimeout(700);
      const a2 = await info();
      console.log(`touch=${touch} stage=${stage} before ${JSON.stringify(a0)} afterDrag ${JSON.stringify(a1)} afterZoom ${JSON.stringify(a2)}`);
    }
    await ctx.close();
  }
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
