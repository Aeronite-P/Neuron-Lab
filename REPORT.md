# Report: a neuron simulator in the browser, checked against NEURON

From the first request to the last commit, 10 to 23 November 2026. Written so that it can be read
on its own. The details behind each statement are in the files it names.

## In one paragraph

This folder holds a small neuron simulator, written in JavaScript, that runs entirely in a web
browser on real, branching neuron shapes, and a validation that compares it with NEURON, the
standard research simulator. With the same compartments, the same time step and NEURON's lookup
tables off, the two agree to within **5.0 × 10⁻⁹ mV** in voltage and **3.4 × 10⁻¹² ms** in spike
time on every planned test, from a single compartment up to a real cell of 4,974 compartments.
Of 112 planned tests, **110 passed and 2 failed** (both with NEURON's lookup tables left on). The
pass marks were committed before any comparison was run and were never changed. An independent
AI review then found real faults that the planned tests could not reach; they were fixed, and
what could not be fixed is now written into the claim. Everything is committed in a local git
repository. Nothing has been pushed or published.

---

## Part 1. The earlier project, `neuron-firing` (before this one)

`~/Personal Projects/neuron-firing/` is an earlier three.js explainer of an action potential.
Work on it at the start of this session:

- **Opened it** and checked whether it could be pushed. It had no remote. You asked to wait for
  your green light before pushing, and it has not been pushed.
- **Matched your other public repositories** (Orbit-Lab, Full-Chem-AR-Lab, breast-cancer-prognosis):
  an MIT licence was added as they have; the commit email was already the same as theirs.
- **Calmer text:** the reading card was made smaller, docked on the left and clickable, with its
  lines fading in one after another. Labels now appear one at a time instead of all at once.
- **ATP and ions:** the ATP mark is now neon red (`#ff2e4d`), and the ions glow slightly more.
- These changes are commits `a420d93` and `c1a38a4`. One file there, `NIGHT2_BRIEF.md`, has an
  uncommitted change that was not made in this session; it was left alone.

From then on, `neuron-firing` was read-only. Nothing in it was changed by the work below.

---

## Part 2. The new project, `neuron-validated`

### The brief

You pasted a written brief on 20 November. Its goal: build a neuron simulator that runs entirely
in the visitor's browser (no server, no account, works offline) on a real branching neuron, and
prove with published numbers that it agrees with NEURON. "The validation is the point."

Its main rules:

- Thresholds are written down and committed before any comparison, and are never changed after
  results are seen. Failures are reported with their output.
- Never claim to be "first", "novel" or "state of the art". The claim is exactly "runs entirely in
  the browser and agrees with NEURON to within X on these cells under these conditions."
- Name the server-based tools as prior work. Say what is not modelled. Label every estimate. No
  medical advice.
- Work only inside the project folder. Install only inside it. Local git with small commits, no
  AI co-author lines, never push, publish nothing.
- Stop and report at the end of each phase. At Phase 3 you gave permission to complete every
  phase and report at the end.

Work was split into seven phases, 0 to 6.

### Timeline

| When | Commit | What |
|---|---|---|
| 20 Nov 00:23 | `9306ae6` | Phase 0: prior-work check |
| 20 Nov 00:34–00:38 | `fd240b1` to `05b9f8d` | Phase 1: the simulator core, self-tests, MODEL.md |
| 21 Nov 15:35 | `1728fae` | Phase 2: validation plan, committed before any comparison |
| 21 Nov 22:43 | `620679c` | Two rules corrected after reading NEURON's own files |
| 21 Nov 22:52 | `c7029eb` | Phase 3: NEURON installed, tests on simple cells |
| 22 Nov 00:18 | `7947839` | Three real cells chosen, before any were simulated |
| 22 Nov 00:22 | `2df962f` | Real cells, first run: geometry tests fail (recorded as run) |
| 22 Nov 00:23 | `ba931ce` | The cause fixed |
| 22 Nov 00:30 | `db9f033` | Phase 4 complete: real cells, figures, full VALIDATION.md |
| 22 Nov 00:38 | `42953d3` | Phase 5: the page |
| 22 Nov 00:42 | `58c30c3` | README and explainer documents |
| 22 Nov 00:45–01:03 | (none) | Independent review runs; NEURON crashes 7 times |
| 23 Nov 21:00 | `29a52ae` | The review's report committed exactly as delivered |
| 23 Nov 21:13 | `e976436` | Faults found by the review fixed; claim narrowed |

---

### Phase 0: has this been done already?

About 20 web searches and 30 code-repository queries, written up in `PRIOR_WORK.md`.

- **The brief's assumption was wrong on one point.** It said every tool that computes on the
  visitor's machine was single-compartment. Two tools already simulate branching cells in the
  browser: **Arbor Online Playground** (2022, a research simulator compiled to WebAssembly) and
  **Dendrite Garden** (October 2026, WebGPU, no validation against NEURON).
- **Arbor Online was run directly.** As shipped, its examples stopped with an error. After a
  one-line fix, its NEURON comparison example ran, but it shows a plot, not error numbers, and its
  own console warns that its time step is too large.
- **No browser build of NEURON** was found.
- **Server-based tools** (BlueNaaS, Jardesigner, DendroTweaks, NetPyNE-UI, the EBRAINS
  Hodgkin–Huxley Neuron Builder, Open Source Brain) compute on a server and only display in the
  browser.
- **Conclusion:** what remains open is narrower than the brief assumed, but not empty: a page that
  needs no code and no network, whose own browser code is checked against NEURON with numbers,
  fixed pass marks and a one-command rerun. You chose to continue on that basis.

### Phase 1: the simulator

The code is in `sim/`, about 600 lines of plain JavaScript. The same files run in Node, in a page
opened from disk, and in a browser background thread.

- **What it computes.** The cell is cut into compartments (short pieces, each with one voltage).
  Each time step, current flows through the membrane's channels (Hodgkin–Huxley sodium,
  potassium and leak, or passive membrane), along the inside of the cell between neighbouring
  compartments, and in from an electrode.
