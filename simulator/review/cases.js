// Every case of the review. A case is a plain object; lib.js fills in the defaults
// (Ra 100, cm 1, 6.3 C, vInit -65, dt 0.025, tstop 100, d_lambda 0.1 at 100 Hz, hh everywhere).
// Fields: id, group, what, swc (lines) or file, membrane, stims [{sec,x,delay,dur,amp}], record,
//         import3d (also give the SWC text to NEURON's own importer), expectError (the reader should refuse),
//         sweep (rows with the same sweep name are folded into one table row).
const fs = require('fs'), path = require('path');
const cases = [];
const add = (c) => { cases.push(c); return c; };

// ----------------------------------------------------------------- shapes used in many cases
const COMP20 = ['1 1 0 0 0 10 -1'];
const BALLSTICK = ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 610 0 0 1 2'];
const FORK = ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 310 0 0 1 2',
  '4 3 310 1 0 0.7 3', '5 3 310 100 0 0.57 4', '6 3 310 200 0 0.435 5', '7 3 310 300 0 0.3 6',
  '8 3 310 -1 0 0.5 3', '9 3 310 -200 0 0.5 8'];
const SOMA = { sec: 0, x: 0.5 };
const st = (amp, delay = 10, dur = 50, at = SOMA) => Object.assign({}, at, { delay, dur, amp });
const HHPAS = { 1: { mech: 'hh' }, 2: { mech: 'hh' }, default: { mech: 'pas', g: 0.0001, e: -65 } };

// seeded random numbers (mulberry32), so every run of the review makes the same cases
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ================================================================= T: stimulus timing
add({ id: 'T01', group: 'T', what: 'one compartment, current on from t = 0', swc: COMP20, stims: [st(0.2, 0, 50)] });
add({ id: 'T02', group: 'T', what: 'one compartment, dt 0.025, current 10.0125 to 60.0125 ms (both edges exactly on a step middle)', swc: COMP20, stims: [st(0.2, 10.0125, 50)] });
add({ id: 'T03', group: 'T', what: 'one compartment, dt 0.025, current from 0.1125 ms (a step middle) for 20 ms', swc: COMP20, stims: [st(0.2, 0.1125, 20)], tstop: 40 });
add({ id: 'T04', group: 'T', what: 'one compartment, dt 0.1, current 0.45 to 1.45 ms, 0.5 nA (edges on step middles)', swc: COMP20, dt: 0.1, stims: [st(0.5, 0.45, 1.0)], tstop: 30 });
add({ id: 'T05', group: 'T', what: 'one compartment, dt 0.1, current 0.25 to 0.75 ms, 1 nA (edges on step middles)', swc: COMP20, dt: 0.1, stims: [st(1, 0.25, 0.5)], tstop: 30 });
add({ id: 'T06', group: 'T', what: 'ball and stick, dt 0.05, current 2.375 to 12.375 ms at the soma (edges on step middles)', swc: BALLSTICK, dt: 0.05, stims: [st(0.3, 2.375, 10)], tstop: 40 });
add({ id: 'T07', group: 'T', what: 'one compartment, current 10.01 ms for 33.333 ms (off the grid, not on a step middle)', swc: COMP20, stims: [st(0.2, 10.01, 33.333)] });
add({ id: 'T08', group: 'T', what: 'one compartment, current 10 ms for 0.01 ms (shorter than a step, holds no step middle)', swc: COMP20, stims: [st(50, 10, 0.01)], tstop: 30 });
add({ id: 'T09', group: 'T', what: 'one compartment, current 10.012 ms for 0.001 ms (holds one step middle)', swc: COMP20, stims: [st(50, 10.012, 0.001)], tstop: 30 });
add({ id: 'T10', group: 'T', what: 'one compartment, current from -5 ms (before the start) for 20 ms', swc: COMP20, stims: [st(0.2, -5, 20)], tstop: 40 });
add({ id: 'T11', group: 'T', what: 'one compartment, current with length 1e9 ms, run 300 ms', swc: COMP20, stims: [st(0.2, 10, 1e9)], tstop: 300 });
add({ id: 'T12', group: 'T', what: 'one compartment, two overlapping currents at the same place (10-40 ms 0.1 nA, 20-50 ms 0.15 nA)', swc: COMP20, stims: [st(0.1, 10, 30), st(0.15, 20, 30)] });
add({ id: 'T13', group: 'T', what: 'fork, two overlapping currents of opposite sign at the soma and a branch tip', swc: FORK, stims: [st(0.5, 10, 40), st(-0.2, 25, 40, { sec: 2, x: 0.9 })] });
add({ id: 'T14', group: 'T', what: 'ball and stick, a train of 20 pulses (2 ms on, 3 ms off), 1 nA at the soma', swc: BALLSTICK, stims: Array.from({ length: 20 }, (_, k) => st(1, 5 + 5 * k, 2)), tstop: 120 });
add({ id: 'T15', group: 'T', what: 'one compartment, -0.3 nA for 20 ms (spike on release)', swc: COMP20, stims: [st(-0.3, 10, 20)], tstop: 60 });
add({ id: 'T16', group: 'T', what: 'one compartment, current of zero length', swc: COMP20, stims: [st(5, 10, 0)], tstop: 20 });
// sweeps: a passive compartment, a 1 ms current whose onset is exactly at the middle of step k
{
  const R = rng(11);
  for (const [name, dt, n] of [['T20', 0.025, 40], ['T21', 0.1, 30], ['T22', 0.05, 20], ['T23', 0.01, 20]]) {
    for (let q = 0; q < n; q++) {
      const k = Math.floor(R() * Math.round(50 / dt)), delay = parseFloat(((k + 0.5) * dt).toFixed(6));
      add({ id: `${name}.${q}`, sweep: name, group: 'T', what: `sweep: passive compartment, dt ${dt}, 0.1 nA for 1 ms starting exactly on a step middle (${n} onsets picked at random from 0 to 50 ms)`,
        swc: COMP20, membrane: { default: { mech: 'pas', g: 0.0001, e: -65 } }, dt, stims: [st(0.1, delay, 1)], tstop: Math.ceil(delay + 3), delay });
    }
  }
  // onsets on the time grid itself with a dt that is not a round binary number
  for (let q = 0; q < 20; q++) {
    const dt = 0.03, k = Math.floor(R() * 1500), delay = parseFloat((k * dt).toFixed(6));
    add({ id: `T24.${q}`, sweep: 'T24', group: 'T', what: 'sweep: passive compartment, dt 0.03, 0.1 nA for 0.9 ms starting on a step boundary (20 onsets at random)', swc: COMP20, membrane: { default: { mech: 'pas', g: 0.0001, e: -65 } }, dt, stims: [st(0.1, delay, 0.9)], tstop: Math.ceil(delay + 3) });
  }
  // onsets and lengths anywhere (six decimals)
  for (let q = 0; q < 40; q++) {
    const delay = parseFloat((R() * 40).toFixed(6)), dur = parseFloat((0.05 + R() * 20).toFixed(6));
    add({ id: `T25.${q}`, sweep: 'T25', group: 'T', what: 'sweep: one HH compartment, dt 0.025, 0.2 nA with onset and length drawn at random to six decimals (40 draws)', swc: COMP20, stims: [st(0.2, delay, dur)], tstop: 70 });
  }
}

