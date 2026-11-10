const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page } = await launch();
  const t0 = Date.now(); let last = -1; const times = [];
  await page.evaluate(() => NF.appInstance.enterStage(0, {instant:true}));
  const shotAt = {}; 
  while (Date.now() - t0 < 330000) {
    const s = await st(page);
    const el = (Date.now() - t0) / 1000;
    if (s.i !== last) { times.push([s.i, el.toFixed(1)]); console.log('stage', s.i + 1, 'entered at', el.toFixed(1), 's'); last = s.i; }
    // shots at t=2, 6 of each stage
    for (const k of [2, 5]) { const key = s.i + '_' + k; if (s.t >= k && !shotAt[key]) { shotAt[key] = 1; await page.screenshot({ path: OUT + `rt_s${s.i + 1}_t${k}.jpg`, type: 'jpeg', quality: 70 }); } }
    if (s.i === 9 && s.done) { console.log('end reached', el); await page.waitForTimeout(1500); await page.screenshot({ path: OUT + 'rt_s10_end.jpg', type: 'jpeg', quality: 70 }); const fps = await page.evaluate(() => NF.appInstance.fps.value); console.log('fps', fps, 'end prompt', await page.evaluate(() => document.getElementById('end') ? document.getElementById('end').className : 'n/a')); break; }
    await page.waitForTimeout(250);
  }
  console.log(JSON.stringify(times));
  await browser.close();
})();
