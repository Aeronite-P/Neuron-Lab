// Self-tests for the simulator code. Run:  node tests/selftest.js
//
// These check that the code does what its own equations say: the file reader builds the tree
// it should, the geometry matches closed-form areas and resistances, the tree solver gives the
// same answer as a plain dense solver, and charge is conserved. They are checks of arithmetic
// and bookkeeping. They are NOT the validation: no comparison with NEURON or with a
// continuous-time formula is made here. Those comparisons wait for VALIDATION_PLAN.md.
const NV = require('../sim');
const { mulberry32, syntheticSWC } = require('./helpers');

let passed = 0, failed = 0;
const fails = [];
function test(name, fn) {
  try { fn(); passed++; console.log('PASS ' + name); }
  catch (e) { failed++; fails.push(name); console.log('FAIL ' + name + '\n     ' + String(e.message).split('\n').join('\n     ')); }
}
function ok(cond, msg) { if (!cond) throw new Error(msg || 'condition is false'); }
function close(a, b, tol, msg) { if (!(Math.abs(a - b) <= tol)) throw new Error(`${msg || 'values differ'}: ${a} vs ${b} (tolerance ${tol})`); }
function rel(a, b, tol, msg) { close(a, b, tol * Math.max(Math.abs(a), Math.abs(b), 1e-300), msg); }
function throws(fn, pattern) { let e = null; try { fn(); } catch (x) { e = x; } ok(e, 'expected an error'); if (pattern) ok(pattern.test(e.message), `error "${e.message}" does not match ${pattern}`); }

// ------------------------------------------------------------------ SWC reader
const Y = ['# a Y', '1 1 0 0 0 10 -1', '2 3 10 0 0 1 1', '3 3 110 0 0 1 2', '4 3 210 0 0 1 3', '5 3 280 70 0 0.5 4', '6 3 280 -70 0 0.5 4'].join('\n');

