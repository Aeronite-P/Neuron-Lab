# Round 5 design review (fresh eyes, screenshots only)

Scores are clarity / calm / beauty / UI, out of 5. New items are scored outright; changed views are before -> after.

## 1. Scores

| View | Clarity | Calm | Beauty | UI | Note |
|---|---|---|---|---|---|
| Gate trace in Math panel (1440) | 3 | 4 | 3 | 3 | Right idea, too small and too quiet. See R1. |
| Presenter 1920 | 4 | 4 | 4 | 4 | Strong hierarchy. Caption collides with scene objects (R2). |
| Presenter 1440 | 4 | 4 | 4 | 4 | Same issues; caption wraps with a one-word orphan. |
| Recap (1440, 1280) | 4 -> 4 | 4 -> 4 | 3 -> 4 | 4 -> 4 | Neon icons and solid panel work. Third look passes. |
| Stage 8 | 4 -> 4 | 4 -> 4 | 4 -> 4 | 4 -> 4 | Pump is clear of the panel and is the focal event. |
| Stage 10 | 4 -> 4 | 4 -> 4 | 4 -> 5 | 4 -> 4 | Vesicle dots halved, now calm. Orbit at 34 deg tilt keeps the cleft readable. |
| Tablet 1024x768, Math closed | 4 | 4 | 4 | 4 | 18 px clearance above the bar. |
| Tablet 1024x768, Math open | 3 | 3 | 3 | 3 | Both sheets open at once, 10 px from the bar (R3). |
| Tablet 768x1024, Math closed | 4 | 4 | 4 | 4 | Only a chevron remains of the narration. Clean. |
| Tablet 768x1024, Math open | 3 | 3 | 3 | 3 | Sheet is too translucent and 10 px from the bar (R3, R4). |
| Portrait overview (stage 1) | 3 | 4 | 3 | 4 | Neuron is small, large void below. Fit is correct but timid. |
| Explore drugs, tablet 1024 | 4 | 4 | 4 | 3 | Panel list clipped mid-row. |
| Explore drugs, tablet 768 | 4 | 4 | 3 | 4 | Panel hides about 45 % of the membrane. |
| Explore button lit | 3 | 4 | 3 | 3 | Only the label brightens; see Later. |

## 2. Regressions and new defects

### R1 Gate trace is too small to read (new feature, medium)
Evidence: `T2-09/stage04_math_trace.jpg`, `round5/ui_1440/ui_math_open.jpg`.
- The V band is about 40 px tall, from +40 down to -80 mV.
- The gate band is about 50 px tall.
- The traces start about 65 px in from the left axis, so the left fifth of the canvas is empty.
- Early in a stage (`ui_math_open.jpg`) both bands are nearly blank apart from a dot.
- The ticks mix "+40 mV", "0" and "-80" with a bare "1" and "0". The 0 sits next to +40 and reads as a second axis.
Fix: grow the canvas to about 296x160. Give V 60 % of the height. Start the traces at the axis, with tick labels inside the left gutter at about 28 px. Label only +40 mV and -80 mV on V. Label the gate band "open" at the top and "shut" at the bottom instead of 1 and 0, which also removes two numbers. Rename "sodium plug off (h)" to "sodium plug open (h)" or "sodium plug (h)", since "off" reads ambiguously. Pre-draw a faint full-width baseline so an empty trace does not look broken.

### R2 Presenter caption collides with scene objects (medium)
Evidence: `T3-07/p1920_s06.jpg` (an amber and a cyan ion sit behind "(K+) channels are"), `p1440_s06.jpg` (an ion under "The" and under "now"), `p1920_s09.jpg` (dendrite tips cross "Watch the spike" and "voltage)"). For a projector this costs legibility.
Fix, in the order to try: (a) add a left-side fade mask behind the text block, about 560x260, same near-black at 0.6 fading to 0. A fade mask is within the rules. (b) Set `text-wrap: balance` and a 44-ch max width so the caption does not orphan "open now." and "width." (c) In presenter mode, bias the camera target 8 % right so the dendrites clear the text block.

### R3 Tablet Math sheet misses the 16 px clearance (low to medium)
Evidence: `T0-14/after_1024x768_s5_coll_math.jpg`, `after_1024x768_s5_narr_math.jpg`: the sheet ends at y=679 and the bar starts at 689, a 10 px gap. In portrait the sheet ends at 935 against 945, also 10 px. Narration at 1024 has 18 px.
Fix: apply the same `bottom` offset to the Math panel as to the narration panel, so it ends at the bar top minus 16.

### R4 Portrait Math sheet is see-through over the channels (medium)
Evidence: `T0-14/after_768x1024_s5_narr_math.jpg`. Channel pores and ion dots show through the body text at y 530-700, and the bottom line is clipped mid-glyph ("Four slower n gates"). Narration is solid at the same size.
Fix: use the same solid panel fill as the recap and narration (no backdrop translucency) and fade the bottom 24 px to the panel colour so the clip looks intentional.

### R5 Gate trace missing from Math at stage 5 on tablet (low, needs confirmation)
`T0-14` frames show Math open at "Peak" with no trace. They may predate the trace commit. Re-shoot to confirm the trace appears in 296 px, in the sheet and at 768 px.

## 3. Anything at 3 or lower, one fix each
- Gate trace: R1.
- Tablet Math open, 1024 and 768: R3 and R4. At 1024, drop to a single open panel regardless of the 900 px rule if the combined panels exceed 60 % of the width. At 1024 they take 63 %.
- Portrait overview: fill the free area. Fit to the width right of the narration, or auto-collapse the narration to a chevron on portrait stage 1 so the neuron can use the full 768 px.

## 4. Later nits
- Explore button lit state: label brightness only. Add a 1 px underline or the same outline as an active tab so it matches stage tabs.
- Presenter strip: "Notes (N)" and "Exit (P)" bake key letters into labels. Fine for a presenter, but the key hint could drop to the tooltip.
- Explore drugs at 1024: the panel is clipped mid-row ("No drug. Try a push."). Snap the scroll container to a row boundary.
- Recap: a sliver of the axon peeks out on the right of the panel at 1440 (`recap_1440x900.jpg`, x 1080-1340). Hide the scene behind the recap or recentre the camera.
- Presenter title is 44 px at 1920 and 36 px at 1440. Fine, but the caption at 1440 (22 px) is the weakest projector element.

## 5. Keep
- Stage 8 pump framing: pump at the centre, label clear of the narration panel, one focal event.
- Stage 10: halved vesicle dots, tidy 34 deg tilt on the synapse orbit, green transmitter as the single event.
- Recap: neon 2 px icons, 13 px lines, solid panel, clear 15 px closing line.
- Presenter strip at 0.7 with fade after idle, and the 28-44 px title hierarchy.
- Portrait Math-closed layout: only a chevron remains, the scene is uncluttered.
- Touch step row showing only the current step.
- Clearance above the playback bar at 1024x768 for the narration panel.