// ================================================================= P: parameter values
for (const Ra of [5, 35.4, 500, 2000]) add({ id: `P01.Ra${Ra}`, group: 'P', what: `fork, Ra = ${Ra} ohm cm, soma 0.3 nA`, swc: FORK, Ra, stims: [st(0.3)] });
for (const cm of [0.3, 2, 10]) add({ id: `P02.cm${cm}`, group: 'P', what: `fork, cm = ${cm} uF/cm2, soma 0.5 nA`, swc: FORK, cm, stims: [st(0.5)] });
for (const T of [-10, 0, 20, 30, 37, 45]) {
  add({ id: `P03.comp.${T}C`, group: 'P', what: `one compartment at ${T} C, 0.2 nA`, swc: COMP20, celsius: T, stims: [st(0.2)] });
  add({ id: `P03.fork.${T}C`, group: 'P', what: `fork at ${T} C, soma 0.5 nA`, swc: FORK, celsius: T, stims: [st(0.5)] });
}
for (const [na, k] of [[0.3, 0], [0.5, 0], [0.9, 0], [0, 0.3], [0, 0.7], [0.5, 0.5], [0.999, 0.999]]) add({ id: `P04.na${na}k${k}`, group: 'P', what: `fork, sodium ${na * 100} % and potassium ${k * 100} % blocked, soma 0.5 nA`, swc: FORK, blockNa: na, blockK: k, stims: [st(0.5)] });
add({ id: 'P05.gna', group: 'P', what: 'fork, gnabar 0.3, gkbar 0.01, soma 0.3 nA', swc: FORK, membrane: { default: { mech: 'hh', gnabar: 0.3, gkbar: 0.01 } }, stims: [st(0.3)] });
add({ id: 'P05.leak', group: 'P', what: 'fork, gl 1e-5, el -70, soma 0.3 nA', swc: FORK, membrane: { default: { mech: 'hh', gl: 1e-5, el: -70 } }, stims: [st(0.3)] });
add({ id: 'P05.rev', group: 'P', what: 'fork, ENa 40 mV and EK -90 mV, soma 0.3 nA', swc: FORK, ena: 40, ek: -90, stims: [st(0.3)] });
add({ id: 'P05.mixed', group: 'P', what: 'fork, HH soma, passive dendrites with g 5e-5 and e -80 (not at rest at the start)', swc: FORK, membrane: { 1: { mech: 'hh' }, default: { mech: 'pas', g: 5e-5, e: -80 } }, stims: [st(0.6)] });
add({ id: 'P05.dense', group: 'P', what: 'ball and stick, gnabar 1.2 and gkbar 0.36 (ten times the defaults), soma 1 nA', swc: BALLSTICK, membrane: { default: { mech: 'hh', gnabar: 1.2, gkbar: 0.36 } }, stims: [st(1)] });
for (const v of [-100, -80, -55, -40, -35, 0, 30]) add({ id: `P06.v${v}`, group: 'P', what: `fork, start at ${v} mV, no current`, swc: FORK, vInit: v, stims: [], tstop: 60 });
for (const dt of [0.001, 0.03, 0.07, 0.2, 0.5, 1, 2, 5]) add({ id: `P07.dt${dt}`, group: 'P', what: `fork, dt = ${dt} ms, soma 0.3 nA`, swc: FORK, dt, stims: [st(0.3)], tstop: dt < 0.01 ? 25 : 100 });
add({ id: 'P08.n1', group: 'P', what: 'fork, 1 compartment per section', swc: FORK, nseg: { rule: 'fixed', n: 1 }, stims: [st(0.3)] });
add({ id: 'P08.n2', group: 'P', what: 'fork, 2 compartments per section (even)', swc: FORK, nseg: { rule: 'fixed', n: 2 }, stims: [st(0.3)] });
add({ id: 'P08.n4', group: 'P', what: 'fork, 4 compartments per section (even), current on a branch', swc: FORK, nseg: { rule: 'fixed', n: 4 }, stims: [st(0.3, 10, 50, { sec: 2, x: 0.5 })] });
add({ id: 'P08.n101', group: 'P', what: 'fork, 101 compartments per section', swc: FORK, nseg: { rule: 'fixed', n: 101 }, stims: [st(0.3)] });
add({ id: 'P08.ml10', group: 'P', what: 'fork, compartments no longer than 10 um', swc: FORK, nseg: { rule: 'max_length', um: 10 }, stims: [st(0.3)] });
add({ id: 'P08.dl0.02', group: 'P', what: 'fork, d_lambda 0.02', swc: FORK, nseg: { rule: 'd_lambda', dLambda: 0.02, freq: 100 }, stims: [st(0.3)] });
add({ id: 'P08.dl0.5f1000', group: 'P', what: 'fork, d_lambda 0.5 at 1000 Hz', swc: FORK, nseg: { rule: 'd_lambda', dLambda: 0.5, freq: 1000 }, stims: [st(0.3)] });
add({ id: 'P08.cyl2', group: 'P', what: 'unbranched cylinder as the root, 2 compartments, HH', swc: ['1 1 0 0 0 0.5 -1', '2 1 1000 0 0 0.5 1'], rootIsCable: true, nseg: { rule: 'fixed', n: 2 }, stims: [st(0.05, 10, 50, { sec: 0, x: 0.1 })], record: [{ sec: 0, x: 0.1 }, { sec: 0, x: 0.9 }] });
add({ id: 'P08.cyl200', group: 'P', what: 'unbranched tapering cable as the root (3 um to 0.2 um over 2 mm), 200 compartments, HH', swc: ['1 1 0 0 0 1.5 -1', '2 1 700 0 0 0.8 1', '3 1 1400 300 0 0.3 2', '4 1 2000 300 100 0.1 3'], rootIsCable: true, nseg: { rule: 'fixed', n: 200 }, stims: [st(0.3, 10, 50, { sec: 0, x: 0.02 })], record: [{ sec: 0, x: 0.02 }, { sec: 0, x: 0.5 }, { sec: 0, x: 0.98 }] });
// very large currents
add({ id: 'P09.100nA', group: 'P', what: 'one compartment, 100 nA for 5 ms (voltage far outside the normal range)', swc: COMP20, stims: [st(100, 10, 5)], tstop: 40 });
add({ id: 'P09.-100nA', group: 'P', what: 'one compartment, -100 nA for 5 ms', swc: COMP20, stims: [st(-100, 10, 5)], tstop: 40 });
add({ id: 'P09.1e4nA', group: 'P', what: 'one compartment, 10,000 nA for 5 ms', swc: COMP20, stims: [st(1e4, 10, 5)], tstop: 40 });
add({ id: 'P09.-1e4nA', group: 'P', what: 'one compartment, -10,000 nA for 5 ms', swc: COMP20, stims: [st(-1e4, 10, 5)], tstop: 40 });
add({ id: 'P09.1e7nA', group: 'P', what: 'one compartment, 10,000,000 nA for 5 ms', swc: COMP20, stims: [st(1e7, 10, 5)], tstop: 40 });
add({ id: 'P09.-1e7nA', group: 'P', what: 'one compartment, -10,000,000 nA for 5 ms', swc: COMP20, stims: [st(-1e7, 10, 5)], tstop: 40 });
add({ id: 'P09.fork30nA', group: 'P', what: 'fork, 30 nA at a branch tip for 50 ms', swc: FORK, stims: [st(30, 10, 50, { sec: 2, x: 0.999 })] });

