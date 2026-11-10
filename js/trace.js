/* =============================================================================
   GATE TRACE (T2-09). A small live plot inside the Math panel ONLY: voltage
   (V) above, the three gates (m, h, n, each 0 to 1) below, over the last ~8 s
   of slowed playback. It reads the live model sample (tour: app.MS; Explore
   membrane scenarios: app.explore.MS) from its own requestAnimationFrame loop,
   which runs only while the Math panel is open and the content asks for it
   (`math.trace: true`). Closed panel = no frames, no canvas work.
   ========================================================================== */
window.NF = window.NF || {};
NF.trace = (function () {
  const H = 160, WINDOW = 8;                    // css px; seconds of slowed time kept
  let W = 296, X1 = W - 6;                      // css px: 296 on desktop; the tablet sheet's content width under 900 px (T3-27)
  const X0 = 46;                                // plot area (left room for tick labels, right for the dot)
  const VS = { y0: 6, y1: 70, lo: -90, hi: 50 };   // voltage strip
  const GS = { y0: 90, y1: 154, lo: 0, hi: 1 };    // gate strip
  const LABELS = [['v', 'voltage (V)'], ['m', 'sodium gate open (m)'], ['h', 'sodium unplugged (h)'], ['n', 'potassium gate open (n)']];
  const api = { frames: 0, samples: [], mounted: false, running: false };
  let note;
  let wrap = null, canvas = null, g = null, raf = 0, lastNow = 0, ctxKey = '', lastModelT = null, last = null, dirty = true, obs = null, col = null;

  function app() { return NF.appInstance; }
  // which model sample is live right now (null when none)
  function liveMS() {
    const a = app(); if (!a) return null;
    if (a.mode === 'tour') return a.MS || null;
    return (a.explore && a.explore.MS) || null;
  }
  function key() {
    const a = app(); if (!a) return '';
    return a.mode === 'tour' ? 'tour:' + (a.T ? a.T.i : '') : 'scn:' + (a.explore ? a.explore.active : '');
  }
  // Explore copies its math content without extra fields, so also look the flag up by title
  function wants(c) {
    if (!c) return false;
    if (c.trace) return true;
    const a = app(), scn = NF.TEXT && NF.TEXT.scn;
    if (a && a.mode !== 'tour' && a.explore && scn && scn[a.explore.active] && scn[a.explore.active].math) {
      const m = scn[a.explore.active].math; return !!m.trace && m.title === c.title;
    }
    return false;
  }
  function colors() {
    const cs = getComputedStyle(document.documentElement), v = (n, d) => (cs.getPropertyValue(n).trim() || d);
    return { v: v('--signal', '#ffffff'), na: v('--na', '#ffb44a'), k: v('--k', '#38e1ff'), t3: v('--text-3', '#8a89a3'), line: v('--line', '#1d1f2c') };
  }
  function build() {
    wrap = document.createElement('div'); wrap.className = 'gtrace';
    canvas = document.createElement('canvas'); canvas.className = 'gtrace-plot';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Live trace: voltage above; sodium gate, sodium plug and potassium gate below');
    g = canvas.getContext('2d'); fit(W);
    const lg = document.createElement('ul'); lg.className = 'gtrace-legend';
    for (const [k, t] of LABELS) { const li = document.createElement('li'); li.className = 'gl-' + k; li.innerHTML = `<i></i>${t}`; lg.appendChild(li); }
    wrap.appendChild(canvas); wrap.appendChild(lg);
    note = document.createElement('p'); note.className = 'gtrace-note'; wrap.appendChild(note);
  }
  // size the backing store to the canvas's laid-out CSS width (crisp at any sheet width, same 160 px height)
  function fit(w) {
    W = Math.max(X0 + 64, Math.round(w)); X1 = W - 6;
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
  }
  function clear() { api.samples.length = 0; lastModelT = null; last = null; dirty = true; }

  // push the current model sample (dt = real seconds of playback since the last one)
  api.sample = function (dt, force) {
    const k = key(); if (k !== ctxKey) { ctxKey = k; clear(); }
    const ms = liveMS(); if (!ms) return false;
    const a = app();
    if (!force) {
      if (!a.playing) return false;                       // paused: the trace holds
      if (a.mode === 'tour') {
        const mt = a.T.modelT;
        if (lastModelT != null && mt < lastModelT - 1e-9) clear();        // the stage restarted its window
        const moved = lastModelT == null || mt !== lastModelT || a.T.i === 0;  // rest: time passes, nothing changes
        lastModelT = mt;
        if (!moved) return false;                          // model clock frozen (reading holds)
      } else if (last && last.V === ms.V && last.m === ms.m && last.h === ms.h && last.n === ms.n) return false;
    } else if (a.mode === 'tour') lastModelT = a.T.modelT;
    const s = api.samples, tPrev = s.length ? s[s.length - 1].t : 0;
    const p = { t: tPrev + Math.max(0, Math.min(0.1, dt == null ? 1 / 60 : dt)), V: ms.V, m: ms.m, h: ms.h, n: ms.n };
    s.push(p); last = p;
    while (s.length > 2 && p.t - s[1].t > WINDOW) s.shift();
    dirty = true;
    return true;
  };

  api.drawNow = function () {
    if (!g) return;
    const cw = canvas.clientWidth; if (cw > 0 && Math.round(cw) !== W) fit(cw);
    col = col || colors();
    g.clearRect(0, 0, W, H);
    g.font = '11px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif');
    g.textAlign = 'right'; g.textBaseline = 'middle';
    const yOf = (S, v) => S.y1 - (Math.max(S.lo, Math.min(S.hi, v)) - S.lo) / (S.hi - S.lo) * (S.y1 - S.y0);
    // ticks: hairlines + labels (−80, 0, +40 mV; 0 and 1)
    g.lineWidth = 1; g.setLineDash([]);
    for (const [S, v, t] of [[VS, -80, '−80'], [VS, 0, '0'], [VS, 40, '+40 mV'], [GS, 0, 'none'], [GS, 1, 'all']]) {
      const y = Math.round(yOf(S, v)) + 0.5;
      g.strokeStyle = col.line; g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke();
      g.fillStyle = col.t3; g.fillText(t, X0 - 6, y);
    }
    const s = api.samples; if (!s.length) return;
    // a short buffer fills from the left axis at the same time scale; a full window scrolls right-anchored
    const tEnd = s[s.length - 1].t, t0 = s[0].t, full = tEnd - t0 >= WINDOW;
    const xOf = (t) => full ? X1 - (tEnd - t) / WINDOW * (X1 - X0) : X0 + (t - t0) / WINDOW * (X1 - X0);
    const line = (S, f, c, dash, lw) => {
      g.lineWidth = lw || 1; g.strokeStyle = c; g.setLineDash(dash || []); g.beginPath();
      for (let i = 0; i < s.length; i++) { const x = xOf(s[i].t), y = yOf(S, s[i][f]); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.setLineDash([]);
      const e = s[s.length - 1]; g.fillStyle = c; g.beginPath(); g.arc(xOf(e.t), yOf(S, e[f]), (lw || 1) + 0.5, 0, Math.PI * 2); g.fill();
    };
    line(GS, 'h', hexA(col.na, 0.6), [3, 3]);
    line(GS, 'n', col.k);
    line(GS, 'm', col.na);
    line(VS, 'V', col.v, null, 2);
    dirty = false;
  };
  function hexA(hex, a) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
    const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }

  function loop(now) {
    raf = 0; if (!api.running) return;
    api.frames++;
    const dt = lastNow ? (now - lastNow) / 1000 : 1 / 60; lastNow = now;
    const a = app();
    if (wrap && wrap.offsetWidth > 0) { api.sample(dt * (a ? a.speed || 1 : 1)); if (dirty) api.drawNow(); }
    raf = requestAnimationFrame(loop);
  }
  api.start = function () { if (api.running || !api.mounted) return; api.running = true; lastNow = 0; dirty = true; raf = requestAnimationFrame(loop); };
  api.stop = function () { api.running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
  function panelOpen() { const el = document.getElementById('math'); return !!(el && el.classList.contains('open') && !document.body.classList.contains('presenter')); }
  function sync() { if (api.mounted && panelOpen()) api.start(); else api.stop(); }

  // called by ui.setMath after it rebuilds the panel content
  api.mount = function (panelEl, c) {
    const setNote = () => { if (!note) return; const a = app(); const drugs = a && a.mode === 'explore' && a.explore && a.explore.active === 'drugs';
      note.textContent = 'Each curve is a share from none to all: sodium gates open first, sodium plugs follow, potassium gates open last. Time runs in slowed playback, not model time.' + (drugs ? ' With a blocker on, these curves still show the gates; the blocked current is what changes.' : ''); };
    if (!obs && window.MutationObserver) {
      const el = document.getElementById('math');
      if (el) { obs = new MutationObserver(sync); obs.observe(el, { attributes: true, attributeFilter: ['class'] }); obs.observe(document.body, { attributes: true, attributeFilter: ['class'] }); }
    }
    if (!wants(c)) {
      if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      api.mounted = false; api.stop(); return;
    }
    if (!wrap) build();
    const title = panelEl.querySelector('.m-title');
    if (title) title.insertAdjacentElement('afterend', wrap); else panelEl.appendChild(wrap);
    api.mounted = true; setNote();
    const k = key(); if (k !== ctxKey) { ctxKey = k; clear(); }
    if (panelOpen()) { if (!api.samples.length) api.sample(0, true); api.drawNow(); }
    sync();
  };
  return api;
})();
