# The model, its rules and its units

This file states what the simulator computes. The code is in `sim/`; each file opens with the
same rules in comments. What has been checked against NEURON so far, and what has not, is listed
under "Checked against NEURON" near the end; the numbers are in VALIDATION.md.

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
   soma. Elsewhere: at its parent sample, with the parent sample's position and diameter, attached
   to the end of its parent section. So the first piece of a branch is a cone from the parent's
   diameter to the branch's first diameter. Exception: if the parent sample is of soma type (1)
   and the branch is not, the branch starts with its own first diameter. These rules follow
   NEURON's own SWC importer (`read_swc.hoc` in NEURON 9.0.2). It does not follow that importer
   everywhere; the differences are listed under "Not checked, or known to differ".
   A three-sample soma counts as a sphere only under NeuroMorpho's convention as NEURON checks
   it: two side samples on the root, with no children, the same radius as the root, together
   one diameter long (within 1 %). Otherwise the file is refused as a branched soma. A sphere's
   end points are rounded as NEURON rounds them.
4. **Repairs, always reported.** Radii under 0.01 µm are raised to 0.01 µm. A point that repeats
   the one before it (same position and diameter) is merged; one at the same position with a
   different diameter is kept, as a step in diameter. Samples not connected to the soma root are
   left out.
5. **Single precision.** Every coordinate and diameter is rounded to single precision (about 7
   significant digits), because NEURON stores 3D points that way. SWC files carry fewer digits, so
   nothing measured is lost, and both simulators hold the same numbers. For the same reason the
   differences between neighbouring points are rounded to single precision before a length is
   computed (`arcLengths` in `sim/geometry.js`).
6. **Refused.** No soma at the root; a branched soma; a parent that is not in the file.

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

As in NEURON's model code, `exp` of an argument above 700 is taken as exp(700) and below −700 as
0. This matters only at absurd voltages (beyond about −14,000 mV).

Channel blocks multiply gNa or gK by (1 − fraction blocked).

## One time step

1. **Voltage, implicit (backward) Euler.** With gates held at their present values, solve

       (C_i/dt + G_i + Σ_j g_ij) dV_i − Σ_j g_ij dV_j = −I_ion,i(V) + I_electrode,i + Σ_j g_ij (V_j − V_i)

   for the changes dV, then V ← V + dV. An electrode counts as on if the middle of the step,
   t + dt/2, is inside its on-time. Time is a running sum of half-steps, as in NEURON, so that a
   switch time that falls exactly on a step's middle lands on the same side in both. The equations are solved exactly in two sweeps over the tree
   (tips to soma, soma to tips), so the cost is proportional to the number of nodes.
2. **Gates.** With the new voltage: x ← x + (1 − exp(−dt/tau_x)) (x_inf − x).

At the start every node is at `vInit` (default −65 mV) and every gate is at its resting value for
that voltage.

The method is stable at any `dt`. Its error is expected to shrink in proportion to `dt`; that is
to be shown in the validation, not assumed.

## Measured so far (self-tests, `node tests/selftest.js`)

- 38 of 38 checks pass. They cover the file reader, areas and resistances against closed forms,
  unit conversions against SI, the tree solve against a dense solve of the same equations,
  conservation of charge, and a few "does it behave like a neuron" checks.
- Speed (`node tools/bench.js`, Node 26 on the Apple M5 Pro, one run): about 35 ns per node per
  step, flat from 200 to 30,000 nodes, so time per step is proportional to cell size. A fully
  active cell of 3,761 nodes at dt = 0.025 ms ran about 184 ms of cell time per second.
  This is a measurement in Node.
- In the page (headless Chrome on the same laptop, one run): the 4,974-compartment cell ran
  about 59 ms of cell time per second while drawing 60 frames per second.

## Checked against NEURON (Phases 3 and 4, 21 and 22 Nov 2026)

Read against the files installed with NEURON 9.0.2:

- `hh.mod`: the rate expressions, the `vtrap` guard, q10, the starting values of the gates and the
  defaults are the same as in `sim/hh.js`.
- `passive.mod`: the same leak current and defaults.
- `stim.mod` (the current electrode): on while `del <= t < del + dur`, as here.
- `stdlib.hoc`: `lambda_f`, used by the d_lambda rule, is the same expression as `NV.lambdaF`.
- `read_swc.hoc`: showed that the Phase 1 rule for where a branch starts was wrong (it used the
  branch's own first diameter). The code was changed to the importer's rule before any comparison.

Measured (numbers in VALIDATION.md):

- Areas and axial resistances of every compartment agree with `seg.area()` and `seg.ri()` to
  about 1 part in 10^12 or better, including sections joined to the middle of the soma and far
  ends, on the test cells and the three real cells (after the single-precision length fix).
- NEURON's own d_lambda rule gives the same compartment count for every section tested.
- With the same compartments, the same time step and NEURON's lookup tables off, voltages agree
  to 5 × 10^-9 mV or better in every planned case. That confirms the order of operations in a
  step for these cases.

Not checked, or known to differ:

- **Chain somas.** For a soma given as a chain of samples, NEURON's importer joins a neurite on
  the first or last soma sample to that end of the soma, and starts it at that soma sample. This
  code joins every neurite to the soma's middle and starts it at its own first sample. So the
  neurite's length and area differ as well as the resistance to the soma: the review measured
  up to 3.3 % in membrane area and 72 mV on small test cells. One-sample and conforming
  three-sample somas are handled the same way in both.
- **Files not written depth-first.** NEURON's importer ends a section wherever a child is not on
  the next line, so a file written breadth-first gives it more, shorter sections, and the
  d_lambda rule then picks different compartment counts. This code builds the same sections
  whatever the line order. The shape is the same; the compartments are not.
- **Other soma forms through NEURON's importer.** For the three real cells (all three-sample
  somas) NEURON's own importer was given the files and built the same sections and compartments
  (VALIDATION.md, "NEURON reads the SWC files itself"). One-sample somas, chain somas and other
  unusual files were not compared this way in the planned tests; see `review/REVIEW.md` for what
  the separate review tried.
- **Branched somas.** Refused by the reader. NEURON's importer accepts them (as several soma
  sections).
- **NEURON's default lookup tables.** With tables on, NEURON's spike times drift from its own
  tables-off result (and so from this simulator) by a few hundredths of a millisecond over 100 ms.
  Tests N2 and N3 failed their threshold because of this. See VALIDATION.md.

## What this does not model (so far)

Synapses; any channel other than Hodgkin–Huxley sodium, potassium and leak; changes in ion
concentrations (reversal potentials are fixed); different Ra or cm in different parts of the cell;
cells without a soma; branched somas; extracellular fields; channel noise.
