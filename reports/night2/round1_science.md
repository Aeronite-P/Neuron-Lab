# Night 2, round 1: science review

Reviewer: read-only pass. Scratch scripts are in `/private/tmp/claude-501/-Users-aeronite--claude-spares-spare-uBSNBc/89998085-034b-4b92-a968-79c26988cc73/scratchpad/science/` (a.js to j.js, plus `model_fixed.js`). `node tests/model.test.js` gives 55/55. Every number below is from running the model, not from the tests' pinned values. Screenshots were reviewed from `walk_1440` (sheets 00-12) and `explore_1440` (all scenarios). I did not take new shots.

## 1. Audit checklist (items not applied last night)

| # | Status | Evidence | What remains |
|---|---|---|---|
| 18 | Partly | Stage 8 Math separates model ARP 3-4 ms / RRP to ~15 ms from mammal ~1 ms (`narration.js` Reset section). Model check: nothing fires at a 3 ms gap even at 5,120 uA/cm2; at 5 ms it takes 640. | `narration.js:210` still says "no push of any size works (here, the 5 ms gap)" and the next bullet says only an enormous push would fire (640 uA/cm2 does). Nothing blames K+ (`explore.js:264-268` talks only about plugs). The Stage 1 note still says "about 30x faster" (see S5). |
| 26 | Not done | `explore.js:548` prints "Resting voltage ~ V[0]" even when the patch is firing on its own. The "firing on its own" message at `:570` exists only for 1.5x. No Hz readout, no 2x message, no mM labels, no blood-brain-barrier note. | See S4. |
| 27 | Partly | Holding current is explained (`narration.js:231`; `explore.js:345`). After-firing is not fixed: f_TEA is still 0.9. TEA after-firing: spikes at 1.9, 92.7, 187.5 and 282.4 ms after a single push. TEA caps are still drawn on the outside (`explore.js:384`). | S6. |
| 28 | Not done | The text says 6.8 uA/cm2 and "about half" (`narration.js:284`). The code pushes 7.0 (`explore.js:634`). The model fires 74-82% of the time with 30,000 channels. The Few case fires on its own at ~49 Hz. No patch area is stated. | S3. |
| 29 | Not done | `model.js` uses Ri 70 for the myelinated axon and 35.4 for the unmyelinated one. The note says only "same HH channels" (`narration.js:202`). Nodal gNa 2500 vs 120 is not stated. | S7. |
| 31 | Partly | Stage 2 done (`narration.js:40-41` "group of synapses"). The dendrite scenario never says what a "burst" is (`narration.js:248, 252`), and "10-40 synapses" is absent. | One clause in the dendrite body: "each burst stands for a group of synapses (roughly 10-40)". |
| 32 | Not done | `neuron.js` `fireInput`/`tick` still draws a travelling bright bump (`p.s -= SPEED*dt`), the same style as the spike. It is disclosed as hand-animated (`narration.js:40`). | Draw a stationary, spreading, fading glow instead of a moving packet. |
| 34 | Not done | `membrane.js:100-110, 290-293`: one layer, on the inside only, brightness = f(V), no counter-charge outside. At rest (V=-65) lvl = 0.04, so rest and undershoot look the same dim. | Add an outside layer of opposite sign, brightness ~ abs(V). |
| 35 | Done | `narration.js:21` ("tiny excess of negative charge"), `:28` (Na+ leak via NALCN "not drawn here", HH resting K+ through voltage-gated channels). | none |
| 37 | Not done | `tour.js` `updateCrossings` only creates `tryCross('na', true)`. There is no outward Na+ event. K+ inward events exist. | Occasional Na+ efflux events (Ussing ratio ~0.66 at +40 mV). |
| 38 | Not done | `explore.js:383` still has `D * 1.6`. `model.js:85` k_off is still 0.006/ms (tau ~170 ms) with no disclosure. The body still says "ones that keep opening" (`narration.js` drugs body). Math does say "open and inactivated". | See S11. |
| 39 | Not done | `explore.js:417` `f4AP = 1` (full block). No "mechanism uncertain" note. | 4-AP at ~0.5 plus a note. The "Blocked" wording is acceptable: node 4 (the node before the damage) is the one that fails. |
| 40 | Not done | `narration.js` energy Math: no squid-waste vs mammalian-lean line, no myelin upkeep cost. The model gives 97x; real mammals are much less. | S9. |
| 41 | Partly | `narration.js:253` "Its reversal equals rest". It does not say this was chosen on purpose, or that real E_Cl varies. | One clause. |
| 42 | Partly | The Stage 1 note covers crowding, symbolic counts, positive ions only and "colors are a code". Per-stage slowdown ("several thousand") is true: mean 1,570x (stage 8) to 7,950x (stage 5), instantaneous range 1,100-22,000x. There is no badge showing the varying warp. | Optional badge. |
| 44 | Not done | `tour.js` `updatePump`: no occlusion pause, no ATP to ADP mark, no Post-Albers line. The order (Na out, then K in) is right. | Optional. |
| 45 | Done | `tour.js:10-14` lists what is choreographed. `neuron.js:11-16` and `membrane.js:16-19` are honest. | none |
| 46 | Partly | `tests/model.test.js` pins 300/70 mV/ms, 30 m/s, 11/11 nodes, TEA width, AIS start. Not pinned: threshold -57, m3 0.1-0.2%, quarter conducting, 88% after peak, 13x, tau_h, ARP/RRP, the noise fraction, 0.8 ms node spike, EPSP 9 mV, and the HH Na+ benchmark (no "pmol" in the tests). | Add the benchmark. Also pin the noise fraction after S3 is fixed. |
| 47 | Partly | PLAN.md:17 updated. The stale lines are listed below. | See the "Item 47" list. |
| 48 | Not done | `model.js:425-431` `binom` still uses a rounded normal for N>=40 with clamping at 0. Measured: 8-23% too many events when N*p is under ~0.5. | S3. |
| 49 | Done | No `if (!v.released) v.released = false;` anywhere. The one remaining `released = false` (`synapse.js:157`) is a real reset. | none |
| 50 | Not done | No refractory plot, strength-duration or accommodation demo. | Optional. |

