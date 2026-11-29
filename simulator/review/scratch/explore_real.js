const L = require('../lib');
const stim = (amp, delay, dur) => ({ sec: 0, x: 0.5, delay, dur, amp });
function twin(c) {
  const a = L.resolve(c), built = L.build(a), sites = L.sitesOf(a, built.morph);
  const ra = L.runSim(a, built, sites), rb = L.runSim(L.resolve(Object.assign({}, c, { vInit: -65 + 1e-9 })), built, sites);
  let m = 0; for (let q = 0; q < ra.v.length; q++) for (let i = 0; i < ra.t.length; i++) { const d = Math.abs(ra.v[q][i] - rb.v[q][i]); if (d > m) m = d; }
  return { m, spikes: ra.v.map(v => L.NV.spikeTimes(ra.t, v, -20).length).join(' ') };
}
for (const file of ['cells/cnic_001.CNG.swc', 'cells/c91662.CNG.swc'])
  for (const T of [6.3, 16.3, 20, 25])
    for (const amp of [0.6, 1, 1.5, 2]) {
      const r = twin({ id: 'x', file, celsius: T, stims: [stim(amp, 10, 1e9)], tstop: 300 });
      console.log(file.slice(6, 14), T, amp, r.m.toExponential(1), r.spikes);
    }
