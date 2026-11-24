# Independent review: trying to break the NEURON comparison

Reviewer: a fresh-context agent, 22 to 23 November 2026. Nothing outside `review/` was changed. No
threshold was changed. Every number below comes from one full run of `./review/run.sh` (55 s), made
under the crash guard described in "Safety" below.

## The short answer

**The claim breaks.** Given the same compartments, the same time step and NEURON's tables off, this
simulator and NEURON 9.0.2 disagree by far more than the Tight threshold (0.001 mV, equal spike
counts, 0.001 ms) in four kinds of case. Only the first is a real difference in how the two programs
work. The others are rounding blown up by the cell, or nonsense input:

1. **A current that switches on or off exactly at the middle of a time step** (for example, on from
   10.0125 ms at dt = 0.025 ms): up to **24 mV** and a whole time step in spike time. 77 of the 115 runs
   with an edge on a step middle failed. The two programs compute "the middle of the step" differently and land on
   opposite sides of the tie. This is the only one of the four that is a real difference in method.
2. **Settings where the cell magnifies rounding**: up to **111 mV**, and spike counts that differ
   (73 against 72 at one site of the real cell c91662, 19 °C, 2 nA held on, 300 ms). These settings
   are inside the ranges the page offers. NEURON started 1e-9 mV higher differs from itself just as
   much, so neither program is wrong. Tight agreement is simply impossible there.
3. **Currents tuned to the firing threshold** (to the last binary digit): spike counts differ (0
   against 1) and voltages differ by up to 0.29 mV.
4. **Voltages tens of thousands of mV away from rest** (−100 nA or more into a 20 µm compartment): this
   simulator's voltage becomes NaN (not a number) and stays NaN; NEURON's does not. **The project's
   own judge would score this case PASS.**

Separately, **this simulator's SWC reader disagrees with NEURON's own importer (Import3D)** on 13 of
the 44 well-formed files I gave both. Membrane area differs by up to 31 %, and voltage by up to
109 mV. Causes: points repeated at one place with a different radius, three-sample somas that NEURON
does not treat as spheres, somas drawn as a chain of samples, soma-type stretches inside a dendrite,
files not written depth-first, and somas far from the origin.

**NEURON crashed** (segfault, not an error message) on one file this simulator reads without
complaint. See "Crashes" below.

Everything else agreed, to the margins the validation reports. That is 286 same-compartment runs:
long runs (up to 5,000 ms and 399 spikes), long trains on the three real cells (up to 102 spikes per
site), extreme Ra, cm, temperature, dt and starting voltage, partial blocks, several overlapping
currents, random trees, and 40 fully random cells. Among normal shapes the worst was 5.0 × 10^−7 mV
(the random-cell sweep). The worst over all passing runs was 1.9 × 10^−5 mV and 6.9 × 10^−8 ms, on a
section 10^−7 µm long and 20 µm wide.

## Safety: what changed halfway through, and why

During my first, unguarded runs NEURON segfaulted 7 times (00:50 to 01:03 on 22 November). Each
crash put a "Python quit unexpectedly" window on the user's screen. All the crashes came from my
Import3D cases, not from the same-compartment runs. I was stopped, and the review was finished under
these rules:

- **Screen first** (`review/screen.js`, plain Node, no NEURON). Before any case reaches NEURON, its SWC
  text must pass all of the following. Ids unique. Every parent earlier in the file and smaller than
  its child. Exactly one root, of type 1. No radius ≤ 0 after the 0.01 µm repair. No zero-length
  section. The file loads under `sim/swc.js` with no refusal. Cases that fail are listed in
  `review/out/screen.json` and are **not given to NEURON: could crash it**.
- **Crash guard** (`review/guard.py`). Every NEURON process runs under it, and so does each of the
  importer's per-case processes. Before and after each one it counts `Python-*.ips` in
  `~/Library/Logs/DiagnosticReports` and its `Retired` folder (read only). If that count rises, or the
  process exits with a negative code, the guard writes `review/out/ABORTED.txt` and nothing more
  runs in NEURON.
- The final run: three guarded NEURON steps, all exit code 0, crash reports 7 before and 7 after each
  (`review/out/guard_log.json`).

Not given to NEURON (could crash it):

| Case | Reason (from the screen) |
|---|---|
| S19 | the fork with its lines shuffled: parents come later in the file than their children (sample 4 and sample 8, parent 3) |
| S23 | two roots: a second tree not joined to the soma |
| X01 | the root is of type 3, not 1; this simulator refuses it too |
| X02 | branched soma; this simulator refuses it |
| X03 | soma of five samples with the root in the middle (branched); this simulator refuses it |
| X04 | sample 3 names parent 9, which is not in the file; this simulator refuses it |
| X05 | two soma samples at the same position (a zero-length section); this simulator refuses it |
| X06 | no root: the root is written with parent 0 instead of −1; this simulator refuses it |

## How to rerun

```
./review/run.sh
```

It deletes and rewrites `review/out/`. It uses only `review/*`, `sim/`, `cells/` and `.venv/`. It
screens, guards and stops as above. If the guard stops it, it still prints what was compared and
exits with code 99. The files in `review/scratch/` are my first explorations, run with this
simulator alone; the rerun command does not use them.

What each script does: `scan.js` finds threshold-edge currents and sensitive settings (this
simulator alone). `cases.js` lists every case. `run_js.js` runs them here and exports them for
NEURON. `screen.js` is the screen. `neuron_run.py` is a copy of `validation/neuron_ref.py` that
accepts several electrodes and records errors. `import3d_cases.py` hands the SWC text to NEURON's
importer. `compare.js` and `compare_import3d.js` apply the plan's Tight measures; `lib.js` copies the
measures and the thresholds unchanged. `diag.js` and `diag_accuracy.py` are the diagnoses.

## What I tried

397 cases in all. In every case both programs are given the same compartments, as in the
validation, unless the group says "Import3D".

- **T: stimulus timing (186 runs).** Current from t = 0, from before t = 0, edges exactly on a step
  middle, edges off the grid, pulses shorter than a step, zero length, a length of 10^9 ms, two
  overlapping currents in one place, opposite currents in two places, a 20-pulse train, a negative
  current. Plus four random sweeps with onsets exactly on step middles (dt = 0.01, 0.025, 0.05,
  0.1), one with onsets on step boundaries at dt = 0.03, and one with onsets and lengths drawn to six
  decimals.
- **P: parameters (72 runs).** Ra from 0.01 to 100,000 Ω·cm; cm from 0.01 to 100 µF/cm²; −10 °C to
  100 °C; partial and combined channel blocks; altered densities, leak and reversal potentials;
  mixed hh/pas with passive dendrites out of rest at the start; starting voltages from −200 to
  +100 mV; dt from 0.0001 to 50 ms; fixed odd and even compartment counts (1, 2, 4, 101), the
  maximum-length rule, d_lambda 0.02 and 0.5 at 1 kHz; a root cable of 2 and 200 compartments;
  currents from 30 nA to ±10^7 nA.
- **L: long runs (10 runs).** Up to 5,000 ms (200,000 steps), 2,000 ms on the fork, 1,000 ms on cnic_001
  (86 spikes at each of 13 sites), 500 ms on c91662, 300 ms on MA349-dSAC (4,974 compartments), and
  one compartment per section at dt = 0.1.
- **S: shapes and SWC files (46 files, plus the 6 X files below).** Each was run with the same compartments *and*, where it
  passed the screen, read by NEURON's own importer ("Import3D" table). The files: a star of eight
  dendrites; a binary tree 5 deep; type changes along one run; radii of 0.005, 0, −1 and 0.0100001;
  a 100 µm soma with 0.1 µm and 20 µm dendrites; repeated points with the same and with a different
  radius; a branch whose first sample sits on the branch point; sections 10^−4, 10^−7 and 2 × 10^−9 µm
  long; a first dendrite sample that is a branch point; a lone sample on the soma; chain somas of
  2 and 5 samples; NeuroMorpho three-sample somas, including ones NEURON does not accept as spheres;
  breadth-first and shuffled files; type 0, 5, 7 and a type-1 stretch inside a dendrite; five
  branches at one point; CRLF, tabs, comments, `1e1` and `+310.0`; a second tree; coordinates near
  123,456 µm; 400 samples 0.05 µm apart; a soma 0.001 µm long; a soma of radius 0.05 µm; somas 5 and
  8.6 mm from the origin; 12 random trees with random Ra, cm and temperature.
- **F: 40 random cells.** Random trees, membranes, Ra, cm, temperature, dt, starting voltage,
  compartment rule, blocks, and one to three currents at random places and times.
- **K: threshold edges (17 runs).** The current at which a cell starts to fire, found by bisection to
  the last binary digit (one compartment; ball and stick; fork at 16.3 °C), with the two neighbouring
  numbers and points 10^−12, 10^−9 and 10^−6 above. Also the Ra at which a spike's peak 0.3 along a
  passive dendrite is exactly −20 mV, the edge of the spike *count*.
- **Z: sensitive settings (20 runs).** Found by running each setting twice in this simulator, the
  second time started 1e-9 mV higher, and keeping those where the two runs end up more than
  0.001 mV apart. Calm neighbours are included for contrast, as are two pairs started 1e-9 mV higher
  in both programs. Three of these settings are on the real cells, inside the page's ranges.
