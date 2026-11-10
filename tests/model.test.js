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
  // Night 2 (T1-05): both axons use Ri 70; the race readout and Math say "about 14x"
  const myR = M.myelinated({ nInternodes: 10, T: 18.5 }); const rMy = M.runCable(myR, { dt: 0.002, tEnd: 0.9, rec: 0.004, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
  const unR = M.unmyelinated({ diam_um: 10, length_um: myR.x_um[myR.n - 1] + 0.5, dx_um: 50, T: 18.5 }); const rUn = M.runCable(unR, { dt: 0.01, tEnd: 6, rec: 0.02, injDur: 0.3, injAmp: 40 * unR.area[0] * 1000, injAt: 0.05 });
  const ratio = rUn.tSpike[unR.n - 1] / rMy.tSpike[myR.nodeIdx[myR.nodeIdx.length - 1]];
  check('race: same Ri (70) on both axons, arrival ratio about 14x', unR.opt.Ri === 70 && myR.opt.Ri === 70 && ratio > 13 && ratio < 15, ratio.toFixed(1) + 'x');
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
  // Night 2 (T1-13): the scenario uses a partial block, f 0.5
  check('partial 4-AP (half the Kv1 channels) still rescues at model 30.5 and 32 °C', conducts(30.5, 0.5) && conducts(32, 0.5));
  const healthyOk = [28, 30, 32].every(T => { const my = M.myelinated({ T }); const r = M.runCable(my, { dt: 0.001, tEnd: 2.5, injDur: 0.05, injAmp: 0.02, injAt: 0.05 }); return !isNaN(r.tSpike[my.nodeIdx[11]]); });
  check('a healthy fiber conducts across the whole temperature range', healthyOk);
}

// 10. Explore scenario physics
function pulseRun(c, pulses, tEnd, hold) {
  const I = new Float64Array(1); const peaks = []; let up = false, pk = -100, wTot = 0;
  for (let t = 0; t < tEnd; t += 0.01) {
    I[0] = (hold || 0); for (const p of pulses) if (t >= p[0] && t < p[0] + p[1]) I[0] += p[2];
    c.step(0.01, I);
    if (c.V[0] > 0 && !up) { up = true; pk = c.V[0]; }
    if (up) { pk = Math.max(pk, c.V[0]); if (c.V[0] < -30) { peaks.push(pk); up = false; } }
    if (c.V[0] > -20) wTot += 0.01;
  }
  return { peaks, wTot };
}
{
  const short = pulseRun(M.single(), [[0.5, 0.5, 20], [5.5, 0.5, 80]], 30).peaks.length;
  const med = pulseRun(M.single(), [[0.5, 0.5, 20], [10.5, 0.5, 20]], 35).peaks.length;
  const medStrong = pulseRun(M.single(), [[0.5, 0.5, 20], [10.5, 0.5, 80]], 35);
  const long = pulseRun(M.single(), [[0.5, 0.5, 20], [20.5, 0.5, 20]], 45).peaks.length;
  check('refractory: 5 ms gap, even a strong second push fails', short === 1);
  check('refractory: 10 ms gap, normal second push fails', med === 1);
  check('refractory: 10 ms gap, strong second push gives a smaller spike', medStrong.peaks.length === 2 && medStrong.peaks[1] < medStrong.peaks[0], medStrong.peaks.map(x => x.toFixed(0)).join(','));
  check('refractory: 20 ms gap, second spike works', long === 2);
  // Night 2 (T1-07): "almost no push works": the 5 ms gap needs about 30x the normal 20 uA/cm2 push
  const at5 = (amp) => pulseRun(M.single(), [[0.5, 0.5, 20], [5.5, 0.5, amp]], 30).peaks.length;
  check('refractory: 5 ms gap fires only with about 30x the normal push (~560 uA/cm2)', at5(500) === 1 && at5(640) === 2, '500 -> ' + at5(500) + ', 640 -> ' + at5(640));
  check('refractory: 3 ms gap, nothing up to 6000 uA/cm2 fires', pulseRun(M.single(), [[0.5, 0.5, 20], [3.5, 0.5, 6000]], 30).peaks.length === 1);
}
{
  const c = M.single(); c.fTTX = 1;
  check('TTX: no spike', pulseRun(c, [[1, 0.5, 20]], 30).peaks.length === 0);
  const base = pulseRun(M.single(), [[1, 0.5, 20]], 30).wTot;
  const teaCell = () => { const t = M.single(); t.fTEA = 0.75; const I = new Float64Array([-4.4 * 0.75]); for (let k = 0; k < 4000; k++) t.step(0.02, I); return t; };
  const hold = -4.4 * 0.75, t = teaCell();
  check('TEA: holding current keeps rest at -65 mV', near(t.V[0], -65, 0.3), t.V[0].toFixed(2) + ' mV');
  const r = pulseRun(t, [[1, 0.5, 20]], 60, hold);
  check('TEA: one spike, clearly wider (narrated 1.7 -> 2.7 ms)', r.peaks.length === 1 && r.wTot > 1.45 * base && near(r.wTot, 2.7, 0.15), r.wTot.toFixed(2) + ' vs ' + base.toFixed(2) + ' ms');
  const r1 = pulseRun(teaCell(), [[1, 0.5, 20]], 300, hold);
  const r3 = pulseRun(teaCell(), [[1, 0.5, 20], [101, 0.5, 20], [201, 0.5, 20]], 400, hold);
  check('TEA: exactly one spike per push, none on its own', r1.peaks.length === 1 && r3.peaks.length === 3, r1.peaks.length + ' in 300 ms after one push; ' + r3.peaks.length + ' for three pushes');
  const fast = M.single(); fast.lido = 0.3; const slow = M.single(); slow.lido = 0.3;
  const pf = [], ps = []; for (let k = 0; k < 6; k++) { pf.push([1 + k * 25, 0.5, 20]); ps.push([1 + k * 150, 0.5, 20]); }
  const nf = pulseRun(fast, pf, 170).peaks.length, ns = pulseRun(slow, ps, 920).peaks.length;
  check('lidocaine is use-dependent: fast trains are blocked more than slow ones', nf < ns && ns >= 5, 'fast ' + nf + '/6, slow ' + ns + '/6');
}
{
  function kRun(mult) { const EK = -77 + M.rtf(6.3) * Math.log(mult); const EL = -54.387 + 0.3 * (EK + 77); const c = M.single({ EK, EL }); return { rest: c.V[0], r: pulseRun(c, [[1, 0.5, 20]], 30) }; }
  const n = kRun(1), h3 = kRun(3);
  check('hyperkalemia: 3x outside K+ depolarizes rest', h3.rest > n.rest + 10, h3.rest.toFixed(1) + ' mV');
  check('hyperkalemia: 3x outside K+ cannot fire', h3.r.peaks.length === 0);
  // with no push (Night 2, T1-02): 1.5x fires full spikes on its own, 2x small ones, 3x settles
  function own(mult) { const EK = -77 + M.rtf(6.3) * Math.log(mult); const EL = -54.387 + 0.3 * (EK + 77); const r = pulseRun(M.single({ EK, EL }), [], 600); return { n: r.peaks.length, pk: Math.max(-100, ...r.peaks) }; }
  const o15 = own(1.5), o2 = own(2), o3 = own(3);
  check('hyperkalemia: 1.5x fires full spikes on its own (about 50 Hz)', o15.n > 20 && o15.n < 40 && o15.pk > 25, o15.n + ' spikes in 600 ms, peak ' + o15.pk.toFixed(0) + ' mV');
  check('hyperkalemia: 2x fires small spikes on its own (about 75 Hz)', o2.n > 35 && o2.n < 55 && o2.pk < 25, o2.n + ' spikes in 600 ms, peak ' + o2.pk.toFixed(0) + ' mV');
  check('hyperkalemia: 3x is silent with no push', o3.n === 0);
}
{
  function trial(events) { const c = M.dendriteChain(); const I = new Float64Array(c.n); let fired = false, maxS = -100;
    for (let t = 0; t < 45; t += 0.01) { for (const e of events) if (Math.abs(t - e[0]) < 0.005) { if (e[1] === 'E') c.gE[e[2]] += c.gEunit; else c.gI[e[2]] += c.gIunit; }
      c.step(0.01, I); if (c.V[c.aisIdx] > 0) fired = true; maxS = Math.max(maxS, c.V[c.somaIdx]); }
    return { fired, maxS }; }
  check('dendrite: one input does not fire', !trial([[2, 'E', 2]]).fired);
  check('dendrite: two inputs 1 ms apart fire', trial([[2, 'E', 2], [3, 'E', 3]]).fired);
  check('dendrite: two inputs 15 ms apart do not fire', !trial([[2, 'E', 2], [17, 'E', 3]]).fired);
  check('dendrite: inhibition on the path stops the pair', !trial([[1.5, 'I', 16], [2, 'E', 2], [3, 'E', 3]]).fired);
  const io = trial([[2, 'I', 16]]);
  check('dendrite: inhibition alone barely moves the soma voltage (shunting)', Math.abs(io.maxS + 65) < 0.5, (io.maxS + 65).toFixed(2) + ' mV');
}
{
  const my = M.myelinated({}); const rm = M.runCable(my, { dt: 0.002, tEnd: 1.2, rec: 0.01, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
  const un = M.unmyelinated({ diam_um: 10, length_um: my.x_um[my.n - 1] + 0.5, dx_um: 50 }); M.runCable(un, { dt: 0.01, tEnd: 6, rec: 0.05, injDur: 0.3, injAmp: 40 * un.area[0] * 1000, injAt: 0.05 });
  const a = my.atp(1), b = un.atp(1);
  check('energy: unmyelinated costs far more ATP for the same distance', b > 10 * a, (b / a).toFixed(0) + 'x');
}
{
  const rnd = M.mulberry32(7); let fired = 0;
  for (let k = 0; k < 24; k++) { const c = M.single(); M.enableStochastic(c, 30000, 9000, rnd); const I = new Float64Array(1); let f = false;
    for (let t = 0; t < 20; t += 0.01) { I[0] = (t >= 1 && t < 2) ? 7.0 : 0; c.step(0.01, I); if (c.V[0] > 0) f = true; } if (f) fired++; }
  check('random channels: the same near-threshold push sometimes fires, sometimes not', fired > 3 && fired < 21, fired + '/24');
}

{
  // binom: exact Poisson draw for rare events (Night 2, T1-01); the clamped normal gave 0.37 here
  const rnd = M.mulberry32(3); let sum = 0; for (let i = 0; i < 20000; i++) sum += M.binom(300, 0.001, rnd);
  check('binom: rare-event mean for n=300, p=0.001 is 0.27-0.33', sum / 20000 > 0.27 && sum / 20000 < 0.33, (sum / 20000).toFixed(3));
  // the noise scenario push (explore.js S.noise, narration "about half the time")
  const r2 = M.mulberry32(5); let fired = 0;
  for (let k = 0; k < 150; k++) { const c = M.single(); M.enableStochastic(c, 30000, 9000, r2); const I = new Float64Array(1); let f = false;
    for (let t = 0; t < 20; t += 0.01) { I[0] = (t >= 1 && t < 2) ? 6.9 : 0; c.step(0.01, I); if (c.V[0] > 0) f = true; } if (f) fired++; }
  check('random channels: a 1 ms 6.9 µA/cm² push fires about half the time', fired / 150 > 0.35 && fired / 150 < 0.65, fired + '/150');
}

// Audit fixes (Nov 2026): numbers the narration now quotes
{
  // travel stage: the spike starts in the far end of the AIS and spreads both ways
  const cab = M.myelinated({ nInternodes: 10, T: 18.5, head: {} });
  const aisD = cab.headIdx.ais[cab.headIdx.ais.length - 1];
  const r = M.runCable(cab, { dt: 0.002, tEnd: 3, rec: 0.004, injDur: 0.1, injAmp: 0.02, injAt: 0.05, inj: aisD, recNodes: true });
  const tA = r.tSpike[aisD], tS = r.tSpike[0], t0 = r.tSpike[cab.nodeIdx[0]], tL = r.tSpike[cab.nodeIdx[10]];
  check('travel: spike starts in the distal AIS', tA <= tS && tA <= t0, `AIS ${tA.toFixed(3)} soma ${tS.toFixed(3)} node0 ${t0.toFixed(3)} ms`);
  check('travel: spike spreads back into the soma', tS > 0 && !isNaN(tS));
  const v = M.velocity(cab, r.tSpike, cab.nodeIdx[1], cab.nodeIdx[9]);
  check('travel: about 30 m/s (narrated)', v > 24 && v < 36, v.toFixed(1) + ' m/s');
  const fi = Math.round(tL / 0.004);
  const lit = cab.nodeIdx.filter(j => r.frames[fi][j] > -12.5).length;   // above half the spike height
  check('travel: all 11 nodes depolarized at once (narrated)', lit === 11, lit + '/11');
  check('travel: node Na⁺ current recorded', r.nodeINa.length === r.frames.length);
  // recovery: by the end of the run every node is back near rest
  check('travel: axon recovers by 3 ms', cab.nodeIdx.every(j => r.frames[r.frames.length - 1][j] < -60));
}
{
  // stronger input: one spike only between ~2.3 and ~6 µA/cm², repetitive above ~6.3
  const count = (I) => { const c = M.single(); const a = new Float64Array(1); let n = 0, up = false; for (let t = 0; t < 200; t += 0.01) { a[0] = I; c.step(0.01, a); if (!up && c.V[0] > 0) { up = true; n++; } if (up && c.V[0] < -30) up = false; } return n; };
  check('rate: 4 µA/cm² gives one spike then nothing', count(4) === 1, count(4) + ' spikes');
  check('rate: 6.5 µA/cm² fires repeatedly', count(6.5) > 5, count(6.5) + ' spikes in 200 ms');
}
{
  // rise and fall rates quoted in the narration (~300 and ~70 mV/ms)
  let up = 0, dn = 0; for (let i = 1; i < tr.t.length; i++) { const d = (tr.V[i] - tr.V[i - 1]) / (tr.t[i] - tr.t[i - 1]); up = Math.max(up, d); dn = Math.min(dn, d); }
  check('rising: max dV/dt about 300 mV/ms', up > 240 && up < 360, up.toFixed(0));
  check('falling: max fall about 70 mV/ms', -dn > 55 && -dn < 85, (-dn).toFixed(0));
}
{
  // stage 5 Math: Na⁺ efflux/influx (Ussing) = exp((V − E_Na)·F/RT), E_Na +50 mV at 6.3 °C;
  // tour.js updateCrossings draws outward Na⁺ at this ratio of the inward events
  const us = (V) => Math.exp((V - M.HH.ENa) / M.rtf(6.3));
  check('peak: Na⁺ outward flux about two-thirds of inward at +40 mV (narrated)', us(40) > 0.6 && us(40) < 0.72, us(40).toFixed(3));
  check('peak: Na⁺ outward flux under 1% of inward at rest (narrated)', us(tr.rest.V) < 0.01, us(tr.rest.V).toFixed(4));
}

// T1-16 (audit #46): every number the tour's Math panels quote, pinned to the
// tour trace (amp 8, the one js/tour.js plays) and the scenario cables.
// Tolerances are the ones the Night 2 science reviews measured.
{
  const iT = Math.round(ev.threshold / tr.dtRec), iP = Math.round(ev.peak / tr.dtRec);
  // stage 3: "turns inward at about −57 mV"; "open fraction (m³) only about 0.1–0.2%"
  check('threshold: net ionic current turns inward at about −57 mV (narrated)', near(ev.Vthreshold, -57, 1), ev.Vthreshold.toFixed(1) + ' mV');
  const m3 = Math.pow(tr.m[iT], 3);
  check('threshold: m³ is about 0.1–0.2% (narrated)', m3 >= 0.001 && m3 <= 0.002, (m3 * 100).toFixed(3) + '%');
  // stage 4: "at most about a quarter of the Na⁺ channels conduct at the same moment"
  let mx = 0; for (let i = 0; i < tr.t.length; i++) mx = Math.max(mx, Math.pow(tr.m[i], 3) * tr.h[i]);
  check('rising: at most about a quarter of Na⁺ channels conduct (max m³h ≤ 0.27) (narrated)', mx <= 0.27 && mx > 0.2, mx.toFixed(3));
  // stage 6: "about 88% of the Na⁺ enters after the voltage peak"; "about 13× the minimum Na⁺ charge"
  let qBefore = 0, qAfter = 0;
  for (let i = 0; i < tr.t.length; i++) { const q = -tr.INa[i] * tr.dtRec; if (i < iP) qBefore += q; else qAfter += q; }
  const frac = qAfter / (qBefore + qAfter);
  check('falling: about 88% of the Na⁺ enters after the peak (narrated)', near(frac, 0.88, 0.03), (frac * 100).toFixed(1) + '%');
  const qMin = 1 * (ev.Vpeak - tr.rest.V);   // C·ΔV, nC/cm² (1 µF/cm² × mV)
  const over = (qBefore + qAfter) / qMin;
  check('falling: Na⁺ charge about 13× the minimum C·ΔV (narrated)', over >= 13 && over <= 14, over.toFixed(2) + 'x');
  // stages 5 and 8: τh at rest ≈ 8.5 ms (narrated 7.5–8.5), τh near the peak ≈ 1 ms ("about 1–8 ms")
  const tauH = (V) => { const r = M.rates(V); return 1 / (r.ah + r.bh) / M.phiOf(6.3); };
  check('recovery: τh at rest 8–9 ms (narrated)', tauH(tr.rest.V) >= 8 && tauH(tr.rest.V) <= 9, tauH(tr.rest.V).toFixed(2) + ' ms');
  check('peak: τh at +40 mV about 1 ms (narrated)', near(tauH(40), 1, 0.15), tauH(40).toFixed(2) + ' ms');
  // stage 8: "h returns to 90% of its resting value about 12 ms after the input began"
  check('recovery: h back to 90% of rest about 12 ms after the input began (narrated)', near(ev.hRecovered - ev.stim, 12, 1), (ev.hRecovered - ev.stim).toFixed(2) + ' ms');
}
{
  // stage 8: absolute refractory period 3–4 ms, relative until about 15 ms (0.5 ms pushes, first push 20 µA/cm²)
  const second = (gap, amp) => pulseRun(M.single(), [[0.5, 0.5, 20], [0.5 + gap, 0.5, amp]], gap + 25).peaks.length === 2;
  check('refractory: ARP — at a 3 ms gap nothing up to 5,000 µA/cm² fires (narrated 3–4 ms)', !second(3, 5000));
  let lo = 20, hi = 3000; for (let k = 0; k < 12; k++) { const mid = (lo + hi) / 2; if (second(5, mid)) hi = mid; else lo = mid; }
  check('refractory: at a 5 ms gap the minimum second push is 500–650 µA/cm²', hi >= 500 && hi <= 650, hi.toFixed(0) + ' µA/cm²');
  check('refractory: RRP ends near 15 ms — a normal push fails at 14 ms and fires at 15 ms (narrated)', !second(14, 20) && second(15, 20));
}
{
  // stage 9: "each node’s spike lasts about 0.7 ms"; "about 33 µs per internode"
  const cab = M.myelinated({ nInternodes: 10, T: 18.5, head: {} });
  const aisD = cab.headIdx.ais[cab.headIdx.ais.length - 1];
  const r = M.runCable(cab, { dt: 0.002, tEnd: 3, rec: 0.004, injDur: 0.1, injAmp: 0.02, injAt: 0.05, inj: aisD });
  const widths = [1, 3, 5, 7, 9].map(k => { const j = cab.nodeIdx[k]; let pk = -100; for (const f of r.frames) pk = Math.max(pk, f[j]);
    const half = (pk + tr.rest.V) / 2; let w = 0; for (const f of r.frames) if (f[j] > half) w += 0.004; return w; });
  check('travel: each node’s spike lasts about 0.7 ms (half-amplitude width 0.6–0.85 ms) (narrated)', widths.every(w => w > 0.6 && w < 0.85), widths.map(w => w.toFixed(2)).join(', ') + ' ms');
  const d = []; for (let k = 1; k < 9; k++) d.push((r.tSpike[cab.nodeIdx[k + 1]] - r.tSpike[cab.nodeIdx[k]]) * 1000);
  const mean = d.reduce((a, b) => a + b, 0) / d.length;
  check('travel: about 33 µs per internode (mean, nodes 1–9: 30–38 µs) (narrated)', mean > 30 && mean < 38, mean.toFixed(1) + ' µs; ' + d.map(x => x.toFixed(0)).join(' '));
}
{
  // dendrite scenario: "One burst gives about 9 mV at the soma"
  const c = M.dendriteChain(); const I = new Float64Array(c.n); let maxS = -100;
  for (let t = 0; t < 45; t += 0.01) { if (Math.abs(t - 2) < 0.005) c.gE[2] += c.gEunit; c.step(0.01, I); maxS = Math.max(maxS, c.V[c.somaIdx]); }
  check('dendrite: one burst gives about 9 mV at the soma (narrated)', near(maxS - (-65), 9, 1), (maxS + 65).toFixed(2) + ' mV');
}
{
  // HH (1952) Na⁺-entry benchmark: 4.33 pmol/cm² per spike at 18.5 °C (model 4.0–4.7)
  const c = M.single({ T: 18.5 }); const I = new Float64Array(1);
  for (let t = 0; t < 20; t += 0.005) { I[0] = (t >= 1 && t < 1.5) ? 20 : 0; c.step(0.005, I); }
  const pmol = c.QNa[0] * 1e-9 / 96485 * 1e12;   // nC per cm² → pmol per cm²
  check('benchmark: Na⁺ entry per spike 4.0–4.7 pmol/cm² at 18.5 °C (HH 1952: 4.33)', pmol >= 4.0 && pmol <= 4.7, pmol.toFixed(2) + ' pmol/cm²');
}

console.log('\n' + passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
