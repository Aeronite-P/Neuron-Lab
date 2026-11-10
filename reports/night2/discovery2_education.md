# Discovery pass 2: education review (read-only)

Lens: a curious 16-year-old with no biology, and a science teacher who watches for misconception wording (spec section 15).
Read: all of `js/narration.js`, `js/glossary.js`, readouts in `js/explore.js`, the trace legend/note in `js/trace.js`, help/settings/tooltip strings in `index.html`. Seen: walk sheets 00 to 13 (1440), Explore frames (refract_b, dendrite_inhibOnly, kplus_2x_push, energy_done, ms_moderate38.5, drugs_lidofast, rate_b, noise_many; race_b was caught mid-fade and is not judged), UI frames (help with Words, Explore menu, presenter s06) at 1440.
Limits: frames are every 2.7 s. I cannot tell from stills which individual plug lets go (stage 8) or which vesicle fuses (stage 10), so I do not claim a mismatch there. Word counts are from the strings (HTML stripped); read-aloud = words / 2.5; on screen = last frame timestamp of the stage plus about 1.5 s. I did not see a recap or myths-list frame of its own beyond the recap card in the stage 10 sheets, so the myths list is judged from its text.

## 1. Table

Round-1 clarity is in brackets.

| View | The ONE idea | Lands? | Clarity (r1) | Words / read s / on screen s |
|---|---|---|---|---|
| 1 Rest | The inside of a nerve cell sits a little negative because potassium drifts out. | yes | 4 (3) | 81 / 32 / ~24 |
| 2 Input | Small nudges fade; only many together add up. | yes | 4 (3) | 57 / 23 / ~17 (motion only the first ~12 s) |
| 3 Tipping point | Past a tipping point a spike builds itself and comes out full size. | yes (partly: see E3) | 4 (3) | 87 / 35 / ~27 (the first ~6 s is a camera flight) |
| 4 Rising | Sodium rushes in and the inside turns positive; the totals barely change. | yes | 4 (4) | 75 / 30 / ~21 |
| 5 Peak | The rise stops because sodium channels plug themselves. | partly | 3 (2) | 105 / 42 / ~27 (picture is still after ~3 s) |
| 6 Falling | Potassium leaves faster than sodium enters, so the inside falls. | yes | 4 (3) | 63 / 25 / ~19 |
| 7 Undershoot | Slow potassium channels overshoot, dipping below rest. | yes | 4 (4) | 40 / 16 / ~13 |
| 8 Recovery | After a spike there is a quiet time until the plugs let go. | partly (the pump paragraph is a second idea) | 3 (2) | 93 / 37 / ~26 |
| 9 Travel | The spike is rebuilt at the gaps in the wrap, full size, forward only. | partly | 3 (2) | 85 / 34 / ~25 |
| 10 Synapse | Calcium makes the tip release a chemical message; one is not enough. | yes | 4 (3) | 87 / 35 / ~32 (recap card covers the picture from ~16 s) |
| Explore menu | Nine "what if" questions plus myths. | yes | 5 (4) | n/a |
| Myelin race | Wrapping makes a same-width axon much faster. | yes | 5 (4) | 56 / 22 / user paced |
| Firing twice | A second push too soon fails because plugs are still in. | yes | 4 (4) | 47 / 19 |
| Stronger input | Strength is signalled by how often, not how big. | yes | 4 (4) | 66 / 26 |
| Toxins and drugs | Blocking one channel type shows what it does; lidocaine hits busy nerves more. | yes (lidocaine line misleads, E6) | 4 (3) | 64 / 26 |
| Multiple sclerosis | Damaged myelin slows, then blocks the signal; heat makes it worse. | yes | 4 (3) | 69 / 28 |
| Adding up inputs | Inputs add up by timing; some inhibition drains instead of pushing down. | yes | 4 (3) | 82 / 33 |
| Too much potassium | More outside potassium: twitchy, then silent. | yes | 4 (4) | 81 / 32 |
| The energy bill | Each spike costs fuel; wrapping saves it. | partly (headline number, E2) | 3 (4) | 41 / 16 |
| Random channels | Same push, different result, because channels open by chance. | yes | 4 (4) | 43 / 17 |

