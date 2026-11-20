// Speed check: how long one time step takes as the cell gets bigger.  Run:  node tools/bench.js
// Uses made-up cells (tests/helpers.js), fully active (Hodgkin-Huxley everywhere), dt = 0.025 ms.
// The point is to see that time per step grows in proportion to the number of nodes.
// The figures are measurements on whatever machine runs this; they are not a specification.
const NV = require('../sim');
const { syntheticSWC } = require('../tests/helpers');
const rows = [];
for (const depth of [4, 6, 8, 10, 11]) {
  const cell = NV.buildCell(NV.loadSWC(syntheticSWC({ stems: 4, depth, seed: 1 })), {});
  const sim = new NV.Simulation(cell, { dt: 0.025 });
  sim.addClamp({ node: 0, delay: 1, dur: 1, amp: 2 });
  for (let s = 0; s < 200; s++) sim.step();                 // warm up the JavaScript engine
  const steps = Math.max(200, Math.round(4e6 / cell.n));
  const t0 = process.hrtime.bigint();
  for (let s = 0; s < steps; s++) sim.step();
  const us = Number(process.hrtime.bigint() - t0) / 1e3 / steps;
  rows.push({ nodes: cell.n, 'µs per step': +us.toFixed(1), 'ns per node per step': +(us * 1e3 / cell.n).toFixed(1), 'ms of cell time per s of real time': +(0.025 / (us * 1e-6)).toFixed(0) });
}
console.table(rows);