test('SWC: a Y-shaped cell becomes a soma, a trunk and two branches', () => {
  const m = NV.loadSWC(Y);
  ok(m.sections.length === 4, 'four sections');
  ok(m.sections.map(s => s.parent).join() === '-1,0,1,1', 'parents');
  ok(m.sections[1].onSoma && !m.sections[2].onSoma, 'only the trunk sits on the soma');
  ok(m.warnings.length === 0, 'no warnings');
  ok(m.stats.branchPoints === 1 && m.stats.tips === 2, 'one branch point, two tips');
});
test('SWC: a one-sample soma is a cylinder with length = diameter = 2r', () => {
  const s = NV.loadSWC(Y).sections[0];
  close(s.L, 20, 1e-12); ok(s.pts.length === 2 && s.pts[0][3] === 20 && s.pts[1][3] === 20);
});
test('SWC: a section on the soma starts at its own first sample', () => {
  const s = NV.loadSWC(Y).sections[1];
  ok(s.pts.length === 3 && s.pts[0][0] === 10 && s.pts[2][0] === 210); close(s.L, 200, 1e-12);
});
test('SWC: a branch starts at the branch point, with the parent sample\'s diameter', () => {
  const s = NV.loadSWC(Y).sections[2];
  ok(s.pts.length === 2 && s.pts[0][0] === 210 && s.pts[0][1] === 0, 'starts at the branch point');
  ok(s.pts[0][3] === 2 && s.pts[1][3] === 1, 'a cone from the trunk\'s 2 um to the branch\'s 2 x 0.5 um');
  close(s.L, Math.hypot(70, 70), 1e-12);
});
test('SWC: three-sample soma (NeuroMorpho convention) only under NEURON\'s conditions', () => {
  const ok3 = NV.loadSWC('1 1 0 0 0 5 -1\n2 1 0 -5 0 5 1\n3 1 0 5 0 5 1\n4 3 0 6 0 1 1\n5 3 0 56 0 1 4\n6 2 6 0 0 0.5 1\n7 2 60 0 0 0.5 6');
  ok(/three samples/.test(ok3.somaKind)); close(ok3.sections[0].L, 10, 1e-12); ok(ok3.sections[0].pts[0][3] === 10);
  ok(ok3.sections.length === 3 && ok3.sections[1].parent === 0 && ok3.sections[2].parent === 0);
  // a neurite on a side sample, unequal radii, or the wrong length: not a sphere, so refused
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n2 1 0 -5 0 5 1\n3 1 0 5 0 5 1\n4 3 0 6 0 1 3\n5 3 0 56 0 1 4'), /branched set of 3/);
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n2 1 0 -5 0 4 1\n3 1 0 5 0 4 1\n4 3 6 0 0 1 1\n5 3 56 0 0 1 4'), /branched set of 3/);
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n2 1 0 -10 0 5 1\n3 1 0 10 0 5 1\n4 3 6 0 0 1 1\n5 3 56 0 0 1 4'), /branched set of 3/);
});
test('SWC: a repeated point with a different diameter is kept as a step; an exact repeat is merged', () => {
  const m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 1 1\n3 3 50 0 0 1 2\n4 3 50 0 0 0.5 3\n5 3 90 0 0 0.5 4\n6 3 90 0 0 0.5 5');
  const p = m.sections[1].pts;
  ok(p.length === 4, 'four points: the step is kept, the exact repeat at 90 um is merged');
  ok(p[1][0] === 50 && p[2][0] === 50 && p[1][3] === 2 && p[2][3] === 1, 'the step in diameter at 50 um');
  const g = NV.segmentGeometry(p, 1);
  rel(g.area[0], Math.PI * 2 * 44 + Math.PI * (1 * 1 - 0.5 * 0.5) + Math.PI * 1 * 40, 1e-6, 'the ring of the step counts as membrane');
});
test('SWC: a chain of soma samples is kept as truncated cones', () => {
  const m = NV.loadSWC('1 1 0 0 0 4 -1\n2 1 5 0 0 6 1\n3 1 10 0 0 3 2\n4 3 12 0 0 1 3\n5 3 60 0 0 1 4');
  ok(/chain of 3/.test(m.somaKind)); ok(m.sections[0].pts.length === 3 && m.sections[0].pts[1][3] === 12); close(m.sections[0].L, 10, 1e-12);
});
test('SWC: a change of type starts a new section', () => {
  const m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 1 1\n3 3 30 0 0 1 2\n4 4 60 0 0 1 3\n5 4 90 0 0 1 4');
  ok(m.sections.length === 3 && m.sections[2].type === 4 && m.sections[2].parent === 1);
  ok(m.sections[2].pts[0][0] === 30, 'the new section starts where the old one ended');
});
test('SWC: comments, blank lines, tabs, commas and Windows line ends are accepted', () => {
  const m = NV.loadSWC('# c\r\n\r\n1\t1\t0\t0\t0\t5\t-1\r\n2,3,6,0,0,1,1\r\n3 3 50 0 0 1 2\r\n');
  ok(m.sections.length === 2);
});
test('SWC: sample ids need not be in order or consecutive', () => {
  const m = NV.loadSWC('40 3 50 0 0 1 20\n20 3 6 0 0 1 7\n7 1 0 0 0 5 -1');
  ok(m.sections.length === 2); close(m.sections[1].L, 44, 1e-12);
});
test('SWC: bad files are refused with a clear message', () => {
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n2 3 1 0 0 1 9'), /parent/);
  throws(() => NV.loadSWC('1 3 0 0 0 5 -1\n2 3 1 0 0 1 1'), /soma/);
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n1 3 1 0 0 1 1'), /twice/);
  throws(() => NV.loadSWC('1 1 0 0 0 5 -1\n2 1 1 0 0 5 1\n3 1 2 0 0 5 1\n4 1 3 0 0 5 1'), /branched/);
  throws(() => NV.loadSWC('1 1 0 0 0 5'), /7 fields/);
  throws(() => NV.loadSWC('# nothing'), /no sample/);
  throws(() => NV.loadSWC('1 1 0 0 x 5 -1'), /not a number/);
});
test('SWC: every departure from the file is reported', () => {
  let m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 0 1\n3 3 50 0 0 1 2');
  ok(m.warnings.some(w => /radius/.test(w)) && m.sections[1].pts[0][3] === Math.fround(0.02), 'radius floor');
  m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 1 1\n3 3 6 0 0 1 2\n4 3 50 0 0 1 3');
  ok(m.warnings.some(w => /merged/.test(w)) && m.sections[1].pts.length === 2, 'coincident points');
  m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 1 1\n3 3 50 0 0 1 2\n9 3 500 0 0 1 -1\n10 3 600 0 0 1 9');
  ok(m.warnings.some(w => /not connected/.test(w)) && m.stats.samplesUsed === 3, 'second tree left out');
  m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 6 0 0 1 1\n3 3 50 30 0 1 2\n4 3 50 -30 0 1 2');
  ok(m.warnings.some(w => /single sample/.test(w)) && m.sections[1].pts.length === 2 && m.sections[1].pts[0][0] === 0, 'lone sample padded');
});
test('SWC: a made-up cell with many branches keeps every sample and all its length', () => {
  const text = syntheticSWC({ stems: 5, depth: 6, seed: 3 });
  const parsed = NV.parseSWC(text), m = NV.buildMorphology(parsed);
  ok(m.warnings.length === 0, m.warnings.join('; '));
  // length: every parent-child pair of neurite samples, minus the stretches from soma samples
  const byId = new Map(parsed.samples.map(s => [s.id, s])); let L = 0;
  for (const s of parsed.samples) { if (s.type === 1) continue; const p = byId.get(s.parent); if (p.type === 1) continue; L += Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z); }
  rel(m.stats.neuriteLength_um, L, 1e-6, 'total neurite length (points are stored in single precision)');
  const used = m.sections.reduce((a, s) => a + s.sampleIds.length, 0);
  ok(used === parsed.samples.length, 'every sample belongs to exactly one section');
  ok(m.sections.every(s => s.parent < s.id), 'parents come before children');
});

