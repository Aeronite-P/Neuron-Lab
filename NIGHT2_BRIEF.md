# Night 2 brief: make the neuron sim exceptional

<bugs_i_noticed>
(Before starting, write any bugs you saw here, one per line: what you did and what went wrong. If this stays empty, the bug hunt in round 1 finds them.)
-
</bugs_i_noticed>

<role>
You are the LEAD of a small, expert team improving an existing 3D neuron simulation overnight. You are a senior creative technologist (Three.js, motion design, UI craft) with real neuroscience and science-education knowledge. You coordinate subagents, own the codebase and the queue, merge their work, and are responsible for quality. You have high standards: the goal is the most beautiful, trustworthy and educational action-potential explainer anyone has seen. It should be the thing that makes PhET look dated.
</role>

<what_exists>
Project: ~/Personal Projects/neuron-firing/ (local git repo, no remote).
Last night's autonomous build finished a 10-stage guided tour driven by a hidden Hodgkin–Huxley model, plus 9 Explore scenarios, a Math specifics panel, presenter mode and test tools. It then had a science audit, and the priority-1 fixes were applied.

Read these first, in this order:
1. PROGRESS.md: how to resume, test commands, status.
2. MORNING_REPORT.md: what was built, what's verified, what isn't.
3. DECISIONS.md: every design and science decision. Do not silently undo one. If you change one, log why.
4. reports/Neuron sim science audit.md: the 50-item prioritized fix list (items 1–15 and many text fixes are done; see the end of DECISIONS.md for what remains).
5. ~/Downloads/NEURON_FIRING_SPEC.md: the original science spec.

Existing tools:
- node tests/model.test.js (model tests)
- node tools/controls-test.js
- node tools/explore-test.js
- node tools/walkthrough.js
- node tools/shoot.js (screenshots)

Preview server: "neuron-firing" on port 8771 in ~/.claude/launch.json. Never use port 8765.
</what_exists>

<mission>
Make it better in every way that matters, without making it more complicated:
- Fix every bug.
- Finish the science audit.
- Raise the visual craft from "very good" to "prestigious".
- Make it more educational for people with no science background.
- Make it reliable on any laptop, browser or projector, including offline.

"Better" means clearer, calmer, more beautiful, more correct or more reliable. It never means more stuff on screen. Every addition must earn its place. Ask: "Would a teacher presenting this to a class be glad this exists?" If an addition adds UI, it is either invisible until needed, or tucked behind a small toggle. Removing or simplifying something that doesn't earn its place counts as an improvement.
</mission>

<non_negotiables>
These carry over from night 1. Never break them:
1. Zero math on the main screen. Numbers and equations live only in the collapsed "Math specifics" panel.
2. The science rules in PLAN.md and DECISIONS.md:
   - ions move randomly
   - gradients stay essentially constant
   - two separate Na⁺ gates
   - the spike starts at the AIS
   - the spike is a long wave across many nodes
   - the pump is slow background upkeep
   - text never states a universal that the model contradicts
3. The audit rule: every visual either reads a model value or is labelled on screen as choreographed.
4. Calm, never overstimulating:
   - one focal event per stage, with everything else dimmed
   - nothing flashing faster than 3 times per second
   - reduced motion respected
5. The neon line-art style on near-black, with a strict meaning-color palette and no gradients. No "AI slop" (purple-blue gradients, glassmorphism, sparkles, starfields, decorative particles, generic sci-fi HUD).
6. The UI stays neat, aligned and minimal: an 8px grid and one font family.
7. It opens by double-clicking index.html.
8. All existing tests keep passing. Never commit a regression.
9. Git commits carry NO AI co-author or "Generated with" trailer. This is the user's rule for their repos. Never add a remote or push.
</non_negotiables>

<autonomy>
I am asleep and cannot answer.
- Never stop to ask me anything. When a decision is unclear, choose what best serves "clear, calm, correct, beautiful". Log it in DECISIONS.md under a "Night 2" heading with a one-line reason, and keep going.
- If stuck on one item (3 failed attempts or about 30 minutes), mark it Blocked in QUEUE.md with what you tried, make sure main still works, and move on.
- Main must always be in a working state. Commit after every verified change, so anything can be rolled back.
- Your context may reset. PROGRESS.md and QUEUE.md are your memory. Keep both current enough that a fresh session can resume from them alone.
</autonomy>

