# Round 6 bug hunt (read-only, headless Chrome, file://)

Summary: I played the whole app with scripted Playwright. That covered a real-time 1x tour of all ten stages with Math open (about 208 s, then the recap), Fire again and a second run, all 90 stage-to-stage jump pairs with the glossary card showing, every Explore scenario with every control, all ten myths, Graphics modes and the automatic fallback, presenter at 1920x1080, five viewport sizes, persistence, offline, and a 300-action seeded fuzz. I found no crashes, no console errors or warnings in any run (including offline), no NaN in V or the camera, no stuck menus or orphan scrims, and no stale glossary card or trace after any jump. The bugs below are minor: focus handling, one fallback edge case, an idle loop, and a small overlap.

### B1 Focus is dropped to BODY after every menu closes
- Severity: 2
- Where: Help, Settings, Explore and Myths menus (ui.js openMenu/closeMenus), also after "Show me" and after Explore opened from the recap.
- Steps: load the page, click `#btnHelp` (or `#btnSettings`, `#btnExplore`), wait 250 ms, press Escape, then read `document.activeElement`.
- Expected: focus returns to the button that opened the menu (or to a sensible control), so keyboard users keep their place.
- Actual: `document.activeElement` is BODY after Escape for all three menus. With the `?` key, Escape also leaves BODY. After a myth's "Show me", focus is BODY. Focus also lands on BODY after P in the recap and after Fire again. The same holds in the fuzz run. Opening a menu does move focus into it (DIV#help, DIV#settings, DIV#explore), so only the return is missing.
- Evidence: scripts `screenshots/night2/bughunt6/t5.js`, `t3.js` (myth lines), `t4.js`, `t10.js`. Output of t10: `after esc { ae: '|BODY', open: false }`.
- Likely files: `js/ui.js` (openMenu/closeMenus, showMyth, recap handlers).

### B2 The automatic Balanced fallback can override a persisted manual High after reload
- Severity: 2
- Where: `js/tour.js` around lines 812-845 (`gfx.auto`).
- Steps: Settings > Graphics > High (manual; stored as `nf.graphics` "high"), reload, wait 3.5 s, then run a 40 ms busy loop in requestAnimationFrame for about 8 s.
- Expected: an explicit High choice stays High, as it does within the same session (manual High sets `gfx.auto = false`).
- Actual: after reload `gfx.auto` is true again, so the fallback switches to Balanced (`{lvl:'balanced', auto:false}`) and shows the "Switched to Balanced" note, even though the user chose High. The automatic switch is correctly not stored, and the reload restores only manual choices.
- Evidence: `t5.js` ("manual high reload { lvl:'high', auto:true }", then "manual high + busy { lvl:'balanced', auto:false }").
- Likely files: `js/tour.js` (initial `gfx.auto`; it should be false when the stored value is explicitly 'high'), `js/ui.js` store.

### B3 The recap card overlaps the Math panel at 1440x900 with Math open
- Severity: 1 (cosmetic)
- Where: `#recap`, `#math`.
- Steps: 1440x900, open Math, finish the tour (stage 10), and look at the recap.
- Expected: the card clears the 360 px-wide right panel.
- Actual: the card spans about x 360 to 1080, and the Math panel starts at x 1057, so about 23 px overlap and the card hides the panel's left edge.
- Evidence: `screenshots/night2/bughunt6/t1_recap.jpg`.
- Likely files: `index.html` (the `#recap` width and position rules).

### B4 The gate-trace animation-frame loop keeps running in presenter mode while Math is hidden
- Severity: 1
- Where: `js/trace.js` `panelOpen()` checks only the `open` class on `#math`, but presenter mode hides the panel with CSS.
- Steps: open Math in a trace view (tour stage 4, or Explore > refract), press P, then read `NF.trace.running` and `NF.trace.frames` twice 1.5 s apart.
- Expected: `running` false, or no frames.
- Actual: `running` stays true and frames climb (479 to 569 in Explore, 61 to later values in the tour). The loop returns before sampling or drawing because `wrap.offsetWidth` is 0, so it costs only an idle rAF callback. Math itself still reads as open (`class="panel open"`, `offsetParent` null).
- Evidence: `t3.js` ("presenter in explore"), `t9.js` ("tour presenter trace").
- Likely files: `js/trace.js` (`panelOpen`/`sync`; add a body.presenter check or listen to the presenter toggle).

## Unconfirmed (seen once or only by reading, or possibly by design)
- The gate trace goes flat (its sample count frozen) and `NF.trace.running` is false on stages with no trace (e.g. Rest, the Input stage). During a hold with a constant model value (stages 3 to 5) the trace still runs but the curves are flat, which matches the model sitting still. It is not a freeze bug, but a viewer may read a flat trace as "frozen".
- Help can be opened in presenter mode with `?` (Help opened, presenter stayed on). This may be intended.
- A recap can be visible while `mode === 'explore'` only when forced with `ui.showRecap()` from the fuzz; I could not reach it through real input.
- "Fire again" from the recap lands on stage 2 ("A signal arrives"; `T.i` = 1, `visited` = {1}), not stage 1. Probably intended, since the intro stage is skipped.
- The first ~2 s after load show the loading splash over the app even though `NF.appInstance.T` already exists; this is the 1.2 s draw plus the fade. Early screenshots at 768 and 1024 caught it. Not a bug.

## Covered
- Real-time 1x tour, stages 1-10 with Math open: no console output, no labels over panels in the sampled screenshots (`t1_*.jpg`), the recap appeared at the end with "Fire again" and "Explore", a second full run reached the recap again (`t4.js`).
- 90 jump pairs (10 x 9) with a glossary term hovered then a real step click: current stage correct, `#glCard` hidden every time, trace remount and clear correct (`t2.js`: 0 bad).
- Explore: all nine scenarios with Math open. The trace shows only in refract, drugs, kplus and noise. Every button and range was exercised, with no NaN in V or the camera. All ten myth "Show me" buttons land on the right stage or scenario, and Back to the tour works (`t3.js`).
- Graphics: Balanced and High on stages 1, 4, 9, 10 and the race and noise scenarios, screenshots without breakage (`t5_montage.jpg`); the automatic fallback after a 40 ms busy loop fires, shows its note and is not persisted; reload keeps only manual choices.
- Presenter at 1920x1080 with notes on through all ten stages: caption and title correct per stage, no overlaps among title, notes and strip, strip fades to 0.25 after 3 s and wakes on mouse move, glossary card closes when entering presenter, P inside the recap closes it and it does not return, and Explore presenter shows the controls and caption.
- Offline (all non-file requests aborted): the 300-action fuzz ran fully offline with no console errors, NaN, multi-menu state or orphan scrim.
- Sizes 1920x1080, 1440x900, 1280x800, 1024x768 (touch), 768x1024 (touch): no page scroll, no panel off-screen in stage, Math, Help, Settings, Explore, Myths, Explore-with-Math, or recap (`t6.js`).
- Persistence: collapsed narration, labels off, Balanced and auto-advance off all restore after a reload, and the stage does not advance after 8 s (`t9.js`).
- Fuzz: 300 seeded actions (keys, steps, menus, recap, myths, Math, presenter, Explore in/out, controls, fast-forward, glossary hover): zero invariant violations.

Scripts and screenshots are in `/Users/aeronite/Personal Projects/neuron-firing/screenshots/night2/bughunt6/`.
