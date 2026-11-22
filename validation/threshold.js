// Finds, for each real cell and each membrane set, the threshold current I_th used to choose the
// stimulus strengths of group R: the smallest current at the soma, to two significant figures,
// for which the soma voltage crosses -20 mV upward at least once (stimulus 10 to 60 ms, run
// 100 ms, 6.3 C, dt 0.025 ms). Search by halving, with this simulator only.
// This picks the stimulus; it is not a comparison with anything.
//   Run:  node validation/threshold.js      -> validation/thresholds.json
const fs = require('fs');
const L = require('./lib'), NV = L.NV;

function fires(c, amp) {
  const { cell } = L.buildCell(c);
  const sim = new NV.Simulation(cell, { dt: c.dt, celsius: c.celsius, vInit: c.vInit });
  sim.addClamp({ node: 0, delay: L.spec.realCells.stim.delay, dur: L.spec.realCells.stim.dur, amp });
  const steps = Math.round(c.tstop / c.dt); let prev = sim.V[0];
  for (let s = 0; s < steps; s++) { sim.step(); const v = sim.V[0]; if (prev < -20 && v >= -20) return true; prev = v; }
  return false;
}
// the two-significant-figure grid: next value above x, and x rounded up onto the grid
const up2 = (x) => { const e = Math.floor(Math.log10(x)) - 1, m = Math.round(x / 10 ** e); return Number(((m + 1) * 10 ** e).toPrecision(2)); };
const ceil2 = (x) => { const e = Math.floor(Math.log10(x)) - 1; return Number((Math.ceil(x / 10 ** e - 1e-9) * 10 ** e).toPrecision(2)); };

const out = {};
for (const rc of L.spec.realCells.cells) {
  out[rc.id] = {};
  for (const membrane of ['setA', 'setB']) {
    const c = L.resolve({ inline: true, cell: rc.cell, membrane });
    let lo = 0, hi = 0.1, runs = 0;
    while (!fires(c, hi)) { runs++; lo = hi; hi *= 2; if (hi > 1000) throw new Error(`${rc.id} ${membrane}: no current up to 1000 nA makes the soma cross -20 mV`); }
    runs++;
    while (lo === 0 ? hi > 1e-6 && fires(c, hi / 2) : false) { runs++; hi /= 2; }
    if (lo === 0) lo = hi / 2;
    while ((hi - lo) / hi > 0.002) { const mid = (lo + hi) / 2; runs++; if (fires(c, mid)) hi = mid; else lo = mid; }
    let g = ceil2(lo); if (g <= lo) g = up2(g);
    while (!fires(c, g)) { runs++; g = up2(g); }
    out[rc.id][membrane] = { I_th_nA: g, bracket_nA: [lo, hi], runsUsed: runs + 1 };
    console.log(`threshold: ${rc.id} ${rc.cell} ${membrane}: I_th = ${g} nA  (does not fire at ${lo.toPrecision(5)}, fires at ${hi.toPrecision(5)})`);
  }
}
fs.writeFileSync(L.THRESH, JSON.stringify(out, null, 1));
