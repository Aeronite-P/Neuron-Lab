# Night 2 queue

Built in round 1 (2026-11-10, 00:30–01:30 CST) from five read-only reviews in `reports/night2/round1_*.md`
(bug hunter, compatibility, design, science, education). Work strictly top-down; within a tier, quickest
high-impact first. Each item: ID, problem, evidence, files, what "done" looks like. Status: open / in progress /
done (round N) / blocked (what was tried). Never re-open Done or Blocked in the same night. Reviewer nits that
do not earn an item go under "Later".

Shared discovery screenshots: `screenshots/night2/discovery/{walk,explore,ui}_{1280,1440,1920}/` (JPEG).

## T0 — Bugs

- **T0-01** (done, round 2) MS scenario: moving the warmth slider then leaving/switching within 120 ms throws
  `TypeError: Cannot read properties of undefined (reading 'damage')` at explore.js:411 (the pending
  `setTimeout(rebuild)` is not cleared on exit). Evidence: bughunter B1. Files: js/explore.js (S.ms slider
  handler + exit). Done: timeout cleared on exit; `rebuild` guards against a missing scenario; a controls-test
  check covers slider→exit.
- **T0-02** (done, round 2) Presenter mode + Explore: scenario controls are hidden (narration hidden) and the strip's
  prev/next do nothing, so Explore is unusable in presenter mode. Evidence: bughunter B2,
  screenshots/night2/bughunt/ui_presenter_explore.jpg. Files: js/ui.js (togglePresenter, strip), js/tour.js
  (handlers), index.html (body.presenter CSS). Done: in presenter mode a scenario shows its controls in a
  compact strip-level row (or Explore leaves presenter mode with a clear state), prev/next either work or are
  hidden in Explore; controls test covers it.
