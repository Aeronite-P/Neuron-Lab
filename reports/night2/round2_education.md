# Round 2 education review (read-only pass)

Lens: curious adult with no science background, plus a teacher watching for planted misconceptions.
Read: `js/narration.js` (all stage bodies, scale lines, labels), Explore readouts in `js/explore.js`, walk sheets 05, 06, 09, 10, 12 and the frames in them (stages 5, 6, 8, 9, 10), Explore frames `kplus_2x_push` and `drugs_tea`. I did not open every frame of stages 1-4 and 7; for those I judge from text and the round-1 notes, and say so.
Method: words are the actual `body` strings with HTML stripped. Read-aloud = words / 2.5. Seconds on screen = last walk-frame timestamp in that stage + about 2.5 s (frames are every 2.7 s). All ten stage bodies are free of digits (checked by script).

## 1. Table

| View | One idea (my sentence) | Lands? | Clarity BEFORE | AFTER | Words / read-aloud s / on screen s |
|---|---|---|---|---|---|
| 1 Rest | A neuron is a cell whose inside sits a little more negative than its outside, because potassium drifts out. | yes | 3 | 4 | 81 / 32 / ~25 |
| 2 Input | Many small nudges fade on the way in; only many together add up. | yes | 3 | 4 | 57 / 23 / ~18 |
| 3 Threshold | Past a tipping point, sodium entry feeds itself, so the spike is all-or-nothing. | yes (but see E1) | 3 | 4 | 77 / 31 / ~26 |
| 4 Rising | Sodium floods in and the inside flips positive; the totals barely change. | yes | 4 | 4 | 80 / 32 / ~21.5 |
| 5 Peak | The rise stops because sodium channels plug themselves. | yes | 2 | 4 | 65 / 26 / ~19 |
| 6 Falling | Potassium leaves faster than sodium enters, so the voltage comes back down. | yes | 3 | 4 | 61 / 24 / ~17 |
| 7 Undershoot | Slow potassium channels overshoot, so the inside dips below rest. | yes | 4 | 4 | 40 / 16 / ~14 |
| 8 Recovery | For a while after a spike it cannot fire again, or needs a harder push. | mostly (pump is a second idea) | 2 | 3 | 84 / 34 / ~24 |
| 9 Travel | Myelin lets the spike jump between gaps, rebuilt at full size, one way only. | mostly (picture lags the words) | 2 | 3 | 79 / 32 / ~25 |
| 10 Synapse | The spike triggers a chemical message; one synapse alone is not enough. | yes | 3 | 4 | 92 / 37 / ~33 |
| Explore: Toxins and drugs | Each blocker removes one part of the spike; lidocaine prefers busy nerves. | yes | 3 | 4 | 56 / 22 / user paced |
| Explore: Too much potassium | More outside potassium lifts the resting voltage, first twitchy, then unable to fire. | mostly (see E5) | 4 | 4 | ~70 / 28 / user paced |
| Scale line (every stage) | This is a slowed-down computer model of a squid fibre. | partly (see E3) | 2 | 3 | 29 / 12 / always |

Reading load: only stage 4 (read-aloud 32 s against ~21.5 s on screen, silent reading about 23 s) and stage 8 (silent about 24 s against ~24 s) are tight enough that a normal silent reader may not finish. The rest fit silent reading with a few seconds spare.

## 2. Findings, most important first

### E1. "In full, or not at all" is contradicted by the model
- Where: stage 3, "A spike happens in full, or not at all."; stage 9, "at full size every time."
- Problem: the model itself shows partial spikes (Explore "Too much potassium": "only small spikes"; Stronger input: spikes shrink; Firing twice: "a smaller spike"). A learner who has just been told "full or nothing" meets a counter-example and loses trust, and a teacher would call it a universal the model contradicts.
- Fix, stage 3 last sentence: "Under normal conditions a spike comes out full size, or not at all."
- Fix, stage 9: replace "at full size every time" with "back to full size each time".
- Tier: T0 (contradicts the model)

### E2. Stage 9's picture is quiet for about 8 of its ~25 seconds while the words say "now races"
- Where: stage 9, "The spike now races down the axon".
- Problem: the wave plays at about 4-9 s and again at about 17-22 s (frames w058-w059, w063-w064), but between them (w060-w062) the axon is dim and still, and the words still say "now". The "grey, still recovering" nodes cannot be told apart from the dark idle nodes. Much better than round 1 (a whole stage of near-stillness), but the sentence tense is wrong for the idle stretch.
- Fix, opening sentence: "Watch the spike race down the axon (the long output cable)." Keep the rest.
- Tier: T2

