/* =============================================================================
   SWC: read a neuron shape and split it into unbranched sections
   -----------------------------------------------------------------------------
   An SWC file is a text table. Each row is one sample point of the neuron:

       id  type  x  y  z  radius  parent_id

   x, y, z and radius are in micrometres (µm). type is 1 soma, 2 axon, 3 basal dendrite,
   4 apical dendrite (other numbers are kept as they are). parent_id is the sample this one
   hangs from, or -1 for the root.

   Rules used here (each one is a choice; DECISIONS.md gives the reasons):
   1. Soma. All type-1 samples connected to the root form the soma, and the soma is ONE section.
      - one sample, or the three-sample NeuroMorpho convention: a cylinder whose length and
        diameter both equal 2 x the root radius (same surface area as the sphere);
      - an unbranched chain of soma samples: the chain itself, as truncated cones.
   2. Neurites. A section is a maximal unbranched run of samples of one type. It ends at a
      branch point, at a tip, or where the type changes.
   3. Where a section starts.
      - Parent is a soma sample: the section starts at its own first sample (the stretch from
        the soma sample to it lies inside the soma) and attaches to the middle of the soma.
      - Otherwise: the section starts at the parent sample, with the parent sample's position
        AND diameter, and attaches to the end of the parent's section. So the first piece of
        a branch is a cone from the parent's diameter to the branch's first diameter.
      (Both cases follow NEURON's own SWC importer, Import3D: read_swc.hoc. If the parent sample is
      of soma type and the branch is not, the branch starts with its own first diameter, as there.
      Known differences from Import3D: chain-shaped somas, and files not written depth-first.
      See MODEL.md.)
   4. Radii below `minRadius` (default 0.01 µm) are raised to it and counted.
   5. A point that repeats the one before it (same position and diameter) is merged. One at the
      same position with a different diameter is kept, as a step in diameter.
   6. Every coordinate and diameter is rounded to single precision (about 7 significant
      digits), because NEURON stores 3D points that way. SWC files carry fewer digits than
      that, so nothing measured is lost, and both simulators then hold the same numbers.
   Every departure from the file is counted in `warnings`.

   Option `rootIsCable: true` (used only by the cable tests) lets the root section be cut into
   many compartments like any other section. It is valid only for a cell with no branches.
   ========================================================================== */
