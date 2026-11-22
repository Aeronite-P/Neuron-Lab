# Progress

A fresh session can resume from this file. Newest entry first.

## Where things stand (21 Nov 2026)

**Phase 3 (NEURON reference, ladder up to the fork) is done. Next: Phase 4, three real cells
from NeuroMorpho.Org, group R, N4, plots in VALIDATION.md.**

- NEURON 9.0.2 is installed in `.venv/` inside this folder (Homebrew `python3.13`).
- `./validate.sh` regenerates everything: self-tests, export, NEURON runs, judgment, VALIDATION.md.
- Result so far: 54 pass, 2 fail (N2, N3: NEURON with its lookup tables on drifts 0.029 and
  0.068 ms from this simulator; the same drift exists between NEURON and itself). 4 of 4 added
  controls are detected. Largest difference with tables off: 6.6e-10 mV, 4.2e-11 ms.
- Files: `validation/cases.json` (every case), `lib.js` (build and run a case), `export.js`
  (cells and runs for NEURON), `neuron_ref.py` (NEURON runner), `analytic.js` (exact formulas),
  `judge.js` (measures and thresholds), `report.js` (writes VALIDATION.md), `results.json`.
  `validation/out/` is regenerated and not committed.
- For Phase 4:
  - choose three cells by the plan's criteria and write CELLS.md (ID, licence, citations, repairs);
  - prefer cells with a one-sample or three-sample soma (chain somas attach differently in
    NEURON's importer, see MODEL.md);
  - add to `cases.json`: cells from files, the threshold search, sites by distance percentile;
  - added-later check worth doing: load each SWC with NEURON's own Import3D and compare sections;
  - plots (load the dataviz skill first): traces overlaid, difference traces, error against dt;
  - then N4 and R1·12.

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
   VALIDATION.md with tables, plots and one regenerate command.
5. The page: Web Worker, 3D cell coloured by voltage, electrode, recording points, channel switches.
6. Fresh-context adversarial review. README, EXPLAINER.md, QUESTIONS.md, DISCLOSURE.md.

## Rules that apply to every session

- Work only inside this folder. `~/Personal Projects/neuron-firing/` is read-only.
- Installs only inside this folder. No accounts, no paid services, no publishing.
- Local git only: small commits, no AI co-author lines, never push, no destructive git commands.
- Thresholds in VALIDATION_PLAN.md are fixed before results are seen. Failures are reported.
- Never write "first", "novel" or "state of the art".