// far-out values
add({ id: 'P10.Ra0.01', group: 'P', what: 'fork, Ra = 0.01 ohm cm', swc: FORK, Ra: 0.01, stims: [st(0.5)] });
add({ id: 'P10.Ra1e5', group: 'P', what: 'fork, Ra = 100,000 ohm cm', swc: FORK, Ra: 1e5, stims: [st(0.1)] });
add({ id: 'P10.cm0.01', group: 'P', what: 'fork, cm = 0.01 uF/cm2', swc: FORK, cm: 0.01, stims: [st(0.3)] });
add({ id: 'P10.cm100', group: 'P', what: 'fork, cm = 100 uF/cm2, soma 5 nA', swc: FORK, cm: 100, stims: [st(5)] });
add({ id: 'P10.60C', group: 'P', what: 'fork at 60 C, soma 2 nA', swc: FORK, celsius: 60, stims: [st(2)] });
add({ id: 'P10.100C', group: 'P', what: 'fork at 100 C, soma 2 nA', swc: FORK, celsius: 100, stims: [st(2)] });
add({ id: 'P10.dt50', group: 'P', what: 'fork, dt = 50 ms (two steps), soma 0.3 nA', swc: FORK, dt: 50, stims: [st(0.3, 0, 100)] });
add({ id: 'P10.dt1e-4', group: 'P', what: 'fork, dt = 0.0001 ms, 5 nA from 0.5 to 1.5 ms, run 3 ms', swc: FORK, dt: 1e-4, stims: [st(5, 0.5, 1)], tstop: 3 });
add({ id: 'P10.v100', group: 'P', what: 'fork, start at +100 mV, no current', swc: FORK, vInit: 100, stims: [], tstop: 60 });
add({ id: 'P10.v-200', group: 'P', what: 'fork, start at -200 mV, no current', swc: FORK, vInit: -200, stims: [], tstop: 60 });

