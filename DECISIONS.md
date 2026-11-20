# Decisions

Each entry: what was decided, and why. Newest last.

## 20 Nov 2026

- **Step 0 done before any code.** The brief requires it, and the result changes how the project
  may be described (see PRIOR_WORK.md).
- **The slice is judged narrower, not gone.** Arbor Online (2022) already simulates branching
  cells from SWC files in the browser and ships a NEURON overlay example; Dendrite Garden
  (Oct 2026) simulates reconstructed cells on WebGPU. Neither publishes error numbers against
  NEURON for the browser code, and neither is a no-code offline page with a movable electrode on a
  user-chosen NeuroMorpho cell. Reason for not calling it gone: the brief's claim is about agreement
  with NEURON under stated conditions, and that evidence was not found elsewhere. This is the
  builder's judgment; the owner decides whether to go on.
- **The brief's sentence that all client-side tools were single-compartment is retired.** It is
  false and must not be repeated in any file.
- **Stopped at the end of Phase 0 for the owner's decision.** The brief says to stop at each phase
  end, and to stop outright if the slice is gone. Because the finding is mixed, the owner should
  choose before any more time is spent.
- **NEURON is not installed yet.** Installing is Phase 3 work and would be wasted if the owner
  stops here.

## 20 Nov 2026, Phase 1 (solver core)

- **Same compartment layout as NEURON.** Compartment voltages at compartment middles, half
  resistances kept apart, a zero-area junction node where a section branches. Reason: if the two
  simulators solve the same set of equations on the same nodes, any difference left is numerical,
  and traces can be compared compartment by compartment.
- **Same order of operations as NEURON's fixed-step method**: voltage first with the present
  gates, then gates with the new voltage; electrode judged at the middle of the step. Reason: the
  earlier project updated gates first, which is equally valid but would show up as a half-step
  shift against NEURON and hide real errors behind a known one.
- **The linear system is solved for the change in voltage**, not the new voltage. Reason: less
  rounding error, and it is how NEURON does it.
- **Units nA, µS, nF, mV, ms inside the solver.** Reason: they combine with no conversion
  factors, so there is no factor to get wrong in the step itself. Conversions happen once, when
  the cell is built, and each has a test against SI.
- **The soma is always one compartment, and sections on the soma attach to its middle.** Reason:
  a soma is close to isopotential, and it removes any question of which end of the soma a
  dendrite hangs from.
- **A branch starts at the branch point with its own first diameter** (not the parent sample's).
  Reason: as far as the builder recalls, this is what NEURON's own SWC import does (not yet checked
  against its source; to be checked in Phase 3). The other
  common reading (a cone from the parent's radius, as Arbor does) is equally defensible; it is a
  convention, and it is stated in MODEL.md.
- **A section on the soma starts at its own first sample.** Reason: the stretch back to the soma
  sample lies inside the soma and would double-count membrane.
- **d_lambda rule with 0.1 at 100 Hz, odd counts.** Reason: it is NEURON's documented standard
  rule, so it needs no defence beyond a citation, and it adapts to diameter.
- **Radii under 0.01 µm are raised and reported, not refused.** Reason: zero radii occur in real
  files and would make the axial resistance infinite. The count is always shown.
- **Temperature scales the gate rates only; reversal potentials are fixed.** Reason: this is what
  NEURON's `hh` does. Stated as a limit.
- **Rate functions are evaluated exactly, with no lookup table.** Reason: exactness first. NEURON
  uses tables by default, so the reference must switch them off.
- **Self-tests stop short of accuracy comparisons.** They check arithmetic and bookkeeping only
  (closed-form areas, a dense solve of the same equations, charge conservation). Reason: the brief
  requires thresholds to be fixed in VALIDATION_PLAN.md before any comparison is run.
- **Plain scripts sharing one `NV` object, no modules, no build tools.** Reason: the page must
  open by double-click, and browsers refuse ES modules from `file://`.
- **Reused from the earlier project** (`neuron-firing/js/model.js`): the handling of the two
  removable singularities in the rate functions, the Q10 form, the exponential gate update, and
  the idea of one implicit linear solve per step. Rewritten, not copied, because the old step order
  differs and the old code handles chains only. The leak reversal is NEURON's −54.3 mV here, not
  the earlier project's −54.387 mV.
- **Limits accepted for now:** no cells without a soma, no branched somas, one Ra and one cm for
  the whole cell.
