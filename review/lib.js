// Review harness, shared code. Uses the project's simulator (../sim) unchanged.
// Builds a cell from a case, runs it in this simulator, and writes what NEURON needs
// (the same file layout as validation/lib.js, plus support for several electrodes per run).
const fs = require('fs'), path = require('path');
const NV = require('../sim');

const HERE = __dirname, ROOT = path.join(HERE, '..'), OUT = path.join(HERE, 'out');
const DEF = {
  Ra: 100, cm: 1, celsius: 6.3, vInit: -65, dt: 0.025, tstop: 100, blockNa: 0, blockK: 0,
  nseg: { rule: 'd_lambda', dLambda: 0.1, freq: 100 }, membrane: { default: { mech: 'hh' } }
};
const safe = (s) => String(s).replace(/[^A-Za-z0-9.-]+/g, '_');
const fillMech = (m) => (m.mech === 'hh' ? Object.assign({}, NV.HH, m) : Object.assign({}, m));

function resolve(c) {
  const r = Object.assign({}, DEF, c);
  const mem = {}; for (const k in r.membrane) mem[k] = fillMech(r.membrane[k]); r.membrane = mem;
  r.stims = (c.stims || (c.stim ? [c.stim] : [])).map(s => Object.assign({}, s));
  return r;
}
const swcText = (c) => (c.file ? fs.readFileSync(path.join(ROOT, c.file), 'utf8') : c.swcText != null ? c.swcText : c.swc.join('\n'));

function build(c) {
  const morph = NV.loadSWC(swcText(c), { rootIsCable: !!c.rootIsCable });
  const spec = { Ra: c.Ra, cm: c.cm, nseg: c.nseg, membrane: c.membrane };
  if (c.ena != null) spec.ena = c.ena;
  if (c.ek != null) spec.ek = c.ek;
  const cell = NV.buildCell(morph, spec);
  return { morph, cell };
}

// recording sites: given, or 'auto' = soma, then up to `max` sections spread over the list, at 0.5 and at the far compartment
function sitesOf(c, morph) {
  if (Array.isArray(c.record)) return c.record;
  if (c.record === 'allmid') return morph.sections.map(s => ({ sec: s.id, x: 0.5 }));
  const n = morph.sections.length, out = [{ sec: 0, x: 0.5 }], max = 6, seen = new Set();
  for (let q = 1; q <= max; q++) {
    const id = Math.round(q * (n - 1) / max); if (id < 1 || seen.has(id)) continue; seen.add(id);
    out.push({ sec: id, x: 0.5 }, { sec: id, x: 0.999 });
  }
  return out;
}

// a stimulus may name its section as a fraction of the section list (secFrac); turn that into a section id
function placeStims(c, morph) { for (const s of c.stims) if (s.secFrac != null && s.sec == null) s.sec = Math.min(morph.sections.length - 1, Math.floor(s.secFrac * morph.sections.length)); }

function runSim(c, built, sites) {
  const { cell } = built;
  placeStims(c, built.morph);
  const sim = new NV.Simulation(cell, { dt: c.dt, celsius: c.celsius, vInit: c.vInit });
  sim.blockNa = c.blockNa; sim.blockK = c.blockK;
  for (const s of c.stims) sim.addClamp({ node: cell.nodeAt(s.sec, s.x), delay: s.delay, dur: s.dur, amp: s.amp });
  return sim.run(c.tstop, sites.map(s => cell.nodeAt(s.sec, s.x)));
}

function exportCell(c, built, name) {
  const { morph, cell } = built, kAx = NV.axialFactor(c.Ra);
  const sections = morph.sections.map((s) => {
    const I = cell.sections[s.id], g = I.geo, n = I.nseg, area = [], ri = [];
    for (let k = 0; k < n; k++) { const i = I.first + k; area.push(cell.area[i]); ri.push(cell.parent[i] >= 0 ? 1 / cell.gax[i] : kAx * g.rl[0]); }
    return {
      id: s.id, type: s.type, parent: s.parent, parentx: s.parent < 0 ? null : (s.parent === 0 ? 0.5 : 1),
      nseg: n, L: I.L, pts: s.pts, mech: c.membrane[s.type] || c.membrane.default,
      area, ri, riEnd: I.junction >= 0 ? 1 / cell.gax[I.junction] : kAx * g.rr[n - 1]
    };
  });
  return { name, Ra: c.Ra, cm: c.cm, ena: cell.ena, ek: cell.ek, dLambdaRule: c.nseg.rule === 'd_lambda' ? c.nseg : null, sections };
}

