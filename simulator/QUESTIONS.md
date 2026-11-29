# Twenty questions a sceptical expert might ask

Short answers, each with the file that holds the evidence. Numbers are from `VALIDATION.md` as
generated on 22 November 2026.

## About the claim

**1. Is this new?**
No such claim is made. Branching neurons have been simulated in a browser before, by Arbor
Online Playground (2022) and Dendrite Garden (2026) among others, and several tools do it with a
server. What a limited search did not find is a no-code offline page whose own browser code is
validated against NEURON with published numbers and a one-command rerun.
Evidence: `PRIOR_WORK.md`, README "Prior work".

**2. Why not just run Arbor or NEURON in the browser?**
Arbor's WebAssembly port exists and is a far more capable simulator. It is a Python editor
aimed at people who write code, and when tried on 20 November 2026 its examples stopped with an
error until one line was edited. No WebAssembly build of NEURON was found. This project is a
small solver that can be read end to end, with an error table. It is a different thing, not a
better one.
Evidence: `PRIOR_WORK.md` (what was seen when Arbor Online was run).

**3. You copied NEURON's method. Isn't agreement with NEURON then trivial?**
Agreement was the design goal, so it is expected, but it is not automatic: an independent
program in another language has to get every area, resistance, rate and the order of operations
right to agree to a billionth of a millivolt. Several real mismatches were caught on the way:
the branch-start rule and single-precision lengths by the planned tests, and the way time is
summed and four file-reading rules by the review. Agreement with NEURON does not show the method
is accurate. That is shown separately, against exact formulas and by halving the time step.
Evidence: `VALIDATION.md` groups A, B and the convergence tables; `DECISIONS.md` (Phase 3).

**4. How do I know both simulators were given the same problem?**
NEURON builds each cell from a file this simulator writes (3D points and compartment counts).
Before any voltage is compared, every compartment's area and axial resistance is compared with
NEURON's own values (agreement to about 1 part in 10¹⁴), and NEURON's own compartment rule is
checked to give the same counts. Separately, NEURON was made to read the three SWC files with
its own importer; it built the same sections and compartments.
Evidence: `VALIDATION.md` group G and "NEURON reads the SWC files itself"; `validation/neuron_ref.py`.

## About the tests

