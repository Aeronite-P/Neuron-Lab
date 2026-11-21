# Validation plan

Written and committed on 21 November 2026, **before any comparison was run**. At this commit the
simulator has only been checked for arithmetic and bookkeeping (`tests/selftest.js`). NEURON is not
installed and no real cell has been downloaded.

## Rules for this plan

1. The thresholds below are fixed. They will not be changed after results are seen.
2. Every test gets a recorded PASS or FAIL in VALIDATION.md, with its measured numbers.
3. A failure is reported with its output. If the cause is a fault in the simulator, the fault may
   be fixed and the test rerun; both the failure and the fix stay in the record and in git.
4. If a test turns out to be badly posed (for example, it cannot be computed as written), it is
   marked VOID with the reason. It is not quietly dropped or rewritten.
5. Any test added after this commit is labelled "added later" in VALIDATION.md.
6. Numbers labelled "expected" below are the builder's estimates, made before running anything.
   They are there to show where each threshold comes from. They are not results.

## What is being compared

- **This simulator**: the code in `sim/`, run in Node. The same files run in the browser page.
  (A later check will confirm the browser gives the same numbers as Node.)
- **NEURON**: version 9.0.2 from PyPI, in a Python environment inside this folder. The exact
  versions used are printed into VALIDATION.md.
- **Exact formulas**, where they exist.

### How the two simulators are given the same problem

- One file lists every test case. Both simulators read it.
- This simulator writes each cell out as sections (3D points and diameters), the number of
  compartments in each section, and the membrane settings. NEURON builds its cell from that file.
  It does not re-derive anything from the SWC file. So both use the same compartments.
- NEURON settings for every reference run: fixed time step, the default first-order implicit
  method (`secondorder = 0`), the same `dt`, `celsius` and starting voltage, and the rate lookup
  tables switched off (`usetable_hh = 0`), because this simulator evaluates the rate formulas
  exactly. NEURON's default (tables on) is tested separately in group N.
- NEURON is advanced by calling `fadvance()` a fixed number of times, so the time step is exactly
  the one stated.
- Both record the voltage at the start and after every step, at the same compartments.

## Measures

- **max |ΔV|** (mV): the largest voltage difference between two traces, over every recorded time
  and every recorded site.
- **Spike**: an upward crossing of −20 mV. Its time is found by straight-line interpolation
  between the two samples around the crossing.
- **Spike count**: must be equal at every recorded site.
- **max |Δt_spike|** (ms): the largest difference in the time of matching spikes, over all sites.
- **Relative difference** of two positive numbers a and b: |a − b| / max(a, b).
- **Error ratio**: error at time step dt divided by error at dt/2. A first-order method should
  give about 2.

## Thresholds, by tier

| Tier | Used when | Threshold |
|---|---|---|
| **Geometry** | Compartment areas and axial resistances, this simulator against NEURON | every compartment: relative difference ≤ 1e-9; same number of compartments in every section |
| **Tight** | Voltages, this simulator against NEURON, same compartments and same dt, tables off | max \|ΔV\| ≤ 0.001 mV; spike counts equal; max \|Δt_spike\| ≤ 0.001 ms |
| **Formula** | Voltages against an exact formula | stated per test, as a fraction of the steady deflection |
| **Convergence** | Error against a more exact answer as dt is halved | each error ratio between 1.7 and 2.3 |
| **Defaults** | This simulator against NEURON with its lookup tables left on | stated in group N |

Why the Tight threshold is 0.001 mV: if both programs solve the same equations on the same
compartments, only rounding differs, and the expected difference is far smaller (the builder's
estimate is below 1e-6 mV). A real mismatch in the model, such as a different resistance where a
dendrite meets the soma, a lookup table, a different leak potential or a stimulus that starts one
step late, is expected to give 0.01 mV or more. 0.001 mV sits between the two. The measured values
will be reported, not just PASS.

## Group G: geometry (run first)

For every cell used in groups D, E and R:

- **G1** every section has the same number of compartments in both simulators.
- **G2** every compartment's area agrees (Geometry tier). NEURON value: `seg.area()`.
- **G3** every axial resistance agrees (Geometry tier). NEURON value: `seg.ri()` for each
  compartment and for the far end of each section that has branches.

