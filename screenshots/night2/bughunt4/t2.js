const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  const st = () => page.evaluate(() => { const a = NF.appInstance; return { i: a.T.i, mode: a.mode, scn: a.scenarioId || (a.explore && a.explore.id) , menus: [...document.querySelectorAll('.menu.open')].map(e=>e.id), pres: a.ui.isPresenter(), on: [...document.querySelectorAll('#scenarioControls button.on, #scenarioControls [aria-pressed="true"], #scenarioControls .on')].map(b=>b.textContent.trim()), scrim: document.getElementById('scrim').classList.contains('open'), active: document.activeElement && (document.activeElement.id||document.activeElement.className||document.activeElement.tagName) }; });
  const log = async (l) => console.log(l, JSON.stringify(await st()));
  await page.click('#btnExplore'); await page.waitForTimeout(300);
  await page.click('#mythsRow'); await page.waitForTimeout(300); await log('myths open'); await page.screenshot({ path: S + 'myths.png' });
  console.log(await page.evaluate(() => Object.keys(NF.appInstance).join(',')));
  for (let k = 0; k < 8; k++) {
    await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); if (a.mode !== 'tour') a.exitScenario(); a.ui.openMenu('explore'); });
    await page.click('#mythsRow'); await page.waitForTimeout(200);
    await page.locator('#mythList li').nth(k).locator('button').click(); await page.waitForTimeout(700);
    await log('myth ' + k);
  }
  // Esc
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); if (a.mode !== 'tour') a.exitScenario(); a.ui.openMenu('myths'); }); await page.keyboard.press('Escape'); await log('esc myths');
  // from explore mode
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterScenario('race'); a.ui.openMenu('explore'); }); await page.click('#mythsRow'); await page.locator('#mythList li').nth(1).locator('button').click(); await page.waitForTimeout(800); await log('myth stage4 from explore'); 
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterScenario('race'); a.ui.openMenu('explore'); }); await page.click('#mythsRow'); await page.locator('#mythList li').nth(7).locator('button').click(); await page.waitForTimeout(800); await log('myth 8 from explore');
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterScenario('dendrite'); a.ui.openMenu('myths'); }); await page.locator('#mythList li').nth(3).locator('button').click(); await page.waitForTimeout(800); await log('myth dendrite while in dendrite');
  // presenter
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); if (a.mode!=='tour') a.exitScenario(); a.ui.togglePresenter(true); a.ui.openMenu('myths'); }); await page.waitForTimeout(300); await page.screenshot({ path: S + 'myths_presenter.png' }); await log('presenter myths open');
  await page.locator('#mythList li').nth(0).locator('button').click(); await page.waitForTimeout(800); await log('presenter show me stage 8'); await page.screenshot({ path: S + 'myths_presenter_after.png' });
  await page.locator('#pExit').click().catch(()=>{});
  await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(true); a.ui.closeMenus(); a.enterScenario('refract'); }); await log('presenter + scenario');
  await page.evaluate(() => { const a = NF.appInstance; a.ui.openMenu('myths'); }); await page.locator('#mythList li').nth(2).locator('button').click(); await page.waitForTimeout(800); await log('presenter explore -> myth stage1');
  await page.evaluate(() => NF.appInstance.ui.togglePresenter(false));
  // keys inside myths
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); if (a.mode!=='tour') a.exitScenario(); a.enterStage(3,{jump:true}); a.setPlaying(true); a.ui.openMenu('myths'); });
  const p0 = await page.evaluate(() => [NF.appInstance.T.i, NF.appInstance.playing]);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Space'); await log('keys in myths; before ' + p0 + ' after playing=' + await page.evaluate(()=>NF.appInstance.playing));
  // tab order
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.ui.openMenu('myths'); });
  const order = []; for (let k = 0; k < 11; k++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => { const e = document.activeElement; return (e.closest('#myths') ? 'M:' : 'X:') + (e.id || e.textContent.trim().slice(0, 12)); })); } console.log(order.join(' | '));
  // shift-tab from dialog
  await browser.close();
})();
