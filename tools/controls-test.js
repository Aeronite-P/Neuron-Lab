// Drives the UI with real clicks and keys and checks the resulting state.
// Usage: node tools/controls-test.js
const path = require('path');
const PW = process.env.PW || require('path').join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  require('./_noread')(browser);   // the tour's own timings; the reading card has its own checks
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
  // T2-04: hover glossary
  await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(false); a.exitScenario && a.mode === 'explore' && a.exitScenario(); a.enterStage(0, { jump: true, instant: true }); });
  await page.waitForTimeout(100);
  let g = await page.evaluate(() => { const t = [...document.querySelectorAll('#narrBody .gl')]; return { n: t.length, words: t.map(x => x.textContent.toLowerCase()), focusable: t.every(x => x.tabIndex === 0) }; });
  ok('glossary: stage 1 body has terms (ion, membrane, channel)', g.n >= 3 && ['membrane', 'ions', 'channels'].every(w => g.words.includes(w)) && g.focusable, g);
  await page.hover('#narrBody .gl'); await page.waitForTimeout(200);
  g = await page.evaluate(() => { const t = document.querySelector('#narrBody .gl'), c = document.getElementById('glCard'), r = c.getBoundingClientRect(), tr = t.getBoundingClientRect(), bar = document.getElementById('topbar').getBoundingClientRect();
    return { shown: !c.hidden && getComputedStyle(c).opacity === '1', text: c.textContent, def: t.dataset.def, entry: NF.GLOSSARY.find(e => e.match.includes(t.textContent.toLowerCase())).def, inView: r.left >= 0 && r.right <= innerWidth && r.top >= bar.bottom && r.bottom <= innerHeight, overlapsTerm: r.top < tr.bottom && r.bottom > tr.top && r.left < tr.right && r.right > tr.left, desc: t.getAttribute('aria-describedby') }; });
  ok('glossary: hover shows the card with the right text', g.shown && g.text === g.entry && g.text === g.def && g.desc === 'glCard', g);
  ok('glossary: card inside the viewport, off the top bar, not over the term', g.inView && !g.overlapsTerm, g);
  await page.mouse.move(900, 450); await page.waitForTimeout(50);
  ok('glossary: mouse leave hides the card', await page.evaluate(() => document.getElementById('glCard').hidden));
  await page.focus('#narrBody .gl');
  ok('glossary: keyboard focus shows the card', await page.evaluate(() => !document.getElementById('glCard').hidden));
  await page.keyboard.press('Escape');
  ok('glossary: Esc hides the card', await page.evaluate(() => document.getElementById('glCard').hidden));
  await page.focus('#narrBody .gl'); await page.evaluate(() => document.activeElement.blur());
  ok('glossary: blur hides the card', await page.evaluate(() => document.getElementById('glCard').hidden));
  // T0-12: the card sits outside the panel, level with the term, never over #narrBody (every stage-1 term)
  g = await page.evaluate(() => { const nb = document.getElementById('narrBody').getBoundingClientRect(), nr = document.getElementById('narr').getBoundingClientRect(), c = document.getElementById('glCard'), out = [];
    for (const t of document.querySelectorAll('#narrBody .gl')) { t.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); const r = c.getBoundingClientRect(), tr = t.getBoundingClientRect();
      out.push({ w: t.textContent, hits: r.left < nb.right && r.right > nb.left && r.top < nb.bottom && r.bottom > nb.top, outside: r.left >= nr.right + 7, dy: Math.round(Math.abs(r.top + 17 - (tr.top + tr.height / 2))), lines: Math.round((r.height - 16) / 18) }); }
    NF.appInstance.ui.hideGlossary(); return out; });
  ok('glossary (T0-12): card never intersects #narrBody, sits right of the panel', g.length && g.every(x => !x.hits && x.outside), g);
  ok('glossary (T0-12): card level with the term line, at most two lines', g.every(x => x.dy <= 2 && x.lines <= 2), g);
  g = await page.evaluate(() => { const nb = document.getElementById('narrBody'); const before = nb.innerHTML; const added = NF.glossary.decorate(nb); NF.glossary.decorate(nb);
    const res = { added, same: nb.innerHTML === before, nested: nb.querySelectorAll('.gl .gl').length, inB: nb.querySelectorAll('b .gl').length, stages: [] };
    const host = document.createElement('div');
    for (const s of NF.TEXT.stages) { host.innerHTML = s.body; NF.glossary.decorate(host); NF.glossary.decorate(host);
      const ids = [...host.querySelectorAll('.gl')].map(x => x.dataset.gi);
      res.stages.push({ dup: ids.length !== new Set(ids).size, nested: host.querySelectorAll('.gl .gl, b .gl').length, textSame: host.textContent === (() => { const d = document.createElement('div'); d.innerHTML = s.body; return d.textContent; })() }); }
    return res; });
  ok('glossary: decorate is idempotent, no term wrapped twice or nested', g.added === 0 && g.same && g.nested === 0 && g.inB === 0 && g.stages.every(x => !x.dup && !x.nested && x.textSame), g);
  ok('glossary: no digits in any entry', await page.evaluate(() => NF.GLOSSARY.every(e => !/\d/.test(e.def + e.term))));
  g = await page.evaluate(() => { NF.appInstance.enterScenario('race'); return new Promise(r => setTimeout(() => r(document.querySelectorAll('#narrBody .gl').length), 500)); });
  ok('glossary: Explore scenario body is decorated', g > 0, g);
  await page.evaluate(() => NF.appInstance.exitScenario());
  await page.keyboard.press('?');
  const NF_GLOSSARY_COUNT = await page.evaluate(() => NF.GLOSSARY.length);
  g = await page.evaluate(() => { const h = document.getElementById('help').getBoundingClientRect(); return { n: document.querySelectorAll('#helpWords dt').length, fits: h.top >= document.getElementById('topbar').getBoundingClientRect().bottom && h.bottom <= innerHeight }; });
  ok('glossary: Help lists every word and fits', g.n === NF_GLOSSARY_COUNT && g.fits, g);
  await page.keyboard.press('Escape');
  // T0-13: Help sits between the top bar and the bottom bar at 800 px tall, scrolls inside, strong scrim
  for (const [w, hh] of [[1440, 800], [1280, 800], [1440, 900]]) {
    await page.setViewportSize({ width: w, height: hh }); await page.waitForTimeout(100);
    await page.evaluate(() => NF.appInstance.ui.openMenu('help'));
    g = await page.evaluate(() => { const el = document.getElementById('help'), h = el.getBoundingClientRect(), bar = document.getElementById('topbar').getBoundingClientRect(), c = document.getElementById('controls').getBoundingClientRect();
      const lastDd = [...el.querySelectorAll('#helpWords dd')].pop(); el.scrollTop = 1e5; const lr = lastDd.getBoundingClientRect(); el.scrollTop = 0;
      return { top: h.top, bar: bar.bottom, bottom: h.bottom, ctl: c.top, title: el.querySelector('h2').textContent, heads: [...el.querySelectorAll('h3')].map(x => x.textContent), spike: [...el.querySelectorAll('#helpWords dt')].some(d => d.textContent === 'spike'),
        lastReachable: lr.bottom <= h.bottom + 1, scrim: getComputedStyle(document.getElementById('scrim')).backgroundColor, blur: getComputedStyle(document.getElementById('scrim')).backdropFilter }; });
    ok(`help (T0-13) ${w}x${hh}: below the top bar, above the bottom bar, scrolls to the last word`, g.top >= g.bar + 8 && g.bottom <= g.ctl - 8 && g.lastReachable, g);
    ok(`help (T0-13) ${w}x${hh}: title Help, two section headings, short term "spike", 0.75 scrim without blur`, g.title === 'Help' && g.heads.join('|') === 'Keyboard shortcuts|Words' && g.spike && /0\.75\)$/.test(g.scrim) && (g.blur === 'none' || !g.blur), g);
    await page.evaluate(() => NF.appInstance.ui.closeMenus());
  }
  await page.setViewportSize({ width: +(process.env.W || 1440), height: +(process.env.H || 900) });
  // T3-04: top bar
  await page.evaluate(() => { const a = NF.appInstance; a.exitScenario && a.mode === 'explore' && a.exitScenario(); a.enterStage(4, { jump: true, instant: true }); });
  for (const [w, labels] of [[1440, true], [1280, true], [1181, true], [1180, false], [1100, false]]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.waitForTimeout(100);
    g = await page.evaluate(() => { const st = document.getElementById('steps'), b = document.getElementById('topbar'), tr = document.getElementById('topright').getBoundingClientRect(), br = document.getElementById('brand').getBoundingClientRect();
      const lbl = [...st.querySelectorAll('.step:not(.current) .lbl')].every(x => x.getBoundingClientRect().width > 0);
      const kids = [...st.children].map(x => x.getBoundingClientRect());
      return { lbl, fits: kids[0].left >= br.right && kids[kids.length - 1].right <= tr.left && b.scrollWidth <= b.clientWidth, lblSize: getComputedStyle(st.querySelector('.step')).fontSize }; });
    ok(`top bar (T3-04) ${w}: step labels ${labels ? 'shown' : 'collapsed'}, nothing overlaps`, g.lbl === labels && g.fits && g.lblSize === '12px', g);
  }
  await page.setViewportSize({ width: +(process.env.W || 1440), height: +(process.env.H || 900) });
  g = await page.evaluate(() => { const c = (sel) => getComputedStyle(document.querySelector(sel)).color; const t2 = getComputedStyle(document.body).getPropertyValue('--text-2').trim(), t3 = getComputedStyle(document.body).getPropertyValue('--text-3').trim();
    const hex = (h) => 'rgb(' + [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(', ') + ')';
    return { past: c('.step[data-i="1"]') === hex(t2), future: c('.step[data-i="8"]') === hex(t3) }; });
  ok('top bar (T3-04): visited steps --text-2, future steps --text-3', g.past && g.future, g);
  const bstyle = (id) => page.evaluate((id) => { const cs = getComputedStyle(document.getElementById(id)); return [cs.borderColor, cs.color, cs.backgroundColor, cs.fontSize, cs.height].join('/'); }, id);
  ok('top bar (T3-04): Explore and Math buttons share one style', await bstyle('btnExplore') === await bstyle('btnMath'));
  await page.click('#btnExplore'); g = await page.evaluate(() => document.getElementById('btnExplore').classList.contains('on') && document.getElementById('btnExplore').getAttribute('aria-expanded') === 'true');
  await page.keyboard.press('Escape'); g = g && await page.evaluate(() => !document.getElementById('btnExplore').classList.contains('on'));
  await page.keyboard.press('m'); g = g && await page.evaluate(() => document.getElementById('btnMath').classList.contains('on')); await page.keyboard.press('m');
  ok('top bar (T3-04): Explore and Math get .on while open', g);
  g = await page.evaluate(() => { NF.appInstance.enterScenario('race'); const t = document.getElementById('scenarioTitle'); const r = { tag: !!t.querySelector('.tag'), text: t.textContent.trim() }; NF.appInstance.exitScenario(); return r; });
  ok('top bar (T3-04): no duplicate "Explore" tag before the scenario name', !g.tag && !/^Explore/.test(g.text), g);
  // T3-06: every font size in the stylesheet and on every rendered element is on the scale
  await page.waitForTimeout(500);   // T3-09: let the Math panel's 120 ms close fade (it stays rendered while it fades) and the narration swap finish
  g = await page.evaluate(() => { const scale = new Set(['12px', '14px', '16px', '22px', '18px']), bad = [];
    for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; }
      const walk = (rs) => { for (const r of rs) { if (r.cssRules) walk(r.cssRules); if (r.style && r.style.fontSize && r.style.fontSize !== 'inherit' && !scale.has(r.style.fontSize) && !(/^body\.presenter /.test(r.selectorText) && /^clamp\(/.test(r.style.fontSize)) && !(r.selectorText === '#recapList .rt' && r.style.fontSize === '13px') && !(r.selectorText === '#recapClosing' && r.style.fontSize === '15px')) bad.push(r.selectorText + ' ' + r.style.fontSize); } }; walk(rules); }
    for (const el of document.body.querySelectorAll('*')) { if (el.closest('svg') || el.closest('#labels')) continue; const fs = getComputedStyle(el).fontSize; if (!scale.has(fs) && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden') bad.push(el.id || el.className || el.tagName, fs); }
    return bad; });
  ok('type scale (T3-06): only 12/14/16/22 (+18 presenter; presenter title and caption clamp for the projector, T3-07; recap lines 13 and closing 15, T3-22) px', g.length === 0, g);
  // T3-12: small nits
  await page.evaluate(() => { const a = NF.appInstance; a.enterStage(3, { jump: true, instant: true }); });
  g = await page.evaluate(() => { const R = (id) => document.getElementById(id).getBoundingClientRect(), ey = R('narrStep'), ch = document.querySelector('#narrCollapse svg').getBoundingClientRect(), row = R('narrEyebrow');
    const mr = [...document.getElementById('meterRow').children].map(e => e.getBoundingClientRect());
    return { chevDy: Math.abs((ch.top + ch.bottom) / 2 - (ey.top + ey.bottom) / 2), rowH: row.height, glow: getComputedStyle(document.getElementById('meterDot')).boxShadow,
      meterOneRow: mr.every(r => Math.abs((r.top + r.bottom) / 2 - (mr[1].top + mr[1].bottom) / 2) < 2), track: R('meterTrack').width, wordBesideLabel: R('meterWord').left - document.querySelector('#meterLabel span').getBoundingClientRect().right <= 8,
      outlineRules: [...document.styleSheets].some(sh => { try { return [...sh.cssRules].some(r => /\.(outline|primary)\b/.test(r.selectorText || '')); } catch (e) { return false; } }),
      helpRows: [...document.querySelectorAll('#help tr td:first-child')].every(td => td.querySelector('.kbd')) }; });
  ok('nits (T3-12): collapse chevron centred on the eyebrow line, row not taller', g.chevDy <= 1 && g.rowH <= 20, g);
  ok('nits (T3-12): meter glow 4 px, end words and track in one row, state word beside the label', /4px/.test(g.glow) && g.meterOneRow && g.track >= 140 && g.wordBesideLabel, g);
  ok('nits (T3-12): no .outline/.primary styles; every help row starts with a key chip', !g.outlineRules && g.helpRows, g);
  await page.click('#btnSettings');
  g = await page.evaluate(() => { const s = document.getElementById('settings').getBoundingClientRect(), b = document.getElementById('btnSettings').getBoundingClientRect(); return { right: innerWidth - s.right, under: s.left <= b.left && s.right >= b.right && s.top >= b.bottom }; });
  ok('nits (T3-12): settings anchored under the gear (right 16 px)', g.right === 16 && g.under, g);
  await page.keyboard.press('Escape');
  await page.evaluate(() => NF.appInstance.ui.closeMenus());
  await page.click('#narrCollapse');
  g = await page.evaluate(() => { const t = document.getElementById('narrTab'), r = t.getBoundingClientRect(); return { w: r.width, h: r.height, label: t.getAttribute('aria-label'), svg: !!t.querySelector('svg'), text: t.textContent.trim() }; });
  ok('nits (T3-12): #narrTab is a 32x32 icon button with an aria-label', g.w === 32 && g.h === 32 && g.label && g.svg && !g.text, g);
  await page.click('#narrTab');
  await page.evaluate(() => NF.appInstance.ui.openMenu('explore'));
  g = await page.evaluate(() => [...document.querySelectorAll('.scn .d')].map(d => Math.round(d.getBoundingClientRect().height)));
  ok('nits (T3-12): every Explore menu description is one line', g.every(hh => hh <= 18), g);
  await page.evaluate(() => NF.appInstance.ui.closeMenus());
  // T3-13: tooltips with shortcuts on every control; Labels is an icon toggle
  g = await page.evaluate(() => { const want = { cPlay: 'Play or pause (Space)', cPrev: 'Previous stage (←)', cNext: 'Next stage (→)', cRestart: 'Restart (R)', cLabels: 'Ion labels on (L)', btnMath: 'Math specifics (M)', btnHelp: 'Help (?)', pExit: 'Presenter mode (P)' };
    const wrong = Object.entries(want).filter(([id, t]) => document.getElementById(id).title !== t).map(([id]) => id);
    const missing = [...document.querySelectorAll('#topbar button, #controls button, #narr button, #narrTab, #pStrip button, .menu button')].filter(b => !b.title).map(b => b.id || b.textContent.trim());
    const l = document.getElementById('cLabels'), r = l.getBoundingClientRect();
    return { wrong, missing, icon: r.width === 32 && r.height === 32 && !!l.querySelector('svg') && !l.textContent.trim() }; });
  ok('tooltips (T3-13): every control has a title, shortcuts named', !g.wrong.length && !g.missing.length, g);
  await page.click('#cLabels'); let lb = await page.evaluate(() => [document.getElementById('cLabels').classList.contains('on'), document.getElementById('cLabels').getAttribute('aria-pressed')].join());
  await page.click('#cLabels'); lb += '|' + await page.evaluate(() => [document.getElementById('cLabels').classList.contains('on'), document.getElementById('cLabels').getAttribute('aria-pressed')].join());
  ok('tooltips (T3-13): Labels is a 32x32 icon toggle with .on / aria-pressed', g.icon && lb === 'false,false|true,true', { g, lb });
  g = await page.evaluate(() => new Promise(res => { NF.appInstance.enterScenario('refract'); setTimeout(() => { const m = [...document.querySelectorAll('#scenarioControls button')].filter(b => !b.title).length; NF.appInstance.exitScenario(); res(m); }, 300); }));
  ok('tooltips (T3-13): scenario buttons get titles too', g === 0, g);
  // T2-05: end-of-tour recap
  const RS = () => page.evaluate(() => { const a = NF.appInstance, r = document.getElementById('recap'), ep = document.getElementById('endPrompt');
    return { stage: a.T.i, open: r.classList.contains('open') && getComputedStyle(r).display !== 'none', items: r.querySelectorAll('#recapList li').length, icons: r.querySelectorAll('#recapList li svg').length,
      title: document.getElementById('recapTitle').textContent, end: getComputedStyle(ep).display !== 'none', endFire: [...ep.querySelectorAll('button')].some(b => /fire/i.test(b.textContent)),
      explore: document.getElementById('explore').classList.contains('open'), mode: a.mode }; });
  const playRun = () => page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(1, { jump: true }); a.setPlaying(true); for (let k = 0; k < 10; k++) a.fastForward(30); });
  await page.evaluate(() => { const a = NF.appInstance; a.mode === 'explore' && a.exitScenario(); a.ui.togglePresenter(false); });
  await playRun(); g = await RS();
  ok('recap (T2-05): a full run ends on the recap with ten items, icons and the title', g.stage === 9 && g.open && g.items === 10 && g.icons === 10 && g.title === 'One nerve impulse, in ten steps', g);
  ok('recap (T2-05): the panel end prompt stays behind it, without its own Fire again', g.end && !g.endFire, g);
  await page.click('#recapFire'); g = await RS();
  ok('recap (T2-05): Fire again closes it and goes to the input stage', !g.open && g.stage === 1, g);
  await page.evaluate(() => NF.appInstance.fastForward(1)); g = await RS();
  ok('recap (T2-05): not shown again until the tour reaches the end again', !g.open, g);
  await playRun(); await page.click('#recapExplore'); g = await RS();
  ok('recap (T2-05): Explore closes it and opens the Explore menu', !g.open && g.explore, g);
  await page.keyboard.press('Escape');
  await playRun(); await page.keyboard.press('Escape'); g = await RS();
  ok('recap (T2-05): Esc dismisses it and leaves the end prompt', !g.open && g.end && g.stage === 9, g);
  await page.evaluate(() => NF.appInstance.fastForward(5)); g = await RS();
  ok('recap (T2-05): shown once per run (not again after Esc)', !g.open, g);
  await playRun(); await page.mouse.click(20, 450); g = await RS();
  ok('recap (T2-05): clicking the scrim dismisses it', !g.open && g.end, g);
  await page.keyboard.press('r'); await page.click('.step[data-i="9"]'); await page.evaluate(() => { for (let k = 0; k < 3; k++) NF.appInstance.fastForward(30); }); g = await RS();
  ok('recap (T2-05): not shown after a direct jump to stage 10', g.stage === 9 && !g.open && g.end, g);
  await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(true); a.enterStage(1, { jump: true }); for (let k = 0; k < 10; k++) a.fastForward(30); }); g = await RS();
  ok('recap (T2-05): never in presenter mode', g.stage === 9 && !g.open, g);
  await page.evaluate(() => NF.appInstance.ui.togglePresenter(false));
  // T2-06: common myths
  await page.evaluate(() => { const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(0, { jump: true, instant: true }); });
  await page.click('#btnExplore');
  g = await page.evaluate(() => { const rows = [...document.querySelectorAll('#scnList .scn')]; const last = rows[rows.length - 1]; return { last: last.querySelector('.t').textContent, hidden: !document.getElementById('myths').classList.contains('open') }; });
  ok('myths (T2-06): "Common myths" is the last Explore row; list closed until opened', g.last === 'Common myths' && g.hidden, g);
  await page.click('#mythsRow');
  g = await page.evaluate(() => { const m = document.getElementById('myths'), r = m.getBoundingClientRect(); return { n: NF.TEXT.myths.length, open: m.classList.contains('open') && r.height > 0, rows: m.querySelectorAll('#mythList li').length, btns: m.querySelectorAll('#mythList li button').length,
    title: m.querySelector('h2').textContent, explore: document.getElementById('explore').classList.contains('open'), quoted: [...m.querySelectorAll('.mm')].every(x => /^“.*”$/.test(x.textContent)), digits: /\d/.test([...m.querySelectorAll('li > span')].map(x => x.textContent).join(' ')),
    fits: r.top >= document.getElementById('topbar').getBoundingClientRect().bottom && r.bottom <= innerHeight }; });
  ok('myths (T2-06): opens "Common myths" with every myth as a row, each with Show me; no digits', g.open && g.rows === g.n && g.btns === g.n && g.title === 'Common myths' && !g.explore && g.quoted && !g.digits && g.fits, g);
  await page.keyboard.press('Tab'); g = await page.evaluate(() => document.activeElement && document.activeElement.closest('#myths') && document.activeElement.textContent);
  ok('myths (T2-06): keyboard reaches the first Show me', g === 'Show me', g);
  await page.keyboard.press('Escape'); g = await page.evaluate(() => document.getElementById('myths').classList.contains('open'));
  ok('myths (T2-06): Esc closes the list', !g, g);
  await page.evaluate(() => NF.appInstance.ui.openMenu('myths'));
  await page.click('#mythList li:nth-child(1) button'); s = await S();
  ok('myths (T2-06): first Show me jumps to stage 8 in the tour', s.stage === 7 && s.mode === 'tour' && !(await page.evaluate(() => document.getElementById('myths').classList.contains('open'))), s);
  await page.evaluate(() => NF.appInstance.ui.openMenu('myths'));
  await page.click('#mythList li:nth-child(6) button'); s = await S();
  ok('myths (T2-06): a scenario Show me opens Explore (Stronger input)', s.mode === 'explore' && await page.evaluate(() => NF.appInstance.explore.active === 'rate'), s);
  await page.evaluate(() => NF.appInstance.ui.openMenu('myths'));
  await page.click('#mythList li:nth-child(8) button'); await page.waitForTimeout(300);
  g = await page.evaluate(() => { const a = NF.appInstance; a.fastForward(60); const r = document.querySelector('#scenarioControls .readout'); return { mode: a.mode, active: a.explore.active, readout: r && r.innerText }; });
  ok('myths (T2-06): Inhibition Show me opens Adding up inputs and runs "Inhibition alone"', g.mode === 'explore' && g.active === 'dendrite' && /Almost no change/.test(g.readout || ''), g);
  await page.evaluate(() => NF.appInstance.exitScenario());
  // T2-07: presenter notes
  const NS = () => page.evaluate(() => { const el = document.getElementById('pNotes'), r = el.getBoundingClientRect(), st = document.getElementById('pStrip').getBoundingClientRect();
    return { stage: NF.appInstance.T.i, shown: getComputedStyle(el).display !== 'none' && r.height > 0, text: el.textContent, want: NF.TEXT.notes[NF.appInstance.T.i], above: r.bottom <= st.top, fs: getComputedStyle(el).fontSize, w: r.width,
      btn: document.getElementById('pNotesBtn').getAttribute('aria-pressed') }; });
  await page.evaluate(() => { const a = NF.appInstance; a.mode === 'explore' && a.exitScenario(); a.ui.closeMenus(); a.enterStage(2, { jump: true, instant: true }); });
  await page.keyboard.press('n'); g = await NS();
  ok('notes (T2-07): N does nothing outside presenter mode', !g.shown, g);
  await page.keyboard.press('p'); g = await NS();
  ok('notes (T2-07): off by default in presenter mode', !g.shown && g.btn === 'false', g);
  await page.keyboard.press('n'); await page.waitForTimeout(250); g = await NS();
  ok('notes (T2-07): P then N shows the current stage note above the strip', g.shown && g.text === g.want && g.text.length > 0 && g.above && g.fs === '16px' && g.w <= 720 && g.btn === 'true', g);
  const t0 = g.text; await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250); g = await NS();
  ok('notes (T2-07): → changes the note with the stage', g.shown && g.stage === 3 && g.text === g.want && g.text !== t0, g);
  await page.keyboard.press('n'); g = await NS();
  ok('notes (T2-07): N hides it', !g.shown, g);
  await page.click('#pNotesBtn'); g = await NS();
  ok('notes (T2-07): the strip Notes button shows it too', g.shown && g.btn === 'true', g);
  await page.keyboard.press('p'); g = await NS();
  ok('notes (T2-07): P off hides it', !g.shown, g);
  ok('notes (T2-07): ten notes, no digits; Help lists N', await page.evaluate(() => NF.TEXT.notes.length === 10 && NF.TEXT.notes.every(n => n && !/\d/.test(n)) && [...document.querySelectorAll('#help td')].some(td => td.textContent === 'Presenter notes (in presenter mode)')));
  // T4-02: Graphics setting + automatic fallback on a slow screen
  await page.evaluate(() => NF.appInstance.ui.openMenu('settings'));
  g = await page.evaluate(() => { const r = document.getElementById('gfxRow'), on = r.querySelector('.seg button.on'); return { row: !!r && r.getBoundingClientRect().height > 0, on: on && on.dataset.v, level: NF.appInstance.gfx.level, pr: NF.appInstance.ctx.renderer.getPixelRatio(), fps: NF.appInstance.fps.value }; });
  ok('graphics (T4-02): settings row shows High by default, fps measured', g.row && g.on === 'high' && g.level === 'high' && g.fps > 0, g);   // fps is a real measurement; headless under load can be slow
  await page.click('#segGfx button[data-v="balanced"]');
  g = await page.evaluate(() => ({ level: NF.appInstance.gfx.level, q: NF.appInstance.ctx.quality, stored: localStorage.getItem('nf.graphics') }));
  ok('graphics (T4-02): Balanced = pixel ratio 1, bloom halved, stored', g.level === 'balanced' && g.q.pixelRatio === 1 && g.q.bloomScale === 0.5 && g.stored === '"balanced"', g);
  await page.click('#segGfx button[data-v="high"]');
  await page.evaluate(() => { NF.appInstance.gfx.auto = true; localStorage.removeItem('nf.graphics'); });   // back to a fresh session's state
  const slowRun = async (pg) => pg.evaluate(() => new Promise(res => {
    const raf0 = window.requestAnimationFrame, a = NF.appInstance, t0 = performance.now(); let sw = null, minFps = 1e9;
    window.requestAnimationFrame = (cb) => raf0((t) => { const e = performance.now() + 40; while (performance.now() < e) { /* busy */ } cb(t); });
    const iv = setInterval(() => {
      if (a.fps.value) minFps = Math.min(minFps, a.fps.value);
      if (sw == null && a.gfx.level === 'balanced') sw = (performance.now() - t0) / 1000;
      if (performance.now() - t0 > 4500 || sw != null) { clearInterval(iv); window.requestAnimationFrame = raf0; setTimeout(() => res({ sw, minFps: Math.round(minFps * 10) / 10, level: a.gfx.level, pr: a.ctx.renderer.getPixelRatio(), note: document.getElementById('gfxNote').textContent, noteShown: !document.getElementById('gfxNote').hidden && document.getElementById('gfxNote').getBoundingClientRect().height > 0, stored: localStorage.getItem('nf.graphics') }), 300); }
    }, 50);
  }));
  g = await slowRun(page);
  console.log('  slow loop: measured fps ' + g.minFps + ', switched after ' + g.sw + ' s');
  ok('graphics (T4-02): a slow loop (~40 ms frames) switches to Balanced within 4.5 s, note visible, not stored', g.sw != null && g.level === 'balanced' && g.minFps < 30 && g.noteShown && /Switched to Balanced/.test(g.note) && g.stored == null, g);
  await page.waitForTimeout(1500);
  g = await page.evaluate(() => ({ fps: NF.appInstance.fps.value }));
  ok('graphics (T4-02): fps recovers after the slow loop ends (raw-time measurement)', g.fps > 50, g);
  await page.click('#segGfx button[data-v="high"]');
  g = await page.evaluate(() => ({ level: NF.appInstance.gfx.level, auto: NF.appInstance.gfx.auto, note: !document.getElementById('gfxNote').hidden }));
  ok('graphics (T4-02): choosing High by hand restores it and turns the automatic switch off; the note stays for the session', g.level === 'high' && g.auto === false && g.note, g);
  await page.evaluate(() => NF.appInstance.ui.closeMenus());
  {
    // DPR 2 screen: High = pixel ratio 2; the fallback drops it to 1; setGraphics('high') restores 2
    const p2 = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    p2.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    p2.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await p2.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await p2.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
    await p2.waitForTimeout(3200);
    const pr0 = await p2.evaluate(() => NF.appInstance.ctx.renderer.getPixelRatio());
    const r2 = await slowRun(p2);
    console.log('  DPR 2 slow loop: measured fps ' + r2.minFps + ', switched after ' + r2.sw + ' s');
    const pr2 = await p2.evaluate(() => { NF.appInstance.setGraphics('high'); window.dispatchEvent(new Event('resize')); return NF.appInstance.ctx.renderer.getPixelRatio(); });
    ok('graphics (T4-02): DPR 2 context: 2 at High, 1 after the fallback, 2 again after setGraphics("high") and a resize', pr0 === 2 && r2.pr === 1 && pr2 === 2, { pr0, r2, pr2 });
    await p2.close();
  }
  // T3-18: the charge lines hug the faces and no ion label's text sits on them
  g = await page.evaluate(() => new Promise(res => {
    const a = NF.appInstance; a.ui.closeMenus(); a.enterStage(3, { jump: true, fromAfar: true, instant: true }); a.fastForward(2.5); a.setPlaying(true);
    const L = a.ctx.chargeLines, cam = a.ctx.camera, V = (x, y, z, l) => { const v = new THREE.Vector3(x, y, z).applyMatrix4(l.matrixWorld).project(cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; };
    let seen = 0, hits = 0; const t0 = performance.now();
    const iv = setInterval(() => {
      for (const el of document.querySelectorAll('.iontag:not(.parttag) .lbl')) {
        if (+getComputedStyle(el.parentElement).opacity < 0.5) continue;
        const r = el.getBoundingClientRect(); seen++;
        for (const l of L) { if (l.material.opacity < 0.04) continue; const g = l.userData.seg, A = V(g[0], g[1], g[2], l), B = V(g[3], g[4], g[5], l);
          const xm = (r.left + r.right) / 2, y = A.y + (B.y - A.y) * (xm - A.x) / (B.x - A.x); if (y > r.top + 2 && y < r.bottom - 2) hits++; }
      }
      if (performance.now() - t0 > 9000) { clearInterval(iv); const g = L.map(l => l.userData.seg[1]); res({ seen, hits, ys: g, ht: a.membrane ? a.membrane.HT : 0.8, w: L[0].material.linewidth }); }
    }, 150);
  }));
  ok('charge lines (T3-18): lines at ±(HT + 0.08), 2.5 px, no ion label text on a line', Math.abs(g.ys[0] + 0.88) < 1e-6 && Math.abs(g.ys[1] - 0.88) < 1e-6 && g.w === 2.5 && g.hits === 0, g);
  // T3-19: the ATP mark is outlined, named on its first docking in a stage, and bath ions keep off it
  g = await page.evaluate(() => {
    const a = NF.appInstance, I = a.ions; const au = NF.settings.autoAdvance; NF.settings.autoAdvance = false;
    a.enterStage(7, { jump: true, fromAfar: true, instant: true });
    let named = false, docked = 0, near = 0, edge = false;
    for (let i = 0; i < 300; i++) {
      a.fastForward(0.1); const s = a.pumpState();
      if (s.atp === 'docking' && s.atpAlpha > 0.95) {
        docked++;
        const mark = a.membrane.group.children.find(c => c.isMesh && c.children.some(k => k.isLineSegments));
        edge = !!mark;
        if (mark) for (let k = 0; k < I.N; k++) if ((I.mode[k] === 0 || I.mode[k] === 2) && I.position(k).distanceTo(mark.position) < 0.45) near++;
        if ([...document.querySelectorAll('.parttag .lbl')].some(e => e.textContent === 'ATP (fuel) used')) named = true;
      }
      if (s.atp === 'used') break;
    }
    NF.settings.autoAdvance = au;
    return { named, docked, near, edge };
  });
  ok('ATP mark (T3-19): outlined, named while docking in stage 8, no bath ion on it', g.edge && g.named && g.docked > 5 && g.near === 0, g);
  // T3-20: stage 2 keeps one gentle input about every 4 s after the burst, never two at once
  g = await page.evaluate(() => {
    const a = NF.appInstance, n = a.neuron, au = NF.settings.autoAdvance; NF.settings.autoAdvance = false;
    a.enterStage(1, { jump: true, fromAfar: true, instant: true });
    let maxG = 0, starts = [], seen = new Set(), quiet = 0, minGap = 99, last = -99;
    for (let i = 0; i < 200; i++) {
      a.fastForward(0.1); const t = (i + 1) * 0.1, gs = n.pulses.filter(p => p.gentle);
      maxG = Math.max(maxG, gs.length);
      for (const p of gs) if (!seen.has(p)) { seen.add(p); starts.push(Math.round(t * 10) / 10); minGap = Math.min(minGap, t - last); last = t; }
      if (t > 10 && !n.pulses.length) quiet++;
    }
    NF.settings.autoAdvance = au;
    return { maxG, starts, quiet, minGap, amp: n.pulses.length ? n.pulses[n.pulses.length - 1].amp : null };
  });
  ok('stage 2 (T3-20): gentle inputs from ~9 s, about every 4 s, one at a time, never pulse-free after 10 s', g.maxG === 1 && g.starts.length >= 2 && g.starts[0] > 8 && g.starts[0] < 10 && g.minGap >= 3.9 && g.quiet === 0, g);
  // T3-17: Labels on = filled glyph in --text; off = outline + slash in --text-3; tooltip names the state
  const labSt = () => page.evaluate(() => { const b = document.getElementById('cLabels'), cs = (sel) => getComputedStyle(b.querySelector(sel));
    return { on: b.classList.contains('on'), title: b.title, color: getComputedStyle(b).color, fill: cs('.tag').fill, slash: cs('.slash').display }; });
  await page.mouse.move(5, 450);
  const lOn = await labSt(); await page.click('#cLabels'); await page.mouse.move(5, 450); await page.waitForTimeout(300); const lOff = await labSt(); await page.click('#cLabels');
  ok('labels (T3-17): on is a filled glyph in --text, "Ion labels on (L)"', lOn.on && lOn.title === 'Ion labels on (L)' && lOn.color === 'rgb(233, 232, 242)' && lOn.fill !== 'none' && lOn.slash === 'none', lOn);
  ok('labels (T3-17): off is an outline glyph with a slash in --text-3, "Ion labels off (L)"', !lOff.on && lOff.title === 'Ion labels off (L)' && lOff.color === 'rgb(138, 137, 163)' && lOff.fill === 'none' && lOff.slash !== 'none', lOff);
  // T3-10: Explore panels fit at 1440x900. Rate and dendrite carry the longest narration (another owner's text), so they
  // get a looser cap until that text shortens; nothing may clip (the panel shows everything or scrolls)
  if ((+(process.env.W || 1440)) === 1440 && (+(process.env.H || 900)) === 900) {
    const dens = [];
    for (const id of ['race', 'refract', 'rate', 'drugs', 'ms', 'dendrite', 'kplus', 'energy', 'noise']) {
      await page.evaluate(id => NF.appInstance.enterScenario(id), id); await page.waitForTimeout(250);
      dens.push(await page.evaluate(id => { const n = document.getElementById('narr'), r = n.getBoundingClientRect(), c = document.getElementById('scenarioControls');
        const push = c.querySelector('.ctl-joined'); const pr = push ? [...push.children].map(b => Math.round(b.getBoundingClientRect().top)) : [];
        return { id, bottom: Math.round(r.top + n.scrollHeight), fits: n.scrollHeight <= n.clientHeight + 1, gap: getComputedStyle(c).rowGap, pushOneRow: !push || new Set(pr).size === 1,
          readout0: [...c.querySelectorAll('.readout')].every(x => getComputedStyle(x).minHeight === '0px') }; }, id));
    }
    await page.evaluate(() => NF.appInstance.exitScenario());
    const cap = () => 868;   // the card may run to the bottom margin (900 − 32) now that its text is 16 px
    const bad = dens.filter(d => d.bottom > cap(d) || !d.fits || d.gap !== '8px' || !d.pushOneRow || !d.readout0);
    ok('explore density (T3-10): every panel ends above the bottom margin at 1440x900 (868 px), no clipping, 8 px groups, drugs pushes in one row', !bad.length, bad.length ? bad : dens.map(d => d.id + ':' + d.bottom).join(' '));
  }
  // T4-03: on touch every control is a 44 px target (step numbers keep 44 px height on a narrow bar), and under
  // 900 px wide the Math panel is a bottom sheet that leaves the narration and the scene side clear
  for (const [W, H] of [[1024, 768], [768, 1024]]) {
    const tctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const tp = await tctx.newPage(); tp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); tp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await tp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await tp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await tp.waitForTimeout(1400);
    const small = await tp.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 0)
      .map(b => { const r = b.getBoundingClientRect(); return { id: b.id || b.textContent.trim().slice(0, 16), w: Math.round(r.width), h: Math.round(r.height), step: b.classList.contains('step') }; })
      .filter(x => x.h < 44 || (x.w < 44 && !(x.step && innerWidth < 900))));
    await tp.tap('#btnMath'); await tp.waitForTimeout(200);
    const geo = await tp.evaluate(() => { const n = document.getElementById('narr').getBoundingClientRect(), m = document.getElementById('math').getBoundingClientRect(), c = document.getElementById('controls').getBoundingClientRect();
      const ov = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; return { open: document.getElementById('math').classList.contains('open'), narrMath: ov(n, m), mathCtl: ov(m, c), sceneW: (innerWidth - n.right) / innerWidth }; });
    ok(`touch (T4-03) ${W}x${H}: every button a 44 px target, Math open overlaps nothing, scene keeps 45 % of the width`, !small.length && geo.open && !geo.narrMath && !geo.mathCtl && geo.sceneW >= 0.45, { small, geo });
    await tctx.close();
  }
  // T2-09: the gate trace lives inside the Math panel only, and costs nothing while the panel is closed
  {
    await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(false); a.ui.closeMenus(); if (a.mode === 'explore') a.exitScenario(); a.ui.toggleMath(false); a.enterStage(3, { jump: true, fromAfar: true, instant: true }); a.setPlaying(true); });
    const f0 = await page.evaluate(() => NF.trace.frames); await page.waitForTimeout(1000);
    const f1 = await page.evaluate(() => NF.trace.frames);
    ok('gate trace (T2-09): panel closed, no trace frames in 1 s', f1 === f0, { f0, f1 });
    await page.evaluate(() => NF.appInstance.ui.toggleMath(true)); await page.waitForTimeout(700);
    let tr = await page.evaluate(() => { const c = document.querySelector('#math .gtrace canvas'); if (!c) return { canvas: false };
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0 && (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40)) lit++;
      const r = c.getBoundingClientRect(), m = document.getElementById('math').getBoundingClientRect(), title = document.querySelector('#math .m-title');
      return { canvas: true, lit, w: Math.round(r.width), h: Math.round(r.height), inside: r.left >= m.left && r.right <= m.right, underTitle: title.nextElementSibling === c.parentNode,
        legend: [...document.querySelectorAll('#math .gtrace-legend li')].map(x => x.textContent.trim()), samples: NF.trace.samples.length, running: NF.trace.running }; });
    ok('gate trace: open on stage 4, a 296x160 canvas under the title, drawn, with the four plain-word labels',
      tr.canvas && tr.lit > 200 && tr.w === 296 && tr.h === 160 && tr.inside && tr.underTitle && tr.running && tr.samples > 10 &&
      JSON.stringify(tr.legend) === JSON.stringify(['voltage (V)', 'sodium gate open (m)', 'sodium unplugged (h)', 'potassium gate open (n)']), tr);
    await page.evaluate(() => NF.appInstance.ui.toggleMath(false)); await page.waitForTimeout(100);
    const g0 = await page.evaluate(() => NF.trace.frames); await page.waitForTimeout(600);
    tr = await page.evaluate((g0) => ({ running: NF.trace.running, frames: NF.trace.frames - g0 }), g0);
    ok('gate trace: closing the panel stops it', !tr.running && tr.frames === 0, tr);
    tr = await page.evaluate(() => new Promise(res => { const a = NF.appInstance; a.enterScenario('drugs'); a.ui.toggleMath(true);
      setTimeout(() => res({ canvas: !!document.querySelector('#math .gtrace canvas'), running: NF.trace.running, samples: NF.trace.samples.length }), 600); }));
    ok('gate trace: present in Explore drugs', tr.canvas && tr.running && tr.samples > 0, tr);
    tr = await page.evaluate(() => { const a = NF.appInstance; a.exitScenario(); a.enterStage(1, { jump: true, fromAfar: true, instant: true }); return { canvas: !!document.querySelector('#math .gtrace'), running: NF.trace.running }; });
    ok('gate trace: absent on stage 2 (no trace there)', !tr.canvas && !tr.running, tr);
    await page.evaluate(() => NF.appInstance.ui.toggleMath(false));
  }
  // T3-07: presenter on a projector. At 1920 wide the title is at least 28 px and the caption is the body's first sentence
  {
    const pctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const pp = await pctx.newPage(); pp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); pp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await pp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await pp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await pp.waitForTimeout(600);
    await pp.keyboard.press('p');
    const pres = [];
    for (const i of [0, 5, 8]) {
      await pp.evaluate(i => NF.appInstance.enterStage(i, { jump: true, instant: true }), i); await pp.waitForTimeout(100);
      pres.push(await pp.evaluate(i => { const want = NF.TEXT.stages[i].caption || NF.TEXT.stages[i].body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().match(/^.*?[.!?](?=\s|$)/)[0];
        const cap = document.getElementById('pCaption'); return { i, title: parseFloat(getComputedStyle(document.getElementById('pName')).fontSize), eyebrow: parseFloat(getComputedStyle(document.getElementById('pStage')).fontSize),
          cap: cap.textContent, want, capPx: parseFloat(getComputedStyle(cap).fontSize), digits: /\d/.test(cap.textContent), shown: cap.getBoundingClientRect().height > 0 }; }, i));
    }
    ok('presenter (T3-07) 1920: title >= 28 px, eyebrow 16 px, caption 20-28 px equals the stage caption, no digits', pres.every(p => p.title >= 28 && p.eyebrow === 16 && p.capPx >= 20 && p.capPx <= 28 && p.cap === p.want && !p.digits && p.shown), pres);
    await pp.evaluate(() => NF.appInstance.enterScenario('race')); await pp.waitForTimeout(400);
    const pe = await pp.evaluate(() => ({ cap: document.getElementById('pCaption').textContent, want: NF.TEXT.scn.race.caption, eye: document.getElementById('pStage').textContent }));
    ok('presenter (T3-07) Explore: caption is the scenario caption', pe.cap === pe.want && pe.eye === 'Explore', pe);
    const strip = () => pp.evaluate(() => { const s = document.getElementById('pStrip'); return { op: +getComputedStyle(s).opacity, h: Math.round(document.getElementById('pExit').getBoundingClientRect().height), iw: Math.round(document.getElementById('pPlay').getBoundingClientRect().width) }; });
    await pp.mouse.move(100, 500); await pp.waitForTimeout(600); const st0 = await strip();
    await pp.waitForTimeout(3200); const st1 = await strip();
    await pp.mouse.move(120, 520); await pp.waitForTimeout(600); const st2 = await strip();
    ok('presenter (T3-07) strip: 40 px buttons, 0.7, fades to 0.25 after 3 s idle, back on mouse move', st0.h === 40 && st0.iw === 40 && Math.abs(st0.op - 0.7) < 0.01 && Math.abs(st1.op - 0.25) < 0.01 && Math.abs(st2.op - 0.7) < 0.01, { st0, st1, st2 });
    await pctx.close();
  }
  // T3-21: the Explore button is lit (aria-pressed) while a scenario runs; Back to the tour clears it
  {
    const eb = () => page.evaluate(() => { const b = document.getElementById('btnExplore'); return { on: b.classList.contains('on'), pressed: b.getAttribute('aria-pressed'), menu: document.getElementById('explore').classList.contains('open'), mode: NF.appInstance.mode }; });
    await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(false); a.mode === 'explore' && a.exitScenario(); a.ui.closeMenus(); });
    const e0 = await eb();
    await page.click('#btnExplore'); await page.click('#scnList .scn >> nth=0'); await page.waitForTimeout(300); const e1 = await eb();
    await page.click('#btnExplore'); await page.keyboard.press('Escape'); await page.waitForTimeout(100); const e2 = await eb();
    await page.click('#backToTour'); await page.waitForTimeout(300); const e3 = await eb();
    ok('explore button (T3-21): off in the tour, on + aria-pressed while a scenario runs (also after its menu closes), cleared by Back to the tour',
      !e0.on && e0.pressed === 'false' && e1.mode === 'explore' && e1.on && e1.pressed === 'true' && !e1.menu && e2.on && e2.pressed === 'true' && !e3.on && e3.pressed === 'false' && e3.mode === 'tour', { e0, e1, e2, e3 });
  }
  // T3-22: recap presence: neon icons (2 px --struct stroke with a glow), 13 px lines, 15 px closing in --text, 18 px title, solid panel, 720 px
  {
    await page.evaluate(() => { const a = NF.appInstance; a.ui.togglePresenter(false); a.mode === 'explore' && a.exitScenario(); a.ui.closeMenus(); a.enterStage(1, { jump: true }); for (let k = 0; k < 9; k++) a.fastForward(30); });
    await page.waitForTimeout(500);
    const rc = await page.evaluate(() => { const cs = (sel) => getComputedStyle(document.querySelector(sel)), svg = cs('#recapList svg'), r = document.getElementById('recap');
      const rows = new Set([...document.querySelectorAll('#recapList li')].map(li => Math.round(li.getBoundingClientRect().top)));
      return { open: r.classList.contains('open'), stroke: svg.stroke, sw: svg.strokeWidth, filter: svg.filter, rt: cs('#recapList .rt').fontSize, rtc: cs('#recapList .rt').color,
        cl: cs('#recapClosing').fontSize, clc: cs('#recapClosing').color, h2: cs('#recap h2').fontSize, bg: getComputedStyle(r).backgroundColor, w: Math.round(r.getBoundingClientRect().width), rows: rows.size }; });
    ok('recap (T3-22): neon icons, 13 px lines in --text-2, 15 px closing in --text, 18 px title, --panel-solid, 720 px, two rows',
      rc.open && rc.stroke === 'rgb(185, 178, 255)' && rc.sw === '2px' && /drop-shadow/.test(rc.filter) && rc.rt === '13px' && rc.rtc === 'rgb(163, 162, 184)' && rc.cl === '15px' && rc.clc === 'rgb(233, 232, 242)' && rc.h2 === '18px' && rc.bg === 'rgb(9, 10, 16)' && rc.w === 720 && rc.rows === 2, rc);
    await page.evaluate(() => NF.appInstance.ui.closeMenus());
  }
  // T0-14: tablet touch layouts with Math open and closed, narration expanded and collapsed: the card never reaches the
  // playback bar, every visible step is a 44 x 44 target (a narrow bar shows the current step only), the Math sheet
  // takes at most 45 % of the height and never covers an open card, and closing the sheet brings back a card it collapsed
  // T0-15: a tap leaves no hover fill and no system tap colour on "Push once"
  for (const [W, H] of [[1024, 768], [768, 1024]]) {
    const tctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true });
    const tp = await tctx.newPage(); tp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); tp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await tp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await tp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await tp.waitForTimeout(1200);
    await tp.evaluate(() => { NF.settings.autoAdvance = false; NF.appInstance.enterStage(4, { jump: true }); });
    const geo = () => tp.evaluate(() => {
      const R = id => document.getElementById(id).getBoundingClientRect(); const n = R('narr'), c = R('controls'), m = R('math');
      const ov = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const coll = document.getElementById('narr').classList.contains('collapsed'), open = document.getElementById('math').classList.contains('open');
      const steps = [...document.querySelectorAll('.step')].map(s => s.getBoundingClientRect()).filter(r => r.width > 0);
      const sw = document.getElementById('steps');
      return { coll, open, narrCtl: !coll && ov(n, c), narrMath: open && !coll && ov(n, m), mathCtl: open && ov(m, c), mathH: open ? m.height / innerHeight : 0,
        stepsOk: steps.length > 0 && (steps.every(r => r.width >= 44 && r.height >= 44) || sw.scrollWidth > sw.clientWidth + 1), current: !!document.querySelector('.step.current') && document.querySelector('.step.current').getBoundingClientRect().width >= 44 };
    });
    const res = [];
    for (const startColl of [false, true]) {
      await tp.evaluate((c) => { const u = NF.appInstance.ui; u.toggleMath(false); u.setCollapsed(c); }, startColl); await tp.waitForTimeout(150);
      res.push(Object.assign({ step: 'closed', startColl }, await geo()));
      await tp.tap('#btnMath'); await tp.waitForTimeout(200);
      res.push(Object.assign({ step: 'open', startColl }, await geo()));
      if (!startColl && W < 900) { await tp.tap('#narrTab'); await tp.waitForTimeout(200); res.push(Object.assign({ step: 'open+card', startColl }, await geo())); await tp.tap('#narrCollapse'); await tp.waitForTimeout(200); await tp.evaluate(() => NF.appInstance.ui.setCollapsed(false)); }
      await tp.tap('#btnMath'); await tp.waitForTimeout(200);
      res.push(Object.assign({ step: 'reclosed', startColl }, await geo()));
    }
    const bad = res.filter(r => r.narrCtl || r.narrMath || r.mathCtl || (W < 900 && r.mathH > 0.45) || !r.stepsOk || !r.current);
    const auto = res.find(r => r.step === 'open' && !r.startColl), back = res.find(r => r.step === 'reclosed' && !r.startColl), keep = res.find(r => r.step === 'reclosed' && r.startColl);
    const autoOk = W < 900 ? (auto.coll && !back.coll && keep.coll) : (!auto.coll && !back.coll);
    ok(`tablet (T0-14) ${W}x${H}: card clear of the bar and the Math panel, steps 44 x 44, ${W < 900 ? 'sheet <= 45 % high, ' : ''}${W < 900 ? 'sheet collapses and restores the card' : 'card stays'}`, !bad.length && autoOk, { bad, auto, back, keep });
    await tp.evaluate(() => { NF.appInstance.ui.setCollapsed(false); NF.appInstance.enterScenario('drugs'); }); await tp.waitForTimeout(600);
    await tp.tap('#scenarioControls button:text-is("Push once")'); await tp.waitForTimeout(300);
    const push = await tp.evaluate(() => { const b = [...document.querySelectorAll('#scenarioControls button')].find(x => x.textContent.trim() === 'Push once'); const s = getComputedStyle(b); return { bg: s.backgroundColor, tap: s.webkitTapHighlightColor }; });
    ok(`tablet (T0-15) ${W}x${H}: "Push once" after a tap has no fill and no system tap colour`, /, 0\)$/.test(push.bg) && push.tap === 'rgba(0, 0, 0, 0)', push);
    await tctx.close();
  }
  // T2-08: prediction moments. Off by default: a →-driven run and an auto-advanced run never show #predict.
  // On: advancing into stage 3 shows the card (3 answers) and holds stage 2 even through fastForward; "2" reveals,
  // then stage 3 within ~3 s; Esc skips; direct jumps, Restart, Fire again and presenter mode never show it; reload keeps it.
  {
    const pctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const pp = await pctx.newPage(); pp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); pp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await pp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await pp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await pp.waitForTimeout(600);
    const PS = () => pp.evaluate(() => { const c = document.getElementById('predict'); return { stage: NF.appInstance.T.i, shown: !c.hidden, pending: NF.predict.pending, revealed: c.classList.contains('revealed'), n: c.querySelectorAll('#predictChoices .btn').length, on: NF.settings.predict, playing: NF.appInstance.playing }; });
    let seen = false;
    for (let k = 0; k < 9; k++) { await pp.keyboard.press('ArrowRight'); const q = await PS(); seen = seen || q.shown || q.pending; }
    const offArrow = await PS();
    await pp.evaluate(() => { const a = NF.appInstance; a.enterStage(0, { jump: true }); window.__pSeen = false; for (let k = 0; k < 10; k++) { a.fastForward(30); if (NF.predict.pending || !document.getElementById('predict').hidden) window.__pSeen = true; } });
    const offAuto = await pp.evaluate(() => ({ stage: NF.appInstance.T.i, seen: window.__pSeen }));
    ok('predict (T2-08) off by default: a →-run and an auto-advanced run never show the card', !offArrow.on && !seen && offArrow.stage === 9 && offAuto.stage === 9 && !offAuto.seen, { offArrow, offAuto, seen });
    await pp.evaluate(() => NF.appInstance.ui.closeMenus());   // the full run opened the recap
    await pp.click('#btnSettings'); await pp.click('#tPredict'); await pp.keyboard.press('Escape');
    const tog = await pp.evaluate(() => ({ on: NF.settings.predict, aria: document.getElementById('tPredict').getAttribute('aria-checked'), lbl: document.getElementById('tPredict').textContent.trim() }));
    ok('predict: settings row "Ask me before key moments" turns it on', tog.on === true && tog.aria === 'true' && tog.lbl === 'Ask me before key moments', tog);
    await pp.click('.step[data-i="1"]'); let q = await PS(); const jumpNo = !q.shown;
    await pp.keyboard.press('ArrowRight'); q = await PS();
    const st = await pp.evaluate(() => { const cs = (sel) => getComputedStyle(document.querySelector(sel)); const c = document.getElementById('predict');
      return { eye: document.getElementById('predictEye').textContent, q: document.getElementById('predictQ').textContent, qf: cs('#predictQ').fontSize, qc: cs('#predictQ').color, bf: cs('#predictChoices .btn').fontSize,
        focus: c.contains(document.activeElement), digits: /\d/.test(c.innerText), w: Math.round(c.getBoundingClientRect().width) }; });
    ok('predict: → from stage 2 shows the card with three answers, focus inside, 16 px question, 14 px answers, no digits, stage stays 2', jumpNo && q.shown && q.pending && q.n === 3 && q.stage === 1 && st.focus && st.qf === '16px' && st.qc === 'rgb(233, 232, 242)' && st.bf === '14px' && !st.digits && st.eye === 'What do you think happens next?' && st.q === 'The nudges have added up. What happens next?', { q, st, jumpNo });
    await pp.evaluate(() => { NF.appInstance.setPlaying(true); NF.appInstance.fastForward(30); }); q = await PS();
    ok('predict: the stage holds at 2 while pending, even playing through fastForward(30)', q.stage === 1 && q.pending && q.shown, q);
    await pp.keyboard.press('ArrowRight'); q = await PS();
    ok('predict: → again keeps the card (no double advance)', q.stage === 1 && q.pending, q);
    // T3-26: placement, dimmed narration, no ring on open (focus on the card itself), top edge recorded before the reveal
    const t26 = await pp.evaluate(() => { const c = document.getElementById('predict'), r = c.getBoundingClientRect();
      return { left: r.left, top: r.top, w: innerWidth, h: innerHeight, cy: (r.top + r.bottom) / 2, narr: +getComputedStyle(document.getElementById('narrBody')).opacity,
        active: document.activeElement === c, fv: !!document.querySelector(':focus-visible') && getComputedStyle(document.querySelector(':focus-visible')).outlineStyle !== 'none' }; });
    await pp.waitForTimeout(250);
    const narrDim = +(await pp.evaluate(() => getComputedStyle(document.getElementById('narrBody')).opacity));
    ok('predict (T3-26): card right of centre (left >= 50 % at 1440), centre near 40 % of the height', t26.left >= t26.w / 2 && Math.abs(t26.cy - 0.4 * t26.h) <= 2, t26);
    ok('predict (T3-26): narration body dimmed below 0.3 while the question is open', narrDim < 0.3, { narrDim });
    ok('predict (T3-26): focus on the card container on open, no focus ring shown', t26.active && !t26.fv, t26);
    await pp.keyboard.press('Tab');
    const tab = await pp.evaluate(() => { const e = document.activeElement; return { first: e === document.querySelector('#predictChoices .btn'), ring: e.matches(':focus-visible') && getComputedStyle(e).outlineStyle !== 'none' }; });
    await pp.keyboard.press('Shift+Tab'); await pp.keyboard.press('Shift+Tab');
    const back = await pp.evaluate(() => document.activeElement === document.querySelector('#predictChoices .btn:nth-child(3)'));   // first -> Skip -> third answer
    ok('predict (T3-26): Tab reaches the first answer with a focus-visible ring; Shift+Tab wraps inside the card', tab.first && tab.ring && back, { tab, back });
    await pp.keyboard.press('2');
    await pp.waitForTimeout(220); q = await PS();   // the rows cross-fade out over 160 ms before .revealed
    const t26r = await pp.evaluate(() => { const c = document.getElementById('predict'); return { top: c.getBoundingClientRect().top, pick: document.getElementById('predictPick').textContent,
      pc: getComputedStyle(document.getElementById('predictPick')).color, pf: getComputedStyle(document.getElementById('predictPick')).fontSize, ao: getComputedStyle(document.getElementById('predictAnswer')).opacity }; });
    ok('predict (T3-26): the top edge stays put through the reveal; "You chose: ..." line, 14 px --text-2', Math.abs(t26r.top - t26.top) < 0.5 && t26r.pick === 'You chose: A few sodium channels open, then more.' && t26r.pf === '14px' && t26r.pc === 'rgb(163, 162, 184)' && t26r.ao === '1', { t26, t26r });
    const rv = await pp.evaluate(() => ({ want: NF.TEXT.predict.items[0].reveal, t: document.getElementById('predictReveal').textContent, f: getComputedStyle(document.getElementById('predictReveal')).fontSize, c: getComputedStyle(document.getElementById('predictReveal')).color, ch: getComputedStyle(document.getElementById('predictChoices')).display }));
    ok('predict: "2" shows the one-line reveal (14 px --text-2) in place of the answers, stage still 2', q.revealed && q.stage === 1 && rv.f === '14px' && rv.c === 'rgb(163, 162, 184)' && rv.ch === 'none' && rv.t === rv.want, { q, rv });
    const t0 = Date.now();
    await pp.waitForFunction(() => NF.appInstance.T.i === 2, null, { timeout: 4000 }).catch(() => {});
    const dtR = Date.now() - t0; q = await PS();
    const foc = await pp.evaluate(() => document.activeElement && document.activeElement.classList.contains('step') && document.activeElement.classList.contains('current'));
    ok('predict: then enters stage 3 within ~3 s, card gone, focus back on the step', q.stage === 2 && !q.shown && !q.pending && dtR < 3200 && foc, { q, dtR, foc });
    const narrBack = await pp.evaluate(() => new Promise(r => setTimeout(() => r(+getComputedStyle(document.getElementById('narrBody')).opacity), 250)));
    ok('predict (T3-26): narration body back to full opacity after the card closes', narrBack === 1, { narrBack });
    await pp.click('.step[data-i="3"]'); await pp.click('#cNext'); q = await PS(); const escUp = q.shown && q.stage === 3;
    await pp.keyboard.press('Escape'); q = await PS();
    ok('predict: Esc skips straight into stage 5 with no reveal', escUp && q.stage === 4 && !q.shown && !q.pending, { escUp, q });
    await pp.evaluate(() => { NF.appInstance.enterStage(5, { jump: true, fromAfar: true }); NF.appInstance.fastForward(45); }); q = await PS();
    const autoUp = q.shown && q.stage === 5 && q.n === 3;
    await pp.click('#predictSkip'); q = await PS();
    ok('predict: auto-advance from stage 6 stops at the card; Skip enters stage 7', autoUp && q.stage === 6 && !q.shown, { autoUp, q });
    await pp.evaluate(() => { NF.appInstance.enterStage(7, { jump: true, fromAfar: true }); NF.appInstance.fastForward(60); }); q = await PS(); const up9 = q.shown && q.stage === 7 && q.n === 2;
    await pp.click('.step[data-i="8"]'); q = await PS();
    ok('predict: stage 9 asks with two answers; a step-bar jump drops the card and lands on stage 9', up9 && q.stage === 8 && !q.shown && !q.pending, { up9, q });
    let any = false;
    for (const i of [2, 4, 6, 8]) { await pp.click(`.step[data-i="${i}"]`); any = any || (await PS()).shown; }
    await pp.keyboard.press('r'); any = any || (await PS()).shown;
    await pp.click('#cFire'); any = any || (await PS()).shown;
    await pp.evaluate(() => { NF.appInstance.enterScenario('race'); }); await pp.waitForTimeout(200); await pp.click('#backToTour'); any = any || (await PS()).shown;
    ok('predict: direct jumps, Restart, Fire again and Back to the tour never show it', !any, await PS());
    await pp.evaluate(() => NF.appInstance.ui.togglePresenter(true)); await pp.evaluate(() => NF.appInstance.enterStage(1, { jump: true, fromAfar: true }));
    await pp.keyboard.press('ArrowRight'); q = await PS(); const pres1 = !q.shown && q.stage === 2;
    await pp.evaluate(() => { NF.appInstance.enterStage(3, { jump: true, fromAfar: true }); NF.appInstance.fastForward(40); }); q = await PS();
    ok('predict: presenter mode never shows it (→ and auto-advance)', pres1 && !q.shown && q.stage >= 4, { pres1, q });
    await pp.evaluate(() => NF.appInstance.ui.togglePresenter(false));
    await pp.reload(); await pp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await pp.waitForTimeout(300);
    const rl = await pp.evaluate(() => ({ on: NF.settings.predict, aria: document.getElementById('tPredict').getAttribute('aria-checked') }));
    ok('predict: reload keeps the setting', rl.on === true && rl.aria === 'true', rl);
    await pctx.close();
  // ---- round 6 (T3-09 motion, T3-05 explore bar, T2-10 meter words): a fresh page at 1440 x 900
  }
  {
    const rp = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    rp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    rp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await rp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await rp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
    await rp.waitForTimeout(1600);
    // opacity of an element sampled every frame for `ms` after `act` runs (same task, so frame 0 is the start)
    const sampleOpen = (sel, act, ms) => rp.evaluate(([sel, act, ms]) => new Promise(res => {
      const el = document.querySelector(sel), out = [], t0 = performance.now();
      (0, eval)(act);
      const f = () => { const cs = getComputedStyle(el); out.push({ t: performance.now() - t0, o: +cs.opacity, d: cs.display, open: el.classList.contains('open') }); if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(out); };
      f();
    }), [sel, act, ms]);
    const fadeIn = (a) => a[0].o < 0.5 && a.some(x => x.o > 0.05 && x.o < 0.95) && a.filter(x => x.t <= 300).pop().o > 0.99 && a.every(x => x.open);
    let a = await sampleOpen('#explore', "document.getElementById('btnExplore').click()", 320);
    let sc = await rp.evaluate(() => +getComputedStyle(document.getElementById('scrim')).opacity);
    ok('motion (T3-09): Explore menu fades in (opacity 0 -> 1 within 300 ms, .open on), the scrim with it', fadeIn(a) && sc > 0.99, { a: a.map(x => x.t.toFixed(0) + ':' + x.o.toFixed(2)).join(' '), sc });
    a = await sampleOpen('#explore', "NF.appInstance.ui.closeMenus()", 320);
    ok('motion (T3-09): Explore menu fades out, stays displayed during the fade, display none after it', !a[0].open && a.some(x => x.t < 90 && x.d !== 'none' && x.o > 0.05) && a.filter(x => x.t >= 200).every(x => x.d === 'none'), a.map(x => x.t.toFixed(0) + ':' + x.o.toFixed(2) + ':' + x.d).join(' '));
    for (const [sel, act] of [['#settings', "NF.appInstance.ui.openMenu('settings')"], ['#help', "NF.appInstance.ui.openMenu('help')"], ['#math', "NF.appInstance.ui.toggleMath(true)"]]) {
      a = await sampleOpen(sel, act, 320);
      ok(`motion (T3-09): ${sel} fades in within 300 ms`, fadeIn(a), a.map(x => x.t.toFixed(0) + ':' + x.o.toFixed(2)).join(' '));
      await rp.evaluate(() => { NF.appInstance.ui.closeMenus(); NF.appInstance.ui.toggleMath(false); }); await rp.waitForTimeout(250);
    }
    await rp.evaluate(() => NF.appInstance.ui.setCollapsed(true));
    a = await sampleOpen('#narrTab', '0', 320);
    ok('motion (T3-09): narration tab cross-fades in after the card collapses', a[0].o < 0.5 && a.filter(x => x.t <= 300).pop().o > 0.99, a.map(x => x.t.toFixed(0) + ':' + x.o.toFixed(2)).join(' '));
    await rp.evaluate(() => NF.appInstance.ui.setCollapsed(false)); await rp.waitForTimeout(300);
    let g = await rp.evaluate(() => { const s = getComputedStyle(document.querySelector('.step')), n = getComputedStyle(document.getElementById('narr')); return { step: s.transitionProperty, narr: n.transitionProperty + ' ' + n.transitionDuration }; });
    ok('motion (T3-09): top-bar step highlight and narration card collapse ease', /background-color/.test(g.step) && /color/.test(g.step) && /opacity/.test(g.narr) && /transform/.test(g.narr), g);
    // camera: text first, the flight starts 250 ms after the swap (tour time, scaled by the speed)
    g = await rp.evaluate(() => { const a = NF.appInstance; a.setPlaying(true); a.enterStage(2, { jump: true, fromAfar: true }); const at = a.T.camQueue[0].at; a.fastForward(0.2); const early = a.T.camQueue[0].done; a.fastForward(0.1); return { at, early, late: a.T.camQueue[0].done }; });
    ok('motion (T3-09): stage change starts the camera 250 ms after the text swap', Math.abs(g.at - 0.25) < 1e-6 && !g.early && g.late, g);
    // reduce motion: instant open/close, no camera delay
    g = await rp.evaluate(() => { const a = NF.appInstance; NF.settings.reduceMotion = true; document.body.classList.add('reduce-motion'); a.enterStage(3, { jump: true }); return a.T.camQueue[0].at; });
    a = await sampleOpen('#explore', "document.getElementById('btnExplore').click()", 60);
    const rmOpen = a[0].o > 0.99 && a[0].open;
    a = await sampleOpen('#explore', "NF.appInstance.ui.closeMenus()", 60);
    ok('motion (T3-09): reduce motion opens and closes instantly, camera without delay', rmOpen && a[0].d === 'none' && g === 0, { rmOpen, close: a[0], camAt: g });
    await rp.evaluate(() => { NF.settings.reduceMotion = false; document.body.classList.remove('reduce-motion'); });
    // T3-05: Explore bar
    const bar = () => rp.evaluate(() => { const v = id => { const e = document.getElementById(id); return !!e.offsetParent && e.getBoundingClientRect().width > 0; }; const c = document.getElementById('controls').getBoundingClientRect();
      const svgs = [...document.querySelectorAll('#controls svg')].filter(s => s.getBoundingClientRect().width > 0).map(s => { const cs = getComputedStyle(s); return cs.strokeWidth + '/' + cs.width; });
      return { prev: v('cPrev'), next: v('cNext'), fire: v('cFire'), restart: v('cRestart'), play: v('cPlay'), cam: v('cCam'), labels: v('cLabels'), speed: !!document.querySelector('#controls .seg').offsetParent, centre: Math.abs((c.left + c.right) / 2 - innerWidth / 2), svgs: [...new Set(svgs)] }; });
    await rp.evaluate(() => NF.appInstance.enterScenario('drugs')); await rp.waitForTimeout(400);
    g = await bar();
    ok('explore bar (T3-05): prev / next / Fire again hidden; restart, play, speed, camera, labels kept; bar centred', !g.prev && !g.next && !g.fire && g.restart && g.play && g.speed && g.cam && g.labels && g.centre < 1, g);
    ok('explore bar (T3-05): every bar icon is 16 px at stroke 1.5', g.svgs.length === 1 && g.svgs[0] === '1.5px/16px', g);
    await rp.evaluate(() => NF.appInstance.exitScenario()); await rp.waitForTimeout(400);
    g = await bar();
    ok('explore bar (T3-05): back in the tour prev / next / Fire again are visible again', g.prev && g.next && g.fire && g.centre < 1, g);
    // T2-10: meter words follow the sign of dV/dt
    g = await rp.evaluate(() => { const a = NF.appInstance, w = () => document.getElementById('meterWord').textContent, r = {}; NF.settings.autoAdvance = false; a.setPlaying(true);
      const at = (i, t) => { a.enterStage(i, { jump: true }); a.fastForward(t); return w(); };
      r.rest = at(0, 2); r.rising = at(2, 8); r.positive = at(3, 8); r.highest = at(4, 2); r.falling = at(5, 8); r.dipping = at(6, 1.2); r.recovering = at(6, 5); r.recovery = at(7, 3); return r; });
    const want = { rest: 'at rest', rising: 'rising', positive: 'above zero', highest: 'at its highest', falling: 'falling', dipping: 'dipping below rest', recovering: 'drifting back to rest', recovery: 'drifting back to rest' };
    ok('meter words (T2-10): at rest / rising / above zero / at its highest / falling / dipping below rest / drifting back to rest, no numbers', Object.keys(want).every(k => g[k] === want[k]) && !/\d/.test(Object.values(g).join('')), g);
    g = await rp.evaluate(() => { const a = NF.appInstance; a.enterStage(2, { jump: true }); let seen = false; for (let k = 0; k < 15 * 30; k++) { a.fastForward(1 / 30); if (document.getElementById('meterWord').textContent === 'past the tipping point') seen = true; } return seen; });
    ok('meter words (T2-10): "past the tipping point" still shows in stage 3', g, g);
    await rp.close();
  }
  // T3-27: tablet Math sheet at 768 wide (touch): opaque background, the gate trace spans the sheet's content width
  {
    const tctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true });
    const tp = await tctx.newPage(); tp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); tp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await tp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await tp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await tp.waitForTimeout(400);
    const g = await tp.evaluate(async () => { const a = NF.appInstance; a.enterStage(4, { jump: true, fromAfar: true, instant: true }); a.ui.toggleMath(true); a.fastForward(3);
      for (let k = 0; k < 120; k++) NF.trace.sample(1 / 60, true); NF.trace.drawNow(); await new Promise(r => setTimeout(r, 300));
      const m = document.getElementById('math'), cs = getComputedStyle(m), c = m.querySelector('.gtrace-plot');
      const inner = m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), r = c.getBoundingClientRect();
      const al = /rgba\([^)]*,\s*([\d.]+)\)/.exec(cs.backgroundColor);
      return { bg: cs.backgroundColor, alpha: al ? +al[1] : 1, img: cs.backgroundImage, inner, cw: r.width, ch: r.height, store: c.width / (window.devicePixelRatio || 1) }; });
    ok('tablet sheet (T3-27) 768: background alpha 1, gate trace >= 90 % of the sheet content width, 160 px tall, crisp backing store', g.alpha === 1 && g.img === 'none' && g.cw >= 0.9 * g.inner && Math.abs(g.ch - 160) < 1 && Math.abs(g.store - g.cw) <= 1, g);
    await tp.setViewportSize({ width: 1440, height: 900 }); await tp.waitForTimeout(300);
    const d = await tp.evaluate(() => { NF.trace.drawNow(); const c = document.querySelector('#math .gtrace-plot'), r = c.getBoundingClientRect(); return { w: r.width, h: r.height, store: c.width / (window.devicePixelRatio || 1) }; });
    ok('tablet sheet (T3-27): at 1440 the gate trace stays 296 x 160', d.w === 296 && Math.abs(d.h - 160) < 1 && d.store === 296, d);
    await tctx.close();
  }
  // round 9: at 1280x800 an Explore outcome sentence is scrolled into view when it lands below the fold
  {
    const sctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const sp = await sctx.newPage(); sp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); sp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await sp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await sp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await sp.waitForTimeout(1600);
    await sp.evaluate(() => { const a = NF.appInstance; a.enterScenario('ms'); a.fastForward(4); });
    await sp.locator('#scenarioControls button', { hasText: 'Send a signal' }).first().click();
    await sp.evaluate(() => NF.appInstance.fastForward(12)); await sp.waitForTimeout(700);
    const vis = await sp.evaluate(() => { const o = document.querySelector('#scenarioControls .readout'), n = document.getElementById('narr'); const r = o.getBoundingClientRect(), b = n.getBoundingClientRect(); return { text: o.textContent.slice(0, 30), visible: r.bottom <= b.bottom - 20 && r.top >= b.top, scrollTop: n.scrollTop }; });
    ok('explore outcome (R9): the result sentence is inside the visible panel at 1280x800', vis.visible && vis.text.length > 0, vis);
    await sctx.close();
  }
  // read first, then play: the card stays at the left, its text eases in, a click on it (or Enter) plays the stage
  {
    const rctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await rctx.addInitScript(() => { try { if (!sessionStorage.getItem('rf')) { localStorage.setItem('nf.readFirst', 'true'); sessionStorage.setItem('rf', '1'); } } catch (e) {} });
    const rp = await rctx.newPage(); rp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); rp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await rp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await rp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await rp.waitForTimeout(2400);
    const R = () => rp.evaluate(() => { const a = NF.appInstance, n = document.getElementById('narr'), r = n.getBoundingClientRect(), b = document.getElementById('narrBody');
      return { stage: a.T.i, reading: a.T.reading, t: a.T.t, cls: n.classList.contains('reading'), body: document.body.classList.contains('reading'), left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom),
        px: Math.round(parseFloat(getComputedStyle(b).fontSize) * (r.width / n.offsetWidth) * 10) / 10, docked: parseFloat(getComputedStyle(b).fontSize), go: document.getElementById('readGo').getBoundingClientRect().width > 0,
        meter: document.getElementById('meter').getBoundingClientRect().height, reveal: n.classList.contains('reveal') && document.getElementById('narrTitle').classList.contains('rv'), offset: Math.round(a.ui.sceneOffset()), transit: [...a.ions.mode].filter(m => m === 1).length, hold: parseFloat(document.getElementById('holdFill').style.width) || 0 }; });
    let r = await R();
    ok('read first: the tour opens with stage 1 as a reading card in its own place at the left (16 px text, Play shown, text eased in, nothing playing yet)',
      r.reading && r.cls && r.body && r.px === 16 && r.left === 16 && r.right === 360 && r.go && r.meter === 0 && r.reveal, r);
    ok('read first: the camera framing is unchanged by reading', r.offset === Math.round((16 + 344) / 2), r);
    const t0 = r.t; await rp.waitForTimeout(700); r = await R();
    ok('read first: the stage clock waits and the reading bar fills', r.reading && r.t === t0 && r.hold > 0, { t0, r });
    await rp.keyboard.press('Enter'); await rp.waitForTimeout(1100); r = await R();
    ok('read first: Enter plays the stage (card in place, 16 px text, meter back)', !r.reading && !r.cls && !r.body && r.left === 16 && r.right === 360 && r.docked === 16 && r.px === 16 && r.meter > 0 && r.t > t0, r);
    await rp.keyboard.press('ArrowRight'); await rp.waitForTimeout(900); r = await R();
    ok('read first: the next stage opens as a reading card too', r.stage === 1 && r.reading && r.cls, r);
    await rp.keyboard.press('ArrowRight'); await rp.waitForTimeout(300); r = await R();
    ok('read first: → during reading starts the stage instead of skipping it', r.stage === 1 && !r.reading, r);
    await rp.click('#steps .step[data-i="2"]'); await rp.waitForTimeout(900);
    const b2 = await R(); await rp.click('#narrBody', { position: { x: 40, y: 10 } }); await rp.waitForTimeout(300); r = await R();
    ok('read first: a click on the card itself plays the stage', b2.stage === 2 && b2.reading && !r.reading, { b2, r });
    await rp.click('#steps .step[data-i="3"]'); await rp.waitForTimeout(900); r = await R();
    const before = r; await rp.click('#readScrim', { position: { x: 1380, y: 450 } }); await rp.waitForTimeout(300); r = await R();
    ok('read first: a click on the dimmed scene continues', before.stage === 3 && before.reading && !r.reading, { before, r });
    await rp.evaluate(() => NF.appInstance.fastForward(5)); r = await R();
    ok('read first: once stage 4 plays, sodium is crossing (ions in the pores)', r.transit >= 3, r);
    // labels take turns: every new label (ion, part or synapse step) arrives at least ~2.4 s after the one before
    const gaps = await rp.evaluate(() => new Promise(res => {
      const a = NF.appInstance; NF.settings.readFirst = false; a.enterStage(4, { jump: true }); a.setPlaying(true);
      const times = []; const o = new MutationObserver(ms => { for (const m of ms) for (const nd of m.addedNodes) if (nd.nodeType === 1 && (nd.classList.contains('iontag') || (nd.querySelector && nd.querySelector('.iontag')))) times.push(performance.now()); });
      o.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => { o.disconnect(); NF.settings.readFirst = true; res(times.slice(1).map((t, k) => Math.round(t - times[k]))); }, 10000);
    }));
    ok('labels: in stage 5 (sodium in, potassium out) the labels come up one after another (each ≥ 2.3 s after the last)', gaps.length >= 1 && gaps.every(g => g >= 2300), gaps);
    // the reading time runs out on its own, then the stage plays and (auto-advance) the next card comes up
    await rp.click('#steps .step[data-i="6"]'); await rp.waitForTimeout(400);
    r = await rp.evaluate(() => { const a = NF.appInstance; const need = a.T.readNeed; a.fastForward(need + 0.2); const afterRead = a.T.reading; a.fastForward(14); return { need, afterRead, stage: a.T.i, reading: a.T.reading }; });
    ok('read first: reading ends by itself after its time (6–26 s), and auto-advance brings the next stage as a card', r.need >= 6 && r.need <= 26 && !r.afterRead && r.stage === 7 && r.reading, r);
    // presenter, collapsed and Explore never read; the setting switches it off
    await rp.keyboard.press('p'); await rp.waitForTimeout(200); await rp.keyboard.press('ArrowRight'); await rp.waitForTimeout(200); r = await R();
    ok('read first: off in presenter mode', !r.reading && !r.cls, r);
    await rp.keyboard.press('p'); await rp.waitForTimeout(200);
    await rp.click('#btnSettings'); await rp.click('#tRead'); await rp.keyboard.press('Escape');
    await rp.click('#steps .step[data-i="4"]'); await rp.waitForTimeout(700); r = await R();
    const stored = await rp.evaluate(() => localStorage.getItem('nf.readFirst'));
    ok('read first: the Settings switch turns it off and is remembered', !r.reading && !r.cls && stored === 'false', { r, stored });
    await rctx.close();
    const mctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await mctx.addInitScript(() => { try { localStorage.setItem('nf.readFirst', 'true'); } catch (e) {} });
    const mp = await mctx.newPage(); mp.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); mp.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await mp.goto('file://' + path.join(__dirname, '..', 'index.html'));
    await mp.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T); await mp.waitForTimeout(800);
    const m1 = await mp.evaluate(() => { const n = document.getElementById('narr'); return { reading: NF.appInstance.T.reading, w: Math.round(n.getBoundingClientRect().width), anim: getComputedStyle(document.getElementById('narrTitle')).animationName }; });
    await mp.keyboard.press('Enter');
    const m2 = await mp.evaluate(() => { const n = document.getElementById('narr'), r = n.getBoundingClientRect(); return { reading: NF.appInstance.T.reading, cls: n.classList.contains('reading'), left: Math.round(r.left), w: Math.round(r.width) }; });
    ok('read first: under reduce motion the text appears at once (no easing in) and Enter plays the stage', m1.reading && m1.w === 344 && m1.anim === 'none' && !m2.reading && !m2.cls && m2.left === 16 && m2.w === 344, { m1, m2 });
    await mctx.close();
  }
  console.log(errs.length ? 'CONSOLE:\n' + [...new Set(errs)].join('\n') : 'console: clean');
  console.log(fails ? fails + ' FAILED' : 'all controls passed');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
