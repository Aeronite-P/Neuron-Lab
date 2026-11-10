/* =============================================================================
   NEURON GEOMETRY: procedural, anatomically believable, neon outline style
   -----------------------------------------------------------------------------
   Parts (all built here):
     dendrites      branching input tree with organic, slightly irregular curves
     soma           cell body (irregular sphere) with a faint nucleus outline
     hillock + AIS  the taper into the axon, and the axon initial segment
     axon           long output cable; myelin sheaths with nodes of Ranvier
     terminals      branching ends with boutons; one faces the next cell
     inputs         small boutons of OTHER neurons touching dendrite tips
   What the glow means:
     - dendrite pulses = input voltage spreading toward the soma (fading);
                         these are choreographed (timed by hand), not computed
     - soma / AIS glow = their voltage (from the model in the tour stages)
     - axon glow       = voltage along the axon, from the cable model
     - node rings      = Na⁺ current flowing in at that node (bright), or
                         recovering after firing (dim grey)
   ========================================================================== */
window.NF = window.NF || {};
NF.neuron = (function () {

  const VERT = `
    attribute float aS;      // path distance from the soma (dendrites)
    attribute float aX;      // 0..1 position along the axon
    varying float vFres; varying float vS; varying float vX;
    void main() {
      vS = aS; vX = aX;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vec3 n = normalize(normalMatrix * normal);
      vec4 mv = viewMatrix * wp;
      vFres = 1.0 - abs(dot(n, normalize(-mv.xyz)));
      gl_Position = projectionMatrix * mv;
    }`;
  const FRAG = `
    uniform vec3 uColor; uniform float uRim; uniform float uPower; uniform float uFill;
    uniform float uFade; uniform float uSat; uniform float uBright;
    uniform float uGlow;             // uniform voltage glow for the whole part
    uniform vec4 uPulse[4];          // x = centre (path distance), y = amplitude, z = width
    uniform sampler2D uVtex;         // voltage along the axon (0..1 brightness)
    uniform float uUseTex; uniform float uTexGain;
    uniform float uTint;             // 1: the glow takes the part's own hue (dendrite inputs), 0: signal white
    varying float vFres; varying float vS; varying float vX;
    void main() {
      float rim = pow(vFres, uPower);
      vec3 col = uColor * (uFill + uRim * rim);
      float g = uGlow;
      for (int i = 0; i < 4; i++) {
        float d = (vS - uPulse[i].x) / max(uPulse[i].z, 1e-3);
        g += uPulse[i].y * exp(-d * d);
      }
      if (uUseTex > 0.5) g += texture2D(uVtex, vec2(vX, 0.5)).r * uTexGain;
      // soft knee: linear up to 0.6, then eases toward 0.9 so a strong signal
      // never clips to a flat white blob (the structure under it stays readable)
      float gk = g < 0.6 ? g : 0.6 + 0.3 * (1.0 - exp(-(g - 0.6) / 0.3));
      // tinted parts glow in their own hue (normalized, saturation +15 %) and
      // peak at 0.85 of white, so a lit dendrite reads as neon, not chalk
      vec3 gc = vec3(1.0); float core = 0.18;
      if (uTint > 0.5) {
        core = 0.45;
        vec3 c = uColor / max(max(uColor.r, uColor.g), max(uColor.b, 1e-3));
        float cl = dot(c, vec3(0.299, 0.587, 0.114));
        gc = clamp(vec3(cl) + (c - vec3(cl)) * 1.15, 0.0, 1.0);
      }
      col += gc * gk * (core + (1.0 - core) * pow(vFres, 1.1)) * (uTint > 0.5 ? 1.8 : 1.0);
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, uSat) * uBright;
      if (uTint > 0.5) col = min(col, vec3(0.85));
      gl_FragColor = vec4(col * uFade, 1.0);
    }`;

  // --- small helpers -----------------------------------------------------------------
  function rnd(seed) { return NF.model.mulberry32(seed); }
  function randUnitAround(r, dir, spread) {
    // random direction within ~spread radians of dir
    const v = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    return dir.clone().addScaledVector(v, Math.tan(spread)).normalize();
  }
  // Tube along points with per-point radii (parallel-transport frames, no twisting).
  // Adds per-vertex attributes aS (path distance) and aX (axon fraction).
  function tube(points, radii, radial, sStart, sDir, xArr) {
    const n = points.length;
    const pos = [], nor = [], aS = [], aX = [], idx = [];
    const T = [], N = [], B = [];
    for (let i = 0; i < n; i++) {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
      T.push(b.clone().sub(a).normalize());
    }
    let nn = new THREE.Vector3(0, 1, 0);
    if (Math.abs(T[0].dot(nn)) > 0.9) nn.set(1, 0, 0);
    nn.sub(T[0].clone().multiplyScalar(T[0].dot(nn))).normalize();
    let s = sStart || 0;
    for (let i = 0; i < n; i++) {
      if (i > 0) {
        nn = nn.clone().sub(T[i].clone().multiplyScalar(T[i].dot(nn))).normalize();
        s += points[i].distanceTo(points[i - 1]) * (sDir || 1);
      }
      const bb = new THREE.Vector3().crossVectors(T[i], nn).normalize();
      N.push(nn); B.push(bb);
      for (let k = 0; k < radial; k++) {
        const ang = k / radial * Math.PI * 2;
        const c = Math.cos(ang), sn = Math.sin(ang);
        const dx = nn.x * c + bb.x * sn, dy = nn.y * c + bb.y * sn, dz = nn.z * c + bb.z * sn;
        pos.push(points[i].x + dx * radii[i], points[i].y + dy * radii[i], points[i].z + dz * radii[i]);
        nor.push(dx, dy, dz);
        aS.push(s); aX.push(xArr ? xArr[i] : 0);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < radial; k++) {
      const a = i * radial + k, b = i * radial + (k + 1) % radial, c = (i + 1) * radial + k, d = (i + 1) * radial + (k + 1) % radial;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
    g.setAttribute('aX', new THREE.Float32BufferAttribute(aX, 1));
    g.setIndex(idx);
    return g;
  }
  // Organic curve: start, direction, length, wobble → sampled points
  function organicPath(r, start, dir, len, wobble, samples) {
    const ctrl = [start.clone()];
    let d = dir.clone(), p = start.clone();
    const k = 4;
    for (let i = 1; i <= k; i++) {
      d = randUnitAround(r, d, wobble);
      p = p.clone().addScaledVector(d, len / k);
      ctrl.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
    return { pts: curve.getSpacedPoints(samples), endDir: d, curve };
  }

  function build(ctx) {
    const r = rnd(20261109);
    const group = new THREE.Group();
    group.name = 'neuron';
    const C = NF.COLORS;
    const dummyTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    dummyTex.needsUpdate = true;
    const mats = [];
    function mat(o) {
      o = o || {};
      const m = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(o.color || C.struct) },
          uRim: { value: (o.rim != null ? o.rim : 1.0) * 0.95 }, uPower: { value: (o.power != null ? o.power : 2.4) + 1.2 },
          uFill: { value: o.fill != null ? o.fill * 0.5 : 0.012 },
          uFade: { value: 1 }, uSat: { value: 1 }, uBright: { value: 1 }, uGlow: { value: 0 },
          uPulse: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
          uVtex: { value: o.tex || dummyTex }, uUseTex: { value: o.tex ? 1 : 0 }, uTexGain: { value: o.texGain || 1 },
          uTint: { value: o.tint ? 1 : 0 }
        },
        vertexShader: VERT, fragmentShader: FRAG,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
      });
      m.userData.part = o.part || 'misc';
      m.userData.baseBright = 1;
      mats.push(m);
      return m;
    }

    // ---------------------------------------------------------------- soma
    const somaR = 1.05;
    const sg = new THREE.IcosahedronGeometry(somaR, 5);
    {
      const p = sg.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const u = v.clone().normalize();
        const bump = 0.06 * Math.sin(u.x * 3.1 + 1.3) * Math.sin(u.y * 2.7 + 0.4) + 0.05 * Math.sin(u.z * 4.3 + u.x * 1.7);
        const stretch = 1 + 0.1 * u.x;    // slightly pear-shaped toward the axon
        v.multiplyScalar((1 + bump) * stretch);
        p.setXYZ(i, v.x, v.y * 0.92, v.z * 0.95);
      }
      sg.computeVertexNormals();
      sg.setAttribute('aS', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
      sg.setAttribute('aX', new THREE.Float32BufferAttribute(new Float32Array(p.count), 1));
    }
    const somaMat = mat({ part: 'soma', power: 2.2, fill: 0.03 });
    const soma = new THREE.Mesh(sg, somaMat);
    group.add(soma);
    // nucleus: a real structure, drawn faintly
    const nucG = new THREE.IcosahedronGeometry(0.42, 3);
    nucG.setAttribute('aS', new THREE.Float32BufferAttribute(new Float32Array(nucG.attributes.position.count), 1));
    nucG.setAttribute('aX', new THREE.Float32BufferAttribute(new Float32Array(nucG.attributes.position.count), 1));
    const nucMat = mat({ part: 'soma', power: 3, rim: 0.35, fill: 0.0 });
    const nucleus = new THREE.Mesh(nucG, nucMat); nucleus.position.set(-0.12, 0.05, 0.05);
    group.add(nucleus);

    // ---------------------------------------------------------------- dendrites
    const branches = [];      // { mesh, mat, parent, sEnd, tip, depth }
    const tips = [];
    const primaryDirs = [
      [-1, 0.25, 0.1], [-0.6, 0.8, -0.2], [-0.5, -0.85, 0.15], [0.15, 0.95, 0.3], [0.1, -0.9, -0.35],
      [-0.7, 0.1, 0.75], [-0.5, 0.05, -0.85]
    ];
    function grow(start, dir, rad, depth, s0, parent) {
      const len = (depth === 0 ? 2.4 : 1.9) * (0.75 + 0.5 * r());
      const { pts, endDir } = organicPath(r, start, dir, len, depth === 0 ? 0.28 : 0.38, 26);
      const rEnd = rad * 0.72;
      const isTip = depth >= 2 || (depth === 1 && r() < 0.18);
      if (isTip) { const last = pts[pts.length - 1]; pts.push(last.clone().addScaledVector(endDir, rEnd * 0.9)); }
      const radii = pts.map((_, i) => {
        const u = i / (pts.length - 1);
        let rr = rad + (rEnd - rad) * u;
        rr *= 1 + 0.06 * Math.sin(i * 1.3 + depth);          // slight irregularity
        if (isTip && i === pts.length - 1) rr = 0.004;
        return rr;
      });
      const g = tube(pts, radii, 10, s0, 1);
      const m = mat({ part: 'dendrite', power: 2.2, tint: true });
      const mesh = new THREE.Mesh(g, m);
      group.add(mesh);
      const sEnd = g.attributes.aS.array[g.attributes.aS.count - 1];
      const br = { mesh, mat: m, parent, sEnd, s0, depth, end: pts[pts.length - 1].clone(), endDir, id: branches.length };
      branches.push(br);
      if (!isTip) {
        const n = 2;
        for (let c = 0; c < n; c++) {
          const side = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
          const cd = endDir.clone().addScaledVector(side, 0.75 + 0.3 * r()).normalize();
          grow(pts[pts.length - 1], cd, rEnd * 0.85, depth + 1, sEnd, br);
        }
      } else tips.push(br);
      return br;
    }
    for (const d of primaryDirs) {
      const dir = new THREE.Vector3(...d).normalize();
      const start = dir.clone().multiplyScalar(somaR * 0.82);
      grow(start, dir, 0.26, 0, 0, null);
    }
    // ancestors of each branch (for routing pulses tip → soma)
    for (const b of branches) { b.path = []; let p = b; while (p) { b.path.push(p); p = p.parent; } }

    // ---------------------------------------------------------------- hillock + AIS
    const axonStart = new THREE.Vector3(somaR * 0.98, 0.0, 0.0);
    const hill = []; const hillR = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      hill.push(new THREE.Vector3(somaR * 0.7 + u * 0.95, 0.02 * Math.sin(u * 3), 0));
      hillR.push(0.5 * Math.pow(1 - u, 1.6) + 0.17);
    }
    const hillMat = mat({ part: 'ais', power: 2.2 });
    const hillock = new THREE.Mesh(tube(hill, hillR, 14, 0, 1), hillMat);
    group.add(hillock);
    const aisStart = hill[hill.length - 1].clone();
    const aisPts = [], aisR = [];
    const aisLen = 1.7;
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      aisPts.push(new THREE.Vector3(aisStart.x + u * aisLen, 0.03 * Math.sin(u * 2.5), 0.02 * Math.sin(u * 2)));
      aisR.push(0.17 - 0.03 * u);
    }
    const aisMat = mat({ part: 'ais', power: 2.0 });
    const ais = new THREE.Mesh(tube(aisPts, aisR, 14, 0, 1), aisMat);
    group.add(ais);
    // patch anchor on the top silhouette of the AIS (the membrane close-up lives here)
    const aisMid = aisPts[10].clone(), aisAxis = aisPts[11].clone().sub(aisPts[9]).normalize();
    const up = new THREE.Vector3(0, 1, 0).sub(aisAxis.clone().multiplyScalar(aisAxis.y)).normalize();
    const patchAnchor = aisMid.clone().addScaledVector(up, aisR[10]);

    // ---------------------------------------------------------------- axon (myelinated)
    const axonCtrl = [aisPts[20].clone(), new THREE.Vector3(6.5, 0.15, 0.1), new THREE.Vector3(10, 0.7, 0.35),
      new THREE.Vector3(14, 0.2, -0.3), new THREE.Vector3(18, -0.45, -0.1), new THREE.Vector3(21.5, -0.1, 0.25), new THREE.Vector3(24, 0.2, 0.05)];
    const axonCurve = new THREE.CatmullRomCurve3(axonCtrl, false, 'centripetal');
    const axonLen = axonCurve.getLength();
    const axonPts = axonCurve.getSpacedPoints(400);
    const axonX = axonPts.map((_, i) => i / 400);
    const axonR = axonPts.map((_, i) => 0.13 - 0.02 * i / 400);
    // voltage texture along the axon (256 texels), written each frame
    const VT = 256;
    const vData = new Uint8Array(VT * 4);
    const vTex = new THREE.DataTexture(vData, VT, 1, THREE.RGBAFormat);
    vTex.magFilter = THREE.LinearFilter; vTex.minFilter = THREE.LinearFilter; vTex.needsUpdate = true;
    const axonMat = mat({ part: 'axon', tex: vTex, texGain: 1.6, power: 2.0 });
    const axon = new THREE.Mesh(tube(axonPts, axonR, 10, 0, 1, axonX), axonMat);
    group.add(axon);
    // myelin: internodes with gaps (nodes of Ranvier)
    // nodes are drawn ~0.08 units long (real nodes are ~1 µm, about 1/1000 of
    // an internode; drawn true to scale they would be invisible)
    const nInter = 10, nodeGap = 0.08 / axonLen;   // fraction of axon
    const startU = 0.035, endU = 0.985;
    const interU = (endU - startU - nodeGap * (nInter - 1)) / nInter;
    const sheaths = [], nodes = [];
    // the sheath itself does not carry the signal, so it does not glow with the voltage
    const sheathMat = mat({ part: 'myelin', power: 1.8, rim: 0.55, fill: 0.012 });
    for (let k = 0; k < nInter; k++) {
      const u0 = startU + k * (interU + nodeGap), u1 = u0 + interU;
      const pts = [], rad = [], xs = [];
      const S = 40;
      for (let i = 0; i <= S; i++) {
        const u = u0 + (u1 - u0) * i / S;
        pts.push(axonCurve.getPointAt(u)); xs.push(u);
        const e = Math.min(i, S - i) / S;                // rounded ends (paranodes)
        // outer radius ≈ 0.19 around an axon of radius ≈ 0.12–0.13: g-ratio
        // (axon ÷ fibre diameter) about 0.65–0.7, as in real myelinated axons
        rad.push(0.135 + 0.055 * Math.min(1, Math.sqrt(e * 7)));
      }
      const m = new THREE.Mesh(tube(pts, rad, 16, 0, 1, xs), sheathMat);
      group.add(m); sheaths.push({ mesh: m, u0, u1 });
    }
    // node rings (Line2), one per node between internodes, plus the first after the AIS
    const nodeU = [startU - nodeGap * 0.5];
    for (let k = 0; k < nInter - 1; k++) nodeU.push(startU + (k + 1) * interU + k * nodeGap + nodeGap * 0.5);
    nodeU.push(endU + 0.004);
    for (const u of nodeU) {
      const p = axonCurve.getPointAt(Math.min(1, u)), t = axonCurve.getTangentAt(Math.min(1, u));
      const a = new THREE.Vector3(0, 1, 0).sub(t.clone().multiplyScalar(t.y)).normalize();
      const b = new THREE.Vector3().crossVectors(t, a);
      const ring = ctx.line(ctx.circlePts(0.17, 40, a, b, p), { color: C.struct, width: 1.4, opacity: 0.5 });
      group.add(ring);
      nodes.push({ u, pos: p, ring });
    }

    // ---------------------------------------------------------------- terminals
    const tEnd = axonPts[axonPts.length - 1].clone();
    const tDir = axonCurve.getTangentAt(1);
    const termDirs = [[1, 0.55, 0.2], [1, -0.5, 0.35], [1, 0.1, -0.7], [0.8, -0.1, 0.9]];
    const boutons = [];
    const termMat = mat({ part: 'terminal', power: 2.2 });
    const boutonMat = mat({ part: 'terminal', power: 2.0 });
    for (const d of termDirs) {
      const dir = new THREE.Vector3(...d).normalize().lerp(tDir, 0.3).normalize();
      const { pts, endDir } = organicPath(r, tEnd, dir, 1.6 + r() * 0.6, 0.3, 20);
      const rad = pts.map((_, i) => 0.1 - 0.03 * i / 20);
      group.add(new THREE.Mesh(tube(pts, rad, 8, 0, 1), termMat));
      const bg = new THREE.SphereGeometry(0.26, 24, 16);
      bg.setAttribute('aS', new THREE.Float32BufferAttribute(new Float32Array(bg.attributes.position.count), 1));
      bg.setAttribute('aX', new THREE.Float32BufferAttribute(new Float32Array(bg.attributes.position.count), 1));
      const bm = new THREE.Mesh(bg, boutonMat);
      const end = pts[pts.length - 1];
      bm.position.copy(end).addScaledVector(endDir, 0.18);
      bm.scale.set(1, 0.9, 1);
      group.add(bm);
      boutons.push({ mesh: bm, dir: endDir.clone(), pos: bm.position.clone() });
    }
    // the bouton we zoom into, and a postsynaptic dendrite of the next cell
    // the synapse sits on the underside of one bouton, with the next cell's
    // dendrite running just beneath it (so "presynaptic above, postsynaptic
    // below" holds in the close-up too)
    const syn = boutons[1];
    syn.dir = new THREE.Vector3(0, -1, 0);
    const synAnchor = syn.pos.clone().add(new THREE.Vector3(0, -0.26 * 0.9, 0));
    const partnerMat = mat({ part: 'partner', power: 2.4, rim: 0.5 });
    {
      const side = new THREE.Vector3(1, 0, -0.35).normalize();
      const c0 = synAnchor.clone().add(new THREE.Vector3(0, -(0.024 + 0.16), 0));
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = (i / 40 - 0.5) * 3.4;
        pts.push(c0.clone().addScaledVector(side, u).add(new THREE.Vector3(0, -0.06 * u * u, 0.03 * Math.sin(u * 2))));
      }
      const rad = pts.map((_, i) => 0.16 + 0.03 * Math.sin(i * 0.3));
      group.add(new THREE.Mesh(tube(pts, rad, 12, 0, 1), partnerMat));
    }

    // ---------------------------------------------------------------- input boutons (other cells)
    const inputs = [];
    const inMat = mat({ part: 'inputs', power: 2.0, rim: 0.8 });
    const chosenTips = tips.slice().sort((a, b) => a.sEnd - b.sEnd);
    // choose 4 tips spread around the tree, at middling distances
    const pick = [chosenTips[2], chosenTips[Math.floor(chosenTips.length * 0.35)], chosenTips[Math.floor(chosenTips.length * 0.6)], chosenTips[chosenTips.length - 3]];
    for (const b of pick) {
      const g = new THREE.SphereGeometry(0.11, 16, 12);
      g.setAttribute('aS', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      g.setAttribute('aX', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
      const mm = mat({ part: 'inputs', power: 2.0, rim: 0.8 });
      const m = new THREE.Mesh(g, mm);
      m.position.copy(b.end).addScaledVector(b.endDir, 0.16);
      group.add(m);
      // a short stub of the incoming axon
      const stubEnd = m.position.clone().addScaledVector(b.endDir, 0.55);
      const stub = ctx.line([m.position.x, m.position.y, m.position.z, stubEnd.x, stubEnd.y, stubEnd.z], { color: C.struct, width: 1, opacity: 0.22 });
      group.add(stub);
      inputs.push({ branch: b, mesh: m, mat: mm, stub });
    }

    // ---------------------------------------------------------------- dynamic state
    const api = {
      group, mats, branches, tips, inputs, nodes, sheaths, boutons, vTex, vData, VT, axonCurve, axonLen,
      parts: { soma: [somaMat, nucMat], ais: [hillMat, aisMat], axon: [axonMat], myelin: [sheathMat], terminal: [termMat, boutonMat], partner: [partnerMat], dendrite: branches.map(b => b.mat), inputs: inputs.map(i => i.mat) },
      anchors: {
        soma: new THREE.Vector3(0, 0, 0),
        ais: aisMid.clone(), aisAxis, aisUp: up, patch: patchAnchor, aisRadius: aisR[10],
        syn: synAnchor, synDir: syn.dir.clone(), synBouton: syn.pos.clone(),
        axonMid: axonCurve.getPointAt(0.5)
      },
      pulses: [],       // active dendritic pulses
      somaInput: 0      // summed input that has reached the soma (0..1+)
    };

    // fire an input at tip i: a pulse travels toward the soma and fades
    // (opts.gentle: a dimmer keep-alive input, see tour.js stage 2)
    api.fireInput = function (i, amp, opts) {
      const inp = inputs[i], gentle = !!(opts && opts.gentle);
      api.pulses.push({ inp, s: inp.branch.sEnd + 0.15, amp: amp || 1, s0: inp.branch.sEnd, t: 0, delivered: false, gentle });
      inp.flash = gentle ? 0.5 : 1;
    };
    const SPEED = 1.5, LAMBDA = 4.0;
    api.tick = function (dt) {
      // move pulses inward; amplitude fades with distance travelled (leaky cable)
      for (const p of api.pulses) {
        p.s -= SPEED * dt; p.t += dt;
        if (p.s <= 0.1 && !p.delivered) { p.delivered = true; api.somaInput += p.amp * Math.exp(-(p.s0) / LAMBDA); }
      }
      api.pulses = api.pulses.filter(p => p.s > -0.8);
      // reset branch uniforms (unless a scenario is drawing them itself)
      if (api.manualPulses) { for (const inp of inputs) { inp.flash = Math.max(0, (inp.flash || 0) - dt * 1.2); inp.mat.uniforms.uGlow.value = inp.flash * 1.6; } return; }
      for (const b of branches) for (const v of b.mat.uniforms.uPulse.value) v.set(0, 0, 1, 0);
      const slot = new Map();
      for (const p of api.pulses) {
        const a = p.amp * Math.exp(-(p.s0 - Math.max(0, p.s)) / LAMBDA) * (p.s < 0 ? Math.max(0, 1 + p.s / 0.8) : 1);
        for (const b of p.inp.branch.path) {
          const k = slot.get(b) || 0; if (k > 3) continue; slot.set(b, k + 1);
          // an input spreads and fades as it travels (passive, not a travelling spike):
          // narrow and moderate at the synapse, wider and dimmer toward the soma
          const spread = Math.max(0, p.s0 - Math.max(0, p.s));
          b.mat.uniforms.uPulse.value[k].set(p.s, a * 1.5 / (1 + 0.35 * spread), 0.35 + 0.3 * spread, 0);
        }
      }
      // input bouton flash (the input event itself)
      for (const inp of inputs) { inp.flash = Math.max(0, (inp.flash || 0) - dt * 1.2); inp.mat.uniforms.uGlow.value = inp.flash * 1.6; }
      api.somaInput *= Math.exp(-dt / 2.5);
    };
    api.clearPulses = function () { api.pulses = []; api.somaInput = 0; for (const inp of inputs) inp.flash = 0; };
    // brightness along the axon from an array of values 0..1 sampled at nVals points
    api.setAxonGlow = function (vals) {
      const n = vals.length;
      for (let i = 0; i < VT; i++) {
        const f = i / (VT - 1) * (n - 1), j = Math.floor(f), u = f - j;
        const v = vals[Math.min(n - 1, j)] * (1 - u) + vals[Math.min(n - 1, j + 1)] * u;
        vData[i * 4] = Math.max(0, Math.min(255, v * 255));
      }
      vTex.needsUpdate = true;
    };
    // per node: g = spark 0..1 (Na⁺ flowing in), refr = recovering 0..1 (Na⁺
    // channels inactivated: this node cannot fire again yet), drawn as a dim,
    // grey ring
    const white = new THREE.Color(NF.COLORS.na).lerp(new THREE.Color(1, 1, 1), 0.25), grey = new THREE.Color('#4a4f63');   // spark = Na⁺ (amber) flowing in
    api.setNodeGlow = function (vals, refr) {
      for (let k = 0; k < nodes.length; k++) {
        const g = Math.min(1, vals[k] || 0), rf = refr ? Math.min(1, refr[k] || 0) : 0, ring = nodes[k].ring;
        ring.material.color.copy(ring.userData.baseColor).lerp(grey, 0.75 * rf * (1 - g)).lerp(white, g);
        ring.material.opacity = (0.5 + 0.5 * g - 0.2 * rf * (1 - g)) * api.fade * (0.25 + 0.75 * api.focus.myelin);
        ring.material.linewidth = 1.4 + 2.2 * g;
      }
    };
    // dim + desaturate parts that are not the focus of the stage
    api.focus = { soma: 1, ais: 1, axon: 1, myelin: 1, terminal: 1, partner: 1, dendrite: 1, inputs: 1 };
    api.fade = 1;
    api.applyLook = function (dt, goal) {
      const k = Math.min(1, dt * 2.5);
      for (const part in api.parts) {
        const g = goal[part] != null ? goal[part] : 1;
        api.focus[part] += (g - api.focus[part]) * k;
        for (const m of api.parts[part]) {
          m.uniforms.uBright.value = 0.18 + 0.82 * api.focus[part];
          m.uniforms.uSat.value = 0.35 + 0.65 * api.focus[part];
          m.uniforms.uFade.value = api.fade;
        }
      }
      const lf = api.fade * (0.25 + 0.75 * api.focus.myelin);
      for (const nd of nodes) nd.ring.material.opacity *= 1; // set in setNodeGlow
      for (const nd of nodes) nd.ring.visible = api.fade > 0.01;
      for (const inp of inputs) inp.stub.material.opacity = 0.22 * api.fade * (0.3 + 0.7 * api.focus.inputs);
      group.visible = api.fade > 0.002;
      api._lineFade = lf;
    };
    return api;
  }
  return { build, tube, organicPath };
})();
