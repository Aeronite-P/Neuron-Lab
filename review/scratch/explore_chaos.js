// exploration only (not part of the review's rerun command)
const L = require('../lib'), { cases, COMP20, BALLSTICK, FORK, st } = require('../cases');
function twin(c, eps) {
  const a = L.resolve(c), b = L.resolve(Object.assign({}, c, { vInit: (c.vInit == null ? -65 : c.vInit) + eps }));
  const built = L.build(a), sites = [{ sec: 0, x: 0.5 }];
  const ra = L.runSim(a, built, sites), rb = L.runSim(b, built, sites);
  let m = 0, last = 0; for (let i = 0; i < ra.t.length; i++) { const d = Math.abs(ra.v[0][i] - rb.v[0][i]); if (d > m) m = d; if (i > ra.t.length * 0.9 && d > last) last = d; }
  return { m, last, spikes: L.NV.spikeTimes(ra.t, ra.v[0], -20).length };
}
const out = [];
for (const [name, swc] of [['comp', COMP20], ['bs', BALLSTICK]])
  for (const dt of [0.025, 0.1, 0.25, 0.5, 1, 2])
    for (const T of [6.3, 20, 30, 37])
      for (const amp of name === 'comp' ? [0.05, 0.1, 0.2, 0.5, 1, 2, 5] : [0.2, 0.5, 1, 2, 5, 10]) {
        const r = twin({ id: 'x', swc, dt, celsius: T, stims: [st(amp, 10, 1e9)], tstop: 400 }, 1e-9);
        out.push({ name, dt, T, amp, m: r.m, last: r.last, spikes: r.spikes });
      }
out.sort((a, b) => b.m - a.m);
for (const o of out.slice(0, 25)) console.log(JSON.stringify(o));
console.log('count with m > 1e-3:', out.filter(o => o.m > 1e-3).length, 'of', out.length);