- **X: files that should be refused (6).** None was given to NEURON in the final run (see above).

## Results: same compartments in both programs (Tight threshold)

"Spikes per site" lists the counts at each recorded site, this simulator / NEURON. A sweep is folded
into one row. Its row gives the worst case of the sweep and the worst case among those that passed.

| Case | What | Spikes per site (this / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict (Tight) |
|---|---|---|---|---|---|
| T01 | one compartment, current on from t = 0 | 4 / 4 | 1.8e-10 | 1.7e-12 | PASS |
| T02 | one compartment, dt 0.025, current 10.0125 to 60.0125 ms (both edges exactly on a step middle) | 4 / 4 | 7.22 | 0.025 | **FAIL** |
| T03 | one compartment, dt 0.025, current from 0.1125 ms (a step middle) for 20 ms | 2 / 2 | 7.22 | 0.025 | **FAIL** |
| T04 | one compartment, dt 0.1, current 0.45 to 1.45 ms, 0.5 nA (edges on step middles) | 1 / 1 | 24.3 | 0.0999 | **FAIL** |
| T05 | one compartment, dt 0.1, current 0.25 to 0.75 ms, 1 nA (edges on step middles) | 1 / 1 | 8.4e-11 | 1.2e-13 | PASS |
| T06 | ball and stick, dt 0.05, current 2.375 to 12.375 ms at the soma (edges on step middles) | 1 1 1 / 1 1 1 | 14.1 | 0.05 | **FAIL** |
| T07 | one compartment, current 10.01 ms for 33.333 ms (off the grid, not on a step middle) | 3 / 3 | 1.4e-10 | 1.2e-12 | PASS |
| T08 | one compartment, current 10 ms for 0.01 ms (shorter than a step, holds no step middle) | 0 / 0 | 1.4e-14 | 0 | PASS |
| T09 | one compartment, current 10.012 ms for 0.001 ms (holds one step middle) | 1 / 1 | 1.1e-11 | 3.4e-14 | PASS |
| T10 | one compartment, current from -5 ms (before the start) for 20 ms | 2 / 2 | 6.8e-11 | 6.4e-13 | PASS |
| T11 | one compartment, current with length 1e9 ms, run 300 ms | 24 / 24 | 1.5e-9 | 1.4e-10 | PASS |
| T12 | one compartment, two overlapping currents at the same place (10-40 ms 0.1 nA, 20-50 ms 0.15 nA) | 4 / 4 | 1.5e-10 | 1.7e-12 | PASS |
| T13 | fork, two overlapping currents of opposite sign at the soma and a branch tip | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 3.1e-10 | 7.6e-12 | PASS |
| T14 | ball and stick, a train of 20 pulses (2 ms on, 3 ms off), 1 nA at the soma | 10 10 10 / 10 10 10 | 1.8e-11 | 1.4e-11 | PASS |
| T15 | one compartment, -0.3 nA for 20 ms (spike on release) | 1 / 1 | 1.3e-10 | 4.2e-13 | PASS |
| T16 | one compartment, current of zero length | 0 / 0 | 0 | 0 | PASS |
| T20 (40 runs) | sweep: passive compartment, dt 0.025, 0.1 nA for 1 ms starting exactly on a step middle (40 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 0.198; worst among passes 4.3e-14 | worst 0 | **29 of 40 FAIL** |
| T21 (30 runs) | sweep: passive compartment, dt 0.1, 0.1 nA for 1 ms starting exactly on a step middle (30 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 0.788; worst among passes 1.1e-13 | worst 0 | **13 of 30 FAIL** |
| T22 (20 runs) | sweep: passive compartment, dt 0.05, 0.1 nA for 1 ms starting exactly on a step middle (20 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 0.396; worst among passes 1.3e-13 | worst 0 | **15 of 20 FAIL** |
| T23 (20 runs) | sweep: passive compartment, dt 0.01, 0.1 nA for 1 ms starting exactly on a step middle (20 onsets picked at random from 0 to 50 ms) | 0 / 0 in total | worst 0.0795; worst among passes 1.4e-14 | worst 0 | **16 of 20 FAIL** |
| T24 (20 runs) | sweep: passive compartment, dt 0.03, 0.1 nA for 0.9 ms starting on a step boundary (20 onsets at random) | 0 / 0 in total | worst 2.8e-14; worst among passes 2.8e-14 | worst 0 | PASS (all 20) |
| T25 (40 runs) | sweep: one HH compartment, dt 0.025, 0.2 nA with onset and length drawn at random to six decimals (40 draws) | 52 / 52 in total | worst 9.6e-11; worst among passes 9.6e-11 | worst 3.1e-12 | PASS (all 40) |
| P01.Ra5 | fork, Ra = 5 ohm cm, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 9.2e-10 | 3.1e-12 | PASS |
| P01.Ra35.4 | fork, Ra = 35.4 ohm cm, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 4.9e-10 | 2.1e-12 | PASS |
| P01.Ra500 | fork, Ra = 500 ohm cm, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.9e-10 | 2.7e-12 | PASS |
| P01.Ra2000 | fork, Ra = 2000 ohm cm, soma 0.3 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 3.6e-10 | 5.5e-12 | PASS |
| P02.cm0.3 | fork, cm = 0.3 uF/cm2, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 4.8e-10 | 3.1e-12 | PASS |
| P02.cm2 | fork, cm = 2 uF/cm2, soma 0.5 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.5e-10 | 3.6e-12 | PASS |
| P02.cm10 | fork, cm = 10 uF/cm2, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 5.7e-12 | 9.2e-13 | PASS |
| P03.comp.-10C | one compartment at -10 C, 0.2 nA | 1 / 1 | 9.0e-12 | 2.4e-13 | PASS |
| P03.fork.-10C | fork at -10 C, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 6.1e-12 | 3.4e-13 | PASS |
| P03.comp.0C | one compartment at 0 C, 0.2 nA | 3 / 3 | 9.3e-11 | 4.2e-12 | PASS |
| P03.fork.0C | fork at 0 C, soma 0.5 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 1.4e-10 | 4.4e-12 | PASS |
| P03.comp.20C | one compartment at 20 C, 0.2 nA | 13 / 13 | 7.1e-10 | 2.4e-12 | PASS |
| P03.fork.20C | fork at 20 C, soma 0.5 nA | 13 13 13 13 13 13 13 / 13 13 13 13 13 13 13 | 1.6e-9 | 2.8e-12 | PASS |
| P03.comp.30C | one compartment at 30 C, 0.2 nA | 0 / 0 | 4.0e-12 | 0 | PASS |
| P03.fork.30C | fork at 30 C, soma 0.5 nA | 0 0 0 1 1 1 1 / 0 0 0 1 1 1 1 | 3.1e-10 | 6.7e-13 | PASS |
| P03.comp.37C | one compartment at 37 C, 0.2 nA | 0 / 0 | 2.8e-13 | 0 | PASS |
| P03.fork.37C | fork at 37 C, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 4.6e-13 | 0 | PASS |
| P03.comp.45C | one compartment at 45 C, 0.2 nA | 0 / 0 | 1.8e-13 | 0 | PASS |
| P03.fork.45C | fork at 45 C, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 3.3e-13 | 0 | PASS |
| P04.na0.3k0 | fork, sodium 30 % and potassium 0 % blocked, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 2.3e-11 | 2.3e-13 | PASS |
| P04.na0.5k0 | fork, sodium 50 % and potassium 0 % blocked, soma 0.5 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.9e-11 | 2.7e-13 | PASS |
| P04.na0.9k0 | fork, sodium 90 % and potassium 0 % blocked, soma 0.5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 7.8e-13 | 0 | PASS |
| P04.na0k0.3 | fork, sodium 0 % and potassium 30 % blocked, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 5.5e-10 | 2.8e-12 | PASS |
| P04.na0k0.7 | fork, sodium 0 % and potassium 70 % blocked, soma 0.5 nA | 9 9 9 9 9 9 9 / 9 9 9 9 9 9 9 | 4.8e-10 | 1.1e-11 | PASS |
| P04.na0.5k0.5 | fork, sodium 50 % and potassium 50 % blocked, soma 0.5 nA | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 2.0e-10 | 4.2e-12 | PASS |
| P04.na0.999k0.999 | fork, sodium 99.9 % and potassium 99.9 % blocked, soma 0.5 nA | 1 0 0 0 0 0 0 / 1 0 0 0 0 0 0 | 3.6e-13 | 2.6e-13 | PASS |
| P05.gna | fork, gnabar 0.3, gkbar 0.01, soma 0.3 nA | 8 8 8 8 8 8 8 / 8 8 8 8 8 8 8 | 3.3e-10 | 1.1e-11 | PASS |
| P05.leak | fork, gl 1e-5, el -70, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.0e-10 | 4.2e-12 | PASS |
| P05.rev | fork, ENa 40 mV and EK -90 mV, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 2.2e-11 | 2.5e-13 | PASS |
| P05.mixed | fork, HH soma, passive dendrites with g 5e-5 and e -80 (not at rest at the start) | 5 1 0 0 0 0 0 / 5 1 0 0 0 0 0 | 6.5e-11 | 2.8e-12 | PASS |
| P05.dense | ball and stick, gnabar 1.2 and gkbar 0.36 (ten times the defaults), soma 1 nA | 4 4 4 / 4 4 4 | 1.4e-9 | 2.6e-12 | PASS |
| P06.v-100 | fork, start at -100 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 7.0e-11 | 2.0e-13 | PASS |
| P06.v-80 | fork, start at -80 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 5.0e-11 | 1.3e-13 | PASS |
| P06.v-55 | fork, start at -55 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 8.0e-13 | 0 | PASS |
| P06.v-40 | fork, start at -40 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 7.4e-12 | 0 | PASS |
| P06.v-35 | fork, start at -35 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.3e-11 | 0 | PASS |
| P06.v0 | fork, start at 0 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.6e-10 | 0 | PASS |
| P06.v30 | fork, start at 30 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 4.3e-11 | 0 | PASS |
| P07.dt0.001 | fork, dt = 0.001 ms, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 9.3e-13 | 4.1e-12 | PASS |
| P07.dt0.03 | fork, dt = 0.03 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 4.9e-10 | 2.5e-13 | PASS |
| P07.dt0.07 | fork, dt = 0.07 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 9.5e-10 | 6.1e-12 | PASS |
| P07.dt0.2 | fork, dt = 0.2 ms, soma 0.3 nA | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.8e-9 | 1.1e-11 | PASS |
| P07.dt0.5 | fork, dt = 0.5 ms, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 1.9e-9 | 2.4e-11 | PASS |
| P07.dt1 | fork, dt = 1 ms, soma 0.3 nA | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 7.2e-9 | 2.1e-10 | PASS |
| P07.dt2 | fork, dt = 2 ms, soma 0.3 nA | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 4.8e-10 | 6.2e-11 | PASS |
| P07.dt5 | fork, dt = 5 ms, soma 0.3 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 3.3e-11 | 0 | PASS |
| P08.n1 | fork, 1 compartment per section | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.7e-10 | 3.6e-12 | PASS |
| P08.n2 | fork, 2 compartments per section (even) | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.7e-10 | 3.5e-12 | PASS |
| P08.n4 | fork, 4 compartments per section (even), current on a branch | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 2.2e-10 | 3.6e-12 | PASS |
| P08.n101 | fork, 101 compartments per section | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 4.2e-10 | 3.4e-12 | PASS |
| P08.ml10 | fork, compartments no longer than 10 um | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 3.5e-12 | PASS |
| P08.dl0.02 | fork, d_lambda 0.02 | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 3.5e-12 | PASS |
| P08.dl0.5f1000 | fork, d_lambda 0.5 at 1000 Hz | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 3.9e-10 | 3.5e-12 | PASS |
| P08.cyl2 | unbranched cylinder as the root, 2 compartments, HH | 1 1 / 1 1 | 8.4e-11 | 7.6e-13 | PASS |
| P08.cyl200 | unbranched tapering cable as the root (3 um to 0.2 um over 2 mm), 200 compartments, HH | 4 4 4 / 4 4 4 | 5.9e-10 | 4.3e-12 | PASS |
| P09.100nA | one compartment, 100 nA for 5 ms (voltage far outside the normal range) | 1 / 1 | 1.3e-9 | 3.4e-14 | PASS |
| P09.-100nA | one compartment, -100 nA for 5 ms | 0 / 0 | NaN | 0 | **FAIL** |
| P09.1e4nA | one compartment, 10,000 nA for 5 ms | 1 / 1 | 9.8e-6 | 3.4e-14 | PASS |
| P09.-1e4nA | one compartment, -10,000 nA for 5 ms | 0 / 0 | NaN | 0 | **FAIL** |
| P09.1e7nA | one compartment, 10,000,000 nA for 5 ms | 1 / 1 | 12.6 | 3.4e-14 | **FAIL** |
| P09.-1e7nA | one compartment, -10,000,000 nA for 5 ms | 0 / 0 | NaN | 0 | **FAIL** |
| P09.fork30nA | fork, 30 nA at a branch tip for 50 ms | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.9e-8 | 3.4e-13 | PASS |
| P10.Ra0.01 | fork, Ra = 0.01 ohm cm | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 1.2e-8 | 6.3e-11 | PASS |
| P10.Ra1e5 | fork, Ra = 100,000 ohm cm | 3 3 3 3 3 3 3 / 3 3 3 3 3 3 3 | 4.8e-10 | 1.1e-11 | PASS |
| P10.cm0.01 | fork, cm = 0.01 uF/cm2 | 5 5 5 5 5 5 5 / 5 5 5 5 5 5 5 | 1.1e-9 | 3.2e-12 | PASS |
| P10.cm100 | fork, cm = 100 uF/cm2, soma 5 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.1e-13 | 0 | PASS |
| P10.60C | fork at 60 C, soma 2 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 2.2e-12 | 0 | PASS |
| P10.100C | fork at 100 C, soma 2 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 2.2e-12 | 0 | PASS |
| P10.dt50 | fork, dt = 50 ms (two steps), soma 0.3 nA | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 6.3e-11 | 0 | PASS |
| P10.dt1e-4 | fork, dt = 0.0001 ms, 5 nA from 0.5 to 1.5 ms, run 3 ms | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.5e-13 | 1.9e-12 | PASS |
| P10.v100 | fork, start at +100 mV, no current | 0 0 0 0 0 0 0 / 0 0 0 0 0 0 0 | 1.0e-9 | 0 | PASS |
| P10.v-200 | fork, start at -200 mV, no current | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 1.2e-10 | 2.5e-13 | PASS |
| L01 | one compartment, 0.2 nA held on, 5000 ms (200,000 steps) | 399 / 399 | 2.5e-8 | 3.8e-8 | PASS |
| L02 | one compartment at 20 C, 0.3 nA held on, 3000 ms | 891 / 891 | 4.1e-8 | 8.7e-9 | PASS |
| L03 | fork, soma 1 nA held on, 2000 ms | 204 204 204 204 204 204 204 / 204 204 204 204 204 204 204 | 1.1e-8 | 5.0e-9 | PASS |
| L04 | fork, HH soma and passive dendrites, branch tip 0.4 nA held on, 2000 ms | 141 141 141 141 140 1 1 / 141 141 141 141 140 1 1 | 4.6e-9 | 5.0e-9 | PASS |
| L05 | real cell cnic_001 (319 compartments), soma 1.5 nA held on, 1000 ms | 86 86 86 86 86 86 .. (13 sites, 86 to 86) / 86 86 86 86 86 86 .. (13 sites, 86 to 86) | 5.0e-9 | 1.4e-9 | PASS |
| L06 | real cell cnic_001 at 16.3 C, soma 1.5 nA held on, 500 ms | 102 102 102 102 102 102 .. (13 sites, 102 to 102) / 102 102 102 102 102 102 .. (13 sites, 102 to 102) | 7.2e-9 | 3.4e-10 | PASS |
| L07 | real cell c91662 (1,108 compartments), soma 3 nA held on, 500 ms | 3 49 49 49 49 49 .. (13 sites, 3 to 49) / 3 49 49 49 49 49 .. (13 sites, 3 to 49) | 6.3e-9 | 3.2e-10 | PASS |
| L08 | real cell c91662, HH soma and axon only, soma 3 nA held on, Ra 150, cm 0.9, 20 C, 300 ms | 1 0 0 0 0 0 .. (13 sites, 0 to 1) / 1 0 0 0 0 0 .. (13 sites, 0 to 1) | 5.7e-11 | 1.3e-13 | PASS |
| L09 | real cell MA349-dSAC (4,974 compartments), soma 1.5 nA held on, 300 ms | 26 25 25 25 25 25 .. (13 sites, 25 to 26) / 26 25 25 25 25 25 .. (13 sites, 25 to 26) | 1.4e-9 | 1.4e-10 | PASS |
| L10 | real cell MA349-dSAC, 1 compartment per section, dt 0.1, soma 1.5 nA, 300 ms | 25 24 24 25 25 25 .. (13 sites, 24 to 25) / 25 24 24 25 25 25 .. (13 sites, 24 to 25) | 4.6e-9 | 1.5e-11 | PASS |
| S01 | star: eight dendrites of different radius on a one-sample soma | 1 1 1 1 1 1 .. (9 sites, 1 to 1) / 1 1 1 1 1 1 .. (9 sites, 1 to 1) | 3.4e-11 | 2.9e-13 | PASS |
| S02 | binary tree five levels deep (31 dendritic sections) | 4 4 4 4 4 4 .. (32 sites, 4 to 4) / 4 4 4 4 4 4 .. (32 sites, 4 to 4) | 2.4e-10 | 1.9e-12 | PASS |
| S03 | one unbranched run whose type changes 3, 4, 3, 2 (four sections in a row) | 4 4 4 4 4 / 4 4 4 4 4 | 3.0e-10 | 2.7e-12 | PASS |
| S04 | dendrite with radii 0.005, 0 and -1 um (all raised to 0.01) and one of 0.0100001 | 5 5 / 5 5 | 2.4e-10 | 3.6e-12 | PASS |
| S05 | soma of radius 100 um with a 0.1 um wide dendrite 2 mm long and a 20 um wide one | 4 4 4 / 4 4 4 | 2.4e-10 | 4.3e-12 | PASS |
| S06 | a sample repeated at the same place with the same radius, mid-dendrite | 4 4 / 4 4 | 2.9e-10 | 2.5e-12 | PASS |
| S07 | a sample repeated at the same place with a different radius (a step in diameter), mid-dendrite | 4 4 / 4 4 | 2.9e-10 | 2.5e-12 | PASS |
| S08 | a branch whose first sample sits on the branch point but has its own, smaller radius | 4 4 4 4 / 4 4 4 4 | 3.0e-10 | 3.1e-12 | PASS |
| S09a | a section only 0.0001 um long (type change) between two long ones | 4 4 4 4 / 4 4 4 4 | 1.6e-9 | 3.3e-12 | PASS |
| S09b | a section only 1e-7 um long and 20 um wide (type change) between two long ones | 1 1 1 1 / 1 1 1 1 | 1.9e-5 | 6.9e-8 | PASS |
| S09c | two branches each only 2e-9 um long and 50 um wide on the end of a trunk, each carrying a long dendrite | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 1.1e-5 | 0 | PASS |
| S09d | two branches each only 2e-9 um long and 2000 um wide on the end of a trunk, each carrying a long dendrite (a shape with no physical meaning) | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 8.4e-6 | 0 | PASS |
| S10 | the first dendrite sample on the soma is itself a branch point (two children) | 4 4 4 4 / 4 4 4 4 | 3.4e-10 | 2.9e-12 | PASS |
| S11 | a dendrite that is one lone sample on the soma | 4 4 4 / 4 4 4 | 2.5e-10 | 1.8e-12 | PASS |
| S12 | soma given as a chain of 2 samples; one dendrite on each | 4 4 4 / 4 4 4 | 3.3e-10 | 2.8e-12 | PASS |
| S13 | soma given as a chain of 5 samples of varying radius; dendrites on the first, the middle and the last | 3 3 3 3 / 3 3 3 3 | 3.1e-10 | 1.8e-12 | PASS |
| S14 | three-sample soma in the NeuroMorpho form, three neurites on the root | 4 4 4 4 / 4 4 4 4 | 3.1e-10 | 3.1e-12 | PASS |
| S15 | three-sample soma whose two side samples have a smaller radius than the root | 4 4 / 4 4 | 2.3e-10 | 2.0e-12 | PASS |
| S16 | three-sample soma with a dendrite hanging from a side sample | 4 4 4 / 4 4 4 | 3.2e-10 | 2.7e-12 | PASS |
| S17 | three-sample soma whose side samples are two radii away (soma length is twice its diameter) | 4 4 / 4 4 | 2.3e-10 | 2.0e-12 | PASS |
| S18 | the fork cell with its samples listed breadth-first (same shape as the fork, different line order) | 4 4 4 4 / 4 4 4 4 | 2.6e-10 | 3.6e-12 | PASS |
| S18b | binary tree three levels deep with its samples listed breadth-first | 4 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 4 | 2.3e-10 | 1.6e-12 | PASS |
| S19 | the fork cell with its lines shuffled (ids kept, parents still have smaller ids) | n/a | n/a | n/a | NOT GIVEN TO NEURON: could crash it: sample 8: parent 3 comes later in the file; sample 4: parent 3 comes later in the file |
| S20 | a dendrite with a stretch marked type 1 (soma) in the middle, and stretches of type 0, 5 and 7 | 1 1 1 1 1 1 1 / 1 1 1 1 1 1 1 | 3.8e-11 | 3.3e-13 | PASS |
| S21 | five branches on one branch point | 4 4 4 4 4 4 4 / 4 4 4 4 4 4 4 | 2.4e-10 | 2.0e-12 | PASS |
| S22 | file with Windows line ends, tabs, blank lines, a comment in the middle, numbers like 1e1 and +5.0 | 4 4 / 4 4 | 2.7e-10 | 3.0e-12 | PASS |
| S23 | file with a second tree that is not connected to the soma | n/a | n/a | n/a | NOT GIVEN TO NEURON: could crash it: 2 roots (parent -1), not exactly one |
| S24 | coordinates far from the origin with more digits than single precision holds | 4 4 4 4 / 4 4 4 4 | 2.3e-10 | 2.1e-12 | PASS |
| S25 | dendrite of 400 samples 0.05 um apart (many tiny pieces) with a radius that wobbles | 4 4 / 4 4 | 1.8e-10 | 1.9e-12 | PASS |
| S26 | soma given as a chain of 2 samples that are 0.001 um apart (a soma with almost no length) | 5 5 / 5 5 | 1.7e-8 | 8.3e-11 | PASS |
| S27 | one-sample soma of radius 0.05 um with a 5 um wide dendrite | 5 5 / 5 5 | 1.4e-10 | 2.5e-12 | PASS |
| S28 | one-sample soma away from the origin with the numbers of the real cell MA349-dSAC (x 19.8, radius 6.7964) and one dendrite | 4 4 / 4 4 | 2.0e-10 | 2.1e-12 | PASS |
| S29 | three-sample NeuroMorpho soma 5 mm from the origin (x 5000.3, radius 5.1234) and one dendrite | 4 4 / 4 4 | 1.8e-10 | 1.9e-12 | PASS |
| S29b | one-sample soma 8.6 mm from the origin (x 8585.12, radius 3.0268) and one dendrite | 4 4 / 4 4 | 2.2e-10 | 2.3e-12 | PASS |
| S30.0 | random tree 1 (21 samples), Ra 250, cm 1.5, 22 C | 1 1 1 1 / 1 1 1 1 | 1.9e-11 | 8.5e-14 | PASS |
| S30.1 | random tree 2 (57 samples), Ra 35.4, cm 0.7, 6.3 C | 6 6 6 6 6 / 6 6 6 6 6 | 2.5e-10 | 3.7e-12 | PASS |
| S30.2 | random tree 3 (28 samples), Ra 100, cm 1, 12 C | 9 9 9 9 / 9 9 9 9 | 4.4e-10 | 2.9e-12 | PASS |
| S30.3 | random tree 4 (58 samples), Ra 100, cm 0.7, 30 C | 1 2 2 2 2 2 / 1 2 2 2 2 2 | 2.3e-10 | 5.3e-13 | PASS |
| S30.4 | random tree 5 (9 samples), Ra 35.4, cm 0.7, 12 C | 12 12 / 12 12 | 1.1e-9 | 2.2e-12 | PASS |
| S30.5 | random tree 6 (25 samples), Ra 100, cm 1.5, 22 C | 1 1 3 2 2 / 1 1 3 2 2 | 8.9e-11 | 7.9e-13 | PASS |
| S30.6 | random tree 7 (33 samples), Ra 100, cm 0.7, 30 C | 1 1 1 1 / 1 1 1 1 | 6.3e-11 | 3.9e-14 | PASS |
| S30.7 | random tree 8 (85 samples), Ra 250, cm 0.7, 6.3 C | 1 1 1 1 1 1 / 1 1 1 1 1 1 | 3.2e-11 | 7.2e-13 | PASS |
| S30.8 | random tree 9 (105 samples), Ra 250, cm 1.5, 22 C | 1 1 1 2 1 1 .. (13 sites, 1 to 2) / 1 1 1 2 1 1 .. (13 sites, 1 to 2) | 1.3e-10 | 8.8e-13 | PASS |
| S30.9 | random tree 10 (112 samples), Ra 150, cm 1, 12 C | 9 9 9 9 9 9 .. (14 sites, 9 to 9) / 9 9 9 9 9 9 .. (14 sites, 9 to 9) | 5.0e-10 | 5.5e-12 | PASS |
| S30.10 | random tree 11 (73 samples), Ra 100, cm 1.5, 30 C | 1 1 1 1 0 0 0 / 1 1 1 1 0 0 0 | 3.2e-11 | 2.0e-13 | PASS |
| S30.11 | random tree 12 (27 samples), Ra 250, cm 1.5, 30 C | 1 1 1 1 1 / 1 1 1 1 1 | 1.7e-11 | 8.9e-14 | PASS |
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
| K4.below | edge of the spike count, not of firing: ball and stick with a passive dendrite, Ra = 147.6296839758831 ohm cm, at which the spike's peak 0.3 along the dendrite is just above -20 mV in this simulator | 4 1 / 4 1 | 9.5e-11 | 2.6e-12 | PASS |
| K4.above | the same with Ra = 147.62968397588313 ohm cm (the next number up), at which that peak is just below -20 mV in this simulator | 4 0 / 4 0 | 9.4e-11 | 2.5e-12 | PASS |
| Z01 | fork at 20 C, soma 1.4 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 3.1e+1 mV away) | 2 26 44 45 45 45 45 / 2 20 42 41 41 41 41 | 108 | n/a | **FAIL** |
| Z02 | ball and stick at 20 C, soma 1.3 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.9e+1 mV away) | 2 62 62 / 2 65 65 | 106 | n/a | **FAIL** |
| Z03 | fork at 18 C, soma 1.6 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.8e+1 mV away) | 2 35 40 40 40 40 40 / 2 34 41 41 41 41 41 | 108 | n/a | **FAIL** |
| Z04 | fork at 20 C, soma 1.3 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.8e+1 mV away) | 2 44 64 64 64 64 64 / 2 46 66 67 67 67 67 | 107 | n/a | **FAIL** |
| Z05 | ball and stick at 20 C, soma 1.4 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.7e+1 mV away) | 2 45 45 / 2 43 42 | 102 | n/a | **FAIL** |
| Z06 | ball and stick at 16.3 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 7.9e-2 mV away) | 2 39 39 / 2 39 39 | 15.5 | 0.0316 | **FAIL** |
| Z07 | ball and stick at 18 C, soma 1.5 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 7.5e-2 mV away) | 2 58 58 / 2 58 58 | 0.95 | 0.00212 | **FAIL** |
| Z08 | ball and stick at 16.3 C, soma 1 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 72 71 71 / 72 71 71 | 5.1e-9 | 1.5e-10 | PASS |
| Z09 | ball and stick at 16.3 C, soma 1.1 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 73 73 73 / 73 73 73 | 5.2e-9 | 1.4e-10 | PASS |
| Z10 | fork at 22 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 1 1 2 2 2 2 2 / 1 1 2 2 2 2 2 | 1.0e-10 | 4.3e-13 | PASS |
| Z11 | fork at 22 C, soma 1.8 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 1 1 2 2 2 2 2 / 1 1 2 2 2 2 2 | 2.7e-10 | 7.3e-13 | PASS |
| Z01.nudged | Z01 again with both simulators started 1e-9 mV higher (-64.999999999 mV) | 2 23 43 43 43 43 43 / 2 22 43 43 43 43 43 | 105 | n/a | **FAIL** |
| Z02.nudged | Z02 again with both simulators started 1e-9 mV higher (-64.999999999 mV) | 2 57 57 / 2 65 65 | 105 | n/a | **FAIL** |
| Z20.dt0.0125 | the most sensitive setting (fork, 20 C, 1.4 nA) at dt 0.0125 | 2 35 66 66 66 66 66 / 2 35 66 66 66 66 66 | 1.7e-8 | 1.9e-10 | PASS |
| Z20.dt0.00625 | the most sensitive setting (fork, 20 C, 1.4 nA) at dt 0.00625 | 2 60 64 64 64 64 64 / 2 60 64 64 64 64 64 | 0.728 | 0.00375 | **FAIL** |
| Z21.100ms | the most sensitive setting (fork, 20 C, 1.4 nA) with the validation's own timing: current 10 to 60 ms, run 100 ms | 2 4 8 8 8 8 8 / 2 4 8 8 8 8 8 | 8.9e-6 | 1.8e-8 | PASS |
| Z30 | real cell c91662 at 19 C, soma 2 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.1e+2 mV away) | 2 73 73 73 73 73 .. (13 sites, 2 to 73) / 2 72 72 73 72 73 .. (13 sites, 2 to 73) | 111 | n/a | **FAIL** |
| Z31 | real cell c91662 at 20 C, soma 1.7 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 2.0e+0 mV away) | 2 74 74 75 74 75 .. (13 sites, 2 to 75) / 2 74 74 74 74 75 .. (13 sites, 2 to 75) | 25.7 | n/a | **FAIL** |
| Z32 | real cell cnic_001 at 23 C, soma 2 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 4.5e+1 mV away) | 1 95 95 1 1 4 .. (13 sites, 1 to 95) / 1 95 95 1 1 4 .. (13 sites, 1 to 95) | 59.4 | n/a | **FAIL** |
| Z33 | real cell c91662 at 19 C, soma 1.5 nA held on, 300 ms, dt 0.025 (in this simulator alone a start 1e-9 mV higher ends up 1.0e-9 mV away) | 70 69 69 69 69 69 .. (13 sites, 69 to 70) / 70 69 69 69 69 69 .. (13 sites, 69 to 70) | 8.0e-9 | 1.5e-10 | PASS |

