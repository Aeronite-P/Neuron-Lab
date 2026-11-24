// Runs this simulator on every case, reads NEURON's traces, computes the measures of
// VALIDATION_PLAN.md, applies its thresholds, and writes validation/results.json.
// The thresholds below are copied from the plan and are not to be edited after results exist.
//   Run:  node validation/judge.js      (after export.js and neuron_ref.py)
const fs = require('fs'), path = require('path');
const L = require('./lib'), NV = L.NV, AN = require('./analytic');

const TH = {
  geometryRel: 1e-9,
  tightV: 0.001, tightT: 0.001,            // mV, ms
  ratioLo: 1.7, ratioHi: 2.3,              // halving the time step
  spaceLo: 7, spaceHi: 11,                 // tripling the compartment count
  A1frac: 0.001, B2frac: 0.0025,           // fraction of the steady deflection D
  convFloor: 0.0001,                       // ms
  N1: 0.1, Nspike: 0.025                   // mV, ms
};

const byId = new Map(L.runs().map(c => [c.id, c]));
const caseOf = (id) => { const c = byId.get(id); if (!c) throw new Error(`no run "${id}"`); return c; };
const simCache = new Map();
const sim = (id) => { if (!simCache.has(id)) simCache.set(id, L.runSim(caseOf(id))); return simCache.get(id); };
const nrn = (id) => L.readNeuron(caseOf(id));

// ---------------------------------------------------------------- measures
function maxAbsDiff(a, b) {
  if (a.length !== b.length) throw new Error(`traces have different lengths: ${a.length} and ${b.length}`);
  // a value that is not a number (NaN) on either side counts as an infinite difference: a plain
  // "d > m" is false for NaN, and the review showed that would score a broken run as a pass
  let m = 0, at = 0; for (let i = 0; i < a.length; i++) { let d = Math.abs(a[i] - b[i]); if (d !== d) d = Infinity; if (d > m) { m = d; at = i; } }
  return { max: m, at };
}
const spikes = (r) => r.v.map(v => NV.spikeTimes(r.t, v, -20));
// two runs on the same time grid: largest voltage difference, spike counts, largest spike-time difference
function compareRuns(a, b) {
  const dtMax = maxAbsDiff(a.t, b.t).max;
  let maxDV = 0, where = null;
  a.v.forEach((v, q) => { const d = maxAbsDiff(v, b.v[q]); if (d.max >= maxDV) { maxDV = d.max; where = { site: q, t: a.t[d.at] }; } });
  const sa = spikes(a), sb = spikes(b);
  const countsEqual = sa.every((s, q) => s.length === sb[q].length);
  let maxDT = countsEqual ? 0 : null;
  if (countsEqual) sa.forEach((s, q) => s.forEach((t, k) => { maxDT = Math.max(maxDT, Math.abs(t - sb[q][k])); }));
  return { maxDV, where, countsA: sa.map(s => s.length), countsB: sb.map(s => s.length), countsEqual, maxDT, timeGridDiff: dtMax };
}
// spike-time error of run r against a reference list of spike times, at chosen sites
function spikeError(r, ref, sites) {
  const s = spikes(r); let err = 0;
  for (const q of sites) {
    if (s[q].length !== ref[q].length) return { err: null, note: `site ${q}: ${s[q].length} spikes, reference has ${ref[q].length}` };
    s[q].forEach((t, k) => { err = Math.max(err, Math.abs(t - ref[q][k])); });
  }
  return { err };
}
const ratios = (e) => e.slice(1).map((x, i) => e[i] / x);

