/* =============================================================================
   SYNAPSE CLOSE-UP (stage 10): the axon terminal passes the message on
   -----------------------------------------------------------------------------
   Local coordinates: the bouton (presynaptic side) is +y, the next cell
   (postsynaptic side) is −y, the narrow gap (the synaptic cleft) is around y=0.
   Sequence (each step is the real mechanism, simplified):
     1. the spike arrives: the bouton membrane brightens (voltage = white)
     2. voltage-gated Ca²⁺ channels open; Ca²⁺ wanders in (random walk)
     3. each docked vesicle fuses with probability p: a binomial draw, so the
        number released differs on every run (sometimes zero)
     4. transmitter molecules random-walk across the cleft; some bind receptor
        channels on the next cell, which open briefly (they pass Na⁺, amber)
     5. transmitter is cleared and the receptors close
   Sizes are roughly to scale with each other: a vesicle is about 40 nm and
   the cleft about 20 nm wide.
   ========================================================================== */
window.NF = window.NF || {};
NF.synapse = (function () {
  const PRE_Y = 1.0, POST_Y = -1.0, R_PRE = 21, R_POST = 13;
  const preY = (x) => PRE_Y + x * x / (2 * R_PRE);
  const postY = (x) => POST_Y - x * x / (2 * R_POST);
  function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }

  function build(ctx, app) {
    const C = NF.COLORS;
    const group = new THREE.Group(); group.name = 'synapse';
    const lines = [], solids = [];
    const arc = (fn, off, x0, x1) => { const p = []; for (let i = 0; i <= 60; i++) { const x = x0 + (x1 - x0) * i / 60; p.push(x, fn(x) + off, 0); } return p; };
    // membranes: two leaflets each
    const preOuter = ctx.line(arc(preY, 0, -12, 12), { color: C.struct, width: 1.6, opacity: 0.8 });
    const preInner = ctx.line(arc(preY, 0.38, -12, 12), { color: C.struct, width: 1.1, opacity: 0.45 });
    const postOuter = ctx.line(arc(postY, 0, -12, 12), { color: C.struct, width: 1.6, opacity: 0.75 });
    const postInner = ctx.line(arc(postY, -0.38, -12, 12), { color: C.struct, width: 1.1, opacity: 0.4 });
    for (const l of [preOuter, preInner, postOuter, postInner]) { group.add(l); lines.push(l); }

    // vesicles: 6 docked at the active zone, 4 in reserve
    const vesicles = [];
    const VR = 1.15;
    const dockX = [-5.4, -3.2, -1.0, 1.2, 3.4, 5.6];
    const reserve = [[-4.2, 5.6], [-1.6, 6.3], [1.6, 5.9], [4.4, 6.5]];
    function makeVesicle(x, y, docked) {
      const g = new THREE.Group(); g.position.set(x, y, 0);
      const ring = ctx.line(ctx.circlePts(VR, 48, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)), { color: C.struct, width: 1.4, opacity: 0.75 });
      g.add(ring); lines.push(ring);
      group.add(g);
      const v = { g, ring, x, y, docked, fused: 0, state: 'docked', dots: [] };
      vesicles.push(v);
      return v;
    }
    for (const x of dockX) makeVesicle(x, preY(x) + 0.38 + VR + 0.08, true);
    for (const [x, y] of reserve) makeVesicle(x, y, false);

    // transmitter molecules (structure color: the cell's own packaged chemical)
    const NT_PER = 10;
    const NT = vesicles.length * NT_PER;
    const ntPos = new Float32Array(NT * 3), ntVel = new Float32Array(NT * 3), ntState = new Uint8Array(NT), ntAlpha = new Float32Array(NT), ntOwner = new Int16Array(NT), ntT = new Float32Array(NT), ntB = new Float32Array(NT), ntRec = new Int16Array(NT).fill(-1);
    const ntOff = [];
    const ntMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), NT);
    ntMesh.frustumCulled = false;
    group.add(ntMesh);
    vesicles.forEach((v, vi) => {
      for (let k = 0; k < NT_PER; k++) {
        const i = vi * NT_PER + k;
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (VR - 0.3);
        ntOff[i] = [Math.cos(a) * r, Math.sin(a) * r];
        ntOwner[i] = vi; ntState[i] = 0; ntAlpha[i] = 1;
      }
    });

    // Ca²⁺ channels at the active zone (between docked vesicles)
    const caCh = [];
    const caMat = ctx.fresnelSolid({ color: C.struct, rim: 1.0, power: 2.6, fill: 0.015 }); solids.push(caMat);
    const staveG = new THREE.CapsuleGeometry(0.18, 0.75, 4, 10);
    for (const x of [-4.3, -2.1, 0.1, 2.3, 4.5]) {
      const g = new THREE.Group(); g.position.set(x, preY(x) + 0.19, 0);
      const st = [];
      for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.3, -0.5, 0); const m = new THREE.Mesh(staveG, caMat); m.position.y = 0.5; piv.add(m); g.add(piv); st.push({ piv, s }); }
      const ring = ctx.line(ctx.circlePts(0.26, 24, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -0.62, 0)), { color: C.ca, width: 1.5, opacity: 0.5 });
      g.add(ring); lines.push(ring);
      group.add(g);
      caCh.push({ g, st, ring, x, open: 0, flow: 0, mouthOut: new THREE.Vector3(x, preY(x) - 0.75, 0), mouthIn: new THREE.Vector3(x, preY(x) + 1.0, 0) });
    }
    // receptor channels on the next cell (ligand-gated; they pass Na⁺)
    const receptors = [];
    const recMat = ctx.fresnelSolid({ color: C.struct, rim: 1.0, power: 2.6, fill: 0.015 }); solids.push(recMat);
    for (const x of [-4.4, -2.2, 0, 2.2, 4.4, -6.4, 6.4]) {
      const g = new THREE.Group(); g.position.set(x, postY(x) - 0.19, 0);
      const st = [];
      for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.28, 0.5, 0); const m = new THREE.Mesh(staveG, recMat); m.position.y = -0.5; piv.add(m); g.add(piv); st.push({ piv, s }); }
      const ring = ctx.line(ctx.circlePts(0.25, 24, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0.6, 0)), { color: C.na, width: 1.4, opacity: 0.45 });
      g.add(ring); lines.push(ring);
      const pore = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.9, 3, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.na), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      g.add(pore);
      group.add(g);
      receptors.push({ g, st, ring, pore, x, open: 0, bound: 0, timer: 0, site: new THREE.Vector3(x, postY(x) + 0.75, 0) });
    }
    // the next cell's own small voltage change (white, faint)
    const postGlow = ctx.line(arc(postY, -0.19, -8, 8), { color: '#ffffff', width: 2.5, opacity: 0 });
    group.add(postGlow);

    // Ca²⁺ ions: home in the cleft/outside, cross into the bouton when channels open
    const ions = NF.ions.create(ctx, group, {
      bounds: { x: [-9, 9], z: [-0.6, 0.6], out: [-0.55, 0.62], in: [1.95, 8.5] },
      pops: [{ type: 'ca', side: 1, n: 16 }],
      radius: 0.13, sigma: 0.9,
      panelRects: () => app.ui ? app.ui.panelRects() : []
    });

    // ----------------------------------------------------------------- run state
    const api = { group, fade: 0, result: null, started: false, ions, vesicles, receptors, caCh, t: 0 };
    let caBudget = 0, preFlash = 0, postLevel = 0;
    api.reset = function () {
      api.started = false; api.t = 0; api.result = null; caBudget = 0; preFlash = 0; postLevel = 0;
      vesicles.forEach((v, vi) => { v.state = v.docked ? 'docked' : 'reserve'; v.fused = 0; v.g.position.set(v.x, v.y, 0); v.g.scale.setScalar(1); v.fuseAt = null; });
      for (let i = 0; i < NT; i++) { ntState[i] = 0; ntAlpha[i] = 1; ntRec[i] = -1; }
      for (const r of receptors) { r.open = 0; r.bound = 0; r.timer = 0; }
      for (const c of caCh) { c.open = 0; c.flow = 0; }
      ions.resetAll(); ions.clearTags();
    };
    api.start = function () {
      api.started = true; api.t = 0;
      // binomial draw: each docked vesicle releases with probability p
      const p = 0.4;
      let k = 0;
      const order = vesicles.filter(v => v.docked).sort(() => Math.random() - 0.5);
      for (const v of order) if (Math.random() < p) { v.fuseAt = 1.3 + k * 0.45 + Math.random() * 0.2; k++; }
      api.result = k;
    };
    api.reset();

    api.update = function (dt, rm) {
      const vis = api.fade > 0.003;
      group.visible = vis;
      if (!vis && !api.started) { ions.fade = 0; return; }
      if (api.started) api.t += dt;
      const t = api.t;
      // 1. spike arrives: membrane brightens briefly
      preFlash = api.started ? Math.max(0, 1 - Math.abs(t - 0.4) / 0.9) : 0;
      // 2. Ca²⁺ channels open for about 1.6 s (in this slowed time)
      for (const c of caCh) {
        const goal = api.started && t > 0.3 && t < 1.9 ? 1 : 0;
        c.open += (goal - c.open) * Math.min(1, dt * 5);
        for (const s of c.st) s.piv.rotation.z = s.s * (-0.25 + 0.42 * c.open) * -1;
        c.flow = Math.max(0, c.flow - dt * 0.8);
      }
      if (api.started && t > 0.4 && t < 1.9) {
        caBudget += dt * 3.2;
        if (caBudget >= 1) {
          const c = caCh[Math.floor(Math.random() * caCh.length)];
          const idx = ions.findNear('ca', 1, c.mouthOut, 4);
          if (idx >= 0) {
            ions.startTransit(idx, [c.mouthOut, new THREE.Vector3(c.x, preY(c.x) + 0.15, 0), c.mouthIn], -1, { bias: 0.7 });
            c.flow = 1; caBudget -= 1;
            if (NF.settings.labels) ions.tag(idx);
          } else caBudget = Math.min(caBudget, 1.5);
        }
      }
      // 3. vesicle fusion
      vesicles.forEach((v, vi) => {
        if (v.fuseAt != null && t > v.fuseAt && v.state === 'docked') { v.state = 'fusing'; v.fused = 0; }
        if (v.state === 'fusing') {
          v.fused = Math.min(1, v.fused + dt / 1.1);
          const e = v.fused * v.fused * (3 - 2 * v.fused);
          // the vesicle sinks into the membrane and flattens into it
          v.g.position.y = v.y - e * (VR + 0.3);
          v.g.scale.set(1 + 0.35 * e, 1 - 0.85 * e, 1);
          v.ring.material.opacity = 0.75 * (1 - e) * api.fade;
          if (v.fused > 0.45 && !v.released) {
            v.released = true;
            for (let k = 0; k < NT_PER; k++) {
              const i = vi * NT_PER + k;
              ntState[i] = 1; ntT[i] = 0;
              ntPos[i * 3] = v.x + ntOff[i][0] * 0.8; ntPos[i * 3 + 1] = preY(v.x) - 0.2 + Math.random() * 0.1; ntPos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
              ntVel[i * 3] = gauss() * 0.4; ntVel[i * 3 + 1] = -0.4; ntVel[i * 3 + 2] = 0;
            }
          }
          if (v.fused >= 1) v.state = 'fused';
        } else if (v.state !== 'fused') {
          v.ring.material.opacity = 0.7 * api.fade * (v.docked ? 1 : 0.55);
          if (!v.released) v.released = false;
        }
        if (v.state === 'docked' || v.state === 'reserve') v.released = false;
      });
      // 4. transmitter random walk in the cleft; binding to receptors
      const m4 = new THREE.Matrix4(), col = new THREE.Color(C.struct), tmp = new THREE.Color();
      for (let i = 0; i < NT; i++) {
        const o = i * 3, v = vesicles[ntOwner[i]];
        if (ntState[i] === 0) {   // packed inside its vesicle
          const sx = v.g.scale.x, sy = v.g.scale.y;
          ntPos[o] = v.g.position.x + ntOff[i][0] * sx; ntPos[o + 1] = v.g.position.y + ntOff[i][1] * sy; ntPos[o + 2] = 0;
          ntAlpha[i] = v.state === 'fused' ? 0 : 1;
        } else if (ntState[i] === 1) {  // free in the cleft
          ntT[i] += dt;
          for (let a = 0; a < 2; a++) { ntVel[o + a] = ntVel[o + a] * Math.exp(-dt / 0.3) + 1.6 * Math.sqrt(dt) * gauss() * (rm ? 0.5 : 1); ntPos[o + a] += ntVel[o + a] * dt; }
          const x = ntPos[o];
          const top = preY(x) - 0.12, bot = postY(x) + 0.12;
          if (ntPos[o + 1] > top) { ntPos[o + 1] = 2 * top - ntPos[o + 1]; ntVel[o + 1] = -Math.abs(ntVel[o + 1]); }
          if (ntPos[o + 1] < bot) { ntPos[o + 1] = 2 * bot - ntPos[o + 1]; ntVel[o + 1] = Math.abs(ntVel[o + 1]); }
          // bind a free receptor if we bump into its site
          for (let r = 0; r < receptors.length; r++) {
            const rc = receptors[r];
            if (rc.bound >= 2 || ntT[i] > 3.0 || ntAlpha[i] < 1) continue;   // late transmitter is being cleared
            const dx = ntPos[o] - rc.site.x, dy = ntPos[o + 1] - rc.site.y;
            if (dx * dx + dy * dy < 0.5) { ntState[i] = 2; ntRec[i] = r; rc.bound++; rc.timer = 0; ntB[i] = 0; break; }
          }
          // cleared by transporters / diffusion out of the cleft: every
          // transmitter is gone a few (slowed) seconds after release, so the
          // receptors close again (ntT counts from release and never resets)
          if (ntT[i] > 4.0 || Math.abs(x) > 10.5) ntAlpha[i] = Math.max(0, ntAlpha[i] - dt / 1.2);
          if (ntAlpha[i] <= 0) ntState[i] = 3;
        } else if (ntState[i] === 2) {  // bound to a receptor (briefly: it lets go again)
          ntT[i] += dt; ntB[i] += dt;
          const rc = receptors[ntRec[i]];
          ntPos[o] += (rc.site.x + (i % 2 ? 0.15 : -0.15) - ntPos[o]) * Math.min(1, dt * 4);
          ntPos[o + 1] += (rc.site.y - ntPos[o + 1]) * Math.min(1, dt * 4);
          if (ntB[i] > 1.2) { ntState[i] = 1; rc.bound = Math.max(0, rc.bound - 1); ntVel[o + 1] = 0.5; }
        }
        m4.makeTranslation(ntPos[o], ntPos[o + 1], ntPos[o + 2]);
        ntMesh.setMatrixAt(i, m4);
        tmp.copy(col).multiplyScalar(ntAlpha[i] * api.fade * (ntState[i] === 0 ? 0.55 : 0.95));
        ntMesh.setColorAt(i, tmp);
      }
      ntMesh.instanceMatrix.needsUpdate = true; if (ntMesh.instanceColor) ntMesh.instanceColor.needsUpdate = true;
      // receptors open while transmitter is bound; Na⁺ flows in (amber pore glow)
      let openSum = 0;
      for (const rc of receptors) {
        const goal = rc.bound > 0 ? 1 : 0;
        rc.open += (goal - rc.open) * Math.min(1, dt * 4);
        for (const s of rc.st) s.piv.rotation.z = s.s * (-0.25 + 0.42 * rc.open);
        rc.pore.material.opacity = 0.55 * rc.open * api.fade;
        rc.ring.material.opacity = (0.4 + 0.45 * rc.open) * api.fade;
        openSum += rc.open;
      }
      postLevel += (Math.min(1, openSum / 3) - postLevel) * Math.min(1, dt * 1.5);
      postGlow.material.opacity = 0.5 * postLevel * api.fade;
      // membrane looks
      const w = new THREE.Color(1, 1, 1);
      preOuter.material.color.copy(preOuter.userData.baseColor).lerp(w, preFlash);
      preOuter.material.linewidth = 1.6 + 2 * preFlash;
      preOuter.material.opacity = (0.8 + 0.2 * preFlash) * api.fade;
      preInner.material.opacity = 0.45 * api.fade; postOuter.material.opacity = 0.75 * api.fade; postInner.material.opacity = 0.4 * api.fade;
      for (const c of caCh) c.ring.material.opacity = (0.45 + 0.45 * c.open) * api.fade;
      for (const m of solids) { m.uniforms.uFade.value = api.fade; }
      ions.fade = api.fade;
      ions.update(dt, rm);
    };
    return api;
  }
  return { build };
})();
