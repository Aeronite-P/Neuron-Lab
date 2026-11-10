# Night 2, discovery pass 2: science review

Reviewer: read-only, fresh eyes. Scratch: `/private/tmp/claude-501/-Users-aeronite--claude-spares-spare-uBSNBc/89998085-034b-4b92-a968-79c26988cc73/scratchpad/science6/a.js`. `node tests/model.test.js` gives 83/83. I read `narration.js`, `glossary.js`, the readout strings in `explore.js`, the trace legend and note in `trace.js`, and `LABEL`/`PART` in `tour.js`. I looked at `walk_1440` sheets 00, 03, 05, 07, 10, 12 and `explore_1440` kplus_2x_push, drugs_lidofast, refract_b, noise_few, energy_done (race_b is a blank loading frame; the race was judged from the text and round 1). I re-ran the rate sweep and the MS temperature/4-AP grid; every other number is pinned by an existing test.

## 1. Scores (science, 1-5; round 1 in brackets)

| Stage | Now | Note |
|---|---|---|
| 1 Rest | 4 (4) | Na+ leak not drawn, disclosed. |
| 2 Input | 4 (4) | Hand-animated, disclosed; now spreads and fades. |
| 3 Tipping point | 4 (4) | sqrt lift disclosed; "full size" qualified. |
| 4 Rising | 5 (5) | |
| 5 Peak | 4 (4) | Outward Na+ drawn at the Ussing ratio; body says "a few" for two-thirds (accepted in round 5). |
| 6 Falling | 4 (3) | "Still pouring in" now true. One late outward-Na+ label at rest (S9). |
| 7 Undershoot | 5 (5) | |
| 8 Recovery | 4 (4) | ARP/RRP, pump decoupled; pump cycle is choreography, disclosed. |
| 9 Travel | 4 (4) | "Just behind it" vs 11-nodes-at-once (S7); no "same/new spike" bridge (S4). |
| 10 Synapse | 4 (4) | |

| Explore | Now | Note |
|---|---|---|
| Myelin race | 4 (3) | 13.9x with equal Ri, 20x nodal gNa, real ratio stated. "Same width" vs thicker drawn sheath (S8). |
| Firing twice | 3 (3) | Math fixed; the readout's last line is a non sequitur and a universal (S3). |
| Stronger input | 4 (4) | Menu/myth say "not bigger"; model peaks +40, +30, +25, +13 (S5). |
| Toxins and drugs | 3 (3) | Trace note says blockers cap "from outside" (S1). TEA fixed (one spike, 1.65 to 2.67 ms). |
| Multiple sclerosis | 4 (4) | 4-AP partial (f 0.5) confirmed. |
| Adding up inputs | 4 (4) | |
| Too much potassium | 4 (3) | Readout fixed. Glossary line for hyperkalemia contradicts the scenario (S2); "blood" label mismatch (S6). |
| Energy bill | 4 (4) | Squid-waste and myelin upkeep now disclosed. |
| Random channels | 4 (2) | 6.9 uA/cm2 fires 51% (test 75/150); patch area stated. |

**Tour:** 1:4 2:4 3:4 4:5 5:4 6:4 7:5 8:4 9:4 10:4 (mean 4.2, was 4.0). **Explore:** race 4, refract 3, rate 4, drugs 3, ms 4, dendrite 4, kplus 4, energy 4, noise 4 (mean 3.8, was 3.3).

## 2. Audit fix list (50 items)

