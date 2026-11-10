# Round 1 education review (read-only pass)

Reviewer lens: a curious 16-year-old with no biology, plus a science teacher who knows which wordings plant misconceptions.
Sources read: all of `js/narration.js`, readout strings in `js/explore.js`, `index.html` labels, SPEC section 15, PLAN.md, the walk contact sheets (sheets 00, 01, 02, 04, 05, 06, 08, 10, 11, 13), the Explore menu, end-of-tour frame, and Explore frames for "Adding up inputs" and "Too much potassium".
Honest limits: sampled frames are every 2.5 s and small. Where I could not tell whether the picture shows an event (for example individual inactivation plugs letting go in stage 8, or which vesicle fuses in stage 10) I say so and do not claim a mismatch.

Word counts come from the actual `body` strings (HTML stripped). Read-aloud time is words / 2.5. "On screen" is read from frame timestamps (stage sits up about this long before auto-advance).

## 1. Table

| View | One idea (my statement of it) | Lands? | Clarity 1-5 | Words / read-aloud s / on screen s |
|---|---|---|---|---|
| 1 Rest | A neuron is a cell whose inside sits slightly more negative than its outside, because potassium drifts out. | partly | 3 | 76 / 30 / ~21 |
| 2 Input | Small nudges arrive on the dendrites, fade, and only add up if many arrive together. | partly | 3 | 56 / 22 / ~18 (motion only the first ~12 s) |
| 3 Threshold | Past a tipping point, sodium entry feeds itself, so a spike is all-or-nothing. | partly | 3 | 74 / 30 / ~24 |
| 4 Rising | Sodium floods in and the inside flips positive, while the totals barely change. | yes | 4 | 80 / 32 / ~23 |
| 5 Peak | The rise stops because sodium channels shut themselves and potassium channels open. | no | 2 | 56 / 22 / ~15 |
| 6 Falling | Potassium leaves and the inside goes negative again. | partly | 3 | 59 / 24 / ~18 (picture is back at rest by ~6 s) |
| 7 Undershoot | Slow potassium channels overshoot, dipping below rest. | yes | 4 | 40 / 16 / ~12 |
| 8 Reset | After a spike there is a recovery time when firing is hard or impossible. | no (two ideas) | 2 | 93 / 37 / ~25 |
| 9 Travel | Myelin makes the spike jump between gaps, rebuilt at full size, forward only. | no | 2 | 109 / 44 / ~32 (near-still picture) |
| 10 Synapse | The spike triggers a chemical message to the next neuron; one is not enough. | partly | 3 | 105 / 42 / ~34 |
| Explore menu | Nine "what if" questions. | yes | 4 | n/a |
| Myelin race | Wrapping makes the same-width axon much faster. | yes | 4 | 56 / 22 / user paced |
| Firing twice | A second push too soon fails because sodium channels are still plugged. | yes | 4 | 47 / 19 |
| Stronger input | Strength is signalled by how often, not how big. | yes | 4 | 67 / 27 |
| Toxins and drugs | Blocking specific channels shows what each does. | partly | 3 | 56 / 22 |
| Multiple sclerosis | Damaged myelin slows then blocks the signal; heat makes it worse. | partly | 3 | 69 / 28 |
| Adding up inputs | Inputs add up by timing; inhibition can cancel without pushing the voltage down. | partly | 3 | 60 / 24 |
| Too much potassium | High outside K+ lifts the resting voltage and stops firing. | yes | 4 | 48 / 19 |
| The energy bill | Each spike costs fuel; the unwrapped axon costs several times more. | yes | 4 | 42 / 17 |
| Random channels | The same push sometimes fires, sometimes not, because channels open by chance. | yes | 4 | 43 / 17 |
| Help overlay | Keyboard shortcuts. | yes | 4 | n/a |
| Settings labels | Auto-advance, Reduce motion. | yes | 4 | n/a |
| Top-bar stage labels | Short names for the 10 stages. | partly | 3 | n/a |
| Meter words | Voltage of the inside relative to outside. | partly | 3 | n/a |
| Scale line | "This is a model, run cold and slowed down." | no | 2 | ~25 words, every stage |
| End prompt | Fire again or Explore. | partly | 3 | n/a |

Reading load summary: the brief asks for ~20 s read aloud (about 50 words). Only stage 7 meets it. Stages 1, 3, 4, 8, 9, 10 cannot be read aloud inside the time the stage stays up (for example stage 9: 44 s of speech, ~32 s on screen). Silent reading at ~3.5 words/s rescues stages 1-7 but not 8-10. Stage 9 also sits on a nearly still whole-axon picture for most of its 32 s.