test('SWC: coordinates and diameters are stored in single precision, as NEURON stores them', () => {
  const m = NV.loadSWC('1 1 0 0 0 5 -1\n2 3 5.1 0 0 0.35 1\n3 3 50.7 0.3 0 0.35 2');
  const p = m.sections[1].pts[1];
  ok(p[0] === Math.fround(50.7) && p[1] === Math.fround(0.3) && p[3] === Math.fround(0.7));
  ok(p[0] !== 50.7, 'not the double-precision value');
});
test('cell: one unbranched section on its own may have many compartments', () => {
  const m = NV.loadSWC('1 1 0 0 0 0.5 -1\n2 1 1000 0 0 0.5 1', { rootIsCable: true });
  const c = NV.buildCell(m, { Ra: 100, nseg: { rule: 'fixed', n: 5 }, membrane: { default: { mech: 'pas', g: 1e-4, e: -65 } } });
  ok(c.n === 5 && Array.from(c.parent).join() === '-1,0,1,2,3');
  rel(c.gax[1], 1 / (NV.axialFactor(100) * 200), 1e-13, 'neighbours are joined by 200 um of 1 um cable');
  rel(c.area[2], Math.PI * 200, 1e-13);
  const m2 = NV.loadSWC(Y, { rootIsCable: true });
  throws(() => NV.buildCell(m2, { nseg: { rule: 'fixed', n: 3 } }), /single compartment/);
});

test('page: the Worker bundle and the embedded cells are built from the current files', () => {
  // app/sim.bundle.js is the text the page's Web Worker runs. It must be the validated sim/ files.
  const out = require('child_process').spawnSync(process.execPath, [require('path').join(__dirname, '..', 'tools', 'build_page.js'), '--check'], { encoding: 'utf8' });
  ok(out.status === 0, (out.stdout || '').trim());
});

