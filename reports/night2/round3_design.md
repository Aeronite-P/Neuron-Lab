# Round 3 design review (fresh eyes, read-only)

Judged from screenshots only: `round3/walk_1440`, `round3/explore_1440`, `round3/ui_1440`, plus T3-04/12/13/14/15/16, T0-12/13, T1-10/11. Scores are clarity / calm / beauty / UI, 1-5.

## 1. Scores (before -> after)

| Item | Clarity | Calm | Beauty | UI |
|---|---|---|---|---|
| Stage 2 (violet pulses) | 3 -> 4 | 4 -> 4 | 3 -> 4 | 4 -> 4 |
| Stage 5 (Na+ leaving) | 3 -> 4 | 3 -> 3 | 4 -> 4 | 4 -> 4 |
| Charge lines (stages 4/7) | 2 -> 4 | 3 -> 4 | 3 -> 4 | n/a |
| Glossary card | 3 -> 4 | 4 -> 4 | 3 -> 4 | 3 -> 4 |
| Help overlay | 3 -> 4 | 4 -> 4 | 3 -> 4 | 3 -> 4 |
| Top bar 1440 | 3 -> 4 | 4 -> 4 | 3 -> 4 | 3 -> 4 |
| Top bar 1280 | 3 -> 4 | 4 -> 4 | 3 -> 4 | 3 -> 4 |
| Meter row | 3 -> 4 | 4 -> 4 | 3 -> 4 | 3 -> 4 |
| Explore race | 4 -> 4 | 3 -> 4 | 3 -> 4 | 4 -> 4 |
| Labels toggle (icon) | 4 -> 3 | 4 -> 4 | 3 -> 4 | 4 -> 3 |
| Pump ATP mark | 3 -> 3 | 4 -> 4 | 3 -> 3 | n/a |

Remarks per row:
- Stage 2: pulses now read violet and stay below white (compare T3-15 before/after, the lower-right grey streak is gone). Stage 2 is very quiet after about 10 s (w011, w012 show almost no pulse), so the focal event is weak in the second half.
- Charge lines: the grey-green slab under the membrane is gone and the build-up reads as polarity (white inside at the peak, violet inside at the undershoot, both pale at the zero crossing). This is the clearest improvement of the round.
- Top bar 1280: labels are kept down to 1280 (T3-04 1280 shows full names and the subtitle dropped). Explore and Math are the same style.
- Rendering with the local three.js bundle looks identical to round2b (checked s4 and the presenter frames); no difference noticed.

## 2. Regressions

### R1 (low): Labels icon toggle loses its on/off legibility
Evidence: ui_labels_off_s06 vs the on frames. The tag icon is the only control in the bar with no word, and on versus off differ only by a faint border and a slightly brighter glyph (about 1 shade). At a glance you cannot tell which state it is in. Before, the word "Labels" plus a filled chip was explicit.
Fix: on state = filled chip (same fill as the active speed segment) with a full-brightness glyph; off state = no chip with the glyph at about 55% alpha. Keep the tooltip text as "Labels on / Labels off".

### R2 (low): ion label is crossed by the new white charge line
Evidence: w026_s4_t8, label "Sodium (Na+) entering the cell" sits at y 565 and the inside face line runs at y 566 straight through its text. Round 2b did not have this because the slab was a fill.
Fix: draw HTML labels above the canvas with a solid near-black chip fill (alpha 0.9) so the line is occluded, or nudge labels at least 12 px away from the two face lines.

### R3 (low): charge lines float off the membrane faces
Evidence: stage 4 and 5 frames. The top line sits about 18 px above the lipid heads and the bottom line about 36 px below at the left, so the pair reads as parallel guide lines rather than "the faces of the membrane". The asymmetry makes it look off-centre.
Fix: pull both lines to about 6 px off the head layer (a symmetric offset in world units, not screen), so they hug the membrane.

### R4 (low): stage 7 line has dashed bloom segments
Evidence: w046_s7_t4.8. The lines show a segmented bright dash glow (white at the top, violet at the bottom) rather than one continuous glow. It looks like a banding artefact of the blur mask.
Fix: blur the glow along a continuous strip, or drop the glow to 0 and keep the 2 px core only.

### R5 (nit): Explore button has no `.on` state in explore scenarios
Evidence: race_a/race_b and T3-04 explore_ms. The button is unstyled while an Explore scenario is running (the scenario name plus "Back to the tour" is the only cue); it has a border only when the menu is open (ui_explore_menu). Since the brief says Explore gets an `.on` state, it is inconsistent.
Fix: set `.on` while any scenario is active, as well as while the menu is open.

## 3. New items at 3 or lower

- Pump ATP mark (clarity 3, beauty 3): in stage 1 (T1-11 stage01_atp_docked) it is a small lavender diamond at the pump base with no label, so it reads as a stray dot. In stage 8 (stage08_atp_used_occluded) the "ATP (fuel) used" label points at a mark that is almost invisible and half-covered by a teal K+ ion. Fix: show a label "ATP (fuel)" for the first 3 s of the docked state in stage 1, and in stage 8 hold the used mark at full brightness for 1 s and keep ions out of a 24 px radius.
- Stage 5 Na+ leaving (calm 3): T1-10 shows the entering column and the leaving ion in the same channel (x about 1210 to 1265) plus a K+ pair leaving at lower left, which makes three events. The "leaving" label is clear, but the two orange flows in one channel are hard to separate. Fix: pick a different channel for the outward ion (a pump-side channel at x about 940) or delay it until the entering stream has stopped.
- Stage 2 second half (clarity 3): see remarks above. Fix: re-seed one pulse about every 3 s so there is always one violet pulse travelling.

## 4. Later nits

- Meter row: the state word ("positive", "less negative") is the same dim grey as the label and separated by a single space, so it reads as part of the label. It also echoes the end word "positive" on the track row below it. Fix: state word at full text brightness; or hide the end word that matches.
- Help overlay: the inner scroll cuts a line of text at the top and bottom edge with no fade (T0-13 scrolled shows a half "pass." line, ui_help shows "inactivation" cut at the bottom). Fix: 16 px fade masks at both ends of the scroll area (masks are allowed).
- Top bar: visited steps are brighter than future ones, but only by about one shade (w046 crop); stages 1-6 against 8-10 are hard to tell at a glance. Fix: visited at 85% alpha, future at 45%.
- Glossary card at 1440 covers part of the neuron during stage 1 (T0-12); acceptable, but it sits level with the term, which is right.
- Race: after arrival the myelinated axon stays at a very bright white glow with a wide halo (race_b), which is heavier than the bare axon's soft glow. Fix: settle it to about 60% after 1 s.
- Stage 8 label "ATP (fuel) used" sits on top of the neighbouring channel; offset it above the membrane.
- Settings popover (ui_math_closed_settings) overlaps ion dots at the top right; add a solid panel fill.

## 5. Keep

- Two thin charge lines replacing the slab (T3-14) - clearly better, and the side swap at zero is intuitive.
- Violet dendrite pulses capped below white (T3-15).
- Bare-axon pulse as a soft glow with a trailing fade (race_a) - reads as signal travel.
- Glossary card beside the panel, level with the term, two lines at most.
- Help overlay layout: "Help", "Keyboard shortcuts", "Words", darker scrim, centred between the bars.
- Top bar at 1280 with full labels, matching Explore/Math buttons, scenario tag gone.
- Meter end words on one row, the collapse chevron aligned, the icon `#narrTab`, and settings under the gear.
- Explore menu at 608 px wide; the list is clean and well spaced.
- "Sodium (Na+) leaving the cell" label wording (T1-10).