**5. Why is the pass mark 0.001 mV, and was it chosen after seeing results?**
It was committed before NEURON was installed. The reasoning then: rounding alone should give
far less, and any real model mismatch should give 0.01 mV or more. Measured: 5.0 × 10⁻⁹ mV at
worst, and the deliberate mistakes gave 0.46 mV or more.
Evidence: `VALIDATION_PLAN.md`; `git log` (the plan's commit precedes every comparison).

**6. Could these tests pass even if the simulator were wrong?**
Four controls put one small, known mistake into the simulator: a leak potential off by 0.01 mV,
a stimulus one step late, a dendrite attached to the end of the soma, a temperature off by
0.1 °C. The 0.001 mV test failed in all four, as it should. The controls were added after the
first results and are labelled so.
Evidence: `VALIDATION.md` "would the tests notice a mistake?"; `validation/judge.js` (controls).

**7. What failed?**
Two planned tests (N2, N3): against NEURON with its lookup tables on, spike times drift by
0.029 and 0.068 ms over 100 ms, above the 0.025 ms pass mark. And the geometry tests failed on
the first run of the real cells (differences up to 5.9 × 10⁻⁸ against 10⁻⁹), which was traced
to single-precision subtraction in NEURON and fixed. Nothing was dropped or re-thresholded.
Evidence: `VALIDATION.md` "Failures"; `validation/history/`.

**8. Switching NEURON's lookup tables off looks like tuning the reference to agree. Is it?**
The tables are an approximation inside NEURON, not part of the model, so leaving them on would
measure the table. The decision was written into the plan before any run, together with a
separate group of tests with tables on, and those results are published, including the two
failures. NEURON with tables on differs from NEURON with tables off by the same amount.
Evidence: `VALIDATION_PLAN.md` group N; `VALIDATION.md` "Failures".

**9. How accurate is it in absolute terms, not just relative to NEURON?**
For the passive cylinder at the usual time step the error is 0.089 % of the voltage change, and
0.046 % for a single compartment. For spiking cases there is no exact formula; against NEURON's
variable-step method at a very tight tolerance, spike times at dt = 0.025 ms are off by 0.03 to
0.25 ms in the three convergence tests, and the error halves each time the step is halved. It
grows with warmer and longer runs: the review measured 0.55 ms at 16.3 °C and about 10 ms over a
2-second train.
Evidence: `VALIDATION.md` A1, B2, C10, D10, R1·12 and figure 3; `review/REVIEW.md` (d).

**10. Why a first-order method?**
It is NEURON's default, it is stable at any time step, and matching it makes a step-for-step
comparison possible. The cost is the error in question 9. A second-order option is not
implemented.
Evidence: `MODEL.md` "One time step"; `sim/solver.js`.

**11. Are the compartments small enough?**
They follow NEURON's d_lambda rule (0.1 at 100 Hz). For the passive cylinder, tripling the
number of compartments cuts the error ninefold, as a second-order spatial method should. On the
real cells the compartments were not refined beyond the rule, so the spatial error there is not
measured. That is a limit.
Evidence: `VALIDATION.md` B1; README "Limits of the validation".

## About the model

**12. Are squid-axon channels a sensible model for a monkey pyramidal cell?**
No, and it is not presented as one. The shapes are real; the membrane is the textbook
Hodgkin–Huxley model, uniform over the cell. The point is to teach how voltage spreads in a
real shape and to have something NEURON can be compared with exactly.
Evidence: README "What this does not model"; the page's footer.

**13. How is temperature handled?**
Every gate rate is multiplied by 3^((T − 6.3)/10), as in NEURON's `hh` mechanism. Nothing else
depends on temperature. Tested at 6.3, 16.3 and 26.3 °C on one compartment and at 16.3 °C on the
real cells.
Evidence: `sim/hh.js`; `VALIDATION.md` C5, C6, R·6.

**14. Were the three cells picked because they behaved well?**
They were chosen and committed before any of them was simulated. Every file that was downloaded
is listed with what happened to it. The smallest has database ID 1; the largest was chosen by a
rule (lowest ID among all cells with at least 3,000 branches that met the criteria). Two
criteria were added at selection time and are stated: measured diameters, and a one- or
three-point soma.
Evidence: `CELLS.md`; `git log` (the commit that adds `CELLS.md`).

**15. What was changed in the shapes, and what could not be loaded?**
Points with radius below 0.01 µm are raised to 0.01 µm (52 points in the smallest cell, 5 in the
largest). Coordinates are held in single precision, as NEURON holds them. Seven of the 20 files
tried were refused because the soma is a branched set of points, which the reader does not
handle.
Evidence: `CELLS.md`; `sim/swc.js`.

**16. Were the currents and recording sites chosen to look good?**
Both follow rules fixed in the plan: currents are 0.5, 1.2 and 2 times a threshold found by a
stated search, and sites are at fixed percentiles of distance from the soma. A consequence that
was not foreseen: with these channels most real-cell cases fire only one spike, so long spike
trains were tested on the simple cells only.
Evidence: `VALIDATION_PLAN.md` group R; `validation/threshold.js`; `VALIDATION.md` group R.

## About the page

**17. Does the page run the code that was validated, and does it really work offline?**
The page's Web Worker runs a generated copy of the `sim/` files; a self-test fails if the copy
is out of date. Three validation cases run in that Worker in Chrome agree with Node to
1.5 × 10⁻¹¹ mV. The page was opened from disk with the network switched off and made no network
request.
Evidence: `VALIDATION.md` group W; `tools/w1.js`; `tools/page_test.js`; `tests/selftest.js`.

**18. Is it fast enough to be usable on a large cell?**
On the laptop it was built on, the 4,974-compartment cell ran about 59 ms of cell time per
second while drawing 60 frames per second, in headless Chrome. One measurement on one machine.
The cost per step grows in proportion to the number of compartments.
Evidence: `tools/page_test.js` output; `tools/bench.js`; `MODEL.md`.

**19. Can I reproduce every number?**
`./validate.sh` reruns everything and rewrites `VALIDATION.md`, printing the versions it used.
It needs the network once, to install NEURON into a folder inside the project. The three cell
files are included with checksums.
Evidence: `validate.sh`; `CELLS.md`.

## About who checked it

**20. An AI wrote the simulator and the tests. Who checked the checker?**
Three things, none of them a person. NEURON, which the AI did not write, is the reference. Pass
marks were committed before any comparison, and the controls show the comparison can fail.
And a separate AI agent, with no knowledge of how the work was done, was told to break the
claim. It found real faults: timekeeping at a step middle, NaN at absurd currents that the
judge would have passed, and four SWC-reading differences. They were fixed and everything was
rerun. It also found limits that cannot be fixed (rounding magnified by some settings, currents
at a threshold), which are now in the claim's conditions. Its report is kept exactly as it
wrote it. A human expert's review has not been done, and would be the next step.
Evidence: `review/REVIEW.md`; `DISCLOSURE.md`; `VALIDATION.md` "The attempt to break it".