1. Done: Math says "Glow = voltage; node rings = Na+ current".
2. Done: push at distal AIS, spreads into soma (AIS 0.130, soma 0.136 ms, tests).
3. **Not done**: Recovery (stage 8) goes straight to a fresh whole-cell spike; nothing says so (S4). Not in DECISIONS.
4. Done: piecewise time map, model-time clock in microseconds (10.0 us, 211 us, 1.37 ms on screen).
5. Done: Pv about 0.1, one vesicle forced on first run, tally, "none released" body.
6. Done: flat parallel cleft; scale line says "to scale with each other".
7. Done: constant gradient confirmed on screen (stages 1, 4-8).
8. Done: no crossings during holds.
9. Done: conducting channels follow m3h; top plug threshold 0.90 (Round 2b).
10. Done: stage 6 "still pouring in", 13x/4x/1.3x line in Math.
11. Done: gates separate from pump; pump "over seconds to minutes".
12. Done: rate mark height from the real peak; 6.3 onset at ~52 Hz; slider 6.5-40.
13. Done: squid disclosure in scale line and note; "in this run" labels; MS slider "Warmth (scaled: model runs 8 C cooler)".
14. Partly: ions "drift toward the mouth" within a capture radius and some give up; pump gathering is disclosed choreography (Round 3 lead). No Bezier steering text.
15. Done: no drift along the axon in use (`drift` array declared, unused).
16. Done: short docking loop; text and Math say so (IFM).
17. Done: all narrated numbers match (checked: 300/70 mV/ms, 0.1-0.2%, quarter, 8.5 ms).
18. Done: ARP 3-4, RRP ~15, mammalian ~1 ms kept apart; 5 ms gap "almost"; K+ blamed too.
19. Done: neighbour-open-channel rule, clouds at channels.
20. Done (Math): two bound, AMPA-like, K+ out. Not re-checked in code.
21. Done: edge exit plus astrocyte transporters (synapse.js:273-299).
22. Done: cleft wording, under 1 us, Pv/Pr, 0.15-0.5 ms, 1.2 mM, 3,600-8,000, "one synapse gives a small nudge".
23. Done.
24. Done: replay, clock, refractory tint.
25. Done: g-ratio 0.65-0.7 comment in `neuron.js:296`.
26. Done: "No stable rest ... fires on its own at about X Hz", 2x message, mM labels, BBB note.
27. Done: f 0.75, one spike, holding current disclosed, "acts from the inside in squid".
28. Done: 6.9 in text and code, patch area, Few retained (disclosed).
29. Done: Ri 70 both, nodal gNa 2500 vs 120 stated.
30. Done: "few times to about 50 times; disputed"; close-up labelled squid.
31. Done: "group of synapses", "6-30 synapses".
32. Done: spreading, fading input glow.
33. Partly: stage 3, 8, 9 softened; recap still says "forward only" (S5); refract readout "signals cannot run back" (S3).
34. Done: two charge lines, |V|^0.7.
35. Done.
36. Done: "0.5% ... a few % in the thinnest".
37. Done: outward Na+ events (Ussing).
38. Done: 1.6x gain dropped, tau 170 ms disclosed. (No tonic block; the audit offered "or a disclosure line".)
39. Done: f 0.5, "mechanism not settled", "node before the damage failed".
40. Done: "Real savings are smaller", myelin upkeep.
41. Done: "set exactly at rest on purpose"; real E_Cl varies.
42. Partly: Stage 1 note covers crowding, positive-only, colour code, warp; clocks in 9-10. No badge for 3-8 (digits removed from screen by decision, Round 1).
43. Partly: short trails exist; pore growth and gate-flash colour not re-checked.
44. Done: occlusion pause, ATP diamond, Post-Albers line.
45. Done.
46. Done: 83 tests, HH benchmark 4.15 pmol/cm2, 15 narrated numbers pinned.
47. Partly: PLAN.md clean; `MORNING_REPORT.md` has lines 15, 22, 45, 60 stale (each corrected lower down, lines 125-136); the spec in `~/Downloads` is the user's to edit (listed in the morning report).
48. Done: exact Poisson draw for N*p < 12 (mean 0.306 for n=300, p=0.001).
49. Done.
50. Not done (optional; queued at `QUEUE.md:331`).

Totals: Done 41, Partly 6 (14, 33, 42, 43, 47, and 20 reported Done unverified), Not done 2 (3, 50), Declined 0 (item 42 badge for stages 3-8 is covered by the Round 1 no-digits decision).

## 3. Findings

### S1. Trace note says blockers cap the channel "from outside"
- Severity: 3. Tier: T0.
- Where: `js/trace.js:134` (Toxins and drugs, Math panel).
- Claim: "Blockers cap the channel from outside; these curves show the gates, not the current."
- Model/scenario: the same scenario's body says lidocaine goes in "from the inside"; the Math says TEA acts from the inside in squid axons; the caps are drawn inside for both. Only TTX is outside.
- Fix: "Blockers cap the channel pore (TTX from outside, lidocaine and squid TEA from inside); these curves show the gates, not the current."

### S2. Glossary: hyperkalemia "makes nerves and the heart fire too easily"
- Severity: 3. Tier: T0.
- Where: `js/glossary.js`, entry `hyperkalemia`; shown on hover in the Too-much-potassium body.
- What the model gives: only 1.5x fires on its own; 2x fires small spikes; 3x and 4x cannot fire at all, and the scenario's own menu line says "then cannot fire at all". The one-liner teaches the early half only.
- Fix: "Too much potassium in the blood, which disturbs how nerves, muscles and the heart fire."

