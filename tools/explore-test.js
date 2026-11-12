// Smoke-tests every Explore scenario: enter, run, screenshot, check console + outcome text.
// Usage: node tools/explore-test.js [outDir]
const path = require('path');
const PW = process.env.PW || require('path').join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
const out = process.argv[2] || path.join(__dirname, '..', 'screenshots', 'wip', 'explore');
(async () => {
  require('fs').mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  require('./_noread')(browser);   // the tour's own timings; the reading card has its own checks
  const page = await browser.newPage({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 900) } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(1600);   // past the 1.2 s load mark
  const plan = JSON.parse(process.env.SCN || 'null') || [
    ['race', [['fire', 0], ['ff', 4], ['shot', 'a'], ['ff', 12], ['shot', 'b'], ['expect', 'about fourteen times as long'], ['expect', 'skip ahead'], ['expectMath', 'about 14×']]],
    ['refract', [['click', 'Short'], ['click', 'Push twice'], ['ff', 4], ['shot', 'a'], ['ff', 25], ['shot', 'b'], ['expect', 'potassium channels were still open'], ['expect', 'top firing rate'], ['click', 'Medium'], ['click', 'Stronger'], ['click', 'Push twice'], ['ff', 30], ['shot', 'c'], ['click', 'Long'], ['click', 'Same'], ['click', 'Push twice'], ['ff', 30], ['shot', 'd']]],
    ['rate', [['ff', 10], ['shot', 'a'], ['slider', 0.95], ['ff', 12], ['shot', 'b']]],
    ['drugs', [['click', 'TTX'], ['click', 'Push once'], ['ff', 14], ['shot', 'ttx'], ['click', 'TEA'], ['click', 'Push once'], ['ff', 16], ['shot', 'tea'], ['click', 'Lidocaine'], ['click', '6 fast pushes'], ['ff', 45], ['shot', 'lidofast'], ['click', 'Lidocaine'], ['click', '6 slow pushes'], ['ff', 90], ['shot', 'lidoslow']]],
    // slider then leave / switch at once: the pending rebuild must not throw (T0-01)
    ['ms', [['slider', 38.5], ['exitNow'], ['wait', 300], ['enter', 'ms'], ['slider', 39], ['enter', 'drugs'], ['wait', 300], ['enter', 'ms'], ['slider', 37.5], ['clickExact', 'Severe'], ['enter', 'kplus'], ['wait', 300]]],
    ['ms', [['click', 'Send a signal'], ['ff', 10], ['shot', 'moderate37'], ['slider', 38.5], ['wait', 500], ['click', 'Send a signal'], ['ff', 10], ['shot', 'moderate38.5'], ['expect', 'come and go with heat'], ['clickExact', 'On'], ['wait', 300], ['click', 'Send a signal'], ['ff', 10], ['shot', '4ap'], ['expect', 'Arrived']]],
    ['dendrite', [['click', 'One input'], ['ff', 13], ['shot', 'one'], ['click', 'Two inputs, together'], ['ff', 3], ['shot', 'together_mid'], ['ff', 10], ['shot', 'together'], ['expect', 'counts its inputs'], ['click', 'Two inputs, far apart'], ['ff', 13], ['shot', 'apart'], ['click', 'Two together + inhibition'], ['ff', 13], ['shot', 'inhib'], ['click', 'Inhibition alone'], ['ff', 13], ['shot', 'inhibOnly']]],
    ['kplus', [['click', 'Push'], ['ff', 12], ['shot', 'normal'], ['expect', 'A normal spike'], ['expectMath', 'Resting voltage'],
      ['clickExact', '7\\.5'], ['ff', 15], ['shot', '1.5'], ['expect', 'firing on its own'], ['expectMath', 'No stable rest'],
      ['click', 'Push'], ['ff', 12], ['shot', '1.5_push'], ['expect', 'keeps firing on its own'],
      ['clickExact', '10'], ['ff', 15], ['shot', '2x'], ['expect', 'small spikes on its own'], ['expectMath', 'No stable rest'],
      ['click', 'Push'], ['ff', 12], ['shot', '2x_push'], ['expect', 'Only small spikes'],
      ['clickExact', '15'], ['ff', 4], ['click', 'Push'], ['ff', 12], ['shot', '3x'], ['expect', 'No spike'], ['expectMath', 'Resting voltage']]],
    ['energy', [['click', 'Send one spike down each'], ['ff', 15], ['shot', 'done'], ['expect', 'a hundred times as much fuel'], ['expectMath', 'oligodendrocytes']]],
    ['noise', [['click', 'Same push'], ['ff', 8], ['click', 'Same push'], ['ff', 8], ['click', 'Same push'], ['ff', 8], ['click', 'Same push'], ['ff', 8], ['shot', 'many'], ['click', 'Few'], ['ff', 20], ['shot', 'few']]]
  ];
  for (const [id, steps] of plan) {
    await page.evaluate((id) => NF.appInstance.enterScenario(id), id);
    await page.evaluate(() => NF.appInstance.fastForward(4));
    for (const [op, arg, n] of steps) {
      if (op === 'ff') await page.evaluate((s) => NF.appInstance.fastForward(s), arg);
      else if (op === 'fire') await page.evaluate(() => NF.appInstance.explore.fire());
      else if (op === 'click') await page.locator('#scenarioControls button', { hasText: arg }).first().click();
      else if (op === 'wait') await page.waitForTimeout(arg);
      else if (op === 'exitNow') await page.evaluate(() => NF.appInstance.exitScenario());
      else if (op === 'enter') await page.evaluate((id) => NF.appInstance.enterScenario(id), arg);
      else if (op === 'clickExact') await page.locator('#scenarioControls button', { hasText: new RegExp('^' + arg + '$') }).first().click();
      else if (op === 'clickNth') await page.locator('#scenarioControls button', { hasText: arg }).nth(n || 0).click();
      else if (op === 'slider') await page.evaluate((v) => { const s = document.querySelector('#scenarioControls input[type=range]'); s.value = v; s.dispatchEvent(new Event('input')); }, arg);
      else if (op === 'expect' || op === 'expectMath') {
        const txt = await page.evaluate((m) => m ? document.getElementById('math').textContent : (document.querySelector('#scenarioControls .readout') || {}).innerText, op === 'expectMath');
        if (!(txt || '').includes(arg)) { errs.push(`expectation failed in ${id}: ${op === 'expectMath' ? 'Math panel' : 'readout'} lacks "${arg}"`); console.log(`  FAIL ${id}: expected "${arg}"`); }
      }
      else if (op === 'shot') {
        await page.waitForTimeout(150);
        await page.screenshot({ path: path.join(out, `${id}_${arg}.png`) });
        const txt = await page.evaluate(() => document.querySelector('#scenarioControls .readout') && document.querySelector('#scenarioControls .readout').innerText);
        console.log(`${id}/${arg}: ${txt}`);
        if (/\d/.test((txt || '').replace(/4-AP/g, ''))) { errs.push(`digits in the ${id}/${arg} readout: ${txt}`); console.log(`  FAIL ${id}/${arg}: readout has digits`); }
      }
    }
  }
  await page.evaluate(() => NF.appInstance.exitScenario());
  await page.evaluate(() => NF.appInstance.fastForward(3));
  const back = await page.evaluate(() => ({ mode: NF.appInstance.mode, stage: NF.appInstance.T.i }));
  console.log('back to tour:', JSON.stringify(back));
  console.log(errs.length ? 'CONSOLE:\n' + [...new Set(errs)].join('\n') : 'console: clean');
  await browser.close();
  if (errs.length) process.exit(1);
})();
