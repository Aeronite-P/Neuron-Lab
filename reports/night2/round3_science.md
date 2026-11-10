# Round 3 science review (fresh eyes, read-only)

Scope: only the six round-3 changes. `node tests/model.test.js`: 83 passed, 0 failed. I did not re-run the crossing probe or look through the screenshot sheets; the stage 5 and pump numbers below are the probe figures quoted in the brief and in DECISIONS.md.

## 1. Science scores (before -> after)

| View | Before | After | Note |
|---|---|---|---|
| Stage 1 pump | 3 | 4 | Post-Albers sequence now drawn (occlusion pause, ATP used). Choreographed gathering is disclosed. |
| Stage 5 (Na⁺ outward) | 3 | 4 | Ussing ratio correct. The "a few" wording and the net-vs-gross bookkeeping (S1, S2) hold it at 4. |
| Stage 8 (pump, Post-Albers Math) | 3 | 4 | Math text is right at textbook level. Turnover figure for 6.3 °C is not (S4). |
| Charge lines | 3 | 4 | Honest, qualitative. The 0.7 exponent exaggerates small |V| and is only disclosed in a code comment (S5). |
| Kplus Math | 4 | 5 | Says exactly what the model does. |

## 2. Findings

### S1
- Severity: 2 (wording).
- Where: `js/narration.js` stage 5, "Na⁺ leaving too" line.
- Claim: "Near the peak a few Na⁺ ions also leave".
- What the model gives: about 14 outward events against about 20 inward in the probe, and 0.66 of the inward flux at +40 mV. That is most of the inward flux, not "a few".
- Fix: say "Near the peak a sizeable share of the Na⁺ flux reverses: ...". The sentence already says "about two-thirds", so only "a few" is wrong.
- Tier: text only.

### S2
- Severity: 2 (modelling bookkeeping, partly disclosed).
- Where: `js/tour.js` updateCrossings.
- Claim: the drawn Na⁺ events follow I_Na.
- What the model gives: I_Na is the NET Na⁺ current, so gross influx is net/(1 − ratio). The code treats the net rate as the gross influx and then adds the outward events on top. The drawn net entry is therefore inward × (1 − ratio), about 6 of 20 over stage 5 and about 34 % at +40 mV. That is smaller than the net charge the model says enters. The fixer's DECISIONS entry admits "visible net entry is the inward rate × (1 − ratio)".
- Direction of the error: the picture understates net Na⁺ entry near the peak, while the rest of the stage speaks of the full Na⁺ inrush.
- Fix, either of:
  - (a) Disclose it in the stage 5 Math or note: "Counts drawn are illustrative; net drawn entry = inward minus outward events."
  - (b) Correct it: inward rate = crossRate(−INa)/(1 − ratio). With the 0.8 cap that is at most ×5, and a ratio near 0.66 gives ×3. This would flood the picture and mean more dots. I do not recommend it.
- Recommendation: leave the picture as it is and add the disclosure (option a). The absolute crossing count is already a down-scaled event budget, and the sign and ratio are right.
- Tier: text only.

### S3
- Severity: 2 (a test and narration disagree).
- Where: `tests/model.test.js`, test "recovery: τh at rest 8–9 ms", against narration line 136.
- Claim: narration says "τh at rest ≈ 7.5–8.5 ms". The test comment says "narrated 7.5–8.5" and the code gates 8–9, which can pass a value the narration does not state.
- Fix: make the test gate 7.5–8.5 (or change the narration to 8–9 if 8.5 is on the edge and the measured value is above it). Align the two.
- Tier: test or text.

### S4
- Severity: 1.
- Where: stage 8 Math, "One cycle takes about 10 ms in a real cell".
- What the model gives: a Na⁺/K⁺-ATPase turns over at roughly 100 per second at 37 °C (about 10 ms). At the model's 6.3 °C, a Q10 of about 3 to 4 makes it slower, around 60 to 100 ms. The text is right for mammalian body temperature but sits beside a 6.3 °C squid model.
- Fix: "about 10 ms at body temperature".
- Tier: text only.

### S5
- Severity: 1.
- Where: `js/membrane.js` chargeLayer opacity.
- What the model gives: alpha = 0.85·(|V|/76)^0.7 × a focus factor of 0.4 to 1. The 0.7 exponent makes small voltages look about 2.3 times more charged than linear (5 mV gives 0.13, against 0.056 for a linear law). The lines at −65 and −76 mV differ by only 0.76 vs 0.85. The brief's "0.25 floor" does not exist as such: the floor is 0.4 times the focus factor, and alpha goes to 0 at 0 mV. The sign and the zero crossing are right.
- Verdict: honest qualitative display, not a quantitative one. The only disclosure is a code comment.
- Fix: optional note in the membrane view text: "line brightness lifts small voltages."
- Tier: text only.