## 2. Findings, most important first

### E1. "Action potential" and "spike" are never defined, and the word is in the header of every screen
- Where: header "one action potential, step by step"; stage 3 "a neuron fires all the way or not at all"; stage 8 "does not make the spike"; stage 9 "the spike left for the axon".
- Problem: the viewer sees "action potential" at the top for ten stages, then "fires", then "spike", and nothing says these are the same thing, or what the thing is.
- Fix: header: `one nerve impulse (action potential), step by step`. Define the word once, in stage 3 (see rewrite): "...runs to completion: a spike (one brief, full-size surge of voltage, also called an action potential)." Then use only "spike" afterwards, and "fires" only as "fires a spike".
- Suggested tier: T2

### E2. Stage 5 never says what the peak is, and "gate" is used before it is defined
- Where: stage 5 "Each sodium channel has a second gate: a short loop on its inner side that folds in and shuts the channel from the side, about a millisecond after it opens."
- Problem: the title promises "The peak" but the body never says the voltage has stopped rising or why. "Second gate" assumes a first gate the viewer was never told about (stage 3 says "gates" with no definition). "About a millisecond" is a number on the main screen. The picture at stage 5 start (w030) still shows Na+ pouring in while the text describes plugging. The explore scenario calls the same thing "plugs" and stage 5 calls it "a short loop", so the learner meets two metaphors.
- Fix: see Rewrites (stage 5). Use "plug" in both places.
- Suggested tier: T2 (the model and the picture agree; the words do not say the main thing)

### E3. Stage 8 teaches two ideas, in 93 words, and borrows a stage 9 idea
- Where: stage 8 "That is why a spike does not turn back on itself." and the whole second paragraph on the pump.
- Problem: the focal event is the recovery period. The pump paragraph (with "3 Na+ out for 2 K+ in", numbers on the main screen) is a second idea. "That is why a spike does not turn back on itself" asks the viewer to use a travel idea before stage 9 exists. It is also the only place the tipping point being a moving target appears ("only with a stronger push") and it is buried. Reading: 37 s aloud versus ~25 s on screen. At contact-sheet size I could not see individual gates letting go, so the picture may not back "one by one".
- Fix: see Rewrites (stage 8). Keep the pump to one short sentence stating the time scale. Move the "does not turn back" payoff to stage 9.
- Suggested tier: T2

### E4. Stage 9 is 109 words on a near-still picture and never states the payoff
- Where: stage 9 "Back to the moment of firing: the spike left for the axon ... while the patch was still near its peak ... wrapped stretches charge in a few hundredths of a millisecond. The spike is so long that it covers many nodes at once."
- Problem: (a) "Back to the moment of firing" is a time jump that confuses people who just saw the recovery stage; (b) "patch", "rebuilt", "soma" (spreads back into the soma) add words with no payoff; (c) never says myelin makes the signal FASTER, which is the entire point; (d) "covers many nodes at once" contradicts the "jumps from gap to gap" picture in the learner's head; (e) the frames w060-w066 show a still, dim whole-axon view with only faint node glints for ~32 s while 109 words sit on the left.
- Fix: see Rewrites (stage 9). Move the long-spike and backpropagation details to the Math panel. Suggest the picture gets a visible running spike (separate round for the visual team).
- Suggested tier: T2 for words, T0 candidate for the near-still picture (words describe motion, picture shows almost none)

### E5. Stage 10 packs ten new terms into two paragraphs
- Where: stage 10 "calcium ... vesicle ... fuse with the membrane ... neurotransmitter ... synaptic cleft (a gap about 20 nm wide) ... under a millionth of a second ... Receptor channels ... bind ... transporters ... less than a millivolt".
- Problem: calcium, vesicle, fuse, neurotransmitter, cleft, receptor, bind, transporter, nm, millivolt in 105 words. "Synapse" (the title concept) is first defined nowhere: it is used in stage 2 ("group of synapses") and the stage 10 body never says "synapse" at all (only the title does).
- Fix: see Rewrites (stage 10). Keep the lovely last sentence ("it takes many together to fire it"): it closes the loop to stage 2.
- Suggested tier: T2

