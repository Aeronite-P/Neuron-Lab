# Validation results

**Status: partial.** This file covers the first part of the test ladder in `VALIDATION_PLAN.md`: geometry (G), one passive compartment (A), a passive cylinder (B), one Hodgkin–Huxley compartment (C), a ball-and-stick cell and a fork (D), and NEURON with its lookup tables on (N1 to N3). Not yet run: the three real cells (group R), N4, the browser check (W1) and the fresh-context attempt to break it. Plots will be added with group R.

Everything here is produced by one command, `./validate.sh`, which writes this file. Do not edit it by hand.

## Versions used

| What | Version |
|---|---|
| This simulator | the code in `sim/`, run in Node v26.3.1 |
| NEURON | NEURON -- VERSION 9.0.2 HEAD (ba57833) 2026-08-10 |
| Python | 3.13.18, numpy 2.5.5 |
| Machine | macOS-26.5.1-arm64-arm-64bit-Mach-O |

## Summary

54 tests passed, 2 failed, 0 void, out of 56 recorded so far. The thresholds are those fixed in `VALIDATION_PLAN.md` before any comparison was run.

| Group | What | Passed | Failed |
|---|---|---|---|
| G | Compartment counts, areas and axial resistances against NEURON | 21 | 0 |
| A | One passive compartment | 3 | 0 |
| B | Passive cylinder | 4 | 0 |
| C | One Hodgkin–Huxley compartment | 15 | 0 |
| D | Ball and stick, and a fork | 10 | 0 |
| N | NEURON with its lookup tables on | 1 | 2 |

Across the 25 same-compartment, same-time-step comparisons with NEURON (tables off), the largest voltage difference is **6.6 × 10^−10 mV** and the largest spike-time difference is **4.2 × 10^−11 ms**. Spike counts are equal at every site in every one. The pass marks were 0.001 mV and 0.001 ms.

## Failures

### N2: case C4, NEURON with its rate tables on

- Threshold (fixed in the plan): spike counts equal; max |dt_spike| <= 0.025 ms.
- Measured: spike counts [4] (this simulator) and [4] (NEURON); largest spike-time difference **0.0288 ms**. **FAIL.**
- Largest voltage difference (reported, not judged): 5.35 mV.
- Added after the failure was seen, as a diagnosis, not judged: the difference at each soma spike in turn is 6.7 × 10^−4, 0.00999, 0.0194, 0.0288 ms, so it grows steadily from spike to spike. NEURON with its tables off against NEURON with its tables on, with this simulator not involved, differs by 0.0288 ms, the same amount.

### N3: case D2, NEURON with its rate tables on

- Threshold (fixed in the plan): spike counts equal; max |dt_spike| <= 0.025 ms.
- Measured: spike counts [4,4,4,4] (this simulator) and [4,4,4,4] (NEURON); largest spike-time difference **0.0676 ms**. **FAIL.**
- Largest voltage difference (reported, not judged): 19 mV.
- Added after the failure was seen, as a diagnosis, not judged: the difference at each soma spike in turn is 0.00121, 0.0224, 0.0449, 0.0675 ms, so it grows steadily from spike to spike. NEURON with its tables off against NEURON with its tables on, with this simulator not involved, differs by 0.0676 ms, the same amount.

**What these failures mean.** The two programs fire the same number of spikes, but the spike times drift apart by more than the one time step (0.025 ms) the plan allowed. The whole of that drift is also present between NEURON and itself when only its lookup tables are switched on or off. So it comes from the table approximation inside NEURON, and the builder's estimate of its size, made before running anything, was too small. The thresholds have not been changed. The practical consequence: someone who runs NEURON with its default settings will see spike times that differ from this simulator's by a few hundredths of a millisecond over these 100 ms runs, growing with each spike. With `usetable_hh = 0` the difference is the one in the Summary.

## Group G: geometry

Each cell is built by this simulator, written out as 3D points and compartment counts, and rebuilt in NEURON from that file. Relative difference of a and b is |a − b| / max(a, b). Pass mark: 1 × 10^−9.

