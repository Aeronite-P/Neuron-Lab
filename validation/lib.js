// Shared by export.js and judge.js: reads cases.json, builds each cell with this simulator,
// and runs a case. Nothing in here knows about thresholds.
const fs = require('fs'), path = require('path');
const NV = require('../sim');

const HERE = __dirname, OUT = path.join(HERE, 'out');
const spec = JSON.parse(fs.readFileSync(path.join(HERE, 'cases.json'), 'utf8'));

// a membrane entry from cases.json, with NEURON's hh defaults filled in
const mech = (m) => (m.mech === 'hh' ? Object.assign({}, NV.HH, m) : Object.assign({}, m));
function membraneOf(name) {
  const src = spec.membranes[name]; if (!src) throw new Error(`no membrane set "${name}"`);
  const out = {}; for (const k in src) out[k] = mech(src[k]); return out;
}

// the full settings of one run: defaults, then its case, then the run's own overrides
function resolve(run) {
  const base = run.inline ? {} : spec.cases[run.case]; if (!base) throw new Error(`run ${run.id}: no case "${run.case}"`);
  const c = Object.assign({ method: 'fixed', tables: false }, spec.defaults, base, run);
  c.record = typeof c.record === 'string' ? spec.recordSets[c.record] : c.record;
  if (c.stim) { c.stim = Object.assign({}, c.stim); if (run.stimDur != null) c.stim.dur = run.stimDur; }
  return c;
}

// ---- group R: the three real cells
// sites fixed by the plan's rule: soma, then the non-soma sections at the 25th, 50th, 75th and
// 100th percentile (nearest rank) of path distance from the soma to the section's middle
function realSites(cellId) {
  const { morph } = buildCell(resolve({ inline: true, cell: cellId, membrane: 'setA' }));
  const secs = morph.sections, dist = new Float64Array(secs.length);   // distance to each section's start
  for (const s of secs) if (s.id > 0) dist[s.id] = s.parent === 0 ? 0 : dist[s.parent] + secs[s.parent].L;
  const order = secs.filter(s => s.id > 0).map(s => ({ sec: s.id, d: dist[s.id] + s.L / 2 })).sort((a, b) => a.d - b.d || a.sec - b.sec);
  const sites = [{ sec: 0, x: 0.5, name: 'soma', distance_um: 0 }];
  for (const p of [25, 50, 75, 100]) { const o = order[Math.ceil(p / 100 * order.length) - 1]; sites.push({ sec: o.sec, x: 0.5, name: `${p}th percentile (${Math.round(o.d)} um)`, distance_um: o.d }); }
  return sites;
}
const THRESH = path.join(HERE, 'thresholds.json');
const thresholds = () => (fs.existsSync(THRESH) ? JSON.parse(fs.readFileSync(THRESH, 'utf8')) : null);
function realRuns() {
  const th = thresholds(), R = spec.realCells, out = [];
  if (!th) return out;
  for (const rc of R.cells) {
    const sites = realSites(rc.cell), far = sites[sites.length - 1];
    for (const k of R.conditions) {
      const ith = th[rc.id][k.membrane].I_th_nA, at = k.electrode === 'far' ? far : sites[0];
      out.push(resolve({
        inline: true, neuron: true, id: `${rc.id}.${k.n}`, real: rc.id, cell: rc.cell, membrane: k.membrane, condition: k,
        celsius: k.celsius != null ? k.celsius : spec.defaults.celsius, blockNa: k.blockNa || 0, blockK: k.blockK || 0,
        stim: { sec: at.sec, x: at.x, delay: R.stim.delay, dur: R.stim.dur, amp: Number((k.times * ith).toPrecision(6)) }, record: sites
      }));
    }
  }
  for (const e of R.extra) {
    const base = out.find(r => r.id === e.of); if (!base) throw new Error(`extra run ${e.id}: no run "${e.of}"`);
    out.push(Object.assign({}, base, e, { neuron: true }));
  }
  return out;
}
const runs = () => spec.runs.list.map(resolve).concat(realRuns());

const safe = (s) => String(s).replace(/[^A-Za-z0-9.-]+/g, '_');
const nsegTag = (r) => (r.rule === 'fixed' ? `n${r.n}` : r.rule === 'd_lambda' ? `dl${r.dLambda}` : `ml${r.um}`);
const cellName = (c) => safe(`${c.cell}_${c.membrane}_${nsegTag(c.nseg)}`);

const cache = new Map();
function buildCell(c, fresh) {
  const key = cellName(c) + `|${c.Ra}|${c.cm}`;
  if (!fresh && cache.has(key)) return cache.get(key);
  const def = spec.cells[c.cell]; if (!def) throw new Error(`no cell "${c.cell}"`);
  const text = def.file ? fs.readFileSync(path.join(HERE, '..', def.file), 'utf8') : def.swc.join('\n');
  const morph = NV.loadSWC(text, { rootIsCable: !!def.rootIsCable });
  const membrane = membraneOf(c.membrane);
  const cell = NV.buildCell(morph, { Ra: c.Ra, cm: c.cm, nseg: c.nseg, membrane });
  const built = { name: cellName(c), morph, cell, membrane, def };
  if (!fresh) cache.set(key, built);
  return built;
}

