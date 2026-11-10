# Night 2, discovery pass 3: science review

Reviewer: read-only, fresh eyes. Scratch: `/private/tmp/claude-501/-Users-aeronite--claude-spares-spare-uBSNBc/89998085-034b-4b92-a968-79c26988cc73/scratchpad/science7/a.js` (rate sweep: sustained-train peaks at 6.5, 8, 10, 15, 20, 25, 30, 40 uA/cm2 are +30, +31, +30, +28, +25, +22, +19, +13 mV; 55 to 110 Hz). `node tests/model.test.js` gives 83/83. I read every string in `narration.js` (stages, Math, notes, scn, recap, myths, notes, predict), `glossary.js`, the readout strings and sliders in `explore.js`, the trace legend and note in `trace.js`, and `LABEL`/`PART` in `tour.js`. I looked at `walk_1440` sheet_08 (stages 7-8) and sheet_10 (stage 9), and `explore_1440` kplus_2x_push, drugs_lidofast, ms_moderate38.5. All other numbers are pinned by existing tests.

## 1. Scores (science, 1-5; discovery 2 in brackets)

| Stage | Now | Note |
|---|---|---|
| 1 Rest | 4 (4) | Na+ leak not drawn, disclosed. "Voltage" now defined in the body and glossary. |
| 2 Input | 4 (4) | Hand-animated, disclosed. "Far too weak to matter" is a universal (S4). |
| 3 Tipping point | 4 (4) | "Less negative" wording is right. Square-root lift disclosed in the Math note only. |
| 4 Rising | 5 (5) | Depolarization defined correctly. |
| 5 Peak | 5 (4) | Slip-back sentence gone; two-thirds outward Na+ lives only in Math, where it is true. |
| 6 Falling | 4 (4) | "Most of it enters after the peak" is pinned (88%). |
| 7 Undershoot | 5 (5) | |
| 8 Recovery | 4 (4) | New last sentence is true. Body leaves out the K+ half of the refractory period (S6). |
| 9 Travel | 4 (4) | "In turn" vs all 11 nodes depolarized at once (S3). |
| 10 Synapse | 4 (4) | Small-synapse failure rate and 0.2-1 mV vs 0.3-1.7 mV (S4). |

| Explore | Now | Note |
|---|---|---|
| Myelin race | 4 (4) | |
| Firing twice | 4 (3) | Readout now says "top firing rate", which the failed second push does show. |
| Stronger input | 4 (4) | Myth "close to full size" holds: +30 to +13 mV sustained, 74% height at the top. |
| Toxins and drugs | 4 (3) | Trace note is now true for all three drugs. Lidocaine readout true. |
| Multiple sclerosis | 4 (4) | Readout "this is why" fires at any temperature (S2). |
| Adding up inputs | 4 (4) | |
| Too much potassium | 4 (4) | Glossary fixed. Heart sentence over-reaches (S1). |
| Energy bill | 4 (4) | Headline now "in this model". |
| Random channels | 4 (4) | |

**Tour:** 1:4 2:4 3:4 4:5 5:5 6:4 7:5 8:4 9:4 10:4 (mean 4.3, was 4.2). **Explore:** race 4, refract 4, rate 4, drugs 4, ms 4, dendrite 4, kplus 4, energy 4, noise 4 (mean 4.0, was 3.8).

Nothing scores below 4. No T0 items.

## 2. Findings (most serious first)

### S1. Hyperkalemia readout draws a heart conclusion from a nerve-patch model
- Severity: 2 (of a 1-5 concern scale: minor). Tier: Later.
- Where: `js/explore.js:607` (3x and 4x, push, no spike).
- Claim: "This is why high blood potassium is dangerous for the heart."
- What the model gives: a squid axon patch stops firing because h falls. Cardiac danger also involves conduction slowing and different channels (the Math panel itself says the heart is a cardiac emergency, not that the demo explains it).
- Fix: "Heart muscle cells are depolarized in the same way, which is part of why high blood potassium is dangerous for the heart."

### S2. MS "blocked" readout always says "this is why MS symptoms come and go with heat"
- Severity: 2. Tier: Later.
- Where: `js/explore.js:469` (blocked message), shown for any blocked run, e.g. severe damage at 36 C, where heat did nothing.
- What the model gives: block at the damage level and temperature chosen. Heat is only one cause of the on-and-off pattern; relapses are another.
- Fix: "The signal died at the damaged stretch: the node before the damage failed to bring the next node to threshold.<br>Warmth makes this failure more likely, which is one reason symptoms can flare in a hot bath or fever." (Or append the heat sentence only when the damage level has a cooler run that arrives.)