Tally: 286 PASS, 103 FAIL, 2 NOT GIVEN TO NEURON, 6 REFUSED (this simulator) (of 397 runs).
Worst among the passing runs: max |ΔV| 1.9e-5 mV (S09b), max |Δt_spike| 6.9e-8 ms (S09b).
Geometry given to NEURON (all runs): largest relative difference in a compartment's area 8.8e-14 (P08.cyl200), in an axial resistance 6.1e-13 (L05); sections where NEURON's own d_lambda rule gives another count: 0.

## Results: each program reading the SWC file itself (Import3D)

This simulator reads the file with `sim/swc.js` and picks its own compartments. NEURON reads it with
Import3D and picks compartments with its own d_lambda rule. Both put hh everywhere, apply the case's
soma current and record the soma, plus the middle of every section that matches between the two
(same last 3D point, same compartment count). The Tight marks are applied for reference, as the
validation did. "Neurite length" leaves out sections NEURON names soma, so for S20 it differs for
that reason alone.

| Case | What | Sections (this / NEURON) | Compartments (this / NEURON) | Sections not matched | Total membrane area: relative difference | Neurite length: relative difference | Sites compared | Spikes (this / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict (Tight marks) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S01 | star: eight dendrites of different radius on a one-sample soma | 9 / 9 | 41 / 41 | 0 | 0 | 0 | 9 | 1 1 1 1 1 .. (9) / 1 1 1 1 1 .. (9) | 2.9e-11 | 2.8e-13 | PASS |
| S02 | binary tree five levels deep (31 dendritic sections) | 32 / 32 | 94 / 94 | 0 | 0 | 0 | 32 | 4 4 4 4 4 .. (32) / 4 4 4 4 4 .. (32) | 2.4e-10 | 1.9e-12 | PASS |
| S03 | one unbranched run whose type changes 3, 4, 3, 2 (four sections in a row) | 5 / 5 | 21 / 21 | 0 | 0 | 0 | 5 | 4 4 4 4 4 / 4 4 4 4 4 | 2.7e-10 | 2.8e-12 | PASS |
| S04 | dendrite with radii 0.005, 0 and -1 um (all raised to 0.01) and one of 0.0100001 | 2 / 2 | 44 / 44 | 0 | 1.5e-16 | 0 | 2 | 5 5 / 5 5 | 2.6e-10 | 3.5e-12 | PASS |
| S05 | soma of radius 100 um with a 0.1 um wide dendrite 2 mm long and a 20 um wide one | 3 / 3 | 229 / 229 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 2.4e-10 | 4.3e-12 | PASS |
| S06 | a sample repeated at the same place with the same radius, mid-dendrite | 2 / 2 | 10 / 10 | 0 | 0 | 0 | 2 | 4 4 / 4 4 | 3.0e-10 | 2.5e-12 | PASS |
| S07 | a sample repeated at the same place with a different radius (a step in diameter), mid-dendrite | 2 / 2 | 10 / 12 | 0 | 0.119 | 0 | 1 | 4 / 4 | 87.4 | 1.78 | **FAIL** |
| S08 | a branch whose first sample sits on the branch point but has its own, smaller radius | 4 / 4 | 18 / 20 | 0 | 0.0925 | 0 | 3 | 4 4 4 / 4 4 4 | 95.5 | 1.22 | **FAIL** |
| S09a | a section only 0.0001 um long (type change) between two long ones | 4 / 4 | 12 / 12 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 1.6e-9 | 3.2e-12 | PASS |
| S09b | a section only 1e-7 um long and 20 um wide (type change) between two long ones | 4 / 4 | 10 / 10 | 0 | 3.0e-16 | 1.4e-16 | 4 | 1 1 1 1 / 1 1 1 1 | 1.9e-5 | 6.9e-8 | PASS |
| S09c | two branches each only 2e-9 um long and 50 um wide on the end of a trunk, each carrying a long dendrite | 6 / 6 | 12 / 12 | 0 | 1.9e-16 | 0 | 6 | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 1.1e-5 | 0 | PASS |
| S09d | two branches each only 2e-9 um long and 2000 um wide on the end of a trunk, each carrying a long dendrite (a shape with no physical meaning) | 6 / 6 | 8 / 8 | 0 | 0 | 0 | 6 | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 8.4e-6 | 0 | PASS |
| S10 | the first dendrite sample on the soma is itself a branch point (two children) | 4 / 4 | 16 / 16 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 3.6e-10 | 2.8e-12 | PASS |
| S11 | a dendrite that is one lone sample on the soma | 3 / 3 | 9 / 9 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 2.4e-10 | 1.9e-12 | PASS |
| S12 | soma given as a chain of 2 samples; one dendrite on each | 3 / 3 | 13 / 13 | 0 | 0.0326 | 0.0465 | 3 | 4 4 4 / 4 4 4 | 71.7 | 0.497 | **FAIL** |
| S13 | soma given as a chain of 5 samples of varying radius; dendrites on the first, the middle and the last | 4 / 4 | 28 / 28 | 0 | 0.0107 | 0.0144 | 4 | 3 3 3 3 / 3 3 3 3 | 26.9 | 0.138 | **FAIL** |
| S14 | three-sample soma in the NeuroMorpho form, three neurites on the root | 4 / 4 | 26 / 26 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 3.1e-10 | 3.1e-12 | PASS |
| S15 | three-sample soma whose two side samples have a smaller radius than the root | 2 / 3 | 6 / 7 | 0 | 0.0798 | 0 | 2 | 4 4 / 4 4 | 83.2 | 1.16 | **FAIL** |
| S16 | three-sample soma with a dendrite hanging from a side sample | 3 / 4 | 11 / 14 | 0 | 0.00444 | 0.00829 | 2 | 4 4 / 4 4 | 13.5 | 0.0642 | **FAIL** |
| S17 | three-sample soma whose side samples are two radii away (soma length is twice its diameter) | 2 / 3 | 6 / 7 | 0 | 0.315 | 0 | 2 | 4 4 / 4 4 | 107 | 6.06 | **FAIL** |
| S18 | the fork cell with its samples listed breadth-first (same shape as the fork, different line order) | 4 / 7 | 28 / 33 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 0.587 | 0.00266 | **FAIL** |
| S18b | binary tree three levels deep with its samples listed breadth-first | 8 / 14 | 22 / 28 | 0 | 1.2e-16 | 0 | 8 | 4 4 4 4 4 .. (8) / 4 4 4 4 4 .. (8) | 0.091 | 5.2e-4 | **FAIL** |
| S19 | the fork cell with its lines shuffled (ids kept, parents still have smaller ids) | 4 / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 8: parent 3 comes later in the file; sample 4: parent 3 comes later in the file). This simulator: reads it |
| S20 | a dendrite with a stretch marked type 1 (soma) in the middle, and stretches of type 0, 5 and 7 | 7 / 7 | 27 / 27 | 0 | 0.0508 | 0.127 | 7 | 1 1 1 1 1 .. (7) / 1 1 1 1 1 .. (7) | 26.9 | 0.101 | **FAIL** |
| S21 | five branches on one branch point | 7 / 7 | 37 / 37 | 0 | 0 | 0 | 7 | 4 4 4 4 4 .. (7) / 4 4 4 4 4 .. (7) | 2.3e-10 | 2.1e-12 | PASS |
| S22 | file with Windows line ends, tabs, blank lines, a comment in the middle, numbers like 1e1 and +5.0 | 2 / 2 | 12 / 12 | 0 | 0 | 0 | 2 | 4 4 / 4 4 | 2.7e-10 | 3.0e-12 | PASS |
| S23 | file with a second tree that is not connected to the soma | 2 / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (2 roots (parent -1), not exactly one). This simulator: reads it |
| S24 | coordinates far from the origin with more digits than single precision holds | 4 / 4 | 18 / 18 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 2.3e-10 | 2.1e-12 | PASS |
| S25 | dendrite of 400 samples 0.05 um apart (many tiny pieces) with a radius that wobbles | 2 / 2 | 12 / 12 | 0 | 1.9e-16 | 0 | 2 | 4 4 / 4 4 | 1.9e-10 | 1.9e-12 | PASS |
| S26 | soma given as a chain of 2 samples that are 0.001 um apart (a soma with almost no length) | 2 / 2 | 10 / 10 | 0 | 0.0333 | 0.0333 | 2 | 5 5 / 5 5 | 56.9 | 0.508 | **FAIL** |
| S27 | one-sample soma of radius 0.05 um with a 5 um wide dendrite | 2 / 2 | 10 / 10 | 0 | 0 | 0 | 2 | 5 5 / 5 5 | 1.4e-10 | 2.5e-12 | PASS |
| S28 | one-sample soma away from the origin with the numbers of the real cell MA349-dSAC (x 19.8, radius 6.7964) and one dendrite | 2 / 2 | 10 / 10 | 0 | 1.7e-8 | 0 | 2 | 4 4 / 4 4 | 4.9e-5 | 2.6e-7 | PASS |
| S29 | three-sample NeuroMorpho soma 5 mm from the origin (x 5000.3, radius 5.1234) and one dendrite | 2 / 2 | 10 / 10 | 0 | 7.1e-6 | 0 | 2 | 4 4 / 4 4 | 0.0175 | 9.3e-5 | **FAIL** |
| S29b | one-sample soma 8.6 mm from the origin (x 8585.12, radius 3.0268) and one dendrite | 2 / 2 | 12 / 12 | 0 | 1.8e-5 | 0 | 2 | 4 4 / 4 4 | 0.05 | 2.6e-4 | **FAIL** |
| S30.0 | random tree 1 (21 samples), Ra 250, cm 1.5, 22 C | 4 / 4 | 36 / 36 | 0 | 0 | 0 | 4 | 1 1 1 1 / 1 1 1 1 | 2.7e-11 | 9.1e-14 | PASS |
| S30.1 | random tree 2 (57 samples), Ra 35.4, cm 0.7, 6.3 C | 5 / 5 | 29 / 29 | 0 | 0 | 0 | 5 | 6 6 6 6 6 / 6 6 6 6 6 | 2.5e-10 | 3.7e-12 | PASS |
| S30.2 | random tree 3 (28 samples), Ra 100, cm 1, 12 C | 4 / 4 | 18 / 18 | 0 | 0 | 0 | 4 | 9 9 9 9 / 9 9 9 9 | 4.1e-10 | 3.0e-12 | PASS |
| S30.3 | random tree 4 (58 samples), Ra 100, cm 0.7, 30 C | 6 / 6 | 42 / 42 | 0 | 0 | 0 | 6 | 1 2 2 2 2 2 / 1 2 2 2 2 2 | 2.3e-10 | 5.3e-13 | PASS |
| S30.4 | random tree 5 (9 samples), Ra 35.4, cm 0.7, 12 C | 2 / 2 | 2 / 2 | 0 | 0 | 0 | 2 | 12 12 / 12 12 | 8.9e-10 | 2.7e-12 | PASS |
| S30.5 | random tree 6 (25 samples), Ra 100, cm 1.5, 22 C | 5 / 5 | 25 / 25 | 0 | 0 | 0 | 5 | 1 1 3 2 2 / 1 1 3 2 2 | 8.9e-11 | 7.9e-13 | PASS |
| S30.6 | random tree 7 (33 samples), Ra 100, cm 0.7, 30 C | 4 / 4 | 28 / 28 | 0 | 0 | 0 | 4 | 1 1 1 1 / 1 1 1 1 | 7.6e-11 | 4.6e-14 | PASS |
| S30.7 | random tree 8 (85 samples), Ra 250, cm 0.7, 6.3 C | 6 / 6 | 160 / 160 | 0 | 1.3e-16 | 0 | 6 | 1 1 1 1 1 1 / 1 1 1 1 1 1 | 3.6e-11 | 7.4e-13 | PASS |
| S30.8 | random tree 9 (105 samples), Ra 250, cm 1.5, 22 C | 13 / 13 | 269 / 269 | 0 | 1.4e-16 | 0 | 13 | 1 1 1 2 1 .. (13) / 1 1 1 2 1 .. (13) | 5.2e-11 | 7.0e-13 | PASS |
| S30.9 | random tree 10 (112 samples), Ra 150, cm 1, 12 C | 14 / 14 | 196 / 196 | 0 | 0 | 0 | 14 | 9 9 9 9 9 .. (14) / 9 9 9 9 9 .. (14) | 5.1e-10 | 5.5e-12 | PASS |
| S30.10 | random tree 11 (73 samples), Ra 100, cm 1.5, 30 C | 7 / 7 | 103 / 103 | 0 | 1.4e-16 | 0 | 7 | 1 1 1 1 0 .. (7) / 1 1 1 1 0 .. (7) | 3.2e-11 | 2.0e-13 | PASS |
| S30.11 | random tree 12 (27 samples), Ra 250, cm 1.5, 30 C | 5 / 5 | 27 / 27 | 0 | 0 | 0 | 5 | 1 1 1 1 1 / 1 1 1 1 1 | 2.3e-11 | 1.5e-13 | PASS |
| X01 | the root is a dendrite sample (no soma) | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the root is of type 3, not 1; the project's reader refuses it: SWC: the root is not a soma sample (type 1). Cells without a soma are not supported.). This simulator: SWC: the root is not a soma sample (type 1). Cells without a soma are not supported. |
| X02 | branched soma: four soma samples, root with three soma children | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the project's reader refuses it: SWC: the soma is a branched set of 4 samples, which is not supported). This simulator: SWC: the soma is a branched set of 4 samples, which is not supported |
| X03 | soma of five samples in a line with the root in the middle | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the project's reader refuses it: SWC: the soma is a branched set of 5 samples, which is not supported). This simulator: SWC: the soma is a branched set of 5 samples, which is not supported |
| X04 | a sample names a parent that is not in the file | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 3: parent 9 is not in the file; sample 3: parent id 9 is not smaller). This simulator: SWC: sample 3 names a parent (9) that is not in the file |
| X05 | two soma samples at the same position | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 2: a one-sample section of zero length (it sits on its parent 1); the project's reader refuses it: SWC: the soma samples all sit at one position). This simulator: SWC: the soma samples all sit at one position |
| X06 | root written with parent 0 instead of -1 | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (0 roots (parent -1), not exactly one; sample 1: parent 0 is not in the file). This simulator: SWC: sample 1 names a parent (0) that is not in the file |

