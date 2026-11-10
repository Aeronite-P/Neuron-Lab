Night 2 round: 5 of max 14

# Progress (this file is the session memory, so read it first after any reset)

## How to resume
- Project: `~/Personal Projects/neuron-firing/`. Run `git log --oneline` to see the checkpoints.
- Model tests: `node tests/model.test.js` (45 checks)
- Screenshots and console check: `node tools/shoot.js screenshots/wip tour` (playwright-core in tools/node_modules plus the system Chrome; PLAN env = [[stageIndex, seconds], ...])
- Explore smoke test: `node tools/explore-test.js`
- UI and controls test: `node tools/controls-test.js` (31 checks: keys, buttons, presenter, rapid jumping, a full auto-advance run)
- Engines, offline: `node tools/engines-test.js` (Chrome, WebKit, Firefox from file:// with all network blocked; Playwright builds in ~/Library/Caches/ms-playwright)
- Offline bundle: `vendor/three-bundle.js` is built by `node tools/vendor-three.js` (downloads the pinned three.js 0.160.0 modules once into vendor/src and writes one classic script; `--bundle` rebuilds without network)
- Live preview: built-in browser, server "neuron-firing" on port 8771 (~/.claude/launch.json). Never use 8765.

## Status
- [x] Phase 0: spec read, repo, PLAN, PROGRESS, DECISIONS
- [x] 1 UI shell (top steps, narration, bottom controls, Math panel, Explore menu, settings, help, presenter mode)
- [x] 2 Procedural neuron (dendrites, soma + nucleus, hillock, AIS, myelinated axon with node rings, terminals, partner dendrite, input boutons)
- [x] 3 HH model + tests (single, unmyelinated, myelinated, demyelination, Kv1/4-AP, lidocaine, stochastic; 29 tests pass)
- [x] 4 Membrane close-up (bilayer heads + tails, Nav with gates + ball-and-chain, Kv, K leak, pump)
- [x] 5 Ions (OU random walk, biased pore random walk, Ussing ratio for K⁺ back-flux, visitors fade and return home so the gradient stays constant; ion tags)
- [x] 6 Stages 1 and 3–8 driven by the HH trace
- [x] 7 Stages 2, 9, 10 (dendritic pulses, myelinated cable playback showing the depolarizing front, synapse with binomial release)
- [x] 8 Camera choreography (log-distance zoom dives into the AIS and the bouton)
- [x] Phase 2 quality passes (9–14): calmness (ion counts and brightness, focus dimming), beauty (bloom, line weights, fit-to-view framing), clarity (narration and Math panel rechecked against the model), science (stochastic flicker, coupled inactivation, K⁺ back-flux, constant gradients), robustness (rapid jumps, resize, hidden tab, Retina canvas fix), accessibility (keyboard order, focus rings, contrast, reduced motion)
- [x] Phase 3 Explore scenarios (15–23): all nine, with model tests (45 total)
- [x] Phase 4 handoff: screenshots/, README.md, MORNING_REPORT.md

## Verified
- 120 fps at 1440×900 @2x (2880×1800 canvas) in the membrane stages (built-in browser, M5 Pro, ProMotion)
- Console clean under file:// (headless Chrome, Metal ANGLE)
- Controls test: all 31 pass

## Blocked
(none)

## Known issues / ideas
- Not tested in Safari or Firefox, or on slower GPUs (see MORNING_REPORT.md)


## 2026-11-09 review fixes
- Ion crossings rewritten: real-time rate from the model current, fast approach and crossing, glow + trail, in/out labels, no crossings through drug-capped pores. Verified: crossing probe, screenshots (rising, falling), model 45/45, controls 31/31, Explore all 9, console clean, 60 fps at 2× DPR headless.
- Thorough check (2026-11-09): new `tools/walkthrough.js`; fixed synapse transmitter clearance, camera sweep through soma, meter word timing, label placement, glow overexposure, stage-3 hold. Walkthrough at 1440×900 and 1280×800: no automatic problems, console clean. Model 45/45, controls 31/31, Explore 9/9. Official screenshots refreshed.
- Review fix 2 (2026-11-09): Na⁺ stays inside after entering (fades in recovery), reserves keep gradients, pump unbinds instead of stalling, amber flash on Na⁺ channel opening, cleaner pore path and trails. Model 45/45, controls all pass, Explore 27 checks, walkthrough clean, 60 fps.
- Science audit fixes (2026-11-09): stage 9 and 10 rebuilt from the audit; priority-1 fixes and most text corrections done (see DECISIONS.md). Model 55/55, controls all pass, Explore all scenarios, walkthrough clean, console clean. Synapse release odds measured: P0 0.56, P1 0.33, P≥2 0.12.

## Night 2 (2026-11-10)
- Round 1 (00:29–01:00 CST), discovery. Baseline: model 55/55, controls all pass, Explore 9/9, console clean. Shared screenshots `screenshots/night2/discovery/` (walkthrough, Explore, UI states at 1280/1440/1920, JPEG; `tools/night2-shots.sh <W> <H> <outRoot>` regenerates them). Five read-only reviews in `reports/night2/round1_*.md`. Merged into `QUEUE.md`: 11 T0 bugs, 18 T1 audit items, 10 T2, 13 T3, 5 T4. Decisions under "Night 2" in DECISIONS.md. Reviewer scores at the start of the night are in each report (design mostly 3–4, education clarity 2–4, science 2–5). No code changed this round. Playwright Firefox was installed alongside WebKit for `tools/engines-test.js`.
- Round 2 (01:00–, in progress). Fixers A/B/C merged (stage 9 reframed + replaying, stage 10 tally reset, no last-stage hold bar; MS slider crash, Poisson draw + noise push 6.9, TEA 75 % with inside cap, hyperkalemia readouts + mM labels; presenter-mode Explore controls, panel scroll fade, one-swap transitions, panel rhythm). Lead: docs (#47), narration rewrite (T2-01/02) + education round-2 fixes, eyebrow/scale line in the fade group. Verified after each merge: model 62/62, controls all pass, Explore clean, walkthrough 1440 + 1280 clean, console clean. Round-2 reviews in `reports/night2/round2_*.md`: design clarity/calm/beauty/UI mostly 3→4 (stage 9 presenter 4/5/5/5); science stages 5,4,4,5,5,5,5,4,5,4, Explore noise 2→4, kplus/drugs 3→4; education clarity 3–4 on every stage. Second half: fixers D (per-view bloom + calm bath ions, ions under the bar, two-sided charge layer, stage 6 over 16 s), E (glow cap, race Ri 70 → 14×, refractory/energy/lidocaine/MS/dendrite science, word-only readouts), F (hover glossary + Words in Help) merged; worktrees removed. Lead: education 2b copy fixes, science 2b fixes (plug threshold 0.90 so Na⁺ keeps crossing in stage 6; readout hedges), `tools/night2-compare.py` → `screenshots/night2/compare.html`. Round-2b reviews in `reports/night2/round2b_*.md`: design stage 6 calm 3→4 (beauty 5), stage 4 calm 3→4, glossary card 3 (overlap, T0-12), Help 3 at 800 px (T0-13), charge layer illegible (T3-14); science race 3→5, refract 3→4, drugs/MS/dendrite/kplus 4→5; education every stage and scenario at 4. Round 2 ended 01:50 CST; main verified after every merge (model 66/66, controls, Explore, walkthrough 1440 + 1280, crossing probe, console clean).
- Round 3 (01:50–02:1x CST). Fixers G (glossary card beside the panel, Help fits/scrolls, top bar states, type scale 12/14/16/22, panel nits, tooltips, icon Labels toggle), H (charge layer as two thin lines, violet dendrite pulses, soft bench pulse), I (OFFLINE: `vendor/three-bundle.js` + self-hosted Inter, classic boot with watchdog, `tools/engines-test.js` passes Chrome/WebKit/Firefox with the network blocked, start time ~600 → ~110 ms), K (outward Na⁺ by the Ussing ratio, pump occlusion + ATP mark with a reliable ~12 s cycle, 17 tests pinning narrated numbers → 83 model checks) all merged; worktrees removed. Verified after every merge (model 83/83, controls, Explore, walkthrough 1440 + 1280, crossing probe incl. pump cycles, engines offline, console clean). Round-3 reviews: `reports/night2/round3_*.md`. Morning report draft: `MORNING_REPORT_NIGHT2.md`.
- Round 4 (02:15–02:4x CST). Fixers L (end-of-tour recap with ten neon icons, Common myths with Show me, presenter notes on N), M (Graphics High/Balanced + automatic fallback with an unclamped fps measure, charge lines hugging the faces, ATP mark legible, gentle stage-2 inputs), N (44 px touch targets + Math bottom sheet under 900 px, favicon + self-drawing load mark, Labels on/off states, Explore panels tightened) merged; two merges conflicted in index.html and controls-test.js (both appended at the end; both sides kept); worktrees removed. Verified: model 83/83, controls (fps check now asserts a measurement), Explore, walkthrough 1440 + 1280, engines offline, pump probe, console clean. Round-4 reviews: `reports/night2/round4_*.md` (design: recap 4/3/3/3 → polish queued T3-22, myths 5/4/4/4, notes 4s, settings 4s, Labels 5/5/4/5, tablet portrait 2/3/3/2 → T0-14; education: all 4–5, copy fixes applied; bug hunter: nothing above severity 2, B1 fixed, B2/B3 → T0-14).
- Round 5 (02:49–03:1x CST). Fixers S (live gate trace V/m/h/n inside the Math panel, zero cost while closed), Q (presenter title clamp 28–44 px + first-sentence caption + 40 px strip that fades when idle; neon recap icons; Explore button `.on` while a scenario runs), R (dimmer inside lipid heads, pump moved clear of the panel, calmer vesicle dots, synapse orbit tilt limit 34°, outward Na⁺ prefers a free channel, live channel occupancy), P (Math sheet auto-collapses the card under 900 px, current-step-only row on touch, no tap highlight, 16 px clearance above the bar at 1024×768, portrait-aware overview fit) merged; worktrees removed. Verified after each merge (model 83/83, controls, Explore, walkthrough, engines offline, pump probe). Round-5 reviews: `reports/night2/round5_*.md`.
- Earlier round 5 plan: T0-14 + T3-23 tablet layout (index.html round-4 CSS, ui.js, tour.js fitPoses), T0-15 drugs on tablet, T3-22 recap presence; T3-07 presenter for projectors (index.html CSS, ui.js); T3-21 Explore `.on` + outward-Na⁺ channel spread; T3-09 motion; T3-11 membrane craft; T2-09 gate trace in Math; T2-10 titles; T0-11 synapse orbit limits. From ~05:45 no new items; handoff from 06:30.
- Earlier round-4 plan (disjoint owners): (a) tour.js + ui.js + index.html + narration.js: T2-05 end-of-tour recap, T2-06 Common myths, T2-07 presenter notes (one fixer, since they share files); (b) scene.js + tour.js frame loop: T4-02 graphics setting + automatic fallback (coordinate with (a) on tour.js: (b) owns only the frame loop/fps block); (c) index.html CSS + ui.js: T4-03 touch targets + Math-panel-collapses-narration under 900 px, T3-07 presenter for projectors, T3-08 favicon + title card (conflicts with (a) on ui.js/index.html → run (c) in the following round or give (a) the CSS too). Then T3-09 motion, T3-10 Explore panel density, T3-11 membrane craft, T2-08 predictions, T2-09 gate trace.