// ------------------------------------------------------------------ geometry
test('geometry: a cylinder has area pi d L and resistance integral L / d^2', () => {
  const g = NV.segmentGeometry([[0, 0, 0, 2], [100, 0, 0, 2]], 5);
  let A = 0, r = 0; for (let i = 0; i < 5; i++) { A += g.area[i]; r += g.rl[i] + g.rr[i]; rel(g.area[i], Math.PI * 2 * 20, 1e-13); rel(g.rl[i], 10 / 4, 1e-13); rel(g.rr[i], 10 / 4, 1e-13); rel(g.dmean[i], 2, 1e-13); }
  rel(A, Math.PI * 2 * 100, 1e-13); rel(r, 100 / 4, 1e-13);
});
test('geometry: one truncated cone matches the closed forms', () => {
  const d1 = 3, d2 = 1, L = 50, g = NV.segmentGeometry([[0, 0, 0, d1], [0, L, 0, d2]], 1);
  rel(g.area[0], Math.PI * (d1 + d2) / 2 * Math.sqrt(L * L + ((d1 - d2) / 2) ** 2), 1e-13, 'side area');
  rel(g.rl[0] + g.rr[0], L / (d1 * d2), 1e-13, 'integral of dx/d^2');
});
test('geometry: cutting a section into more compartments changes no totals', () => {
  const rnd = mulberry32(7), pts = [[0, 0, 0, 2]];
  for (let i = 1; i < 23; i++) pts.push([pts[i - 1][0] + 3 + 9 * rnd(), 5 * rnd(), 5 * rnd(), 0.4 + 2 * rnd()]);
  const one = NV.segmentGeometry(pts, 1), A1 = one.area[0], R1 = one.rl[0] + one.rr[0];
  for (const n of [2, 3, 7, 22, 51]) {
    const g = NV.segmentGeometry(pts, n); let A = 0, R = 0;
    for (let i = 0; i < n; i++) { A += g.area[i]; R += g.rl[i] + g.rr[i]; }
    rel(A, A1, 1e-12, `area with ${n}`); rel(R, R1, 1e-12, `resistance with ${n}`);
  }
});
test('geometry: sample points that fall exactly on compartment edges are handled', () => {
  const pts = [[0, 0, 0, 1], [10, 0, 0, 2], [20, 0, 0, 2], [30, 0, 0, 1], [40, 0, 0, 1]];
  const g = NV.segmentGeometry(pts, 4);
  rel(g.rl[0] + g.rr[0], 10 / 2, 1e-13); rel(g.rl[1] + g.rr[1], 10 / 4, 1e-13); rel(g.rl[3] + g.rr[3], 10, 1e-13);
  rel(g.area[1], Math.PI * 2 * 10, 1e-13);
});
test('geometry: axial resistance in megaohms (100 um of 1 um fibre at 100 ohm cm = 127.32 megaohm)', () => {
  const g = NV.segmentGeometry([[0, 0, 0, 1], [100, 0, 0, 1]], 1);
  // SI: R = rho L / A = (1 ohm m)(100e-6 m) / (pi (0.5e-6 m)^2)
  const SI = 1 * 100e-6 / (Math.PI * 0.5e-6 * 0.5e-6) / 1e6;
  rel(NV.axialFactor(100) * (g.rl[0] + g.rr[0]), SI, 1e-13);
  close(SI, 127.32, 0.005);
});
test('geometry: the length constant and the d_lambda rule match hand calculations', () => {
  const pts = [[0, 0, 0, 1], [200, 0, 0, 1]];
  // lambda_100 = 1e5 sqrt(d / (4 pi f Ra cm)) = 474.13 um for d = 1 um, Ra = 35.4, cm = 1
  rel(NV.lambdaF(pts, 100, 35.4, 1), 1e5 * Math.sqrt(1 / (4 * Math.PI * 100 * 35.4 * 1)), 1e-13);
  close(NV.lambdaF(pts, 100, 35.4, 1), 474.13, 0.01);
  ok(NV.nsegDLambda(pts, 35.4, 1, 0.1, 100) === 5, '200 um of 1 um fibre -> 5');
  ok(NV.nsegDLambda([[0, 0, 0, 2], [200, 0, 0, 2]], 35.4, 1, 0.1, 100) === 3, '200 um of 2 um fibre -> 3');
  ok(NV.nsegDLambda([[0, 0, 0, 1], [10, 0, 0, 1]], 35.4, 1, 0.1, 100) === 1, 'short -> 1');
  for (const L of [37, 333, 1234]) ok(NV.nsegDLambda([[0, 0, 0, 0.7], [L, 0, 0, 0.7]], 35.4, 1, 0.1, 100) % 2 === 1, 'always odd');
});