Tally: 31 PASS, 13 FAIL, 8 NOT GIVEN TO NEURON (of 52 files).

## (a) Disagreements beyond the threshold

### a1. A current edge exactly at the middle of a time step (real difference in method)

Reproduce: the one-compartment cell (`1 1 0 0 0 10 -1`), hh, dt 0.025 ms, 0.2 nA from 10.0125 ms
for 50 ms, run 100 ms (case **T02**). The result is 4 spikes in each program, but max |ΔV| 7.22 mV
and every spike 0.025 ms apart. T04 (dt 0.1, 0.5 nA from 0.45 ms for 1 ms) gives 24.3 mV; T06 (ball
and stick, dt 0.05, from 2.375 ms) gives 14.1 mV. Of 110 random onsets placed on step middles, 73
failed (dt 0.025: 29 of 40, worst 0.198 mV; dt 0.1: 13 of 30, worst 0.788 mV; dt 0.05: 15 of 20,
worst 0.396 mV; dt 0.01: 16 of 20, worst 0.0795 mV). Onsets on step boundaries (20 of 20) and onsets
drawn to six decimals (40 of 40) all passed.

Cause. Both programs switch the current on for a step when the step's middle is at or after the start
time. This simulator computes that middle as `(k + 0.5) * dt` (`sim/solver.js` line 74). NEURON's
clock is a running sum of dt/2 additions, whose rounding builds up. When the start time is a
step middle, the two land on opposite sides of the tie. Shifting this simulator's start by a quarter
step reproduces NEURON to 2 × 10^−10 mV (T02, T04, T06), and in T03 the end tie too
(`review/out/diag.md`, part 1). Neither choice is wrong. But it means the two programs do not "solve
the same equations the same way" in their timekeeping, and the validation never puts a current edge
there: its edges are at 10 and 60 ms, which are step boundaries.

