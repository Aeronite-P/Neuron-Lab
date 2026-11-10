const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
const OUT = ROOT + '/screenshots/night2/compat/';
(async () => {
  const br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const tag = `tab${w}x${h}`;
    const ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    const logs = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); });
    page.on('pageerror', e => logs.push('pageerror ' + e.message));
    await page.goto('file://' + ROOT + '/index.html');
    await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    console.log(`\n##### ${tag}`);
    const shot = async n => { await page.waitForTimeout(500); await page.screenshot({ path: `${OUT}${tag}_${n}.jpg`, type: 'jpeg', quality: 80 }); };
    const layout = () => page.evaluate(() => {
      const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), disp: getComputedStyle(e).display }; };
      const small = [...document.querySelectorAll('button')].filter(b => b.offsetParent && (b.getBoundingClientRect().height < 44 || b.getBoundingClientRect().width < 44)).length;
      const btns = [...document.querySelectorAll('button')].filter(b => b.offsetParent).length;
      const bt = [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).reduce((m, r) => Math.min(m, r.height), 999);
      return { vw: innerWidth, vh: innerHeight, scrollW: document.documentElement.scrollWidth, topbar: q('#topbar'), steps: q('#steps'), topright: q('#topright'), narr: q('#narr'), controls: q('#controls'), math: q('#math'), narrTab: q('#narrTab'), visibleButtons: btns, buttonsUnder44: small, minButtonH: bt, stepLbl: getComputedStyle(document.querySelector('.step .lbl')).display, stepCurLbl: getComputedStyle(document.querySelector('.step.current .lbl')).display };
    });
    console.log('stage1 layout', JSON.stringify(await layout()));
    await shot('stage1');
    // topbar overflow: does #topbar content exceed width?
    console.log('topbar overflow', JSON.stringify(await page.evaluate(() => { const t = document.getElementById('topbar'); const kids = [...t.children].map(c => { const r = c.getBoundingClientRect(); return [c.id, Math.round(r.left), Math.round(r.right)]; }); return { scrollWidth: t.scrollWidth, clientWidth: t.clientWidth, kids }; })));
    // go to stage 4, narration panel + controls overlap
    await page.evaluate(() => { const a = NF.appInstance; a.enterStage(3, { jump: true, fromAfar: true }); a.fastForward(6); });
    await shot('stage4');
    const ov = await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(); const n = r('narr'), c = r('controls'); return { narrBottom: Math.round(n.bottom), controlsTop: Math.round(c.top), overlapY: n.bottom > c.top, narrRight: Math.round(n.right), controlsLeft: Math.round(c.left), controlsRight: Math.round(c.right) }; });
    console.log('narr vs controls', JSON.stringify(ov));
    // tap controls via touchscreen
    const S = () => page.evaluate(() => { const a = NF.appInstance; return { stage: a.T.i, playing: a.playing, speed: a.speed, labels: NF.settings.labels, math: document.getElementById('math').classList.contains('open'), help: document.getElementById('help').classList.contains('open'), explore: document.getElementById('explore').classList.contains('open'), settings: document.getElementById('settings').classList.contains('open'), mode: a.mode, collapsed: document.getElementById('narr').classList.contains('collapsed'), presenter: document.body.classList.contains('presenter') }; });
    const tap = async (sel, label) => {
      const el = page.locator(sel).first();
      const bb = await el.boundingBox();
      if (!bb) { console.log('TAP', label, 'NO BOX'); return; }
      const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
      const top = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.id || e.className || e.tagName) : null; }, [cx, cy]);
      const before = JSON.stringify(await S());
      await page.touchscreen.tap(cx, cy);
      await page.waitForTimeout(350);
      const after = JSON.stringify(await S());
      console.log(`TAP ${label} (${Math.round(bb.width)}x${Math.round(bb.height)}) hit=${top} changed=${before !== after}`);
    };
    await tap('#cPrev', 'prev'); await tap('#cNext', 'next'); await tap('#cPlay', 'play/pause'); await tap('#cPlay', 'play again');
    await tap('#cRestart', 'restart'); await tap('.step[data-i="5"]', 'step 6'); await tap('#cFire', 'fire'); await tap('#cCam', 'cam'); await tap('#cLabels', 'labels'); await tap('#cLabels', 'labels back');
    await tap('.seg button[data-speed="0.5"]', 'speed .5'); await tap('.seg button[data-speed="1"]', 'speed 1');
    await tap('#narrCollapse', 'collapse'); await shot('narr_collapsed'); await tap('#narrTab', 'narrTab expand');
    await tap('#btnMath', 'math open'); await shot('math'); const mr = await page.evaluate(() => { const r = document.getElementById('math').getBoundingClientRect(); const n = document.getElementById('narr').getBoundingClientRect(); const c = document.getElementById('controls').getBoundingClientRect(); return { math: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], narr: [Math.round(n.left), Math.round(n.top), Math.round(n.right), Math.round(n.bottom)], ctl: [Math.round(c.left), Math.round(c.top), Math.round(c.right), Math.round(c.bottom)], vw: innerWidth, vh: innerHeight }; });
    console.log('math rects', JSON.stringify(mr)); await tap('#btnMath', 'math close');
    await tap('#btnSettings', 'settings'); await shot('settings'); await tap('#tAuto', 'auto toggle'); await tap('#tMotion', 'motion toggle');
    await page.keyboard.press('Escape'); await page.evaluate(() => document.getElementById('scrim') && document.getElementById('scrim').click());
    console.log('after settings', JSON.stringify(await S()));
    await tap('#btnHelp', 'help'); await shot('help'); await page.evaluate(() => document.getElementById('scrim').click()); await page.waitForTimeout(300);
    console.log('after help close', JSON.stringify(await S()));
    await tap('#btnExplore', 'explore'); await shot('explore_menu');
    console.log('explore list', JSON.stringify(await page.evaluate(() => { const r = document.getElementById('explore').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: r.height, vh: innerHeight, scrollH: document.getElementById('explore').scrollHeight, items: document.querySelectorAll('#scnList button, #scnList > *').length }; })));
    await page.evaluate(() => document.getElementById('scrim').click()); await page.waitForTimeout(300);
    console.log('after explore close', JSON.stringify(await S()));
    await page.evaluate(() => NF.appInstance.enterScenario('race')); await shot('race');
    console.log('race layout', JSON.stringify(await page.evaluate(() => { const r = document.getElementById('narr').getBoundingClientRect(); const c = document.getElementById('controls').getBoundingClientRect(); const s = document.getElementById('scenarioControls').getBoundingClientRect(); return { narr: [r.left, r.top, r.right, r.bottom].map(Math.round), ctl: [c.left, c.top, c.right, c.bottom].map(Math.round), scnCtl: [s.left, s.top, s.right, s.bottom].map(Math.round), narrScroll: document.getElementById('narr').scrollHeight, narrClient: document.getElementById('narr').clientHeight }; })));
    await page.evaluate(() => NF.appInstance.exitScenario());
    // presenter
    await page.evaluate(() => { NF.appInstance.enterStage(5, { jump: true, fromAfar: true }); NF.appInstance.ui.togglePresenter(true); }); await shot('presenter');
    console.log('presenter strip', JSON.stringify(await page.evaluate(() => { const r = document.getElementById('pStrip').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })));
    await tap('#pNext', 'presenter next'); await tap('#pExit', 'presenter exit');
    console.log('after presenter', JSON.stringify(await S()));
    // touch orbit & pinch via CDP
    await page.evaluate(() => NF.appInstance.enterStage(0, { jump: true, fromAfar: true })); await page.waitForTimeout(3500);
    const cam = () => page.evaluate(() => { const c = NF.appInstance.ctx.camera.position; return [c.x, c.y, c.z].map(v => +v.toFixed(2)); });
    const tp = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) });
    const c0 = await cam();
    const cx = w / 2 + 100, cy = h / 2;
    await tp('touchStart', [[cx, cy]]);
    for (let i = 1; i <= 15; i++) { await tp('touchMove', [[cx + i * 8, cy + i * 2]]); await page.waitForTimeout(16); }
    await tp('touchEnd', []); await page.waitForTimeout(800);
    const c1 = await cam();
    console.log('orbit by 1-finger drag: cam', JSON.stringify(c0), '->', JSON.stringify(c1), 'moved=' + (JSON.stringify(c0) !== JSON.stringify(c1)));
    await shot('after_orbit');
    // pinch out (zoom in)
    const d0 = await page.evaluate(() => NF.appInstance.ctx.camera.position.length());
    await tp('touchStart', [[cx - 40, cy], [cx + 40, cy]]);
    for (let i = 1; i <= 15; i++) { await tp('touchMove', [[cx - 40 - i * 8, cy], [cx + 40 + i * 8, cy]]); await page.waitForTimeout(16); }
    await tp('touchEnd', []); await page.waitForTimeout(800);
    const d1 = await page.evaluate(() => NF.appInstance.ctx.camera.position.length());
    console.log('pinch-out zoom: |cam| ', d0.toFixed(2), '->', d1.toFixed(2));
    await shot('after_pinch');
    // does a canvas touch-drag also scroll/zoom page? check touch-action
    console.log('canvas touch-action', await page.evaluate(() => getComputedStyle(document.getElementById('scene')).touchAction));
    console.log('LOGS', [...new Set(logs)].join(' | ') || 'clean');
    await ctx.close();
  }
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