| Cell | Compartments per section | G1 counts | G2 areas: largest relative difference | G3 axial resistances: largest relative difference |
|---|---|---|---|---|
| `comp20_passive_dl0.1` | 1 | PASS | 0 PASS | 0 PASS |
| `cylinder_passive_n135` | 135 | PASS | 1.5 × 10^−14 PASS | 1.5 × 10^−14 PASS |
| `comp20_setA_dl0.1` | 1 | PASS | 0 PASS | 0 PASS |
| `ballstick_setA_dl0.1` | 1 + 15 | PASS | 0 PASS | 0 PASS |
| `ballstick_setB_dl0.1` | 1 + 15 | PASS | 0 PASS | 0 PASS |
| `fork_setA_dl0.1` | 1 + 9 + 11 + 7 | PASS | 1.8 × 10^−15 PASS | 3.3 × 10^−15 PASS |
| `fork_setB_dl0.1` | 1 + 9 + 11 + 7 | PASS | 1.8 × 10^−15 PASS | 3.3 × 10^−15 PASS |

For cells cut by the d_lambda rule, G1 also checks that NEURON's own rule (`lambda_f` from its `stdlib.hoc`) gives the same count for every section. A difference of 0 means the two numbers are identical to the last binary digit.

Note: the plan says G is run "for every cell used in groups D, E and R". There is no group E; that is a slip in the plan. G was run for every cell in A, B, C and D.

## Group A: one passive compartment

Steady deflection D = 7.96 mV, time constant 10 ms.

| Test | What | Measured | Threshold | Verdict |
|---|---|---|---|---|
| A1 | against the exact exponential, dt = 0.025 ms | max \|ΔV\| = 0.00366 mV = 0.0459 % of D | max \|ΔV\| <= 0.1 % of D | PASS |
| A2 | error ratio each time dt is halved (0.1 down to 0.00625 ms) | errors 0.0146, 0.0073, 0.00366, 0.00183, 9.1 × 10^−4 mV; ratios 2, 2, 2, 2 | 1.7 to 2.3 | PASS |
| A3 | against NEURON, dt = 0.025 ms | max \|ΔV\| = 2.1 × 10^−14 mV | 0.001 mV | PASS |

## Group B: a passive cylinder against the exact cable solution

Length constant 500 µm, time constant 10 ms, steady deflection at the injection site D = 5.56 mV.

The formula was checked against itself first, in units of I·R∞: against its own steady state (largest difference 0), against a numerical integration of its time derivative (8.9 × 10^−11), and against the known square-root rise just after switch-on (2.8 × 10^−13).

| Test | What | Measured | Threshold | Verdict |
|---|---|---|---|---|
| B1 | steady state with 5, 15, 45, 135 compartments | errors 0.0961, 0.011, 0.00122, 1.4 × 10^−4 mV; ratios 8.77, 8.97, 9 | 7 to 11 (a second-order method gives 9) | PASS |
| B2 | time course, 135 compartments, dt = 0.025 ms, from 1 ms after each switch | max \|ΔV\| = 0.00495 mV = 0.089 % of D | 0.25 % of D | PASS |
| B3 | error ratio each time dt is halved (0.05 down to 0.00625 ms), 405 compartments | errors 0.00942, 0.00475, 0.00239, 0.00121 mV; ratios 1.98, 1.98, 1.98 | 1.7 to 2.3 | PASS |
| B4 | against NEURON, 135 compartments, whole run | max \|ΔV\| = 1.4 × 10^−14 mV | 0.001 mV | PASS |

Reported, not judged (as the plan says): over the whole run of B2, including the first millisecond after each switch, the largest error is 0.0221 mV = 0.398 % of D.

## Group C: one Hodgkin–Huxley compartment

Against NEURON with the same time step (0.025 ms unless stated) and lookup tables off. Pass marks: 0.001 mV, equal spike counts, 0.001 ms.

