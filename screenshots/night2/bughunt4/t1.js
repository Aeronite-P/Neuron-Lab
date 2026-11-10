const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  const st = () => page.evaluate(() => { const a = NF.appInstance; const r = document.getElementById('recap'), sc = document.getElementById('recapScrim'); return { recap: a.ui.isRecap(), scrimOp: getComputedStyle(sc).opacity, scrimPE: getComputedStyle(sc).pointerEvents, scrimDisp: getComputedStyle(sc).display, i: a.T.i, mode: a.mode, menus: [...document.querySelectorAll('.menu.open')].map(e=>e.id), end: document.getElementById('endPrompt').classList.contains('show'), pres: a.ui.isPresenter(), playing: a.playing, active: document.activeElement && (document.activeElement.id || document.activeElement.tagName) }; });
  const reach = async () => { await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(1, { jump: true }); a.setPlaying && a.setPlaying(true); for (let k = 0; k < 9; k++) a.fastForward(30); }); await page.waitForTimeout(1200); };
  const log = async (l) => console.log(l, JSON.stringify(await st()));
  await reach(); await log('reach'); await page.screenshot({ path: S + 'recap1440.png' });
  await page.keyboard.press('Escape'); await page.waitForTimeout(300); await log('after Esc');
  await reach(); await log('reach2');
  await page.mouse.click(60, 450); await page.waitForTimeout(400); await log('scrim click');
  // fire again
  await reach(); await page.click('#recapFire'); await page.waitForTimeout(500); await log('fire again');
  await page.evaluate(() => { const a = NF.appInstance; for (let k = 0; k < 9; k++) a.fastForward(30); }); await page.waitForTimeout(1200); await log('after replay');
  // explore from it
  await page.click('#recapExplore'); await page.waitForTimeout(400); await log('explore from recap'); await page.keyboard.press('Escape'); await log('esc');
  // jump to 10
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(9, { jump: true, fromAfar: true }); a.fastForward(40); }); await page.waitForTimeout(1200); await log('jump to 10');
  // presenter
  await page.evaluate(() => { NF.appInstance.ui.togglePresenter(true); }); await reach(); await log('presenter reach');
  await page.evaluate(() => NF.appInstance.ui.togglePresenter(false)); await log('presenter off');
  // keyboard while open
  await reach(); await log('reach kb'); await page.keyboard.press('Space'); await page.waitForTimeout(200); await log('space'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(500); await log('left');
  await reach(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); await log('right at end');
  await reach(); await page.keyboard.press('r'); await page.waitForTimeout(300); await log('r');
  // collapsed narr
  await page.evaluate(() => NF.appInstance.ui.setCollapsed(true)); await reach(); await log('collapsed'); await page.screenshot({ path: S + 'recap_collapsed.png' }); await page.evaluate(() => NF.appInstance.ui.setCollapsed(false));
  // menu open while reaching
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(1, { jump: true }); a.ui.openMenu('help'); for (let k = 0; k < 9; k++) a.fastForward(30); }); await page.waitForTimeout(1200); await log('menu open during'); await page.screenshot({ path: S + 'recap_menu.png' });
  await page.evaluate(() => NF.appInstance.ui.closeMenus());
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(1, { jump: true }); a.ui.openMenu('settings'); for (let k = 0; k < 9; k++) a.fastForward(30); }); await page.waitForTimeout(1200); await log('settings open during'); await page.screenshot({ path: S + 'recap_settings.png' });
  await page.evaluate(() => NF.appInstance.ui.closeMenus()); await log('closeMenus');
  // open menu while recap open
  await reach(); await page.keyboard.press('?'); await page.waitForTimeout(300); await log('? with recap'); await page.keyboard.press('Escape'); await log('esc');
  await reach(); await page.keyboard.press('m'); await page.waitForTimeout(500); await log('m with recap'); await page.screenshot({ path: S + 'recap_math.png' });
  // camera
  const cam = await page.evaluate(() => { const c = NF.appInstance.ctx.camera.position; return [c.x, c.y, c.z]; }); console.log('cam', cam);
  // sizes
  for (const [w, h] of [[1280, 800], [1024, 768]]) { await page.setViewportSize({ width: w, height: h }); await page.evaluate(() => NF.appInstance.ui.closeMenus()); await reach(); await page.waitForTimeout(500);
    const g = await page.evaluate(() => { const r = document.getElementById('recap').getBoundingClientRect(); const out = {}; for (const id of ['narr','controls','topbar','endPrompt']) { const q = document.getElementById(id).getBoundingClientRect(); out[id] = !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom); } return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), vh: innerHeight, vw: innerWidth, sh: document.getElementById('recap').scrollHeight, ch: document.getElementById('recap').clientHeight, overlaps: out }; });
    console.log(w, JSON.stringify(g)); await page.screenshot({ path: S + `recap_${w}.png` }); }
  await browser.close();
})();
