# Night 2, round 2: science review

Reviewer: fresh eyes, read-only. Scratch scripts: `/private/tmp/claude-501/-Users-aeronite--claude-spares-spare-uBSNBc/89998085-034b-4b92-a968-79c26988cc73/scratchpad/science2/` (a.js noise and binom, b.js and c.js TEA and hyperkalemia, d.js cable run, e.js hyperkalemia pushes). Every number below was run against `js/model.js`, not copied from tests. I read every stage body, scale and Math in `js/narration.js` and the changed code in `explore.js`, `tour.js`, `model.js`. I looked at the TEA and 2x-potassium Explore shots; I did not re-review every frame.

## 1. Scores (1-5), before (round 1) to after

| View | Before | After | Why |
|---|---|---|---|
| 1 Rest | 4 | 5 | "30x faster" now hedged (about 30x only if the same kinetics were warmed; real spikes 2-5x briefer); body has no digits; terms defined in order. |
| 2 Input | 4 | 4 | Still disclosed as hand-animated, but the EPSP is a travelling bump like a spike (audit 32, not touched). |
| 3 Tipping point | 4 | 4 | Body clean; m3 0.1-0.2% and the sqrt lift disclosed. |
| 4 Rising | 4/5 | 5 | 300 mV/ms and "at most a quarter" still true; body simpler, no universals. |
| 5 Peak | 4 | 5 | Tau ranges now 1-8 and 1-5.5 ms (match the model); "about a millisecond" gone from the body. |
| 6 Falling | 3 | 5 | "Still pouring in (most enters after the peak)" matches: 88% after the peak, I_Na about -773 against I_K +816 at the start of the stage. |
| 7 Undershoot | 5 | 5 | Unchanged and correct (-76 against E_K -77). |
| 8 Recovery | 4 | 4 | ARP 3-4 ms and RRP to about 15 ms still right; the pump is correctly decoupled. Sharp-eyed note: the "no push works" contradiction lives in Explore refract, not here. |
| 9 Travel | 4 | 5 | The injection site, the 5x channel density, the 0.7 ms node spike and "wave longer than the drawn axon" all check out (see section 3). |
| 10 Synapse | 4 | 4 | Body vs Math sizes now agree (no digits in the body). P_v is quoted as 0.1; the code uses 0.13 per open neighbour (S9). |
| Explore race | 3 | 3 | Unchanged: Ri difference undisclosed, 9.8x against real 20-50x (S1). |
| Explore refract | 3 | 3 | Unchanged: self-contradiction (S2). |
| Explore rate | 4 | 5 | "Shrink noticeably" now matches +40 down to +13 mV. |
| Explore drugs | 3 | 4 | TEA fixed (one spike, cap inside, wide spike 1.65 to 2.67 ms). Lidocaine items remain (S4). |
| Explore MS | 4 | 4 | Unchanged. |
| Explore dendrite | 4 | 4 | Unchanged. |
| Explore kplus | 3 | 4 | Hz, "no stable rest", mM labels and the BBB note are right; small wording gaps (S5). |
| Explore energy | 4 | 4 | Unchanged: squid-waste caveat missing (S3). |
| Explore noise | 2 | 4 | Push, fraction, Few-case and area arithmetic all verified; one geometry slip (S7). |

One-line summary: stages 1-10 = 4,4,4,4,4,3,5,4,4,4 to 5,4,4,5,5,5,5,4,5,4; Explore noise 2 to 4, kplus 3 to 4, drugs 3 to 4, rate 4 to 5, race 3, refract 3.

Round-1 findings S2, S5, S8, S12: all four are fixed (details in section 3).

## 2. Findings (most serious first)

### S1. Myelin race: undisclosed resistivity difference and a misleading ratio (carried over from round 1 S7)
- Severity 3. Where: Explore race Math note (`narration.js:203`, `explore.js:220`).
- Claim: "Both axons run the same Hodgkin-Huxley channels ... the ratio is what to compare."
- What the model gives: myelinated 27 m/s against 2.7 m/s unmyelinated, about 10x (round 1: 9.8x). The two axons use different axial resistivity (`model.js` builders: 70 against 35.4 ohm-cm) and the nodes carry gNa 2,500 against 120 mS/cm2. Real 10 um fibres give about 20-50x. The text invites the reader to take 10x as the real ratio.
- Fix: replace the note's last sentence with "Here the ratio is about 10x; real fibres of this width are 20-50x. The nodes carry far denser Na+ channels (2,500 against 120 mS/cm2) and the two axons use different internal resistances, so compare the direction, not the number."
- Tier: T1

