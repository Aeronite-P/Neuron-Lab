/* =============================================================================
   MEMBRANE CLOSE-UP: lipid bilayer patch, channel proteins, the pump
   -----------------------------------------------------------------------------
   Local coordinates: the bilayer lies in y ∈ [−0.8, 0.8]. Outside is +y,
   inside (the axon's interior) is −y. The camera looks along −z.

   Channel states can be read from SHAPE, not just color:
     closed       the four subunits pinch together at the inner end
     open         the subunits splay apart and the pore is clear
     inactivated  (Na⁺ channels only) a short inactivation loop on the inner
                  side docks beside the gate and squeezes it partly shut
                  (the real IFM loop docks in a side pocket; the drawn
                  ball on a short tether is a simplified stand-in)
   A small ring at the outer mouth (the selectivity filter) shows which ion
   the channel passes: amber means Na⁺, cyan means K⁺. A faint glow inside the
   pore shows that ions are actually flowing through it.

   Visual gate states come from the model: each channel has its own threshold
   on m³ (Na activation), on 1 − h/h_rest (inactivation beyond rest) or on n⁴
   (K activation). So the NUMBER of channels drawn open tracks the population
   value, the way a real membrane works.
   ========================================================================== */
window.NF = window.NF || {};
NF.membrane = (function () {
  const C = () => NF.COLORS;
  const W = 12, D = 3.2, HT = 0.8;           // half width, half depth, half thickness
  const LAYOUT = [
    // front row
    { type: 'nav', x: -8, z: 2.75 }, { type: 'kv', x: -5, z: 2.75 }, { type: 'nav', x: -2, z: 2.75 },
    { type: 'kv', x: 1, z: 2.75 }, { type: 'nav', x: 4, z: 2.75 }, { type: 'kv', x: 7, z: 2.75 },
    // back row (the pump sits one slot in from the left, so in stage 8 it stays
    // clear of the narration panel's edge at 1280 and 1440 px wide)
    { type: 'kleak', x: -9.6, z: -0.9 }, { type: 'nav', x: -6.4, z: -0.9 }, { type: 'pump', x: -3.5, z: -1.1 },
    { type: 'kleak', x: -0.4, z: -0.9 }, { type: 'kv', x: 2.6, z: -0.9 }, { type: 'nav', x: 5.6, z: -0.9 },
    { type: 'kleak', x: 9.4, z: -0.9 }
  ];

  function build(ctx) {
    const group = new THREE.Group(); group.name = 'membrane';
    const col = C();
    const structCol = new THREE.Color(col.struct);
    const solids = [], lines = [];

    // ----------------------------------------------------------------- bilayer
    // opaque dark slab so ions behind it are hidden
    // (no opaque slab: the bilayer is two leaflets of lipid heads with tails
    // between them, so the channel gates inside stay visible)
    // edge outlines of the two leaflets (front face + sides)
    for (const y of [HT, -HT]) {
      const l = ctx.line([-W, y, D, W, y, D, W, y, -D, -W, y, -D, -W, y, D], { color: col.struct, width: 1.2, opacity: 0.45 });
      group.add(l); lines.push(l);
    }
    // lipid heads: instanced dots on both surfaces (dim), brighter on the cut front edge
    const protein = LAYOUT.map(p => ({ x: p.x, z: p.z, r: p.type === 'pump' ? 1.35 : 0.95 }));
    const heads = [];
    const sp = 0.42;
    for (const y of [HT - 0.08, -HT + 0.08]) {
      for (let x = -W + 0.3; x <= W - 0.2; x += sp) for (let z = -D + 0.3; z <= D - 0.2; z += sp) {
        if (protein.some(p => (x - p.x) ** 2 + (z - p.z) ** 2 < p.r * p.r)) continue;
        heads.push([x + (Math.random() - 0.5) * 0.08, y, z + (Math.random() - 0.5) * 0.08, z > D - 0.5 ? 1 : 0]);
      }
    }
    const headGeo = new THREE.IcosahedronGeometry(0.11, 1);
    const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const headMesh = new THREE.InstancedMesh(headGeo, headMat, heads.length);
    const m4 = new THREE.Matrix4(), cc = new THREE.Color();
    heads.forEach((hd, i) => {
      m4.makeTranslation(hd[0], hd[1], hd[2]); headMesh.setMatrixAt(i, m4);
      // the inside leaflet's surface is drawn 40 % dimmer: seen through the
      // outer one it read as a grey floor slab, and the charge lines now carry
      // the inside/outside reading (front cut edge unchanged)
      headMesh.setColorAt(i, cc.copy(structCol).multiplyScalar(hd[3] ? 0.5 : hd[1] < 0 ? 0.045 : 0.075));
    });
    group.add(headMesh);
    // lipid tails on the cut front face (two short wavy strands per head)
    {
      const seg = [];
      for (const hd of heads) if (hd[3]) {
        const dir = hd[1] > 0 ? -1 : 1;
        for (const off of [-0.06, 0.06]) {
          let px = hd[0] + off, py = hd[1] + dir * 0.12;
          for (let k = 0; k < 4; k++) {
            const nx = hd[0] + off + Math.sin(k * 1.7 + hd[0] * 3) * 0.04, ny = py + dir * 0.13;
            seg.push(px, py, D + 0.01, nx, ny, D + 0.01); px = nx; py = ny;
          }
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
      const tails = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: structCol.clone().multiplyScalar(0.32), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      group.add(tails);
      group.userData.tails = tails;
    }

    // charge layers: the excess charge sits in a thin double layer, one sheet
    // on each face of the membrane with opposite signs (negative inside /
    // positive outside at rest, reversed at the peak). Each face is drawn as a
    // crisp 2.5 px line along the full width, hugging (0.08 units off) the
    // edge that forms the patch's silhouette from the tour cameras (outside:
    // the far top edge, inside: the near bottom edge), so neither line cuts
    // across the channels. No fill, no fade. Kept below the bloom threshold
    // (LINE_GAIN), so the glow does not break a thin line into dashes. Brightness follows |V|, so rest is visibly charged, the
    // undershoot a little more, and the zero crossing is dark on both sides.
    // Sign: the positive face is signal white, the negative face structure
    // violet (Na⁺ amber and K⁺ cyan are not used here; they mean the ions).
    const chargeLayer = (side) => {
      const y = side * (HT + 0.08), z = side > 0 ? -D : D + 0.02;
      const l = ctx.line([-W, y, z, W, y, z], { color: col.signal, width: 2.5, opacity: 0 });
      l.renderOrder = 2;
      l.userData.seg = [-W, y, z, W, y, z];   // the ion-tag placer keeps labels off these lines
      group.add(l);
      return l;
    };
    const charge = chargeLayer(-1), chargeOut = chargeLayer(1);
    const chargeMat = charge.material, chargeOutMat = chargeOut.material;
    ctx.chargeLines = [charge, chargeOut];
    const LINE_GAIN = 0.6;   // brightness scale for the charge lines (rest ≈ 0.46: under the close-up's bloom threshold)
    const POS_COL = new THREE.Color(col.signal), NEG_COL = new THREE.Color(col.struct);

    // ----------------------------------------------------------------- proteins
    const staveGeoBig = new THREE.CapsuleGeometry(0.22, 1.5, 4, 14);
    const staveGeoThin = new THREE.CapsuleGeometry(0.16, 1.4, 4, 12);
    const plugGeo = new THREE.SphereGeometry(0.17, 18, 12);
    const poreGeo = new THREE.CapsuleGeometry(0.08, 1.8, 3, 8);
    const channels = [];
    // inactivation thresholds (on 1 − h/h_rest), one per Na⁺ channel. The plugs go in
    // one by one from the top of the rise through the peak (plug), and let go one by one
    // during the recovery (free): through the rise itself (inactivation up to about a
    // third) every drawn channel stays unplugged, so the picture shows what the stage is
    // about: the channels open and Na⁺ floods in. The top threshold sits above the model's
    // range (it peaks near 0.87), so through the peak and the fall one channel stays
    // unplugged: in the model Na⁺ keeps pouring in after the peak (57% of the spike's Na⁺
    // enters during the fall), and the picture must agree.
    const thresholds = { plug: [0.37, 0.47, 0.57, 0.67, 0.90], free: [0.11, 0.28, 0.45, 0.62, 0.86] };
    const counters = { nav: 0, kv: 0, kleak: 0 };
    const plugOrder = [2, 0, 4, 1, 3];  // so neighbours don't plug in lockstep

    for (const p of LAYOUT) {
      if (p.type === 'pump') continue;
      const ch = { type: p.type, x: p.x, z: p.z, open: p.type === 'kleak' ? 1 : 0, plug: 0, conduct: p.type === 'kleak' ? 1 : 0,
                   highlight: 0, group: new THREE.Group(), staves: [], flow: 0, budget: 0 };
      ch.group.position.set(p.x, 0, p.z);
      const thin = p.type === 'kleak';
      const geo = thin ? staveGeoThin : staveGeoBig;
      // color code: each channel is tinted with the ion it lets through
      // (Na⁺ amber, K⁺ cyan); the pump keeps the neutral structure violet
      const tint = new THREE.Color(col.struct).lerp(new THREE.Color(p.type === 'nav' ? col.na : col.k), p.type === 'kleak' ? 0.42 : 0.55);
      const mat = ctx.fresnelSolid({ color: tint, rim: 1.05, power: 2.8, fill: 0.012 });
      solids.push(mat);
      ch.mat = mat;
      const R = thin ? 0.3 : 0.42;
      for (let k = 0; k < 4; k++) {
        const ang = Math.PI / 4 + k * Math.PI / 2;
        const piv = new THREE.Group();              // pivot at the outer (top) end
        piv.position.set(Math.cos(ang) * R, thin ? 0.86 : 0.97, Math.sin(ang) * R);
        const s = new THREE.Mesh(geo, mat);
        s.position.y = thin ? -0.86 : -0.97;
        piv.add(s);
        piv.userData.ang = ang;
        ch.group.add(piv); ch.staves.push(piv);
      }
      // selectivity filter ring: which ion this channel passes
      const ionCol = p.type === 'nav' ? col.na : col.k;
      ch.ring = ctx.line(ctx.circlePts(0.34, 32, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, thin ? 1.0 : 1.12, 0)), { color: ionCol, width: 1.6, opacity: 0.55 });
      ch.group.add(ch.ring); lines.push(ch.ring);
      // pore glow (ions flowing)
      ch.pore = new THREE.Mesh(poreGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(ionCol), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      ch.group.add(ch.pore);
      if (p.type === 'nav') {
        ch.v = thresholds.plug[plugOrder[counters.nav]]; ch.vFree = thresholds.free[plugOrder[counters.nav]]; counters.nav++;
        ch.plugMat = ctx.fresnelSolid({ color: tint, rim: 1.1, power: 2.4, fill: 0.015 }); solids.push(ch.plugMat);
        ch.plugMesh = new THREE.Mesh(plugGeo, ch.plugMat);
        ch.group.add(ch.plugMesh);
        ch.tether = ctx.line([0, 0, 0, 0, 0, 0, 0, 0, 0], { color: '#' + tint.getHexString(), width: 1.3, opacity: 0.7 });
        ch.tether.userData.pts = new Float32Array(9 * 3);
        ch.group.add(ch.tether); lines.push(ch.tether);
        ch.dangle = new THREE.Vector3(0.75, -1.6, 0.3);
        ch.jig = new THREE.Vector3(); ch.jigV = new THREE.Vector3();
      } else if (p.type === 'kv') {
        counters.kv++;
      }
      // pore mouths (where ions enter / leave), in local channel coords
      ch.mouthOut = new THREE.Vector3(0, thin ? 1.35 : 1.45, 0);
      ch.mouthIn = new THREE.Vector3(0, -1.45, 0);
      group.add(ch.group);
      channels.push(ch);
    }

    // ----------------------------------------------------------------- pump
    const pumpSpec = LAYOUT.find(p => p.type === 'pump');
    const pump = { x: pumpSpec.x, z: pumpSpec.z, group: new THREE.Group(), phase: 0, t: 0, held: [], highlight: 0 };
    pump.group.position.set(pump.x, 0, pump.z);
    const pumpMat = ctx.fresnelSolid({ color: col.struct, rim: 1.0, power: 2.4, fill: 0.02 });
    solids.push(pumpMat); pump.mat = pumpMat;
    const lobeGeo = new THREE.CapsuleGeometry(0.48, 1.9, 4, 16);
    pump.lobes = [];
    for (const sx of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(sx * 0.5, 0, 0);
      const lobe = new THREE.Mesh(lobeGeo, pumpMat); piv.add(lobe);
      pump.group.add(piv); pump.lobes.push({ piv, sx });
    }
    // binding-site marks: 3 for Na⁺ (amber), 2 for K⁺ (cyan)
    pump.sites = [];
    const siteRing = (c, x, y) => {
      const l = ctx.line(ctx.circlePts(0.12, 16, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y, 0.62)), { color: c, width: 1, opacity: 0.35 });
      pump.group.add(l); lines.push(l); pump.sites.push(l); return l;
    };
    siteRing(col.na, -0.28, 0.3); siteRing(col.na, 0, 0.42); siteRing(col.na, 0.28, 0.3);
    siteRing(col.k, -0.16, -0.32); siteRing(col.k, 0.16, -0.32);
    group.add(pump.group);
    pump.mouthIn = new THREE.Vector3(0, -1.9, 0.3); pump.mouthOut = new THREE.Vector3(0, 1.9, 0.3);

    // ----------------------------------------------------------------- update
    const api = { group, channels, pump, solids, lines, charge, chargeMat, chargeOut, chargeOutMat, headMesh, W, D, HT, fade: 1,
                  focus: { nav: 1, kv: 1, kleak: 1, pump: 1, bilayer: 1, charge: 1 }, cur: {} };
    for (const k in api.focus) api.cur[k] = 1;

    // state: { m, h, n, rest:{h}, V, INa, IK } from the model
    api.update = function (dt, st, focusGoal, rm) {
      const k = Math.min(1, dt * 6), kf = Math.min(1, dt * 2.5);
      for (const f in api.cur) api.cur[f] += ((focusGoal[f] != null ? focusGoal[f] : 1) - api.cur[f]) * kf;
      // Open probabilities from the model, relative to their peak during a
      // spike (so the change is visible with only a handful of channels):
      //   Na⁺ activation  P = (m³ / 0.12)^0.6     K⁺ activation  P = (n⁴ − n_rest⁴) / (0.13 − n_rest⁴)
      // Each drawn channel flickers open and shut at random with that
      // probability (real channels are stochastic, spec §13), so near
      // threshold a few gates flick open now and then, and more as V rises.
      // The scales are set so the handful of drawn channels are all open while
      // the current they stand for is large: every Na⁺ channel by the middle of
      // the rise, every K⁺ channel by the peak. The exponent lifts very small
      // Na⁺ probabilities so the first openings near threshold can actually be
      // seen (documented in the Math panel and DECISIONS.md)
      const pNa = st.pNa != null ? st.pNa : Math.pow(Math.min(1, st.m * st.m * st.m / 0.12), 0.6);
      const nr4 = st.rest && st.rest.n != null ? Math.pow(st.rest.n, 4) : 0.0102;
      const pK = st.pK != null ? st.pK : Math.max(0, Math.min(1, (Math.pow(st.n, 4) - nr4) / (0.13 - nr4)));
      const inact = Math.max(0, 1 - st.h / st.rest.h);
      const TAU = 0.45;                         // mean flicker time (s, slowed)
      for (const ch of channels) {
        const P = ch.type === 'nav' ? pNa : ch.type === 'kv' ? pK : 1;
        if (ch.type !== 'kleak' && dt > 0) {
          if (st.frozen) ch.gate = Math.random() < P ? 1 : 0;  // snap (used when jumping)
          else if (!ch.gate && Math.random() < dt * P / TAU) ch.gate = 1;
          else if (ch.gate && Math.random() < dt * (1 - P) / TAU) ch.gate = 0;
        }
        let goalOpen = ch.type === 'kleak' ? 1 : (ch.gate || 0), goalPlug = ch.plugGoal || 0;
        if (ch.type === 'nav') {
          // inactivation is coupled to opening (the plug needs the gate to
          // have opened, as in real Na⁺ channels); it leaves on recovery
          if (goalOpen) ch.wasOpen = true;
          if (!goalPlug && ch.wasOpen && inact > ch.v) goalPlug = 1;
          if (goalPlug && inact < ch.vFree) { goalPlug = 0; ch.wasOpen = false; }
          if (goalPlug) goalOpen = goalOpen;          // gate may still be open while plugged
          ch.plugGoal = goalPlug;
        }
        const prevOpen = ch.open, prevPlug = ch.plug;
        ch.open += (goalOpen - ch.open) * k;
        ch.plug += (goalPlug - ch.plug) * Math.min(1, dt * 4.5);
        // brief neon accent when a gate changes state
        // a gate swinging open gives a short flash of its ion's color in the
        // pore (amber for Na⁺, a softer cyan for K⁺); at most ~3 per second
        if (goalOpen && !ch.goalOpenLast && ch.type !== 'kleak' && !goalPlug && (ch.sinceFlash || 9) > 0.35) { ch.flash = ch.type === 'nav' ? 1 : 0.55; ch.sinceFlash = 0; }
        ch.sinceFlash = (ch.sinceFlash || 0) + dt;
        ch.flash = Math.max(0, (ch.flash || 0) - dt * 2.6);
        if (ch.goalOpenLast !== goalOpen || ch.goalPlugLast !== goalPlug) { ch.highlight = 1; ch.goalOpenLast = goalOpen; ch.goalPlugLast = goalPlug; }
        ch.highlight = Math.max(0, ch.highlight - dt * 0.9);
        ch.conduct = ch.type === 'kleak' ? 1 : ch.open * (1 - ch.plug);
        // stave pose: closed pinches the inner ends together, open splays them
        // closed: a clear V (inner ends meet); open: parallel with a visible gap
        // an inactivated Na⁺ channel: the docked loop squeezes the inner gate
        // partly shut from the side (allosteric), even if activated
        const tilt = ch.type === 'kleak' ? 0.0 : (-0.3 + 0.34 * ch.open * (1 - 0.65 * ch.plug));
        for (const piv of ch.staves) {
          const a = piv.userData.ang;
          // tilt about the pivot so the inner (bottom) end moves radially:
          // positive tilt = outward (open), negative = inward (pinched shut)
          piv.rotation.set(-Math.sin(a) * tilt, 0, Math.cos(a) * tilt);
        }
        // inactivation loop (drawn as a small ball on a short tether)
        if (ch.plugMesh) {
          // it jiggles (thermal motion); on inactivation it docks BESIDE the inner gate, not in the hole
          ch.jigV.multiplyScalar(Math.exp(-dt * 1.5)).add(new THREE.Vector3(gauss(), gauss() * 0.6, gauss()).multiplyScalar(0.35 * Math.sqrt(dt) * (rm ? 0.4 : 1)));
          ch.jig.addScaledVector(ch.jigV, dt).multiplyScalar(Math.exp(-dt * 0.8));
          const dang = ch.dangle.clone().add(ch.jig);
          const plugged = new THREE.Vector3(0.36, -1.15, 0.12);
          const e = ch.plug * ch.plug * (3 - 2 * ch.plug);
          ch.plugMesh.position.copy(dang).lerp(plugged, e);
          // tether: from the base of one subunit to the ball, gently curved
          const a = new THREE.Vector3(0.42, -1.35, 0.3), b = ch.plugMesh.position;
          const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0.25 * (1 - e), -0.25 * (1 - e), 0));
          const pts = [];
          for (let i = 0; i <= 8; i++) { const t = i / 8; const p = a.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(mid, 2 * t * (1 - t)).addScaledVector(b, t * t); pts.push(p.x, p.y, p.z); }
          ch.tether.geometry.setPositions(pts);
        }
      }
      // colors / dimming
      const ionNa = new THREE.Color(col.na), ionK = new THREE.Color(col.k);
      for (const ch of channels) {
        const f = api.cur[ch.type];
        const b = (0.22 + 0.78 * f) * api.fade;
        ch.mat.uniforms.uBright.value = (0.12 + 0.88 * f) * (1 + 0.9 * ch.highlight);
        ch.mat.uniforms.uSat.value = 0.3 + 0.7 * f;
        ch.mat.uniforms.uFade.value = api.fade;
        if (ch.plugMat) { ch.plugMat.uniforms.uBright.value = ch.mat.uniforms.uBright.value * (1 + 0.6 * ch.plug); ch.plugMat.uniforms.uSat.value = ch.mat.uniforms.uSat.value; ch.plugMat.uniforms.uFade.value = api.fade; }
        const fl = (ch.flash || 0) * (rm ? 0.5 : 1);
        ch.ring.material.opacity = Math.min(1, (0.35 + 0.5 * ch.conduct + 0.6 * fl) * b);
        ch.ring.material.linewidth = 1.6 + 2.2 * fl;
        ch.pore.material.opacity = Math.min(0.9, Math.max(Math.min(0.7, ch.flow), 0.9 * fl)) * b;
        if (ch.tether) ch.tether.material.opacity = 0.7 * b;
      }
      const pf = (0.22 + 0.78 * api.cur.pump);
      pump.mat.uniforms.uBright.value = pf * (1 + 0.6 * pump.highlight);
      pump.mat.uniforms.uSat.value = 0.4 + 0.6 * api.cur.pump;
      pump.mat.uniforms.uFade.value = api.fade;
      for (const s of pump.sites) s.material.opacity = 0.35 * pf * api.fade;
      const bf = (0.35 + 0.65 * api.cur.bilayer) * api.fade;
      for (const l of [lines[0], lines[1]]) l.material.opacity = 0.45 * bf;
      headMesh.material.color.setScalar(bf);
      group.userData.tails.material.color.copy(structCol).multiplyScalar(0.32 * bf);
      // charge layers: brightness ~ |V| (dark at 0 mV); the inside face takes
      // the sign of V, the outside face the opposite sign. The 0.7 exponent
      // lifts small voltages so they stay visible (science 2b S6).
      const mag = Math.pow(Math.min(1, Math.abs(st.V) / 76), 0.7);   // 0 at 0 mV, ~0.9 at rest, 1 at the undershoot
      const lvlC = 0.85 * mag * (0.4 + 0.6 * api.cur.charge) * api.fade;   // rest ≈ 0.76 at full focus, floor 0.3 at the dimmest focus
      const pos = smoothstep(-4, 4, st.V);        // 1: the inside is positive
      chargeMat.color.copy(NEG_COL).lerp(POS_COL, pos);
      chargeOutMat.color.copy(POS_COL).lerp(NEG_COL, pos);
      // violet reads dimmer than white at equal alpha: lift the negative face
      chargeMat.opacity = Math.min(1, LINE_GAIN * lvlC * (1 + 0.5 * (1 - pos)));
      chargeOutMat.opacity = Math.min(1, LINE_GAIN * lvlC * (1 + 0.5 * pos));
      group.visible = api.fade > 0.003;
    };
    // pump rocking: 0 = open to the inside, 1 = open to the outside
    api.setPumpPose = function (outward) {
      for (const l of pump.lobes) {
        l.piv.rotation.z = l.sx * (0.16 - 0.32 * outward) * 0.9;
      }
    };
    api.setPumpPose(0);
    api.worldMouth = function (ch, side) { // side +1 outside mouth, −1 inside mouth (group-local coords)
      return (side > 0 ? ch.mouthOut : ch.mouthIn).clone().add(ch.group.position);
    };
    return api;
  }
  function smoothstep(e0, e1, x) { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  return { build, gauss, W, D, HT };
})();
