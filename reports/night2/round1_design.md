# Round 1 design review (read-only; judged against the project's own rules)

Reviewed: contact sheets and individual frames at 1440/1280/1920 (walk, explore, ui), `index.html` CSS tokens, `js/scene.js`. No project files were changed.

## 1. Scores (1-5)

| View | Clarity | Calm | Beauty | UI | Why anything is under 5 |
|---|---|---|---|---|---|
| Stage 1 overview | 4 | 4 | 3 | 3 | Neuron is small and low-contrast; the narration panel is the loudest object on screen; title touches the body text; panel has a stray hairline at the bottom. |
| Stage 1 membrane | 4 | 3 | 4 | 3 | Many large soft amber/cyan halos make a hazy "bokeh" field; labels read well; grey floor slab under the membrane looks muddy. |
| Stage 2 input | 4 | 4 | 4 | 3 | Input pulses clip to pure white (blown); panel height jumps (meter absent, then present). Transition from stage 1 shows old text dim under new header. |
| Stage 3 threshold | 4 | 3 | 4 | 3 | Soma-zoom frame puts the soma behind the panel and shows a text-less panel mid-fade. Membrane is fine. |
| Stage 4 rising | 5 | 3 | 4 | 3 | Focal event is clear; ion halos + 7-line paragraph is a lot at once. Narration runs 10 lines. |
| Stage 5 peak | 4 | 3 | 4 | 3 | Old stage title ("Depolarization") fades slowly under the new stage chip; the in-flight ions are more prominent than the plugs that are the point. |
| Stage 6 falling | 4 | 3 | 4 | 3 | Cyan haze fights the channels. |
| Stage 7 undershoot | 4 | 3 | 4 | 3 | Same haze; nothing marks the "darker than rest" idea except the tiny meter. |
| Stage 8 reset | 3 | 3 | 4 | 3 | Pump is a dim grey tower far left, under the panel edge; focal event is not obvious. |
| Stage 9 travel | 3 | 3 | 3 | 2 | Soma sits behind the narration panel; the thin axon floats in a huge black field; after about 8 s the wave is gone and ~20 s of near-static frames remain; panel is 2 dense paragraphs plus 4-line model note. |
| Stage 10 synapse | 4 | 3 | 4 | 3 | Vesicle "snow" dots are busy, bright and uniform; two "Fire again" buttons (panel + bar); numbers on the main screen. |
| Stage 10 end prompt | 3 | 4 | 3 | 2 | Duplicate Fire again; the Explore prompt is small and tucked under a long note. |
| Explore: Myelin race | 4 | 2 | 3 | 3 | Top axon is blown to white with a wide haze; the bare axon is nearly invisible. |
| Explore: Firing twice | 4 | 3 | 3 | 3 | Controls are dense stacked segments; panel clips at the bottom at 900 px tall. |
| Explore: Stronger input | 4 | 4 | 4 | 3 | Fine; slider and tally are good; panel scrolls. |
| Explore: Toxins and drugs | 3 | 3 | 3 | 3 | Four controls plus three buttons stacked; "-" placeholder line; scrolls/clips. |
| Explore: MS | 4 | 4 | 4 | 3 | Scrolls/clips; a 38.5 degC number on screen (rule). |
| Explore: Adding inputs | 4 | 4 | 4 | 3 | Five equal-weight pill buttons; works. |
| Explore: Too much potassium | 4 | 3 | 4 | 3 | Same haze as membrane stages. |
| Explore: Energy bill | 3 | 4 | 3 | 3 | Same blown-white top axon; bottom bar is a thin line; "97 times" is a number in text. |
| Explore: Random channels | 4 | 3 | 4 | 3 | OK. |
| Math panel | 4 | 4 | 4 | 3 | Equations are plain sans (no italics/subscript rhythm), 3 type sizes; spacing is decent but dense at the bottom. |
| Explore menu | 5 | 4 | 4 | 4 | Lovely rhythm; description wraps to 2 lines for item 01 only; the title/desc gap is tight. |
| Settings | 4 | 5 | 4 | 4 | Good; sits at right:56 so it is not anchored to its gear icon. |
| Help | 5 | 5 | 4 | 4 | Clean. |
| Presenter 1440 (s9) | 4 | 5 | 4 | 4 | Title 18 px is too small to read from a back row; axon is small. |
| Presenter 1920 (s6) | 4 | 3 | 4 | 4 | Title 18 px at 1920 is far too small for a projector; ion halos fill the view. |
| Narration collapsed | 4 | 4 | 4 | 3 | Vertical "Narration" tab is quiet but its rotated label is hard to read; scene does not re-centre. |