- **T0-03** (part done, round 2: fade + scrollbar + scroll reset + 16 px more room; the text-length part is T2-01) Narration panel scrolls and clips the scale line, readouts and the end prompt with no scroll
  cue: at 1440×900 in Explore ms (48 px) and drugs (76 px); at 1280×800 in stages 1, 9 and most scenarios; at
  1024×768 nearly everywhere. Evidence: bughunter B3, design nits, education E6/E9 (long text). Files:
  index.html (#narr, @media), js/narration.js (text length), js/explore.js (control stacking). Done: at
  1280×800 and 1440×900 nothing is clipped in any stage or scenario (walkthrough + explore test assert
  `scrollHeight <= clientHeight`); below that a visible bottom fade + scrollbar.
- **T0-04** (done, round 2) Stage 10 tally "runs: N, no release on M" is global (survives Restart and earlier visits) and
  shows a stray leading " · " while the clock part is empty. Evidence: bughunter B4,
  screenshots/night2/bughunt/trans_9_10_0.4s.jpg. Files: js/tour.js (synapse branch, setClock), js/synapse.js
  (tally reset). Done: tally resets on Restart and on a fresh tour; no leading separator.
- **T0-05** (done, round 2) Stage 9: the soma and dendrites sit half behind the narration panel at 1440×900 (soma centre
  x≈360 px) and mostly behind it at 900×600; the axon is a thin line in a large empty field. Evidence: bughunter
  B5, design D3, screenshots/night2/discovery/walk_1440/w060_s9_t14.4.jpg. Files: js/tour.js (POSE.axon,
  fitPoses), js/ui.js (sceneOffset). Done: soma fully visible right of the panel, axon spans the visible area,
  in normal and presenter mode, at 1280/1440/1920.
- **T0-06** (done, round 2) Stage 9 picture goes still after ~8 s while the narration runs ~30 s more (wave gone, dim
  axon). Evidence: design D3, education E4, walk_1440 w060–w066. Files: js/tour.js (travel stage timing),
  js/neuron.js. Done: the travelling wave replays calmly (once per ~12 s, with the model-time clock
  restarting) until the stage ends; no flash faster than 3/s.
- **T0-07** (done, round 2) Stage 6: the event is over by ~5 s (meter "at rest") while the text still describes K⁺
  leaving for ~12 s more. Evidence: education E10, walk_1440 w036–w041. Files: js/tour.js (falling window /
  warp, hold), js/narration.js. Done: the falling stage's picture and words overlap: either the window plays
  slower (warp) or the text is shorter, so the meter reaches "at rest" within ~3 s of the end of the stage.
- **T0-08** (done, round 2; eyebrow + scale line added to the fade group after design R1) Stage transitions: the old title lingers under the new "Stage N of 10" eyebrow for ~0.5 s and
  the panel passes through an empty state. Evidence: design D10, walk_1440 w007, w014, w030. Files: js/ui.js
  (setNarration, eyebrow), index.html (.fade-swap). Done: eyebrow + title + body swap inside one fade cycle
  (out 180 ms, in 280 ms); never an empty panel.
- **T0-09** (done, round 2) Hold bar fills to 100 % on the last stage though nothing follows. Evidence: bughunter B6.
  Files: js/tour.js (hold block). Done: no hold bar on stage 10.
- **T0-10** (done, round 2) Ion halos drift under the top bar controls (Explore drugs: behind the gear and "Math
  specifics"). Evidence: bughunter B8, screenshots/night2/bughunt/ex_drugs.jpg. Files: js/ions.js, js/tour.js
  (membrane view bounds). Done: ions stay out of the top-bar strip (clamp the bath volume to the visible area
  below the bar), or the bar is opaque enough that halos never show.
- **T0-11** (done, round 5) Edge-on orbit at the synapse blows out to white (additive strips). Evidence: bughunter B7.
  Files: js/synapse.js (materials), js/scene.js (orbit limits for the synapse pose). Done: orbit limits for the
  synapse pose prevent the edge-on view, or the materials cap their additive sum.

## T1 — Finish the science audit
(audit item numbers refer to `reports/Neuron sim science audit.md`; S-numbers to `reports/night2/round1_science.md`)

- **T1-01** (done, round 2) Noise scenario (audit #28, #48; S3): `binom` in model.js clamps a rounded normal at zero, so
  rare events are over-drawn (8–23 % too many when N·p < 0.5); the text says 6.8 µA/cm² and "about half" but
  the code pushes 7.0 and fires 74–82 %. Fix: exact Poisson draw when N·p < 12; code and text agree (7.0);
  state the patch area (~450 µm² for 30,000 channels at 18 pS); pin the firing fraction (45–55 %) in a test.
  Files: js/model.js (binom), js/explore.js:634, js/narration.js:284, tests/model.test.js. Done: test passes;
  Explore readout "fired about half" is true over 20 tries.
- **T1-02** (done, round 2) Hyperkalemia (audit #26; S4): Math prints "Resting voltage" and "h at rest" for a cell that
  fires on its own (1.5× ≈ 50 Hz, 2× ≈ 73 Hz small spikes); the 2× message and body say it "can no longer
  fire" (true only from 3×). Fix: "No stable rest: fires on its own at ~X Hz" when firing without a push; a 2×
  message; mM labels on the buttons (5, 7.5, 10, 15, 20); the blood–brain-barrier note. Files: js/explore.js
  (548, 567–570), js/narration.js (kplus). Done: explore test checks the 1.5× and 2× readouts.
- **T1-03** (done, round 2, in the T2-01 rewrite) Stage 6 body says Na⁺ is "still trickling in" at the peak of Na⁺ entry (S2: I_Na −773 vs
  I_K +816 µA/cm² at the stage start; 59 % of the spike's Na⁺ enters in this stage). Fix: "still pouring in …
  but K⁺ now leaves a little faster still" (fold into the T2-01 rewrite). Files: js/narration.js:101. Done:
  wording matches the Math panel and the crossing rates.
- **T1-04** (done, round 2) TEA (audit #27; S6): f_TEA 0.9 + holding current self-fires (~11 Hz tail: spikes at 1.9,
  92.7, 187.5, 282.4 ms) and the cap is drawn outside; squid TEA acts from the inside. Fix: f_TEA ≈ 0.75, cap
  drawn inside (like lidocaine), one push → one wide spike, Math line "TEA acts from the inside in squid
  axons"; a test asserts one spike per push under TEA. Files: js/explore.js (345, 384), js/model.js,
  js/narration.js:231, tests. Done: test + explore screenshot.
- **T1-05** (done, round 2) Myelin race (audit #29; S7): the unmyelinated axon uses Ri 35.4 and the myelinated 70
  (undisclosed), nodal gNa 2500 vs 120 not stated, "the ratio is what to compare" misleads (model 9.8×, real
  10 µm fibres ~20–50×). Fix: equal Ri (70) for both, or disclose; Math note with the real ratio range and the
  nodal density. Files: js/model.js (builders), js/narration.js:202, tests (race ratio). Done: note and model
  agree; the race test still passes with the new ratio.
- **T1-06** (done, round 2) "About 30× faster" (S5) in the stage 1 Math note is Q10 arithmetic that contradicts the
  stage 8 note (mammal 1 ms vs 3–4 ms). Fix: "several times faster (real mammalian spikes are 2–5× briefer,
  with different channels)". Files: js/narration.js:34. Done.
- **T1-07** (done, round 2) Refractory Math contradicts itself (audit #18; S10): "no push of any size works (5 ms gap)"
  but 640 µA/cm² fires at 5 ms; nothing blames K⁺. Fix: "almost no push works (here the 5 ms gap needs ~30×
  the normal push)"; add the open K⁺ channels as a cause in Math and in the explore readout. Files:
  js/narration.js:210, js/explore.js:264–268. Done.
- **T1-08** (done, round 2) Energy (audit #40; S9): the 97× is a squid-waste number; Math note should say mammalian
  axons waste less so real savings are smaller, and that myelin (oligodendrocytes) has its own upkeep cost.
  Files: js/narration.js (energy Math). Done.
- **T1-09** (done, round 2) Two-sided charge layer (audit #34): the inside layer alone, brightness f(V) with rest and
  undershoot looking the same. Fix: an outside layer of opposite sign; brightness follows |V| so the undershoot
  reads darker/different from rest. Files: js/membrane.js (100–110, 290–293). Done: before/after at stages 1,
  4, 7.
- **T1-10** (done, round 3) Occasional Na⁺ efflux events (audit #37): `updateCrossings` only creates inward Na⁺. Fix:
  rare outward Na⁺ crossings rising toward the peak (Ussing ratio ≈ 0.66 at +40 mV), labelled when tagged.
  Files: js/tour.js (updateCrossings). Done: crossing probe shows a few outward Na⁺ near the peak.
- **T1-11** (done, round 3) Pump occlusion (audit #44): brief occlusion pause and an ATP→ADP mark in the pump cycle (a
  small "ATP" tag consumed at the flip), Post–Albers line in the Math panel. Files: js/tour.js (updatePump),
  js/narration.js. Done: visible in stage 1 and 8; no numbers on screen.
- **T1-12** (done, round 2) Lidocaine (audit #38; S11): drop the 1.6× visual gain (explore.js:383), add a disclosure
  line (unbinding faster here so the effect shows in seconds), body "slips into channels that have opened and
  shut (inactivated)". Files: js/explore.js, js/narration.js. Done.
- **T1-13** (done, round 2) MS (audit #39): partial 4-AP (f ≈ 0.5) plus the "mechanism uncertain" note; keep the
  "node before the damage failed" wording. Files: js/explore.js:417, js/narration.js, tests (4-AP rescue still
  passes at 0.5). Done.
- **T1-14** (done, round 2, with T3-03: the input pulse now spreads and fades instead of travelling as a bright bump) EPSPs drawn as a spreading, fading glow in a different style from the spike (audit #32),
  instead of a travelling bright bump. Files: js/neuron.js (fireInput/tick). Done: stage 2 before/after; still
  disclosed as hand-animated.
- **T1-15** (done, round 2) Dendrite scenario (audit #31, #41): "each burst stands for a group of synapses (roughly
  10–40)"; one clause that E_GABA was set at rest on purpose (real E_Cl varies). Files: js/narration.js (248,
  252, 253). Done.
- **T1-16** (done, round 3) Tests pinning narrated numbers (audit #46): threshold −57, m³ 0.1–0.2 %, ≤ ¼ conducting,
  88 % after peak, 13×, τh, ARP/RRP, node spike 0.7 ms, EPSP 9 mV, the HH Na⁺ benchmark (4.0–4.7 pmol/cm² at
  18.5 °C), and the noise fraction after T1-01. Files: tests/model.test.js. Done: the suite covers every number
  quoted in js/narration.js Math panels.
- **T1-17** (done, round 2) Stale docs (audit #47): PLAN.md:13/16/18, MORNING_REPORT.md:15, 21–22, 33, 38, 45, 52, 60,
  72–83, 102, 105, 116–118, README.md:63/77 ("45 checks") and no mention of the squid model; the spec lines
  (244, 252, 290, 296) go in the morning report for the user. Files: PLAN.md, MORNING_REPORT.md (append a
  correction section; never delete), README.md. Done.
- **T1-18** (done, round 2) Small text truths (S8, S12): "does not turn back along the axon" (not "cannot"); node spike
  ~0.7 ms; Math note that the push is injected at the distal AIS (600 vs 120 mS/cm²); "about a millivolt or
  less" (stage 10 body vs Math 0.3–1.7); rate body "shrink noticeably"; τh "about 1–8 ms", τn "about 1–5.5 ms".
  Files: js/narration.js. Done.

## T0 (added after the round-2b reviews)
- **T0-12** (done, round 3) Glossary card covers the text it defines and wraps to two lines (design 2b R3). Fix: anchor the card outside the narration panel (x = panel right + 8 px, at the term's line), `white-space: nowrap`, definitions ≤ ~48 characters or two short lines max; on narrow screens above the panel's bottom edge. Files: js/ui.js, index.html, js/glossary.js. Done: hovering never hides the sentence being read; controls test asserts no overlap with #narrBody.
- **T0-13** (done, round 3) Help overlay at 800 px tall runs over the top bar and the toolbar; the scrim is weak so bright ions show through (design 2b R4). Fix: scrim ~0.75 black, overlay `max-height: calc(100vh - 96px); overflow: auto` starting below the bar; title "Help"; glossary term "spike" (short form) in the Words column. Files: index.html, js/ui.js. Done: 1440×800 and 1280×800 screenshots.

## T1 (added in round 2)
- **T1-19** (done, round 2: top plug threshold 0.83 → 0.90; the probe shows Na⁺ crossings through stage 6) Stage 6: the drawn Na⁺ channels are all plugged after ~5 s (membrane.js plug thresholds on 1 − h/h_rest), so no Na⁺ crossings are drawn for the rest of the 16 s stage while the model's I_Na is still about −700 µA/cm² and the narration says Na⁺ is "still pouring in" (fixer D's note; audit #9 asked for the conducting count to follow m³h). Fix: keep the number of conducting Na⁺ channels tied to m³h·|V − E_Na| (at least one channel conducting while the model's Na⁺ current is large), and let crossings continue. Files: js/membrane.js, js/tour.js (updateCrossings). Done: the crossing probe shows Na⁺ crossings through stage 6; the plug count still follows 1 − h/h_rest for the rest.

## T2 — Educational upgrades

- **T2-01** (done, round 2; reviewers to score) Narration rewrite: every stage makes ONE idea land in ≤ ~70 words (≤ 28 s aloud), defines
  its terms inline, uses the same word in tour and Explore ("plug"), defines "spike (action potential)" once in
  stage 3 and then uses "spike", and removes every number from the main screen (65 mV, 3:2, 20 nm, millisecond,
  millivolt). Rewrites for stages 1, 2, 3, 5, 6, 8, 9, 10 are drafted in education §3 (science must check
  them against the model before they ship). Evidence: education E1–E7, E10, E11, E16; design D1. Files:
  js/narration.js (stage bodies, stage 1 part labels), js/membrane.js or js/tour.js (stage-1 label text
  "Potassium channel (always open)"). Done: word counts ≤ 75 per stage; no digits in any `body` or `scale`
  string; a test asserts both.
- **T2-02** (done, round 2) Scale line in plain words: "A computer model based on a squid's giant nerve fibre (the first
  ever measured), run cold and in slow motion. One dot stands for many ions." with stage 9/10 variants; no
  "Hodgkin–Huxley 1952, 6.3 °C" on the main screen (it stays in the Math note). Evidence: education E9, design
  nits. Files: js/narration.js (scaleDefault, per-stage `scale`). Done: no digits in scale lines; the Math
  panel keeps the full disclosure.
- **T2-03** (open) Explore copy: a clear question in each menu line, a "so what" sentence on each final
  readout (drafts in education E13, E14, §5), inhibition described both ways (E12), "TTX/TEA" expanded. Files:
  js/narration.js (scenarios, scn), js/explore.js (readout strings). Done: every scenario's final readout ends
  with a plain-English consequence; explore test checks the strings still match.
- **T2-04** (done, round 2) Hover glossary: dotted underline on the first use of a term in the narration; hover (or tap)
  shows a one-line card in the panel style; one shared `NF.GLOSSARY` object (20 entries drafted in education
  §4a); also listed under a "Words" section in Help. Files: js/narration.js (data), js/ui.js (hover card),
  index.html (CSS). Done: works with keyboard focus too; nothing visible until hover; no layout shift.
- **T2-05** (done, round 4) End-of-tour recap: when stage 10 ends, one calm screen with ten small neon icons + one line
  each (copy in education §4b) and "Fire again" / "Explore"; camera pulls back to the whole neuron. Files:
  js/tour.js, js/ui.js, index.html, js/narration.js (recap lines). Done: appears once per run, Esc dismisses,
  replaces the duplicate "Fire again" in the panel (design D7).
- **T2-06** (done, round 4) Common myths: an entry at the bottom of the Explore menu opening a short list (8 myths, copy
  in education §4e), each with "Show me" jumping to the stage/scenario. Files: js/ui.js, js/narration.js,
  index.html. Done: invisible until opened; "Show me" lands on the right view with the right controls.
- **T2-07** (done, round 4) Presenter notes: per-stage talking points (drafted in education §4d) shown in presenter mode
  with N; stored in js/narration.js. Files: js/narration.js, js/ui.js, index.html. Done: N toggles a one-line
  note above the strip; never visible outside presenter mode.
- **T2-08** (done, round 6) Prediction moments (off by default; settings toggle "Ask me before key moments"): four
  prompts before stages 3, 5, 7, 9 with 2–3 choices (copy in education §4c); answer revealed by continuing; no
  score. Files: js/tour.js, js/ui.js, js/narration.js, index.html. Done: with the toggle off nothing changes;
  with it on, auto-advance pauses at the prompt; controls test covers both.
- **T2-09** (done, round 5) Gate trace inside the Math panel only: a small live m/h/n (and V) trace, labelled in plain
  words, in the membrane stages. Files: js/ui.js (math panel), js/tour.js. Done: canvas in the Math panel; no
  cost when the panel is closed.
- **T2-10** (done, round 6) Stage labels and titles in one voice (education E17/E18): label "Tipping point", "Recovery";
  titles "The rise (depolarization)", "The fall (repolarization)", "The dip below rest"; meter words `at rest /
  rising / positive / falling / dipping below rest / recovering`, meter label "Inside of the cell, compared with
  outside". Files: js/narration.js, js/tour.js (meter words), index.html. Done: top bar, titles and meter agree.

## T0 / T4 (added after the round-4 reviews)
- **T0-14** (done, round 5) Tablet portrait 768×1024: the Math bottom sheet covers the narration card and leaves almost no scene; at 1024×768 the scene is a clipped sliver (design 4 R3). Fix: in the sheet layout collapse the narration automatically while Math is open (restore after), cap the sheet at 45 % of the height, and keep the scene's top half visible. Files: index.html (round-4 touch CSS), js/ui.js. Also (bughunter 4 B2, B3): at 1024×768 touch the narration card overlaps the playback bar by 8 px; at 768 wide the step buttons are 26 px wide. Done: 768×1024 and 1024×768 shots with Math open show the scene and no overlap; every tap target ≥ 44 px or the steps collapse to a scrollable row.
- **T0-15** (done, round 5) Explore drugs on tablet sizes: the scene renders blank and "Push once" shows a teal fill (design 4 R4; may be a capture artefact mid camera-flight, and the teal is the coarse-pointer `.btn:active`/`.on` colour). Verify with a real-time run at 1024×768; fix the fill to the panel's own tint. Files: index.html, js/explore.js.
- **T3-22** (done, round 5) Recap polish (design 4 R2, partly done by the lead: lighter scrim, 28 px icons, 14 px labels; the bar's Fire again and the panel's Explore link are hidden behind it). Remaining: icons drawn with more presence (neon stroke 2 px, a faint glow) and the closing line at 15 px. Files: index.html, js/ui.js.
- **T3-23** (done, round 5) Stage 1 at 768×1024 leaves a large dead area under a tiny neuron (design 4 R5): fit the overview pose to the portrait aspect (height-limited fit). Files: js/tour.js (fitPoses).

## T3 (added after the round-3 reviews; all low)
- **T3-17** (done, round 4) Labels icon toggle: on and off states differ only by a faint border (design 3 R1). Fix: `.on` fills the icon (struct tint) or shows a slash when off; tooltip says the state. Files: index.html, js/ui.js.
- **T3-18** (done, round 4) Charge lines float ~18 px above / ~36 px below the membrane faces and read as dashed bloom at the undershoot; the white line runs through the "Sodium entering" label (design 3 R2–R4). Fix: move the lines to within ~4 px of each face (y = ±(HT + 0.08)), lower their emitted brightness so the bloom does not break into dashes, and let the label placer treat the lines as obstacles (or raise label anchors). Files: js/membrane.js, js/ions.js (tag placement).
- **T3-19** (done, round 4) ATP mark legibility: in stage 1 it is an unlabelled diamond until the label fires; in stage 8 it sits behind a K⁺ ion. Fix: draw the mark slightly larger with a 1 px outline, keep ions out of the pump's inner mouth zone while the mark docks, and show the "ATP (fuel) used" label on its first appearance each stage. Files: js/tour.js.
- **T3-20** (done, round 4) Stage 2 goes nearly pulse-free after ~10 s; keep one gentle input every ~4 s until the stage ends (choreographed, disclosed). Files: js/tour.js, js/neuron.js.
- **T3-21** (done, round 5: Explore `.on` while a scenario runs; the outward-Na⁺ channel spread was tried (prefer a free channel, wait up to 0.3 s) and halves the stacking only: near the peak a single unplugged Na⁺ channel carries the inward stream, so stacking cannot reach zero without capping the drawn inward flow, which was declined) Explore button has no `.on` state while a scenario is running (design 3 R5); stage 5 shows inward and outward Na⁺ through one channel at the same moment (three events at once): spread outward events to a different open channel when one is free. Files: js/ui.js; js/tour.js.

## T3 (added after the round-2b reviews)
- **T3-14** (done, round 3) Charge layer reads as a ~40 px grey slab that fades downward (design 2b R1): not legible as "positive face white / negative face violet" and looks like a gradient. Fix: each face as a 2 px line (or a row of small dots) along the membrane edge, white on the positive face, violet on the negative face, alpha from |V| with a floor of 0.25; delete the slab quad. Files: js/membrane.js. Done: before/after at rest, zero crossing, peak, undershoot; a non-scientist can say which side is positive.
- **T3-15** (done, round 3) Stage 2 lit dendrite segments read grey-lavender, not neon (design 2b R2). Fix: tone-map toward the signal/structure tint (same hue, +10–15 % saturation), cap the peak at ~0.85 of white. Files: js/neuron.js. Done: stage 2 t=6 before/after.
- **T3-16** (done, round 3) Race / energy bench: the bare-axon pulse is a hard-edged rectangle and the myelinated axon's halo is oversized (design 2b R5, partly). Fix: a soft longitudinal falloff (narrow bright core, trailing fade) on the bare pulse, halo under ~12 px. DECLINED part of R5: lighting only the current node and the one before it, because the model's spike spans all drawn nodes at once (non-negotiable: the spike is a long wave). Files: js/explore.js (bench shader/glow). Done: race mid-run before/after.

## T3 — Prestige polish

- **T3-01** (done, round 2) Narration panel rhythm (design D1/D2): body 14 px / 1.6, 12 px gap under the title, first
  paragraph `--text`, second `--text-2`; stray bottom hairlines removed (hold bar into the panel border; scale
  note border hidden when the meter is hidden); stable panel height across stages 1–8. Files: index.html (CSS),
  js/ui.js. Done: the panel's bottom edge does not move between membrane stages; no double hairline.
- **T3-02** (done, round 2) Ion halos and bloom balance in the membrane scenes (design D4): smaller, dimmer halos on
  ions not crossing (glow radius −40 %, alpha ~0.35, opacity ~0.55), ~25 % fewer idle bath ions, bloom strength
  ~0.35 / threshold ~0.5 in membrane stages (per-stage override), so only ions at a pore are the brightest
  thing. Files: js/ions.js, js/scene.js, js/tour.js. Done: before/after at stage 4 and presenter 1920; the
  channels read with more contrast than the bath; walkthrough label checks still pass.
- **T3-03** (done, round 2) White signal clipping (design D5): the dendrite pulses (stage 2), the myelin race and energy
  bill top axon, and the stage 9 head blow out to pure white with wide haze. Cap the pulse colour at the
  `--text` white × 0.9, narrower pulse, bare axon in `--struct` at higher opacity. Files: js/neuron.js (pulse
  shader), js/explore.js (bench axons). Done: node rings and internodes stay visible at the peak.
- **T3-04** (done, round 3) Top bar (design D6): visited steps brighter than future ones (`.step.past` → `--text-2`),
  12 px labels kept down to ~1180 px (hide the brand subtitle first), Explore and Math buttons in the same
  style with an `.on` state, scenario tag not duplicated. Files: index.html. Done: at 1280 the labels still
  show; one button style.
- **T3-05** (done, round 6; earlier: the panel's duplicate Fire again is gone (recap), Labels is an icon toggle, tooltips everywhere; remaining: prev/next/Fire hidden in Explore, icon stroke consistency) Bottom bar (design D7, minus the speed removal, which the plan keeps): `#cLabels` as an
  icon toggle with a tooltip, consistent 1.5 px icon strokes, no double outline next to the speed segment,
  prev/next/Fire hidden in Explore (scenarios have their own), the panel's duplicate "Fire again" replaced by
  the recap (T2-05). Files: index.html, js/ui.js. Done: bar has one visual language; nothing duplicated.
- **T3-06** (done, round 3) Type scale (design D8): 12 / 14 / 16 / 24 (+ 32 presenter); no 11 px or 12.5 px; unused
  600 weight dropped from the font request. Files: index.html. Done: every font-size in the CSS is on the
  scale; `#scaleNote` and `#meterEnds` at 12 px.
- **T3-07** (done, round 5) Presenter mode for a projector (design D9): title clamp(28px, 2.4vw, 44px), 16 px eyebrow,
  one-sentence caption (no numbers) from the stage's first sentence, strip 40 px buttons, 0.7 opacity with
  auto-hide after 3 s idle, subject centred (no panel offset). Files: index.html, js/ui.js, js/tour.js. Done:
  legible at 1920×1080 from the back of a room (screenshot in compare page).
- **T3-08** (done, round 4) First impression (design D10): a 1.2 s line-art neuron mark drawing itself on load, then a
  0.6 s fade to the overview; the proper page title and a favicon (SVG, neon line neuron). Files: index.html
  (loading, favicon), js/scene.js or js/tour.js (doneLoading timing). Done: no bare first frame; favicon shows.
- **T3-09** (done, round 6) Stage transitions and motion: 250 ms pause after the text swap before the camera dive;
  eased panel/menu open and close; Explore menu / settings / help fade+slide 160 ms; reduced motion respected.
  Files: index.html, js/ui.js, js/scene.js. Done: nothing pops in abruptly (frame-by-frame check).
- **T3-10** (done, round 4: all panels fit at 1440×900 without clipping; rate 810 px and dendrite 823 px still pass the 780 px target only via the longer text, which is the education owner's) Explore panel density (design nits): refract/drugs/ms controls stacked too densely and
  clipping (see T0-03); one row per control group, 8 px grid, readout placeholders never show "-". Files:
  js/explore.js, index.html. Done: nothing clips at 1440×900 and 1280×800.
- **T3-11** (done, round 5) Membrane scene craft: the grey floor slab under the membrane reads muddy (−40 % brightness
  or remove); stage 8 pump sits under the panel edge (camera +40 px or a label); stage 10 vesicle fill dots
  halved (the charge layer is T1-09). Files: js/membrane.js, js/tour.js, js/synapse.js. Done: before/after
  shots at stages 4, 8, 10.
- **T3-12** (done, round 3) Small UI nits (design §3): collapse chevron alignment, `#narrTab` as a 32×32 icon button,
  meter dot glow 4 px, meter end words merged to one row, settings anchored under the gear, help table
  alignment, Explore menu description one line, `.btn.outline/.primary/.on` collapsed to `.btn` + `.btn.on`.
  Files: index.html, js/ui.js. Done: each nit checked off in the commit message.
- **T3-13** (done, round 3) SVG icons on every control with one stroke and size, and tooltips with shortcuts. Files:
  index.html, js/ui.js. Done: no text-only toggles; every control has a `title`.

## T4 — Reliability
(C-numbers refer to `reports/night2/round1_compat.md`; WebKit, Firefox and Chrome all start from file:// today)

- **T4-01** (done, round 3) Offline = permanent "Loading the neuron…" with no message (C1, C2, C8, severity 5): the boot
  module's static imports from jsDelivr fail, so nothing runs. Chrome blocks module imports between file://
  files, so a vendored import map will NOT fix double-click. Fix: `tools/vendor-three.js` downloads the pinned
  three@0.160.0 core + the 8 addons (and their dependencies, 18 files, listed in C2) once and writes ONE
  classic script `vendor/three-bundle.js` (a tiny module registry; exposes `window.THREE` and `NF.addons`),
  committed to the repo; index.html loads it with a plain `<script src>` and drops the import map and the CDN;
  the Inter variable woff2 is self-hosted in `vendor/fonts/` with `@font-face` and a system-font fallback; a
  classic-script watchdog replaces the loading text with a plain message if `NF.appInstance` is not set after
  ~8 s. Files: index.html, tools/vendor-three.js (new), vendor/ (new), tools/engines-test.js, README.md.
  Done: `node tools/engines-test.js` passes in Chrome, WebKit and Firefox from file:// with ALL network
  blocked; console clean; the walkthrough and all tests still pass; README says "works offline".
- **T4-02** (done, round 4) No quality fallback on a weak GPU (C6): software GL gives 15–26 fps at DPR 1 and 6–8 fps at
  DPR 2 with throttle; `fps.value` cannot read below ~20 because dt is clamped. Fix: measure fps from
  unclamped elapsed time; a Graphics setting (High / Balanced) in settings; automatic fallback (DPR → 1, then
  bloom off) when fps stays under ~50 for 3 s, with a one-line note in settings saying it happened. Files:
  js/tour.js (frame loop, fps), js/scene.js (renderer DPR, composer), js/ui.js, index.html. Done: forced
  slow-mode test (CPU throttle 20× or SwiftShader) shows the fallback kicking in; normal machines unchanged.
- **T4-03** (done, round 4) Touch/tablet (C4, C5): tap targets are 30–32 px; at 768 px wide the narration and Math
  panels leave ~72 px of scene. Fix: `@media (pointer: coarse)` raises `.btn`, `.step`, `.seg button` to
  44 px; under ~900 px, opening the Math panel collapses the narration (or the Math panel becomes a bottom
  sheet); touch orbit and pinch already work. Files: index.html, js/ui.js. Done: 1024×768 and 768×1024
  screenshots with every control tappable (Playwright hasTouch), nothing overlapping.
- **T4-04** (done, round 5) Projector legibility is T3-07 (C3). Done when T3-07 is done and the 1920×1080 presenter
  screenshots are in the compare page.
- **T4-05** (done, round 3) Engines test in the verification loop: `tools/engines-test.js` runs Chrome + WebKit +
  Firefox (Playwright builds are in `~/Library/Caches/ms-playwright/`), reports console text, and is listed in
  README and PROGRESS. Firefox's harmless three.js varying warning is noted. Files: tools/engines-test.js,
  README.md. Done: one command checks all three engines offline.

## T5 — Only after T0–T4
- Squid / mammalian preset; AIS-initiation + back-propagation close-up; place-your-own synapses.

## T3 (added after the round-6 reviews; low)
- **T3-26** (done, round 7) Prediction card (design 6 R1/R2): it covers the soma and the narration behind it answers the question; the reveal shrinks the card and jumps its top edge; the first row shows a focus ring on open. Fix: place the card in the lower third (or right of centre over empty scene), hide `#narrBody` while a question is open, keep the card's top edge fixed and cross-fade rows → reveal, no initial focus ring (`:focus-visible` only). Files: index.html (round-6 predict CSS), js/predict.js. Done: before/after at 1440×900.
- **T3-27** (done, round 7) Tablet sheet (design 6 R3): the gate-trace chart uses under half the sheet width and the scene shows through the sheet. Fix: `#math` solid fill under 900 px (`--panel-solid`, no alpha), chart `width: 100%` of the content box. Files: index.html, js/trace.js. Done: 768×1024 shot.

## T3 (added after the round-5 reviews; low)
- **T3-24** (done, round 6) Tablet Math sheet: design 5 R3/R4 asked for a 16 px gap above the playback bar and a solid fill with a bottom fade (the lead set bottom 88/96 px and `--panel-solid`; the bottom fade and a re-shoot remain). Files: index.html. Done: 1024×768 and 768×1024 shots with Math open.
- **T3-25** (done, round 6) Gate trace: band labels now read "all"/"none"; a 160 px canvas and a note line were added. Remaining from design 5 R1: start the traces at the axis (done for short buffers), consider a 2 px V line. Files: js/trace.js.

## Done in round 8 (from Later)
- Stage 8 → 9 bridge sentence (audit #3); MS slider label "Warmth (a hot bath or fever)"; prediction card at +160 px and centred between panels when Math is open; recap centred in the free width (180 px of air at 1440, 116 at 1280); MS and adding-inputs panels no longer clip at 1440×900; trace legend spacing; scrim 40 ms ahead of the menu; meter thumb 8 px inside the track ends; stage 9 "rebuilt at each node in turn"; spike-size myth "close to full size; only extreme input shrinks them".

## Discovery pass 3 (round 9): no T0 in design, science or education
- Design: tour and UI 4–5; stage 3 dive wash, Toxins-and-drugs panel density, Math panel trace at a stage start, and the 1280×800 outcome scroll (fixed in round 9) are the remaining 3s (`reports/night2/discovery3_design.md`).
- Science: tour mean 4.3, Explore 4.0; six Later nits (`discovery3_science.md`): kplus readout's heart sentence over-reaches; MS "blocked" readout's heat line at any temperature; stage 9 "in turn" vs nodes lit together; two small universals and a 0.2–1 vs 0.3–1.7 mV mismatch; the trace's m/n are per-gate shares; stage 8 omits the K⁺ half of the refractory period.
- Education: stages 3–5, scenarios 4–5; two T2 stage-6 wordings fixed in round 9; the rest Later (`discovery3_education.md`).

## Later (nits logged, not scheduled)
- Bug hunt 9 (severity 1): focus falls to body after ArrowLeft cancels a pending prediction card and after "Fire again" on the recap; Help is not a focus trap (Tab leaves it); at 1024×768 the prediction card covers ~35 px of the dimmed narration panel; `showRecap()` could show over a pending card if called directly (normal play cannot).
- Discovery 2 science (T0s fixed on main): stage 8 → 9 bridge sentence still missing (audit #3, S4); the recap's "forward only" and the spike-size myth's "unless extreme" are firmer than the model, whose peaks fall to about +30 mV at the lowest firing input (S5); blood-K⁺ button label, stage 9 body wording, "same width" drawing, one late outward-Na⁺ label in stage 6 (S6–S9). Audit list: 41 done, 6 partly (14, 20, 33, 42, 43, 47), 2 not done (3, 50).
- Discovery 2 education Later: gate-trace legend without the letters; refractory readout "a spike cannot run backwards into the patch it has just left"; MS slider label "Warmth (a hot bath or fever)"; stage 6 "trickling"; stage 8 pump sentence shorter; hide the pump part label in Explore scenarios that do not involve it.
- Fixer X notes: the prediction card's left edge (+120 px) still crops the soma glow slightly at 1440 (+160 px would clear it); with Math open the card overlaps the Math panel; the wider tablet trace fills only its left part until the 8 s window is full.
- Discovery 2 design (all views 4–5 except): stage 3 dive passes through a full-frame lavender wash for ~1 s (D2); Toxins and drugs is the densest panel (D3); the recap card sits flush against the narration panel at 1440 (D4); Math panel legend spacing cramped and the trace looks empty at a stage start (D5); myths screen is a wall of equal cards (D7); MS and adding-inputs panels clip their footnote at 1440×900 (D8). The myelin-race "loading mark" frames (D1) were the screenshot tools firing inside the 1.2 s title card; the tools now wait 1.6 s.
- Explore open: start the scrim ~40 ms before the panel so the scene art never crosses the list rows (design 6 R4); meter thumb at least 8 px inside the track ends (R5).
- Prediction Q4 (before stage 9) asks about something not yet shown (education 6 E3); "Back to the tour" sits in the top bar, far from the bottom bar (E6).
- Energy myth truth line tweak (education 5 E4); Help Words list scrolls inside its card without a cue (E5); recap line 8's "plugs" leans on stage 5 (E6).
- Presenter caption fades the scene behind it with a text shadow only; if ions still collide at 1920 (design 5 R2), shift the membrane pose 8 % right in presenter mode.
- Tablet: the Math sheet auto-collapse applies under 900 px; at 1024×768 with both panels open the scene is a narrow strip (fixer P): raise the threshold to ~1160 px if a reviewer flags it. Stage 1 at 768×1024 still leaves empty space below the neuron (the neuron is 4× wider than tall); a portrait layout with the card below the scene would be a larger change.
- Recap lines 13 px and closing 15 px are off the 12/14/16/22 scale (fixer Q, per the design request); the type-scale check lists them as the only exceptions.
- Outward Na⁺ near the peak still shares the one unplugged channel with inward ions (~520 of 5,763 probe samples with > 2 events); the honest alternative is a second unplugged channel at a 0.95 threshold, which would also change the plug count the Explore refract readout quotes.
- Recap could mention the pump restoring the balance (done: closing line); the myths list now has ten rows (determinism, energy): check it still fits at 1280×800 (it scrolls inside the panel if not).
- Graphics row: an optional permanent line "Balanced: softer glow, runs better on slower screens" (education 4 E8).
- Meter state word at the peak reads "positive" next to the end label "positive" (education 3 E8): use "at its highest".
- Speed buttons "0.25× 0.5× 1×" and the stage numbers are digits on the main screen (education 3 E6); accepted as controls.
- The pump sits partly under the panel edge at stage 8 (framing).
- Charge-line exponent 0.7 lifts small voltages (science 3 S5); disclosed only in code; add to the Rest Math note if the layer is touched again.
- Charge layer: the |V|^0.7 exponent lifts small voltages so they stay visible (science 2b S6); say so in the Rest Math note when T3-14 redraws the layer.
- MS Math: optional "Severe damage is not rescued." (science 2b S5).
- Glossary "pump" could add "restoring the balance" (science 2b S7).
- Glossary underlines repeat for terms already met in an earlier stage (design 2b nit); consider underlining each term once per session, max two per paragraph.
- Stage 6/7 ion labels fade to near-invisible dark teal at partial alpha; fade background and border with the text.
- Panel fill ~0.92 so channel silhouettes do not show faintly behind the narration text.
- Help card title "Help" (holds shortcuts + Words).
- Race and Refract bodies give no "so what" before the action (education 2b E4).
- Stage 6 picture settles ~6 s before its words end (education round-2 E8); a replay like stage 9's is the model to copy if T0-07 does not solve it.
- Stage 9: between replays the axon is quiet for ~6–8 s (design nit); consider restarting 2 s earlier.
- Stage 9 presenter at 1440: soma touches the left frame edge; shift the target ~4 % right.
- TEA caps: a 1 px brighter cyan outline would read as a deliberate cap.
- Stage 10 "slowed ~2,000×" in the clock line is a number on the main screen (education E9); consider "slowed a lot" or Math only.
- Hyperkalemia buttons now read 5 / 7.5 / 10 / 15 / 20 (mM): digits on the main screen as a control label. Consider word labels (Normal / A bit more / Double / Triple / Four times) with the mM in Math.
- Noise readout switches to digits above ten tries ("61 times"); cap the tally or spell larger numbers.
- The T3-01 "stable panel height" idea was tried (624 px minimum) and dropped: short stages looked empty. Accept the height following the text.
- A stock (non-Playwright) Firefox has not double-clicked index.html (C10); ask the user to try once.
- Firefox-only three.js warning "Output of vertex shader ... not read by fragment shader" (C9): remove the unused varying if cheap.
- Audit #42 time-warp badge (the per-stage slowdown varies 1,100–22,000×; "several thousand" is honest).
- Audit #50 optional demos (refractory curve, strength–duration, accommodation).
- Replace "Fire again" with "Replay" before the first spike (education E19).
- Speed tooltip "Speed (slower still)".
- Orbit/zoom extremes in stages 3, 5–8 unchecked (same pose as 4).
- Labels off then on shows nothing until the next crossing (by design).
- Auto-advance off: stage 1 holds with a 0 % bar and no hint (by design; a hint could go in the help).
- Narration collapsed hides the stage-10 end prompt (bar still has Fire again; recap T2-05 fixes it).

## Blocked
(none)

## Done
(none yet)
