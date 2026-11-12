/* =============================================================================
   STAGE CONTROLLER + APP: wires the scene, the model and the UI together
   -----------------------------------------------------------------------------
   The guided tour is a list of stages. Each stage says:
     - which view (camera pose) to show, and whether to dive into a close-up
     - which window of the background model it plays, and how slowly
     - what to dim (one focal event per stage)
   The membrane close-up is driven by a single-compartment Hodgkin–Huxley run
   (precomputed when the page loads). The travel stage is driven by a
   myelinated cable run (soma + AIS + axon). Channel gates, crossing rates,
   voltage glows and the travelling spike read model values. Choreographed
   (timed by hand, for clarity): the dendritic input pulses, the ions' paths
   to a pore, channel flicker dwell times, the pump cycle, the travel run's
   replay timing and the synapse's time map; the narration says so where it
   matters.
   ========================================================================== */
window.NF = window.NF || {};
NF.app = (function () {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const S_MEM = 0.005, S_SYN = 0.012;       // scale of the close-up groups inside the neuron

  function start() {
    const ctx = NF.scene.create(document.getElementById('scene'), document.getElementById('labels'));
    const app = { ctx, speed: 1, playing: true, stage: 0, mode: 'tour' };
    NF.appInstance = app;

    // ---------------------------------------------------------------- build the world
    const neuron = NF.neuron.build(ctx);
    ctx.scene.add(neuron.group);
    app.neuron = neuron;

    // membrane close-up lives ON the axon initial segment, at a tiny scale, so
    // the camera can dive into it in one continuous move
    const memHolder = new THREE.Group();
    {
      const X = neuron.anchors.aisAxis.clone(), Y = neuron.anchors.aisUp.clone(), Z = new THREE.Vector3().crossVectors(X, Y).normalize();
      memHolder.matrix.makeBasis(X, Y, Z); memHolder.matrix.decompose(memHolder.position, memHolder.quaternion, memHolder.scale);
      memHolder.position.copy(neuron.anchors.patch).addScaledVector(Y, 1.6 * S_MEM);
      memHolder.scale.setScalar(S_MEM);
      app.memBasis = { X, Y, Z };
    }
    ctx.scene.add(memHolder);
    const membrane = NF.membrane.build(ctx);
    memHolder.add(membrane.group);
    app.membrane = membrane;
    // the outside bath stops at y = 4.5: in the membrane pose an ion above
    // ~4.65 (front row, 1280×800) is drawn under the 56 px top bar
    // (4.86 / 4.96 / 5.06 at 1280 / 1440 / 1920 wide, measured; 4.5 leaves
    // room for the ion's radius and a small margin)
    const ions = NF.ions.create(ctx, membrane.group, {
      bounds: { x: [-11.4, 11.4], z: [-2.9, 2.9], out: [1.5, 4.5], in: [-5.6, -1.5] },
      pops: [{ type: 'na', side: 1, n: 26 }, { type: 'na', side: -1, n: 4 }, { type: 'k', side: -1, n: 24 }, { type: 'k', side: 1, n: 4 }, { type: 'k', side: 1, n: 12, hidden: true },
        // hidden reserves: they drift into view on the home side whenever an ion crosses away,
        // so each side's density stays the same while the crossed ions linger
        { type: 'na', side: 1, n: 90, reserve: true }, { type: 'k', side: -1, n: 90, reserve: true }, { type: 'na', side: -1, n: 4, reserve: true }, { type: 'k', side: 1, n: 6, reserve: true }],
      idleBright: 0.65,     // bath ions dimmer than an ion crossing a pore (design D4)
      panelRects: () => app.ui ? app.ui.panelRects() : []
    });
    app.ions = ions;

    // synapse close-up at the chosen bouton
    const synHolder = new THREE.Group();
    {
      // local frame = world axes (presynaptic side up), see neuron.js
      const Y = V3(0, 1, 0), X = V3(1, 0, 0), Z = V3(0, 0, 1);
      synHolder.matrix.makeBasis(X, Y, Z); synHolder.matrix.decompose(synHolder.position, synHolder.quaternion, synHolder.scale);
      synHolder.position.copy(neuron.anchors.syn);
      synHolder.scale.setScalar(S_SYN);
      app.synBasis = { X, Y, Z };
    }
    ctx.scene.add(synHolder);
    const synapse = NF.synapse.build(ctx, app);
    synHolder.add(synapse.group);
    app.synapse = synapse;

    // ---------------------------------------------------------------- background model
    const trace = NF.model.tourTrace({ amp: 8 });
    app.trace = trace;
    const ev = trace.events;
    // myelinated axon run for the travel stage (10 internodes ↔ 11 drawn nodes),
    // with a soma and an axon initial segment (AIS) at its head: the push goes
    // into the far end of the AIS, so the spike starts there and spreads both
    // ways, back into the soma and forward down the axon
    const cable = NF.model.myelinated({ nInternodes: 10, T: 18.5, head: {} });
    const AIS_D = cable.headIdx.ais[cable.headIdx.ais.length - 1];
    const crun = NF.model.runCable(cable, { dt: 0.002, tEnd: 6.6, rec: 0.004, injDur: 0.1, injAmp: 0.02, injAt: 0.05, inj: AIS_D, recNodes: true });
    app.cable = cable; app.crun = crun;
    // texel → compartment map
    const nodeU = neuron.nodes.map(n => n.u);
    const texComp = new Float32Array(neuron.VT);
    for (let i = 0; i < neuron.VT; i++) {
      const u = i / (neuron.VT - 1);
      let c = cable.nodeIdx[0];
      if (u <= nodeU[0]) c = cable.nodeIdx[0];
      else if (u >= nodeU[nodeU.length - 1]) c = cable.n - 1;
      else for (let k = 0; k < nodeU.length - 1; k++) if (u >= nodeU[k] && u <= nodeU[k + 1]) { c = cable.nodeIdx[k] + (u - nodeU[k]) / (nodeU[k + 1] - nodeU[k]) * (cable.nodeIdx[k + 1] - cable.nodeIdx[k]); break; }
      texComp[i] = c;
    }
    const axonVals = new Float32Array(neuron.VT), nodeVals = new Float32Array(neuron.nodes.length), nodeRefr = new Float32Array(neuron.nodes.length);
    const arrive = crun.tSpike[cable.nodeIdx[cable.nodeIdx.length - 1]];
    const tStart = crun.tSpike[AIS_D];
    app.cableArrive = arrive;
    let maxNodeINa = 1e-12; for (const a of crun.nodeINa) for (const v of a) maxNodeINa = Math.max(maxNodeINa, -v);
    const hRest = NF.model.steady ? NF.model.steady(-65).h : 0.596;
    // playback map for the travel stage: the first 60% of the stage shows the
    // spike leaving the AIS and reaching the end of the axon (slowed about
    // 13,000×); the last 40% shows the tail and the recovery behind it
    const TRAVEL_T0 = Math.max(0, tStart - 0.06), TRAVEL_T1 = arrive + 0.08, TRAVEL_T2 = 2.8;
    function travelTime(p) {
      if (p <= 0.6) return TRAVEL_T0 + (TRAVEL_T1 - TRAVEL_T0) * p / 0.6;
      return TRAVEL_T1 + (TRAVEL_T2 - TRAVEL_T1) * (p - 0.6) / 0.4;
    }
    // While the stage stays up, the run replays calmly: the last of the
    // recovery plays on (the grey "cannot fire yet" tint fades, read from the
    // model), the axon rests ~2 s, then the same run starts again (~every 13 s).
    const TRAVEL_T3 = 6.4, REPLAY_REC = 1.0;
    function travelPlay(ta, dur) {
      if (ta <= dur) return travelTime(ta / dur);
      const hold = NF.settings.reduceMotion ? 4 : 2;
      const m = (ta - dur) % (REPLAY_REC + hold + dur);
      if (m < REPLAY_REC) return TRAVEL_T2 + (TRAVEL_T3 - TRAVEL_T2) * m / REPLAY_REC;
      if (m < REPLAY_REC + hold) return TRAVEL_T3;
      return travelTime((m - REPLAY_REC - hold) / dur);
    }
    // linear interpolation between recorded frames (no stepping)
    function frameAt(arr, t, out) {
      const x = Math.max(0, Math.min(arr.length - 1.001, t / 0.004)), i = Math.floor(x), u = x - i, a = arr[i], b = arr[i + 1];
      for (let j = 0; j < a.length; j++) out[j] = a[j] * (1 - u) + b[j] * u;
      return out;
    }
    const fV = new Float32Array(cable.n), fI = new Float32Array(cable.nodeIdx.length), fH = new Float32Array(cable.nodeIdx.length);

    // ---------------------------------------------------------------- camera poses
    const A = neuron.anchors;
    const memT = memHolder.position.clone().addScaledVector(app.memBasis.Y, -0.15 * S_MEM);
    const memDir = app.memBasis.Z.clone().addScaledVector(app.memBasis.Y, 0.14).normalize();
    const synT = synHolder.position.clone().add(V3(0, 1.5 * S_SYN, 0));
    const synDir = app.synBasis.Z.clone().addScaledVector(app.synBasis.Y, 0.12).normalize();
    const POSE = {
      overview: { target: V3(10.8, 0.3, 0), dir: V3(-0.1, 0.18, 1).normalize(), dist: 56, minD: 24, maxD: 70 },
      dendrites: { target: V3(-0.4, 0.1, 0), dir: V3(0.12, 0.18, 1).normalize(), dist: 21, minD: 9, maxD: 34 },
      aisNear: { target: A.ais.clone(), dir: V3(0, 0.15, 1).normalize(), dist: 5, minD: 2, maxD: 12 },
      membrane: { target: memT, dir: memDir, dist: 19.5 * S_MEM, minD: 11 * S_MEM, maxD: 34 * S_MEM },
      axon: { target: V3(14.2, 0.2, 0), dir: V3(-0.16, 0.3, 1).normalize(), dist: 31, minD: 12, maxD: 48 },
      terminal: { target: A.synBouton.clone(), dir: V3(0.05, 0.12, 1).normalize(), dist: 5.5, minD: 2, maxD: 12 },
      synapse: { target: synT, dir: synDir, dist: 24 * S_SYN, minD: 13 * S_SYN, maxD: 42 * S_SYN, maxTilt: 0.6 }   // orbit cone: never edge-on (T0-11)
    };
    app.POSE = POSE;
    // fit the wide views to the visible area (screen minus the narration panel)
    function fitPoses() {
      const W = window.innerWidth, H = window.innerHeight;
      // the free width is right of the card as drawn (344 px wide on desktop, 312 px under 1360) plus 16 px of air,
      // not a fixed 376 px. fit() takes the larger of the width and height distances, so on a portrait screen
      // the width governs and on a wide one the height does
      const narr = document.getElementById('narr');
      const panel = app.ui && !app.ui.isCollapsed() && !app.ui.isPresenter() && narr ? app.ui.narrRight() + 16 : 0;
      const visW = Math.max(400, W - panel);
      const tv = Math.tan(ctx.camera.fov * Math.PI / 360), th = tv * visW / H;
      const fit = (halfW, halfH) => Math.max(halfW / th, halfH / tv);
      POSE.overview.dist = fit(19, 9); POSE.overview.minD = POSE.overview.dist * 0.45; POSE.overview.maxD = POSE.overview.dist * 1.3;
      fitAxon(W, H, visW);
      POSE.dendrites.dist = fit(9.5, 7.5); POSE.dendrites.minD = POSE.dendrites.dist * 0.45; POSE.dendrites.maxD = POSE.dendrites.dist * 1.5;
    }
    // The travel view: frame the soma's left edge to the terminal boutons so
    // they span ~90% of the visible area (at least 48 px of air on each side),
    // centred in it. The view direction is tilted, so solve on a scratch camera
    // (the scene's view offset then centres the result right of the panel).
    const AX_L = V3(-1.15, 0, 0), AX_R = V3(26.6, 0.2, 0);
    const fitCam = new THREE.PerspectiveCamera(ctx.camera.fov, 1, 0.1, 2000);
    function fitAxon(W, H, visW) {
      const P = POSE.axon, want = 2 * Math.min(0.9 * visW, visW - 96) / W;   // NDC width
      fitCam.fov = ctx.camera.fov; fitCam.aspect = W / H; fitCam.updateProjectionMatrix();
      const tgt = AX_L.clone().lerp(AX_R, 0.5);
      let d = P.dist, a = new THREE.Vector3(), b = new THREE.Vector3();
      for (let k = 0; k < 8; k++) {
        fitCam.position.copy(tgt).addScaledVector(P.dir, d); fitCam.lookAt(tgt); fitCam.updateMatrixWorld();
        a.copy(AX_L).project(fitCam); b.copy(AX_R).project(fitCam);
        const w = b.x - a.x, mid = (a.x + b.x) / 2;
        d *= w / want;
        tgt.x += mid / Math.max(1e-3, w) * (AX_R.x - AX_L.x);
      }
      P.target.copy(tgt); P.dist = d; P.minD = d * 0.4; P.maxD = d * 1.4;
    }
    app.fitPoses = fitPoses;
    fitPoses();
    window.addEventListener('resize', fitPoses);
    ctx.rig.set(POSE.overview);

    // ---------------------------------------------------------------- stages
    // win: model-time window [t0, t1] in ms; dur: seconds to play it at 1×
    const NEUTRAL_N = { soma: 1, ais: 1, axon: 1, myelin: 1, terminal: 1, partner: 0.6, dendrite: 1, inputs: 1 };
    const STAGES = [
      { key: 'rest', view: 'membrane', cam: [['overview', 0, 0.0], ['membrane', 2.4, 4.6]], win: [0, 0], restRate: 0.55, dur: 18, tail: 1.5,
        mem: { nav: 0.7, kv: 0.7, kleak: 1, pump: 0.8, bilayer: 1, charge: 1 }, ion: { na: 1, k: 1 }, tagType: 'k',
        // stage 1 names the parts; the ions get their labels from stage 3 on
        ionTags: false, parts: [[6.8, 'pump'], [9.6, 'nav'], [12.4, 'kv'], [15.2, 'kleak']] },
      { key: 'input', view: 'overview', cam: [['dendrites', 0, 3.6]], win: null, dur: 10,
        nrn: { soma: 1, ais: 0.75, axon: 0.25, myelin: 0.25, terminal: 0.25, partner: 0.15, dendrite: 1, inputs: 1 } },
      { key: 'threshold', view: 'membrane', cam: [['aisNear', 0, 2.0], ['membrane', 2.0, 3.6]], win: [0.9, ev.threshold + 0.3], dur: 7, animDelay: 5.4,
        mem: { nav: 1, kv: 0.35, kleak: 0.35, pump: 0.3, bilayer: 0.8, charge: 1 }, ion: { na: 1, k: 0.4 }, tagType: 'na' },
      { key: 'rising', view: 'membrane', cam: [['membrane', 0, 0.9]], win: [ev.threshold + 0.3, ev.rise20], dur: 9,
        mem: { nav: 1, kv: 0.3, kleak: 0.3, pump: 0.25, bilayer: 0.8, charge: 1 }, ion: { na: 1, k: 0.35 }, tagType: 'na' },
      { key: 'peak', view: 'membrane', cam: [['membrane', 0, 0.9]], win: [ev.rise20, ev.fall10], dur: 9,
        mem: { nav: 1, kv: 0.95, kleak: 0.3, pump: 0.25, bilayer: 0.8, charge: 1 }, ion: { na: 0.7, k: 0.6 }, tagType: null },
      // the fall plays over most of the stage (16 s, same warp) so the meter
      // reaches "at rest" about 4 s before the stage ends, while the text is
      // still about K⁺ leaving; the reading hold is capped at 3 s because the
      // text is read while the picture plays
      { key: 'falling', view: 'membrane', cam: [['membrane', 0, 0.9]], win: [ev.fall10, ev.crossRest], dur: 12, holdMax: 3,
        // in this squid model much of the Na⁺ enters during the fall, so Na⁺
        // stays visible here (K⁺ outflow overtakes it; Na⁺ has not stopped)
        mem: { nav: 0.9, kv: 1, kleak: 0.4, pump: 0.25, bilayer: 0.8, charge: 1 }, ion: { na: 0.8, k: 1 }, tagType: 'k' },
      { key: 'undershoot', view: 'membrane', cam: [['membrane', 0, 0.9]], win: [ev.crossRest, ev.trough + 2.5], dur: 7,
        mem: { nav: 0.4, kv: 1, kleak: 0.45, pump: 0.25, bilayer: 0.8, charge: 1 }, ion: { na: 0.4, k: 1 }, tagType: 'k' },
      { key: 'reset', view: 'membrane', cam: [['membrane', 0, 0.9]], win: [ev.trough + 2.5, ev.hRecovered + 1.2], dur: 14,
        mem: { nav: 1, kv: 0.45, kleak: 0.45, pump: 1, bilayer: 0.8, charge: 1 }, ion: { na: 0.7, k: 0.7 }, tagType: null,
        // the gates reset first (the refractory period); the pump is named
        // later, as a separate, much slower process
        parts: [[6.5, 'pump']] },
      { key: 'travel', view: 'axon', cam: [['axon', 0, 4.2]], win: null, dur: 10, animDelay: 3.6, tail: 3.2,
        nrn: { soma: 0.45, ais: 0.6, axon: 1, myelin: 1, terminal: 0.75, partner: 0.3, dendrite: 0.3, inputs: 0.2 } },
      { key: 'synapse', view: 'synapse', cam: [['terminal', 0, 2.6], ['synapse', 2.6, 3.4]], win: null, dur: 15, animDelay: 6.0, tail: 3,
        nrn: { soma: 0.3, ais: 0.3, axon: 0.5, myelin: 0.5, terminal: 1, partner: 1, dendrite: 0.3, inputs: 0.2 } }
    ];
    app.STAGES = STAGES;
    // Time warp: inside each stage, play model time so that the amount of
    // CHANGE per second is roughly even (60%), blended with plain time (40%).
    // The upstroke takes a fraction of a millisecond; without this it would
    // flash past while the slow parts drag.
    function makeWarp(t0, t1) {
      const N = 400, mix = new Float32Array(N + 1), ts = new Float32Array(N + 1);
      let s = 0, prev = null;
      const arc = new Float32Array(N + 1), flow = new Float32Array(N + 1);
      let q = 0;
      for (let i = 0; i <= N; i++) {
        const t = t0 + (t1 - t0) * i / N; ts[i] = t;
        const x = [NF.model.sample(trace, 'V', t) / 40, NF.model.sample(trace, 'm', t) * 1.5, NF.model.sample(trace, 'h', t) * 2, NF.model.sample(trace, 'n', t) * 2];
        if (prev) s += Math.hypot(x[0] - prev[0], x[1] - prev[1], x[2] - prev[2], x[3] - prev[3]);
        arc[i] = s; prev = x;
        // charge crossing so far (|I_Na| + |I_K|): time is also spent where the ions flow
        q += Math.abs(NF.model.sample(trace, 'INa', t)) + Math.abs(NF.model.sample(trace, 'IK', t)); flow[i] = q;
      }
      for (let i = 0; i <= N; i++) mix[i] = 0.4 * (s > 0 ? arc[i] / s : i / N) + 0.35 * (q > 0 ? flow[i] / q : i / N) + 0.25 * i / N;
      return function (p) {
        if (p <= 0) return t0; if (p >= 1) return t1;
        let lo = 0, hi = N;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (mix[mid] < p) lo = mid; else hi = mid; }
        const u = (p - mix[lo]) / Math.max(1e-9, mix[hi] - mix[lo]);
        return ts[lo] + (ts[hi] - ts[lo]) * u;
      };
    }
    for (const st of STAGES) if (st.win && st.win[1] > st.win[0]) st.warp = makeWarp(st.win[0], st.win[1]);

    // ---------------------------------------------------------------- tour state
    const T = { i: 0, t: 0, hold: 0, reading: false, didRead: false, readT: 0, readNeed: 0, camQueue: [], modelT: 0, budgetNa: 0, budgetNaOut: 0, budgetK: 0, budgetKin: 0, inputsFired: 0, pumpT: 0, done: false };
    app.T = T;
    function stageText(i) {
      const s = NF.TEXT.stages[i];
      if (STAGES[i].key === 'synapse' && synapse.result === 0 && T.i === i && T.t > STAGES[i].animDelay + 3) return s.bodyNone;
      return s.body;
    }
    function enterStage(i, opts) {
      opts = opts || {};
      i = Math.max(0, Math.min(STAGES.length - 1, i));
      if (NF.predict && NF.predict.intercept(i, opts)) return;   // T2-08: optional prediction card (off by default)
      const prev = T.i;
      T.i = i; T.t = 0; T.hold = 0; T.done = false; T.inputsFired = 0; T.noneShown = false; T.partsDone = 0;
      clearPartTags();
      const st = STAGES[i];
      // camera sequence (skip the "approach" leg if we are already in the close-up)
      T.camQueue = st.cam.map(c => ({ pose: POSE[c[0]], at: c[1], dur: c[2], done: false }));
      const inMem = prev >= 2 && prev <= 7 && st.view === 'membrane' && !opts.fromAfar;
      if (i === 0 && opts.continuing) T.camQueue = [{ pose: POSE.membrane, at: 0, dur: 3, done: false }];
      if (st.view === 'membrane' && inMem) T.camQueue = [{ pose: POSE.membrane, at: 0, dur: 0.9, done: false }];
      // T3-09: text first. The flight starts 250 ms (real time, so scaled by the speed) after the text
      // swap begins, so the sentence lands before the dive; counted in tour time (T.t), so fastForward
      // stays deterministic. None under reduce motion or for instant jumps.
      if (!opts.instant && !NF.settings.reduceMotion) { const lag = 0.25 * (app.speed || 1); for (const c of T.camQueue) c.at += lag; }
      T.animDelay = (st.animDelay != null && !inMem) ? st.animDelay : 0;
      if (st.key === 'rest' && i === 0) T.animDelay = 0;
      // model clock
      T.modelT = st.win ? st.win[0] : 0;
      // non-sequential jumps: settle the ions (no half-finished crossings)
      if (opts.jump) { ions.resetAll(); ions.clearTags(); }
      if (st.key === 'input') { neuron.clearPulses(); }
      if (st.key === 'travel') { T.somaV = -65; }
      app.ui.setClock('');
      app.ui.setScale(NF.TEXT.stages[i].scale || NF.TEXT.scaleDefault);
      if (st.key === 'synapse') synapse.reset();
      // a fresh tour starts a fresh tally of synapse runs (and shows the
      // one-vesicle run again); "Fire again" (stage 2 on) keeps counting
      if (i === 0) { synapse.resetTally(); T.synSeen = false; }
      // the end-of-tour recap needs a full run: stages 2–9 seen since the last start (stage 1 or 2)
      if (i <= 1 || !T.visited) { T.visited = new Set(); T.recapDone = false; }
      T.visited.add(i);
      app.ui.setStage(i);
      app.ui.setNarration(NF.TEXT.stages[i].title, stageText(i), opts.instant);
      app.ui.setMath(NF.TEXT.stages[i].math);
      app.ui.showEnd(false);
      app.ui.showMeter(st.view === 'membrane');
      app.ui.meterWord(null);
      // READ FIRST: the stage's text is shown large before anything moves, then it shrinks back
      // into the panel and the picture plays. Skipped for instant jumps (tools), "Show me" jumps,
      // presenter mode, a collapsed panel, or when the setting is off.
      T.reading = !!((!opts.instant || opts.read) && !opts.noRead && NF.settings.readFirst !== false && app.ui.canRead && app.ui.canRead());
      T.didRead = T.reading; T.readT = 0;
      { const words = stageText(i).replace(/<[^>]+>/g, '').trim().split(/\s+/).length; T.readNeed = Math.max(6, Math.min(26, 2 + words * 0.28)); }
      if (st.win) sampleModel(st.win[0]);
      if (app.ui.setReading) app.ui.setReading(T.reading);
      if (T.reading) {
        // the camera makes its first move behind the reading card, so the picture is in place when the
        // card shrinks; the stage clock then starts just before the next camera leg (or the action)
        const c0 = T.camQueue[0], c1 = T.camQueue[1];
        if (c0) { c0.done = true; ctx.rig.flyTo(c0.pose, (NF.settings.reduceMotion ? Math.min(c0.dur, 0.8) : c0.dur) / app.speed); }
        T.t = Math.max(0, c1 ? c1.at - 0.6 : T.animDelay - 0.8);
      }
      // Na⁺ that came in spreads into the cell's interior and leaves the view
      // by itself (ions.js); before a spike, clear any leftovers
      if (i <= 2) ions.fadeVisitors('na', 1.5);
    }
    app.enterStage = enterStage;

    // model state used by the membrane (sampled from the trace at modelT)
    const MS = { V: -65, m: 0, h: 0, n: 0, INa: 0, IK: 0, rest: trace.rest };
    function sampleModel(t) {
      MS.V = NF.model.sample(trace, 'V', t); MS.m = NF.model.sample(trace, 'm', t); MS.h = NF.model.sample(trace, 'h', t);
      MS.n = NF.model.sample(trace, 'n', t); MS.INa = NF.model.sample(trace, 'INa', t); MS.IK = NF.model.sample(trace, 'IK', t);
    }
    sampleModel(0);
    app.MS = MS;

    // ---------------------------------------------------------------- crossings (net flux from random events)
    // Each visible crossing stands for many ions. How often crossings happen
    // follows the model's current right now (in real seconds, not model ms),
    // so ions start moving the moment channels open, not seconds later:
    //   rate = RMAX · |I| / (|I| + I50)   (saturates so the upstroke stays calm)
    // A crossing can only happen through a channel that is drawn open, and an
    // ion only goes through if one has wandered close to that pore's mouth.
    const RTF = NF.model.rtf(6.3);
    const RMAX = 30.0, I50 = 300;           // crossings/s at most; µA/cm² for half rate (≈ 15–20/s through the spike: a flood)
    const crossRate = (I) => { const a = Math.abs(I); return RMAX * a / (a + I50) * a / (a + 15); };   // the last factor keeps the rest state calm
    function pickChannel(types, maxBusy, avoidOut) {
      // prefer open pores that are not already carrying an ion: crossings
      // spread over the open channels instead of piling into one
      // (maxBusy: only pores carrying at most that many ions right now;
      // avoidOut: an inward ion keeps out of a pore an ion is leaving by,
      // unless no other pore is open)
      const cands = membrane.channels.filter(c => types.includes(c.type) && c.conduct > 0.5 && !c.blocked && (maxBusy == null || (c.busy || 0) <= maxBusy));
      if (!cands.length) return null;
      const w = (c) => (c.type === 'kleak' ? 0.5 : 1) * (c.busy > 0 ? 0.15 : 1) * (avoidOut && c.busyOut > 0 ? 0.02 : 1);
      let tot = 0; for (const c of cands) tot += w(c);
      let r = Math.random() * tot;
      for (const c of cands) { r -= w(c); if (r <= 0) return c; }
      return cands[cands.length - 1];
    }
    const LABEL = { na: { in: 'Sodium (Na⁺) entering the cell', out: 'Sodium (Na⁺) leaving the cell' }, k: { out: 'Potassium (K⁺) leaving the cell' } };
    // which ions each pore is carrying right now (ion index → outward?). Read
    // live from the ions, so a transit dropped without a callback (a jump
    // resets the ions) cannot leave a pore marked busy for good
    function refreshBusy() {
      for (const c of membrane.channels) {
        if (!c.riders) c.riders = new Map();
        let n = 0, nOut = 0;
        for (const [idx, out] of c.riders) { if (ions.mode[idx] !== 1) c.riders.delete(idx); else { n++; if (out) nOut++; } }
        c.busy = n; c.busyOut = nOut;
      }
    }
    app.refreshBusy = refreshBusy;
    function tryCross(type, inward, maxBusy, calm) {
      const types = type === 'na' ? ['nav'] : ['kv', 'kleak'];
      refreshBusy();
      for (let attempt = 0; attempt < 3; attempt++) {
        const ch = pickChannel(types, maxBusy, inward);
        if (!ch) return false;
        const srcSide = inward ? 1 : -1;
        const mouthA = membrane.worldMouth(ch, srcSide), mouthB = membrane.worldMouth(ch, -srcSide);
        // an ion that has wandered near the mouth; while the current is large, ions
        // from farther off in the bath are swept toward the open pores too
        let idx = ions.findNear(type, srcSide, mouthA, 4.0);
        if (idx < 0 && !calm) idx = ions.findNear(type, srcSide, mouthA, 6.5);
        if (idx < 0) continue;
        const mid = ch.group.position.clone();
        for (const c of membrane.channels) c.riders.delete(idx);
        ch.riders.set(idx, !inward);
        ch.busy++; if (!inward) ch.busyOut++;
        const free = () => { if (ch.riders.delete(idx)) { ch.busy = Math.max(0, ch.busy - 1); if (!inward) ch.busyOut = Math.max(0, ch.busyOut - 1); } };
        // label ions that follow their gradient (Na⁺ in, K⁺ out) and the rare
        // Na⁺ leaving, if that ion type is in focus; the tag attaches as the
        // ion enters the pore
        const text = LABEL[type][inward ? 'in' : 'out'];
        ions.startTransit(idx, [mouthA, mid, mouthB], -srcSide, {
          // near rest an ion may give up its approach and wander off; in the
          // flood of a spike it goes straight through, faster
          noAbort: !calm, speed: calm ? 3.2 : 5.0, bias: calm ? 1.9 : 3.0,
          onDone: free,
          // the ion wandered off before reaching the pore: no crossing happened,
          // so the event is still owed
          onAbort: () => { free(); if (type === 'na') { if (inward) T.budgetNa += 1; else T.budgetNaOut += 1; } else if (inward) T.budgetKin += 1; else T.budgetK += 1; },
          onPore: () => {
            ch.flow = Math.min(1, ch.flow + 0.5);
            // no ion labels while the stage's text is being read: one thing to read at a time
            const tagsOn = app.mode !== 'tour' || (STAGES[T.i].ionTags !== false && !T.reading);
            if (text && tagsOn && NF.settings.labels && ions.typeDim[type] >= 0.6) ions.tag(idx, text);
          }
        });
        ch.flow = Math.min(1, ch.flow + 0.6);
        return true;
      }
      return false;
    }
    function updateCrossings(dt, ms) {
      if (!(dt > 0)) return;
      // The picture draws the NET flow, the thing a viewer has to see: Na⁺
      // pouring in while the Na⁺ current is inward, K⁺ pouring out while the K⁺
      // current is outward. (Single ions do also go the other way, the Ussing
      // flux ratio in the Math panel, but drawing those made the stream look
      // like sodium coming and going with nothing gained.)
      // Every open drawn Na⁺ channel lets ions through (a single open channel carries a large
      // current even while the summed current is still tiny), so the first openings near the
      // tipping point are seen to let Na⁺ in. Not near rest, where the picture stays calm.
      let openNa = 0; if (ms.V >= -60) for (const c of membrane.channels) if (c.type === 'nav' && c.conduct > 0.5) openNa++;
      T.budgetNa += Math.max(crossRate(Math.min(0, ms.INa)), 4 * openNa) * dt;
      const kNet = crossRate(Math.max(0, ms.IK)) * dt;
      // only near rest, where the two directions nearly balance, does a K⁺ ion
      // now and then wander back in through a leak channel
      const calm = ms.V < -60;
      const r = calm ? Math.min(0.8, Math.max(0, Math.exp(-(ms.V - (-77)) / RTF))) : 0;
      T.budgetK += kNet * (1 + 0.3 * r);
      T.budgetKin += kNet * 0.3 * r;
      // several crossings can start in one frame when the current is large; if
      // no pore is open the events wait (up to a few), so the moment a gate
      // opens a burst goes through
      for (let n = 0; n < 3 && T.budgetNa >= 1; n++) { if (tryCross('na', true, null, calm)) T.budgetNa -= 1; else { T.budgetNa = Math.min(T.budgetNa, 4); break; } }
      for (let n = 0; n < 3 && T.budgetK >= 1; n++) { if (tryCross('k', false, null, calm)) T.budgetK -= 1; else { T.budgetK = Math.min(T.budgetK, 4); break; } }
      if (T.budgetKin >= 1) { if (tryCross('k', true, null, calm)) T.budgetKin -= 1; else T.budgetKin = Math.min(T.budgetKin, 1.5); }
    }
    function decayFlow(dt) { for (const ch of membrane.channels) ch.flow = Math.max(0, ch.flow - 1.4 * dt); }

    // Explore scenarios reuse the same crossing logic with their own model state
    // (dt = real seconds of playback)
    app.driveMembrane = function (dt, ms) { updateCrossings(dt, ms); };
    app.clearCrossings = function () { T.budgetNa = 0; T.budgetNaOut = 0; T.budgetK = 0; T.budgetKin = 0; for (const ch of membrane.channels) { ch.busy = 0; ch.busyOut = 0; if (ch.riders) ch.riders.clear(); } T.naOutWait = 0; };

    // ---------------------------------------------------------------- structure labels (pump, channels)
    // Same look as the ion tags (leader line + label in the part's color),
    // one part at a time, each for ~4 s, placed where it fits on screen.
    const PART = {
      pump: { text: 'Sodium–potassium pump', color: NF.COLORS.struct, y: 1.25 },
      atp: { text: 'ATP (fuel) used', color: NF.COLORS.atp, y: 0 },
      nav: { text: 'Sodium channel (voltage-gated)', color: NF.COLORS.na, y: 1.05 },
      kv: { text: 'Potassium channel (voltage-gated)', color: NF.COLORS.k, y: 1.05 },
      kleak: { text: 'Potassium leak channel (always open)', color: NF.COLORS.k, y: 0.95 }
    };
    let partTags = [];
    function scr(v) { const p = v.clone().project(ctx.camera); if (p.z > 1 || p.z < -1) return null; return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
    function boxFor(s, dirX, w) { const x0 = dirX > 0 ? s.x + 54 : s.x - 58 - w; return { l: x0 - 4, r: x0 + w + 4, t: s.y - 62, b: s.y - 30 }; }
    function boxFree(b, others) {
      if (b.l < 8 || b.r > innerWidth - 8 || b.t < 64) return false;
      for (const r of app.ui.panelRects()) if (b.r > r.left && b.l < r.right && b.b > r.top && b.t < r.bottom) return false;
      for (const o of others) if (b.r > o.l && b.l < o.r && b.b > o.t - 8 && b.t < o.b + 8) return false;
      return true;
    }
    // a part's name has a short window (the ATP mark is docked only a few seconds), so it may follow
    // the last label sooner than an ion label would (1.2 s, ATP 1 s); ion labels wait the full gap
    function labelPart(kind) {
      if (!NF.settings.labels || membrane.fade < 0.6 || !NF.labelPace.ready(kind === 'atp' ? 1.0 : 1.2)) return false;
      const spec = PART[kind];
      const w = spec.text.length * 7.8 + 18;   // 14 px label text
      const others = partTags.filter(t => !t.fading).map(t => t.box);
      const cands = kind === 'pump' ? [membrane.pump] : kind === 'atp' ? [atpMark] : membrane.channels.filter(c => c.type === kind);
      membrane.group.updateMatrixWorld();
      let best = null;
      for (const c of cands) {
        const local = c.group.position.clone().add(V3(0, spec.y, 0));
        const s = scr(local.clone().applyMatrix4(membrane.group.matrixWorld));
        if (!s) continue;
        for (const dirX of [1, -1]) {
          const b = boxFor(s, dirX, w);
          if (!boxFree(b, others)) continue;
          // near the middle of the view, and front-row channels (fully visible) first
          const d = Math.abs(s.x - innerWidth * 0.58) + Math.abs(s.y - innerHeight * 0.45) + (c.group.position.z < 0 && kind !== 'kleak' && kind !== 'pump' && kind !== 'atp' ? 500 : 0);
          if (!best || d < best.d) best = { c, local, dirX, b, d };
        }
      }
      if (!best) return false;
      const el = document.createElement('div');
      el.className = 'iontag parttag'; el.style.color = spec.color; el.style.opacity = '0';
      const dx = 54 * best.dirX, dy = -46;
      el.innerHTML = `<svg width="1" height="1"><line x1="0" y1="0" x2="${dx}" y2="${dy}" stroke="${spec.color}" stroke-width="1" stroke-opacity="0.85"/><circle cx="0" cy="0" r="2.5" fill="none" stroke="${spec.color}" stroke-opacity="0.9"/></svg><span class="lbl">${spec.text}</span>`;
      const lbl = el.querySelector('.lbl'); lbl.style.top = (dy - 13) + 'px';
      if (best.dirX > 0) lbl.style.left = (dx + 4) + 'px'; else lbl.style.right = (-dx + 4) + 'px';
      const obj = new NF.addons.CSS2DObject(el); obj.center.set(0, 0); obj.position.copy(best.local);
      membrane.group.add(obj);
      requestAnimationFrame(() => { el.style.opacity = '1'; });
      best.c.highlight = 1;      // the part being named lights up while its label shows
      partTags.push({ el, obj, t: 0, box: best.b, fading: false, part: best.c, life: NF.labelPace.life(spec.text, 4.2) });
      NF.labelPace.mark();
      return true;
    }
    function updatePartTags(dt) {
      for (const t of partTags) {
        t.t += dt;
        if (!t.fading && t.part) t.part.highlight = Math.max(t.part.highlight, 0.6);
        if (!t.fading && (t.t > t.life || !NF.settings.labels || membrane.fade < 0.5)) { t.fading = true; t.el.style.opacity = '0'; t.fadeAt = t.t; }
        if (t.fading && t.t - t.fadeAt > 0.6) { membrane.group.remove(t.obj); t.el.remove(); t.dead = true; }
      }
      partTags = partTags.filter(t => !t.dead);
    }
    function clearPartTags() { for (const t of partTags) { membrane.group.remove(t.obj); t.el.remove(); } partTags = []; }
    app.clearPartTags = clearPartTags;

    // ---------------------------------------------------------------- the pump (slow, background)
    const pump = membrane.pump;
    const PS = { phase: 0, t: 0, bound: [], coming: [], pick: 0, half: 0 };
    function sitePos(k, outward) {   // binding sites in membrane-group coords
      const sites = [V3(-0.28, 0.3, 0.62), V3(0, 0.42, 0.62), V3(0.28, 0.3, 0.62), V3(-0.16, -0.32, 0.62), V3(0.16, -0.32, 0.62)];
      return sites[k].clone().add(pump.group.position);
    }
    // ATP mark (Post–Albers): a neon-red diamond (the one red thing on screen: the cell's fuel) drifts up to
    // the pump's inner side while it binds Na⁺, docks, and is used at the
    // first flip (it dims and shrinks: ATP → ADP, then drifts off and fades).
    // Choreographed, like the pump itself; named once per cycle.
    // Drawn as a red fill with a 1 px outline, pulsing slowly while it waits, named
    // ("ATP (fuel) used") when it first docks in each stage, and bath ions are
    // gently kept out of a small zone around it while it docks and is used.
    const atpGeo = new THREE.OctahedronGeometry(0.34, 0);
    const atpMesh = new THREE.Mesh(atpGeo,
      new THREE.MeshBasicMaterial({ color: NF.COLORS.atp, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    const atpEdge = new THREE.LineSegments(new THREE.EdgesGeometry(atpGeo),
      new THREE.LineBasicMaterial({ color: NF.COLORS.atp, transparent: true, opacity: 0, depthWrite: false }));
    atpMesh.add(atpEdge);
    atpMesh.visible = false;
    membrane.group.add(atpMesh);
    const atpMark = { group: atpMesh, highlight: 0, state: 'none', t: 0, a: 0, from: V3(0, 0, 0), labelled: false, namedIn: -1, lastT: 0 };
    const ATP_DOCK = V3(-0.5, -1.6, 0.75);    // pump-local: just below the inner face
    function updateAtp(dt) {
      const A = atpMark, base = pump.group.position;
      A.t += dt;
      if (A.state === 'none' && PS.phase === 0 && PS.t > 0.5) {
        A.state = 'docking'; A.t = 0; A.labelled = false;
        A.from = V3(-1.6 - Math.random(), -3.6 - Math.random() * 0.8, 0.6).add(base);
      }
      let goalA = 0, scale = 1;
      if (A.state === 'docking') {
        goalA = 1;
        const e = smooth(0, 2.4, A.t);
        atpMesh.position.copy(A.from).lerp(ATP_DOCK.clone().add(base), e);
        atpMesh.position.y += 0.05 * Math.sin(A.t * 2.1) * (1 - e);
      } else if (A.state === 'used') {
        // consumed during the closing half of the flip: dims and shrinks (ADP), then drifts off
        const u = smooth(0, 1.1, A.t);
        goalA = 1 - 0.65 * u; scale = 1 - 0.3 * u;
        if (A.t > 1.1) { atpMesh.position.add(V3(-0.25, -0.5, 0).multiplyScalar(dt)); goalA = 0.35 * (1 - smooth(1.1, 3.0, A.t)); }
        if (A.t > 3.0) { A.state = 'none'; A.t = 0; }
      }
      A.a += (goalA - A.a) * Math.min(1, dt * 3);
      // a slow breath while it waits to be used (0.6 Hz, well under the 3/s limit)
      const breath = A.state === 'docking' && !NF.settings.reduceMotion ? 1 + 0.07 * Math.sin(A.t * 2 * Math.PI * 0.6) : 1;
      atpMesh.scale.setScalar(scale * breath * (1 + 0.3 * A.highlight));
      atpMesh.material.opacity = 0.7 * A.a * membrane.fade;
      atpEdge.material.opacity = 1.0 * A.a * membrane.fade;
      // keep bath ions off the mark while it is up (soft, see ions.js)
      ions.repel = A.state !== 'none' && A.a > 0.05 ? { p: atpMesh.position, r: 0.9 } : null;
      // name it on its first docking in each stage (once per cycle); retried
      // each frame while docked until the label fits beside the other labels
      if (T.t < A.lastT) A.namedIn = -1;   // the stage was entered again
      A.lastT = T.t;
      if (A.state === 'docking' && A.t > 2.4 && A.namedIn !== T.i && app.mode === 'tour' && labelPart('atp')) { A.labelled = true; A.namedIn = T.i; }
      atpMesh.visible = A.a * membrane.fade > 0.01;
      atpMesh.rotation.y += dt * 0.6;
      A.highlight = Math.max(0, A.highlight - dt * 0.5);
    }
    function atpUsed() {
      const A = atpMark;
      if (A.state !== 'docking') return;
      A.state = 'used'; A.t = 0;
      // name it at most once per cycle, and only when no other part label is up
      if (!A.labelled && !partTags.some(t => !t.fading)) A.labelled = labelPart('atp');
    }
    function hideAtp() { atpMark.state = 'none'; atpMark.t = 0; atpMark.a = 0; atpMesh.visible = false; ions.repel = null; }
    // flip with an occluded pause: the lobes close on the bound ions (pose
    // halfway, both sides shut), hold ~0.6 s, then open to the other side
    const OCC_IN = 1.1, OCC_HOLD = 0.6, OCC_OUT = 1.1;
    const FLIP_END = OCC_IN + OCC_HOLD + OCC_OUT;
    function flipPose(t) { return 0.5 * smooth(0, OCC_IN, t) + 0.5 * smooth(OCC_IN + OCC_HOLD, FLIP_END, t); }
    // Binding (Night 1: "binds ions from a wider range so it cycles steadily").
    // The pump picks the nearest free ion of the right kind on the right side
    // (wide range first, then anywhere on that side) and that ion wanders in:
    // a jittery random walk with a drift toward the pump's open mouth, then
    // into its site. Ions are not created or removed; one more is picked every
    // 0.25 s until the sites are spoken for.
    const NEED = { na: 3, k: 2 };
    function gather(type, s, dt) {
      const P = PS, mouth = pump.group.position.clone().add(s < 0 ? pump.mouthIn : pump.mouthOut);
      if (P.bound.length + P.coming.length < NEED[type] && P.t - P.pick > 0.25) {
        let idx = ions.findNear(type, s, mouth, 9.0);
        if (idx < 0) idx = ions.findNear(type, s, mouth, 40.0);
        if (idx >= 0) { P.pick = P.t; ions.hold(idx, ions.position(idx)); P.coming.push({ idx, p: ions.position(idx), viaMouth: false, wob: Math.random() * 6 }); }
      }
      for (const c of P.coming) {
        const k = P.bound.length;
        const goal = c.viaMouth ? (type === 'na' ? sitePos(k).add(V3(0, -1.0, 0)) : sitePos(3 + k).add(V3(0, 1.0, 0))) : mouth;
        const d = goal.clone().sub(c.p), L = d.length();
        if (L < 0.45) { if (c.viaMouth) c.done = true; else c.viaMouth = true; continue; }
        // drift toward the mouth (reaches it within ~1.5 s from anywhere in view) plus jiggle
        const sp = Math.max(2.6, L / 1.3), j = 0.8 * Math.sqrt(dt) * Math.min(1, L / 2.5);
        c.wob += dt;
        c.p.addScaledVector(d, Math.min(1, sp * dt / L));
        c.p.x += j * NF_gauss(); c.p.z += j * NF_gauss() * 0.6;
        c.p.y += j * NF_gauss() * 0.5;
        // stay in this side's bath until it reaches the mouth
        if (!c.viaMouth) c.p.y = s < 0 ? Math.min(c.p.y, -1.55) : Math.max(c.p.y, 1.55);
        ions.setHoldPoint(c.idx, c.p);
      }
      for (const c of P.coming) if (c.done) P.bound.push(c.idx);
      P.coming = P.coming.filter(c => !c.done);
      // never sit half-loaded for long: after ~4 s the bound ions let go again
      const half = P.bound.length > 0 && P.bound.length < NEED[type];
      P.half = half ? P.half + dt : 0;
      if (P.half > 4) { letGo(); P.half = 0; P.t = 0; P.pick = 0; }
    }
    function NF_gauss() { let u = 0; while (u === 0) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }
    function updatePump(dt) {
      PS.t += dt;
      const P = PS;
      updateAtp(dt);
      if (P.phase === 0) {          // open to the inside: bind 3 Na⁺
        membrane.setPumpPose(0);
        if (P.t > 0.3) gather('na', -1, dt);
        // bound ions settle into the sites
        P.bound.forEach((idx, k) => ions.setHoldPoint(idx, sitePos(k).add(V3(0, -0.7 + Math.min(0.7, P.t * 0.2), 0))));
        if (P.bound.length === 3 && P.t > 3) { P.phase = 1; P.t = 0; P.pick = 0; pump.highlight = 0.6; }
      } else if (P.phase === 1) {   // flip (uses one ATP): occlude, then open to the outside
        if (P.t <= dt) atpUsed();
        const e = flipPose(P.t); membrane.setPumpPose(e); P.pose = e;
        P.bound.forEach((idx, k) => ions.setHoldPoint(idx, sitePos(k).add(V3(0, 0.7 * e, 0))));
        if (P.t > FLIP_END + 0.2) { for (const idx of P.bound) ions.release(idx, 1); P.bound = []; P.phase = 2; P.t = 0; P.pick = 0; }
      } else if (P.phase === 2) {   // bind 2 K⁺ from outside
        if (P.t > 0.3) gather('k', 1, dt);
        P.bound.forEach((idx, k) => ions.setHoldPoint(idx, sitePos(3 + k).add(V3(0, 0.9, 0))));
        if (P.bound.length === 2 && P.t > 2.5) { P.phase = 3; P.t = 0; P.pick = 0; pump.highlight = 0.6; }
      } else if (P.phase === 3) {   // flip back (occlude, then open inward), release K⁺ inside
        const e = 1 - flipPose(P.t); membrane.setPumpPose(e); P.pose = e;
        P.bound.forEach((idx, k) => ions.setHoldPoint(idx, sitePos(3 + k).add(V3(0, 0.9 * e - 0.6 * (1 - e), 0))));
        if (P.t > FLIP_END + 0.2) { for (const idx of P.bound) ions.release(idx, -1); P.bound = []; P.phase = 0; P.t = 0; P.pick = 0; }
      }
      pump.highlight = Math.max(0, pump.highlight - dt * 0.5);
    }
    // put back whatever the pump is holding, on the side it was picked up from
    function letGo() {
      for (const idx of PS.bound) ions.release(idx, ions.typeOf(idx) === 'na' ? -1 : 1);
      for (const c of PS.coming) ions.release(c.idx, ions.typeOf(c.idx) === 'na' ? -1 : 1);
      PS.bound = []; PS.coming = [];
    }
    function resetPump() { letGo(); hideAtp(); PS.phase = 0; PS.t = 0; PS.pick = 0; PS.half = 0; PS.pose = 0; membrane.setPumpPose(0); }
    // During a spike the pump is effectively still: one pump cycle takes about
    // 10 ms of real time, the whole spike about 2 ms, and the tour slows the
    // spike down enormously. So while the cell is firing, the pump lets go of
    // anything it holds, eases back to its resting pose, and waits.
    function quietPump(dt) {
      if (PS.bound.length || PS.coming.length) letGo();
      PS.pick = 0; PS.half = 0;
      if (atpMark.state !== 'none' || atpMesh.visible) { if (atpMark.state === 'docking') atpMark.state = 'none'; updateAtp(dt); }
      PS.phase = 0; PS.t = 0;
      PS.pose = (PS.pose || 0) * Math.exp(-dt * 3);
      membrane.setPumpPose(PS.pose);
    }
    app.quietPump = quietPump;
    app.resetPump = resetPump;
    app.updatePump = updatePump;
    // for the tools: where the pump is in its cycle and what the ATP mark is doing
    app.pumpPose = () => PS.pose || 0;
    app.pumpState = () => ({ phase: PS.phase, t: PS.t, bound: PS.bound.length, coming: PS.coming.length, atp: atpMark.state, atpAlpha: atpMark.a, atpLabelled: atpMark.labelled });

    // ---------------------------------------------------------------- per-frame tour update
    function endReading() { if (!T.reading) return; T.reading = false; app.ui.setReading(false); app.ui.setHold(0); }
    app.endReading = endReading;
    function updateTour(dt) {
      const st = STAGES[T.i];
      if (T.reading) {
        // nothing in the stage's own timeline moves while the text is being read
        T.readT += dt / (app.speed || 1);     // reading time is real time, whatever the playback speed
        app.ui.setHold(T.readT / T.readNeed);
        if (T.readT >= T.readNeed || !app.ui.canRead()) endReading();
        // behind the card the membrane stays alive: open channels keep passing ions at the held state
        if (st.win && membrane.fade > 0.6) updateCrossings(dt, MS);
        updatePartTags(dt);
        applyLooks(dt, st);
        return;
      }
      T.t += dt;
      // camera legs
      for (const c of T.camQueue) if (!c.done && T.t >= c.at) {
        c.done = true;
        const d = NF.settings.reduceMotion ? Math.min(c.dur, 0.8) : c.dur;
        ctx.rig.flyTo(c.pose, d / app.speed);
      }
      const ta = Math.max(0, T.t - T.animDelay);
      const prog = Math.min(1, ta / st.dur);
      // name the parts, one at a time (retry for up to 3 s if one does not fit yet or another label is still new)
      if (st.parts) st.parts.forEach(([at, kind], n) => {
        if (T.partsDone & (1 << n)) return;
        if (T.t >= at && T.t < at + 3 && labelPart(kind)) T.partsDone |= 1 << n;
        else if (T.t >= at + 3) T.partsDone |= 1 << n;
      });
      updatePartTags(dt);
      // membrane model time
      if (st.win) {
        const prevT = T.modelT;
        T.modelT = st.warp ? st.warp(prog) : st.win[0];
        sampleModel(T.modelT);
        if (st.key === 'rest') sampleModel(0);
        // crossings follow the model's state right now. In the short pause at the end of a stage
        // the model's clock is held, and the channels that are open keep passing ions at that
        // moment's rate: open channels with nothing moving through them read as "nothing happens"
        if (membrane.fade > 0.6) updateCrossings(dt, MS);
        // the tipping point: the moment net ionic current turns inward
        if (st.key === 'threshold' && prevT < ev.threshold && T.modelT >= ev.threshold) {
          for (const ch of membrane.channels) if (ch.type === 'nav') ch.highlight = 1;
          app.ui.meterWord('past the tipping point', 4);
        }
      } else if (st.key === 'input') {
        // four inputs arrive close together on different dendrites
        const times = [0.6, 1.3, 1.7, 2.4].map(x => x + T.animDelay + 2.4);
        while (T.inputsFired < 4 && T.t > times[T.inputsFired]) { neuron.fireInput(T.inputsFired, 1); T.inputsFired++; }
        // after the burst, one gentle input about every 4 s until the stage
        // ends, so the picture stays alive (choreographed, like the burst):
        // dimmer, on the next dendrite in turn, never two at once
        const nextGentle = times[3] + 4 * (T.inputsFired - 3);
        if (T.inputsFired >= 4 && T.t > nextGentle && !neuron.pulses.some(p => p.gentle)) {
          neuron.fireInput((T.inputsFired - 4) % neuron.inputs.length, 0.7, { gentle: true }); T.inputsFired++;
        }
        sampleModel(0.9 + Math.min(1, neuron.somaInput * 0.25) * 0.6);
      }
      // stage-specific visuals
      if (st.key === 'travel') {
        // three layers, all read from the cable model:
        //   axon glow  = voltage (V − rest): a long wave covering many nodes
        //   node spark = Na⁺ current flowing in at that node (where the spike is rebuilt)
        //   node tint  = inactivation (h low): recovering, cannot fire yet
        const tc = travelPlay(ta, st.dur);
        frameAt(crun.frames, tc, fV); frameAt(crun.nodeINa, tc, fI); frameAt(crun.nodeH, tc, fH);
        for (let i = 0; i < neuron.VT; i++) {
          const c = texComp[i], j = Math.floor(c), u = c - j, j1 = Math.min(cable.n - 1, j + 1);
          const v = fV[j] * (1 - u) + fV[j1] * u;
          const b = Math.max(0, Math.min(1, (v + 65) / 105));
          axonVals[i] = 0.7 * Math.pow(b, 0.8);
        }
        for (let k = 0; k < neuron.nodes.length; k++) {
          nodeVals[k] = Math.min(1, Math.pow(Math.max(0, -fI[k]) / maxNodeINa, 0.6));
          nodeRefr[k] = Math.max(0, Math.min(1, 1 - fH[k] / hRest));
        }
        neuron.setAxonGlow(axonVals);
        neuron.setNodeGlow(nodeVals, nodeRefr);
        termGlow = 0.9 * Math.max(0, Math.min(1, (fV[cable.n - 1] + 65) / 105));
        aisGlow = Math.max(0, Math.min(1, (fV[AIS_D] + 65) / 105));
        T.somaV = fV[0];
        app.ui.setClock(ta > 0 ? `model time ${tc.toFixed(2)} ms` : '');
      } else if (st.key === 'synapse') {
        // the first run in a visit releases exactly one vesicle (so the whole
        // sequence is seen once); after that the real odds apply
        if (ta > 0 && !synapse.started) { synapse.start({ forceOne: !T.synSeen }); T.synSeen = true; }
        const tl = synapse.tally;
        const clk = synapse.clockText();
        app.ui.setClock(clk && tl.runs > 1 ? `${clk} · runs: ${tl.runs}, no release on ${tl.none}` : clk);
        termGlow += ((ta > 0 && ta < 2.5 ? 0.9 : 0) - termGlow) * Math.min(1, dt * 3);
        if (synapse.result === 0 && ta > 3 && !T.noneShown) { T.noneShown = true; app.ui.setNarration(NF.TEXT.stages[T.i].title, NF.TEXT.stages[T.i].bodyNone); }
      } else {
        axonVals.fill(0); neuron.setAxonGlow(axonVals); neuron.setNodeGlow(nodeVals.fill(0));
        termGlow += (0 - termGlow) * Math.min(1, dt * 2);
      }
      // AIS / soma glow from the membrane voltage (or the summed input)
      if (st.key === 'input') aisGlow += (Math.min(0.75, neuron.somaInput * 0.25) - aisGlow) * Math.min(1, dt * 2);
      else if (st.win) aisGlow = Math.max(0, (MS.V + 65) / 105);
      // hold + auto-advance
      if (prog >= 1) {
        if (!T.done) { T.done = true; }
        const words = (NF.TEXT.stages[T.i].body.replace(/<[^>]+>/g, '').split(/\s+/).length);
        // the text was read first (big, before anything moved): a short beat, then on.
        // Without the read-first card (presenter mode, panel collapsed, setting off) the
        // stage waits long enough for the text to be read beside the picture.
        const holdNeed = T.didRead ? (st.tail != null ? st.tail : 2.5) : Math.min(st.holdMax || Infinity, Math.max(4, words * 0.24 - (st.dur + T.animDelay) * 0.6));
        T.hold += dt;
        // nothing follows the last stage, so it has no hold bar
        app.ui.setHold(NF.settings.autoAdvance && T.i < STAGES.length - 1 ? T.hold / holdNeed : 0);
        if (T.i === STAGES.length - 1) {
          app.ui.showEnd(true);
          // once per run, and only after a full run (stages 2–9); never in presenter mode
          if (!T.recapDone) {
            T.recapDone = true;
            let full = true; for (let k = 1; k < STAGES.length - 1; k++) if (!T.visited.has(k)) full = false;
            if (full && app.mode === 'tour' && app.ui.showRecap()) ctx.rig.flyTo(POSE.overview, NF.settings.reduceMotion ? 0 : 2.4);
          }
        }
        else if (NF.settings.autoAdvance && T.hold > holdNeed && !(NF.predict && NF.predict.pending)) enterStage(T.i + 1);
      } else app.ui.setHold(0);
      applyLooks(dt, st);
    }
    function applyLooks(dt, st) {
      const nGoal = st.nrn || NEUTRAL_N;
      neuron.applyLook(dt, nGoal);
      for (const m of neuron.parts.ais) m.uniforms.uGlow.value = aisGlow * 0.9;
      for (const m of neuron.parts.soma) m.uniforms.uGlow.value = (st.key === 'input' ? Math.min(0.7, neuron.somaInput * 0.22) : st.key === 'travel' ? 0.5 * Math.max(0, Math.min(1, (T.somaV + 65) / 105)) : aisGlow * 0.4);
      for (const m of neuron.parts.terminal) m.uniforms.uGlow.value = termGlow;
      if (st.mem) { for (const k in st.mem) memGoal[k] = st.mem[k]; }
      if (st.ion) { ions.typeDim.na = st.ion.na; ions.typeDim.k = st.ion.k; }
      app.ui.setMeter(MS.V, trace.rest.V, dt);
    }
    let aisGlow = 0, termGlow = 0;
    const memGoal = { nav: 1, kv: 1, kleak: 1, pump: 1, bilayer: 1, charge: 1 };
    app.memGoal = memGoal;

    // ---------------------------------------------------------------- UI handlers
    const ui = NF.ui.init({
      jump: (i, o) => { if (app.mode !== 'tour') app.exitScenario(true); enterStage(i, { jump: true, fromAfar: true, noRead: !!(o && o.noRead) }); },
      // → while the text is up starts the picture; → again goes on to the next stage
      next: () => { if (app.mode !== 'tour') return; if (T.reading) { endReading(); return; } if (T.i < STAGES.length - 1) enterStage(T.i + 1, { jump: !T.done }); },
      continueReading: () => endReading(),
      prev: () => { if (app.mode !== 'tour') return; enterStage(T.i - 1, { jump: true, fromAfar: true }); },
      restart: () => { if (app.mode !== 'tour') app.exitScenario(true); resetPump(); enterStage(0, { jump: true }); ctx.rig.set(POSE.overview); app.setPlaying(true); },
      togglePlay: () => app.setPlaying(!app.playing),
      setSpeed: (s) => { app.speed = s; ui.setSpeed(s); },
      fire: () => { if (app.mode !== 'tour') { app.explore.fire && app.explore.fire(); return; } enterStage(1, { jump: true }); app.setPlaying(true); },
      resetCamera: () => ctx.rig.reset(1.2),
      toggleLabels: () => { NF.settings.labels = !NF.settings.labels; NF.ui.store.set('labels', NF.settings.labels); ions.labelsOn = NF.settings.labels; if (!NF.settings.labels) ions.clearTags(); ui.setLabels(NF.settings.labels); },
      enterScenario: (id) => app.enterScenario(id),
      exitScenario: () => app.exitScenario(),
      layoutChanged: () => fitPoses(),
      reduceMotionChanged: () => { }
    });
    app.ui = ui;
    ui.setLabels(NF.settings.labels); ions.labelsOn = NF.settings.labels;
    fitPoses(); ctx.rig.set(POSE.overview);
    app.setPlaying = function (p) { app.playing = p; ui.setPlaying(p); };

    // ---------------------------------------------------------------- explore
    app.explore = NF.explore.create(app);
    app.enterScenario = function (id) {
      app.mode = 'explore';
      app.explore.enter(id);
    };
    app.exitScenario = function (silent) {
      app.explore.exit();
      app.mode = 'tour';
      ui.exitExplore();
      if (!silent) enterStage(T.i, { jump: true, fromAfar: true, noRead: true });
    };

    // ---------------------------------------------------------------- main loop
    let last = performance.now();
    // fps from raw wall-clock time over ~1 s windows (the simulation step is
    // clamped to 0.05 s, so it cannot be used to measure a slow screen)
    const fps = { frames: 0, t: 0, value: 0, slowFor: 0, since: 0 };
    app.fps = fps;
    // Graphics level (settings): 'high' or 'balanced'. While it is High, a
    // screen that stays under 50 fps for 3 s of real time switches to
    // Balanced once, with a note in the settings menu. Choosing High by hand
    // afterwards turns the automatic switch off for the session.
    const storedGfx = NF.ui && NF.ui.store ? NF.ui.store.get('graphics', null) : null;   // only manual choices are stored
    const gfx = { level: NF.settings.graphics === 'balanced' ? 'balanced' : 'high', auto: storedGfx !== 'high', note: '', switchedAt: null };
    app.gfx = gfx;
    app.setGraphics = function (level, opts) {
      const manual = !!(opts && opts.manual);
      gfx.level = level === 'balanced' ? 'balanced' : 'high';
      if (manual && gfx.level === 'high') gfx.auto = false;
      ctx.setGraphics(gfx.level);
      NF.settings.graphics = gfx.level;
      if (manual) NF.ui.store.set('graphics', gfx.level);   // the automatic switch is for this session only
      ui.setGraphics && ui.setGraphics(gfx.level, gfx.note);
      fps.slowFor = 0;
    };
    app.setGraphics(gfx.level);
    let ffBusy = false, bootAt = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const raw = Math.max(0, (now - last) / 1000); last = now;
      let dtw = Math.min(0.05, raw);
      if (document.hidden) dtw = 0;
      tick(dtw);
      ctx.render();
      if (document.hidden || raw > 1) { fps.frames = 0; fps.t = 0; fps.slowFor = 0; return; }   // a hidden tab or a stall is not a measurement
      fps.frames++; fps.t += raw;
      if (fps.t >= 1) {
        fps.value = fps.frames / fps.t;
        const settled = now - fps.t * 1000 - bootAt >= 3000 && !ffBusy;   // the whole window after the first 3 s
        fps.slowFor = settled && gfx.level === 'high' && gfx.auto && fps.value < 50 ? fps.slowFor + fps.t : 0;
        fps.frames = 0; fps.t = 0;
        if (fps.slowFor >= 3) {
          gfx.auto = false; gfx.switchedAt = (now - bootAt) / 1000;
          gfx.note = 'Switched to Balanced because the animation was running slowly. Choose High to switch back.';
          app.setGraphics('balanced');
        }
      }
    }
    // test hook: advance the whole app by `sec` seconds without waiting
    app.fastForward = function (sec) { ffBusy = true; const n = Math.round(sec * 60); for (let i = 0; i < n; i++) tick(1 / 60); ctx.render(); fps.frames = 0; fps.t = 0; fps.slowFor = 0; last = performance.now(); ffBusy = false; };
    function tick(dtw) {
      NF.labelPace.clock += dtw;   // the labels' pace runs on the app's own clock (fast-forward included)
      const dt = app.playing ? dtw * app.speed : 0;
      ctx.rig.viewOffsetGoal = ui.sceneOffset();
      ctx.rig.update(app.playing ? dtw * app.speed : dtw);
      if (app.mode === 'tour') updateTour(dt);
      else app.explore.update(dt, dtw);
      // close-up fades by camera distance: one continuous zoom
      const cam = ctx.camera.position;
      const dMem = cam.distanceTo(POSE.membrane.target), dSyn = cam.distanceTo(POSE.synapse.target);
      const mFade = app.mode === 'tour' || app.explore.usesMembrane ? smooth(6 * POSE.membrane.dist, 1.8 * POSE.membrane.dist, dMem) : 0;
      const sFade = app.mode === 'tour' ? smooth(4.2 * POSE.synapse.dist, 1.5 * POSE.synapse.dist, dSyn) : 0;
      membrane.fade = mFade; ions.fade = mFade; synapse.fade = sFade;
      ctx.setBloom('membrane', mFade);   // the close-up's own (lower) bloom, see scene.js
      if (app.mode === 'tour' || app.explore.usesNeuron) neuron.fade = 1 - Math.max(smooth(16 * POSE.membrane.dist, 3.2 * POSE.membrane.dist, dMem), smooth(9 * POSE.synapse.dist, 2.6 * POSE.synapse.dist, dSyn));
      else neuron.fade = 0;
      if (app.mode === 'tour' && mFade > 0.01) {
        const k = STAGES[T.i].key;
        if (T.reading) { /* the pump waits while the text is read */ } else if (k === 'rest' || k === 'reset') updatePump(dt); else quietPump(dt);
      }
      membrane.update(dtw * (app.playing ? app.speed : 0), app.mode === 'tour' ? MS : app.explore.MS || MS, memGoal, NF.settings.reduceMotion);
      decayFlow(dt);
      ions.update(dt, NF.settings.reduceMotion);
      synapse.update(dt, NF.settings.reduceMotion);
      neuron.tick(dt);
    }
    enterStage(0, { instant: true, read: true });
    ui.doneLoading();
    requestAnimationFrame(frame);
    return app;
  }
  return { start, S_MEM, S_SYN };
})();