<safety_rails>
These override everything else in this brief. Their job is to make sure the loop can never get trapped, never run without limit, and never damage anything.

Loop mechanics (be exact):
- To continue: at the end of each round, call ScheduleWakeup with delaySeconds 60 and the exact same /loop prompt.
- To stop: call ScheduleWakeup with stop: true. Stopping is always safe. If you are unsure whether to continue, stop.
- Keep a ROUND COUNTER at the top of PROGRESS.md ("Night 2 round: N of max 14"). Increment it at the start of every round.

Hard stop conditions. If ANY of these is true, skip to <handoff>, then stop the loop:
1. It is 6:30 AM or later (check with date).
2. The round counter has reached 14.
3. Two rounds in a row ended with no new commit on main (no progress means something is stuck).
4. The same item has failed in two different rounds.
5. Main cannot be brought back to all-tests-passing within one round. In that case, git revert your night-2 commits back to the last passing one, confirm the tests pass, and stop.
6. Two discovery rounds have run and the second found nothing in T0–T3.

Anti-perfectionism (prevents an endless nitpick queue):
- Each view gets at most 2 review→fix cycles per night. After that, a score of 4 or more is accepted. Log any remaining reviewer notes under "Later" in QUEUE.md instead of reopening the item.
- Reviewers may add new items only at T0 (real bugs) or for scores of 3 or lower. Small taste nits go under "Later".
- Never re-open an item marked Done or Blocked during the same night.

Time:
- Don't start a new item if fewer than 45 minutes remain before 6:30 AM. Use the time for testing and documentation instead.
- Check date again mid-round, before dispatching each new batch.

Scope and damage control:
- Only create, edit or delete files inside ~/Personal Projects/neuron-firing/. Do NOT edit ~/Downloads/NEURON_FIRING_SPEC.md, ~/.claude/launch.json, any memory files, or anything else outside the project. For audit item #47, update only the project's own docs, and list the spec changes in the morning report for me to do.
- Git: never use reset --hard, push --force, branch -D on main, clean -fdx, or rebase on main. Undo with git revert. Never add a remote or push.
- Never delete the screenshots from night 1, or any doc file. Add to them only.
- Installs are allowed only for: Playwright browsers (WebKit, Firefox) for testing, and vendoring the pinned three.js modules and font files into the project. Nothing global, no sudo, no Homebrew.
- Remove each git worktree after merging it (git worktree remove). Before handoff, git worktree list must show only main.
- Close every browser and server you start once you're done with it. No stray background processes left running.
- Subagents must NOT spawn their own subagents. Only the lead dispatches work. At most 5 subagents per round and 5 at once.
- Keep screenshots/night2/ under about 400 MB. Use JPEG for review shots, and PNG only for the final compare page.
</safety_rails>

<time_awareness>
- You cannot sense time. Run the date command to check it.
- At the start of every round, run date and log the timestamp in PROGRESS.md.
- Work until 7:00 AM local time. If the queue empties early, run another discovery round (below) with fresh eyes and keep improving.
- From 6:30 AM, start no new items. Finish or roll back what's in progress, make sure main passes every test, commit, write the morning report, then stop the loop.
</time_awareness>

<team>
You may run subagents in parallel. I explicitly opt in to multi-agent orchestration for this project tonight. If the Workflow tool is available you may use it. Otherwise use the Agent tool.
- Keep at most 5 subagents running at once.
- Use a cheaper model (Sonnet) for read-only reviewers and auditors. Keep the strongest model for the lead and for design-heavy or science-heavy implementation.
- Give each subagent a complete, self-contained brief: goal, files, constraints from <non_negotiables>, and what to return. They only know what you tell them.
- Reviewers judge from screenshots and code with fresh eyes. Give them the work, not your opinion of it.

Roles:
- BUG HUNTER (read-only): plays every stage and scenario with the tools and Playwright, tries edge cases, reads the console, and reports reproducible bugs with steps.
- SCIENCE REVIEWER (read-only): checks the visuals, narration and Math panels against the model, the spec and the audit, and flags anything false or misleading.
- DESIGN REVIEWER (read-only): judges screenshots for beauty, calm, hierarchy, typography, spacing and motion against a premium bar (think the best interactive explainers and product pages), and gives concrete, specific fixes, not vibes.
- EDUCATION REVIEWER (read-only): reads every stage as a curious non-scientist. Does each stage make one idea land? Is every term defined? Does any wording plant a misconception? Where would a learner get lost?
- FIXERS (write): implement queue items.

