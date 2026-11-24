// Diagnoses for the two kinds of disagreement the review found. Reads traces written by run_js.js and
// neuron_run.py; runs this simulator again where it needs a variant. Writes out/diag.md.
//   Run:  node review/diag.js
const L = require('./lib'), { fs, path, OUT } = L;
const { cases } = require('./cases');
const jsIndex = JSON.parse(fs.readFileSync(path.join(OUT, 'js', 'index.json'), 'utf8'));
const nIndex = JSON.parse(fs.readFileSync(path.join(OUT, 'neuron', 'index.json'), 'utf8')).runs;
const js = (id) => L.readTrace(path.join(OUT, 'js', jsIndex[id].file), jsIndex[id].rows, jsIndex[id].n);
const nrn = (id) => { if (!nIndex[id] || !nIndex[id].file) throw new Error(`no NEURON trace for ${id}`); return L.readTrace(path.join(OUT, 'neuron', nIndex[id].file), nIndex[id].rows, nIndex[id].n); };
const fmt = (x) => (x == null ? 'never' : x === 0 ? '0' : (Math.abs(x) >= 0.001 && Math.abs(x) < 1e5) ? String(Number(x.toPrecision(4))) : x.toExponential(1));
const out = [];

// ---- 1. stimulus edges on a step middle: shift this simulator's current one step later and compare with NEURON again
out.push('## 1. Current that switches exactly at the middle of a time step', '',
  'Each row reruns this simulator with the start and/or the end of the current moved later by a quarter of a time step (so that edge misses the step middle it sat on and takes effect one step later) and compares the result with the NEURON run of the original case. If the cause is which side of a tie each program falls, one of the four variants must reproduce NEURON.', '',
  '| Case | as given (mV) | start one step later | end one step later | both one step later | NEURON behaves like |', '|---|---|---|---|---|---|');
for (const id of ['T02', 'T03', 'T04', 'T06']) {
  const raw = cases.find(c => c.id === id), c = L.resolve(raw), built = L.build(c), sites = L.sitesOf(c, built.morph), q = c.dt / 4;
  const variant = (ds, de) => { const v = L.resolve(Object.assign({}, raw, { stims: raw.stims.map(s => Object.assign({}, s, { delay: s.delay + ds, dur: s.dur + de - ds })) })); return L.compareRuns(L.runSim(v, built, sites), nrn(id)).maxDV; };
  const r = [L.compareRuns(js(id), nrn(id)).maxDV, variant(q, 0), variant(0, q), variant(q, q)], names = ['as given', 'start one step later', 'end one step later', 'both one step later'];
  out.push(`| ${id} | ${r.map(fmt).join(' | ')} | ${names[r.indexOf(Math.min(...r))]} |`);
}
// NEURON's clock: t after k steps is a running sum of dt/2, this simulator's is (k + 0.5) x dt
{
  const rows = [];
  for (const [dt, k] of [[0.025, 400], [0.025, 4], [0.1, 4], [0.05, 47]]) {
    let t = 0; for (let i = 0; i < k; i++) { t += 0.5 * dt; t += 0.5 * dt; } t += 0.5 * dt;
    const lit = parseFloat(((k + 0.5) * dt).toFixed(6));
    rows.push(`| ${dt} | ${k} | ${lit} | ${(k + 0.5) * dt} | ${t} | ${(k + 0.5) * dt >= lit ? 'on' : 'off'} | ${t >= lit ? 'on' : 'off'} |`);
  }
  out.push('', 'Why: both programs switch the current on for a step if the time at the middle of the step is at or after the start time. This simulator computes that time as (k + 0.5) × dt. NEURON adds dt/2 to its clock twice per step, and the rounding of those additions builds up. The last column is that running sum redone here in JavaScript (the same double-precision additions), not read out of NEURON.', '',
    '| dt | step k | start time typed | (k + 0.5) × dt | running sum of dt/2 | this simulator in step k | NEURON in step k (predicted) |', '|---|---|---|---|---|---|---|', ...rows);
}

// ---- 2. sensitive settings: when does the difference appear, and does each simulator differ from itself as much?
out.push('', '## 2. Settings where a tiny nudge grows', '',
  'First time (ms) at which the largest difference over the recorded sites passes each size.', '',
  '| Pair | 1e-9 mV | 1e-6 mV | 0.001 mV | 1 mV | max over the run (mV) |', '|---|---|---|---|---|---|');