### E6. Numbers and units on the main screen in the narration
- Where: stage 1 "about 65 mV more negative"; stage 5 "about a millisecond"; stage 8 "3 Na+ out for 2 K+ in"; stage 9 "a few hundredths of a millisecond"; stage 10 "about 20 nm wide ... under a millionth of a second ... less than a millivolt"; scale lines for stages 9 and 10 ("≈ 30 m/s ... 13,000× ... ~30× too long", "vesicle 40 nm, cleft 20 nm ... ≈ 25 molecules"); Explore energy body "one ATP for every 3 Na+".
- Problem: "mV" is never defined, and the constraint says no numbers on the main screen. Not a science error, a rule break and a barrier.
- Fix: stage 1 "enough to make it about 65 mV more negative than the outside" becomes "so the inside is slightly more negative than the outside". Stage 10 "a gap about 20 nm wide" becomes "the tiny gap to the next cell". Stage 10 "less than a millivolt" becomes "only a small nudge". Stage 8 pump: "moves Na+ out and K+ in" (drop 3 and 2). Scale lines: see E9. All numbers stay in the Math panel, where they already live.
- Suggested tier: T2

### E7. Words for stage jumpers: terms defined in an earlier stage
- Where: stage 3 uses "axon initial segment" (defined in stage 3 itself, fine) but "the combined nudge" (stage 2 idea); stage 8 "inactivation gates" and "the gates reset" (stage 5 idea); stage 9 "nodes" and "grey" (set in picture); stage 2 "synapses" (defined in stage 10).
- Problem: the tour allows clicking any stage; a learner who lands on stage 8 meets "inactivation gates ... the gates reset" with no definition.
- Fix: every stage re-defines its own key term in a short parenthesis (cost: a few words), or the hover glossary (section 4) covers it. Dedupe where a term is defined twice: "synapse" (define once in stage 2, point to it in stage 10), "neurotransmitter" is defined once (good).
- Suggested tier: T2

### E8. The ion labels introduce vocabulary before the text does
- Where: stage 1 frames w002-w005 show floating labels "Sodium-potassium pump", "Sodium channel (voltage-gated)", "Potassium channel (voltage-gated)", "Potassium leak channel (always open)".
- Problem: a first-time viewer meets "voltage-gated" and "pump" in labels in stage 1 with no explanation until stages 3 and 8, and "leak" suggests a defect. The stage 1 body only mentions the leak channel. Three of four labels point at things the text ignores.
- Fix: relabel for stage 1 only: "Potassium channel (always open)". Keep "voltage-gated" labels but show them from stage 3. Show "Sodium-potassium pump" label only from stage 8 (its focal stage), or add a half-sentence in stage 1: "A pump (a protein that uses fuel) keeps the supplies topped up over time."
- Suggested tier: T2

### E9. The scale line is a researcher's footnote, and the squid disclosure does not explain itself
- Where: "Model: squid giant axon (Hodgkin–Huxley 1952), 6.3 °C, slowed several thousand times. Each dot stands for many ions; crossings are exaggerated."
- Problem: "Hodgkin-Huxley 1952" and "6.3 °C" mean nothing to a parent. It does not say why a squid, why cold, or that this is a computer model. The stage 9 and 10 versions are denser still.
- Fix (default): `A computer model based on a squid's giant nerve fibre (the first ever measured), run cold and in slow motion. One dot stands for many ions.`
  Stage 9: `Spacing is not to scale: the gaps are drawn much longer and the wrapped stretches much shorter than real. Slowed down about thirteen thousand times.` (or drop the last sentence to the Math note).
  Stage 10: `Vesicles, gap and receptors are drawn to scale with each other. Time is slowed by a different amount at each step. One dot is many molecules.`
  Explore: keep, it is good: "Mammalian neurons work the same way, faster and with somewhat different channels."
- Suggested tier: T2

### E10. Stage 6 picture and words drift apart
- Where: stage 6 "Mammalian neurons are leaner: their sodium channels shut sooner, so the two flows overlap much less." Frames w036 (t2.7: K+ leaving, meter "less negative") versus w038-w041 (t8.3-16.5: meter already "at rest", nothing happening).
- Problem: the event is over ~5 s in; the remaining ~12 s the learner reads a paragraph about mammals ("leaner" is vague) on a settled picture. The opening sentence ("Na+ is still trickling in ... but K+ now leaves faster") starts with an exception before the rule.
- Fix: see Rewrites (stage 6). Move the mammalian note to Math.
- Suggested tier: T2