// ---------------------------------------------------------------- recording results
const results = [];
function record(id, group, what, tier, pass, measured, threshold, note) {
  results.push({ id, group, what, tier, verdict: pass === null ? 'VOID' : pass ? 'PASS' : 'FAIL', measured, threshold, note: note || '' });
  console.log(`${pass === null ? 'VOID' : pass ? 'PASS' : 'FAIL'}  ${id.padEnd(6)} ${what}`);
}
function tight(id, group, runId, what, extra) {
  const c = compareRuns(sim(runId), nrn(runId));
  const pass = c.maxDV <= TH.tightV && c.countsEqual && c.maxDT <= TH.tightT;
  record(id, group, what, 'Tight', pass,
    Object.assign({ maxDV_mV: c.maxDV, worst: c.where, spikesThis: c.countsA, spikesNeuron: c.countsB, maxDT_ms: c.maxDT, timeGridDiff_ms: c.timeGridDiff }, extra),
    `max |dV| <= ${TH.tightV} mV; spike counts equal; max |dt_spike| <= ${TH.tightT} ms`);
  return c;
}
function convergence(id, group, what, runIds, dts, refId, sites, checkId) {
  const ref = spikes(nrn(refId)), ref2 = spikes(nrn(checkId));
  let refCheck = 0; for (const q of sites) ref[q].forEach((t, k) => { refCheck = Math.max(refCheck, Math.abs(t - (ref2[q][k] ?? NaN))); });
  const one = (get) => {
    const errs = runIds.map(r => spikeError(get(r), ref, sites));
    if (errs.some(e => e.err === null)) return { errs: errs.map(e => e.err), ratios: null, note: errs.map(e => e.note).filter(Boolean).join('; '), pass: false };
    const e = errs.map(x => x.err), rt = ratios(e);
    const judged = rt.map((r, i) => (Math.max(e[i], e[i + 1]) > TH.convFloor ? (r >= TH.ratioLo && r <= TH.ratioHi) : 'below the floor'));
    return { errs: e, ratios: rt, judged, pass: judged.every(j => j === true || j === 'below the floor') };
  };
  const a = one(sim), b = one(nrn);
  record(id, group, what, 'Convergence', a.pass && b.pass,
    { dt_ms: dts, referenceSpikes: sites.map(q => ref[q].length), thisSimulator: a, neuronFixedStep: b, referenceSelfCheck_ms: refCheck },
    `each error ratio between ${TH.ratioLo} and ${TH.ratioHi}, for this simulator and for NEURON's fixed step; judged only where the larger error exceeds ${TH.convFloor} ms`,
    `Error = largest spike-time difference from NEURON's variable-step method (absolute tolerance 1e-10). referenceSelfCheck is how far that reference moves when its tolerance is loosened to 1e-8.`);
}

// ---------------------------------------------------------------- group G: geometry
{
  const todo = JSON.parse(fs.readFileSync(path.join(L.OUT, 'runs.json'), 'utf8'));
  const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b));
  for (const name of todo.cells) {
    const mine = JSON.parse(fs.readFileSync(path.join(L.OUT, 'cells', name + '.json'), 'utf8'));
    const theirs = JSON.parse(fs.readFileSync(path.join(L.OUT, 'neuron', `geom_${name}.json`), 'utf8'));
    let nsegOK = true, ruleOK = true, ruleChecked = 0, areaMax = 0, riMax = 0, nArea = 0, nRi = 0, lenMax = 0; const notes = [];
    mine.sections.forEach((s, i) => {
      const t = theirs.sections[i];
      if (t.nseg !== s.nseg || t.area.length !== s.area.length) nsegOK = false;
      if (t.nseg_d_lambda != null) { ruleChecked++; if (t.nseg_d_lambda !== s.nseg) { ruleOK = false; notes.push(`section ${s.id}: this simulator ${s.nseg}, NEURON's rule ${t.nseg_d_lambda}`); } }
      lenMax = Math.max(lenMax, rel(s.L, t.L));
      s.area.forEach((a, k) => { areaMax = Math.max(areaMax, rel(a, t.area[k])); nArea++; });
      s.ri.forEach((r, k) => {
        // NEURON reports 1e30 for the root section's first compartment (no node before it)
        if (s.parent < 0 && k === 0 && t.ri[k] >= 1e29) return;
        riMax = Math.max(riMax, rel(r, t.ri[k])); nRi++;
      });
      riMax = Math.max(riMax, rel(s.riEnd, t.riEnd)); nRi++;
    });
    record(`G1 ${name}`, 'G', 'same number of compartments in every section' + (ruleChecked ? `, and NEURON's own d_lambda rule gives the same counts (${ruleChecked} sections)` : ''), 'Geometry', nsegOK && ruleOK, { sections: mine.sections.length, compartments: mine.sections.map(s => s.nseg), lengthRelDiff: lenMax }, 'equal', notes.join('; '));
    record(`G2 ${name}`, 'G', `compartment areas against seg.area() (${nArea} values)`, 'Geometry', areaMax <= TH.geometryRel, { maxRelDiff: areaMax }, `relative difference <= ${TH.geometryRel}`);
    record(`G3 ${name}`, 'G', `axial resistances against seg.ri() (${nRi} values, far ends included)`, 'Geometry', riMax <= TH.geometryRel, { maxRelDiff: riMax }, `relative difference <= ${TH.geometryRel}`);
  }
}

