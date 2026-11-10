# Night 2, round 2b: science review (second half)

Reviewer: fresh eyes, read-only. Scratch scripts: `/private/tmp/claude-501/-Users-aeronite--claude-spares-spare-uBSNBc/89998085-034b-4b92-a968-79c26988cc73/scratchpad/science3/` (a.js race, energy, MS grid; b.js and c.js refractory; d.js lidocaine; e.js hyperkalemia; f.js and g.js stage 6 and overlap; h.js dendrite). All numbers below were run in Node against `js/model.js`; `node tests/model.test.js` gives 66 PASS, 0 FAIL.

## 1. Scores (1-5), before (round 2 review) to after

| View | Before | After | Why |
|---|---|---|---|
| Race | 3 | 5 | Same Ri, shared-Ri and nodal gNa disclosed, "about 14x" against real 20-50x stated. Verified 13.9x. |
| Refractory | 3 | 4 | Contradiction gone, 561 vs 20 verified. Small gap: the "spike" at 5 ms is a +1 mV stub (S3). |
| Energy | 4 | 4 | Math wording true and hedged; the on-screen readout still says "about a hundred times" with no "in this model" (S2). |
| Drugs (lidocaine) | 4 | 5 | Cap = bound fraction, unbinding speed-up disclosed, "open or plugged (inactivated)" right. |
| MS | 4 | 5 | f 0.5 rescue verified across 36-40 degrees; mechanism hedged. One DECISIONS number slightly off (S5). |
| Dendrite | 4 | 5 | Group-of-synapses framing, both inhibitions, E_GABA disclosure all right. One arithmetic slip (S4). |
| Hyperkalemia (kplus) | 4 | 5 | 49 Hz / +29 mV and 74 Hz / +12 mV reproduced; "plugged" explanation right (h 0.17 mean at x2). |
| Stage 2 (input) | 4 | 4 | Fading glow still disclosed twice (scale line and Math note). |
| Stage 6 (falling), picture | 5 | 3 | Text is right; the drawn channels contradict it for 60% of the stage (S1). |
| Charge layer | n/a | 4 | Honest double layer; the 0.7 exponent is an undisclosed visibility choice (S6). |
| Glossary | n/a | 4 | 20 one-liners; nothing false, three loose ones (S7). |

One line: race 3→5, refract 3→4, energy 4→4, drugs 4→5, MS 4→5, dendrite 4→5, kplus 4→5, stage 2 4→4, stage 6 5→3, charge layer 4, glossary 4.

## 2. Findings (most serious first)

### S1. Stage 6: every drawn Na+ channel is plugged from 40% of the stage on, while I_Na is still large
- Severity 3. Where: `js/membrane.js` `thresholds.plug` (line 125) with the plug test at lines 224-239; stage 6 in `js/tour.js` (win fall10 to crossRest, dur 16).
- Claim: stage 6 body says "Sodium (Na+) is still pouring in (in this model most of it enters after the peak)", and the picture should agree.
- What the model gives: 57% of all Na+ charge enters inside this window (41% before it, 2% after). 1 - h/h_rest runs 0.72 at fall10, passes 0.83 at about 31% of the stage and peaks at 0.87. With thresholds 0.15, 0.32, 0.49, 0.66, 0.83 all five channels are plugged from the 40% row (6.4 s) to the end, 9.6 s of the 16 s, while I_Na is -651 falling to -66 and is 0.94 to 0.49 of I_K. Activation is saturated (m 0.99 to 0.38), so the channels are plugged, not shut. No Na+ crossing can be drawn (`ch.conduct = open * (1 - plug)`). The honest expected count of unplugged channels (5 * h/h_rest) is 1.4 down to 0.65, never 0. The same fault shows in Explore refract: its readout says `round(inact*5)` = 4 of 5 plugged at inact 0.87, the drawing shows 5.
- Fix (exact): in `membrane.js` line 125 change `{ plug: [0.15, 0.32, 0.49, 0.66, 0.83] }` to `{ plug: [0.15, 0.32, 0.49, 0.66, 0.90] }`. 0.90 is above the model's largest inactivation in a normal spike (0.87), so one channel stays unplugged and flickers with m; the other four still follow 1 - h/h_rest, and the drawn count (4 plugged at the peak) then matches the refract readout. Update the comment at lines 122-124 ("at the end of the peak stage one channel still conducts" becomes "through the fall"). Optional: scale that channel's open probability by m^3 h / 0.16 rather than sqrt(m^3/0.75) so it fades from 1.0 to 0.03 as I_Na does (the current gate probability fades only 1.0 to 0.27). Acceptance: the crossing probe shows Na+ crossings at 50%, 70% and 90% of stage 6; at 10% and 30% (-773 to -721) it shows about the same rate as K+.
- Tier: T1 (this is QUEUE T1-19).