### E11. Stage 3: tipping point is introduced well, but "gate", "fires", "voltage-gated" and "all or nothing" arrive together
- Where: stage 3 whole body.
- Problem: "voltage-gated" is explained in a parenthesis (good), then "gates flick open" as if gates were defined. "That is why a neuron fires all the way or not at all" is a strong universal. It is acceptable (all-or-none axonal spike, spec section 15.4) but should say "a spike either happens at full size or not at all". Also stage 3 sits on a still-ish membrane picture for ~8 s (w015-w016) before the first openings, and the meter shows "past the tipping point" only at ~10 s (w017): the words say it first.
- Fix: see Rewrites (stage 3). Add that the tipping point is not fixed ("it moves after a recent spike"): helps spec section 15.5 and sets up stage 8.
- Suggested tier: T2

### E12. Inhibition is shown as only one thing
- Where: Explore "Adding up inputs": "An inhibitory input on the path barely changes the voltage at all, yet it cancels the excitation: it opens a leak that short-circuits (shunts) the current." Menu: "inhibition can quietly short-circuit excitation."
- Problem: the viewer learns "inhibition = a leak that cancels". True for this model; the common-sense picture (inhibition pushes voltage down) is also real. Without saying both, spec section 15.6 is half answered, in the opposite direction. Also "inhibition" and "excitation" are never defined in the menu description. "Burst" is vague ("One burst fades").
- Fix: body line 2: `An inhibitory input (one that makes firing less likely) can work in a surprising way: it hardly changes the voltage, yet it opens a leak that drains the excitation (a shunt). Other inhibition does push the voltage down.` Menu: `Inputs add up if they arrive together, and one kind of inhibition can quietly cancel them.` Replace "burst" with "input" or "nudge".
- Suggested tier: T2

### E13. "Toxins and drugs": the question is not clear and the abbreviations are never expanded
- Where: menu "Pufferfish toxin, a potassium blocker, and a numbing drug."; body "**TTX** (pufferfish toxin) ... **TEA** blocks potassium channels".
- Problem: no question, no so-what; "TEA" reads as tea. The viewer does not learn why anyone would block a channel.
- Fix: menu: `Block one kind of channel and watch what the spike loses.` Body line 1: `Scientists block channels one at a time to learn what each does. <b>TTX</b> (the pufferfish toxin) caps sodium channels from outside: no spike at all. <b>TEA</b> (a lab chemical) blocks potassium channels, so the spike stays up longer and gets wide.` Keep the lidocaine paragraph (excellent). Add to its end: `That is why it works well on pain nerves, which fire a lot.` (only if a teacher confirms the claim; otherwise omit)
- Suggested tier: T2

### E14. Explore "so what" is mostly missing from readouts
- Where: readouts for Myelin race ("With myelin: arrived. Without myelin: arrived, 3x later."), Firing twice, Stronger input ("Watch the mark heights too."), Adding up inputs, Random channels.
- Problem: they report what happened but not what it means. "Watch the mark heights too" is unclear ("marks"?). Only "The energy bill" and "Too much potassium" say why.
- Fix: append one plain sentence to the final readout of each (strings to add, not replace):
  - race: `The wrap lets the spike skip ahead instead of rebuilding itself at every point.`
  - refract: (after fail) `So a neuron has a top speed, and signals cannot run back.`
  - rate: replace "Watch the mark heights too." with `Each mark is one spike. They get closer together, but stay the same height.`
  - dendrite (fired): `This is how a neuron "counts" its inputs.`
  - kplus (no spike): append `This is why high blood potassium is dangerous for the heart.`
  - noise: append `Many channels make a neuron reliable; few channels make it jumpy.`
  - ms (blocked): append `This is why MS symptoms come and go with heat.`
- Suggested tier: T2

### E15. Stage 1 and 2 do not say why this matters
- Where: stage 1 opening "This is a neuron (a nerve cell)."; stage 2 opening.
- Problem: nothing tells a learner why they should care. Stage 1 opens on "thin skin ... two salty liquids" with no hook.
- Fix: open stage 1 with one line: `Everything you think, feel or do runs on signals in cells like this one.` See Rewrites. The tour ends with the loop to the next neuron (strong) but never says "this is what is happening in you right now" (add to the recap closing line).
- Suggested tier: T2

### E16. Everyday-English traps
- "leak channel": suggests damage. Say "always-open channel" (stage 1 text and label).
- "fire": a gun/hot fire; define once as "fires a spike".
- "rest": a resting neuron is busy (ions never stop jiggling, a pump runs). Stage 1 already says "jiggles at random": keep. Add the word "steady": `At rest the charge is steady, not idle.`
- "gate": define as "a little door in the channel".
- "potential": appears only in the header and Math panel; defined by E1 fix.
- "positive / negative": the meter ends "more negative / more positive" lack "compared with outside". Change the meter label to `Inside of the cell, compared with outside`.
- "wander": good (random). Keep.
- "plugged": stage 5 and Explore must use the same word.
- Suggested tier: T2

