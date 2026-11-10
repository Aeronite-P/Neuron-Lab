# Morning report, Night 2

(Written at handoff, round 9, about 04:30 on 2026-11-10. Everything below is on `main`, committed after every verified change; `git log` shows the checkpoints. Nine rounds ran; the night stopped early because three fresh-eyes discovery passes found nothing left above a nit.)

## In one paragraph

Round 1 ran five fresh-eyes reviews (bug hunter, compatibility, design, science, education) across the whole app at three screen sizes and turned them into a 57-item tiered queue. Rounds 2 to 8 then worked it top-down with parallel fixers in git worktrees, merged one branch at a time, and re-ran every test after each merge. The biggest changes: every stage's narration rewritten to one idea with no numbers on the main screen; a hover glossary; stage 9 reframed and replaying; a calmer membrane scene; the science audit finished for the noise, TEA, hyperkalemia, race, refractory, energy, lidocaine, MS and dendrite scenarios; and (round 3) an offline bundle so double-click works with no internet.

## What changed, by tier

### T0 Bugs
- MS scenario: moving the warmth slider and leaving within 120 ms threw a TypeError (pending rebuild not cleared). Fixed; the Explore test now fails on any console error.
- Presenter mode + Explore was unusable (controls hidden, prev/next dead). Scenario controls now appear in a compact panel above the presenter strip, with "Back to the tour".
- Narration panel clipped the scale line and readouts at 1280×800 and in two scenarios at 1440×900. A bottom fade, a thin scrollbar, scroll-to-top on each stage, and 16 px more room; the text itself was shortened by the rewrite.
- Stage 10's "runs" tally was global and showed a stray " · ". It resets with the tour.
- Stage 9: the soma sat behind the panel and the axon was a thin line in empty black; the picture went still for 25 s. Reframed (soma clear of the panel at every size, centred in presenter mode) and the wave replays about every 13 s with the model clock restarting.
- Stage 6's picture settled 12 s before its words ended. The fall now plays over 16 s with the reading hold capped.
- Stage transitions showed the old title under the new eyebrow; eyebrow, scale line, title and body now fade as one.
- Hold bar no longer fills on the last stage; ions no longer drift under the top bar.
- Glossary card overlapping its sentence and the Help overlay overflowing at 800 px tall (found by the round-2b review; fixed in round 3).

