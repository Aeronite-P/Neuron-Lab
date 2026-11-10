const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  console.log(await page.evaluate(() => NF.TEXT.myths.map(m => JSON.stringify(m.target)).join(' ')));
  for (let k = 0; k < 10; k++) {
    await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); if (a.mode !== 'tour') a.exitScenario(); a.ui.openMenu('myths'); });
    await page.locator('#mythList li').nth(k).locator('button').click(); await page.waitForTimeout(900);
    console.log(k, JSON.stringify(await page.evaluate(() => ({ i: NF.appInstance.T.i, mode: NF.appInstance.mode, name: document.getElementById('scnName').textContent, primary: [...document.querySelectorAll('#scenarioControls button.primary')].map(b => b.textContent), pressed: [...document.querySelectorAll('#scenarioControls [aria-pressed=true]')].map(b => b.textContent), readout: (document.querySelector('#scenarioControls .readout')||{}).textContent }))));
  }
  await browser.close();
})();
