# The model, its rules and its units

This file states what the simulator computes. The code is in `sim/`; each file opens with the
same rules in comments. Nothing here has been compared with NEURON yet (see "Not yet checked").

## Every unit

| Quantity | Unit | Where |
|---|---|---|
| Position, length, diameter, radius | µm (micrometre) | SWC files, sections |
| Membrane area | µm² | per compartment |
| Time, time step `dt`, time constants | ms | everywhere |
| Voltage, reversal potentials | mV | everywhere |
| Temperature `celsius` | °C | gate rates only |
| Specific capacitance `cm` | µF/cm² | input |
| Axial resistivity `Ra` | Ω·cm | input |
| Channel densities `gnabar`, `gkbar`, `gl`, `g` (passive) | S/cm² | input |
| Capacitance of a compartment | nF | solver |
| Conductance of a compartment or between two | µS | solver |
| Axial resistance | MΩ | geometry |
| Current (ion, axial, electrode) | nA | solver |
| Gate rates α, β | 1/ms | gates |
| Gates m, h, n | no unit, 0 to 1 | gates |
| Charge (in tests) | pC = nA × ms = nF × mV | tests |

The solver's units fit together without extra factors: nF × mV / ms = nA, and µS × mV = nA.

Conversions from the inputs (all in `sim/cell.js` and `sim/geometry.js`):

- capacitance [nF] = cm [µF/cm²] × area [µm²] × 1e-5
- conductance [µS] = density [S/cm²] × area [µm²] × 1e-2
- axial resistance [MΩ] = Ra [Ω·cm] × 4/π × 1e-2 × ∫ dx / d² [1/µm]

Each conversion has a self-test that redoes it from SI units.

## From an SWC file to sections (`sim/swc.js`)

1. **Soma.** The type-1 samples connected to the root are the soma. It is one section: a cylinder
   with length = diameter = 2 × the root radius if the file has one soma sample or the
   three-sample NeuroMorpho form; the samples themselves, as truncated cones, if they form an
   unbranched chain.
2. **Sections.** A section is the longest unbranched run of samples of one type. It ends at a
   branch point, at a tip, or where the type changes.
3. **Where a section starts.** On the soma: at its own first sample, attached to the middle of the
   soma. Elsewhere: at its parent sample's position with the diameter of its own first sample,
   attached to the end of its parent section.
4. **Repairs, always reported.** Radii under 0.01 µm are raised to 0.01 µm. Points at the same
   position are merged. Samples not connected to the soma root are left out.
5. **Refused.** No soma at the root; a branched soma; a parent that is not in the file.

## From sections to compartments (`sim/geometry.js`, `sim/cell.js`)

- Between two points the diameter changes linearly, so each piece is a truncated cone.
- A section is cut into `nseg` compartments of equal path length. The default count follows
  NEURON's d_lambda rule: `nseg` is the smallest odd number that keeps every compartment shorter
  than 0.1 of the length constant at 100 Hz, λ = 1e5 √(d / (4π f Ra cm)) µm. The soma is always
  one compartment.
- A compartment's area is the summed side area of the cone pieces inside it. Its voltage lives at
  its middle; the axial resistance of each half is the exact integral of dx/d² over that half.
- Each compartment is a node. A section with branches at its far end gets one more node there, a
  junction with no membrane. Sections on the soma connect straight to the soma node.
- The conductance between a node and its parent is 1 / (the resistance of the half compartments
  between their middles).
- Nodes are numbered parent-first (Hines ordering).

## The equations (`sim/solver.js`, `sim/hh.js`)

For node i:

    C_i dV_i/dt = − I_ion,i + I_electrode,i + Σ_j g_ij (V_j − V_i)

    I_ion = gNa m³ h (V − ENa) + gK n⁴ (V − EK) + gL (V − EL)

    dx/dt = (x_inf(V) − x) / tau_x(V)      for x = m, h, n

The rate functions are those of Hodgkin and Huxley (1952) with rest near −65 mV, in the form of
NEURON's `hh` mechanism. Defaults (NEURON's): gnabar 0.12, gkbar 0.036, gl 0.0003 S/cm²,
ENa 50, EK −77, EL −54.3 mV, cm 1 µF/cm², Ra 35.4 Ω·cm, 6.3 °C. Passive membrane has only the
leak term (defaults g 0.001 S/cm², e −70 mV).

Temperature multiplies every gate rate by q10 = 3^((celsius − 6.3)/10). It changes nothing else.

Channel blocks multiply gNa or gK by (1 − fraction blocked).

## One time step

1. **Voltage, implicit (backward) Euler.** With gates held at their present values, solve

       (C_i/dt + G_i + Σ_j g_ij) dV_i − Σ_j g_ij dV_j = −I_ion,i(V) + I_electrode,i + Σ_j g_ij (V_j − V_i)

   for the changes dV, then V ← V + dV. An electrode counts as on if the middle of the step,
   t + dt/2, is inside its on-time. The equations are solved exactly in two sweeps over the tree
   (tips to soma, soma to tips), so the cost is proportional to the number of nodes.
2. **Gates.** With the new voltage: x ← x + (1 − exp(−dt/tau_x)) (x_inf − x).

At the start every node is at `vInit` (default −65 mV) and every gate is at its resting value for
that voltage.

The method is stable at any `dt`. Its error is expected to shrink in proportion to `dt`; that is
to be shown in the validation, not assumed.

## Measured so far (self-tests, `node tests/selftest.js`)

- 35 of 35 checks pass. They cover the file reader, areas and resistances against closed forms,
  unit conversions against SI, the tree solve against a dense solve of the same equations,
  conservation of charge, and a few "does it behave like a neuron" checks.
- Speed (`node tools/bench.js`, Node 26 on the Apple M5 Pro, one run): about 35 ns per node per
  step, flat from 200 to 30,000 nodes, so time per step is proportional to cell size. A fully
  active cell of 3,761 nodes at dt = 0.025 ms ran about 184 ms of cell time per second.
  This is a measurement in Node; the browser figure has not been measured.

## Not yet checked

These are design choices made so that the simulator *should* line up with NEURON. Whether it does
is what the validation is for.

- That the rate expressions and default values here are the ones in the `hh.mod` and `pas.mod`
  shipped with NEURON 9.0.2. They were written from memory of those files and must be read against
  the installed copies in Phase 3.
- That NEURON gives the same areas and axial resistances for the same 3D points.
- That NEURON treats a section attached to the middle of the soma the way this code does.
- That the order of operations in a step matches NEURON's fixed-step method.
- NEURON's `hh` uses lookup tables for the rate functions unless told not to; this code evaluates
  them exactly. The reference runs will need the tables switched off, or the table error will
  show up as a difference. This goes into VALIDATION_PLAN.md.

## What this does not model (so far)

Synapses; any channel other than Hodgkin–Huxley sodium, potassium and leak; changes in ion
concentrations (reversal potentials are fixed); different Ra or cm in different parts of the cell;
cells without a soma; branched somas; extracellular fields; channel noise.
