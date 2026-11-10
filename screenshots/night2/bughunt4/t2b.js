const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  console.log(await page.evaluate(() => [NF.TEXT.myths.length, document.querySelectorAll('#mythList li').length, document.querySelectorAll('#myths button').length]));
  await page.evaluate(() => { const a = NF.appInstance; a.ui.openMenu('myths'); });
  await page.locator('#mythList li').nth(7).locator('button').click(); await page.waitForTimeout(800);
  console.log(await page.evaluate(() => document.getElementById('scenarioControls').innerHTML.slice(0, 1800)));
  await page.screenshot({ path: S + 'myth8.png' });
  // arrows behind the myths menu
  await page.evaluate(() => { const a = NF.appInstance; a.exitScenario(); a.enterStage(3,{jump:true}); a.ui.openMenu('myths'); });
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300);
  console.log('after right behind myths i=', await page.evaluate(() => NF.appInstance.T.i), 'menu open', await page.evaluate(()=>document.getElementById('myths').classList.contains('open')));
  await page.keyboard.press('r'); await page.waitForTimeout(300);
  console.log('after r behind myths i=', await page.evaluate(() => NF.appInstance.T.i));
  await browser.close();
})();