function exportRun(c, built, sites, name) {
  const { cell } = built;
  placeStims(c, built.morph);
  const place = (s) => { const node = cell.nodeAt(s.sec, s.x); return { sec: cell.secOf[node], seg: cell.segOf[node], nseg: cell.sections[cell.secOf[node]].nseg }; };
  return {
    id: c.id, file: safe(c.id), cell: name, dt: c.dt, celsius: c.celsius, vInit: c.vInit, tstop: c.tstop,
    blockNa: c.blockNa, blockK: c.blockK,
    stims: c.stims.map(s => Object.assign(place(s), { delay: s.delay, dur: s.dur, amp: s.amp })),
    record: sites.map(place)
  };
}

function writeTrace(file, r) {
  const n = r.t.length, rows = 1 + r.v.length, a = new Float64Array(rows * n);
  a.set(r.t, 0); r.v.forEach((v, q) => a.set(v, (q + 1) * n));
  fs.writeFileSync(file, Buffer.from(a.buffer));
  return { rows, n };
}
function readTrace(file, rows, n) {
  const buf = fs.readFileSync(file);
  const all = new Float64Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  if (all.length !== rows * n) throw new Error(`${file}: size does not match index (${all.length} vs ${rows}x${n})`);
  const row = (k) => all.subarray(k * n, (k + 1) * n);
  return { t: row(0), v: Array.from({ length: rows - 1 }, (_, k) => row(k + 1)) };
}

// the measures of VALIDATION_PLAN.md, written the same way as validation/judge.js compareRuns
function compareRuns(a, b) {
  if (a.t.length !== b.t.length) return { error: `different number of samples: ${a.t.length} and ${b.t.length}` };
  let maxDV = 0, where = null, nan = false, tg = 0;
  for (let i = 0; i < a.t.length; i++) tg = Math.max(tg, Math.abs(a.t[i] - b.t[i]));
  a.v.forEach((v, q) => { const w = b.v[q]; for (let i = 0; i < v.length; i++) { const d = Math.abs(v[i] - w[i]); if (!(d === d)) nan = true; if (d > maxDV) { maxDV = d; where = { site: q, t: a.t[i] }; } } });
  const sa = a.v.map(v => NV.spikeTimes(a.t, v, -20)), sb = b.v.map(v => NV.spikeTimes(b.t, v, -20));
  const countsEqual = sa.every((s, q) => s.length === sb[q].length);
  let maxDT = countsEqual ? 0 : null;
  if (countsEqual) sa.forEach((s, q) => s.forEach((t, k) => { maxDT = Math.max(maxDT, Math.abs(t - sb[q][k])); }));
  let vmin = Infinity, vmax = -Infinity; a.v.forEach(v => { for (let i = 0; i < v.length; i++) { if (v[i] < vmin) vmin = v[i]; if (v[i] > vmax) vmax = v[i]; } });
  return { maxDV, where, nan, countsA: sa.map(s => s.length), countsB: sb.map(s => s.length), countsEqual, maxDT, timeGridDiff: tg, vmin, vmax };
}
const TIGHT = { v: 0.001, t: 0.001 };   // copied from VALIDATION_PLAN.md; not changed
const passTight = (c) => !c.error && !c.nan && c.maxDV <= TIGHT.v && c.countsEqual && c.maxDT <= TIGHT.t;

module.exports = { NV, fs, path, HERE, ROOT, OUT, DEF, safe, resolve, swcText, build, sitesOf, runSim, exportCell, exportRun, writeTrace, readTrace, compareRuns, passTight, TIGHT };
