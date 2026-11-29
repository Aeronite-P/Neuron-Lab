# Prior work check (Step 0)

Checked on 20 November 2026, before any code was written.

The question: does a simulator already exist that (a) computes on the visitor's own machine,
(b) loads real, branching neuron shapes, and (c) publishes a validation against NEURON?

## Short answer

Parts (a) and (b) together already exist. Part (c) exists only in a weak form.

- **The earlier finding was wrong on one point.** The 19 November check said every tool that
  computes on the visitor's machine was single-compartment. That is not true. Two client-side tools
  simulate branching cells: Arbor Online (2022) and Dendrite Garden (October 2026).
- **A NEURON comparison in the browser also already exists, in a weak form.** Arbor Online ships an
  example that overlays an Arbor trace on a stored NEURON trace for one cell. It is a plot, not a
  table of errors, and as hosted today it crashes until one line is edited.
- **What I did not find anywhere:** a no-code, offline page (3D cell coloured by voltage, movable
  electrode) whose own browser code is checked against NEURON with published error numbers,
  stated pass thresholds, and one command that regenerates them.

So the open slice is narrower than the brief assumed, but it is not gone. The README must name
Arbor Online and Dendrite Garden as prior client-side work, next to the server-based tools.

## Closest prior work: computes on the visitor's machine, branching cells

### Arbor Online Playground

- Live: <https://arbor-sim.org/playground> (also <https://llandsmeer.github.io/arbor-online/>)
- Source: <https://github.com/llandsmeer/arbor-online>, created 24 Oct 2022, last commit 10 Nov 2022, no licence file.
- Docs: <https://docs.arbor-sim.org/en/latest/install/playground.html>
- What it is: "an Emscripten + Pyodide port of the Arbor Neural Simulator". Arbor is a research
  simulator for morphologically detailed cells. The port bundles Arbor 0.7.1-dev, Python 3.10.2,
  Pyodide 0.22.0a1.
- Interface: a Python code editor, a console and a plot. No 3D view of the cell, no electrode to
  drag. The page says "Long running simulations will freeze the user interface" and "only single
  CPU simulations are supported".
- Morphologies: bundled SWC files, including an Allen Institute cell and the Hay et al. 2011 layer 5
  pyramidal cell. NeuroML loading is disabled.
- NEURON comparison: the example "Single cell Allen" is described as "Multicompartmental cell
  comparison between NEURON and Arbor". It reads `single_cell_allen_neuron_ref.csv` (a stored
  NEURON trace) and plots both. Its own console warns "Running with too high dt by default! Please
  set dt=0.005 for accurate reproduction of neuron results". No error numbers are reported.