### S3. Refractory readout draws a conclusion the demo does not show
- Severity: 2. Tier: T0.
- Where: `js/explore.js:289` (failed second push).
- Claim: "So a neuron has a top speed, and signals cannot run back."
- What is true: one patch, two pushes: the demo shows a top firing rate, not direction. "Cannot run back" is a universal (spikes can be evoked from the far end) and belongs to stage 9's "does not turn back along the axon".
- Fix: "So a patch of membrane has a top firing rate, and the stretch just behind a spike cannot fire again right away."

### S4. Audit 3: stage 9 starts a new spike with no bridge from stage 8
- Severity: 2. Tier: T1.
- Where: stage 9 caption/body (`narration.js:152-156`); STAGES order.
- Visual: after "A short recovery", the whole-cell view shows a spike starting at the AIS again.
- Fix: one sentence in the stage 9 scale line: "This is a new spike, started at the axon initial segment, followed along the whole cell." (No digits.)

### S5. "Forward only" and "not bigger" are firmer than the model
- Severity: 2. Tier: T1 (audit 33) / Later.
- Where: recap line 9 (`narration.js:321`): "forward only" -> "travelling onward". Rate: menu `d` and myth 6 say "not bigger ones (full size unless the input is extreme)". The model (re-run): steady peaks +40 (first), +30 at 6.5, +25 at 20, +13 at 40 uA/cm2, 52 to 108 Hz. "Extreme" understates +30 at the lowest firing input. Suggested myth text: "...(they come out a little smaller when it fires very fast)".

### S6. Hyperkalemia: "blood" label vs control label
- Severity: 1. Tier: Later.
- Where: Math "The levels" says buttons are labelled as blood K+; the control reads "Potassium outside the cell (mM)" (screenshot). Make both say the same (suggest "Potassium outside the cell (mM, as in blood)"). Body "high blood potassium" plus the Math BBB note is fine for muscle and peripheral nerve.

### S7. Stage 9 body vs Math
- Severity: 1-2. Tier: Later.
- Body: "The nodes just behind it are still recovering (grey)"; Math: 11 of 11 nodes depolarized at once, a wave far longer than the axon. Fix: "Behind the wave the nodes recover (grey), so it does not turn back along the axon."

### S8. Race: "exactly the same width" vs drawn thickness
- Severity: 1. Tier: Later.
- The drawn myelinated axon is visibly thicker (energy screenshot too). Body: "Two axons with the same core width; the wrap adds to the drawn thickness of the top one."

### S9. One outward Na+ label late in stage 6
- Severity: 1. Tier: Later.
- `w047_s6_t17.2` shows "Sodium (Na+) leaving the cell" with the meter at "at rest" (Ussing ratio under 1% at -65 mV). It is a carried-over owed event (the cap is 2.5). Consider dropping owed outward events when V is below -50 mV.

### S10. Remaining optional or unverified
- Later: audit 42 badge (decided against digits), 43, 50. Lidocaine caps could not be seen in `drugs_lidofast` (capture timing; D decays between pushes); not a finding.

## 4. Confirmed correct

- Rate sweep: 2.3 and 3 uA/cm2 give one spike; 6.2 gives 3; 6.3 gives repeated firing at 52 Hz; 40 gives 108 Hz and peaks settle at +13 (Math 40 to 13 matches).
- MS (model, shown temperature): moderate 1.22 ms at 37, blocked from 38.5, 4-AP f 0.5 restores to 40 (1.51 ms) and fails above; f 0.4 fails at 40; severe never rescued; mild about 0.53 at all temperatures.
- Pinned in tests: threshold -57.4, m3 0.10%, max m3h 0.266, 88% after peak, 13.5x, tau_h 8.52/1.00 ms, hRecovered 12.03 ms, ARP/RRP, 561 uA/cm2 at 5 ms, Ussing 0.66/0.0084, TEA 2.67 vs 1.65 ms, race 13.9x, energy 93x, noise 75/150, EPSP 8.9 mV, 29.2 m/s, 34.3 us, node width 0.65-0.79 ms, HH benchmark 4.15 pmol/cm2.
- Pictures: constant gradient, pump idle in 3-7 and in Explore while firing, K+ leak and Na+ leak language, plugs and open K+ in stage 5-6, stage 9 wave over many nodes, stage 10 clock and tally, two-sided charge lines, no aimed ions.
- Misconceptions (spec section 15): 1 to 10 are each handled in body, myths, or notes; the only softening needed is S3 and S5.