### S3. Stage 9 "rebuilt at each node in turn" vs on-screen and Math
- Severity: 1. Tier: Later.
- Where: `narration.js` stage 9 body; sheet_10 shows 5 to 6 nodes glowing together; Math says all 11 are depolarized at once.
- Claim: "rebuilt at each node in turn (the bright rings)".
- What the model gives: onset is sequential (about 33 us apart), but each node stays up about 0.7 ms, so the lit region is a wide band moving down the axon.
- Fix: "rebuilt at each node as it passes (the bright rings; several glow at once, because the spike is longer than this drawn axon)". Word budget: this is +10 words; trim "the brief surge of voltage" in the first paragraph if the count matters.

### S4. Two small universals in the input and synapse text
- Severity: 1. Tier: Later.
- Where: stage 2 body "One nudge is far too weak to matter"; stage 10 `bodyNone` "Small synapses fail like this on more than half of spikes". Also stage 2 Math "0.2-1 mV" vs stage 10 Math "0.3-1.7 mV" for one synapse.
- What the model gives: Pv about 0.1 per docked vesicle; real single inputs span about 0.2-1.7 mV, and a few giant synapses (calyx, climbing fibre) are strong.
- Fix: "One nudge is usually too weak to matter, but many arriving together add up." and "Many small synapses fail like this on more than half of spikes". Make both Math ranges 0.2-1.7 mV.

### S5. Gate-trace note: curves are per-gate shares
- Severity: 1. Tier: Later.
- Where: `js/trace.js` note and legend.
- Claim: "Each curve is a share from none to all"; labels say "sodium gate open (m)" and "potassium gate open (n)".
- What the model gives: m and n are the share of each single gate open; a channel conducts only when 3 (m) or 4 (n) gates are open, so the curve is not the share of channels conducting (at most about a quarter of Na+ channels, per stage 4 Math). The labels say "gate", so this is true; a reader could still read "share of channels".
- Fix: add after the first sentence: "(each one gate; a channel needs several open at once)". Only in the Math panel.

### S6. Stage 8 body gives plugs as the sole reason a new spike fails
- Severity: 1. Tier: Later.
- Where: stage 8 body "Until enough have, this patch cannot fire again".
- What the model gives: absolute refractory period is h near zero and extra K+ channels open (Math and Explore both say so).
- Fix: "Until enough have (and the extra open potassium channels have closed), this patch cannot fire again" or leave, since Math covers it.

## 3. Confirmed correct

- Gate-trace blocker note: "With a blocker on, these curves still show the gates; the blocked current is what changes." True: TTX, TEA and lidocaine scale g, not m, h or n (lidocaine adds a separate D state). Only shown in the drugs scenario.
- Hyperkalemia glossary: "Too much potassium in the blood, which upsets how nerves and the heart fire." No early-half-only claim now. Body and menu agree with the tests (1.5x full spikes on its own, 2x small, 3x and 4x none).
- Refractory readout "So a neuron has a top firing rate." follows from the failed second push (plugs and open K+ stated just above). Not shown when the second spike fires.
- "Voltage" (stage 1 body and glossary) matches the meter and Math.
- Tipping point caption, recap line 3 and body: "less negative" is correct; the 'feeds itself' loop is described as threshold, not a fixed voltage (-57 mV in Math).
- Stage 5 body has no outward-Na+ sentence; Math ratio is true (exp(-10/24) = 0.66 at +40 mV, under 1% at rest).
- Depolarization "less negative, here even positive": right; glossary matches.
- Lidocaine readout "Each opening lets more drug bind, and it has no time to let go." matches the use-dependent D state; "from the inside" matches caps drawn inside.
- Energy readout headline "in this model the bare axon costs X as much fuel" is hedged and true (test: more than 10x; real savings stated smaller).
- Stage 8 "Meanwhile the spike has already left down the axon." True (the AIS spike reaches the node chain in tens of us of model time, long before h recovers); 80 words, no false claim.
- Stage 9 "back to full size each time", "the nodes just behind it are still recovering": consistent with the cable model and safety factor in Math.
- Spike-size myth "close to full size; only extreme input shrinks them": sustained peaks +30 mV at the bottom of the slider and +13 mV at 40 uA/cm2, the body and Math say "shrink noticeably at very strong input". Consistent.
- MS slider "Warmth (a hot bath or fever)" with the displayed value 8 C above the model temperature, disclosed in the Math note; "model temperature" shown beside.
- Spec section 15 misconceptions (ion swap, pump makes spike, threshold fixed, always full size, inhibition always lowers voltage, myelin as insulation only): none is taught. "Ions drawn to where they belong" is the myth card, answered with random motion.
- Part and ion labels in `tour.js` (entering, leaving, leak "always open", ATP "fuel used") match the drawn crossings; no K+ is labeled entering anywhere the model has it leaving, including 4x outside K+ (E_K -44 mV, rest still above it).
- No term used before definition on the main screen: every technical word in a stage body is defined in parentheses on first use or sits in the glossary; "TEA" is the only unexpanded abbreviation (its job is stated in the same sentence).
