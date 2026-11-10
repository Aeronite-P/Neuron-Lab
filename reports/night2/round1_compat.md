# Round 1: Compatibility audit

Auditor: compatibility. Read-only; nothing in the app was changed. Scripts and screenshots are in `screenshots/night2/compat/` (engines.js, offline.js, perf.js, perf2.js, tablet.js, orbit.js, proj.js, leak.js, fps_other.js, wk_tablet.js).

Test machine: Apple M-series Mac (Chrome reports "ANGLE Metal Renderer: Apple M5 Pro"), headless, all runs over `file://`, no HTTP server. Engines: Chrome (system, `--use-angle=metal`), Playwright WebKit 2083 and Playwright Firefox 131 (build 1465).

Setup note: `npx playwright@1.48.2 install firefox` removed the pre-existing `webkit-2083` cache folder (Playwright garbage-collects browsers it does not know about), and its extraction step hung at ~700 KB twice for both Firefox and WebKit. I killed it and unzipped the downloaded zips by hand into `~/Library/Caches/ms-playwright/{firefox-1465,webkit-2083}` plus the `INSTALLATION_COMPLETE` marker. Both now work. No global install, no sudo, no Homebrew. No leftover processes.

## Summary table

| Engine / condition | Starts? | Console | fps | Verdict |
|---|---|---|---|---|
| Chrome, file://, 1440x900 | yes | clean | 60 | OK (control) |
| WebKit, file:// | yes (import map + CDN modules load fine) | clean (0 errors, 0 warnings) | 60 (rAF, 4 s sample, 5 views) | OK. Bloom renders, Inter loads, reduced-motion honoured |
| Firefox, file:// | yes | 1 warning: three.js program log "Output of vertex shader ... not read by fragment shader" (harmless) | 120 (headless ran at the display's 120 Hz) | OK. Looks identical to Chrome |
| Chrome, CDN blocked (offline) | NO | `net::ERR_FAILED` x 12, nothing app-level | n/a | BROKEN: "Loading the neuron..." forever, no message |
| Chrome DPR1 / DPR2, CPU throttle 1x and 4x | yes | clean | 60 in all 20 combos (stages 4, 9, 10, race, noise) | OK on this GPU; the CPU is not the bottleneck |
| Chrome, software GL (SwiftShader) as weak-GPU proxy | yes | clean | DPR1: 15 to 26. DPR2 + 4x CPU: 6 to 8 | Slow and the app has no quality fallback |
| Tablet 1024x768 and 768x1024, touch (Chrome); WebKit 1024x768 touch | yes | clean | n/a | Works. Two layout/tap-size issues (C4, C5) |
| Projector 1920x1080 | yes | clean | 60 | Normal UI fine; presenter mode text small (C3) |
| Heap over 600 s simulated | n/a | n/a | n/a | No leak |

## Findings (most severe first)