// ---------------------------------------------------------------- group A: one passive compartment
{
  const c = caseOf('A'), cell = L.buildCell(c).cell;
  const D = c.stim.amp / cell.gL[0], tau = cell.cap[0] / cell.gL[0];   // mV, ms
  const exact = (t) => c.vInit + D * (AN.rcStep(t - c.stim.delay, tau) - AN.rcStep(t - c.stim.delay - c.stim.dur, tau));
  const err = (id) => { const r = sim(id); let m = 0; for (let i = 0; i < r.t.length; i++) m = Math.max(m, Math.abs(r.v[0][i] - exact(r.t[i]))); return m; };
  const e1 = err('A');
  record('A1', 'A', 'one passive compartment against the exact exponential, dt = 0.025 ms', 'Formula', e1 <= TH.A1frac * D,
    { maxDV_mV: e1, D_mV: D, tau_ms: tau, fractionOfD: e1 / D }, `max |dV| <= ${TH.A1frac * 100} % of D`);
  const ids = ['A@dt0.1', 'A@dt0.05', 'A', 'A@dt0.0125', 'A@dt0.00625'], e = ids.map(err), rt = ratios(e);
  record('A2', 'A', 'error against the formula as dt is halved', 'Convergence', rt.every(r => r >= TH.ratioLo && r <= TH.ratioHi),
    { dt_ms: [0.1, 0.05, 0.025, 0.0125, 0.00625], maxDV_mV: e, ratios: rt }, `each ratio between ${TH.ratioLo} and ${TH.ratioHi}`);
  tight('A3', 'A', 'A', 'one passive compartment against NEURON');
}

// ---------------------------------------------------------------- group B: passive cylinder
{
  const c = caseOf('B'), g = L.spec.membranes.passive.default.g;
  const len = 1000, d = 1;                                                    // um (the cell in cases.json)
  const lambda = Math.sqrt(d * 1e-4 / (4 * c.Ra * g)) * 1e4;                  // um
  const tau = c.cm / g * 1e-3;                                                // ms
  const rInf = c.Ra * 4 / (Math.PI * d * d) * 1e-2 * lambda;                  // megaohm
  const Lc = len / lambda, X0 = c.stim.x * Lc, sites = c.record.map(s => s.x * Lc);
  const D = c.stim.amp * rInf * AN.cableSteady(X0, X0, Lc);
  const check = AN.checkCable(Lc, X0, sites);
  const exact = (q, t, stim) => c.vInit + stim.amp * rInf * (AN.cableStep(sites[q], X0, Lc, (t - stim.delay) / tau) - AN.cableStep(sites[q], X0, Lc, (t - stim.delay - stim.dur) / tau));
  // the cell built must be the one the formula describes
  const built = L.buildCell(c).cell; if (Math.abs(built.sections[0].L - len) > 1e-9) throw new Error('cylinder length is not 1000 um');

  // B1: steady state in space, at t = 200 ms with the current left on
  const counts = [5, 15, 45, 135];
  const eSpace = counts.map((n) => { const cc = caseOf(`B@n${n},on`), r = sim(cc.id), last = r.t.length - 1; let m = 0; sites.forEach((_, q) => { m = Math.max(m, Math.abs(r.v[q][last] - exact(q, r.t[last], cc.stim))); }); return m; });
  const rs = ratios(eSpace);
  record('B1', 'B', 'steady state against the exact cable formula as compartments are tripled', 'Convergence', rs.every(r => r >= TH.spaceLo && r <= TH.spaceHi),
    { compartments: counts, maxDV_mV: eSpace, ratios: rs, lambda_um: lambda, tau_ms: tau, D_mV: D, formulaSelfCheck: check }, `each ratio between ${TH.spaceLo} and ${TH.spaceHi}`);

  // B2 / B3: time course, judged from 1 ms after each switch
  const timeErr = (id) => {
    const cc = caseOf(id), r = sim(id), on = cc.stim.delay, off = on + cc.stim.dur; let judged = 0, whole = 0;
    for (let i = 0; i < r.t.length; i++) for (let q = 0; q < sites.length; q++) {
      const t = r.t[i], e = Math.abs(r.v[q][i] - exact(q, t, cc.stim)); whole = Math.max(whole, e);
      if ((t >= on + 1 - 1e-9 && t <= off + 1e-9) || t >= off + 1 - 1e-9) judged = Math.max(judged, e);
    }
    return { judged, whole };
  };
  const b2 = timeErr('B');
  record('B2', 'B', 'time course against the exact cable formula, 135 compartments, dt = 0.025 ms', 'Formula', b2.judged <= TH.B2frac * D,
    { maxDV_mV: b2.judged, fractionOfD: b2.judged / D, D_mV: D, wholeRunMaxDV_mV: b2.whole, wholeRunFractionOfD: b2.whole / D },
    `max |dV| <= ${TH.B2frac * 100} % of D, from 1 ms after each switch`, 'The whole-run value includes the first millisecond after each switch and is reported, not judged.');
  const ids = ['B@n405,dt0.05', 'B@n405,dt0.025', 'B@n405,dt0.0125', 'B@n405,dt0.00625'], e = ids.map(id => timeErr(id).judged), rt = ratios(e);
  record('B3', 'B', 'error against the formula as dt is halved, 405 compartments', 'Convergence', rt.every(r => r >= TH.ratioLo && r <= TH.ratioHi),
    { dt_ms: [0.05, 0.025, 0.0125, 0.00625], maxDV_mV: e, ratios: rt }, `each ratio between ${TH.ratioLo} and ${TH.ratioHi}`);
  tight('B4', 'B', 'B', 'passive cylinder, 135 compartments, against NEURON');
}

