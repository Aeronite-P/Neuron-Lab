// Exact answers used by the Formula tests, and checks of the formulas themselves.
// Dimensionless cable variables: X = x / lambda, T = t / tau, L = length / lambda.

// --- one passive compartment: response to a current step of size 1 (in units of the steady
// deflection D) switched on at t = 0. tau in ms.
const rcStep = (t, tau) => (t <= 0 ? 0 : 1 - Math.exp(-t / tau));

// --- sealed cable, current step at X0 switched on at T = 0, in units of I x R_inf
// (R_inf = input resistance of a semi-infinite cable = r_a x lambda):
//   steady part  cosh(X<) cosh(L - X>) / sinh(L)
//   minus the decaying modes cos(k_n X), k_n = n pi / L, each with rate 1 + k_n^2
const cableSteady = (X, X0, L) => Math.cosh(Math.min(X, X0)) * Math.cosh(L - Math.max(X, X0)) / Math.sinh(L);
function cableStep(X, X0, L, T) {
  if (T <= 0) return 0;
  let decay = Math.exp(-T) / L;
  for (let n = 1; n < 5e6; n++) {
    const k = n * Math.PI / L, w = Math.exp(-(1 + k * k) * T) / (1 + k * k);
    decay += (2 / L) * Math.cos(k * X0) * Math.cos(k * X) * w;
    if (w < 1e-19) break;
  }
  return cableSteady(X, X0, L) - decay;
}
// the time derivative of cableStep (the response to a brief pulse)
function cableImpulse(X, X0, L, T) {
  let s = 1;
  for (let n = 1; n < 5e6; n++) {
    const k = n * Math.PI / L, w = Math.exp(-k * k * T);
    s += 2 * Math.cos(k * X0) * Math.cos(k * X) * w;
    if (w < 1e-19) break;
  }
  return Math.exp(-T) * s / L;
}

// Checks promised in the plan: the formula against its own steady state, and against a
// numerical integration of its time derivative (midpoint rule in u = sqrt(T), which removes
// the 1/sqrt(T) peak at the injection site). Also its start: just after switch-on the voltage
// at the injection site must rise like sqrt(T / pi) (the infinite-cable result) and be zero
// elsewhere. Returns the largest discrepancies found.
function checkCable(L, X0, sites) {
  let steadyErr = 0, integralErr = 0, zeroErr = 0;
  for (const X of sites) {
    steadyErr = Math.max(steadyErr, Math.abs(cableStep(X, X0, L, 60) - cableSteady(X, X0, L)));
    zeroErr = Math.max(zeroErr, Math.abs(cableStep(X, X0, L, 1e-10) - (X === X0 ? Math.sqrt(1e-10 / Math.PI) : 0)));
    for (const T of [0.05, 0.5, 2]) {
      const N = 20000, U = Math.sqrt(T), hu = U / N; let sum = 0;
      for (let i = 0; i < N; i++) { const u = (i + 0.5) * hu; sum += 2 * u * cableImpulse(X, X0, L, u * u); }
      integralErr = Math.max(integralErr, Math.abs(sum * hu - cableStep(X, X0, L, T)));
    }
  }
  return { steadyErr, startErr: zeroErr, integralErr };
}

module.exports = { rcStep, cableSteady, cableStep, cableImpulse, checkCable };