Reach: the page uses dt 0.025 and a delay field with step 1 ms, so it only meets this if someone
types a delay or a length such as 10.0125. Code that drives `NV.Simulation` directly can meet it
easily.

### a2. Settings where rounding grows (neither program is wrong)

Reproduce: the real cell `cells/c91662.CNG.swc`, hh everywhere, Ra 100, cm 1, d_lambda 0.1, 19 °C,
2 nA at the soma from 10 ms and held on, dt 0.025, 300 ms (case **Z30**). Max |ΔV| is 111 mV, and
the spike counts differ at several of the 13 sites (for example 73 / 72). Also Z31 (c91662, 20 °C,
1.7 nA): 25.7 mV, counts 75 / 74. Z32 (cnic_001, 23 °C, 2 nA): 59.4 mV. Z01 to Z07 (ball and stick or
fork, 16.3 to 20 °C, 1.3 to 1.7 nA, 300 ms): 0.95 to 108 mV.

Diagnosis (`review/out/diag.md`, part 2). The difference between the two programs passes 10^−9 mV at
about 24 to 28 ms, 10^−6 mV at about 46 ms and 0.001 mV at about 92 to 106 ms. It then reaches a
spike-sized difference. NEURON started 1e-9 mV higher passes the same marks at nearly the same times
against itself (46, 105, 125 ms in Z01), and so does this simulator. So the cell is magnifying
last-digit rounding. This is not a modelling error. It also shows how much the Tight claim depends on
the settings. The most sensitive setting passed with the validation's own timing (current 10 to
60 ms, run 100 ms: 8.9 × 10^−6 mV, Z21). It passed at dt 0.0125 and failed again at dt 0.00625. All
these settings are inside what the page offers (0 to 2 nA, 0 to 40 °C, runs up to 2,000 ms).

