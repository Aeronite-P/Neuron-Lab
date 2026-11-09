# Progress (this file is the session memory, so read it first after any reset)

## How to resume
- Project: `~/Personal Projects/neuron-firing/`. Run `git log --oneline` to see the checkpoints.
- Model tests: `node tests/model.test.js` (29 checks)
- Screenshots and console check: `node tools/shoot.js screenshots/wip tour` (Playwright core from the scratchpad plus the system Chrome; PLAN env = [[stageIndex, seconds], ...])
- UI and controls test: `node tools/controls-test.js` (31 checks: keys, buttons, presenter, rapid jumping, a full auto-advance run)
- Live preview: built-in browser, server "neuron-firing" on port 8771 (~/.claude/launch.json). Never use 8765.

## Status
- [x] Phase 0: spec read, repo, PLAN, PROGRESS, DECISIONS
- [x] 1 UI shell (top steps, narration, bottom controls, Math panel, Explore menu, settings, help, presenter mode)
- [x] 2 Procedural neuron (dendrites, soma + nucleus, hillock, AIS, myelinated axon with node rings, terminals, partner dendrite, input boutons)
- [x] 3 HH model + tests (single, unmyelinated, myelinated, demyelination, Kv1/4-AP, lidocaine, stochastic; 29 tests pass)
- [x] 4 Membrane close-up (bilayer heads + tails, Nav with gates + ball-and-chain, Kv, K leak, pump)
- [x] 5 Ions (OU random walk, biased pore random walk, Ussing ratio for K⁺ back-flux, visitors fade and return home so the gradient stays constant; ion tags)
- [x] 6 Stages 1 and 3–8 driven by the HH trace
- [x] 7 Stages 2, 9, 10 (dendritic pulses, myelinated cable playback showing the depolarizing front, synapse with binomial release)
- [x] 8 Camera choreography (log-distance zoom dives into the AIS and the bouton)
- [ ] Phase 2 quality passes (9–14)
- [ ] Phase 3 Explore scenarios (15–23)
- [ ] Phase 4 handoff

## Verified
- 120 fps at 1440×900 @2x (2880×1800 canvas) in the membrane stages (built-in browser, M5 Pro, ProMotion)
- Console clean under file:// (headless Chrome, Metal ANGLE)
- Controls test: all 31 pass

## Blocked
(none)

## Known issues / ideas
- The membrane close-up is still busy; the dimming of non-focal parts is being strengthened in the calmness pass