// ---------------------------------------------------------------- group C: one HH compartment
{
  const what = { C1: '0.02 nA', C2: '0.05 nA', C3: '0.1 nA', C4: '0.2 nA', C5: '0.2 nA at 16.3 C', C6: '0.2 nA at 26.3 C', C7: '0.2 nA, sodium blocked', C8: '0.2 nA, potassium blocked', C9: 'no stimulus' };
  for (const id of Object.keys(what)) tight(id, 'C', id, `one Hodgkin-Huxley compartment, ${what[id]}, against NEURON`);
  const dts = [0.025, 0.0125, 0.00625, 0.003125, 0.0015625], ids = ['C4', 'C4@dt0.0125', 'C4@dt0.00625', 'C4@dt0.003125', 'C4@dt0.0015625'];
  convergence('C10', 'C', 'case C4: spike-time error as dt is halved', ids, dts, 'C4@cvode1e-10', [0], 'C4@cvode1e-8');
  ids.forEach((id, i) => tight(`C11 dt=${dts[i]}`, 'C', id, `case C4 at dt = ${dts[i]} ms against NEURON's fixed step`));
}

// ---------------------------------------------------------------- group D: ball and stick, fork
{
  const what = {
    D1: 'ball and stick, all active, soma 0.1 nA', D2: 'ball and stick, all active, soma 0.3 nA', D3: 'ball and stick, all active, soma 1.0 nA',
    D4: 'ball and stick, all active, dendrite 0.9, 0.3 nA', D5: 'ball and stick, passive dendrite, soma 0.3 nA', D6: 'ball and stick, passive dendrite, dendrite 0.9, 0.3 nA',
    D7: 'fork, all active, soma 0.3 nA', D8: 'fork, passive dendrites, soma 0.3 nA', D9: 'fork, all active, tapering branch 0.9, 0.2 nA'
  };
  for (const id of Object.keys(what)) tight(id, 'D', id, `${what[id]}, against NEURON`);
  const dts = [0.025, 0.0125, 0.00625, 0.003125, 0.0015625], ids = ['D2', 'D2@dt0.0125', 'D2@dt0.00625', 'D2@dt0.003125', 'D2@dt0.0015625'];
  convergence('D10', 'D', 'case D2: spike-time error at the soma and at 0.9 of the dendrite as dt is halved', ids, dts, 'D2@cvode1e-10', [0, 3], 'D2@cvode1e-8');
}

