// Small helpers for the self-tests: a repeatable random number generator and a maker of
// made-up branching cells in SWC form (so tests do not depend on any downloaded file).
function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// A soma (three-sample convention) with `stems` dendrites that fork `depth` times.
// Each unbranched stretch has several samples, so sections carry real 3D points and taper.
function syntheticSWC(opts) {
  const o = Object.assign({ stems: 4, depth: 5, seed: 1, somaR: 8, samplesPerBranch: 6, step: 12 }, opts || {});
  const rnd = mulberry32(o.seed), rows = [];
  let id = 0;
  const add = (type, x, y, z, r, parent) => { rows.push([++id, type, x.toFixed(3), y.toFixed(3), z.toFixed(3), r.toFixed(4), parent].join(' ')); return id; };
  const soma = add(1, 0, 0, 0, o.somaR, -1);
  add(1, 0, -o.somaR, 0, o.somaR, soma); add(1, 0, o.somaR, 0, o.somaR, soma);
  const grow = (parent, p, dir, r, level, type) => {
    let last = parent, q = p.slice(), d = dir.slice();
    for (let s = 0; s < o.samplesPerBranch; s++) {
      for (let k = 0; k < 3; k++) d[k] += (rnd() - 0.5) * 0.5;
      const n = Math.hypot(d[0], d[1], d[2]); for (let k = 0; k < 3; k++) d[k] /= n;
      const len = o.step * (0.6 + 0.8 * rnd());
      for (let k = 0; k < 3; k++) q[k] += d[k] * len;
      r = Math.max(0.15, r * (0.93 + 0.06 * rnd()));
      last = add(type, q[0], q[1], q[2], r, last);
    }
    if (level < o.depth) for (let b = 0; b < 2; b++) {
      const nd = d.map(v => v + (rnd() - 0.5) * 1.4);
      grow(last, q, nd, r * 0.8, level + 1, type);
    }
  };
  for (let s = 0; s < o.stems; s++) {
    const a = 2 * Math.PI * s / o.stems + rnd() * 0.3, dir = [Math.cos(a), Math.sin(a), (rnd() - 0.5) * 0.4];
    const start = dir.map(v => v * o.somaR);
    grow(soma, start, dir, 1.2 + rnd(), 1, s === 0 ? 2 : 3);
  }
  return '# made-up cell for self-tests\n' + rows.join('\n') + '\n';
}

module.exports = { mulberry32, syntheticSWC };