// ------------------------------------------------------------------ cell
test('cell: nodes are parent-first, junctions have no membrane, areas add up', () => {
  const m = NV.loadSWC(syntheticSWC({ seed: 5 })), c = NV.buildCell(m, {});
  for (let i = 1; i < c.n; i++) ok(c.parent[i] >= 0 && c.parent[i] < i, 'parent before child');
  let A = 0; for (const s of m.sections) { const g = NV.segmentGeometry(s.pts, 1); A += g.area[0]; }
  rel(c.totals.area_um2, A, 1e-11, 'total area');
  let junc = 0; for (let i = 0; i < c.n; i++) if (c.segOf[i] < 0) { junc++; ok(c.area[i] === 0 && c.cap[i] === 0 && c.gL[i] === 0 && c.gNaBar[i] === 0); }
  ok(junc === m.sections.filter(s => s.id > 0 && s.nChildren > 0).length, 'one junction per section that has branches');
  ok(c.totals.compartments === c.sections.reduce((a, s) => a + s.nseg, 0));
});
test('cell: unit conversions (20 um soma: 1256.6 um2, 12.566 pF, 1.508 uS sodium, 3.770 nS leak)', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1'), {});
  ok(c.n === 1);
  const cm2 = Math.PI * 20e-4 * 20e-4;               // area in cm²
  rel(c.area[0], Math.PI * 400, 1e-13);
  rel(c.cap[0], 1e-6 * cm2 * 1e9, 1e-13, 'nF');        // 1 µF/cm² x area, in nF
  rel(c.gNaBar[0], 0.12 * cm2 * 1e6, 1e-13, 'µS');
  rel(c.gKBar[0], 0.036 * cm2 * 1e6, 1e-13, 'µS');
  rel(c.gL[0], 0.0003 * cm2 * 1e6, 1e-13, 'µS');
  close(c.cap[0] * 1e3, 12.566, 0.001); close(c.gNaBar[0], 1.508, 0.001); close(c.gL[0] * 1e3, 3.770, 0.001);
});
test('cell: conductance between compartments of a cylinder, and onto the soma', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1\n2 3 10 0 0 1 1\n3 3 310 0 0 1 2'), { Ra: 100, nseg: { rule: 'fixed', n: 3 } });
  const k = NV.axialFactor(100);                       // MΩ per (1/µm)
  rel(c.gax[1], 1 / (k * 50 / 4), 1e-13, 'first compartment to the soma: its own first half only');
  rel(c.gax[2], 1 / (k * 100 / 4), 1e-13, 'between neighbours: two halves');
  ok(c.parent[1] === 0 && c.parent[2] === 1 && c.parent[3] === 2);
});
test('cell: passive dendrites, active soma and axon by type', () => {
  const m = NV.loadSWC(syntheticSWC({ seed: 2 }));
  const c = NV.buildCell(m, { membrane: { 1: NV.HH, 2: NV.HH, default: NV.PAS } });
  for (let i = 0; i < c.n; i++) {
    if (c.segOf[i] < 0) continue;
    const type = m.sections[c.secOf[i]].type;
    if (type === 3) { ok(c.gNaBar[i] === 0 && c.gKBar[i] === 0 && c.eL[i] === -70); rel(c.gL[i], 0.001 * c.area[i] * 1e-2, 1e-13); }
    else { ok(c.gNaBar[i] > 0 && c.eL[i] === -54.3); }
  }
});
test('cell: nodeAt picks the compartment the way NEURON picks a segment', () => {
  const c = NV.buildCell(NV.loadSWC(Y), { nseg: { rule: 'fixed', n: 5 } }), f = c.sections[1].first;
  ok(c.nodeAt(1, 0) === f && c.nodeAt(1, 0.19) === f && c.nodeAt(1, 0.2) === f + 1 && c.nodeAt(1, 0.5) === f + 2 && c.nodeAt(1, 1) === f + 4);
});
test('cell: the compartment rules (fixed, max_length, d_lambda) give the stated counts', () => {
  const m = NV.loadSWC(Y);
  ok(NV.buildCell(m, { nseg: { rule: 'fixed', n: 7 } }).sections[1].nseg === 7);
  ok(NV.buildCell(m, { nseg: { rule: 'max_length', um: 30 } }).sections[1].nseg === 7, '200/30 -> 7');
  ok(NV.buildCell(m, {}).sections[1].nseg === 3 && NV.buildCell(m, {}).sections[0].nseg === 1);
  ok(NV.buildCell(m, { nsegBySection: { 2: 9 } }).sections[2].nseg === 9);
});