Other pieces: Recap 4. Myths 5. Presenter notes 4. Captions 4. Predictions 4. Glossary 3 (no "voltage", E1). Explore menu lines 5. Readouts 4. Scale line 4 (it is now brief on the stages that carry it). Meter words 3. Help overlay with Words 4. Whole thing for a non-scientist: it hangs together; the tour is now a story, the Explore menu is nine real questions, the myths list gives a reason to go back. The two weak spots are the word "voltage", which is never explained, and stage 5, which has grown.

## 2. Findings, most important first

### E1 "Voltage" is used throughout and never defined
Where: stage 1 caption "the inside of a nerve cell is slightly more negative than the outside"; stage 3 "one brief, full-size surge of voltage"; meter "Inside of the cell"; glossary (26 entries, no `voltage`); Math panel only says "V = Vinside - Voutside".
Problem: A learner is asked to follow "more negative", "positive", "surge of voltage", "voltage dips" with no idea that this is one thing: the electrical difference across the skin. The meter does not say what it measures. Every later idea (threshold, undershoot, travel) leans on it.
Fix: Add to `NF.GLOSSARY`: `{ term: 'voltage', match: ['voltage'], def: 'The electrical difference between the inside of the cell and the outside. The meter shows it.' }`. In stage 1 body, change "separates two salty liquids, with lots of..." to "separates two salty liquids. The electrical difference between them is the voltage. There is lots of ..." (keep the rest). Tier: T2

### E2 "About a hundred times as much fuel" is the number a viewer will take home
Where: `explore.js` energy readout "without myelin it costs about a hundred times as much fuel ... (in this squid-type model; real savings are smaller, see the Math note)".
Problem: The caveat is a trailing parenthesis pointing to the Math panel; the bold number is what is remembered. A class will quote "100x". The Math panel says real mammalian axons waste far less, so the real ratio is much smaller.
Fix: `Same distance, same spike: in this model the bare axon costs <b>${fmtX(...)} as much fuel</b>, because sodium enters all along it instead of only at the nodes. Real nerves save far less; this squid-type model wastes a lot of sodium.` Tier: T2

### E3 Stage 3 caption and recap line say sodium "opens" channels, skipping the step
Where: caption "sodium entering opens more sodium channels"; recap line 3 "sodium coming in lets in even more sodium"; stage 3 body "A few open and let Na+ in, which opens more."
Problem: Read literally, sodium ions open the gates. The missing link is that entering sodium makes the inside less negative, and that change opens the gates. The body defined the gates as opening "when the inside becomes less negative", so the pieces exist but the caption drops them.
Fix: caption: "Past the tipping point, each sodium that enters makes the inside less negative, which opens more sodium channels." Recap line 3: "Past the tipping point, sodium coming in makes the inside less negative, which lets in even more sodium." Body: "A few open and let Na⁺ in. That makes the inside less negative, which opens more." Tier: T2

### E4 Stage 5 has grown back to 105 words and the picture is still for most of it
Where: stage 5 body (105 words, about 42 s to read, about 27 s on screen; round 1 was 56). Walk sheet 06: frames from 4 s to 26 s are the same still membrane with the meter on "above zero".
Problem: It is the longest stage and carries three ideas: plugs, "a few Na+ ions even slip back out", and potassium starting to open. The "slip back out ... net flow is inward but small" sentence is the hardest in the app and reads as a contradiction to a beginner. This is where round 1 scored 2 and it is only at 3.
Fix: Body: "The rise stops. Each sodium channel has a second gate: a short loop on its inner side that swings in and plugs the channel shortly after it opens. This is inactivation (a channel shutting itself even though it is still switched on).\nAs the plugs go in one by one, less Na⁺ gets through. At the same time, the slower potassium channels begin to open." Move "near the top a few Na+ slip back out" to the Math panel (it is already there as the Ussing flux ratio). About 62 words. Tier: T2

