const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page, logs } = await launch();
  const ids = ['race','refract','rate','drugs','ms','dendrite','kplus','energy','noise'];
  const tourPose = [];
  // reference tour poses
  const ref = {};
  for (const stg of [0, 1, 3, 8, 9]) { await page.evaluate((i) => { const a = NF.appInstance; a.enterStage(i, {jump:true, fromAfar:true}); a.fastForward(14); }, stg); ref[stg] = (await st(page)).cam; }
  const dist = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  for (const id of ids) {
    for (const stg of [0, 1, 4, 8, 9]) {
      await page.evaluate((i) => { const a = NF.appInstance; a.enterStage(i, {jump:true, fromAfar:true}); a.fastForward(5); }, stg);
      await page.evaluate((id) => NF.appInstance.enterScenario(id), id);
      await page.evaluate(() => NF.appInstance.fastForward(5));
      const info = await page.evaluate(() => ({ btns: [...document.querySelectorAll('#scenarioControls button')].map(b => b.textContent.trim()), sliders: document.querySelectorAll('#scenarioControls input[type=range]').length, ro: (document.querySelector('#scenarioControls .readout')||{}).innerText, mode: NF.appInstance.mode, title: document.getElementById('narrTitle').textContent, step: document.getElementById('narrStep').textContent, clock: document.getElementById('clock').textContent, end: document.getElementById('endPrompt').classList.contains('show') }));
      if (stg === 0) console.log(id, JSON.stringify(info));
      else if (info.clock || info.end || info.mode !== 'explore') console.log('  LINGER', id, 'from', stg+1, JSON.stringify({clock: info.clock, end: info.end, mode: info.mode}));
      await page.evaluate(() => NF.appInstance.exitScenario());
      await page.evaluate(() => NF.appInstance.fastForward(8));
      const s = await st(page);
      const want = ref[stg] ? ref[stg] : null;
      // after exit, enterStage(T.i) re-run
      const stageNow = s.i;
      console.log(`  ${id} from stage ${stg+1} -> back at stage ${stageNow+1} mode ${s.mode}`, 'step', await page.evaluate(()=>document.getElementById('narrStep').textContent), want ? 'camdist ' + dist(s.cam, want).toFixed(3) : '');
    }
  }
  console.log('logs', logs);
  await browser.close();
})();
