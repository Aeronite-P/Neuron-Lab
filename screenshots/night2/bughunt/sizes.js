const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page, logs } = await launch({ dsf: 2 });
  const sizes = [[1920,1080],[1440,900],[1280,800],[1024,768],[900,600],[700,500]];
  const ov = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
  const probe = () => page.evaluate(() => {
    const R = id => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().toJSON() : null; };
    const narr = document.getElementById('narr');
    return { narr: R('narr'), controls: R('controls'), topbar: R('topbar'), steps: R('steps'), topright: R('topright'), brand: R('brand'), scn: R('scnName'), back: R('backToTour'), scroll: narr.scrollHeight - narr.clientHeight, math: R('math'), W: innerWidth, H: innerHeight, topbarScroll: document.getElementById('topbar').scrollWidth - document.getElementById('topbar').clientWidth, docScrollX: document.documentElement.scrollWidth - innerWidth, canvas: (c => c && [c.width, c.height, c.clientWidth, c.clientHeight])(document.querySelector('#scene canvas') || document.querySelector('canvas')), dpr: devicePixelRatio, cam: NF.appInstance.ctx.camera.position.toArray().map(v=>+v.toFixed(2)), asp: NF.appInstance.ctx.camera.aspect };
  });
  const places = [];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(300);
    for (const stg of [0, 2, 8, 9]) {
      await page.evaluate((i) => { const a = NF.appInstance; a.enterStage(i, {jump:true, fromAfar:true}); a.fastForward(12); }, stg);
      await page.waitForTimeout(300);
      const p = await probe();
      const issues = [];
      if (p.scroll > 2) issues.push('narr scrolls by ' + p.scroll + 'px');
      if (ov(p.narr, p.controls)) issues.push('narr overlaps controls');
      if (p.topbarScroll > 0) issues.push('topbar overflows by ' + p.topbarScroll);
      if (p.steps && p.topright && ov(p.steps, p.topright)) issues.push('steps overlaps topright');
      if (p.steps && p.brand && ov(p.steps, p.brand)) issues.push('steps overlaps brand');
      if (p.docScrollX > 0) issues.push('page h-scroll');
      if (p.canvas && (Math.abs(p.canvas[0] - p.canvas[2] * p.dpr) > 2)) issues.push('canvas px ' + p.canvas + ' dpr ' + p.dpr);
      if (p.controls.left < 0 || p.controls.right > p.W) issues.push('controls off-screen');
      console.log(`${w}x${h} stage ${stg+1}`, issues.length ? issues.join('; ') : 'ok', 'asp', p.asp.toFixed(2));
      if (stg === 8 || stg === 2) await page.screenshot({ path: OUT + `size_${w}x${h}_s${stg+1}.jpg`, type: 'jpeg', quality: 60 });
    }
    // explore scenarios
    for (const id of ['ms','drugs','refract']) {
      await page.evaluate((id) => { NF.appInstance.enterScenario(id); NF.appInstance.fastForward(5); }, id); await page.waitForTimeout(300);
      const p = await probe(); const issues = [];
      if (p.scroll > 2) issues.push('narr scrolls by ' + p.scroll);
      if (ov(p.narr, p.controls)) issues.push('narr overlaps controls');
      if (p.scn && p.back && p.brand && ov(p.scn, p.brand)) issues.push('scn overlaps brand');
      if (p.back && p.topright && ov(p.back, p.topright)) issues.push('back overlaps topright');
      console.log(`${w}x${h} explore ${id}`, issues.join('; ') || 'ok');
      await page.evaluate(() => NF.appInstance.exitScenario(true));
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(300);
  await page.evaluate(() => { NF.appInstance.enterStage(8,{jump:true,fromAfar:true}); NF.appInstance.fastForward(12); }); await page.waitForTimeout(300);
  console.log('back to 1440 stage9 cam', (await probe()).cam);
  await page.screenshot({ path: OUT + 'size_back_1440_s9.jpg', type: 'jpeg', quality: 60 });
  console.log(logs);
  await browser.close();
})();
