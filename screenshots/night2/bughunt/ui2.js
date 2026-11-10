const { launch, OUT, st } = require('./lib.js');
(async () => {
  let { browser, page, ctx, logs } = await launch();
  // reduce motion mid-flight
  await page.evaluate(() => NF.appInstance.enterStage(0, {jump:true,fromAfar:true})); await page.click('.step[data-i="3"]'); await page.waitForTimeout(800);
  await page.click('#btnSettings'); await page.click('#tMotion'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.click('.step[data-i="8"]'); await page.waitForTimeout(1500);
  console.log('rm on, stage9 +1.5s', JSON.stringify(await st(page)), await page.evaluate(() => JSON.stringify(NF.settings)));
  await page.screenshot({ path: OUT + 'ui_reduce_motion_s9.jpg', type: 'jpeg', quality: 70 });
  await page.click('.step[data-i="0"]'); await page.waitForTimeout(2500);
  console.log('rm s1 +2.5s', JSON.stringify(await st(page)));
  await page.screenshot({ path: OUT + 'ui_reduce_motion_s1.jpg', type: 'jpeg', quality: 70 });
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowRight');
  console.log('after 50 right', JSON.stringify(await st(page)));
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowLeft');
  console.log('after 50 left', JSON.stringify(await st(page)));
  // persistence: collapsed, labels off, autoadvance off, reduce motion on
  await page.evaluate(() => NF.appInstance.ui.setCollapsed(true)); await page.keyboard.press('l');
  await page.click('#btnSettings'); await page.click('#tAuto'); await page.keyboard.press('Escape'); await page.mouse.click(700, 300);
  console.log('ls', await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage)))));
  await page.reload(); await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await page.waitForTimeout(800);
  console.log('after reload', await page.evaluate(() => JSON.stringify({ s: NF.settings, coll: document.getElementById('narr').classList.contains('collapsed'), tab: getComputedStyle(document.getElementById('narrTab')).display, tAuto: document.getElementById('tAuto').getAttribute('aria-checked'), tMotion: document.getElementById('tMotion').getAttribute('aria-checked'), lab: document.getElementById('cLabels').classList.contains('on') })));
  await page.screenshot({ path: OUT + 'persist_reload.jpg', type: 'jpeg', quality: 70 });
  await page.evaluate(() => NF.appInstance.fastForward(60));
  console.log('autoAdvance off, 60s later', JSON.stringify(await st(page)), 'hold bar', await page.evaluate(() => document.getElementById('holdFill').style.width));
  await page.evaluate(() => NF.appInstance.enterStage(9, {jump:true, fromAfar:true})); await page.evaluate(() => NF.appInstance.fastForward(40));
  console.log('s10 end prompt', await page.evaluate(() => ({ show: document.getElementById('endPrompt').classList.contains('show'), narrCollapsedHidden: getComputedStyle(document.getElementById('narr')).opacity })));
  await page.screenshot({ path: OUT + 'persist_s10_collapsed.jpg', type: 'jpeg', quality: 70 });
  // end prompt is inside narr which is collapsed: can the user fire again? 
  // reset storage
  await page.evaluate(() => localStorage.clear());
  await page.close();
  // hidden tab
  page = await ctx.newPage(); await page.goto('file:///Users/aeronite/Personal Projects/neuron-firing/index.html'); await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await page.waitForTimeout(500);
  page.on('pageerror', e => console.log('PAGEERROR2', e.message));
  await page.evaluate(() => NF.appInstance.enterStage(3, {jump:true, fromAfar:true}));
  const other = await ctx.newPage(); await other.goto('about:blank'); await other.bringToFront(); await other.waitForTimeout(10000);
  await page.bringToFront(); await page.waitForTimeout(1500);
  console.log('after hidden 10s', JSON.stringify(await st(page)), await page.evaluate(() => ({ V: NF.appInstance.MS.V, hidden: document.hidden, nan: [NF.appInstance.ctx.camera.position.x, NF.appInstance.MS.V].some(v => !isFinite(v)) })));
  await page.screenshot({ path: OUT + 'hidden_tab_after.jpg', type: 'jpeg', quality: 70 });
  // orbit & zoom
  const orbit = async (label) => {
    await page.mouse.move(900, 450); await page.mouse.down(); await page.mouse.move(1300, 100, { steps: 15 }); await page.mouse.move(100, 800, { steps: 25 }); await page.mouse.move(1400, 80, { steps: 25 }); await page.mouse.up();
    await page.mouse.move(900, 450); for (let i = 0; i < 15; i++) await page.mouse.wheel(0, 600); await page.waitForTimeout(800);
    const a = await st(page); await page.screenshot({ path: OUT + `orbit_${label}_in.jpg`, type: 'jpeg', quality: 60 });
    for (let i = 0; i < 40; i++) await page.mouse.wheel(0, -600); await page.waitForTimeout(800);
    const b = await st(page); await page.screenshot({ path: OUT + `orbit_${label}_out.jpg`, type: 'jpeg', quality: 60 });
    console.log(label, 'zoomed-out', JSON.stringify(a.cam), 'zoomed in', JSON.stringify(b.cam));
  };
  for (const i of [0, 1, 3, 8, 9]) { await page.evaluate((i) => { NF.appInstance.enterStage(i, {jump:true, fromAfar:true}); NF.appInstance.fastForward(14); }, i); await page.waitForTimeout(500); await orbit('s' + (i + 1)); }
  await browser.close();
})();