### E17. Stage titles and labels use mixed registers
- Where: label/title pairs: Rest / "A neuron at rest"; Input / "A signal arrives"; Threshold / "The tipping point"; Rising / "Depolarization"; Peak / "The peak"; Falling / "Repolarization"; Undershoot / "The undershoot"; Reset / "A short recovery"; Travel / "Racing down the axon"; Synapse / "Passing the message on".
- Problem: stages 4 and 6 flip to jargon titles where the label was plain; the top bar says "Rising", the panel says "Depolarization". Labels "Threshold" and "Reset" are jargon or vague (a neuron does not "reset": the pump does not reset it).
- Fix: titles in the same voice: stage 4 `The rise (depolarization)`; stage 6 `The fall (repolarization)`; stage 7 `The dip below rest`; stage 8 `A short recovery` keep, label `Recovery` instead of `Reset`; stage 3 label `Tipping point`.
- Suggested tier: Later

### E18. Meter words: good idea, three small gaps
- Where: "Inside of the cell" / "at rest" / "less negative" / "positive" / "extra negative" / "past the tipping point".
- Problem: "extra negative" at stage 8 is never mentioned in the text; "at rest" shows during stage 6 while a paragraph is still about K+ leaving; "less negative" at stage 6 start is the same word the text uses for threshold, but the viewer has no sense of "from what".
- Fix: relabel `at rest` / `rising` / `positive` / `falling` / `dipping below rest` / `recovering`. Keep `past the tipping point`. Add "compared with outside" as above.
- Suggested tier: Later

### E19. Button words
- "Fire again": at stage 1 and 2 nobody has fired yet. At the end it is fine. Suggested: `Replay the spike` on the control bar; keep `Fire again` on the end prompt.
- "Labels": tooltip says "Ion labels (L)"; button should read `Names` or `Labels` plus tooltip "Show names on ions and channels". Fine to leave.
- Speed `0.25x 0.5x 1x` read as speed-up not slow-down; a first-time viewer may think 1x is real time. Add tooltip "Speed (slower still)". Later.
- End prompt "Fire again | Explore": add the recap (section 4).
- Suggested tier: Later

### E20. Nothing in the tour says the spike keeps its size
- Where: spec section 15.7 (bigger spikes for stronger input) is handled by Explore only; the tour never says that every spike is the same size.
- Fix: stage 9 rewrite ends with "at full size each time", and the recap says "Same size every time."
- Suggested tier: T2 (done by stage 9 rewrite)

## 3. Rewrites (every view I scored 3 or under)

Rules used: 2-4 short sentences, terms defined inline once, no numbers, plain words, ~50-75 words, colour classes kept.

