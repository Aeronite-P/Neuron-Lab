## 1. Current that switches exactly at the middle of a time step

Each row reruns this simulator with the start and/or the end of the current moved later by a quarter of a time step (so that edge misses the step middle it sat on and takes effect one step later) and compares the result with the NEURON run of the original case. If the cause is which side of a tie each program falls, one of the four variants must reproduce NEURON.

| Case | as given (mV) | start one step later | end one step later | both one step later | NEURON behaves like |
|---|---|---|---|---|---|
| T02 | 2.1e-10 | 2.1e-10 | 0.3836 | 0.3836 | as given |
| T03 | 6.7e-11 | 6.7e-11 | 6.7e-11 | 6.7e-11 | as given |
| T04 | 5.3e-11 | 5.3e-11 | 1.841 | 1.841 | as given |
| T06 | 8.4e-11 | 8.4e-11 | 0.9053 | 0.9053 | as given |

Why: both programs switch the current on for a step if the time at the middle of the step is at or after the start time. This simulator computes that time as (k + 0.5) × dt. NEURON adds dt/2 to its clock twice per step, and the rounding of those additions builds up. The last column is that running sum redone here in JavaScript (the same double-precision additions), not read out of NEURON.

| dt | step k | start time typed | (k + 0.5) × dt | running sum of dt/2 | this simulator in step k | NEURON in step k (predicted) |
|---|---|---|---|---|---|---|
| 0.025 | 400 | 10.0125 | 10.012500000000001 | 10.012499999999966 | on | off |
| 0.025 | 4 | 0.1125 | 0.1125 | 0.11249999999999999 | on | off |
| 0.1 | 4 | 0.45 | 0.45 | 0.44999999999999996 | on | off |
| 0.05 | 47 | 2.375 | 2.375 | 2.3749999999999956 | on | off |

## 2. Settings where a tiny nudge grows

First time (ms) at which the largest difference over the recorded sites passes each size.

| Pair | 1e-9 mV | 1e-6 mV | 0.001 mV | 1 mV | max over the run (mV) |
|---|---|---|---|---|---|
| Z01: this simulator against NEURON | 27.92 | 46.25 | 105.6 | 125.2 | 108.1 |
| Z01: this simulator against itself started 1e-9 mV higher | 0 | 52.4 | 105.8 | 138.3 | 108.3 |
| Z01: NEURON against itself started 1e-9 mV higher | 0 | 46.18 | 105.5 | 125.2 | 106.8 |
| Z02: this simulator against NEURON | 23.77 | 45.68 | 92.25 | 124.4 | 105.6 |
| Z02: this simulator against itself started 1e-9 mV higher | 0 | 63.95 | 105.3 | 142.9 | 105.5 |
| Z02: NEURON against itself started 1e-9 mV higher | 0 | 63.93 | 105.3 | 139.9 | 40.17 |
| K1.above: this simulator against NEURON | 20.02 | 22.9 | 25.4 | never | 0.2738 |
| K2.above: this simulator against NEURON | 19.55 | 22.3 | 24.9 | never | 0.01736 |

## 3. Not-a-number voltages and the project's own judge

| Case | Samples | NaN samples, this simulator | NaN samples, NEURON | first NaN at (ms) | lowest voltage before it (mV) | max \|ΔV\| as validation/judge.js computes it (mV) | spike counts | what judge.js would record |
|---|---|---|---|---|---|---|---|---|
| P09.-100nA | 1601 | 0 | 0 | never | -20630 | 1.7e-8 | 0 / 0 | PASS |
| P09.-1e4nA | 1601 | 0 | 0 | never | -2.1e+6 | 2.4e-4 | 0 / 0 | PASS |
| P09.-1e7nA | 1601 | 0 | 0 | never | -2.1e+9 | 284.5 | 0 / 0 | FAIL |

The rate function of this simulator (`NV.hhRates`, sim/hh.js) at very negative voltages:

| V (mV) | hinf | htau | minf | ninf |
|---|---|---|---|---|
| -14000 | 1 | 3.632634421959139e-302 | 0 | 0 |
| -14200 | 1 | 1.40852522053711e-303 | 0 | 0 |
| -14300 | 1 | 1.40852522053711e-303 | 0 | 0 |
| -20000 | 1 | 1.40852522053711e-303 | 0 | 0 |

## 4. The soma end points of MA349-dSAC (root sample x = 19.8, radius 6.7964)

| | low end x | high end x | soma length |
|---|---|---|---|
| this simulator (sim/swc.js: round(x − r), round(x + r)) | 13.003600120544434 | 26.596399307250977 | 13.592799186706543 |
| numbers rounded to single precision first, then x ∓ diameter/2, then rounded again | 13.003599166870117 | 26.596399307250977 | 13.59280014038086 |
| relative difference in length | | | 7.0e-8 |
