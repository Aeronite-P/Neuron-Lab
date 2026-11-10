# Round 4 bug hunt (headless Chrome, file://, scripts in screenshots/night2/bughunt4/)

Summary: the round-4 features hold up well. Recap, myths (all 10 rows, not 8), notes, Graphics, load screen and a 400-action random fuzz (keys, steps, menus, recap, myths, presenter, scenarios) produced no console errors, no NaN in `MS.V` or camera, no stuck scrim and no stuck menu. I reproduced three small layout/state defects, none worse than severity 2: the recap can open on top of a menu that is already open, the narration card overlaps the playback bar by 8 px under touch at 1024x768, and the stage steps are 26 px wide under touch at 768 wide.

### B1 (Severity 2) Recap opens on top of an already-open menu; both stay open
- Where: `js/tour.js` (~line 717, calls `ui.showRecap()`), `js/ui.js` `showRecap` (~207) does not close menus.
- Steps: load; `a.enterStage(1,{jump:true}); a.ui.openMenu('help'); for (k<9) a.fastForward(30);` wait 1.2 s (same with `openMenu('settings')`; in real use: open Help while stage 10 is finishing on autoplay).
- Expected: one dialog at a time (menu closes, or recap waits).
- Actual: `ui.isRecap()` true and `#help` still `.open`; Help panel (z above) covers the recap, which shows dimmed and garbled behind it; focus is on `#recap` while the visible panel is Help. A single Esc closes both.
- Evidence: screenshots/night2/bughunt4/recap_menu.png, recap_settings.png.
- Likely files: js/ui.js (showRecap should call closeMenus semantics for menus), js/tour.js.

### B2 (Severity 2) Touch, 1024x768 landscape: narration card overlaps the playback bar by 8 px
- Where: CSS touch block (`@media (pointer: coarse)`) in index.html; `#narr` max-height not adjusted for the 64 px controls bar.
- Steps: context `{viewport:{width:1024,height:768},hasTouch:true,isMobile:true}`; load; `enterStage(0|4)`; read `#narr` and `#controls` rects.
- Expected: `#narr` bottom <= `#controls` top.
- Actual: narr bottom 696, controls top 688 (stages 1 to 9, the narration's last line is cut by the bar). Without touch at 1024x768 the gap is -6 (ok); also true after rotating 768x1024 -> 1024x768 with Math open.
- Evidence: screenshots/night2/bughunt4/touch_math_1024x768.png (bottom of left card under bar).
- Likely files: index.html (round-4 touch CSS, `#narr` bottom / max-height under `pointer: coarse`).

### B3 (Severity 2) Touch, 768x1024: stage step buttons are 26 px wide (34 px for the active one), below the 44 px target
- Where: index.html touch CSS for `.step`.
- Steps: context `{viewport:{width:768,height:1024},hasTouch:true,isMobile:true}`; measure `.step` rects.
- Expected: 44x44 (T4-03). Actual: height 44, width 26 (nine steps) and 34. At 1024x768 all are fine.
- Evidence: measured; screenshots/night2/bughunt4/touch_math_768x1024.png (top bar).
- Likely files: index.html topbar step layout at <=768 px.

### B4 (Severity 1) N in presenter + Explore silently flips the notes state
- Steps: `p`, `n` (notes on), `a.enterScenario('race')` (notes hidden, button aria-pressed still "true"), press `n`, `a.exitScenario()`.
- Expected: N ignored in Explore (notes are not visible), or notes still on afterwards. Actual: N toggles the hidden state off (`p-notes` removed); back in the tour the notes are gone with no visible feedback.
- Likely files: js/ui.js keydown handler (`n`) / `toggleNotes`.

### B5 (Severity 1) Presenter-mode run consumes the recap
- Steps: presenter on, `enterStage(1,{jump:true})`, play to stage 10, presenter off. Recap never appears (`T.recapDone` set true while `showRecap()` returned false; reset only by entering stage 0/1). Probably intended ("never in presenter"), but leaving presenter at the end then never offers the recap. Likely file: js/tour.js ~714 (set `recapDone` only when `showRecap()` succeeds).

## Unconfirmed
- Myth 8 ("Inhibition alone"): the button click fires (readout becomes "..."), but scenario buttons have no selected state (`primary` is a fixed style), so "control selected" cannot be asserted from the DOM. Not shown to be wrong.
- Arrow keys and R step the tour behind an open myths/explore menu (menu stays open). Same as the older menus, so not new.
- Focus order in Myths: Tab walks the ten Show me buttons then leaves the dialog to the topbar (no trap); consistent with the other menus.
- Automatic Balanced fallback note: not re-simulated (controls-test already covers it); manual Balanced/High, reload, resize and DPR 2 below were checked.

## Covered
- Recap: reached by play; Esc, scrim click, Fire again (replay shows recap again), Explore from it, jump to stage 10 (no recap), presenter (none), Space (toggles play, recap stays), Left (closes, goes to stage 9), Right at the end, R, narration collapsed, Math open (M while recap open: M works, recap overlaps panel edge by 24 px, fine), `?` while recap, 1440/1280x800/1024x768 (fits, no scroll), camera flight to overview (finite).
- Myths: 10 rows each landed on the right stage/scenario (stage 8, 4, 1; dendrite, refract, rate, race, dendrite+control, noise, energy); from Explore (stage jump leaves scenario, scenario to scenario ok), in presenter mode, Esc, Space (ignored), Tab order.
- Notes: P then N, stage changes update text, N in normal mode no-op, presenter+Explore hides, notes then recap, P off hides, strip Notes button; no overlap with strip at 1440/1024/768.
- Graphics: real clicks to Balanced/High (pixel ratio 1/2, stored), reload keeps manual Balanced, resize keeps ratio, DPR 2 (init 2, Balanced 1, High 2 across resizes), Balanced stage 9 and 10 screenshots clean (bal_stage9/10.png).
- Touch 1024x768 and 768x1024: tapped all playback controls, Math bottom sheet (portrait) clear of top and playback bars, rotate with Math open, recap, Explore, myths (scrolls, fits), Myth 8 via tap, Settings and Help.
- Load screen: 0.2 s / 1.5 s screenshots, reduced motion shows no animation (`none`, offset 0), blocked `three-bundle.js` replaces the mark with the error within 0.2 s and keeps it.
- Fuzz: 400 seeded random actions, checks every 10 for NaN, stuck menu, orphan scrim or recap scrim: clean; no console errors.
