# Explore scenarios: science audit (pharmacology and physiology)

Scope: the 9 Explore scenarios in `js/explore.js` (lines 201–642): **race** (myelin race), **refract** (firing twice), **rate** (stronger input), **drugs** (TTX / TEA / lidocaine), **ms** (multiple sclerosis, temperature, 4-AP), **dendrite** (adding up inputs, shunting inhibition), **kplus** (hyperkalemia), **energy** (ATP bill), **noise** (random channels). Panel text is in `js/narration.js` lines 185–279. There is **no stand-alone temperature, strength–duration, accommodation or anode-break scenario**. Temperature appears only inside the MS scenario and in one refractory-period sentence.

Method: I read the code, then ran the project's own model (`js/model.js`, which loads in node) through each scenario's exact protocol. The scripts are in `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/audit/` (`run1.js` to `run5.js`). Wherever a finding says "own simulation", the number comes from those runs. No project files were edited.

Verdict scale: **correct** / **acceptable simplification** / **misleading** / **wrong**.

Summary of verdicts (details in each section):

| Scenario | Verdict | Most important problem |
|---|---|---|
| drugs – TTX | correct | none of substance (rest drifts −0.9 mV, which is fine) |
| drugs – TEA | acceptable, with 2 issues | the cap is drawn on the outside, but the model is squid, where TEA works from inside; one push starts **endless ~10 Hz firing** |
| drugs – lidocaine | acceptable simplification | no tonic block; unbinding is ~10× faster than measured lidocaine recovery |
| dendrite (shunting) | correct, idealised | E_GABA is set exactly at rest, so "almost no change" is true by construction |
| rate (frequency coding) | **wrong numbers** | "rheobase 2.3 to fire repeatedly" is false (repetitive firing starts at ~6.3 µA/cm², ~52 Hz); "every spike peaks within a few mV of +40" is false (steady peaks are +13 to +30 mV) |
| refract | mostly correct, 2 wording errors | the 5 ms gap is not truly absolute; the "about 1 ms at 37 °C" sentence contradicts the model |
| ms (demyelination, Uhthoff, 4-AP) | acceptable, honestly caveated | the +8 °C display offset; 4-AP set to 100 % block |
| kplus | **misleading** at 1.5× and 2× | the cell fires nonstop at 49–74 Hz, yet the Math panel prints a "resting voltage"; CNS neurons are shielded from blood K⁺ |
| race | acceptable, 1 confound | the two axons have different axoplasm resistivity (70 vs 35.4 Ω·cm) despite "exactly the same" |
| energy | acceptable | squid kinetics overstate the Na⁺ cost per spike about 3× compared with mammalian axons |
| noise | acceptable, 2 issues | the text says 6.8 µA/cm² but the code uses 7.0 (fires 67 %, not "about half"); with "few" channels the patch fires nonstop at ~50 Hz |

---

## TTX (drugs scenario): outside block of Na⁺ channels, no spike, rest unchanged?

### Takeaway
The TTX part is **correct**. TTX is drawn as a cap on the outer mouth of the Na⁺ channels, it blocks the channels completely and regardless of voltage, and the spike is abolished. The resting potential moves by under 1 mV, which matches the real drug's negligible effect on rest.

