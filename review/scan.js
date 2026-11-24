// Looks, with this simulator alone, for settings where a tiny nudge grows into a large difference,
// and writes them as cases (out/scan_cases.json) for cases.js to pick up. Two searches:
//
//  K  knife edge: the current, found by bisection to the last binary digit, at which a cell just does
//     or just does not fire. The two neighbouring currents are run in both simulators.
//  Z  sensitive settings: each setting is run twice in this simulator, the second time starting
//     1e-9 mV higher. Where the two runs end up more than 0.001 mV apart, rounding differences
//     between two programs could grow the same way. The most sensitive settings (and a few calm
//     neighbours, for contrast) are run in both simulators.
//
// Nothing here is compared with NEURON; that happens in compare.js like every other case.
//   Run:  node review/scan.js
const L = require('./lib'), { fs, path, OUT } = L;
const COMP20 = ['1 1 0 0 0 10 -1'];
const BALLSTICK = ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 610 0 0 1 2'];
const FORK = ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 310 0 0 1 2', '4 3 310 1 0 0.7 3', '5 3 310 100 0 0.57 4', '6 3 310 200 0 0.435 5', '7 3 310 300 0 0.3 6', '8 3 310 -1 0 0.5 3', '9 3 310 -200 0 0.5 8'];
const SHAPES = { 'one compartment': COMP20, 'ball and stick': BALLSTICK, fork: FORK };
const stim = (amp, delay, dur) => ({ sec: 0, x: 0.5, delay, dur, amp });
const cases = [];

function somaRun(c) { const r = L.resolve(c), b = L.build(r); return L.runSim(r, b, [{ sec: 0, x: 0.5 }]); }
const nSpikes = (c) => { const r = somaRun(c); return L.NV.spikeTimes(r.t, r.v[0], -20).length; };

// ---------------------------------------------------------------- K: knife edge
for (const [tag, shape, lo0, hi0, extra] of [['K1', 'one compartment', 0.02, 0.05, {}], ['K2', 'ball and stick', 0.05, 0.3, {}], ['K3', 'fork', 0.05, 0.3, { celsius: 16.3 }]]) {
  const base = Object.assign({ swc: SHAPES[shape], tstop: 100 }, extra);
  let lo = lo0, hi = hi0;
  const n = (amp) => nSpikes(Object.assign({ id: 'x', stims: [stim(amp, 10, 50)] }, base));
  if (!(n(lo) === 0 && n(hi) > 0)) throw new Error(`${tag}: starting bracket does not hold the threshold`);
  for (let it = 0; it < 200; it++) { const mid = lo + (hi - lo) / 2; if (mid === lo || mid === hi) break; if (n(mid) === 0) lo = mid; else hi = mid; }
  const what = (amp, side) => `knife edge, ${shape}${extra.celsius ? ' at ' + extra.celsius + ' C' : ''}: soma current ${amp} nA, the ${side} of the two neighbouring numbers between which this simulator starts to fire`;
  cases.push(Object.assign({ id: `${tag}.below`, group: 'K', what: what(lo, 'lower'), stims: [stim(lo, 10, 50)] }, base));
  cases.push(Object.assign({ id: `${tag}.above`, group: 'K', what: what(hi, 'upper'), stims: [stim(hi, 10, 50)] }, base));
  // and a little way off the edge, to see how fast the sensitivity falls away
  for (const [rel, txt] of [[1e-12, '1 part in 10^12'], [1e-9, '1 part in 10^9'], [1e-6, '1 part in 10^6']]) cases.push(Object.assign({ id: `${tag}.above+${txt.slice(10)}`, group: 'K', what: `the same, current ${txt} above the edge (${hi * (1 + rel)} nA)`, stims: [stim(hi * (1 + rel), 10, 50)] }, base));
}

// K4: not a firing threshold but the edge of the spike COUNT. Ball and stick with a passive dendrite (15 compartments,
// fixed): the soma spike shrinks along the dendrite, so at some axial resistance its peak at 0.3 of the dendrite is exactly
// -20 mV, the level that defines a spike. Bisect Ra to that point. Nothing is sensitive here; only the counting is.
{
  const base = { swc: BALLSTICK, tstop: 100, nseg: { rule: 'fixed', n: 15 }, membrane: { 1: { mech: 'hh' }, default: { mech: 'pas', g: 0.0001, e: -65 } }, stims: [stim(0.3, 10, 50)], record: [{ sec: 0, x: 0.5 }, { sec: 1, x: 0.3 }] };
  const n = (Ra) => { const r = L.resolve(Object.assign({ id: 'x', Ra }, base)), b = L.build(r), out = L.runSim(r, b, base.record); return L.NV.spikeTimes(out.t, out.v[1], -20).length; };
  let lo = 20, hi = 2000;   // low Ra: spike reaches the site; high Ra: it does not
  if (!(n(lo) > 0 && n(hi) === 0)) throw new Error('K4: starting bracket does not hold the edge');
  for (let it = 0; it < 200; it++) { const mid = lo + (hi - lo) / 2; if (mid === lo || mid === hi) break; if (n(mid) > 0) lo = mid; else hi = mid; }
  cases.push(Object.assign({ id: 'K4.below', group: 'K', Ra: lo, what: `edge of the spike count, not of firing: ball and stick with a passive dendrite, Ra = ${lo} ohm cm, at which the spike's peak 0.3 along the dendrite is just above -20 mV in this simulator` }, base));
  cases.push(Object.assign({ id: 'K4.above', group: 'K', Ra: hi, what: `the same with Ra = ${hi} ohm cm (the next number up), at which that peak is just below -20 mV in this simulator` }, base));
}