// ================================================================= L: long runs and long trains
add({ id: 'L01', group: 'L', what: 'one compartment, 0.2 nA held on, 5000 ms (200,000 steps)', swc: COMP20, stims: [st(0.2, 10, 1e9)], tstop: 5000 });
add({ id: 'L02', group: 'L', what: 'one compartment at 20 C, 0.3 nA held on, 3000 ms', swc: COMP20, celsius: 20, stims: [st(0.3, 10, 1e9)], tstop: 3000 });
add({ id: 'L03', group: 'L', what: 'fork, soma 1 nA held on, 2000 ms', swc: FORK, stims: [st(1, 10, 1e9)], tstop: 2000 });
add({ id: 'L04', group: 'L', what: 'fork, HH soma and passive dendrites, branch tip 0.4 nA held on, 2000 ms', swc: FORK, membrane: HHPAS, stims: [st(0.4, 10, 1e9, { sec: 3, x: 0.9 })], tstop: 2000 });
add({ id: 'L05', group: 'L', what: 'real cell cnic_001 (319 compartments), soma 1.5 nA held on, 1000 ms', file: 'cells/cnic_001.CNG.swc', stims: [st(1.5, 10, 1e9)], tstop: 1000 });
add({ id: 'L06', group: 'L', what: 'real cell cnic_001 at 16.3 C, soma 1.5 nA held on, 500 ms', file: 'cells/cnic_001.CNG.swc', celsius: 16.3, stims: [st(1.5, 10, 1e9)], tstop: 500 });
add({ id: 'L07', group: 'L', what: 'real cell c91662 (1,108 compartments), soma 3 nA held on, 500 ms', file: 'cells/c91662.CNG.swc', stims: [st(3, 10, 1e9)], tstop: 500 });
add({ id: 'L08', group: 'L', what: 'real cell c91662, HH soma and axon only, soma 3 nA held on, Ra 150, cm 0.9, 20 C, 300 ms', file: 'cells/c91662.CNG.swc', membrane: HHPAS, Ra: 150, cm: 0.9, celsius: 20, stims: [st(3, 10, 1e9)], tstop: 300 });
add({ id: 'L09', group: 'L', what: 'real cell MA349-dSAC (4,974 compartments), soma 1.5 nA held on, 300 ms', file: 'cells/MA349-dSAC.CNG.swc', stims: [st(1.5, 10, 1e9)], tstop: 300 });
add({ id: 'L10', group: 'L', what: 'real cell MA349-dSAC, 1 compartment per section, dt 0.1, soma 1.5 nA, 300 ms', file: 'cells/MA349-dSAC.CNG.swc', nseg: { rule: 'fixed', n: 1 }, dt: 0.1, stims: [st(1.5, 10, 1e9)], tstop: 300 });

// ================================================================= S: shapes and SWC files
const I3 = { import3d: true };
const shape = (id, what, swc, extra) => add(Object.assign({ id, group: 'S', what, swc, stims: [st(0.3)], tstop: 70, record: 'allmid' }, I3, extra || {}));

