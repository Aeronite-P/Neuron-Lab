# Progress

A fresh session can resume from this file. Newest entry first.

## Where things stand (21 Nov 2026)

**Phase 2 (validation plan) is done. Next: Phase 3, install NEURON and run the ladder up to the
fork (groups G, A, B, C, D).**

- VALIDATION_PLAN.md is committed. No comparison has been run. Thresholds are fixed from here on.
- Needed before group B can run: let `sim/cell.js` build a single section with many compartments
  and no soma (the passive cylinder).
- Still to write for Phase 3: the case list both simulators read, the export of sections and
  compartment counts for NEURON, the NEURON runner, the measures, `validate.sh`.
- Read the installed `hh.mod` and `pas.mod` against `sim/hh.js` before the first run.

### Phase 1 (solver core), done 20 Nov 2026

- `sim/` holds the simulator as plain scripts that share one `NV` object (works in Node, in a page
  opened from disk, and in a Web Worker): `swc.js` (reader), `geometry.js` (areas, resistances,
  d_lambda rule), `hh.js` (rates), `cell.js` (node tree), `solver.js` (time step), `index.js`
  (Node entry).
- `node tests/selftest.js`: 35 of 35 pass. `node tools/bench.js`: about 35 ns per node per step.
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
   time-step halving.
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