// ---------------------------------------------------------------- Z: sensitive settings
function twin(c) {
  const a = somaRun(c), b = somaRun(Object.assign({}, c, { vInit: -65 + 1e-9 }));
  let m = 0; for (let i = 0; i < a.t.length; i++) { const d = Math.abs(a.v[0][i] - b.v[0][i]); if (d > m) m = d; }
  return m;
}
const grid = [];
for (const shape of ['ball and stick', 'fork'])
  for (const T of [16.3, 18, 20, 22])
    for (let k = 10; k <= 18; k++) {
      const amp = k / 10, c = { id: 'x', swc: SHAPES[shape], celsius: T, stims: [stim(amp, 10, 1e9)], tstop: 300 };
      grid.push({ shape, T, amp, grown: twin(c) });
    }
grid.sort((a, b) => b.grown - a.grown);
const hot = grid.filter(g => g.grown > 1e-3), calm = grid.filter(g => g.grown < 1e-7);
const pick = hot.slice(0, 8).concat(calm.slice(0, 2), calm.slice(-2));
pick.forEach((g, q) => cases.push({
  id: `Z${String(q + 1).padStart(2, '0')}`, group: 'Z',
  what: `${g.shape} at ${g.T} C, soma ${g.amp} nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up ${g.grown.toExponential(1)} mV away)`,
  swc: SHAPES[g.shape], celsius: g.T, stims: [stim(g.amp, 10, 1e9)], tstop: 300, grown: g.grown
}));
// two of them again with the start 1e-9 mV higher, so that each simulator can be compared with itself (diag.js)
pick.slice(0, 2).forEach((g, q) => { if (g.grown > 1e-3) cases.push({
  id: `Z${String(q + 1).padStart(2, '0')}.nudged`, group: 'Z', nudgeOf: `Z${String(q + 1).padStart(2, '0')}`,
  what: `Z${String(q + 1).padStart(2, '0')} again with both simulators started 1e-9 mV higher (-64.999999999 mV)`,
  swc: SHAPES[g.shape], celsius: g.T, vInit: -65 + 1e-9, stims: [stim(g.amp, 10, 1e9)], tstop: 300
}); });
// the most sensitive setting again at smaller time steps and for a shorter time
if (hot.length) {
  const g = hot[0];
  for (const dt of [0.0125, 0.00625]) cases.push({ id: `Z20.dt${dt}`, group: 'Z', what: `the most sensitive setting (${g.shape}, ${g.T} C, ${g.amp} nA) at dt ${dt}`, swc: SHAPES[g.shape], celsius: g.T, dt, stims: [stim(g.amp, 10, 1e9)], tstop: 300 });
  cases.push({ id: 'Z21.100ms', group: 'Z', what: `the most sensitive setting (${g.shape}, ${g.T} C, ${g.amp} nA) with the validation's own timing: current 10 to 60 ms, run 100 ms`, swc: SHAPES[g.shape], celsius: g.T, stims: [stim(g.amp, 10, 50)], tstop: 100 });
}
// real cells, inside the ranges the page offers (0 to 2 nA, 0 to 40 C, runs up to 2000 ms). These three settings were
// found by trying soma currents 1.0 to 2.0 nA at 17 to 23 C on two of the real cells (77 settings each); the twin run is redone here.
const real = [];
for (const [id, file, T, amp] of [['Z30', 'cells/c91662.CNG.swc', 19, 2], ['Z31', 'cells/c91662.CNG.swc', 20, 1.7], ['Z32', 'cells/cnic_001.CNG.swc', 23, 2], ['Z33', 'cells/c91662.CNG.swc', 19, 1.5]]) {
  const c = { id, group: 'Z', file, celsius: T, stims: [stim(amp, 10, 1e9)], tstop: 300 };
  const r = L.resolve(c), b = L.build(r), sites = L.sitesOf(r, b.morph);
  const a1 = L.runSim(r, b, sites), a2 = L.runSim(L.resolve(Object.assign({}, c, { vInit: -65 + 1e-9 })), b, sites);
  let m = 0; a1.v.forEach((v, q) => { for (let i = 0; i < v.length; i++) m = Math.max(m, Math.abs(v[i] - a2.v[q][i])); });
  c.what = `real cell ${file.slice(6).replace('.CNG.swc', '')} at ${T} C, soma ${amp} nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up ${m.toExponential(1)} mV away)`;
  c.grown = m; cases.push(c); real.push({ id, grown: m });
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'scan_cases.json'), JSON.stringify(cases, null, 1));
fs.writeFileSync(path.join(OUT, 'scan_grid.json'), JSON.stringify(grid, null, 1));
console.log(`scan: ${grid.length} settings tried twice; ${hot.length} grew a 1e-9 mV nudge beyond 0.001 mV; ${cases.length} cases written`);