const growth = (a, b) => {
  const marks = [1e-9, 1e-6, 1e-3, 1], first = marks.map(() => null); let mx = 0;
  for (let i = 0; i < a.t.length; i++) { let d = 0; for (let q = 0; q < a.v.length; q++) d = Math.max(d, Math.abs(a.v[q][i] - b.v[q][i])); if (d > mx) mx = d; marks.forEach((m, k) => { if (first[k] == null && d > m) first[k] = a.t[i]; }); }
  return `${first.map(fmt).join(' | ')} | ${fmt(mx)}`;
};
for (const c of cases.filter(c => c.nudgeOf)) {
  const id = c.nudgeOf;
  out.push(`| ${id}: this simulator against NEURON | ${growth(js(id), nrn(id))} |`);
  out.push(`| ${id}: this simulator against itself started 1e-9 mV higher | ${growth(js(id), js(c.id))} |`);
  out.push(`| ${id}: NEURON against itself started 1e-9 mV higher | ${growth(nrn(id), nrn(c.id))} |`);
}
for (const id of ['K1.above', 'K2.above']) if (jsIndex[id]) out.push(`| ${id}: this simulator against NEURON | ${growth(js(id), nrn(id))} |`);

// ---- 3. a trace that turns into NaN, judged with the formula of validation/judge.js (maxAbsDiff: "if (d > m)")
{
  out.push('', '## 3. Not-a-number voltages and the project\'s own judge', '',
    '| Case | Samples | NaN samples, this simulator | NaN samples, NEURON | first NaN at (ms) | lowest voltage before it (mV) | max \\|ΔV\\| as validation/judge.js computes it (mV) | spike counts | what judge.js would record |', '|---|---|---|---|---|---|---|---|---|');
  for (const id of ['P09.-100nA', 'P09.-1e4nA', 'P09.-1e7nA']) {
    const a = js(id), b = nrn(id); let na = 0, nb = 0, first = null, low = 0, m = 0;
    for (let i = 0; i < a.t.length; i++) { const x = a.v[0][i], y = b.v[0][i]; if (x !== x) { na++; if (first == null) first = a.t[i]; } else if (x < low) low = x; if (y !== y) nb++; const d = Math.abs(x - y); if (d > m) m = d; }
    const sa = L.NV.spikeTimes(a.t, a.v[0], -20).length, sb = L.NV.spikeTimes(b.t, b.v[0], -20).length;
    out.push(`| ${id} | ${a.t.length} | ${na} | ${nb} | ${fmt(first)} | ${fmt(low)} | ${fmt(m)} | ${sa} / ${sb} | ${m <= 0.001 && sa === sb ? 'PASS' : 'FAIL'} |`);
  }
  // where the NaN comes from: the h gate's resting value at a very negative voltage
  const r = {}; const rows = [];
  for (const v of [-14000, -14200, -14300, -20000]) { L.NV.hhRates(v, 1, r); rows.push(`| ${v} | ${r.hinf} | ${r.htau} | ${r.minf} | ${r.ninf} |`); }
  out.push('', 'The rate function of this simulator (`NV.hhRates`, sim/hh.js) at very negative voltages:', '', '| V (mV) | hinf | htau | minf | ninf |', '|---|---|---|---|---|', ...rows);
}

// ---- 4. the one- or three-sample soma: where its two end points land in single precision
{
  const f = Math.fround, x = 19.8, r = 6.7964;   // the root sample of cells/MA349-dSAC.CNG.swc
  const mineLo = f(x - r), mineHi = f(x + r), d = f(2 * r), nrnLo = f(f(x) - d / 2), nrnHi = f(f(x) + d / 2);
  out.push('', '## 4. The soma end points of MA349-dSAC (root sample x = 19.8, radius 6.7964)', '',
    '| | low end x | high end x | soma length |', '|---|---|---|---|',
    `| this simulator (sim/swc.js: round(x − r), round(x + r)) | ${mineLo} | ${mineHi} | ${mineHi - mineLo} |`,
    `| numbers rounded to single precision first, then x ∓ diameter/2, then rounded again | ${nrnLo} | ${nrnHi} | ${f(nrnHi - nrnLo)} |`,
    `| relative difference in length | | | ${fmt(Math.abs((mineHi - mineLo) - (nrnHi - nrnLo)) / (nrnHi - nrnLo))} |`);
}
fs.writeFileSync(path.join(OUT, 'diag.md'), out.join('\n') + '\n');
console.log(out.join('\n'));
