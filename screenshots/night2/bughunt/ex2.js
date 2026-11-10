const { launch, OUT, st } = require('./lib.js');
(async () => {
  const { browser, page, logs } = await launch();
  const click = (t, o) => page.locator('#scenarioControls button', { hasText: t }).first().click(o);
  const ro = () => page.evaluate(() => (document.querySelector('#scenarioControls .readout') || {}).innerText);
  const slide = (v) => page.evaluate((v) => { const s = document.querySelector('#scenarioControls input[type=range]'); s.value = v; s.dispatchEvent(new Event('input')); }, v);
  const enter = async (id) => { await page.click('#btnExplore'); await page.locator('#scnList .scn').nth(id).click(); await page.waitForTimeout(400); };
  // ms slider then immediate exit (pending rebuild timeout)
  await enter(4); await slide(39); await page.click('#backToTour'); await page.waitForTimeout(500);
  console.log('ms slider->exit', JSON.stringify(await st(page)));
  // ms slider then switch scenario instantly
  await enter(4); await slide(37); await page.evaluate(() => { NF.appInstance.enterScenario('race'); }); await page.waitForTimeout(500);
  console.log('ms slider->switch race, readout:', await ro());
  await page.screenshot({ path: OUT + 'ex_ms_to_race.jpg', type: 'jpeg', quality: 70 });
  // double click fire in each
  await click('Fire both'); await click('Fire both'); await page.waitForTimeout(800); console.log('race double fire', await ro());
  await page.waitForTimeout(6000); console.log('race after 6s', await ro());
  await page.screenshot({ path: OUT + 'ex_race_run.jpg', type: 'jpeg', quality: 70 });
  // back mid-run
  await click('Fire both'); await page.waitForTimeout(500); await page.click('#backToTour'); await page.waitForTimeout(1500);
  console.log('after race back', JSON.stringify(await st(page)));
  // refract: double click push twice, slider
  await enter(1); await click('Push twice'); await click('Push twice'); await page.waitForTimeout(500); await click('Long'); await click('Stronger'); await page.waitForTimeout(3000); console.log('refract', await ro());
  await page.screenshot({ path: OUT + 'ex_refract.jpg', type: 'jpeg', quality: 70 });
  // switch directly to drugs w/o back
  await enter(3); await click('TTX'); await click('Push once'); await page.waitForTimeout(300); await click('Lidocaine'); await click('6 fast pushes'); await click('6 fast pushes'); await page.waitForTimeout(4000); console.log('drugs', await ro());
  await page.screenshot({ path: OUT + 'ex_drugs.jpg', type: 'jpeg', quality: 70 });
  await enter(3); await page.waitForTimeout(1000); console.log('drugs re-enter', await ro()); await page.screenshot({ path: OUT + 'ex_drugs_reenter.jpg', type: 'jpeg', quality: 70 });
  // rate slider extremes
  await enter(2); for (const v of [0, 1, 0.5, 0, 1]) { await slide(v); await page.waitForTimeout(1500); console.log('rate slider', v, await ro()); }
  await page.screenshot({ path: OUT + 'ex_rate_max.jpg', type: 'jpeg', quality: 70 });
  await slide(0); await page.waitForTimeout(1500); console.log('rate 0', await ro()); await page.screenshot({ path: OUT + 'ex_rate_0.jpg', type: 'jpeg', quality: 70 });
  // ms extremes
  await enter(4); const ms = await page.evaluate(() => { const s = document.querySelector('#scenarioControls input[type=range]'); return [s.min, s.max]; }); console.log('ms slider range', ms);
  for (const v of [ms[0], ms[1]]) { await slide(v); await page.waitForTimeout(400); await click('Send a signal'); await page.waitForTimeout(3000); console.log('ms', v, await ro()); }
  await click('Severe'); await click('Send a signal'); await click('Send a signal'); await page.waitForTimeout(3000); console.log('ms severe', await ro());
  await page.screenshot({ path: OUT + 'ex_ms_severe.jpg', type: 'jpeg', quality: 70 });
  // dendrite
  await enter(5); for (const t of ['Two inputs, together', 'Two inputs, far apart', 'Inhibition alone']) { await click(t); await click(t); await page.waitForTimeout(2500); console.log('dendrite', t, await ro()); }
  await page.screenshot({ path: OUT + 'ex_dendrite.jpg', type: 'jpeg', quality: 70 });
  await enter(6); for (const t of ['4×', 'Push', 'Normal', 'Push']) { await click(t); await page.waitForTimeout(1500); console.log('kplus', t, await ro()); }
  await enter(7); await click('Send one spike'); await click('Send one spike'); await page.waitForTimeout(4000); console.log('energy', await ro());
  await page.screenshot({ path: OUT + 'ex_energy.jpg', type: 'jpeg', quality: 70 });
  await enter(8); for (const t of ['Many', 'Same push', 'Same push', 'Few', 'Same push']) { await click(t); await page.waitForTimeout(800); } console.log('noise', await ro());
  // keys in explore
  for (const k of ['ArrowRight', 'ArrowLeft', ' ', ' ', 'l', 'l', 'm', 'm', 'p', 'p', '?', 'Escape']) { await page.keyboard.press(k); await page.waitForTimeout(100); }
  console.log('after keys', JSON.stringify(await st(page)));
  await page.keyboard.press('r'); await page.waitForTimeout(500); console.log('after r', JSON.stringify(await st(page)));
  console.log('logs', logs);
  await browser.close();
})();
