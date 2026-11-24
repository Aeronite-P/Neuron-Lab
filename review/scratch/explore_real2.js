const L = require('../lib');
const stim = (amp, delay, dur) => ({ sec: 0, x: 0.5, delay, dur, amp });
const file = process.argv[2];
const base = L.resolve({ id: 'x', file, stims: [] }), built = L.build(base), sites = L.sitesOf(base, built.morph);
function twin(c) {
  const ra = L.runSim(L.resolve(c), built, sites), rb = L.runSim(L.resolve(Object.assign({}, c, { vInit: -65 + 1e-9 })), built, sites);
  let m = 0; for (let q = 0; q < ra.v.length; q++) for (let i = 0; i < ra.t.length; i++) { const d = Math.abs(ra.v[q][i] - rb.v[q][i]); if (d > m) m = d; }
  return { m, spikes: ra.v.map(v => L.NV.spikeTimes(ra.t, v, -20).length).slice(0, 5).join(' ') };
}
for (const T of [17, 18, 19, 20, 21, 22, 23])
  for (let k = 10; k <= 20; k++) {
    const amp = k / 10, r = twin({ id: 'x', file, celsius: T, stims: [stim(amp, 10, 1e9)], tstop: 300 });
    if (r.m > 1e-7) console.log('HOT', file.slice(6, 14), T, amp, r.m.toExponential(1), r.spikes);
  }
console.log('done', file);
