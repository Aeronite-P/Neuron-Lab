/* =============================================================================
   BACKGROUND MODEL: Hodgkin–Huxley membrane and cable
   -----------------------------------------------------------------------------
   This file holds the real physics that drives every visual. Nothing here is
   drawn directly; the scene reads voltages and gate values from it.

   Units (spec §0): mV, ms, µA, µF, mS, cm. Outward current is positive.

   One general "Cable" class handles everything:
     - a single compartment (the membrane close-up in the tour)
     - an unmyelinated axon (a uniform chain)
     - a myelinated axon (active nodes + passive internodes)
     - a small dendrite + soma + axon chain (the dendrite Explore scenario)

   Numerics (spec §4, §14):
     - Gates use exponential Euler, which is unconditionally stable.
     - Voltage uses backward Euler on the axial coupling, with the ionic
       conductances also treated implicitly (linearised). One tridiagonal solve
       per step, so the chain is stable at any of our time steps.

   The file works in the browser (window.NF.model) and in node (require).
   ========================================================================== */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.NF = root.NF || {}; root.NF.model = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Rate functions (HH 1952, modern convention, V_rest = −65 mV), in 1/ms.
  // The two removable singularities are handled by their limits (spec §4).
  // ---------------------------------------------------------------------------
  function vtrap(x, y) {           // x / (1 − exp(−x/y)), safe near x = 0
    if (Math.abs(x / y) < 1e-6) return y * (1 + x / y / 2);
    return x / (1 - Math.exp(-x / y));
  }
  function rates(V, out) {
    out = out || {};
    out.am = 0.1 * vtrap(V + 40, 10);
    out.bm = 4 * Math.exp(-(V + 65) / 18);
    out.ah = 0.07 * Math.exp(-(V + 65) / 20);
    out.bh = 1 / (1 + Math.exp(-(V + 35) / 10));
    out.an = 0.01 * vtrap(V + 55, 10);
    out.bn = 0.125 * Math.exp(-(V + 65) / 80);
    return out;
  }
  function steady(V) {
    const r = rates(V);
    return { m: r.am / (r.am + r.bm), h: r.ah / (r.ah + r.bh), n: r.an / (r.an + r.bn) };
  }
  // Q10 = 3 temperature factor (spec §4)
  function phiOf(T) { return Math.pow(3, (T - 6.3) / 10); }
  // RT/F in mV at temperature T (°C)
  function rtf(T) { return 8.314 * (T + 273.15) / 96485 * 1000; }
  function nernst(cOut, cIn, T, z) { return rtf(T) / (z || 1) * Math.log(cOut / cIn); }

  // Standard HH squid parameters (spec §4)
  const HH = { gNa: 120, gK: 36, gL: 0.3, ENa: 50, EK: -77, EL: -54.387, cm: 1, T: 6.3 };

  // ---------------------------------------------------------------------------
  // Cable: N compartments in a chain. Every per-compartment property is a typed
  // array, so stepping does no allocation.
  // ---------------------------------------------------------------------------
  class Cable {
    constructor(n) {
      this.n = n;
      const F = () => new Float64Array(n);
      this.area = F();            // membrane area (cm²)
      this.cm = F();              // µF/cm²
      this.gNa = F(); this.gK = F(); this.gL = F();   // mS/cm²
      this.gKv1 = F();            // juxtaparanodal Kv1 (4-AP target), mS/cm²
      this.ENa = F(); this.EK = F(); this.EL = F();
      this.gax = new Float64Array(Math.max(0, n - 1)); // mS between j and j+1
      // state
      this.V = F(); this.m = F(); this.h = F(); this.n_ = F(); this.nk1 = F();
      this.D = F();               // lidocaine-bound fraction of Na channels
      // synaptic conductances (absolute mS) and their reversal potentials
      this.gE = F(); this.gI = F(); this.EE = 0; this.EI = -65;
      this.tauE = 2; this.tauI = 6;
      // drugs (fractions blocked, 0..1)
      this.fTTX = 0; this.fTEA = 0; this.f4AP = 0;
      this.lido = 0;              // lidocaine "concentration" 0..1 (relative)
      this.lidoKon = 0.5;         // per ms per unit drug, when channels are open/inactivated
      this.lidoKoff = 0.006;      // per ms (slow unbinding, gives use-dependence)
      this.T = 6.3; this.phi = 1;
      // bookkeeping
      this.t = 0;
      this.QNa = F();             // ∫ I_Na dt per compartment (nC), for the ATP ledger
      this.INa = F(); this.IK = F(); this.Iion = F();  // last currents (µA, absolute)
      // tridiagonal work arrays
      this._a = F(); this._b = F(); this._c = F(); this._d = F(); this._cp = F(); this._dp = F();
      this._r = {};
      this.stoch = null;          // optional stochastic channel state (see enableStochastic)
    }
    setTemperature(T) { this.T = T; this.phi = phiOf(T); }
    // put every compartment at the steady state of voltage V0 (then relax)
    rest(V0) {
      for (let j = 0; j < this.n; j++) {
        const s = steady(V0);
        this.V[j] = V0; this.m[j] = s.m; this.h[j] = s.h; this.n_[j] = s.n; this.nk1[j] = s.n;
        this.D[j] = 0; this.gE[j] = 0; this.gI[j] = 0; this.QNa[j] = 0;
      }
      this.t = 0;
    }
    // Let the system settle to its true resting state (needed when parameters
    // such as E_K change, e.g. hyperkalemia).
    relax(ms, dt) {
      dt = dt || 0.025;
      const steps = Math.round(ms / dt);
      for (let i = 0; i < steps; i++) this.step(dt, null);
      this.t = 0;
      for (let j = 0; j < this.n; j++) this.QNa[j] = 0;
    }

    // One time step. Iinj: optional Float64Array of injected current (µA, absolute)
    step(dt, Iinj) {
      const n = this.n, phi = this.phi, r = this._r;
      const V = this.V, m = this.m, h = this.h, nn = this.n_, nk1 = this.nk1;
      const a = this._a, b = this._b, c = this._c, d = this._d;
      const blockNa = 1 - this.fTTX, blockK = 1 - this.fTEA, block1 = 1 - this.f4AP;
      const st = this.stoch;
      for (let j = 0; j < n; j++) {
        const v = V[j];
        rates(v, r);
        // exponential Euler on each gate
        let s = r.am + r.bm;
        m[j] = r.am / s + (m[j] - r.am / s) * Math.exp(-dt * phi * s);
        s = r.ah + r.bh;
        h[j] = r.ah / s + (h[j] - r.ah / s) * Math.exp(-dt * phi * s);
        s = r.an + r.bn;
        const ninf = r.an / s, e = Math.exp(-dt * phi * s);
        nn[j] = ninf + (nn[j] - ninf) * e;
        nk1[j] = ninf + (nk1[j] - ninf) * Math.exp(-dt * phi * s * 1.6); // Kv1: a bit faster
        // lidocaine: binds open + inactivated channels, unbinds slowly
        if (this.lido > 0) {
          // binds open channels and channels inactivated BEYOND rest, so
          // block builds up with use (spec §10.3: use-dependent block)
          const m3 = m[j] * m[j] * m[j];
          const openOrInact = Math.min(1, m3 * h[j] + Math.max(0, 0.596 - h[j]));
          const kon = this.lidoKon * this.lido * openOrInact * phi, koff = this.lidoKoff * phi;
          const Dinf = kon / (kon + koff + 1e-12);
          this.D[j] = Dinf + (this.D[j] - Dinf) * Math.exp(-dt * (kon + koff));
        }
        // conductances (mS, absolute)
        const A = this.area[j];
        let gna, gk;
        if (st) { gna = st.naOpenFrac(j) * this.gNa[j] * A * blockNa; gk = st.kOpenFrac(j) * this.gK[j] * A * blockK; }
        else {
          gna = this.gNa[j] * A * m[j] * m[j] * m[j] * h[j] * blockNa * (1 - this.D[j]);
          const n2 = nn[j] * nn[j];
          gk = this.gK[j] * A * n2 * n2 * blockK;
        }
        const k2 = nk1[j] * nk1[j];
        const gk1 = this.gKv1[j] * A * k2 * k2 * block1;
        const gl = this.gL[j] * A;
        // synaptic conductances decay exponentially
        this.gE[j] *= Math.exp(-dt / this.tauE);
        this.gI[j] *= Math.exp(-dt / this.tauI);
        const ge = this.gE[j], gi = this.gI[j];
        const G = gna + gk + gk1 + gl + ge + gi;
        const GE = gna * this.ENa[j] + (gk + gk1) * this.EK[j] + gl * this.EL[j] + ge * this.EE + gi * this.EI;
        // store currents at the old voltage (for display / ATP)
        this.INa[j] = gna * (v - this.ENa[j]);
        this.IK[j] = (gk + gk1) * (v - this.EK[j]);
        this.Iion[j] = G * v - GE;
        this.QNa[j] += -this.INa[j] * dt * 1e-3 * 1e3; // µA·ms = nC
        const C = this.cm[j] * A / dt;
        const gl_ = j > 0 ? this.gax[j - 1] : 0, gr_ = j < n - 1 ? this.gax[j] : 0;
        a[j] = -gl_; c[j] = -gr_;
        b[j] = C + G + gl_ + gr_;
        d[j] = C * v + GE + (Iinj ? Iinj[j] : 0);
      }
      if (st) st.advance(this, dt);
      // Thomas algorithm (tridiagonal solve)
      const cp = this._cp, dp = this._dp;
      cp[0] = c[0] / b[0]; dp[0] = d[0] / b[0];
      for (let j = 1; j < n; j++) {
        const den = b[j] - a[j] * cp[j - 1];
        cp[j] = c[j] / den; dp[j] = (d[j] - a[j] * dp[j - 1]) / den;
      }
      V[n - 1] = dp[n - 1];
      for (let j = n - 2; j >= 0; j--) V[j] = dp[j] - cp[j] * V[j + 1];
      this.t += dt;
    }
    // ATP needed to pump back the Na⁺ that entered compartment range [j0, j1)
    atp(j0, j1) {
      let q = 0;
      for (let j = j0 || 0; j < (j1 == null ? this.n : j1); j++) q += Math.max(0, this.QNa[j]);
      return q * 1e-9 / 1.602e-19 / 3; // nC → C → ions → ATP (3 Na⁺ per ATP)
    }
  }

  // ---------------------------------------------------------------------------
  // Builders
  // ---------------------------------------------------------------------------
  function fillHH(cab, j, p) {
    p = p || HH;
    cab.cm[j] = p.cm; cab.gNa[j] = p.gNa; cab.gK[j] = p.gK; cab.gL[j] = p.gL;
    cab.ENa[j] = p.ENa; cab.EK[j] = p.EK; cab.EL[j] = p.EL;
  }
  // Choose each compartment's leak reversal so that the net current is exactly
  // zero at V0. Then every compartment rests at V0 (no spontaneous firing from
  // an unbalanced end).
  function balanceRest(cab, V0) {
    const s = steady(V0);
    for (let j = 0; j < cab.n; j++) {
      const iNa = cab.gNa[j] * s.m * s.m * s.m * s.h * (V0 - cab.ENa[j]);
      const iK = (cab.gK[j] + cab.gKv1[j]) * Math.pow(s.n, 4) * (V0 - cab.EK[j]);
      if (cab.gL[j] > 0) cab.EL[j] = V0 + (iNa + iK) / cab.gL[j];
    }
  }
  // A single 1 cm² patch: currents are then directly in µA/cm².
  function single(params) {
    const p = Object.assign({}, HH, params || {});
    const c = new Cable(1);
    c.area[0] = 1; fillHH(c, 0, p);
    c.setTemperature(p.T);
    c.rest(-65);
    c.relax(60, 0.01);
    return c;
  }
  // axial conductance (mS) between two compartments of diameter d (cm), centre distance L (cm)
  function axial(dcm, Lcm, Ri) { return Math.PI * dcm * dcm / 4 / (Ri * Lcm) * 1e3; }

  // Uniform unmyelinated axon
  function unmyelinated(opt) {
    const o = Object.assign({ diam_um: 10, length_um: 10000, dx_um: 50, Ri: 35.4, T: 18.5 }, opt || {});
    const N = Math.round(o.length_um / o.dx_um);
    const c = new Cable(N);
    const d = o.diam_um * 1e-4, dx = o.dx_um * 1e-4;
    for (let j = 0; j < N; j++) { c.area[j] = Math.PI * d * dx; fillHH(c, j); }
    for (let j = 0; j < N - 1; j++) c.gax[j] = axial(d, dx, o.Ri);
    c.x_um = Array.from({ length: N }, (_, j) => (j + 0.5) * o.dx_um);
    c.setTemperature(o.T); c.rest(-65); c.relax(30, 0.025);
    c.kind = 'unmyelinated'; c.opt = o;
    return c;
  }

  // Myelinated axon: node, [internode segments], node, ...
  // damage: { internodeIndex: nWraps } overrides the wraps on chosen internodes.
  function myelinated(opt) {
    const o = Object.assign({
      diam_um: 10, nInternodes: 12, node_um: 1, internode_um: 1000, segs: 10,
      Ri: 70, nWraps: 150, T: 18.5, nodeGNa: 2500, nodeGK: 80, nodeGL: 10,
      gKv1: 30, damage: {}, nodeExtra: {}, head: null
    }, opt || {});
    const per = 1 + o.segs;
    // optional head: a soma and an axon initial segment (AIS) in front of the
    // first node, so a spike can start in the AIS and spread both ways
    // (forward down the axon, backward into the soma)
    const hd = o.head ? Object.assign({ soma_um: 20, segs: 4, seg_um: 10, gNa: 600, gK: 100 }, o.head) : null;
    const H = hd ? 1 + hd.segs : 0;
    const N = H + o.nInternodes * per + 1;
    const c = new Cable(N);
    const d = o.diam_um * 1e-4;
    c.nodeIdx = []; c.x_um = []; c.internodeOf = new Int32Array(N).fill(-1);
    let x = 0;
    const segL = o.internode_um / o.segs;
    if (hd) {
      // soma (sphere) at index 0, AIS segments 1..segs (distal end last)
      c.area[0] = 4 * Math.PI * Math.pow(hd.soma_um / 2 * 1e-4, 2); fillHH(c, 0);
      c.x_um.push(-(hd.segs * hd.seg_um + hd.soma_um / 2));
      for (let s = 1; s <= hd.segs; s++) {
        c.area[s] = Math.PI * d * hd.seg_um * 1e-4; fillHH(c, s);
        c.gNa[s] = hd.gNa; c.gK[s] = hd.gK;
        c.x_um.push(-(hd.segs - s + 0.5) * hd.seg_um);
      }
      c.headIdx = { soma: 0, ais: Array.from({ length: hd.segs }, (_, s) => s + 1) };
    }
    for (let j = H; j < N; j++) {
      const k = (j - H) % per;
      if (k === 0) {                         // node of Ranvier: dense Na⁺ channels
        c.nodeIdx.push(j);
        c.area[j] = Math.PI * d * o.node_um * 1e-4;
        fillHH(c, j);
        c.gNa[j] = o.nodeGNa; c.gK[j] = o.nodeGK; c.gL[j] = o.nodeGL;
        c.EL[j] = -65;                       // leak reversal chosen so the node rests near −65
        x += o.node_um / 2; c.x_um.push(x); x += o.node_um / 2;
      } else {                               // internode under myelin: passive
        const idx = Math.floor((j - H) / per);
        c.internodeOf[j] = idx;
        const wraps = (o.damage[idx] != null) ? o.damage[idx] : o.nWraps;
        c.area[j] = Math.PI * d * segL * 1e-4;
        fillHH(c, j);
        c.gNa[j] = 0; c.gK[j] = 0;
        c.cm[j] = 1 / wraps; c.gL[j] = 0.3 / wraps; c.EL[j] = -65;
        // juxtaparanodal Kv1 next to each node: hidden by intact myelin,
        // exposed when the myelin is damaged (wraps small)
        if (k === 1 || k === o.segs) {
          const exposed = 1 / (1 + Math.pow(wraps / 3, 2));   // smooth: hidden when wraps are many
          c.gKv1[j] = o.gKv1 * exposed;
        }
        x += segL / 2; c.x_um.push(x); x += segL / 2;
      }
    }
    for (let j = 0; j < N - 1; j++) {
      const L = (c.x_um[j + 1] - c.x_um[j]) * 1e-4;
      c.gax[j] = axial(d, L, o.Ri);
    }
    c.setTemperature(o.T); balanceRest(c, -65); c.rest(-65); c.relax(20, 0.01);
    c.kind = 'myelinated'; c.opt = o; c.H = H;
    return c;
  }

  // Dendrite → soma → AIS chain for the "adding up inputs" scenario.
  // A passive dendrite (24 × 15 µm, 2 µm wide), an HH soma, and an AIS with
  // 5× the Na⁺ conductance. Excitatory synapses: AMPA-like (E = 0 mV, τ = 2 ms).
  // Inhibitory: GABA_A-like (E = −65 mV = rest, τ = 8 ms), so it SHUNTS.
  function dendriteChain(o) {
    o = Object.assign({ Nd: 24, dx: 15e-4, dd: 2e-4, T: 20 }, o || {});
    const Nd = o.Nd, n = Nd + 2, c = new Cable(n);
    for (let j = 0; j < Nd; j++) { c.area[j] = Math.PI * o.dd * o.dx; c.cm[j] = 1; c.gNa[j] = 0; c.gK[j] = 0; c.gL[j] = 0.1; c.ENa[j] = 50; c.EK[j] = -77; c.EL[j] = -65; }
    const s = Nd; c.area[s] = 4 * Math.PI * Math.pow(8e-4, 2); c.cm[s] = 1; c.gNa[s] = 30; c.gK[s] = 20; c.gL[s] = 0.1; c.ENa[s] = 50; c.EK[s] = -77; c.EL[s] = -65;
    const a = Nd + 1, aisL = 30e-4, aisD = 1.2e-4; c.area[a] = Math.PI * aisD * aisL; c.cm[a] = 1; c.gNa[a] = 600; c.gK[a] = 100; c.gL[a] = 0.3; c.ENa[a] = 50; c.EK[a] = -77; c.EL[a] = -65;
    for (let j = 0; j < Nd - 1; j++) c.gax[j] = axial(o.dd, o.dx, 150);
    c.gax[Nd - 1] = axial(o.dd, o.dx / 2 + 8e-4, 150); c.gax[Nd] = axial(aisD, aisL / 2 + 5e-4, 150);
    c.setTemperature(o.T); balanceRest(c, -65); c.rest(-65); c.relax(50, 0.01);
    c.EE = 0; c.EI = -65; c.tauE = 2; c.tauI = 8;
    c.somaIdx = s; c.aisIdx = a; c.kind = 'dendrite';
    c.gEunit = 6e-6; c.gIunit = 4e-5;      // one excitatory volley / one inhibitory volley (mS)
    return c;
  }

  // ---------------------------------------------------------------------------
  // Recording helpers
  // ---------------------------------------------------------------------------
  // Run a cable, injecting current at compartment 0 for a short pulse, and
  // record V at every compartment every `rec` ms. Returns frames + first-spike
  // times (when V first crosses 0 mV rising) per compartment.
  function runCable(cab, o) {
    o = Object.assign({ dt: 0.005, tEnd: 5, rec: 0.01, inj: 0, injAmp: null, injDur: 0.2, injAt: 0.1, pulses: null }, o || {});
    const n = cab.n, I = new Float64Array(n);
    const amp = o.injAmp != null ? o.injAmp : 40 * cab.area[o.inj] * 1000; // generous default
    const frames = [], times = [], nodeINa = [], nodeH = [];
    const tSpike = new Float64Array(n).fill(NaN);
    const pulses = o.pulses || [o.injAt];
    let nextRec = 0;
    const steps = Math.round(o.tEnd / o.dt);
    for (let s = 0; s <= steps; s++) {
      const t = s * o.dt;
      let on = false;
      for (const p of pulses) if (t >= p && t < p + o.injDur) on = true;
      I[o.inj] = on ? amp : 0;
      const recNow = t >= nextRec - 1e-9;
      if (recNow) {
        frames.push(Float32Array.from(cab.V)); times.push(t); nextRec += o.rec;
      }
      cab.step(o.dt, I);
      // optional: Na⁺ current (µA, inward negative) and the inactivation gate h at
      // each node, taken from the same step (for drawing where the spike is rebuilt)
      if (recNow && o.recNodes && cab.nodeIdx) {
        const ni = cab.nodeIdx, a = new Float32Array(ni.length), hh = new Float32Array(ni.length);
        for (let k = 0; k < ni.length; k++) { a[k] = cab.INa[ni[k]]; hh[k] = cab.h[ni[k]]; }
        nodeINa.push(a); nodeH.push(hh);
      }
      for (let j = 0; j < n; j++) if (isNaN(tSpike[j]) && cab.V[j] > 0) tSpike[j] = t;
    }
    return { frames, times, tSpike, nodeINa, nodeH };
  }
  // conduction velocity (m/s) between two compartments using first-spike times
  function velocity(cab, tSpike, j0, j1) {
    const dx = (cab.x_um[j1] - cab.x_um[j0]) * 1e-6, dt = (tSpike[j1] - tSpike[j0]) * 1e-3;
    return dx / dt;
  }

  // Single-compartment trace for the guided tour: a smooth (alpha-shaped)
  // input current, then free evolution. Records everything the visuals need.
  function tourTrace(o) {
    o = Object.assign({ amp: 12, tau: 1.0, t0: 1.0, tEnd: 30, dt: 0.005, rec: 0.01 }, o || {});
    const c = single();
    const I = new Float64Array(1);
    const out = { t: [], V: [], m: [], h: [], n: [], INa: [], IK: [], Iion: [], Iinj: [] };
    let nextRec = 0;
    const steps = Math.round(o.tEnd / o.dt);
    for (let s = 0; s <= steps; s++) {
      const t = s * o.dt;
      const u = (t - o.t0) / o.tau;
      I[0] = u > 0 ? o.amp * u * Math.exp(1 - u) : 0;
      if (t >= nextRec - 1e-9) {
        out.t.push(t); out.V.push(c.V[0]); out.m.push(c.m[0]); out.h.push(c.h[0]); out.n.push(c.n_[0]);
        out.INa.push(c.INa[0]); out.IK.push(c.IK[0]); out.Iion.push(c.Iion[0]); out.Iinj.push(I[0]);
        nextRec += o.rec;
      }
      c.step(o.dt, I);
    }
    for (const k in out) out[k] = Float32Array.from(out[k]);
    out.rest = { V: out.V[0], m: out.m[0], h: out.h[0], n: out.n[0] };
    out.events = traceEvents(out, o.t0);
    out.dtRec = o.rec;
    return out;
  }
  // Find the moments that bound each tour stage.
  function traceEvents(tr, t0) {
    const N = tr.t.length, ev = { stim: t0 };
    let iPeak = 0;
    for (let i = 0; i < N; i++) if (tr.V[i] > tr.V[iPeak]) iPeak = i;
    ev.peak = tr.t[iPeak]; ev.Vpeak = tr.V[iPeak];
    // threshold: first moment after the stimulus that net ionic current turns inward
    for (let i = 0; i < iPeak; i++) if (tr.t[i] > t0 && tr.Iion[i] < -0.05) { ev.threshold = tr.t[i]; ev.Vthreshold = tr.V[i]; break; }
    for (let i = 0; i < iPeak; i++) if (tr.V[i] > 20) { ev.rise20 = tr.t[i]; break; }
    for (let i = iPeak; i < N; i++) if (tr.V[i] < 10) { ev.fall10 = tr.t[i]; break; }
    let iCross = iPeak;
    for (let i = iPeak; i < N; i++) if (tr.V[i] < tr.rest.V) { ev.crossRest = tr.t[i]; iCross = i; break; }
    let iMin = iCross;
    for (let i = iCross; i < N; i++) if (tr.V[i] < tr.V[iMin]) iMin = i;
    ev.trough = tr.t[iMin]; ev.Vmin = tr.V[iMin];
    for (let i = iMin; i < N; i++) if (tr.V[i] > tr.rest.V - 1.5) { ev.backNearRest = tr.t[i]; break; }
    // recovery: h back to 90% of its resting value
    for (let i = iPeak; i < N; i++) if (tr.h[i] > 0.9 * tr.rest.h) { ev.hRecovered = tr.t[i]; break; }
    return ev;
  }
  // Sample a trace at model time t (linear interpolation)
  function sample(tr, key, t) {
    const f = t / tr.dtRec, i = Math.max(0, Math.min(tr.t.length - 2, Math.floor(f)));
    const u = Math.max(0, Math.min(1, f - i));
    return tr[key][i] * (1 - u) + tr[key][i + 1] * u;
  }

  // ---------------------------------------------------------------------------
  // Stochastic channels (spec §13). Each compartment keeps integer counts of
  // Na channels in the 8 Markov states (m0..m3 × h0/h1) and K channels in the
  // 5 states (n0..n4). Transitions per step are binomial draws.
  // ---------------------------------------------------------------------------
  function binom(N, p, rnd) {
    if (N <= 0 || p <= 0) return 0;
    if (p >= 1) return N;
    if (N < 40) { let k = 0; for (let i = 0; i < N; i++) if (rnd() < p) k++; return k; }
    // rare events: exact Poisson draw (a clamped, rounded normal over-draws them)
    if (N * p < 12) { const L = Math.exp(-N * p); let k = 0, q = 1; do { k++; q *= rnd(); } while (q > L); return Math.min(N, k - 1); }
    // normal approximation for big N
    const mu = N * p, sd = Math.sqrt(N * p * (1 - p));
    let u = 0, v = 0; while (u === 0) u = rnd(); v = rnd();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    return Math.max(0, Math.min(N, Math.round(mu + sd * z)));
  }
  function enableStochastic(cab, nNa, nK, rnd) {
    rnd = rnd || Math.random;
    const n = cab.n;
    const st = { na: [], k: [], rnd };
    for (let j = 0; j < n; j++) {
      // start at the deterministic steady state
      const m = cab.m[j], h = cab.h[j], nn = cab.n_[j];
      const na = new Int32Array(8), k = new Int32Array(5);
      const C = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return r; };
      let left = nNa;
      for (let mi = 0; mi < 4; mi++) for (let hi = 0; hi < 2; hi++) {
        const p = C(3, mi) * Math.pow(m, mi) * Math.pow(1 - m, 3 - mi) * (hi ? h : 1 - h);
        const c = Math.round(p * nNa); na[mi * 2 + hi] = c; left -= c;
      }
      na[0 * 2 + 1] += left;
      left = nK;
      for (let ni = 0; ni < 5; ni++) { const p = C(4, ni) * Math.pow(nn, ni) * Math.pow(1 - nn, 4 - ni); const c = Math.round(p * nK); k[ni] = c; left -= c; }
      k[0] += left;
      st.na.push(na); st.k.push(k);
    }
    st.nNa = nNa; st.nK = nK;
    st.naOpenFrac = (j) => st.na[j][7] / nNa;   // m3 h1 = conducting
    st.kOpenFrac = (j) => st.k[j][4] / nK;      // n4 = conducting
    const r = {};
    st.advance = (cab, dt) => {
      for (let j = 0; j < cab.n; j++) {
        rates(cab.V[j], r);
        const phi = cab.phi;
        const am = r.am * phi * dt, bm = r.bm * phi * dt, ah = r.ah * phi * dt, bh = r.bh * phi * dt;
        const an = r.an * phi * dt, bn = r.bn * phi * dt;
        const na = st.na[j], nw = na.slice();
        for (let mi = 0; mi < 4; mi++) for (let hi = 0; hi < 2; hi++) {
          const idx = mi * 2 + hi, N0 = na[idx];
          if (!N0) continue;
          // each state can move: m up, m down, h flip (draw in sequence)
          let rem = N0;
          const up = mi < 3 ? binom(rem, Math.min(1, (3 - mi) * am), rnd) : 0; rem -= up;
          const dn = mi > 0 ? binom(rem, Math.min(1, mi * bm), rnd) : 0; rem -= dn;
          const fl = binom(rem, Math.min(1, hi ? bh : ah), rnd);
          nw[idx] -= up + dn + fl;
          if (up) nw[(mi + 1) * 2 + hi] += up;
          if (dn) nw[(mi - 1) * 2 + hi] += dn;
          if (fl) nw[mi * 2 + (1 - hi)] += fl;
        }
        st.na[j] = nw;
        const k = st.k[j], kw = k.slice();
        for (let ni = 0; ni < 5; ni++) {
          const N0 = k[ni]; if (!N0) continue;
          let rem = N0;
          const up = ni < 4 ? binom(rem, Math.min(1, (4 - ni) * an), rnd) : 0; rem -= up;
          const dn = ni > 0 ? binom(rem, Math.min(1, ni * bn), rnd) : 0;
          kw[ni] -= up + dn; if (up) kw[ni + 1] += up; if (dn) kw[ni - 1] += dn;
        }
        st.k[j] = kw;
      }
    };
    cab.stoch = st;
    return st;
  }

  // Seeded random numbers (so tests are repeatable)
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  return { rates, steady, phiOf, rtf, nernst, HH, Cable, single, unmyelinated, myelinated, axial,
           runCable, velocity, balanceRest, dendriteChain, tourTrace, traceEvents, sample, enableStochastic, binom, mulberry32 };
});
