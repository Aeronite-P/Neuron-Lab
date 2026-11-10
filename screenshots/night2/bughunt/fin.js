const { launch } = require('./lib.js');
(async () => {
  const { browser, page } = await launch();
  await page.evaluate(() => { const a = NF.appInstance; for (let k = 0; k < 3; k++) { a.enterStage(9, {jump:true}); a.fastForward(12); } });
  await page.click('#cRestart'); await page.evaluate(() => { const a = NF.appInstance; a.enterStage(9, {jump:true}); a.fastForward(0.5); });
  console.log('after restart, s10 clock:', JSON.stringify(await page.evaluate(() => document.getElementById('clock').textContent)));
  await browser.close();
})();
