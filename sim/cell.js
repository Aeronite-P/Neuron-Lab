/* =============================================================================
   CELL: from sections to a tree of compartments ready to simulate
   -----------------------------------------------------------------------------
   Every compartment becomes a "node" with one voltage. The nodes form a tree:
     - the soma is node 0 (a soma with branches is always a single compartment; a cell that
       is one unbranched section and nothing else may have many, for cable tests);
     - each section adds its `nseg` compartments in order, each one's parent being the one
       before it;
     - a section that has branches hanging from its far end gets one extra node there, a
       "junction" with no membrane (zero area). Its children attach to it. NEURON has the
       same zero-area node at the end of a section, so the two trees match node for node.
   Nodes are numbered so that a parent always has a smaller number than its children
   (Hines ordering). The solver relies on that.

   Units of the arrays built here (absolute, per node):
     area µm²   cap nF   gNaBar, gKBar, gL µS   eL mV   gax µS (conductance to the parent node)
   Conversions from the per-area values in the spec:
     cap  [nF] = cm [µF/cm²] x area [µm²] x 1e-5
     g    [µS] = g  [S/cm²]  x area [µm²] x 1e-2
     gax  [µS] = 1 / (axial resistance of the two half compartments in MΩ)
   ========================================================================== */
(function (NV) {
  'use strict';

  function chooseNseg(sec, rule, Ra, cm) {
    if (sec.fixedNseg) return sec.fixedNseg;
    if (rule.rule === 'fixed') return rule.n;
    if (rule.rule === 'max_length') { const k = Math.max(1, Math.ceil(sec.L / rule.um)); return k % 2 ? k : k + 1; }
    if (rule.rule === 'd_lambda') return NV.nsegDLambda(sec.pts, Ra, cm, rule.dLambda, rule.freq);
    throw new Error(`unknown compartment rule "${rule.rule}"`);
  }

  function buildCell(morph, spec) {
    spec = Object.assign({}, NV.DEFAULTS, spec || {});
    const Ra = spec.Ra, cm = spec.cm, kAx = NV.axialFactor(Ra);
    const rule = spec.nseg || { rule: 'd_lambda', dLambda: 0.1, freq: 100 };
    const membrane = spec.membrane || { default: NV.HH };
    const secs = morph.sections;

    // 1. compartments per section, and node numbers
    const info = new Array(secs.length);
    let n = 0;
    for (const s of secs) {
      const nseg = (spec.nsegBySection && spec.nsegBySection[s.id]) || chooseNseg(s, rule, Ra, cm);
      const geo = NV.segmentGeometry(s.pts, nseg);
      const first = n; n += nseg;
      let junction = -1;
      if (s.id === 0) { if (nseg !== 1 && secs.length > 1) throw new Error('a root section with branches must be a single compartment'); }
      else if (s.nChildren > 0) junction = n++;
      info[s.id] = { id: s.id, type: s.type, parent: s.parent, nseg, first, junction, L: geo.L, ds: geo.ds, geo };
    }

    // 2. per-node arrays
    const F = () => new Float64Array(n);
    const cell = {
      n, parent: new Int32Array(n), gax: F(), area: F(), cap: F(), gNaBar: F(), gKBar: F(), gL: F(), eL: F(),
      secOf: new Int32Array(n), segOf: new Int32Array(n), pos: new Float32Array(3 * n),
      ena: spec.ena, ek: spec.ek, Ra, cm, sections: info, spec
    };
    cell.parent[0] = -1;
    for (const s of secs) {
      const I = info[s.id], g = I.geo;
      const mem = membrane[s.type] || membrane.default || NV.HH;
      const attach = s.id === 0 ? -1 : (s.parent === 0 ? 0 : info[s.parent].junction);
      for (let k = 0; k < I.nseg; k++) {
        const i = I.first + k, A = g.area[k];
        cell.secOf[i] = s.id; cell.segOf[i] = k;
        cell.area[i] = A; cell.cap[i] = cm * A * 1e-5;
        if (mem.mech === 'hh') {
          cell.gNaBar[i] = mem.gnabar * A * 1e-2; cell.gKBar[i] = mem.gkbar * A * 1e-2;
          cell.gL[i] = mem.gl * A * 1e-2; cell.eL[i] = mem.el;
        } else if (mem.mech === 'pas') {
          cell.gL[i] = mem.g * A * 1e-2; cell.eL[i] = mem.e;
        } else throw new Error(`unknown membrane mechanism "${mem.mech}"`);
        if (s.id > 0 || k > 0) {
          cell.parent[i] = k === 0 ? attach : i - 1;
          // resistance from this node's middle back to its parent node, MΩ
          const R = kAx * (k === 0 ? g.rl[0] : g.rr[k - 1] + g.rl[k]);
          cell.gax[i] = 1 / R;
        }
        const p = NV.pointAt(s.pts, g.arc, (k + 0.5) * g.ds);
        cell.pos[3 * i] = p[0]; cell.pos[3 * i + 1] = p[1]; cell.pos[3 * i + 2] = p[2];
      }
      if (I.junction >= 0) {
        const i = I.junction, last = s.pts[s.pts.length - 1];
        cell.secOf[i] = s.id; cell.segOf[i] = -1;
        cell.parent[i] = I.first + I.nseg - 1;
        cell.gax[i] = 1 / (kAx * g.rr[I.nseg - 1]);
        cell.pos[3 * i] = last[0]; cell.pos[3 * i + 1] = last[1]; cell.pos[3 * i + 2] = last[2];
      }
    }
    for (let i = 1; i < n; i++) if (!(cell.parent[i] < i)) throw new Error('internal: nodes are not in parent-first order');

    let areaSum = 0, compartments = 0;
    for (let i = 0; i < n; i++) { areaSum += cell.area[i]; if (cell.segOf[i] >= 0) compartments++; }
    cell.totals = { nodes: n, compartments, junctions: n - compartments, area_um2: areaSum, capacitance_nF: cm * areaSum * 1e-5 };

    // node for a place on a section, the way NEURON picks a segment: x in [0, 1] along the section
    cell.nodeAt = (secId, x) => { const I = info[secId]; return I.first + Math.min(I.nseg - 1, Math.max(0, Math.floor(x * I.nseg))); };
    return cell;
  }

  NV.buildCell = buildCell;
})(typeof module === 'object' && module.exports ? require('./nv.js') : (self.NV = self.NV || {}));