Type scale in use: 11 / 12 / 12.5 / 13 / 14 / 15 / 18 / 22 px, weights 400 and 500 (600 is loaded and unused). Eight sizes is two or three too many for a panel this simple.
Narration line length: 296 px column at 15 px, about 35-40 characters per line, 7-10 lines per paragraph. Short, ragged; the panel is a tall column rather than a calm caption.

## 2. Top 10 changes, ranked

### D1. Stop the narration from being the loudest thing on screen
- Views affected: all tour stages, Explore
- Score impact: calm 3 to 4, beauty 3 to 4 (stage 1, 4-10)
- Problem: a 344 px panel of 15 px / 1.65 text with a 22 px title is the highest-contrast object; stage 4 is 10 lines, stage 9 is 14 lines plus a 4-line note.
- Evidence: `screenshots/night2/discovery/ui_1440/s04_rising_t3.jpg` (panel y 72-714), `walk_1440/w060_s9_t14.4.jpg`.
- Fix: `#narrBody` to `font-size:14px; line-height:1.6; color:var(--text-2)`, keep `b` at `--text`; `#narr` width 328 (keep 8px multiples: 320 + 2x24 padding = 368 if you want a wider measure, target 44 to 52 chars per line, i.e. panel 376 px). Put a hard cap on each stage's text: 2 short paragraphs, max about 60 words (edit `js/narration.js`; worst offenders stage 4, 9, 10). Add a 12px `margin-top` between `#narrTitle` and `#narrBody` (see D2). Let the body fade to `--text-2` only after the first paragraph is read: first paragraph `--text`, second `--text-2` (`#narrBody p + p{color:var(--text-3)}` is too dim; use `--text-2` for p+p and `--text` for p:first-child).
- Risk to the rules: none; this removes content.

### D2. Fix the panel's internal rhythm (title gap, hairlines, jumping height)
- Views affected: every panel view
- Score impact: UI 3 to 4
- Problem: `#narrTitle` has `margin:0` and sits directly on the body (visible: title bottom to first body line is about 4 px); the bottom of the panel stacks `#scaleNote` border + empty `#endPrompt` + `#holdBar` hairline, so a stray 1px line floats above the real border; the panel changes height every stage (stage 2 has no meter, stage 3 has).
- Evidence: `ui_1440/s01_overview_t2.jpg` crop x 16-360, y 480-690; `walk_1440/sheet_01.jpg` frames w008 vs w013.
- Fix: `#narrTitle{margin:0 0 12px}`; move `#holdBar` into the panel border (`position:absolute;left:0;right:0;bottom:-1px`, 1px, `--struct` at 40% opacity) instead of an in-flow row; hide `#scaleNote` border-top when `#meter` is hidden; give `#narr` `min-height:448px` for tour stages so stages 1-8 do not resize and the bottom edge stays still. Anchor the panel to the top only (it already is).
- Risk to the rules: none.

### D3. Rebuild the stage 9 composition
- Views affected: stage 9, presenter s9
- Score impact: clarity 3 to 4, beauty 3 to 4, UI 2 to 3
- Problem: the soma is hidden under the panel, the whole axon is a thin line in 70% empty black, and the wave leaves the frame in about 8 s leaving 20 s of near-static scene while the narration is still reading two paragraphs.
- Evidence: `walk_1440/w060_s9_t14.4.jpg`, `w057_s9_t6.2.jpg`; presenter `ui_1440/ui_presenter_s09.jpg`.
- Fix: in the stage-9 camera pose (`js/tour.js` stage 9 entry; `scene.js` rig) shift the target so the soma starts at x about 440 px (right of the 376 px panel plus 64 gutter), and push in about 15% so the axon spans 440 to 1360 px at 1440. Loop the visual: when the wave reaches the terminal, hold 2 s, fade the node glow 1 s, and restart the wave from the soma (calm, once per about 12 s) rather than leaving a dead axon. Move the "Cable model, squid-type channels..." note (4 lines, 11 px) into the Math panel.
- Risk to the rules: none; a looping demo stays under 3 flashes/s.