### E3. The scale line is not quite parent-proof
- Where: `scaleDefault`, "run cold and in slow motion" and "(the first one ever measured in detail)".
- Problem: "run cold" reads as if the computer were in a cold room, and nothing says why cold matters. "The first one" is ambiguous (first fibre? first squid?). "Ions" is not yet defined on stage 1 where the line first shows.
- Fix: "A computer model of a squid’s giant nerve fibre, the first nerve cell ever studied in detail. It is simulated at a cool temperature and in slow motion so each step is easy to watch. One dot stands for many ions (charged atoms), and the crossings are exaggerated."
- Also: Explore line "work the same way" is a universal. Use "work in the same basic way, only faster and with somewhat different channels."
- Tier: T2

### E4. Stage 8 is still two ideas, and says "this patch" without defining it
- Where: stage 8, "this patch cannot fire again at all" and the whole pump paragraph; "refractory period (a short recovery time)".
- Problem: "patch" has never been introduced. The pump paragraph is a second idea in an 84-word stage that is already tight on screen time. "Recovery time" defines the term with its own label (circular).
- Fix (full body, 66 words):
  `<p>Now the plugs on the sodium channels let go, one by one. Until enough have, this stretch of membrane cannot fire again at all; for a while after that it fires only with a stronger push, because the tipping point has moved. This quiet time is the refractory period (the time when firing again is hard or impossible).</p><p>The sodium–potassium pump (a protein that burns fuel to carry Na⁺ out and K⁺ back in) works far more slowly. It tops up the supplies; it does not make the spike.</p>`
- Tier: T2

### E5. Explore "Too much potassium": "A little more ... More still ... A lot more" reads ambiguously, and "plugged" is used undefined
- Where: `scn.kplus` body, "A little more makes the neuron twitchy ... many sodium channels stay plugged."
- Problem: "more" follows "there is more K⁺ outside", so it is unclear what is being increased. A learner who opens Explore directly has never met "plugged".
- Fix: "In hyperkalemia (high blood potassium) there is more K⁺ outside, so less K⁺ leaks out and the resting inside becomes less negative. Raise it a little and the neuron turns twitchy: it fires on its own. Raise it further and it fires only small spikes on its own, because many sodium channels stay plugged (shut by their inner plug). Raise it a lot and the inside is held up so far that the neuron can no longer fire."
- Tier: T2

### E6. Terms used before definition for a viewer who jumps to a stage
- Where and fix (replacement phrases):
  - Stage 8: "Now the plugs let go" assumes stage 5. Fixed inside E4 ("the plugs on the sodium channels").
  - Stage 3: "sodium channels" and "Na⁺" are first defined in stage 1 only. Fix: "It is packed with sodium channels (tunnels for Na⁺, the sodium ion) whose gates (little doors) swing open when the inside becomes less negative."
  - Stage 6: "K⁺" and "Na⁺" appear bare. Fix first sentence: "The potassium (K⁺) channels are open now. Sodium (Na⁺) is still pouring in (in this model most of it enters after the peak), but K⁺ leaves even faster, so the inside loses positive charge."
  - Stage 9: "spike" (defined only in stage 3). Fix: "Watch the spike (the brief surge of voltage) race down the axon (the long output cable)."
  - Explore drugs: "lidocaine ... mostly into ones that keep opening" is vague. Fix: "Lidocaine (a numbing drug) slips into sodium channels from the inside, mostly into ones that are open or plugged. A busy nerve has more of those, so it is blocked more than a quiet one."
- Tier: T2

### E7. Stage 10 is the longest body (92 words) and the last words may not be read
- Where: stage 10, "and is then cleared away" and the closing sentence.
- Problem: 37 s read aloud against about 33 s on screen; with the Fire again/Explore buttons beside it, the final "takes many together" (the payoff linking back to stage 2) is the part most likely to be cut.
- Fix (74 words): "At the axon terminal (the output tip), the spike opens calcium channels at random. Each open one lets in a tiny cloud of calcium (Ca²⁺). A vesicle (a tiny bubble of chemical messenger) next to a cloud may fuse with the membrane and release its messenger, a neurotransmitter. The messenger crosses the synaptic cleft (the tiny gap to the next cell) and briefly opens channels there that let Na⁺ in. One synapse gives only a small nudge: it takes many together to fire the next neuron."
- Tier: T2