- **How.** The implicit (backward) Euler method, which is stable at any time step and has an error
  proportional to the time step; and the Hines method, which solves the whole branching tree
  exactly in two sweeps.
- **Copied from NEURON on purpose:** the compartment layout, the step order, the rate formulas,
  the d_lambda rule for compartment size, and the rules for reading SWC files. Matching NEURON
  makes a step-for-step comparison possible.
- **Every unit is stated** in `MODEL.md` (mV, ms, nF, µS, nA, µm).
- **Self-tests** check arithmetic and bookkeeping only (now 39, all passing). Measured speed: about
  35 ns per compartment per time step.
- Statements about how NEURON works internally were written from memory at this stage and were
  labelled "unverified" until Phase 3.

### Phase 2: the validation plan

`VALIDATION_PLAN.md`, committed on 21 November before NEURON was even installed.

**Pass marks:**

| Kind of test | Pass mark |
|---|---|
| Geometry (each compartment's area and axial resistance, against NEURON) | within 1 part in 10⁹ |
| Same settings as NEURON ("Tight") | voltage within 0.001 mV; equal spike counts; spike times within 0.001 ms |
| Against an exact formula | stated per test, as a fraction of the voltage change |
| Halving the time step | error falls by a factor between 1.7 and 2.3 each time |
| NEURON with its lookup tables on | 0.1 mV below threshold; spike times within 0.025 ms (one step) |

**The ladder of tests:**
- G: geometry.
- A: one passive compartment.
- B: a passive cylinder against the exact cable formula.
- C: one Hodgkin–Huxley compartment, at three temperatures and with each channel blocked.
- D: a ball and stick (a soma with one dendrite), and a fork with a tapering branch.
- R: three real cells, 11 conditions each.
- N: NEURON with its lookup tables on.
- W: the browser against Node.

Rules against cherry-picking: currents are 0.5, 1.2 and 2 times a threshold current found by a
stated search, recording sites sit at fixed distance percentiles, and the cells are chosen by
written criteria.

**One deliberate choice:** NEURON normally reads its channel rates from lookup tables, which is an
approximation of its own. They were switched off for the main comparison, so that it measures
the two programs and not the table. The tables-on comparison was planned separately.

### Phase 3: NEURON, and the simple cells

- **NEURON 9.0.2** was installed in a Python environment inside the project folder (`.venv`), and
  nowhere else.
- **Reading NEURON's own files before the first comparison** showed two things the Phase 1 code
  had wrong: NEURON starts a branch with its parent's diameter, not its own; and it stores 3D
  points in single precision. Both were corrected (`620679c`), before any comparison.
- **Results:** geometry agreed to about 1 part in 10¹⁴. Every same-settings comparison agreed to
  below 10⁻⁹ mV, against a pass mark of 10⁻³.
- **The method is accurate where an exact answer exists:**
  - one compartment: within 0.046 % of the voltage change;
  - cable: within 0.089 %;
  - tripling the compartments cut the cable error about ninefold, as expected;
  - every halving of the time step halved the error, with ratios 1.98 to 2.04.
- **Two failures, N2 and N3.** With NEURON's lookup tables on, spike times drifted by 0.029 and
  0.068 ms over 100 ms, against a pass mark of 0.025 ms. NEURON with tables on against NEURON with
  tables off differs by exactly the same amount, so the cause is NEURON's table. The estimate made
  beforehand was too small. The pass mark was not changed, and the tests stand as failed.
- **Controls, added after the first results** and labelled so. Agreement that close raises the
  question whether the test can fail at all, so four small mistakes were put in on purpose. All
  four were caught:

| Mistake put in on purpose | Largest difference it caused |
|---|---|
| Leak potential wrong by 0.01 mV | 0.46 mV |
| Stimulus starting one step late | 7.2 mV |
| Dendrite joined to the end of the soma, not its middle | 0.96 mV |
| Temperature 6.4 °C instead of 6.3 °C | 53 mV |

### Phase 4: three real neurons

**Choosing them.** The cells come from NeuroMorpho.Org and were chosen, recorded in `CELLS.md`
and committed before any of them was simulated. Twenty files were tried, and every one is
listed. Seven were refused because their cell body is drawn as a branched set of points.

| | Cell | From | Compartments |
|---|---|---|---|
| R1 | `cnic_001` (ID 1) | pyramidal cell, monkey prefrontal cortex | 319 |
| R2 | `c91662` (ID 227) | pyramidal cell, rat hippocampus CA1 | 1,108 |
| R3 | `MA349-dSAC` (ID 6222) | deep short-axon cell, rat olfactory bulb | 4,974 |

The licence is Creative Commons Attribution 4.0. The three citations its terms require (the
original papers, NeuroMorpho.Org with its RRID, and the 2024 database paper) are in `CELLS.md`
and shown on the page. The largest cell was chosen by a rule after guesses fell short: the lowest
database ID among cells with 3,000 or more branches that met the criteria.

**A failure, found and fixed.** On the first run, the voltages agreed but the geometry tests
failed on all three real cells. Areas differed by up to 3.7 × 10⁻⁸ and resistances by up to
5.9 × 10⁻⁸, against a pass mark of 10⁻⁹. The cause: NEURON subtracts coordinates in single
precision when it measures length. The failure was committed as run (`2df962f`) and then fixed
(`ba931ce`). The failing numbers are kept in `validation/history/`.

**Results on the real cells:**
- All 33 same-settings comparisons passed, and so did the time-step test on the smallest cell.
- Threshold currents came out at 0.17 to 0.23 nA.
- Most cases fire one spike: the currents were fixed by rule, and that is how these cells
  respond.

**Added later:** NEURON was made to read the three SWC files with its own importer. It built the
same sections and compartments, and the voltages agreed.

**One command.** `./validate.sh` rebuilds everything: the self-tests, both simulators on every
case, the judging, six figures, and `VALIDATION.md`.

### Phase 5: the page

Double-click `index.html`. It needs no network.

- The cell is drawn in 3D and coloured by voltage, grey at rest and the accent colour when
  excited. The simulation runs in a background thread (a Web Worker) so the page stays smooth.
- Click the cell to move the electrode or add recording points (up to four), each drawn as a
  trace.
- Controls: current, timing, speed, run length, temperature, block sodium, block potassium,
  passive dendrites.
- Three real cells are built in, plus a made-up ball and stick, plus "open an SWC file" for your
  own. A file you open is read only by the page; nothing is uploaded.
- The design follows the brief: paper white, one accent colour, hairline lines, no effects.

**Checks:**
- W1: the page's code running in Chrome gives the same numbers as Node, within 1.5 × 10⁻¹¹ mV.
- `tools/page_test.js`: 22 of 22 checks pass with the network switched off.
- The largest cell ran about 59 ms of cell time per second at 60 frames per second, on this
  laptop, in one measurement.
- A self-test fails if the page's copy of the code falls out of date with `sim/`.

### Phase 6: the independent review, and the documents

**The review.** The brief asked for a fresh-context review that tries to break the result. A
separate AI agent (not a person) was given only the folder and that instruction, and was
allowed to write only in `review/`.

**The Python crashes (your report on 22 November).** During its first run, the review fed
deliberately unusual cell files to NEURON's importer. NEURON 9.0.2 crashed seven times between
00:50 and 01:03, and each crash put a "Python quit unexpectedly" window on your screen. Your own
Python installations were never touched; the crashes were inside NEURON, in the project's private
environment. The review was stopped. You chose "rerun, skip bad files". It was resumed with every
file screened before NEURON saw it, and with a guard that stops the run at the first new crash.
No crash happened after that; the count of crash reports stayed at 7 through every later run. The
crash itself is a finding about NEURON: it crashes instead of reporting an error on a valid file
whose lines are not in tree order.

**What the review found** (389 same-settings runs and 44 files read by both programs):
103 runs and 13 files disagreed beyond the pass marks. By cause:

1. **Timekeeping.** A current switching exactly at the middle of a time step landed on different
   steps in the two programs, because they add up time differently (up to 24 mV). The planned
   tests never switched there.
2. **Absurd currents** (100 nA or more into one compartment): this simulator's rates overflowed to
   "not a number", and **the judge would have scored that as a pass**.
3. **Four rules for reading SWC files** differed from NEURON's importer. One of them explained a
   tiny unexplained difference on the largest cell.
4. **Settings that magnify rounding:** a strong current held on at 16 to 23 °C for 300 ms. NEURON
   nudged by 10⁻⁹ mV differs from itself by whole spikes there, so neither program is wrong.
5. **Currents tuned to a firing threshold** to about one part in a billion.
6. Some sentences in the documents claimed more than the tests showed.

**What was done about it:**
- The review's report was committed exactly as delivered (`29a52ae`) before anything changed.
- Fixed (`e976436`):
  - time is now kept as NEURON keeps it;
  - `exp` is capped as in NEURON;
  - the judge counts "not a number" as a failure;
  - the four reading rules now match NEURON;
  - three-point cell bodies that break NeuroMorpho's convention are refused instead of being read
    differently.
- **Effect on the planned tests:** last digits only (worst 5.2 → 5.0 × 10⁻⁹ mV).
- **Rerun of the review cases:** 362 of 386 runs now pass. Every one that still fails is of kind 4
  or 5, or a current of 10 million nA.
- **On file reading:** 36 of 41 files now agree. The other five are cell bodies drawn as a chain
  of points, and files listed breadth-first. Both are documented as known differences.
- **Kinds 4 and 5 cannot be fixed**, so they are now conditions of the claim. The flagged
  sentences were corrected.

**The documents:**
- `README.md`: claim, prior work, what is not modelled, limits, how to rerun.
- `EXPLAINER.md`: plain words, each term defined on first use.
- `QUESTIONS.md`: twenty sceptical questions with answers and evidence.
- `DISCLOSURE.md`: which AI built what; your part is left for you to write.

---

## Where it stands

### The claim

> It runs entirely in the browser and agrees with NEURON 9.0.2 to within 5.0 × 10⁻⁹ mV in voltage
> and 3.4 × 10⁻¹² ms in spike time on these cells under these conditions.

"These conditions" are listed in full in `VALIDATION.md`:
- the same compartments in both programs;
- NEURON's default fixed-step method at the same time step;
- lookup tables off;
- Hodgkin–Huxley channels at NEURON's default values;
- a 50 ms current step;
- 100 ms runs;
- the listed temperatures, currents and channel blocks;
- currents not tuned to a threshold;
- runs in which the cell does not magnify rounding.

### The numbers

| Group | What | Passed | Failed |
|---|---|---|---|
| G | Compartment areas and resistances against NEURON | 39 | 0 |
| A | One passive compartment | 3 | 0 |
| B | Passive cylinder against the exact formula | 4 | 0 |
| C | One Hodgkin–Huxley compartment | 15 | 0 |
| D | Ball and stick, and fork | 10 | 0 |
| R | Three real cells | 34 | 0 |
| N | NEURON with its lookup tables on | 2 | **2** |
| W | Browser against Node | 3 | 0 |
| **Total** | | **110** | **2** |

Not counted in the total, because they were added after the plan: 4 of 4 controls caught, and 6
of 6 checks in which NEURON reads the real cells' files itself.

Spike times against the more exact answer, at the usual time step (0.025 ms):

| Test | Error | Error ratio each time the step is halved |
|---|---|---|
| C10 | 0.20 ms | 2.03, 2.01, 2.01, 2.00 |
| D10 | 0.25 ms | 2.04, 2.02, 2.01, 2.00 |
| R1·12 | 0.035 ms | 2.03, 2.03, 2.01, 2.00 |

### What did not pass, or is limited

- **N2 and N3 failed**: with NEURON's default lookup tables on, spike times drift by up to
  0.068 ms over 100 ms.
- **Accuracy is limited by the time step.** Spike times are off by 0.03 to 0.25 ms in the planned
  tests, 0.55 ms in one warmer case, and about 10 ms over a 2-second run (measured by the review).
  This is true of NEURON at the same step too.
- **Reading files:** cell bodies drawn as branched sets of points are refused. Chain-shaped
  bodies, and files listed breadth-first, are read differently from NEURON.
- **The model:** squid-axon Hodgkin–Huxley channels, uniform over the cell. No synapses, no
  calcium, no changing ion concentrations. The shapes are real; the membrane is not a model of
  these cells.
- **Who checked it:** the reviewer was an AI. No human expert has reviewed the code.

---

## Check it yourself

```
./validate.sh              # everything, rewrites VALIDATION.md (about 3 minutes)
node tests/selftest.js     # 39 arithmetic and bookkeeping checks
node tools/page_test.js    # the page, with the network off (needs npm install in tools/)
./review/run.sh            # the review's cases, with every NEURON run guarded
```

Needs Node and Python 3.9 to 3.13. The first run of `validate.sh` installs NEURON into `.venv`
inside the folder, which needs the network once.

## What is left for you

1. Read `VALIDATION.md` and `QUESTIONS.md`, and decide whether you can stand behind the claim.
2. Write "My part" in `DISCLOSURE.md`.
3. Choose a licence for the code. The cell files are CC BY 4.0, and their citations must stay.
4. Decide whether and where to publish. Nothing has been pushed; there is no remote.
5. For `neuron-firing`: the push is still waiting for your green light.

## Who did what

The work was done by Claude Code. Phases 0 to 6 were done with the model Claude Fable 5.2. The
response to the review and the final documents were done with Claude Opus 5.5 (you switched
models near the end). The independent review was a separate AI agent started from the same
session. The full breakdown is in `DISCLOSURE.md`.

## Where to find things

| To see | Open |
|---|---|
| The page | `index.html` |
| Every result | `VALIDATION.md` |
| The tests and pass marks, as committed first | `VALIDATION_PLAN.md` |
| The equations and units | `MODEL.md` |
| Plain-words explanation | `EXPLAINER.md` |
| Twenty hard questions | `QUESTIONS.md` |
| The three cells and their citations | `CELLS.md` |
| The independent review, as delivered | `review/REVIEW.md` |
| Every decision and its reason | `DECISIONS.md` |
| Prior work | `PRIOR_WORK.md` |
| The order things happened in | `git log` |