### a3. Currents tuned to the firing threshold

Reproduce: the one-compartment cell, hh, 6.3 °C, dt 0.025, 0.028305298456540066 nA from 10 ms for
50 ms, run 100 ms (case **K1.below**): 0 spikes here, 1 spike in NEURON, 0.289 mV. At the next number
up, both fire, but 0.0567 ms apart. At 1 part in 10^9 above the edge it still fails (0.00114 mV); at
1 part in 10^6 it passes (1.9 × 10^−6 mV). Same on the ball and stick (K2: counts 0 1 1 / 1 1 1,
0.0186 mV). On the fork at 16.3 °C (K3.below) only the spike count differs, by one, at the soma. Rounding of
about 1e-9 mV decides whether the threshold is crossed. The validation stays well away from this:
its currents are 0.5, 1.2 and 2 times a threshold found to two significant figures. The other kind
of edge, a spike peak that is exactly −20 mV at a recording site (K4), passed. The agreement is fine
enough that both programs fall on the same side even there.

### a4. Absurd voltages: NaN here, numbers in NEURON, PASS in the project's judge

Reproduce: the one-compartment cell, −100 nA from 10 ms for 5 ms, dt 0.025, 40 ms (**P09.-100nA**).
This simulator's voltage passes about −14,300 mV and becomes NaN at 12.6 ms. It stays NaN for the
rest of the run (1,097 of 1,601 samples), even after the current stops. NEURON stays finite and
returns to −65.39 mV. Same with −10^4 and −10^7 nA (NaN from 10.05 ms).