### T1 Science audit (items 18, 26–29, 31, 32, 34, 35, 37–41, 44–49 of the audit's list)
- Noise: the binomial draw was biased (a clamped rounded normal); an exact Poisson draw for rare events makes "about half" true at a 6.9 µA/cm² push (51 % over 300 seeds); the patch area is stated.
- TEA: block fraction 0.75 (0.9 self-fired after one push); the cap is drawn inside, where squid TEA acts; one push gives one wide spike (1.65 → 2.67 ms).
- Hyperkalemia: levels labelled as blood K⁺ in mM; "No stable rest: fires on its own at about X Hz" for ×1.5 and ×2; "can no longer fire" only from ×3; blood–brain-barrier note.
- Myelin race: both axons now use the same axial resistivity (ratio 14×); the Math note gives the real 20–50× range and the nodal channel density.
- Refractory: "almost no push works (the 5 ms gap needs about 30× the usual push, and then only a stub)"; open K⁺ channels named as a second cause.
- Energy: squid-overlap caveat and myelin's own upkeep in Math; the readout is hedged "in this squid-type model".
- Lidocaine: the 1.6× visual gain dropped; unbinding speed-up disclosed; "open or plugged (inactivated)".
- MS: partial 4-AP (0.5) with "mechanism not settled"; dendrites: bursts = groups of synapses (6–30), E_GABA at rest on purpose, inhibition described both ways.
- Stage 6: "still trickling in" → "still pouring in (most enters after the peak)", and the top Na⁺ plug threshold raised to 0.90 so one drawn channel keeps conducting through the fall, as the model does.
- Stage 2 input pulses are a spreading, fading glow (not a spike-like bump); two-sided charge layer whose brightness follows |V|; "30× faster" hedged; node spike 0.7 ms; AIS injection site disclosed; τ ranges corrected.
- Docs: PLAN.md, README.md and a corrections appendix in MORNING_REPORT.md (audit #47). The spec lines you may want to update are listed there (244, 252, 290, 296).
- Round 3: occasional Na⁺ efflux near the peak (Ussing ratio), pump occlusion + an "ATP (fuel) used" mark with a reliable ~12 s cycle, and 17 tests pinning every narrated number (83 model checks).

### T2 Educational
- Narration rewrite: one idea per stage, ≤ ~80 words, every term defined inline, "spike (action potential)" defined once in stage 3, "plug" used consistently, no digits anywhere on the main screen; plain-words scale line; labels "Tipping point" and "Recovery"; titles "The rise (depolarization)", "The fall (repolarization)".
- Hover glossary: 25 terms underlined at first use, a one-line card on hover/focus/tap, and a "Words" list in Help from the same data (`js/glossary.js`).
- Explore: a clear question in each menu line and a "so what" sentence on every final readout; readouts in words only.
- Round 4: an end-of-tour recap (ten neon icons, one line each, a closing line, Fire again / Explore; shown once per full run), a Common myths screen from the Explore menu (eight myths, each with a one-line truth and a "Show me" that jumps to the disproving moment), and presenter notes (N in presenter mode: one talking point per stage).
- Round 5: a live gate trace (voltage, sodium gate m, sodium plug h, potassium gate n) inside the Math panel, with plain-word labels, that costs nothing while the panel is closed.
- Round 6: prediction moments (a short question before stages 3, 5, 7 and 9, off by default behind the settings toggle "Ask me before key moments"), meter words in plain English, eased menus and a 250 ms text-first camera delay.
- Round 7: a second whole-app discovery pass (design, science, education, compatibility) and its fixes.

### T3 Prestige polish
- Narration panel: 14 px body, brighter first paragraph, 12 px under the title, no stray hairlines, the auto-advance line on the panel's bottom edge.
- Membrane scene: bath ions as crisp dots below the bloom threshold, per-view bloom (0.35/0.22/0.5 in the close-up), only crossing ions glow; charge layer on both faces (round 3 redraws it as thin lines).
- White signal tone-mapped so nothing clips to flat white (stage 2, race, energy); stage 9 camera and replay.
- Round 5: neon recap icons, the pump moved clear of the narration panel in stage 8, calmer vesicle dots, a synapse orbit limit so the camera cannot go edge-on, Explore button lit while a scenario runs.
- Round 4: favicon and a self-drawing line-art load mark; Labels toggle with clear on/off states; charge lines hugging the membrane faces; ATP mark with an outline and label; a gentle input every ~4 s so stage 2 never goes still; Explore panels tightened so every scenario fits at 1440×900.
- Round 3: charge layer as two thin lines (white positive face, violet negative), violet dendrite pulses, soft bench pulse; glossary card beside the panel; Help overlay fits and scrolls; top bar states and labels down to 1181 px; type scale 12/14/16/22; tooltips with shortcuts on every control; icon Labels toggle; meter in one row.

### T4 Reliability
- Done in round 3: `vendor/three-bundle.js` (one classic script built by `tools/vendor-three.js` from the pinned three.js 0.160.0 modules) and self-hosted Inter, so double-click works offline; a watchdog message if the 3D view cannot start; `tools/engines-test.js` runs Chrome, WebKit and Firefox with the network blocked.
- Round 5: tablet layouts (the Math panel becomes a bottom sheet under 900 px and collapses the narration while open; current-step-only step row on touch; no system tap highlight; portrait-aware camera fit) and presenter mode sized for a projector (title 28–44 px, a one-sentence caption, a strip that fades when idle).
- Round 4: Graphics setting (High / Balanced) in settings with an automatic switch to Balanced when a real fps measure stays under 50 for 3 s (with a one-line note); 44 px touch targets under a coarse pointer and the Math panel as a bottom sheet under 900 px wide; tablet 1024×768 and 768×1024 checked with touch taps, orbit and pinch.

## Verified, and how
Final state: `node tests/model.test.js` 83/83; `node tools/controls-test.js` 165 checks, all pass; `node tools/explore-test.js` clean; `node tools/walkthrough.js` at 1440×900 and 1280×800 clean; `node tools/engines-test.js` Chrome, WebKit and Firefox start offline with zero network requests and a clean console; `node tools/crossing-probe.js` pump cycles and crossings pass. Frame rate 60 fps headless at DPR 1 and 2 (display-capped in the app's browser). After every merge: `node tests/model.test.js` (66 at the end of round 2), `node tools/controls-test.js`, `node tools/explore-test.js`, `node tools/walkthrough.js` at 1440×900 and 1280×800 (auto-checks: labels off screen or over panels, NaN, narration overflow, console), `node tools/crossing-probe.js`. Console clean under file:// in headless Chrome throughout. Review screenshot sets at 1440×900 after each half-round are in `screenshots/night2/round2/`, `round2b/`, …; the discovery set at 1280/1440/1920 in `screenshots/night2/discovery/`. Before/after pairs for every visual change: `screenshots/night2/compare.html`.

## Reviewer scores, before → after (fresh-eyes reviewers, never the fixer)
Three whole-app discovery passes scored every view (`reports/night2/round1_*.md`, `discovery2_*.md`, `discovery3_*.md`). Start of night → end of night (discovery 3):

| View | Design clarity/calm/beauty/UI | Science | Education clarity |
|---|---|---|---|
| 1 Rest (overview / membrane) | 4/4/3/3, 4/3/4/3 → 4/4/4/4, 4/4/4/4 | 4 → 4 | 3 → 5 |
| 2 Input | 4/4/4/3 → 4/4/4/4 | 4 → 4 | 3 → 4 |
| 3 Tipping point | 4/3/4/3 → 4/3/3/4 | 4 → 4 | 3 → 4 |
| 4 Rise | 5/3/4/3 → 5/4/4/4 | 5 → 5 | 4 → 5 |
| 5 Peak | 4/3/4/3 → 4/4/4/4 | 4 → 5 | 2 → 4 |
| 6 Fall | 4/3/4/3 → 4/4/4/4 | 3 → 4 | 3 → 3 (two wordings fixed after scoring) |
| 7 Undershoot | 4/3/4/3 → 4/4/4/4 | 5 → 5 | 4 → 4 |
| 8 Recovery | 3/3/4/3 → 4/4/4/4 | 4 → 4 | 2 → 4 |
| 9 Travel | 3/3/3/2 → 4/4/4/4 | 4 → 4 | 2 → 3 |
| 10 Synapse (+ recap) | 4/3/4/3 → 4/4/4/4 (recap 4/4/4/4) | 4 → 4 | 3 → 4 |
| Explore (nine scenarios) | mostly 3–4 → 4/4/4/4 (drugs 4/3/3/3, energy 4/4/3/4) | mean 3.3 → 4.0 (every scenario 4; noise was 2) | 3–4 → 4–5 |
| UI (menu, settings, help, presenter, Math) | 4–5 → 4–5 (Math with trace 4/3/3/3) | – | – |

Science means: tour 4.0 → 4.3, Explore 3.3 → 4.0. The audit's 50-item list: 42 done, 6 partly, 1 not done (the optional demos, #50). Three bug hunts (rounds 1, 4, 6, 9) ended with nothing above severity 2 and everything found fixed.

### Per-round detail (earlier tables)

Clarity / calm / beauty / UI (design) and science and education clarity; full tables in `reports/night2/round*_*.md`.
| View | Design before | Design after | Science | Education clarity |
|---|---|---|---|---|
| Stage 1 Rest | 3/3/4/3 | 4/3/4/4 | 4 → 5 | 3 → 4 |
| Stage 2 Input | 4/4/4/4 | 4/4/4/4 | 4 → 4 | 3 → 4 |
| Stage 3 Tipping point | 3/3/4/3 | 4/3/4/4 | 4 → 4 | 3 → 4 |
| Stage 4 Rise | 3/3/4/3 | 4/4/4/4 | 4 → 5 | 4 → 4 |
| Stage 5 Peak | 4/3/4/3 | (not re-scored) | 4 → 5 | 2 → 4 |
| Stage 6 Fall | 4/3/4/3 | 4/4/5/4 | 3 → 5 | 3 → 4 |
| Stage 7 Undershoot | 4/3/4/3 | (not re-scored) | 5 → 5 | 4 → 4 |
| Stage 8 Recovery | 3/3/4/3 | 4/3/4/4 | 4 → 4 | 2 → 4 |
| Stage 9 Travel | 2/3/3/3 (presenter 3/3/4/4) | 4/4/4/4 (presenter 4/5/5/5) | 4 → 5 | 2 → 4 |
| Stage 10 Synapse | 3/3/4/3 | 4/3/4/4 | 4 → 4 | 3 → 4 |
| Explore race / energy | 4/2/3/3 / 3/4/3/3 | 4/4/3/4 / 4/4/4/4 | 3 → 5 / 4 → 4 | 4 / 4 |
| Explore drugs / kplus / noise | 3/3/3/3 / 4/3/4/3 / 4/3/4/3 | 4/4/4/3 / 4/4/4/4 / – | 3 → 5 / 3 → 5 / 2 → 4 | 3 → 4 / 4 / 4 |
| Explore refract / MS / dendrite / rate | 4/3/3/3 … | (not re-scored) | 3 → 4 / 4 → 5 / 4 → 5 / 4 → 5 | 4 / 3 → 4 / 3 → 4 / 3 → 4 |
| Glossary (new) | – | 3/4/3/3 → 4/4/4/4 (round 3) | 4 | 4–5 |
| Charge lines / Help / top bar / meter (round 3) | 2/3/3, 3/4/3/3, 3/4/3/3, 3/4/3/3 | 4/4/4, 4/4/4/4, 4/4/4/4, 4/4/4/4 | 4 | 4 |
| Stage 5 (Na⁺ leaving), pump ATP mark (round 3) | 3/3/4/4, 3/4/3 | 4/3/4/4, 3/4/3 | 3 → 4 each | 2–3 (copy fixed) |

## Not finished, not verified, or blocked
- Not built: the T5 extras (squid / mammalian preset, an AIS-initiation close-up beyond what stage 9 already shows, place-your-own synapses). The audit recommended the mammalian preset only after the fixes; it needs its own night.
- Not verified on real hardware: a stock Safari and Firefox by double-click (only Playwright's engine builds), a real projector, a real tablet, and a genuinely slow GPU (CPU throttling never pushed the app under 50 fps long enough to trigger the automatic Balanced switch; the switch was verified with a forced slow loop).
- Known and accepted: near the peak one unplugged Na⁺ channel carries both the inward and the rare outward Na⁺ events, so the probe still sees stacked events there; capping the drawn inward flow was declined.
- Remaining reviewer notes are nits under "Later" in QUEUE.md (recap card air at 1440, the densest Explore panel, a lavender wash during the stage 3 dive, tablet portrait dead space).

## Decisions you should review
All under "Night 2" in `DECISIONS.md`. The ones worth a look:
1. Numbers on the main screen: digits were removed from every stage body and scale line, but the small model-time clock in stages 9–10 stays (it is the audit's honesty device for the time map), and the hyperkalemia buttons carry mM values as control labels. Say if you want those gone too.
2. The speed control stays (the design reviewer wanted it dropped).
3. TEA block fraction 0.75 (was 0.9), noise push 6.9 µA/cm², race resistivity equalised (ratio 10× → 14×), 4-AP partial block 0.5: each chosen so the picture and the text agree with the model; numbers logged.
4. Stage 6 plays its fall over 16 s; stage 9 replays its wave; the top Na⁺ plug threshold is 0.90.
5. Declined: lighting only two nodes on the race's myelinated axon (the model's spike is a long wave).

## Suggested next steps
1. Open it on the laptop you present from and on the projector; try presenter mode (P) with notes (N) and the Graphics setting.
2. Read the narration aloud once (`js/narration.js`): every stage is under 80 words now, with a one-line `caption` per stage for the projector.
3. Try the prediction toggle with a class; turn it off if it breaks the flow.
4. The spec lines to update are listed at the end of MORNING_REPORT.md's corrections section.
5. Next build: the mammalian preset (T5), with its own narration pass.