| Test | Case | Spikes at each site (this simulator / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict |
|---|---|---|---|---|---|
| C1 | one Hodgkin-Huxley compartment, 0.02 nA | 0 / 0 | 9.9 × 10^−14 | 0 | PASS |
| C2 | one Hodgkin-Huxley compartment, 0.05 nA | 1 / 1 | 2.3 × 10^−11 | 3.3 × 10^−13 | PASS |
| C3 | one Hodgkin-Huxley compartment, 0.1 nA | 4 / 4 | 6.6 × 10^−10 | 1.9 × 10^−12 | PASS |
| C4 | one Hodgkin-Huxley compartment, 0.2 nA | 4 / 4 | 2.1 × 10^−10 | 1.5 × 10^−12 | PASS |
| C5 | one Hodgkin-Huxley compartment, 0.2 nA at 16.3 C | 10 / 10 | 5.5 × 10^−10 | 2.6 × 10^−12 | PASS |
| C6 | one Hodgkin-Huxley compartment, 0.2 nA at 26.3 C | 1 / 1 | 7.2 × 10^−11 | 2.2 × 10^−13 | PASS |
| C7 | one Hodgkin-Huxley compartment, 0.2 nA, sodium blocked | 0 / 0 | 2.7 × 10^−13 | 0 | PASS |
| C8 | one Hodgkin-Huxley compartment, 0.2 nA, potassium blocked | 1 / 1 | 1.5 × 10^−11 | 1.3 × 10^−14 | PASS |
| C9 | one Hodgkin-Huxley compartment, no stimulus | 0 / 0 | 1.4 × 10^−14 | 0 | PASS |

### C10: the error shrinks as the time step is halved

Error = largest difference in spike time from the more exact answer, over all spikes.

| dt (ms) | 0.025 | 0.0125 | 0.00625 | 0.00313 | 0.00156 |
|---|---|---|---|---|---|
| This simulator: error (ms) | 0.201 | 0.0994 | 0.0494 | 0.0246 | 0.0123 |
| This simulator: ratio to next | 2.03 | 2.01 | 2.01 | 2 |  |
| NEURON fixed step: error (ms) | 0.201 | 0.0994 | 0.0494 | 0.0246 | 0.0123 |
| NEURON fixed step: ratio to next | 2.03 | 2.01 | 2.01 | 2 |  |

**C10: PASS.** Threshold: every ratio between 1.7 and 2.3. The more exact answer is NEURON's variable-step method with absolute tolerance 10^−10 (4 spikes at the judged sites). Loosening that tolerance to 10^−8 moves its spike times by at most 7.1 × 10^−8 ms, far below the errors in the table.

### C11: agreement with NEURON at each of those time steps

| Test | Case | Spikes at each site (this simulator / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict |
|---|---|---|---|---|---|
| C11 dt=0.025 | case C4 at dt = 0.025 ms | 4 / 4 | 2.1 × 10^−10 | 1.5 × 10^−12 | PASS |
| C11 dt=0.0125 | case C4 at dt = 0.0125 ms | 4 / 4 | 9.1 × 10^−11 | 6.5 × 10^−12 | PASS |
| C11 dt=0.00625 | case C4 at dt = 0.00625 ms | 4 / 4 | 4.7 × 10^−11 | 1.1 × 10^−11 | PASS |
| C11 dt=0.003125 | case C4 at dt = 0.003125 ms | 4 / 4 | 1.2 × 10^−11 | 2.8 × 10^−11 | PASS |
| C11 dt=0.0015625 | case C4 at dt = 0.0015625 ms | 4 / 4 | 7.3 × 10^−12 | 4.2 × 10^−11 | PASS |

## Group D: ball and stick, and a fork

Sites: ball and stick: soma, dendrite at 0.1, 0.5, 0.9. Fork: soma, trunk 0.5, tapering branch 0.5 and 0.9, other branch 0.5 and 0.9. "Passive dendrite" cases fire at the soma but the spike does not reach −20 mV far along the dendrite, which is why some sites show 0.

| Test | Case | Spikes at each site (this simulator / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict |
|---|---|---|---|---|---|
| D1 | ball and stick, all active, soma 0.1 nA | 1 1 1 1 / 1 1 1 1 | 4.7 × 10^−11 | 5.0 × 10^−13 | PASS |
| D2 | ball and stick, all active, soma 0.3 nA | 4 4 4 4 / 4 4 4 4 | 3.4 × 10^−10 | 3.7 × 10^−12 | PASS |
| D3 | ball and stick, all active, soma 1.0 nA | 6 6 6 6 / 6 6 6 6 | 3.9 × 10^−10 | 3.9 × 10^−12 | PASS |
| D4 | ball and stick, all active, dendrite 0.9, 0.3 nA | 4 4 4 4 / 4 4 4 4 | 2.4 × 10^−10 | 3.0 × 10^−12 | PASS |
| D5 | ball and stick, passive dendrite, soma 0.3 nA | 4 4 0 0 / 4 4 0 0 | 1.0 × 10^−10 | 3.0 × 10^−12 | PASS |
| D6 | ball and stick, passive dendrite, dendrite 0.9, 0.3 nA | 3 3 3 3 / 3 3 3 3 | 1.4 × 10^−10 | 1.6 × 10^−12 | PASS |
| D7 | fork, all active, soma 0.3 nA | 4 4 4 4 4 4 / 4 4 4 4 4 4 | 3.4 × 10^−10 | 3.6 × 10^−12 | PASS |
| D8 | fork, passive dendrites, soma 0.3 nA | 4 4 0 0 0 0 / 4 4 0 0 0 0 | 9.8 × 10^−11 | 3.0 × 10^−12 | PASS |
| D9 | fork, all active, tapering branch 0.9, 0.2 nA | 5 5 5 5 5 5 / 5 5 5 5 5 5 | 2.8 × 10^−10 | 3.6 × 10^−12 | PASS |

### D10: the error shrinks as the time step is halved (case D2)

| dt (ms) | 0.025 | 0.0125 | 0.00625 | 0.00313 | 0.00156 |
|---|---|---|---|---|---|
| This simulator: error (ms) | 0.254 | 0.125 | 0.0617 | 0.0307 | 0.0153 |
| This simulator: ratio to next | 2.04 | 2.02 | 2.01 | 2 |  |
| NEURON fixed step: error (ms) | 0.254 | 0.125 | 0.0617 | 0.0307 | 0.0153 |
| NEURON fixed step: ratio to next | 2.04 | 2.02 | 2.01 | 2 |  |

**D10: PASS.** Threshold: every ratio between 1.7 and 2.3. The more exact answer is NEURON's variable-step method with absolute tolerance 10^−10 (4 and 4 spikes at the judged sites). Loosening that tolerance to 10^−8 moves its spike times by at most 7.5 × 10^−7 ms, far below the errors in the table.

## Group N: NEURON as most people run it (lookup tables on)

| Test | Case | Measured | Threshold | Verdict |
|---|---|---|---|---|
| N1 | C1, below threshold | max \|ΔV\| = 0.0251 mV | 0.1 mV | PASS |
| N2 | C4 | spikes 4 / 4; max \|Δt_spike\| = 0.0288 ms | equal counts; 0.025 ms | **FAIL** |
| N3 | D2 | spikes 4 4 4 4 / 4 4 4 4; max \|Δt_spike\| = 0.0676 ms | equal counts; 0.025 ms | **FAIL** |

See "Failures" above for N2 and N3. N4 (a real cell) is not yet run.

## Added later: would the tests notice a mistake?

These four controls are not in the plan. They were added after the first results, because every same-settings comparison passed by a wide margin and a test that cannot fail proves nothing. Each one breaks this simulator in one small, known way and repeats a comparison with NEURON. The control succeeds if the 0.001 mV / 0.001 ms test fails.

| Control | Mistake put in on purpose | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Detected? |
|---|---|---|---|---|
| K1 | case C4 with the leak potential wrong by 0.01 mV | 0.456 | 0.00244 | yes |
| K2 | case C4 with the stimulus starting one time step late | 7.22 | 0.025 | yes |
| K3 | case D2 with the dendrite joined to the end of the soma instead of its middle | 0.955 | 0.0037 | yes |
| K4 | case C4 at 6.4 C instead of 6.3 C | 53.3 | 0.369 | yes |
