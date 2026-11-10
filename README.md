# Neuron Firing

An interactive 3D walkthrough of one action potential, from rest to the synapse, plus nine "what if" experiments. The visuals are driven by a Hodgkin–Huxley model running quietly in the background: the classic squid giant axon at 6.3 °C, slowed thousands of times (the app says so on screen, and the Math panel gives the mammalian values alongside).

## Opening it

- **Double-click `index.html`.** It works offline: no internet, no build step and no server needed. three.js and the Inter font are in `vendor/`, inside the project.
- **Or serve the folder:**

  ```bash
  python3 -m http.server 8771 --directory "$HOME/Personal Projects/neuron-firing"
  ```

  Then open <http://localhost:8771>.

## Controls

| Where | What |
|---|---|
| Top bar | 10 stage steps: click one to jump. **Explore** opens the scenario menu. **Math specifics** opens the numbers panel. The gear holds settings (auto-advance, reduce motion). **?** lists the shortcuts. |
| Left panel | Narration for the current stage. In the membrane stages, a small "inside of the cell" meter shows the voltage without numbers. Collapse it with the arrow. |
| Bottom bar | Restart, previous, play/pause, next, speed (0.25×, 0.5×, 1×), Fire again, reset camera, ion labels. |
| Mouse | Drag to orbit, scroll to zoom. Both have limits so you can't get lost. |

### Keyboard

| Key | Action |
|---|---|
| Space | Play or pause |
| ← / → | Previous or next stage |
| R | Restart the tour |
| L | Ion labels on or off |
| M | Math specifics panel |
| P | Presenter mode: hides everything except a small title and a control strip |
| ? | Shortcut list |
| Esc | Close menus, or leave presenter mode |

## Editing the words

All narration lives in **`js/narration.js`**:

- `NF.TEXT.stages`: the 10 tour stages. Each has a `label` (top bar), `title`, `body` (2–4 sentences, HTML allowed) and `math` (the Math panel content).
- `NF.TEXT.scenarios`: the Explore menu entries (one-line descriptions).
- `NF.TEXT.scn`: each scenario's narration and Math panel content. A `{{name}}` placeholder is filled with live numbers from the model.

Color words in the text use classes that match the scene: `<b class="na">` sodium (amber), `class="k"` potassium (cyan), `class="ca"` calcium (green).

## Files

```
index.html          markup, CSS (design tokens at the top), boot script
vendor/             three.js r160 + addons bundled into one plain script (three-bundle.js, MIT,
                    LICENSE-three.txt), its sources (src/), the Inter font (fonts/, OFL)
js/model.js         Hodgkin–Huxley model: single patch, unmyelinated and myelinated cables,
                    dendrite chain, drugs, temperature, stochastic channels, ATP ledger
js/narration.js     every word on screen
js/scene.js         renderer, restrained bloom, camera rig (log-scale zoom dives), materials
js/neuron.js        procedural neuron (dendrites, soma, AIS, myelinated axon, terminals)
js/membrane.js      lipid bilayer close-up, Na⁺/K⁺ channels with gates, the pump
js/ions.js          ions: random walk, channel crossings, ion tags
js/synapse.js       the synapse close-up (stage 10)
js/tour.js          the stage controller and the app's main loop
js/explore.js       the nine Explore scenarios
js/ui.js            panels, menus, keyboard shortcuts, presenter mode
tests/model.test.js 66 model checks
tools/              test and screenshot scripts (see below); vendor-three.js rebuilds vendor/
screenshots/        tour/, explore/ and ui/ screenshots from the final run
PLAN.md, PROGRESS.md, DECISIONS.md, MORNING_REPORT.md
```

The JS files are plain scripts, not modules. That is what lets `index.html` work from a double-click: browsers block local ES modules under `file://`. For the same reason three.js (pinned at `three@0.160.0`) is not loaded as modules: `node tools/vendor-three.js` downloads it once and turns it into one plain script, `vendor/three-bundle.js`, which sets `window.THREE` and `NF.addons`. The output is committed, so nothing is fetched at run time.

## Tests

```bash
node tests/model.test.js
```

This runs 66 checks. They cover:
- the rate functions against the spec's tabulated values
- rest at −65 mV, a +40 mV peak and a −76 mV undershoot
- rheobase and all-or-none firing
- no NaN at any time step
- squid-axon velocity, and myelinated beating unmyelinated
- demyelination, Uhthoff's phenomenon and 4-AP rescue
- refractory periods, TTX, TEA and lidocaine use-dependence
- hyperkalemia
- dendritic summation and shunting
- energy cost and channel noise

These browser tests use `playwright-core` and the installed Google Chrome:

```bash
node tools/controls-test.js
```

This one drives every button and shortcut, rapid jumping and a full auto-advance run.

```bash
node tools/explore-test.js
```

This one runs every scenario, checks the outcome text and saves screenshots.

```bash
node tools/walkthrough.js
```

This one plays the whole tour the way a viewer sees it, screenshots every 2.5 s into `screenshots/wip/walk/` (plus contact sheets), and automatically checks for console errors, NaN, and ion labels that leave the screen or cover a panel. Set `W=1280 H=800` to check a 13" laptop.

```bash
node tools/crossing-probe.js
```

This one prints, every 0.25 s through stages 3–7, how many channels are open and how many ions are crossing, to check that crossings follow the channels.

```bash
node tools/shoot.js screenshots/wip tour
```

This one saves screenshots of each stage.

```bash
node tools/engines-test.js
```

This one opens the app offline (all network blocked) in Chrome, WebKit (Safari's engine) and Firefox, checks it starts, renders stage 4 and the console stays clean, and saves `screenshots/night2/T4-01/engine_<name>_offline.jpg`. Firefox prints one harmless three.js shader warning ("Output of vertex shader … not read by fragment shader"); the test allows exactly that line. WebKit and Firefox come from `cd tools && npx playwright@1.48.2 install webkit firefox`.

`playwright-core` lives in `tools/node_modules` (not committed). If it is missing:

```bash
cd tools && npm i playwright-core@1.48.2
```
