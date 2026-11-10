# Science audit: Hodgkin–Huxley model and tour stages 1–8 (neuron-firing sim)

Scope: js/model.js, js/membrane.js, js/ions.js, js/tour.js (stages 1–8, crossings, pump), js/narration.js (stage 1–8 text and Math panels), js/ui.js (meter), tests/model.test.js, the spec and DECISIONS.md. No project files were edited.

How to read this. Where a "source" is my own numerical run, the source is a script that `require`s the project's own js/model.js unchanged:
- `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/audit.js` (rest, spike metrics, temperature, refractory, rheobase, time constants, Nernst/GHK)
- `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/cross.js` (it copies the tour's STAGES windows, time warp, hold rule and crossing-rate formula, then counts the crossings each stage would ask for)
- `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/after.js` (Na⁺ entry before and after the voltage peak)

Below these are cited as "[own run: audit.js]" and so on. Verdict words: **correct**, **acceptable simplification** (honest, or would be with a label), **wrong** (a factual or numerical error), **misleading** (true in parts, but leaves a wrong picture).

Network limits: PMC (ncbi) pages returned a captcha and the HH 1952 PDF was an unreadable scan, so several primary papers were confirmed only through abstracts, citing papers or search snippets. Each case is flagged.

---

## Q1. Are the HH equations, parameters, sign conventions, rate functions and Q10 scaling implemented correctly, and do the numbers match published HH values?

### Takeaway
Yes. The core HH implementation is correct in the modern convention (V_rest = −65 mV, outward current positive). It reproduces published HH benchmarks closely: Na⁺ entry per propagated impulse is 4.36 pmol/cm² here versus HH's calculated 4.33 pmol/cm². Several numbers written in the narration do not match what this model actually does, though: the falling rate, the open fraction near threshold, the share of channels open at once, τh at rest, and the refractory timing.

### Cited Findings
- The parameters in code are gNa 120, gK 36, gL 0.3 mS/cm², ENa +50, EK −77, EL −54.387 mV, Cm 1 µF/cm², T 6.3 °C — js/model.js:59. These are the classic HH values shifted so that rest is −65 mV. HH's reversal potentials relative to rest were +115 (Na), −12 (K) and +10.613 (L) mV, giving +50, −77 and −54.387. The project spec states the same set (NEURON_FIRING_SPEC.md §4, line 54: "HH used E_L = −54.4 mV with g_L = 0.3"). Original paper: [Hodgkin & Huxley 1952, J Physiol 117:500 (PubMed)](https://pubmed.ncbi.nlm.nih.gov/12991237/).
- The rate functions at js/model.js:40–45 are the standard modern-convention HH forms: αm = 0.1(V+40)/(1−e^(−(V+40)/10)), βm = 4e^(−(V+65)/18), αh = 0.07e^(−(V+65)/20), βh = 1/(1+e^(−(V+35)/10)), αn = 0.01(V+55)/(1−e^(−(V+55)/10)), βn = 0.125e^(−(V+65)/80). The removable singularities are handled with a first-order limit (vtrap, model.js:34–37). The unit test checks these at −65 mV against the spec's table (αm 0.2236, βm 4.0, αh 0.07, βh 0.0474, αn 0.0582, βn 0.125) and passes — tests/model.test.js:12–19.
- Sign convention: I_ion = Σ g(V − E), outward positive, with C dV/dt = −I_ion + I_inj, solved implicitly (model.js:161–172). This is correct.
- The temperature factor φ = 3^((T−6.3)/10) multiplies every α and β inside the exponential-Euler step (model.js:53, 128–134). This is the HH convention (Q10 = 3, reference 6.3 °C) as written in the spec §4 (line 154). I could not open the HH paper text to quote it (captcha / scanned PDF): see Gaps.
- Na⁺ entry per impulse: HH calculated a net Na⁺ entry of 4.33 pmol/cm² per propagated impulse at 18.5 °C, against 3.8 pmol/cm² measured by Keynes & Lewis (1951) in intact Loligo axons — [Atwater et al. 1970, J Physiol (citing HH 1952 and Keynes & Lewis 1951)](https://ftp.rush.edu/users/molebio/Bob_Eisenberg/Bezanilla%20Reprints/Atwater_JPhysiol-Lon_1970.pdf). The paired model figures, "total entry of sodium = 4.33 pmole/cm²; total exit of potassium = 4.26 pmole/cm²", are given in [Encyclopedia.com, "Hodgkin, Alan"](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/hodgkin-alan).
- The project's model, run as a 500 µm propagating squid axon at 18.5 °C, gives 4.36 pmol/cm² net Na⁺ entry per impulse (ratio to the minimum charge 4.7×) — [own run: cross.js]. This is an excellent match to HH's 4.33.
- Other numbers from the project's model at 6.3 °C, single compartment, using the tour stimulus amp = 8 [own run: audit.js]:
  - Rest: V −65.00 mV; m 0.053, h 0.596, n 0.318; net current 0.0000.
  - Peak: +39.5 mV. Undershoot minimum: −76.1 mV at 6.64 ms.
  - Half-amplitude width: 1.46 ms. Width above −20 mV: about 1.74 ms.
  - "Threshold" (the first time net ionic current turns inward): −57.4 mV. The V at which dV/dt first exceeds 10 mV/ms is −55.0 mV.
  - Maximum rate of rise 297 mV/ms. Maximum rate of fall −68 mV/ms.
  - Peak open fraction m³h: 0.266. Peak n⁴: 0.35.
  - Peak I_Na −787 µA/cm². Peak I_K +830 µA/cm².
  - Rheobase (200 ms step): 2.245 µA/cm²; repetitive firing (≥3 spikes in 200 ms) needs about 6.2 µA/cm².
  - Time constants at 6.3 °C: τm 0.14–0.50 ms. τh 8.5 ms at −65, 7.5 ms at −75, 2.5 ms at −40, 1.0 ms at 0 mV. τn 5.5 ms at −65, 3.5 ms at −40, 1.65 ms at 0 mV.
- Temperature behaviour of the same model, testing the best peak over 0.5 ms pulses of 10–500 µA/cm² [own run: audit.js]:
  - 18.5 °C: peak +51 mV, width above −20 mV 0.48 ms.
  - 25 °C: peak +44, width 0.25 ms.
  - 30 °C: peak +34, width 0.16 ms.
  - 33 °C: peak +27.
  - 37 °C: best peak only +15.7 mV. The squid HH model does not produce a normal spike at body temperature.
- Refractoriness of the model at 6.3 °C, with two 0.5 ms pulses where the first is 20 µA/cm² and the gap is measured onset to onset [own run: audit.js]:
  - Gap 2–3 ms: no second spike for any amplitude up to 1280 µA/cm² (absolute refractory).
  - Gap 4 ms: needs 1280. Gap 5 ms: needs 640 (peak +9 mV). Gap 8 ms: 160. Gap 10 ms: 80. Gap 12 ms: 40. Gap 15 ms: back to the normal 20, peak +38 mV.
  - h reaches 90% of rest 12.0 ms after the stimulus began.
- Neuronal Dynamics notes that the HH model has no strict voltage threshold: a voltage threshold is useful qualitatively but "not sufficient" to capture the model's dynamics. It also notes that refractoriness has two causes, the hyperpolarizing after-potential and many channels still being open (lower membrane resistance). Caveat: its parameter table is a cortical-fitted variant (ENa 55, gNa 40), not classic HH — [Gerstner et al., Neuronal Dynamics §2.2](https://neuronaldynamics.epfl.ch/online/Ch2.S2.html).

### Inferences
**Model implementation: correct.** The exponential-Euler gates plus an implicit linearised voltage solve is a sound, stable scheme. The resting balance check (sum of currents = 0.0000 at −65 mV) confirms EL is consistent with the other parameters.

**Narration numbers checked against this model:**

| Claim (file:line) | Model value | Verdict | Fix |
|---|---|---|---|
| "inward at about −57 mV" (narration.js:58) | −57.4 mV | correct | — |
| "Peak ≈ +40 mV" (narration.js:87) | +39.5 mV | correct | — |
| "Minimum ≈ −76 mV" (narration.js:115) | −76.1 mV | correct | — |
| "about 40% of Na⁺ channels already inactivated at rest" (narration.js:91) | 1 − h = 0.404 | correct | — |
| "h returns to 90% … about 12 ms after the input began" (narration.js:130) | 12.0 ms | correct | — |
| "τm ≈ 0.1–0.5 ms" (narration.js:74) | 0.14–0.50 ms | correct | — |
| "τh ≈ 1–5 ms" (narration.js:88) | 1.0–2.5 ms during the spike; 8.5 ms at rest | acceptable | say "1–3 ms during the spike, ~8 ms at rest" |
| "τn ≈ 1–5 ms" (narration.js:89) | 1.0–5.5 ms | correct | — |
| "Near threshold the model's open fraction (m³) is only about 0.5%" (narration.js:62) | m³ = 0.10% at threshold, 0.20% at stage end; m³h = 0.06% | **wrong** (about 5× too high) | "about 0.1–0.2%" |
| "depolarize at up to about 500 mV/ms" (narration.js:74) | 297 mV/ms in this run | misleading (it reads as this run's value) | "about 300 mV/ms in this run (squid, 6.3 °C); faster in mammalian axons" |
| "V falls at about 100–200 mV/ms" (narration.js:102, labelled squid model) | 68 mV/ms | **wrong** for the model | "about 70 mV/ms in this run" |
| "Now most sodium channels are open" (narration.js:68, stage 4 body) | at most 27% conducting at once (m³h); m³ alone reaches ~0.98, but h is already ≈ 0.34–0.40 | **wrong / misleading** | "Many sodium channels open (in this model at most about a quarter conduct at the same moment, because some are already plugged)" |
| "τh at rest ≈ 5–8 ms at 6.3 °C" (narration.js:130) | 8.5 ms at −65; 7.5 ms at −75 | slightly wrong | "≈ 7.5–8.5 ms" |
| "about 30× faster at body temperature" (narration.js:130) | φ(37) = 29.2 is right, but the squid model cannot make a normal spike at 37 °C (peak +16 mV) | misleading | see Q8 |

The tests (tests/model.test.js) check the right things: rates, rest, peak, undershoot, width, all-or-none, rheobase, stability, and squid conduction velocity. Two worthwhile additions: (a) a test that Na⁺ entry per propagated impulse at 18.5 °C is within 4.0–4.7 pmol/cm² (HH 4.33); (b) tests that pin the narration numbers above, so the text cannot drift from the model.

### Gaps
- I could not open the HH 1952 text (PMC captcha; the Caltech PDF is an image scan). The parameter values, rate functions and Q10 = 3 at a 6.3 °C reference are therefore verified against the spec, the project's own tests, secondary sources and my background knowledge, not a direct quote. The excellent match of Na⁺ entry (4.36 vs 4.33 pmol/cm²) and the existing conduction-velocity test (17–21 m/s vs HH 18.8) is strong indirect confirmation.
- HH's own conduction velocity (18.8 m/s computed, 21.2 m/s measured) comes from the spec (§14) and was not independently re-sourced here.

---

## Q2. Squid HH mixed with mammalian concentrations: is it a problem, and how should it be labelled?

### Takeaway
The stage 1 Math panel gives mammalian concentrations and 37 °C Nernst potentials (+61 / −89 mV). Later panels give the model's squid values (+50 / −77 mV, at 6.3 °C). Each number is right in itself and the later panels say "(squid model)". But the tour never says plainly that the spike on screen is a squid axon at 6.3 °C. That matters because several squid-specific behaviours (large Na⁺/K⁺ overlap, slow spikes, ~3–4 ms refractoriness) are shown alongside mammalian claims. This is an acceptable simplification only if it is labelled clearly.

### Cited Findings
- Stage 1 Math: "Concentrations (mammalian neuron, mM) Na⁺ 145 outside / 15 inside. K⁺ 5 outside / 140 inside" and "At 37 °C: E_K ≈ −89 mV, E_Na ≈ +61 mV" — narration.js:26–27.
- Stage 4 and 6 Math: "E_Na = +50 mV (squid model)", "E_K = −77 mV (squid model)" — narration.js:73, 102.
- The tour model runs at 6.3 °C with squid reversal potentials — model.js:59, 214–221; tour.js:69.
- Nernst from the project's own function [own run: audit.js]:
  - 145/15 at 37 °C → +60.6 mV; 5/140 → −89.1 mV (the panel is correct). 145/12 → +66.6 mV.
  - Squid 440/50 at 6.3 °C → +52.4 mV; 20/400 → −72.1 mV.
  - So HH's fitted −77 mV is about 5 mV more negative than the Nernst value for the spec's squid table. HH's E values were fitted to voltage-clamp reversal data, not computed from concentrations.
- GHK with mammalian concentrations and PK:PNa = 1:0.04 (no Cl⁻) gives −68.6 mV; with 1:0.05, −65.3 mV [own run: audit.js]. The stage 1 claim that rest sits near E_K, pulled up by a small Na⁺ leak, is internally consistent.
- The spec itself says: default to the mammalian set for medical scenarios and the squid set when reproducing HH 1952 — NEURON_FIRING_SPEC.md:26.
- DECISIONS.md:7 records the choice of canonical squid parameters for the tour "to give the textbook +40 mV peak and −75 mV undershoot". (In the model, a −77 mV E_K gives a −76 mV minimum.)

### Inferences
- Verdict: **acceptable simplification, under-labelled.** Squid reversal potentials do not break the qualitative story, since E_Na is far above rest and E_K a little below it. The real problem is that squid *kinetics* (6.3 °C) are presented as how "a neuron" fires. Of all the squid-specific results, the biggest is that 88% of the Na⁺ enters after the voltage peak in the tour trace (Q6). That directly contradicts the stage 5–6 narrative, which matches mammalian physiology.
- Fix 1 (narration.js:31, the stage 1 note): "The tour runs the Hodgkin–Huxley (1952) model of the squid giant axon at 6.3 °C (E_Na +50 mV, E_K −77 mV). The concentrations above are for a mammalian neuron at 37 °C, shown for comparison; the squid's own values are Na⁺ 440/50 and K⁺ 20/400 mM."
- Fix 2: add the same one-line "squid model, 6.3 °C" tag to the stage 3, 5, 7 and 8 Math panels (narration.js:55–62, 85–91, 113–117, 126–132). Today only stages 4 and 6 carry it.
- Optional fix 3 (bigger): run the tour on a mammalian-style single-compartment model at 37 °C, for example Wang–Buzsáki 1996 or a cortical model with Nav1.x kinetics. With E_Na ≈ +55–60, E_K ≈ −90 and fast inactivation, the narrated "inactivation stops the sodium flow" would then be literally true. This needs new parameters and tests; see Q6.

### Gaps
- I did not source a specific mammalian [Na⁺]in; 10–15 mM is the usual textbook range. The panel's 15 is fine, and 12 is also common.

---

## Q3. Resting potential: set by K⁺ leak (K2P) plus some Na⁺ leak? Is "inside slightly negative" right? Is the pump's role stated correctly?

### Takeaway
The narration's physiology is essentially right for real neurons: the K⁺ leak dominates, a Na⁺ leak pulls rest up from E_K, and the pump contributes a little directly and mainly keeps the gradients. But the model and the visuals work differently. In HH squid, the resting K⁺ current flows through partly open voltage-gated (delayed-rectifier) channels, and the "leak" is a non-specific conductance that carries net inward current. The tour draws always-open "K⁺ leak channels" and no Na⁺ leak pathway at all. That is acceptable if one sentence admits it. "Slightly negative" is ambiguous and worth rewording.

### Cited Findings
- Stage 1 body: "A few always-open potassium leak channels … let K⁺ wander out now and then, which leaves the inside slightly negative" — narration.js:21. Math: PK:PNa ≈ 1:0.04, "steady state, not an equilibrium"; pump "adds only a few mV directly" — narration.js:28–29.
- In the HH model at rest [own run: audit.js]:
  - I_K = +4.40 µA/cm² through the n⁴ delayed rectifier (n⁴ = 0.0102, g_K = 0.37 mS/cm²).
  - I_Na = −1.22 µA/cm² through the Nav window (g_Na = 0.011 mS/cm²).
  - I_L = −3.18 µA/cm² (inward, because E_L = −54.4 mV lies above rest).
  - The sum is 0.
  - So the model's "leak" is not K⁺; it is a depolarizing mixed leak, and the resting K⁺ flux runs through voltage-gated K⁺ channels.
- The tour routes resting K⁺ crossings through both 'kv' and 'kleak' channels (tour.js:252). It routes Na⁺ only through 'nav' (tour.js:252), and the drawn Nav channels open with P = √(m³/0.75) ≈ 0.014 at rest (membrane.js:207). At rest that gives about 0.137 K⁺ out/s, 0.021 K⁺ in/s and 0.032 Na⁺ in/s of crossings, all needing an open pore [own run: cross.js].
- Mammals have 16 two-pore-domain K⁺ leak (K2P) channel genes. Because most neurons are mainly permeable to K⁺, rest sits closer to E_K than to E_Na. The Na⁺ leak channel NALCN gives a depolarizing background current that offsets the K2P-mediated hyperpolarization: hippocampal neurons from Nalcn knockout mice were about 10 mV hyperpolarized — [Ren 2011, "The sodium leak channel, NALCN, in health and disease" (Front Physiol)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4033012/). A 2024 Physiological Reviews article describes the resting potential as governed by ion gradients and leak-channel-mediated passive flux — [PubMed 37615954](https://pubmed.ncbi.nlm.nih.gov/37615954/). NALCN's role as a pure background channel is debated in some cell types (same search summary).
- The pump is electrogenic, moving 3 Na⁺ out and 2 K⁺ in per ATP, so steady pumping produces an outward current proportional to its turnover rate — [search summary of Na/K-ATPase literature, e.g. PMC2217255](https://rcastoragev2.blob.core.windows.net/f8beb2ee4097aa6e1130db85e52c8dce/PMC2217255.pdf).
- The spec gives the pump's direct contribution as "a few mV" and says rest persists for minutes if the pump is frozen — NEURON_FIRING_SPEC.md:37.

### Inferences
- **"K⁺ leak sets rest, pulled up by a small Na⁺ leak; steady state, not equilibrium" (narration.js:28): correct** for real neurons.
- **"Always-open K⁺ leak channels" as the drawn mechanism: acceptable simplification, but it contradicts the running model.** Add to the stage 1 Math panel: "In the squid HH model the resting K⁺ current actually runs through a few partly open voltage-gated K⁺ channels, and HH's 'leak' is a mixed, mostly Cl⁻ conductance. Mammalian neurons use dedicated K2P leak channels, as drawn here." The squid leak being mainly Cl⁻ is from my background knowledge: see Gaps.
- **Missing Na⁺ leak in the picture: misleading by omission.** The math panel mentions a Na⁺ leak, but nothing on screen carries it, and the body text gives the impression that K⁺ leaving alone makes −65 mV. Real rest needs a Na⁺ leak (NALCN, ~10 mV), or V would sit near E_K. Fix: either draw a small Na⁺ leak pathway (one thin amber leak channel in LAYOUT, membrane.js:25–33, letting rare Na⁺ in), or add to narration.js:21: "…a smaller sodium leak lets a little Na⁺ in, so the inside settles a bit less negative than potassium alone would make it."
- **"leaves the inside slightly negative" (narration.js:21): misleading wording.** −65 mV is not small electrically. What is slight is the excess negative *charge*: a tiny imbalance in a thin layer next to the membrane (Q4 calculation: about 4 × 10⁴ ions/µm² for 65 mV). Suggested text: "…which leaves a tiny excess of negative charge on the inside, enough to make it about 65 mV more negative than the outside."
- **Pump "adds only a few mV directly; its job is keeping the gradients" (narration.js:29): correct** in direction and order of magnitude (see Gaps for the exact number).
- **The meter (ui.js:81–92):** words like "at rest", "less negative", "positive" and "extra negative" are relative to the model's rest and contain no science errors.

### Gaps
- I found no fetched source with a measured neuronal figure for the pump's electrogenic contribution. The assignment's "~−3 to −10 mV" matches my background knowledge but is unverified here.
- That the squid HH leak is mostly Cl⁻ (Hodgkin–Katz PCl/PK ≈ 0.45 in the spec, line 35) and that HH's leak was a fitted "other ions" term is background knowledge, not fetched.

---

## Q4. How few ions cross per spike, and do concentrations "barely change"?

### Takeaway
The claim that concentrations barely change is correct, and the squid "1 part in 100,000" figure checks out. "Well under 1% even in a thin mammalian axon" is right for ~1 µm axons but wrong for the thinnest unmyelinated axons (0.1–0.2 µm), where one spike can change [Na⁺]in by a few percent. The on-screen ion counts are symbolic, and the panel says so, but the scale they imply is internally inconsistent (see Inferences).

### Cited Findings
- Narration: "In a squid giant axon one spike changes internal Na⁺ by about 1 part in 100,000; even in a thin mammalian axon it is well under 1%" — narration.js:75. Stage 1 note: "Ion counts on screen are symbolic: each crossing stands for many ions" — narration.js:31.
- Minimum charge: Q = C·ΔV = 1 µF/cm² × ~0.1 V ≈ 1 × 10⁻⁷ C/cm². The model's spike amplitude is 104.5 mV, so Q_min = 104.5 nC/cm² [own run: audit.js].
- Measured Na⁺ entry in squid: 3.8 pmol/cm² per impulse (Keynes & Lewis 1951); HH computed 4.33 — [Atwater et al. 1970](https://ftp.rush.edu/users/molebio/Bob_Eisenberg/Bezanilla%20Reprints/Atwater_JPhysiol-Lon_1970.pdf).
- Fraction of the internal Na⁺ pool per spike. Calculation: Δ[Na]/[Na] = (ratio × C × ΔV / F) ÷ ([Na]in × d/4) [own run: inline node computation, same scratchpad]:
  - Squid 500 µm, [Na]in 50 mM, 4× minimum: 6.6 × 10⁻⁴ %, about 1 in 150,000.
  - Mammalian 1 µm, 12 mM, 1.3×: 0.45%.
  - 0.2 µm: 2.2%.
  - 0.1 µm: 4.5%.
- Mammalian Na⁺ entry is about 1.3× the minimum — [Alle, Roth & Geiger 2009, Science (PubMed)](https://pubmed.ncbi.nlm.nih.gov/19745156/).
- In the tour model (6.3 °C), the spike-related Na⁺ charge is 1377 nC/cm², 14.3 pmol/cm², about 86,000 Na⁺ per µm² [own run: audit.js].

### Inferences
- **"Concentrations barely change" (narration.js:69, ions.js:9–15): correct**, and the reserve-refill mechanism that keeps visible densities constant (ions.js:255–263, DECISIONS.md:51) is a good, honest way to avoid misconception 2 in the spec.
- **"even in a thin mammalian axon it is well under 1%" (narration.js:75): partly wrong.** Fix: "…in a 1 µm mammalian axon about 0.5%, and in the thinnest axons (0.1–0.2 µm) a few percent, which is one reason the pump has to work hard in those fibres."
- **Scale consistency of the dots (an inference, with stated assumptions).** I take the bilayer half-thickness HT = 0.8 units to represent a ~5 nm bilayer, so 1 unit ≈ 3 nm (membrane.js:24). Then:
  - The drawn outside solution box (ions.js bounds in tour.js:44) is about 70 × 12 × 17 nm ≈ 1.5 × 10⁻²⁰ L. At 145 mM that holds about 1,300 Na⁺, so each of the 26 visible outside Na⁺ dots stands for about 50 ions.
  - The patch area is about 24 × 6.4 units ≈ 1.4 × 10⁻³ µm². The real Na⁺ entry through that area per spike is about 35 ions at the squid-HH 4.3 pmol/cm² level, or ~120 at the tour model's 6.3 °C level. That is roughly 1–3 dot-equivalents.
  - The tour's crossing formula asks for well over 100 Na⁺ crossings across the spike stages (Q6 table), capped visually at 14 lingering at once (ions.js:75).
  - So crossings are inflated about 50–100× relative to the bulk dots. This is what forced the keepMax cap: DECISIONS.md:50 says that showing every crossing "would make the inside look as crowded with Na⁺ as the outside". The cap is the right call. The honest description is "each crossing dot stands for far fewer ions than each dot in the bulk", or simply "not to scale".
  - The same patch would hold only ~0.4 Nav channels at squid densities (~300/µm², background knowledge), against the 5 drawn. Suggested Math-panel line: "Not to scale: the patch shown would really be about 3 nm across per unit; crossings are exaggerated so you can see them."
- **The concentration-gradient picture (26 Na⁺ out / 4 in; 24 K⁺ in / 4 out; DECISIONS.md:28): acceptable.** Real ratios are ~10:1 (Na⁺) and ~30:1 (K⁺), so 6.5:1 and 6:1 are compressed but in the right direction.

### Gaps
- I did not fetch a primary source for Nav density in squid membrane; ~300/µm² is background knowledge.
- The scale argument depends on my reading of the units (bilayer ≈ 5 nm). If the author intended a different scale, the numbers shift, but the conclusion that bulk dots and crossing dots represent very different numbers of ions holds over a wide range.

---

## Q5. Na⁺ channel gating visuals: m³ activation, S4 sensor, fast inactivation as "ball-and-chain" vs IFM hinged lid; K⁺ delayed rectifier; channel counts and open times

### Takeaway
The "plug on a short chain" (narration.js:82) and the dangling ball on a tether (membrane.js:10, 249–263) are **misleading for Nav channels**. The N-terminal ball-and-chain is the Shaker K⁺ channel mechanism. Nav fast inactivation uses the IFM motif on the intracellular DIII–DIV linker. Recent cryo-EM shows it docking into a pocket beside the S6/S4–S5 helices and closing the gate allosterically ("door wedge"), not plugging the pore. A second, separate problem: the drawn plugs follow 1 − h/h_rest with thresholds that plug all five channels by the end of the peak stage. At that moment the model still has 16% of channels conducting and I_Na near its maximum, so the plugs show "sodium stopped" when the model says "sodium near its peak". The K⁺ channel treatment (non-inactivating n⁴ on spike timescales, flickering stochastically) is fine.

### Cited Findings
- Code: inactivation is drawn as a "ball-and-chain plug [that] sits in the inner mouth of the pore" (membrane.js:10). The ball dangles at (0.9, −1.85, 0.3) on a curved tether and lerps to (0, −1.08, 0) in the pore (membrane.js:153, 249–263). Narration: "a plug on a short chain that swings into the opening about a millisecond after the channel opens" — narration.js:82.
- Original pore-plug view versus current structures: "The inactivation particle was originally proposed to inhibit Na⁺ flux directly by binding to and blocking the Nav channel pore… cryoEM structures of fast-inactivated channels revealed that the IFM motif actually binds to a hydrophobic pocket far away from the pore." In the eel/cockroach Nav structures the III–IV linker repositions so the IFM sits in a corner formed by S4–S5 and S6 of repeats III and IV, which suggested an allosteric "door wedge" mechanism. A competing model holds that S6 residues, rather than IFM, cause fast inactivation, and a human Nav1.5 study found the IFM repositioned but not dislodged in open-state structures. These are search snippets from [PMC12236725 (Nav1.5 activation gate / IFM accessibility)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12236725/), [PMC9388133](https://pmc.ncbi.nlm.nih.gov/articles/PMC9388133), [PMC7980460](https://pmc.ncbi.nlm.nih.gov/articles/PMC7980460) and the review ["Evolution of our understanding of the sodium channel…" (J Gen Physiol 2026)](https://rupress.org/jgp/article/158/4/e202613980/282309/Evolution-of-our-understanding-of-the-sodium). The search tool did not map each quote to its exact paper, and full texts were not readable here (403/captcha).
- Model plug thresholds: 0.1, 0.22, 0.34, 0.46, 0.58 on inact = 1 − h/h_rest (membrane.js:110, 209, 223). Model state at key moments of the tour trace [own run: after.js, cross.js]:
  - End of rising (V +21.6): h 0.399 (inact 0.33), m³h 0.121 → 2 of 5 drawn plugged.
  - Voltage peak (+39.5): h 0.336 (inact 0.44), m³h 0.250.
  - End of peak stage (V +10.0): h 0.166 (inact 0.72), m³h 0.162, I_Na −773 µA/cm² → 5 of 5 plugged.
  - Peak I_Na occurs at t = 4.63 ms (V +2.8 mV), after the voltage peak (3.78 ms).
- Drawn Nav opening uses P = √(m³/0.75), independent of h (membrane.js:207). A plug can only enter a channel that has opened (membrane.js:222–224; DECISIONS.md:17). Yet the narration says ~40% of channels are inactivated at rest (narration.js:91), and those never opened.
- The K⁺ channel open probability is n⁴/0.3 (membrane.js:208). It has no inactivation, consistent with HH and with the delayed rectifier on millisecond timescales (spec §6).

### Inferences
- **Ball-and-chain visual for Nav: misleading.** Fix the narration (narration.js:82): "Each sodium channel has a second gate: a short loop on the inside of the channel (the inactivation gate) that folds in and latches the channel shut, usually within a millisecond of opening. This inactivation (the channel shutting itself) …". Fix the visuals (membrane.js:249–263, and the comment at membrane.js:10): replace the long dangling tether and free ball with a short hinged flap (lid) anchored between two adjacent staves near their inner ends. Swing it a short distance to dock beside the inner gate. Docking at the side and pinching the gate is closer to the "door wedge" than sitting in the pore axis. It can stay amber.
  - Historical note from background knowledge (unverified here, see Gaps): the ball-and-chain idea was first proposed for squid Na⁺ channels (Armstrong & Bezanilla 1977). It was demonstrated for Shaker K⁺ channels (Hoshi, Zagotta & Aldrich 1990), and the hinged-lid IFM model came from West et al. 1992. So a Math-panel line could say: "Drawn as a lid: Na⁺ channels use a short hinged loop (the IFM motif); the 'ball and chain' is how some K⁺ channels inactivate."
- **Plug count against the model: misleading (internal mismatch).** Mapping 1 − h/h_rest to plugs with a top threshold of 0.58 means every drawn channel is plugged by the end of the peak stage. The model then still has m³h = 0.16, about 60% of its peak conducting fraction, and I_Na at 98% of its maximum. Because crossings need `conduct > 0.5` (tour.js:241), Na⁺ crossings are then also starved during the falling stage, when the model's Na⁺ entry is largest (Q6). Fix: draw the *conducting* fraction straight from the model. For example, set the number of unplugged-and-open Nav channels to round(5 · m³h / 0.27). Spread the plug thresholds so that all five plug only near h → 0.05, for example thresholds on inact at 0.15, 0.35, 0.55, 0.75, 0.9.
- **"Plug only after opening" rule: acceptable but incomplete.** Most inactivation during a spike follows opening (open-state inactivation), but closed-state inactivation is real. It is exactly what the model's resting h = 0.6 represents. The note at narration.js:91 already says the plugs show only extra inactivation beyond rest, which is honest. Add: "Some channels also inactivate without opening (that is why some are unavailable even at rest)."
- **The m³ / four-subunit stave picture: acceptable simplification.** HH's three independent m gates are a fit, not a structure: Nav is one protein with four homologous domains, each with an S4 voltage sensor. The DIV sensor is slower and couples to inactivation (background knowledge; see Gaps). Drawing four staves that splay is a reasonable cartoon for both Nav and Kv.
- **"about a millisecond after the channel opens": acceptable.** At 6.3 °C, τh during the spike is 1–2.5 ms; mammalian channels at 37 °C inactivate faster (sub-ms). Since this is shown on the squid model, "about a millisecond" is fine.
- **K⁺ delayed rectifier non-inactivating: correct** for HH and on AP timescales.
- **Stochastic flicker of drawn gates (membrane.js:211–217): correct in spirit.** The √ lift on Na⁺ near threshold is disclosed in narration.js:62 (but the 0.5% figure there is wrong; see Q1). The mean dwell of 0.45 s of slowed time is symbolic. Real Nav openings at 37 °C last ~0.3–1 ms (background knowledge).

### Gaps
- I could not read the primary structure papers (Yan et al. 2017 Cell; Pan et al. 2018 Science) or Catterall's reviews directly. The "door wedge" claim rests on search snippets from the PMC/JGP sources above, and one snippet reports a competing S6-based model. So the exact mechanism is still debated; what is not debated is that Nav fast inactivation uses an intracellular DIII–DIV linker motif (IFM), not an N-terminal ball.
- The Armstrong & Bezanilla 1977, Hoshi et al. 1990 and West et al. 1992 attributions, and DIV-S4 coupling to inactivation, come from background knowledge and were not re-verified this session.
- Bezanilla's gating-charge work (about 12–13 e₀ per channel) was not looked up.

---

## Q6. Do the visible crossings match the currents' timing (Na⁺ first, K⁺ delayed, overlap)? Squid-inefficient versus mammal-efficient

### Takeaway
The crossing *rates* follow the model current at each moment, so Na⁺ crossings do lead and K⁺ crossings lag. But three things break the match between what is shown and what the model does:
1. During each stage's reading "hold", the model is frozen at the end of its window while crossings keep running at that frozen current. In stage 4 that adds about 71 Na⁺ crossings at a fixed +22 mV, against 16 during actual play.
2. In this squid model at 6.3 °C, 88% of the Na⁺ enters *after* the voltage peak, and the falling stage carries the most Na⁺ of any stage. Yet the narration says inactivation "stops the sodium flow", and the falling stage dims the Na⁺ channels and ions.
3. The tour model's Na⁺ charge is about 13× the minimum. Squid HH propagating at 18.5 °C is about 4×, and mammalian axons about 1.3×. None of this is mentioned.

### Cited Findings
- Crossing rule: rate = 8·|I|/(|I| + 300) crossings per real second, from the model current at that moment. K⁺ uses gross out/in with an Ussing-style ratio exp(−(V − E_K)/(RT/F)) (tour.js:230–237, 278–295). The ratio formula is the correct Ussing flux-ratio form for a monovalent cation.
- Hold logic: after `prog >= 1` the stage holds for holdNeed = max(4, words·0.24 − (dur + animDelay)·0.6) seconds (tour.js:498–505). T.modelT stays at win[1] (tour.js:447–449), and `updateCrossings(dt, MS)` keeps running every frame (tour.js:450).
- Per-stage figures [own run: cross.js, which reproduces tour.js STAGES 127–148, makeWarp 153–171, holdNeed 501, crossRate 237]:

| Stage | Model window (ms) | Play/hold (s) | Na⁺ crossings asked for: play / hold | K⁺ out: play / hold | True Q_Na in window (nC/cm²) | True Q_K | Drawn plugs at end | V, I_Na, I_K frozen during hold |
|---|---|---|---|---|---|---|---|---|
| 3 threshold | 0.90–2.68 | 7 / 9.8 | 0.9 / 3.5 | 1.4 / 2.6 | 7 | 11 | 0 | −54.7, −14, +10 |
| 4 rising | 2.68–3.61 | 6 / 15.1 | 16.0 / **71.4** | 6.1 / 36.0 | 103 | 27 | 2 | +21.6, −432, +127 |
| 5 peak | 3.61–4.49 | 7 / 6.8 | 34.6 / 39.4 | 32.2 / 40.0 | 469 | 462 | 5 | +10.0, −773, +816 |
| 6 falling | 4.49–5.96 | 6 / 4.0 | 28.3 / 5.8 | 31.4 / 10.0 | **811** | 884 | 5 | −65.0, −66, +136 |
| 7 undershoot | 5.96–9.14 | 6 / 6.0 | 1.0 / 0 | 4.1 / 0.8 | 6 | 37 | 3 | −74.7, 0, +5 |
| 8 reset | 9.14–14.23 | 8 / 11.3 | 0 / 0.1 | 1.2 / 1.1 | 0 | 22 | 0 | −69.3, 0, +4 |

  These are the counts the *budget* asks for. Actual visible crossings are fewer, because each needs an open, unplugged pore (tour.js:241) and an ion within 4.6 units of the mouth (tour.js:259). In stages 5–6 all five drawn Nav channels are plugged, so most of those Na⁺ requests fail.
- Na⁺ entry before vs after the voltage peak in the tour trace: 166 vs 1223 nC/cm² (88% after) [own run: after.js]. With a brief strong stimulus: 91% after at 6.3 °C, 74% at 18.5 °C, 58% at 25 °C.
- Overlap ratio (Na⁺ charge ÷ C·ΔV) [own run: audit.js, cross.js]: tour model, single compartment at 6.3 °C, 13.2×; 18.5 °C, 3.9×; 25 °C, 2.3×; propagating 500 µm squid axon at 18.5 °C, 4.7× (4.36 pmol/cm²).
- K⁺ charge leaving ≈ Na⁺ charge entering in the model (1379 vs 1377 nC/cm²) [own run: audit.js]. This supports narration.js:103, "The K⁺ that leaves roughly equals the Na⁺ that entered".
- Mammalian efficiency: in rat hippocampal mossy fibres, fast Na⁺ current decay and delayed K⁺ onset minimise overlap, so Na⁺ influx per AP is only about 1.3× the theoretical minimum, against the factor of ~4 used in earlier energy budgets (based on squid) — [Alle, Roth & Geiger 2009 (PubMed abstract)](https://pubmed.ncbi.nlm.nih.gov/19745156/). In mouse cortical pyramidal neurons at 37 °C, Na⁺ entry is nearly confined to the rising phase, with only ~25% extra entering during the falling phase. Fast-spiking interneurons show incomplete inactivation and lower efficiency — [Carter & Bean 2009, Neuron 64:898 (PMC2810867; numbers from abstract records)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2810867); also [Santa Fe Institute summary](https://centre.santafe.edu/thermocomp/Sodium_Entry_during_Action_Potentials_of_Mammalian_Neurons:_Incomplete_Inactivation_and_Reduced_Metabolic_Efficiency_in_Fast-Spiking_Neurons).
- Narration: stage 5 "This inactivation … stops the sodium flow" (narration.js:82). Stage 6 "With the sodium channels plugged and the potassium channels open, K⁺ wanders out more than in" (narration.js:97). The falling stage dims Na⁺ (`mem.nav 0.5`, `ion.na 0.4`, tour.js:139–140).

### Inferences
- **Crossings during holds: wrong (a real model–visual mismatch).** On stage 4 the voltage is frozen at +22 mV, yet Na⁺ keeps flowing for ~15 s, about 4× more than during the played upstroke. A viewer cannot tell this apart from "Na⁺ flowing in while nothing changes". Fix (tour.js:450): `if (membrane.fade > 0.6 && prog < 1) updateCrossings(dt, MS);`. Alternatively, scale the budget by how fast model time is advancing (dModelT/dt), so frozen model time gives zero net crossings. Background thermal jiggle can continue.
- **"Inactivation stops the sodium flow" while running squid kinetics at 6.3 °C: misleading.** In this model the falling phase carries 59% of all Na⁺ entry (811 of 1389 nC/cm²). Repolarization happens because K⁺ outflow outgrows the Na⁺ inflow, not because Na⁺ inflow has stopped. The narrative is right for mammalian cortical neurons (Carter & Bean 2009; Alle et al. 2009). Options:
  - (a) Keep squid HH and make the text honest. Stage 5 (narration.js:82): "…inactivation begins to shut the sodium channels." Stage 6 (narration.js:97): "Sodium still trickles in through the channels that are not yet shut, but potassium now flows out faster, so the inside turns negative again." Add a Math line: "In the squid model most Na⁺ actually enters after the peak (about 88% here) while K⁺ is already leaving: the two flows overlap and waste energy, ~4× the minimum charge for squid at 18.5 °C and ~13× in this 6.3 °C run. Mammalian neurons waste much less, about 1.3× (Alle et al. 2009; Carter & Bean 2009)." Also stop dimming Na⁺ in the falling stage (tour.js:139–140: nav 0.5 → 0.9, na 0.4 → 0.8), so the overlap is visible.
  - (b) Run the tour on a warmer or mammalian model so the current narrative becomes literally true (see Q2, fix 3).
  - Either is defensible. (a) is cheaper and teaches the efficiency point that the spec §12 (line 306) already asks for.
- **Plug thresholds starving Na⁺ crossings in stages 5–6: misleading** (see Q5). It compounds the point above: on screen the Na⁺ flow looks stopped by the plugs while the model's I_Na is at its maximum.
- **Na⁺ first, K⁺ delayed: correct.** K⁺ crossings rise from about 6/stage (rising) to about 31/stage (peak, falling), while Na⁺ leads. The Ussing flux-ratio treatment of K⁺ back-flux is a nice, correct detail. Na⁺ back-flux is not shown; it would be about 2% of influx at −40 mV, so leaving it out is acceptable.
- **The saturating rate law hides the real time course: acceptable, but should be labelled.** Because rate saturates (I50 = 300 µA/cm²) and the warp spends more real seconds on fast phases, crossing counts per stage are not proportional to charge. For example, stage 4 has 7% of the true Na⁺ charge but, with its hold, gets more Na⁺ requests than any other stage. With the hold fix and a note ("crossing rate shows how strongly each ion is flowing at that moment, not the total amount"), this is honest.

### Gaps
- I could not open Carter & Bean 2009 full text (captcha). I have the "~25% extra Na⁺ in the falling phase" figure for pyramidal neurons from abstract records, but not their per-cell-type ratios (for example fast-spiking interneurons).
- The visible crossing counts as actually rendered are not simulated (they need the 3D ion positions). My table is an upper bound from the budget formula. DECISIONS.md:50 reports ~45 crossings per spike seen in practice.

---

## Q7. Na⁺/K⁺-ATPase: 3:2:1 stoichiometry, cycle rate, Post–Albers cycle, and not taking part in the spike

### Takeaway
The pump is handled well. Stoichiometry (3 Na⁺ out, 2 K⁺ in, 1 ATP) is correct. It is correctly shown idle during the spike and working only at rest and in recovery. The E1/E2 rocking with inside-facing Na⁺ binding and outside-facing K⁺ binding is a fair Post–Albers cartoon. Two things are missing or slightly off: the occluded states and the phosphorylation/dephosphorylation steps are not shown, and in stage 8 the entered Na⁺ "fades away" within seconds of tour time, which compresses a process that really takes seconds of real time across many pump molecules.

### Cited Findings
- Pump code: phase 0 binds 3 Na⁺ from inside; phase 1 "flip (uses one ATP): opens to the outside" releases them outside; phase 2 binds 2 K⁺ outside; phase 3 flips back and releases K⁺ inside (tour.js:374–405). Binding is reversible if loading stalls (tour.js:387–388, 400). During stages 3–7 the pump lets go and waits (tour.js:411–420, 585–586).
- Comment: "one pump cycle takes about 10 ms of real time, the whole spike about 2 ms" (tour.js:411–413).
- Narration: "the sodium–potassium pump (a protein that uses energy to swap 3 Na⁺ out for 2 K⁺ in) slowly keeps both sides stocked. It does not make the spike" (narration.js:124). Stage 1 Math: "3 Na⁺ out, 2 K⁺ in, per ATP … adds only a few mV directly" (narration.js:29).
- E1 has its ion sites facing the cytoplasm and E2 facing the outside. Each ATP drives 3 Na⁺ out and 2 K⁺ in, so pumping is electrogenic and its outward current is proportional to turnover. One bilayer study found E1→E2 to be the electrogenic, rate-limiting step of forward Na⁺ transport (k ≈ 25 s⁻¹). Near 0 mV the voltage-independent E2(K⁺)₂ → E1 step is the main rate-limiting step. These are search snippets drawn from [PMC2217255](https://rcastoragev2.blob.core.windows.net/f8beb2ee4097aa6e1130db85e52c8dce/PMC2217255.pdf), [kops.uni-konstanz.de](https://kops.uni-konstanz.de/bitstreams/dc3718a7-323b-4771-9247-8e7e5b1c86a0/download) and related papers; the exact mapping of snippet to paper was not verified.
- Turnover: Gadsby-lab giant-patch measurements in ventricular myocytes gave saturating turnover of about 60 s⁻¹ at 24 °C and about 200 s⁻¹ at 36 °C — search snippet, most likely [PMC1233737](https://pmc.ncbi.nlm.nih.gov/articles/PMC1233737). Not opened (captcha); treat as unverified attribution. Heart pumps turn over at about half the rate of kidney pumps.

### Inferences
- **Stoichiometry 3:2:1 and electrogenic: correct.**
- **The pump does not make the spike and is idle on the spike timescale: correct**, and the quietPump design (tour.js:411–420) faithfully encodes it. The comment's "about 10 ms per cycle" matches a turnover of ~60–200 s⁻¹ (5–17 ms per cycle). One small fix to the comment: "the whole spike about 2 ms" is true for squid at 6.3 °C but is ~0.5 ms in mammals at 37 °C, which only strengthens the point.
- **Post–Albers depiction: acceptable simplification.** What is missing: (1) occlusion, where ions are trapped with both gates shut; (2) the order of phosphorylation, where ATP phosphorylates the pump (E1P) only after 3 Na⁺ bind (the code's "flip (uses one ATP)" at that step is correct); (3) dephosphorylation after K⁺ binds, with ATP binding speeding the return to E1. Cheap upgrades:
  - Add a brief "both sides closed" pause (occlusion) in phases 1 and 3 (tour.js:389–391, 402–404), drawn as both lobes pinched.
  - Add a tiny "ATP → ADP + P" mark when phase 1 starts.
  - Add a Math line: "Post–Albers cycle: E1 (open inside) binds 3 Na⁺ → ATP phosphorylates it → ions are briefly locked in (occluded) → E2 opens outside and releases 3 Na⁺ → binds 2 K⁺ → phosphate leaves → K⁺ locked in → back to E1, releasing K⁺ inside."
- **Stage 8 Na⁺ visitors fading over ~7 s (tour.js:215; ions.js:302–307) as "the pump and diffusion, sped up": acceptable, but only disclosed in code comments.** The stage covers ~5 ms of model time. Really, the Na⁺ from one spike leaves the patch mainly by diffusion along the axon, and pumps remove the cell-wide load over seconds (background inference from turnover ~100/s per pump against ~10⁴–10⁵ ions/µm² entering). Suggested narration.js:124 wording: "…over the next seconds, long after the spike is over, the sodium–potassium pump … quietly restores the few ions that crossed."
- **Pump cycle at tour speed in stage 1 (about 12 s per cycle, tour.js:374–405): acceptable** as symbolic. Each pump molecule really cycles ~100 times a second, and many pumps work at once. Optional Math line: "A real pump completes about 100 cycles per second; this one is slowed down a lot."

### Gaps
- I found no fetched source for the "≈100 s⁻¹ maximum at 37 °C" figure or for neuronal pump density; I could only partly confirm the 60/200 s⁻¹ cardiac numbers.
- Skou's discovery history and Post–Albers primary papers were not fetched.

---

## Q8. Threshold, AIS initiation, all-or-none and fixed size, absolute and relative refractory periods

### Takeaway
Treating threshold as a current balance rather than a fixed voltage is correct and well done. The AIS claims need softening: the "30–50×" Nav density is contested (ranging from a few-fold to ~50×), and the tour's "AIS" membrane is actually a plain squid HH patch. "Cannot be stopped / all the way or not at all" slightly overstates HH, which has no strictly sharp threshold. The refractory panel mixes a mammalian figure ("~1 ms at 37 °C") with a scaling argument that does not hold for this model. In this model the absolute refractory period is ~3–4 ms and recovery takes ~15 ms at 6.3 °C, and the squid model does not fire normally at 37 °C.

### Cited Findings
- Threshold definition in code: the first time after the stimulus that net ionic current < −0.05 µA/cm² (model.js:377), which gives −57.4 mV. The dV/dt > 10 mV/ms criterion gives −55.0 mV [own run: audit.js]. The narration calls it "Not a fixed voltage … the moment the inward Na⁺ current starts to exceed the outward K⁺ + leak current" (narration.js:57–58).
- The HH model has threshold-type behaviour, but the threshold depends on the charge delivered, not a fixed amplitude, and a voltage threshold is "not sufficient" — [Gerstner et al., Neuronal Dynamics §2.2](https://neuronaldynamics.epfl.ch/online/Ch2.S2.html).
- AIS Nav density: a review reports that Kole et al. 2008 found AIS Nav density "50-fold that of the soma and proximal dendrites", but "the precise Nav channel density at the AIS remains controversial". Some authors argue that gating differences, not density, explain the low AIS threshold, and a later review concludes both contribute. High-threshold Nav1.2 sits in the proximal AIS and low-threshold Nav1.6 in the distal AIS of cortical neurons — search snippets from AIS reviews (for example [PMC3482160](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482160), [PMC2628579](https://pmc.ncbi.nlm.nih.gov/articles/PMC2628579)); the exact mapping of quote to paper was not verified. The Hu et al. 2009 Nav1.6/Nav1.2 paper's DOI surfaced as [doi:10.1038/nn.2359](https://doi.org/10.1038/NN.2359) (not opened).
- A biophysical AIS model uses Nav densities of AIS 3500, soma 250 and axon/dendrite 50 S/m² (AIS ≈ 14× soma), set "following experimental and modeling studies" (Hallermann 2012; Hu 2009; Kole & Stuart 2008; Lorincz & Nusser 2010). Spike threshold depends on AIS position, length and total Nav conductance through resistive coupling, with the soma acting as a fixed boundary — [Goethals & Brette 2020, eLife 9:e53432](https://elifesciences.org/articles/53432).
- Narration: "Na⁺ channel density in the axon initial segment is roughly 30–50× that of the soma" (narration.js:60). "Past this tipping point … the loop feeds itself and cannot be stopped. That is why a neuron fires all the way or not at all" (narration.js:53).
- The tour's membrane close-up is placed on the AIS (tour.js:29–37) but driven by `tourTrace`, a single squid HH patch with gNa 120 (model.js:346–349). Only the Explore "dendrite" chain gives the AIS 5× gNa (model.js:299).
- Model refractoriness [own run: audit.js]: no second spike at gaps of 2–3 ms for any amplitude up to 1280 µA/cm²; 1280 needed at 4 ms, 640 at 5–6 ms, 160 at 8 ms, 80 at 10 ms, 40 at 12 ms, normal by 15 ms. Second-spike peaks are reduced in the relative period (for example +24 mV at 8 ms, +34 at 10 ms). The model's best peak at 37 °C is +15.7 mV.
- Narration: "Absolute refractory period: About 1 ms at 37 °C. h is near zero…" and "about 30× faster at body temperature" (narration.js:128, 130). "That is why the signal only travels forward" (narration.js:123).
- All-or-none in the model: amp 2 gives no spike, amp 8 gives +39.5, amp 30 gives a peak within 3 mV (tests/model.test.js:48–54).

### Inferences
- **Threshold as current balance (narration.js:57) and the code's definition (model.js:377): correct**, and the event lands at a sensible −57 mV. Small improvement: "…the moment inward Na⁺ current overtakes outward K⁺ + leak current *with no further input needed*." The tour's stimulus is still on at that moment (alpha current, t0 = 1 ms, τ = 1 ms), so "net ionic current turns inward" is a good proxy, not an exact definition.
- **"cannot be stopped … all the way or not at all" (narration.js:53): acceptable simplification, slightly overstated.** HH has no strictly sharp threshold (Gerstner), and a well-timed inhibitory/shunting input can abort a spike in its early rise. Suggested wording: "…past this tipping point the loop feeds itself and almost always runs to completion, which is why a spike is essentially all-or-none." Spike *size* is nearly fixed but not exactly (reduced in the relative refractory period; Q8 numbers), and the stage 8 Math panel already says so.
- **AIS density "30–50×" (narration.js:60): misleading as a settled number.** Fix: "Estimates of Na⁺ channel density in the axon initial segment range from a few times to about 50 times that of the soma (Kole et al. 2008; disputed). Its distal part carries Nav1.6 channels that open at more negative voltages, and its thin, distant geometry helps it reach threshold first." Also label the close-up honestly (narration.js:62 note or the stage 3 Math): "The patch shown runs the squid HH model, not real AIS channels."
- **Refractory periods (narration.js:128–130): misleading mixture.** "~1 ms at 37 °C" is a fair mammalian figure, but the panel implies it comes from this model scaled by 30×. Scaling the model's ~3–4 ms by 1/29 would give ~0.1 ms, and the squid model does not spike normally at 37 °C anyway. Fix: "In this squid model at 6.3 °C: absolute refractory ≈ 3–4 ms (no push up to ~60× normal works), relative refractory up to ≈ 15 ms (a 2–8× stronger push fires a smaller spike). Mammalian neurons at 37 °C: absolute ≈ 1 ms, relative a few ms." Change "τh at rest ≈ 5–8 ms" to "≈ 7.5–8.5 ms". Drop or reword "about 30× faster at body temperature" to "channel kinetics speed up about 3× per 10 °C".
- **"h is near zero" in the absolute period: acceptable.** At the end of the falling stage h ≈ 0.09 (after.js), and n⁴ ≈ 0.31 is still high. Both matter: Gerstner also names the open channels and the after-hyperpolarization. Add "and many K⁺ channels are still open".
- **"That is why the signal only travels forward" (narration.js:123, 131): acceptable simplification.** It is true for a spike that started at one end (the AIS). Caveat: a spike started in the middle of an axon travels both ways, and spikes also back-propagate into the soma and dendrites. Suggested: "That is why a spike does not turn around and run back the way it came."

### Gaps
- I could not open Kole et al. 2008 or Kole & Stuart 2012 directly. The "50-fold" number and the controversy are from review snippets. Lower estimates (for example Colbert & Pan 2002; Fleidervish et al. 2010, ~3×) are from background knowledge, not fetched.
- I found no fetched source for a mammalian absolute refractory period of ~1 ms. It is standard textbook material (Kandel) but unverified here.

---

## Q9. Thermal motion and electrodiffusion: are jiggling dots, biased walks through the pore and single-file K⁺ reasonable? Single-channel flux (~10⁷ ions/s) versus what is shown

### Takeaway
The depiction is conceptually sound and better than most teaching animations. Ions do an Ornstein–Uhlenbeck random walk, net flux comes from a small bias plus encounter rate, and the K⁺ back-flux follows the Ussing ratio. Timescales are slowed by roughly 10⁹ per ion passage, which is fine as long as it is labelled. Single-file K⁺ in the selectivity filter is not specifically shown (one ion at a time per pore, no water, no knock-on), which is an acceptable omission.

### Cited Findings
- Ion motion is a smoothed Brownian (OU) walk with reflecting walls (ions.js:76, 98–103). Pore transit is a 1D biased random walk, s += 1.9·dt + 0.12·√dt·ξ, taking ~0.5 s of real time (ions.js:233–242; DECISIONS.md:33). Crossings need an ion that has wandered within 4.6 units of an open pore mouth (tour.js:255–260). ions.js:5–8 states "Ions never 'know where to go'".
- The K⁺ in/out split uses the Ussing flux ratio exp(−(V − E_K)/(RT/F)) (tour.js:283). That is the correct form J_in/J_out = ([K]o/[K]i)·e^(−FV/RT).
- At most ~8 crossings/s across all channels of a type (tour.js:237), with each pore usually carrying one ion at a time (busy weighting, tour.js:244).

### Inferences
- **Random thermal motion plus a biased walk as the origin of net flux: correct and well chosen.** It is the right micro-picture of electrodiffusion (Nernst–Planck), and the code comments state it explicitly.
- **Speed of passage (inference; numbers are background knowledge, see Gaps).** A Nav channel conducts roughly 10⁷ ions/s when open (about 1–2 pA at ~15–20 pS), and K⁺ channels up to ~10⁸ ions/s. So one ion passes in ~10–100 ns, against ~0.5 s on screen, a slowdown of ~10⁷–10⁸ for passage. Meanwhile the spike itself is slowed ~10³–10⁴ (about 1 ms of model time per ~6–7 s stage). These two slowdowns differ by about 10⁴. That is why each drawn crossing has to stand for thousands of real ion passages (one Nav opening of ~0.5 ms passes ~5,000 ions). It is worth saying in the Math panel: "A real open channel passes about ten million ions per second; each glowing crossing here stands for thousands of them."
- **Single-file K⁺ / selectivity filter: acceptable omission.** The cyan/amber ring at the outer mouth (membrane.js:138–141) signals selectivity. Showing 2–3 K⁺ in a row stepping through the filter (knock-on) would add accuracy but is optional for this audience.
- **Bias does not depend on driving force (fixed 1.9, ions.js:215): acceptable.** The net direction and rate come from the current-based budget, so the physics sits in the rate, not the walk.
- **Ion size, spacing and density are not to scale: acceptable** (see Q4 for the counts).

### Gaps
- Single-channel conductances (Nav ~15–20 pS; KcsA/K⁺ channel throughput up to ~10⁸ ions/s; Doyle et al. 1998; Morais-Cabral et al. 2001 knock-on) are from background knowledge (Hille). I did not fetch them this session.

### Summary of fixes across all questions, by priority (all are suggestions; no files were edited)

1. **tour.js:450**: stop crossings during holds (`&& prog < 1`), or scale them by the rate of model time. Today stage 4 shows ~4× more Na⁺ entry while frozen than during the upstroke. *(wrong)*
2. **membrane.js:110, 207–224**: drive the number of conducting Nav channels from m³h, and spread the plug thresholds so not all channels are plugged while I_Na is at its maximum. *(misleading)*
3. **narration.js:82, 97 plus tour.js:139–140**: in the squid model most Na⁺ enters after the peak. Either say so and keep the Na⁺ visible during the fall (add the 13× / 4× / 1.3× efficiency line citing Alle 2009 and Carter & Bean 2009), or switch the tour to a mammalian-like model. *(misleading)*
4. **narration.js:82 plus membrane.js:10, 249–263**: replace "plug on a short chain" and the ball visual with a hinged IFM lid that docks beside the inner gate; note that ball-and-chain is the Shaker K⁺ mechanism. *(misleading)*
5. **narration.js:62** "about 0.5%" → "about 0.1–0.2%"; **narration.js:102** "100–200 mV/ms" → "about 70 mV/ms in this run"; **narration.js:74** "500 mV/ms" → "about 300 mV/ms in this run"; **narration.js:68** "most sodium channels are open" → "many … (at most about a quarter at once)"; **narration.js:130** τh "5–8" → "7.5–8.5 ms". *(wrong)*
6. **narration.js:128–130**: separate the model's refractory numbers (ARP ≈ 3–4 ms, RRP to ≈ 15 ms at 6.3 °C) from the mammalian ones (~1 ms), and drop the "30× faster" implication, since the squid model cannot fire normally at 37 °C. *(misleading)*
7. **narration.js:31** (and the other Math panels): say plainly "squid giant axon model at 6.3 °C; mammalian concentrations shown for comparison". *(under-labelled)*
8. **narration.js:21, 28** plus optional **membrane.js:25–33**: mention or draw a Na⁺ leak (NALCN). Reword "slightly negative" to "a tiny excess of negative charge … about 65 mV". Note that in HH's squid model the resting K⁺ current runs through voltage-gated K⁺ channels. *(acceptable → honest)*
9. **narration.js:60**: soften "30–50×" to "a few to ~50× (disputed)", and mention Nav1.6 at the distal AIS and AIS geometry. Label the close-up as squid HH, not AIS channels. *(misleading)*
10. **narration.js:75**: "well under 1%" → "~0.5% at 1 µm, a few % in 0.1–0.2 µm axons". *(partly wrong)*
11. **narration.js:124 / tour.js:374–405**: optionally show occlusion and an ATP→ADP mark, and say the pump works "over the next seconds". *(acceptable → better)*
12. **narration.js:53**: "cannot be stopped" → "almost always runs to completion". *(slight overstatement)*
13. Add tests that pin the narrated numbers (Q1), and an HH Na⁺-entry benchmark (4.33 pmol/cm² at 18.5 °C).
