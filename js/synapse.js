/* =============================================================================
   SYNAPSE CLOSE-UP (stage 10): the axon terminal passes the message on
   -----------------------------------------------------------------------------
   Local coordinates: the bouton (presynaptic side) is +y, the next cell
   (postsynaptic side) is −y, the synaptic cleft is around y = 0.
   Scale: 1 unit ≈ 17 nm. A vesicle is 40 nm (2.3 units) across; across the
   release zone the two membranes are flat and parallel, 20 nm (1.15 units)
   apart, and curve away only beyond it.

   Sequence (each step is the real mechanism, simplified):
     1. the spike arrives: the bouton membrane brightens
     2. each Ca²⁺ channel opens (or not) at random; while open, a tiny intense
        cloud of Ca²⁺ (a nanodomain) sits at its inner mouth
     3. a docked vesicle right next to an open channel's cloud fuses with a
        set chance; vesicles with no open neighbour cannot fuse. So the number
        released varies, and is often zero (per-vesicle chance ≈ 0.1)
     4. transmitter spreads across the cleft in a puff (it crosses in under a
        microsecond); receptors open when two molecules are bound
     5. molecules unbind, leave at the cleft edges and are taken up by
        transporters on an astrocyte (a support cell); receptors close

   TIME is slowed by different amounts in each step (a time map), and a
   clock under the narration shows the model time:
     Ca²⁺ entry and the wait for fusion  100 µs per second  (~10,000×)
     fusion pore + cleft filling          3 µs per second   (~300,000×)
     receptors open and close            600 µs per second  (~1,700×)
   ========================================================================== */