### S2. Refractory Math contradicts itself (carried over from round 1 S10)
- Severity 2. Where: Explore refract Math, `narration.js:210` and the "Body temperature" bullet at `:214`.
- Claim: "no push of any size works (here, the 5 ms gap)", then "only an enormous push (hundreds of uA/cm2) would fire".
- What the model gives: a 640 uA/cm2 push fires at a 5 ms gap; at 3 ms nothing fires up to 5,120. Also K+ channels still being open is not mentioned in the Explore text, though it appears in the stage 8 Math.
- Fix: "h is near zero and extra K+ channels are still open, so almost no push works (the 5 ms gap needs about 30 times the normal push; at 3 ms none does)."
- Tier: T1

### S3. Energy ratio quoted without the squid-waste caveat (round 1 S9, unchanged)
- Severity 2. Where: Explore energy Math (`narration.js:277-281`).
- What the model gives: about 97x. The unmyelinated side wastes Na+ through overlapping currents (about 4x the minimum at 18.5 C; mammals about 1.3x), so real savings are smaller. Myelin upkeep is not mentioned.
- Fix: add to the ledger line: "Squid-type axons waste Na+ through overlapping currents; mammalian axons waste less, so real savings are smaller. Oligodendrocytes cost energy too."
- Tier: T1

### S4. Lidocaine wording and visual gain (round 1 S11, unchanged)
- Severity 2. Where: `narration.js:224` ("mostly into ones that keep opening"), `explore.js` cap scaling `D * 1.6`, `model.js:85` k_off.
- What the model gives: D binds open and inactivated channels (Math says so); the body says "keep opening", which reads as only open. Caps are drawn for 1.6 times the model's bound fraction. Unbinding tau is about 170 ms at 6.3 C, much faster than clinical seconds.
- Fix: body "slips into sodium channels from the inside, mostly ones that have recently opened and shut (inactivated)"; remove the 1.6 gain; add "unbinding is sped up here so the effect shows in seconds".
- Tier: Later

### S5. Hyperkalemia: small precision and hedging gaps
- Severity 2. Where: Explore kplus Math ("Why firing fails", `narration.js:~258`) and body (`:~250`).
- Claim: "At x1.5 the patch fires full spikes on its own."
- What the model gives: x1.5 fires 47.5 Hz with peaks of only +29 mV (normal +40); x1.75 62 Hz at +23; x2 75 Hz at +12. Spontaneous firing at x1.5 is a property of the squid HH patch at 6.3 C plus the ad hoc leak shift (30% of the E_K change); a mammalian neuron at 7.5 mM would be more excitable but would not fire tonically at 50 Hz. The body says "A little more makes the neuron twitchy: it fires on its own" with no "in this model".
- Fix: Math: "At x1.5 the patch fires on its own at about 50 Hz with slightly smaller spikes (+29 mV), at x2 only small ones (+12 mV)". Body: "In this model, a little more K+ makes the neuron twitchy ...".
- Tier: Later

### S6. Noise Math: "a patch about 21 um across"
- Severity 1. Where: `narration.js` noise "Patch size".
- Claim: 450 um2 is "about 21 um across".
- What the model gives: 450 um2 is a 21 um square side but a 24 um circle diameter. The other numbers are right (1,200 pS/um2, 66.7 channels/um2, 450 um2, 45 um2 for Few).
- Fix: "about 21 um on a side" (or "about 24 um across if round").
- Tier: Later

### S7. Stage 9 replay clock restarts without saying so
- Severity 1. Where: `tour.js:538-540` (`app.ui.setClock` model time).
- What happens: the clock counts to 6.40 ms, holds, then jumps back to about 0.07 ms for the replay. It reads from the model, so it is honest, but the reader sees "model time" going backwards.
- Fix: while replaying, prefix "replay, " (e.g. "replay, model time 0.07 ms").
- Tier: Later

### S8. Stage 9 "about 33 us per internode"
- Severity 1. Where: stage 9 Math "In this run".
- What the model gives: node-to-node times 38, 42, 38, 38, 36, 36, 34, 30, 20, 6 us (the last ones speed up at the sealed end). Mean over all ten is 32 us; over the first eight 37 us. "About 33 us" is fine for the whole run; speed over all 11 nodes is 31.5 m/s ("about 30" holds).
- Fix: none needed; optional "about 30-40 us in the middle".
- Tier: Later

### S9. Stage 10 P_v 0.1 against the code's 0.13
- Severity 1. Where: stage 10 Math "In this run" (`P_v ≈ 0.1`), `synapse.js:36` `Q_FUSE = 0.13`, `P_OPEN = 0.5`.
- Note: the sim gives no release on roughly 60% of runs (hand estimate from the rule: about 0.5 expected fusions), so "more than half" in `bodyNone` is supported. Say "about 0.13" in Math, or leave "about 0.1".
- Tier: Later

## 3. Confirmed correct (no need to re-verify)