If G fails for a cell, its voltage tests are still run and reported, but the geometry failure is
named as the likely cause.

## Group A: one passive compartment against the exact formula

Cell: a single compartment, length = diameter = 20 µm. Passive membrane g = 0.0001 S/cm²,
e = −65 mV, cm = 1 µF/cm². Time constant τ = cm/g = 10 ms. Start at −65 mV.
Stimulus: 0.01 nA from 10 ms to 60 ms. Run 100 ms.
Exact answer: exponential rise and fall with time constant τ toward −65 mV + I/(g·area) and back.
D = I/(g·area) is the steady deflection (about 8 mV).

- **A1** this simulator against the formula, dt = 0.025 ms: max |ΔV| ≤ 0.1 % of D.
  (Expected for a first-order implicit method: about 0.046 % of D, from 0.184 × dt/τ.)
- **A2** convergence: dt = 0.1, 0.05, 0.025, 0.0125, 0.00625 ms. Error = max |ΔV| against the
  formula. Each of the four error ratios must be between 1.7 and 2.3.
- **A3** this simulator against NEURON, dt = 0.025 ms: Tight tier.

## Group B: a passive cylinder against the exact cable solution

Cell: one unbranched cylinder, length 1000 µm, diameter 1 µm, both ends sealed. Ra = 100 Ω·cm,
g = 0.0001 S/cm², e = −65 mV, cm = 1 µF/cm². Length constant λ = 500 µm, so the cable is 2 λ long;
τ = 10 ms. Start at −65 mV.
Stimulus: 0.01 nA at the point one tenth of the way along, from 10 ms to 60 ms. Run 100 ms.
Recording: at 0.1, 0.5 and 0.9 of the length.

Exact answer (sealed ends, current I at position X0, with X = x/λ, T = t/τ after switch-on,
L = length/λ, R∞ = r_a λ, k_n = nπ/L):

    V(X,T) − e = I R∞ [ cosh(X<) cosh(L − X>) / sinh(L)
                        − (1/L) e^(−T)
                        − (2/L) Σ_{n≥1} cos(k_n X0) cos(k_n X) e^(−(1 + k_n²) T) / (1 + k_n²) ]

where X< and X> are the smaller and larger of X and X0. Switch-off is the same response
subtracted, 50 ms later. Before it is used, the formula will be checked against its own steady
state and against a numerical integration of its time derivative.
D is the steady deflection at the injection site.

This cell needs a single section with many compartments and no soma, which `sim/cell.js` does not
allow yet. That option will be added before this group is run.

- **B1** steady state in space. dt = 0.025 ms, stimulus left on, compared at t = 200 ms, with
  5, 15, 45 and 135 compartments. Error = largest |ΔV| over the three sites. Each of the three
  error ratios (tripling the count) must be between 7 and 11. (A second-order method gives 9.)
- **B2** time course, 135 compartments, dt = 0.025 ms. Judged from 1 ms after each switch
  (11 to 60 ms and 61 to 100 ms): max |ΔV| ≤ 0.25 % of D.
  (Expected: about 0.1 % of D. The first millisecond after a switch is left out of the judgment
  because the exact voltage at the injection site rises like √t there, and a first-order method
  is poor for a few steps. The largest error over the whole run is reported, not judged.)
- **B3** convergence in time, 405 compartments, dt = 0.05, 0.025, 0.0125, 0.00625 ms. Error as in
  B2. Each of the three error ratios must be between 1.7 and 2.3.
- **B4** this simulator against NEURON, 135 compartments, dt = 0.025 ms: Tight tier, whole run.

## Group C: one Hodgkin–Huxley compartment

Cell: a single compartment, length = diameter = 20 µm, NEURON's `hh` defaults (gnabar 0.12,
gkbar 0.036, gl 0.0003 S/cm², el −54.3 mV, ena 50 mV, ek −77 mV), cm = 1 µF/cm². Start at −65 mV.
Stimulus from 10 ms to 60 ms. Run 100 ms. dt = 0.025 ms.