### E5 Stage 4 defines depolarization differently from the glossary
Where: stage 4 body "depolarization (the inside turning positive)"; glossary "The inside becoming less negative, even turning positive."
Problem: Stage 3 already had the inside getting less negative, which is depolarization as well; a learner who has read the Words list now has two definitions. The stage version says it is the flip to positive, which is not what the word means.
Fix: Stage 4 body: "...flips the inside to positive: depolarization (the inside becoming less negative, here even turning positive)." Stage 6: "repolarization (the inside returning toward its resting level)" to match the glossary. Tier: T2

### E6 Lidocaine readout says the drug is "let in" by each opening
Where: `drugs` summary "Fast pushes: two of six fired. Each opening lets more drug in, and it has no time to leave."
Problem: The body says lidocaine is already inside the cell and "slips into sodium channels from the inside". "Lets more drug in" suggests drug enters the cell through the channel, which contradicts the body and the "Lidocaine is in the cell" prompt. A teacher would be asked about it.
Fix: "Fast pushes: two of six fired. Each push opens more channels for the drug to grab, and it has no time to let go between pushes." Tier: T2

### E7 Stage 9 picture does not match "nodes behind it are grey"
Where: stage 9 body "The nodes just behind it are still recovering (grey), so it does not turn back"; walk sheet 11 frames at 18.1 s and 20.9 s.
Problem: At the wave's height nearly every node and the stretches between glow at once, with the back nodes bright; there is no visible grey behind a travelling front. The viewer sees a glow that spreads and then fills the axon, not a packet with a dead zone behind it. Frames at 4.5 s and 23.6 s do show a front. The Math panel explains the wave is longer than the drawn axon, but the body does not prepare the viewer.
Fix: Add one sentence in place of the grey line: "The spike is longer than the drawn axon, so several nodes glow at once; watch the front reach the far end. Behind it the membrane is recovering, so it cannot turn back." (Stay near 85 words by trimming "(the bright rings)".) Tier: T2

### E8 Meter word "recovering" sits beside "undershoot" and "Recovery"
Where: `ui.setMeter`; stage 7 sheet 08 shows "dipping below rest" in the first second then "recovering" for the rest of the stage; stage 8 shows "recovering" the whole stage.
Problem: In stage 7 the body says the voltage "dips below rest" and the word says "recovering", which reads as a mismatch for most of the stage. In stage 8, "Recovery" is about the sodium plugs, and the meter word reads as the same thing while it is describing only the slow climb of the voltage back to rest. The round-6 widening of the at-rest band did not stop this, because the voltage really is still more than 4 mV below rest.
Fix: Replace `recovering` with `drifting back to rest`. Tier: T2

### E9 "above zero" stays up in Explore while the dot is far left
Where: `kplus_2x_push.jpg` (Too much potassium, 10 mM): meter word "above zero", dot near the negative end, about -55 mV.
Problem: The word and the dot disagree. The word is probably from a spike peak a moment earlier (the 0.35 s change limit plus slow playback) while the dot has already come down. A viewer sees "above zero" against a dot that is not.
Fix: Let `V > 0` win only when the dot is actually above zero now. In `ui.setMeter`, when the cell fires repeatedly, skip the 0.35 s hold for the "above zero" and "at its highest" words (or add 0.35 s to the "above zero" exit only when V drops below -20). Tier: T2

### E10 Trace note and legend contradict each other on the plug
Where: `trace.js` legend "sodium unplugged (h)"; note "sodium gates open first, sodium plugs follow, potassium gates open last".
Problem: The note says the plugs "follow", so the learner looks for a rising line, but the curve is "unplugged" and falls when the plugs go in. The letters (m, h, n) in a legend for non-scientists are noise.
Fix: Legend: "sodium gate open", "sodium channel unplugged", "potassium gate open" (drop the letters, which stay in the Math panel). Note: "Each curve is a share from none to all: sodium gates open first, then the sodium plugs go in (the unplugged line falls), and potassium gates open last." Tier: Later

