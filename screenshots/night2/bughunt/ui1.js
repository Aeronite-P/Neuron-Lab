const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page, ctx, logs } = await launch();
  const S = () => page.evaluate(() => { const a = NF.appInstance; const d = id => document.getElementById(id).classList; return { stage: a.T.i, mode: a.mode, playing: a.playing, pres: document.body.classList.contains('presenter'), math: d('math').contains('open'), help: d('help').contains('open'), exp: d('explore').contains('open'), set: d('settings').contains('open'), coll: d('narr').contains('collapsed'), labels: NF.settings.labels, scrim: d('scrim').contains('open') }; });
  // help open then Space
  await page.keyboard.press('?'); await page.keyboard.press(' '); console.log('help+Space', JSON.stringify(await S()));
  await page.keyboard.press('Escape');
  // settings open then arrows
  await page.click('#btnSettings'); await page.keyboard.press('ArrowRight'); console.log('settings+Right', JSON.stringify(await S()));
  await page.keyboard.press('Escape'); console.log('settings+Esc', JSON.stringify(await S()));
  await page.mouse.click(900, 400); console.log('after scene click', JSON.stringify(await S()));
  // Explore menu open, click scene, press keys
  await page.click('#btnExplore'); await page.mouse.click(900, 450); console.log('explore menu+scene click', JSON.stringify(await S()));
  await page.keyboard.press(' '); console.log('explore menu + Space', JSON.stringify(await S()));
  await page.keyboard.press('ArrowRight'); console.log('explore menu + Right', JSON.stringify(await S()));
  await page.keyboard.press('p'); console.log('explore menu + p', JSON.stringify(await S()));
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  await page.evaluate(() => { NF.appInstance.setPlaying(true); NF.appInstance.ui.togglePresenter(false); });
  // presenter then explore
  await page.keyboard.press('p'); await page.evaluate(() => NF.appInstance.enterScenario('race')); await page.waitForTimeout(1500);
  await page.screenshot({ path: OUT + 'ui_presenter_explore.jpg', type: 'jpeg', quality: 70 });
  console.log('presenter+explore', JSON.stringify(await S()), await page.evaluate(() => ({ pName: document.getElementById('pName').textContent, pStage: document.getElementById('pStage').textContent, ctrls: [...document.querySelectorAll('#scenarioControls button')].map(b => b.offsetParent !== null) })));
  await page.click('#pNext').catch(e => console.log('pNext click fail', e.message.slice(0, 80))); console.log('presenter explore pNext', JSON.stringify(await S()));
  await page.keyboard.press('Escape'); await page.evaluate(() => NF.appInstance.exitScenario());
  // presenter with narration collapsed
  await page.evaluate(() => NF.appInstance.ui.setCollapsed(true)); await page.keyboard.press('p'); await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + 'ui_presenter_collapsed.jpg', type: 'jpeg', quality: 70 });
  await page.keyboard.press('Escape'); console.log('pres+collapsed esc', JSON.stringify(await S()));
  await page.setViewportSize({ width: 1100, height: 700 }); await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + 'ui_collapsed_resize.jpg', type: 'jpeg', quality: 70 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => NF.appInstance.ui.setCollapsed(false));
  // math panel content changes
  const m = () => page.evaluate(() => document.getElementById('math').innerText.slice(0, 60));
  await page.keyboard.press('m'); const m1 = await m();
  await page.click('.step[data-i="5"]'); await page.waitForTimeout(100); const m2 = await m();
  await page.evaluate(() => NF.appInstance.enterScenario('drugs')); await page.waitForTimeout(100); const m3 = await m();
  console.log('math content', JSON.stringify([m1, m2, m3]));
  await page.screenshot({ path: OUT + 'ui_math_explore.jpg', type: 'jpeg', quality: 70 });
  // math overlapping narr / controls?
  console.log('math rect', JSON.stringify(await page.evaluate(() => ({ math: document.getElementById('math').getBoundingClientRect().toJSON(), ctrl: document.getElementById('controls').getBoundingClientRect().toJSON() }))));
  await page.setViewportSize({ width: 1024, height: 768 }); await page.waitForTimeout(400);
  console.log('1024 math+narr+controls overlap:', await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); const o = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top); return { mathNarr: o(r('math'), r('narr')), mathCtrl: o(r('math'), r('controls')), narrCtrl: o(r('narr'), r('controls')) }; }));
  await page.screenshot({ path: OUT + 'ui_1024_math_explore.jpg', type: 'jpeg', quality: 70 });
  await page.evaluate(() => { NF.appInstance.exitScenario(); NF.appInstance.ui.toggleMath(false); }); await page.setViewportSize({ width: 1440, height: 900 });
  // labels off / on / reduce motion mid flight
  await page.evaluate(() => NF.appInstance.enterStage(0, { jump: true })); await page.waitForTimeout(3000); await page.keyboard.press('l'); await page.waitForTimeout(500);
  const lab = () => page.evaluate(() => [...document.querySelectorAll('#labels *')].filter(e => e.textContent.trim() && e.offsetParent !== null && getComputedStyle(e).opacity > 0.05).length);
  console.log('labels after off', await lab()); await page.keyboard.press('l'); await page.waitForTimeout(3000); console.log('labels after on', await lab());
  await page.evaluate(() => NF.appInstance.enterStage(1, {jump:true})); await page.click('.step[data-i="3"]'); await page.waitForTimeout(800);
  await page.click('#btnSettings'); await page.click('#tMotion'); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.click('.step[data-i="8"]'); await page.waitForTimeout(1500);
  console.log('reduceMotion on, stage9 cam settle', JSON.stringify(await st(page)), NF.settings);
  await page.screenshot({ path: OUT + 'ui_reduce_motion_s9.jpg', type: 'jpeg', quality: 70 });
  await page.click('.step[data-i="0"]'); await page.waitForTimeout(2500);
  await page.screenshot({ path: OUT + 'ui_reduce_motion_s1.jpg', type: 'jpeg', quality: 70 });
  console.log('rm s1 +2.5s', JSON.stringify(await st(page)));
  // 50 rapid right arrows
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowRight');
  console.log('after 50 right', JSON.stringify(await st(page)));
  for (let i = 0; i < 50; i++) await page.keyboard.press('ArrowLeft');
  console.log('after 50 left', JSON.stringify(await st(page)));
  console.log('logs', logs);
  await browser.close();
})();