### C1. Offline (or CDN unreachable): permanent blank "Loading the neuron..." with no message
- Severity: 5
- Condition: any engine, no internet (or jsdelivr blocked, corporate filter, school network). Tested Chrome.
- Steps: `page.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort())`, then open `index.html`, wait 8 s.
- Actual: the screen stays on "Loading the neuron..." indefinitely. `window.NF` exists (classic scripts load) but `NF.appInstance` is never created. Console only shows `Failed to load resource: net::ERR_FAILED` for the Google Fonts CSS and for each module URL; there is no `pageerror`, no on-screen error. The Inter font falls back silently to system-ui (that part is fine).
- Evidence: `screenshots/night2/compat/offline_chrome.jpg`
- Likely cause / files: the boot `<script type="module">` in `index.html` (line ~319) has static `import ... from 'three'` / `'three/addons/...'`. If any static import fails, the whole module never runs, so the `try/catch` around `NF.app.start()` and the "Something went wrong" message are never reached. The README does warn that internet is needed the first time, but nothing tells the user on screen. (There is no "first time": browsers do not cache file:// pages' CDN modules reliably, and the user said no-internet is a real case.)
- Suggested fix: vendor three.js and the addons into the project (`vendor/three/...`), point the import map at relative paths, and additionally add a timeout in a classic script ("Could not load 3D library, check your connection") that replaces the loading text if `NF.appInstance` is not set after ~8 s.

### C2. Exact external request list (what to vendor)
- Severity: 4 (this is the to-do list for C1)
- Condition: Chrome, normal load, 20 external requests in total, all https.
- Actual:
  - Font CSS: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap`
  - Font file (one variable-font woff2, latin subset, covers 400/500/600): `https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2`. Other unicode-range subsets (latin-ext, greek...) are declared in the CSS but only fetched if a glyph needs them; none were fetched in the tour, but the Math panel uses lambda, tau, mu, the minus sign and subscripts, so check Greek on a non-Latin machine (it was not requested here, so the latin subset covers them, or the system fallback draws them).
  - three.js core: `https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js`
  - Addons named in the import map and imported by the boot script (under `.../three@0.160.0/examples/jsm/`): `controls/OrbitControls.js`, `postprocessing/EffectComposer.js`, `postprocessing/RenderPass.js`, `postprocessing/UnrealBloomPass.js`, `postprocessing/OutputPass.js`, `lines/Line2.js`, `lines/LineMaterial.js`, `lines/LineGeometry.js`, `renderers/CSS2DRenderer.js`.
  - Transitive addon imports (also fetched, must be vendored too): `shaders/CopyShader.js`, `postprocessing/ShaderPass.js`, `postprocessing/MaskPass.js`, `postprocessing/Pass.js`, `lines/LineSegmentsGeometry.js`, `lines/LineSegments2.js`, `shaders/OutputShader.js`, `shaders/LuminosityHighPassShader.js`.
  - Nothing in `js/` uses `import` or `import()` (grep confirmed); only the boot module does. The import map entries are `three` and the prefix `three/addons/`.
- Likely cause / files: `index.html` lines 5-8 (font), 207-212 (import map), 319-330 (imports).
- Suggested fix: copy those 18 JS files with their relative layout (they import each other as `../../../build/three.module.js` or via the bare `three` specifier, so rewrite the import map to relative paths and keep the addons' folder structure), and self-host the woff2 with an `@font-face`. Under file:// Chrome blocks ES module imports from other files (CORS on file origin), so a vendored import map will NOT work via double-click in Chrome; see C8.

### C3. Presenter mode text is too small for a projector
- Severity: 3
- Condition: 1920x1080.
- Actual (computed): presenter title 18px / 27px, the eyebrow "Stage 9 of 10" 12px in `--text-3` grey, the control strip is 32px buttons at 14px with opacity 0.5 and lives at the bottom centre. Normal-mode sizes at the same viewport: narration body 15px, narration title 22px, step labels 12px (numbers 11px), Math panel body 14px (paragraphs 15px, headings 12px), meter and footnote text 11 to 12px. Nothing scales with viewport width.
- Evidence: `screenshots/night2/compat/proj1920_presenter_stage9.jpg`, `proj1920_presenter_stage6.jpg`, `proj1920_normal_math_stage7.jpg`, `proj1920_normal_stage9.jpg`
- Likely cause / files: `index.html` presenter rules (lines ~184-190) use fixed px.
- Suggested fix: in presenter mode (or above 1600 px width) scale font sizes with `clamp()` or `vw` (title ~28-32px, eyebrow ~16px, strip buttons 44px, opacity 0.8).

### C4. Tap targets are 30 to 32 px everywhere on touch
- Severity: 3
- Condition: 1024x768 and 768x1024 touch (Chrome); same in WebKit.
- Actual: all 25 visible buttons are under 44 px; minimum height 30 px (the 0.25x / 0.5x / 1x speed buttons are 30 px high, 37 to 48 wide); the numbered step buttons are 29x32. Every control still responded to a real `touchscreen.tap` (previous, next, play, restart, step, fire, camera reset, labels, speed, collapse, narration tab, Math, settings toggles, help, Explore, presenter next and exit), so it works, but a finger will miss on a real iPad. The camera-reset button `#cCam` tap shows no state change in my probe (it only moves the camera, so that is expected).
- Evidence: `tab1024x768_stage1.jpg`, `tab768x1024_stage4.jpg`
- Likely cause / files: `.btn { height: 32px }`, `.step { height: 32px }`, speed buttons 30px in `index.html`.
- Suggested fix: `@media (pointer: coarse)` raising `.btn`, `.step`, `.seg button` to 44px min height and adding horizontal padding.

### C5. At 768 px wide, narration + Math panel cover most of the screen
- Severity: 3
- Condition: 768x1024 (portrait tablet), Math panel open.
- Actual: narration is a fixed 312 px and the Math panel 368 px; together 680 px of 768, leaving a ~72 px sliver of the 3D scene (the neuron is visible only between the panels). No horizontal page scroll (`scrollWidth` = 768). The top bar fits: `.lbl` labels hide except the current step, brand subtitle hides under 1100 px. At 1024x768 the layout is fine (Math panel 640 to 1008, narration 16 to 328, a 300 px scene gap).
- Evidence: `tab768x1024_math.jpg`, `tab768x1024_explore_menu.jpg` (menu overlays the narration with the scrim; fine), `tab1024x768_math.jpg`
- Likely cause / files: no breakpoint below 1100 px for panel widths in `index.html` `@media` block (only lines 203-205).
- Suggested fix: under ~900 px, make opening the Math panel auto-collapse the narration (or stack the Math panel as a bottom sheet).

### C6. No quality fallback when the GPU is weak; the fps readout over-reports
- Severity: 3
- Condition: software GL (SwiftShader) as a weak-GPU proxy, 1440x900.
- Actual: rAF measured over 5 s per view, DPR1: stage 4 15 fps, stage 9 24, stage 10 24, race 26, noise 22. DPR2 + CPU 4x throttle: 6 to 8 fps in every view (worst frames 170 to 530 ms). `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` in `js/scene.js` is the only quality control; there is no adaptive pixel ratio, no way to turn off bloom. Also `NF.appInstance.fps.value` reads 20 to 25 when the real rate is 6 to 7, because `dtw` is clamped to 0.05 s in the main loop (`js/tour.js` `frame()`), so the value cannot go below 20. A reader trusting `fps.value` will believe low-end machines are fine.
- Evidence: numbers above (`perf2.js swift`).
- Likely cause / files: `js/scene.js` lines ~50 and ~59; `js/tour.js` line ~597-604.
- Suggested fix: measure fps from real elapsed time (unclamped), and if it stays under ~30 for 3 s, drop `pixelRatio` to 1 (then disable bloom).

### C7. Chrome CPU / Metal performance is fine; sim cost per frame is tiny
- Severity: 1 (informational; no problem found)
- Condition: Chrome, Metal GPU, 1440x900, DPR 1 and 2, CPU throttle 1x and 4x.
- Actual: rAF fps 60.1 to 60.2 in every combination for stage 4, stage 9, stage 10, race and noise (5 s samples, worst frame 17 ms). JS cost per frame measured as `a.fastForward(1)` (60 ticks, sim only, no render) divided by 60: unthrottled 0.07 to 0.19 ms; throttled 4x 0.16 to 0.44 ms (stage 10 synapse is the most expensive: 27 ms for 60 frames, 0.44 ms each; with DPR2 0.53 ms). So the JS budget on a CPU 4x slower is about 3% of a 16.7 ms frame. Headless Chrome here is vsync-locked at 60 Hz (rAF 60.1), so these are real display-rate numbers, but the Metal GPU is very fast and the CPU throttle cannot slow the GPU; the GPU risk is covered by C6. `gl.finish()` on ANGLE-Metal returns immediately, so I could not time GPU render directly. Firefox headless ran at 120 Hz with no sim problems (sim is delta-time based).
- Evidence: n/a (numbers).
- Suggested fix: none.

### C8. A vendored import map will not work from file:// in Chrome (heads-up for the fix to C1)
- Severity: 3 (design constraint, not a current bug)
- Condition: Chrome (and likely Safari) opening `index.html` by double-click.
- Actual / reasoning: not tested (I was not allowed to edit the app). Chrome blocks module scripts fetched from `file://` URLs (CORS: origin `null`). Today it works only because the module files come from https with CORS headers. If the lead vendors the modules and keeps `type="module"` imports, the double-click case will break in Chrome with "Access to script at 'file:///...' from origin 'null' has been blocked by CORS policy". The README already says this about the app's own scripts.
- Suggested fix: bundle three + addons into a single classic script (e.g. a pre-built IIFE exposing `window.THREE` and `NF.addons`) loaded with a plain `<script src>`, which works from file:// in all engines; drop the import map.

### C9. Firefox-only console warning from three.js
- Severity: 1
- Condition: Firefox 131 (Playwright build), file://.
- Actual: `THREE.WebGLProgram: Program Info Log: WARNING: Output of vertex shader 'webgl_f0bdc2a24cde8ef' not read by fragment shader`. Rendering is correct (visually identical to Chrome). The other Firefox warning, `WEBGL_debug_renderer_info is deprecated`, came from my own probe script, not the app.
- Likely cause / files: some ShaderMaterial in `js/*.js` or a three.js built-in program has a varying the fragment shader never reads; cosmetic.
- Suggested fix: none needed; optionally remove the unused varying.

### C10. Firefox over file:// works here, but Playwright's Firefox may be more lenient than a real one
- Severity: 2
- Condition: Firefox.
- Actual: the app starts and all views render, console otherwise clean. Real Firefox treats each file:// as its own origin; the classic scripts are loaded as `<script src>` which is allowed, and the module imports go to an https CDN with CORS headers, so I expect the same result, but I could not confirm with a stock Firefox (Playwright launches its own patched build with its own prefs).
- Suggested fix: someone with a normal Firefox should double-click once to confirm.

## Other observations

- WebKit: bloom visible (glow around the axon nodes and channels), Inter loads (`document.fonts` shows Inter 400/500/600 loaded), no console output at all, `prefers-reduced-motion: reduce` is honoured (`NF.settings.reduceMotion` becomes true in all three engines when the media query matches). Tour state after race scenario matches across engines (V = 21.642193273035446 mV in Chrome, Firefox and WebKit: identical, so the model is deterministic across engines).
- Touch: one-finger drag orbits and two-finger pinch zooms (verified with CDP touch events in Chrome; the canvas has `touch-action: none`, set by OrbitControls). At stage 9: drag moved the camera from [6.38, 14.87, 48.88] to [-14.36, 20.79, 37.76]; pinch out took the camera distance from 45 to 17.5. In the membrane stages (1 and 4) the orbit and zoom limits are tight (|camera| about 2.5), so the same drag moves the camera only about 0.04 units; mouse and touch behave identically there, so it is a design choice rather than a touch bug, but a tester may think touch is broken on the membrane stages.
- Memory: JS heap 11.3 MB at start, 11.5 to 11.7 MB after 600 s of simulated time (4 x 150 `fastForward(1)` loops with forced GC). three.js geometries 121 to 169 once (created lazily when the tour reached stage 10), then flat; textures 15, programs 16 throughout. No leak. Note that the tour does not loop: auto-advance stops at stage 10 (`T.i` = 9, mode `tour`), so "looping for 10 minutes" is not a scenario the app has. `fastForward` skips rendering, so GPU-side memory was not stressed over time.
- Fonts offline: the CSS falls back to `system-ui, -apple-system` with no layout breakage observed, but I did not take screenshots of the fallback beyond the loading screen because the app does not start offline (C1).
- Tablet layout at 1024x768: top bar, narration (312 px), bottom bar (532 px, centred) and the Math panel do not overlap; Explore menu is 648 px high (scrollHeight 696) so it scrolls slightly inside a 768 px viewport; help opens and closes by scrim tap. Presenter strip (186 px wide) fits. WebKit with `hasTouch` + `isMobile`: next, Math open, Math close and Explore all work by tap, no horizontal scroll, console clean.
- Step labels do collapse to numbers below 1360 px (only the current step keeps its label), confirmed in the 1024 and 768 screenshots. (My probe reported `display: block` for the first `.lbl` because it picked the first step, which was the current one.)

## Covered / not covered

Covered: WebKit, Firefox, Chrome over file:// with console capture, bloom/fonts/reduced-motion; offline load; full external-URL list; fps and per-frame JS cost across DPR 1/2 and CPU 1x/4x in 5 views; SwiftShader weak-GPU proxy; tablet 1024x768 and 768x1024 with taps on every control and CDP touch drag/pinch; WebKit touch pass; 1920x1080 font sizes and presenter screenshots; heap and GL memory over 600 s of simulated time.

Not covered: real Safari (only the Playwright WebKit build); stock Firefox; real iPad touch and iOS Safari memory limits; real low-end GPUs (only a software-GL proxy); offline in WebKit and Firefox (expected same as Chrome); the app with a vendored build (no edits allowed); Windows/Linux Chrome and ANGLE-D3D; real-time GPU frame cost (not measurable via `gl.finish()` here); wall-clock 10 minutes of real rendering (used simulated time instead); screenshots of the Explore "noise" scenario in each engine (only "race" was captured per engine, "noise" only used for fps).