### Item 47: stale or false sentences

PLAN.md:
- :18 "a few vesicles fuse (randomly)" and "(a binomial draw)". It is now a neighbour-open-channel rule, and zero or one vesicle is the usual outcome.
- :13 "inactivation plugs swing in". It is now a docking loop.
- :16 "pump visible in the background". It is now a separate, later event.

MORNING_REPORT.md:
- :15 "ball-and-chain plugs swing in".
- :21-22 "Ca2+ wanders in" and "binomial draw".
- :33 "Every spike leaves as an identical pulse... identical marks". False: mark height follows each spike's peak (+40 down to +13 mV).
- :38 "Lidocaine fails on 6 fast pushes". Model: 2 of 6 fire.
- :45 "fires about half the time". The code gives ~80%.
- :52 "Math panel is the only place numbers appear". False: the Stage 1 body says "65 mV", the stage 9 and 10 scale lines carry numbers, and the clock shows µs.
- :60 "45/45" should be 55/55.
- :72-83 the 4-5 science scores.
- :102 "about 0.5% in reality" (now 0.1-0.2%).
- :105 TEA holding current "without it it oscillates". It still self-fires with it.
- :116-118 "an AIS-initiation view" is suggested as future work but is built (stage 9).

README.md:
- :63 and :77 "45 checks" (now 55).
- It says nothing about the squid model or the slowdown.
- The rest is clean; no "hopping packet" remains.

Spec (read-only; for the user):
- `NEURON_FIRING_SPEC.md:244` "nearly instantaneous" (internode charging ~20-35 µs).
- `:252` "spike 'jumping' node to node": the spike is a long wave over many nodes.
- `:290` "glutamate reaches receptors in ~10 µs": the 20 nm crossing is under 1 µs, and "~2,000-5,000 molecules" is now 3,600-8,000.
- `:296` and nearby: "Binomial(N_docked, p)" is a simplification.

## 2. Science score per view (1-5)

