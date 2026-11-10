# Round 4 design review (fresh eyes, read-only)

Scale 1-5. Format: clarity / calm / beauty / UI. "a->b" = before->after.

## 1. Scores

| Item | Clarity | Calm | Beauty | UI | Note |
|---|---|---|---|---|---|
| Recap screen | 4 | 3 | 3 | 3 | Reads well; dense and dim, see R1, R2 |
| Common myths | 5 | 4 | 4 | 4 | Best new screen; eight "Show me" buttons are a heavy column |
| Presenter notes (N) | 4 | 4 | 4 | 4 | Wraps to two lines; fine |
| Settings row (Graphics) | 4 | 4 | 4 | 4 | Note is tight to the panel edge, no full stop |
| Load mark | 4 | 5 | 3 | 4 | Draws itself, then fades; mark is very small |
| Labels toggle | 5 | 5 | 4 | 5 | Off (slashed) vs on (filled, lit tile) is unmistakable |
| Tablet 1024x768 | 3 | 3 | 3 | 3 | Math open leaves a 300 px sliver of scene (R3); drugs scene blank (R4) |
| Tablet 768x1024 | 2 | 3 | 3 | 2 | Sheet covers the card and the scene (R3); neuron tiny; drugs blank (R4) |
| Explore: drugs | 3->4 | 3->4 | 3->4 | 3->4 | Two segmented rows now align |
| Explore: rate | 4->4 | 3->4 | 4->4 | 4->4 | Gap above chart shorter |
| Explore: dendrite | 3->4 | 3->4 | 3->4 | 3->4 | Buttons wrap raggedly (orphan "Two together + inhibition") |
| Stage 2 (gentle input) | 4 | 4 | 4 | 4 | Not verifiable from frames (paused at t=15); no flash seen |
| Charge lines | 4 | 4 | 3->4 | n/a | Faint grey bars at the faces; still barely read as charge |
| ATP mark | 3->4 | 4 | 3->4 | n/a | Outline plus label helps; not visible in the stage 8 shot |

## 2. Regressions

### R1 Recap: "Fire again" now appears twice (medium)
Evidence: `T2-05/recap_1440x900.jpg` shows "Fire again" and "Explore" in the panel, a "Fire again" in the playback bar, and an "Explore" link in the left card, all at once. The brief said the panel's own "Fire again" was removed from the card; it is still present on the recap itself.
Fix: keep the recap's two buttons and hide the bar's "Fire again" label and the left card's "Explore" link while the recap is open (or dim them to the same inert state as the scrim does for the nav).

### R2 Recap: scrim too heavy, icons not neon, text small and dim (medium)
Evidence: the scrim is dark, not light, and the neuron and the stage 10 card are visible behind the panel but muddy. Icons are about 20 px, muted lavender, below the "neon" bar. Per-step lines are about 12 px and grey. Ten descriptions plus a closing line is a lot to read at once.
Fix: icons 32 px in full accent colour; descriptions one shorter line each (cut to about 5 words) or reveal on hover; raise label text to the primary text colour; make the scrim clearly lighter or fully opaque so there is one focal panel. Hide the stage 10 card behind it.

### R3 Tablet: Math panel placement (high at 768x1024, medium at 1024x768)
Evidence: `T4-03/tab768x1024_math.jpg`: the bottom sheet starts at y=527 and sits on top of the narration card, cutting "Inside of the cell" in half at its top edge; text runs off under the playback bar; only a 100 px strip of scene remains, hard against the right edge. At 1024x768 (`tab1024x768_math.jpg`) both panels leave about 310 px of scene, which sits behind the narration panel's edge and is clipped at the right.
Fix: at under 900 px, collapse the narration card when the sheet opens (the sheet replaces it), cap the sheet at about 45% of height with its own scroll and a fade at the bottom, and re-centre the scene in the space above the sheet. At 1024x768 hide the narration card while Math is open, or let the scene centre between the two.

### R4 Tablet: Explore drugs scene is empty (high, possibly a capture artefact)
Evidence: `T4-03/tab1024x768_drugs.jpg` and `tab768x1024_drugs.jpg` show a blank black stage and "Push once" stuck in a teal hover/focus fill (an off-palette colour block). At 1440 (`round4/explore_1440/drugs_*`) the scene is fine.
Fix: check the scene camera and canvas size when entering Explore under 900 px. Replace the sticky `:hover` on touch with `@media (hover:hover)` and use the normal selected state, not teal, for the last-tapped button.

### R5 Stage 1 at 768x1024: tiny neuron, large dead area (low)
Evidence: `tab768x1024_stage1.jpg`: the neuron is about 360 px wide centred low-right with about 400 px of empty space below.
Fix: frame the scene to the free area (right of the card, above the bar) and scale to fit its width.

## 3. Anything at 3 or lower, with one fix
- Recap calm/beauty/UI 3: lighter scrim, larger neon icons, shorter lines (R2).
- Tablet 1024x768 and 768x1024: see R3 and R4.
- Explore drugs before (3) is resolved.

## 4. Later nits
- Settings note "Switched to Balanced: this screen was slow" sits 7 px from the panel edge and has no full stop; give the row 16 px padding and wrap.
- Load mark is 24 px and reads as a dot at t=0.3 s (a hollow circle only); consider 32 px or a slightly longer hold at the full drawing.
- Explore menu last row has a "–" instead of a number; fine, but align it with a small "?" or leave blank.
- Myths: eight identical outlined "Show me" buttons; make them quiet text links like the recap's Explore.
- Dendrite experiment buttons wrap raggedly; set them in a fixed two-column grid (5th spans).
- Drugs: the second segmented row (push once / fast / slow) has no label; add "Pushes" in the same label slot as "Drug".
- Presenter notes line spans 720 px and wraps to a second line with one word; limit to about 80 characters or widen.
- Potassium label in stage 5 presenter shot overlaps a channel body (pre-existing).

## 5. Keep
- Common myths: truth-first one-liners, clear action, calm.
- Labels toggle on/off states.
- Tightened Explore panels (rows aligned, shorter gaps, no clipped footer).
- Presenter notes strip above the controls, same family as the strip.
- Graphics High/Balanced segmented control and the note after fallback.
- Balanced vs high: scene stays readable and the focal event (sodium flood) is intact.
- Stage 4/5/9 walkthrough frames: no regressions in focal events, nothing flashing.
