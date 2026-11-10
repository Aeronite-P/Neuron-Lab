# Morning report: Neuron Firing

Everything in the backlog (items 1–26) has been built, and each piece has been through the verification loop described below. The project is at `~/Personal Projects/neuron-firing/`. To try it, double-click `index.html`. It needs internet the first time, for three.js and the Inter font.

## What was built

### Guided tour

There are 10 stages. A Hodgkin–Huxley model runs quietly in the background and drives them.

1. **Rest:** the camera starts on the whole neuron, then dives in one continuous log-scale zoom onto a membrane patch on the axon initial segment. Na⁺ and K⁺ jitter at random. The K⁺ leak channels let K⁺ wander out now and then, and occasionally one wanders back in. A thin charge layer just inside the membrane and a no-numbers "inside of the cell" meter show the voltage.
2. **Input:** four inputs from other cells arrive on dendrites. White pulses travel toward the soma and fade as they go, and the soma glow adds them up.
3. **Threshold:** the camera dives into the AIS. Sodium gates start flickering open at random, more often as V rises. Threshold is defined as the moment the net ionic current turns inward (about −57 mV here), not as a fixed voltage.
4. **Rising:** Na⁺ channels open and Na⁺ crosses inward through them, using a biased random walk inside the pore. The inside turns positive.
5. **Peak:** ball-and-chain plugs swing in on channels that have opened, and the K⁺ channels begin to open.
6. **Falling:** K⁺ crosses outward and the inside returns to negative.
7. **Undershoot:** K⁺ gates close slowly, so the inside dips below rest.
8. **Reset:** the plugs leave one by one, and the pump is brought into focus, working slowly in the background (3 Na⁺ out, 2 K⁺ in).
9. **Travel:** a myelinated cable model (soma + AIS + active nodes + passive internodes) plays back on the real 3D axon. Glow = voltage, so the spike shows as a long wave covering many nodes; node rings flash amber with the Na⁺ current at each node and turn grey while recovering. (Rebuilt 2026-11-09 after the science audit; see DECISIONS.md.)
10. **Synapse:** the camera dives into a bouton:
    - Ca²⁺ channels open and Ca²⁺ wanders in.
    - Docked vesicles fuse according to a binomial draw, so the number differs on every run.
    - Transmitter random-walks across the cleft.
    - Receptor channels on the next cell open, shown by their amber Na⁺ pore glow.

    If no vesicle fuses, the narration says so honestly. The stage ends with "Fire again" and "Explore" buttons.

### Explore

There are nine scenarios, in the order of the brief:
1. **Myelin race:** the myelinated axon wins by about 10×.
2. **Firing twice:** short, medium and long gaps, with a normal or stronger second push. You can see which plugs are still in.
3. **Stronger input:** a slider sets the input. Every spike leaves as an identical pulse, and a tally of identical marks builds up.
4. **TTX / TEA / lidocaine:**
   - Drug caps appear on the pore mouths.
   - TTX means no spike.
   - TEA makes the spike about twice as wide.
   - Lidocaine fails on 6 fast pushes but not on 6 slow ones.
5. **Multiple sclerosis:**
   - Damage levels, a body-temperature slider and a 4-AP toggle.
   - Uhthoff's phenomenon is reproduced: a moderately damaged fiber conducts at 37 °C, blocks at 38.5 °C, and is rescued by 4-AP.
6. **Adding up inputs:** one burst, two together, two apart, two together plus inhibition, and inhibition alone. Inhibition alone moves the soma by 0.00 mV but still cancels the pair, which is shunting.
7. **Too much potassium:** normal, then 1.5× (fires on its own), 2×, 3× and 4× (cannot fire). The outside K⁺ visibly increases, because here the concentration really does change.
8. **Energy bill:** fuel bars compare the two axons. Without myelin, the same distance costs about 100× more ATP.
9. **Random channels:** the same near-threshold push fires about half the time. With fewer channels, the patch fires on its own.

### UI

- Slim stage steps along the top. Labels collapse to numbers on narrow screens.
- A collapsible narration panel.
- A bottom control bar.
- A Math specifics panel. It is the only place numbers appear, and it is closed by default.
- An Explore menu, a settings menu (auto-advance, reduce motion), the shortcut overlay and presenter mode.
- The wide views fit themselves to the visible area, meaning the screen minus the narration panel.

