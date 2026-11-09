// Model checks. Run with:  node tests/model.test.js
// Every check prints PASS or FAIL. The process exits non-zero if any check fails.
const M = require('../js/model.js');
let fails = 0, passes = 0;
function check(name, ok, detail) {
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  (' + detail + ')' : ''));
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// 1. Rate functions at −65 mV against spec §14
{
  const r = M.rates(-65);
  const want = { am: 0.2236, bm: 4.0, ah: 0.07, bh: 0.0474, an: 0.0582, bn: 0.125 };
  for (const k in want) check('rate ' + k + ' at -65 mV', near(r[k], want[k], 0.0006), r[k].toFixed(4) + ' vs ' + want[k]);
  // removable singularities
  check('alpha_m limit at -40 mV is 1', near(M.rates(-40).am, 1, 1e-6), M.rates(-40).am);
  check('alpha_n limit at -55 mV is 0.1', near(M.rates(-55).an, 0.1, 1e-6), M.rates(-55).an);
}

// 2. Resting state
const c = M.single();
check('rests near -65 mV', near(c.V[0], -65, 0.5), c.V[0].toFixed(2) + ' mV');

// 3. Tour spike: fires, peak about +40, undershoot about -75
const tr = M.tourTrace({ amp: 8 });
const ev = tr.events;
check('suprathreshold input fires', ev.Vpeak > 0, 'peak ' + ev.Vpeak.toFixed(1));
check('peak near +40 mV', ev.Vpeak > 35 && ev.Vpeak < 45, ev.Vpeak.toFixed(1) + ' mV');
check('undershoot near -75 mV', ev.Vmin > -79 && ev.Vmin < -72, ev.Vmin.toFixed(1) + ' mV');
check('threshold found before peak', ev.threshold > ev.stim && ev.threshold < ev.peak, 'threshold at ' + ev.threshold.toFixed(2) + ' ms, ' + ev.Vthreshold.toFixed(1) + ' mV');
check('event order is stim < threshold < rise20 < peak < fall10 < crossRest < trough < hRecovered',
  ev.stim < ev.threshold && ev.threshold < ev.rise20 && ev.rise20 < ev.peak && ev.peak < ev.fall10 &&
  ev.fall10 < ev.crossRest && ev.crossRest < ev.trough && ev.trough < ev.hRecovered);
// half-amplitude width about 2 ms at 6.3 °C
{
  const half = (ev.Vpeak + tr.rest.V) / 2; let t1 = null, t2 = null;
  for (let i = 0; i < tr.t.length; i++) { if (t1 === null && tr.V[i] > half) t1 = tr.t[i]; if (t1 !== null && t2 === null && tr.t[i] > ev.peak && tr.V[i] < half) t2 = tr.t[i]; }
  check('spike width at half amplitude about 1-2.5 ms', t2 - t1 > 1 && t2 - t1 < 2.5, (t2 - t1).toFixed(2) + ' ms');
}
// at the peak, Na activation is high while h is falling and n is rising (the crossing that explains the peak)
{
  const i = Math.round(ev.peak / tr.dtRec);
  check('at peak: h has fallen below its resting value', tr.h[i] < tr.rest.h * 0.6, 'h ' + tr.h[i].toFixed(3));
  check('at peak: n has risen above its resting value', tr.n[i] > tr.rest.n + 0.1, 'n ' + tr.n[i].toFixed(3));
}

// 4. Subthreshold input does not fire (all-or-none)
{
  const sub = M.tourTrace({ amp: 2 });
  check('subthreshold input does not fire', sub.events.Vpeak < -40, 'peak ' + sub.events.Vpeak.toFixed(1));
  const big = M.tourTrace({ amp: 30 });
  check('stronger input gives a spike of the same size (within 3 mV)', Math.abs(big.events.Vpeak - ev.Vpeak) < 3, big.events.Vpeak.toFixed(1) + ' vs ' + ev.Vpeak.toFixed(1));
}

// 5. Rheobase (spec §14: about 2.2 µA/cm²)
{
  function spikes(I, ms) { const s = M.single(), Ia = new Float64Array([I]); let k = 0, up = false; for (let t = 0; t < ms; t += 0.01) { s.step(0.01, Ia); if (s.V[0] > 0 && !up) { k++; up = true; } if (s.V[0] < -20) up = false; } return k; }
  check('2.0 µA/cm² step: no spike', spikes(2.0, 100) === 0);
  check('2.5 µA/cm² step: spikes', spikes(2.5, 100) >= 1);
  check('10 µA/cm² step: repetitive firing', spikes(10, 100) >= 5, spikes(10, 100) + ' spikes in 100 ms');
}

// 6. No NaN or instability at any time step the app uses
{
  let bad = false;
  for (const dt of [0.0025, 0.005, 0.01, 0.025]) {
    const s = M.single(), Ia = new Float64Array(1);
    for (let t = 0; t < 300; t += dt) { Ia[0] = (t % 15) < 1 ? 20 : 0; s.step(dt, Ia); if (!isFinite(s.V[0]) || Math.abs(s.V[0]) > 200) bad = true; }
  }
  check('no NaN or blow-up at dt 0.0025-0.025 ms with repeated stimuli', !bad);
}

// 7. Cable: squid giant axon conduction velocity (HH predicted 18.8 m/s)
{
  const u = M.unmyelinated({ diam_um: 500, length_um: 40000, dx_um: 500, Ri: 35.4, T: 18.5 });
  const r = M.runCable(u, { dt: 0.01, tEnd: 5, injDur: 0.3, injAmp: 40 * u.area[0] * 1000 });
  const v = M.velocity(u, r.tSpike, 20, 60);
  check('squid axon (500 µm) velocity 17-21 m/s', v > 17 && v < 21, v.toFixed(2) + ' m/s');
}

// 8. Myelinated beats unmyelinated of the same diameter
let vMy, vUn;
{
  const u = M.unmyelinated({ diam_um: 10, length_um: 12000, dx_um: 50 });
  let r = M.runCable(u, { dt: 0.01, tEnd: 8, injDur: 0.3, injAmp: 40 * u.area[0] * 1000 });
  vUn = M.velocity(u, r.tSpike, 40, 200);
  const my = M.myelinated({});
  r = M.runCable(my, { dt: 0.001, tEnd: 2.5, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
  vMy = M.velocity(my, r.tSpike, my.nodeIdx[1], my.nodeIdx[11]);
  check('myelinated 10 µm is several times faster than unmyelinated 10 µm', vMy > 4 * vUn, vMy.toFixed(1) + ' vs ' + vUn.toFixed(1) + ' m/s');
}

// 9. Demyelination + temperature (Uhthoff) + 4-AP rescue (spec §14)
{
  function conducts(T, f4) {
    const my = M.myelinated({ T, damage: { 4: 8, 5: 8, 6: 8 } }); my.f4AP = f4 || 0;
    const r = M.runCable(my, { dt: 0.001, tEnd: 2.5, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
    return !isNaN(r.tSpike[my.nodeIdx[11]]);
  }
  check('damaged fiber conducts at model 29 °C (shown as 37 °C)', conducts(29));
  check('the same fiber blocks after warming 1.5 °C (Uhthoff)', !conducts(30.5));
  check('4-AP restores conduction in the blocked fiber', conducts(30.5, 1));
  const healthyOk = [28, 30, 32].every(T => { const my = M.myelinated({ T }); const r = M.runCable(my, { dt: 0.001, tEnd: 2.5, injDur: 0.05, injAmp: 0.02, injAt: 0.05 }); return !isNaN(r.tSpike[my.nodeIdx[11]]); });
  check('a healthy fiber conducts across the whole temperature range', healthyOk);
}

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