### D4. Tame the ion halos (bloom balance in the membrane scenes)
- Views affected: stages 1, 3-8, Explore membrane scenarios, presenter 1920
- Score impact: calm 3 to 4, beauty 4 to 4.5
- Problem: each ion carries a large soft sprite glow, so 40-60 overlapping discs read as out-of-focus bokeh behind the channels; the channels (the focal event) get less contrast than the background dots. This is the closest the app comes to "decorative particles".
- Evidence: `ui_1920/ui_presenter_s06.jpg`, `walk_1440/w002_s1_t8.5.jpg`, `ui_1440/s04_rising_t3.jpg`.
- Fix: in `js/ions.js` reduce the sprite glow radius by about 40% and its alpha to about 0.35 for ions that are not crossing; keep full glow only on ions currently in a channel. Cut idle bath ion count about 25% (target about 12-18 per species in view). Drop the bloom strength in `scene.js` (UnrealBloomPass args 0.5, 0.22, 0.36) to strength 0.35, threshold 0.5 in membrane stages (keep 0.5 for stage 2 and 9 glows via per-stage override). Dim non-crossing ions to `opacity 0.55`, so dots at the pore are the brightest things in the frame.
- Risk to the rules: none; this is "one focal event, everything else dimmed".

### D5. Stop blowing out the white signal (Stage 2, Myelin race, Energy bill, stage 9 head)
- Views affected: stage 2, Explore myelin race, energy bill, stage 9
- Score impact: calm 2 to 4 (myelin race), beauty +1
- Problem: the white signal clips to pure #fff with a wide bloom; line detail (nodes, internodes, myelin sheaths) is lost.
- Evidence: `explore_1440/race_b.jpg` (axon y 340-385), `walk_1440/w009_s2_t6.jpg`.
- Fix: cap the white pulse colour at `#e9e8f2` (the `--text` token) times intensity 0.9 in the axon pulse material (`js/neuron.js` pulse shader, and `explore.js` myelin race), set pulse sprite width to about 60% of the current, and let bloom `threshold` be the only thing that glows. Draw the bare axon in `--struct` at higher opacity (about 0.7) so the contrast between the two is visible; at 1440 the bare axon is about 1 px high.
- Risk to the rules: signal stays white; that is the palette.

### D6. Make the top bar calmer and more consistent
- Views affected: all tour views at 1280, 1440
- Score impact: UI 3 to 4
- Problem: three separate states of "step" (past `#6f6e87`, future `--text-3` `#8a89a3`, current boxed) makes visited steps dimmer than unvisited; numerals and labels are 11/12 px; at 1280 the labels vanish and only digits remain although the bar has about 200 px free; the brand subtitle ("one action potential, step by step") competes with the steps; "Explore" is outlined while "Math specifics" is plain, two similar buttons with different weights; the Explore label (tag) in the scenario bar repeats the Explore button.
- Evidence: `ui_1440/s04_rising_t3.jpg` y 0-56, `ui_1280/s04_rising_t3.jpg`.
- Fix: `.step.past{color:var(--text-2)}` (visited = brighter than future `--text-3`); `.step{font-size:12px;padding:0 8px}`; hide `#brand span` below 1440 and keep step labels down to 1180 (`@media(max-width:1360px)` rule: remove `.step .lbl{display:none}`, hide `#brand span` instead); `#btnMath` gets `.outline` or `#btnExplore` loses it (make both plain, with `.on` state while open). Replace the Explore scenario tag in `#scenarioTitle` with a "1/9" style index or remove it.
- Risk to the rules: none.