| View | Score | Reason |
|---|---|---|
| 1 Rest | 4 | Ions, K+ leak and Na+ leak are right. "About 65 mV" is a number in the body. "~30x faster" (S5) is only Q10 arithmetic. |
| 2 Input | 4 | Disclosed as hand-animated, but the EPSP is drawn as a travelling bump like a spike (item 32). |
| 3 Threshold | 4 | m3 at threshold is 0.10% (matches). The sqrt lift is disclosed. AIS density is hedged. |
| 4 Rising | 5 | 300 mV/ms and "at most a quarter" (0.266) both match. The gradient stays constant. |
| 5 Peak | 4 | The loop picture is fine. "About a millisecond" is a number in the body. The 40% inactivated at rest is disclosed. |
| 6 Falling | 3 | "Still trickling in" is false: the Na+ current is at its maximum here (S2). |
| 7 Undershoot | 5 | -76.1 vs E_K -77. Correct. |
| 8 Reset | 4 | 12 ms hRecovered, ARP 3-4 ms and RRP ~15 ms all match. The pump is correctly decoupled. |
| 9 Travel | 4 | Voltage wave over many nodes (11/11), 29 m/s and 33 µs match. AIS-first is imposed by where the push is injected (S8). "Cannot turn back" is a universal. The node spike lasts 0.69 ms, not 0.8. |
| 10 Synapse | 4 | Timing, E_Ca (+125 mV) and crossing time (0.6 µs) are right. Body "< 1 mV" vs Math "up to 1.7 mV" disagree. |
| Explore: race | 3 | Ratio 9.8x vs real ~20-60x, Ri differs, "the ratio is what to compare" (S7). |
| Explore: refract | 3 | Self-contradiction on "any size" (S10). |
| Explore: rate | 4 | 52 Hz onset at 6.3, peaks 40 down to 13 mV (matches). "Shrink a little" understates a 27 mV fall. |
| Explore: drugs | 3 | TEA self-fires and its cap is on the wrong side. Lidocaine has a 1.6x visual gain (S6, S11). |
| Explore: MS | 4 | Moderate: 4.3x slower at 37 °C, blocks at 38 °C, 4-AP restores. Full 4-AP is a simplification. |
| Explore: dendrite | 4 | 8.9 mV vs "about 9", shunt 0.00 mV. Burst size is undefined. |
| Explore: kplus | 3 | Shows a "resting voltage" for a cell that is firing (S4). |
| Explore: energy | 4 | 97x; squid-waste not disclosed (S9). |
| Explore: noise | 2 | "About half" and "6.8" are false for the code as run (S3). |

## 3. Findings

### S2. Stage 6 says Na+ is "still trickling in" at the peak of Na+ entry
- Severity: 3
- Where: Stage 6 (Falling), body, `narration.js:101`.
- Claim: "In this squid model Na+ is still trickling in (much of it enters after the peak)".
- What the model does: at the start of the stage (fall10, V = +10 mV) I_Na = -773 uA/cm2, against I_K = +816. 59% of the whole spike's Na+ entry happens inside this stage and 88% after the peak. The visual crossing rates also match (5.8 vs 5.9 per s). "Trickling" contradicts both the Math panel and the picture.
- Fix: "In this squid model Na+ is still pouring in (most of it enters after the peak), but the open potassium channels now let K+ leave a little faster still." Change `narration.js:101`.
- Suggested tier: T1

### S3. Noise scenario: the narration's numbers do not match the code or the model, and the cause is the biased binomial draw
- Severity: 3
- Where: Explore Random channels, Math "The push" (`narration.js:284`), `explore.js:634`, `model.js:425-431`.
- Claim: "A 1 ms pulse of 6.8 uA/cm2. Deterministic HH needs about 7; with noise it succeeds about half the time."
- What is true: the code pushes 7.0, not 6.8. With 30,000 Na+ channels and 150 seeds each, the current code fires 69% (6.6), 74% (6.8), 82% (7.0). With an exact Poisson draw when N*p < 12 (`scratchpad/science/model_fixed.js`) the fractions become 45%, 47% and 52%: "about half" is true only after the fix. The Few case also drops from 24 to 10 spontaneous spikes per 500 ms. `binom` mean for n=300, p=0.001 is 0.37 vs 0.30 expected: it is biased upward by clamping the rounded normal at zero.
- Fix: in `binom` add before the normal branch: `if (N*p < 12) { const L=Math.exp(-N*p); let k=0,q=1; do{k++; q*=rnd();}while(q>L); return Math.min(N,k-1); }`. Then make the text and the code agree (use 7.0 in both, or 6.9). State the patch area (~450 µm2 for 30,000 channels at 18 pS). Pin the fraction in a test.
- Suggested tier: T0 (bug) for the draw, T1 for the text