| Test | Current | Temperature | Block |
|---|---|---|---|
| C1 | 0.02 nA | 6.3 °C | none |
| C2 | 0.05 nA | 6.3 °C | none |
| C3 | 0.1 nA | 6.3 °C | none |
| C4 | 0.2 nA | 6.3 °C | none |
| C5 | 0.2 nA | 16.3 °C | none |
| C6 | 0.2 nA | 26.3 °C | none |
| C7 | 0.2 nA | 6.3 °C | sodium channels blocked |
| C8 | 0.2 nA | 6.3 °C | potassium channels blocked |
| C9 | none | 6.3 °C | none |

- **C1 to C9** this simulator against NEURON: Tight tier.
- **C10** convergence, case C4. Reference: NEURON's variable-step method (CVODE) with absolute
  tolerance 1e-10. dt = 0.025, 0.0125, 0.00625, 0.003125, 0.0015625 ms. Error = largest difference
  in spike time from the reference, over all spikes. Each of the four error ratios must be between
  1.7 and 2.3, for this simulator and, separately, for NEURON's fixed step. A ratio is judged only
  if the larger of its two errors is above 0.0001 ms; otherwise it is reported as "below the floor".
- **C11** at each dt of C10, this simulator against NEURON's fixed step: Tight tier.

## Group D: ball and stick, and a fork

Ra = 100 Ω·cm, cm = 1 µF/cm², 6.3 °C, start at −65 mV, dt = 0.025 ms, compartments by the
d_lambda rule (0.1 at 100 Hz). Stimulus from 10 ms to 60 ms. Run 100 ms.

Membrane sets, used here and in group R:

- **Set A, all active**: NEURON's `hh` defaults everywhere.
- **Set B, passive dendrites**: `hh` defaults on the soma and axon (SWC types 1 and 2); every
  other section passive with g = 0.0001 S/cm², e = −65 mV.

**Ball and stick**: a soma (one sample, radius 10 µm) and one dendrite, 600 µm long, 2 µm in
diameter. Recording: soma, and the dendrite at 0.1, 0.5 and 0.9 of its length.

| Test | Set | Electrode | Current |
|---|---|---|---|
| D1 | A | soma | 0.1 nA |
| D2 | A | soma | 0.3 nA |
| D3 | A | soma | 1.0 nA |
| D4 | A | dendrite at 0.9 | 0.3 nA |
| D5 | B | soma | 0.3 nA |
| D6 | B | dendrite at 0.9 | 0.3 nA |

**Fork**: the same soma; a trunk 300 µm long and 2 µm in diameter that splits into two unequal
branches: one 300 µm long tapering from 1.4 µm to 0.6 µm over four samples, one 200 µm long and
1 µm in diameter. This tests the junction and tapering. Recording: soma, trunk at 0.5, each branch
at 0.5 and 0.9.

| Test | Set | Electrode | Current |
|---|---|---|---|
| D7 | A | soma | 0.3 nA |
| D8 | B | soma | 0.3 nA |
| D9 | A | tapering branch at 0.9 | 0.2 nA |

- **D1 to D9** this simulator against NEURON: Tight tier. Geometry tests G1 to G3 run first.
- **D10** convergence, case D2, as C10 (same dt list, same reference method, same rule), with
  spike times taken at the soma and at 0.9 of the dendrite.

## Group R: three real cells

**Choosing the cells** (to be done before any of their results exist, and recorded in CELLS.md):

- From NeuroMorpho.Org, in its standardised SWC form.
- The file must load under the stated rules without being refused (soma at the root; one sample,
  three samples or an unbranched chain).
- Three cells of clearly increasing size, counted in compartments under the d_lambda rule with the
  settings below: the smallest under 500, the largest over 3000, the middle one in between.
- For each: its NeuroMorpho ID and name, the licence or terms of use, and the citations its terms
  require. Every repair the reader makes to the file is listed.
- If a chosen cell cannot be loaded, that is recorded and another is chosen by the same criteria.

Settings: Ra = 100 Ω·cm, cm = 1 µF/cm², start at −65 mV, dt = 0.025 ms, d_lambda rule
(0.1 at 100 Hz). Stimulus from 10 ms to 60 ms. Run 100 ms.