### S2. Energy readout: the headline ratio is unhedged on screen
- Severity 2. Where: `js/explore.js` S.energy update (the "about a hundred times more fuel" line); Math text itself is fine.
- Claim: "without myelin it costs about a hundred times more fuel".
- What the model gives: ATP per 10 mm: 2.78e7 myelinated, 2.73e9 bare, ratio 98x. The bare axon's Na+ overlap is 4.0x the minimum charge (measured 1.3 nC against 0.33 nC); mammalian axons are about 1.3x, so the true saving is smaller. The Math note says so (true and hedged), but a reader sees the readout first.
- Fix: append to the readout: " (in this squid-type model; real savings are smaller, see the Math note)". No digits.
- Tier: T1.

### S3. Refractory readout: the 5 ms "second spike" is a stub
- Severity 1. Where: `narration.js` refract Math "Absolute refractory period"; `explore.js` S.refract.
- Claim: "the 5 ms gap needs about 30x the normal push (about 560 against 20 for a barely-there second spike)".
- What the model gives: minimum second push (0.5 ms, after a 20 first push, 6.3 degrees): 3 ms none (to 20,000), 3.5 none, 4 ms 807, 4.5 ms 738, 5 ms 561 (28x of 20), 6 ms 346, 7 ms 146, 8 ms 98, 10 ms 53, 15 ms 17, 20 ms 11. At 4-6 ms the response peaks at 0 to +1 mV, not 39. 10 ms with 80 gives 34 mV (5 mV smaller, as the text says). "20" is the first push, not a threshold at that gap.
- Fix: "...needs about 30 times the usual push (about 560 against the 20 used for the first push), and even then only a stub that peaks near 0 mV; at a 3 ms gap nothing up to 6,000 fires."
- Tier: T1 (wording).

### S4. Dendrite: synapse-count arithmetic
- Severity 1. Where: `narration.js` dendrite Math "Excitation".
- Claim: "A single synapse gives roughly 0.2-1 nS, so a burst stands for roughly 10-40 synapses".
- What the model gives: 6 nS per burst (verified: soma peak 8.9 mV, tau_E 2, tau_I 8, g_I 40 nS, E_I = rest, as stated). 6 / (0.2 to 1) = 6 to 30.
- Fix: "roughly 6-30 synapses".
- Tier: T1 (one word).

### S5. MS: DECISIONS slightly overstates where 0.4 fails
- Severity 1. Where: DECISIONS "fixer E" and the Math sentence "a 40% block fails at the warmest settings".
- What the model gives (moderate, dt 0.001, display 36 to 40 in 0.5 steps): f 0.5 conducts at all nine settings (arrival 1.01 ms at 36 up to 1.51 at 40; healthy about 0.5); f 0.4 conducts to 39.5 (1.48 ms) and fails only at 40.0; f 0 fails from 38. Severe damage (3 wraps) is blocked at every temperature even at f 1.0; mild never fails. The Math sentence is true as written ("warmest settings"); only the DECISIONS "39.5-40" is off by one step. Rescue means conduction restored but 2-3x slower than healthy.
- Fix: change DECISIONS to "f 0.4 fails at 40". Optional Math addition: "Severe damage is not rescued."
- Tier: Later.

### S6. Charge layer: exponent not disclosed
- Severity 1. Where: `membrane.js` line 311.
- What the model gives: (65/76)^0.7 = 0.896, so "rest about 0.9 of the undershoot" is right. A capacitor's charge is linear in V (0.855 at rest, 0.53 at +40; the code shows 0.64 at +40). Zero charge at 0 mV, opposite signs on the two faces, and sign flip at the crossing are all correct physics; the exponent only lifts small voltages so they stay visible.
- Fix: add "(brightness is lifted a little at small voltages so it stays visible)" to the Rest Math note or the DECISIONS entry. No code change.
- Tier: Later.

### S7. Glossary: three loose one-liners (nothing false)
- Severity 1. Where: `js/glossary.js`.
- inactivation "A sodium channel plugging itself shut after opening." The plugged channel is blocked while its gate can still be open (the narration says exactly that). Replace: "A sodium channel's built-in plug blocking the pore soon after it opens."
- pump "A protein that uses fuel to move ions back, slowly." "Back" is unclear. Replace: "A protein that spends fuel (ATP) to push sodium out and potassium in, restoring the balance, slowly."
- repolarization "The voltage heading back down toward its resting level." Fine after a spike, wrong after hyperpolarization. Replace: "The voltage returning toward its resting level."
- The other 17 are correct at a 16-year-old level.
- Tier: Later.