(function (NV) {
  'use strict';

  const TYPE_NAMES = { 1: 'soma', 2: 'axon', 3: 'basal dendrite', 4: 'apical dendrite' };

  function parseSWC(text) {
    const samples = [], comments = [];
    const lines = String(text).split(/\r?\n/);
    for (let ln = 0; ln < lines.length; ln++) {
      const raw = lines[ln].trim();
      if (!raw) continue;
      if (raw[0] === '#') { comments.push(raw); continue; }
      const f = raw.split(/[\s,]+/);
      if (f.length < 7) throw new Error(`SWC line ${ln + 1}: expected 7 fields, found ${f.length}`);
      const s = { id: +f[0], type: +f[1], x: +f[2], y: +f[3], z: +f[4], r: +f[5], parent: +f[6] };
      for (const k in s) if (!Number.isFinite(s[k])) throw new Error(`SWC line ${ln + 1}: "${k}" is not a number`);
      samples.push(s);
    }
    if (!samples.length) throw new Error('SWC: no sample points found');
    return { samples, comments };
  }

  // distance between two points, with the differences in single precision (see geometry.js)
  const dist = (a, b) => { const f = Math.fround, x = f(a[0] - b[0]), y = f(a[1] - b[1]), z = f(a[2] - b[2]); return Math.sqrt(x * x + y * y + z * z); };

  // drop a point that repeats the one before it (same position AND same diameter). A point at the
  // same position with a different diameter is kept: it is a step in diameter, and NEURON keeps it
  // too (a piece of zero length whose side is a flat ring). Returns the cleaned list and how many went.
  function mergeCoincident(pts) {
    const out = [pts[0]]; let merged = 0;
    for (let i = 1; i < pts.length; i++) {
      const prev = out[out.length - 1];
      if (dist(pts[i], prev) < 1e-9 && pts[i][3] === prev[3]) merged++; else out.push(pts[i]);
    }
    return { pts: out, merged };
  }
  const pathLength = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i], pts[i - 1]); return L; };

  function buildMorphology(parsed, opts) {
    opts = opts || {};
    const minR = opts.minRadius != null ? opts.minRadius : 0.01;
    const S = parsed.samples, warnings = [];
    const index = new Map();
    S.forEach((s, i) => { if (index.has(s.id)) throw new Error(`SWC: sample id ${s.id} appears twice`); index.set(s.id, i); });
    const kids = S.map(() => []), roots = [];
    S.forEach((s, i) => {
      if (s.parent === -1) { roots.push(i); return; }
      const p = index.get(s.parent);
      if (p === undefined) throw new Error(`SWC: sample ${s.id} names a parent (${s.parent}) that is not in the file`);
      if (p === i) throw new Error(`SWC: sample ${s.id} is its own parent`);
      kids[p].push(i);
    });
    if (!roots.length) throw new Error('SWC: no root (no sample with parent -1)');
    const root = roots.find(i => S[i].type === 1);
    if (root === undefined) throw new Error('SWC: the root is not a soma sample (type 1). Cells without a soma are not supported.');

    // samples reachable from the chosen root (a loop in the file would show up as unreachable samples)
    const inTree = new Uint8Array(S.length); let reach = 0;
    for (const st = [root]; st.length;) { const i = st.pop(); if (inTree[i]) continue; inTree[i] = 1; reach++; for (const k of kids[i]) st.push(k); }
    if (reach < S.length) warnings.push(`${S.length - reach} of ${S.length} samples are not connected to the soma root and were left out`);

    let raised = 0;
    const R = S.map(s => { if (!(s.r >= minR)) { raised++; return minR; } return s.r; });
    if (raised) warnings.push(`${raised} samples had a radius below ${minR} µm; raised to ${minR} µm`);

    // ---- soma: the type-1 samples connected to the root through type-1 samples
    const isSoma = new Uint8Array(S.length), somaList = [];
    for (const st = [root]; st.length;) { const i = st.pop(); isSoma[i] = 1; somaList.push(i); for (const k of kids[i]) if (S[k].type === 1) st.push(k); }
    const somaKids = i => kids[i].filter(k => isSoma[k]);
    const f32 = Math.fround;
    const P = i => [f32(S[i].x), f32(S[i].y), f32(S[i].z)];
    const D = i => f32(2 * R[i]);   // diameter of sample i
    let somaPts, somaKind;
    // a sphere is drawn as a cylinder along x with length = diameter. The ends are computed the way
    // NEURON's importer computes them, in single precision: centre (rounded) -/+ diameter (rounded) / 2
    const c = P(root), dSoma = D(root);
    const sphere = () => [[f32(c[0] - dSoma / 2), c[1], c[2], dSoma], [f32(c[0] + dSoma / 2), c[1], c[2], dSoma]];
    // NeuroMorpho's three-sample soma is a sphere only under NEURON's conditions (read_swc.hoc,
    // neuromorph_3point_soma): two side samples on the root, with no children, the same radius as
    // the root, and together about one diameter long (within 1 %).
    const side = somaKids(root);
    const threePoint = somaList.length === 3 && side.length === 2 && side.every(k => kids[k].length === 0 && S[k].r === S[root].r) &&
      Math.abs(side.reduce((a, k) => a + Math.hypot(S[k].x - S[root].x, S[k].y - S[root].y, S[k].z - S[root].z), 0) / (2 * S[root].r) - 1) < 0.01;
    if (somaList.length === 1) {
      somaKind = 'one sample (sphere, drawn as a cylinder with length = diameter)';
      somaPts = sphere();
    } else if (threePoint) {
      somaKind = 'three samples (NeuroMorpho convention: a cylinder with length = diameter)';
      somaPts = sphere();
    } else if (somaList.every(i => somaKids(i).length <= 1)) {
      somaKind = `chain of ${somaList.length} samples (truncated cones)`;
      somaPts = [];
      for (let i = root; ;) { somaPts.push([...P(i), D(i)]); const k = somaKids(i); if (!k.length) break; i = k[0]; }
      const m = mergeCoincident(somaPts); somaPts = m.pts;
      if (somaPts.length < 2) throw new Error('SWC: the soma samples all sit at one position');
    } else {
      throw new Error(`SWC: the soma is a branched set of ${somaList.length} samples, which is not supported` +
        (somaList.length === 3 ? ' (three soma samples that do not meet NeuroMorpho\'s sphere convention: equal radii, about one diameter long, no branches on the side samples)' : ''));
    }

    const sections = [{ id: 0, type: 1, parent: -1, pts: somaPts, sampleIds: somaList.map(i => S[i].id), onSoma: false, fixedNseg: opts.rootIsCable ? 0 : 1 }];
    let padded = 0, mergedPts = 0, emptySections = 0, strayType1 = 0;

    // ---- neurites, depth first, children in file order
    const stack = [];
    const pushKids = (owner, parentSec, viaSoma) => {
      const list = kids[owner].filter(k => !isSoma[k]);
      for (let q = list.length - 1; q >= 0; q--) stack.push({ start: list[q], parentSec, from: viaSoma ? -1 : owner });
    };
    for (let q = somaList.length - 1; q >= 0; q--) pushKids(somaList[q], 0, true);
    while (stack.length) {
      const job = stack.pop();
      const type = S[job.start].type;
      if (type === 1) strayType1++;
      let pts = [];
      const ids = [];
      // a branch starts at its parent sample, with the parent's diameter, unless the parent sample
      // is of type 1 (soma) and the branch is not: then with its own first diameter (read_swc.hoc)
      if (job.from >= 0) pts.push([...P(job.from), S[job.from].type === 1 && type !== 1 ? D(job.start) : D(job.from)]);
      let cur = job.start;
      for (;;) {
        pts.push([...P(cur), D(cur)]); ids.push(S[cur].id);
        const k = kids[cur];
        if (k.length === 1 && S[k[0]].type === type) cur = k[0]; else break;
      }
      if (job.from < 0 && pts.length === 1) {   // a lone sample on the soma: give it length back to its soma sample
        const ps = index.get(S[job.start].parent);
        pts.unshift([...P(ps), pts[0][3]]); padded++;
      }
      const m = mergeCoincident(pts); pts = m.pts; mergedPts += m.merged;
      if (pts.length < 2 || pathLength(pts) === 0) {   // no length at all: its children hang from where it would have been
        emptySections++;
        const list = kids[cur];
        for (let q = list.length - 1; q >= 0; q--) stack.push({ start: list[q], parentSec: job.parentSec, from: job.from < 0 ? -1 : cur });
        continue;
      }
      const id = sections.length;
      sections.push({ id, type, parent: job.parentSec, pts, sampleIds: ids, onSoma: job.from < 0 });
      pushKids(cur, id, false);
    }
    if (padded) warnings.push(`${padded} sections were a single sample on the soma; each was extended back to its soma sample`);
    if (mergedPts) warnings.push(`${mergedPts} points sat exactly on the point before them and were merged`);
    if (emptySections) warnings.push(`${emptySections} sections had no length and were removed (their branches were kept)`);
    if (strayType1) warnings.push(`${strayType1} sections are marked as soma (type 1) but are not part of the soma; they are treated as neurites of type 1`);

    const nKids = new Int32Array(sections.length);
    for (const s of sections) if (s.parent >= 0) nKids[s.parent]++;
    let total = 0; const byType = {};
    for (const s of sections) {
      let L = 0; for (let i = 1; i < s.pts.length; i++) L += dist(s.pts[i], s.pts[i - 1]);
      s.L = L; s.nChildren = nKids[s.id];
      if (s.id > 0) total += L;
      const t = byType[s.type] || (byType[s.type] = { name: TYPE_NAMES[s.type] || `type ${s.type}`, sections: 0, length: 0 });
      t.sections++; t.length += L;
    }
    return {
      sections, warnings, somaKind,
      stats: {
        samplesInFile: S.length, samplesUsed: reach, sections: sections.length,
        neuriteLength_um: total, byType,
        branchPoints: sections.filter(s => s.id > 0 && s.nChildren > 1).length,
        tips: sections.filter(s => s.id > 0 && s.nChildren === 0).length
      }
    };
  }

  NV.TYPE_NAMES = TYPE_NAMES;
  NV.parseSWC = parseSWC;
  NV.buildMorphology = buildMorphology;
  NV.loadSWC = (text, opts) => buildMorphology(parseSWC(text), opts);
})(typeof module === 'object' && module.exports ? require('./nv.js') : (self.NV = self.NV || {}));
