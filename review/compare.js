// Compares this simulator's traces with NEURON's for every review case, using the measures and the
// Tight threshold of VALIDATION_PLAN.md (0.001 mV, equal spike counts, 0.001 ms; not changed).
// Writes out/results.json and out/table.md.     Run:  node review/compare.js
const L = require('./lib'), { fs, path, OUT } = L;

const jsIndex = JSON.parse(fs.readFileSync(path.join(OUT, 'js', 'index.json'), 'utf8'));
const nFile = path.join(OUT, 'neuron', 'index.json');
const nIndex = fs.existsSync(nFile) ? JSON.parse(fs.readFileSync(nFile, 'utf8')) : { runs: {} };
const screenFile = path.join(OUT, 'screen.json'), screen = fs.existsSync(screenFile) ? JSON.parse(fs.readFileSync(screenFile, 'utf8')) : {};
const fmt = (x) => (x == null ? 'n/a' : x === 0 ? '0' : (Math.abs(x) >= 0.001 && Math.abs(x) < 1e5) ? String(Number(x.toPrecision(3))) : x.toExponential(1));
const counts = (a) => (a.length <= 8 ? a.join(' ') : `${a.slice(0, 6).join(' ')} .. (${a.length} sites, ${Math.min(...a)} to ${Math.max(...a)})`);

const results = [];
for (const id in jsIndex) {
  const j = jsIndex[id], n = nIndex.runs[id], r = { id, group: j.group, what: j.what, sweep: j.sweep, expectError: j.expectError };
  results.push(r);
  if (j.error) { r.verdict = 'REFUSED (this simulator)'; r.error = j.error; continue; }
  if (screen[id] && !screen[id].ok) { r.verdict = 'NOT GIVEN TO NEURON'; r.error = 'could crash it: ' + screen[id].why.slice(0, 2).join('; '); continue; }
  r.warnings = j.warnings; r.sections = j.sections; r.compartments = j.compartments; if (j.twinGrowth != null) r.twinGrowth = j.twinGrowth;
  if (!n) { r.verdict = 'NOT RUN IN NEURON'; continue; }
  if (n.error) { r.verdict = 'ERROR (NEURON)'; r.error = n.error; continue; }
  const a = L.readTrace(path.join(OUT, 'js', j.file), j.rows, j.n), b = L.readTrace(path.join(OUT, 'neuron', n.file), n.rows, n.n);
  const c = L.compareRuns(a, b);
  Object.assign(r, c, { geometry: n.geometry, dtKept: n.dtKept });
  if (c.error) { r.verdict = 'ERROR (compare)'; continue; }
  r.verdict = L.passTight(c) ? 'PASS' : 'FAIL';
}
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));

// ---- table: sweeps folded into one row each
const rows = [], sweeps = new Map();
for (const r of results) {
  if (r.sweep) { if (!sweeps.has(r.sweep)) { sweeps.set(r.sweep, []); rows.push({ sweep: r.sweep }); } sweeps.get(r.sweep).push(r); }
  else rows.push(r);
}
const out = ['| Case | What | Spikes per site (this / NEURON) | max \\|ΔV\\| (mV) | max \\|Δt_spike\\| (ms) | Verdict (Tight) |', '|---|---|---|---|---|---|'];
let worstPass = { maxDV: 0, maxDT: 0 };
for (const row of rows) {
  if (row.sweep) {
    const rs = sweeps.get(row.sweep), fail = rs.filter(r => r.verdict !== 'PASS'), ok = rs.filter(r => r.verdict === 'PASS');
    const mx = (list, k) => list.reduce((m, r) => Math.max(m, r[k] || 0), 0);
    const spk = (list) => `${list.reduce((s, r) => s + (r.countsA || []).reduce((a, b) => a + b, 0), 0)} / ${list.reduce((s, r) => s + (r.countsB || []).reduce((a, b) => a + b, 0), 0)} in total`;
    out.push(`| ${row.sweep} (${rs.length} runs) | ${rs[0].what} | ${spk(rs)} | worst ${fmt(mx(rs, 'maxDV'))}; worst among passes ${fmt(mx(ok, 'maxDV'))} | worst ${fmt(mx(rs.filter(r => r.maxDT != null), 'maxDT'))} | ${fail.length ? `**${fail.length} of ${rs.length} FAIL**` : `PASS (all ${rs.length})`} |`);
    for (const r of ok) { worstPass.maxDV = Math.max(worstPass.maxDV, r.maxDV); worstPass.maxDT = Math.max(worstPass.maxDT, r.maxDT); }
    continue;
  }
  const r = row;
  if (r.verdict === 'PASS' || r.verdict === 'FAIL') {
    out.push(`| ${r.id} | ${r.what} | ${counts(r.countsA)} / ${counts(r.countsB)} | ${r.nan ? 'NaN' : fmt(r.maxDV)} | ${fmt(r.maxDT)} | ${r.verdict === 'PASS' ? 'PASS' : '**FAIL**'} |`);
    if (r.verdict === 'PASS') { if (r.maxDV > worstPass.maxDV) { worstPass.maxDV = r.maxDV; worstPass.idV = r.id; } if (r.maxDT > worstPass.maxDT) { worstPass.maxDT = r.maxDT; worstPass.idT = r.id; } }
  } else out.push(`| ${r.id} | ${r.what} | n/a | n/a | n/a | ${r.verdict}: ${r.error || ''} |`);
}
const tally = {}; for (const r of results) tally[r.verdict] = (tally[r.verdict] || 0) + 1;
const geoWorst = results.filter(r => r.geometry).reduce((m, r) => ({ a: Math.max(m.a, r.geometry.areaRel), ri: Math.max(m.ri, r.geometry.riRel), n: m.n + r.geometry.nsegRuleDiff, idA: r.geometry.areaRel > m.a ? r.id : m.idA, idR: r.geometry.riRel > m.ri ? r.id : m.idR }), { a: 0, ri: 0, n: 0 });
out.push('', `Tally: ${Object.entries(tally).map(([k, v]) => `${v} ${k}`).join(', ')} (of ${results.length} runs).`,
  `Worst among the passing runs: max |ΔV| ${fmt(worstPass.maxDV)} mV (${worstPass.idV || 'in a sweep'}), max |Δt_spike| ${fmt(worstPass.maxDT)} ms (${worstPass.idT || 'in a sweep'}).`,
  `Geometry given to NEURON (all runs): largest relative difference in a compartment's area ${fmt(geoWorst.a)} (${geoWorst.idA}), in an axial resistance ${fmt(geoWorst.ri)} (${geoWorst.idR}); sections where NEURON's own d_lambda rule gives another count: ${geoWorst.n}.`);
fs.writeFileSync(path.join(OUT, 'table.md'), out.join('\n') + '\n');
console.log(out.slice(-3).join('\n'));
for (const r of results) if (r.verdict !== 'PASS') console.log(`  ${r.verdict.padEnd(8)} ${r.id.padEnd(14)} dV ${fmt(r.maxDV)} dT ${fmt(r.maxDT)} spikes ${r.countsA ? counts(r.countsA) + ' / ' + counts(r.countsB) : ''} ${r.error || ''}`);
