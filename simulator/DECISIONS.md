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
  **Reversed on 21 Nov 2026 (Phase 3): the recollection was wrong. See below.**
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

## 21 Nov 2026, Phase 2 (validation plan)

- **Two kinds of test, kept apart.** Against exact formulas the question is "is the method
  accurate"; against NEURON with the same compartments and time step the question is "do the two
  programs solve the same equations". Reason: mixing them would let a real mismatch hide inside
  ordinary time-step error.
- **Tight threshold 0.001 mV and 0.001 ms.** Reason: rounding alone should give far less (the
  builder's estimate is below 1e-6 mV), and every model mismatch the builder could think of gives
  0.01 mV or more. A threshold at rounding level itself would risk failing for reasons that mean
  nothing; a looser one could pass a real mismatch.
- **NEURON's lookup tables are switched off for the main comparison and tested separately.**
  Reason: the tables are an approximation inside NEURON, not part of the model. Leaving them on
  would measure the table, not this simulator. Because a NEURON user's default has them on, group N
  reports that comparison too, with its own stated thresholds.
- **Passive tests use g = 0.0001 S/cm² (τ = 10 ms), not NEURON's default 0.001 (τ = 1 ms).**
  Reason: a 10 ms time constant is typical of real neurons and makes the time-step error small
  enough to see first-order convergence cleanly.
- **The cable test leaves the first millisecond after a switch out of the judgment.** Reason: the
  exact voltage at the injection site starts like √t, where any first-order method is poor for a
  few steps. That largest error is still reported.
- **Current strengths on real cells are multiples of a threshold found with this simulator.**
  Reason: a fixed current would be far above threshold for a small cell and below it for a large
  one. Finding the threshold is a way of choosing the stimulus, not a comparison, and 1.2 times
  threshold is a deliberately sensitive case.
- **Recording sites on real cells are fixed by a rule (distance percentiles).** Reason: so the
  sites cannot be picked after the fact to look good.
- **Convergence is judged against NEURON's variable-step method at a very tight tolerance.**
  Reason: Hodgkin–Huxley has no exact formula, and using this simulator at a tiny step as its own
  reference would prove less.
- **The three real cells are chosen in Phase 4, by criteria fixed now.** Reason: choosing needs
  the licence details and a load check, but the criteria should not be open to adjustment once
  results exist.

## 21 Nov 2026, Phase 3 (NEURON reference and the ladder up to the fork)

Decisions made **before** the first comparison, from reading NEURON 9.0.2's own files:

- **A branch now starts with its parent sample's diameter.** Reason: `read_swc.hoc` replaces the
  first diameter with the branch's own only when the parent is the soma. Everywhere else the
  first point keeps the parent sample's diameter. The Phase 1 rule was a wrong recollection. A
  NEURON user loading the same SWC file should get the same shape as this page, so the importer's
  rule wins.
- **Coordinates and diameters are rounded to single precision.** Reason: NEURON stores 3D points
  that way (`pt3dadd(0.1, ...)` reads back as 0.10000000149). Without this, areas would differ
  from NEURON's at about 1 part in 10^7, a hundred times the geometry pass mark, for a reason
  that has nothing to do with the method. SWC files carry fewer digits than single precision.
- **The fork test cell puts each branch's first sample 1 µm from the branch point.** Reason: under
  the importer's rule a branch begins with a cone from the trunk's 2 µm. The plan describes the
  branches by their own diameters (1.4 to 0.6 µm, and 1 µm); a 1 µm cone keeps that description
  true for all but the first micrometre.
- **A cell that is one unbranched section may have many compartments** (`rootIsCable`). Reason:
  the cable test in the plan needs it. A root with branches is still one compartment.
- **NEURON builds its cells from files this simulator writes** (`validation/out/cells/`), places
  are passed as (section, compartment index), and NEURON's own d_lambda count is computed
  separately and compared. Reason: the plan requires the same compartments; passing an index
  avoids any rounding in "0.9 of the length".
- **The variable-step reference is recorded every 0.001 ms and restarted at the two switch
  times.** Reason: spike times are found by straight-line interpolation, so the samples must be
  dense; and this version of `IClamp` no longer tells the variable-step method where the current
  jumps. The reference is checked by loosening its tolerance a hundredfold (it moves by under
  10^-6 ms).

Decisions made **after** the first results:

- **N2 and N3 are recorded as failures and the thresholds stay.** Reason: the plan's rule. The
  builder's estimate that lookup tables would shift spikes by less than one time step was wrong;
  the measured drift is 0.029 and 0.068 ms.
- **Added diagnostics for N2 and N3, labelled "added later".** NEURON with tables off against
  NEURON with tables on gives the same drift, so the cause is inside NEURON. Reason: a failure
  should be reported with its cause when the cause can be shown.
- **Added four control tests (K1 to K4), labelled "added later".** Each puts one small known
  mistake into this simulator and confirms the 0.001 mV / 0.001 ms test fails. Reason: every
  same-settings comparison passed by seven orders of magnitude, and a sceptic should ask whether
  the test can fail at all.
- **Plots are left for Phase 4.** Reason: the plan's report needs them once, with the real cells.
- **Noted, not fixed: the plan says "groups D, E and R" for the geometry tests. There is no group
  E.** The plan file is left as committed; VALIDATION.md says so.

## 22 Nov 2026, Phase 4 (three real cells)

- **Two selection criteria added before any result existed: measured diameters, and a one- or
  three-sample soma.** Reason: a cell without measured diameters is not a real shape for the
  cable equation; and chain somas attach branches differently in NEURON's importer. Both are
  stated in CELLS.md as additions to the plan.
- **The largest cell was chosen by rule after guesses fell short of 3,000 compartments:** lowest
  database ID among all reconstructions with 3,000 or more branches that meets the criteria.
  Reason: a rule leaves no room for picking a cell that behaves well.
- **The smallest cell keeps its 52 zero-radius points (raised to 0.01 µm).** Reason: the repair
  rule was fixed in Phase 1 and the cell was chosen under it. Dropping the cell for being awkward
  would be choosing by convenience. CELLS.md warns that those stretches are not anatomy.
- **"Fires" in the threshold search means the soma voltage crosses −20 mV upward.** Reason: it is
  the plan's own definition of a spike. It only picks the stimulus.
- **The geometry failure was fixed by matching NEURON's arithmetic, and the failing results were
  kept.** Reason: rule 3 of the plan. The first commit records the failure as run; the second
  makes the fix; `validation/history/` keeps the failing numbers; VALIDATION.md describes both.
  The alternative, leaving a 6e-8 mismatch and recording G as failed for good, would have been
  honest too, but the mismatch was this code's to remove: the test exists to make the two
  simulators hold the same numbers.
- **Added later: NEURON's own importer reads the three SWC files.** Reason: the planned tests give
  NEURON sections this code wrote, so they cannot show that this code reads an SWC file the way a
  NEURON user's NEURON would. Labelled "added later", with the Tight marks applied for reference.
- **Figures are static SVG files written by a script.** Reason: VALIDATION.md is a Markdown file
  and cannot run scripts. Three series colours were checked with a colour-blindness validator.
- **Noted: most real-cell cases fire one spike.** The currents were fixed by rule beforehand, so
  this was not adjusted. It is stated as a limit.

## 22 Nov 2026, Phase 5 (the page)

- **The 3D view is a small WebGL drawing written for this page, not a library.** Reason: no
  outside code to ship or trust, it works offline, and hairline ribbons suit the brief.
  Orthographic projection, so one scale bar is true everywhere.
- **The Worker is started from text (`app/sim.bundle.js`), generated from `sim/`.** Reason: a page
  opened from disk may not start a Worker from a file or read files. A self-test fails if the
  generated text is not the current `sim/` code, so the page cannot drift from what was tested.
- **The three SWC files are embedded in `app/cells.js`.** Reason: same restriction on reading
  files from disk. Their citations are shown on the page, as the licence asks.
- **One accent colour.** Voltage is a single ramp from grey at rest to the accent when
  depolarised (paler below rest). Traces are ink, with the electrode's own trace in the accent,
  and each trace is numbered at its end so identity does not rest on colour.
- **The page runs one protocol: a current step in a run of fixed length.** Reason: it is the
  protocol that was validated. Settings can be changed while it runs.
- **Playwright is installed in `tools/` only, for testing the page in the installed Chrome.**
  Reason: installs stay inside the project; the page itself needs none of it.
- **W1 was not bit-identical (up to 1.5e-11 mV).** The plan's pass mark (1e-9 mV) is met. The
  builder's expectation of exact equality was wrong and is reported as such.

## 22 Nov 2026, Phase 6 (review and documents)

- **The fresh-context review was done by a separate AI agent restricted to a `review/` folder.**
  Reason: the brief asks for a fresh-context review. It was told to break the claim, was not told
  what the builder expected, and could not edit the simulator or the tests. DISCLOSURE.md says
  plainly that it is not a human reviewer.
- **No code licence was chosen.** Reason: that is the owner's decision. The cell files' licence
  (CC BY 4.0) and required citations are recorded.
- **"My part" in DISCLOSURE.md is left empty.** Reason: the brief says so.
- **The review's first run crashed NEURON seven times; it was stopped and resumed with a guard.**
  Each crash opened a "Python quit unexpectedly" window on the owner's screen. The owner chose
  "rerun, skip bad files". Every file is now screened before NEURON sees it, and the run stops at
  the first new crash report. Reason: the crashes were in NEURON's error handling on unusual
  files, and the user's machine comes first.
- **The review's report was committed exactly as delivered, before any change in response.**
  Reason: the record should show what it found, not what was left after fixing.
- **Fixed after the review: timekeeping (running sum of half-steps), `exp` capped as NEURON caps
  it, NaN counted as an infinite difference by the judge, and four SWC-reading rules.** Reason:
  each was a difference from NEURON's arithmetic or rules, or a fault in the judge, the same kind
  of fault rule 3 of the plan allows to be fixed. Thresholds unchanged.
- **Not fixed: chain-shaped somas and breadth-first files are read differently from NEURON's
  importer.** Reason: matching them means copying more of the importer's section-splitting
  rules; it is stated in MODEL.md and the README instead. Three-sample somas that break
  NeuroMorpho's convention are now refused rather than read differently.
- **Rounding magnified by the cell, and currents tuned to a threshold, became conditions of the
  claim.** Reason: NEURON disagrees with itself there, so no fix exists; the honest course is to
  say where the claim stops.