### D7. Clean up the bottom bar (and remove duplicated actions)
- Views affected: all, Stage 10 end prompt, Explore
- Score impact: UI 3 to 4
- Problem: Fire again appears in the bar and in the end prompt and in scenario panels; the camera icon (crosshair) reads as "target/locate"; "Labels" is the only text toggle and looks like a button state; restart icon and speed segment stroke weights differ (1.5 vs hairline); bar has 11 controls; prev/next are meaningless in Explore.
- Evidence: crops of `ui_1440/s04_rising_t3.jpg` x 450-990, y 830-890; `ui_presenter_off_s10_end.jpg`.
- Fix: in `#controls` make `.seg button` 12px/500, text `--text-2`, remove its outer border (use a 1px `--line` frame only around the whole bar); `#cLabels` icon-only (eye or tag glyph) 32x32 with `.on` state; remove the speed 0.25x/0.5x segment unless in Math or a menu (keep 1x only, or move speed into settings) so the bar is: restart, prev, play, next, Fire again, camera, labels. In `body.explore`, hide `#cPrev`, `#cNext`, `#cFire` (scenario panels have their own). In the stage-10 end prompt, drop the panel's "Fire again" (the bar has it) and show only the Explore prompt as a quiet text link.
- Risk to the rules: removes UI; good.

### D8. Collapse the type scale and fix small text
- Views affected: all
- Score impact: UI 3 to 4
- Problem: eight sizes (11, 12, 12.5, 13, 14, 15, 18, 22), nine places where 11px `--text-3` text (`#scaleNote`, `#meterEnds`) sits below the legibility floor (contrast of `#8a89a3` on `#090a10` is about 5.5:1, but at 11px on a projector it vanishes); `.d` at 12.5 is a half-step.
- Evidence: `ui_1440/ui_math_open.jpg`, `ui_explore_menu.jpg`.
- Fix: adopt 12 / 14 / 16 / 24: eyebrow & captions 12 (`#narrEyebrow, #meterLabel, #meterEnds, #scaleNote, .step, .ctl-label, .seg, #math h3`), UI body 14 (`.btn, .toggle-row, .scn .t, #math p`), narration 16 -> keep at 15 only if D1 chosen, title 24 at -0.01em (`#narrTitle`), presenter title 32. Remove 11px and 12.5px everywhere; drop the unused 600 weight from the Google Fonts URL. Replace `.scn .d` 12.5 with 13 or 12; align `#math .m-title` (15) to 14.
- Risk to the rules: none.