Round-1 items now fixed:
- S2: stage 6 says Na+ is "still pouring in (most enters after the peak)"; matches 88% after the peak.
- S5: stage 1 Math no longer claims "30x faster" as fact (it says about 30x only if the same kinetics are warmed; real spikes 2-5x briefer), consistent with stage 8 Math (about 1 ms against 3-4 ms).
- S8: stage 9 Math states the push is injected at the far end of the AIS; AIS spike time 0.130 ms, soma 0.136 ms (6 us later), so the soma fires from the spread, and gNa 600 against 120 is the 5x. "Does not turn back" replaces "cannot turn back".
- S12: stage 10 body has no mV figures; rate body says "noticeably"; tau_h "1-8 ms" and tau_n "1-5.5 ms" match; no digit appears in any stage body, bodyNone or scale line (checked by script), and the only digit in an Explore body is "4-AP".

Noise (item 2):
- `binom` Poisson branch: mean 0.3003 for N=300, p=0.001 (200,000 draws); expected 0.300.
- Push 6.9 uA/cm2 for 1 ms, 30,000 Na+ and 9,000 K+ channels, 300 independent seeds: 51% fired (6.5 gives 35%, 7.0 gives 51%). The text "about half (51-52%)" holds.
- Few case (3,000/900), 20 seeds, 500 ms, no push: 7-17 spikes, mean 10.1. "About 11" is right. Many case: 0 self-spikes in 6 seeds.
- Area arithmetic: 120 mS/cm2 = 1,200 pS/um2; 18 pS gives 66.7 channels/um2; 30,000 channels = 450 um2; 36 mS/cm2 = 360 pS/um2 = 20 K+ channels/um2, 9,000/20 = 450 um2 (same area); Few = 45 um2. (Only the "21 um across" geometry is loose, S6.)
- Code and text agree on 6.9 (`explore.js:655`, `narration.js`, `tests/model.test.js`).

TEA (item 3):
- f = 0.75 with holding current -3.3 (code -4.4 x 0.75): rest -64.98 mV; one 20 uA/cm2 push for 0.5 ms gives exactly one spike in 2 s (peak +46 mV, width 2.59 ms by my integration, 2.67 ms by threshold crossing).
- Control width above -20 mV 1.65 ms; TEA 2.67 ms. "About 1.7 to 2.7 ms" is right.
- Without the holding current f = 0.75 fires every 16 ms with no push; with f = 0.9 and its current it fires about every 95 ms. So the explanation "so the cell rests at -65 instead of firing on its own" is correct, and "f = 0.9 keeps firing" is correct.
- The outward holding current (negative here) is the right sign for hyperpolarising the TEA-depolarised cell. The cap is on the inside (`explore.js:384`), matching "acts from the inside in squid axons".

Hyperkalemia (item 4):
- E_K = -77 + 24.08 ln(ratio): x1.5 -67.2, x2 -60.3, x3 -50.5, x4 -43.6.
- Probe, no push, 600 ms: x1 no firing (rest -65.0); x1.25 rest -62.5; x1.5 47.5 Hz (prints "about 50 Hz"), peak +29; x2 75 Hz, peak +12; x2.5 none (rest -53); x3 rests at -41.5, push of 20 or 100 uA/cm2 gives a peak of only -37 / -25 mV; x4 the same (-34 / -25). "Can no longer fire" from x3 is right.
- mM arithmetic: the model's E_K = -77 corresponds to 400 x exp(-77/24.08) = 16.3 mM outside, so "about 16 mM" and 24/33/49/65 mM are right (24.5, 32.7, 49.0, 65.4). The spec table's 20 mM / 400 mM gives E_K = -72.5 mV at 6.3 C; the model uses the modern -77 convention, so the Math text is correct for what the model does. (A reader comparing to the spec table will see 16 against 20; the Math already explains why.)
- Blood K+ 5-20 mM labels, "above about 6.5 mM is dangerous" and the BBB statement are standard physiology.

Stage 9 (items 1 and 5):
- Speed 31.5 m/s over 11 nodes ("about 30"); node spike duration 0.66-0.69 ms above 0 mV (0.75-0.78 at half-maximum, 0.8-0.9 above -20 mV), so "about 0.7 ms" is right; all 11 nodes are above -20 mV together from 0.43 to 0.69 ms, so "all 11 drawn nodes are depolarized at the same moment" and "wave far longer than the drawn axon" are true.
- Replay (`tour.js:112-123`): frames come from `runCable` to 6.6 ms, the recovery plays to 6.4 ms, where node h is 0.59-0.62 against rest 0.596 (the grey tint reads about 0 from the model, not a fade), then holds 2 s (4 s with reduced motion) and replays from 0.07 ms. No invented fade; the clock follows the model time and only restarts at the replay.
- Stage 10 tally: `synapse.resetTally()` and `T.synSeen = false` run when `enterStage(0)` runs, which Restart and stage 1 both do; "Fire again" keeps counting.

Other numbers re-verified from round 1 and still in the text: threshold -57, peak +40, undershoot -76, 300 mV/ms up and 70 mV/ms down, ARP 3-4 ms, h 90% recovered at about 12 ms, Q10 3, ENa +50 and EK -77 at the squid values, 36 and 120 mS/cm2.
