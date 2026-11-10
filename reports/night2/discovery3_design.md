# Discovery pass 3: design review (fresh eyes, read-only)

Evidence: `screenshots/night2/discovery3/` (walk_1440 sheets 00-13, ui_1440/1280/1920, explore_1440/1280/1920). The prediction card and Myths have no discovery3 frames (the harness did not capture them); the card is judged from `screenshots/night2/R8/predict_math_1440.jpg` (post-move) and Myths is carried from discovery 2. Scores are c/c/b/u (clarity/calm/beauty/UI), 1-5; D2 = discovery-2 score.

## 1. Scores

| View | Now (c/c/b/u) | D2 (c/c/b/u) | Note |
|---|---|---|---|
| Stage 1 overview | 4/4/4/4 | 4/4/4/4 | |
| Stage 1 membrane | 4/4/4/4 | 4/4/4/4 | |
| Stage 2 input | 4/4/4/4 | 4/4/4/4 | |
| Stage 3 tipping point | 4/3/3/4 | 4/3/3/4 | dive still crosses a full-frame lavender slab (w015); see D1 |
| Stage 4 rising | 5/4/4/4 | 5/4/4/4 | |
| Stage 5 peak | 4/4/4/4 | 4/4/4/4 | |
| Stage 6 falling | 4/4/4/4 | 4/3/4/4 | halos calmer at 1440 and 1920 |
| Stage 7 undershoot | 4/4/4/4 | 4/4/4/4 | |
| Stage 8 reset | 4/4/4/4 | 4/4/4/4 | |
| Stage 9 travel | 4/4/4/4 | 4/4/4/4 | bridge line from 8 lands well |
| Stage 10 synapse | 4/4/4/4 | 4/3/4/4 | clock panel now quiet |
| Stage 10 recap | 4/4/4/4 | 4/3/3/3 | now centred in free width, gutter fine, scene dimmed not shrunk |
| Explore 1 Myelin race | 4/4/4/4 | 4/4/4/4 | |
| Explore 2 Firing twice | 4/4/4/4 | 4/4/4/4 | "Second push: ..." placeholder is slightly raw |
| Explore 3 Stronger input | 4/4/4/4 | 4/4/4/4 | |
| Explore 4 Toxins and drugs | 4/3/3/3 | 4/3/3/3 | D2 item below |
| Explore 5 MS | 4/4/4/4 (1440), 4/4/4/3 (1280) | 4/4/4/3 | fits at 1440 now; result clips at 1280x800 |
| Explore 6 Adding inputs | 4/4/4/3 | 4/4/4/3 | stray "..." line and 3-row pills remain |
| Explore 7 Too much potassium | 4/4/4/4 | 4/4/4/4 | |
| Explore 8 Energy bill | 4/4/3/4 | 4/4/3/4 | bare-axon slab still flat, accepted |
| Explore 9 Random channels | 4/4/4/4 | 4/4/4/4 | |
| Math panel + trace | 4/3/3/3 | 4/3/3/3 | D3 |
| Explore menu | 5/5/4/5 | 5/5/4/5 | |
| Settings | 4/5/4/4 | 4/5/4/4 | |
| Help | 5/5/4/4 | 5/5/4/4 | |
| Presenter 1440 (s9) | 5/5/4/4 | 5/5/4/4 | |
| Presenter 1920 (s6) | 5/4/4/4 | 5/4/4/4 | |
| Narration collapsed | 4/4/4/4 | 4/4/4/4 | |
| Myths (not re-captured) | 4/4/3/3 | 4/4/3/3 | carried, unverified; capture it next pass |
| Prediction card (R8 frame) | 4/4/4/4 | n/a | right of centre, narration dimmed, does not collide with Math panel |

## 2. Items

### D1: Stage 3 dive wash (stage 3, 1440; `walk_1440/w015_s3_t3.jpg`)
For about a second after the stage-2 to 3 swap the frame is filled edge to edge with a lavender axon wall that reads as a soft gradient wash, and the narration panel sits on it. Off-rule (no gradients, calm) and the one remaining beauty 3 in the tour. Fix: keep the camera dive but fade the wall's opacity to about 0.25 while the camera is within one axon radius, or stop the dive at that distance so the wall never exceeds about half the frame.

### D2: Explore 4 Toxins and drugs (`explore_1440/drugs_tea.jpg`, `explore_1280/drugs_lidofast.jpg`)
Still 3 on beauty and UI. Four control groups plus a tally in one panel; the TEA result is a single lone white bar in the "Spike sizes" strip, and the scene is the same membrane for every drug, so the choice changes almost nothing the eye can see. At 1280x800 the panel ends mid-way through the voltage readout. Fix: make the active drug visible on the membrane (TTX caps over the Na channels, TEA plugs on the K channels, lidocaine dots in the Na channel pore) and draw the tally marks at the spike's relative height so TEA's wide spike is visibly different; drop "Push once" when a drug is on and the tally is shown.

### D3: Math panel with trace (`ui_1440/ui_math_open.jpg`, `ui_1280/ui_math_open.jpg`)
Still 3 on beauty and UI. At the start of stage 4 the chart is an empty grid with two stubs a few pixels long; the legend sits 8 px above the first paragraph with no rule; ion discs show through the translucent panel behind the text; the bottom text clips mid-line. Fix: pre-roll the trace (draw the whole resting section so it has length on arrival), give the legend 16 px below and a hairline, raise the panel background to about 0.92 opacity, and end the scroll on a line break.

### D4: Explore at 1280x800 clips the answer (`explore_1280/ms_moderate38.5.jpg`, `dendrite_inhib.jpg`, `drugs_lidofast.jpg`)
UI 3 at 1280 only. The panel is clamped to the viewport; the result sentence ("Blocked." / "No spike.") is cut under the fade and the user must scroll inside the panel to read the outcome, which is the point of the experiment. Fix: at heights under 900 px move the result line above the controls, or shrink the body copy to one paragraph while a result is showing.

## 3. Later (nits)
- Explore 6: stray "..." line under the five pills (`explore_1440/dendrite_together_mid.jpg`); merge to two rows or hide until a run.
- Explore 2: "Second push: ..." placeholder reads unfinished; use "waiting".
- Narration collapsed: the keyboard focus ring on the active stage tab is a heavy white box (`ui_narr_collapsed.jpg`); use `:focus-visible` only.
- Help list is cut at the panel bottom without a visible "more" cue at 1440 (words section); add the fade.
- Stage 1 first 2 s: the overview shows the whole neuron with the narration panel overlapping the soma on the left at 1440; shift the camera slightly right.
- Explore 8 bare-axon slab is flat grey-lilac; add node-free texture or accept.
- Myths: needs a frame in the next harness run (no evidence this pass).

## 4. What is excellent
- The stage 4 to 6 membrane sequence: one event per stage, strict colour meaning, glow restrained.
- Prediction card: right of centre, fixed top edge, narration dimmed behind; reads as a pause, not a modal.
- Recap now sits in the free width beside the narration and the ten-icon grid is clear.
- Stage 9 and 10: the spaced node row and the vesicle cloud are calm and legible; the stage 8 bridge sentence ties the story together.
- Explore menu, Help, Settings and Presenter mode are polished and consistent across 1280, 1440 and 1920.
- Explore footnotes now fit at 1440; MS, race and energy scenes are clean.
