# Round 2 design review (fresh eyes, read-only)

Scores are clarity / calm / beauty / UI, 1-5, BEFORE -> AFTER. Judged from the 1440x900 contact sheets and the named before/after pairs.

## 1. Scores

| View | Before | After | Why |
|---|---|---|---|
| Stage 1 Rest | 3/3/4/3 | 4/3/4/4 | Plain words, no digits; hierarchy (bright first paragraph, 12 px under title) reads well. Still 11 lines of body plus a 4-line scale line; calm is held back by volume. |
| Stage 2 Input | 4/4/4/4 | 4/4/4/4 | Short two-paragraph body, whole panel fits with air. Unchanged, good. |
| Stage 3 Tipping point | 3/3/4/3 | 4/3/4/4 | Better wording; body is still ~12 lines with two definitions (spike, action potential) in one sentence. |
| Stage 4 Rising | 3/3/4/3 | 4/3/4/4 | "The rise (depolarization)" is a better title. Body 11 lines and repeats "crossings exaggerated" which the scale line also says. |
| Stage 8 Recovery | 3/3/4/3 | 4/3/4/4 | Clearer ("the plugs let go"); two dense paragraphs. |
| Stage 9 Travel, normal | 2/3/3/3 | 4/4/4/4 | Big win: soma clear of the panel, axon fills the stage, wave readable end to end. About 6 s of each 13 s replay is a quiet axon (see nits). |
| Stage 9 Travel, presenter | 3/3/4/4 | 4/5/5/5 | Soma and axon span the frame, title top-left, tiny strip. Best frame in the product. |
| Stage 10 Synapse | 3/3/4/3 | 4/3/4/4 | Good wording and buttons; body 11 lines. Scene is strong. |
| Explore: Toxins and drugs / TEA | 3/3/4/3 | 4/4/4/3 | TEA cap now inside the K+ channel reads as "blocked". Panel now overflows 900 px high (bottom clipped, footer cut), see F1. |
| Explore: Too much potassium | 3/3/4/3 | 4/4/4/4 | 5 / 7.5 / 10 / 15 / 20 with the unit in the label is clear; panel fits. |
| Explore presenter (race, kplus) | 2/3/3/2 | 4/4/4/4 | Compact control panel over the strip, "Back to the tour" replaces prev/next. Clean, centred, no clutter. |
| Math panel | 4/4/4/4 | 4/4/4/4 | Typography unchanged, no regression. |

Compact: S1 3/3/4/3->4/3/4/4; S2 same 4s; S3 3/3/4/3->4/3/4/4; S4 3/3/4/3->4/3/4/4; S8 3/3/4/3->4/3/4/4; S9n 2/3/3/3->4/4/4/4; S9p 3/3/4/4->4/5/5/5; S10 3/3/4/3->4/3/4/4; Drugs/TEA 3/3/4/3->4/4/4/3; Kplus 3/3/4/3->4/4/4/4; Explore presenter 2/3/3/2->4/4/4/4; Math 4/4/4/4 unchanged.

## 2. Regressions

### R1. Stage swap is not one fade: scale line and "Stage N of 10" stay visible while the body is gone
- Severity 2. Views: every stage change; worst when the panel is tall (8 -> 9, 9 -> 10).
- Evidence: `screenshots/night2/round2/walk_1440/w056_s9_t0.5.jpg` (panel is an empty box showing "Stage 8 of 10" and the NEW stage's scale line while title and body are invisible) and `w065_s10_t0.6.jpg` (same, "Stage 9 of 10" with stage 10's scale line, panel height still the old one).
- Fix: put the stage label (`Stage N of 10`), the scale line and the slider block inside the same fade group as eyebrow/title/body, so all of them go out together (180 ms) and come in together (280 ms, 4 px rise). Swap their text only while opacity is 0. Also swap the panel height at that same moment rather than letting the old height hold the empty box.

### R2. Title-to-body gap is 0 in the T0-05 1280 shot
- Severity 1 (probably stale capture). Views: 1280n.
- Evidence: `screenshots/night2/T0-05/after_s9_1280n_t6.jpg` shows body touching the title and a hairline above the footer, and the footer clipped mid-sentence at the bottom edge with no visible fade. The 1440 round-2 walk shows the correct 12 px gap.
- Fix: retake the 1280x700 shot with the final CSS; if the gap or clipping persists at <= 800 px height, confirm the `.narr` title margin-bottom (12 px) is not overridden by the compact-height media query and that the bottom fade mask is applied on the scroll container.

## 3. Views still at 3 or lower

### F1. Explore Toxins and drugs panel overflows at 900 px
- Severity 3. Views: Explore drugs, any drug state at 1440x900.
- Evidence: `screenshots/night2/round2/explore_1440/drugs_tea.jpg` (panel bottom at the viewport edge, "Spike sizes" strip and the footer cut, voltage slider squeezed).
- Fix: tighten that panel only: put the three push buttons on one row (Push once / 6 fast / 6 slow as 3 equal 32 px segments), drop the "Spike sizes (each mark = one push)" caption to 11 px with 4 px gap, and move the model footer ("A computer model of squid...") into the Math panel for Explore views. Target: panel bottom <= 760 px at 900 px viewport.

### F2. Calm on stages 1, 3, 4, 8, 10 (body volume)
- Severity 2. Views: those stages.
- Evidence: `round2/walk_1440/sheet_00.jpg` (S1), `sheet_02.jpg` (S3), `sheet_04.jpg` (S4), `sheet_09.jpg` (S8), `sheet_12.jpg` (S10): 10-12 body lines each plus a 3-4 line scale line.
- Fix: cap each body at about 8 lines (about 45 words) in the narration source. Concrete cuts: S4 delete "(the crossings here are exaggerated)" since the scale line already says it; S3 move the "also called an action potential" definition to the stage 4 eyebrow or drop it; S1 drop "Every ion (a charged atom) jiggles at random." second paragraph's first sentence into the slider caption; S10 drop the "One synapse gives the next neuron only a small nudge" sentence (it repeats stage 2).

## Later nits (views at 4 or more)
- Stage 9 normal: roughly 11-17 s of each ~13 s cycle window shows a dark, quiet axon with only the clock ticking; consider restarting the wave 2 s earlier or holding the glow trail so there is always one event on screen.
- Stage 9 presenter: the soma is cut by the left frame edge at 1440p; shift the camera target about 4% right if the title overlay allows.
- Explore kplus: the mM numbers (5 / 7.5 / 10 / 15 / 20) are digits on the main screen; acceptable as control labels, but it is a rule exception worth logging.
- Stage 1 t3 (whole neuron) leaves the bottom 40% of the frame empty; fine for an establishing shot.
- TEA caps read as half-domes hanging under the channel; a slightly brighter outline (same cyan, 1 px) would read as a deliberate cap.

## 4. Keep
- Stage 9 camera: soma right of the panel, axon spanning, wave bright and clean. Do not move it again.
- Panel rhythm: 14 px / 1.6 body, 12 px under title, brighter first paragraph, 1 px struct-coloured advance line on the bottom edge, no stray hairlines.
- Stage titles and tab labels ("Tipping point", "Recovery", "The rise (depolarization)").
- Explore presenter compact control panel plus "Back to the tour".
- Hyperkalemia button row with (mM) in the label.
- No digits in tour narration; the clock exception in 9-10 only.
