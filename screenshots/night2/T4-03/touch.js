const path = require('path'); const { chromium } = require(process.env.PW);
const [root, out] = process.argv.slice(2);
(async () => {
  const br = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const errs = [];
  for (const [W, H] of [[1024, 768], [768, 1024]]) {
    const tag = `tab${W}x${H}`;
    const ctx = await br.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage(); page.setDefaultTimeout(5000); const cdp = await ctx.newCDPSession(page);
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + path.join(root, 'index.html'));
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await page.waitForTimeout(1600);
    const small = () => page.evaluate(() => [...document.querySelectorAll('button, input[type=range]')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; })
      .map(b => { const r = b.getBoundingClientRect(); return { id: b.id || b.textContent.trim().slice(0, 18) || b.className, w: Math.round(r.width), h: Math.round(r.height) }; }).filter(x => x.h < 40 || x.w < 40));
    const overlaps = () => page.evaluate(() => { const els = [...document.querySelectorAll('#topbar button, #controls button, #controls .seg')].filter(e => e.getBoundingClientRect().width > 0);
      const bad = []; for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) { if (els[i].contains(els[j]) || els[j].contains(els[i])) continue; const a = els[i].getBoundingClientRect(), b = els[j].getBoundingClientRect();
        if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) bad.push((els[i].id || els[i].textContent.trim()) + '/' + (els[j].id || els[j].textContent.trim())); }
      const tb = document.getElementById('topbar'); return { bad, topScroll: tb.scrollWidth > tb.clientWidth + 1, pageScroll: document.documentElement.scrollWidth > innerWidth }; });
    console.log(tag, 'small:', JSON.stringify(await small()), 'overlap:', JSON.stringify(await overlaps()));
    await page.screenshot({ path: `${out}/${tag}_stage1.png` });
    // tap every control
    const st = () => page.evaluate(() => { const a = NF.appInstance; return { stage: a.T.i, playing: a.playing, speed: a.speed, labels: NF.settings.labels, math: document.getElementById('math').classList.contains('open'), mode: a.mode, coll: document.getElementById('narr').classList.contains('collapsed'), menu: [...document.querySelectorAll('.menu.open')].map(m => m.id).join() }; });
    const res = []; const T = async (sel, name, check) => { await page.tap(sel); await page.waitForTimeout(150); const s = await st(); const ok = check(s); res.push((ok ? 'ok ' : 'FAIL ') + name); };
    await T('#cNext', 'next', s => s.stage === 1); await T('#cPrev', 'prev', s => s.stage === 0);
    await T('#cPlay', 'pause', s => !s.playing); await T('#cPlay', 'play', s => s.playing);
    await T('.step[data-i="4"]', 'step 5', s => s.stage === 4);
    await T('.seg button[data-speed="0.25"]', 'speed .25', s => s.speed === 0.25); await T('.seg button[data-speed="1"]', 'speed 1', s => s.speed === 1);
    await T('#cLabels', 'labels off', s => !s.labels); await T('#cLabels', 'labels on', s => s.labels);
    await T('#cCam', 'camera', s => true); await T('#cFire', 'fire', s => s.stage === 1); await T('#cRestart', 'restart', s => s.stage === 0);
    await T('#narrCollapse', 'collapse', s => s.coll); await T('#narrTab', 'expand', s => !s.coll);
    await T('#btnMath', 'math open', s => s.math);
    const geo = await page.evaluate(() => { const n = document.getElementById('narr').getBoundingClientRect(), m = document.getElementById('math').getBoundingClientRect(), c = document.getElementById('controls').getBoundingClientRect();
      const ov = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return { narrMath: ov(n, m), mathCtl: ov(m, c), sceneRightOfNarr: Math.round((innerWidth - n.right) / innerWidth * 100) + '%', math: [m.left, m.top, m.right, m.bottom].map(Math.round), narr: [n.left, n.top, n.right, n.bottom].map(Math.round) }; });
    console.log(tag, 'math open geometry', JSON.stringify(geo));
    await page.screenshot({ path: `${out}/${tag}_math.png` });
    await T('#btnMath', 'math close', s => !s.math);
    await T('#btnSettings', 'settings', s => s.menu === 'settings'); await page.screenshot({ path: `${out}/${tag}_settings.png` }); await T('#tAuto', 'auto toggle', s => true); await T('#tAuto', 'auto toggle back', s => true);
    await page.evaluate(() => NF.appInstance.ui.closeMenus());
    await T('#btnHelp', 'help', s => s.menu === 'help'); await page.evaluate(() => NF.appInstance.ui.closeMenus());
    await T('#btnExplore', 'explore menu', s => s.menu === 'explore'); await page.screenshot({ path: `${out}/${tag}_explore_menu.png` });
    await T('.scn >> nth=3', 'scenario (drugs)', s => s.mode === 'explore');
    await page.waitForTimeout(800);
    console.log(tag, 'explore small:', JSON.stringify((await small()).filter(x => !/^(btn|step)/.test(x.id))));
    for (const b of ['TTX', 'None', '6 fast pushes', 'Push once']) { await page.tap(`#scenarioControls button:text-is("${b}")`); res.push('ok tap ' + b); }
    await page.screenshot({ path: `${out}/${tag}_drugs.png` });
    await T('#backToTour', 'back to tour', s => s.mode === 'tour');
    await page.keyboard.press('p'); await page.waitForTimeout(200);
    await T('#pNext', 'presenter next', s => s.stage === 1); await page.screenshot({ path: `${out}/${tag}_presenter.png` }); await T('#pExit', 'presenter exit', s => true);
    console.log(tag, res.filter(r => r.startsWith('FAIL')).length ? res.join(', ') : 'all taps ok (' + res.length + ')');
    // orbit + pinch (same touch events as the compat audit)
    await page.evaluate((ST) => { const a = NF.appInstance; NF.settings.autoAdvance = false; a.enterStage(ST, { jump: true, fromAfar: true, instant: true }); a.fastForward(2); }, +(process.env.ST || 0)); await page.waitForTimeout(3500);
    const cam = () => page.evaluate(() => { const c = NF.appInstance.ctx.camera.position; return [c.x, c.y, c.z].map(v => +v.toFixed(2)).concat(+c.length().toFixed(2)); });
    const tp = (t, pts) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
    const cx = Math.round(W * 0.7), cy = Math.round(H * 0.5);
    const c0 = await cam(); await tp('touchStart', [[cx, cy]]); for (let i = 1; i <= 15; i++) { await tp('touchMove', [[cx + i * 8, cy + i * 2]]); await page.waitForTimeout(16); } await tp('touchEnd', []); await page.waitForTimeout(600);
    const c1 = await cam(); await page.screenshot({ path: `${out}/${tag}_after_orbit.png` });
    await tp('touchStart', [[cx - 40, cy], [cx + 40, cy]]); for (let i = 1; i <= 20; i++) { await tp('touchMove', [[cx - 40 - i * 6, cy], [cx + 40 + i * 6, cy]]); await page.waitForTimeout(16); } await tp('touchEnd', []); await page.waitForTimeout(600);
    const c2 = await cam(); await page.screenshot({ path: `${out}/${tag}_after_pinch.png` });
    console.log(tag, 'orbit moved:', JSON.stringify(c0) !== JSON.stringify(c1), 'pinch zoomed in:', c2[3] < c1[3], JSON.stringify({ c0, c1, c2 }));
    await ctx.close();
  }
  console.log(errs.length ? 'CONSOLE: ' + [...new Set(errs)].join(' | ') : 'console clean');
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