Cause: `sim/hh.js` line 26. For v below about −14,250 mV, `exp(-(v+65)/20)` and `exp(-(v+35)/10)`
overflow to Infinity, so `hinf = Infinity/Infinity = NaN`. The NaN enters the gate h and never
leaves. NEURON's `exp` is capped ("exp(702.239) out of range, returning exp(700)" in its output).
This voltage cannot happen in the page (2 nA at most). The serious part is the judge: see c3.

P09.1e7nA (+10^7 nA) differs by 12.6 mV at a voltage of 1.1 × 10^7 mV, a relative difference of
7 × 10^−6. That is last-digit rounding on numbers that large. I list it as a FAIL against the
threshold, but it has no meaning.

### a5. This simulator's reader against NEURON's importer

These are not same-compartment comparisons, so they are outside the Tight claim itself. They are
inside the claim of the "Added later: NEURON reads the SWC files itself" section and of MODEL.md's
statement that the reader's rules "are the ones in NEURON's own SWC importer". All 13 files that
failed are well formed and passed the screen.

| Case | What differs | Membrane area | max \|ΔV\| (mV) | Cause (file and line) |
|---|---|---|---|---|
| S07 | a point repeated at one position with a smaller radius (a step in diameter) | 12 % | 87.4 | `sim/swc.js` lines 62–67 (`mergeCoincident`, called at line 149) keep the first of two coincident points and drop the second, with its diameter, so the step becomes a long taper. NEURON keeps both points (a zero-length piece). Compartments 10 / 12. |
| S08 | a branch whose first sample sits on the branch point with its own radius | 9 % | 95.5 | same merge: the branch becomes a cone from the parent's 2 µm instead of a 0.6 µm cylinder (area 613 vs 286 µm²) |
| S15 | three-sample soma whose side samples are thinner than the root | 8 % | 83.2 | `sim/swc.js` line 109 accepts any three soma samples with two on the root as a sphere. NEURON (`read_swc.hoc` lines 190–210) also requires equal diameters and side samples about one radius away (within 1 %), and that they have no children. Otherwise it builds two soma sections. |
| S16 | three-sample soma with a dendrite on a side sample | 0.4 % | 13.5 | same rule (NEURON: a side sample with a child is not a sphere) |
| S17 | three-sample soma with side samples two radii away | 31 % | 107 | same rule (length/diameter check) |
| S12 | soma as a chain of 2 samples, a dendrite on each end | 3.3 % | 71.7 | The known chain-soma difference (MODEL.md, "Chain somas"), but larger than MODEL.md says. NEURON starts a neurite on a soma *end* at the soma sample and joins it at 0 or 1. This simulator starts it at its own first sample and joins it at 0.5 (`sim/swc.js` lines 129–131, 138). So the neurite is shorter by the gap between the two (200 vs 190 µm), not only the axial resistance. |
| S13 | chain soma of 5 samples, dendrites on first, middle and last | 1.1 % | 26.9 | same |
| S26 | chain soma 0.001 µm long | 3.3 % | 56.9 | same (neurite 290 vs 299.999 µm) |
| S20 | a stretch of type-1 (soma) samples inside a dendrite | (see note) | 26.9 | The dendrite after the type-1 stretch takes its own first diameter in NEURON: `read_swc.hoc` lines 435–438 apply to *any* parent section of type 1. In this simulator it takes the parent's diameter, which gives a cone from 4 µm (`sim/swc.js` line 138). Area of that section 943 vs 628 µm². |
| S18 | the fork, written breadth-first (same shape) | 0 | 0.587 | NEURON's importer ends a section wherever a child is not on the next line (`read_swc.hoc` lines 320–321), so it makes 7 sections where this simulator makes 4. Its d_lambda then picks 33 compartments, not 28. |
| S18b | binary tree written breadth-first | 0 | 0.091 | same (14 vs 8 sections) |
| S29 | three-sample soma 5 mm from the origin | 7 × 10^−6 | 0.0175 | `sim/swc.js` lines 105–111 compute the soma ends as round(x ∓ r). Import3D's ends equal round(round(x) ∓ round(2r)/2) in single precision. The two can differ by one single-precision step, and the step grows with distance from the origin. |
| S29b | one-sample soma 8.6 mm from the origin | 1.8 × 10^−5 (soma 1.6 × 10^−4) | 0.050 | same |

The S29 cause is checked against NEURON's own numbers. NEURON's soma lengths, 10.2470703125 µm (S29)
and 6.052734375 µm (S29b), equal that second formula exactly; this simulator gives 10.24658203125
and 6.0537109375. For MA349-dSAC, NEURON's soma end points (13.003599166870117 and 26.596399307250977)
also match the formula. That **explains the "few parts in 10^8" difference in VALIDATION.md**, which
the validation says it "was not chased further": it is the soma, not a dendrite. In an earlier
(unguarded) run I matched every dendritic section of MA349-dSAC in length to better than 10^−12.

## (b) Refusals, crashes and nonsense