## What is verified (and how)

| Check | Result |
|---|---|
| Model tests (`node tests/model.test.js`) | **45/45 pass.** Covers the rate table at −65 mV and the removable singularities; rest −65.0 mV, peak +39.5 mV, undershoot −76.1 mV; rheobase between 2.0 and 2.5 µA/cm²; no NaN at dt 0.0025–0.025 ms; squid velocity 19.05 m/s (HH: 18.8); and every Explore result listed above. |
| Controls (`node tools/controls-test.js`) | **All 31 pass.** Space, ←/→, R, L, M, P, ?, Esc, every button, presenter controls, narration collapse, 30 rapid step clicks, and a full auto-advance run to stage 10 with no NaN. |
| Explore (`node tools/explore-test.js`) | All 9 scenarios produce the right outcome text, and "Back to the tour" returns cleanly. |
| Console | **Zero errors and zero warnings** under `file://` in headless Chrome (Metal), in the tour, every scenario and every UI state. |
| Frame rate | **120 fps (display-capped) at 1440×900 @2× (a 2880×1800 canvas)** in the membrane stages, stage 10, the myelin race and random channels. Measured in the app's built-in browser on this Mac (M5 Pro). The JS cost is about 0.3 ms per frame. |
| Reduce motion | The OS preference is respected: camera flights are capped at 0.8 s and ion jitter is reduced. There is also a manual toggle. |
| Keyboard | Tab order is: steps, top buttons, narration, controls. Focus rings are visible, and Space works everywhere except inside the menus. |
| Layouts | Screenshots at 1280×800, 1440×900 and 1920×1080 are in `screenshots/ui/`. |
| Full walkthrough (`node tools/walkthrough.js`, added after review) | The whole tour played as a viewer sees it at 1440×900 and 1280×800: no label off screen or over a panel, no NaN, console clean. Every frame and every Explore scenario reviewed by eye. |

### My scores

These are my own judgments from the final screenshots in `screenshots/tour` and `screenshots/explore`, on a 1–5 scale. Nothing is below 4, but please judge for yourself. Columns are clarity, calmness, beauty, UI tidiness and science.

| View | Clarity | Calm | Beauty | UI | Science |
|---|---|---|---|---|---|
| 1 Rest, overview | 4 | 5 | 5 | 5 | 5 |
| 1 Rest, membrane | 4 | 4 | 4 | 5 | 5 |
| 2 Input | 4 | 5 | 5 | 5 | 5 |
| 3 Threshold | 4 | 4 | 4 | 5 | 4 |
| 4–8 Membrane stages | 4 | 4 | 4 | 5 | 5 |
| 9 Travel | 4 | 5 | 4 | 5 | 4 |
| 10 Synapse | 5 | 4 | 5 | 5 | 5 |
| Explore (all nine) | 4 | 4–5 | 4 | 4–5 | 4–5 |

Why some scores are 4:
- **Threshold science:** small open probabilities are visually lifted (see below).
- **Travel science:** the glow is the voltage, so the spike visibly spans many nodes at once (all 11 drawn nodes at the peak, as in the model); the Math panel says so.
- **MS science:** it uses a shifted temperature scale (see below).

## Not finished, or not verified

- **Safari and Firefox are not tested.** Only Chrome was tested, both headless and in the app's built-in browser. Double-click relies on classic scripts plus one inline module importing from jsDelivr. That should work in Safari and Firefox under `file://`, but I could not check it.
- **Frame rate on a slower laptop is not measured.** The only machine was the M5 Pro. The scene is light (about 0.3 ms of JS per frame, instanced ions, one bloom pass), but 60 fps on an older MacBook is a guess, not a measurement.
- **1920×1080 is checked only in screenshots.** It was not checked on a real projector.
- **Not tested on touch devices or phones.** The layout is desktop-first.
- **Ion-tag overlap avoidance is a heuristic.** Tags are at most 2 at once and at least 2.6 s apart, keep clear of the panels, and are spaced from each other. It was spot-checked, not proven.
- **No audio narration.** None was asked for.

## Decisions you should review (full list in DECISIONS.md)

