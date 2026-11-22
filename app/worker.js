/* =============================================================================
   WORKER: the simulation, off the page's main thread
   -----------------------------------------------------------------------------
   This text runs inside a Web Worker, after the files of sim/ (which define NV). The page
   never computes a voltage itself; it only draws what this worker sends.

   Messages in:
     build   { swc, rootIsCable, spec: {Ra, cm, nseg, membrane}, dt, celsius, vInit }
     set     { clamp: {node, delay, dur, amp}, blockNa, blockK, celsius, record: [nodes], speed, tstop }
     play / pause / reset
     case    a whole test case, run start to finish and returned (used by the browser check W1)
   Messages out:
     built   { n, compartments, warnings }
     frame   { t, V (every node, Float32Array), rec (new samples: t then one value per recorded node),
               recNodes, done }
     case    { id, t, v }
   Units as everywhere: ms, mV, nA.
   ========================================================================== */
(function () {
  'use strict';
  let cell = null, sim = null, clamp = null;
  let running = false, speed = 20, tstop = 100, recNodes = [0];
  let owed = 0, last = 0;

  function build(m) {
    const morph = NV.loadSWC(m.swc, { rootIsCable: !!m.rootIsCable });
    cell = NV.buildCell(morph, m.spec);
    sim = new NV.Simulation(cell, { dt: m.dt, celsius: m.celsius, vInit: m.vInit });
    clamp = { node: 0, delay: 10, dur: 50, amp: 0 };
    sim.clamps = [clamp];
    running = false;
    postMessage({ type: 'built', n: cell.n, compartments: cell.totals.compartments, warnings: morph.warnings });
    frame([], false);
  }
  function set(m) {
    if (!sim) return;
    if (m.clamp) Object.assign(clamp, m.clamp);
    if (m.blockNa != null) sim.blockNa = m.blockNa;
    if (m.blockK != null) sim.blockK = m.blockK;
    if (m.celsius != null) sim.celsius = m.celsius;
    if (m.record) recNodes = m.record.slice();
    if (m.speed != null) speed = m.speed;
    if (m.tstop != null) tstop = m.tstop;
  }
  function frame(rec, done) {
    const V = Float32Array.from(sim.V), r = Float32Array.from(rec);
    postMessage({ type: 'frame', t: sim.t, V, rec: r, recNodes: recNodes.slice(), done }, [V.buffer, r.buffer]);
  }
  // advance as much cell time as the chosen speed allows, for at most about 12 ms of real time
  function tick() {
    if (!running) return;
    const now = performance.now(), dt = sim.dt;
    owed = Math.min(owed + speed * (now - last) / 1000, speed * 0.1); last = now;
    const rec = [];
    while (owed >= dt && sim.t < tstop - 1e-9 && performance.now() - now < 12) {
      sim.step(); owed -= dt;
      rec.push(sim.t); for (let q = 0; q < recNodes.length; q++) rec.push(sim.V[recNodes[q]]);
    }
    const done = sim.t >= tstop - 1e-9;
    if (rec.length || done) frame(rec, done);
    if (done) { running = false; return; }
    setTimeout(tick, 4);
  }
  function runCase(m) {
    const morph = NV.loadSWC(m.swc, { rootIsCable: !!m.rootIsCable });
    const c = NV.buildCell(morph, m.spec);
    const s = new NV.Simulation(c, { dt: m.dt, celsius: m.celsius, vInit: m.vInit });
    s.blockNa = m.blockNa || 0; s.blockK = m.blockK || 0;
    if (m.stim) s.addClamp({ node: c.nodeAt(m.stim.sec, m.stim.x), delay: m.stim.delay, dur: m.stim.dur, amp: m.stim.amp });
    const r = s.run(m.tstop, m.record.map(p => c.nodeAt(p.sec, p.x)));
    postMessage({ type: 'case', id: m.id, t: r.t, v: r.v }, [r.t.buffer].concat(r.v.map(a => a.buffer)));
  }

  self.onmessage = (e) => {
    const m = e.data;
    try {
      if (m.type === 'build') build(m);
      else if (m.type === 'set') set(m);
      else if (m.type === 'play') { if (sim && !running && sim.t < tstop - 1e-9) { running = true; owed = 0; last = performance.now(); tick(); } }
      else if (m.type === 'pause') running = false;
      else if (m.type === 'reset') { running = false; if (sim) { sim.init(); frame([], false); } }
      else if (m.type === 'case') runCase(m);
    } catch (err) { postMessage({ type: 'error', message: String(err && err.message || err) }); }
  };
})();
