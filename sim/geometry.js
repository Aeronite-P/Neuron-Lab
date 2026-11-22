/* =============================================================================
   GEOMETRY: from a section's 3D points to compartments
   -----------------------------------------------------------------------------
   A section is a list of points [x, y, z, diameter] in µm. Between two points the diameter
   changes linearly, so each piece is a truncated cone (a frustum).

   A section is cut into `nseg` compartments of equal length along its path. For each
   compartment we need three numbers:
     area  membrane area, µm²                 (sum of the frustum side areas inside it)
     rl    path integral of dx / (d1 d2) over its first half,  1/µm
     rr    the same over its second half,                      1/µm
   The axial resistance of a half, in megaohms, is  Ra x 4/π x 1e-2 x (rl or rr),
   with Ra in Ω·cm. (dx/(d1 d2) is the exact integral of dx/d² along a frustum.)
   The voltage of a compartment lives at its middle, which is why halves are kept apart.

   These are the same integrals NEURON uses for sections defined by 3D points, so the two
   simulators are given the same compartments.

   The number of compartments follows NEURON's "d_lambda rule": no compartment is longer than
   d_lambda (default 0.1) of the AC length constant at `freq` (default 100 Hz), and nseg is odd.
   ========================================================================== */
(function (NV) {
  'use strict';

  // Path length up to each point. The coordinate differences are rounded to single precision
  // before squaring, because that is what NEURON does (its points are single-precision numbers
  // and it subtracts them as such). Without this, section lengths differ from NEURON's by a few
  // parts in 10^8: harmless, but it is the kind of difference the geometry test exists to catch.
  function arcLengths(pts) {
    const a = new Float64Array(pts.length), f32 = Math.fround;
    for (let i = 1; i < pts.length; i++) {
      const dx = f32(pts[i][0] - pts[i - 1][0]), dy = f32(pts[i][1] - pts[i - 1][1]), dz = f32(pts[i][2] - pts[i - 1][2]);
      a[i] = a[i - 1] + Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    return a;
  }

  // diameter at path position s, which lies on the piece between points j and j+1
  function diamAt(pts, arc, j, s) {
    const span = arc[j + 1] - arc[j];
    const f = span > 0 ? (s - arc[j]) / span : 1;
    return (1 - f) * pts[j][3] + f * pts[j + 1][3];
  }

  function segmentGeometry(pts, nseg) {
    const arc = arcLengths(pts), last = pts.length - 1, L = arc[last], ds = L / nseg;
    const area = new Float64Array(nseg), rl = new Float64Array(nseg), rr = new Float64Array(nseg), dmean = new Float64Array(nseg);
    let j = 0, s = 0, d = pts[0][3];
    for (let i = 0; i < nseg; i++) {
      let A = 0, D = 0;
      for (let half = 0; half < 2; half++) {
        const sEnd = half === 0 ? (i + 0.5) * ds : (i === nseg - 1 ? L : (i + 1) * ds);
        let r = 0;
        for (;;) {
          let sNext, dNext, advance;
          if (j + 1 >= last || arc[j + 1] > sEnd) { sNext = sEnd; dNext = diamAt(pts, arc, j, sEnd); advance = false; }
          else { sNext = arc[j + 1]; dNext = pts[j + 1][3]; advance = true; }
          const dx = sNext - s, dd = (dNext - d) * 0.5;
          r += dx / (d * dNext);                         // exact for a frustum
          A += (d + dNext) * Math.sqrt(dd * dd + dx * dx);   // frustum side area x 2/π
          D += (d + dNext) * dx;
          s = sNext; d = dNext;
          if (!advance) break;
          j++;
        }
        if (half === 0) rl[i] = r; else rr[i] = r;
      }
      area[i] = A * 0.5 * Math.PI;
      dmean[i] = D * 0.5 / ds;
    }
    return { L, ds, arc, area, rl, rr, dmean };
  }

  // megaohms per (1/µm) of the rl / rr integrals, for axial resistivity Ra in Ω·cm
  const axialFactor = (Ra) => Ra * 4 / Math.PI * 1e-2;

  // AC length constant at `freq` (Hz) in µm, averaged along the section the way NEURON's
  // lambda_f does. Ra in Ω·cm, cm in µF/cm².
  function lambdaF(pts, freq, Ra, cm) {
    const arc = arcLengths(pts), L = arc[arc.length - 1];
    let lam = 0;
    for (let i = 1; i < pts.length; i++) lam += (arc[i] - arc[i - 1]) / Math.sqrt(pts[i - 1][3] + pts[i][3]);
    lam *= Math.SQRT2 * 1e-5 * Math.sqrt(4 * Math.PI * freq * Ra * cm);
    return L / lam;
  }

  function nsegDLambda(pts, Ra, cm, dLambda, freq) {
    const arc = arcLengths(pts), L = arc[arc.length - 1];
    return Math.floor((L / ((dLambda || 0.1) * lambdaF(pts, freq || 100, Ra, cm)) + 0.9) / 2) * 2 + 1;
  }

  // position [x, y, z] at path length s
  function pointAt(pts, arc, s) {
    let j = 0;
    while (j < pts.length - 2 && arc[j + 1] < s) j++;
    const span = arc[j + 1] - arc[j], f = span > 0 ? Math.min(1, Math.max(0, (s - arc[j]) / span)) : 0;
    return [pts[j][0] + f * (pts[j + 1][0] - pts[j][0]), pts[j][1] + f * (pts[j + 1][1] - pts[j][1]), pts[j][2] + f * (pts[j + 1][2] - pts[j][2])];
  }

  NV.arcLengths = arcLengths;
  NV.segmentGeometry = segmentGeometry;
  NV.axialFactor = axialFactor;
  NV.lambdaF = lambdaF;
  NV.nsegDLambda = nsegDLambda;
  NV.pointAt = pointAt;
})(typeof module === 'object' && module.exports ? require('./nv.js') : (self.NV = self.NV || {}));
