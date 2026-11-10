# Decisions log

These are choices made overnight without the user, each with a one-line reason.

- **No AI co-author trailer in commits.** The user's standing rule is that repos show only them as contributor.
- **Classic scripts on `window.NF` plus one module boot script.** ES modules loaded from local files are blocked under `file://`; classic scripts are not, so double-click still works.
- **The tour's membrane stages use the canonical HH 1952 squid parameters at 6.3 °C.** They give the textbook +40 mV peak and −75 mV undershoot that the brief asks for, and they are what the tests check.
- **Ca²⁺ is the single extra color (soft green), used in stage 10 and Explore.** Stage 10 requires calcium and the brief suggests Ca²⁺ as the extra color.
- **Neurotransmitter is drawn in the structure color.** It is the cell's own packaged material; this avoids a sixth color.
- **The tour stimulus is a smooth input current (alpha shape, about 1 ms)** rather than a square step. The approach to threshold is then visible and gradual, like real summed input.
- **"Threshold" in the tour is the moment the net ionic current turns inward,** not a fixed voltage. This matches spec §3.2 and avoids misconception 5.
- **Myelinated nodes use HH kinetics with gNa 2500, gK 80 and gL 10 mS/cm², and 150 myelin wraps.** With these values a 10 µm fiber conducts reliably and runs about 10× faster than an unmyelinated 10 µm axon at the same temperature. Spec node values are 1000–2000 Nav/µm².
- **Leak reversal is balanced per compartment so every compartment rests at exactly −65 mV.** Without this, the sealed end fired spontaneously.
- **The MS scenario's temperature scale is display °C = model °C + 8.** The squid HH kinetics only show heat block in a cooler range. The direction and mechanism (warmer means briefer Na⁺ current, so less charge reaches the next node) are real, and they reproduce Uhthoff: a fiber with damaged internodes (wraps 8) conducts at "37 °C", blocks at "38.5 °C", and 4-AP rescues it.
- **Juxtaparanodal Kv1 exposure rises smoothly as myelin thins,** using 1/(1+(wraps/3)²). A hard switch made the results jumpy.
- **Drawn channels flicker open and shut at random** (a two-state Markov process, mean dwell about 0.45 s of slowed time). Their open probability comes from the model: Na⁺ uses √(m³/0.75) and K⁺ uses n⁴/0.3, relative to the peak values during a spike. The square root on Na⁺ lifts the tiny probabilities near threshold (about 0.5%) so a few openings are visible; it is noted in the Math panel. Real channels are stochastic (spec §13), so flicker is truthful, while a fixed threshold per channel was not.
- **Na⁺ inactivation is drawn as coupled to opening.** A plug only swings into a channel that has opened. HH treats h as independent of m, but real Nav channels mostly inactivate from the open state, and the narration describes it that way. The plug count still follows 1 − h/h_rest.
- **Each membrane stage plays its model window with a time warp:** 60% "even amount of change per second" and 40% plain time. The upstroke lasts a fraction of a millisecond and would otherwise flash past.
- **Explore views:** a live single-compartment HH patch on the membrane close-up (refractory, drugs, potassium, random channels); straight "bench" axons for cable runs (myelin race, MS, energy); the whole neuron for frequency coding and adding up inputs.
- **Explore playback speed adapts:** slow while the voltage changes fast, quicker through quiet stretches. Flashes stay well under 3 per second.
- **TEA scenario: 90% K⁺ block plus a small holding current** (as experimenters use), so the cell rests at −65 mV instead of oscillating. The spike width (above −20 mV) goes from 1.65 to 3.6 ms.
- **Lidocaine:** binds open channels and channels inactivated beyond rest (k_on 0.5, k_off 0.006 per ms). Fast trains (every 25 ms) fail and slow trains (every 150 ms) mostly succeed.
- **Hyperkalemia:** E_K comes from Nernst at 6.3 °C, and the leak reversal shifts by 30% of ΔE_K. At 1.5× the cell fires spontaneously (twitchy); at 3× and above it is depolarization-blocked.
- **Adding up inputs:** a 24-compartment passive dendrite, an HH soma and an AIS. One burst is 6 nS AMPA-like; inhibition is 40 nS GABA_A-like with E = rest, so it shunts.
- **Random channels:** the Markov model with 30,000 Na⁺ and 9,000 K⁺ channels (few: 3,000 and 900). A 7 µA/cm² 1 ms push fires about half the time. With few channels the noise from single channels is big enough to fire spontaneously (real, Chow & White 1996).
- **Drug markers are drawn in the structure color** (solid caps on pore mouths), so no new color is needed.
- **Bloom is selective by brightness:** a luminance threshold of 0.36, strength 0.5 and radius 0.22. Only neon edges, ions and signal glows clear the threshold; dark fills never do. It costs one pass instead of a layer-masked second render, and gives the same restrained result.
- **Ion counts on screen are symbolic,** and the Math panel says so. Outside: 26 Na⁺ and 4 K⁺. Inside: 24 K⁺ and 4 Na⁺. That is enough to read the gradient without a swarm.
- **Explore panel text uses only plain words** ("about 10 times later", "two of six fired"). Values in mV, ms and m/s live in the Math panel.