### Stage 1, Rest (was 3)
```html
<p>Everything you think, feel or do runs on signals in cells like this one: a neuron (a nerve cell). Its thin skin, the membrane, separates two salty liquids, with lots of <b class="na">sodium (Na⁺)</b> outside and lots of <b class="k">potassium (K⁺)</b> inside.</p>
<p>Ions (atoms with an electric charge) jiggle around at random. A few always-open channels (tiny tunnels through the membrane) let K⁺ drift out now and then. That leaves the inside slightly more negative than the outside, and the charge stays steady.</p>
```
(About 80 words; if the team wants 65, drop the first sentence's "Everything you think..." to "Nerve cells like this carry every signal in your body." and keep the rest.) Also relabel the stage 1 channel label "Potassium channel (always open)".

### Stage 2, Input (was 3)
```html
<p>Other neurons pass messages to this one at synapses (meeting points where one neuron nudges the next), mostly on its dendrites (the branching input wires). Each nudge is a small electrical blip that fades as it travels toward the soma (the cell body).</p>
<p>One nudge is too weak to matter, but many arriving together add up.</p>
```
(~55 words. The scale line already says each touch stands for a group of synapses.)

### Stage 3, Threshold (was 3)
```html
<p>The added-up nudges reach the axon initial segment (where the output cable begins). It is packed with sodium channels that have voltage-gated doors (little doors that swing open when the inside becomes less negative).</p>
<p>A few open and let Na⁺ in, which opens more. Past the tipping point, the threshold, this feeds itself and runs to completion: a spike (one brief, full-size surge of voltage, also called an action potential). So a spike happens in full, or not at all.</p>
```
(~75 words; if cutting: drop "(where the output cable begins)" to "(the start of the output cable)".) Optional last line: `The tipping point is not one fixed voltage: it shifts after a recent spike.`

### Stage 5, Peak (was 2)
```html
<p>The rise stops. Each sodium channel has a second door: a short loop that swings in and plugs the channel from the inside. This is inactivation (a channel shutting itself even though it is still switched on).</p>
<p>As the plugs close one by one, less Na⁺ gets in. At the same moment, slower potassium channels begin to open.</p>
```
(~55 words. No number.)

### Stage 6, Falling (was 3)
```html
<p>Now the potassium channels are open, and K⁺ leaves faster than Na⁺ is still coming in. Losing that positive charge pulls the inside back down: repolarization (the voltage returning toward its resting level).</p>
<p>Only a tiny share of the K⁺ crosses, so the amounts on each side barely change.</p>
```
(~50 words. Move "Mammalian neurons are leaner..." to the Math panel note.)

### Stage 8, Reset (was 2)
```html
<p>Now the plugs let go, one by one. Until enough have, this patch cannot fire again at all. After that, it can fire again only with a stronger push, because the tipping point has moved up for a while. This quiet time is the refractory period (a short recovery time).</p>
<p>Meanwhile the sodium-potassium pump (a protein that uses fuel to move ions back) works far more slowly, over minutes. It tops up the supplies; it does not make the spike.</p>
```
(~70 words, one idea plus one safety sentence.) Optional: rename label to `Recovery`.

### Stage 9, Travel (was 2)
```html
<p>The spike now races down the axon (the long output cable). Most of it is wrapped in myelin (a fatty sleeve made by helper cells), with small gaps called nodes.</p>
<p>The wrapped stretches pass the signal on almost instantly, so the spike is rebuilt only at the nodes, at full size each time. That is what makes it fast. Nodes just behind it are still recovering (grey), so it can only go forward.</p>
```
(~70 words, ~28 s aloud versus ~32 s on screen.) Move "also spreads back into the soma" and "covers many nodes at once" to the Math note.

### Stage 10, Synapse (was 3)
```html
<p>At the axon terminal (the output tip), the spike opens calcium (<b class="ca">Ca²⁺</b>) channels. A vesicle (a tiny bubble of chemical messenger) near the calcium may fuse with the membrane and let go of its messenger, called a neurotransmitter.</p>
<p>The messenger drifts across the synaptic cleft (the tiny gap to the next cell) and opens channels there, letting Na⁺ in. One synapse gives only a small nudge: it takes many together to fire the next neuron.</p>
```
(~75 words; keep the existing `bodyNone` branch but swap "(bubble of chemical messenger)" for plain "vesicle" since it is now defined above.)

## 4. Drafted glossary, recap lines, myths, and judgment on each proposed addition

### 4a. Hover glossary: YES (T2)
- Where it lives: underlined (dotted) terms in the narration panel only, first use per stage. Hover on desktop, tap on touch. The tooltip is one line, nothing on screen until needed. It is mostly for stage jumpers (E7) and for presenters. Add a glossary entry to the Help overlay as a collapsible "Words" list.
- Off-by-default is not needed; dotted underline is quiet. Reduce-motion safe.

Entries (12 words or fewer each):

| Term | Entry |
|---|---|
| ion | An atom or molecule carrying an electric charge. |
| membrane | The cell's thin skin. Ions cannot slip through it freely. |
| channel | A tiny tunnel through the membrane that lets certain ions pass. |
| gate | A little door in a channel that opens or closes. |
| voltage-gated | Opens or closes depending on the voltage across the membrane. |
| depolarization | The inside becoming less negative, even turning positive. |
| repolarization | The voltage heading back down toward its resting level. |
| threshold | The tipping point past which a spike builds itself. |
| spike (action potential) | One brief, full-size surge of voltage along a neuron. |
| inactivation | A sodium channel plugging itself shut after opening. |
| refractory period | A short recovery time when a new spike is hard or impossible. |
| axon | The long output cable that carries the spike away. |
| myelin | A fatty wrap, made by helper cells, that speeds the signal. |
| node | A small gap in the myelin where the spike is rebuilt. |
| synapse | A meeting point where one neuron passes a message to the next. |
| neurotransmitter | A chemical messenger one neuron releases to nudge the next. |
| vesicle | A tiny bubble holding messenger molecules. |
| pump | A protein that uses fuel to move ions back, slowly. |
| undershoot | A brief dip below the resting level after a spike. |
| dendrite | A branching input wire that receives nudges from other neurons. |

### 4b. End-of-tour recap: YES (T2)
- Where: shown when stage 10 finishes (replaces the bare "Fire again | Explore" prompt) as one calm screen: the camera pulls back to the whole neuron, ten small icons in a row (the same icons as the top-bar stage numbers), one line under each, then the two existing buttons. Dismissed with Esc or Fire again. Not shown if the user skipped stages.
- Copy (10 lines):
  1. **Rest:** Potassium drifts out, leaving the inside slightly negative.
  2. **Input:** Small nudges arrive and add up as they travel in.
  3. **Tipping point:** Past it, sodium entry feeds itself.
  4. **The rise:** Sodium floods in and the inside turns positive.
  5. **The peak:** Sodium channels plug themselves; potassium channels open.
  6. **The fall:** Potassium leaves and the inside goes negative again.
  7. **The dip:** Slow potassium channels push it just below rest.
  8. **Recovery:** The plugs let go; for a while a new spike is hard.
  9. **Travel:** The spike is rebuilt at each node, same size, forward only.
  10. **Synapse:** Calcium triggers a chemical message to the next neuron.
- Closing line under the icons: `That is one nerve impulse: random ions and a few kinds of channel. It is the same size every time, and the next neuron decides by adding many together.`

### 4c. Prediction moments: LATER (off by default; yes in principle)
- It would help (a prediction before a reveal is among the best-supported teaching moves) but it breaks the calm and the auto-advance rhythm, and needs a pause/timeout design. Recommend a Settings toggle `Ask me before key moments` (default off), with four prompts (never more), shown as a small card with two or three buttons, answer revealed by simply continuing; no scoring.
- Copy:
  - Before stage 3: `The nudges have added up. What happens next?` A) The voltage drifts back to rest. B) A few sodium channels open, then more. C) Nothing changes. (Answer B.)
  - Before stage 5: `The inside is now positive. What stops the rise?` A) The pump pushes Na⁺ out. B) The sodium channels shut themselves. C) Sodium runs out. (Answer B. Reveal line: "The pump is far too slow for this.")
  - Before stage 7: `Potassium channels close slowly. Where will the voltage go?` A) Stop at rest. B) Dip below rest. C) Stay positive. (Answer B.)
  - Before stage 9: `As the spike travels, will it shrink?` A) Fade a little each step. B) Stay the same size. (Answer B.)
