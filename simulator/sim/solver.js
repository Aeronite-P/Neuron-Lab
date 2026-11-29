/* =============================================================================
   SOLVER: advance every compartment's voltage by one time step
   -----------------------------------------------------------------------------
   For node i, with C its capacitance, the cable equation says

     C dV_i/dt = - I_ion,i + I_electrode,i + sum over neighbours j of g_ij (V_j - V_i)

   Units: V mV, t ms, C nF, g µS, I nA.  (nF x mV/ms = nA, and µS x mV = nA.)

   One step of length dt, in the same order NEURON's fixed-step method uses:

   1. Voltage, by the implicit ("backward") Euler method. Ion currents are written as
      g (V - E) with the gates held at their present values, and every V on the right-hand
      side is taken at the END of the step. That gives one linear equation per node for the
      change dV_i:

        (C_i/dt + G_i + sum_j g_ij) dV_i - sum_j g_ij dV_j
              = - I_ion,i(V now) + I_electrode,i + sum_j g_ij (V_j - V_i)

      The electrode is on if the middle of the step, t + dt/2, lies inside its on-time.
      Time is kept the way NEURON keeps it: a running sum, adding dt/2 to reach the middle of a
      step and dt/2 again to reach its end. Rounding in that sum decides which side of a tie the
      electrode falls on when a switch time is exactly a step's middle, so it must match.
      Because the nodes form a tree numbered parent-first, the equations are solved exactly
      in two sweeps (tips to soma, then soma to tips). The cost grows in proportion to the
      number of nodes. This is Hines's method.

   2. Gates. With the new voltage, each gate moves toward its target for that voltage:
        x <- x + (1 - exp(-dt / tau_x(V))) (x_inf(V) - x)
      This is exact if V stays constant during the step.

   The implicit method stays stable at any dt; its error shrinks in proportion to dt.
   ========================================================================== */
(function (NV) {
  'use strict';

  class Simulation {
    constructor(cell, opts) {
      opts = Object.assign({}, NV.DEFAULTS, cell.spec || {}, opts || {});
      this.cell = cell; this.dt = opts.dt; this.celsius = opts.celsius; this.vInit = opts.vInit;
      const n = cell.n, F = () => new Float64Array(n);
      this.V = F(); this.m = F(); this.h = F(); this.nGate = F();
      this.d = F(); this.rhs = F();
      const act = [];
      for (let i = 0; i < n; i++) if (cell.gNaBar[i] > 0 || cell.gKBar[i] > 0) act.push(i);
      this.active = Int32Array.from(act);
      this.clamps = [];
      this.blockNa = 0; this.blockK = 0;   // fraction of channels blocked, 0..1
      this._r = {};
      this.init();
    }
    // every node at vInit, every gate at its resting value for vInit (NEURON's finitialize)
    init(vInit) {
      if (vInit != null) this.vInit = vInit;
      const q10 = NV.q10Of(this.celsius), r = NV.hhRates(this.vInit, q10, this._r);
      this.V.fill(this.vInit); this.m.fill(r.minf); this.h.fill(r.hinf); this.nGate.fill(r.ninf);
      this.k = 0; this.t = 0;
    }
    // a current electrode: amp nA, switched on from `delay` for `dur` (ms), at node `node`
    addClamp(c) { this.clamps.push({ node: c.node, delay: c.delay, dur: c.dur, amp: c.amp }); return this.clamps.length - 1; }

    step() {
      const c = this.cell, n = c.n, dt = this.dt, V = this.V, d = this.d, rhs = this.rhs;
      const par = c.parent, gax = c.gax, cap = c.cap, gL = c.gL, eL = c.eL;
      const m = this.m, h = this.h, ng = this.nGate, act = this.active;
      const fNa = 1 - this.blockNa, fK = 1 - this.blockK, ena = c.ena, ek = c.ek;
      // membrane: leak everywhere, sodium and potassium where there are channels
      for (let i = 0; i < n; i++) { const g = gL[i]; rhs[i] = g * (eL[i] - V[i]); d[i] = cap[i] / dt + g; }
      for (let a = 0; a < act.length; a++) {
        const i = act[a], v = V[i];
        const gna = c.gNaBar[i] * fNa * m[i] * m[i] * m[i] * h[i];
        const gk = c.gKBar[i] * fK * ng[i] * ng[i] * ng[i] * ng[i];
        rhs[i] -= gna * (v - ena) + gk * (v - ek);
        d[i] += gna + gk;
      }
      // electrodes
      const tMid = this.t + 0.5 * dt;
      for (const cl of this.clamps) if (tMid >= cl.delay && tMid < cl.delay + cl.dur) rhs[cl.node] += cl.amp;
      // current along the tree
      for (let i = 1; i < n; i++) {
        const p = par[i], g = gax[i], cur = g * (V[p] - V[i]);
        rhs[i] += cur; rhs[p] -= cur; d[i] += g; d[p] += g;
      }
      // Hines solve: tips to soma ...
      for (let i = n - 1; i > 0; i--) {
        const p = par[i], f = gax[i] / d[i];
        d[p] -= f * gax[i]; rhs[p] += f * rhs[i];
      }
      // ... then soma to tips. rhs is reused to hold dV.
      rhs[0] /= d[0]; V[0] += rhs[0];
      for (let i = 1; i < n; i++) { rhs[i] = (rhs[i] + gax[i] * rhs[par[i]]) / d[i]; V[i] += rhs[i]; }
      // gates, with the new voltage
      const q10 = NV.q10Of(this.celsius), r = this._r;
      for (let a = 0; a < act.length; a++) {
        const i = act[a];
        NV.hhRates(V[i], q10, r);
        m[i] += (1 - Math.exp(-dt / r.mtau)) * (r.minf - m[i]);
        h[i] += (1 - Math.exp(-dt / r.htau)) * (r.hinf - h[i]);
        ng[i] += (1 - Math.exp(-dt / r.ntau)) * (r.ninf - ng[i]);
      }
      this.k++; this.t = tMid + 0.5 * dt;
    }

    // run to tstop (ms), recording the voltage of `nodes` after every step (and at t = 0)
    run(tstop, nodes) {
      nodes = nodes || [0];
      const steps = Math.round((tstop - this.t) / this.dt);
      const t = new Float64Array(steps + 1), v = nodes.map(() => new Float64Array(steps + 1));
      t[0] = this.t; nodes.forEach((nd, q) => { v[q][0] = this.V[nd]; });
      for (let s = 1; s <= steps; s++) {
        this.step();
        t[s] = this.t; for (let q = 0; q < nodes.length; q++) v[q][s] = this.V[nodes[q]];
      }
      return { t, v };
    }
  }

  // times (ms) at which a trace crosses `threshold` (mV) going up, by linear interpolation
  function spikeTimes(t, v, threshold) {
    const th = threshold == null ? -20 : threshold, out = [];
    for (let i = 1; i < v.length; i++) if (v[i - 1] < th && v[i] >= th) out.push(t[i - 1] + (th - v[i - 1]) / (v[i] - v[i - 1]) * (t[i] - t[i - 1]));
    return out;
  }

  NV.Simulation = Simulation;
  NV.spikeTimes = spikeTimes;
})(typeof module === 'object' && module.exports ? require('./nv.js') : (self.NV = self.NV || {}));
