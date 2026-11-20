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
