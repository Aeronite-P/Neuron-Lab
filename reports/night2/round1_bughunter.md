# Round 1 bug hunt (read-only)

Summary: Played the whole tour in real time at 1440x900 (60 fps, console clean through the tour), swept all 90 stage-to-stage jumps (camera, title, labels, clock all settle to the same state as a fresh jump), ran every Explore scenario from five different tour stages and back, and tried UI-state combinations, six window sizes (at 2x DPR), persistence, a hidden tab and orbit/zoom. The app is in good shape: no NaN, no stuck state, camera always returns to the right pose. Real defects found: one uncaught TypeError in the MS scenario (slider then exit/switch), Explore is unusable in presenter mode, the narration panel scrolls and hides the scale note/readouts at default size in several scenarios and in most stages below 1280x800, and the stage-10 "runs" tally is a global counter that shows a stray leading " · ". Everything else is cosmetic.

Measured stage durations (auto-advance on, real time, enter to advance): S1 21.9 s, S2 17.0, S3 22.8, S4 21.8, S5 16.1, S6 16.6, S7 12.1, S8 25.5, S9 31.6, S10 reaches the end prompt after 17 s. Nothing finishes before it can be read (S7 at 12 s is the shortest; its text is short).

### B1. Uncaught TypeError when leaving or switching away from the MS scenario right after moving the warmth slider
- Severity: 3
- Where: Explore > Multiple sclerosis, 1440x900
- Steps:
  1. Open Explore, pick scenario 5 (Multiple sclerosis).
  2. Set the warmth slider (`#scenarioControls input[type=range]`, value 39, dispatch `input`).
  3. Within 120 ms click `#backToTour` (or call `NF.appInstance.enterScenario('race')`).
- Expected: no error; pending rebuild is cancelled.
- Actual: `PAGEERROR Cannot read properties of undefined (reading 'damage') at rebuild (explore.js:411)`. Reproduced twice (exit and switch).
- Evidence: console text above (script `screenshots/night2/bughunt/ex2.js`).
- Likely files: js/explore.js, S.ms slider handler (line ~431: `b.tm = setTimeout(() => this.rebuild(), 120)`) is not cleared in `S.ms.exit()` (line ~452), and `rebuild` reads `built.ms` (deleted by exit).

### B2. Presenter mode + Explore: scenario controls are hidden, strip buttons do nothing
- Severity: 3
- Where: presenter mode, any scenario (tested race), 1440x900
- Steps:
  1. Press P (presenter on).
  2. `NF.appInstance.enterScenario('race')` (or enter Explore via the End prompt before presenter and then press P).
  3. Look at screen: only "Explore / Myelin race" and the strip (prev, pause, next, Exit (P)).
- Expected: either the scenario can be run (fire button) or entering Explore leaves presenter mode / is disabled.
- Actual: `#scenarioControls` is hidden (narr hidden), so nothing can be started; `#pPrev`/`#pNext` are silent no-ops in explore mode (tour handlers return when mode != tour). Also the lower bench axon ("Without myelin") sits directly above/behind the strip.
- Evidence: screenshots/night2/bughunt/ui_presenter_explore.jpg
- Likely files: js/ui.js `togglePresenter`, strip handlers; js/tour.js `next`/`prev` handlers; index.html CSS `body.presenter ... #narr {display:none}`.

### B3. Narration panel scrolls and hides the scale/outcome text at normal sizes
- Severity: 3
- Where: 1440x900: Explore ms (scrolls 48 px), drugs (76 px). 1280x800: stage 1 (26 px), stage 9 (52), ms/drugs/refract (215/225/140 px). 1024x768: stages 1,3,9 and all scenarios (34-257 px). 900x600 and 700x500: every stage (200-350 px).
- Steps:
  1. Resize viewport to 1280x800 (or stay at 1440x900 and enter Explore > Multiple sclerosis).
  2. Compare `#narr.scrollHeight - #narr.clientHeight` (>0).
- Expected: nothing important (scale disclosure, end prompt, readout) is cut; or there is a visible scroll hint.
- Actual: panel is `overflow:auto` with max-height `100% - bar - 104px`; the bottom text ("Model: squid giant axon...", clock, End prompt buttons on stage 10 at small sizes) is clipped with no scrollbar cue. At 900x600 the stage 9 body text is cut mid-sentence.
- Evidence: screenshots/night2/bughunt/ex_ms_severe.jpg, ex_drugs.jpg, size_900x600_s9.jpg (dimmed because mid-fade)
- Likely files: index.html `#narr` rule (line ~78), `@media` rules at the end; js/explore.js scenario controls height.

### B4. Stage 10 tally ("runs: N, no release on M") is a global counter, shows a stray leading " · ", and survives Restart
- Severity: 2
- Where: Stage 10, 1440x900
- Steps:
  1. `a.enterStage(9,{jump:true}); a.fastForward(12)` three times.
  2. Click `#cRestart`, then `a.enterStage(9,{jump:true}); a.fastForward(0.5)`.
  3. Read `#clock`.
