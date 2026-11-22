/* =============================================================================
   APP: the page's controls, the drawing loop and the traces
   -----------------------------------------------------------------------------
   The simulation runs in a Web Worker (app/worker.js with the files of sim/). This file only
   sends it settings and draws what comes back. The page builds the cell a second time here, with
   the same code, purely to know where each compartment sits on screen.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const INK = '#1c1b19', INK2 = '#5b5a55', LINE = '#d9d7d0', ACCENT = '#c2452d', PAPER = '#fbfaf7';
  const SET_A = { default: NV.HH };
  const SET_B = { 1: NV.HH, 2: NV.HH, default: { mech: 'pas', g: 0.0001, e: -65 } };
  const DT = 0.025, V_INIT = -65, MAX_REC = 4;

  // a Worker started from text, because a page opened from disk may not start one from a file
  const workerURL = URL.createObjectURL(new Blob([NV_BUNDLE.source], { type: 'text/javascript' }));
  const worker = new Worker(workerURL);

  const view = new NVView($('view'), { bg: PAPER, cold: '#d3d9de', rest: '#7b7a74', hot: ACCENT });
  const S = {
    def: null, text: '', morph: null, cell: null, V: null, t: 0,
    electrode: 0, record: [], traces: new Map(), state: 'idle',   // idle | running | paused | done
    rate: { t0: 0, real0: 0, value: 0 }
  };

  // ------------------------------------------------------------------ settings from the controls
  const speedOf = () => Math.pow(10, $('speed').value / 50);          // 1 to 100 ms of cell time per second
  const num = (id, lo, hi, fallback) => { const v = parseFloat($(id).value); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback; };
  const settings = () => ({
    clamp: { node: S.electrode, delay: num('delay', 0, 1e5, 10), dur: num('dur', 0, 1e5, 50), amp: parseFloat($('amp').value) },
    blockNa: $('blockNa').checked ? 1 : 0, blockK: $('blockK').checked ? 1 : 0,
    celsius: num('celsius', 0, 40, 6.3), record: recordNodes(), speed: speedOf(), tstop: num('tstop', 1, 1e5, 100)
  });
  const recordNodes = () => [S.electrode].concat(S.record.filter(n => n !== S.electrode));
  function send() { if (S.cell) worker.postMessage(Object.assign({ type: 'set' }, settings())); labels(); plotDirty = true; }

  // ------------------------------------------------------------------ loading a cell
  // the far site of the validation's rule: the section whose middle is farthest from the soma
  function farNode(morph, cell) {
    const secs = morph.sections, dist = new Float64Array(secs.length); let best = 0, bd = -1;
    for (const s of secs) { if (s.id === 0) continue; dist[s.id] = s.parent === 0 ? 0 : dist[s.parent] + secs[s.parent].L; const d = dist[s.id] + s.L / 2; if (d > bd) { bd = d; best = s.id; } }
    return best ? cell.nodeAt(best, 0.5) : 0;
  }
  function load(def, keepPlaces) {
    let morph, cell;
    const spec = { Ra: 100, cm: 1, nseg: { rule: 'd_lambda', dLambda: 0.1, freq: 100 }, membrane: $('passive').checked ? SET_B : SET_A };
    try { morph = NV.loadSWC(def.swc); cell = NV.buildCell(morph, spec); }
    catch (err) { say('This file could not be used: ' + err.message); return false; }
    S.def = def; S.morph = morph; S.cell = cell; S.V = new Float32Array(cell.n).fill(V_INIT); S.t = 0; S.state = 'idle';
    if (!keepPlaces) {
      view.setCell(morph, cell);
      S.electrode = 0; const far = farNode(morph, cell); S.record = far ? [far] : [];
      $('amp').value = $('passive').checked ? def.ampB : def.ampA;
    } else { view.cell = cell; }
    S.traces = new Map();
    const st = morph.stats, c = cell.totals;
    $('cellinfo').textContent = `${st.sections.toLocaleString('en-US')} sections · ${c.compartments.toLocaleString('en-US')} compartments · ${Math.round(st.neuriteLength_um).toLocaleString('en-US')} µm of dendrite and axon` + (morph.warnings.length ? ` · Repairs: ${morph.warnings.join('; ')}.` : '');
    $('source').textContent = def.source;
    say('');
    worker.postMessage({ type: 'build', swc: def.swc, spec, dt: DT, celsius: num('celsius', 0, 40, 6.3), vInit: V_INIT });
    send(); buttons();
    return true;
  }
  function say(msg) { $('message').textContent = msg; }

  // ------------------------------------------------------------------ what the worker sends back
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'frame') {
      if (!S.cell || m.V.length !== S.cell.n) return;
      S.V = m.V; S.t = m.t;
      const k = m.recNodes.length + 1;
      for (let i = 0; i + k <= m.rec.length; i += k) for (let q = 0; q < m.recNodes.length; q++) {
        let tr = S.traces.get(m.recNodes[q]); if (!tr) S.traces.set(m.recNodes[q], tr = { t: [], v: [] });
        tr.t.push(m.rec[i]); tr.v.push(m.rec[i + 1 + q]);
      }
      const now = performance.now();
      if (now - S.rate.real0 > 500) { S.rate.value = (m.t - S.rate.t0) / ((now - S.rate.real0) / 1000); S.rate.t0 = m.t; S.rate.real0 = now; labels(); }
      if (m.done) { S.state = 'done'; buttons(); }
      plotDirty = true;
    } else if (m.type === 'error') say('The simulation stopped: ' + m.message);
  };

  // ------------------------------------------------------------------ buttons and labels
  function buttons() { $('run').textContent = { idle: 'Run', running: 'Pause', paused: 'Continue', done: 'Run again' }[S.state]; }
  function labels() {
    const sp = speedOf(), slow = S.state === 'running' && S.rate.value > 0 && S.rate.value < 0.8 * sp;
    $('speedOut').textContent = `${sp < 10 ? sp.toFixed(1) : Math.round(sp)} ms of cell time per second` + (slow ? ` (reaching ${S.rate.value.toFixed(1)})` : '');
    $('ampOut').textContent = `${parseFloat($('amp').value).toFixed(2)} nA`;
    const list = $('reclist'); list.textContent = '';
    const item = (cls, n, text, node) => {
      const li = document.createElement('li'), b = document.createElement('span'); b.className = 'num ' + cls; b.textContent = n; li.append(b, text);
      if (node != null) { const x = document.createElement('button'); x.textContent = '×'; x.title = 'Remove this recording point'; x.setAttribute('aria-label', `Remove recording point ${n}`); x.onclick = () => { S.record = S.record.filter(r => r !== node); send(); }; li.append(x); }
      list.append(li);
    };
    item('el', 'E', `electrode, ${where(S.electrode)}`);
    S.record.forEach((n, i) => item('', i + 1, where(n), n));
  }
  // a plain description of where a compartment is
  function where(node) {
    if (!S.cell) return '';
    const sec = S.cell.secOf[node]; if (sec === 0) return 'soma';
    const secs = S.morph.sections, I = S.cell.sections[sec]; let d = (S.cell.segOf[node] + 0.5) * I.ds;
    for (let p = secs[sec].parent; p > 0; p = secs[p].parent) d += secs[p].L;
    return `${NV.TYPE_NAMES[secs[sec].type] || 'branch'}, ${Math.round(d)} µm from the soma`;
  }

  $('run').onclick = () => {
    if (!S.cell) return;
    if (S.state === 'running') { worker.postMessage({ type: 'pause' }); S.state = 'paused'; }
    else {
      if (S.state === 'done') { worker.postMessage({ type: 'reset' }); S.traces = new Map(); }
      send(); S.rate = { t0: S.state === 'paused' ? S.t : 0, real0: performance.now(), value: 0 };
      worker.postMessage({ type: 'play' }); S.state = 'running';
    }
    buttons();
  };
  $('reset').onclick = () => { worker.postMessage({ type: 'reset' }); S.traces = new Map(); S.state = 'idle'; buttons(); plotDirty = true; };
  for (const id of ['speed', 'amp', 'delay', 'dur', 'tstop', 'celsius', 'blockNa', 'blockK']) $(id).addEventListener('input', send);
  $('passive').addEventListener('change', () => { const e = S.electrode, r = S.record; if (load(S.def, true)) { S.electrode = e; S.record = r; $('amp').value = $('passive').checked ? S.def.ampB : S.def.ampA; send(); } });

  // ------------------------------------------------------------------ choosing a cell
  const select = $('cell');
  NV_CELLS.forEach((c, i) => select.add(new Option(c.label, i)));
  select.onchange = () => load(NV_CELLS[select.value]);
  $('file').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const def = { id: 'file', label: f.name, swc: String(reader.result), ampA: 0.3, ampB: 0.3, source: `Opened from this computer (${f.name}). It was read by this page only; nothing was uploaded.` };
      if (load(def)) { NV_CELLS.push(def); select.add(new Option('Your file: ' + f.name, NV_CELLS.length - 1)); select.value = NV_CELLS.length - 1; }
    };
    reader.readAsText(f);
  };

  // ------------------------------------------------------------------ turning, zooming, clicking
  const cv = $('view'); let drag = null;
  const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: 0, pan: e.shiftKey || e.button === 2 }; cv.classList.add('dragging'); });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.pan) { view.pan[0] += dx; view.pan[1] -= dy; }
    else { view.yaw += dx * 0.008; view.pitch = Math.max(-1.55, Math.min(1.55, view.pitch + dy * 0.008)); }
  });
  cv.addEventListener('pointerup', (e) => {
    cv.classList.remove('dragging'); const d = drag; drag = null;
    if (!d || d.moved > 5 || !S.cell) return;
    const [x, y] = local(e), node = view.pick(x, y, 16);
    if (node < 0) return;
    if (document.querySelector('input[name=mode]:checked').value === 'electrode') S.electrode = node;
    else if (S.record.includes(node)) S.record = S.record.filter(n => n !== node);
    else if (S.record.length < MAX_REC) S.record.push(node);
    else say(`At most ${MAX_REC} recording points. Remove one first (×).`);
    send();
  });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const f = Math.exp(-e.deltaY * 0.0015), r = cv.getBoundingClientRect(), mx = e.clientX - r.left - r.width / 2, my = -(e.clientY - r.top - r.height / 2);
    view.pan[0] = mx - (mx - view.pan[0]) * f; view.pan[1] = my - (my - view.pan[1]) * f; view.zoom *= f;   // keep the point under the cursor still
  }, { passive: false });
  cv.addEventListener('dblclick', () => view.fit());

  // ------------------------------------------------------------------ drawing loop
  const marks = $('marks');
  function mark(key, cls, html, node) {
    let el = marks.querySelector(`[data-key="${key}"]`);
    if (!el) { el = document.createElement('div'); el.dataset.key = key; marks.append(el); }
    el.className = 'mark ' + cls; if (el.innerHTML !== html) el.innerHTML = html;
    const p = S.cell.pos, s = view.project(p[3 * node], p[3 * node + 1], p[3 * node + 2]);
    el.style.left = s[0] + 'px'; el.style.top = s[1] + 'px'; el.dataset.live = '1';
  }
  function frame() {
    requestAnimationFrame(frame);
    view.draw(S.V);
    if (!S.cell) return;
    for (const el of marks.children) el.dataset.live = '';
    S.record.forEach((n, i) => mark('r' + i, 'rec', String(i + 1), n));
    mark('e', 'electrode', '<span>electrode</span>', S.electrode);
    for (const el of [...marks.children]) if (!el.dataset.live) el.remove();
    $('time').textContent = S.t.toFixed(2);
    // scale bar: a round length between about 60 and 150 pixels
    let L = Math.pow(10, Math.floor(Math.log10(150 / view.zoom))); for (const m of [5, 2, 1]) if (L * m * view.zoom <= 150) { L *= m; break; }
    $('scaleline').style.width = (L * view.zoom).toFixed(1) + 'px'; $('scaletext').textContent = `${L >= 1 ? L : L.toPrecision(1)} µm`;
    if (plotDirty) { plotDirty = false; drawPlot(); }
  }

  // ------------------------------------------------------------------ the traces
  let plotDirty = true;
  function drawPlot() {
    const c = $('plot'), dpr = window.devicePixelRatio || 1, r = c.getBoundingClientRect(), W = r.width, H = r.height;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const s = settings(), x0 = 46, x1 = W - 30, y0 = 10, y1 = H - 26, vLo = -90, vHi = 50;
    const X = (t) => x0 + t / s.tstop * (x1 - x0), Y = (v) => y1 - (Math.max(vLo, Math.min(vHi, v)) - vLo) / (vHi - vLo) * (y1 - y0);
    g.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'; g.lineWidth = 1;
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const v of [-80, -40, 0, 40]) { g.strokeStyle = LINE; g.beginPath(); g.moveTo(x0, Math.round(Y(v)) + 0.5); g.lineTo(x1, Math.round(Y(v)) + 0.5); g.stroke(); g.fillStyle = INK2; g.fillText(v + (v === 40 ? ' mV' : ''), x0 - 6, Y(v)); }
    g.textAlign = 'center'; g.textBaseline = 'top';
    const step = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(q => s.tstop / q <= 10) || 1000;
    for (let t = 0; t <= s.tstop + 1e-9; t += step) g.fillText(t + (t + step > s.tstop ? ' ms' : ''), X(t), y1 + 8);
    // when the electrode is on
    const a = Math.min(s.clamp.delay, s.tstop), b = Math.min(s.clamp.delay + s.clamp.dur, s.tstop);
    if (b > a && s.clamp.amp !== 0) { g.strokeStyle = ACCENT; g.lineWidth = 3; g.beginPath(); g.moveTo(X(a), y1 + 2.5); g.lineTo(X(b), y1 + 2.5); g.stroke(); g.lineWidth = 1; }
    // traces: the electrode's own compartment in the accent colour, recording points in ink
    const ends = [];
    const trace = (node, color, label) => {
      const tr = S.traces.get(node); if (!tr || !tr.t.length) return;
      const n = tr.t.length, skip = Math.max(1, Math.floor(n / (2 * (x1 - x0))));
      g.strokeStyle = color; g.lineWidth = 1.25; g.beginPath();
      for (let i = 0; i < n; i += skip) { const x = X(tr.t[i]), y = Y(tr.v[i]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.lineTo(X(tr.t[n - 1]), Y(tr.v[n - 1])); g.stroke();
      ends.push({ x: X(tr.t[n - 1]), y: Y(tr.v[n - 1]), label, color });
    };
    S.record.forEach((n, i) => { if (n !== S.electrode) trace(n, INK, String(i + 1)); });
    trace(S.electrode, ACCENT, 'E');
    // number each trace at its end; nudge labels apart where traces meet
    ends.sort((p, q) => p.y - q.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
    for (const e of ends) { const x = Math.min(e.x + 12, x1 + 16); g.fillStyle = PAPER; g.strokeStyle = e.color; g.lineWidth = 1; g.beginPath(); g.arc(x, e.y, 8.5, 0, 2 * Math.PI); g.fill(); g.stroke(); g.fillStyle = e.color === ACCENT ? '#9c3521' : INK; g.fillText(e.label, x, e.y + 0.5); }
    if (!ends.length) { g.fillStyle = INK2; g.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif'; g.fillText('Press Run. The voltage at the electrode (E) and at each numbered point is drawn here.', (x0 + x1) / 2, (y0 + y1) / 2); }
  }
  window.addEventListener('resize', () => { plotDirty = true; });

  // ------------------------------------------------------------------ for the browser check (W1)
  // runs one whole test case in a fresh Worker made from the same text, and resolves with its traces
  window.NVApp = {
    bundle: { files: NV_BUNDLE.files, sha256: NV_BUNDLE.sha256 },
    runCase(spec) {
      return new Promise((resolve, reject) => {
        const w = new Worker(workerURL);
        w.onmessage = (e) => { if (e.data.type === 'case') { w.terminate(); resolve({ t: Array.from(e.data.t), v: e.data.v.map(a => Array.from(a)) }); } else if (e.data.type === 'error') { w.terminate(); reject(new Error(e.data.message)); } };
        w.onerror = (e) => reject(new Error(e.message));
        w.postMessage(Object.assign({ type: 'case' }, spec));
      });
    },
    state: S, view
  };

  load(NV_CELLS[0]);
  requestAnimationFrame(frame);
})();
