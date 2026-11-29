/* =============================================================================
   HODGKIN-HUXLEY GATES
   -----------------------------------------------------------------------------
   The three gates m, h, n (each a number between 0 and 1) open and close at rates that
   depend on voltage. These are the 1952 squid-axon rate functions, written with rest near
   -65 mV, in the same form as NEURON's built-in `hh` mechanism (hh.mod), so the two
   simulators evaluate the same expressions.

   V in mV. alpha, beta in 1/ms. tau in ms.
   Temperature: every rate is multiplied by q10 = 3^((celsius - 6.3) / 10).
   ========================================================================== */
(function (NV) {
  'use strict';

  // exp as NEURON's model code computes it: arguments above 700 are treated as 700 (NEURON prints
  // a warning) and below -700 give 0. This only matters at absurd voltages (beyond about
  // -14,000 mV), where a plain exp overflows and the gates would become NaN.
  const exp = (x) => (x > 700 ? Math.exp(700) : x < -700 ? 0 : Math.exp(x));

  // x / (exp(x/y) - 1), with its limit where x/y is close to 0 (the formula would give 0/0)
  function vtrap(x, y) {
    if (Math.abs(x / y) < 1e-6) return y * (1 - x / y / 2);
    return x / (exp(x / y) - 1);
  }
  const q10Of = (celsius) => Math.pow(3, (celsius - 6.3) / 10);

  // fills `o` with minf, mtau, hinf, htau, ninf, ntau at voltage v
  function rates(v, q10, o) {
    let a = 0.1 * vtrap(-(v + 40), 10), b = 4 * exp(-(v + 65) / 18), sum = a + b;
    o.mtau = 1 / (q10 * sum); o.minf = a / sum;
    a = 0.07 * exp(-(v + 65) / 20); b = 1 / (exp(-(v + 35) / 10) + 1); sum = a + b;
    o.htau = 1 / (q10 * sum); o.hinf = a / sum;
    a = 0.01 * vtrap(-(v + 55), 10); b = 0.125 * exp(-(v + 65) / 80); sum = a + b;
    o.ntau = 1 / (q10 * sum); o.ninf = a / sum;
    return o;
  }

  NV.vtrap = vtrap;
  NV.q10Of = q10Of;
  NV.hhRates = rates;
  // NEURON's defaults for `hh` and `pas`. Conductances in S/cm², potentials in mV.
  NV.HH = { mech: 'hh', gnabar: 0.12, gkbar: 0.036, gl: 0.0003, el: -54.3 };
  NV.PAS = { mech: 'pas', g: 0.001, e: -70 };
  NV.DEFAULTS = { Ra: 35.4, cm: 1, celsius: 6.3, ena: 50, ek: -77, vInit: -65, dt: 0.025 };
})(typeof module === 'object' && module.exports ? require('./nv.js') : (self.NV = self.NV || {}));
