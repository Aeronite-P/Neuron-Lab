# Round 2b education review (read-only)

Lens: curious adult with no science background, plus a teacher. Read `js/narration.js` (tour stages, scn.*), `js/glossary.js`, readouts in `js/explore.js`, frames `round2b/walk_1440` (sheets 01 and 06, w010, w041) and `T2-04` (gl_stage3, gl_help, gl_explore). I did not open every walk frame; stages 8-10 are judged from text and the colleague's frames.

## 1. Table (BEFORE = round-2 "after")

| Stage / scenario | Before | After | Why |
|---|---|---|---|
| 3 Threshold | 4 | 4 | "Under normal conditions ... full size, or not at all" landed; terms now defined inline (sodium channels, gates). The glossary card for "spike" still says "full-size" (see E1). |
| 6 Falling | 4 | 4 | K⁺/Na⁺ defined first; the "most of it enters after the peak" hedge is honest. Picture now matches: meter falls gradually from the peak and is near rest by about 8-10 s while the K⁺ glow and "leaving" label play (sheet_06). Residual: the last ~8 s is quiet. |
| 8 Recovery | 3 | 4 | "Plugs on the sodium channels", "this stretch of membrane", and the pump trimmed to one line ("tops up the supplies; it does not make the spike"). Parenthetical is no longer circular. |
| 9 Travel | 3 | 4 | "Watch the spike (...) race" removes the tense mismatch; "back to full size each time" is a softer claim. |
| 10 Synapse | 4 | 4 | Trimmed to the tight version; the closing "takes many together" keeps the link to stage 2. |
| Scale line | 3 | 4 | "Cool temperature and slow motion, so each step is easy to watch" explains itself; Explore line says "same basic way, only faster". "The first nerve cell ever studied in detail" is still a slight overclaim (E5). |
| 2 Input | 4 | 4 | Words and picture agree: soft glows that spread and fade at the dendrite tips and around the soma, not a travelling bump. Quiet gaps (w010, w011) are about 3-5 s, acceptable. |
| Explore: Race | 4 | 4 | Fine, but the "so what" (arrives sooner) is only in the readout after the race (E4). |
| Explore: Refract | 4 | 4 | "Watch the plugs" is a good instruction. No consequence line (E4). |
| Explore: Rate | 3 | 4 | "More spikes, not bigger ones" plus the honest shrink caveat; readout "height changes far less" is true to the model. |
| Explore: Drugs | 4 | 4 | Menu line "Block one kind of channel and watch what the spike loses" is good. Lidocaine sentence is now clear. |
| Explore: MS | 3 | 4 | The cause, the effect, and the heat/4-AP twist read cleanly; "Uhthoff's phenomenon" is a harmless label. |
| Explore: Dendrite | 3 | 4 | Inhibition both ways ("hardly changes the voltage ... Other inhibition does push the voltage down") removes the one-sided claim. "(a shunt)" is jargon but optional. |
| Explore: K⁺ | 3 | 4 | "More K⁺ outside, so less leaks out" now says what is raised; three steps read in order. |
| Explore: Noise | 4 | 4 | Readout "Many channels make a neuron reliable; few make it jumpy" is the so-what. |
| Glossary (hover and Help) | n/a | 4 | Calm, subtle dotted underline; 2-6 terms per stage. See section 3. |

## 2. Findings

### E1. Glossary card for "spike" contradicts the model
- Where: `js/glossary.js`, entry `spike (action potential)`.
- Problem: "One brief, full-size surge" is the very universal the tour hedged in stage 3. The model shows small spikes (strong input, K⁺ at double, firing twice).
- Fix: `def: 'One brief surge of voltage that travels along a neuron.'`
- Tier: T0 (contradicts the model; one-line change)

### E2. "later" after a ratio reads as a time difference, not a multiple
- Where: `js/explore.js` race readout ("arrived, about fourteen times later") and MS readout ("about three times later than a healthy fiber").
- Problem: "fourteen times later" can be read as "arrived 14 times later" (a clock time). Energy readout "about four times more fuel" is also loose.
- Fix: race `Without myelin: arrived, taking ${fmtX} as long.` which yields "about fourteen times as long" (change the helper to return "about fourteen times" and write "...taking X as long"); MS "Arrived, but it took about three times as long as a healthy fiber."; energy "costs about four times as much fuel".
- Tier: T2