### Cited Findings
- Sim: `c.fTTX = 1` (`js/explore.js:335`), so g_Na × (1 − f_TTX) = 0 (`js/model.js:121,150`). The cap is placed on the **outer** pore mouth of Nav channels only (`js/explore.js:325,377`). Panel text: "Blocks the outer pore, regardless of voltage" (`js/narration.js:222`). — [explore.js](/Users/aeronite/Personal%20Projects/neuron-firing/js/explore.js)
- Own simulation: with TTX the patch drifts from −65.0 to −65.87 mV (it loses the resting Na⁺ "window" current of ≈1.2 µA/cm²). A 0.5 ms, 20 µA/cm² push reaches only −57 mV. Even a 200 µA/cm² push gives only a passive bump (to +13 mV) with no regenerative spike. — [run1.js output](/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/audit/run1.js)
- TTX and STX bind in the **external vestibule** of the Na⁺ channel and block by occluding the pore. The review notes that the evidence for pure occlusion was long circumstantial, with interference with gating as an alternative idea. — [Fozzard & Lipkind, Mar Drugs 2010](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2852835/)
- Outer-pore mutations shift the TTX IC50 over more than three orders of magnitude (4 nM to 11 µM), which places the site in the outer pore region. — [search result set: tonic/phasic TTX block in outer-pore mutants](https://data.zhenzhi.com/details/1/869794644)

### Inferences
- Verdict: **correct**. The inside cap is not used for TTX, which is right.
- Nice optional addition: a single line in the Math panel saying "TTX-sensitive Nav channels are blocked at nanomolar concentrations (K_d of a few nM)". This would explain why tiny doses are lethal.
- Optional: mention that TTX-resistant isoforms exist (Nav1.5 in heart, Nav1.8/1.9 in pain neurons). The current claim "caps every sodium channel" is true for the AIS isoforms (Nav1.2/1.6).

### Gaps
- One result in the search set reported K_d ≈ 3.6 nM at 20 °C at the frog node, and another ≈ 3–5 nM in rabbit vagus. I could not tie these figures to a specific paper link, so treat "low nM" as well established but the exact number as unverified here.
- I did not find a primary source stating that TTX leaves the resting potential unchanged. The model result (−0.9 mV) is consistent with textbook teaching but is not confirmed by a citation here.
- The TTX-resistant isoform statement is from general knowledge and was not verified in this session.

---

## TEA (drugs scenario): K⁺ block, broadened spike, external vs internal site

### Takeaway
The broadened spike is real and the direction is right. Spike width above −20 mV goes from 1.65 ms to 3.56 ms, matching the panel text exactly. Three issues remain:
- **The site is drawn on the outside of the channel.** The model is squid HH, and squid axon K⁺ channels respond to TEA mainly from the **inside**. External TEA does work on vertebrate nodes and many mammalian Kv channels.
- **A single push under TEA starts endless repetitive firing** (about every 95 ms) in the live cell.
- The holding current stands in for TEA-resistant leak K⁺ channels, but the panel does not say this.

### Cited Findings
- Sim: `c.fTEA = 0.9` plus a holding current of −3.96 µA/cm² "so the cell stays at −65 mV" (`js/explore.js:336,339–340`). The cap is drawn on the **outside** of Kv channels; K⁺ leak channels are not capped (`js/explore.js:324,378`). Panel: "Spike width (above −20 mV) goes from about 1.7 ms to about 3.6 ms" (`js/narration.js:223`).
- Own simulation (run1/run5):
  - control spike: width above −20 mV 1.65 ms, half-width 1.47 ms, peak +39.1 mV
  - TEA 90 % + hold: width 3.56 ms, half-width 3.07 ms, peak +47.8 mV
  - **without** the hold, TEA 90 % depolarizes the cell to about −58.6 mV, and it fires spontaneously (19 spikes in 300 ms)
  - TEA 99–100 % + hold: the spike never repolarizes; V sits at −4 to −11 mV for at least 3 s, with h = 0.003
  - **TEA 90 % + hold, one push: spikes at 1.9, 92.7, 187.5, 282.4 … 946.5 ms.** That is endless firing at ≈10.5 Hz, so the rest state and a firing cycle coexist (bistable).
- In squid giant axon, injecting TEA chloride **inside** the axon prolongs the action potential and removes most of the late (K⁺) current under voltage clamp (Armstrong & Binstock 1965). Tasaki & Hagiwara (1957) found that TEA turns the spike into an initial peak followed by a **long plateau**. — [search result set incl. PMC2228599](https://pmc.ncbi.nlm.nih.gov/articles/PMC2228599) (caveat: I did not open this page; the attribution to these two papers comes from the search summary)
- At the frog node of Ranvier, TEA abolishes the delayed K⁺ current without affecting the transient Na⁺ current or leak. The dose–response fits a complex with K_d ≈ 0.4 mM. — [Hille 1967, J Gen Physiol 50:1287](https://rupress.org/jgp/article/50/5/1287/13034/The-Selective-Inhibition-of-Delayed-Potassium)
- A separate **inner** quaternary-ammonium receptor exists in node K⁺ channels (Armstrong & Hille 1972), so there are both inner and outer TEA sites. — [The Inner Quaternary Ammonium Ion Receptor, J Gen Physiol 59:388](https://rupress.org/jgp/article/59/4/388/51139/The-Inner-Quaternary-Ammonium-Ion-Receptor-in)

### Inferences
- Verdict: **acceptable simplification, but fix the site and the after-firing.**
- **Site.** The scene is a generic (mammalian) axon initial segment, and external TEA blocks many vertebrate Kv channels (frog node, K_d ≈ 0.4 mM). An outside cap is defensible for "a neuron". It is not faithful to the squid kinetics actually running, where the classic result needs TEA inside. Fix options:
  1. Keep the outside cap and add to the Math panel: "TEA blocks from outside in vertebrate nerve (frog node K_d ≈ 0.4 mM); in the squid axon, whose kinetics this model uses, it had to be injected inside."
  2. Draw the cap inside and say "injected into the axon, as Armstrong did".
- **Holding current.** The model has no separate TEA-resistant leak K⁺ channel. Its resting K⁺ conductance (0.37 mS/cm²) is all in the delayed rectifier, which is larger than the leak (0.3). So blocking it depolarizes rest, and the hold hides that. Real neurons keep most of their rest through K2P/leak channels, which TEA does not block. Suggested Math-panel line: "In real cells, leak K⁺ channels are TEA-resistant, so rest barely changes; the model lacks them, so a small holding current plays their role."
- **After-firing bug.** After one push the live cell keeps firing about every 95 ms, so the user will see spontaneous spikes the panel never explains. The tally only counts spikes within 8 ms of each push (`explore.js:365–366`), so the scenario's own logic misses them. Fix options:
  - use f_TEA ≈ 0.7–0.8 and check that it returns to rest;
  - add a separate, TEA-insensitive leak-K term so rest is stable;
  - or say it honestly: "TEA-poisoned cells often fire repeatedly (TEA is a convulsant)". That last fact is from general knowledge and was not verified here.
- **Size of the effect.** 2.2× broadening is modest. With near-complete internal block, real squid spikes become plateaus lasting hundreds of ms. The model cannot reproduce full block, because at 99–100 % it never repolarizes. That is a known limit of HH with no slow Na⁺ inactivation. The current "about twice as wide" claim is correct for what the model runs at 90 %. Do not claim the spike "still repolarizes" at full block in this model.

### Gaps
- I did not obtain a primary text stating that **external** TEA is ineffective on squid axon. This is standard teaching (Hille's textbook), but it is unverified in this session.
- The plateau duration in Tasaki & Hagiwara 1957 (hundreds of ms or seconds) was not confirmed numerically.
- External-TEA IC50s for AIS channel types (Kv1, Kv2, Kv7) were not retrieved.

---

## Local anaesthetic (lidocaine, drugs scenario): use-dependent block from inside

### Takeaway
The qualitative story is **correct and well chosen**: lidocaine reaches its site from inside, through open channels, binds open and inactivated channels and unbinds slowly. Fast trains fail and slow trains pass. Two numbers are off:
- the model has essentially **zero tonic block**;
- it unbinds about 10× faster than measured lidocaine recovery.

### Cited Findings
- Sim: D binds at a rate proportional to (m³h + max(0, 0.596 − h)) × drug, with k_on 0.5, k_off 0.006 ms⁻¹ at 6.3 °C. That gives a recovery time constant τ = 1/k_off ≈ 167 ms (`js/model.js:83–85,136–144`). An inside cap is drawn in proportion to D (`js/explore.js:377`). Text: "slips into sodium channels from the inside, mostly into ones that keep opening" (`js/narration.js:220`).
- Own simulation (run1): peaks per push with lido = 0.3:
  - single push: +38.8 mV
  - every 25 ms: 38.8, 11.5, then four failures → the panel would say "two of six fired" (the 11.5 mV runt still crosses 0 mV)
  - every 150 ms: 38.8, 35.6, 34.4, 34.1, 34.0, 34.0 (all fire, slightly smaller: matches the text)
  - after 2 s at rest: D = 0.2 % (almost no tonic block)
  - no drug, every 25 ms: all six fire at +39 mV
- Hille 1977: one receptor for all local-anaesthetic forms. Lipid-soluble forms reach it through the membrane (hydrophobic path). Charged forms reach it through the inner channel mouth (hydrophilic path), which is open only when the gates are open. A bound drug favours inactivation, equivalent to a negative shift of inactivation. — [Hille 1977, J Gen Physiol 69:497](https://rupress.org/jgp/article/69/4/497/1966/Local-anesthetics-hydrophilic-and-hydrophobic)
- Bean, Cohen & Tsien 1983 (rabbit Purkinje fibres): half-block **> 300 µM** at a negative holding potential (resting channels) versus **≈ 10 µM** when channels are inactivated. The lidocaine-induced slowly recovering fraction has **τ ≈ 1–2 s** (pH 7.0), versus < 0.2 s for normal recovery. Conclusion: "use dependence at therapeutic levels reflects block of inactivated channels" rather than open channels. — [Bean, Cohen & Tsien 1983, J Gen Physiol 81:613 (PMC2216565)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2216565)
- Later work: slow-inactivated-state affinity 15–25 µM versus 24 µM for fast-inactivated. — [search result set](https://pmc.ncbi.nlm.nih.gov/articles/PMC1225703)

### Inferences
- Verdict: **acceptable simplification.** Mechanism, site and direction are right. "Each opening lets more drug in, and it has no time to leave" (`explore.js:392`) is a fair plain-language guarded-receptor / modulated-receptor picture.
- Tonic block: the resting affinity is about 30× lower than the inactivated affinity, but it is **not zero**. "A quiet nerve is barely blocked" (`explore.js:390`) is fine. Optionally add a small resting k_on, about 1/30 of the inactivated rate, so the inside caps show a few bound channels even before pushing.
- Recovery speed: τ = 167 ms at 6.3 °C, applied as k_off × φ at the scenario temperature (φ = 1). Bean et al. measured about 1–2 s for lidocaine (temperature not stated in the abstract). Even allowing for temperature, the model unbinds faster than lidocaine. The 150 ms "slow train" passes only because of this. Fix options:
  - lower k_off to about 0.001 ms⁻¹ and make the "slow" train about 1 s apart;
  - or keep the numbers and write in the Math panel "unbinding time ≈ 0.17 s (faster than real lidocaine's ~1–2 s, so the demo fits on screen)".
- Emphasis: Bean et al. say use-dependence mainly reflects **inactivated**-state binding. The panel's "mostly into ones that keep opening" stresses open channels. The model binds both, so a better phrase is "into channels that have opened and shut (inactivated)".
- The access route is right: from inside, via open channels. Also mention the membrane route for the neutral form (Hille 1977), e.g. "lidocaine crosses the membrane uncharged, then enters the channel from inside".

### Gaps
- The temperature of the Bean et al. 1983 recovery τ, and lidocaine recovery τ at 37 °C in neurons, were not retrieved.
- The claim that small pain fibres are blocked first (spec §10.3) was not checked.

---

## Shunting inhibition (dendrite scenario): GABA_A conductance with reversal at rest

### Takeaway
The modelling is **correct in kind**. Inhibition is a real conductance with a reversal potential, placed on the path between the excitation and the soma, and it vetoes two summed EPSPs while moving rest by 0.00 mV. That "0 mV" is exact only because E_I was set exactly at rest (−65 mV). With a realistic E_GABA a few mV below rest, the same input hyperpolarizes by 3–6 mV.

### Cited Findings
- Sim: g_I enters as g_I·(V − E_I), with E_I = −65 mV = rest, τ = 8 ms and 40 nS per volley, at compartment 16 of 24. Excitation (AMPA-like, E = 0 mV, τ = 2 ms, 6 nS per burst) is at compartments 2–3 (distal) (`js/model.js:294–307`, `js/explore.js:476`). Panel: "alone it moves V by about 0 mV, but its conductance drains the excitatory current" (`js/narration.js:245`).
- Own simulation (run2), peak soma voltage:
  - one burst: −56.1 mV (8.9 mV EPSP; the panel's "about 9 mV" is right)
  - two together (1 ms apart): AIS fires
  - two 15 ms apart: −56.08 mV, no spike
  - two together + on-path inhibition: −60.7 mV, no spike
  - inhibition alone: exactly −65.00 mV
  - inhibition next to the soma (compartment 23): −60.7 mV, no spike
  - inhibition at the distal tip, beyond the excitation: −59.7 mV, no spike, slightly less effective
  - inhibition alone with E_I = −70 mV: −68.0 mV; with E_I = −75 mV: −71.4 mV (both still veto)
  - soma input resistance ≈ 105 MΩ; τ_m = C_m/g_L = 10 ms
- Koch, Poggio & Torre 1983: inhibitory conductances with reversal **near rest** can veto excitation in a passive dendritic tree if (i) the peak conductance is large (≈ 50 nS or more), (ii) it sits **on the direct path** from the excitation to the soma, and (iii) the timing overlaps. — [Koch, Poggio & Torre, PNAS 1983 (PMC393916)](https://pmc.ncbi.nlm.nih.gov/articles/PMC393916)
- In steady state, shunting is described as a "dirty multiplication" of excitatory and inhibitory conductances, i.e. a divisive-like effect on depolarization. — [review in the search set (PMC3647120)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3647120)
- A caveat from experiment: Douglas, Martin & Whitteridge (1988) found no evidence in visual cortex for the large conductance changes the theory needs. — [Nature 332:642](https://www.nature.com/articles/332642a0.pdf)

### Inferences
- Verdict: **correct, idealised.** The 40 nS volley is in the range Koch et al. say is needed (≈ 50 nS), on-path, with overlapping timing, so the parameters match the published conditions.
- Suggested honesty line for the Math panel: "Here E_GABA is set exactly at rest, so the voltage change is zero; in many mature neurons E_GABA is a few mV below rest, giving a small hyperpolarization (try −70 mV: about −3 mV here) while the shunt does most of the work."
- "Opens a leak that short-circuits the current" is a good plain description.
- One nuance worth adding: shunting divides the **subthreshold** EPSP. Its effect on **firing rate** can be closer to subtractive. That is a known result (Holt & Koch 1997), from general knowledge and not verified here.
- The 15 ms "apart" case shows essentially no summation (−56.08 vs −56.10 mV), even though τ_m = 10 ms would predict about 22 % residual. The active soma K⁺ conductance probably shortens the effective time constant. The panel line "15 ms apart the first has decayed (τ_m ≈ 10 ms)" is acceptable.
- Units: the "6 nS burst" is about 10× a single AMPA synapse's conductance. The text correctly calls it a "burst", which is fine.

### Gaps
- No source was retrieved for typical E_GABA versus V_rest values in mature cortical neurons (commonly about −70 to −75 mV, from general knowledge).
- Holt & Koch 1997 (subtractive effect on rate) was not retrieved.

---

## Temperature (MS scenario + refractory text): Q10, AP shape, heat block

### Takeaway
The model applies **Q10 = 3 to gating rates only**, which is exactly what the original HH model did, and it correctly makes warm spikes briefer and smaller. In the single-compartment patch, the spike collapses by 35–37 °C: peak +6 mV at 35 °C, −0.8 mV at 37 °C, so the patch is heat-blocked. That is why the MS scenario's +8 °C display offset exists, and the panel states it honestly. The refractory panel's sentence "about 30× faster at 37 °C: an absolute refractory period of about 1 ms" is **internally inconsistent**: 30× faster than the model's ≈3.5 ms would be ≈0.12 ms, and at 37 °C the model patch cannot even fire.

### Cited Findings
- Sim: φ = 3^((T − 6.3)/10) multiplies all α and β (`js/model.js:53,128–134`). Conductance amplitudes and axial resistance are not temperature-scaled. MS scenario: model T = display T − 8 (`js/explore.js:410`). Note: "The squid kinetics only show heat block in a cooler range…" (`js/narration.js:236`). Refractory: "Everything runs about 30× faster at 37 °C: an absolute refractory period of about 1 ms" (`js/narration.js:204`).
- Own simulation (run4), single patch, 0.2 ms × 200 µA/cm² push:

  | T (°C) | Peak (mV) | Width above −20 mV (ms) |
  |---|---|---|
  | 6.3 | +41.7 | 1.74 |
  | 10 | +40.6 | 1.17 |
  | 15 | +38.3 | 0.69 |
  | 20 | +34.1 | 0.41 |
  | 25 | +27.5 | 0.25 |
  | 30 | +18.9 | 0.16 |
  | 35 | +6.2 | 0.10 |
  | 37 | −0.8 | — (patch effectively heat-blocked) |

  φ(37 °C) = 29.2.
- Own simulation (run3): the **healthy** myelinated cable (node gNa 2500) conducts at every model temperature tested up to 42 °C. Its velocity rises from 27.3 m/s at 18.5 °C to 47.7 m/s at 37 °C. Heat block in the cable appears only with demyelination.
- In the original HH model, temperature entered only through the gating variables. Huxley proposed that at high temperature K⁺ currents outweigh Na⁺ currents, so the AP fails. Later models (Stiles & Gray) added temperature-dependent axial resistance to match squid data better. — [PMC11190670](https://pmc.ncbi.nlm.nih.gov/articles/PMC11190670)
- Hodgkin & Katz 1949 studied temperature effects on the squid giant axon. — [J Physiol 1949 (PMC1392577)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1392577)

### Inferences
- MS temperature: **acceptable and honestly disclosed.** The mechanism text ("warmer → briefer Na⁺ current → less charge to the next node") matches Huxley's interpretation and the Rasminsky/Koles simulations (see the MS section).
- Refractory 37 °C sentence: **wrong as written.** Suggested replacement: "Mammalian neurons at 37 °C have an absolute refractory period of roughly 0.5–1 ms. Simply speeding up squid channels 30× would give ~0.1 ms, and the squid model actually fails to fire at 37 °C, which is why this demo runs at 6.3 °C."
- Optional: say in a Math panel that real channel conductances also rise with temperature (Q10 ≈ 1.3–1.5). The pure-rate HH scaling therefore overstates heat block, which partly explains why squid HH blocks "too cold".

### Gaps
- I found no source giving a specific heat-block temperature for the real squid axon or for HH (the commonly quoted "≈ 30 °C or so" is unverified here).
- No citation was retrieved for the mammalian absolute refractory period (~0.5–1 ms) or for conductance Q10s (~1.3–1.5). Both are from general knowledge.

---

## Stimulus strength, threshold, all-or-none, repetitive firing (rate scenario)

### Takeaway
The idea "more input → more spikes, not bigger spikes" is a fair teaching point **for the axon**. Two numerical claims in the panel are **wrong** for the model that is actually running:
1. HH does **not** fire repeatedly at 2.3 µA/cm². Between about 2.3 and 6 µA/cm² it fires one onset spike and then stops. Repetitive firing starts abruptly near 6.3 µA/cm² at about 52 Hz (class 2 excitability).
2. Spike peaks are **not** "within a few mV of +40 mV". During steady firing, peaks fall to about +30 mV at 10 µA/cm² and about +13 mV at 40 µA/cm².

Strength–duration, accommodation and anode-break excitation are not demonstrated anywhere.

### Cited Findings
- Sim: bias = 2.5 + (s − 0.06)/0.94 × 37.5 µA/cm² for slider s ≥ 0.06 (`js/explore.js:292`). Panel: "The patch needs about 2.3 µA/cm² (rheobase) to fire repeatedly" (`js/narration.js:212`). "Every spike peaks within a few mV of +40 mV. The largest input changes the timing, not the size" (`js/narration.js:214`). Spikes sent down the drawn axon are identical pulses (`js/explore.js:304`).
- Own simulation (run1/run2), steady step from rest, 300 ms:

  | I (µA/cm²) | Behaviour | First / steady peak (mV) |
  |---|---|---|
  | 2.0 | no spike | — |
  | 2.3–5 | exactly **one** spike, then silence | — |
  | 6.0 | two spikes, then silence | — |
  | 6.3 | repetitive, 52 Hz | +39 / +28 |
  | 10 | 68 Hz | +40 / +30 |
  | 20 | 86 Hz | +41 / +25 |
  | 40 | 108 Hz | +42 / +13 |

  Slow ramps (to 2.5 or to 7 µA/cm² over 1 s) produce **no spikes at all**. This is accommodation, and it is what happens when a user drags the slider gradually.
- Other own-simulation thresholds: single 0.5 ms pulse 13.3 µA/cm²; 1 ms pulse 6.94 µA/cm². So the strength–duration relation is present in the model, just not shown.
- HH is a class 2 (Hopf-type) excitable system: the f–I curve is discontinuous, with a finite firing rate at onset. A secondary source places a saddle-node of limit cycles near 6.26 µA/cm² and the subcritical Hopf near 9.7–9.8 µA/cm². Between them, rest and repetitive firing coexist. — [Nottingham neurodynamics notes / search result set](https://www.maths.nottingham.ac.uk/plp/pmzsc/neurodynamics/SingleNeuron.pdf) (secondary; the summary's labelling of 6.26 as "type I" is itself muddled, and my simulation shows a 52 Hz minimum rate, consistent with class 2)
- Hodgkin's class 2 axons start firing abruptly at a relatively high frequency, quoted as about 75 Hz in real axons. — [search result set](https://pmc.ncbi.nlm.nih.gov/articles/PMC2858683) (attribution not confirmed against Hodgkin 1948)

### Inferences
- Verdict: **wrong numbers, sound concept.** Fixes:
  - (a) Change the text to "One spike needs about 2.3 µA/cm² (rheobase); steady repetitive firing needs about 6.3 µA/cm² and starts abruptly at about 50 Hz. This squid model is a 'class 2' neuron; many cortical neurons can fire much more slowly (class 1)."
  - (b) Remap the slider so "gentle" starts at about 6.5 µA/cm². Otherwise the low end of "gentle" silently produces nothing.
  - (c) Replace the amplitude claim with "At the axon initial segment, spikes shrink a little at high rates because Na⁺ channels have less time to recover; along the axon each spike is rebuilt to full size." That keeps the "same size" message where it is true, in the propagated axonal spike.
  - The live meter will show the shrinking peaks, so the current text contradicts what the user sees.
- Consider a small "threshold" mini-demo: pulse duration versus strength (strength–duration), a slow ramp versus a step (accommodation), and release from hyperpolarization (anode-break, which HH reproduces). All three are already possible with `LiveCell`. The anode-break claim is from general knowledge and was not tested here.

### Gaps
- I did not verify the exact HH bifurcation currents against a primary source (Rinzel & Miller 1980, or Guckenheimer). The 6.26 / 9.78 values are secondary, but my simulation agrees that onset is near 6.3.
- No source was retrieved on how much AIS spike amplitude drops during high-frequency firing in real neurons.

---

## Refractory period with paired pulses (refract scenario)

### Takeaway
**Mostly correct.** 5 ms: no second spike at either strength. 10 ms: the same push fails, the stronger push gives a smaller spike. 20 ms: full spike. Two details are off:
- the 5 ms gap is labelled **absolute** refractory, but a very large push (~560 µA/cm²) would fire there; in this model the absolute period ends about 3.5–4 ms after the first push;
- the 10 ms failure message blames only Na⁺ "plugs" (it reports just 1 of 5 still plugged), although raised K⁺ conductance is equally responsible.

### Cited Findings
- Sim: two 0.5 ms pulses, 20 or 80 µA/cm², gaps of 5, 10 or 20 ms at 6.3 °C (`js/explore.js:240–271`). "Absolute refractory period: h is near zero: no push of any size works (here, the 5 ms gap)" (`js/narration.js:202`).
- Own simulation (run1/run5):
  - second-pulse threshold (0.5 ms pulse) by gap: 2–3 ms none up to 2000 µA/cm²; 4 ms 807; 5 ms 561; 6 ms 346; 8 ms 97.5; 10 ms 52.8; 12 ms 32.1; 15 ms 17.1; 20 ms 11.3; 25 ms 13.4; 30 ms 13.6 (resting threshold 13.3)
  - the 20 ms value is **below** the resting threshold, i.e. HH's supernormal phase
  - at the second push: 5 ms h = 0.152 (4 of 5 "plugged"), n = 0.68; 10 ms h = 0.49 (**1 of 5 plugged**), n = 0.40 versus 0.32 at rest, so n⁴ is ≈ 2.4× rest; 20 ms h = 0.60
  - peaks: 10 ms + strong push 34.0 versus 39.1 mV ("smaller spike" correct); 9 ms strong 28.6; 14 ms strong 40.9

### Inferences
- Verdict: **mostly correct.** Fixes:
  - (a) Use a 3 ms "short" gap, or reword to "at 5 ms no push you can give here works (it would take ~40× the normal push); the truly absolute period in this model ends about 3.5 ms after the first push".
  - (b) Rework the failure message (`explore.js:266`). Currently it can say "one of the five sodium channels were still plugged" and blame only the plugs, which is also ungrammatical. Better: "…and extra potassium channels were still open, holding the inside down." The Math panel already mentions n; the plain-language panel should too.
- Spec §8 asks for a plot of the refractory curve (threshold versus interval). The numbers above show the model would produce the classic curve, including supernormality, so it would be an easy and accurate addition.

### Gaps
- No primary source was retrieved for HH's own calculated refractory periods (HH 1952 Part V) to compare with 3.5 ms.

---

## Hyperkalemia (kplus scenario): depolarized rest, Na⁺ inactivation, depolarization block

### Takeaway
The mechanism chain is **correct**: K⁺ outside → E_K up → rest depolarizes → h falls → depolarization block, which happens at 2.5× and above in the model. The **1.5× and 2× steps are misleading**:
- the model cell fires **nonstop** at 49 Hz (1.5×) and 74 Hz (2×), with peaks of only +29 and +12 mV, yet the Math panel prints a "resting voltage" and "h at rest" that are just snapshots of a firing cell;
- at 2× the push message says "only a weak, small spike" while the cell is actually firing on its own;
- "high **blood** potassium" acting on a CNS neuron skips the blood–brain barrier.

### Cited Findings
- Sim: E_K = −77 + (RT/F)ln(mult) at 6.3 °C; E_L shifts by 30 % of ΔE_K (`js/explore.js:537–538`). The "firing on its own" message is only shown for 1.5× (`js/explore.js:564`). Math line "Resting voltage ≈ … h at rest = …" (`js/explore.js:542`). Panel: "Normal blood K⁺ is about 3.5–5 mM; above about 6.5 mM is dangerous, mainly for the heart" (`js/narration.js:256`).
- Own simulation (run2/run5):

  | K⁺ outside | E_K (mV) | Behaviour |
  |---|---|---|
  | 1× | −77.0 | rest −65, h 0.60, push +39 mV |
  | 1.25× | −71.6 | rest −62.5, quiet |
  | 1.5× | −67.2 | **continuous firing, 49 spikes/s, peaks +29 mV** |
  | 2× | −60.3 | **continuous firing, 74 spikes/s, peaks +12 mV** |
  | 2.5× | −54.9 | settles at −53, push gives no spike (blocked) |
  | 3× | −50.5 | rest −43, h 0.06, blocked |
  | 4× | −43.6 | rest −36, blocked |

- Nernst E_K at 37 °C with K_in = 140 mM (own calculation): K_o 4 mM → −95 mV; 6 mM → −84; 8 mM → −77; 12 mM → −66; 16 mM → −58. The model's 6.3 °C slope is ≈ 10 % shallower than at 37 °C.
- Hippocampal slices bathed in **8.5 mM** K⁺ (≈ 2–3× normal CSF) show spontaneous interictal-like bursts in CA3, driven mainly by network EPSPs rather than intrinsic bursting. — [Chamberlin, Traub & Dingledine](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_15803383)
- At 8.5 mM K⁺, the GABAergic IPSP reversal shifts about +9 mV in CA3c neurons without changing input resistance or resting potential. — [Giacchino et al. (search result set)](https://scholars.duke.edu/publication/787983) (attribution from the search summary)

### Inferences
- Verdict: **mechanism correct, middle steps misleading.** Fixes:
  - (a) Compute "resting voltage" only when the cell is actually at rest, and otherwise print "no stable rest: the cell fires on its own at ≈ X Hz".
  - (b) Show the "firing on its own" message for 2× as well, and make the push summary check for ongoing spontaneous firing first.
  - (c) Soften "twitchy" for 1.5×. The squid HH model is unusually prone to firing when depolarized. In real brain slices, spontaneous bursting appears around 8.5 mM (≈ 2–3× normal), and mostly through network effects.
  - (d) Add a context line: "Neurons in the brain sit behind the blood–brain barrier, which keeps their surrounding K⁺ steady; high blood K⁺ mainly affects heart, muscle and peripheral nerves. Brain K⁺ rises locally in seizures, stroke and spreading depolarization." This is from general knowledge; see Gaps.
- The 30 % leak-shift assumption is a reasonable stand-in for the K⁺ share of leak and is disclosed in the panel note.
- The clinical numbers (normal 3.5–5 mM; ≥ 6.5 mM severe; mainly cardiac danger) match standard guidance, but no source was retrieved here (see Gaps).

### Gaps
- I did not retrieve a source for the clinical thresholds (3.5–5.0 mM normal, ≥ 6.5 mM severe), for blood–brain barrier K⁺ buffering (CSF K⁺ ≈ 2.9–3 mM), or for the K⁺ level at which real neurons enter depolarization block. These are standard but unverified here.

---

## Demyelination (MS scenario): slowing, conduction block, Uhthoff, 4-AP rescue

### Takeaway
**Acceptable and largely well-founded.** In the model:
- mild damage slows conduction about 1.9×;
- moderate damage slows it about 4× and **blocks when warmed from 37.5 to 38 °C** (display), and 4-AP restores conduction;
- severe damage blocks at every temperature, and 4-AP cannot rescue it.

This matches the experimental and clinical picture: small warming blocks demyelinated fibres (Rasminsky 1973), and 4-AP helps only some patients. Caveats: the +8 °C offset (disclosed), 4-AP modelled as 100 % Kv1 block, and the uncertainty about how clinical 4-AP actually works.

### Cited Findings
- Sim: internodes 4–6 thinned to 20 / 8 / 3 wraps (healthy 150). Juxtaparanodal Kv1 is exposed as 1/(1 + (wraps/3)²) (`js/model.js:271–277`). 4-AP sets f_4AP = 1 (`js/explore.js:411`). Display temperature = model temperature + 8 (`js/explore.js:410`).
- Own simulation (run3), arrival time compared with a healthy fibre:

  | Damage | Result |
  |---|---|
  | mild | ×1.86–1.96 slower (36–40 °C); 4-AP has a negligible effect (×1.85–1.93) |
  | moderate | ×3.85 (36 °C), ×4.29 (37 °C), ×4.71 (37.5 °C), **blocked from 38 °C up**. With 4-AP it conducts at every temperature (×3.3–4.1) |
  | severe | blocked at all temperatures, with or without 4-AP |

  The failing compartment is node 4, the node just **before** the damaged stretch: it cannot reach 0 mV while driving the high-capacitance load. The panel text "the next node never reached threshold" (`explore.js:441`) is therefore slightly off. The healthy fibre never blocks (36–40 °C display, model up to 42 °C).
- Rasminsky 1973: a rise of about **0.5 °C** within the physiological range causes reversible conduction block at identifiable internodes of experimentally demyelinated rat ventral-root fibres. He proposed this as the basis of temperature sensitivity in MS. — [Rasminsky, Arch Neurol 28:287 (1973)](https://scilit.net/publications/0e23bd8f939b9551b478e10ad5e88a8e)
- A computer simulation by Koles & Rasminsky found that propagation across a severely demyelinated internode was blocked by increased temperature. Matthews et al. (1979) concluded that heat caused conduction block in demyelinated human sensory pathways. — [search result set (PMC490729)](https://pmc.ncbi.nlm.nih.gov/articles/PMC490729) (attribution from the search summary)
- Demyelination exposes paranodal and juxtaparanodal regions rich in Kv channels, which is thought to impair conduction. The proposed action of dalfampridine (4-AP) is restoring conduction by blocking "an as yet uncharacterized subset of potassium channels". It blocks broadly at **millimolar** concentrations, yet conduction improvement in demyelinated axons has been reported at **~1 µM**. — [reviews in the search set (PMC3557354, PMC3388528)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3557354) (I did not confirm which of the two reviews holds each sentence)
- 4-AP blocks Kv1.1, Kv1.2 and Kv1.4; its metabolites are 1–2 orders of magnitude less potent. — [PMC4937658](https://pmc.ncbi.nlm.nih.gov/articles/PMC4937658)

### Inferences
- Verdict: **acceptable simplification.** The physics (impedance mismatch, extra capacitive load, Kv1 shunt, heat-shortened Na⁺ current) is the standard explanation. The model reproduces Uhthoff with a ~0.5 °C step, matching Rasminsky's 0.5 °C.
- Fixes:
  - (a) Change "100 % 4-AP block" to partial block (e.g. 0.5) and add "clinically the dose is low (micromolar) and which channels it acts on is still debated".
  - (b) Reword the block message: "the node before the damaged stretch could not charge it enough, so the signal stopped there".
  - (c) The panel note already discloses the +8 °C offset. Keep it.
  - (d) The spec's point about recovery (Na⁺ channels spreading along demyelinated axon, remyelination) is absent. Optional.
  - (e) Mild damage giving 1.9× slowing with no block is plausible.
- Clinical efficacy (e.g. about a third of patients respond in walking-speed trials) is from general knowledge and was not verified here. Do not state a number without a source.

### Gaps
- Dalfampridine plasma concentrations and 4-AP IC50 values on Kv1 at those concentrations were not retrieved. The "uncharacterized subset" wording shows the mechanism is uncertain.
- Goodman et al. 2009 (Lancet) responder rates were not retrieved.

---

## Myelin race (race scenario): conduction velocity

### Takeaway
**Acceptable.** The model gives 27 m/s myelinated versus 2.7 m/s unmyelinated (10× ratio) for 10 µm axons at 18.5 °C. The unmyelinated cable reproduces HH's classic squid velocity (18.6 m/s versus HH's 18.8), which validates it. But the two axons are not "exactly the same" apart from myelin: the myelinated one has **twice** the axoplasm resistivity (70 versus 35.4 Ω·cm), which handicaps myelin.

### Cited Findings
- Sim: `myelinated` uses Ri = 70 Ω·cm (`js/model.js:245`); `unmyelinated` uses 35.4 Ω·cm (`js/model.js:228`). Panel: "Two axons of exactly the same width…" (`js/narration.js:188`); note "Both axons run the same Hodgkin–Huxley channels at 18.5 °C…" (`js/narration.js:194`).
- Own simulation (run3):
  - myelinated 27.2 m/s, unmyelinated 2.68 m/s, ratio 10.1; arrival 0.37 versus 3.63 ms over 10 mm
  - unmyelinated with Ri = 70: 1.91 m/s (ratio would be 14×)
  - 476 µm squid axon: 18.6 m/s (HH 1952 predicted 18.8; spec §14)
  - myelinated velocity at model 37 °C: 47.7 m/s

### Inferences
- Verdict: **acceptable, with one confound to fix.** Use the same Ri for both axons (70 Ω·cm is more mammalian), or say in the note that "the bare axon is given squid axoplasm, which flatters it". With equal Ri the ratio is 14×, closer to the ~20× expected for a 10 µm fibre: about 60 m/s (Hursh) versus about 3 m/s from √d scaling of squid or C-fibre values. That ~20× figure is my own estimate.
- "Both axons run the same HH channels" is loose: nodes have 2500 versus 120 mS/cm² Na⁺ conductance. That is biologically right (nodes are dense) but should be stated.

### Gaps
- Hursh 1939 (6 m/s per µm) and the C-fibre range (0.5–2 m/s) were not re-verified in this session.

---

## Energy bill (energy scenario): ATP per spike, myelinated vs bare

### Takeaway
**Acceptable.** The ledger (ATP = Q_Na/3e) is right, and the model gives a **≈ 98× saving** with myelin over 10 mm. Absolute costs are inflated because the squid HH spike lets in about 4× the minimum Na⁺ charge (own calculation, ≈ 4.1×). Mammalian axons such as hippocampal mossy fibres are much closer to the minimum (1.3×).

### Cited Findings
- Sim: QNa = ∫I_Na dt; ATP = Q/(e·3) (`js/model.js:167,187–191`).
- Own simulation (run3):
  - ATP over 10 mm: myelinated 2.78 × 10⁷, unmyelinated 2.71 × 10⁹, ratio 97.5
  - unmyelinated Na⁺ charge 429 nC/cm² per spike, ≈ 4.1× the capacitive minimum of ~105 nC/cm²
  - node charge 4314 nC/cm² of node area, versus a minimum of ≈ (1 + 1000/150) × 110 ≈ 845 nC/cm² once internode charging is included, so ≈ 5× excess
  - internodes contribute zero Na⁺ entry (no Na⁺ channels)
- Alle, Roth & Geiger 2009: in rat mossy fibres, fast Na⁺ decay and delayed K⁺ onset minimise overlap, so Na⁺ influx per AP is **≈ 1.3× the theoretical minimum**, versus the factor of 4 used in earlier (squid-based) energy budgets. — [Science 325:1405 (PubMed 19745156)](https://pubmed.ncbi.nlm.nih.gov/19745156/)

### Inferences
- Verdict: **acceptable simplification.** The ratio, not the absolute number, is the teaching point, and it is robust to the kinetics because both axons use the same kinetics.
- Suggested Math-panel line: "Squid-type spikes waste Na⁺ (about 4× the minimum); mammalian axons are leaner (~1.3×, Alle et al. 2009), so real absolute costs are lower; the myelin saving is the point."
- The panel's brain budget figure ("20 % of energy at 2 % of mass") is standard. Not re-verified here.
- Omitted cost: building and maintaining myelin and the oligodendrocyte's own resting potential. Harris & Attwell 2012 discuss this; not verified here. One optional sentence would make the comparison more honest.

### Gaps
- Harris & Attwell 2012 (net energy saving of myelin, after oligodendrocyte costs) was not retrieved.

---

## Random channels (noise scenario): stochastic gating

### Takeaway
**Acceptable.** It is an 8-state Na⁺ / 5-state K⁺ Markov model with binomial transitions. The channel counts imply a ~500 µm² patch ("many") and a ~50 µm² patch ("few") at HH densities. Issues:
- the text says **6.8 µA/cm²** but the code pushes **7.0**, and the success rate is about 2/3, not "about half";
- in "few" mode the patch fires spontaneously at **≈ 50 Hz**, so "same push" results there mean nothing.

### Cited Findings
- Sim: 30,000 Na⁺ / 9,000 K⁺ ("many") or 3,000 / 900 ("few") channels (`js/explore.js:614`). The push is `b.cell.push(0.5, 1, 7.0)` (`js/explore.js:628`), but the panel says "A 1 ms pulse of 6.8 µA/cm²… with noise it succeeds about half the time" (`js/narration.js:276`).
- Own simulation (run4, 60 seeded trials each):
  - many channels: 6.0 µA/cm² → 22/60; 6.5 → 31/60; 6.8 → 38/60 (63 %); **7.0 → 40/60 (67 %)**; 7.5 → 51/60; no push → 0/60
  - deterministic 1 ms threshold 6.94 µA/cm²
  - few channels: 49/60 "fire" with **no push**; **249 spontaneous spikes in 5 s (≈ 50 Hz)**; many channels: 0 in 5 s
  - implied density at HH conductances with 20 pS channels: 60 Na⁺/µm², 18 K⁺/µm², so 30,000 Na⁺ ≈ 500 µm² and 3,000 ≈ 50 µm²
- Chow & White 1996: channel fluctuations can produce spontaneous APs, as escape over a potential barrier (a bistable Langevin description). The mean rate follows Kramers' formula. A secondary review says the rate falls **exponentially with patch area**. — [Biophys J 71:3013 (PMC1233790)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1233790); [ModelDB 50391](https://modeldb.science/50391)

### Inferences
- Verdict: **acceptable simplification; fix the inconsistencies.**
  - (a) Make the text and code agree. Use 6.6–6.7 µA/cm² for ~50 %, or keep 7.0 and say "about two times in three".
  - (b) Choose "few" counts that give occasional spontaneous spikes (e.g. 8,000–10,000 Na⁺, ~150 µm²) rather than continuous 50 Hz firing. Otherwise disable the "same push" judgement in few mode. Exact counts need tuning; I did not run that sweep.
  - (c) State the implied patch area in the Math panel ("about the membrane of a small soma" for 500 µm²) so the channel counts mean something.
- Numerical caveat: `binom()` uses a rounded normal approximation for N ≥ 40 (`js/model.js:402–411`). For large N and tiny p (rare transitions from crowded states) this distorts the distribution, which may inflate or deflate spontaneous rates. A Poisson draw when N·p < ~10 would be more faithful. This is an inference; I did not quantify the bias.

### Gaps
- Chow & White's actual area-versus-rate numbers (to check whether ~50 Hz at 50 µm², 6.3 °C, is in line) were not retrieved; only the abstract was accessible.
