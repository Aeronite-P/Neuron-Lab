| Case | What | Spikes per site (this / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict (Tight) |
|---|---|---|---|---|---|
| T01 | one compartment, current on from t = 0 | 4 / 4 | 1.8e-10 | 9.9e-13 | PASS |
| T02 | one compartment, dt 0.025, current 10.0125 to 60.0125 ms (both edges exactly on a step middle) | 4 / 4 | 2.1e-10 | 1.1e-12 | PASS |
| T03 | one compartment, dt 0.025, current from 0.1125 ms (a step middle) for 20 ms | 2 / 2 | 6.7e-11 | 3.4e-13 | PASS |
| T04 | one compartment, dt 0.1, current 0.45 to 1.45 ms, 0.5 nA (edges on step middles) | 1 / 1 | 5.3e-11 | 7.6e-14 | PASS |
| T05 | one compartment, dt 0.1, current 0.25 to 0.75 ms, 1 nA (edges on step middles) | 1 / 1 | 8.4e-11 | 1.2e-13 | PASS |
| T06 | ball and stick, dt 0.05, current 2.375 to 12.375 ms at the soma (edges on step middles) | 1 1 1 / 1 1 1 | 8.4e-11 | 1.7e-13 | PASS |
| T07 | one compartment, current 10.01 ms for 33.333 ms (off the grid, not on a step middle) | 3 / 3 | 1.4e-10 | 6.8e-13 | PASS |
| T08 | one compartment, current 10 ms for 0.01 ms (shorter than a step, holds no step middle) | 0 / 0 | 1.4e-14 | 0 | PASS |
| T09 | one compartment, current 10.012 ms for 0.001 ms (holds one step middle) | 1 / 1 | 1.1e-11 | 1.8e-15 | PASS |
| T10 | one compartment, current from -5 ms (before the start) for 20 ms | 2 / 2 | 6.8e-11 | 3.6e-13 | PASS |
| T11 | one compartment, current with length 1e9 ms, run 300 ms | 24 / 24 | 1.5e-9 | 8.0e-12 | PASS |
| T12 | one compartment, two overlapping currents at the same place (10-40 ms 0.1 nA, 20-50 ms 0.15 nA) | 4 / 4 | 1.5e-10 | 7.5e-13 | PASS |
| T13 | fork, two overlapping currents of opposite sign at the soma and a branch tip | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 3.1e-10 | 9.2e-13 | PASS |
| T14 | ball and stick, a train of 20 pulses (2 ms on, 3 ms off), 1 nA at the soma | 10 10 10 / 10 10 10 | 1.8e-11 | 5.7e-14 | PASS |
| T15 | one compartment, -0.3 nA for 20 ms (spike on release) | 1 / 1 | 1.3e-10 | 2.3e-13 | PASS |
| T16 | one compartment, current of zero length | 0 / 0 | 0 | 0 | PASS |
| T20 (40 runs) | sweep: passive compartment, dt 0.025, 0.1 nA for 1 ms starting exactly on a step middle (40 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 4.3e-14; worst among passes 4.3e-14 | worst 0 | PASS (all 40) |
| T21 (30 runs) | sweep: passive compartment, dt 0.1, 0.1 nA for 1 ms starting exactly on a step middle (30 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 1.5e-13; worst among passes 1.5e-13 | worst 0 | PASS (all 30) |
| T22 (20 runs) | sweep: passive compartment, dt 0.05, 0.1 nA for 1 ms starting exactly on a step middle (20 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 1.3e-13; worst among passes 1.3e-13 | worst 0 | PASS (all 20) |
| T23 (20 runs) | sweep: passive compartment, dt 0.01, 0.1 nA for 1 ms starting exactly on a step middle (20 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 1.4e-14; worst among passes 1.4e-14 | worst 0 | PASS (all 20) |
| T24 (20 runs) | sweep: passive compartment, dt 0.03, 0.1 nA for 0.9 ms starting on a step boundary (20 onsets at random) | 0 / 0 in total | worst 2.8e-14; worst among passes 2.8e-14 | worst 0 | PASS (all 20) |
| T25 (40 runs) | sweep: one HH compartment, dt 0.025, 0.2 nA with onset and length drawn at random to six decimals (40 draws) | 52 / 52 in total | worst 9.6e-11; worst among passes 9.6e-11 | worst 5.2e-13 | PASS (all 40) |
| P01.Ra5 | fork, Ra = 5 ohm cm, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 9.2e-10 | 4.6e-12 | PASS |
| P01.Ra35.4 | fork, Ra = 35.4 ohm cm, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 4.9e-10 | 1.9e-12 | PASS |
| P01.Ra500 | fork, Ra = 500 ohm cm, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.9e-10 | 9.8e-13 | PASS |
| P01.Ra2000 | fork, Ra = 2000 ohm cm, soma 0.3 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 3.6e-10 | 1.2e-12 | PASS |
| P02.cm0.3 | fork, cm = 0.3 uF/cm2, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 4.8e-10 | 1.3e-12 | PASS |
| P02.cm2 | fork, cm = 2 uF/cm2, soma 0.5 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.5e-10 | 6.4e-13 | PASS |
| P02.cm10 | fork, cm = 10 uF/cm2, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 5.7e-12 | 6.4e-14 | PASS |
| P03.comp.-10C | one compartment at -10 C, 0.2 nA | 1 / 1 | 9.0e-12 | 5.3e-14 | PASS |
| P03.fork.-10C | fork at -10 C, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 6.1e-12 | 5.5e-14 | PASS |
| P03.comp.0C | one compartment at 0 C, 0.2 nA | 3 / 3 | 9.3e-11 | 7.5e-13 | PASS |
| P03.fork.0C | fork at 0 C, soma 0.5 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 1.4e-10 | 7.2e-13 | PASS |
| P03.comp.20C | one compartment at 20 C, 0.2 nA | 13 / 13 | 7.1e-10 | 2.5e-12 | PASS |
| P03.fork.20C | fork at 20 C, soma 0.5 nA | 13 13 13 13 13 13 13 / 13 13 13 13 13 13 13 | 1.6e-9 | 2.7e-12 | PASS |
| P03.comp.30C | one compartment at 30 C, 0.2 nA | 0 / 0 | 4.0e-12 | 0 | PASS |
| P03.fork.30C | fork at 30 C, soma 0.5 nA | 0 0 0 1 1 1 1 / 0 0 0 1 1 1 1 | 3.1e-10 | 5.4e-13 | PASS |
| P03.comp.37C | one compartment at 37 C, 0.2 nA | 0 / 0 | 2.8e-13 | 0 | PASS |
| P03.fork.37C | fork at 37 C, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 4.6e-13 | 0 | PASS |
| P03.comp.45C | one compartment at 45 C, 0.2 nA | 0 / 0 | 1.8e-13 | 0 | PASS |
| P03.fork.45C | fork at 45 C, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 3.3e-13 | 0 | PASS |
| P04.na0.3k0 | fork, sodium 30 % and potassium 0 % blocked, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 2.3e-11 | 6.0e-14 | PASS |
| P04.na0.5k0 | fork, sodium 50 % and potassium 0 % blocked, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.9e-11 | 7.3e-14 | PASS |
| P04.na0.9k0 | fork, sodium 90 % and potassium 0 % blocked, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 7.8e-13 | 0 | PASS |
| P04.na0k0.3 | fork, sodium 0 % and potassium 30 % blocked, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 5.5e-10 | 1.9e-12 | PASS |
| P04.na0k0.7 | fork, sodium 0 % and potassium 70 % blocked, soma 0.5 nA | 9 9 9 9 9 9 9 / 9 9 9 9 9 9 9 | 4.8e-10 | 1.7e-12 | PASS |
| P04.na0.5k0.5 | fork, sodium 50 % and potassium 50 % blocked, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 2.0e-10 | 1.0e-12 | PASS |
| P04.na0.999k0.999 | fork, sodium 99.9 % and potassium 99.9 % blocked, soma 0.5 nA | 1 0 0 0 0 0 0 / 1 0 0 0 0 0 0 | 3.6e-13 | 4.1e-14 | PASS |
| P05.gna | fork, gnabar 0.3, gkbar 0.01, soma 0.3 nA | 8 8 8 8 8 8 8 / 8 8 8 8 8 8 8 | 3.3e-10 | 7.7e-13 | PASS |
| P05.leak | fork, gl 1e-5, el -70, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.0e-10 | 9.1e-13 | PASS |
| P05.rev | fork, ENa 40 mV and EK -90 mV, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 2.2e-11 | 5.3e-14 | PASS |
| P05.mixed | fork, HH soma, passive dendrites with g 5e-5 and e -80 (not at rest at the start) | 5 1 0 0 0 0 0 / 5 1 0 0 0 0 0 | 6.5e-11 | 9.7e-13 | PASS |
| P05.dense | ball and stick, gnabar 1.2 and gkbar 0.36 (ten times the defaults), soma 1 nA | 4 4 4 / 4 4 4 | 1.4e-9 | 2.0e-12 | PASS |
| P06.v-100 | fork, start at -100 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 7.0e-11 | 1.4e-13 | PASS |
| P06.v-80 | fork, start at -80 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 5.0e-11 | 9.2e-14 | PASS |
| P06.v-55 | fork, start at -55 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 8.0e-13 | 0 | PASS |
| P06.v-40 | fork, start at -40 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 7.4e-12 | 0 | PASS |
| P06.v-35 | fork, start at -35 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.3e-11 | 0 | PASS |
| P06.v0 | fork, start at 0 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.6e-10 | 0 | PASS |
| P06.v30 | fork, start at 30 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 4.3e-11 | 0 | PASS |
| P07.dt0.001 | fork, dt = 0.001 ms, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 9.3e-13 | 3.6e-15 | PASS |
| P07.dt0.03 | fork, dt = 0.03 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 4.9e-10 | 1.7e-12 | PASS |
| P07.dt0.07 | fork, dt = 0.07 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 9.5e-10 | 3.6e-12 | PASS |
| P07.dt0.2 | fork, dt = 0.2 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.8e-9 | 1.2e-11 | PASS |
| P07.dt0.5 | fork, dt = 0.5 ms, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 1.9e-9 | 2.4e-11 | PASS |
| P07.dt1 | fork, dt = 1 ms, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 7.2e-9 | 2.1e-10 | PASS |
| P07.dt2 | fork, dt = 2 ms, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 4.8e-10 | 6.2e-11 | PASS |
| P07.dt5 | fork, dt = 5 ms, soma 0.3 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 3.3e-11 | 0 | PASS |
| P08.n1 | fork, 1 compartment per section | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.7e-10 | 1.0e-12 | PASS |
| P08.n2 | fork, 2 compartments per section (even) | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.7e-10 | 1.3e-12 | PASS |
| P08.n4 | fork, 4 compartments per section (even), current on a branch | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 2.2e-10 | 8.4e-13 | PASS |
| P08.n101 | fork, 101 compartments per section | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 4.2e-10 | 1.4e-12 | PASS |
| P08.ml10 | fork, compartments no longer than 10 um | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 1.3e-12 | PASS |
| P08.dl0.02 | fork, d_lambda 0.02 | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 1.3e-12 | PASS |
| P08.dl0.5f1000 | fork, d_lambda 0.5 at 1000 Hz | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 1.3e-12 | PASS |
| P08.cyl2 | unbranched cylinder as the root, 2 compartments, HH | 1 1 / 1 1 | 8.4e-11 | 3.3e-13 | PASS |
| P08.cyl200 | unbranched tapering cable as the root (3 um to 0.2 um over 2 mm), 200 compartments, HH | 4 4 4 / 4 4 4 | 5.9e-10 | 2.5e-12 | PASS |
| P09.100nA | one compartment, 100 nA for 5 ms (voltage far outside the normal range) | 1 / 1 | 1.3e-9 | 0 | PASS |
| P09.-100nA | one compartment, -100 nA for 5 ms | 0 / 0 | 1.7e-8 | 0 | PASS |
| P09.1e4nA | one compartment, 10,000 nA for 5 ms | 1 / 1 | 9.8e-6 | 0 | PASS |
| P09.-1e4nA | one compartment, -10,000 nA for 5 ms | 0 / 0 | 2.4e-4 | 0 | PASS |
| P09.1e7nA | one compartment, 10,000,000 nA for 5 ms | 1 / 1 | 12.6 | 0 | **FAIL** |
| P09.-1e7nA | one compartment, -10,000,000 nA for 5 ms | 0 / 0 | 285 | 0 | **FAIL** |
| P09.fork30nA | fork, 30 nA at a branch tip for 50 ms | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.9e-8 | 3.8e-13 | PASS |
| P10.Ra0.01 | fork, Ra = 0.01 ohm cm | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.2e-8 | 5.9e-11 | PASS |
| P10.Ra1e5 | fork, Ra = 100,000 ohm cm | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 4.8e-10 | 1.5e-12 | PASS |
| P10.cm0.01 | fork, cm = 0.01 uF/cm2 | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 1.1e-9 | 2.2e-12 | PASS |
| P10.cm100 | fork, cm = 100 uF/cm2, soma 5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.1e-13 | 0 | PASS |
| P10.60C | fork at 60 C, soma 2 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 2.2e-12 | 0 | PASS |
| P10.100C | fork at 100 C, soma 2 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 2.2e-12 | 0 | PASS |
| P10.dt50 | fork, dt = 50 ms (two steps), soma 0.3 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 6.3e-11 | 0 | PASS |
| P10.dt1e-4 | fork, dt = 0.0001 ms, 5 nA from 0.5 to 1.5 ms, run 3 ms | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.5e-13 | 2.2e-16 | PASS |
| P10.v100 | fork, start at +100 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.0e-9 | 0 | PASS |
| P10.v-200 | fork, start at -200 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.2e-10 | 3.1e-13 | PASS |
| L01 | one compartment, 0.2 nA held on, 5000 ms (200,000 steps) | 399 / 399 | 2.5e-8 | 1.4e-10 | PASS |
| L02 | one compartment at 20 C, 0.3 nA held on, 3000 ms | 891 / 891 | 4.1e-8 | 1.7e-10 | PASS |
| L03 | fork, soma 1 nA held on, 2000 ms | 204 204 204 204 204 204 204 / 204 204 204 204 204 204 204 | 1.1e-8 | 4.3e-11 | PASS |
| L04 | fork, HH soma and passive dendrites, branch tip 0.4 nA held on, 2000 ms | 141 141 141 141 140 1 1 / 141 141 141 141 140 1 1 | 4.6e-9 | 4.4e-11 | PASS |
| L05 | real cell cnic_001 (319 compartments), soma 1.5 nA held on, 1000 ms | 86 86 86 86 86 86 .. (13 sites, 86 to 86) / 86 86 86 86 86 86 .. (13 sites, 86 to 86) | 5.0e-9 | 2.3e-11 | PASS |
| L06 | real cell cnic_001 at 16.3 C, soma 1.5 nA held on, 500 ms | 102 102 102 102 102 102 .. (13 sites, 102 to 102) / 102 102 102 102 102 102 .. (13 sites, 102 to 102) | 7.2e-9 | 2.1e-11 | PASS |
| L07 | real cell c91662 (1,108 compartments), soma 3 nA held on, 500 ms | 3 49 49 49 49 49 .. (13 sites, 3 to 49) / 3 49 49 49 49 49 .. (13 sites, 3 to 49) | 6.3e-9 | 2.5e-11 | PASS |
| L08 | real cell c91662, HH soma and axon only, soma 3 nA held on, Ra 150, cm 0.9, 20 C, 300 ms | 1 0 0 0 0 0 .. (13 sites, 0 to 1) / 1 0 0 0 0 0 .. (13 sites, 0 to 1) | 5.7e-11 | 7.8e-14 | PASS |
| L09 | real cell MA349-dSAC (4,974 compartments), soma 1.5 nA held on, 300 ms | 26 25 25 25 25 25 .. (13 sites, 25 to 26) / 26 25 25 25 25 25 .. (13 sites, 25 to 26) | 1.4e-9 | 5.9e-12 | PASS |
| L10 | real cell MA349-dSAC, 1 compartment per section, dt 0.1, soma 1.5 nA, 300 ms | 25 24 24 25 25 25 .. (13 sites, 24 to 25) / 25 24 24 25 25 25 .. (13 sites, 24 to 25) | 4.4e-9 | 2.5e-11 | PASS |
| S01 | star: eight dendrites of different radius on a one-sample soma | 1 1 1 1 1 1 .. (9 sites, 1 to 1) / 1 1 1 1 1 1 .. (9 sites, 1 to 1) | 3.4e-11 | 1.0e-13 | PASS |
| S02 | binary tree five levels deep (31 dendritic sections) | 4 4 4 4 4 4 .. (32 sites, 4 to 4) / 4 4 4 4 4 4 .. (32 sites, 4 to 4) | 2.4e-10 | 9.4e-13 | PASS |
| S03 | one unbranched run whose type changes 3, 4, 3, 2 (four sections in a row) | 4 4 4 4 4 / 4 4 4 4 4 | 3.0e-10 | 1.4e-12 | PASS |
| S04 | dendrite with radii 0.005, 0 and -1 um (all raised to 0.01) and one of 0.0100001 | 5 5 / 5 5 | 2.4e-10 | 1.3e-12 | PASS |
| S05 | soma of radius 100 um with a 0.1 um wide dendrite 2 mm long and a 20 um wide one | 4 4 4 / 4 4 4 | 2.4e-10 | 1.2e-12 | PASS |
| S06 | a sample repeated at the same place with the same radius, mid-dendrite | 4 4 / 4 4 | 2.9e-10 | 1.4e-12 | PASS |
| S07 | a sample repeated at the same place with a different radius (a step in diameter), mid-dendrite | 4 4 / 4 4 | 2.5e-10 | 1.2e-12 | PASS |
| S08 | a branch whose first sample sits on the branch point but has its own, smaller radius | 4 4 4 4 / 4 4 4 4 | 3.0e-10 | 1.3e-12 | PASS |
| S09a | a section only 0.0001 um long (type change) between two long ones | 4 4 4 4 / 4 4 4 4 | 1.6e-9 | 6.8e-12 | PASS |
| S09b | a section only 1e-7 um long and 20 um wide (type change) between two long ones | 1 1 1 1 / 1 1 1 1 | 1.9e-5 | 6.9e-8 | PASS |
| S09c | two branches each only 2e-9 um long and 50 um wide on the end of a trunk, each carrying a long dendrite | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 1.1e-5 | 0 | PASS |
| S09d | two branches each only 2e-9 um long and 2000 um wide on the end of a trunk, each carrying a long dendrite (a shape with no physical meaning) | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 8.4e-6 | 0 | PASS |
| S10 | the first dendrite sample on the soma is itself a branch point (two children) | 4 4 4 4 / 4 4 4 4 | 3.4e-10 | 1.6e-12 | PASS |
| S11 | a dendrite that is one lone sample on the soma | 4 4 4 / 4 4 4 | 2.5e-10 | 1.1e-12 | PASS |
| S12 | soma given as a chain of 2 samples; one dendrite on each | 4 4 4 / 4 4 4 | 3.3e-10 | 1.6e-12 | PASS |
| S13 | soma given as a chain of 5 samples of varying radius; dendrites on the first, the middle and the last | 3 3 3 3 / 3 3 3 3 | 3.1e-10 | 1.5e-12 | PASS |
| S14 | three-sample soma in the NeuroMorpho form, three neurites on the root | 4 4 4 4 / 4 4 4 4 | 3.1e-10 | 1.4e-12 | PASS |
| S15 | three-sample soma whose two side samples have a smaller radius than the root | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma is a branched set of 3 samples, which is not supported (three soma samples that do not meet NeuroMorpho's sphere convention: equal radii, about one diameter long, no branches on the side samples) |
| S16 | three-sample soma with a dendrite hanging from a side sample | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma is a branched set of 3 samples, which is not supported (three soma samples that do not meet NeuroMorpho's sphere convention: equal radii, about one diameter long, no branches on the side samples) |
| S17 | three-sample soma whose side samples are two radii away (soma length is twice its diameter) | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma is a branched set of 3 samples, which is not supported (three soma samples that do not meet NeuroMorpho's sphere convention: equal radii, about one diameter long, no branches on the side samples) |
| S18 | the fork cell with its samples listed breadth-first (same shape as the fork, different line order) | 4 4 4 4 / 4 4 4 4 | 2.6e-10 | 1.2e-12 | PASS |
| S18b | binary tree three levels deep with its samples listed breadth-first | 4 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 4 | 2.3e-10 | 1.0e-12 | PASS |
| S19 | the fork cell with its lines shuffled (ids kept, parents still have smaller ids) | n/a | n/a | n/a | NOT GIVEN TO NEURON: could crash it: sample 8: parent 3 comes later in the file; sample 4: parent 3 comes later in the file |
| S20 | a dendrite with a stretch marked type 1 (soma) in the middle, and stretches of type 0, 5 and 7 | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 3.2e-11 | 9.6e-14 | PASS |
| S21 | five branches on one branch point | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.4e-10 | 1.1e-12 | PASS |
| S22 | file with Windows line ends, tabs, blank lines, a comment in the middle, numbers like 1e1 and +5.0 | 4 4 / 4 4 | 2.7e-10 | 1.3e-12 | PASS |
| S23 | file with a second tree that is not connected to the soma | n/a | n/a | n/a | NOT GIVEN TO NEURON: could crash it: 2 roots (parent -1), not exactly one |
| S24 | coordinates far from the origin with more digits than single precision holds | 4 4 4 4 / 4 4 4 4 | 2.3e-10 | 1.0e-12 | PASS |
| S25 | dendrite of 400 samples 0.05 um apart (many tiny pieces) with a radius that wobbles | 4 4 / 4 4 | 1.8e-10 | 9.8e-13 | PASS |
| S26 | soma given as a chain of 2 samples that are 0.001 um apart (a soma with almost no length) | 5 5 / 5 5 | 1.7e-8 | 7.8e-11 | PASS |
| S27 | one-sample soma of radius 0.05 um with a 5 um wide dendrite | 5 5 / 5 5 | 1.4e-10 | 9.9e-13 | PASS |
| S28 | one-sample soma away from the origin with the numbers of the real cell MA349-dSAC (x 19.8, radius 6.7964) and one dendrite | 4 4 / 4 4 | 2.0e-10 | 1.0e-12 | PASS |
| S29 | three-sample NeuroMorpho soma 5 mm from the origin (x 5000.3, radius 5.1234) and one dendrite | 4 4 / 4 4 | 1.8e-10 | 9.4e-13 | PASS |
| S29b | one-sample soma 8.6 mm from the origin (x 8585.12, radius 3.0268) and one dendrite | 4 4 / 4 4 | 1.7e-10 | 9.0e-13 | PASS |
| S30.0 | random tree 1 (21 samples), Ra 250, cm 1.5, 22 C | 1 1 1 1 / 1 1 1 1 | 1.9e-11 | 3.2e-14 | PASS |
| S30.1 | random tree 2 (57 samples), Ra 35.4, cm 0.7, 6.3 C | 6 6 6 6 6 / 6 6 6 6 6 | 2.5e-10 | 1.2e-12 | PASS |
| S30.2 | random tree 3 (28 samples), Ra 100, cm 1, 12 C | 9 9 9 9 / 9 9 9 9 | 4.4e-10 | 1.7e-12 | PASS |
| S30.3 | random tree 4 (58 samples), Ra 100, cm 0.7, 30 C | 1 2 2 2 2 2 / 1 2 2 2 2 2 | 2.3e-10 | 3.6e-13 | PASS |
| S30.4 | random tree 5 (9 samples), Ra 35.4, cm 0.7, 12 C | 12 12 / 12 12 | 1.1e-9 | 2.0e-12 | PASS |
| S30.5 | random tree 6 (25 samples), Ra 100, cm 1.5, 22 C | 1 1 3 2 2 / 1 1 3 2 2 | 8.9e-11 | 4.3e-13 | PASS |
| S30.6 | random tree 7 (33 samples), Ra 100, cm 0.7, 30 C | 1 1 1 1 / 1 1 1 1 | 6.3e-11 | 3.7e-14 | PASS |
| S30.7 | random tree 8 (85 samples), Ra 250, cm 0.7, 6.3 C | 1 1 1 1 1 1 / 1 1 1 1 1 1 | 3.2e-11 | 1.3e-13 | PASS |
| S30.8 | random tree 9 (105 samples), Ra 250, cm 1.5, 22 C | 1 1 1 2 1 1 .. (13 sites, 1 to 2) / 1 1 1 2 1 1 .. (13 sites, 1 to 2) | 1.3e-10 | 4.2e-13 | PASS |
| S30.9 | random tree 10 (112 samples), Ra 150, cm 1, 12 C | 9 9 9 9 9 9 .. (14 sites, 9 to 9) / 9 9 9 9 9 9 .. (14 sites, 9 to 9) | 5.0e-10 | 1.7e-12 | PASS |
| S30.10 | random tree 11 (73 samples), Ra 100, cm 1.5, 30 C | 1 1 1 1 0 0 0 / 1 1 1 1 0 0 0 | 3.2e-11 | 1.0e-13 | PASS |
| S30.11 | random tree 12 (27 samples), Ra 250, cm 1.5, 30 C | 1 1 1 1 1 / 1 1 1 1 1 | 1.7e-11 | 3.0e-14 | PASS |
| F (40 runs) | sweep: 40 random cells (random trees of 20 to 120 samples) with random membrane (HH everywhere, HH soma and axon only, altered densities, or mixed), Ra 30 to 300, cm 0.5 to 2, 0 to 30 C, dt 0.01 to 0.1, start voltage -75 to -55, random compartment rule, one to three currents at random places and times, some with channels partly blocked | 1013 / 1013 in total | worst 5.0e-7; worst among passes 5.0e-7 | worst 1.4e-9 | PASS (all 40) |
| X01 | the root is a dendrite sample (no soma) | n/a | n/a | n/a | REFUSED (this simulator): SWC: the root is not a soma sample (type 1). Cells without a soma are not supported. |
| X02 | branched soma: four soma samples, root with three soma children | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma is a branched set of 4 samples, which is not supported |
| X03 | soma of five samples in a line with the root in the middle | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma is a branched set of 5 samples, which is not supported |
| X04 | a sample names a parent that is not in the file | n/a | n/a | n/a | REFUSED (this simulator): SWC: sample 3 names a parent (9) that is not in the file |
| X05 | two soma samples at the same position | n/a | n/a | n/a | REFUSED (this simulator): SWC: the soma samples all sit at one position |
| X06 | root written with parent 0 instead of -1 | n/a | n/a | n/a | REFUSED (this simulator): SWC: sample 1 names a parent (0) that is not in the file |
| K1.below | knife edge, one compartment: soma current 0.028305298456540066 nA, the lower of the two neighbouring numbers between which this simulator starts to fire | 0 / 1 | 0.289 | n/a | **FAIL** |
| K1.above | knife edge, one compartment: soma current 0.02830529845654007 nA, the upper of the two neighbouring numbers between which this simulator starts to fire | 1 / 1 | 0.274 | 0.0567 | **FAIL** |
| K1.above+10^12 | the same, current 1 part in 10^12 above the edge (0.028305298456568376 nA) | 1 / 1 | 0.172 | 0.00552 | **FAIL** |
| K1.above+10^9 | the same, current 1 part in 10^9 above the edge (0.02830529848484537 nA) | 1 / 1 | 0.00114 | 1.3e-5 | **FAIL** |
| K1.above+10^6 | the same, current 1 part in 10^6 above the edge (0.028305326761838525 nA) | 1 / 1 | 1.9e-6 | 1.3e-8 | PASS |
| K2.below | knife edge, ball and stick: soma current 0.08289877583782027 nA, the lower of the two neighbouring numbers between which this simulator starts to fire | 0 1 1 / 1 1 1 | 0.0184 | n/a | **FAIL** |
| K2.above | knife edge, ball and stick: soma current 0.08289877583782028 nA, the upper of the two neighbouring numbers between which this simulator starts to fire | 1 1 1 / 1 1 1 | 0.0174 | 0.00128 | **FAIL** |
| K2.above+10^12 | the same, current 1 part in 10^12 above the edge (0.08289877583790319 nA) | 1 1 1 / 1 1 1 | 0.0186 | 3.5e-4 | **FAIL** |
| K2.above+10^9 | the same, current 1 part in 10^9 above the edge (0.08289877592071906 nA) | 1 1 1 / 1 1 1 | 0.00122 | 5.2e-6 | **FAIL** |
| K2.above+10^6 | the same, current 1 part in 10^6 above the edge (0.08289885873659611 nA) | 1 1 1 / 1 1 1 | 1.7e-6 | 5.9e-9 | PASS |
| K3.below | knife edge, fork at 16.3 C: soma current 0.14685545176207246 nA, the lower of the two neighbouring numbers between which this simulator starts to fire | 0 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.0e-7 | n/a | **FAIL** |
| K3.above | knife edge, fork at 16.3 C: soma current 0.1468554517620725 nA, the upper of the two neighbouring numbers between which this simulator starts to fire | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.1e-7 | 4.9e-8 | PASS |
| K3.above+10^12 | the same, current 1 part in 10^12 above the edge (0.14685545176221934 nA) | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.1e-7 | 5.2e-8 | PASS |
| K3.above+10^9 | the same, current 1 part in 10^9 above the edge (0.14685545190892796 nA) | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 9.9e-8 | 4.7e-8 | PASS |
| K3.above+10^6 | the same, current 1 part in 10^6 above the edge (0.14685559861752423 nA) | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 9.9e-8 | 5.2e-10 | PASS |
| K4.below | edge of the spike count, not of firing: ball and stick with a passive dendrite, Ra = 147.6296839758831 ohm cm, at which the spike's peak 0.3 along the dendrite is just above -20 mV in this simulator | 4 1 / 4 1 | 9.5e-11 | 1.3e-12 | PASS |
| K4.above | the same with Ra = 147.62968397588313 ohm cm (the next number up), at which that peak is just below -20 mV in this simulator | 4 0 / 4 0 | 9.4e-11 | 9.1e-13 | PASS |
| Z01 | fork at 20 C, soma 1.4 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 3.1e+1 mV away) | 2 26 44 45 45 45 45 / 2 20 42 41 41 41 41 | 108 | n/a | **FAIL** |
| Z02 | ball and stick at 20 C, soma 1.3 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.9e+1 mV away) | 2 62 62 / 2 65 65 | 106 | n/a | **FAIL** |
| Z03 | fork at 18 C, soma 1.6 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.8e+1 mV away) | 2 35 40 40 40 40 40 / 2 34 41 41 41 41 41 | 108 | n/a | **FAIL** |
| Z04 | fork at 20 C, soma 1.3 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.8e+1 mV away) | 2 44 64 64 64 64 64 / 2 46 66 67 67 67 67 | 107 | n/a | **FAIL** |
| Z05 | ball and stick at 20 C, soma 1.4 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.7e+1 mV away) | 2 45 45 / 2 43 42 | 102 | n/a | **FAIL** |
| Z06 | ball and stick at 16.3 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 7.9e-2 mV away) | 2 39 39 / 2 39 39 | 15.5 | 0.0316 | **FAIL** |
| Z07 | ball and stick at 18 C, soma 1.5 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 7.5e-2 mV away) | 2 58 58 / 2 58 58 | 0.95 | 0.00212 | **FAIL** |
| Z08 | ball and stick at 16.3 C, soma 1 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 72 71 71 / 72 71 71 | 5.1e-9 | 1.0e-11 | PASS |
| Z09 | ball and stick at 16.3 C, soma 1.1 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 73 73 73 / 73 73 73 | 5.2e-9 | 1.1e-11 | PASS |
| Z10 | fork at 22 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 1 1 2 2 2 2 2 / 1 1 2 2 2 2 2 | 1.0e-10 | 1.8e-13 | PASS |
| Z11 | fork at 22 C, soma 1.8 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 1 1 2 2 2 2 2 / 1 1 2 2 2 2 2 | 2.7e-10 | 4.8e-13 | PASS |
| Z01.nudged | Z01 again with both simulators started 1e-9 mV higher (-64.999999999 mV) | 2 23 43 43 43 43 43 / 2 22 43 43 43 43 43 | 105 | n/a | **FAIL** |
| Z02.nudged | Z02 again with both simulators started 1e-9 mV higher (-64.999999999 mV) | 2 57 57 / 2 65 65 | 105 | n/a | **FAIL** |
| Z20.dt0.0125 | the most sensitive setting (fork, 20 C, 1.4 nA) at dt 0.0125 | 2 35 66 66 66 66 66 / 2 35 66 66 66 66 66 | 1.7e-8 | 2.8e-11 | PASS |
| Z20.dt0.00625 | the most sensitive setting (fork, 20 C, 1.4 nA) at dt 0.00625 | 2 60 64 64 64 64 64 / 2 60 64 64 64 64 64 | 0.728 | 0.00375 | **FAIL** |
| Z21.100ms | the most sensitive setting (fork, 20 C, 1.4 nA) with the validation's own timing: current 10 to 60 ms, run 100 ms | 2 4 8 8 8 8 8 / 2 4 8 8 8 8 8 | 8.9e-6 | 1.8e-8 | PASS |
| Z30 | real cell c91662 at 19 C, soma 2 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.1e+2 mV away) | 2 73 73 73 73 73 .. (13 sites, 2 to 73) / 2 72 72 73 72 73 .. (13 sites, 2 to 73) | 111 | n/a | **FAIL** |
| Z31 | real cell c91662 at 20 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.0e+0 mV away) | 2 74 74 75 74 75 .. (13 sites, 2 to 75) / 2 74 74 74 74 75 .. (13 sites, 2 to 75) | 25.7 | n/a | **FAIL** |
| Z32 | real cell cnic_001 at 23 C, soma 2 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 4.5e+1 mV away) | 1 95 95 1 1 4 .. (13 sites, 1 to 95) / 1 95 95 1 1 4 .. (13 sites, 1 to 95) | 59.4 | n/a | **FAIL** |
| Z33 | real cell c91662 at 19 C, soma 1.5 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 70 69 69 69 69 69 .. (13 sites, 69 to 70) / 70 69 69 69 69 69 .. (13 sites, 69 to 70) | 8.0e-9 | 1.4e-11 | PASS |

Tally: 362 PASS, 24 FAIL, 9 REFUSED (this simulator), 2 NOT GIVEN TO NEURON (of 397 runs).
Worst among the passing runs: max |ΔV| 2.4e-4 mV (P09.-1e4nA), max |Δt_spike| 6.9e-8 ms (S09b).
Geometry given to NEURON (all runs): largest relative difference in a compartment's area 8.8e-14 (P08.cyl200), in an axial resistance 6.1e-13 (L05); sections where NEURON's own d_lambda rule gives another count: 0.
