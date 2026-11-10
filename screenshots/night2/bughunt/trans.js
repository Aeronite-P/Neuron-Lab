const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page } = await launch();
  const snap = () => page.evaluate(() => { const a = NF.appInstance; const c = a.ctx.camera.position; const L = [...document.querySelectorAll('#labels *')].filter(e => e.textContent.trim() && e.offsetParent !== null && getComputedStyle(e).opacity > 0.05 && getComputedStyle(e).visibility !== 'hidden').map(e => e.textContent.trim().slice(0, 30)); return { cam: [c.x, c.y, c.z], title: document.getElementById('narrTitle').textContent, stepcur: [...document.querySelectorAll('.step.current')].map(e => e.dataset.i).join(), L: [...new Set(L)], end: document.getElementById('endPrompt').classList.contains('show'), clock: document.getElementById('clock') ? document.getElementById('clock').textContent : '', V: a.MS.V, mfade: a.membrane.fade, sfade: a.synapse.fade, nfade: a.neuron.fade }; });
  const ref = [];
  for (let i = 0; i < 10; i++) { await page.evaluate((i) => { const a = NF.appInstance; a.exitScenario && 0; a.enterStage(i, { jump: true, fromAfar: true }); a.fastForward(14); }, i); ref.push(await snap()); }
  console.log('ref labels', ref.map((r, i) => i + ':' + r.L.join('|')).join('\n'));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  let bad = 0;
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
    if (a === b) continue;
    await page.evaluate(([a, b]) => { const A = NF.appInstance; A.enterStage(a, { jump: true, fromAfar: true }); A.fastForward(3.3); A.enterStage(b, { jump: true, fromAfar: true }); A.fastForward(14); }, [a, b]);
    const s = await snap();
    const d = dist(s.cam, ref[b].cam); const scale = b === 0 || (b >= 2 && b <= 7) ? 0.05 : 1;
    const extraL = s.L.filter(x => !ref[b].L.includes(x));
    if (d > (b >= 2 && b <= 7 ? 0.002 : 0.5) || s.title !== ref[b].title || extraL.length || Math.abs(s.V - ref[b].V) > 8 || s.clock.replace(/[\d.]+/g,'#') !== ref[b].clock.replace(/[\d.]+/g,'#')) { bad++; console.log('DIFF', a + 1, '->', b + 1, 'camdist', d.toFixed(4), 'titleOK', s.title === ref[b].title, 'extraLabels', extraL, 'V', s.V.toFixed(1), ref[b].V.toFixed(1), 'clock', s.clock, '/', ref[b].clock); }
  }
  console.log('pair mismatches', bad);
  // pause mid-flight then jump
  await page.evaluate(() => { const A = NF.appInstance; A.enterStage(1, { jump: true }); A.fastForward(1); A.enterStage(2); A.fastForward(0.5); A.setPlaying(false); });
  await page.evaluate(() => { const A = NF.appInstance; A.enterStage(8, { jump: true, fromAfar: true }); A.fastForward(10); });
  console.log('paused jump', JSON.stringify(await st(page)), 'paused ff moves? ');
  await page.evaluate(() => NF.appInstance.setPlaying(true));
  console.log('console issues', await page.evaluate(()=>1));
  await browser.close();
})();
