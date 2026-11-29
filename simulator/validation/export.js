// Writes what NEURON needs, built by this simulator from cases.json:
//   out/cells/<cell>.json   sections as 3D points, compartments per section, membrane settings
//   out/runs.json           every run NEURON should do
// NEURON builds its cells from these files and never re-derives anything from an SWC file,
// so both simulators use the same compartments.   Run:  node validation/export.js
const fs = require('fs'), path = require('path');
const L = require('./lib');

fs.mkdirSync(path.join(L.OUT, 'cells'), { recursive: true });
const cells = new Map(), out = [];
for (const c of L.runs()) {
  if (!c.neuron) continue;
  const cell = L.exportCell(c);
  if (!cells.has(cell.name)) cells.set(cell.name, cell);
  out.push(L.exportRun(c));
}
for (const [name, cell] of cells) fs.writeFileSync(path.join(L.OUT, 'cells', name + '.json'), JSON.stringify(cell));
fs.writeFileSync(path.join(L.OUT, 'runs.json'), JSON.stringify({ cells: [...cells.keys()], runs: out }, null, 1));
console.log(`export: ${cells.size} cells, ${out.length} runs for NEURON`);
for (const [name, cell] of cells) console.log(`  ${name}: ${cell.sections.length} sections, ${cell.sections.reduce((a, s) => a + s.nseg, 0)} compartments`);