- **NEURON crashed on S19** (the reference program, not this simulator). Input: the fork cell with
  its lines reordered, ids unchanged. In every line the parent id is smaller than the sample id, but
  for samples 4 and 8 the parent line comes later in the file:

  ```
  1 1 0 0 0 10 -1
  8 3 310 -1 0 0.5 3
  4 3 310 1 0 0.7 3
  2 3 10 0 0 1 1
  9 3 310 -200 0 0.5 8
  6 3 310 200 0 0.435 5
  3 3 310 0 0 1 2
  7 3 310 300 0 0.3 6
  5 3 310 100 0 0.57 4
  ```

  Given to `h.Import3d_SWC_read().input(...)` from Python (NEURON 9.0.2 from PyPI, macOS arm64), it
  killed the process with exit code −11 (segfault). The last output was "Section access unspecified
  ... Import3d_SWC_read[0].check_pid()". The macOS crash report shows the segfault inside NEURON's
  error recovery (`hoc_obj_unref` ← `stack_obtmp_recover_on_err` ← `OcJump::fpycall` ←
  `hocobj_call`). So in this build, a hoc error raised during a call from Python can kill Python
  instead of raising an exception. In NEURON, the trigger is probably `check_pid`'s sort
  (`read_swc.hoc` line 156 calls `d.sortindex(diam, tobj)`, and `diam` there means the
  currently accessed section's diameter, which does not exist; hence "Section access
  unspecified"). I did not run it again to confirm. This simulator reads the same file without a
  warning and gives the same cell as the ordered fork.
- Of the 7 crash reports from 00:50 to 01:03 on 22 November, S19 is the confirmed one. X04 (missing
  parent) and X05 (soma samples at one position) also ended in hoc errors in those runs ("division
  by zero" for X05), so they are the likely other crashes. I did not confirm which crash came from
  which case.
- Observed in that earlier unguarded run, not repeated: NEURON's importer built cells from X01 (no
  soma: 1 section), X02 (branched soma: 4), X03 (soma with the root in the middle: 3), X06 (root with
  parent 0: 2 sections) and S23 (it kept the second tree as a section on the soma at 0.5; this
  simulator drops it with a warning). This simulator refuses X01 to X06 with clear messages.
- This simulator gave NaN in P09.-100nA, P09.-1e4nA and P09.-1e7nA (see a4).
- NEURON printed `exp(...) out of range, returning exp(700)` on the extreme-current cases and
  carried on. In the final run, no same-compartment run raised an error, and NEURON kept dt every
  time.

## (c) Code-reading findings

| # | Where | Finding | Seen in |
|---|---|---|---|
| c1 | `sim/solver.js` 74–75 | Electrode on/off uses `(k + 0.5) * dt`, NEURON a summed clock; ties at step middles go opposite ways. | a1 |
| c2 | `sim/hh.js` 26 (and 24, 28) | Rates overflow below about −14,250 mV and give NaN, which then stays NaN; NEURON caps `exp`. No check for a non-finite voltage anywhere in `step()`. | a4 |
| c3 | `validation/judge.js` 27 (`maxAbsDiff`) | `if (d > m)` is false for NaN, so a trace that turns NaN is scored as agreeing; `NV.spikeTimes` also counts no spikes in NaN. With the plan's measure, P09.-100nA scores max \|ΔV\| 1.2 × 10^−8 mV and **PASS** although 1,097 of its 1,601 samples are NaN (`review/out/diag.md`, part 3). The validation's own cases never produce NaN, but the judge could not catch it if they did. | a4 |
| c4 | `sim/swc.js` 62–67, 149 | Coincident points are merged by keeping the first and dropping the second *with its diameter*. A diameter step becomes a taper; NEURON keeps the step. The warning says points "were merged", not that a diameter was lost. | S07, S08 |
| c5 | `sim/swc.js` 109–111 | Three-sample soma accepted without NEURON's conditions (equal diameters, side samples one radius away within 1 %, no children on them). | S15, S16, S17 |
| c6 | `sim/swc.js` 129–131, 138, and header line 25 | Neurites on chain-soma ends, and children of non-soma type-1 sections, follow other rules than Import3D. The header's "(Both cases are what NEURON's own SWC importer, Import3D, does: read_swc.hoc.)" is true only for one-sample and NeuroMorpho three-sample somas. | S12, S13, S20, S26 |
| c7 | `sim/swc.js` 105–111 | Soma end points rounded differently from Import3D; differs by one single-precision step, growing with distance from the origin. Explains VALIDATION.md's unexplained MA349-dSAC difference. | S28, S29, S29b |
| c8 | `sim/solver.js` 42 | A node is treated as active only if `gNaBar > 0 \|\| gKBar > 0`. With a negative gnabar and gkbar 0, the sodium term is silently skipped (NEURON would use it). Low severity: negative densities are not physical. | checked in Node only |
| c9 | `sim/solver.js` 36–37, 75, 104 | No input checks: `dt` undefined makes `run()` return zero samples with no error; a clamp on a node that does not exist (e.g. 99999) is silently ignored (`rhs[99999] += amp` on a typed array does nothing). Low severity. | checked in Node only |

What I checked and found matching NEURON: the hh rate expressions, `vtrap`, q10 and gate starting values
(against `hh.mod`); the `IClamp` on-rule (against `stim.mod`); the d_lambda count (0 differences in
any section of any case); areas and axial resistances (worst relative difference 8.8 × 10^−14 and
6.1 × 10^−13 over all 389 exported cells).

## (d) Sentences that overstate the evidence

In `VALIDATION.md`:

1. Line 49: "at dt = 0.025 ms the spike times of both are off by 0.0348 to 0.254 ms." The range comes
   from three cases with at most 4 spikes at 6.3 °C. Case C5, which is inside the stated conditions
   (16.3 °C), is off by **0.551 ms**. It gets worse beyond them: a 300 ms train is off by 1.45 ms, and
   a 2,000 ms run (the page's longest) by 9.87 ms, with one spike fewer than the reference
   (`review/out/diag_accuracy.md`, NEURON alone, valid for both programs because they agree there).
2. Line 49: "Agreement with NEURON says the two programs solve the same equations the same way." Not
   quite. The two programs keep time differently, which shows wherever a current edge falls on a
   step middle (a1), and as a drift of NEURON's clock against `k × dt` (3.8 × 10^−8 ms after
   5,000 ms in L01).
3. Line 40: "agrees with NEURON 9.0.2 to within 5.2 × 10^−9 mV in voltage and 4.2 × 10^−11 ms in
   spike time on these cells under these conditions." This is correctly limited to the cases run.
   But the list of "these conditions" (line 44) does not mention that every current edge is on a
   step boundary, that every current is far from a threshold, or that every run is short enough and
   calm enough for rounding not to grow. Each of these is needed: a1, a3 and a2 show agreement fails
   without them, and a2 happens inside the page's own ranges.
4. Line 319: "The largest cell shows a section-length difference of a few parts in 10^8 in at least
   one section. It was not chased further." It is the soma, and the cause is known (c7). With a soma
   far from the origin, the same cause gives 1.6 × 10^−4 in soma area and 0.05 mV (S29b).
5. Line 36 and the section at line 303 ("a check in which NEURON reads the SWC files with its own
   importer (all passed)"): true for the three files, but it is easy to read as "the reader matches
   Import3D". On 13 of 44 well-formed files it does not (a5).

In other files (not asked, but they make claims about the evidence):

6. `MODEL.md` line 141: "voltages agree to better than 10^-9 mV in every case run so far." VALIDATION.md
   itself reports 5.2 × 10^−9 mV (R3·7) and 2.2 × 10^−9 mV (R3·11).
7. `MODEL.md` lines 147–148: chain somas "differ by half the soma's axial resistance (small, not
   zero)". They also differ in neurite length and area (3.3 %, 72 mV in S12).
8. `MODEL.md` lines 48–49 and `sim/swc.js` line 25: the start-of-section rules "are the ones in NEURON's
   own SWC importer". Not for children of type-1 sections that are not the soma (S20), and not for
   chain-soma ends (S12, S13, S26).

## (e) What I did not test

- The cases above that were not given to NEURON: S19, S23 and X01 to X06 (screened out). No retry of
  any crashing case.
- The page itself in a browser (group W). I read `app/app.js` and `app/worker.js` only to learn the
  page's ranges (0 to 2 nA, 0 to 40 °C, delay and length in 1 ms steps, dt fixed by the page, runs up
  to 2,000 ms). Nor the page's controls changed in the middle of a run.
- NEURON with its tables on (group N), NEURON's `secondorder` 1 or 2, and CVODE as a partner rather
  than a reference.
- Recording or injecting exactly at x = 0 or 1, or at a junction node (I used x = 0.999).
- CRLF line ends in a file handed to NEURON: the review strips `\r` before NEURON reads a file, so
  S22 tests this simulator's reader only on that point.
- Somas given as contours, interior branch points on chain somas with more than one soma child,
  real cells other than the three in `cells/`, and morphologies with more than about 5,000
  compartments.
- Thread safety, Web Worker timing, and anything this simulator does not model (synapses, other
  channels, ion concentrations, per-section Ra or cm).
- The sensitivity scan (Z) looked at 72 settings on two small cells and 186 on two real cells, with
  this simulator alone. Only the settings it picked were run in NEURON.
