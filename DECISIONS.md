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