## 2026-11-09 (review fix): ion crossings follow the channels in real time
- **Problem (user review):** Na⁺/K⁺ crossings lagged seconds behind channel opening and looked disorganized. Cause: crossings were budgeted in *model* ms, but the time warp packs the upstroke's large current into a short span, and each crossing then took ~0.6 s to reach the mouth plus ~1.7 s to cross.
- **Now:** crossing rate = 8·|I|/(|I|+300) per *real* second, from the model current at this moment (saturating so the upstroke stays calm; preserves Na⁺ ≫ K⁺ on the upstroke and K⁺ ≫ Na⁺ on the fall). The ion reaches the mouth in ~0.2–0.6 s and crosses in ~0.5 s (still a biased 1D random walk that can hesitate). A crossing waits for an open pore, so it happens the moment a gate opens. Crossings spread over open pores instead of piling into one.
- **Emphasis:** crossing ions glow brighter and 45% larger, leave a short fading trail through the pore, and are pushed clearly away on exit.
- **Labels:** "Sodium (Na⁺) entering the cell" and "Potassium (K⁺) leaving the cell", attached as the ion enters the pore, one per ion type, max 2; a label that drifts into a panel fades early.
- **Drug caps block crossings** (TEA-capped K⁺ channels no longer pass ions in Explore).
- Checked with `tools/crossing-probe.js` (prints open channels vs ions crossing every 0.25 s for stages 3–7).

## 2026-11-09 (thorough check): fixes from a full walkthrough
Found by `tools/walkthrough.js` (plays the whole tour as a viewer sees it, screenshots every 2.5 s, auto-checks labels/NaN/console) plus a review of every frame and every Explore scenario:
- **Synapse (science):** transmitter rebound to receptors forever, because its age reset on every binding, so receptors stayed open for 20+ s. Real transmitter unbinds within ms and is cleared. Now each molecule's clock runs from release and never resets: it binds only early, stays bound ~1.2 s (slowed), and is cleared a few seconds after release, so the receptor channels close again. Narration: "...briefly opens channels on the next neuron, and is then cleared away."
- **Camera:** flying out of a close-up could sweep the camera through the soma (the target moved before the camera had pulled back). The target now stays within reach of the camera's distance while zooming out (and arrives early when zooming in).
- **Meter word:** "past the tipping point" was held for 4 s of wall-clock time, so it could outlive its stage when paused or under load. Now held in tour time and cleared on every stage change and on entering Explore.
- **Ion labels:** a label is only placed where the whole label fits on screen and clear of panels, and leaves quickly if the ion drifts toward a panel.
- **Crossing glow** capped so a glowing ion keeps its Na⁺/K⁺ color (it was overexposing to white).
- **Stage hold:** reading time now counts from the start of the stage (including the camera dive), so stage 3 no longer sits ~20 s on a still scene.

