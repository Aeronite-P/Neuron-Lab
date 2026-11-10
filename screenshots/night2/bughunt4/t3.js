const { launch, S } = require('./h.js');
(async () => {
  const { browser, page } = await launch();
  const ns = () => page.evaluate(() => { const n = document.getElementById('pNotes'); const r = n.getBoundingClientRect(); return { cls: document.body.classList.contains('p-notes'), pres: NF.appInstance.ui.isPresenter(), vis: r.height > 0 && getComputedStyle(n).visibility !== 'hidden' && getComputedStyle(n).opacity !== '0', txt: n.textContent.slice(0, 30), i: NF.appInstance.T.i, mode: NF.appInstance.mode, btn: document.getElementById('pNotesBtn').getAttribute('aria-pressed') }; });
  const log = async l => console.log(l, JSON.stringify(await ns()));
  await page.keyboard.press('n'); await log('N normal');
  await page.keyboard.press('p'); await page.keyboard.press('n'); await log('P,N');
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); await log('right');
  await page.evaluate(() => NF.appInstance.enterStage(6, { jump: true, fromAfar: true })); await log('stage7');
  await page.evaluate(() => NF.appInstance.enterScenario('race')); await page.waitForTimeout(500); await log('presenter+explore'); await page.screenshot({ path: S + 'notes_explore.png' });
  await page.keyboard.press('n'); await log('N in explore'); 
  await page.evaluate(() => NF.appInstance.exitScenario()); await page.waitForTimeout(300); await log('back to tour');
  await page.keyboard.press('p'); await log('P off'); await page.keyboard.press('p'); await log('P on again (notes remembered?)');
  // notes + recap
  await page.keyboard.press('p');
  await page.keyboard.press('n'); // not presenter
  await page.evaluate(() => { NF.appInstance.ui.togglePresenter(true); NF.appInstance.ui.toggleNotes(true); const a = NF.appInstance; a.enterStage(1, { jump: true }); for (let k = 0; k < 9; k++) a.fastForward(30); a.ui.togglePresenter(false); }); await page.waitForTimeout(800); await log('notes+recap');
  await page.screenshot({ path: S + 'notes_recap.png' });
  // presenter->recap after leaving presenter at end
  console.log('recap open', await page.evaluate(() => NF.appInstance.ui.isRecap()));
  // presenter then Notes button overlap with strip at narrow widths
  await page.evaluate(() => { NF.appInstance.ui.togglePresenter(true); NF.appInstance.ui.toggleNotes(true); NF.appInstance.enterStage(7,{jump:true}); });
  for (const w of [1440, 1024, 768]) { await page.setViewportSize({ width: w, height: 800 }); await page.waitForTimeout(300); const g = await page.evaluate(() => { const rr = id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }; const n = rr('pNotes'), s = rr('pStrip'), t = rr('pTitle'); return { n, s, t, ov: !(n[2] < s[0] || n[0] > s[2] || n[3] < s[1] || n[1] > s[3]), vw: innerWidth }; }); console.log(w, JSON.stringify(g)); await page.screenshot({ path: S + `notes_${w}.png` }); }
  await browser.close();
})();