window.NF = window.NF || {};
NF.synapse = (function () {
  const GAP = 1.15, PRE_Y = GAP / 2, POST_Y = -GAP / 2, FLAT = 7, R_PRE = 9, R_POST = 6;
  const over = (x) => Math.max(0, Math.abs(x) - FLAT);
  const preY = (x) => PRE_Y + over(x) * over(x) / (2 * R_PRE);
  const postY = (x) => POST_Y - over(x) * over(x) / (2 * R_POST);
  function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
  const RATE = { ca: 100, cleft: 3.3, post: 600 };   // model µs per second of the sequence's own clock
  // the whole sequence runs on a clock slowed once more, so each step can be
  // watched: one second on screen is SLOW seconds of the sequence's clock
  const SLOW = 0.55;
  const P_OPEN = 0.5, Q_FUSE = 0.13;                 // per channel; per open neighbour

  function build(ctx, app) {
    const C = NF.COLORS;
    const group = new THREE.Group(); group.name = 'synapse';
    const lines = [], solids = [];
    const arc = (fn, off, x0, x1) => { const p = []; for (let i = 0; i <= 80; i++) { const x = x0 + (x1 - x0) * i / 80; p.push(x, fn(x) + off, 0); } return p; };
    // membranes: two leaflets each
    const preOuter = ctx.line(arc(preY, 0, -12, 12), { color: C.struct, width: 1.6, opacity: 0.8 });
    const preInner = ctx.line(arc(preY, 0.38, -12, 12), { color: C.struct, width: 1.1, opacity: 0.45 });
    const postOuter = ctx.line(arc(postY, 0, -12, 12), { color: C.struct, width: 1.6, opacity: 0.75 });
    const postInner = ctx.line(arc(postY, -0.38, -12, 12), { color: C.struct, width: 1.1, opacity: 0.4 });
    for (const l of [preOuter, preInner, postOuter, postInner]) { group.add(l); lines.push(l); }
    // astrocyte processes (support cells) capping both ends of the cleft, with
    // transporter marks: they take up transmitter that leaves the cleft
    const astro = [];
    for (const sx of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + Math.PI * i / 30; pts.push(sx * (10.3 + 1.4 * Math.cos(a)), 2.0 * Math.sin(a), 0); }
      const l = ctx.line(pts, { color: C.struct, width: 1.2, opacity: 0.35 }); group.add(l); lines.push(l); astro.push(l);
      for (const yy of [-0.9, 0, 0.9]) {
        const x0 = sx * (10.3 + 1.4 * Math.cos(Math.asin(yy / 2.0)));
        const t = ctx.line([x0, yy - 0.18, 0, x0 - sx * 0.25, yy, 0, x0, yy + 0.18, 0], { color: C.struct, width: 1.2, opacity: 0.45 });
        group.add(t); lines.push(t); astro.push(t);
      }
    }

    // vesicles: 6 docked at the active zone, 4 in reserve
    const vesicles = [];
    const VR = 1.15;
    const dockX = [-5.4, -3.2, -1.0, 1.2, 3.4, 5.6];
    const reserve = [[-4.2, 5.0], [-1.6, 5.7], [1.6, 5.3], [4.4, 5.9]];
    function makeVesicle(x, y, docked) {
      const g = new THREE.Group(); g.position.set(x, y, 0);
      const ring = ctx.line(ctx.circlePts(VR, 48, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)), { color: C.struct, width: 1.4, opacity: 0.75 });
      g.add(ring); lines.push(ring);
      group.add(g);
      const v = { g, ring, x, y, docked, fused: 0, state: 'docked', nbr: [] };
      vesicles.push(v);
      return v;
    }
    for (const x of dockX) makeVesicle(x, preY(x) + 0.38 + VR + 0.08, true);
    for (const [x, y] of reserve) makeVesicle(x, y, false);

    // transmitter molecules: each dot stands for many molecules (a vesicle
    // holds a few thousand). 60 dots per vesicle, small and dim while packed,
    // so a full vesicle reads as a fill, not as static noise (T3-11); each dot
    // has twice the capture area of the old 120-dot fill, so the expected
    // binding per vesicle is unchanged
    const NT_PER = 60, CAPTURE2 = 0.18, PACKED = 0.45 * 0.7;
    const NT = vesicles.length * NT_PER;
    const ntPos = new Float32Array(NT * 3), ntState = new Uint8Array(NT), ntAlpha = new Float32Array(NT), ntOwner = new Int16Array(NT), ntT = new Float32Array(NT), ntB = new Float32Array(NT), ntRec = new Int16Array(NT).fill(-1);
    const ntOff = [];
    const ntMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.044, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), NT);
    ntMesh.frustumCulled = false;
    group.add(ntMesh);
    vesicles.forEach((v, vi) => {
      for (let k = 0; k < NT_PER; k++) {
        const i = vi * NT_PER + k;
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * (VR - 0.2);
        ntOff[i] = [Math.cos(a) * r, Math.sin(a) * r];
        ntOwner[i] = vi; ntState[i] = 0; ntAlpha[i] = 1;
      }
    });

    // Ca²⁺ channels at the active zone (between docked vesicles, ~19 nm from them)
    const caCh = [];
    const caMat = ctx.fresnelSolid({ color: new THREE.Color(C.struct).lerp(new THREE.Color(C.ca), 0.5), rim: 1.0, power: 2.6, fill: 0.015 }); solids.push(caMat);
    const staveG = new THREE.CapsuleGeometry(0.18, 0.75, 4, 10);
    const cloudGeo = new THREE.SphereGeometry(1, 20, 14);
    for (const x of [-4.3, -2.1, 0.1, 2.3, 4.5]) {
      const g = new THREE.Group(); g.position.set(x, preY(x) + 0.19, 0);
      const st = [];
      for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.3, -0.5, 0); const m = new THREE.Mesh(staveG, caMat); m.position.y = 0.5; piv.add(m); g.add(piv); st.push({ piv, s }); }
      const ring = ctx.line(ctx.circlePts(0.26, 24, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, -0.62, 0)), { color: C.ca, width: 1.5, opacity: 0.5 });
      g.add(ring); lines.push(ring);
      group.add(g);
      // the nanodomain: a small, intense Ca²⁺ cloud at the inner mouth while open
      const cloud = new THREE.Mesh(cloudGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.ca), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      const core = new THREE.Mesh(cloudGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.ca), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      cloud.position.set(x, preY(x) + 1.15, 0); core.position.copy(cloud.position);
      cloud.scale.setScalar(1.25); core.scale.setScalar(0.45);
      group.add(cloud); group.add(core);
      caCh.push({ g, st, ring, x, open: 0, gate: 0, cloud, core, level: 0, openAt: null, closeAt: null, decided: false,
                  mouthOut: new THREE.Vector3(x, preY(x) - 0.45, 0), mouthIn: new THREE.Vector3(x, preY(x) + 1.05, 0) });
    }
    // which channels sit right next to each docked vesicle
    for (const v of vesicles) if (v.docked) v.nbr = caCh.filter(c => Math.abs(c.x - v.x) < 1.3);

    // receptor channels on the next cell (AMPA-like: open with ≥2 transmitters
    // bound; pass Na⁺ in and some K⁺ out). Big extracellular binding lobes.
    const receptors = [];
    const recMat = ctx.fresnelSolid({ color: new THREE.Color(C.struct).lerp(new THREE.Color('#ffffff'), 0.15), rim: 1.0, power: 2.6, fill: 0.015 }); solids.push(recMat);
    const lobeG = new THREE.SphereGeometry(0.21, 14, 10);
    for (const x of [-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8]) {
      const g = new THREE.Group(); g.position.set(x, postY(x) - 0.19, 0);
      const st = [];
      for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.28, 0.5, 0); const m = new THREE.Mesh(staveG, recMat); m.position.y = -0.5; piv.add(m); g.add(piv); st.push({ piv, s }); }
      for (const s of [-1, 1]) { const lobe = new THREE.Mesh(lobeG, recMat); lobe.position.set(s * 0.24, 0.62, 0); g.add(lobe); }
      const ring = ctx.line(ctx.circlePts(0.25, 24, new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0.36, 0)), { color: C.na, width: 1.4, opacity: 0.45 });
      g.add(ring); lines.push(ring);
      const pore = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.9, 3, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.na), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      g.add(pore);
      group.add(g);
      receptors.push({ g, st, ring, pore, x, open: 0, bound: 0, sites: [new THREE.Vector3(x - 0.24, postY(x) + 0.43, 0), new THREE.Vector3(x + 0.24, postY(x) + 0.43, 0)] });
    }
    // the next cell's own small voltage change (faint: < 1 mV at its cell body)
    const postGlow = ctx.line(arc(postY, -0.19, -8, 8), { color: '#ffffff', width: 2.5, opacity: 0 });
    group.add(postGlow);

    // Ca²⁺ ions: home in the cleft, cross into the bouton through open channels,
    // and are soaked up (buffered) within a short time
    const ions = NF.ions.create(ctx, group, {
      bounds: { x: [-8.5, 8.5], z: [-0.5, 0.5], out: [-0.35, 0.3], in: [1.2, 5.5] },
      pops: [{ type: 'ca', side: 1, n: 16 }, { type: 'ca', side: 1, n: 30, reserve: true }],
      radius: 0.13, sigma: 0.9, visitorLife: 2.6,
      panelRects: () => app.ui ? app.ui.panelRects() : []
    });

    // Na⁺ ions: plenty in the cleft (dim until the receptors open); they pour
    // into the next cell through the opened receptor channels, glow there for
    // a moment and spread into its interior
    const naIons = NF.ions.create(ctx, group, {
      bounds: { x: [-7.5, 7.5], z: [-0.5, 0.5], out: [-0.32, 0.32], in: [-5.2, -1.6] },
      pops: [{ type: 'na', side: 1, n: 9 }, { type: 'na', side: 1, n: 40, reserve: true }],
      radius: 0.13, sigma: 0.9, visitorLife: 3.4, idleBright: 0.78,
      panelRects: () => app.ui ? app.ui.panelRects() : []
    });
    naIons.typeDim.na = 0.3;
    // the next cell's nudge spreading along its membrane (wider, fainter, a moment later)
    const postWide = ctx.line(arc(postY, -0.19, -12, 12), { color: '#ffffff', width: 5, opacity: 0 });
    group.add(postWide);

    // step labels: one short tag per beat of the story, at the place it happens
    // (same look as the membrane's part labels)
    // Beats that come close together wait their turn (NF.labelPace), so each label gets its moment.
    let stepTags = [], stepQueue = [];
    function stepTag(pos, text, color, dirX, dirY) {
      if (!NF.settings.labels || api.fade < 0.6) return false;
      if (stepQueue.length || !NF.labelPace.ready()) { stepQueue.push({ args: [pos, text, color, dirX, dirY], at: NF.labelPace.now() }); return true; }
      return showStepTag(pos, text, color, dirX, dirY);
    }
    function showStepTag(pos, text, color, dirX, dirY) {
      // keep the text on screen and off the panels: try the asked side, then the other
      group.updateMatrixWorld();
      const sp = pos.clone().applyMatrix4(group.matrixWorld).project(ctx.camera);
      const sx = (sp.x + 1) / 2 * window.innerWidth, sy = (1 - sp.y) / 2 * window.innerHeight, w = text.length * 7.8 + 18;
      const rects = app.ui ? app.ui.panelRects() : [];
      const clear = (d) => {
        const l = d > 0 ? sx + 54 : sx - 58 - w, r = l + w + 8, t = sy + 46 * dirY - 15, b = t + 30;
        if (l < 8 || r > window.innerWidth - 8 || t < 64 || b > window.innerHeight - 8) return false;
        for (const q of rects) if (r > q.left - 8 && l < q.right + 8 && b > q.top - 8 && t < q.bottom + 8) return false;
        return true;
      };
      if (!clear(dirX) && clear(-dirX)) dirX = -dirX;
      const el = document.createElement('div');
      el.className = 'iontag parttag'; el.style.color = color; el.style.opacity = '0';
      const dx = 54 * dirX, dy = 46 * dirY;
      el.innerHTML = `<svg width="1" height="1"><line x1="0" y1="0" x2="${dx}" y2="${dy}" stroke="${color}" stroke-width="1" stroke-opacity="0.85"/><circle cx="0" cy="0" r="2.5" fill="none" stroke="${color}" stroke-opacity="0.9"/></svg><span class="lbl">${text}</span>`;
      const lbl = el.querySelector('.lbl'); lbl.style.top = (dy - 13) + 'px';
      if (dirX > 0) lbl.style.left = (dx + 4) + 'px'; else lbl.style.right = (-dx + 4) + 'px';
      const obj = new NF.addons.CSS2DObject(el); obj.center.set(0, 0); obj.position.copy(pos);
      group.add(obj);
      requestAnimationFrame(() => { el.style.opacity = '1'; });
      stepTags.push({ el, obj, t: 0, fading: false, life: NF.labelPace.life(text, 4.2) });
      NF.labelPace.mark();
      return true;
    }
    function updateStepTags(dt) {
      // the next waiting beat, once the last label has had its moment (a beat older than 6 s has passed)
      while (stepQueue.length && NF.labelPace.now() - stepQueue[0].at > 6) stepQueue.shift();
      if (stepQueue.length && NF.labelPace.ready() && NF.settings.labels && api.fade >= 0.6) showStepTag(...stepQueue.shift().args);
      for (const t of stepTags) {
        t.t += dt;
        if (!t.fading && (t.t > t.life || !NF.settings.labels || api.fade < 0.5)) { t.fading = true; t.el.style.opacity = '0'; t.fadeAt = t.t; }
        if (t.fading && t.t - t.fadeAt > 0.6) { group.remove(t.obj); t.el.remove(); t.dead = true; }
      }
      stepTags = stepTags.filter(t => !t.dead);
    }
    function clearStepTags() { for (const t of stepTags) { group.remove(t.obj); t.el.remove(); } stepTags = []; stepQueue = []; }

    // ----------------------------------------------------------------- run state
    const api = { group, fade: 0, result: null, started: false, ions, naIons, vesicles, receptors, caCh, t: 0, modelUs: 0, phase: 'idle', SLOW,
                  tally: { runs: 0, none: 0, released: 0 } };
    let preFlash = 0, postLevel = 0, postSpread = 0, tB = null, forced = null, said = {};
    api.reset = function () {
      api.started = false; api.t = 0; api.result = null; api.modelUs = 0; api.phase = 'idle'; preFlash = 0; postLevel = 0; postSpread = 0; tB = null; forced = null; said = {};
      clearStepTags();
      vesicles.forEach(v => { v.state = v.docked ? 'docked' : 'reserve'; v.fused = 0; v.g.position.set(v.x, v.y, 0); v.g.scale.setScalar(1); v.fuseAt = null; v.released = false; v.ring.material.linewidth = 1.4; if (v.ring.userData.baseColor) v.ring.material.color.copy(v.ring.userData.baseColor); });
      for (let i = 0; i < NT; i++) { ntState[i] = 0; ntAlpha[i] = 1; ntRec[i] = -1; }
      for (const r of receptors) { r.open = 0; r.bound = 0; r.sendT = 0; }
      for (const c of caCh) { c.open = 0; c.gate = 0; c.level = 0; c.openAt = null; c.closeAt = null; c.decided = false; c.sentN = 0; c.sendT = 0; }
      ions.resetAll(); ions.clearTags(); ions.typeDim.ca = 1;
      naIons.resetAll(); naIons.clearTags(); naIons.typeDim.na = 0.3;
    };
    api.resetTally = function () { api.tally.runs = 0; api.tally.none = 0; api.tally.released = 0; };
    // opts.forceOne: release exactly one vesicle (used the first time through
    // the tour, so the whole sequence can be seen once; the narration says so)
    api.start = function (opts) {
      opts = opts || {};
      api.started = true; api.t = 0; api.phase = 'ca';
      // each channel opens (or not) once during the spike, at a random moment
      for (const c of caCh) {
        if (Math.random() < P_OPEN) { c.openAt = 0.5 + Math.random() * 1.6; c.closeAt = c.openAt + 0.6 + Math.random() * 0.5; }
      }
      if (opts.forceOne) {
        const v = vesicles[1 + Math.floor(Math.random() * 4)];       // an inner docked vesicle
        const c = v.nbr[Math.floor(Math.random() * v.nbr.length)];
        if (c.openAt == null || c.openAt > 1.0) { c.openAt = 0.7; c.closeAt = 1.5; }
        forced = v;
        // the first run shows the whole sequence clearly: at least three channels open
        const shut = caCh.filter(x => x.openAt == null);
        while (caCh.filter(x => x.openAt != null).length < 3 && shut.length) { const x = shut.splice(Math.floor(Math.random() * shut.length), 1)[0]; x.openAt = 0.6 + Math.random() * 0.9; x.closeAt = x.openAt + 0.8; }
      }
    };
    api.reset();

    // the slowed clock: how many model µs pass per slowed second right now
    function rateNow(t) {
      if (tB == null) return RATE.ca;
      if (t < tB + 1.6) return RATE.cleft;
      return RATE.post;
    }
    api.clockText = function () {
      if (!api.started) return '';
      const us = api.modelUs, r = rateNow(api.t);
      const tt = us < 1000 ? us.toFixed(us < 10 ? 1 : 0) + ' µs' : (us / 1000).toFixed(2) + ' ms';
      const slow = Math.round(1e6 / (r * SLOW) / 1000) * 1000;
      return `model time ${tt} · slowed ~${slow.toLocaleString('en-US')}×`;
    };

    api.update = function (dt, rm) {
      const vis = api.fade > 0.003;
      group.visible = vis;
      updateStepTags(dt);
      if (!vis && !api.started) { ions.fade = 0; naIons.fade = 0; return; }
      const ds = dt * SLOW;                    // the sequence's own (slowed) clock
      if (api.started) { api.t += ds; api.modelUs += ds * rateNow(api.t); }
      const t = api.t;
      const white = new THREE.Color(1, 1, 1);
      // 1. spike arrives: the bouton membrane brightens briefly
      preFlash = api.started ? Math.max(0, 1 - Math.abs(t - 0.4) / 0.9) : 0;
      if (api.started && !said.spike && t > 0.1) { said.spike = true; stepTag(new THREE.Vector3(-7.9, preY(-7.9) + 0.2, 0), 'The spike arrives', '#ffffff', 1, -1); }
      // 2. Ca²⁺ channels: open at their own random moment, for a short while
      for (const c of caCh) {
        // (once fusion has begun the clock slows ~30× more, so channels still
        // open then close within a moment instead of hanging open on screen)
        const endT = tB != null ? Math.min(c.closeAt, tB + 0.2) : c.closeAt;
        const isOpen = api.started && c.openAt != null && t > c.openAt && t < endT;
        c.gate = isOpen ? 1 : 0;
        c.open += (c.gate - c.open) * Math.min(1, ds * 8);
        for (const s of c.st) s.piv.rotation.z = s.s * (-0.25 + 0.42 * c.open) * -1;
        // the cloud builds within a moment of opening and collapses as soon as it shuts
        c.level += ((c.gate ? 1 : 0) - c.level) * Math.min(1, ds * (c.gate ? 6 : 9));
        c.cloud.material.opacity = 0.2 * c.level * api.fade * (rm ? 0.7 : 1);
        c.core.material.opacity = 0.5 * c.level * api.fade;
        // while it is open, Ca²⁺ ions pour in from the cleft, one after another
        // (each dot stands for many ions)
        if (c.gate) {
          c.sendT -= ds;
          if (c.sendT <= 0 && c.sentN < 6) {
            const idx = ions.findNear('ca', 1, c.mouthOut, 5);
            if (idx >= 0) {
              ions.startTransit(idx, [c.mouthOut, new THREE.Vector3(c.x, preY(c.x) + 0.2, 0), c.mouthIn], -1, { bias: 3.0, speed: 5, noAbort: true });
              c.sentN++; c.sendT = 0.1;
              if (!said.ca && NF.settings.labels) said.ca = ions.tag(idx, 'Calcium (Ca²⁺) pours in');
            }
          }
        } else c.sendT = 0;
        // 3. when the cloud has built up, each docked vesicle right next to it
        //    gets one chance to fuse (~60 µs later)
        if (c.gate && !c.decided && t > c.openAt + 0.3) {
          c.decided = true;
          for (const v of vesicles) {
            if (!v.docked || v.fuseAt != null || !v.nbr.includes(c)) continue;
            const go = forced ? v === forced : Math.random() < Q_FUSE;
            if (go) v.fuseAt = t + 0.6;
          }
        }
      }
      if (api.started && api.result == null && t > 2.6) {
        api.result = vesicles.filter(v => v.fuseAt != null).length;
        api.tally.runs++; if (api.result === 0) api.tally.none++; else api.tally.released += api.result;
        if (api.result === 0) stepTag(new THREE.Vector3(1.2, preY(1.2) + 0.38 + 2 * VR + 0.2, 0), 'No vesicle fused this time', C.struct, 1, -1);
      }
      // vesicle fusion
      vesicles.forEach((v, vi) => {
        if (v.fuseAt != null && t > v.fuseAt && v.state === 'docked') {
          v.state = 'fusing'; v.fused = 0;
          if (!said.fuse) { said.fuse = true; stepTag(new THREE.Vector3(v.x, v.y + VR, 0), 'A vesicle fuses and releases its neurotransmitter', C.struct, v.x > 0 ? -1 : 1, -1); }
        }
        if (v.state === 'fusing') {
          v.fused = Math.min(1, v.fused + ds / 1.0);
          const e = v.fused * v.fused * (3 - 2 * v.fused);
          v.g.position.y = v.y - e * (VR + 0.3);
          v.g.scale.set(1 + 0.35 * e, 1 - 0.85 * e, 1);
          // the fusing vesicle lights up, so the eye finds it
          const hot = Math.sin(Math.PI * v.fused);
          v.ring.material.opacity = Math.min(1, 0.75 * (1 - e) + 0.5 * hot) * api.fade;
          v.ring.material.linewidth = 1.4 + 2.4 * hot;
          if (v.ring.userData.baseColor) v.ring.material.color.copy(v.ring.userData.baseColor).lerp(white, 0.8 * hot);
          if (v.fused > 0.45 && !v.released) {
            v.released = true;
            if (tB == null) { tB = t; api.phase = 'cleft'; }
            // the fusion pore opens: the contents puff out into the cleft
            for (let k = 0; k < NT_PER; k++) {
              const i = vi * NT_PER + k;
              ntState[i] = 1; ntT[i] = 0;
              ntPos[i * 3] = v.x + ntOff[i][0] * 0.35 + gauss() * 0.05; ntPos[i * 3 + 1] = PRE_Y - 0.1 - Math.random() * 0.1; ntPos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
            }
          }
          if (v.fused >= 1) v.state = 'fused';
        } else if (v.state !== 'fused') {
          v.ring.material.opacity = 0.7 * api.fade * (v.docked ? 1 : 0.55);
        }
      });
      if (tB != null && t > tB + 1.6) api.phase = 'post';
      // 4. transmitter: free random walk (Brownian, D ≈ 3 units²/s of the
      //    sequence clock, which is the real glutamate diffusion at this clock
      //    rate), brief binding, exit at the cleft edges into astrocyte
      //    transporters. Free molecules are drawn larger and brighter than the
      //    packed ones, so the puff into the cleft can be seen.
      const D = 3.0 * (rm ? 0.5 : 1), sd = Math.sqrt(2 * D * ds);
      const m4 = new THREE.Matrix4(), col = new THREE.Color(C.struct).lerp(new THREE.Color('#ffffff'), 0.55), tmp = new THREE.Color();
      for (let i = 0; i < NT; i++) {
        const o = i * 3, v = vesicles[ntOwner[i]];
        if (ntState[i] === 0) {   // packed inside its vesicle
          const sx = v.g.scale.x, sy = v.g.scale.y;
          ntPos[o] = v.g.position.x + ntOff[i][0] * sx; ntPos[o + 1] = v.g.position.y + ntOff[i][1] * sy; ntPos[o + 2] = 0;
          ntAlpha[i] = v.state === 'fused' ? 0 : 1;
        } else if (ntState[i] === 1) {  // free in the cleft
          ntT[i] += ds;
          ntPos[o] += sd * gauss(); ntPos[o + 1] += sd * gauss(); ntPos[o + 2] = Math.max(-0.4, Math.min(0.4, ntPos[o + 2] + sd * 0.3 * gauss()));
          const x = ntPos[o];
          const top = preY(x) - 0.06, bot = postY(x) + 0.06;
          if (ntPos[o + 1] > top) ntPos[o + 1] = 2 * top - ntPos[o + 1];
          if (ntPos[o + 1] < bot) ntPos[o + 1] = 2 * bot - ntPos[o + 1];
          // bind a receptor site it bumps into (capture radius ≈ 5 nm)
          // (late, low-concentration transmitter rarely re-binds: by then the
          // cleft concentration has fallen ~100-fold)
          for (let r = 0; r < receptors.length && ntAlpha[i] >= 1 && ntT[i] < 3.0; r++) {
            const rc = receptors[r];
            if (rc.bound >= 4 || Math.abs(ntPos[o] - rc.x) > 0.7) continue;
            let hit = false;
            for (const s of rc.sites) { const dx = ntPos[o] - s.x, dy = ntPos[o + 1] - s.y; if (dx * dx + dy * dy < CAPTURE2) { hit = true; break; } }
            if (hit) { ntState[i] = 2; ntRec[i] = r; rc.bound++; ntB[i] = -Math.log(1 - Math.random()) * 0.8; break; }
          }
          // taken up at the cleft edge (astrocyte transporters), or slowly
          // anywhere once the receptor phase is under way
          if (Math.abs(x) > 9) ntAlpha[i] = Math.max(0, ntAlpha[i] - ds / 0.25);
          else if (api.phase === 'post' && Math.random() < ds / 1.2) ntState[i] = 4;
          if (ntAlpha[i] <= 0) ntState[i] = 3;
        } else if (ntState[i] === 2) {  // bound to a receptor (briefly: it lets go again)
          ntT[i] += ds; ntB[i] -= ds;
          const rc = receptors[ntRec[i]];
          if (ntB[i] <= 0) { ntState[i] = 1; rc.bound = Math.max(0, rc.bound - 1); ntPos[o + 1] += 0.15; }
        } else if (ntState[i] === 4) {
          ntAlpha[i] = Math.max(0, ntAlpha[i] - ds / 0.4); if (ntAlpha[i] <= 0) ntState[i] = 3;
        }
        const sc = ntState[i] === 0 ? 1 : ntState[i] === 2 ? 2.6 : 2.2;
        m4.makeScale(sc, sc, sc).setPosition(ntPos[o], ntPos[o + 1], ntPos[o + 2]);
        ntMesh.setMatrixAt(i, m4);
        tmp.copy(col).multiplyScalar(ntAlpha[i] * api.fade * (ntState[i] === 0 ? PACKED : ntState[i] === 2 ? 1.5 : 1.15));
        ntMesh.setColorAt(i, tmp);
      }
      ntMesh.instanceMatrix.needsUpdate = true; if (ntMesh.instanceColor) ntMesh.instanceColor.needsUpdate = true;
      // 5. receptors open while at least two transmitters are bound; while one
      //    is open, Na⁺ pours through it into the next cell
      let openSum = 0;
      for (const rc of receptors) {
        const goal = rc.bound >= 2 ? (rc.bound >= 3 ? 1 : 0.75) : 0;
        rc.open += (goal - rc.open) * Math.min(1, ds * 5);
        for (const s of rc.st) s.piv.rotation.z = s.s * (-0.25 + 0.42 * rc.open);
        rc.pore.material.opacity = 0.85 * rc.open * api.fade;
        rc.ring.material.opacity = (0.4 + 0.55 * rc.open) * api.fade;
        openSum += rc.open;
        if (rc.open > 0.5) {
          if (!said.rec) { said.rec = true; said.recAt = t; stepTag(new THREE.Vector3(rc.x, postY(rc.x) - 1.0, 0), 'Neurotransmitter opens channels on the next cell', C.struct, -1, 1); }
          rc.sendT -= ds;
          if (rc.sendT <= 0) {
            const mo = new THREE.Vector3(rc.x, postY(rc.x) + 0.42, 0), mi = new THREE.Vector3(rc.x, postY(rc.x) - 1.25, 0);
            const idx = naIons.findNear('na', 1, mo, 6);
            if (idx >= 0) {
              naIons.startTransit(idx, [mo, new THREE.Vector3(rc.x, postY(rc.x) - 0.3, 0), mi], -1, { bias: 3.0, speed: 5, noAbort: true });
              rc.sendT = 0.12;
              if (!said.na && t > said.recAt + 0.5) { said.na = true; stepTag(new THREE.Vector3(rc.x + 0.5, postY(rc.x) - 2.3, 0), 'Sodium (Na⁺) pours into the next cell: a small nudge', C.na, 1, 1); }
            }
          }
        } else rc.sendT = 0;
      }
      // one focal event at a time: Ca²⁺ dims once release has begun, the cleft's
      // Na⁺ lights up when the receptors open
      ions.typeDim.ca = tB == null ? 1 : 0.45;
      naIons.typeDim.na = openSum > 0.3 || postLevel > 0.08 ? 1 : 0.3;
      // the next cell's voltage change: its membrane lights up under the open
      // receptors, and the nudge spreads along it a moment later (it is small:
      // under a millivolt at the cell body, as the Math panel says)
      postLevel += (Math.min(1, openSum / 3) - postLevel) * Math.min(1, ds * 2.5);
      postSpread += (postLevel - postSpread) * Math.min(1, ds * 1.3);
      postGlow.material.opacity = 0.85 * postLevel * api.fade;
      postGlow.material.linewidth = 2.5 + 2.5 * postLevel;
      postWide.material.opacity = 0.28 * postSpread * api.fade;
      // membrane looks
      preOuter.material.color.copy(preOuter.userData.baseColor).lerp(white, preFlash);
      preOuter.material.linewidth = 1.6 + 2 * preFlash;
      preOuter.material.opacity = (0.8 + 0.2 * preFlash) * api.fade;
      preInner.material.opacity = 0.45 * api.fade; postOuter.material.opacity = 0.75 * api.fade; postInner.material.opacity = 0.4 * api.fade;
      for (const l of astro) l.material.opacity = 0.4 * api.fade;
      for (const c of caCh) c.ring.material.opacity = (0.45 + 0.45 * c.open) * api.fade;
      for (const m of solids) { m.uniforms.uFade.value = api.fade; }
      ions.fade = api.fade; ions.update(dt, rm);
      naIons.fade = api.fade; naIons.update(dt, rm);
    };
    return api;
  }
  return { build };
})();