## 2026-11-09 (review fix 2): ions that cross stay visible; pump never stalls; opening flash
- **Na⁺ that enters stays inside** (user request: the depolarization should be visible, not hidden). It keeps wandering inside through the peak, fall and undershoot, and fades gradually in stage 8 (the pump and diffusion restore the inside, sped up). This is also the more accurate picture: the Na⁺ that came in is still there right after a spike.
- **Cap (`ions.keepMax = 14`):** at most 14 arrivals of a type on one side at once; past that, the oldest fades. Showing every crossing (~45 per spike) would make the inside look as crowded with Na⁺ as the outside, i.e. a reversed gradient (misconception). Raise it for a more dramatic look.
- **Reserves keep the gradient:** each time an ion crosses away, a hidden reserve ion of the same kind drifts in far out on its home side; when an ion returns home (e.g. via the pump), one far-out ion quietly leaves. Visible counts stay at ~26 Na⁺ out and ~24 K⁺ in at rest and after the spike.
- **K⁺ that leaves** lingers a few seconds outside and drifts away along the axon (same cap).
- **Explore:** arrivals drift away instead of staying (scenarios fire many spikes).
- **Pump:** binding is reversible: if it holds 1–2 Na⁺ (or 1 K⁺) and the next ion is slow to wander by, it lets go after ~7–8 s, so it never sits half-loaded.
- **Opening flash:** a Na⁺ channel whose gate swings open flashes amber in its pore and ring (K⁺ channels: softer cyan); at most one flash per channel per 0.35 s (under 3 Hz).
- **Cleaner crossings:** the ion curves in to a point in front of the mouth (never cutting through channel walls), goes straight down the pore axis (smaller hesitations), and glides out of the far mouth; the trail is sampled twice as densely so it reads as a streak, not beads.

## 2026-11-09 (review fix 3): the pump waits during the spike
- **Problem (user review):** during depolarization, Na⁺ was seen leaving the cell. It was the Na⁺/K⁺ pump carrying 3 Na⁺ out, which read as "sodium going outside during depolarization".
- **Why that was also wrong in time:** one pump cycle takes ~10 ms of real time and the whole spike ~2 ms; the tour slows the spike enormously but the pump kept its tour-speed cycle. During a spike a pump barely moves.
- **Now:** in stages 3–7 the pump lets go of anything it holds (back to the side it came from), eases to its resting pose and waits. It works in stage 1 (rest) and stage 8 (recovery), where the narration describes it. In Explore it waits while the cell is above −60 mV.