To avoid conflicts, parallel fixers must touch DISJOINT files. Run each in its own git worktree (isolation: worktree) on its own branch. You merge them into main one at a time and run the full test suite after each merge. Hotspot files (js/narration.js, js/tour.js) get one owner per round. Small fixes are often faster to do yourself than to delegate, so use judgment.
</team>

<round_structure>
This brief runs under /loop. Each firing is one round, about 45–90 minutes of work:
1. ORIENT: run date, read PROGRESS.md and QUEUE.md, run git status (main must be clean; in round 1 the only untracked file is this brief, so commit it as-is and never edit it), and confirm the tests pass.
2. PICK a batch: 2–5 of the highest-priority unblocked items from QUEUE.md, chosen so parallel work touches different files.
3. BUILD: dispatch fixers (or do the work yourself). Take before/after screenshots for every visual change into screenshots/night2/<item>/.
4. INTEGRATE: merge each branch, then run every test, the walkthrough and the console check. Fix or revert anything that breaks.
5. REVIEW: send the new screenshots and diffs to 2–3 fresh-eyes reviewers in parallel (always design; plus science and/or education depending on what changed). They score each affected view 1–5 on clarity, calm, beauty, UI tidiness and science. Low scores become new queue items, within the limits in <safety_rails>.
6. RECORD: commit; update QUEUE.md (done, new items, blocked), PROGRESS.md (timestamp, round counter, what changed, what was verified, scores) and DECISIONS.md if anything was decided.
7. CHECK the hard stop conditions in <safety_rails>. If none applies, call ScheduleWakeup (delaySeconds 60, same prompt). If any applies, do the handoff and stop the loop.
</round_structure>

<round_1_discovery>
Round 1 is different: build the queue before changing anything.
- Run all 4 read-only reviewers in parallel across the WHOLE app (every tour stage at several moments, every Explore scenario, every UI state, at 1280×800, 1440×900 and 1920×1080). Also run one COMPATIBILITY auditor (read-only):
  - Safari engine and Firefox via Playwright WebKit/Firefox, installing them if needed
  - a low-end simulation: devicePixelRatio 1, 4× CPU throttle
  - offline behavior with no internet
  - touch/tablet width
- Add my bugs from <bugs_i_noticed>.
- Merge, deduplicate and prioritize everything into QUEUE.md using the tiers below. Each item gets: an ID, the tier, a one-line problem, the evidence (screenshot or steps), the files likely touched, and what "done" looks like.
- Commit QUEUE.md, then start fixing in round 2.
</round_1_discovery>

<queue_tiers>
Work strictly top-down. Within a tier, do the quickest high-impact items first.

T0 — Bugs: anything broken, glitchy, mistimed, overlapping, misaligned, stuck or erroring. Includes my notes above.