// ---------------------------------------------------------------- group R: three real cells
const real = { thresholds: L.thresholds(), cells: [] };
if (real.thresholds) {
  const R = L.spec.realCells;
  for (const rc of R.cells) {
    const sites = L.realSites(rc.cell), built = L.buildCell(caseOf(`${rc.id}.1`));
    real.cells.push({ id: rc.id, cell: rc.cell, sites, sections: built.morph.sections.length, compartments: built.cell.totals.compartments, nodes: built.cell.n, warnings: built.morph.warnings });
    for (const k of R.conditions) {
      const c = caseOf(`${rc.id}.${k.n}`);
      const what = `${rc.cell}, ${k.membrane === 'setA' ? 'all active' : 'passive dendrites'}, ${k.electrode === 'far' ? 'far site' : 'soma'}, ${k.times} x I_th = ${c.stim.amp} nA` +
        (k.celsius ? `, ${k.celsius} C` : '') + (k.blockNa ? ', sodium blocked' : '') + (k.blockK ? ', potassium blocked' : '') + ', against NEURON';
      tight(`${rc.id}\u00b7${k.n}`, 'R', c.id, what, { cell: rc.id, amp_nA: c.stim.amp });
    }
  }
  const dts = [0.025, 0.0125, 0.00625, 0.003125, 0.0015625], ids = ['R1.3', 'R1.3@dt0.0125', 'R1.3@dt0.00625', 'R1.3@dt0.003125', 'R1.3@dt0.0015625'];
  convergence('R1\u00b712', 'R', 'case R1\u00b73: spike-time error at the soma and the far site as dt is halved', ids, dts, 'R1.3@cvode1e-10', [0, 4], 'R1.3@cvode1e-8');
}

// ---------------------------------------------------------------- added later: NEURON's own SWC importer
// NEURON reads each real cell's SWC file itself (validation/import3d_check.py) and runs case R.3
// on its own build. Compared here with this simulator's run of R.3. Not in the plan; the Tight
// thresholds are applied for reference.
{
  const file = path.join(L.OUT, 'neuron', 'import3d.json');
  if (real.thresholds && fs.existsSync(file)) {
    const I = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const rc of L.spec.realCells.cells) {
      const e = I[rc.id], n = rc.id.slice(1);
      const same = e.sectionsThis === e.sectionsNeuron && e.compartmentsThis === e.compartmentsNeuron && e.unmatchedSections === 0 && e.sectionsWithDifferentCompartmentCount === 0;
      record(`I${n}a`, 'I', `${rc.cell}: sections and compartments as NEURON's importer builds them from the SWC file`, 'Added later', same && e.maxRelDiffSectionLength <= 1e-6 && e.maxRelDiffSectionArea <= 1e-6,
        e, 'same sections, same compartment count in every section; section lengths and areas within 1e-6 (relative)');
      if (!e.ran) { record(`I${n}b`, 'I', `${rc.cell}: case ${rc.id}\u00b73 on NEURON's own build`, 'Added later', null, e, 'Tight thresholds, for reference', e.why); continue; }
      const buf = fs.readFileSync(path.join(L.OUT, 'neuron', e.file)), all = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
      const row = (k) => all.subarray(k * e.n, (k + 1) * e.n), theirs = { t: row(0), v: Array.from({ length: e.rows - 1 }, (_, k) => row(k + 1)) };
      const c = compareRuns(sim(`${rc.id}.3`), theirs);
      record(`I${n}b`, 'I', `${rc.cell}: case ${rc.id}\u00b73, this simulator reading the SWC file against NEURON reading the same file`, 'Added later', c.maxDV <= TH.tightV && c.countsEqual && c.maxDT <= TH.tightT,
        { maxDV_mV: c.maxDV, spikesThis: c.countsA, spikesNeuron: c.countsB, maxDT_ms: c.maxDT }, `max |dV| <= ${TH.tightV} mV; spike counts equal; max |dt_spike| <= ${TH.tightT} ms (the Tight thresholds, applied for reference)`);
    }
  }
}