- **What I saw when I ran it (20 Nov 2026, in a Chromium-based browser pane):**
  - As shipped, the default example and "Single cell Allen" both stop with
    `TypeError: probe(): incompatible function arguments` (the example code does not match the
    bundled Arbor's `probe()` signature).
  - After I added the missing tag argument on line 129, the Allen cell ran in the browser and
    printed three spike times (285.64, 626.28, 965.67 ms). The plot area drew axes but I could not
    confirm the traces in it.
- Validation of Arbor itself (native, not the browser build): the NSuite framework runs validation
  tests for Arbor and NEURON against reference solutions. <https://nsuite.readthedocs.io/en/latest/validation.html>,
  <https://github.com/arbor-sim/nsuite>. I did not read its results, and I found no validation run
  on the WebAssembly build.

### Dendrite Garden

- Live: <https://gsnautilus.github.io/dendrite-garden/cortex.html>, write-up <https://gsnautilus.github.io/dendrite-garden/>
- Source: <https://github.com/GSNautilus/dendrite-garden>, created 18 Oct 2026, last push 10 Nov 2026, no licence file.
- What it is: "an interactive, visual simulator of neurons that runs in the browser on the graphics
  card" (WebGPU). Neurons are grown from 20 Allen Cell Types mouse reconstructions, with sodium,
  potassium, M-current, calcium and calcium-activated potassium channels, calcium handling and
  synapses. Networks of up to 10,000 neurons.
- Not stated on its pages: the numerical method, the time step, how branches are split into
  compartments. No option to load your own SWC file was found.
- Validation: none against NEURON, Arbor or analytic cable solutions. It calls itself "a neuron
  sandbox". Its author reports testing on Edge and Firefox on Windows with one graphics card only.
- This is inside the "last three months" window the brief asked about.
- Source of these facts: a reading of its pages by a fetch agent on 20 Nov 2026. I did not run it.

## Client-side, but not branching cells with calibrated geometry

| Tool | Link | Dates | Why it does not fill the slice |
|---|---|---|---|
| NeuroPulse CableLab | <https://github.com/kai9987kai/NeuroPulse-CableLab> | created 1 Mar 2026, pushed 16 Oct 2026 | Single file, offline, multi-compartment Hodgkin–Huxley, but an unbranched chain with explicit time stepping. Its README says the axial coupling is "not derived from validated cable geometry" and its tests are "not ... validation against NEURON or Brian2". |
| dendritic-coincidence | <https://github.com/dr-gareth-roberts/dendritic-coincidence> | 2026 | Four lumped compartments, not a reconstructed shape. Checked against the shape of a published figure, not against NEURON. |
| brian2wasm | <https://github.com/brian-team/brian2wasm>, <https://brian2wasm.readthedocs.io/> | pushed 16 Sep 2025 | Compiles a Brian 2 model to WebAssembly on the developer's machine; the result runs in the browser. All listed examples are point-neuron models. Whether Brian's multicompartment `SpatialNeuron` works through it is not stated, and I did not test it. No NEURON comparison. |
| livn | <https://livn-org.github.io/livn/installation/pyodide> | not stated | Runs small networks in the browser through Pyodide with its own "native" backend. Nothing about morphologies or NEURON validation on the pages read. |
| webgpu-fly and similar connectome demos | <https://github.com/abgnydn/webgpu-fly> | 2026 | Point neurons (leaky integrate-and-fire). |
| Single-compartment Hodgkin–Huxley pages (HH-sim-redux, SynapseLab, others) | <https://github.com/rem-aster/HH-sim-redux>, <https://cornyblatz.itch.io/synapselab> | various | One compartment. |
| SWC viewers and editors (SharkViewer, swc_editor) | <https://github.com/JaneliaSciComp/SharkViewer>, <https://github.com/deangeckt/swc_editor> | various | Display and edit shapes; no simulation. Useful as reference for SWC parsing. |

## NEURON itself in the browser

- I found no WebAssembly or JavaScript build of NEURON. The `neuron` package on PyPI (9.0.2,
  uploaded 10 Aug 2026) has no Emscripten or WebAssembly wheel in any release (checked through the
  PyPI JSON API).
- A search of the `neuronsimulator/nrn` issue tracker for "WebAssembly", "wasm", "emscripten" and
  "pyodide" returned nothing relevant.
- `nrn.js` (<https://github.com/vahidgh/nrnjs>) is described elsewhere as "a NEURON simulator
  implemented in JavaScript", but the repository is empty.

## Server-based tools (compute on a server, shown in the browser)

These were named in the brief. I confirmed the architecture of each from its own sources; I did not
re-check which ones need a login.

| Tool | Link | How it computes |
|---|---|---|
| BlueNaaS (single cell) | <https://github.com/BlueBrain/BlueNaaS-SingleCell> (its README says development moved to the Open Brain Institute) | Web interface; simulations run on a backend with NEURON / BlueCelluLab. |
| Jardesigner | <https://jardesigner.org> (CNS 2026 abstract: <https://cns2026.sched.com/event/2PxP1>) | "client-server system": React in the browser, Python + MOOSE on the server. |
| DendroTweaks | <https://elifesciences.org/articles/103324>, <https://dendrotweaks.dendrites.gr> | Bokeh web interface over NEURON (or Jaxley) running in Python. |
| NetPyNE-UI | <https://ebrains.eu/tools/netpyne> | Interface built on Geppetto over NetPyNE and NEURON on a server. |
| EBRAINS Hodgkin–Huxley Neuron Builder | <https://doi.org/10.3389/fninf.2022.991609> | Web workflow; NEURON runs on EBRAINS infrastructure. |
| Open Source Brain | <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4697478/> | Browser 3D explorer; simulation on a server. |

## What this means for the project

1. The claim in the brief still holds as worded, because it claims no novelty: "runs entirely in
   the browser and agrees with NEURON to within X on these cells under these conditions."
2. The sentence "every tool that computes on the visitor's machine was single-compartment" must not
   appear anywhere. It is false.
3. An honest description of what this project would add, as far as this search found:
   - a page that needs no code, no install and no network, with the cell in 3D and an electrode to move;
   - a validation of the browser code itself against NEURON, with numbers, thresholds fixed in
     advance, a test ladder from exact formulas up to real cells, and one command to regenerate it.
   It would not add the ability to simulate a branching cell in a browser. Arbor Online has done
   that since 2022, with a much more capable simulator.
4. A sceptical expert may ask "why not just use Arbor's WebAssembly port?" The answer belongs in
   QUESTIONS.md: that port is a 2022 demo for people who write Python, it freezes the page while it
   runs, and its NEURON example is a plot at a time step its own console calls too large. A small
   solver the explainer can read end to end, with a published error table, is a different thing.

## Limits of this search

- About 20 web searches and about 30 GitHub repository or issue queries, all on 20 Nov 2026. Several
  GitHub repository queries returned nothing, and the last few failed on a rate limit, so GitHub
  coverage is partial.
- Web search does not index preprint servers well. I found no bioRxiv or arXiv preprint on this
  topic from September to November 2026, which is weak evidence that none exists.
- I did not search app stores, itch.io beyond one hit, Hugging Face Spaces, or non-English sources.
- Facts marked as read by a fetch agent were not checked by me in a browser. The Arbor Online run
  and the GitHub and PyPI dates were checked directly.