### S6
- Severity: 1.
- Where: the pump and Post-Albers description, `js/narration.js` stage 8.
- Check: the order is correct (E1 binds 3 Na⁺ inside, phosphorylation by ATP and occlusion, E2P opens outward and releases Na⁺, binds 2 K⁺, dephosphorylation and occlusion, ATP binding opens inward and releases K⁺).
- Simplification: the text and the drawn "ATP used" at the first flip merge phosphorylation (ATP hydrolysis) with the first occlusion. ATP's second job, binding at the low-affinity site to speed the K⁺ release, is not drawn. This is acceptable for the level.
- Fix: none required. Optionally add "ATP binds again to speed K⁺ release".
- Tier: text only.

### S7
- Severity: 1.
- Where: `tests/model.test.js`, the HH benchmark test.
- Claim: the test pins 4.0 to 4.7 pmol/cm², against the HH 1952 value of 4.33.
- What the narration says: it quotes "about 4× the minimum charge in a squid axon at 18.5 °C" but states no pmol number anywhere. This pins a number the narration does not state, and it checks at 18.5 °C, where the narrated number is the ratio, not the pmol. It is still a good validation of the model against the published value, so keep it, but label it a model validation, not a narration pin.
- Tier: test comment only.

## 3. Verdict on the tests
Sound. Eleven of the 13 narrated-number checks match the narration. The exceptions are:
- S3: the τh rest window is 8–9 where the narration says 7.5–8.5.
- S7: the benchmark pins a number the narration does not state.

Other points:
- The max m³h check uses ≤ 0.27, which fits "about a quarter".
- The test lower bound 0.2 is arbitrary but harmless.
- The ARP check at a 3 ms gap (nothing fires up to 5,000 µA/cm²) is the 3 ms end of the "3–4 ms" window, and the narration says nothing about 4 ms.
- The 5 ms gap needing 500–650 µA/cm² matches "hundreds of µA/cm²".
- The 33 µs mean and the 0.7 ms half-amplitude widths are pinned honestly, with the measured values for the first node and the above −20 mV width recorded in DECISIONS.md. That is a good record.
- The 13× check at 13–14 is tight against "about 13×", which is fine.

## 4. Confirmed correct
- **Ussing ratio.** Sign correct: efflux/influx = exp((V − E_Na)F/RT). RT/F at 6.3 °C is 24.08 mV (the code uses `M.rtf(6.3)`). Computed values: 0.0084 at −65 mV, 0.66 at +40 mV, 0.126 at 0 mV. Matches the brief's 0.66 and 0.008. The cap of 0.8 first bites at about +44 mV, near the model's peak, so it is nearly irrelevant.
- **Outward Na⁺ route.** An unplugged Na⁺ channel is the correct pathway for efflux.
- **Zero outward Na⁺ at rest** is consistent with the model.
- **Pump gathering.** The pump choreography is disclosed (DECISIONS "Round 3 (fixer K)") and the ions still jitter at random; only the ones near the pump are recruited, and it still waits during stages 3 to 7. Verdict: acceptable and honest, as the ions' random motion is intact except for the picked ions' drift to the mouth. It is a simplification of random diffusion, equivalent to a "the pump catches ions that happen to be near it" model, not a violation in spirit. It would only be misleading if presented as realistic timing; the Math already says the cycle is slowed.
- **ATP and occlusion pause** (0.6 s at each flip) is right physically: both gates shut means the occluded state.
- **Offline bundle.** Nothing scientific depends on the renderer: `js/model.js` is pure, and the tests run on it in Node and pass. The charge line colours and opacities are computed from model V, and three.js version changes cannot alter them.
- **Hyperkalemia Math** (`js/narration.js` line 268 and `js/explore.js` S.kplus): correct about what the model does. The model uses only E_K = −77 + (RT/F)·ln(ratio) and EL shifted by 0.3·ΔE_K, with no concentrations. Normal outside K⁺ is 400·exp(−77/24.08) = 16.4 mM, so 16, 24, 33, 49 and 65 mM are right. A 20 mM outside K⁺ with 400 mM inside would give E_K = −72 mV at 6.3 °C, which is the original HH sign convention value rather than the −77 mV of the modern resting-at-−65 convention. The spec's squid table says 20 mM, so the table should carry a note: "20 mM gives −72 mV; the model's −77 mV corresponds to about 16 mM". I recommend adding that note to the spec (tier: docs). The blood-K⁺ labelling (5, 7.5, ..., 20 mM) is a disclosed relabelling.
