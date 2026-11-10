/* =============================================================================
   EXPLORE: "what if" scenarios
   -----------------------------------------------------------------------------
   Each scenario reuses the same scene, style and model, and adds only a few
   calm controls inside the narration panel. Views:
     membrane  the AIS membrane close-up, driven by a LIVE single-compartment
               HH model (refractory, drugs, potassium, random channels)
     bench     straight axons laid side by side, driven by cable-model runs
               (myelin race, multiple sclerosis, energy)
     neuron    the whole neuron (stronger input, adding up inputs)
   Every visual still comes from a model number. Numbers themselves only
   appear in the Math panel.
   ========================================================================== */
window.NF = window.NF || {};
NF.explore = (function () {
  const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // --- glow material for bench axons (same look as the neuron) ------------------
  const VERT = `attribute float aX; varying float vFres; varying float vX;
    void main(){ vX = aX; vec4 wp = modelMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); vec4 mv = viewMatrix * wp;
      vFres = 1.0 - abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`;
  const FRAG = `uniform vec3 uColor; uniform float uRim; uniform float uPower; uniform float uFill; uniform float uFade;
    uniform sampler2D uVtex; uniform float uTexGain; varying float vFres; varying float vX;
    void main(){ float rim = pow(vFres, uPower); vec3 col = uColor * (uFill + uRim * rim);
      float g = texture2D(uVtex, vec2(vX, 0.5)).r * uTexGain; float gk = g < 0.6 ? g : 0.6 + 0.3 * (1.0 - exp(-(g - 0.6) / 0.3));
      col += vec3(1.0) * gk * (0.45 + 0.55 * pow(vFres, 1.1));   // body-weighted: the thin faceted rim alone drew the pulse as a hard-ended strip
      gl_FragColor = vec4(col * uFade, 1.0); }`;
  function glowMat(tex, o) {
    o = o || {};
    return new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(o.color || NF.COLORS.struct) }, uRim: { value: o.rim != null ? o.rim : 0.95 }, uPower: { value: o.power || 3.4 },
        uFill: { value: o.fill != null ? o.fill : 0.012 }, uFade: { value: 1 }, uVtex: { value: tex }, uTexGain: { value: o.texGain != null ? o.texGain : 1.5 } },
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
  }

  function create(app) {
    const ctx = app.ctx, ui = app.ui, M = NF.model, C = NF.COLORS;
    const mgr = { active: null, usesMembrane: false, usesNeuron: false, MS: null };
    const root = new THREE.Group(); root.position.set(0, -40, 0); root.visible = false; ctx.scene.add(root);
    let built = {};               // per-scenario scene objects
    let el = null;                // controls container
    const labelObjs = [];

    // ======================================================================== DOM helpers
    function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
    function segCtl(label, options, value, onChange) {
      const wrap = h('div', 'ctl-row ctl-seg');
      wrap.appendChild(h('div', 'ctl-label', `<span>${label}</span>`));
      const seg = h('div', 'seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', label);
      for (const [v, t] of options) {
        const b = h('button', v === value ? 'on' : '', t); b.type = 'button';
        b.addEventListener('click', () => { [...seg.children].forEach(x => x.classList.toggle('on', x === b)); onChange(v); });
        seg.appendChild(b);
      }
      wrap.appendChild(seg); return wrap;
    }
    function sliderCtl(label, min, max, step, value, fmt, onChange) {
      const wrap = h('div', 'ctl-row ctl-slider');
      const lab = h('div', 'ctl-label', `<span>${label}</span><b>${fmt(value)}</b>`);
      const inp = h('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = value; inp.setAttribute('aria-label', label);
      inp.addEventListener('input', () => { lab.querySelector('b').textContent = fmt(+inp.value); onChange(+inp.value); });
      wrap.appendChild(lab); wrap.appendChild(inp); return wrap;
    }
    function btn(text, onClick, primary) { const b = h('button', 'btn outline' + (primary ? ' primary' : ''), text); b.type = 'button'; b.addEventListener('click', onClick); return b; }
    function row(...kids) { const r = h('div', 'ctl-row'); for (const k of kids) r.appendChild(k); return r; }
    function joined(...kids) { const r = row(...kids); r.classList.add('ctl-joined'); r.setAttribute('role', 'group'); return r; }   // push buttons as one segmented row
    function readout() { const r = h('div', 'readout'); r.setAttribute('aria-live', 'polite'); return r; }
    function tally() { const t = h('div', 'tally'); t.setAttribute('aria-hidden', 'true'); return t; }
    function addTick(t, kind, hpx) { const k = h('span', 'tick' + (kind ? ' ' + kind : '')); if (hpx) k.style.height = hpx + 'px'; t.appendChild(k); while (t.children.length > 24) t.removeChild(t.firstChild); }
    function benchLabel(text, pos) {
      const d = h('div', 'benchlbl', text);
      const o = new NF.addons.CSS2DObject(d); o.position.copy(pos); o.center.set(0, 0.5);
      root.add(o); labelObjs.push(o); return o;
    }

    // ======================================================================== bench axon
    // A straight axon from x = −12 to 12 (10 mm of model axon) at height y.
    function makeBenchAxon(y, myelinated, damaged) {
      const g = new THREE.Group(); root.add(g);
      const VT = 256, data = new Uint8Array(VT * 4), tex = new THREE.DataTexture(data, VT, 1, THREE.RGBAFormat);
      tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
      const pts = [], rad = [], xs = [];
      for (let i = 0; i <= 200; i++) { const u = i / 200; pts.push(V3(-12 + 24 * u, y + 0.04 * Math.sin(u * 9), 0)); rad.push(0.22); xs.push(u); }
      // capped ends
      const core = new THREE.Mesh(NF.neuron.tube(pts, rad, 12, 0, 1, xs), glowMat(tex, myelinated ? { texGain: 0.4 } : { texGain: 0.9, rim: 1.4, fill: 0.05 }));   // bare axon: brighter structure line so it stays visible; myelinated core dimmer so its bloom halo stays small
      g.add(core);
      const api = { group: g, tex, data, VT, mats: [core.material], nodes: [], nodeX: [], sheaths: [], myelinated };
      if (myelinated) {
        const nI = 10, gap = 0.25, IL = (24 - (nI + 1) * gap) / nI;
        for (let k = 0; k <= nI; k++) {
          const x = -12 + gap / 2 + k * (IL + gap);
          api.nodeX.push(x);
          const ring = ctx.line(ctx.circlePts(0.3, 40, V3(0, 1, 0), V3(0, 0, 1), V3(x, y, 0)), { color: C.struct, width: 1.4, opacity: 0.55 });
          g.add(ring); api.nodes.push(ring);
          if (k < nI) {
            const x0 = x + gap / 2, x1 = x0 + IL;
            const dmg = damaged && damaged.has(k);
            const sp = [], sr = [], sx = [];
            for (let i = 0; i <= 40; i++) {
              const xx = x0 + (x1 - x0) * i / 40, e = Math.min(i, 40 - i) / 40;
              sp.push(V3(xx, y + 0.04 * Math.sin((xx + 12) / 24 * 9), 0)); sx.push((xx + 12) / 24);
              let r = 0.23 + (dmg ? 0.07 : 0.26) * Math.min(1, Math.sqrt(e * 7));
              if (dmg) r *= 0.85 + 0.15 * Math.sin(i * 1.7);        // frayed, thin
              sr.push(r);
            }
            const m = glowMat(tex, { texGain: 0.08, rim: dmg ? 0.28 : 0.55, power: 3.0 });
            const mesh = new THREE.Mesh(NF.neuron.tube(sp, sr, 16, 0, 1, sx), m);
            g.add(mesh); api.sheaths.push(mesh); api.mats.push(m);
          }
        }
      }
      api.setVals = function (vals) {
        const n = vals.length;
        for (let i = 0; i < VT; i++) { const f = i / (VT - 1) * (n - 1), j = Math.floor(f), u = f - j; const v = vals[Math.min(n - 1, j)] * (1 - u) + vals[Math.min(n - 1, j + 1)] * u; data[i * 4] = Math.max(0, Math.min(255, v * 255)); }
        tex.needsUpdate = true;
      };
      api.setNodes = function (vals) {
        api.nodes.forEach((r, k) => { const v = vals[k] || 0; r.material.color.copy(r.userData.baseColor).lerp(new THREE.Color(1, 1, 1), 0.6 * v); r.material.opacity = 0.55 + 0.25 * v; r.material.linewidth = 1.4 + 0.6 * v; });
      };
      api.dispose = function () { root.remove(g); };
      return api;
    }
    // playback of a recorded cable run onto a bench axon
    function makePlayer(cable, run, axon) {
      const VT = 256, comp = new Float32Array(VT), vals = new Float32Array(VT), nodeVals = new Float32Array(axon.nodes.length);
      for (let i = 0; i < VT; i++) {
        const x = -12 + 24 * i / (VT - 1);
        if (cable.kind === 'myelinated') {
          const nx = axon.nodeX; let c = 0;
          if (x <= nx[0]) c = 0; else if (x >= nx[nx.length - 1]) c = cable.n - 1;
          else for (let k = 0; k < nx.length - 1; k++) if (x >= nx[k] && x <= nx[k + 1]) { c = cable.nodeIdx[k] + (x - nx[k]) / (nx[k + 1] - nx[k]) * (cable.nodeIdx[k + 1] - cable.nodeIdx[k]); break; }
          comp[i] = c;
        } else comp[i] = Math.max(0, Math.min(cable.n - 1, (x + 12) / 24 * cable.n - 0.5));
      }
      const rec = run.times[1] - run.times[0];
      const f = new Float32Array(cable.n);
      // bare axon: brightness rises faster than linearly with V (exponent 1.2),
      // so the depolarized stretch shows a narrow bright core at the peak and a
      // fading tail, and a small gaussian (sigma 4 texels, ~0.4 of the axon's
      // width) softens the steep front so it is not drawn as a hard block
      const bare = cable.kind !== 'myelinated', EXP = bare ? 1.2 : 0.8;
      const KR = 8, ker = new Float32Array(2 * KR + 1), tmp = new Float32Array(VT);
      { let s = 0; for (let k = -KR; k <= KR; k++) { ker[k + KR] = Math.exp(-(k * k) / (2 * 16)); s += ker[k + KR]; } for (let k = 0; k < ker.length; k++) ker[k] /= s; }
      // glow = voltage (as in the tour), interpolated between recorded frames
      return function show(t) {
        const x = Math.max(0, Math.min(run.frames.length - 1.001, t / rec)), fi = Math.floor(x), w = x - fi;
        const fa = run.frames[fi], fb = run.frames[fi + 1];
        for (let j = 0; j < cable.n; j++) f[j] = fa[j] * (1 - w) + fb[j] * w;
        for (let i = 0; i < VT; i++) {
          const c = comp[i], j = Math.floor(c), u = c - j, j1 = Math.min(cable.n - 1, j + 1);
          const v = f[j] * (1 - u) + f[j1] * u;
          vals[i] = 0.95 * Math.pow(Math.max(0, Math.min(1, (v + 65) / 105)), EXP);
        }
        if (bare) {
          tmp.set(vals);
          for (let i = 0; i < VT; i++) { let a = 0; for (let k = -KR; k <= KR; k++) a += tmp[Math.max(0, Math.min(VT - 1, i + k))] * ker[k + KR]; vals[i] = a; }
        }
        axon.setVals(vals);
        if (cable.nodeIdx) for (let k = 0; k < nodeVals.length; k++) { const j = cable.nodeIdx[k]; nodeVals[k] = Math.max(0, Math.min(1, (f[j] + 40) / 80)); }
        axon.setNodes(nodeVals);
      };
    }

    // ======================================================================== live HH patch
    // Steps a single compartment in model time. Playback speed adapts: slow
    // while things change fast (spikes), faster through quiet stretches.
    function LiveCell() {
      const L = { c: null, t: 0, pulses: [], bias: 0, spikes: [], up: false, peak: -100, dvdt: 0, quiet: 14, slow: 1.3, onSpike: null, stoch: null };
      L.reset = function (params, setup) {
        L.c = M.single(params); if (setup) setup(L.c);
        L.t = 0; L.pulses = []; L.spikes = []; L.up = false; L.peak = -100; L.dvdt = 0;
      };
      L.push = function (at, dur, amp) { L.pulses.push({ t: L.t + at, dur, amp }); };
      L.pending = () => L.pulses.some(p => p.t + p.dur > L.t);
      const I = new Float64Array(1);
      L.step = function (dtWall) {
        if (!L.c || dtWall <= 0) return 0;
        // adaptive playback rate (ms of model time per second)
        let near = false;
        for (const p of L.pulses) if (L.t > p.t - 0.6 && L.t < p.t + p.dur + 1.5) near = true;
        const busy = Math.min(1, Math.abs(L.dvdt) / 4);
        let rate = L.slow + (L.quiet - L.slow) * (1 - busy) * (near ? 0.15 : 1);
        if (L.up) rate = L.slow;
        const dModel = Math.min(2, rate * dtWall);
        const dt = 0.01, n = Math.max(1, Math.round(dModel / dt));
        for (let k = 0; k < n; k++) {
          let amp = L.bias;
          for (const p of L.pulses) if (L.t >= p.t && L.t < p.t + p.dur) amp += p.amp;
          I[0] = amp;
          const v0 = L.c.V[0];
          L.c.step(dt, I); L.t += dt;
          L.dvdt = (L.c.V[0] - v0) / dt;
          const v = L.c.V[0];
          if (!L.up && v > 0) { L.up = true; L.peak = v; L.tUp = L.t; }
          if (L.up) { L.peak = Math.max(L.peak, v); if (v < -30) { L.up = false; const s = { t: L.tUp, peak: L.peak, width: L.t - L.tUp }; L.spikes.push(s); L.onSpike && L.onSpike(s); } }
        }
        L.pulses = L.pulses.filter(p => p.t + p.dur > L.t - 5);
        return n * dt;
      };
      L.ms = function () {
        const c = L.c, st = { V: c.V[0], m: c.m[0], h: c.h[0], n: c.n_[0], INa: c.INa[0], IK: c.IK[0], rest: { h: 0.596, V: -65 } };
        if (c.stoch) { st.pNa = Math.sqrt(Math.min(1, c.stoch.naOpenFrac(0) / 0.75)); st.pK = Math.min(1, c.stoch.kOpenFrac(0) / 0.3); }
        return st;
      };
      return L;
    }

    // ======================================================================== SCENARIOS
    const S = {};
    function numWords(r) {
      const n = Math.round(r);
      if (n >= 95) return n < 150 ? 'a hundred' : 'several hundred';
      const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
      if (n < 20) return ones[n];
      const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'][Math.floor(n / 10)];
      return n % 10 ? tens + '-' + ones[n % 10] : tens;
    }
    // ratios in plain words (readouts carry no digits)
    const fmtX = (r) => r >= 1.5 ? `about ${numWords(r)} times` : 'a little';
    function words(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n); }

    // ---------------------------------------------------------------- 15 myelin race
    S.race = {
      view: 'bench', pose: () => benchPose(13.5, 5),
      build() {
        const my = M.myelinated({ nInternodes: 10, T: 18.5 });
        const myRun = M.runCable(my, { dt: 0.002, tEnd: 0.9, rec: 0.004, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
        const un = M.unmyelinated({ diam_um: 10, length_um: my.x_um[my.n - 1] + 0.5, dx_um: 50, T: 18.5 });
        const unRun = M.runCable(un, { dt: 0.01, tEnd: 6, rec: 0.02, injDur: 0.3, injAmp: 40 * un.area[0] * 1000, injAt: 0.05 });
        const tMy = myRun.tSpike[my.nodeIdx[my.nodeIdx.length - 1]], tUn = unRun.tSpike[un.n - 1];
        const vMy = M.velocity(my, myRun.tSpike, my.nodeIdx[1], my.nodeIdx[9]), vUn = M.velocity(un, unRun.tSpike, 20, un.n - 20);
        const top = makeBenchAxon(2.1, true), bot = makeBenchAxon(-2.1, false);
        benchLabel('With myelin', V3(-12, 3.1, 0)); benchLabel('Without myelin', V3(-12, -1.1, 0));
        return { my, myRun, un, unRun, tMy, tUn, vMy, vUn, top, bot, pTop: makePlayer(my, myRun, top), pBot: makePlayer(un, unRun, bot), t: -1 };
      },
      controls(b) {
        el.appendChild(row(btn('Fire both', () => this.fire(), true)));
        this.out = readout(); el.appendChild(this.out);
        this.out.innerHTML = 'Press <b>Fire both</b> to start the race.';
        setMath('race', `Myelinated: ${b.vMy.toFixed(0)} m/s, arrives after ${b.tMy.toFixed(2)} ms. Unmyelinated: ${b.vUn.toFixed(1)} m/s, arrives after ${b.tUn.toFixed(2)} ms. Ratio ≈ ${(b.tUn / b.tMy).toFixed(0)}×.`);
      },
      fire() { const b = built.race; b.t = 0; this.out.innerHTML = 'Racing…'; },
      update(dt) {
        const b = built.race; if (b.t < 0) { b.pTop(0); b.pBot(0); return; }
        // 4.6 ms of model time over 14 s
        b.t += dt * 4.6 / 14;
        const t = Math.min(b.t, 5.6);   // the bare axon arrives at about 5.1 ms (same Ri as the myelinated one)
        b.pTop(Math.min(t, b.myRun.times[b.myRun.times.length - 1])); b.pBot(Math.min(t, b.unRun.times[b.unRun.times.length - 1]));
        const myDone = t >= b.tMy, unDone = t >= b.tUn;
        const msg = (myDone ? '<b>With myelin:</b> arrived.' : '<b>With myelin:</b> on its way…') + '<br>' +
          (unDone ? `<b>Without myelin:</b> arrived, taking ${fmtX(b.tUn / b.tMy)} as long.<br>The wrap lets the spike skip ahead instead of rebuilding itself at every point.` : '<b>Without myelin:</b> still on its way…');
        if (this.out.innerHTML !== msg) this.out.innerHTML = msg;
      }
    };

    // ---------------------------------------------------------------- 16 refractory
    S.refract = {
      view: 'membrane', tagType: 'na',
      build() { return { cell: LiveCell(), gap: 10, strong: false }; },
      controls(b) {
        el.appendChild(segCtl('Wait between pushes', [[5, 'Short'], [10, 'Medium'], [20, 'Long']], b.gap, v => b.gap = v));
        el.appendChild(segCtl('Second push', [[false, 'Same'], [true, 'Stronger']], b.strong, v => b.strong = v));
        el.appendChild(row(btn('Push twice', () => this.fire(), true)));
        this.out = readout(); el.appendChild(this.out);
        this.out.innerHTML = 'Choose a wait, then press <b>Push twice</b>.';
        b.cell.reset();
      },
      fire() {
        const b = built.refract, L = b.cell;
        L.reset(); app.clearCrossings();
        L.push(0.5, 0.5, 20); L.push(0.5 + b.gap, 0.5, b.strong ? 80 : 20);
        b.second = 0.5 + b.gap; b.reported = false; b.inactAt2 = null;
        this.out.innerHTML = 'First push…';
      },
      update(dt) {
        const b = built.refract, L = b.cell;
        const dModel = L.step(dt);
        mgr.MS = L.ms();
        app.driveMembrane(dt, mgr.MS);
        if (b.second != null) {
          if (b.inactAt2 == null && L.t >= b.second) b.inactAt2 = 1 - mgr.MS.h / 0.596;
          if (!b.reported && L.t > b.second + 6) {
            b.reported = true;
            const n = L.spikes.length;
            const plugged = Math.round(Math.max(0, Math.min(1, b.inactAt2)) * 5);
            let msg = '<b>First push:</b> spike.<br><b>Second push:</b> ';
            if (n < 2) msg += `no spike. When it came, ${words(plugged)} of the five sodium channels were still plugged, and many potassium channels were still open, pulling the voltage back down.<br>So a neuron has a top speed, and signals cannot run back.`;
            else if (L.spikes[1].peak < L.spikes[0].peak - 3) msg += 'a smaller spike. Some plugs had let go, so a stronger push was just enough.';
            else msg += 'a full spike. The plugs had let go in time.';
            this.out.innerHTML = msg;
          } else if (!b.reported && L.t > b.second - 0.2 && L.t < b.second + 6) this.out.innerHTML = '<b>First push:</b> spike.<br><b>Second push:</b> …';
        }
      }
    };

    // ---------------------------------------------------------------- 17 frequency coding
    S.rate = {
      view: 'neuron', pose: () => app.POSE.overview,
      build() { return { cell: LiveCell(), strength: 0.35, pulses: [], ticks: null }; },
      controls(b) {
        el.appendChild(sliderCtl('Input strength', 0, 1, 0.01, b.strength, v => v < 0.06 ? 'too weak' : v < 0.4 ? 'gentle' : v < 0.75 ? 'strong' : 'very strong', v => { b.strength = v; }));
        el.appendChild(h('div', 'ctl-label ctl-cap', '<span>Spikes leaving the axon (each mark = one spike; its height = that spike\'s peak)</span>'));
        b.ticks = tally(); el.appendChild(b.ticks);
        this.out = readout(); el.appendChild(this.out);
        this.out.innerHTML = 'Each mark is one spike. A stronger push brings them closer together; their height changes far less.';
        b.cell.reset(); b.cell.quiet = 4.5; b.cell.slow = 1.6;
        // mark height and pulse brightness follow the spike's real peak (+40 mV → full height)
        const rel = (pk) => Math.max(0.15, Math.min(1, (pk + 65) / 105));
        b.cell.onSpike = (s) => { addTick(b.ticks, null, Math.round(22 * rel(s.peak))); b.pulses.push({ u: 0, amp: rel(s.peak) }); };
      },
      fire() { },
      update(dt) {
        const b = built.rate, L = b.cell;
        // steady input. In this squid model, 2.3–6 µA/cm² gives one spike and
        // then nothing; repetitive firing starts abruptly near 6.3 µA/cm²
        // (about 50 Hz). So "too weak" stays below that, and the slider's
        // firing range runs 6.5 → 40 µA/cm².
        L.bias = b.strength < 0.06 ? b.strength * 30 : 6.5 + (b.strength - 0.06) / 0.94 * 33.5;
        L.step(dt);
        const ms = L.ms();
        app.ui.setMeter(ms.V, -65);
        const N = app.neuron;
        // input glow on the dendrites (the steady input itself)
        for (const br of N.branches) br.mat.uniforms.uGlow.value = 0.04 + 0.22 * b.strength;
        for (const m of N.parts.ais) m.uniforms.uGlow.value = Math.max(0, (ms.V + 65) / 105) * 0.9;
        for (const m of N.parts.soma) m.uniforms.uGlow.value = 0.1 * b.strength;
        // each spike travels down the axon as an identical pulse
        const vals = b.vals || (b.vals = new Float32Array(64));
        vals.fill(0);
        for (const p of b.pulses) { p.u += dt / 2.2; for (let i = 0; i < 64; i++) { const d = (i / 63 - p.u) / 0.035; vals[i] += Math.exp(-d * d) * 1.1 * p.amp; } }
        b.pulses = b.pulses.filter(p => p.u < 1.08);
        N.setAxonGlow(vals);
        const nv = N.nodes.map(nd => { let v = 0; for (const p of b.pulses) { const d = (nd.u - p.u) / 0.03; v += Math.exp(-d * d); } return Math.min(1, v); });
        N.setNodeGlow(nv);
        let tg = 0; for (const p of b.pulses) tg += Math.exp(-Math.pow((p.u - 1.0) / 0.04, 2)); for (const m of N.parts.terminal) m.uniforms.uGlow.value = Math.min(1, tg);
        setMathOnce('rate', b.strength < 0.06 ? 'Too weak for repeated firing (below about 6.3 µA/cm²).' : `Input ${L.bias.toFixed(1)} µA/cm². Spikes so far: ${L.spikes.length}${L.spikes.length > 1 ? `, latest interval ${(L.spikes[L.spikes.length - 1].t - L.spikes[L.spikes.length - 2].t).toFixed(1)} ms (${(1000 / (L.spikes[L.spikes.length - 1].t - L.spikes[L.spikes.length - 2].t)).toFixed(0)} Hz)` : ''}. Latest peak ${L.spikes.length ? L.spikes[L.spikes.length - 1].peak.toFixed(1) + ' mV' : '—'}.`);
      },
      exit() { const N = app.neuron; for (const br of N.branches) br.mat.uniforms.uGlow.value = 0; for (const m of N.parts.soma) m.uniforms.uGlow.value = 0; }
    };

    // ---------------------------------------------------------------- 18 drugs
    S.drugs = {
      view: 'membrane',
      build() {
        // drug caps: small solid domes on channel mouths (structure color)
        const capG = new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
        const mat = ctx.fresnelSolid({ color: C.struct, rim: 1.3, power: 2, fill: 0.08 });
        const caps = [];
        for (const ch of app.membrane.channels) {
          if (ch.type === 'kleak') continue;
          const out = new THREE.Mesh(capG, mat); out.position.set(0, ch.type === 'nav' ? 1.2 : 1.2, 0); out.scale.setScalar(0.001);
          const inn = new THREE.Mesh(capG, mat); inn.rotation.x = Math.PI; inn.position.set(0, -1.12, 0); inn.scale.setScalar(0.001);
          ch.group.add(out); ch.group.add(inn);
          caps.push({ ch, out, inn, so: 0, si: 0 });
        }
        return { cell: LiveCell(), drug: 'none', caps, mat };
      },
      setDrug(d) {
        const b = built.drugs; b.drug = d;
        b.cell.reset(null, (c) => {
          if (d === 'ttx') c.fTTX = 1;
          if (d === 'tea') c.fTEA = 0.75;   // 0.9 self-fires with the holding current (spikes every ~95 ms)
          if (d === 'lido') c.lido = 0.3;
        });
        b.cell.bias = d === 'tea' ? -4.4 * 0.75 : 0;   // holding current keeps rest at −65 mV under TEA
        if (d === 'tea') { const I = new Float64Array([b.cell.bias]); for (let k = 0; k < 4000; k++) b.cell.c.step(0.02, I); }
        if (this.out) this.out.innerHTML = { none: 'No drug. Try a push.', ttx: 'TTX caps every sodium channel from outside. Try a push.', tea: 'TEA blocks most potassium channels. Try a push.', lido: 'Lidocaine is in the cell. Compare fast and slow pushes.' }[d];
        if (b.ticks) b.ticks.innerHTML = '';
      },
      controls(b) {
        el.appendChild(segCtl('Drug', [['none', 'None'], ['ttx', 'TTX'], ['tea', 'TEA'], ['lido', 'Lidocaine']], b.drug, v => this.setDrug(v)));
        el.appendChild(joined(btn('Push once', () => this.train(1, 0), true), btn('6 fast pushes', () => this.train(6, 25)), btn('6 slow pushes', () => this.train(6, 150))));
        el.appendChild(h('div', 'ctl-label ctl-cap', '<span>Spike sizes (each mark = one push)</span>'));
        b.ticks = tally(); el.appendChild(b.ticks);
        this.out = readout(); el.appendChild(this.out);
        this.setDrug(b.drug);
      },
      train(n, iv) {
        const b = built.drugs, L = b.cell; app.clearCrossings();
        b.ticks.innerHTML = ''; b.nPush = n; b.pushT = [];
        for (let k = 0; k < n; k++) { L.push(0.5 + k * iv, 0.5, 20); b.pushT.push(L.t + 0.5 + k * iv); }
        b.marked = 0; b.lastSpikes = L.spikes.length;
      },
      fire() { this.train(1, 0); },
      update(dt) {
        const b = built.drugs, L = b.cell;
        const dModel = L.step(dt);
        mgr.MS = L.ms();
        app.driveMembrane(dt, mgr.MS);
        // one mark per push, sized by the spike it produced (or a dot if none)
        if (b.pushT) while (b.marked < b.pushT.length && L.t > b.pushT[b.marked] + 8) {
          const s = L.spikes.find(s => s.t >= b.pushT[b.marked] && s.t < b.pushT[b.marked] + 8);
          const k = h('span', 'tick'); const hgt = s ? Math.max(0.2, Math.min(1, (s.peak + 65) / 105)) : 0.08;
          k.style.height = (hgt * 22) + 'px'; if (s && b.drug === 'tea') k.style.width = '6px';
          b.ticks.appendChild(k); b.marked++;
          if (b.marked === b.pushT.length) this.out.innerHTML = this.summary(b);
        }
        // caps: TTX outside Na, TEA inside K (squid), lidocaine inside Na (∝ bound fraction)
        const D = L.c.D[0];
        let navK = 0;
        for (const c of b.caps) {
          let go = 0, gi = 0;
          if (c.ch.type === 'nav') { if (b.drug === 'ttx') go = 1; if (b.drug === 'lido') { gi = (navK + 0.5) / 5 < D ? 1 : 0; /* caps = bound fraction, no visual gain */ } navK++; }
          if (c.ch.type === 'kv' && b.drug === 'tea') gi = 1;
          c.so += (go - c.so) * Math.min(1, dt * 3); c.si += (gi - c.si) * Math.min(1, dt * 3);
          c.out.scale.setScalar(Math.max(0.001, c.so)); c.inn.scale.setScalar(Math.max(0.001, c.si));
          c.ch.blocked = go || gi;          // a capped pore lets nothing through
        }
        b.mat.uniforms.uFade.value = app.membrane.fade;
      },
      summary(b) {
        const L = b.cell, sp = L.spikes.filter(s => s.t >= b.pushT[0] - 0.1);
        if (b.drug === 'ttx') return '<b>No spike.</b> With the pores capped, sodium cannot get in, so the inside never turns positive.';
        if (b.drug === 'tea') return sp.length ? '<b>A wide spike.</b> With most potassium channels blocked, K⁺ leaves slowly, so the inside stays positive for longer.' : 'No spike this time.';
        if (b.drug === 'lido') {
          if (b.nPush === 1) return sp.length ? 'One push works almost normally: a quiet nerve is barely blocked.' : 'No spike.';
          const fails = b.nPush - sp.length;
          return b.pushT[1] - b.pushT[0] < 50 ? `<b>Fast pushes:</b> ${words(sp.length)} of six fired. Each opening lets more drug in, and it has no time to leave.` : `<b>Slow pushes:</b> ${words(sp.length)} of six fired${fails ? '' : ', a little smaller each time'}. Between pushes, the drug has time to leave.`;
        }
        return sp.length ? 'A normal spike.' : 'No spike.';
      },
      exit() { const b = built.drugs; for (const c of b.caps) { c.ch.group.remove(c.out); c.ch.group.remove(c.inn); c.ch.blocked = 0; } delete built.drugs; }
    };

    // ---------------------------------------------------------------- 19 multiple sclerosis
    S.ms = {
      view: 'bench', pose: () => benchPose(13.5, 4),
      build() { return { damage: 'moderate', temp: 37, ap: false, axon: null, t: -1 }; },
      wraps: { none: 150, mild: 20, moderate: 8, severe: 3 },
      rebuild() {
        const b = built.ms; if (!b) return;   // a pending slider rebuild can fire after exit
        b.tm = null;
        const w = this.wraps[b.damage];
        const dmg = b.damage === 'none' ? {} : { 4: w, 5: w, 6: w };
        if (b.axon) b.axon.dispose();
        b.axon = makeBenchAxon(0, true, b.damage === 'none' ? null : new Set([4, 5, 6]));
        b.cable = M.myelinated({ nInternodes: 10, T: b.temp - 8, damage: dmg });
        b.cable.f4AP = b.ap ? 0.5 : 0;   // partial block (half the Kv1 channels): the smallest that rescues
        b.run = M.runCable(b.cable, { dt: 0.001, tEnd: 2.4, rec: 0.004, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
        b.player = makePlayer(b.cable, b.run, b.axon);
        const ni = b.cable.nodeIdx; b.arrive = b.run.tSpike[ni[ni.length - 1]];
        const firstFail = ni.findIndex(j => isNaN(b.run.tSpike[j]));
        b.failAt = firstFail;
        const healthy = M.myelinated({ nInternodes: 10, T: b.temp - 8 }); const hr = M.runCable(healthy, { dt: 0.001, tEnd: 2.4, rec: 0.01, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
        b.arriveHealthy = hr.tSpike[healthy.nodeIdx[healthy.nodeIdx.length - 1]];
        b.t = -1;
        setMath('ms', isNaN(b.arrive) ? `Blocked at node ${firstFail} (model temperature ${(b.temp - 8).toFixed(1)} °C).` : `Arrival ${b.arrive.toFixed(2)} ms vs ${b.arriveHealthy.toFixed(2)} ms healthy (model temperature ${(b.temp - 8).toFixed(1)} °C).`);
        if (this.out) this.out.innerHTML = 'Press <b>Send a signal</b>.';
      },
      controls(b) {
        el.appendChild(segCtl('Myelin damage (3 stretches)', [['none', 'None'], ['mild', 'Mild'], ['moderate', 'Moderate'], ['severe', 'Severe']], b.damage, v => { b.damage = v; this.rebuild(); }));
        el.appendChild(sliderCtl('Warmth (scaled: model runs 8 °C cooler)', 36, 40, 0.5, b.temp, v => v.toFixed(1) + ' °C', v => { b.temp = v; clearTimeout(b.tm); b.tm = setTimeout(() => this.rebuild(), 120); }));
        el.appendChild(segCtl('4-AP (potassium channel blocker)', [[false, 'Off'], [true, 'On']], b.ap, v => { b.ap = v; this.rebuild(); }));
        el.appendChild(row(btn('Send a signal', () => this.fire(), true)));
        this.out = readout(); el.appendChild(this.out);
        this.rebuild();
      },
      fire() { built.ms.t = 0; this.out.innerHTML = 'Travelling…'; },
      update(dt) {
        const b = built.ms; if (!b.player) return;
        if (b.t < 0) { b.player(0); return; }
        b.t += dt * 1.4 / 9;
        b.player(Math.min(b.t, 2.3));
        if (b.t > (isNaN(b.arrive) ? 1.3 : b.arrive + 0.05) && !b.said) { }
        const done = isNaN(b.arrive) ? b.t > 1.3 : b.t > b.arrive;
        if (done) {
          const slow = !isNaN(b.arrive) ? b.arrive / b.arriveHealthy : 0;
          const msg = isNaN(b.arrive) ? '<b>Blocked.</b> The signal died at the damaged stretch: the node before the damage failed to bring the next node to threshold.<br>This is why MS symptoms come and go with heat.' :
            (b.damage === 'none' ? '<b>Arrived</b> at full speed.' : slow > 1.25 ? `<b>Arrived, but late</b>: it took ${fmtX(slow)} as long as a healthy fiber.` : '<b>Arrived</b>, only slightly late.');
          if (this.out.innerHTML !== msg) this.out.innerHTML = msg;
        }
      },
      exit() { const b = built.ms; if (b) { clearTimeout(b.tm); b.tm = null; if (b.axon) b.axon.dispose(); } delete built.ms; }
    };

    // ---------------------------------------------------------------- 20 dendrite integration
    S.dendrite = {
      view: 'neuron', pose: () => app.POSE.dendrites,
      build() {
        const N = app.neuron;
        const inp = N.inputs[1];                                     // a distal input
        const path = inp.branch.path;                                // tip → soma branches
        // inhibitory synapse: halfway along the path
        const sMid = inp.branch.sEnd * 0.5;
        let midPos = null;
        for (const br of path) { const a = br.mesh.geometry.attributes.aS.array; if (a[0] <= sMid && a[a.length - 1] >= sMid) { const pos = br.mesh.geometry.attributes.position; for (let i = 0; i < a.length; i += 10) if (a[i] >= sMid) { midPos = V3(pos.getX(i), pos.getY(i), pos.getZ(i)); break; } } }
        const ring = ctx.line(ctx.circlePts(0.22, 32, V3(1, 0, 0), V3(0, 1, 0), midPos || V3()), { color: C.struct, width: 1.6, opacity: 0.0 });
        N.group.add(ring);
        N.manualPulses = true;
        return { cell: null, inp, path, ring, sEnd: inp.branch.sEnd, flash: 0, mode: null, t: 0, events: [] };
      },
      controls(b) {
        const r = row(btn('Two inputs, together', () => this.run('together'), true), btn('Two inputs, far apart', () => this.run('apart')),
          btn('One input', () => this.run('one')), btn('Inhibition alone', () => this.run('inhibOnly')), btn('Two together + inhibition', () => this.run('inhib')));
        r.classList.add('ctl-compact'); el.appendChild(r);
        this.out = readout(); el.appendChild(this.out);
        this.out.innerHTML = 'Choose an experiment.';
        b.cell = M.dendriteChain();
      },
      run(mode) {
        const b = built.dendrite; b.cell = M.dendriteChain(); b.t = 0; b.mode = mode; b.fired = false; b.minS = 0; b.maxS = -100;
        const E = b.cell.gEunit, Ig = b.cell.gIunit;
        const ev = { one: [[2, 'E', 2]], together: [[2, 'E', 2], [3, 'E', 3]], apart: [[2, 'E', 2], [17, 'E', 3]], inhib: [[1.5, 'I', 16], [2, 'E', 2], [3, 'E', 3]], inhibOnly: [[2, 'I', 16]] }[mode];
        b.events = ev.map(e => ({ t: e[0], type: e[1], j: e[2], done: false }));
        b.E = E; b.Ig = Ig;
        this.out.innerHTML = '…';
      },
      fire() { this.run('together'); },
      update(dt) {
        const b = built.dendrite, N = app.neuron;
        if (b.mode && b.t < 45) {
          // model time: 45 ms over 12 s
          const dModel = dt * 45 / 12, sub = Math.max(1, Math.round(dModel / 0.01));
          const I = new Float64Array(b.cell.n);
          for (let k = 0; k < sub; k++) {
            for (const e of b.events) if (!e.done && b.t >= e.t) { e.done = true; if (e.type === 'E') { b.cell.gE[e.j] += b.E; N.inputs[1].flash = 1; } else { b.cell.gI[e.j] += b.Ig; b.flash = 1; } }
            b.cell.step(0.01, I); b.t += 0.01;
            if (b.cell.V[b.cell.aisIdx] > 0) b.fired = true;
            b.maxS = Math.max(b.maxS, b.cell.V[b.cell.somaIdx]);
          }
          if (b.t >= 45) this.out.innerHTML = this.summary(b);
        }
        // draw: dendrite path glow from the cable's voltages (4 bumps), soma/AIS from V
        const c = b.cell;
        for (const br of N.branches) for (const v of br.mat.uniforms.uPulse.value) v.set(0, 0, 1, 0);
        if (c) {
          const samples = [2, 8, 14, 20];
          b.path.forEach(br => {
            samples.forEach((j, k) => {
              const s = b.sEnd * (1 - (j + 0.5) / 24);
              const a = Math.max(0, (c.V[j] + 65) / 40);
              br.mat.uniforms.uPulse.value[k].set(s, a * 1.8, b.sEnd / 6, 0);
            });
          });
          for (const m of N.parts.soma) m.uniforms.uGlow.value = Math.max(0, (c.V[c.somaIdx] + 65) / 60) * 0.8;
          for (const m of N.parts.ais) m.uniforms.uGlow.value = Math.max(0, (c.V[c.aisIdx] + 65) / 105) * 1.2;
          app.ui.setMeter(c.V[c.somaIdx], -65);
        }
        b.flash = Math.max(0, b.flash - dt * 0.8);
        b.ring.material.opacity = 0.25 + 0.75 * b.flash;
        b.ring.material.linewidth = 1.6 + 2 * b.flash;
        N.inputs[1].flash = Math.max(N.inputs[1].flash || 0, 0);
      },
      summary(b) {
        const rise = (b.maxS + 65).toFixed(1);
        setMath('dendrite', `This run: soma peaked at ${b.maxS.toFixed(1)} mV (${rise} mV above rest); ${b.fired ? 'the AIS fired' : 'no spike'}.`);
        return {
          one: '<b>No spike.</b> One burst fades on its way and falls short of threshold.',
          together: '<b>Fired!</b> Two bursts close together overlap and add up.<br>This is how a neuron counts its inputs.',
          apart: '<b>No spike.</b> The first burst had faded before the second arrived.',
          inhib: '<b>No spike.</b> The inhibitory input opened a leak on the path that drained the excitation.',
          inhibOnly: '<b>Almost no change.</b> On its own, the inhibition barely moves the voltage: its effect only shows when excitation tries to pass.'
        }[b.mode];
      },
      exit() { const b = built.dendrite; app.neuron.manualPulses = false; if (b) { app.neuron.group.remove(b.ring); for (const br of app.neuron.branches) for (const v of br.mat.uniforms.uPulse.value) v.set(0, 0, 1, 0); } delete built.dendrite; }
    };

    // ---------------------------------------------------------------- 21 hyperkalemia
    S.kplus = {
      view: 'membrane', tagType: 'k',
      build() { return { cell: LiveCell(), mult: 1 }; },
      // run a copy of the patch with no push: does it settle, or fire on its own?
      probe(params) {
        const c = M.single(params), I = new Float64Array(1); let n = 0, up = false, pk = -100;
        for (let t = 0; t < 600; t += 0.01) {
          c.step(0.01, I); const v = c.V[0];
          if (!up && v > 0) { up = true; pk = v; }
          if (up) { pk = Math.max(pk, v); if (v < -30) { up = false; if (t > 200) n++; } }
        }
        return { rate: n / 0.4, peak: pk, V: c.V[0], h: c.h[0] };
      },
      setK(mult) {
        const b = built.kplus; b.mult = mult;
        const EK = -77 + M.rtf(6.3) * Math.log(mult);
        const EL = -54.387 + 0.3 * (EK + 77);
        b.cell.reset({ EK, EL }); b.cell.quiet = 8;
        b.cell.spikes = []; b.spont = 0; b.pushAt = null; b.reported = false;
        app.ions.setSpares('k', 1, Math.round((mult - 1) * 4));
        const pr = b.probe = this.probe({ EK, EL });
        const state = pr.rate > 0 ? `No stable rest: with no push the patch fires on its own at about ${Math.round(pr.rate / 5) * 5} Hz (spike peaks about ${pr.peak > 0 ? '+' : ''}${pr.peak.toFixed(0)} mV).` :
          `Resting voltage ≈ ${pr.V.toFixed(1)} mV; h at rest = ${pr.h.toFixed(2)} (normal 0.60).`;
        setMath('kplus', `Outside K⁺ ×${mult} (${5 * mult} mM in blood terms): E<sub>K</sub> = ${EK.toFixed(1)} mV (normal −77 mV). ${state}`);
        if (this.out) this.out.innerHTML = { 1: 'Normal potassium. Try a push.', 1.5: 'A little more potassium outside. Watch first, then push.', 2: 'More potassium still. Watch first, then push.', 3: 'A lot more potassium. Try a push.', 4: 'Even more potassium. Try a push.' }[mult];
      },
      controls(b) {
        const k = segCtl('Potassium outside the cell (mM)', [[1, '5'], [1.5, '7.5'], [2, '10'], [3, '15'], [4, '20']], b.mult, v => this.setK(v));
        k.appendChild(btn('Push', () => this.fire(), true)); el.appendChild(k);
        this.out = readout(); el.appendChild(this.out);
        this.setK(b.mult);
      },
      fire() { const b = built.kplus; b.pushAt = b.cell.t + 0.5; b.cell.push(0.5, 0.5, 20); b.nBefore = b.cell.spikes.length; b.reported = false; this.out.innerHTML = 'Pushing…'; },
      update(dt) {
        const b = built.kplus, L = b.cell;
        const dModel = L.step(dt);
        mgr.MS = L.ms();
        app.driveMembrane(dt, mgr.MS);
        const own = b.probe && b.probe.rate > 0;   // this level fires with no push (model probe)
        if (b.pushAt != null && !b.reported && L.t > b.pushAt + 8) {
          b.reported = true;
          const got = L.spikes.filter(s => s.t >= b.pushAt - 0.2 && s.t < b.pushAt + 8);
          const big = got.some(s => s.peak > 25);
          // a cell that fires on its own is judged by its own spikes: a push can land while it recovers
          this.out.innerHTML = own ? (b.probe.peak > 25 ? '<b>The cell keeps firing on its own</b>, push or no push: it is twitchy.' :
              '<b>Only small spikes</b>, push or no push. The inside never settles, and many sodium channels stay plugged.') :
            got.length === 0 ? '<b>No spike.</b> The inside is held less negative, so most sodium channels stay plugged: there are too few left to fire.<br>This is why high blood potassium is dangerous for the heart.' :
            big ? '<b>A normal spike.</b>' : '<b>Only a weak, small spike.</b> Many sodium channels are already plugged at rest.';
        }
        if (own && b.pushAt == null && L.spikes.length && this.out.innerHTML.indexOf('own') < 0) {
          this.out.innerHTML = b.probe.peak > 25 ? 'It is firing <b>on its own</b>: the inside sits less negative, closer to threshold.' :
            'It fires <b>small spikes on its own</b>: the inside never settles, and many sodium channels stay plugged, so no spike is full size.';
        }
      },
      exit() { app.ions.setSpares('k', 1, 0); delete built.kplus; }
    };

    // ---------------------------------------------------------------- 22 energy
    S.energy = {
      view: 'bench', pose: () => benchPose(13.5, 5),
      build() {
        const my = M.myelinated({ nInternodes: 10, T: 18.5 });
        const myRun = M.runCable(my, { dt: 0.002, tEnd: 1.2, rec: 0.004, injDur: 0.05, injAmp: 0.02, injAt: 0.05 });
        const atpMy = my.atp(1);   // skip the stimulated first compartment
        const un = M.unmyelinated({ diam_um: 10, length_um: my.x_um[my.n - 1] + 0.5, dx_um: 50, T: 18.5 });
        const unRun = M.runCable(un, { dt: 0.01, tEnd: 6, rec: 0.02, injDur: 0.3, injAmp: 40 * un.area[0] * 1000, injAt: 0.05 });
        const atpUn = un.atp(1);
        const top = makeBenchAxon(2.1, true), bot = makeBenchAxon(-2.1, false);
        benchLabel('With myelin', V3(-12, 3.1, 0)); benchLabel('Without myelin', V3(-12, -1.1, 0));
        return { my, myRun, un, unRun, atpMy, atpUn, pTop: makePlayer(my, myRun, top), pBot: makePlayer(un, unRun, bot), t: -1, tMy: myRun.tSpike[my.nodeIdx[10]], tUn: unRun.tSpike[un.n - 1] };
      },
      controls(b) {
        el.appendChild(row(btn('Send one spike down each', () => this.fire(), true)));
        el.appendChild(h('div', 'ctl-label', '<span>Fuel (ATP) needed to pump the Na⁺ back out</span>'));
        const bars = h('div', 'bars');
        bars.innerHTML = '<div class="barrow"><span>With myelin</span><div class="bar"><i id="barMy"></i></div></div><div class="barrow"><span>Without myelin</span><div class="bar"><i id="barUn"></i></div></div>';
        el.appendChild(bars);
        this.out = readout(); el.appendChild(this.out);
        this.out.innerHTML = 'Press the button to send a spike down both axons.';
        const per = (x) => (x / 10).toExponential(1).replace('e+', ' × 10^');
        setMath('energy', `With myelin: about ${per(b.atpMy)} ATP per mm. Without: about ${per(b.atpUn)} ATP per mm. Ratio ≈ ${(b.atpUn / b.atpMy).toFixed(0)}×.`);
      },
      fire() { built.energy.t = 0; this.out.innerHTML = 'Counting…'; },
      update(dt) {
        const b = built.energy; if (b.t < 0) { b.pTop(0); b.pBot(0); return; }
        b.t += dt * 5.6 / 14; const t = b.t;
        b.pTop(Math.min(t, 1.15)); b.pBot(Math.min(t, 5.9));
        // fuel bars fill as each spike covers its length (relative to the bigger bill)
        const fMy = Math.min(1, t / b.tMy) * b.atpMy / b.atpUn, fUn = Math.min(1, t / b.tUn);
        const bm = document.getElementById('barMy'), bu = document.getElementById('barUn');
        if (bm) bm.style.width = (Math.max(0.006, fMy) * 100) + '%';
        if (bu) bu.style.width = (fUn * 100) + '%';
        if (t > b.tUn) { const msg = `Same distance, same spike: without myelin it costs <b>${fmtX(b.atpUn / b.atpMy)} as much fuel</b>, because sodium enters all along the axon instead of only at the nodes (in this squid-type model; real savings are smaller, see the Math note).`; if (this.out.innerHTML !== msg) this.out.innerHTML = msg; }
      }
    };

    // ---------------------------------------------------------------- 23 random channels
    S.noise = {
      view: 'membrane', tagType: 'na',
      build() { return { cell: LiveCell(), many: true, fired: 0, tries: 0 }; },
      setN(many) {
        const b = built.noise; b.many = many;
        b.cell.reset(null, (c) => { NF.model.enableStochastic(c, many ? 30000 : 3000, many ? 9000 : 900); });
        b.cell.quiet = 6; b.fired = 0; b.tries = 0;
        if (b.ticks) b.ticks.innerHTML = '';
        if (this.out) this.out.innerHTML = many ? 'Press <b>Same push</b> a few times.' : 'With only a few channels the noise is large. Watch: it may fire with no push at all.';
        b.cell.onSpike = (s) => { const pushed = b.pushAt != null && s.t > b.pushAt - 0.2 && s.t < b.pushAt + 6; if (!pushed) { addTick(b.ticks, 'spont'); } };
      },
      controls(b) {
        el.appendChild(segCtl('Number of channels', [[true, 'Many'], [false, 'Few']], b.many, v => this.setN(v)));
        el.appendChild(row(btn('Same push', () => this.fire(), true)));
        el.appendChild(h('div', 'ctl-label', '<span>Results (tall = fired, low = did not)</span>'));
        b.ticks = tally(); el.appendChild(b.ticks);
        this.out = readout(); el.appendChild(this.out);
        this.setN(true);
      },
      fire() { const b = built.noise; if (b.pushAt != null && b.cell.t < b.pushAt + 8) return; b.pushAt = b.cell.t + 0.5; b.cell.push(0.5, 1, 6.9); b.judged = false; },   // 6.9 µA/cm² for 1 ms fires about half the time (tests/model.test.js)
      update(dt) {
        const b = built.noise, L = b.cell;
        const dModel = L.step(dt);
        mgr.MS = L.ms();
        app.driveMembrane(dt, mgr.MS);
        if (b.pushAt != null && !b.judged && L.t > b.pushAt + 6) {
          b.judged = true; b.tries++;
          const ok = L.spikes.some(s => s.t > b.pushAt - 0.2 && s.t < b.pushAt + 6);
          if (ok) b.fired++;
          addTick(b.ticks, ok ? '' : 'miss');
          this.out.innerHTML = `Same push, ${words(b.tries)} ${b.tries === 1 ? 'try' : 'tries'}: fired <b>${words(b.fired)}</b> ${b.fired === 1 ? 'time' : 'times'}. Which channels happen to open first decides it.<br>Many channels make a neuron reliable; few channels make it jumpy.`;
        }
      }
    };

    // ======================================================================== manager
    function benchPose(halfW, halfH) {
      const W = window.innerWidth, Hh = window.innerHeight;
      const visW = Math.max(400, W - (ui.isCollapsed() || ui.isPresenter() ? 0 : 376));
      const tv = Math.tan(ctx.camera.fov * Math.PI / 360), th = tv * visW / Hh;
      const dist = Math.max(halfW / th, halfH / tv);
      return { target: root.position.clone(), dir: V3(0, 0.16, 1).normalize(), dist: dist * 0.94, minD: dist * 0.35, maxD: dist * 1.5 };
    }
    let mathTpl = null, mathLast = '';
    function setMath(id, text) {
      const t = NF.TEXT.scn[id].math;
      const copy = { title: t.title, note: t.note, sections: t.sections.map(s => Object.assign({}, s, { p: (s.p || '').replace(/\{\{\w+\}\}/, text) })) };
      ui.setMath(copy); mathLast = text;
    }
    let mathT = 0;
    function setMathOnce(id, text) { mathT += 1; if (mathT % 20 === 0 && text !== mathLast) setMath(id, text); }

    mgr.enter = function (id) {
      if (mgr.active) mgr.exit(true);
      const sc = S[id]; if (!sc) return;
      mgr.active = id;
      const T = NF.TEXT.scn[id];
      ui.enterExplore(T.title);
      ui.setNarration(T.title, T.body);
      setMath(id, '—');
      ui.setScale(T.scale || NF.TEXT.scaleExplore); ui.setClock('');
      ui.showEnd(false); ui.setHold(0); ui.meterWord(null);
      ui.setEyebrow('Explore');
      el = ui.scenarioControls; el.innerHTML = '';
      app.ions.resetAll(); app.ions.clearTags(); app.resetPump(); app.clearCrossings();
      app.ions.keepInside.na = false;
      app.clearPartTags();   // scenarios fire many spikes: arrivals drift away instead of piling up
      app.neuron.clearPulses();
      mgr.usesMembrane = sc.view === 'membrane';
      mgr.usesNeuron = sc.view === 'neuron';
      root.visible = sc.view === 'bench';
      ui.showMeter(sc.view === 'membrane' || id === 'rate' || id === 'dendrite');
      mgr.MS = null;
      built[id] = sc.build();
      sc.controls(built[id]);
      // camera
      const pose = sc.view === 'membrane' ? app.POSE.membrane : sc.pose();
      const d = NF.settings.reduceMotion ? 0.8 : (sc.view === 'membrane' ? 3.6 : 2.4);
      app.ctx.rig.flyTo(pose, d);
      // the membrane look for these scenarios: everything readable
      Object.assign(app.memGoal, { nav: 1, kv: 1, kleak: 0.6, pump: 0.5, bilayer: 0.85, charge: 1 });
      app.ions.typeDim.na = 1; app.ions.typeDim.k = 1;
      app.neuron.setAxonGlow(new Float32Array(4)); app.neuron.setNodeGlow([]);
      for (const m of app.neuron.parts.terminal) m.uniforms.uGlow.value = 0;
      for (const m of app.neuron.parts.ais) m.uniforms.uGlow.value = 0;
    };
    mgr.exit = function (switching) {
      const id = mgr.active; if (!id) return;
      const sc = S[id];
      if (sc.exit) sc.exit();
      // dispose bench objects
      for (const o of labelObjs) { root.remove(o); o.element.remove(); }
      labelObjs.length = 0;
      for (let i = root.children.length - 1; i >= 0; i--) root.remove(root.children[i]);
      built = {};
      mgr.active = null; mgr.usesMembrane = false; mgr.usesNeuron = false; mgr.MS = null; root.visible = false;
      app.ions.keepInside.na = true;
      app.ions.setSpares('k', 1, 0);
      if (!switching) { el && (el.innerHTML = ''); }
    };
    mgr.update = function (dt) {
      const id = mgr.active; if (!id) return;
      S[id].update(dt);
      // the pump works while the cell is quiet and waits while it fires (see tour.js)
      if (mgr.usesMembrane && app.membrane.fade > 0.01) {
        if (mgr.MS && mgr.MS.V > -60) app.quietPump(dt); else app.updatePump(dt);
      }
      if (mgr.MS) app.ui.setMeter(mgr.MS.V, -65);
      // neuron look while exploring
      const nGoal = mgr.usesNeuron ? { soma: 1, ais: 1, axon: 1, myelin: 1, terminal: 1, partner: 0.3, dendrite: 1, inputs: 1 } : {};
      app.neuron.applyLook(dt || 0.016, nGoal);
    };
    mgr.fire = function () { const id = mgr.active; if (id && S[id].fire) S[id].fire(); };
    return mgr;
  }
  return { create };
})();