### D9. Scale the presenter mode for a projector
- Views affected: presenter 1440 and 1920
- Score impact: clarity 4 to 5, UI 4 to 5
- Problem: presenter title is 18 px at 1920 (smaller than the narration in normal mode), the stage eyebrow is 12 px; nothing identifies the key idea; the strip is 50% opacity and tiny.
- Evidence: `ui_1920/ui_presenter_s06.jpg` crop x 0-400, y 0-100; `ui_1440/ui_presenter_s09.jpg`.
- Fix: `body.presenter #pTitle{top:40px;left:48px;font-size:clamp(28px,2.4vw,44px);letter-spacing:-0.015em}`, `span` eyebrow 16px, add a one-sentence caption (the stage's first sentence from `narration.js`, 22-28px, `--text-2`, max-width 28ch) under the title; strip buttons 40px with 16px icons; `#pStrip` opacity 0.5 -> 0.7 and auto-hide after 3 s idle (`mousemove` to show). Camera: add the same panel-shift offset as normal mode only when the panel is visible, so in presenter mode the subject is centred (stage 9 axon centred at 50% x, not 62%).
- Risk to the rules: the caption adds text; keep it to one short sentence with no numbers.

### D10. First impression and stage transitions
- Views affected: load, stage 1->2->3 transitions
- Score impact: beauty 3 to 4 on stage 1 overview; motion
- Problem: the load screen is the line "Loading the neuron..." and the first second is a bare frame; when advancing stages the panel title/body cross-fade through a nearly empty panel (w014) and the old title lingers under the new "Stage N of 10" label (w007, w030, w035: "Depolarization" dim under "Stage 5 of 10"), so for about 0.5 s the eyebrow and title disagree.
- Evidence: `walk_1440/w007_s2_t0.5.jpg`, `w014_s3_t2.6.jpg`, `w030_s5_t2.5.jpg`.
- Fix: replace `#loading` text with a 24 px `--struct` line-art neuron mark drawing itself (SVG stroke-dashoffset, 1.2 s) then a 0.6 s fade; this is one tiny inline SVG, no gradients. In `ui.js` update the eyebrow and the title/body inside one `.fade-swap` cycle (eyebrow inside `#narrText`), fade out 180 ms, swap, fade in 280 ms with 4 px `translateY`; do not start the camera move until the swap has begun. Camera easing: keep `easeInOut` cubic but add a 250 ms delay after the text swap so the sentence is read before the dive.
- Risk to the rules: none (nothing flashes faster than 3 Hz).

## 3. Smaller nits

- `index.html` `.step` / `.step.past`: past is dimmer than future (see D6).
- `#narrCollapse` hit target 32px but its visible chevron is 16px at `margin:-8px -8px 0 0`: right edge sits 24px in from the border while title is 24; fine, but the chevron looks 4px lower than the eyebrow baseline (y 105 vs 108). Align with `align-items:center` and drop the negative margins.
- `#narrTab` vertical text rotated 180 degrees is hard to read; make it a 32x32 icon button (chevron right) with `aria-label`.
- `#meterDot` has a white glow shadow `0 0 8px`; that is the only CSS glow in the UI, drop it to 4px or remove.
- `#meterEnds`: "more negative / more positive" repeats the top row's "at rest / less negative"; a 16px track with four text spans is heavy. Merge to one row ("more negative" left, "more positive" right) and put the state word beside the label only.
- `#scaleNote`: 11px, 2-4 lines of model detail on every stage; either show on Math panel only or keep one line ("Squid giant axon model, slowed down").
- Narration contains numbers on the main screen: "about 65 mV" (stage 1), "20 nm", "millivolt", "12.71 ms" clock, "6.3 degC", "1952", Explore "38.5 degC", "97 times", "about 10 times later". Rule is zero numbers; move to Math or reword.
- `.btn.outline` vs `.btn.primary` vs `.btn.on`: three near-identical outlined styles; collapse to `.btn` and `.btn.on`.
- `.seg` border `--line-strong` + inner dividers `--line`: double outline next to `.sep`; remove the `.sep` next to the segment.
- `#settings` at `right:56px` is not under the gear (gear at x about 1372); anchor to the gear's right edge (`right:16px; top: bar-h+8`).
- `#help` `td:first-child{width:120px}` leaves the "Drag / scroll" row text in column 1 (no kbd) unaligned with the others; wrap in `.kbd`-less muted style or move to a footer line.
- Explore menu `.scn .d` wraps for 01; shorten to one line and keep 28px of description max (all others are one line).
- Explore panels clip at 900 px tall (`ui_1440` explore drugs/ms); reduce paragraph length, or set `#narr{max-height:calc(100% - var(--bar-h) - 96px)}` plus a faint bottom fade.
- Stage 10: vesicle fill dots look like static noise; reduce dot count by half and size by 20%, `opacity .7`.
- Gray "floor" under the membrane in stage 4-7 reads as a flat slab; reduce its brightness by 40% or remove (inside is already dim).
- Pump in stage 8 sits under the panel edge at x about 440; shift camera +40 px right or lengthen its label.
- 1280: panel is 312 px but `#scaleNote` still 3 lines; hide at <1360.
- Focus ring is `--struct` 2px with offset 2px: good; make sure `.step:focus-visible` is not clipped by the 32px height.

## 4. Keep (do not touch)

- Palette and the meaning-colour discipline; the near-black flat background; no gradients anywhere in the UI.
- Inter at 400/500, `tnum` and the single-family rule.
- The Explore menu list (numbered rows, 1px separators, scrim) and the Help overlay.
- The channel proteins' silhouettes and open/closed/plugged states; labels with 1px leader lines and bordered tags (`.iontag .lbl`) read clearly.
- The lipid bilayer render (heads and tails) and the amber/cyan halo rings above channels as state markers.
- The stage 1 overview neuron (outline-only, node rings on the axon); the stage 2 dendrite pulse idea.
- Presenter mode's idea (hide everything but a title and a strip) and the paused/labels-off/reduce-motion states.
- Settings panel switches (28x16 with a 10px knob) and the toggle rows' height (40px).
- The 56px top bar with a 1px bottom border and the 8px spacing system.