**Current strengths.** For each cell and each membrane set, the threshold current I_th is found
with this simulator alone: the smallest current at the soma, to two significant figures, for which
the soma fires at least once (a search by halving, 6.3 °C). Tests use 0.5, 1.2 and 2 times I_th.
This search only picks the stimulus; it is not a comparison.

**Sites.** The soma, plus four dendritic sites fixed by rule: order all non-soma sections by the
path distance from the soma to the section's middle, and take the sections at the 25th, 50th, 75th
and 100th percentile; record at the middle compartment of each. The 100th-percentile site is the
"far site". The electrode's own compartment is always recorded too.

For each of the three cells:

| Test | Set | Electrode | Current | Temperature | Block |
|---|---|---|---|---|---|
| R·1 | A | soma | 0.5 × I_th | 6.3 °C | none |
| R·2 | A | soma | 1.2 × I_th | 6.3 °C | none |
| R·3 | A | soma | 2 × I_th | 6.3 °C | none |
| R·4 | A | soma | 2 × I_th | 6.3 °C | sodium blocked |
| R·5 | A | soma | 2 × I_th | 6.3 °C | potassium blocked |
| R·6 | A | soma | 2 × I_th | 16.3 °C | none |
| R·7 | A | far site | 2 × I_th | 6.3 °C | none |
| R·8 | B | soma | 0.5 × I_th | 6.3 °C | none |
| R·9 | B | soma | 1.2 × I_th | 6.3 °C | none |
| R·10 | B | soma | 2 × I_th | 6.3 °C | none |
| R·11 | B | far site | 2 × I_th | 6.3 °C | none |

(R1·1 to R1·11 for the smallest cell, R2·… for the middle one, R3·… for the largest. I_th is the
value for that cell and that set.)

- **All 33** this simulator against NEURON: Tight tier, over all six or seven recorded sites.
  Geometry tests G1 to G3 run first for each cell.
- **R1·12** convergence on the smallest cell, case R1·3, as C10, with spike times at the soma and
  the far site.

## Group N: NEURON as most people run it (lookup tables on)

NEURON's `hh` normally reads its rate functions from tables with 1 mV spacing. That is a small,
deliberate approximation inside NEURON. These tests show how far this simulator is from NEURON's
default behaviour, which is the comparison a NEURON user would make without changing settings.

- **N1** case C1 (below threshold), tables on: max |ΔV| ≤ 0.1 mV.
- **N2** case C4, tables on: spike counts equal; max |Δt_spike| ≤ 0.025 ms (one time step).
- **N3** case D2, tables on: spike counts equal at every site; max |Δt_spike| ≤ 0.025 ms.
- **N4** case R1·3, tables on: spike counts equal at every site; max |Δt_spike| ≤ 0.025 ms.

max |ΔV| is also reported for N2 to N4 but not judged: a spike that is 0.01 ms late differs by
several mV on its upstroke, so that number mostly measures the time shift.

## Group W: the browser gives the same numbers as Node

- **W1** once the page exists: cases C4, D2 and R1·3 run in the page's Web Worker in a real
  browser. Against the Node run of the same case: max |ΔV| ≤ 1e-9 mV. (Same code and same
  arithmetic, so the expected difference is zero or the last digit.)

## What the claim will be

If the Tight tests pass, the README will say: "runs entirely in the browser and agrees with NEURON
9.0.2 to within X mV and Y ms on these cells under these conditions", where X and Y are the
largest measured values across groups C, D and R, and "these conditions" are the ones listed here
(fixed step, same compartments, tables off, these membrane settings, these currents, these
temperatures). Group N's numbers will be stated next to it. Nothing is claimed outside those
conditions.

## One command

`./validate.sh` will rebuild everything from scratch: create the Python environment if missing,
write the cell files, run this simulator, run NEURON, compute every measure, and write
VALIDATION.md with its tables and plots. It will print the versions of Node, Python and NEURON it
used. It needs the network only the first time, to install NEURON and to fetch the three SWC files
(which are then kept in the folder).

## After the plan: an attempt to break it

When the tests above are recorded, a reviewer starting from a fresh context will be asked to find
a case where the two simulators disagree by more than the Tight threshold (odd shapes, extreme
parameters, large time steps, long runs). Whatever it finds is reported in VALIDATION.md, whether
or not it is flattering.