- Also workable in Explore: "Press Fire" plus a one-line "Predict first" chip. Suggest implementing Explore first (no auto-advance to fight).

### 4d. Presenter notes: LATER (yes, teacher-valuable, zero clutter)
- Where: only inside presenter mode (P), as a small `Notes` toggle in the presenter bar that shows one talking-points line above the controls; also exportable as a plain text file for teachers. Not in the main layout.
- Draft talking points (one per stage):
  1. Ask: where is the electricity from? Answer: ions at random plus one leaky channel. Nothing is idle.
  2. A single nudge fades; the neuron adds many. It is more like a vote than a switch.
  3. Emphasise: the tipping point is not a fixed voltage. Ask "what would make it easier?" (after a rest, or K⁺ raised).
  4. Point at the meter: the voltage changes a lot; the ion counts barely change. Ions do not swap sides.
  5. Name the two things that end the rise (plug, potassium). The pump is not one of them.
  6. Charge leaving makes the inside negative; again, a tiny fraction of the ions.
  7. Ask: why below rest? (Potassium channels are slow to close.)
  8. Link to Explore "Firing twice, quickly". Pump works over minutes, not milliseconds.
  9. Compare to a relay race: rebuilt at the nodes, same size, one direction.
  10. Close the loop: the next neuron is back at stage 2. One synapse is not enough.