// ---------------------------------------------------------------- group N: NEURON's lookup tables on
{
  // added later (after N2 and N3 failed): the spike-by-spike differences, and NEURON with tables
  // on against NEURON with tables off, to show where the difference comes from. Not judged.
  const perSpike = (a, b) => { const sa = spikes(a)[0], sb = spikes(b)[0]; return sa.length === sb.length ? sa.map((t, k) => t - sb[k]) : null; };
  const n1 = compareRuns(sim('C1'), nrn('C1@tables'));
  record('N1', 'N', 'case C1 (below threshold), NEURON with its rate tables on', 'Defaults', n1.maxDV <= TH.N1, { maxDV_mV: n1.maxDV, spikesThis: n1.countsA, spikesNeuron: n1.countsB }, `max |dV| <= ${TH.N1} mV`);
  for (const [id, run] of [['N2', 'C4'], ['N3', 'D2']].concat(real.thresholds ? [['N4', 'R1.3']] : [])) {
    const c = compareRuns(sim(run), nrn(run + '@tables')), self = compareRuns(nrn(run), nrn(run + '@tables'));
    record(id, 'N', `case ${run}, NEURON with its rate tables on`, 'Defaults', c.countsEqual && c.maxDT <= TH.Nspike,
      { spikesThis: c.countsA, spikesNeuron: c.countsB, maxDT_ms: c.maxDT, maxDV_mV_notJudged: c.maxDV,
        addedLater: { somaSpikeTimeDiffs_ms: perSpike(sim(run), nrn(run + '@tables')), neuronTablesOffAgainstTablesOn_maxDT_ms: self.maxDT, neuronTablesOffAgainstTablesOn_maxDV_mV: self.maxDV } },
      `spike counts equal; max |dt_spike| <= ${TH.Nspike} ms`,
      'addedLater holds diagnostics added after the result was seen: the difference at each soma spike, and NEURON with tables off against NEURON with tables on.');
  }
}

// ---------------------------------------------------------------- controls (added later)
// Would the Tight test notice a real mistake? Each control breaks this simulator in one small,
// known way and reruns a comparison. A control "passes" when the Tight test FAILS, that is,
// when the mistake is detected. These were added after the first results and are labelled so.
{
  const control = (id, runId, what, tweak, override) => {
    const c = compareRuns(L.runSim(Object.assign({}, caseOf(runId), override), tweak), nrn(runId));
    const detected = !(c.maxDV <= TH.tightV && c.countsEqual && c.maxDT <= TH.tightT);
    record(id, 'K', what, 'Control (added later)', detected, { maxDV_mV: c.maxDV, spikesThis: c.countsA, spikesNeuron: c.countsB, maxDT_ms: c.maxDT },
      `the Tight test must fail (max |dV| > ${TH.tightV} mV, or spike counts differ, or max |dt_spike| > ${TH.tightT} ms)`);
  };
  control('K1', 'C4', 'case C4 with the leak potential wrong by 0.01 mV', { cell: (cell) => { for (let i = 0; i < cell.n; i++) cell.eL[i] += 0.01; } });
  control('K2', 'C4', 'case C4 with the stimulus starting one time step late', { stim: (s) => { s.delay += 0.025; } });
  control('K3', 'D2', 'case D2 with the dendrite joined to the end of the soma instead of its middle', {
    cell: (cell) => { const i = cell.sections[1].first; cell.gax[i] = 1 / (1 / cell.gax[i] + NV.axialFactor(cell.Ra) * cell.sections[0].geo.rr[0]); }
  });
  control('K4', 'C4', 'case C4 at 6.4 C instead of 6.3 C', null, { celsius: 6.4 });
}

// ---------------------------------------------------------------- write
const index = JSON.parse(fs.readFileSync(path.join(L.OUT, 'neuron', 'index.json'), 'utf8'));
const tally = { PASS: 0, FAIL: 0, VOID: 0 }; results.forEach(r => tally[r.verdict]++);
const out = { versions: Object.assign({ node: process.version }, index.versions), thresholds: TH, tally, real, results };
fs.writeFileSync(path.join(L.HERE, 'results.json'), JSON.stringify(out, null, 1));
console.log(`\n${tally.PASS} passed, ${tally.FAIL} failed, ${tally.VOID} void  ->  validation/results.json`);