### E11 "A neuron has a top speed, and signals cannot run back" after Firing twice
Where: `refract` readout, second push fails.
Problem: "Top speed" could be read as the speed of the signal. "Cannot run back" is a leap with no explanation here (it is explained in stage 9 and the Math panel).
Fix: "So a neuron has a top firing rate, and a spike cannot run backwards into the patch it has just left." Tier: Later

### E12 The MS warmth slider reads like a calibration note
Where: slider label "Warmth (scaled: model runs 8 °C cooler)" with the value "38.5 °C".
Problem: The learner sees a body temperature and a caveat in the same label; the "model runs 8 °C cooler" cannot be acted on. The note in Math already explains it.
Fix: Label "Warmth (a hot bath or fever)", with the scaling stay only in the Math note. Tier: Later

### E13 Stage 6 body: "most of it enters after the peak"
Where: "Sodium (Na+) is still pouring in (in this model most of it enters after the peak)".
Problem: Stage 4 says sodium floods in and stage 5 says less gets through; now most of the sodium entered after the peak. The parenthesis is true of this cold model (Math panel: 88%) but is a surprise a beginner cannot place.
Fix: "Sodium (Na⁺) is still trickling in, but K⁺ leaves even faster, so the inside loses positive charge." Keep the 88% in Math. Tier: Later

### E14 Stage 8 still carries two ideas
Where: stage 8 body, second paragraph on the pump (93 words, about 37 s to read, about 26 s on screen).
Problem: The pump paragraph is right (it fixes the myth "the pump makes the spike") but it doubles the stage. With the myths list and the stage 8 target, this could be shorter.
Fix: "The sodium-potassium pump (a protein that burns fuel to carry Na⁺ out and K⁺ back in) is far too slow to matter here: it works over seconds to minutes, and only tops up the supplies." About 78 words. Tier: Later

### E15 The pump labels persist in Explore
Where: `refract_b`, `kplus_2x_push`, `noise_many`: the "ATP (fuel) used" label sits on the pump in every close-up scenario.
Problem: In "Random channels" and "Firing twice" it is a label with no story, so a viewer looks for what the fuel is used on.
Fix: Hide the pump label in Explore scenarios that do not involve the pump (all but the energy bill), or keep it and say nothing. Tier: Later

## 3. The teacher's wish list

- A "voltage" entry and one plain sentence for it (E1).
- A way to freeze or step the spike at the peak, and a "slow this stage" button on stage 5 and 9 (the stage runs, then holds; 0.25x exists but is not obvious).
- A one-page printable worksheet: the four prediction questions, the ten recap lines in a blank order to rearrange, and the ten myths with a tick box.
- A class-view toggle that shows the caption only, large, with the body behind a key (presenter mode does this; mention it in Help).
- Per-stage timings that match the speaking pace: stage 5, 8, 9 and 10 still need more time than they stay up (read-aloud 42, 37, 34, 35 s against about 27, 26, 25, 32 s on screen).
- A short list of "real numbers" with sources in one place (it exists in Math, but a teacher has to open every panel).
- A "what to say if a student asks why squid" line in the scale text or Help.

## 4. Keep

- The ten captions: one plain sentence each, matching the body and the picture. The recap lines reuse them word for word in the tour's own voice.
- The Explore menu lines: each is a question or a claim a learner can test in under a minute ("Raise outside potassium: the neuron first fires on its own, then cannot fire at all").
- The myths list: ten myths, each paired with a scenario or stage that shows the truth. Presenter notes pair well with it.
- The prediction prompts: off by default, never scored, reveals show only the right line. Q3's wording is now fair (no digits, no trap).
- Glossary hover cards and the Words list: short, one sentence, no numbers.
- The meter: the dot is a clear picture; "at its highest", "falling", "at rest" are accurate.
- Readouts that name what happened and why ("four of the five sodium channels were still plugged"; "Same push, four tries: fired three times. Which channels happen to open first decides it.").
- The honesty of the scale line and the "model time" clock; the Math notes for teachers.
- The synapse stage's "no vesicle this time" variant: an honest picture of an unreliable synapse.
