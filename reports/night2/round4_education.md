# Round 4 education review

Read as a curious adult and as a teacher. Judged only the round-4 changes. Sources: `js/narration.js` (recap, myths, notes), `js/ui.js`, `js/tour.js`, `index.html`, and the screenshots named in the brief. Stage 2/5 check used `walk_1440/sheet_01.jpg` (stage 2 seen; stage 5's "a few Na+ slip back out" checked in text only, the dots are too small to confirm at sheet scale).

## 1. Scores

| Item | Clarity | One line |
|---|---|---|
| Recap (icons + ten lines + closing) | 4 | Retells the whole story; two lines start with a vague "it/Past it". Icon + label + 3-line caption row reads well. |
| Myths list | 4 | Truth lines are short and correct; "Show me" targets all fit. Two spec myths are missing. |
| Presenter notes | 4 | Good prompts and questions; note 1 says "one leaky channel" (there are several). |
| Graphics row + fallback note | 3 | "this screen was slow" is vague and never says how to get back to High. |
| Load word, Labels tooltip, "Common myths" row | 5 | Plain and consistent. |
| Stage 2 repeat input, stage 5 Na+ slip-back | 4 | Pictures and words agree; stage 2 repeating nudges match "many arriving together". |

## 2. Findings

### E1 Recap: two lines with an unclear "it"
- Where: `NF.TEXT.recap.lines[2]` ("Past it, sodium entry feeds itself.") and `lines[6]` ("Slow potassium channels push it just below rest.")
- Problem: a learner reading the recap alone does not know what "it" is (the tipping point? the voltage?). These are the two lines someone would stumble on when retelling the story.
- Fix (exact copy): line 3 `'Past the tipping point, sodium coming in lets in even more sodium.'` Line 7 `'Slow potassium channels keep letting potassium out, so the voltage dips just below rest.'`
- Tier: T2

### E2 Recap closing: two small things
- Where: `NF.TEXT.recap.closing`; `recap_1440x900.jpg`
- Problem: the screenshot still shows the unhedged "It is the same size every time"; the code has the hedge, so the shot is stale, not a bug. The code text is fine. One gap: the recap never mentions that the sodium/potassium balance is slowly restored by the pump, so a learner may think the ions are simply "used up".
- Fix: optional, append to the closing: `' The pump restores the balance slowly, over minutes.'` Re-shoot the recap.
- Tier: Later (the pump line); re-shoot T2

### E3 Myth 7 (myelin) truth uses "quick to charge"
- Where: `NF.TEXT.myths[6].truth`
- Problem: "quick to charge" is jargon for a 16-year-old and does not say what insulation alone would not explain.
- Fix: `'It also makes the stretches between gaps charge up quickly, so the spike only has to be rebuilt at the gaps.'`
- Tier: T2

### E4 Myth 6 truth is long and the screenshot is stale
- Where: `NF.TEXT.myths[5].truth`
- Problem: the parenthetical "(each comes out full size unless the input is extreme)" is accurate (squid model shrinks at extreme input) but heavy for a one-line row. The screenshot shows the shorter older text.
- Fix: `'It makes more spikes, not bigger ones (very strong input shrinks them slightly).'`
- Tier: Later

### E5 Two misconceptions from the spec list are not in Myths
- Where: `NF.TEXT.myths`
- Problem: missing "the brain is cheap / spikes cost nothing" and "determinism" (same input always gives the same result). Present: pump, swap, ions know where to go, digital switch, fixed threshold, bigger spikes, myelin, inhibition.
- Fix (exact copy, add as 9 and 10):
  `{ myth: 'The same input always gives the same result.', truth: 'Channels open and close by chance, so near the tipping point the same push sometimes fires and sometimes does not.', target: { scenario: 'noise' } }`
  `{ myth: 'Firing costs the cell almost nothing.', truth: 'Every spike lets ions leak across and the pump has to pay energy to put them back.', target: { stage: 8 } }`
  (the second only if stage 8 or the pump view actually shows the pump working; otherwise leave it out.)
- Tier: Later (menu would be ten rows; check it still fits at 1280x800)

### E6 Presenter note 1 says "one leaky channel"
- Where: `NF.TEXT.notes[0]`
- Problem: stage 1 body says "a few always-open potassium channels"; "one leaky channel" is wrong and invites "wait, only one?".
- Fix: `'Ask where the electricity comes from: ions jiggling at random and a few always-open potassium channels, so nothing is ever completely still.'`
- Tier: T2

### E7 Presenter note 8 refers to a scenario by name
- Where: `NF.TEXT.notes[7]`
- Problem: depends on the Explore entry being titled "Firing twice, quickly"; renaming it breaks the note. Teacher might also say the pump point first.
- Fix: none needed if the title is stable; confirm it matches the Explore list. Teacher variant: "The pump is slow and only tidies up afterwards; what blocks a second spike right now is the plugged sodium channels."
- Tier: Later

### E8 Graphics fallback note is vague
- Where: `js/tour.js` `gfx.note`; `settings_menu_after_fallback.jpg`
- Problem: "this screen was slow" is unclear (the screen? the computer?), "Balanced" is not explained, and a presenter is not told how to undo it. Hover tooltips on High/Balanced do not exist on touch.
- Fix (exact copy): `'Switched to Balanced because the animation was running slowly. Choose High to switch back.'` Also a permanent line when no note: `'Balanced: softer glow, runs better on slower screens.'` (optional). Check the longer text wraps in the 272 px menu (it already wraps to one line at the current length).
- Tier: T2

## 3. Keep
- Recap layout: icon, bold label, short caption; the ten captions use the tour's own words, so it works as a retelling.
- The hedged closing line; "the next neuron decides by adding many together" sets up the next lesson.
- Myth rows: quoted myth, one-line truth, one "Show me"; all targets are the right moments (pump -> recovery stage; swap -> rising; ions at random -> rest, "Watch the dots"; on/off switch and inhibition -> Adding up inputs; threshold -> refractory scenario; bigger spikes -> Stronger input; myelin -> Race).
- Presenter notes phrased as questions or pointers ("Point at the meter", "Ask why it dips below rest"); notes 3, 4, 5, 9 are especially good.
- Stage 2 repeating gentle input matches "many arriving together add up"; stage 5's "far more still come in than go out" blocks a swap misconception.
- Load word "Neuron Firing", Labels tooltip "Ion labels on (L)" / "off (L)", and the "Common myths" row description.
