const { launch, S } = require('./h.js');
(async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const { browser, page } = await launch({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const tag = w + 'x' + h;
    const rect = id => page.evaluate(id => { const e = document.querySelector(id); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, id);
    const ov = (a, b) => a && b && !(a[2] <= b[0] || a[0] >= b[2] || a[3] <= b[1] || a[1] >= b[3]);
    // tap targets
    const small = await page.evaluate(() => [...document.querySelectorAll('button, .step, .scn, [role=switch]')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && (r.width < 44 || r.height < 44) && !e.closest('#math') ; }).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
    console.log(tag, 'small targets (visible, <44):', small.join(', '));
    for (const id of ['#cRestart', '#cPrev', '#cNext', '#cPlay', '#cFire', '#cCam', '#cLabels']) { await page.tap(id).catch(e => console.log('tap fail', id, e.message.slice(0,60))); await page.waitForTimeout(100); }
    await page.tap('.step[data-i="4"]'); await page.waitForTimeout(300);
    await page.tap('#btnMath'); await page.waitForTimeout(700);
    const m = await rect('#math'), c = await rect('#controls'), t = await rect('#topbar'), n = await rect('#narr');
    console.log(tag, 'math', m, 'controls', c, 'top', t, 'narr', n, 'ov math/ctrl', ov(m, c), 'math/top', ov(m, t), 'narr/ctrl', ov(n, c), 'narr/math', ov(n,m));
    await page.screenshot({ path: S + `touch_math_${tag}.png` });
    // rotate with math open
    await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(700);
    const m2 = await rect('#math'), c2 = await rect('#controls'), t2 = await rect('#topbar'), n2 = await rect('#narr');
    console.log(tag, 'rotated', h, w, 'math', m2, 'controls', c2, 'top', t2, 'narr', n2, 'ov', ov(m2, c2), ov(m2, t2), ov(n2, c2), ov(n2, m2));
    await page.screenshot({ path: S + `touch_math_rot_${tag}.png` });
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(500);
    await page.tap('#btnMath'); await page.waitForTimeout(400);
    // recap
    await page.evaluate(() => { const a = NF.appInstance; a.enterStage(1, { jump: true }); for (let k = 0; k < 9; k++) a.fastForward(30); }); await page.waitForTimeout(1200);
    const rc = await rect('#recap'); console.log(tag, 'recap', rc, 'vp', w, h, 'scroll', await page.evaluate(() => [document.getElementById('recap').scrollHeight, document.getElementById('recap').clientHeight]), 'ov ctrl', ov(rc, await rect('#controls')));
    await page.screenshot({ path: S + `touch_recap_${tag}.png` });
    await page.tap('#recapExplore'); await page.waitForTimeout(400);
    console.log(tag, 'after tap explore menus', await page.evaluate(() => [...document.querySelectorAll('.menu.open')].map(e => e.id)));
    await page.screenshot({ path: S + `touch_explore_${tag}.png` });
    await page.tap('#mythsRow'); await page.waitForTimeout(400);
    const my = await rect('#myths'); console.log(tag, 'myths', my, await page.evaluate(() => [document.getElementById('myths').scrollHeight, document.getElementById('myths').clientHeight, getComputedStyle(document.getElementById('myths')).overflowY]));
    await page.screenshot({ path: S + `touch_myths_${tag}.png` });
    await page.locator('#mythList li').nth(7).locator('button').tap(); await page.waitForTimeout(800);
    console.log(tag, 'myth8', await page.evaluate(() => [NF.appInstance.mode, document.getElementById('scnName').textContent]));
    for (const id of ['#backToTour', '#btnSettings', '#btnHelp']) { await page.tap(id).catch(e => console.log('tap fail', id)); await page.waitForTimeout(250); }
    await page.screenshot({ path: S + `touch_help_${tag}.png` });
    await browser.close();
  }
})();
