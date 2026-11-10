# Round 3 education review (fresh eyes, read-only)

Judged from `js/glossary.js`, `js/narration.js`, `js/tour.js`, `index.html`, the T0-12/T0-13/T1-10/T1-11 shots and walk_1440 sheets 05, 06, 08, 09. Note: the T0-12/T0-13 shots are "before/after" from the earlier pass (they still show "more negative / more positive"); the round-3 walk frames show the new "negative / positive" meter.

## (1) Scores

| Item | Clarity | One line |
|---|---|---|
| Glossary: spike | 5 | "An action potential: one brief surge of voltage that travels along a neuron." Plain and correct. |
| Glossary: axon initial segment | 4 | Fine; the term itself is not on any stage, so it only shows in Help. |
| Glossary: soma | 4 | "The cell body, where the inputs add up." Clear. |
| Glossary: synaptic cleft | 3 | True but thin; does not say what crosses the gap. |
| Glossary: hyperkalemia | 3 | Defines the word but not why it matters to a neuron. |
| Glossary: inhibition | 5 | "Input that makes a neuron less likely to fire." Good. |
| Glossary: pump | 4 | "push sodium out and potassium in, slowly" is right; "fuel" is never tied to the word ATP in the glossary. |
| Glossary card beside panel | 5 | Sits at the term's line, to the right of the text, does not hide the sentence being read. |
| "ATP (fuel) used" label | 3 | The "(fuel)" helps, but at stage 1 it appears with no pump or ATP in the body (see E2). |
| "Sodium (Na⁺) leaving the cell" at the peak | 2 | Reads as a contradiction after "sodium pours in" (see E1). |
| Tooltips ("Play or pause (Space)", "Ion labels (L)") | 5 | Short, verbs first, key shown. |
| Help title and sections | 4 | Clear. "Presenter mode" is still unexplained. |
| Meter "negative / positive" + state word | 4 | Better than before. At the peak the state word and the right end word are both "positive". |
| Stage 5 Math (Ussing line) | 3 | "efflux / influx" and "flux" will stop a 16-year-old (E3). |
| Stage 8 Math (Post–Albers) | 3 | "occlude" unexplained, and "about 10 ms" next to the body's "seconds to minutes" looks contradictory (E4). |
| Scale line "classic subject of nerve research" | 5 | Good, short. |
| Explore line "same basic way, only faster" | 4 | Fine; "only faster" is a mild simplification. |
| Stage 5 / 8 pictures vs words | 4 | Plugs, K⁺ and Na⁺ labels and the diamond ATP mark match. No full pump cycle visible in the sampled frames (see E5). |
| Digit-free main screen | 3 | Speed buttons and stage numbers show digits (E6). |

## (2) Findings

### E1
- Where: stage 5 "The peak" body, with the ion label "Sodium (Na⁺) leaving the cell" (T1-10 `stage05_na_leaving.jpg`). The same label can appear at stage 6 (walk w039), where the body says "Sodium (Na⁺) is still pouring in".
- Problem: the learner has just read that sodium rushes in. A big orange ion labelled "leaving" at the peak looks like a mistake or a reversal, and nothing in the body prepares them for it. A teacher would expect "so sodium also goes out" to be read as "the cell is now being emptied of sodium".
- Fix (add as a third sentence to the second paragraph of stage 5): "Near the top a few Na⁺ ions even slip back out, because the inside is now so positive that the pull inward has almost gone; far more still come in than go out."
- Tier: T2 (cheap, one line).

### E2
- Where: stage 1 `stage01_atp_used_occluded.jpg` and stage 8 frames (w051, w055).
- Problem: at stage 1 the label "ATP (fuel) used" floats by a protein with no pump or ATP in the body text, so a newcomer cannot tell what is being "used". ATP is also not in the glossary, so hovering finds no help.
- Fix: add glossary entry `{ term: 'ATP', match: ['ATP'], def: 'The cell’s fuel molecule. Spending one releases a little energy.' }`. Keep the label as is.
- Tier: T2.

### E3
- Where: stage 5 Math, "Na⁺ leaving too (Ussing flux ratio)".
- Problem: "flux" and "efflux / influx" are not defined. The rest of the sentence is good.
- Fix (copy): p: "Near the peak a few Na⁺ ions also leave. Compare the number leaving per moment (outflux) with the number entering (influx): at +40 mV the outflux is about two-thirds of the influx, so net entry slows. At rest it is under 1%." Heading: "Na⁺ leaving too" (drop "Ussing flux ratio" to a note after the equation if wanted).
- Tier: T2.

### E4
- Where: stage 8 Math, "The pump’s cycle (Post–Albers)".
- Problem: "occlude" is jargon. "One cycle takes about 10 ms" next to the body's "works far more slowly, over seconds to minutes" reads as a contradiction.
- Fix (copy): "Bind 3 Na⁺ inside, use one ATP, close off (occlude) so the ions are trapped, open outward and release the Na⁺; bind 2 K⁺ outside, close off, open inward and release the K⁺. One pump cycles in about 10 ms, but a cell needs very many cycles to undo even one spike, so full recovery takes seconds to minutes. Here one cycle is drawn over several seconds."
- Tier: T2.

### E5
- Where: stage 8 frames w050 to w057.
- Problem: the mark and label appear, but the "Sodium-potassium pump" label and "ATP (fuel) used" appear at different moments and the pump is the large pale protein at the far left, partly under the narration panel. Frames are too small to confirm the plugs letting go in stage 8, so I can only confirm it at the mark level.
- Fix: none needed in copy. Consider keeping the pump clear of the panel edge (framing).
- Tier: Later.

### E6
- Where: main screen: speed buttons "0.25× 0.5× 1×", top bar "1 Rest … 10 Synapse", "Stage 5 of 10".
- Problem: brief asks for no digits except the stage 9–10 clock. These are interface numerals, not science numbers, so the learner is unlikely to be confused. Note them only if the rule is meant literally.
- Fix: if literal, relabel speeds "Slowest / Slow / Normal" (the tooltips already say "Quarter speed" etc.). Otherwise leave.
- Tier: Later.

### E7
- Where: glossary "synaptic cleft", "hyperkalemia".
- Problem: both are correct but leave the learner asking "so what?".
- Fix (copy): synaptic cleft: "The tiny gap between two neurons, where messenger chemicals cross." Hyperkalemia: "Too much potassium in the blood, which makes nerves and the heart fire too easily."
- Tier: T2.

### E8
- Where: meter at the peak (walk w036).
- Problem: state word "positive" and end label "positive" sit side by side and read as a duplicate.
- Fix: at stage 5 use the state word "at its highest" (leave the ends "negative" / "positive").
- Tier: Later.

## (3) Keep
- Glossary card placed beside the panel at the hovered line, never over the text being read.
- "spike" defined as the action potential, so both words work everywhere.
- The ATP diamond mark that dims after use, and the "(fuel)" in the label.
- Tooltips that carry the shortcut key.
- Meter end words "negative" / "positive" and the state word after "Inside of the cell".
- Scale line "a classic subject of nerve research" and the Explore line "work in the same basic way, only faster".
- Stage 5 Math numbers check out (exp(−10/24) ≈ 0.66; at rest under 1%).
