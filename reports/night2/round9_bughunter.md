# Round 9 bug hunt (final whole-app pass)

Headless Chrome over file://, 1440x900 unless noted. Predictions-on runs, rapid interleaving, recap and presenter combinations, three-tour memory run, resize storms, keyboard-only pass, combined settings and an offline reload loop all ran with zero console warnings or errors. Prediction cards, scrim, `pending` and auto-advance were consistent in every case I drove. I found no functional bug above severity 2. The one real defect is an accessibility one: with narration collapsed, its glossary terms stay in the tab order while invisible. The rest are severity 1 focus and layout nits.

### B1 Collapsed narration keeps invisible, focusable glossary terms (Severity 2)
- Where: `#narr.collapsed` (index.html line 93: `opacity:0; pointer-events:none`, no `inert`, no `visibility:hidden`).
- Steps: load, focus `#narrCollapse`, press Enter (narration collapses). Press Tab repeatedly.
- Expected: Tab moves on to the playback bar / the narration tab button; nothing invisible takes focus.
- Actual: Tab stops on `.gl` spans inside the collapsed panel ("membrane", "voltage", "Ions", "channels" at stage 1), four invisible tab stops (computed opacity 0, visibility visible, inert false). Enter on one opens the glossary card for text the user cannot see.
- Evidence: `t7.js`, `t8.js` (console output; `collapsed.png`).
- Likely files: index.html (`#narr.collapsed`), js/ui.js (setCollapsed: set `inert` or `visibility:hidden` after the transition).

### B2 Focus drops to body after a few close paths (Severity 1)
- Where: js/predict.js `cancel()` (`document.activeElement.blur()`), js/ui.js recap Fire button.
- Steps A: predictions on, stage 2, press ArrowRight (card up, focus on card), press ArrowLeft. The card closes, stage 1 loads, `document.activeElement` is BODY (the next Tab starts from the page top). Clicking Prev keeps focus on the button.
- Steps B: finish the tour, recap opens, click "Fire again". Focus is BODY afterwards.
- Expected: focus lands on the current step or the control used.
- Evidence: `t2.js` ("left BAD focus body"), `t3.js` ("after fire ... fo: BODY").
- Likely files: js/predict.js cancel, js/ui.js hideRecap/recapFire handler.

### B3 Help panel is not a focus trap and has nothing focusable (Severity 1)
- Steps: click `#btnHelp` (or `?`), press Tab.
- Expected: focus stays in the dialog (Explore and Settings do keep it).
- Actual: focus goes to BODY (no focus ring), the next Tab lands on step 1 behind the open Help panel; Shift+Tab goes to `#cLabels`. Esc then restores focus to `#cLabels`, not `#btnHelp`.
- Evidence: `t7.js` output.
- Likely files: js/ui.js menu focus handling, index.html `#help`.

### B4 Prediction card overlaps the narration panel at 1024x768 (Severity 1)
- Steps: 1024x768, Settings, turn on "Ask me before key moments", jump to stage 2, press ArrowRight.
- Actual: card spans x 292-732 and the narration panel x 16-327, so the card covers the right 35 px of the (dimmed) narration text. At 1280x800 and 1440 there is no overlap, and none with narration collapsed.
- Evidence: `card1024_1.png`, `t11.js` (overlaps: ["narr"] at all four cards).
- Likely files: index.html `#predict` position rules for narrow widths.

### B5 `ui.showRecap()` can show the recap on top of a pending card (Severity 1, not reachable by normal play)
- Steps: card pending (stage 2, ArrowRight), run `NF.appInstance.ui.showRecap()`. Both `#predict` and `#recap` show, `NF.predict.pending` stays true.
- Normal play cannot do this (cards precede stages 3, 5, 7, 9 and the recap only opens at stage 10 hold), so this is a guard note only.
- Likely files: js/ui.js showRecap (add `NF.predict.pending` check).

## Unconfirmed
- Heap stayed at 16 MB across three tours (quantised reading), so a slow leak below that resolution would not show.
- Safari/Firefox and real touch hardware not available.

## Covered
- Predictions ON, real-time run stage 1 to recap: cards before 3, 5, 7, 9 appeared, answered by pick, Skip, Esc, and a card left 60 s (it stays until answered, by design); each stage entered, play resumed, auto-advance resumed (`t1.js`). Math open, narration collapsed, 1280x800, 1024x768 touch (tap): card on screen, no stuck state (`t11.js`). Setting persists across reload, jumps afterwards behave.
- Rapid interleaving with a card pending: P, M, ?, step click, Restart, Fire, Explore, Settings, Help, Play, Next, Prev, Space, L, arrows, camera, myths and three "Show me" buttons, glossary, scrim click, 4x ArrowRight, 1/2/Esc/Right: no stuck `pending`, no orphan scrim, one `#predict` in DOM (`t2.js`).
- Recap + predictions + presenter: two full runs with cards before 3/5/7/9, Fire again from recap asks again, P in recap, P during a card (cancels, tour resumes), presenter run shows no cards, Esc from presenter (`t3.js`).
- Long run: three full tours with Math open and trace on (20 s real time first): DOM 493 to 471, trace samples bounded (max 482, then 3-4 after remounts), ion tag count max 4, fps 60 (`t9.js`).
- Resize storm: 30 resizes in 3 s during stage 9, the recap and a card, then 10 tablet-sheet open/close cycles across 900 px: nothing off-screen, no scroll, no NaN, canvas matches the viewport (`t5.js`).
- Keyboard-only: Tab through 30 controls (all show `:focus-visible` with a 2 px outline), menus via Enter/Tab/Esc, glossary via Enter/Esc, a card answered with Tab/Enter, collapsed narration (`t6.js`, `t7.js`).
- Balanced + reduce motion + labels off + narration collapsed through stages 1-10 and five scenarios: no NaN, screenshots clean (`combo_8.png`, `t10.js`).
- Offline reload x5 (all non-file requests aborted): `NF.appInstance` ready in 112-159 ms, load mark gets `done` and fades (opacity about 0.09 at 1.5 s, still finishing its .6 s transition), 57-58 fps.
- Console: zero warnings or errors in all runs.

Scripts and screenshots: `/Users/aeronite/Personal Projects/neuron-firing/screenshots/night2/bughunt9/`.
