# Round 2b design review (fresh eyes, read-only)

Scores are clarity / calm / beauty / UI, 1-5, BEFORE -> AFTER. Judged from `screenshots/night2/round2b/` (walk_1440, explore_1440, ui_1440), `T3-02`, `T3-03`, `T2-04`. Mid-swap frames ignored as instructed.

## 1. Scores

| View | Before | After | Why |
|---|---|---|---|
| Stage 2 Input | 4/4/4/4 | 4/4/4/4 | Pulse now starts narrow and the white no longer clips (`T3-03/after_stage2_t6.jpg`, `walk_1440/w010_s2_t7.5.jpg`). Lit dendrite stretches read as flat grey-lavender tubes, not neon, so it is calmer but a little muddy (R2). |
| Stage 4 membrane calm | 4/3/4/4 | 4/4/4/4 | Bath ions are crisp dots with no halo (`walk_1440/w027_s4_t11.jpg`). Only the crossing ions glow, so the eye has one thing to follow. The charge layer is not legible as designed (R1). |
| Stage 6 Falling | 4/3/4/4 | 4/4/5/4 | Biggest win. Compare `T3-02/before_s6_t3.jpg` (a dozen cyan blobs of equal glow) with `after_s6_t3.jpg`: one bright K+ and one bright Na+ stand out and the rest recede. The 16 s run lands "at rest" with time to spare (`sheet_07`, w044). |
| Glossary card | new | 3/4/3/3 | The card sits on top of the text it explains and wraps to two lines (R3). |
| Help overlay (shortcuts + Words) | 4/4/4/4 | 4/4/4/3 | The Words list is useful and aligned. The scrim is weak, and at 800 px the card runs over the top bar (R4). |
| Explore race | 4/4/4/4 | 4/4/3/4 | The bare-axon pulse is a flat rectangle with hard ends, not a pulse (R5). The myelinated axon is still near-white along its whole length in `race_a`. |
| Explore energy | 4/4/4/4 | 4/4/4/4 | Idle and done states are clean (`energy_done.jpg`), with a good 100x bar. Same near-white bloom on the myelinated axon mid-run (R5). |

Compact: S2 4/4/4/4->4/4/4/4; S4 4/3/4/4->4/4/4/4; S6 4/3/4/4->4/4/5/4; Glossary new->3/4/3/3; Help 4/4/4/4->4/4/4/3; Race 4/4/4/4->4/4/3/4; Energy 4/4/4/4->4/4/4/4.

## 2. Regressions

### R1. Charge layer reads as a grey slab (medium; new feature not legible, and breaks "no gradients")
Evidence: `round2b/walk_1440/w027_s4_t11.jpg` (the band under the membrane, y about 495-540), `T3-02/after_s6_t3.jpg`, `T2-04/gl_hover.jpg`. It is a roughly 40 px tall flat grey fill that fades downward. It is not a thin white/violet line, and nothing in it says "positive" at stage 4 (inside positive, should be bright white). The old slab looked the same, so the new layer has not visibly replaced it.
Fix: draw each face as a 2 px line (or a single row of small dots) along the membrane edge, white at the positive face and violet at the negative face. Use no fill and no vertical fade, and take the alpha from |V| with a floor of 0.25 so it stays visible at rest. Delete the slab quad.

### R2. Stage 2 lit dendrite segments go grey (low)
Evidence: `T3-03/after_stage2_t6.jpg` (lower-right and left dendrites, bright grey tubes at about 940,570 and 800,370).
Fix: tone-map toward the signal's tint instead of toward white. Keep the lit colour at the same hue as the rest of the dendrite, raise saturation by 10-15%, and cap the peak at about 0.85 of white so it reads as neon, not chalk.

### R3. Glossary card covers the text it defines and wraps (medium; new)
Evidence: `T2-04/gl_hover.jpg`. The card sits over "separates two salty liquids" and "lo..." and is two lines tall, not one. Only the first line of the card shows, and the reader loses the sentence they were reading.
Fix: anchor the card outside the narration panel, at x = panel right + 8 px and at the term's line y, so it never overlaps body text. On narrow screens, put it above the panel's bottom edge. Set `white-space: nowrap` and cap each definition at about 48 characters ("The cell's thin skin; ions cannot slip through" is 46). Otherwise use `max-width: 280px` and accept two lines, but then drop the "one-line" claim.

### R4. Help overlay scrim and height (low-medium)
Evidence: `ui_1440/ui_help.jpg` (a glowing Na+ ion shows at full brightness above the card, about 1190,335); `T2-04/gl_help_800.jpg` (the card runs from y=37 up over the top bar to y=765, covering the toolbar).
Fix: raise the scrim to about 0.75 black and drop the blur. Give the overlay `max-height: calc(100vh - 96px); overflow: auto` so it starts below the top bar and scrolls inside. Rename the term "spike (action potential)" to "spike" so it stops wrapping to two lines in the term column.

### R5. Explore bench: bare-axon pulse is a rectangle, myelinated axon saturates (low-medium)
Evidence: `T3-03/after_race_mid.jpg` and `round2b/explore_1440/race_a.jpg` (a flat 120 px block with hard ends at x=630-680 on the bare axon; the myelinated axon is near-white wall to wall with an oversized halo, and all nodes are equally bright).
Fix: use a soft longitudinal falloff on the bare pulse (a narrow bright core with a trailing fade, as the stage 2 pulse does) and keep the halo under about 12 px. On the myelinated axon, light only the current node and the one before it at full brightness, and let the rest decay in about 0.3 s. That shows the jump from node to node, which is the point of the scene.

## 3. Views still at 3 or lower
- Glossary card (3/4/3/3): fix is R3.
- Race beauty (3): fix is R5.

## 4. Later nits
- Glossary underlines repeat for terms already met (stage 4 still dots "channels" and "ions"); underline each term once per session. In the race text, four dotted terms in three lines is busy; cap at two per paragraph.
- Stage 6 and 7 ion labels fade to near-invisible dark teal at partial alpha (`walk_1440/w043_s6_t16.1.jpg`); fade the label's background and border with the text, or snap in and out faster.
- In stage 1, 3, 4 etc. the panel is translucent over the membrane, so channel silhouettes show faintly behind the text (`w027`, x 225-330, y 520-620). Raise the panel fill to about 0.92 opaque.
- The help title "Keyboard shortcuts" now heads a card that also holds Words; call it "Help".
- Stage 4 body still repeats "crossings are exaggerated" in the scale line (carried over from round 2).

## 5. Keep
- Dim, crisp bath ions with only the crossers glowing; the 0.35/0.22/0.5 bloom is right.
- Stage 6 as a scene: one K+ and one Na+ event with labels, calm elsewhere; 16 s pacing.
- Eyebrow, scale line, title and body now fading as one unit.
- Words list content and its two-column layout; the 520 px overlay width.
- Energy bill result state: bars plus the one-line "about a hundred times more fuel".
- Stage 2's narrow-then-spreading pulse as the right idea (extend it to the bench, R5).
