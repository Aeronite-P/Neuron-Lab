# Round 5 education review (fresh eyes, read-only)

## (1) Scores

| Item | Clarity 1-5 | One line |
|---|---|---|
| 1 Gate trace legend | 3 | "sodium gate open (m)" and "potassium gate open (n)" read fine; "sodium plug off (h)" is ambiguous and the curves have no one-line "what am I looking at" or axis meaning (the "1 / 0" is unlabeled). |
| 2 Presenter caption | 2.5 | Works for stages 7, 8 and roughly 4; fails on 1, 2, 3, 5, 6, 9, 10 and the race (jargon, parentheticals, setup sentences rather than takeaways). |
| 3 Recap | 4.5 | Reads as a clear one-line-per-step story; the fixed lines 3 and 7, the hedged close and the pump sentence all land. Minor: line 8 "The plugs let go" needs stage 5's "plug" in mind. |
| 4 Myths (two new rows) | 4 | Both truths are accurate and the targets fit (noise, energy). The energy truth is slightly vague ("fuel"). |
| 5 Explore "Common myths" row and Help Words | 3.5 | Last row with "–" is understandable. Help's Words list scrolls inside the card with no visible scroll cue; the 26 entries are readable but the cut-off row at the card's bottom edge hides that there is more. |

## (2) Findings

### E1  "sodium plug off (h)" is the unclear label
- Where: Math panel gate trace legend (screenshots/night2/T2-09/stage04_math_trace.jpg).
- Problem: "plug off" can be read as "plug removed = channel switched off", the opposite of what h means. h is the share of sodium channels NOT yet plugged, and it falls during the spike (dashed line sloping down in the rise). A 16-year-old will read "off" as "inactive/blocked".
- Fix: "sodium unplugged (h)" (3 words plus symbol). Keep "sodium gate open (m)" and "potassium gate open (n)". Optional alternative: "sodium not plugged (h)".
- Tier: T2

### E2  Trace has no explanation of what the three curves do
- Where: same panel, above or below the legend.
- Problem: names alone do not say that m rises first, h falls, n rises late, and that together they shape the voltage. The axis ticks "1" and "0" and "+40 mV / 0 / -80" are unlabeled.
- Fix: add one caption line under the legend: "Each curve is a share from 0 (none) to 1 (all): sodium gates open first, sodium plugs follow, potassium gates open last." Label the lower axis tick pair "share (0 to 1)".
- Tier: T2

### E3  Presenter caption: first sentences that do not stand alone
- Where: js/narration.js stage bodies; ui.js line 46 takes the first sentence. Examples in screenshots/night2/T3-07/p1920_s06.jpg and p1920_explore_race.jpg.
- Problem: the caption is what a room reads in 3 seconds. Stages 1, 2, 3, 9, 10 open with a long sentence full of parentheses; stages 5 and 6 open with fragments ("The rise stops.", "The potassium (K⁺) channels are open now.") that name an event without the takeaway; the race scenario opens "Two axons of exactly the same width."
- Fix: the cleanest route is a separate `caption` field per stage (and per scenario that is shown in presenter mode), so bodies stay as they are and no first-sentence rewrite is needed. Ten lines (each one sentence, no parentheses, no digits):
  1. Rest: "At rest, the inside of a nerve cell is slightly more negative than the outside."
  2. Input: "Many small nudges from other neurons arrive and add up."
  3. Tipping point: "Past the tipping point, sodium entering opens more sodium channels, and a spike is under way."
  4. Rising: "Sodium rushes in and the inside of the cell turns positive."
  5. Peak: "Sodium channels plug themselves, so the rise stops."
  6. Falling: "Potassium rushes out, so the inside goes negative again."
  7. Undershoot: "Potassium keeps leaving a moment too long, so the voltage dips below rest."
  8. Recovery: "Until the sodium plugs let go, a new spike is hard or impossible."
  9. Travel: "The spike races down the axon, rebuilt at each gap in the myelin."
  10. Synapse: "At the tip, calcium makes the cell release a chemical message to the next neuron."
  Race scenario: "Myelin makes a spike travel much faster along an axon of the same width."
  If the first-sentence route is kept instead, replace stage 6's opening with "Potassium (K⁺) now leaves faster than sodium (Na⁺) comes in, so the inside loses positive charge." and stage 5's with "Sodium channels plug themselves, so the rise stops." (keep the rest of each body; the plug explanation follows in sentence 2 as "Each channel has a second gate: ..."). The existing recap lines (which already read well) could also be reused as the captions.
- Tier: T2

### E4  Energy myth truth line is slightly vague
- Where: NF.TEXT.myths, last row.
- Problem: "put them back" and "fuel" are fine, but a reader does not learn that the cost is real (a large share of the brain's energy).
- Fix: "Every spike lets ions leak across, and the pump spends the cell's fuel to put them back, which adds up across the brain." Chance row is fine as is.
- Tier: Later

### E5  Help Words list gives no scroll cue
- Where: Help card at 1440x900 (screenshots/night2/round5/ui_1440/ui_help.jpg): the "spike" row is cut by the card's bottom edge with the rest hidden.
- Problem: the viewer sees a card that appears to end mid-row; 26 words is long and the ATP entry sits near the bottom.
- Fix: add a bottom fade or a "Scroll for all 26 words" line under the "Words" heading; the list itself is readable.
- Tier: Later

### E6  Recap line 8 depends on the "plug" image
- Where: recap line 8 "The plugs let go; for a while a new spike is hard."
- Problem: "plugs" is only introduced in stage 5 (and appears in the caption and trace legend), so a learner who skipped to the recap sees it unexplained.
- Fix: "Sodium plugs let go; for a while a new spike is hard."
- Tier: Later

## (3) Keep
- Recap as a one-line-per-step summary with the hedged close ("Under normal conditions ... full size") and the pump sentence ("over minutes").
- Legend wording "sodium gate open (m)" and "potassium gate open (n)" (plain English first, letter second).
- Myths format (quoted belief, plain truth, "Show me" that lands on the view) and the ten rows' targets, including noise and energy.
- Common myths row last in Explore with the neutral "–" number.
- Stage 7 and 8 first sentences work as captions as written.
