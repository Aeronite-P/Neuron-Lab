const L = require('../lib'), { COMP20, BALLSTICK, FORK, st } = require('../cases');
function twin(c, eps) {
  const a = L.resolve(c), b = L.resolve(Object.assign({}, c, { vInit: -65 + eps }));
  const built = L.build(a), sites = [{ sec: 0, x: 0.5 }];
  const ra = L.runSim(a, built, sites), rb = L.runSim(b, built, sites);
  let m = 0; for (let i = 0; i < ra.t.length; i++) { const d = Math.abs(ra.v[0][i] - rb.v[0][i]); if (d > m) m = d; }
  return { m, spikes: L.NV.spikeTimes(ra.t, ra.v[0], -20).length };
}
const out = [];
for (const [name, swc] of [['bs', BALLSTICK], ['fork', FORK], ['comp', COMP20]])
  for (const dt of [0.025, 0.05, 0.1])
    for (const T of [14, 16.3, 18, 20, 22, 24, 26.3])
      for (let amp = 0.2; amp <= 2.001; amp += 0.1) {
        const r = twin({ id: 'x', swc, dt, celsius: T, stims: [st(+amp.toFixed(2), 10, 1e9)], tstop: 300 }, 1e-9);
        out.push({ name, dt, T, amp: +amp.toFixed(2), m: r.m, spikes: r.spikes });
      }
out.sort((a, b) => b.m - a.m);
for (const o of out.slice(0, 40)) console.log(JSON.stringify(o));
console.log('count with m > 1e-3:', out.filter(o => o.m > 1e-3).length, 'of', out.length);
