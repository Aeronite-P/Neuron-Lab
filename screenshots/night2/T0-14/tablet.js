// Tablet layout probe (T0-14, T0-15, T3-23). node tablet.js <outdir> <tag>; writes PNGs + prints geometry
const path = require('path'); const { chromium } = require(process.env.PW);
const out = process.argv[2], tag = process.argv[3] || 'x', root = path.join(__dirname, '..', '..', '..');
(async () => {
  const br = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const errs = [];
  for (const [W, H] of [[1024, 768], [768, 1024]]) {
    const sz = `${W}x${H}`;
    const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.join(root, 'index.html'));
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await page.waitForTimeout(1600);
    await page.evaluate(() => { NF.settings.autoAdvance = false; });
    const geo = () => page.evaluate(() => {
      const R = id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      const ov = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const n = R('narr'), c = R('controls'), m = R('math'); const coll = document.getElementById('narr').classList.contains('collapsed');
      const mo = document.getElementById('math').classList.contains('open');
      const sw = document.getElementById('steps'); const steps = [...document.querySelectorAll('.step')].map(s => { const r = s.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
      return { coll, mathOpen: mo, narr: n, controls: c, math: mo ? m : null, narrCtlGap: c[1] - n[3], narrMath: mo && !coll && ov(n, m), mathCtl: mo && ov(m, c), mathH: mo ? +((m[3] - m[1]) / innerHeight).toFixed(3) : 0,
        steps: [...new Set(steps)].join(','), stepsScroll: sw.scrollWidth > sw.clientWidth + 1, off: Math.round(NF.appInstance.ctx.rig.viewOffsetGoal), camD: +NF.appInstance.ctx.camera.position.distanceTo(NF.appInstance.ctx.rig.target || NF.appInstance.POSE.overview.target).toFixed(1) };
    });
    const shot = async (name, wait = 2600) => { await page.waitForTimeout(wait); console.log(sz, name, JSON.stringify(await geo())); await page.screenshot({ path: `${out}/${tag}_${sz}_${name}.png` }); };
    const ui = (f, a) => page.evaluate(f, a);
    await ui(() => NF.appInstance.enterStage(4, { jump: true, instant: true }));
    await ui(() => NF.appInstance.ui.setCollapsed(false)); await shot('s5_narr');
    await page.tap('#btnMath'); await shot('s5_narr_math');
    await page.tap('#btnMath'); await page.waitForTimeout(300); console.log(sz, 'after close', JSON.stringify(await geo()));
    await ui(() => NF.appInstance.ui.setCollapsed(true)); await shot('s5_coll');
    await page.tap('#btnMath'); await shot('s5_coll_math');
    await page.tap('#btnMath'); await ui(() => NF.appInstance.ui.setCollapsed(false));
    await ui(() => { const a = NF.appInstance; a.setPlaying(false); a.enterStage(0, { jump: true }); a.ctx.rig.set(a.POSE.overview); a.T.camQueue = []; }); await shot('s1_overview', 1500);
    await ui(() => { const a = NF.appInstance; a.setPlaying(true); a.enterStage(8, { jump: true, fromAfar: true }); }); await page.waitForTimeout(2400); await shot('s9');
    // the neuron's on-screen width at the overview (projected bounding box of the scene's neuron group)
    await ui(() => { const a = NF.appInstance; a.setPlaying(false); a.enterStage(0, { jump: true }); a.ctx.rig.set(a.POSE.overview); });
    await page.waitForTimeout(1200);
    console.log(sz, 'overview dist', await ui(() => NF.appInstance.POSE.overview.dist.toFixed(1)));
    await ui(() => NF.appInstance.setPlaying(true));
    // drugs, real time
    await ui(() => NF.appInstance.enterScenario('drugs'));
    for (const t of [800, 2000]) { await page.waitForTimeout(t === 800 ? 800 : 1200); await page.screenshot({ path: `${out}/${tag}_${sz}_drugs_${t}ms.png` }); }
    await page.waitForTimeout(2000);
    console.log(sz, 'drugs cam', await ui(() => { const a = NF.appInstance, c = a.ctx.camera; return JSON.stringify({ pos: c.position.toArray().map(v => +v.toFixed(1)), off: a.ctx.rig.viewOffsetGoal, flying: !!a.ctx.rig.flying }); }));
    await page.screenshot({ path: `${out}/${tag}_${sz}_drugs.png` });
    await page.tap('#scenarioControls button:text-is("Push once")'); await page.waitForTimeout(400);
    console.log(sz, 'push once', await ui(() => { const b = [...document.querySelectorAll('#scenarioControls button')].find(b => b.textContent.trim() === 'Push once'); const s = getComputedStyle(b); return JSON.stringify({ bg: s.backgroundColor, border: s.borderColor, cls: b.className, focus: document.activeElement === b }); }));
    await page.screenshot({ path: `${out}/${tag}_${sz}_drugs_push.png` });
    await ctx.close();
  }
  console.log(errs.length ? 'CONSOLE: ' + [...new Set(errs)].join(' | ') : 'console clean');
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
