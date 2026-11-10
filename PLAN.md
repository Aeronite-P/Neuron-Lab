# Neuron Firing: Build Plan

The goal is a calm, premium, accurate 3D walkthrough of one action potential, with an optional Explore mode. The source of truth for the science is `~/Downloads/NEURON_FIRING_SPEC.md`, in particular its "what is physically true" sections and Section 15.

## Guided tour stages

| # | Short label | View | Focal event | Model window (single-compartment HH) |
|---|---|---|---|---|
| 1 | Rest | overview, then dive to membrane | random ions, K⁺ leak, inside dim | steady state at about −65 mV |
| 2 | Input | overview (dendrites) | input pulses spread toward the soma and fade | (visual only, input summation) |
| 3 | Threshold | membrane at the AIS | the first few Na⁺ gates flicker open; point of no return | stimulus onset to the moment net ionic current turns inward |
| 4 | Rising | membrane | Na⁺ gates open, Na⁺ crosses in, inside brightens | threshold to about +20 mV, rising |
| 5 | Peak | membrane | inactivation loops dock beside the inner gate (drawn as a short tethered plug); K⁺ gates start to open | around the peak |
| 6 | Falling | membrane | K⁺ gates open, K⁺ crosses out, inside darkens | peak to −65 mV, falling |
| 7 | Undershoot | membrane | K⁺ gates close slowly; inside darker than at rest | −65 mV, down to the minimum, and back |
| 8 | Reset | membrane | plugs release one by one (refractory period); the pump is named later as a separate, much slower process | until h has recovered to about 90% |
| 9 | Travel | overview, following the axon | voltage wave many nodes long; amber node sparks = Na⁺ entering at each node in turn; grey = recovering (cable model, soma + AIS head) | myelinated chain simulation |
| 10 | Synapse | dive into the terminal bouton | Ca²⁺ channels open at random and form nanodomain clouds; a docked vesicle next to an open channel may fuse (usually none or one); transmitter spreads across the cleft in under a microsecond (visible clock) | Ca²⁺ and vesicle release (per-channel open draw, neighbour rule) |

## Palette (one meaning per color, used in both the scene and the UI)

- Sodium Na⁺: warm amber `#ffb44a`
- Potassium K⁺: electric cyan `#38e1ff`
- Cell structure (membrane, neuron outlines, proteins, vesicles and their transmitter): soft white-violet `#b9b2ff`
- Voltage and signal: bright white `#ffffff`
- One extra color for the synapse (stage 10 and Explore only): Calcium Ca²⁺, soft green `#8df5b4`. This choice is logged in DECISIONS.md.
- Background: flat `#05060a`

## Layout sketch

```
+-------------------------------------------------------------------------+
| Neuron · AP   [Rest][Input][Thresh]...[Synapse]   Explore  Math  ⚙  ?   |  top bar, 48px
+-----------+-------------------------------------------------------------+
| Stage 4   |                                                             |
| Rising    |                      3D scene                               |
| text...   |                                                             |
| inside: ─●─|                                                            |
|  [<]      |                                                             |
+-----------+-------------------------------------------------------------+
|        ⟲  ‹  ▶  ›   0.25 0.5 1×   Fire again   ⌖ camera   Labels        |  bottom bar
+-------------------------------------------------------------------------+
```

## Files

- `index.html`: markup, CSS, the import map, and a small module boot script
- `js/narration.js`: all narration, Math-panel text and scenario text (one data object, easy to edit)
- `js/model.js`: Hodgkin–Huxley single compartment and cable (UMD, so node tests can load it)
- `js/scene.js`: renderer, bloom, camera rig, shared materials
- `js/neuron.js`: procedural neuron
- `js/membrane.js`: bilayer, channels, pump
- `js/ions.js`: ions (instanced random walk), channel crossing, ion tags
- `js/synapse.js`: terminal close-up
- `js/tour.js`: stage controller
- `js/explore.js`: scenarios
- `js/ui.js`: DOM panels and shortcuts
- `tests/model.test.js`: `node tests/model.test.js`
- `tools/shoot.js`: Playwright script (uses the system Chrome) that captures screenshots and checks the console

Plain classic scripts register on `window.NF`. Only the boot script is a module (three.js comes from the CDN via the import map), so double-clicking `index.html` works under `file://`.

## Milestones

These follow the backlog in the brief:

- Phase 1 (items 1–8)
- Phase 2 quality passes (items 9–14)
- Phase 3 Explore scenarios (items 15–23)
- Phase 4 handoff (items 24–26)

Each milestone is verified (screenshots, console, controls, fps) and then committed.
