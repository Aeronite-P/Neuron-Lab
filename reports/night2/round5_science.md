# Round 5 science review

Method: read js/trace.js, js/synapse.js, js/membrane.js, tour.js (crossings), narration first sentences (extracted with node); ran `M.tourTrace({amp:8})` and compared with the three screenshots. No project file edited.

Model spike (tourTrace, amp 8, 3001 samples): V peak at sample 378; m peaks at 431 (0.994), n peaks at 534 (0.77), h minimum at 562 (0.076); at the end h = 0.59, n = 0.32. So m rises before and through the V peak, n peaks after it, h reaches its minimum last and recovers slowly. This is the ordering the trace screenshots show.

## 1. Science scores (before -> after)

| View | Before | After |
|---|---|---|
| Gate trace (new) | n/a | 4 |
| Stage 8 (membrane, refractory) | 4 | 4 |
| Stage 10 (synapse) | 4 | 4 |
| Stage 5 (peak, Na+ out) | 4 | 4 (one body-text wording issue, S1) |

## 2. Findings

### S1
- Severity: 2
- Where: `js/narration.js` stage 5 body ("far more still come in than go out") against the stage 5 Math section "Na+ leaving too".
- Claim: "far more still come in than go out" in the body.
- What the model gives: at +40 mV the Math section says outflux is about two-thirds of influx; exp((40-50)/24.1) = 0.66. That is 3 in for every 2 out, not "far more".
- Fix (exact): in the stage 5 body replace "far more still come in than go out" with "still more come in than go out, so the net flow is inward but small". Alternatively keep the sentence and reword the Math line to "net entry slows a lot". Do not leave both as they are.
- Tier: text only.

### S2
- Severity: 2
- Where: gate trace, Explore "Toxins and drugs" (TEA and TTX).
- Claim: legend "potassium gate open (n)" / "sodium gate open (m)" next to a spike the drug has blocked.
- What the model gives: m and n are the gate variables. Blocking is a separate factor (1 - f), so with TEA the n curve still rises to ~0.8 although most K+ channels are blocked (the screenshot shows this). With TTX, m and h move normally while no current flows.
- Fix (exact): add one line under the trace when a blocker is active, for example "Blockers cap the channel from outside; these curves show the gates, not the current." Only needed on the drugs scenario's math section.
- Tier: text only.

### S3
- Severity: 1
- Where: `js/trace.js` time axis (`xOf`, WINDOW = 8; sample t advances by real dt x app.speed, capped 0.1 s per sample).
- Claim: the x axis is "the last 8 s of slowed playback".
- What the model gives: the axis is linear in playback time, not model time. In the tour each stage has its own slow-down, so the same curve is stretched differently from stage to stage; the same spike also stretches 4x between 1x and 0.25x speed. It is correct as a shape plot, wrong as a duration plot. There is also no time label.
- Fix (exact): add a one-word caption below the legend or after the title: "time: slowed playback, not model time". A second option is a "time ->" arrow. A one-word note is enough ("Shape, not scale in time").
- Tier: text only.

### S4
- Severity: 1
- Where: Explore trace with the model steady.
- Claim: window "holds when paused".
- What the model gives: in Explore, samples are skipped when V, m, h, n are all unchanged, so a perfectly flat resting trace does not scroll. Harmless (the picture is the same), but the line never visibly "moves" at rest, which reads as stalled. The tour handles this differently (it samples at stage 1).
- Fix (exact): optional; no change needed.
- Tier: none.

### S5
- Severity: 1
- Where: vesicle dots (`js/synapse.js` NT_PER = 60, CAPTURE2 = 0.18).
- Claim in brief: "Math says each dot is about 25 molecules".
- What the code gives: no such text exists. `grep` finds no "25 molecules" in js/, index.html or tests. Statements that exist are "One dot is many molecules" (scale line, `js/narration.js` line 163), "each dot stands for many ions" and the vesicle size line "a few thousand glutamate molecules (3,600-8,000)". None gives a per-dot number, so there is nothing to correct. If a per-dot number is ever added, it is 3,600/60 to 8,000/60 = about 60-130 molecules per dot.
- Release odds: unchanged. Q_FUSE decides release independently of the dot count. Receptor binding: half the dots with twice the capture area (r from 0.30 to 0.42, area 0.09 to 0.18 by the comment) keeps expected captures per vesicle the same, so the receptor opening counts (>= 2 bound) are consistent. The cap of 4 bound per receptor and the 3-s window are unchanged. Variance of binding per run rises slightly (fewer, larger targets), which is fine.
- Fix (exact): none. Optional: in the Math "In this run" text add "(each dot is roughly 60-130 molecules)" after "Receptors (AMPA-like) open with two molecules bound".
- Tier: none.