// ------------------------------------------------------------------ solver
// plain Gaussian elimination with pivoting, used only to check the tree solver
function denseSolve(A, b) {
  const n = b.length; A = A.map(r => r.slice()); b = b.slice();
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const x = new Array(n);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; }
  return x;
}
// the step's linear system written out in full, independently of solver.js
function denseStep(sim) {
  const c = sim.cell, n = c.n, dt = sim.dt;
  const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const gna = c.gNaBar[i] * (1 - sim.blockNa) * sim.m[i] ** 3 * sim.h[i], gk = c.gKBar[i] * (1 - sim.blockK) * sim.nGate[i] ** 4;
    A[i][i] += c.cap[i] / dt + c.gL[i] + gna + gk;
    b[i] += -(c.gL[i] * (sim.V[i] - c.eL[i]) + gna * (sim.V[i] - c.ena) + gk * (sim.V[i] - c.ek));
    if (i > 0) { const p = c.parent[i], g = c.gax[i]; A[i][i] += g; A[p][p] += g; A[i][p] -= g; A[p][i] -= g; b[i] += g * (sim.V[p] - sim.V[i]); b[p] -= g * (sim.V[p] - sim.V[i]); }
  }
  const tMid = (sim.k + 0.5) * dt;
  for (const cl of sim.clamps) if (tMid >= cl.delay && tMid < cl.delay + cl.dur) b[cl.node] += cl.amp;
  const dV = denseSolve(A, b);
  return Array.from(sim.V, (v, i) => v + dV[i]);
}

