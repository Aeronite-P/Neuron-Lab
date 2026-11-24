# Progress

A fresh session can resume from this file. Newest entry first.

## Where things stand (22 Nov 2026)

**All six phases have been worked through. What remains is the owner's: read it, write "My
part" in DISCLOSURE.md, choose a code licence, and decide whether and where to publish.**

- `./validate.sh` regenerates VALIDATION.md: 110 planned tests pass, 2 fail (N2, N3, NEURON with
  lookup tables on). Largest same-settings difference: 5.0e-9 mV, 3.4e-12 ms.
- The page: double-click `index.html`. Checked by `node tools/page_test.js` (22 checks, offline).
- The fresh-context review is in `review/` (REVIEW.md, as delivered). Its faults were fixed; what
  remains is in VALIDATION.md, "The attempt to break it". `./review/run.sh` reruns it with every
  NEURON process guarded (NEURON 9.0.2 segfaults on some unusual SWC files; never run the
  importer on unscreened files).
- Nothing has been pushed or published. No remote is configured.

### Phase 6 (review and documents), 22 Nov 2026

- README.md (claim, prior work, limits), EXPLAINER.md, QUESTIONS.md (twenty questions),
  DISCLOSURE.md ("My part" left empty for the owner).
- Fresh-context review by a separate agent, confined to `review/`.

### Phase 5 (the page), done 22 Nov 2026

- `index.html`, `app/app.js` (controls, traces), `app/view.js` (WebGL view), `app/worker.js`
  (simulation in a Web Worker), `app/style.css`.
- `node tools/build_page.js` regenerates `app/sim.bundle.js` (the Worker's code, from `sim/`) and
  `app/cells.js` (the SWC files). Run it after any change to `sim/`, `app/worker.js` or `cells/`;
  `tests/selftest.js` fails if it is stale.
- W1 (`node tools/w1.js`): Chrome against Node, at most 1.5e-11 mV apart. Needs `npm install` in
  `tools/` and Google Chrome.

### Phase 4 (three real cells), done 22 Nov 2026

- CELLS.md: cnic_001 (319 compartments), c91662 (1,108), MA349-dSAC (4,974), with licence,
  citations and every candidate tried.
- Group R: 33 comparisons and the convergence test pass. Geometry failed on the first run
  (single-precision lengths), was fixed in `sim/geometry.js`, and both states are recorded.
- Added later: NEURON's own importer reads the three files (`validation/import3d_check.py`).
- Figures: `node validation/plots.js` writes `validation/plots/*.svg`.

### Phase 3 (NEURON reference, ladder up to the fork), done 21 Nov 2026

- NEURON 9.0.2 in `.venv/` inside this folder (Homebrew `python3.13`).
- Files: `validation/cases.json` (every case), `lib.js` (build and run a case), `export.js`
  (cells and runs for NEURON), `neuron_ref.py` (NEURON runner), `analytic.js` (exact formulas),
  `judge.js` (measures and thresholds), `report.js` (writes VALIDATION.md), `results.json`.
  `validation/out/` is regenerated and not committed.
- Found by reading NEURON's files before the first comparison: branches start with the parent's
  diameter; points are stored in single precision.

### Phase 2 (validation plan), done 21 Nov 2026

- VALIDATION_PLAN.md committed (`1728fae`) before any comparison. Thresholds fixed.

### Phase 1 (solver core), done 20 Nov 2026

- `sim/` holds the simulator as plain scripts that share one `NV` object (works in Node, in a page
  opened from disk, and in a Web Worker): `swc.js` (reader), `geometry.js` (areas, resistances,
  d_lambda rule), `hh.js` (rates), `cell.js` (node tree), `solver.js` (time step), `index.js`
  (Node entry).
- `node tests/selftest.js`: 35 of 35 pass (37 of 37 after Phase 3 added two). `node tools/bench.js`: about 35 ns per node per step.
- MODEL.md states the equations, the rules and every unit.
- Nothing has been compared with NEURON or with a continuous-time formula. NEURON is not
  installed. No real cell has been downloaded; tests use made-up cells from `tests/helpers.js`.
- Open points for the plan: switch off NEURON's rate tables (`usetable_hh = 0`); build the NEURON
  cell from a JSON export of this code's sections and compartment counts so both use the same
  compartments; compare per-compartment area and axial resistance before comparing voltages.

### Earlier: Phase 0 (prior-work check)

- PRIOR_WORK.md is written. Finding: client-side simulation of branching cells already exists
  (Arbor Online 2022, Dendrite Garden Oct 2026). A quantified, regenerable validation of browser
  code against NEURON was not found. The slice is narrower than the brief assumed, not gone.
- NEURON 9.0.2 has a wheel for this Mac (Python 3.13, macOS arm64). Homebrew `python3.13` and
  Node 26 are installed.

## Proposed phases (each ends with a stop and a plain-words report)

0. Prior-work check. **Done.**
1. Solver core in plain JavaScript, runnable in Node: SWC reader, compartment rule, tree solver,
   Hodgkin–Huxley and passive membrane, temperature. Unit list. No page yet. **Done.**
2. VALIDATION_PLAN.md (cases, measures, thresholds), committed before any comparison is run. **Done.**
3. NEURON reference in a project-local venv, and the test ladder up to ball-and-stick:
   one passive compartment, passive cylinder, one Hodgkin–Huxley compartment, ball-and-stick,
   time-step halving. **Done.**
4. Three NeuroMorpho.Org cells (IDs, licences, citations), several currents, channel blocks.
   VALIDATION.md with tables, plots and one regenerate command. **Done.**
5. The page: Web Worker, 3D cell coloured by voltage, electrode, recording points, channel switches. **Done.**
6. Fresh-context adversarial review. README, EXPLAINER.md, QUESTIONS.md, DISCLOSURE.md. **Done.**

## Rules that apply to every session

- Work only inside this folder. `~/Personal Projects/neuron-firing/` is read-only.
- Installs only inside this folder. No accounts, no paid services, no publishing.
- Local git only: small commits, no AI co-author lines, never push, no destructive git commands.
- Thresholds in VALIDATION_PLAN.md are fixed before results are seen. Failures are reported.
- Never write "first", "novel" or "state of the art".
