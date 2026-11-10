# Round 6 design review (read-only, fresh eyes)

Judged from: T3-09 frame sequences (open_1, open_3, close_2 viewed; others skimmed by name only), T3-05 bars, T2-10 meter shots (dipping, at its highest), T2-08 card/reveal/settings row, T3-24 768x1024, T3-25 stage4_trace, round6/ui_1440 (rising_t3, math_open). Not viewed in detail: walk_1440 sheets, round6/explore_1440, other meter words, 1024x768, stage6 trace.

## 1. Scores (1-5)

| Item | Clarity | Calm | Beauty | UI |
|---|---|---|---|---|
| Menu motion (Explore open/close) | 4 | 5 | 4 | 4 |
| Explore bar (prev/next/Fire hidden, centred) | 5 | 5 | 4 | 5 |
| Meter row with new words | 5 | 5 | 4 | 4 |
| Prediction card + reveal | 4 | 4 | 3 | 3 |
| Tablet Math sheet 768x1024 | 3 | 4 | 3 | 3 |
| Gate trace (2 px voltage line) | 4 | 5 | 4 | 4 |

## 2. Regressions

### R1 (medium) Prediction card sits on the focal subject and the narration already gives the answer away
Evidence: card_before_stage3_1440 - the card (x500-940, y305-595) covers the soma and axon hillock, the thing the stage is about; the left narration behind it reads "many arriving together add up", which answers the question. The first row also carries a heavy lavender focus ring before any user input (reads as pre-selected).
Fix: anchor the card to the lower third of the stage (above the bar, ~y560-760) so the neuron stays visible; hide or dim the narration body while a question is open (or ask before the text swaps); no focus ring on open, only on keyboard Tab.

### R2 (low-medium) Reveal reflows instead of settling
Evidence: reveal_1440 - card height drops from 290 to 136 px and the top edge jumps from y305 to y383 (re-centred), and the reveal shows one plain line with no marker of whether the pick was right or what the user chose.
Fix: keep the card top fixed (or ease height over 160 ms), cross-fade the rows into the reveal line; prefix the line with the user's pick state in words ("You said ... " / "Yes: ..."), no colour needed.

### R3 (medium) Tablet Math sheet: trace uses under half the width, and the 3D scene's label bleeds through
Evidence: 768x1024 - the chart is ~330 px wide inside a ~700 px sheet, leaving a big empty right half; the legend wraps to two rows. A ghosted "Neuron Firing" wordmark and two hairline strokes show through the sheet at y~527 and y~620 (sheet is translucent over the scene). Body text is cut at the bottom by the fade mid-line, which is acceptable, but the cut sentence at y~915 is half-visible.
Fix: make the chart fill the sheet content width (max 100%); raise sheet background opacity or add backdrop blur so scene text/lines do not read through; snap the scroll fade so the last visible line is whole or fully masked.

### R4 (low) Explore open: scene shows through list text before the scrim lands
Evidence: open_1 - the dendrite/axon art is brighter than the panel text and crosses rows 05-06 at ~half panel opacity, hurting legibility for ~1 frame group.
Fix: start the scrim fade 40 ms ahead of the panel (or make panel opacity ramp faster than the 4 px rise) so text never sits over unscrimmed bright art.

### R5 (low) Mobile-width meter shot is the only evidence for the words
Evidence: meter_* images are 400x700 crops; "dipping below rest" fits, but the thumb at dipping sits at the far left, almost on the "negative" label, so word and thumb crowd.
Fix: none needed in code if min thumb inset is >= 8 px from the track end; verify.

## 3. Anything at 3 or lower, with one fix
- Prediction card Beauty/UI (3): move it off the soma and lower it (R1).
- Tablet sheet Clarity/Beauty/UI (3): widen the chart and solidify the sheet background (R3).

## 4. Later nits
- Explore panel list: "-" index for Common myths reads as a stray dash; use a small circle or leave blank.
- Prediction rows: 40 px tall with a 1 px border; consider 48 px for touch.
- Settings row label "Ask me before key moments" is the longest in the list; the toggle is aligned, fine, but row highlight background differs from the others (hover state captured?).
- Math chart legend: two rows at 768 and the long "potassium gate open (n)" touches the panel padding at 1440; shorten labels to "Na open (m)", "Na plug (h)", "K open (n)" only if wording rules allow.
- Trace at stage start shows only a dot cluster (t~0) - fine, but add a faint baseline so the empty chart is not blank.

## 5. Keep
- Fade 160/120 ms with 4 px rise; close_2 shows the scene returning cleanly while text fades, nothing pops.
- Explore bar: four-control centred pill with equal 8 px rhythm; bar_tour vs bar_explore make the mode difference obvious.
- Meter words are plain, short, and match the thumb position (at rest / rising / at its highest / dipping below rest); zero numbers kept on the main screen.
- Prediction card typography: small grey lead-in, white question, quiet Skip link; consistent with panel language, no new colours.
- Tablet sheet sits 16 px clear of the bar; 2 px voltage line is readable against the dimmer gate lines.
