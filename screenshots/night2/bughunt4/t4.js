const { launch, S } = require('./h.js');
(async () => {
  let { browser, page, ctx } = await launch();
  const g = () => page.evaluate(() => ({ level: NF.appInstance.gfx.level, auto: NF.appInstance.gfx.auto, pr: NF.appInstance.ctx.renderer.getPixelRatio(), stored: localStorage.getItem('nf.graphics'), note: !document.getElementById('gfxNote').hidden, seg: document.querySelector('#segGfx button.on').dataset.v, fps: NF.appInstance.fps.value, cw: document.getElementById('scene').width, iw: innerWidth }));
  await page.click('#btnSettings'); await page.click('#segGfx button[data-v="balanced"]'); console.log('bal', JSON.stringify(await g()));
  for (const s of [8, 9]) { await page.evaluate((s) => { NF.appInstance.ui.closeMenus(); NF.appInstance.enterStage(s, { jump: true, fromAfar: true }); NF.appInstance.fastForward(s === 9 ? 6 : 3); }, s); await page.waitForTimeout(1200); await page.screenshot({ path: S + `bal_stage${s+1}.png` }); }
  await page.evaluate(() => NF.appInstance.setGraphics('high')); await page.waitForTimeout(800); await page.screenshot({ path: S + `high_stage10.png` });
  await page.evaluate(() => NF.appInstance.setGraphics('balanced', {manual:true}));
  await page.reload(); await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await page.waitForTimeout(1500); console.log('reload', JSON.stringify(await g()));
  await page.setViewportSize({ width: 1000, height: 700 }); await page.waitForTimeout(500); console.log('resize', JSON.stringify(await g()));
  // slow-run automatic after having stored manual? and note after manual
  await page.evaluate(() => localStorage.removeItem('nf.graphics')); await browser.close();
  // DPR2
  ({ browser, page, ctx } = await launch({ deviceScaleFactor: 2 }));
  console.log('dpr2 init', JSON.stringify(await g()));
  await page.click('#btnSettings'); await page.click('#segGfx button[data-v="balanced"]'); console.log('dpr2 bal', JSON.stringify(await g()));
  await page.setViewportSize({ width: 1200, height: 800 }); await page.waitForTimeout(400); console.log('dpr2 bal resize', JSON.stringify(await g()));
  await page.click('#segGfx button[data-v="high"]'); await page.setViewportSize({ width: 1300, height: 800 }); await page.waitForTimeout(400); console.log('dpr2 high resize', JSON.stringify(await g()));
  await browser.close();
})();
