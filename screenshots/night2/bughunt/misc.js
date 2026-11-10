const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page, logs } = await launch();
  const hold = () => page.evaluate(() => document.getElementById('holdFill').style.width);
  await page.evaluate(() => { const a = NF.appInstance; a.enterStage(9, {jump:true, fromAfar:true}); a.fastForward(40); });
  console.log('s10 hold bar after 40s', await hold(), 'end', await page.evaluate(() => document.getElementById('endPrompt').classList.contains('show')));
  // Fire again from every stage / in each scenario
  for (let i = 0; i < 10; i++) { await page.evaluate((i) => { const a = NF.appInstance; a.enterStage(i, {jump:true, fromAfar:true}); a.fastForward(2); }, i); await page.click('#cFire'); await page.waitForTimeout(100); const s = await st(page); if (s.i !== 1) console.log('FIRE from', i + 1, '->', s.i + 1); }
  for (const id of ['race','refract','rate','drugs','ms','dendrite','kplus','energy','noise']) {
    await page.evaluate((id) => { NF.appInstance.enterScenario(id); NF.appInstance.fastForward(3); }, id);
    await page.click('#cFire'); await page.waitForTimeout(600);
    const info = await page.evaluate(() => ({ mode: NF.appInstance.mode, ro: (document.querySelector('#scenarioControls .readout')||{}).innerText, ctrls: !!document.querySelector('#scenarioControls button,#scenarioControls input') }));
    console.log('Fire in', id, JSON.stringify(info));
    await page.evaluate(() => NF.appInstance.exitScenario());
  }
  // Fire again with pause
  await page.evaluate(() => { NF.appInstance.enterStage(5, {jump:true}); NF.appInstance.setPlaying(false); }); await page.click('#cFire'); console.log('fire while paused playing->', await page.evaluate(() => NF.appInstance.playing));
  // paused jump: does camera fly/narration swap in real time
  await page.evaluate(() => NF.appInstance.setPlaying(false)); await page.click('.step[data-i="8"]'); await page.waitForTimeout(1500);
  console.log('paused jump to 9:', JSON.stringify(await st(page)), await page.evaluate(() => document.getElementById('narrTitle').textContent));
  await page.screenshot({ path: OUT + 'paused_jump_s9.jpg', type: 'jpeg', quality: 60 });
  await page.click('#cPlay');
  // speed change mid-stage + 0.25 camera
  await page.click('.step[data-i="0"]'); await page.click('.seg button[data-speed="0.25"]'); await page.waitForTimeout(3000); console.log('0.25x s1 t after 3s', (await st(page)).t); await page.click('.seg button[data-speed="1"]');
  // restart during stage 10
  await page.evaluate(() => { NF.appInstance.enterStage(9, {jump:true, fromAfar:true}); NF.appInstance.fastForward(9); });
  await page.click('#cRestart'); await page.waitForTimeout(3000); console.log('restart from s10', JSON.stringify(await st(page)), await page.evaluate(() => ({ clock: document.getElementById('clock').textContent, sf: NF.appInstance.synapse.fade, mf: NF.appInstance.membrane.fade })));
  await page.screenshot({ path: OUT + 'restart_from_s10.jpg', type: 'jpeg', quality: 60 });
  // 9<->10 flicker
  for (const [a, b] of [[8, 9], [9, 8]]) { await page.evaluate((a) => { NF.appInstance.enterStage(a, {jump:true, fromAfar:true}); NF.appInstance.fastForward(14); }, a); await page.click(`.step[data-i="${b}"]`); await page.waitForTimeout(400); await page.screenshot({ path: OUT + `trans_${a+1}_${b+1}_0.4s.jpg`, type: 'jpeg', quality: 60 }); }
  // stage 10 synapse tally persistence & clock
  await page.evaluate(() => { const a = NF.appInstance; for (let k = 0; k < 4; k++) { a.enterStage(9, {jump:true}); a.fastForward(14); } });
  console.log('s10 clock after 4 visits', await page.evaluate(() => document.getElementById('clock').textContent));
  await page.evaluate(() => { NF.appInstance.enterStage(0, {jump:true}); NF.appInstance.enterStage(9, {jump:true}); NF.appInstance.fastForward(1); });
  console.log('s10 tally persists after leaving/reentering:', await page.evaluate(() => document.getElementById('clock').textContent));
  console.log('logs', logs);
  await browser.close();
})();