## 3. Stage 6 table (single patch, `tourTrace({amp:8})`, window fall10 4.49 ms to crossRest 5.96 ms, tour warp, 16 s)

h_rest = 0.596; inactivation = 1 - h/h_rest; "unplugged" counts thresholds 0.15, 0.32, 0.49, 0.66, 0.83 that the inactivation has not exceeded; "expected" is 5 * h/h_rest. I in uA/cm2.

| Stage % | s | Model ms | V mV | m^3 h | h/h_rest | I_Na | I_K | Drawn unplugged (now) | Expected unplugged | Na+ gate P |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 0.0 | 4.49 | 10.0 | 0.162 | 0.28 | -773 | 816 | 1 | 1.4 | 1.00 |
| 10 | 1.6 | 4.65 | 1.9 | 0.137 | 0.24 | -787 | 830 | 1 | 1.2 | 1.00 |
| 20 | 3.2 | 4.81 | -6.1 | 0.115 | 0.21 | -768 | 810 | 1 | 1.05 | 1.00 |
| 30 | 4.8 | 4.97 | -13.9 | 0.094 | 0.18 | -721 | 762 | 1 | 0.9 | 1.00 |
| 40 | 6.4 | 5.14 | -21.6 | 0.076 | 0.16 | -651 | 692 | 0 | 0.8 | 1.00 |
| 50 | 8.0 | 5.31 | -29.1 | 0.060 | 0.14 | -564 | 606 | 0 | 0.7 | 0.98 |
| 60 | 9.6 | 5.47 | -36.5 | 0.045 | 0.13 | -464 | 511 | 0 | 0.65 | 0.88 |
| 70 | 11.2 | 5.62 | -43.7 | 0.032 | 0.13 | -357 | 413 | 0 | 0.65 | 0.75 |
| 80 | 12.8 | 5.75 | -51.0 | 0.021 | 0.13 | -248 | 314 | 0 | 0.65 | 0.59 |
| 90 | 14.4 | 5.86 | -58.3 | 0.011 | 0.14 | -146 | 221 | 0 | 0.7 | 0.43 |
| 100 | 16.0 | 5.96 | -65.0 | 0.005 | 0.14 | -66 | 136 | 0 | 0.7 | 0.27 |

Peak I_Na is -787 at 4.63 ms; the largest inactivation is 0.87 at 5.62 ms. Proposed fix: top threshold 0.83 becomes 0.90 (S1). After it, one channel conducts through the whole stage and the plug count (4 of 5 plugged) follows 1 - h/h_rest for the rest.

## 4. Confirmed correct
1. Race: measured 27.2 m/s (arrives 0.370 ms) against 1.91 m/s (5.13 ms), ratio 13.9x. The ratio depends on Ri (9.8x at 35.4, 16.6x at 100), which the Math note discloses. 2500 / 120 = 21x ("about 20x"). The squid-axon test still passes Ri 35.4 explicitly; `unmyelinated()` has only two other callers (race and energy, both explore.js) and the energy ratio moved 98 to 99x (DECISIONS) and is 98.4x now. The test at line 96 pins 13-15x.
2. Refractory numbers in S3 reproduced (561 at 5 ms, nothing at 3 ms). "This squid model cannot make a normal spike at 37 degrees" is true: peaks -56 (20 push) to +5.5 (300 push).
3. Energy Math: overlap 13.5x at 6.3 degrees, 4.00x at 18.5 degrees, 88% of Na+ enters after the peak; the 1.3x mammalian figure and the oligodendrocyte upkeep line are true and hedged.
4. Lidocaine: D at rest 0.002; one push peaks at 0.35; six pushes 25 ms apart: 2 of 6 fire (39, 11 mV, D up to 0.57); 150 ms apart: 6 of 6 (39, 36, 34, ..., D about 0.31). Readouts match ("a little smaller each time"). Caps follow D with no gain. tau = 1/koff = 167 ms at 6.3 degrees (about 170).
5. Hyperkalemia: x1.2 silent (rest -63), x1.5 49 Hz peak +29, x2 74 Hz peak +12 (V rests -11 between), x3 and x4 silent (h 0.06 and 0.03). The body's two sentences are right.
6. Dendrite: 8.9 mV per burst, tau_E 2 / tau_I 8, shunting with E_I = rest, E_GABA caveat true.
7. Stage 2: spreading glow disclosed in the scale line and the Math note ("animated by hand, not computed").
8. Stage 6 text: I_Na/I_K is 0.95 down to 0.49, so "K+ leaves even faster" is right all stage; "most of it enters after the peak" is right (88%).
9. Charge layer: sign flip at zero, dark at zero, white outside / violet inside at rest, 0.9 at rest.