// S01 star: eight dendrites straight off a one-sample soma, radii 0.1 to 2 um
{
  const L = ['1 1 0 0 0 8 -1']; let id = 2;
  for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), r = [0.1, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2][q];
    L.push(`${id} 3 ${(8 * c).toFixed(4)} ${(8 * s).toFixed(4)} 0 ${r} 1`); L.push(`${id + 1} 3 ${((8 + 60 + 30 * q) * c).toFixed(4)} ${((8 + 60 + 30 * q) * s).toFixed(4)} 0 ${r} ${id}`); id += 2; }
  shape('S01', 'star: eight dendrites of different radius on a one-sample soma', L, { stims: [st(0.6)] });
}
// S02 binary tree, depth 5, in depth-first file order
function binaryTree(depth) {
  const L = ['1 1 0 0 0 9 -1']; let id = 1;
  const grow = (parent, x, y, len, r, d, dir) => {
    const a = ++id; L.push(`${a} 3 ${x.toFixed(3)} ${y.toFixed(3)} 0 ${r.toFixed(3)} ${parent}`);
    const b = ++id; const x2 = x + len * Math.cos(dir), y2 = y + len * Math.sin(dir); L.push(`${b} 3 ${x2.toFixed(3)} ${y2.toFixed(3)} 0 ${r.toFixed(3)} ${a}`);
    if (d < depth) { grow(b, x2 + 0.5 * Math.cos(dir + 0.5), y2 + 0.5 * Math.sin(dir + 0.5), len * 0.8, r * 0.75, d + 1, dir + 0.5); grow(b, x2 + 0.5 * Math.cos(dir - 0.5), y2 + 0.5 * Math.sin(dir - 0.5), len * 0.8, r * 0.75, d + 1, dir - 0.5); }
  };
  grow(1, 9, 0, 80, 1.5, 1, 0);
  return L;
}
shape('S02', 'binary tree five levels deep (31 dendritic sections)', binaryTree(5), { stims: [st(0.8)] });
shape('S03', 'one unbranched run whose type changes 3, 4, 3, 2 (four sections in a row)', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 50 0 0 1 2', '4 3 110 0 0 0.9 3', '5 4 150 10 0 0.8 4', '6 4 210 10 0 0.8 5', '7 3 250 20 0 0.6 6', '8 3 310 20 0 0.6 7', '9 2 350 30 0 0.4 8', '10 2 500 30 0 0.4 9']);
shape('S04', 'dendrite with radii 0.005, 0 and -1 um (all raised to 0.01) and one of 0.0100001', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 60 0 0 0.005 2', '4 3 110 0 0 0 3', '5 3 160 0 0 -1 4', '6 3 210 0 0 0.0100001 5', '7 3 260 0 0 0.5 6']);
shape('S05', 'soma of radius 100 um with a 0.1 um wide dendrite 2 mm long and a 20 um wide one', ['1 1 0 0 0 100 -1',
  '2 3 100 0 0 0.05 1', '3 3 2100 0 0 0.05 2', '4 3 -100 0 0 10 1', '5 3 -400 0 0 10 4'], { stims: [st(20)] });
shape('S06', 'a sample repeated at the same place with the same radius, mid-dendrite', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 150 0 0 1 2', '4 3 150 0 0 1 3', '5 3 300 0 0 0.6 4']);
shape('S07', 'a sample repeated at the same place with a different radius (a step in diameter), mid-dendrite', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 150 0 0 1 2', '4 3 150 0 0 0.3 3', '5 3 300 0 0 0.3 4']);
shape('S08', 'a branch whose first sample sits on the branch point but has its own, smaller radius', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 200 0 0 1 2', '4 3 200 0 0 0.3 3', '5 3 200 150 0 0.3 4', '6 3 200 -1 0 0.5 3', '7 3 200 -150 0 0.5 6']);
shape('S09a', 'a section only 0.0001 um long (type change) between two long ones', ['1 1 -210 0 0 10 -1',
  '2 3 -200 0 0 1 1', '3 3 0 0 0 1 2', '4 4 0.0001 0 0 1 3', '5 3 100 0 0 1 4', '6 3 200 0 0 1 5']);
shape('S09b', 'a section only 1e-7 um long and 20 um wide (type change) between two long ones', ['1 1 -210 0 0 10 -1',
  '2 3 -200 0 0 1 1', '3 3 0 0 0 10 2', '4 4 1e-7 0 0 10 3', '5 3 100 0 0 1 4', '6 3 200 0 0 1 5']);
shape('S09c', 'two branches each only 2e-9 um long and 50 um wide on the end of a trunk, each carrying a long dendrite', ['1 1 -210 0 0 10 -1',
  '2 3 -200 0 0 1 1', '3 3 0 0 0 25 2', '4 4 2e-9 0 0 25 3', '5 3 100 0 0 1 4', '6 3 200 0 0 1 5', '7 4 0 2e-9 0 25 3', '8 3 0 150 0 0.5 7']);
shape('S09d', 'two branches each only 2e-9 um long and 2000 um wide on the end of a trunk, each carrying a long dendrite (a shape with no physical meaning)', ['1 1 -210 0 0 10 -1',
  '2 3 -200 0 0 1 1', '3 3 0 0 0 1000 2', '4 4 2e-9 0 0 1000 3', '5 3 100 0 0 1 4', '6 3 200 0 0 1 5', '7 4 0 2e-9 0 1000 3', '8 3 0 150 0 0.5 7'], { stims: [st(3)] });
shape('S10', 'the first dendrite sample on the soma is itself a branch point (two children)', ['1 1 0 0 0 10 -1',
  '2 3 14 0 0 1 1', '3 3 14 100 0 0.8 2', '4 3 14 200 0 0.8 3', '5 3 100 0 0 0.6 2', '6 3 200 0 0 0.6 5']);
shape('S11', 'a dendrite that is one lone sample on the soma', ['1 1 0 0 0 10 -1', '2 3 60 0 0 1 1', '3 3 0 12 0 0.5 1', '4 3 0 150 0 0.5 3']);
shape('S12', 'soma given as a chain of 2 samples; one dendrite on each', ['1 1 0 0 0 8 -1', '2 1 20 0 0 8 1',
  '3 3 -10 0 0 1 1', '4 3 -200 0 0 1 3', '5 3 30 0 0 0.7 2', '6 3 250 0 0 0.7 5']);
shape('S13', 'soma given as a chain of 5 samples of varying radius; dendrites on the first, the middle and the last', ['1 1 0 0 0 3 -1', '2 1 6 0 0 8 1', '3 1 12 0 0 10 2', '4 1 18 0 0 7 3', '5 1 24 0 0 2 4',
  '6 3 -5 0 0 1 1', '7 3 -200 0 0 1 6', '8 3 12 12 0 0.8 3', '9 3 12 200 0 0.8 8', '10 2 30 0 0 0.4 5', '11 2 400 0 0 0.4 10']);
shape('S14', 'three-sample soma in the NeuroMorpho form, three neurites on the root', ['1 1 0 0 0 9 -1', '2 1 0 9 0 9 1', '3 1 0 -9 0 9 1',
  '4 3 9 0 0 1 1', '5 3 200 0 0 1 4', '6 3 -9 0 0 0.7 1', '7 3 -150 0 0 0.7 6', '8 2 0 0 9 0.3 1', '9 2 0 0 300 0.3 8']);
shape('S15', 'three-sample soma whose two side samples have a smaller radius than the root', ['1 1 0 0 0 9 -1', '2 1 0 9 0 4 1', '3 1 0 -9 0 4 1',
  '4 3 9 0 0 1 1', '5 3 200 0 0 1 4']);
shape('S16', 'three-sample soma with a dendrite hanging from a side sample', ['1 1 0 0 0 9 -1', '2 1 0 9 0 9 1', '3 1 0 -9 0 9 1',
  '4 3 9 0 0 1 1', '5 3 200 0 0 1 4', '6 3 0 12 0 0.7 2', '7 3 0 180 0 0.7 6']);
shape('S17', 'three-sample soma whose side samples are two radii away (soma length is twice its diameter)', ['1 1 0 0 0 9 -1', '2 1 0 18 0 9 1', '3 1 0 -18 0 9 1',
  '4 3 9 0 0 1 1', '5 3 200 0 0 1 4']);
// S18: the binary tree again, but with the file in breadth-first order (a sample's child is rarely on the next line)
function reorderBFS(lines) {
  const S = lines.map(l => l.split(/\s+/)), kids = new Map(); S.forEach(f => { if (!kids.has(f[6])) kids.set(f[6], []); kids.get(f[6]).push(f); });
  const out = [], q = [...kids.get('-1')], newId = new Map(); while (q.length) { const f = q.shift(); newId.set(f[0], String(out.length + 1)); out.push(f); for (const k of kids.get(f[0]) || []) q.push(k); }
  return out.map(f => [newId.get(f[0]), f[1], f[2], f[3], f[4], f[5], f[6] === '-1' ? '-1' : newId.get(f[6])].join(' '));
}
shape('S18', 'the fork cell with its samples listed breadth-first (same shape as the fork, different line order)', reorderBFS(FORK));
shape('S18b', 'binary tree three levels deep with its samples listed breadth-first', reorderBFS(binaryTree(3)), { stims: [st(0.6)] });
shape('S19', 'the fork cell with its lines shuffled (ids kept, parents still have smaller ids)', [FORK[0], FORK[7], FORK[3], FORK[1], FORK[8], FORK[5], FORK[2], FORK[6], FORK[4]]);
shape('S20', 'a dendrite with a stretch marked type 1 (soma) in the middle, and stretches of type 0, 5 and 7', ['1 1 0 0 0 10 -1',
  '2 3 10 0 0 1 1', '3 3 100 0 0 1 2', '4 1 150 0 0 2 3', '5 1 200 0 0 2 4', '6 3 300 0 0 1 5', '7 0 10 50 0 1 1', '8 0 10 150 0 1 7', '9 5 10 250 0 0.8 8', '10 5 10 350 0 0.8 9', '11 7 -10 0 0 0.5 1', '12 7 -210 0 0 0.5 11']);
shape('S21', 'five branches on one branch point', ['1 1 0 0 0 10 -1', '2 3 10 0 0 1.5 1', '3 3 150 0 0 1.5 2',
  '4 3 151 0 0 0.5 3', '5 3 300 0 0 0.5 4', '6 3 150 1 0 0.6 3', '7 3 150 120 0 0.6 6', '8 3 150 -1 0 0.7 3', '9 3 150 -130 0 0.7 8', '10 3 150 0 1 0.4 3', '11 3 150 0 90 0.4 10', '12 3 150 0 -1 0.3 3', '13 3 150 0 -200 0.3 12'], { stims: [st(0.6)] });
shape('S22', 'file with Windows line ends, tabs, blank lines, a comment in the middle, numbers like 1e1 and +5.0', null, { swcText: '# header\r\n1 1 0 0 0 1e1 -1\r\n\r\n2\t3\t10\t0\t0\t1.0\t1\r\n# a comment\r\n3 3 +310.0 0 0 1 2\r\n4 3 3.1E2 100 0 0.5 3\r\n' });
shape('S23', 'file with a second tree that is not connected to the soma', ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 310 0 0 1 2', '4 3 1000 0 0 1 -1', '5 3 1100 0 0 1 4']);
shape('S24', 'coordinates far from the origin with more digits than single precision holds', ['1 1 123456.789 -98765.4321 5432.10987 7.123456789 -1',
  '2 3 123463.913 -98765.4321 5432.10987 0.987654321 1', '3 3 123563.127 -98701.5555 5440.33333 0.87654321 2', '4 3 123663.999 -98650.1234 5460.77777 0.7654321 3',
  '5 3 123564.127 -98701.5555 5440.33333 0.4567891 3', '6 3 123600.555 -98900.4444 5400.11111 0.3456789 5']);
shape('S25', 'dendrite of 400 samples 0.05 um apart (many tiny pieces) with a radius that wobbles', (() => { const L = ['1 1 0 0 0 10 -1']; for (let i = 0; i < 400; i++) L.push(`${i + 2} 3 ${(10 + 0.05 * i).toFixed(2)} 0 0 ${(0.5 + 0.3 * Math.sin(i)).toFixed(4)} ${i + 1}`); L.push(`402 3 300 0 0 0.5 401`); return L; })());
shape('S26', 'soma given as a chain of 2 samples that are 0.001 um apart (a soma with almost no length)', ['1 1 0 0 0 10 -1', '2 1 0.001 0 0 10 1', '3 3 10 0 0 1 2', '4 3 300 0 0 1 3']);
shape('S27', 'one-sample soma of radius 0.05 um with a 5 um wide dendrite', ['1 1 0 0 0 0.05 -1', '2 3 0.05 0 0 2.5 1', '3 3 500 0 0 2.5 2'], { stims: [st(2)] });
shape('S28', 'one-sample soma away from the origin with the numbers of the real cell MA349-dSAC (x 19.8, radius 6.7964) and one dendrite', ['1 1 19.8 -39.75 9.15 6.7964 -1', '2 3 26.6 -39.75 9.15 1 1', '3 3 326.6 -39.75 9.15 1 2']);
shape('S29', 'three-sample NeuroMorpho soma 5 mm from the origin (x 5000.3, radius 5.1234) and one dendrite', ['1 1 5000.3 2000 1000 5.1234 -1', '2 1 5000.3 2005.1234 1000 5.1234 1', '3 1 5000.3 1994.8766 1000 5.1234 1', '4 3 5005.5 2000 1000 1 1', '5 3 5305.5 2000 1000 1 4']);
shape('S29b', 'one-sample soma 8.6 mm from the origin (x 8585.12, radius 3.0268) and one dendrite', ['1 1 8585.12 2000 1000 3.0268 -1', '2 3 8588.25 2000 1000 0.5 1', '3 3 8888.25 2000 1000 0.5 2'], { stims: [st(0.1)] });
// random trees
function randomTree(seed) {
  const R = rng(seed), L = [], rs = (2 + 10 * R()); let id = 1; L.push(`1 1 0 0 0 ${rs.toFixed(3)} -1`);
  const target = 20 + Math.floor(R() * 100), open = [];
  const nStem = 1 + Math.floor(R() * 4);
  for (let q = 0; q < nStem; q++) open.push({ parent: 1, x: 0, y: 0, z: 0, dir: [R() - 0.5, R() - 0.5, R() - 0.5], type: 2 + Math.floor(R() * 3), r: 0.2 + 1.5 * R(), first: true });
  while (open.length && id < target) {
    const b = open.pop(); let { parent, x, y, z, r } = b; const nPts = 1 + Math.floor(R() * 8);
    for (let q = 0; q < nPts; q++) {
      const len = b.first && q === 0 ? rs : 0.5 + 60 * R() * R(); const n = Math.hypot(...b.dir) || 1;
      x += len * b.dir[0] / n + (R() - 0.5) * len * 0.3; y += len * b.dir[1] / n + (R() - 0.5) * len * 0.3; z += len * b.dir[2] / n + (R() - 0.5) * len * 0.3;
      r = Math.max(0.05, r * (0.8 + 0.3 * R())); id++;
      L.push(`${id} ${b.type} ${x.toFixed(3)} ${y.toFixed(3)} ${z.toFixed(3)} ${r.toFixed(3)} ${parent}`); parent = id;
    }
    const nk = R() < 0.25 ? 0 : (R() < 0.85 ? 2 : 3);
    for (let q = nk - 1; q >= 0; q--) open.push({ parent, x, y, z, dir: [b.dir[0] + R() - 0.5, b.dir[1] + R() - 0.5, b.dir[2] + R() - 0.5], type: R() < 0.1 ? 2 + Math.floor(R() * 3) : b.type, r: r * (0.6 + 0.4 * R()), first: false });
  }
  return L;
}
// note: randomTree writes children of a branch point after the whole of an earlier sibling's subtree, so the file is depth-first
for (let q = 0; q < 12; q++) {
  const R = rng(1000 + q), swc = randomTree(q + 1);
  const Ra = [35.4, 100, 150, 250][Math.floor(R() * 4)], cm = [0.7, 1, 1.5][Math.floor(R() * 3)], celsius = [6.3, 12, 22, 30][Math.floor(R() * 4)];
  shape(`S30.${q}`, `random tree ${q + 1} (${swc.length} samples), Ra ${Ra}, cm ${cm}, ${celsius} C`, swc, { Ra, cm, celsius, stims: [st(0.3 + 1.2 * R())], sweepNote: 'random' });
}

// ================================================================= F: random everything (same compartments in both simulators)
for (let q = 0; q < 40; q++) {
  const R = rng(5000 + q), swc = randomTree(100 + q), pick = (a) => a[Math.floor(R() * a.length)];
  const nSamples = swc.length;
  const membrane = pick([{ default: { mech: 'hh' } }, HHPAS, { default: { mech: 'hh', gnabar: 0.06 + 0.2 * R(), gkbar: 0.02 + 0.05 * R(), gl: 1e-4 + 5e-4 * R(), el: -60 + 10 * R() } },
    { 1: { mech: 'hh' }, 3: { mech: 'hh', gnabar: 0.04, gkbar: 0.012 }, default: { mech: 'pas', g: 2e-4, e: -68 } }]);
  const nseg = pick([{ rule: 'd_lambda', dLambda: 0.1, freq: 100 }, { rule: 'd_lambda', dLambda: 0.3, freq: 100 }, { rule: 'fixed', n: 1 + Math.floor(R() * 6) }, { rule: 'max_length', um: 5 + 40 * R() }]);
  const nStim = 1 + Math.floor(R() * 3), stims = [];
  // stimulus places are given as a fraction of the section list and resolved in lib.js (frac)
  for (let k = 0; k < nStim; k++) stims.push({ secFrac: k === 0 ? 0 : R(), x: parseFloat(R().toFixed(3)), delay: parseFloat((R() * 30).toFixed(6)), dur: parseFloat((1 + R() * 40).toFixed(6)), amp: parseFloat((k === 0 ? 0.2 + 1.3 * R() : -0.5 + 2 * R()).toFixed(4)) });
  add({ id: `F.${q}`, sweep: 'F', group: 'F', twin: true, what: 'sweep: 40 random cells (random trees of 20 to 120 samples) with random membrane (HH everywhere, HH soma and axon only, altered densities, or mixed), Ra 30 to 300, cm 0.5 to 2, 0 to 30 C, dt 0.01 to 0.1, start voltage -75 to -55, random compartment rule, one to three currents at random places and times, some with channels partly blocked',
    swc, membrane, nseg, Ra: parseFloat((30 + 270 * R()).toFixed(2)), cm: parseFloat((0.5 + 1.5 * R()).toFixed(3)), celsius: parseFloat((30 * R()).toFixed(1)), dt: pick([0.01, 0.025, 0.05, 0.1]),
    vInit: parseFloat((-75 + 20 * R()).toFixed(3)), blockNa: R() < 0.3 ? parseFloat((0.5 * R()).toFixed(3)) : 0, blockK: R() < 0.3 ? parseFloat((0.5 * R()).toFixed(3)) : 0, stims, tstop: 80, record: 'auto', nSamples });
}

// files the reader should refuse (or that NEURON might treat differently)
const refuse = (id, what, swc) => add({ id, group: 'X', what, swc, stims: [st(0.3)], tstop: 30, record: 'allmid', import3d: true, expectError: true });
refuse('X01', 'the root is a dendrite sample (no soma)', ['1 3 0 0 0 1 -1', '2 3 100 0 0 1 1', '3 3 200 0 0 1 2']);
refuse('X02', 'branched soma: four soma samples, root with three soma children', ['1 1 0 0 0 10 -1', '2 1 10 0 0 5 1', '3 1 -10 0 0 5 1', '4 1 0 10 0 5 1', '5 3 20 0 0 1 2', '6 3 200 0 0 1 5']);
refuse('X03', 'soma of five samples in a line with the root in the middle', ['1 1 0 0 0 10 -1', '2 1 6 0 0 8 1', '3 1 12 0 0 4 2', '4 1 -6 0 0 8 1', '5 1 -12 0 0 4 4', '6 3 14 0 0 1 3', '7 3 200 0 0 1 6']);
refuse('X04', 'a sample names a parent that is not in the file', ['1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 100 0 0 1 9']);
refuse('X05', 'two soma samples at the same position', ['1 1 0 0 0 10 -1', '2 1 0 0 0 10 1', '3 3 10 0 0 1 2', '4 3 200 0 0 1 3']);
refuse('X06', 'root written with parent 0 instead of -1', ['1 1 0 0 0 10 0', '2 3 10 0 0 1 1', '3 3 200 0 0 1 2']);

// cases found by review/scan.js (knife-edge currents and settings where a tiny nudge grows)
const scanFile = path.join(__dirname, 'out', 'scan_cases.json');
if (fs.existsSync(scanFile)) for (const c of JSON.parse(fs.readFileSync(scanFile, 'utf8'))) add(c);

module.exports = { cases, COMP20, BALLSTICK, FORK, st, rng };
