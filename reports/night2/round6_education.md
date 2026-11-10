# Round 6 education review

Read as a no-background adult and as a teacher. Judged only the four round 6 items. Evidence: `js/narration.js` (predict, captions), `js/ui.js` setMeter, `index.html` (backToTour), T2-08 card/reveal, round6 walk sheets 05 and 09. The Explore-bar screenshot was not re-checked; item 4 rests on the markup.

## 1. Scores

| Item | Clarity | One line |
|---|---|---|
| Prediction prompts | 4 | Kind, no digits, no score, Skip is clear. Q3 gives its own answer away; Q2 uses Na⁺ and an unintroduced "pump". |
| Meter words | 3 | Natural beside the meter, but "positive" has no verb after "Inside of the cell", and "recovering" runs through all of stage 8. |
| Presenter captions | 5 | Each is a complete sentence that stands alone, and none contradicts its body. |
| Back to the tour (Explore) | 4 | A labelled button in the top bar is clear enough. It is far from the bottom bar the learner was just using. |

## 2. Findings

### E1 Q3 hands over its answer
Where: `NF.TEXT.predict.items[2].q`, `js/narration.js`.
Problem: "Potassium channels close slowly" is the whole reason for the dip. A reader can answer by logic alone, which is no real prediction. Also, "Stop at rest." is a vague distractor.
Fix: q = "Potassium is still leaving as the spike ends. Where does the voltage go?" Choices: "Settle exactly at rest." / "Dip below rest." / "Stay positive."
Tier: T2

### E2 Q2 jargon and unseen "pump"
Where: `items[1]`, `js/narration.js`.
Problem: "Na⁺" appears in a question for a no-science reader. The pump is not in any plain-language body text until stage 8, so its distractor is only fair-looking. The reveal then teaches it, which is fine, but the choice is unanswerable from what was seen.
Fix: choices = ['A pump pushes the sodium out.', 'The sodium channels shut themselves.', 'The sodium runs out.']. Reveal: 'The sodium channels shut themselves. A pump does clear the sodium later, but far too slowly for this.'
Tier: T2

### E3 Q4 asks about something not yet shown
Where: `items[3]`, before stage 9.
Problem: Stages 1 to 8 never show travel, so "will it shrink?" is a guess. It is still fair as intuition, and two choices are kind. The reveal does not say why.
Fix: reveal = 'It stays the same size. It is rebuilt at every gap in the insulation.'
Tier: Later

### E4 "positive" reads oddly after the label
Where: `ui.setMeter`, word `positive`; the meter shows "Inside of the cell positive".
Problem: With no verb, it reads as a heading plus a stray word. Next to "negative ... positive" on the scale it also repeats the end label.
Fix: Rename to `above zero`, or `turned positive`. The other words read naturally ("at rest", "rising", "falling").
Tier: T2

### E5 "recovering" lasts the whole of stage 8
Where: `ui.setMeter`, last branch `d < 0 && MT.dir > 0`; walk sheet_09 shows "recovering" in all six frames while the dot barely moves.
Problem: Stage 8 is about the plugs and the refractory period, not voltage. A learner may think "recovering" means something is changing. Meanwhile the dot sits nearly at rest.
Fix: Widen the at-rest band for this branch (for example `|d| < 4` and a slow rate shows `at rest`). Otherwise use `settling back` for the slow drift.
Tier: T2

### E6 Back to the tour distance
Where: `index.html` `#backToTour`, top bar; the bottom Explore bar has no matching link.
Problem: The button is clear, but a learner who just lost the prev/next/Fire controls will look at the bottom bar.
Fix: Optional. Add a text link "Back to the tour" in the bottom bar, or keep it as is.
Tier: Later

## 3. Keep
- Predictions are off by default, never scored, and Skip is plainly visible. The reveal shows only the correct line, so a wrong pick is never marked wrong. A teacher could turn this on for a class.
- Q1 and its reveal are fair: "A few sodium channels open, then more" matches the tipping-point body, and "drifts back to rest" is a plausible wrong answer.
- Captions: all ten are one sentence, plain, and match their stage bodies ("turns positive", "below rest", "hard or impossible").
- "dipping below rest", "falling" and "at its highest" are accurate and readable.
- Back to the tour is labelled plainly and not an icon.