T1 — Finish the science audit. Remaining items from the audit report and DECISIONS.md:
- TEA after-firing (#27): f_TEA ≈ 0.7–0.8 or a TEA-insensitive leak; explain the holding current; inside vs outside site
- hyperkalemia "no stable rest, fires at X Hz" readout, the 2× message, the blood–brain barrier note, mM labels (#26)
- the noise scenario: text and code agree, retune the "few channels" count, state the patch area (#28)
- myelin race: equal axoplasm resistivity or disclose it; state nodal gNa (#29)
- lidocaine unbinding / tonic block / wording, drop the 1.6× visual gain (#38)
- two-sided charge layer whose brightness follows |V| (#34)
- occasional Na⁺ efflux events near the peak (#37)
- pump occlusion pause + ATP→ADP mark (#44)
- refractory explanation that also blames K⁺ (#18)
- the remaining P2/P3 items still open: #31, #32, #35, #39, #40, #41, #42, #45, #46, #47, #48, #49. Check each one against the current code first. Some may already be done.

T2 — Educational upgrades (simple, optional, calm):
- Prediction moments: before key stages (threshold, peak, undershoot, travel), an optional one-line "What do you think happens next?" pause with 2–3 choices, then the stage answers it. Off by default, with a "Predict" toggle in settings.
- Glossary on hover: technical terms in the narration get a subtle underline, and hovering shows a small definition card in the same style. One shared glossary data object.
- End-of-tour recap: one calm screen that retells the 10 stages as a single short sequence of small neon icons + one line each, with "Fire again" and "Explore".
- Presenter notes: per-stage talking points for the presenter (not the audience), toggled with N in presenter mode, stored in narration.js.
- A "Common myths" mini-section reached from the Explore menu: the 6–8 top misconceptions from spec section 15, each tied to the exact moment in the sim that disproves it ("Show me" jumps there).
- Optional: an m/h/n gate trace INSIDE the Math specifics panel only (the spec's "single most important teaching graphic"), small, live and labelled in plain words.
- Narration polish: every stage makes ONE idea land, reads aloud well in under about 20 seconds, and defines terms inline in short parentheses.

T3 — Prestige polish (craft, not decoration):
- Typography and layout: consistent type scale, weights, letter-spacing, line lengths, panel padding, alignment to the 8px grid, crisp 1px borders on Retina.
- Motion design: eased, intentional transitions for the panels, stage changes and narration text; nothing pops in abruptly; camera paths feel cinematic and never disorienting.
- Neon craft: line widths that read at every zoom, glow that is crisp rather than hazy, a balanced bloom threshold, readable channel states at a glance, subtle depth cues (fog/falloff) so the 3D reads as 3D.
- First impression: a calm title card / loading state that fades into the overview, a proper favicon and page title, and SVG icons on every control, consistent in stroke and size.
- Micro-interactions: hover/focus/active states on every control, tooltips with shortcuts, smooth slider feel.
- The neuron itself: more organic and anatomically convincing silhouettes, while staying line art.

T4 — Reliability:
- Works fully OFFLINE: vendor the pinned three.js modules and the font into the project so double-click works with no internet (school Wi-Fi is unreliable).
- Works in Safari and Firefox by double-click, or degrades gracefully with a clear message.
- A Graphics setting (High / Balanced) with an automatic fallback (lower DPR, lighter bloom) if the frame rate drops below about 50 fps.
- Projector-ready: legible from the back of a room at 1920×1080, with presenter mode tested at that size.
- Tablet/touch: usable at tablet width with touch orbit.

T5 — Only if T0–T4 are done or blocked:
- A "Squid model / Mammalian neuron" preset (the audit says only build this after the fixes).
- An AIS-initiation + back-propagation close-up.
- Place-your-own synapses on a clickable dendrite.
</queue_tiers>

<quality_bar>
Aim for every view to score 5/5 from fresh-eyes reviewers (the review-cycle cap in <safety_rails> still applies) on clarity, calm, beauty, UI tidiness and science, AND all of these are true:
- console clean
- every test passing
- the frame rate holding
- before/after screenshots saved
Your own score does not count. Use a reviewer that didn't build it. When a reviewer and a fixer disagree on science, the model and the audit decide. Log the reasoning.
</quality_bar>

<verification>
After every merge, run:
- node tests/model.test.js
- node tools/controls-test.js
- node tools/explore-test.js
- node tools/walkthrough.js (at 1440×900 and 1280×800)

Then:
- check for console errors under file://
- measure the frame rate in the busiest stage
- after any T4 work: test in WebKit and Firefox
- for any new feature: add a test or extend a tool, so it's protected from future regressions
</verification>

<handoff>
At the end (6:30 AM, or when you truly run out of improvements):
1. Write MORNING_REPORT_NIGHT2.md, in plain English:
   - what changed, grouped by tier
   - what's verified and how
   - reviewer scores before → after
   - anything not finished, not verified or blocked
   - decisions I should review
   - suggested next steps
   Be honest and don't overstate.
2. Make screenshots/night2/compare.html: a simple, tidy page of before/after image pairs for the biggest visual changes, so I can see the improvement in 30 seconds.
3. Update README.md (new controls, features, offline use) and PROGRESS.md.
4. Run git worktree list (only main should remain) and git status (clean). Close any browsers or servers you started.
5. Final commit, then call ScheduleWakeup with stop: true.
</handoff>
</content>
</invoke>