### E3. Glossary "pump" definition is vague
- Where: `js/glossary.js`, `pump`.
- Problem: "move ions back" does not say which way; a learner can imagine the pump undoing the spike's flow wholesale or running during the spike.
- Fix: `def: 'A protein that uses fuel to push sodium out and potassium in, slowly.'`
- Tier: T2

### E4. Race and Refract bodies give no "so what" before the action
- Where: `scn.race` second paragraph; `scn.refract` second paragraph.
- Problem: the learner is told the mechanism but not what to watch for. Race's payoff appears only in the post-race readout.
- Fix, race: "Press **Fire**. Which arrives first? On the bare axon the spike has to be rebuilt at every point along the way. On the wrapped one it is rebuilt only at the nodes." Refract, append: "This is why a neuron cannot fire again at once, and why a spike does not turn back."
- Tier: T2

### E5. Scale line: "the first nerve cell ever studied in detail" is an overclaim
- Where: `scaleDefault`.
- Problem: the squid giant axon was a famous early model system, not literally the first nerve cell studied in detail. A teacher may flag it.
- Fix: "A computer model of a squid's giant nerve fibre, a classic subject of nerve research. It runs at a cool temperature and in slow motion, so each step is easy to watch. One dot stands for many ions; crossings are exaggerated."
- Tier: T2

### E6. Missing glossary terms (see section 3)
- Where: `NF.GLOSSARY`.
- Problem: five words used in the tour or Explore have no card; "axon initial segment" is the most visible (stage 3 first line).
- Fix: add the entries listed in section 3.
- Tier: T2

### E7. Noise: "patch" and the "fires on its own" sentence
- Where: `scn.noise` second paragraph.
- Problem: "the patch" is never defined; "even fires on its own" is unexplained.
- Fix: "Give the same push several times: sometimes it fires, sometimes not. With fewer channels the little patch of membrane even fires with no push at all, just from random openings."
- Tier: Later

## 3. Glossary verdict

Overall good for a 16-year-old: one line each, plain verbs, no digits, and the card on hover is readable (gl_stage3). Clarity is 4 of 5. Underlining is not busy: stage 3 carries axon, channels, gates, threshold, spike (five in about 80 words), stage 2 two, stage 6 two; the dotted line is quiet, and bold coloured ion names are skipped. Double definitions (e.g. "myelin (a fatty sleeve)" plus a card) are harmless. Because terms already defined in brackets are underlined too, wording of the two should not disagree: "depolarization" bracket says "turning positive" and the card says "less negative, even turning positive"; fine, they are compatible.

Definitions to change:
- spike: E1 above.
- pump: E3 above.
- membrane: "Ions cannot slip through it freely." Keep. Acceptable.
- inactivation: keep, but "after opening" fine.
- node: keep.
- depolarization: keep.

Missing terms (≤12 words each):
- soma: "The cell body, where the inputs add up." (stage 2)
- axon initial segment: "The start of the axon, where the spike is triggered." (stage 3; add with match 'axon initial segment' before 'axon' so the longer form wins)
- synaptic cleft: "The tiny gap between two neurons." (stage 10)
- hyperkalemia: "Too much potassium in the blood." (Explore K⁺)
- inhibition: "Input that makes a neuron less likely to fire." (Explore dendrite; also "inhibitory")
- Optional: ATP "The cell's fuel molecule." (energy)

## 4. Keep
- Stage 6 first sentence with the in-model hedge and "K⁺ leaves even faster".
- Stage 8's single-line pump and "tops up the supplies; it does not make the spike".
- "Watch the spike race" opening in stage 9.
- Rate: "more spikes, not bigger ones" with the shrink caveat, and the readout "their height changes far less".
- Dendrite inhibition described both ways.
- K⁺ body in three escalating steps.
- Drugs menu line and the readouts that spell ratios in words.
- Glossary design: first use only, never inside bold or brackets, same source for the Words list in Help.
