# Progress

A fresh session can resume from this file. Newest entry first.

## Where things stand (20 Nov 2026)

**Phase 0 (prior-work check) is done. Waiting for the owner's decision before Phase 1.**

- PRIOR_WORK.md is written. Finding: client-side simulation of branching cells already exists
  (Arbor Online 2022, Dendrite Garden Oct 2026). A quantified, regenerable validation of browser
  code against NEURON was not found. The slice is narrower than the brief assumed, not gone.
- No simulator code, no validation plan and no installs yet.
- Checked and ready for Phase 1:
  - NEURON 9.0.2 has a wheel for this Mac (Python 3.13, macOS arm64) on PyPI. Homebrew
    `python3.13` is installed, so a venv inside this folder will work.
  - Node 26 is installed (for running the solver's tests outside the browser).
  - The earlier project's `js/model.js` (in `~/Personal Projects/neuron-firing/`, read-only) has
    reusable pieces: the Hodgkin–Huxley rate functions with their singularities handled, the
    Q10 temperature factor, exponential-Euler gates, and a backward-Euler step with a tridiagonal
    solve. It handles unbranched chains only, so the tree solver (Hines ordering) is new work.

## Proposed phases (each ends with a stop and a plain-words report)

0. Prior-work check. **Done.**
1. Solver core in plain JavaScript, runnable in Node: SWC reader, compartment rule, tree solver,
   Hodgkin–Huxley and passive membrane, temperature. Unit list. No page yet.
2. VALIDATION_PLAN.md (cases, measures, thresholds), committed before any comparison is run.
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