test('solver: the tree solve equals a dense solve of the same equations (branching cell, 12 steps)', () => {
  const c = NV.buildCell(NV.loadSWC(syntheticSWC({ stems: 3, depth: 5, seed: 11 })), { membrane: { 1: NV.HH, 2: NV.HH, default: NV.PAS } });
  ok(c.n > 150, 'cell has ' + c.n + ' nodes');
  const sim = new NV.Simulation(c, { dt: 0.025 });
  const rnd = mulberry32(4); for (let i = 0; i < c.n; i++) sim.V[i] = -80 + 60 * rnd();   // an arbitrary uneven start
  sim.addClamp({ node: 0, delay: 0, dur: 1, amp: 0.7 }); sim.addClamp({ node: c.n - 1, delay: 0.1, dur: 1, amp: -0.2 });
  let worst = 0;
  for (let s = 0; s < 12; s++) { const want = denseStep(sim); sim.step(); for (let i = 0; i < c.n; i++) worst = Math.max(worst, Math.abs(sim.V[i] - want[i])); }
  ok(worst < 1e-10, 'largest difference ' + worst + ' mV');
});
test('solver: with no leak, the charge put in equals the charge on the membrane', () => {
  const c = NV.buildCell(NV.loadSWC(syntheticSWC({ seed: 9 })), { membrane: { default: { mech: 'pas', g: 0, e: -70 } } });
  const sim = new NV.Simulation(c, { dt: 0.025, vInit: -70 });
  sim.addClamp({ node: c.nodeAt(5, 0.5), delay: 1, dur: 2, amp: 0.3 });
  sim.run(10);
  let Q = 0; for (let i = 0; i < c.n; i++) Q += c.cap[i] * (sim.V[i] + 70);      // nF x mV = pC
  rel(Q, 0.3 * 2, 1e-9, 'pC');                                                    // nA x ms = pC
});
test('solver: one passive compartment follows the backward-Euler recurrence exactly', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1'), { membrane: { default: NV.PAS } });
  const sim = new NV.Simulation(c, { dt: 0.1, vInit: -55 });
  sim.addClamp({ node: 0, delay: 0, dur: 1e9, amp: 0.02 });
  const g = c.gL[0], C = c.cap[0], Vinf = -70 + 0.02 / g, rho = (C / 0.1) / (C / 0.1 + g);
  const r = sim.run(50);
  for (const k of [1, 2, 10, 100, 500]) close(r.v[0][k], Vinf + (-55 - Vinf) * rho ** k, 1e-11, `step ${k}`);
});
test('solver: a passive cell that starts at its leak potential does not move', () => {
  const c = NV.buildCell(NV.loadSWC(syntheticSWC({ seed: 6 })), { membrane: { default: NV.PAS } });
  const sim = new NV.Simulation(c, { vInit: -70 }); sim.run(5);
  for (let i = 0; i < c.n; i++) ok(sim.V[i] === -70, 'node ' + i + ' moved to ' + sim.V[i]);
});
test('solver: two identical branches carry identical voltages', () => {
  const c = NV.buildCell(NV.loadSWC(Y), { nseg: { rule: 'fixed', n: 5 } });
  const sim = new NV.Simulation(c, {}); sim.addClamp({ node: 0, delay: 1, dur: 1, amp: 1 });
  const a = c.sections[2].first, b = c.sections[3].first, r = sim.run(15, [a, b, a + 4, b + 4]);
  for (let k = 0; k < r.t.length; k++) { ok(r.v[0][k] === r.v[1][k] && r.v[2][k] === r.v[3][k], 'differs at step ' + k); }
});
test('solver: the electrode switches on at the first step whose middle is inside its on-time', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1'), { membrane: { default: NV.PAS } });
  const sim = new NV.Simulation(c, { dt: 0.025, vInit: -70 }); sim.addClamp({ node: 0, delay: 1, dur: 0.5, amp: 0.1 });
  const r = sim.run(3);
  ok(r.t.length === 121 && r.t[0] === 0 && Math.abs(r.t[120] - 3) < 1e-12, 'samples at 0, dt, ..., 3 ms');
  ok(r.v[0][40] === -70 && r.v[0][41] > -70, 'first moves in the step from 1.000 to 1.025 ms');
  ok(r.v[0][60] > r.v[0][59] && r.v[0][61] < r.v[0][60], 'last pushed in the step from 1.475 to 1.500 ms');
});
test('solver: gates start at their resting values and stay between 0 and 1', () => {
  const c = NV.buildCell(NV.loadSWC(Y), {}), sim = new NV.Simulation(c, {});
  const r0 = NV.hhRates(-65, 1, {});
  ok(sim.m[0] === r0.minf && sim.h[0] === r0.hinf && sim.nGate[0] === r0.ninf);
  close(r0.minf, 0.0529, 1e-4); close(r0.hinf, 0.5961, 1e-4); close(r0.ninf, 0.3177, 1e-4);   // textbook resting values
  sim.addClamp({ node: 0, delay: 1, dur: 30, amp: 2 });
  for (let s = 0; s < 2000; s++) { sim.step(); for (const i of sim.active) ok(sim.m[i] >= 0 && sim.m[i] <= 1 && sim.h[i] >= 0 && sim.h[i] <= 1 && sim.nGate[i] >= 0 && sim.nGate[i] <= 1 && Number.isFinite(sim.V[i]), 'out of range at step ' + s); }
});
test('rates: the two removable singularities are continuous', () => {
  const a = NV.hhRates(-40 - 1e-9, 1, {}).minf, b = NV.hhRates(-40, 1, {}).minf, c2 = NV.hhRates(-40 + 1e-9, 1, {}).minf;
  close(a, b, 1e-9); close(b, c2, 1e-9);
  const d = NV.hhRates(-55 - 1e-9, 1, {}).ninf, e = NV.hhRates(-55, 1, {}).ninf; close(d, e, 1e-9);
  rel(NV.q10Of(16.3), 3, 1e-14); ok(NV.q10Of(6.3) === 1);
  rel(NV.hhRates(-30, 3, {}).mtau * 3, NV.hhRates(-30, 1, {}).mtau, 1e-14, 'q10 divides every time constant');
});
// Behaviour checks. These only ask "does it act like a neuron at all"; numbers come later.
test('behaviour: a soma fires with current, stays quiet without, and the blocks do what they say', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1'), {});
  const run = (amp, bNa, bK) => { const s = new NV.Simulation(c, {}); s.blockNa = bNa; s.blockK = bK; s.addClamp({ node: 0, delay: 5, dur: 40, amp }); const r = s.run(50); return { r, spikes: NV.spikeTimes(r.t, r.v[0]), max: Math.max(...r.v[0]), end: r.v[0][r.v[0].length - 1] }; };
  const quiet = run(0, 0, 0), fire = run(0.2, 0, 0), noNa = run(0.2, 1, 0), noK = run(0.2, 0, 1);
  ok(quiet.spikes.length === 0 && Math.abs(quiet.end + 65) < 0.5, 'rest near -65 mV, got ' + quiet.end);
  ok(fire.spikes.length >= 2 && fire.max > 20 && fire.max < 50, `fires repeatedly, peak ${fire.max.toFixed(1)} mV, ${fire.spikes.length} spikes`);
  ok(noNa.spikes.length === 0 && noNa.max < -20, 'no spike with sodium channels blocked');
  ok(noK.spikes.length === 1 && noK.end > -40, 'with potassium channels blocked it fires once and does not come back down');
});
test('behaviour: a spike started at the soma reaches the tips later than the trunk', () => {
  const c = NV.buildCell(NV.loadSWC(Y), {}), sim = new NV.Simulation(c, {}); sim.addClamp({ node: 0, delay: 1, dur: 1, amp: 1 });
  const r = sim.run(20, [0, c.nodeAt(1, 0.5), c.nodeAt(2, 1)]);
  const t = r.v.map(v => NV.spikeTimes(r.t, v)[0]);
  ok(t[0] < t[1] && t[1] < t[2], 'order of arrival ' + t.map(x => x && x.toFixed(3)).join(' < '));
});
test('behaviour: warmer is faster (spike is narrower at 16.3 C than at 6.3 C)', () => {
  const c = NV.buildCell(NV.loadSWC('1 1 0 0 0 10 -1'), {});
  const width = (celsius) => { const s = new NV.Simulation(c, { celsius, dt: 0.005 }); s.addClamp({ node: 0, delay: 1, dur: 0.5, amp: 0.6 }); const r = s.run(15); let w = 0; for (const v of r.v[0]) if (v > -20) w += 0.005; return w; };
  const cold = width(6.3), warm = width(16.3);
  ok(cold > 0 && warm > 0 && warm < 0.6 * cold, `width ${cold.toFixed(2)} ms cold, ${warm.toFixed(2)} ms warm`);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) { console.log('failed: ' + fails.join(' | ')); process.exit(1); }