### S4. Hyperkalemia shows a "resting voltage" for a cell that is not at rest
- Severity: 3
- Where: Explore Too much potassium, Math "Nernst" (`explore.js:548`) and the 2x outcome message (`explore.js:567`).
- Claim/visual: "Resting voltage ~ -59.6 mV; h at rest = 0.43" at 1.5x.
- What the model does: 1.5x fires 15 spikes in 300 ms (50 Hz) with no push; 2x fires 22 small spikes (peaks ~12 mV) with no push. For 2x the readout says "Only a weak, small spike" and the body says a lot more K+ means the neuron "can no longer fire". Only 3x and 4x are silent (rest -43 and -36 mV).
- Fix: when the cell fires without a push, print "No stable rest: fires on its own at ~X Hz" in Math. Add a 2x message ("fires small spikes on its own"). Label the buttons with mM (5, 7.5, 10, 15, 20) and add the blood-brain-barrier note.
- Suggested tier: T1

### S5. "A warm mammalian neuron works the same way but about 30x faster"
- Severity: 2
- Where: Stage 1 Math note (`narration.js:34`); the audit text itself recommended this wording.
- What is true: 30x is just Q10 = 3 from 6.3 to 37 °C. The model's spike is 1.65 ms wide above -20 mV; mammalian cortical spikes are about 0.5-1 ms (a factor of 2-3, not 30). Stage 8 Math already says the mammalian refractory period is ~1 ms against 3-4 ms here (3-4x), so the app contradicts itself.
- Fix: "about 30x faster if the same kinetics are simply warmed (real mammalian spikes are 2-5x briefer, with different channels)". Or just "several times faster".
- Suggested tier: T1

### S6. TEA scenario self-fires and shows the cap on the wrong side
- Severity: 3
- Where: Explore drugs, TEA; `explore.js:345, 384`; Math `narration.js:231`.
- Claim or visual: a wide spike, with caps drawn on the outside of the K+ channels. One push also gives 4 spikes in 300 ms (1.9, 92.7, 187.5, 282.4 ms), i.e. an ~11 Hz self-firing cell.
- What is true: squid TEA acts mainly from the inside; the tail spiking is an artefact of f = 0.9 plus the -4 uA/cm2 holding current. The readout reads only the first spike.
- Fix: draw the TEA cap inside (like lidocaine), use f_TEA ~0.75, and check that one push gives one wide spike. Document the holding current (done). Add: "TEA acts from the inside in squid axons".
- Suggested tier: T1

### S7. Myelin race: undisclosed resistivity difference, and the ratio misstates the real one
- Severity: 3
- Where: Explore race, Math note (`narration.js:202`).
- Claim: "Both axons run the same Hodgkin-Huxley channels... the ratio is what to compare."
- What the model does: myelinated 27.2 m/s vs unmyelinated 2.7 m/s (9.8x). Real 10 µm fibres: ~60 m/s vs ~3 m/s or less (roughly 20-60x). The unmyelinated axon uses Ri 35.4, the myelinated one 70 (`model.js` builders): equal Ri would give about 14x. Nodes carry gNa = 2500, not 120.
- Fix: "Ratios here: about 10x; real mammalian fibres of this width are about 20-50x. The nodes carry far denser Na+ channels (2,500 vs 120 mS/cm2)." Optionally set both Ri to 70.
- Suggested tier: T1

### S8. "It starts in the AIS" is imposed by the injection site in Stage 9
- Severity: 2
- Where: Stage 9 body and Math.
- What the model does: the push goes into the distal AIS (`tour.js:78-79`). Injecting at the soma instead gives soma 0.134 ms and AIS 0.134 ms, i.e. simultaneous, so the AIS firing first is not an emergent result. The body of stage 9 and stage 3 together read as if the cable proved it.
- Fix: Math "In this run": add "The model injects the push at the far end of the AIS, where the input arrives in stage 3; channel density (600 vs 120 mS/cm2) makes it fire within 6 µs of the soma". Also the node spike lasts ~0.7 ms (0.69), not 0.8. Replace "so it cannot turn back" with "so it does not turn back along the axon".
- Suggested tier: Later

### S9. Energy ratio of 97x is a squid-waste number
- Severity: 2
- Where: Explore energy, body and Math.
- What the model does: the unmyelinated side uses the squid HH overlap (about 4x the minimum at 18.5 °C) while mammals reach ~1.3x, so the true ratio in mammals is lower. Myelin's own upkeep cost is not mentioned.
- Fix: add to Math: "Unmyelinated squid-type axons waste Na+ through overlapping currents; mammalian axons waste less, so real savings are smaller. Oligodendrocytes also cost energy."
- Suggested tier: T1 (audit 40)

