const { launch, S } = require('./h.js');
(async () => {
  for (const [w, h, touch] of [[1024, 768, true], [1024, 768, false], [1280, 800, false], [1100, 700, false], [1440,900,false]]) {
    const { browser, page } = await launch(touch ? { viewport: { width: w, height: h }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: h } });
    for (const i of [0, 4, 9]) {
      await page.evaluate(i => { NF.appInstance.enterStage(i, { jump: true, fromAfar: true }); NF.appInstance.fastForward(5); }, i); await page.waitForTimeout(500);
      console.log(w, h, touch, 'stage', i + 1, await page.evaluate(() => { const n = document.getElementById('narr').getBoundingClientRect(), c = document.getElementById('controls').getBoundingClientRect(); return { narrBottom: Math.round(n.bottom), ctrlTop: Math.round(c.top), overlapX: n.right > c.left }; }));
    }
    await browser.close();
  }
})();