### 4e. Common myths section: YES, later (T2/Later)
- Where: a `Common myths` item at the bottom of the Explore menu (or Help), a short list; each row is the myth in quotes, the one-line truth, and a `Show me` button that jumps to the stage or scenario. Nothing on screen until opened. The user does not leave the calm of the tour.
- Copy (8):
  1. **"The pump makes the spike."** The pump works over minutes; channels make the spike in milliseconds. *Show me:* stage 8.
  2. **"Sodium and potassium swap sides during a spike."** Only a tiny fraction crosses; the voltage changes, the amounts do not. *Show me:* stage 4.
  3. **"Ions are drawn to where they belong."** Every ion moves at random; more happen to cross one way. *Show me:* stage 1 and 4 (watch the dots).
  4. **"A neuron is an on/off switch for its input."** Inputs add up and can cancel; only the final spike is all-or-nothing. *Show me:* Explore, Adding up inputs.
  5. **"Threshold is one fixed voltage."** It moves with recent history. *Show me:* Explore, Firing twice, quickly (a stronger push can work the second time); Too much potassium.
  6. **"A stronger input makes a bigger spike."** It makes more spikes; each is the same size. *Show me:* Explore, Stronger input.
  7. **"Myelin is just insulation."** Its main job is making the stretches between gaps quick to charge, so the spike only needs rebuilding at the nodes. *Show me:* Explore, Myelin race.
  8. **"Inhibition always pushes the voltage down."** Some inhibition changes the voltage hardly at all and just opens a leak. *Show me:* Explore, Adding up inputs (Inhibition alone).
- Optional 9th and 10th: "Biology is exact" (Explore, Random channels); "The brain is cheap to run" (Explore, The energy bill).

## 5. Menu, help, settings, labels: other copy fixes

| Where | Now | Better |
|---|---|---|
| Header sub | `one action potential, step by step` | `one nerve impulse (action potential), step by step` |
| Explore subtitle | `"What if" experiments using the same neuron and the same model.` | `Try "what if" experiments on the same neuron.` |
| Menu: Toxins and drugs | `Pufferfish toxin, a potassium blocker, and a numbing drug.` | `Block one kind of channel and watch what the spike loses.` |
| Menu: Adding up inputs | `Timing matters, and inhibition can quietly short-circuit excitation.` | `Inputs add up if they arrive together, and one kind of inhibition can quietly cancel them.` |
| Menu: Multiple sclerosis | `Damaged myelin slows and then blocks the signal; warmth makes it worse.` | OK as is. Add "(MS)" nowhere; the body defines it. |
| Menu: Stronger input | `A stronger push gives more spikes, not bigger ones.` | OK. Good question-answer. Keep. |
| Meter label | `Inside of the cell` | `Inside of the cell, compared with outside` |
| Control bar | `Fire again` (stages 1-2) | `Replay` until the first spike has happened; `Fire again` afterwards |
| Help overlay title | `Keyboard shortcuts` | OK. Add "Words" glossary list (4a) as a second section. |
| Settings | `Auto-advance stages`, `Reduce motion` | OK as is. If prediction moments ship: `Ask me before key moments`. |

## 6. Keep list (already excellent)

- Stage 4: "so the amounts on each side barely change; what changes is the voltage." Spec misconception 2, stated plainly.
- Stage 4 opening: "its random steps carry it in through the open channels far more often than out." Random, not "wants to", with the reason.
- Stage 1: "Every ion ... jiggles at random." and "wander out now and then": random-motion language throughout.
- Stage 7: "Potassium channels close slowly, so for a moment extra K⁺ keeps leaving." Shortest stage, clearest cause, best read-aloud.
- Stage 10 closing: "One synapse nudges the next neuron by less than a millivolt: it takes many together to fire it." (Keep the idea; drop the number.) It closes the loop with stage 2.
- Stage 2 last line: "One is far too weak, but many arriving together add up."
- Stage 8: "It is not what resets the gates, and it does not make the spike." (the right claim; I only moved the order).
- Explore "Too much potassium": "In hyperkalemia (high blood potassium)..." defines the term and the story in one clause. "A little more makes the neuron twitchy. A lot more holds the inside up..." gradual, truthful.
- Explore "Stronger input": the honest caveat "the spikes even shrink a little at very strong input".
- Explore readouts that spell numbers as words and adapt: "Same push, three tries: fired two times. Which channels happen to open first decides it."
- Explore Firing twice readout: "no spike. When it came, three of the five sodium channels were still plugged." Concrete, matches the picture.
- Drug readout for lidocaine: "Each opening lets more drug in, and it has no time to leave." Use-dependence in one line.
- Energy readout: "Same distance, same spike: without myelin it costs 3x more fuel, because sodium enters all along the axon instead of only at the nodes." Has the so-what and the why.
- Kplus no-spike readout and the "firing on its own" readout.
- The Explore scale line: "Mammalian neurons work the same way, faster and with somewhat different channels." Honest, simple, non-alarming.
- The `bodyNone` branch in stage 10 ("Small synapses fail like this on more than half of spikes; reliability comes from having many of them."): the best determinism-myth fix in the app. Keep.
- Colour classes `.na`, `.k`, `.ca` in the narration.