- Expected: clock empty or "model time ..." only on a fresh visit; no leading separator.
- Actual: `" · runs: 3, no release on 1"` (leading " · " because the model-time part is empty while the camera approaches, and the counts include earlier visits and Restart). Also seen after plain jumps 9 to 10 (`· runs: 2, no release on 0` at 0.4 s).
- Evidence: screenshots/night2/bughunt/trans_9_10_0.4s.jpg; output of fin.js
- Likely files: js/tour.js stage 'synapse' branch (`app.ui.setClock(synapse.clockText() + (tl.runs > 1 ? ...))`); `synapse.tally` is not reset in `synapse.reset()`.

### B5. Stage 9: soma and dendrites sit half behind the narration panel
- Severity: 2
- Where: Stage 9 (and the end of stage 10 approach), 1440x900 and 900x600
- Steps: `enterStage(8,{jump:true,fromAfar:true}); fastForward(14)`; screenshot.
- Expected: the soma (where the text says the spike "spreads back") is visible.
- Actual: the soma is cut by the panel's right edge (soma centre at x about 360 px at 1440x900); at 900x600 more than half of it is covered.
- Evidence: screenshots/night2/bughunt/rt_s9_t5.jpg, size_900x600_s9.jpg
- Likely files: js/tour.js `fitPoses` (axon pose: target x 14.2, `fit(15,6)`) and `ui.sceneOffset`.

### B6. Hold bar fills to 100% on the last stage (and the "next stage" bar is meaningless there)
- Severity: 1
- Where: Stage 10
- Steps: `enterStage(9,{jump:true,fromAfar:true}); fastForward(40)`; read `#holdFill` width.
- Expected: no hold bar on the last stage.
- Actual: grows to 100% (visible partly filled in rt_s10_end.jpg), though nothing follows.
- Evidence: screenshots/night2/bughunt/rt_s10_end.jpg
- Likely files: js/tour.js hold block (`app.ui.setHold(...)` runs before the last-stage check).

### B7. Edge-on orbit at the synapse (stage 10) blows out to white glare
- Severity: 1
- Where: Stage 10, drag orbit so the camera is edge-on, zoom in
- Steps: stage 10, drag across the scene with `page.mouse` (down, move 1300,100 to 100,800 to 1400,80, up), then 15 wheel ticks.
- Expected: readable geometry.
- Actual: overexposed white vesicle/membrane strips (additive blending piled up edge-on).
- Evidence: screenshots/night2/bughunt/orbit_s10_out.jpg
- Likely files: js/synapse.js materials (additive), js/scene.js bloom.

### B8. Ion glow drifts under the top bar controls
- Severity: 1
- Where: Explore > Toxins and drugs, 1440x900
- Actual: a blurred ion halo is visible behind the gear icon and "Math specifics" (top right); ions are not culled/dimmed under the top bar.
- Evidence: screenshots/night2/bughunt/ex_drugs.jpg
- Likely files: js/ions.js panelRects avoidance only covers tags, not the ions.

## Unconfirmed
- At 1024x768 with Math open in Explore > drugs, the middle scene area was black one moment after entering (probably the camera mid-dive; I did not wait the full 3.6 s). Not reproduced a second time.
- Paused (Space) then clicking a step far away (6 to 9): after 1.5 s the view is an empty dark void (camera mid log-zoom dive); expected for a dive, but worth a glance that something is shown early.
- Labels toggled off then on shows nothing until new ions cross (expected; part labels are timed).

## Notes (by design, not bugs)
- Auto-advance off: stage 1 holds forever; hold bar shows 0%; nothing hints to press right arrow. Persistence restores collapsed/labels/reduce motion/auto-advance correctly after reload.
- With narration collapsed, the "Fire again / Explore" end prompt (inside the panel) is invisible at stage 10; the bottom bar still has Fire again.
- Settings stays open when arrow keys are pressed; help + Space correctly does nothing.

## Covered
- Real-time 1x play of all 10 stages with screenshots at 2 s and 5 s, durations measured, fps 60.
- All 90 stage-to-stage jumps (camera pose, title, extra labels, clock), pause-then-jump, speed 0.25 mid-stage, Restart from stage 10, Fire again from all stages and from all 9 scenarios, reduce motion toggle mid-flight, 50 rapid ArrowRight/Left.
- Explore: all 9 scenarios entered from stages 1, 2, 5, 9, 10 and exited (camera returned, nothing lingered); real clicks on every scenario's controls, double clicks, slider extremes (rate 0/1, ms 36/40), back mid-run, switching directly between scenarios, re-entering drugs, all keys in Explore (arrows, space, l, m, p, ?, Esc, r).
- UI combos: help+Space, settings+arrows, Explore menu + keys, presenter then Explore, presenter + collapsed + Esc, collapsed then resize, Math panel while jumping and in Explore (content updates correctly).
- Window sizes 1920x1080, 1440x900, 1280x800, 1024x768, 900x600, 700x500 at deviceScaleFactor 2 (canvas px matched dpr every time; no horizontal page scroll; no panel overlaps; wide views refit, camera back to the same pose after returning to 1440x900).
- Persistence reload, hidden tab (10 s), orbit and zoom extremes in stages 1, 2, 4, 9, 10.
- Not covered: Safari/Firefox, real GPU load, touch input, stages 3, 5-8 orbit (same membrane pose as 4), long idle runs.
- Console: zero warnings or errors except the B1 pageerror.