### E8. Stage 6's picture settles at about 6 s, its words run to about 15 s
- Where: stage 6 (frames w037-w041): the meter reads "less negative" at 0.9 s and "at rest" by 6.3 s; after that the scene shows only drifting ions and a fading "K⁺ leaving" label while the second paragraph is still being read.
- Problem: not a mismatch (the words are correct), but the learner reads "That pulls the voltage back down" while the meter has already returned. Picture and words are out of step by about 8 s.
- Fix: no copy change. Either hold the peak-to-rest motion with a replay at about 9 s (as stage 9 now does) or accept it. Stage 9's replay is the model to copy.
- Tier: Later

### E9. Digits remain on the main screen in stage 9-10 readouts and the Explore potassium buttons
- Where: stage 9 "model time 0.52 ms", stage 10 "model time 8.42 ms · slowed ~2,000×", Explore potassium buttons "5 7.5 10 15 20".
- Problem: the brief says no numbers on the main screen. The clock is defensible as a readout, but "slowed ~2,000×" is a number a parent will try to interpret.
- Fix: keep the clock in the Math panel only, or show "slowed a lot" on the main screen. Potassium buttons: label "normal / a bit more / more / a lot / extreme" and keep the mM values in the Math panel.
- Tier: Later

### E10. Panel transition shows a blank body with the old eyebrow for part of a second
- Where: frames w030 (stage 5 start, eyebrow "Stage 4 of 10", body empty), w037 (eyebrow "Stage 5 of 10", empty body), w056, w065.
- Problem: the eyebrow and title still show the previous stage while the body is empty and the top bar and meter have already moved on. It is brief (single sampled frames at 0.1-0.9 s), but it is the exact "swap together" the change promised.
- Fix: no copy change; make the eyebrow and title fade with the body.
- Tier: Later

## 3. Specific checks

- Term used before it is defined, for a viewer who jumps in? Yes, mildly (E6): sodium channel and Na⁺ at stage 3, K⁺ and Na⁺ at stage 6, "plugs" at stage 8, "spike" at stage 9. None blocks understanding of the stage's one idea; all are one-phrase fixes.
- Does stage 9's picture match its words while on screen? Mostly. The wave now plays (about 4-9 s and about 17-22 s) and the nodes ring in sequence, so "rebuilt at the nodes" is visible. For about 8 s between replays the axon is idle while the text says "now races" (E2). The "grey recovering nodes behind it" are not distinguishable in the frames.
- Does stage 6's picture settle long before its words end? Yes: meter at rest by about 6 s, words run to about 15 s (E8).
- Is the scale line understandable to a parent? Partly. "In slow motion" and "one dot stands for many ions" work; "run cold" does not explain itself (E3).
- Anything too terse? No. Stage 7 (40 words) is the shortest and still makes sense. Stage 6 may be at the edge: "Na⁺ is still pouring in" followed by a fall in voltage needs the "K⁺ leaves even faster" clause, and it is there.

## 4. Keep

- Stage 3's inline definition of "spike (one brief, full-size surge of voltage, also called an action potential)" once, then plain "spike" afterwards.
- Stage 4's "the amounts on each side barely change; what changes is the voltage" and the same line in stage 6: the best misconception guard in the tour.
- "Plug" for inactivation in both tour and Explore ("the plugs had let go in time" in the refractory readout).
- Stage 5's concrete picture of a second gate that "swings in and plugs the channel"; clarity rose from 2 to 4.
- Stage 6's honest "Na⁺ is still pouring in, but K⁺ leaves even faster" and stage 9's "very fast" and "does not turn back".
- Labels "Tipping point" and "Recovery"; titles "The rise (depolarization)" and "The fall (repolarization)" (the hard word arrives with its plain partner).
- Stage 2's "One nudge is far too weak to matter, but many arriving together add up", echoed by stage 10's ending.
- Drugs scenario: TEA wording ("so the inside stays positive longer and the spike gets wide") and the readout "With most potassium channels blocked, K⁺ leaves slowly".
- Calmer panel (14 px body, brighter first paragraph): the first paragraph now reads as the headline and the second as support.
