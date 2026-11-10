const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
const OUT = ROOT + '/screenshots/night2/compat/';
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const ctx = await br.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(1500);
  const fs = () => page.evaluate(() => { const g = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return `${c.fontSize}/${c.lineHeight} w${c.fontWeight} color ${c.color} (box ${Math.round(r.width)}x${Math.round(r.height)})`; }; return { narrBody: g('#narrBody'), narrBodyP: g('#narrBody p'), narrTitle: g('#narrTitle'), narrEyebrow: g('#narrStep'), stepLabel: g('.step.current .lbl'), stepLabelOther: g('.step:not(.current)'), stepNum: g('.step .num'), mathBody: g('#math'), mathP: g('#math p'), mathH: g('#math h3, #math h2, #math h4'), mathFormula: g('#math .formula, #math code, #math .eq'), meterLabel: g('#meterLabel'), footnote: g('#scaleText'), pTitle: g('#pTitle'), pStage: g('#pStage'), pName: g('#pName'), pStripBtn: g('#pStrip button'), btn: g('#cFire'), brand: g('#brand'), ionLabels: g('#labels > *') }; });
  console.log('NORMAL stage 7', JSON.stringify(await (async () => { await page.evaluate(() => { const a = NF.appInstance; a.enterStage(6, { jump: true, fromAfar: true }); a.fastForward(5); }); await page.evaluate(() => NF.appInstance.ui.setCollapsed && 0); await page.keyboard.press('m'); await page.waitForTimeout(500); return fs(); })(), null, 1));
  await page.screenshot({ path: OUT + 'proj1920_normal_math_stage7.jpg', type: 'jpeg', quality: 80 });
  await page.keyboard.press('m');
  for (const [i, t] of [[5, 6], [8, 8]]) {
    await page.evaluate(([i, t]) => { const a = NF.appInstance; a.enterStage(i, { jump: true, fromAfar: true }); a.fastForward(t); a.ui.togglePresenter(true); }, [i, t]);
    await page.waitForTimeout(800);
    console.log('PRESENTER stage', i + 1, JSON.stringify(await fs(), null, 1));
    await page.screenshot({ path: OUT + `proj1920_presenter_stage${i + 1}.jpg`, type: 'jpeg', quality: 80 });
    await page.evaluate(() => NF.appInstance.ui.togglePresenter(false));
  }
  await page.evaluate(() => { const a = NF.appInstance; a.enterStage(8, { jump: true, fromAfar: true }); a.fastForward(8); });
  await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + 'proj1920_normal_stage9.jpg', type: 'jpeg', quality: 80 });
  // heap / memory
  const heap = () => page.evaluate(() => { const m = performance.memory; return { used: +(m.usedJSHeapSize / 1048576).toFixed(1), total: +(m.totalJSHeapSize / 1048576).toFixed(1) }; });
  await page.evaluate(() => { const a = NF.appInstance; a.enterStage(0, { jump: true, fromAfar: true }); });
  await page.waitForTimeout(500); await page.evaluate(() => window.gc && gc());
  const h0 = await heap(); const geo0 = await page.evaluate(() => JSON.stringify(NF.appInstance.ctx.renderer.info.memory));
  const hs = [h0];
  for (let k = 0; k < 4; k++) { await page.evaluate(() => { const a = NF.appInstance; for (let s = 0; s < 150; s++) { a.fastForward(1); } }); await page.evaluate(() => window.gc && gc()); hs.push(await heap()); }
  const geo1 = await page.evaluate(() => JSON.stringify(NF.appInstance.ctx.renderer.info.memory));
  console.log('HEAP after each 150 s of fastForward (total 600s):', JSON.stringify(hs), 'GL mem before', geo0, 'after', geo1);
  console.log('stage after:', await page.evaluate(() => NF.appInstance.T.i + ' mode ' + NF.appInstance.mode + ' autoAdvance ' + JSON.stringify(NF.settings)));
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
