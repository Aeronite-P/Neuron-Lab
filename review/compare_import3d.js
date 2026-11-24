// Compares this simulator (reading each SWC file itself) with NEURON reading the same file through its
// own importer, Import3D. Writes out/import3d_results.json and out/import3d_table.md.
//   Run:  node review/compare_import3d.js     (after run_js.js and import3d_cases.py)
const L = require('./lib'), { fs, path, OUT } = L;
// every case that asked for NEURON's importer, including those the screen kept away from NEURON
const { cases: allCases } = require('./cases');
const screen = JSON.parse(fs.readFileSync(path.join(OUT, 'screen.json'), 'utf8'));
const todo = allCases.filter(c => c.import3d).map(c => ({ id: c.id }));
const jsIndex = JSON.parse(fs.readFileSync(path.join(OUT, 'js', 'index.json'), 'utf8'));
const fmt = (x) => (x == null ? 'n/a' : x === 0 ? '0' : (Math.abs(x) >= 0.001 && Math.abs(x) < 1e5) ? String(Number(x.toPrecision(3))) : x.toExponential(1));
const rel = (a, b) => (Math.max(Math.abs(a), Math.abs(b)) > 0 ? Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b)) : 0);

const results = [], out = ['| Case | What | Sections (this / NEURON) | Compartments (this / NEURON) | Sections not matched | Total membrane area: relative difference | Neurite length: relative difference | Sites compared | Spikes (this / NEURON) | max \\|ΔV\\| (mV) | max \\|Δt_spike\\| (ms) | Verdict (Tight marks) |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
for (const c of todo) {
  const j = jsIndex[c.id], f = path.join(OUT, 'import3d', L.safe(c.id) + '.json');
  const n = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { ran: false, output: ['no output file'] };
  const r = { id: c.id, what: j.what, jsError: j.error || null, neuronRan: !!n.ran, neuronOutput: n.output || [], neuronReaderErr: n.readerErr };
  results.push(r);
  if (screen[c.id] && !screen[c.id].ok) {
    r.verdict = 'NOT GIVEN TO NEURON'; r.why = screen[c.id].why;
    out.push(`| ${c.id} | ${j.what} | ${j.error ? 'refused' : j.sections} / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (${screen[c.id].why.slice(0, 2).join('; ')}). This simulator: ${j.error || 'reads it'} |`);
    continue;
  }
  if (j.error || !n.ran) {
    r.verdict = j.error && !n.ran ? 'BOTH REFUSED' : j.error ? 'ONLY THIS SIMULATOR REFUSED' : 'ONLY NEURON FAILED';
    if (n.ran) Object.assign(r, { sectionsNeuron: n.sectionsNeuron, compartmentsNeuron: n.compartmentsNeuron, totalAreaNeuron: n.totalAreaNeuron, neuron: n.neuron });
    out.push(`| ${c.id} | ${j.what} | ${j.error ? 'refused' : j.sections} / ${n.ran ? n.sectionsNeuron : 'failed'} | | | | | | | | | ${r.verdict}. This simulator: ${j.error || 'ran'}. NEURON: ${n.ran ? 'built ' + n.sectionsNeuron + ' sections' : (n.output || []).slice(-2).join(' / ')} |`);
    continue;
  }
  const a = L.readTrace(path.join(OUT, 'js', j.file), j.rows, j.n), b = L.readTrace(path.join(OUT, 'import3d', n.file), n.rows, n.n);
  const sub = { t: a.t, v: n.siteSections.map(id => a.v[id]) };
  const cmp = L.compareRuns(sub, b);
  Object.assign(r, cmp, {
    sectionsThis: n.sectionsThis, sectionsNeuron: n.sectionsNeuron, somaSectionsNeuron: n.somaSectionsNeuron, compartmentsThis: n.compartmentsThis, compartmentsNeuron: n.compartmentsNeuron,
    unmatched: n.unmatchedSections, areaRel: rel(n.totalAreaThis, n.totalAreaNeuron), lengthRel: rel(n.neuriteLengthThis, n.neuriteLengthNeuron),
    totalAreaThis: n.totalAreaThis, totalAreaNeuron: n.totalAreaNeuron, neuriteLengthThis: n.neuriteLengthThis, neuriteLengthNeuron: n.neuriteLengthNeuron,
    somaAreaThis: n.somaAreaThis, somaAreaNeuron: n.somaAreaNeuron, sitesCompared: n.siteSections.length, warnings: j.warnings, neuron: n.neuron
  });
  r.verdict = cmp.error ? 'ERROR' : L.passTight(cmp) ? 'PASS' : 'FAIL';
  const cnt = (x) => (x.length <= 6 ? x.join(' ') : `${x.slice(0, 5).join(' ')} .. (${x.length})`);
  out.push(`| ${c.id} | ${j.what} | ${r.sectionsThis} / ${r.sectionsNeuron} | ${r.compartmentsThis} / ${r.compartmentsNeuron} | ${r.unmatched} | ${fmt(r.areaRel)} | ${fmt(r.lengthRel)} | ${r.sitesCompared} | ${cmp.error ? '' : cnt(cmp.countsA) + ' / ' + cnt(cmp.countsB)} | ${fmt(cmp.maxDV)} | ${fmt(cmp.maxDT)} | ${r.verdict === 'PASS' ? 'PASS' : '**' + r.verdict + '**'} |`);
}
const tally = {}; for (const r of results) tally[r.verdict] = (tally[r.verdict] || 0) + 1;
out.push('', `Tally: ${Object.entries(tally).map(([k, v]) => `${v} ${k}`).join(', ')} (of ${results.length} files).`);
fs.writeFileSync(path.join(OUT, 'import3d_results.json'), JSON.stringify(results, null, 1));
fs.writeFileSync(path.join(OUT, 'import3d_table.md'), out.join('\n') + '\n');
console.log(out.slice(-1)[0]);
for (const r of results) if (r.verdict !== 'PASS') console.log(`  ${r.verdict.padEnd(10)} ${r.id.padEnd(8)} sections ${r.sectionsThis}/${r.sectionsNeuron} comps ${r.compartmentsThis}/${r.compartmentsNeuron} area ${fmt(r.areaRel)} len ${fmt(r.lengthRel)} dV ${fmt(r.maxDV)} dT ${fmt(r.maxDT)} ${r.countsA ? r.countsA.join(' ') + ' / ' + r.countsB.join(' ') : ''} ${r.jsError || ''} ${r.neuronRan ? '' : r.neuronOutput.slice(-2).join(' / ')}`);
