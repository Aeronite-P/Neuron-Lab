// Runs every review case in this simulator and writes what NEURON needs.
//   out/cells/<id>.json   the cell as sections (3D points, compartment counts, membrane)
//   out/runs.json         every run for review/neuron_run.py
//   out/js/<id>.f64       this simulator's traces (float64 rows: time, then each site)
//   out/js/index.json     shapes of those files, reader warnings, errors
//   out/swc/<id>.swc      the SWC text of each case that NEURON's own importer should also read
//   out/import3d_todo.json
// Run:  node review/run_js.js
const L = require('./lib'), { fs, path, OUT } = L;
const { cases } = require('./cases');

for (const d of ['cells', 'js', 'swc', 'neuron', 'import3d']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const runs = [], index = {}, i3 = [];
const t00 = Date.now();
for (const raw of cases) {
  const c = L.resolve(raw), entry = { id: c.id, group: c.group, what: c.what, sweep: c.sweep || null, expectError: !!c.expectError };
  index[c.id] = entry;
  // every case's SWC text, for review/screen.js (and for NEURON's importer where the case asks for it)
  fs.writeFileSync(path.join(OUT, 'swc', L.safe(c.id) + '.swc'), L.swcText(c).replace(/\r/g, '') + '\n');
  let built;
  try { built = L.build(c); }
  catch (e) {
    entry.error = String(e.message || e);
    if (c.import3d) i3.push({ id: c.id, swc: `swc/${L.safe(c.id)}.swc`, jsError: entry.error, Ra: c.Ra, cm: c.cm, rule: c.nseg, celsius: c.celsius, dt: c.dt, tstop: c.tstop, vInit: c.vInit, stim: c.stims[0], sections: null });
    continue;
  }
  const { morph, cell } = built, sites = L.sitesOf(c, morph);
  entry.warnings = morph.warnings; entry.somaKind = morph.somaKind; entry.sections = morph.sections.length; entry.nodes = cell.n; entry.compartments = cell.totals.compartments;
  entry.area_um2 = cell.totals.area_um2;
  const t0 = Date.now();
  const r = L.runSim(c, built, sites);
  entry.seconds = (Date.now() - t0) / 1000;
  if (c.twin) {   // the same run started 1e-9 mV higher: how far apart do the two end up? (a measure of sensitivity, this simulator alone)
    const r2 = L.runSim(Object.assign({}, c, { vInit: c.vInit + 1e-9 }), built, sites); let m = 0;
    r.v.forEach((v, q) => { for (let i = 0; i < v.length; i++) { const d = Math.abs(v[i] - r2.v[q][i]); if (d > m) m = d; } });
    entry.twinGrowth = m;
  }
  Object.assign(entry, L.writeTrace(path.join(OUT, 'js', L.safe(c.id) + '.f64'), r), { file: L.safe(c.id) + '.f64', sites });
  const name = L.safe(c.id);
  fs.writeFileSync(path.join(OUT, 'cells', name + '.json'), JSON.stringify(L.exportCell(c, built, name)));
  runs.push(L.exportRun(c, built, sites, name));
  if (c.import3d) {
    i3.push({
      id: c.id, swc: `swc/${L.safe(c.id)}.swc`, Ra: c.Ra, cm: c.cm, rule: c.nseg, celsius: c.celsius, dt: c.dt, tstop: c.tstop, vInit: c.vInit, stim: c.stims[0],
      sections: morph.sections.map(s => ({ id: s.id, type: s.type, parent: s.parent, nseg: cell.sections[s.id].nseg, L: cell.sections[s.id].L, last: s.pts[s.pts.length - 1].slice(0, 3), npts: s.pts.length,
        area: Array.from({ length: cell.sections[s.id].nseg }, (_, k) => cell.area[cell.sections[s.id].first + k]).reduce((a, b) => a + b, 0) }))
    });
  }
}
fs.writeFileSync(path.join(OUT, 'runs.json'), JSON.stringify({ runs }, null, 1));
fs.writeFileSync(path.join(OUT, 'js', 'index.json'), JSON.stringify(index, null, 1));
fs.writeFileSync(path.join(OUT, 'import3d_todo.json'), JSON.stringify(i3, null, 1));
const errs = Object.values(index).filter(e => e.error);
console.log(`run_js: ${cases.length} cases, ${runs.length} run, ${errs.length} refused by the reader or builder, ${i3.length} for NEURON's importer, ${((Date.now() - t00) / 1000).toFixed(1)} s`);
for (const e of errs) console.log(`  ${e.id}: ${e.error}`);