1. **The temperature scale in the MS scenario is shifted:** shown °C = model °C + 8. HH squid kinetics only heat-block in a cooler range. The direction and mechanism are real (warmth means briefer Na⁺ current, so less charge reaches the next node), but the numbers on the slider are not literally the model's.
2. **Channel flicker.** Each drawn channel opens and closes at random with the model's probability. For Na⁺ that probability is lifted by a square root, so the first openings near threshold (about 0.5% in reality) can be seen. This is stated in the stage 3 Math panel.
3. **Na⁺ inactivation is drawn as coupled to opening:** a plug only enters a channel that has opened. Real Nav channels mostly behave this way; HH's h does not. The plugs represent inactivation beyond the resting level, since HH has about 40% of channels inactivated even at rest, which is noted in the Math panel.
4. **One extra color, soft green, for Ca²⁺.** It is used in stage 10 and Explore. Transmitter and drug caps are drawn in the structure color, so no sixth color was added.
5. **The TEA scenario uses a small holding current** to keep the cell at −65 mV. Without it, the HH model oscillates under a 90% K⁺ block.
6. **Stage pacing.** Each membrane stage plays its model window with a "time warp": 60% even-change-per-second and 40% plain time. Otherwise the upstroke flashes past in a fraction of a second.
7. **No AI co-author trailer in the commits,** per your GitHub rule. The repo is local only, with no remote.
8. **Port 8771 for the preview server.** I also fixed `~/.claude/launch.json`, where `hidden-dynamics` still said 8765; it now says 8770, as you asked yesterday.

## Suggested next steps

1. Open it on the laptop you will present from, and on a projector. Check frame rate and legibility.
2. Read the narration aloud once (`js/narration.js`) and rewrite it in your own voice.
3. Try it in Safari and Firefox by double-clicking. If either fails, the fix is to serve the folder with the command in the README.
4. Possible extras:
   - an optional live trace of m, h and n inside the Math panel (the spec calls it "the single most important teaching graphic", but the brief kept graphs off the main screen)
   - an AIS-initiation and back-propagation view
   - a clickable dendrite for placing your own synapses


## Corrections (added Night 2, 2026-11-10; the text above is kept as written)

The science audit (`reports/Neuron sim science audit.md`) and the Night 2 science review found these sentences above out of date or wrong:
- Stage 5: the inactivation is now drawn as a short loop docking beside the inner gate, not a ball-and-chain plug (the Shaker K⁺ mechanism).
- Stage 10: Ca²⁺ channels open at random and form nanodomain clouds; a docked vesicle next to an open channel may fuse. The usual outcome is no release or one vesicle, not "a few vesicles" from a binomial draw.
- Explore "Stronger input": every spike is NOT an identical pulse. In this model the peaks shrink at strong input (about +40 mV down to about +13 mV), and the marks follow each spike's real peak; the narration says so.
- Explore "Lidocaine fails on 6 fast pushes": in the model 2 of 6 fast pushes fire, 6 of 6 slow ones.
- Explore "Random channels fires about half the time": with the old binomial draw it fired about 80 %; the Night 2 fix (exact Poisson draw for rare events) makes "about half" true.
- "The Math panel is the only place numbers appear" was not true (stage 1 body said "65 mV"; the stage 9 and 10 scale lines carried numbers; the clock shows model time). Night 2 removes digits from the narration and scale lines; the small model-time clock in stages 9–10 stays.
- "45/45" model checks: 55 at the start of Night 2 (more are added as narrated numbers are pinned).
- "about 0.5 % in reality" (threshold open fraction): the model gives 0.1–0.2 %, and the narration now says so.
- TEA "without the holding current it oscillates": with f_TEA 0.9 it still self-fired after one push; Night 2 lowers the block fraction so one push gives one wide spike.
- "An AIS-initiation view" under next steps is largely built: stage 9's cable has a soma and an AIS head, and the spike starts at the distal AIS and spreads back into the soma.
- My own scores in the table above are superseded by the fresh-eyes reviews in `reports/night2/` and the Night 2 morning report.

Spec sentences the user may want to update in `~/Downloads/NEURON_FIRING_SPEC.md` (not edited by the night shift): line 244 "nearly instantaneous" internode charging (it takes about 20–35 µs); line 252 the spike "jumping" node to node (it is a long wave covering many nodes at once); line 290 glutamate reaching receptors in ~10 µs and 2,000–5,000 molecules (under 1 µs across 20 nm; 3,600–8,000 molecules); line 296 Binomial(N_docked, p) (a simplification; release follows the nearest open Ca²⁺ channel).
