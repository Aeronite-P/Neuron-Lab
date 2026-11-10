const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const keys = ['Space', 'ArrowRight', 'ArrowLeft', 'r', 'l', 'm', 'p', 'n', '?', 'Escape'];
  const clicks = ['#btnExplore', '#btnMath', '#btnSettings', '#btnHelp', '#cFire', '#cNext', '#cPrev', '#cPlay', '#cCam', '#cLabels', '#pBack', '#backToTour', '#pNotesBtn', '#pNext', '#pPrev', '#narrCollapse', '#narrTab', '#mythsRow', '#recapFire', '#recapExplore', '#recapScrim', '#scrim', '#endExplore'];
  const check = async (tag) => { const r = await page.evaluate(() => { const a = NF.appInstance; const c = a.ctx.camera.position; const bad = [c.x, c.y, c.z, a.MS.V].some(v => !isFinite(v)); const menus = [...document.querySelectorAll('.menu.open')].map(e => e.id); const scr = document.getElementById('scrim').classList.contains('open'); const rs = document.getElementById('recapScrim').classList.contains('open'); return { bad, menus, scr, rs, recap: a.ui.isRecap(), V: a.MS.V }; }); if (r.bad || (r.scr && !r.menus.length) || (r.rs && !r.recap) || (!r.rs && r.recap)) console.log('PROBLEM', tag, JSON.stringify(r)); return r; };
  const trace = [];
  for (let n = 0; n < 400; n++) {
    const x = rnd(); let act;
    try {
      if (x < 0.35) { act = 'key ' + keys[Math.floor(rnd() * keys.length)]; await page.keyboard.press(act.slice(4)); }
      else if (x < 0.55) { const i = 1 + Math.floor(rnd() * 10); act = 'step ' + i; await page.locator(`.step[data-i="${i - 1}"]`).click({ timeout: 800, force: true }); }
      else if (x < 0.62) { act = 'toEnd'; await page.evaluate(() => { const a = NF.appInstance; if (a.mode === 'tour') { a.enterStage(1, { jump: true }); for (let k = 0; k < 9; k++) a.fastForward(30); } }); }
      else if (x < 0.68) { act = 'myth'; await page.evaluate(() => { const a = NF.appInstance; a.ui.openMenu('myths'); }); await page.locator('#mythList li button').nth(Math.floor(rnd() * 10)).click({ timeout: 800 }); }
      else if (x < 0.72) { act = 'scn'; await page.evaluate((i) => { NF.appInstance.enterScenario(NF.TEXT.scenarios[i % NF.TEXT.scenarios.length].id); }, Math.floor(rnd() * 20)); }
      else { act = 'click ' + clicks[Math.floor(rnd() * clicks.length)]; await page.click(act.slice(6), { timeout: 600, force: true }); }
    } catch (e) { act += ' (skip)'; }
    trace.push(act);
    await page.waitForTimeout(40);
    if (n % 10 === 9) { const r = await check(n + ' ' + trace.slice(-10).join(' > ')); }
  }
  // settle
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  const f = await check('final'); console.log('final', JSON.stringify(f), await page.evaluate(() => [NF.appInstance.mode, NF.appInstance.ui.isPresenter(), document.querySelectorAll('.menu.open').length]));
  await page.screenshot({ path: S + 'fuzz_final.png' });
  await browser.close();
})();
