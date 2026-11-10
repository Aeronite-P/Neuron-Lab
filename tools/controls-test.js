// Drives the UI with real clicks and keys and checks the resulting state.
// Usage: node tools/controls-test.js
const path = require('path');
const PW = process.env.PW || require('path').join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 900) } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(600);
  const S = () => page.evaluate(() => { const a = NF.appInstance; return { stage: a.T.i, playing: a.playing, speed: a.speed, labels: NF.settings.labels, presenter: document.body.classList.contains('presenter'), math: document.getElementById('math').classList.contains('open'), help: document.getElementById('help').classList.contains('open'), explore: document.getElementById('explore').classList.contains('open'), mode: a.mode, collapsed: document.getElementById('narr').classList.contains('collapsed') }; });
  let fails = 0;
  const ok = (name, cond, st) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + JSON.stringify(st))); if (!cond) fails++; };
  let s;
  await page.keyboard.press('ArrowRight'); s = await S(); ok('→ goes to stage 2', s.stage === 1, s);
  await page.keyboard.press('ArrowRight'); s = await S(); ok('→ goes to stage 3', s.stage === 2, s);
  await page.keyboard.press('ArrowLeft'); s = await S(); ok('← back to stage 2', s.stage === 1, s);
  await page.keyboard.press(' '); s = await S(); ok('Space pauses', s.playing === false, s);
  await page.keyboard.press(' '); s = await S(); ok('Space plays', s.playing === true, s);
  await page.click('#cPlay'); s = await S(); ok('play button pauses', s.playing === false, s);
  await page.click('#cPlay'); s = await S(); ok('play button plays', s.playing === true, s);
  await page.click('#cNext'); s = await S(); ok('next button', s.stage === 2, s);
  await page.click('#cPrev'); s = await S(); ok('prev button', s.stage === 1, s);
  await page.click('.step[data-i="6"]'); s = await S(); ok('click step 7 jumps', s.stage === 6, s);
  await page.click('.seg button[data-speed="0.25"]'); s = await S(); ok('speed 0.25', s.speed === 0.25, s);
  await page.click('.seg button[data-speed="0.5"]'); s = await S(); ok('speed 0.5', s.speed === 0.5, s);
  await page.click('.seg button[data-speed="1"]'); s = await S(); ok('speed 1', s.speed === 1, s);
  await page.keyboard.press('l'); s = await S(); ok('L toggles labels off', s.labels === false, s);
  await page.click('#cLabels'); s = await S(); ok('Labels button toggles on', s.labels === true, s);
  await page.keyboard.press('m'); s = await S(); ok('M opens math', s.math === true, s);
  await page.click('#btnMath'); s = await S(); ok('Math button closes', s.math === false, s);
  await page.keyboard.press('?'); s = await S(); ok('? opens help', s.help === true, s);
  await page.keyboard.press('Escape'); s = await S(); ok('Esc closes help', s.help === false, s);
  await page.keyboard.press('p'); s = await S(); ok('P presenter on', s.presenter === true, s);
  await page.click('#pNext'); s = await S(); ok('presenter next works', s.stage === 7, s);
  await page.keyboard.press('p'); s = await S(); ok('P presenter off', s.presenter === false, s);
  await page.keyboard.press('r'); s = await S(); ok('R restarts to stage 1', s.stage === 0 && s.playing, s);
  await page.click('#cFire'); s = await S(); ok('Fire again goes to the input stage', s.stage === 1, s);
  await page.click('#narrCollapse'); s = await S(); ok('narration collapses', s.collapsed === true, s);
  await page.click('#narrTab'); s = await S(); ok('narration expands', s.collapsed === false, s);
  await page.click('#btnExplore'); s = await S(); ok('Explore menu opens', s.explore === true, s);
  await page.keyboard.press('Escape'); s = await S(); ok('Esc closes Explore', s.explore === false, s);
  // rapid clicking / jumping mid-animation
  for (let i = 0; i < 30; i++) { await page.click(`.step[data-i="${i % 10}"]`); }
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(500);
  s = await S(); ok('survives rapid jumping', s.stage >= 0, s);
  // let it auto-advance through everything at full speed
  await page.evaluate(() => { const a = NF.appInstance; a.enterStage(0, { jump: true }); for (let k = 0; k < 10; k++) a.fastForward(30); });
  s = await S(); ok('auto-advance reaches the last stage', s.stage === 9, s);
  // T0-02: presenter + Explore keeps the scenario controls reachable
  await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(true); a.enterScenario('race'); });
  await page.waitForTimeout(400);
  let pc = await page.evaluate(() => { const b = [...document.querySelectorAll('#scenarioControls button')].find(x => x.textContent.trim().startsWith('Fire')); const r = b && b.getBoundingClientRect(); const back = document.getElementById('pBack'); const br = back.getBoundingClientRect(); return { fire: !!(r && r.width > 0 && r.height > 0), inP: !!document.querySelector('#pControls #scenarioControls'), back: br.width > 0 && back.textContent.trim() === 'Back to the tour', prev: document.getElementById('pPrev').getBoundingClientRect().width === 0 }; });
  ok('presenter+Explore: a visible Fire button is in the strip area', pc.fire && pc.inP, pc);
  ok('presenter+Explore: strip shows Back to the tour, no prev/next', pc.back && pc.prev, pc);
  await page.keyboard.press('p'); await page.waitForTimeout(100);
  pc = await page.evaluate(() => ({ inNarr: !!document.querySelector('#narr #scenarioControls'), pBackHidden: document.getElementById('pBack').getBoundingClientRect().width === 0 }));
  ok('leaving presenter puts the controls back inside #narr', pc.inNarr, pc);
  await page.evaluate(() => NF.appInstance.ui.togglePresenter(true)); await page.click('#pBack'); await page.waitForTimeout(300);
  s = await S(); ok('Back to the tour from the presenter strip', s.mode !== 'explore' && await page.evaluate(() => !document.body.classList.contains('explore')), s);
  await page.keyboard.press('p');
  // T0-08: the eyebrow and the title change together (never "Stage N+1" over the old title)
  const sw = await page.evaluate(() => new Promise(res => { const a = NF.appInstance; a.enterStage(0, { jump: true, instant: true }); a.enterStage(1, { jump: true }); const t0 = document.getElementById('narrTitle').textContent, e0 = document.getElementById('narrStep').textContent; setTimeout(() => res({ t0, e0, t1: document.getElementById('narrTitle').textContent, e1: document.getElementById('narrStep').textContent, expect: NF.TEXT.stages[1].title }), 700); }));
  ok('stage swap: eyebrow stays with old title until the swap', sw.e0 === 'Stage 1 of 10', sw);
  ok('stage swap: eyebrow and title both updated afterwards', sw.e1 === 'Stage 2 of 10' && sw.t1 === sw.expect, sw);
  // T0-03: narration scroll resets to the top on a stage change
  await page.evaluate(() => { const n = document.getElementById('narr'); n.scrollTop = 40; NF.appInstance.enterStage(2, { jump: true, instant: true }); });
  ok('narration scroll resets to top on stage change', await page.evaluate(() => document.getElementById('narr').scrollTop === 0));
  const nan = await page.evaluate(() => { const a = NF.appInstance; return [a.MS.V, a.ctx.camera.position.x, a.ctx.camera.position.y].some(v => !isFinite(v)); });
  ok('no NaN in model/camera after a full run', !nan);
  console.log(errs.length ? 'CONSOLE:\n' + [...new Set(errs)].join('\n') : 'console: clean');
  console.log(fails ? fails + ' FAILED' : 'all controls passed');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
