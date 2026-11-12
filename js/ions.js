/* =============================================================================
   IONS: random thermal motion, channel crossings, ion tags
   -----------------------------------------------------------------------------
   Science rules enforced here:
   - Ions never "know where to go". Every ion does a random walk (a smoothed
     Brownian motion). Net flow through a channel emerges only from random
     moves with a slight bias in the pore, and from how often an ion happens
     to wander near an open pore mouth.
   - Ions are not steered. An ion near an open pore drifts toward its mouth
     (the electric field near the pore) while still jiggling at random, and
     some attempts give up and wander off again.
   - Concentrations barely change. An ion that crosses joins the other side
     as a visitor: it wanders for a few seconds, slowly spreading away from
     the membrane into the much larger bulk, and leaves the view. Ions do
     NOT travel along the axon (only the voltage change does). The moment it crosses, a hidden
     "reserve" ion of the same kind drifts into view far out on its home
     side, so each side's density stays the same: what changes is voltage
     and channel state, not the gradient.
   ========================================================================== */
window.NF = window.NF || {};
// One shared pace for every on-screen label (ion tags, part names, synapse steps): a new label waits
// until the last one has been up for a moment, so labels arrive one after another instead of all at
// once and the viewer is not racing to read them. Seconds of the app's frame clock (tour.js tick), which
// follows the wall clock while playing at any speed, so the pace is a reading pace.
NF.labelPace = NF.labelPace || {
  gap: 2.4, last: -1e9, clock: 0,
  now() { return this.clock; },
  ready(gap) { return this.now() - this.last >= (gap != null ? gap : this.gap); },
  mark() { this.last = this.now(); },
  reset() { this.last = -1e9; },
  // how long a label stays up: long enough to read its words calmly
  life(text, min) { const words = String(text || '').trim().split(/\s+/).length; return Math.max(min || 3.4, 1.6 + words * 0.42); }
};
NF.ions = (function () {
  const TYPES = {
    na: { color: '#ffb44a', label: 'Sodium (Na⁺)' },
    k: { color: '#38e1ff', label: 'Potassium (K⁺)' },
    ca: { color: '#8df5b4', label: 'Calcium (Ca²⁺)' }
  };
  function gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }

  function create(ctx, parent, cfg) {
    const B = cfg.bounds;
    const list = [];
    for (const p of cfg.pops) for (let i = 0; i < p.n; i++) list.push({ type: p.type, home: p.side, spare: !!p.hidden, reserve: !!p.reserve });
    const N = list.length;
    const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
    const side = new Int8Array(N), mode = new Uint8Array(N), alpha = new Float32Array(N), age = new Float32Array(N);
    const glow = new Float32Array(N);
    const drift = new Int8Array(N);      // visitors: which way along the axon they are carried
    const owed = new Uint8Array(N);
    const fadeAt = new Float32Array(N);  // >0: a staying visitor starts to fade at this age      // 1 = no reserve was free when it crossed: respawn it at home later    // 1 while crossing, fades after the ion leaves the pore
    const typeIdx = new Uint8Array(N);
    const typeNames = Object.keys(TYPES);
    const transit = new Array(N).fill(null);
    const rad = cfg.radius || 0.14;
    const geo = new THREE.IcosahedronGeometry(rad, 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const mesh = new THREE.InstancedMesh(geo, mat, N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    parent.add(mesh);
    // short fading trail behind ions that are crossing (or just crossed), so
    // each crossing reads as one clear path through the pore
    const TRAIL = 18, TRAIL_N = 40 * TRAIL;
    const trailMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(rad * 0.62, 1), mat.clone(), TRAIL_N);
    trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    trailMesh.frustumCulled = false;
    trailMesh.setColorAt(0, new THREE.Color(0, 0, 0)); trailMesh.count = 0;
    parent.add(trailMesh);
    const trails = new Map();          // ion index -> { pts: [x,y,z,...], t, life }
    const baseCol = typeNames.map(t => new THREE.Color(TYPES[t].color));
    const tmpC = new THREE.Color(), m4 = new THREE.Matrix4();
    const yRange = (s) => s > 0 ? B.out : B.in;
    // direction (±1 in y) pointing away from the membrane, into side s's bulk
    const awayY = (s) => Math.sign((yRange(s)[0] + yRange(s)[1]) - (yRange(-s)[0] + yRange(-s)[1]));
    function randomPlace(i, s, edge) {
      const yr = yRange(s);
      pos[i * 3] = B.x[0] + Math.random() * (B.x[1] - B.x[0]);
      pos[i * 3 + 2] = B.z[0] + Math.random() * (B.z[1] - B.z[0]);
      // "edge" = enter from the far side of the bulk (away from the membrane)
      const far = s > 0 ? yr[1] : yr[0], near = s > 0 ? yr[0] : yr[1];
      pos[i * 3 + 1] = edge ? far - (far - near) * 0.25 * Math.random() * Math.sign(far - near) * Math.sign(far - near) : yr[0] + Math.random() * (yr[1] - yr[0]);
      if (edge) pos[i * 3 + 1] = s > 0 ? yr[1] - Math.random() * 0.8 : yr[0] + Math.random() * 0.8;
      vel[i * 3] = vel[i * 3 + 1] = vel[i * 3 + 2] = 0;
    }
    for (let i = 0; i < N; i++) {
      typeIdx[i] = typeNames.indexOf(list[i].type);
      const hid = list[i].spare || list[i].reserve;
      side[i] = list[i].home; mode[i] = hid ? 5 : 0; alpha[i] = hid ? 0 : 1;
      randomPlace(i, side[i], false);
    }
    const api = { keepInside: { na: true }, keepMax: 14, mesh, N, pos, side, mode, list, fade: 1, typeDim: { na: 1, k: 1, ca: 1 }, typeDimCur: { na: 1, k: 1, ca: 1 }, tags: [], labelsOn: true, lastTag: -10, time: 0 };
    const TAU = 0.35, SIG = cfg.sigma || 1.1;   // velocity relaxation time, noise strength
    const IDLE = cfg.idleBright != null ? cfg.idleBright : 1;   // brightness of ions not crossing (1 = as bright as the base color)

    // --- per-frame update -------------------------------------------------------------
    api.update = function (dt, rm) {
      api.time += dt;
      const sig = SIG * (rm ? 0.45 : 1);
      const kd = Math.min(1, dt * 2.5);
      for (const t in api.typeDim) api.typeDimCur[t] += (api.typeDim[t] - api.typeDimCur[t]) * kd;
      const decay = Math.exp(-dt / TAU), noise = sig * Math.sqrt(dt) / TAU * 0.6;
      const glowDecay = Math.max(0, 1 - dt / 1.1);
      for (let i = 0; i < N; i++) {
        const o = i * 3;
        if (mode[i] === 1) { stepTransit(i, dt, rm); continue; }
        if (mode[i] === 5) { alpha[i] = Math.max(0, alpha[i] - dt / 0.8); }   // spare ion leaving the view
        if (mode[i] === 6) { alpha[i] = Math.min(1, alpha[i] + dt / 1.2); if (alpha[i] >= 1) mode[i] = 0; } // spare joining
        if (mode[i] === 3) { // held by the pump: small jitter around the binding site
          const h = transit[i];
          pos[o] += (h.x - pos[o]) * Math.min(1, dt * 3) + gauss() * 0.01;
          pos[o + 1] += (h.y - pos[o + 1]) * Math.min(1, dt * 3) + gauss() * 0.01;
          pos[o + 2] += (h.z - pos[o + 2]) * Math.min(1, dt * 3) + gauss() * 0.01;
          continue;
        }
        // smoothed Brownian motion (Ornstein–Uhlenbeck velocity)
        for (let a = 0; a < 3; a++) { vel[o + a] = vel[o + a] * decay + noise * gauss(); pos[o + a] += vel[o + a] * dt; }
        // reflect at the walls of this side's box
        if (mode[i] === 2) { if (pos[o] < B.x[0]) pos[o] = B.x[0]; if (pos[o] > B.x[1]) pos[o] = B.x[1]; } else reflect(o, 0, B.x);
        reflect(o, 2, B.z);
        reflect(o, 1, yRange(side[i]));
        if (cfg.avoid) cfg.avoid(pos, o, side[i]);
        // a small keep-clear zone (the pump's inner mouth while its ATP mark
        // docks, set by tour.js): a soft push out of a sphere, choreography
        const R = api.repel;
        if (R && R.r > 0) {
          const dx = pos[o] - R.p.x, dy = pos[o + 1] - R.p.y, dz = pos[o + 2] - R.p.z, d = Math.hypot(dx, dy, dz);
          if (d < R.r && d > 1e-4) { const k = (R.r - d) * Math.min(1, dt * 4) / d; pos[o] += dx * k; pos[o + 1] += dy * k; pos[o + 2] += dz * k; }
        }
        // visitors wander for a while, then leave the view; then the slot
        // drifts back in on its home side
        if (mode[i] === 2) {
          // a fresh arrival stays lit for a few seconds, then is carried
          // along the axon with the spreading charge and leaves the view
          age[i] += dt;
          glow[i] *= Math.exp(-dt / 3.2);
          // it wanders, slowly spreading away from the membrane into the
          // much larger bulk of that side (deeper into the cell, or out into
          // the surrounding fluid), and then leaves the view. Na⁺ that came in
          // lingers longer (it is what made the inside positive).
          const stays = api.keepInside[typeNames[typeIdx[i]]] && side[i] < 0;
          if (pos[o] < B.x[0]) pos[o] = 2 * B.x[0] - pos[o];
          if (pos[o] > B.x[1]) pos[o] = 2 * B.x[1] - pos[o];
          const ramp = Math.min(1, Math.max(0, (age[i] - 1.5) / 2));
          pos[o + 1] += awayY(side[i]) * 0.3 * ramp * dt;
          const life = cfg.visitorLife || (stays ? 7 : 5);
          if (age[i] > life || (fadeAt[i] > 0 && age[i] > fadeAt[i])) alpha[i] = Math.max(0, alpha[i] - dt / 1.5);
          if (alpha[i] <= 0) {
            side[i] = list[i].home; glow[i] = 0; fadeAt[i] = 0;
            if (owed[i]) { owed[i] = 0; randomPlace(i, side[i], true); mode[i] = 4; age[i] = 0; }
            else { mode[i] = 5; }          // back into the hidden reserve of its home side
          }
        } else {
          glow[i] *= glowDecay;
        }
        if (mode[i] === 4) {           // fading back in
          alpha[i] = Math.min(1, alpha[i] + dt / 1.4);
          if (alpha[i] >= 1) mode[i] = 0;
        }
      }
      // write instances
      for (let i = 0; i < N; i++) {
        const o = i * 3;
        const g = glow[i], sc = 1;   // ions keep their size; only their brightness rises while crossing
        m4.makeScale(sc, sc, sc).setPosition(pos[o], pos[o + 1], pos[o + 2]);
        mesh.setMatrixAt(i, m4);
        const t = typeNames[typeIdx[i]];
        const dimT = 0.06 + 0.68 * api.typeDimCur[t];
        // bath ions sit at IDLE brightness (below the bloom threshold in the
        // membrane view, so they read as small dots, not a field of halos);
        // an ion in or at a pore (glow 1) rises to the full crossing glow
        const lit = IDLE + (1.45 - IDLE) * g;
        tmpC.copy(baseCol[typeIdx[i]]).multiplyScalar(alpha[i] * api.fade * dimT * lit);   // brighter, but keeps its color
        mesh.setColorAt(i, tmpC);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.visible = api.fade > 0.003;
      updateTrails(dt);
      updateTags(dt);
    };
    function updateTrails(dt) {
      let k = 0;
      for (const [i, tr] of trails) {
        if (mode[i] !== 1) tr.life -= dt / 0.9;            // trail fades after the crossing
        if (tr.life <= 0 || alpha[i] <= 0) { trails.delete(i); continue; }
        tr.acc += dt;
        if (tr.acc > 0.018 && mode[i] !== 3) {
          tr.acc = 0;
          tr.pts.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
          if (tr.pts.length > TRAIL * 3) tr.pts.splice(0, 3);
        }
        const n = tr.pts.length / 3, col = baseCol[typeIdx[i]];
        for (let j = 0; j < n && k < TRAIL_N; j++, k++) {
          const f = (j + 1) / n, sc = 0.35 + 0.5 * f;
          m4.makeScale(sc, sc, sc).setPosition(tr.pts[j * 3], tr.pts[j * 3 + 1], tr.pts[j * 3 + 2]);
          trailMesh.setMatrixAt(k, m4);
          tmpC.copy(col).multiplyScalar(0.55 * f * f * Math.max(0, tr.life) * api.fade * api.typeDimCur[typeNames[typeIdx[i]]]);
          trailMesh.setColorAt(k, tmpC);
        }
      }
      trailMesh.count = k;
      trailMesh.visible = k > 0 && api.fade > 0.003;
      trailMesh.instanceMatrix.needsUpdate = true;
      if (trailMesh.instanceColor) trailMesh.instanceColor.needsUpdate = true;
    }
    function reflect(o, a, r) {
      if (pos[o + a] < r[0]) { pos[o + a] = 2 * r[0] - pos[o + a]; vel[o + a] = Math.abs(vel[o + a]); }
      if (pos[o + a] > r[1]) { pos[o + a] = 2 * r[1] - pos[o + a]; vel[o + a] = -Math.abs(vel[o + a]); }
    }

    // --- finding and moving ions -------------------------------------------------------
    // nearest free ion of a type on a side, within radius of point p
    api.findNear = function (type, s, p, radius) {
      const ti = typeNames.indexOf(type);
      let best = -1, bd = radius * radius;
      for (let i = 0; i < N; i++) {
        if (typeIdx[i] !== ti || side[i] !== s || (mode[i] !== 0 && mode[i] !== 2) || alpha[i] < 0.9) continue;
        const dx = pos[i * 3] - p.x, dy = pos[i * 3 + 1] - p.y, dz = pos[i * 3 + 2] - p.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    };
    // Move an ion through a pore. path = [entry mouth, pore centre, exit mouth].
    // The motion is a 1D random walk along the pore with a slight bias, so it
    // can hesitate and even step back, like a real ion.
    api.startTransit = function (i, path, toSide, opts) {
      opts = opts || {};
      const mode0 = mode[i];
      mode[i] = 1;
      const start = new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      // the ion was already wandering near the mouth: it covers the last short
      // way quickly (about 0.2–0.6 s), then steps through the pore
      // a clean route: curve in to a point just in front of the mouth (so it
      // never cuts sideways through the channel walls), straight down the
      // pore's axis, then a short glide out of the far mouth
      const axisIn = path[0].clone().sub(path[1]).normalize();
      const funnel = path[0].clone().addScaledVector(axisIn, 1.1);
      const axisOut = path[2].clone().sub(path[1]).normalize();
      const exit = path[2].clone().addScaledVector(axisOut, 0.9);
      // about 1 attempt in 5 gives up on the way and wanders off (diffusion
      // can carry an ion away from a pore as easily as toward it)
      const abortAt = opts.noAbort ? Infinity : (Math.random() < 0.15 ? 0.15 + Math.random() * 0.35 : Infinity);
      transit[i] = { path, s: 0, toSide, bias: opts.bias || 1.9, speed: opts.speed || 3.2, onDone: opts.onDone, onPore: opts.onPore, onAbort: opts.onAbort, start, funnel, exit, approach: 0, tApp: 0, abortAt, prevMode: mode0, passedFunnel: false, inPore: false, out: 0 };
      glow[i] = 0.5;
      return i;
    };
    const tv = new THREE.Vector3();
    function stepTransit(i, dt, rm) {
      const tr = transit[i], o = i * 3;
      // first drift the last short way into the mouth (it was already close);
      // it brightens as it nears the pore and is at full glow inside it
      if (tr.approach < 1) {
        glow[i] = Math.min(1, glow[i] + dt * 1.2);
        // drift toward the mouth (via a point in front of it, so it never cuts
        // through the channel walls) plus random jiggle: a biased random walk
        tr.tApp += dt;
        if (tr.tApp > tr.abortAt) {
          // gave up: back to free random motion where it is
          transit[i] = null; mode[i] = tr.prevMode === 2 ? 2 : 0; glow[i] = 0.3;
          const trl = trails.get(i); if (trl) trl.life = Math.min(trl.life, 0.4);
          if (tr.onAbort) tr.onAbort(i);
          return;
        }
        const target = tr.passedFunnel ? tr.path[0] : tr.funnel;
        tv.set(target.x - pos[o], target.y - pos[o + 1], target.z - pos[o + 2]);
        const d = tv.length();
        if (!tr.passedFunnel && d < 0.35) tr.passedFunnel = true;
        if (tr.passedFunnel && d < 0.12 || tr.tApp > 2.0) { pos[o] = tr.path[0].x; pos[o + 1] = tr.path[0].y; pos[o + 2] = tr.path[0].z; tr.approach = 1; return; }
        const sp = Math.min(d / dt, tr.speed), jig = 0.55 * Math.sqrt(dt) * (rm ? 0.4 : 1);
        pos[o] += tv.x / d * sp * dt + jig * gauss();
        pos[o + 1] += tv.y / d * sp * dt + jig * gauss();
        pos[o + 2] += tv.z / d * sp * dt + jig * gauss();
        return;
      }
      glow[i] = 1;
      if (tr.s < 1) {
        // 1D random walk along the pore with a bias: it can hesitate briefly
        if (!tr.inPore) { tr.inPore = true; trails.set(i, { pts: [], acc: 0, life: 1 }); if (tr.onPore) tr.onPore(); }
        tr.s += tr.bias * dt + 0.12 * Math.sqrt(dt) * gauss() * (rm ? 0.5 : 1);
        if (tr.s < 0) tr.s = 0;
        const s = Math.min(1, tr.s);
        const seg = s < 0.5 ? 0 : 1, u = s < 0.5 ? s * 2 : (s - 0.5) * 2;
        tv.copy(tr.path[seg]).lerp(tr.path[seg + 1], u);
        pos[o] = tv.x; pos[o + 1] = tv.y; pos[o + 2] = tv.z;
        return;
      }
      // glide out of the far mouth, then it is free (random motion again)
      tr.out = Math.min(1, tr.out + dt / 0.28);
      const e = 1 - (1 - tr.out) * (1 - tr.out);
      tv.copy(tr.path[2]).lerp(tr.exit, e);
      pos[o] = tv.x; pos[o + 1] = tv.y; pos[o + 2] = tv.z;
      if (tr.out >= 1) {
        transit[i] = null;
        if (tr.onDone) tr.onDone(i);
        if (mode[i] === 1) api.becomeVisitor(i, tr.toSide);
      }
    }
    // bring a hidden reserve ion of this type into view far out on side s
    function refill(ti, s) {
      for (let j = 0; j < N; j++) {
        if (mode[j] === 5 && !list[j].spare && typeIdx[j] === ti && list[j].home === s) {
          side[j] = s; randomPlace(j, s, true); alpha[j] = 0; mode[j] = 6; glow[j] = 0; return true;
        }
      }
      return false;
    }
    // at most keepMax arrivals of a type on one side at once; past that,
    // the oldest one fades (each dot stands for many ions, and showing every
    // arrival would wrongly make the inside look as crowded as the outside)
    function capVisitors(ti, s, newest) {
      let k = 0, old = -1, oa = -1;
      for (let j = 0; j < N; j++) {
        if (j === newest || mode[j] !== 2 || typeIdx[j] !== ti || side[j] !== s || fadeAt[j] > 0) continue;
        k++; if (age[j] > oa) { oa = age[j]; old = j; }
      }
      if (k >= api.keepMax && old >= 0) fadeAt[old] = age[old] + 0.01;
    }
    // send the home ion farthest from the membrane on side s back to the reserve
    function trim(ti, s, except) {
      let best = -1, bd = -1;
      for (let j = 0; j < N; j++) {
        if (j === except || mode[j] !== 0 || list[j].spare || typeIdx[j] !== ti || side[j] !== s || list[j].home !== s) continue;
        const d = Math.abs(pos[j * 3 + 1]);
        if (d > bd) { bd = d; best = j; }
      }
      if (best >= 0) mode[best] = 5;
    }
    api.becomeVisitor = function (i, s) {
      const wasVisitor = mode[i] === 2 || side[i] !== list[i].home;
      side[i] = s; mode[i] = s === list[i].home ? 0 : 2; age[i] = 0;
      if (mode[i] === 0 && wasVisitor) {
        // back home (e.g. carried by the pump): a reserve already took its
        // place, so one ion far out on this side quietly leaves the view
        if (owed[i]) owed[i] = 0; else trim(typeIdx[i], s, i);
      }
      if (mode[i] === 2 && !wasVisitor) {
        fadeAt[i] = 0;
        capVisitors(typeIdx[i], s, i);
        owed[i] = refill(typeIdx[i], list[i].home) ? 0 : 1;
      }
      // a gentle push away from the membrane, then pure random motion
      vel[i * 3] = 1.3 * gauss(); vel[i * 3 + 2] = 0.6 * gauss(); vel[i * 3 + 1] = (1.0 + 0.6 * Math.random()) * s;
    };
    // let the ions of a type that entered (and stayed) fade out gradually,
    // staggered over `spread` seconds (the pump and diffusion, sped up)
    api.fadeVisitors = function (type, spread) {
      const ti = typeNames.indexOf(type);
      for (let i = 0; i < N; i++) if (mode[i] === 2 && typeIdx[i] === ti && fadeAt[i] === 0) fadeAt[i] = age[i] + 0.01 + Math.random() * spread;
    };
    api.visitorCount = function (type) { const ti = typeNames.indexOf(type); let k = 0; for (let i = 0; i < N; i++) if (mode[i] === 2 && typeIdx[i] === ti) k++; return k; };
    api.hold = function (i, p) { mode[i] = 3; transit[i] = p.clone(); };
    api.setHoldPoint = function (i, p) { if (mode[i] === 3) transit[i] = p.clone(); };
    api.release = function (i, s) { transit[i] = null; api.becomeVisitor(i, s); };
    api.position = function (i, out) { return (out || new THREE.Vector3()).set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); };
    api.typeOf = (i) => typeNames[typeIdx[i]];
    api.inTransit = function () { let k = 0; for (let i = 0; i < N; i++) if (mode[i] === 1) k++; return k; };
    // snap everything back to calm home positions (used when jumping between stages)
    // Make n "spare" ions of a type/side part of the population (used when a
    // scenario really changes a concentration, e.g. high outside K⁺)
    api.setSpares = function (type, s, n) {
      const ti = typeNames.indexOf(type); let k = 0;
      for (let i = 0; i < N; i++) if (list[i].spare && typeIdx[i] === ti && list[i].home === s) {
        const want = k < n; k++;
        if (want && mode[i] === 5) { mode[i] = 6; randomPlace(i, s, false); alpha[i] = 0; }
        if (!want && mode[i] !== 5) { mode[i] = 5; }
      }
    };
    api.resetAll = function () {
      trails.clear(); glow.fill(0); owed.fill(0); fadeAt.fill(0);
      for (let i = 0; i < N; i++) { const hid = list[i].spare || list[i].reserve; transit[i] = null; side[i] = list[i].home; mode[i] = hid ? 5 : 0; alpha[i] = hid ? 0 : 1; age[i] = 0; randomPlace(i, side[i], false); }
      for (const t of api.tags) t.dead = true;
    };

    // --- ion tags --------------------------------------------------------------------
    // At most 2 at once, a few seconds apart, only on ions crossing a channel.
    // A thin leader line connects the ion to a compact label in its color.
    api.tag = function (i, text) {
      if (!api.labelsOn || api.fade < 0.6) return false;
      const live = api.tags.filter(t => !t.dead);
      if (live.length >= 2 || api.time - api.lastTag < 1.6 || !NF.labelPace.ready()) return false;
      if (live.some(t => api.typeOf(t.i) === api.typeOf(i))) return false;   // one label per ion type
      const p = api.position(i).applyMatrix4(parent.matrixWorld);
      const scr = toScreen(p);
      if (!scr) return false;
      // keep clear of the UI panels
      const rects = cfg.panelRects ? cfg.panelRects() : [];
      for (const r of rects) if (scr.x > r.left - 260 && scr.x < r.right + 60 && scr.y > r.top - 40 && scr.y < r.bottom + 90) return false;
      // pick the label direction away from the other live tag, and only a
      // direction where the whole label fits on screen and clear of panels
      let dirX = scr.x > window.innerWidth * 0.55 ? -1 : 1;
      for (const t of live) {
        if (Math.hypot(t.scr.x - scr.x, t.scr.y - scr.y) < 220) return false;
        if (Math.abs(t.scr.y - scr.y) < 60) dirX = t.dirX * -1;
      }
      // leave room for the ion to move a little while the label is up
      // and with its text off the two charge lines: above the ion first, then below
      const fits = (d, dy) => !labelHitsPanel({ dirX: d, dy, el: null, w: 270 }, { x: scr.x, y: scr.y }, 30) && !labelHitsLines(d, dy, 270, scr);
      const first = pos[i * 3 + 1] < 0 ? 46 : -46;   // on the ion's own side of the membrane first
      let dy = first;
      if (!fits(dirX, dy)) { dirX = -dirX; if (!fits(dirX, dy)) { dy = -first; if (!fits(dirX, dy)) { dirX = -dirX; if (!fits(dirX, dy)) return false; } } }
      const t = makeTag(i, dirX, text, dy);
      // the label stays where the ion entered the pore (it marks the place of the crossing and holds
      // still to be read) instead of riding the ion through the membrane and across the charge lines
      t.fix = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
      t.scr = scr; t.life = NF.labelPace.life(text);
      api.tags.push(t); api.lastTag = api.time; NF.labelPace.mark();
      return true;
    };
    // the label text's box (screen px) against the charge lines (ctx.chargeLines,
    // from membrane.js), with a 14 px band around each visible line
    const _a = new THREE.Vector3(), _b = new THREE.Vector3();
    function labelHitsLines(dirX, dy, w, s) {
      const lines = ctx.chargeLines || [];
      const x0 = dirX > 0 ? s.x + 54 : s.x - 58 - w, x1 = x0 + w + 4, y0 = s.y + dy - 15, y1 = s.y + dy + 15;   // a 14 px label
      for (const l of lines) {
        if (!l.userData.seg || l.material.opacity < 0.04 || !l.visible) continue;
        const g = l.userData.seg;
        const A = toScreen(_a.set(g[0], g[1], g[2]).applyMatrix4(l.matrixWorld)), B = toScreen(_b.set(g[3], g[4], g[5]).applyMatrix4(l.matrixWorld));
        if (!A || !B || Math.abs(B.x - A.x) < 1) continue;
        const lo = Math.max(x0, Math.min(A.x, B.x)), hi = Math.min(x1, Math.max(A.x, B.x));
        if (lo > hi) continue;
        const yAt = (x) => A.y + (B.y - A.y) * (x - A.x) / (B.x - A.x);
        const ya = yAt(lo), yb = yAt(hi);
        if (Math.max(ya, yb) + 14 > y0 && Math.min(ya, yb) - 14 < y1) return true;   // room for a moving ion's label to fade first
      }
      return false;
    }
    function makeTag(i, dirX, text, dyIn) {
      const ty = TYPES[api.typeOf(i)];
      const el = document.createElement('div');
      el.className = 'iontag'; el.style.color = ty.color; el.style.opacity = '0';
      const dx = 54 * dirX, dy = dyIn || -46;
      el.innerHTML = `<svg width="1" height="1"><line x1="0" y1="0" x2="${dx}" y2="${dy}" stroke="${ty.color}" stroke-width="1" stroke-opacity="0.85"/><circle cx="0" cy="0" r="2" fill="none" stroke="${ty.color}" stroke-opacity="0.9"/></svg><span class="lbl">${text || ty.label}</span>`;
      const lbl = el.querySelector('.lbl');
      lbl.style.top = (dy - 13) + 'px';
      if (dirX > 0) lbl.style.left = (dx + 4) + 'px'; else lbl.style.right = (-dx + 4) + 'px';
      const obj = new NF.addons.CSS2DObject(el);
      obj.center.set(0, 0);
      parent.add(obj);
      requestAnimationFrame(() => { el.style.opacity = '1'; });
      return { i, el, obj, t: 0, dirX, dy, dead: false };
    }
    function updateTags(dt) {
      for (const t of api.tags) {
        t.t += dt;
        if (t.fix) t.obj.position.set(t.fix[0], t.fix[1], t.fix[2]); else t.obj.position.set(pos[t.i * 3], pos[t.i * 3 + 1], pos[t.i * 3 + 2]);
        const p = t.obj.getWorldPosition(new THREE.Vector3()); const s = toScreen(p); if (s) t.scr = s;
        // the ion keeps moving: if its label runs into a panel, let it go early
        // (same if its text drifts onto a charge line)
        const hitsPanel = s && (labelHitsPanel(t, s) || labelHitsLines(t.dirX, t.dy, t.w || (t.el.querySelector('.lbl').offsetWidth || 200), s));
        if ((t.t > (t.life || 3.4) || !s|| hitsPanel || !api.labelsOn || api.fade < 0.5) && !t.fading) {
          t.fading = true; t.fadeAt = t.t;
          if (hitsPanel) t.el.style.transition = 'opacity .15s';   // get out of the way quickly
          t.el.style.opacity = '0';
        }
        if (t.fading && t.t - t.fadeAt > 0.6) t.dead = true;
      }
      for (const t of api.tags) if (t.dead && t.obj.parent) { t.obj.parent.remove(t.obj); t.el.remove(); }
      api.tags = api.tags.filter(t => t.obj.parent);
    }
    function labelHitsPanel(t, s, margin) {
      const m = margin || 0;
      const lb = t.el && t.el.querySelector('.lbl'), w = t.w || (lb ? lb.offsetWidth : 200);
      const below = (t.dy || -46) > 0;
      const x0 = (t.dirX > 0 ? s.x : s.x - 58 - w) - m, x1 = (t.dirX > 0 ? s.x + 58 + w : s.x) + m;
      const y0 = (below ? s.y - 6 : s.y - 62) - m, y1 = (below ? s.y + 62 : s.y + 6) + m;
      if (x0 < 0 || x1 > window.innerWidth || y0 < 0 || y1 > window.innerHeight) return true;
      const rects = cfg.panelRects ? cfg.panelRects() : [];
      for (const r of rects) if (x1 > r.left && x0 < r.right && y1 > r.top && y0 < r.bottom) return true;
      return false;
    }
    function toScreen(p) {
      const v = p.clone().project(ctx.camera);
      if (v.z > 1 || v.z < -1) return null;
      return { x: (v.x + 1) / 2 * window.innerWidth, y: (1 - v.y) / 2 * window.innerHeight };
    }
    api.clearTags = function () { for (const t of api.tags) { t.dead = true; if (t.obj.parent) t.obj.parent.remove(t.obj); t.el.remove(); } api.tags = []; };
    return api;
  }
  return { create, TYPES };
})();
