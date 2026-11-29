// Screens every case's SWC text BEFORE anything reaches NEURON (no NEURON is loaded here).
// NEURON 9.0.2 segfaulted on the user's machine when one of its hoc errors was raised during a
// call from Python (Import3D on case S19). So only clean, well-formed files go to NEURON:
//   1. every data line has 7 numeric fields; ids are unique
//   2. every parent id appears earlier in the file than its child, and is smaller than it
//   3. exactly one root (parent -1), and it is of type 1
//   4. no radius <= 0 after the 0.01 um repair (radii below 0.01 are raised to 0.01)
//   5. no zero-length section: no sample that ends a section (a tip, a branch point, or the last
//      sample before a type change) sitting at its parent's position when it is the only sample of
//      that section, and no section the project's reader drops as having no length
//   6. the file loads under the project's reader (sim/swc.js) with no refusal
// A case that fails any rule is removed from out/runs.json (same-compartment runs) and from
// out/import3d_todo.json (NEURON's importer), and listed in out/screen.json with the reason.
//   Run:  node review/screen.js      (after run_js.js)
const L = require('./lib'), { fs, path, OUT, NV } = L;
const index = JSON.parse(fs.readFileSync(path.join(OUT, 'js', 'index.json'), 'utf8'));
const f32 = Math.fround;

function screen(text) {
  const why = [];
  const rows = [];
  String(text).split(/\r?\n/).forEach((line, ln) => {
    const s = line.trim(); if (!s || s[0] === '#') return;
    const f = s.split(/\s+/);
    if (f.length !== 7) { why.push(`line ${ln + 1}: ${f.length} fields, not 7`); return; }
    const v = f.map(Number);
    if (!v.every(Number.isFinite) || !/^[+-]?\d+$/.test(f[0]) || !/^[+-]?\d+$/.test(f[1]) || !/^[+-]?\d+$/.test(f[6])) { why.push(`line ${ln + 1}: not plain numbers (or id, type or parent not an integer)`); return; }
    rows.push({ id: v[0], type: v[1], x: v[2], y: v[3], z: v[4], r: v[5], parent: v[6], line: ln + 1 });
  });
  if (!rows.length) why.push('no data lines');
  const seen = new Map();
  rows.forEach((r, i) => { if (seen.has(r.id)) why.push(`id ${r.id} appears twice`); else seen.set(r.id, i); });
  const roots = rows.filter(r => r.parent === -1);
  if (roots.length !== 1) why.push(`${roots.length} roots (parent -1), not exactly one`);
  else if (roots[0].type !== 1) why.push(`the root is of type ${roots[0].type}, not 1`);
  rows.forEach((r, i) => {
    if (r.parent === -1) return;
    const p = seen.get(r.parent);
    if (p === undefined) why.push(`sample ${r.id}: parent ${r.parent} is not in the file`);
    else if (!(p < i)) why.push(`sample ${r.id}: parent ${r.parent} comes later in the file`);
    if (!(r.parent < r.id)) why.push(`sample ${r.id}: parent id ${r.parent} is not smaller`);
  });
  rows.forEach(r => { const rr = r.r >= 0.01 ? r.r : 0.01; if (!(rr > 0)) why.push(`sample ${r.id}: radius ${r.r} is not positive after the repair`); });
  // zero-length one-sample sections (as NEURON's importer would cut them: a new section starts at a
  // branch, at a type change, and at the soma; the section's first point is a copy of the parent)
  if (!why.length) {
    const kids = new Map(); rows.forEach(r => { if (!kids.has(r.parent)) kids.set(r.parent, []); kids.get(r.parent).push(r); });
    const byId = new Map(rows.map(r => [r.id, r]));
    const same = (a, b) => f32(a.x) === f32(b.x) && f32(a.y) === f32(b.y) && f32(a.z) === f32(b.z);
    for (const r of rows) {
      if (r.parent === -1) continue;
      const p = byId.get(r.parent), ks = kids.get(r.id) || [], pk = kids.get(p.id) || [];
      const startsSection = pk.length > 1 || p.type !== r.type || p.type === 1;
      const endsSection = ks.length !== 1 || ks[0].type !== r.type;
      if (startsSection && endsSection && same(r, p)) why.push(`sample ${r.id}: a one-sample section of zero length (it sits on its parent ${p.id})`);
    }
  }
  // the project's reader
  try {
    const m = NV.loadSWC(text);
    for (const w of m.warnings) if (/no length/.test(w)) why.push(`the project's reader: ${w}`);
  } catch (e) { why.push(`the project's reader refuses it: ${e.message}`); }
  return why;
}

const result = {}, skip = new Set();
for (const id in index) {
  const file = path.join(OUT, 'swc', L.safe(id) + '.swc');
  const why = fs.existsSync(file) ? screen(fs.readFileSync(file, 'utf8')) : ['no SWC text was written for this case'];
  result[id] = { ok: why.length === 0, why };
  if (why.length) skip.add(id);
}
const runsFile = path.join(OUT, 'runs.json'), todoFile = path.join(OUT, 'import3d_todo.json');
const runs = JSON.parse(fs.readFileSync(runsFile, 'utf8')), todo = JSON.parse(fs.readFileSync(todoFile, 'utf8'));
const before = [runs.runs.length, todo.length];
runs.runs = runs.runs.filter(r => !skip.has(r.id));
const todo2 = todo.filter(c => !skip.has(c.id));
fs.writeFileSync(runsFile, JSON.stringify(runs, null, 1));
fs.writeFileSync(todoFile, JSON.stringify(todo2, null, 1));
fs.writeFileSync(path.join(OUT, 'screen.json'), JSON.stringify(result, null, 1));
console.log(`screen: ${Object.keys(result).length} cases screened, ${skip.size} not given to NEURON; same-compartment runs ${before[0]} -> ${runs.runs.length}, importer cases ${before[1]} -> ${todo2.length}`);
for (const id of skip) console.log(`  ${id}: ${result[id].why.slice(0, 2).join('; ')}`);
