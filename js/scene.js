/* =============================================================================
   SCENE: renderer, restrained bloom, camera rig, shared materials
   -----------------------------------------------------------------------------
   - Flat near-black background, no gradients.
   - Bloom is brightness-thresholded, so only bright neon lines, ions and the
     signal pulse glow. Dark fills stay below the threshold. The membrane
     close-up blooms less (a per-view setting, BLOOM below).
   - The camera rig flies smoothly between poses. Big zooms interpolate the
     distance on a log scale, so diving from the whole neuron into a
     membrane patch (about 250× closer) feels like one steady move.
   ========================================================================== */
window.NF = window.NF || {};
NF.COLORS = {
  na: '#ffb44a', k: '#38e1ff', struct: '#b9b2ff', signal: '#ffffff', ca: '#8df5b4', bg: '#05060a',
  atp: '#ff2e4d'   // neon red: the cell's fuel, used only for the ATP mark (owner's request, 2026-11-11)
};

NF.scene = (function () {
  const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // --- Fresnel rim material: the neon-outline look for solid shapes ----------
  // Bright at grazing angles (the silhouette), nearly black face-on.
  const FRES_VERT = `
    varying float vFres;
    varying vec3 vWorld;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      vec3 n = normalize(normalMatrix * normal);
      vec4 mv = viewMatrix * wp;
      vec3 v = normalize(-mv.xyz);
      vFres = 1.0 - abs(dot(n, v));
      gl_Position = projectionMatrix * mv;
    }`;
  const FRES_FRAG = `
    uniform vec3 uColor; uniform float uRim; uniform float uPower; uniform float uFill;
    uniform float uFade; uniform float uSat; uniform float uBright;
    uniform vec3 uGlowColor; uniform float uGlow;
    varying float vFres;
    void main() {
      float rim = pow(vFres, uPower);
      vec3 col = uColor * (uFill + uRim * rim);
      col += uGlowColor * uGlow * (0.25 + 0.75 * pow(vFres, 1.2));
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, uSat) * uBright;
      gl_FragColor = vec4(col * uFade, 1.0);
    }`;

  function create(canvas, labelsEl) {
    const A = NF.addons;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    // Graphics level (settings: High / Balanced). High: pixel ratio up to 2 and
    // the full bloom. Balanced: pixel ratio 1 and half the bloom strength, for
    // slow screens (same look, fewer pixels, a softer glow).
    const quality = { level: 'high', pixelRatio: Math.min(window.devicePixelRatio || 1, 2), bloomScale: 1 };
    renderer.setPixelRatio(quality.pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.NoToneMapping;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(NF.COLORS.bg);
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.01, 500);
    camera.position.set(0, 4, 34);

    const composer = new A.EffectComposer(renderer);
    composer.setPixelRatio(quality.pixelRatio);
    composer.setSize(window.innerWidth, window.innerHeight);
    composer.addPass(new A.RenderPass(scene, camera));
    const bloom = new A.UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.5, 0.22, 0.36);
    composer.addPass(bloom);
    composer.addPass(new A.OutputPass());
    // Per-view bloom. The membrane close-up has 50-odd bath ions on screen, so
    // it blooms less (and only above a higher threshold): idle ions stay
    // crisp dots and only an ion at a pore and the channel edges glow. The
    // overview, axon and synapse views keep the default.
    const BLOOM = {
      default: { strength: 0.5, radius: 0.22, threshold: 0.36 },
      membrane: { strength: 0.35, radius: 0.22, threshold: 0.46 }   // 0.46 (was 0.5): bath ions just reach a faint halo, crossing ions glow well past it
    };
    // blend from the default toward a view's setting (w = 0..1, e.g. the
    // close-up's fade, so the change rides along with the zoom)
    function setBloom(view, w) {
      const a = BLOOM.default, b = BLOOM[view] || a, k = Math.max(0, Math.min(1, w || 0));
      bloom.strength = (a.strength + (b.strength - a.strength) * k) * quality.bloomScale;
      bloom.radius = a.radius + (b.radius - a.radius) * k;
      bloom.threshold = a.threshold + (b.threshold - a.threshold) * k;
    }

    const labelRenderer = new A.CSS2DRenderer({ element: labelsEl });
    labelRenderer.setSize(window.innerWidth, window.innerHeight);

    const controls = new A.OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.5;
    controls.zoomSpeed = 0.6;
    controls.minPolarAngle = 0.35; controls.maxPolarAngle = 2.5;

    const lineMats = [];
    const ctx = { renderer, scene, camera, composer, bloom, BLOOM, setBloom, controls, labelRenderer, lineMats, quality };

    // --- materials ------------------------------------------------------------
    ctx.fresnel = function (o) {
      o = o || {};
      return new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(o.color || NF.COLORS.struct) },
          uRim: { value: o.rim != null ? o.rim : 1.0 },
          uPower: { value: o.power != null ? o.power : 2.6 },
          uFill: { value: o.fill != null ? o.fill : 0.03 },
          uFade: { value: 1 }, uSat: { value: 1 }, uBright: { value: 1 },
          uGlowColor: { value: new THREE.Color(o.glowColor || NF.COLORS.signal) },
          uGlow: { value: 0 }
        },
        vertexShader: FRES_VERT, fragmentShader: FRES_FRAG,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
        side: o.side || THREE.FrontSide
      });
    };
    // Same rim look, but opaque: a near-black body with a neon edge that hides
    // what is behind it (used for proteins in the close-ups)
    ctx.fresnelSolid = function (o) {
      const m = ctx.fresnel(o);
      m.transparent = false; m.blending = THREE.NormalBlending; m.depthWrite = true;
      return m;
    };
    // Opaque near-black body that hides what is behind it (used in close-ups)
    ctx.solidDark = function (hex) {
      return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex || '#07080e') });
    };
    // Thick screen-space line (Line2). points: flat [x,y,z,...] array
    ctx.line = function (points, o) {
      o = o || {};
      const g = new A.LineGeometry(); g.setPositions(points);
      const m = new A.LineMaterial({
        color: new THREE.Color(o.color || NF.COLORS.struct).getHex(), linewidth: o.width || 1.5,
        transparent: true, opacity: o.opacity != null ? o.opacity : 1, depthWrite: false,
        blending: o.additive === false ? THREE.NormalBlending : THREE.AdditiveBlending, dashed: false
      });
      m.resolution.set(window.innerWidth, window.innerHeight);
      lineMats.push(m);
      const l = new A.Line2(g, m); l.computeLineDistances();
      l.userData.baseColor = new THREE.Color(o.color || NF.COLORS.struct);
      l.userData.baseOpacity = m.opacity;
      return l;
    };
    // Circle points helper (in a plane given by two axes)
    ctx.circlePts = function (r, seg, axisA, axisB, center) {
      const pts = []; const c = center || new THREE.Vector3();
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2;
        const p = c.clone().addScaledVector(axisA, Math.cos(a) * r).addScaledVector(axisB, Math.sin(a) * r);
        pts.push(p.x, p.y, p.z);
      }
      return pts;
    };

    // --- camera rig ---------------------------------------------------------------
    const rig = {
      flying: null, target: new THREE.Vector3(), viewOffset: 0, viewOffsetGoal: 0, home: null,
      // pose: { target:Vector3, dir:Vector3 (unit, target → camera), dist, minD, maxD, maxTilt? }
      set(pose) {
        this.target.copy(pose.target);
        camera.position.copy(pose.target).addScaledVector(pose.dir.clone().normalize(), pose.dist);
        camera.lookAt(this.target);
        controls.target.copy(this.target);
        this.applyLimits(pose);
        this.home = pose;
      },
      applyLimits(pose) {
        controls.minDistance = pose.minD != null ? pose.minD : pose.dist * 0.6;
        controls.maxDistance = pose.maxD != null ? pose.maxD : pose.dist * 1.7;
      },
      flyTo(pose, duration, onDone) {
        const fromT = controls.target.clone();
        const fromOff = camera.position.clone().sub(fromT);
        const fromD = fromOff.length(), fromDir = fromOff.normalize();
        const toDir = pose.dir.clone().normalize();
        if (duration <= 0.01) { this.set(pose); onDone && onDone(); return; }
        controls.enabled = false;
        controls.minDistance = 0; controls.maxDistance = Infinity;
        this.flying = { fromT, fromD, fromDir, toT: pose.target.clone(), toD: pose.dist, toDir, t: 0, dur: duration, pose, onDone };
        this.home = pose;
      },
      update(dt) {
        const f = this.flying;
        if (f) {
          f.t = Math.min(1, f.t + dt / f.dur);
          const e = easeInOut(f.t);
          // distance on a log scale (steady zoom feel)
          const d = Math.exp(Math.log(f.fromD) + (Math.log(f.toD) - Math.log(f.fromD)) * e);
          // For big zooms, move the target with the zoom so the destination
          // stays steady on screen; for small moves, just ease.
          let s = e;
          const zoomRatio = Math.abs(Math.log(f.toD / f.fromD));
          if (zoomRatio > 1.2) {
            const lin = (Math.log(d) - Math.log(f.fromD)) / (Math.log(f.toD) - Math.log(f.fromD));
            const linD = (d - f.fromD) / (f.toD - f.fromD);
            s = Math.max(0, Math.min(1, 0.35 * lin + 0.65 * linD));
            // keep the target close to where the camera is looking from, so the
            // camera never sweeps sideways through the cell while it is still
            // close in: zooming out, the target only moves once the camera has
            // pulled back; zooming in, it arrives before the camera gets close
            const travel = f.fromT.distanceTo(f.toT);
            if (travel > 1e-3) {
              if (f.toD > f.fromD) s = Math.min(s, Math.max(0.6, travel / f.toD) * d / travel);
              else s = Math.max(s, 1 - Math.max(0.6, travel / f.fromD) * d / travel);
            }
          }
          const tgt = f.fromT.clone().lerp(f.toT, s);
          const dir = slerpDir(f.fromDir, f.toDir, e);
          camera.position.copy(tgt).addScaledVector(dir, d);
          camera.lookAt(tgt);
          controls.target.copy(tgt);
          if (f.t >= 1) {
            this.flying = null;
            controls.enabled = true;
            this.applyLimits(f.pose);
            f.onDone && f.onDone();
          }
        } else {
          controls.update();
          // a pose may keep the orbit inside a cone around its view direction
          // (maxTilt, radians): the synapse is drawn in one plane with additive
          // lines, so seen edge-on they pile up into a white glare (bughunter B7)
          const h = this.home;
          if (h && h.maxTilt) {
            _q2.copy(camera.position).sub(controls.target);
            const len = _q2.length(); _q2.divideScalar(len || 1);
            _q3.copy(h.dir).normalize();
            const ang = Math.acos(Math.max(-1, Math.min(1, _q2.dot(_q3))));
            if (ang > h.maxTilt) {
              camera.position.copy(controls.target).addScaledVector(slerpDir(_q3, _q2, h.maxTilt / ang), len);
              camera.lookAt(controls.target);
            }
          }
        }
        // keep near/far sensible across the big change in scale
        const dist = camera.position.distanceTo(controls.target);
        const near = Math.max(0.0002, dist * 0.02), far = Math.max(60, dist * 40);
        if (Math.abs(camera.near - near) / near > 0.05 || camera.far !== far) { camera.near = near; camera.far = far; camera.updateProjectionMatrix(); }
        // shift the picture centre away from the narration panel
        this.viewOffset += (this.viewOffsetGoal - this.viewOffset) * Math.min(1, dt * 4);
        const W = window.innerWidth, H = window.innerHeight;
        if (Math.abs(this.viewOffset) > 0.5) camera.setViewOffset(W, H, -this.viewOffset, 0, W, H);
        else camera.clearViewOffset();
      },
      reset(duration) { if (this.home) this.flyTo(this.home, duration == null ? 1.4 : duration); }
    };
    const _q1 = new THREE.Vector3(), _q2 = new THREE.Vector3(), _q3 = new THREE.Vector3();
    function slerpDir(a, b, t) {
      const dot = Math.max(-1, Math.min(1, a.dot(b)));
      const ang = Math.acos(dot);
      if (ang < 1e-4) return a.clone();
      const s = Math.sin(ang);
      return a.clone().multiplyScalar(Math.sin((1 - t) * ang) / s).add(_q1.copy(b).multiplyScalar(Math.sin(t * ang) / s)).normalize();
    }
    ctx.rig = rig;

    // --- resize --------------------------------------------------------------------
    ctx.resize = function () {
      const W = window.innerWidth, H = window.innerHeight;
      renderer.setSize(W, H, false);
      composer.setSize(W, H);
      bloom.setSize(W / 2, H / 2);
      labelRenderer.setSize(W, H);
      camera.aspect = W / H; camera.updateProjectionMatrix();
      for (const m of lineMats) m.resolution.set(W, H);
    };
    window.addEventListener('resize', ctx.resize);
    // pixel ratio for the renderer and the bloom chain (resize keeps it)
    ctx.setPixelRatio = function (r) {
      quality.pixelRatio = r;
      renderer.setPixelRatio(r); composer.setPixelRatio(r);
      ctx.resize();
    };
    // 'high' | 'balanced'
    ctx.setGraphics = function (level) {
      quality.level = level === 'balanced' ? 'balanced' : 'high';
      quality.bloomScale = quality.level === 'balanced' ? 0.5 : 1;
      ctx.setPixelRatio(quality.level === 'balanced' ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    };

    ctx.render = function () {
      composer.render();
      labelRenderer.render(scene, camera);
    };
    return ctx;
  }
  return { create, easeInOut };
})();
