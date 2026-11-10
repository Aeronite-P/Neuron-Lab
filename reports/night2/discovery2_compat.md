# Night 2, discovery pass 2: compatibility audit (read-only)

Engines: Playwright WebKit 2083 (Safari's engine), Playwright Firefox 1465, system Chrome. file:// only, all network aborted (0 blocked requests in every run). Viewport 1440x900, headless, DPR 1. Scripts and shots: `screenshots/night2/compat2/` (`run.js`, `predict.js`, `throttle.js`, `<engine>_<feature>.jpg`, `<engine>_results.json`, `*.log`).

## Summary

| Check | WebKit | Firefox |
|---|---|---|
| 1 Load mark draws (ld-draw animation, opacity 1 at 0.5 s) then fades to 0; favicon resolves and loads | OK | OK |
| 2 Glossary card on hover (shows, correct text, placed beside word); Words list in Help (26 entries) | OK | OK |
| 3 Recap (10 items, closes on Esc); Myths opens (10 "Show me"), Show me closes menu and lands in tour; presenter P then N shows notes and caption, P exits cleanly | OK | OK |
| 4 Gate trace in Math panel (canvas 296x160 drawn, about 2.5k painted px, loop stays running, legend with 4 swatches readable); Explore Drugs with TEA (trace draws, 2.1k px) | OK | OK |
| 5 Prediction card (2 to 3 advance): card shows with focus on first choice, key 2 reveals, stage enters after reveal, card and scrim removed | OK | OK |
| 6 Menus: Explore, Help, Settings, Math open (display block, opacity 1) and close (display none, opacity 0, scrim none, focus released) | OK | OK |
| 7 Graphics: Balanced stage 4 and 9, High stage 4 and 10: no corruption; fps 60 (WebKit) and 120 (Firefox, rAF is uncapped by display here) | OK | OK |
| 8 Settings persist across reload (reduceMotion, graphics); `reducedMotion: reduce` emulation: loading hidden, Help open/close instant, trace draws, recap instant | OK | OK |
| 9 Console | clean (0 messages) | 1 known three.js shader warning only |

| Condition | Result |
|---|---|
| Chrome, DPR 1, no throttle | fps 56 to 60 in stages 4, 9, 10, Explore race (first 1 s sample after a jump dips to 49 to 58); stays High |
| Chrome CPU 4x | stage 4 first second 37 to 38 fps, then 60; stages 9, 10: 60; race first second 49, then 60. Automatic Balanced switch did not fire |
| Chrome CPU 20x | stage 4 first second 27, then 54, 60; stage 9 51 then 60; stage 10 59 then 60; race 60/58/60. Switch did not fire |

## Findings

No failures. Notes below are informational.

### C1
- Severity: Info (no defect)
- Condition: Both engines support the menu easing CSS, so the "no support" fallback was not exercised.
- Steps: `CSS.supports('transition','display .1s allow-discrete')`, `CSS.supports('translate','0 4px')` and a stylesheet scan for `@starting-style` rules.
- Actual: all true in this WebKit 2083 and Firefox 1465, 3 `@starting-style` rules parsed in each. Menus, Math and scrim animate and end at display none / opacity 0 / released focus. Older engines (Safari before 17.4, Firefox before 129) lack `allow-discrete` and `@starting-style`; by the CSS cascade the base rule is `display: none` and `.open` is `display: block`, so they would pop open and shut without animation. This is inference from the CSS, not tested.
- Evidence: `*_results.json` keys `6_support`, `6_menu_*`, `6_math`; `*_menu_*.jpg`.
- Suggested fix: none. If wanted, test an older engine build.

### C2
- Severity: Info
- Condition: Chrome with CPU throttle (4x and 20x), DPR 1, headless with the GPU.
- Steps: stage 4, 9, 10 and the Explore race, 4 one-second fps samples each, then read `app.gfx` and the Settings graphics note.
- Actual: the automatic Balanced switch never fired (`gfx.level` stayed `high`, `gfx.note` empty, note hidden). fps dipped below 50 only in the first second after a stage jump (27 to 49 fps), then recovered to 54 to 60. This matches the design (the window must be 3 s of continuous under 50 fps and starts after the first 3 s of page life). CPU throttling does not slow GPU work, so a GPU-bound slow machine was not reproduced; the note text was therefore not seen live. The code's text is "Switched to Balanced because the animation was running slowly. Choose High to switch back." (`js/tour.js` line 848).
- Evidence: `chrome_x4_*.jpg`, `chrome_x1_*.jpg`; console output of `throttle.js`.
- Suggested fix: none. To exercise the switch on a real slow GPU, run on older hardware or with a software renderer.

### C3
- Severity: Info
- Condition: Headless WebKit and Firefox.
- Actual: Firefox reports 120 fps, WebKit 60 fps. These numbers are headless rAF rates, not a speed test of the app on real Safari or Firefox. No real-hardware fps was measured.

## Covered / not covered

Covered: all nine checklist items in WebKit and Firefox offline; Chrome fps at 1x, 4x, 20x; screenshots of each feature per engine (see list in the folder).

Not covered: real Safari (the Playwright WebKit build is not identical to Safari on macOS, e.g. WebGL backend); engines older than the Playwright builds (no `allow-discrete` fallback test); touch input and a mobile viewport; real fps on slow GPU and the live look of the Balanced switch note; Myths "Show me" for each of the 10 myths (only the first was clicked: it closed the menu and stayed in tour mode, the target view was not checked for each engine beyond the screenshot `*_myths_showme.jpg`); Firefox with a real display refresh rate.
