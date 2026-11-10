const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
(async () => {
  const br = await pw[process.argv[2]].launch({ headless: true });
  const page = await br.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('file://' + ROOT + '/index.html');
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
  for (const [n, c] of [['stage4', 3], ['stage9', 8], ['stage10', 9], ['race', 'race'], ['noise', 'noise']]) {
    await page.evaluate((c) => { const a = NF.appInstance; if (a.mode === 'explore') a.exitScenario(); if (typeof c === 'number') a.enterStage(c, { jump: true, fromAfar: true }); else a.enterScenario(c); }, c);
    await page.waitForTimeout(1500);
    const f = await page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); (function f(t) { n++; if (t - t0 < 4000) requestAnimationFrame(f); else res(n / ((t - t0) / 1000)); })(t0); }));
    console.log(process.argv[2], n, 'rAF fps', f.toFixed(1));
  }
  await br.close();
})();