## 2026-11-09 (review fix 4): parts are named and color-coded
- **Color code:** each channel is tinted with the ion it passes (Na⁺ channels and their plugs amber, K⁺ voltage-gated and leak channels cyan); the pump keeps the neutral structure violet. No new colors.
- **Structure labels** (same look as ion tags: leader line + bordered label in the part's color), one at a time, ~4 s each, max 2 on screen, anchored on the protein's top; front-row channels preferred; the named part lights up while labeled. Placed only where the whole label fits on screen and clear of panels.
- **When:** stage 1 names the pump, Na⁺ channel, K⁺ channel and K⁺ leak channel in turn (no ion labels in stage 1); ion labels from stage 3 on; stage 8 names the pump again (where it works). The Labels toggle (L) hides both kinds.
- Stage 1 channels are a little less dimmed (0.7) so their color shows while named.

## 2026-11-09 (science audit fixes): make the pictures agree with the model
Source: `reports/Neuron sim science audit.md` (five research notes in `research_notes/Neuron sim science audit/`). Rule adopted: every visual either reads a model value or is disclosed as choreographed, and the text never states a universal the model contradicts.
- **Stage 9 rebuilt.** The cable now has a soma and an AIS at its head; the push goes into the far end of the AIS, so the spike starts there and also spreads back into the soma (model: AIS 0.130 ms, soma 0.136 ms). Axon glow = voltage (was mostly dV/dt, which drew a short hopping packet). Node rings = Na⁺ current at that node (amber: Na⁺ entering), grey while inactivated (refractory). Frames are interpolated (no 4 µs stepping). The run lasts 3 ms and the stage plays the front in 60% of its time and the tail/recovery in 40%. Myelin no longer glows; g-ratio ≈ 0.65–0.7; nodes drawn smaller (still ~30× too long, disclosed). Title "Racing down the axon"; text says the spike covers many nodes and left while the patch was near its peak (fixes the Reset → Travel order without moving stages). Explore axon playback uses the same voltage rule.
- **Stage 10 rebuilt.** Flat, parallel 20 nm cleft across the release zone (1 unit ≈ 17 nm). Each Ca²⁺ channel opens at random (p 0.5) and shows a nanodomain cloud; a docked vesicle can fuse only if a neighbouring channel opened (chance 0.13 per open neighbour), giving P(no release) ≈ 0.55, P(1) ≈ 0.33, P(≥2) ≈ 0.12 (measured, 380 runs). First run in a visit releases exactly one vesicle (said in the Math panel). Time map with a visible clock: Ca²⁺ phase 100 µs/s, cleft filling 3.3 µs/s, receptor phase 600 µs/s. Transmitter is 120 dots per vesicle (≈ 25 molecules each), pure Brownian motion at the real glutamate D for that clock rate, no downward push. AMPA-like receptors with binding lobes open with ≥2 bound, exponential dwell; transmitter leaves at the cleft edges into astrocyte transporters (drawn) and is taken up; receptors close by ~2 ms model time.
- **Membrane stages.** No crossings while the model clock is frozen (reading holds), except at rest (steady state). Ions approach a pore by a biased random walk with jiggle; ~1 in 5 attempts gives up. Crossed ions spread slowly away from the membrane into the bulk and leave the view (Na⁺ after ~7 s, K⁺ ~5 s); no drift along the axon; keepMax 14 → 6 (the inside no longer visibly fills with Na⁺). Ions no longer grow 45% in the pore.
- **Na⁺ inactivation** drawn as a small loop docking beside the inner gate, which squeezes partly shut (was a ball plugging the hole, the Shaker K⁺ mechanism). Plug thresholds spread to 0.15–0.83 of (1 − h/h_rest), so one channel still conducts at the end of the peak stage, as in the model.
- **Falling stage** keeps Na⁺ visible (in this squid model ~88% of the Na⁺ enters after the peak); narration says K⁺ outflow overtakes it, with the squid vs mammal overlap numbers in Math.
- **Reset stage:** gates reset is described separately from the pump; the pump is named later (6.5 s) and works "over seconds to minutes".
- **Squid disclosure:** a permanent small line under the narration names the model, temperature and slowdown (per stage), plus a model-time clock in stages 9–10. Math panels say "in this run" vs "a real mammalian neuron".
- **Numbers fixed to match the model:** open fraction 0.1–0.2%, rise ~300 mV/ms, fall ~70 mV/ms, at most ~¼ of Na⁺ channels conducting, τh 7.5–8.5 ms, refractory periods (model 3–4 ms / ~15 ms; mammal ~1 ms; no "30× faster" derivation), AIS density "a few to ~50× (disputed)", Na⁺ change per spike, nodal Na⁺ density, Hursh fibre = axon + myelin, synapse Ca²⁺, Pr vs Pv, delay, molecule count.
- **Stronger input (Explore):** slider now starts at 6.5 µA/cm² (repetitive firing begins abruptly near 6.3 in this model; 2.3–6 gives one spike); mark height and axon pulse brightness follow each spike's real peak; text says peaks shrink at strong input.
- **MS slider** renamed "Warmth (scaled: model runs 8 °C cooler)".
- Tests: model 55/55 (new: AIS start + backpropagation, ~30 m/s, all 11 nodes depolarized at once, recovery by 3 ms, one-spike vs repetitive firing, rise/fall rates). Controls all pass; Explore all scenarios; walkthrough 1440×900 clean.
- Not done yet (priority 2–3 in the report): TEA after-firing, hyperkalemia "fires at X Hz" readout, noise text 6.8 vs 7.0, myelin race resistivity, lidocaine unbinding, two-sided charge layer, Na⁺ efflux events, pump occlusion step, refractory "blame K⁺ too" message.

## Night 2

### Round 1 (2026-11-10, discovery)
- **Queue built from five fresh-eyes reviews** (`reports/night2/round1_*.md`), merged and tiered in `QUEUE.md`. Reviewer scores at the start of the night: design (clarity/calm/beauty/UI) mostly 3–4; education clarity 2–4 per stage; science 2–5 per view (lowest: noise 2, falling/race/refract/drugs/kplus 3).
- **Numbers on the main screen.** The reviewers found "about 65 mV", "20 nm", "3 Na⁺ out for 2 K⁺ in", "6.3 °C, 1952" and friends in narration bodies and the scale line, against the user's rule. Decision: remove every digit from stage bodies and scale lines (the full disclosure stays in the Math note), but keep the small model-time clock in stages 9–10 and the "runs" tally, because the audit's time map is the honesty device for those stages and a clock reads as a stopwatch, not an equation. Flagged for the user in the morning report.
- **The speed control stays.** The design review proposed dropping 0.25×/0.5×; the user's layout sketch in PLAN.md includes it and presenters use it. Declined; the bar is tidied instead (T3-05).
- **Narration length cap.** Each stage body ≤ ~75 words (≤ 30 s aloud) so it can be read in the time the stage is up (measured 12–32 s). The education reviewer's rewrites are the drafts; the science reviewer's findings (S2, S5, S8, S12) are folded into them before they ship, and the model, not the prose, decides any conflict.
- **Stage 9 wave replays** while the stage is up (one calm replay about every 12 s, clock restarting), because the picture went still after ~8 s with ~25 s of narration left. Still reads the cable model; nothing is choreographed beyond the replay timing.
- **Review-cycle cap** (from the brief): each view gets at most two review→fix cycles tonight; a score of 4 or more is then accepted and remaining notes go under "Later" in QUEUE.md.

### Round 2 (fixer B)
- **Noise push is 6.9 µA/cm² for 1 ms** (code and Math panel agree). After the exact Poisson draw for rare transitions (`binom`, N·p < 12), the Many patch (30,000 Na⁺ / 9,000 K⁺ ≈ 450 µm² at 18 pS per channel) fires 47.5% at 6.8, 51–52% at 6.9 and 52–55% at 7.0 (1,000–1,200 runs each); 6.9 is closest to "about half". The Few count stays 3,000 / 900: it still fires on its own (about 11 spikes per 500 ms model time, first spike after a median ~28 ms model time, every seed).
- **TEA block lowered from 90% to 75%** (supersedes the Night 1 "90% K⁺ block" entry). With f 0.9 and the holding current the patch self-fired (spikes at 1.9, 92.7, 187.5, 282.4 ms after one push); self-firing starts between f 0.88 and 0.9. At f 0.75 with the same −4.4·f holding current (−3.3 µA/cm²) rest is −64.98 mV, one push gives one spike and nothing else over 2 s, and the width above −20 mV goes 1.65 → 2.67 ms (about 1.6×, not 2×). The TEA cap is drawn on the inside mouth of the K⁺ channels (squid TEA acts from the inside); the Math panel says so and notes the outside block in many mammalian neurons.
- **Hyperkalemia levels are labelled as blood K⁺ (5, 7.5, 10, 15, 20 mM, unit in the control label).** The model only uses the ratio to normal (E<sub>K</sub> = −77 + (RT/F)·ln ratio); the Math panel says so and gives the squid-model equivalents (normal ≈ 16 mM outside against ≈ 400 mM inside: 16, 24, 33, 49, 65 mM). Each level is probed with no push for 600 ms: ×1.5 fires full spikes on its own (~50 Hz, peaks +29 mV), ×2 small spikes on its own (~75 Hz, peaks +12 mV), ×3 and ×4 settle (−43, −36 mV). The Math panel prints "No stable rest" for the firing levels; "can no longer fire" applies only from ×3. A push on a self-firing level is judged by the cell's own firing, since a push can land while it recovers.

### Round 2 (lead)
- **Panel height follows the text.** Fixer C's 624 px minimum (for a still bottom edge) left stage 2 two-thirds empty; removed. The lingering-hairline fix stays.
- **Stage 10 tally resets with the tour** (Restart or entering stage 1), and so does the "first visit releases exactly one vesicle" flag, so a presenter who restarts gets the clean first run again.

### Round 2 (fixer D)
- **Membrane bloom is per view** (supersedes the single bloom setting for the close-up only): the membrane view uses strength 0.35, radius 0.22, threshold 0.5, blended in with the close-up's fade (`scene.js` BLOOM / `setBloom`); overview, axon and synapse keep 0.5 / 0.22 / 0.36. Bath ions not crossing are drawn at 0.6 of their old brightness (`idleBright`), which keeps them below the threshold, so only an ion at a pore glows. Ion counts unchanged (26/4 out, 24/4 in): the dimmer dots no longer needed a cut.