### S10. Refractory Math contradicts itself
- Severity: 2
- Where: Explore refract Math (`narration.js:210` and the body-temperature bullet).
- What the model does: at a 5 ms gap a 640 uA/cm2 push fires; at 3 ms nothing fires up to 5,120.
- Fix: "Absolute refractory period: h is near zero and extra K+ channels are open, so almost no push works (here, the 5 ms gap needs ~30x the normal push)". Mention K+ as a cause too.
- Suggested tier: T1

### S11. Lidocaine visual gain and time scale
- Severity: 2
- Where: `explore.js:383` (`D * 1.6`), `model.js:85`.
- What is true: caps shown for a bound fraction 1.6x higher than the model's. k_off tau is ~170 ms at 6.3 °C, much faster than the seconds seen clinically.
- Fix: drop the 1.6 gain. Add a disclosure line ("unbinding is faster here so the effect shows in seconds"). Body: "slips into channels that have opened and shut (inactivated)".
- Suggested tier: Later

### S12. Smaller text inconsistencies
- Severity: 1-2
- Stage 10 body "less than a millivolt" vs Math "0.3-1.7 mV" (`narration.js:163, 171`): use "about a millivolt or less".
- Rate scenario body says the spikes "shrink a little" (`narration.js` rate body) but Math shows +40 to +13 mV: say "shrink noticeably".
- Numbers in bodies (against the "numbers only in Math" rule): Stage 1 "about 65 mV" (`narration.js:25`), Stage 5 "about a millisecond", Stage 10 "about 20 nm wide". Either reword ("a few tens of millivolts") or accept as units of scale. The scale lines are disclosed numbers.
- Stage 5 Math "tau_h about 1-5 ms" (actual at 6.3 °C: 1 ms at +40 mV to 8.5 ms at rest) and "tau_n 1-5 ms" (1.0 to 5.5 ms): change to "about 1-8 ms" and "about 1-5.5 ms".
- Suggested tier: Later

## 4. Confirmed correct (no need to re-verify)

- Model events: threshold -57.4 mV at 2.38 ms; peak +39.5; undershoot -76.1; max rise 296 mV/ms; max fall 68 mV/ms; spike width above -20 mV 1.65 ms.
- Open fraction m3 at threshold 0.10% (narrated 0.1-0.2%); max m3h = 0.266 ("at most about a quarter"); 40% inactivated at rest (h = 0.596).
- Na+ entry: 88% after the peak; 13.5x the minimum charge (narrated 13x); K+ out/Na+ in = 1.07 ("roughly equals"); 14.65 pmol/cm2 at 6.3 °C.
- hRecovered 12.0 ms after the push began (narrated "about 12 ms"); tau_h at rest 8.5 ms.
- E_K -89 and E_Na +61 at 37 °C for 5/140 and 145/15 mM; squid -77 and +50.
- Stage 9: 11 of 11 nodes above -12 mV at once; 29.2 m/s; 34 µs per internode; soma 0.136 vs AIS 0.130 ms; the slowdown stated (13,000x) is right for the front phase (13,100x), while the tail phase is ~1,760x.
- Stage 10: E_Ca ~ +125 mV; 20 nm crossing in 0.6 µs; time map 10,000x / 300,000x / 1,700x; 1 unit ~ 17 nm (vesicle 2.3 units, cleft 1.15 units).
- Race 9.8x, energy 97x, MS: moderate damage 4.3x late at 37, blocked from 38, 4-AP restores to 0.96 ms; severe is never rescued; dendrite 8.9 mV and 0.00 mV shunt; TEA width 3.56 vs 1.65 ms; TTX no spike; lidocaine 2/6 fast vs 6/6 slow; rate onset 6.3 uA/cm2 (52 Hz) and peaks 40 down to 13 mV; refractory 10 ms gap with a strong push gives 34 vs 39 mV.
- Stage 1 note and scale line honestly name the squid model, 6.3 °C and "several thousand" slowdown (stages 3-8: 1,570-7,950x mean).
- Screens: pump is idle during spike stages and works in stages 1 and 8; ions keep a constant gradient (about 26 Na+ out, 24 K+ in); Na+ that enters stays inside and fades; no crossings during reading holds; the stage 9 glow is a long wave covering many nodes; stage 10 first run releases exactly one vesicle and says so in Math.