// one run of this simulator. Returns { t, v: [one Float64Array per recorded site] }
// `tweak` is used only by the control tests, which break something on purpose:
// tweak.cell(cell) may alter a private copy of the cell, tweak.stim(stim) the stimulus.
function runSim(c, tweak) {
  const { cell } = buildCell(c, !!(tweak && tweak.cell));
  if (tweak && tweak.cell) tweak.cell(cell);
  const stim = c.stim ? Object.assign({}, c.stim) : null;
  if (stim && tweak && tweak.stim) tweak.stim(stim);
  const sim = new NV.Simulation(cell, { dt: c.dt, celsius: c.celsius, vInit: c.vInit });
  sim.blockNa = c.blockNa; sim.blockK = c.blockK;
  if (stim) sim.addClamp({ node: cell.nodeAt(stim.sec, stim.x), delay: stim.delay, dur: stim.dur, amp: stim.amp });
  return sim.run(c.tstop, c.record.map(s => cell.nodeAt(s.sec, s.x)));
}

// what NEURON is given for a cell: sections as 3D points, compartment counts, membrane, and
// this simulator's own areas and axial resistances for the geometry test
function exportCell(c) {
  const { name, morph, cell, membrane, def } = buildCell(c);
  const kAx = NV.axialFactor(c.Ra);
  const sections = morph.sections.map((s) => {
    const I = cell.sections[s.id], g = I.geo, n = I.nseg;
    const area = [], ri = [];
    for (let k = 0; k < n; k++) {
      const i = I.first + k;
      area.push(cell.area[i]);
      // megaohms from this compartment's middle to the node before it. Taken from the number the
      // solver uses (1/gax); the root's first compartment has no node before it in the solver.
      ri.push(cell.parent[i] >= 0 ? 1 / cell.gax[i] : kAx * g.rl[0]);
    }
    return {
      id: s.id, type: s.type, parent: s.parent, parentx: s.parent < 0 ? null : (s.parent === 0 ? 0.5 : 1),
      nseg: n, L: I.L, pts: s.pts, mech: membrane[s.type] || membrane.default,
      area, ri, riEnd: I.junction >= 0 ? 1 / cell.gax[I.junction] : kAx * g.rr[n - 1]
    };
  });
  return { name, what: def.what, Ra: c.Ra, cm: c.cm, ena: cell.ena, ek: cell.ek, dLambdaRule: c.nseg.rule === 'd_lambda' ? c.nseg : null, sections };
}

// a run as NEURON needs it: places given as (section, compartment index)
function exportRun(c) {
  const { name, cell } = buildCell(c);
  const place = (s) => { const node = cell.nodeAt(s.sec, s.x); return { sec: cell.secOf[node], seg: cell.segOf[node], nseg: cell.sections[cell.secOf[node]].nseg }; };
  return {
    id: c.id, file: safe(c.id), cell: name, method: c.method, atol: c.atol || null, recordDt: c.recordDt || null,
    dt: c.dt, celsius: c.celsius, vInit: c.vInit, tstop: c.tstop, tables: !!c.tables, blockNa: c.blockNa, blockK: c.blockK,
    stim: c.stim ? Object.assign(place(c.stim), { delay: c.stim.delay, dur: c.stim.dur, amp: c.stim.amp }) : null,
    record: c.record.map(place)
  };
}

// a run as the page's Web Worker needs it (for the browser check W1): the SWC text and settings
function exportForWorker(c) {
  const { def, membrane } = buildCell(c);
  return {
    id: c.id, swc: def.file ? fs.readFileSync(path.join(HERE, '..', def.file), 'utf8') : def.swc.join('\n'), rootIsCable: !!def.rootIsCable,
    spec: { Ra: c.Ra, cm: c.cm, nseg: c.nseg, membrane }, dt: c.dt, celsius: c.celsius, vInit: c.vInit, tstop: c.tstop,
    blockNa: c.blockNa, blockK: c.blockK, stim: c.stim, record: c.record.map(s => ({ sec: s.sec, x: s.x }))
  };
}

// NEURON's trace file for a run: rows of float64, first row time, then one row per site
function readNeuron(c) {
  const index = JSON.parse(fs.readFileSync(path.join(OUT, 'neuron', 'index.json'), 'utf8'));
  const e = index.runs[c.id]; if (!e) throw new Error(`NEURON has no run "${c.id}"`);
  const buf = fs.readFileSync(path.join(OUT, 'neuron', e.file));
  const all = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
  if (all.length !== e.rows * e.n) throw new Error(`run ${c.id}: file size does not match its index entry`);
  const row = (k) => all.subarray(k * e.n, (k + 1) * e.n);
  return { t: row(0), v: Array.from({ length: e.rows - 1 }, (_, k) => row(k + 1)), meta: e };
}

module.exports = { NV, spec, OUT, HERE, THRESH, thresholds, realSites, realRuns, runs, resolve, buildCell, runSim, exportCell, exportRun, exportForWorker, readNeuron, cellName, safe };