### S6
- Severity: 0
- Where: membrane pump/channel swap (`LAYOUT`, `js/membrane.js`).
- Claim: text or tests that refer to the pump position or channel order.
- What the model gives: no text or test names the pump's position. The Na+ channel count is still 5 (front -8, -2, 4; back -6.4, 5.6), so the Explore refractory readout "of the five sodium channels" (`js/explore.js` line 289) is still true. `plugOrder = [2,0,4,1,3]` is assigned by nav order in LAYOUT, so plugs still release in a mixed order. The stage 1 part-label sequence has no positional wording.
- Fix: none.

### S7
- Severity: 1
- Where: outward Na+ events in `js/tour.js` (updateCrossings/refreshBusy).
- Claim: picture still honest at ~58 outward events per run, ~520 of 5,763 samples with more than 2 events on one channel.
- What the model gives: the number of outward events is set by the Ussing ratio budget (`budgetNaOut`), which is not changed by the free-channel preference; waiting is capped at 0.3 s, then the ion shares a pore, so the ratio of drawn crossings is kept. Pore sharing in about 9% of samples is a drawing choice: real pores pass ions one at a time, in single file, in both directions, at a rate set by the conductance. Two or three ions in one pore at once is a visual crowding artefact. The stage 5 Math line already says "the drawn crossings illustrate the ratio, not the exact counts", so it stays right (see S1 for the body text).
- Fix (exact): none needed; optionally add "ions pass one at a time through a real pore" to the existing Math line if sharing is visible.
- Tier: none.

### S8
- Severity: 1
- Where: presenter caption (first sentence of each stage body).
- Claim: none misleading standing alone.
- What the model gives, by stage: 1 "Everything you think, feel or do runs on signals in cells like this one: a neuron (a nerve cell)." Fine. 2 "Other neurons pass messages ... mostly on its dendrites." Fine. 3 "The added-up nudges reach the axon initial segment (the start of the output cable)." Fine but does not say that this is where the threshold is crossed; mild. 4 "Now many more sodium channels open." Fine. 5 "The rise stops." Fine, but unspecific; a better lead is "The rise stops because the sodium channels plug themselves." 6 "The potassium (K+) channels are open now." Fine. 7 "Potassium channels close slowly, so for a moment extra K+ keeps leaving." Fine. 8 "Now the plugs on the sodium channels let go, one by one." Fine; "refractory" is introduced only later. 9 "Watch the spike ... race down the axon." Fine. 10 "At the axon terminal ... the spike opens calcium channels at random." Fine and correct: the random opening is the point.
- Fix (optional): stage 5 first sentence as above.
- Tier: text only.

## 3. Confirmed correct

- Curve shapes: V, m, h, n in the screenshots match the model's order (m before and through the V peak; h falls through it and recovers slowly; n peaks after V and falls last; stage 4 shows h about 0.6 at rest). The model's own h at rest is 0.60, which matches "about 40% of Na+ channels already inactivated at rest" in the stage 5 note.
- Scales: V on -90...+50 and m/h/n on 0...1 are not distorted (V is clamped only beyond those limits; the model peaks near +40). Ticks -80, 0, +40 mV and 0, 1 are right.
- "sodium plug off (h)" is a correct plain-word reading: h is the fraction of channels not inactivated; h high = plug off (open for business); h low = plugged. It agrees with the stage 8 wording ("plugs let go").
- Trace holds when paused or when the tour model clock is frozen, and clears on stage change (read from code).
- Flux ratio: exp((V - E_Na)F/RT) at +40 mV gives 0.66 at 6.3 C, which matches "about two-thirds".
- Synapse: dots per vesicle and capture area change together, so expected binding is unchanged; no text gives a per-dot molecule number.
- Membrane: five Na+ channels remain; no text refers to the pump's position.
