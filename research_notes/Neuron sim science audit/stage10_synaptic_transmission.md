# Stage 10: chemical synaptic transmission at the axon terminal, and an audit of the sim

Scope: a central excitatory glutamatergic synapse (the sim draws an unspecified "neurotransmitter" whose receptors pass Na⁺, which means AMPA-type), with notes on inhibitory GABA_A synapses and the neuromuscular junction (NMJ). Code was read, not edited. Line numbers refer to the files as of 2026-11-09.

Unit conversion used throughout the audit: in `js/synapse.js` the vesicle radius is `VR = 1.15` scene units (line 38). If the vesicle is 40 nm across, as the file's own header says (lines 14–15), then **1 scene unit ≈ 17.4 nm**. Every "nm" figure for the sim below comes from that conversion plus the code.

---

## 1. The real sequence and its timing, step by step

### Takeaway
At body temperature the whole presynaptic chain, from the spike arriving to the postsynaptic current starting, can take as little as **~150 µs**. Most of that time goes to Ca²⁺ channel gating and fusion (~60 µs from Ca²⁺ entry to fusion). Crossing the cleft takes **under a microsecond**, so it is the fastest step, not the slowest. The postsynaptic current lasts a few ms, and the voltage change it causes at the soma lasts tens of ms.

### Cited Findings
**Timeline (central glutamatergic synapse, ~37 °C unless stated)**

| # | Step | Real time / number | Source |
|---|---|---|---|
| 0 | AP invades the bouton | t = 0 | — |
| 1 | Voltage-gated Ca²⁺ channels (Cav2.1 P/Q, Cav2.2 N) open. At room temperature the Ca²⁺ current starts shortly after the AP peak and ends before full repolarization (calyx of Held, 24 and 36 °C). At physiological temperature, fast channel kinetics let Ca²⁺ enter during the upstroke. | Ca²⁺ current lasts a few hundred µs (inferred from the AP width; see Gaps) | [Borst & Sakmann 1998, J Physiol](https://pmc.ncbi.nlm.nih.gov/articles/PMC2230710); [Sabatini & Regehr 1996, Nature](https://sabatini.hms.harvard.edu/publications/timing-neurotransmission-fast-synapses-mammalian-brain) |
| 2 | Ca²⁺ forms a **nanodomain**: ~100 µM at 10 nm from the channel mouth, ~10 µM at 100 nm. At mature cortical synapses, channels sit ~10–20 nm from the release sensor. | 10–20 nm coupling; tens–100 µM at the sensor | [Eggermann et al. 2012 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3617475); [Frontiers review 2018](https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2018.00494/full) |
| 3 | Ca²⁺ binds **synaptotagmin** on primed vesicles. Synaptotagmin then binds the SNARE/SM machinery (synaptobrevin on the vesicle; syntaxin-1 and SNAP-25 on the membrane; Munc18). RIM tethers vesicles next to the Ca²⁺ channels. | — | [Südhof 2013, Neuron](https://pmc.ncbi.nlm.nih.gov/articles/PMC3866025) |
| 4 | Fusion pore opens. Fusion lags Ca²⁺ influx by **~60 µs**. | ~60 µs | [Sabatini & Regehr 1996](https://sabatini.hms.harvard.edu/publications/timing-neurotransmission-fast-synapses-mammalian-brain) |
| 5 | Glutamate (a few thousand molecules) enters a ~20 nm cleft. Diffusion coefficient in the cleft ≈ 0.3 µm²/ms. | crossing time ≈ x²/2D ≈ **0.7 µs** (my calculation) | [Physiological Society abstract, D in cleft](https://www.physoc.org/abstracts/diffusion-of-glutamate-in-the-synaptic-cleft/); [Frontiers 2021 model, Hc = 20 nm, D = 0.30 µm²/ms](https://www.frontiersin.org/journals/cellular-neuroscience/articles/10.3389/fncel.2021.707813/pdf) |
| 6 | Cleft glutamate peaks at **~1.1 mM** and decays with τ ≈ **1.2 ms** (Clements 1992, cultured hippocampal neurons). A later review puts the peak at 1–5 mM with **biphasic** clearance (τ ≈ 100 µs and ≈ 2 ms). | 1–5 mM; 0.1 and ~2 ms | [Clements et al. 1992, Science](https://blabbucket.s3.amazonaws.com/websiteContent/courses/synapses+%26+circuits/Lecture03/ClementsEtAl_1992.pdf); [Clements 1996, TINS](https://data.zhenzhi.com/details/1/889454608) |
| 7 | **Postsynaptic current begins ~150 µs after the presynaptic AP starts** (rat cerebellum, physiological temperature). The classic view that release waits for repolarization only holds at room temperature. | 150 µs total delay | [Sabatini & Regehr 1996](https://sabatini.hms.harvard.edu/publications/timing-neurotransmission-fast-synapses-mammalian-brain); [Nature Rev Neurosci commentary](https://www.nature.com/articles/nrn2191) |
| 8 | AMPA receptors open. After a brief glutamate pulse they **deactivate with τ ≈ 0.5–0.6 ms** (24 °C patches) and desensitize with τ ≈ 1–6 ms. Spontaneous EPSC decays ~0.9 ms (fast) + 8 ms (slow) in cerebellar granule cells, and ~3.6 ms in hippocampal-region cells. | sub-ms to few ms | [Silver et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC1158958); [GluR2 flip/flop kinetics](https://pmc.ncbi.nlm.nih.gov/articles/PMC6772485); [J Neurosci 13:5324](https://www.jneurosci.org/content/jneuro/13/12/5324.full.pdf) |
| 9 | Transporters buffer free cleft glutamate **within the first few hundred µs**. Diffusion out of the cleft does the rest. | 100s of µs | [Diamond & Jahr 1997 (via Clements search record)](https://www.scilit.net/publications/5374ccc2c5a79bc121804018238cf70d) |
| 10 | The EPSP spreads to the soma: ~0.3–1.7 mV (unitary, L2/3 pyramidal pairs), lasting tens of ms (the sim's own stage 2 math gives τm ≈ 10–50 ms). | 0.3–1.7 mV | [PMC2343144](https://pmc.ncbi.nlm.nih.gov/articles/PMC2343144); [PMC1819447](https://pmc.ncbi.nlm.nih.gov/articles/PMC1819447) |
| 11 | Membrane is retrieved by **ultrafast endocytosis** at the edges of the active zone, **50–100 ms** after the stimulus (later work: 50–300 ms). Fusion of docked vesicles was seen within ~30 ms of the flash, at the method's resolution. Clathrin-mediated retrieval is ~200× slower. | 50–300 ms; seconds | [Watanabe et al. 2013, Nature](https://jorgensen.biology.utah.edu/%20%20MANUSCRIPTS%20pdfs/2013%20Watanabe%20ultrafast%20mouse+sup.pdf); [Imoto et al. follow-up](https://pmc.ncbi.nlm.nih.gov/articles/PMC4990539) |

**Anatomy**
- Hippocampal CA1 bouton: usually **one active zone**, **~10 morphologically docked vesicles**, **~200 vesicles in total**. All of these vary a lot between synapses. — [Schikorski & Stevens 1997, J Neurosci (abstract/PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6573206)
- Cav2.1 channels, RIM1/2, docked vesicles and release probability all **scale linearly with active-zone area**. Cav2.1 gold particles are clustered (non-random) within the active zone. — [Holderith et al. 2012, Nat Neurosci](https://pmc.ncbi.nlm.nih.gov/articles/PMC3386897)
- Release sites (RIM nanoclusters) line up with postsynaptic AMPA receptor clusters in a "**trans-synaptic nanocolumn**". Modelling suggests a ~100 nm misalignment would cut AMPA currents significantly. — [Tang et al. 2016, Nature (repository record)](https://ideas.repec.org/a/nat/nature/v536y2016i7615d10.1038_nature19058.html); [eLife 2018 follow-up](https://elifesciences.org/articles/31755.pdf)
- Glutamate per vesicle: **~3,640** (Riveros 1986, rat cortex, ~0.21 M inside the vesicle). A 2019 amperometry preprint says **~8,000**. No direct measurement exists at central synapses. — [BioNumbers 108622](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=108622); [Riveros 1986 PubMed](https://pubmed.ncbi.nlm.nih.gov/2877717/); [ChemRxiv preprint](https://chemrxiv.org/engage/chemrxiv/article-details/60c7442f702a9b7d9218a75d); [Molecular Neurobiology 2009 caveat](https://link.springer.com/doi/10.1007/s12035-009-8087-7)

### Inferences
- If the sim keeps one slowdown factor for the presynaptic events (AP → Ca²⁺ → fusion ≈ 150–500 µs), then cleft crossing (≈ 1 µs) should look almost instantaneous: a puff that fills the cleft in a frame or two, not a drift.
- The genuinely slow, visible parts at the ~1 ms scale are: Ca²⁺ channel opening, the Ca²⁺-to-fusion lag, the pore widening, and the receptor current rising and falling. Clearance, the soma EPSP and endocytosis are 10–1000× slower again.

### Gaps
- I found no source giving the exact duration of the Ca²⁺ current in a small cortical bouton at 37 °C. "A few hundred µs" is an inference from the AP width and the calyx data.
- The 0.7 µs crossing time is my calculation from D ≈ 0.3 µm²/ms. I found no paper stating "time to cross a 20 nm cleft". The project spec says "~10 µs" (`NEURON_FIRING_SPEC.md` line 290), which is the same order of magnitude (microseconds) but probably on the long side.
- NMDA receptor time constants (deactivation in tens to hundreds of ms) and Mg²⁺ block were not confirmed from a fetched source in this session.

---

## 2. How many vesicles release per spike? (release probability, failures, multivesicular release)

### Takeaway
At a typical small central bouton, **a single spike most often releases zero or one vesicle**. Failures exceed 50% at many CA1 contacts. Showing several vesicles fusing at once on most spikes is **not representative**. Multivesicular release does happen and depends on release probability, but it is not the typical picture for a single spike at a low-p synapse.

### Cited Findings
- At individual CA1 contacts, **more than half** of arriving spikes fail to evoke any postsynaptic response. The main cause is probabilistic release at low-capacity synapses, not axonal failure. — [Allen & Stevens 1994, PNAS](https://pmc.ncbi.nlm.nih.gov/articles/PMC45023). Caveat: much of this work was done at room temperature with minimal stimulation. — [later critique](https://www.eneuro.org/content/early/2020/08/26/ENEURO.0521-19.2020.full.pdf)
- Per-synapse release probability is linked to per-vesicle probability by **Pr = 1 − (1 − Pv)^N**. Release probability scales with active-zone size. — [Holderith et al. 2012 / follow-up text](https://pmc.ncbi.nlm.nih.gov/articles/PMC6589975)
- Release probability varies widely between single synapses, even from the same axon. Neighbouring synapses on one dendritic branch have similar p, set by local dendritic activity. — [Branco & Staras 2009, Nat Rev Neurosci](https://link.springer.com/article/10.1038/nrn2634); [Branco et al. 2008, Neuron](https://synapseweb.clm.utexas.edu/sites/default/files/synapseweb/files/2008neuronbrancogodalocaldendriticactivitysetsreleaseprob.pdf)
- "One site, one vesicle" was the accepted view for decades. Multivesicular release (MVR) is now well documented and is more likely when p is high. Univesicular release still holds at many central synapses. Schaffer collateral boutons typically release single vesicles under low-Pv conditions. — [eLife 2019](https://cdn.elifesciences.org/articles/47434/elife-47434-v2.pdf); [Christie & Jahr, J Neurosci 2006](https://www.jneurosci.org/content/jneuro/26/1/210.full.pdf); [bioRxiv 2020](https://www.biorxiv.org/content/10.1101/2020.08.02.232850v3.full.pdf)
- Release at single glutamatergic synapses follows binomial statistics when vesicular events are counted directly. — [PubMed 27053208](https://pubmed.ncbi.nlm.nih.gov/27053208/)
- In vivo, release probability at the calyx of Held is much lower than in standard slices. **1.2 mM external Ca²⁺** reproduces the in vivo values, while slices typically use 2 mM or more. — [Forsberg et al. (human CSF ionized Ca²⁺ ≈ 1.0 mM)](https://discovery-pp.ucl.ac.uk/10072062/3/Forsberg_Ionized%20calcium%20in%20human%20cerebrospinal%20fluid%20and%20its%20influence%20on%20intrinsic%20and%20synaptic%20excitability%20of%20hippocampal%20pyramidal%20neurons%20in%20the%20rat.pdf); [calyx in vivo comparison (search record)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6675184)

### Inferences
- **The sim's draw:** N = 6 docked, p = 0.4 per vesicle (`synapse.js:123–126`). My calculation of the binomial gives P(0) = 4.7%, P(1) = 18.7%, P(≥2) = 76.6%, with a mean of 2.4 vesicles per spike. Real CA1-like synapses fail more than 50% of the time. So the sim shows failures about 10× too rarely and multi-vesicle release far too often.
- **Suggested draw:** Pv ≈ 0.1 with N = 6 gives P(0) = 53%, P(1) = 35%, P(≥2) = 11% (mean 0.6), which matches Allen & Stevens. Pv ≈ 0.15 gives P(0) = 38%, P(1) = 40%, P(≥2) = 22%.
- **Teaching problem:** an honest Pv means the guided tour will usually show a failure. Two options: (a) the first tour run is forced to release exactly one vesicle, labelled "this time, one vesicle released", and "Fire again" runs the real odds afterwards with a running tally; or (b) show 3–5 neighbouring boutons firing at once, so some release and some fail. Both stay truthful if the narration states the odds.
- The Math panel line "Each docked vesicle releases with probability p ≈ 0.1–0.9" mixes up **per-synapse** Pr (≈ 0.05–0.9) with **per-vesicle** Pv, which is lower.

### Gaps
- I did not get full text for Branco & Staras 2009, so I cannot quote its numeric Pr distribution (the commonly cited median is ~0.2–0.3 for hippocampus; unverified here).
- The claim from Rudolph et al. 2015 that MVR is the dominant mode in human cortex is second-hand (cited by the eLife paper) and was not verified.

---

## 3. Calcium: how much enters, where, and does the concentration rise locally?

### Takeaway
Ca²⁺ enters through channels clustered a few tens of nm from the docked vesicles. For tens to hundreds of µs it forms tiny, intense **nanodomains** (~100 µM at 10 nm), which drop off sharply with distance (~10 µM at 100 nm). The bulk bouton Ca²⁺ rises far less, and that residual Ca²⁺ drives short-term plasticity. Release depends steeply on Ca²⁺, with a cooperativity of about 4.

### Cited Findings
- Coupling is "nanodomain" when the channel-to-sensor distance is under 100 nm. At mature cortical synapses it is ~10–20 nm. At the frog NMJ, fusion may be driven by Ca²⁺ through only one or two channels. — [Eggermann et al. 2012](https://pmc.ncbi.nlm.nih.gov/articles/PMC3617475)
- Rule of thumb: ~100 µM at 10 nm and ~10 µM at 100 nm from an open channel. At the calyx, sensors see at least tens of µM. — [Frontiers Mol Neurosci 2018 review](https://www.frontiersin.org/journals/molecular-neuroscience/articles/10.3389/fnmol.2018.00494/full)
- Fast release needs primed vesicles tightly co-localized with Ca²⁺ channels, organized by RIM. — [Südhof 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3866025)
- At the calyx of Held (a giant terminal), **~1 pC** of Ca²⁺ charge enters per AP. My calculation: that is ≈ 3 × 10⁶ Ca²⁺ ions, spread across hundreds of active zones. — [Borst & Sakmann (secondary citation in search record)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2269650)
- Release scales roughly with the 4th power of extracellular Ca²⁺ (Dodge & Rahamimoff 1967). This is cited in the project's own spec (§11) and is standard textbook material, but I did not re-fetch it in this session (see Gaps).

### Inferences
- The sim's Ca²⁺ channels sit **between** docked vesicles (channels at x = −4.3…4.5, vesicles at x = −5.4…5.6; `synapse.js:39, 74`). The channel-to-vesicle-centre distance is ~1.1 units ≈ 19 nm, which matches nanodomain coupling. **This is correct and worth keeping.**
- The sim shows ~5 Ca²⁺ ions entering (3.2 ions/s over ~1.5 s; `synapse.js:146–157`), which then wander anywhere in the bouton up to y = 8.5 (~150 nm) (`synapse.js:103`). That is fine as a symbolic count. What is misleading is (a) Ca²⁺ lingering as free ions that drift up to the reserve vesicles, and (b) the lack of any link between a Ca²⁺ arrival and a vesicle fusing. Fusion times are drawn in `start()` (`synapse.js:120–128`) before any Ca²⁺ has entered.
- A faithful visual would show a bright, short-lived Ca²⁺ cloud (~20–30 nm across) at each open channel mouth. A vesicle fuses only if a cloud next to it lit up. The cloud should vanish within a few frames after the channel closes, because buffers and diffusion dissipate it. Optionally add a faint, lasting bouton-wide glow for "residual Ca²⁺" (relevant to facilitation).

### Gaps
- I found no source giving the number of Ca²⁺ ions that enter a small cortical bouton per AP, or the Cav open probability per AP. These should stay symbolic and be labelled as such.
- I found no source in this session for the fraction of entering Ca²⁺ captured by buffers.
- Dodge & Rahamimoff 1967 was not re-verified here.

---

## 4. In the cleft: concentration, diffusion, binding and unbinding, receptor occupancy

### Takeaway
Glutamate spreads across the cleft in about a microsecond and reaches ~1 mM briefly, then is gone within a few ms. **Most released molecules never bind a receptor.** A single vesicle typically opens only ~10–70 AMPA receptors, and hippocampal AMPA receptors are not saturated by one quantum. Glutamate does **bind briefly and unbind** from AMPA receptors (sub-ms dwell), which is correct to show. NMDA receptors hold glutamate far longer.

### Cited Findings
- Peak ~1.1 mM, τ ≈ 1.2 ms (Clements 1992). Later estimates: 1–5 mM, with τ ≈ 100 µs and ~2 ms. The decay of AMPA current is largely set by glutamate **dissociating** from the receptors. — [Clements et al. 1992](https://blabbucket.s3.amazonaws.com/websiteContent/courses/synapses+%26+circuits/Lecture03/ClementsEtAl_1992.pdf); [Clements 1996](https://data.zhenzhi.com/details/1/889454608)
- At hippocampal spines, glutamate from a single AP occupies only a **small fraction** of receptors, so they are not saturated (Nimchinsky et al. 2004). Cerebellar synapses show more saturation. — [search summary of PMC6705515/PMC3086544 and related](https://pmc.ncbi.nlm.nih.gov/articles/PMC6705515); [core.ac.uk cerebellar study](https://core.ac.uk/download/33021539.pdf)
- About **10–70 AMPA receptors open per vesicle**, against 8–40 counted by immunogold at some synapses. — [BioNumbers 111653](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=111653)
- AMPA receptors are tetramers whose single-channel conductance **steps up as more glutamates bind** (Rosenmund, Stern-Bach & Stevens 1998). Later work: **at least two agonist-bound subunits are needed for opening**, and the receptor has subconductance levels. — [Rosenmund et al. 1998 record](https://cris.huji.ac.il/en/publications/the-tetrameric-structure-of-a-glutamate-receptor-channel/); [JGP 2019, TARP modulation](https://rupress.org/jgp/article/132551/Mechanism-of-modulation-of-AMPA-receptors-by-TARP)
- AMPA deactivation τ ≈ 0.5–0.6 ms after a brief pulse. — [Silver et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC1158958); [PMC6772485](https://pmc.ncbi.nlm.nih.gov/articles/PMC6772485)
- Diffusion coefficient in and around the cleft is ≈ 0.3–0.65 µm²/ms. Realistic cleft geometry can slow exit considerably. — [Physoc abstract](https://www.physoc.org/abstracts/diffusion-of-glutamate-in-the-synaptic-cleft/); [Salk Monte Carlo model](https://papers.cnl.salk.edu/PDFs/Monte%20Carlo%20Model%20of%20Background%20Glutamate%20Spillover%20in%20the%20Hippocampus%202004-3291.pdf); [rod synapse JGP](https://rupress.org/jgp/article/157/3/e202413746/277296/The-architecture-of-invaginating-rod-synapses)

### Inferences
- **The sim's transmitter diffusion is about 1000× too slow relative to its other steps.** Code: an OU velocity with τ = 0.3 s and noise σ = 1.6 (`synapse.js:194`) gives D ≈ σ²τ²/2 ≈ 0.115 units²/s ≈ 35 nm²/s (my calculation). Reaching a binding site ~1 unit away takes ~4 s of screen time. Meanwhile the spike-to-fusion step takes ~1 s of screen time (flash at 0.4 s, fusion from 1.3 s). In reality fusion takes ~60–150 µs and crossing takes ~1 µs, so crossing should be about 100× **faster** than fusion, not 4× slower. This is the "floating" the owner calls janky, and it is the single largest accuracy error in stage 10.
- The sim lets a receptor open when **one** molecule is bound (`rc.bound > 0`, `synapse.js:227`), and it accepts up to 2 molecules (`synapse.js:202`). Better: require 2 bound to open, and let a third or fourth binding brighten the pore (subconductance → full conductance).
- The sim has 10 molecules per vesicle and 7 receptors with capture radius √0.5 ≈ 0.71 units ≈ 12 nm (`synapse.js:204`). A large share of released molecules can bind, which hides the real point that most glutamate never binds. Fix: shrink the capture radius, and/or show many more molecules per vesicle (cheap with InstancedMesh: 200–500 per vesicle is feasible) so that most visibly spread out unbound.
- "Bind briefly, then unbind" is **correct** for AMPA. The sim's dwell of 1.2 s (`synapse.js:216`) maps to ~0.2–0.6 ms at a 2,000–5,000× slowdown, consistent with τ_deact ≈ 0.5 ms. Keep it, but make dwell times random (exponentially distributed) rather than fixed.
- Rebinding is allowed until 3 s after release (`synapse.js:202`). That is acceptable, because rebinding happens while cleft glutamate is still high, but it should be rare.

### Gaps
- No fetched source gave the size of a glutamate molecule. It is sub-nanometre (a small amino acid), but I did not verify a figure.
- The height of the AMPA receptor's extracellular domains (the sim puts the binding site ~13 nm above the membrane, `synapse.js:95`) was not verified in this session.

---

## 5. The postsynaptic response: which ions, how big, and does one synapse fire the next neuron?

### Takeaway
AMPA receptor channels are **non-selective cation channels**: Na⁺ flows in and K⁺ flows out, with a reversal near 0 mV. At rest the Na⁺ influx dominates, so the net current is inward and the membrane depolarizes. A single synaptic connection produces a soma EPSP of roughly **0.3–1.7 mV** (often under 1 mV). That is far below the ~30 mV needed to reach threshold, so **one synapse almost never fires the next neuron** in cortex. Inhibitory GABA_A receptors are Cl⁻ channels with a reversal near rest or below it (about −70 to −80 mV), so they hyperpolarize or shunt. The NMJ is the classic exception: each nerve spike reliably fires the muscle.

### Cited Findings
- AMPA receptors are permeable to Na⁺ (influx) and K⁺ (efflux), with a reversal ≈ 0 mV and a nearly linear I–V. Net Na⁺ influx at rest depolarizes the cell. — [Wikipedia: AMPA receptor](https://www.Wikipedia.org/wiki/AMPAR); [MIT OCW HST.131 problem set](https://ocw.iti.hr/courses/health-sciences-and-technology/hst-131-introduction-to-neuroscience-fall-2005/assignments/todherr_adv_ps3.pdf)
- Chloride reversal is typically ~−75 to −80 mV, and Cl⁻ channels (glycine; GABA_A by the same logic) mediate fast IPSPs. Medium-quality source (study notes). — [knowt notes](https://knowt.com/note/bc187959-ee47-461c-8912-6a1d80c435b1/Transmitter-Action-Reversal-Potentials)
- Unitary EPSPs between L2/3 pyramidal cells: mean ~1.0 mV (CV 0.33), range across studies 0.3–1.7 mV. Most cortical unitary EPSPs are under 1 mV, and pyramidal targets average ~0.5 mV. — [PMC1819447](https://pmc.ncbi.nlm.nih.gov/articles/PMC1819447); [PMC2343144](https://pmc.ncbi.nlm.nih.gov/articles/PMC2343144); [Jouhanneau et al.](https://edoc.mdc-berlin.de/id/eprint/17368/1/17368oa.pdf)
- Single pyramidal→pyramidal unitary EPSPs did not detectably change the target's firing in slices. Some L4 spiny-cell connections occasionally evoke spikes. — [PMC2343144](https://pmc.ncbi.nlm.nih.gov/articles/PMC2343144); [PMC2269646](https://pmc.ncbi.nlm.nih.gov/articles/PMC2269646)
- The integrated sum of excitatory and inhibitory inputs across many contacts decides whether the postsynaptic neuron fires. This is a standard teaching point. — [flipeducation curriculum page](https://flipeducation.ai/curriculum/gb/biology/year-13/synaptic-transmission)
- **NMJ (ACh):** a quantum holds **fewer than 10,000 ACh molecules** (upper bound). Each ACh molecule produces a net flow of at least ~3,000 univalent ions. — [Kuffler & Yoshikami 1975, J Physiol](https://pmc.ncbi.nlm.nih.gov/articles/PMC1348438). The NMJ safety factor is ~3.5 (rat soleus) to ~5 (EDL). — [PMC1159367](https://pmc.ncbi.nlm.nih.gov/articles/PMC1159367). Quantal content estimates vary widely (~60 to 200–300) by species and method. — [same search set; treat as indicative](https://www.bohrium.com/en/sciencepedia/feynman/keyword/endplate_potential_(epp))

### Inferences
- Going from −65 mV to roughly −50 to −55 mV (spike initiation in the axon initial segment; the sim's own model turns at ~−57 mV) takes ~10–15 mV. One study reports a somatic threshold of ~−32 mV in vivo. Either way, it takes **tens of coincident unitary inputs** (my arithmetic). Stage 2's math panel already says "tens of near-simultaneous inputs". Stage 10 should echo it in the body text.
- Showing Na⁺ only, in amber, is an acceptable simplification. It is better to show a single K⁺ (cyan) leaving through the same pore now and then, which exactly matches the sim's existing colour system. This teaches "non-selective cation channel, net inward". It also heads off the misconception that the receptor is a "sodium channel".
- The sim's postsynaptic glow saturates at 3 open receptors (`synapse.js:234`), which suggests a large response. Scale it as a small, local, fading change, and add a one-line Math readout such as "≈0.5 mV at the cell body: about 1/30 of what is needed to fire".
- NMJ differences to note in the Math panel if the sim is ever generalized: the cleft is wider (~50 nm, with basal lamina; not verified here); acetylcholinesterase in the cleft **destroys** ACh (glutamate is not broken down in the cleft but taken up); there are hundreds of active zones and high quantal content; transmission is reliable (safety factor 3–5).

### Gaps
- No textbook (Kandel or Purves) text was retrievable: the NCBI Bookshelf showed a CAPTCHA, which I did not try to bypass. The ion-selectivity sources are encyclopedia-grade and MIT course material.
- GABA_A-specific reversal and kinetics were not fetched, and the NMJ cleft width and AChE kinetics were not verified.
- Number of synaptic contacts per unitary connection: not sourced.

---

## 6. Clearance and vesicle recycling

### Takeaway
Glutamate is removed by **diffusion out of the cleft** and by **transporters** (EAATs, mostly on astrocytes) that bind it within hundreds of µs. It is not destroyed in the cleft; that only happens at cholinergic synapses, where AChE destroys ACh. Vesicle membrane is retrieved by ultrafast endocytosis (~50–300 ms) at the edge of the active zone, and by slower clathrin pathways (seconds). Vesicles are then refilled and re-primed.

### Cited Findings
- Transporters buffer free cleft glutamate during the first few hundred µs. — [Diamond & Jahr 1997 record](https://www.scilit.net/publications/5374ccc2c5a79bc121804018238cf70d)
- Clearance is biphasic, ~100 µs and ~2 ms. — [Clements 1996](https://data.zhenzhi.com/details/1/889454608)
- Ultrafast endocytosis occurs 50–100 ms after the stimulus at the edges of the active zone, ~200× faster than clathrin-mediated endocytosis. No intact vesicles were recovered, which argues against kiss-and-run at these synapses. — [Watanabe et al. 2013](https://jorgensen.biology.utah.edu/%20%20MANUSCRIPTS%20pdfs/2013%20Watanabe%20ultrafast%20mouse+sup.pdf); [Imoto et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4990539)
- SNARE/SM complexes are disassembled and recycled after fusion. — [Südhof 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3866025)

### Inferences
- The sim fades transmitter **in place** after 4 s (`synapse.js:209`). That reads as "it evaporates". Better: molecules leave through the open edges of the cleft. At the edge, an astrocyte process (a thin outline in the structure colour) carries transporter shapes that capture molecules. A one-line note says it is recycled (the glutamate–glutamine cycle, not verified here).
- The sim's full-collapse fusion (the vesicle sinks and flattens; `synapse.js:161–167`) is an acceptable depiction. Optionally show a small pit pinching off at the active-zone edge ~50–100 ms later (a "+50 ms" time-skip card), and a reserve vesicle stepping in to dock.

### Gaps
- EAAT subtype localization and the turnover rate per transporter were not sourced in this session.

---

## 7. Acceptable versus misleading scale compressions

### Takeaway
Making molecules and ions much larger and far fewer is acceptable if it is disclosed. Distorting **relative** timing (slow transmitter "floating"), **relative** geometry (a cleft wider than half a vesicle, widening across the active zone) or **statistics** (most spikes releasing several vesicles) teaches wrong physics and should be fixed.

### Cited Findings (sim geometry and timing read from code)
- Vesicle diameter 2.3 units (VR = 1.15) — [synapse.js:38](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js). Cleft between outer leaflets at x = 0 is 2.0 units (PRE_Y = 1, POST_Y = −1), which is **≈ 35 nm**. At the outer docked vesicles (x ≈ ±5.5) it is ≈ 3.9 units ≈ **68 nm**, because both membranes curve away (R_PRE = 21, R_POST = 13) — [synapse.js:19–21](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js). Real: ~20 nm, roughly uniform across the PSD (project spec §11; [Frontiers model, Hc = 20 nm](https://www.frontiersin.org/journals/cellular-neuroscience/articles/10.3389/fncel.2021.707813/pdf)).
- Membrane leaflet separation 0.38 units ≈ 6.6 nm — [synapse.js:31](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js). This is plausible for a bilayer.
- Transmitter dot radius 0.13 units (≈ 4.5 nm across); 10 molecules per vesicle — [synapse.js:54, 58](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js). Real: a few thousand per vesicle ([BioNumbers 108622](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=108622)), so the sim's ratio is ~1 : 360–800.
- Six docked and four reserve vesicles, versus ~10 docked and ~200 total in reality — [synapse.js:36–40](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js); [Schikorski & Stevens 1997](https://pmc.ncbi.nlm.nih.gov/articles/PMC6573206).
- Scene width x ∈ [−12, 12] ≈ 420 nm, and the docked-vesicle row spans ≈ 190 nm — [synapse.js:30, 39](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js).
- Time in slowed seconds: AP flash peaks at 0.4 s; Ca²⁺ channels open 0.3–1.9 s; fusions start at 1.3–1.5 s, then every 0.45 s; each fusion takes 1.1 s; transmitter appears ~0.5 s into fusion; binding stops after 3 s; fading starts at 4 s — [synapse.js:123–216](file:///Users/aeronite/Personal%20Projects/neuron-firing/js/synapse.js).

### Inferences
**Acceptable (keep, but disclose in Math):**
- Molecules and ions enlarged roughly 5–10× and shown in counts of ~1/100–1/1000.
- Fewer reserve vesicles. Better still, add a dim, smaller cluster to suggest "~200, most unused".
- Fixed per-step slowdown factors, provided the **order** of durations is preserved: crossing ≪ fusion lag < Ca²⁺ current < receptor open time < cleft clearance ≪ EPSP ≪ endocytosis.
- Vesicle fusion drawn as full collapse.

**Misleading (fix):**
1. Transmitter crossing in seconds while fusion takes 1 s. This reverses the true order (crossing is ~100× faster than the Ca²⁺→fusion lag).
2. A cleft of 35–68 nm that **widens across the active zone**. Real appositions are flat and parallel across the active zone and PSD (~200–400 nm), then open at the edge. The vesicle-to-cleft ratio should be ~2 : 1 (40 : 20 nm); the sim has 2.3 : 2.0 at the centre.
3. Release odds: about 77% of runs show ≥2 vesicles fusing (§2).
4. Fusion predetermined and unlinked from Ca²⁺ arrival (§3).
5. Receptors opening on one molecule, and a large fraction of transmitter binding (§4).
6. Clearance as fading in place, with no transporters or astrocyte (§6).
7. Receptor channels drawn with the same stave geometry as the Ca²⁺ channels (`staveG` shared; `synapse.js:73, 77, 89`). This visually equates a ligand-gated receptor with a voltage-gated channel. A distinct shape, with large extracellular domains reaching into the cleft and the binding sites on them, would be more truthful, and it is the "not a simple lock" point.
8. Sequential fusions every 0.45 s (≈ 90–225 µs at a 2,000–5,000× slowdown) are acceptable for MVR. With correct odds this will rarely matter.

### Gaps
- No education-research source was found that specifically documents misconceptions such as "transmitter floats slowly" or "receptors are locks". The only study found ([TUSED study](https://tused.org/index.php/tused/article/download/90/52/111)) reports general difficulty integrating neurotransmission concepts. Practice materials flag confusion about where the Ca²⁺ channels are (they are presynaptic) and the belief that "more transmitter = more activity" ([Varsity Tutors](https://varsitytutors.com/ap_biology-help/understanding-neurotransmitters)). Treat these misconception claims as low-evidence.

---

## 8. Line-by-line audit of stage 10 (visuals and text)

### Takeaway
The structure is sound: Ca²⁺ channels at the active zone, binomial release, failures possible, brief binding, clearance. The main errors are: transmitter diffusion ~1000× too slow relative to the rest; release odds too generous; the cleft geometry; one-ligand opening; fusion not caused by Ca²⁺ on screen; the Math line conflating Pr with Pv; the "0.5–1 ms" delay; and the narration's "synapse (a narrow gap)".

### Cited Findings
Verdicts: **C** = correct · **A** = oversimplified but acceptable · **W** = wrong or misleading.

| Where | What the sim says or shows | Verdict | Fix | Basis |
|---|---|---|---|---|
| `narration.js:154` | "the spike opens calcium channels and calcium (Ca²⁺) wanders in" | A | Fine, and consistent with the random-walk rule in `ions.js`. Optionally: "...rushes in through them, making a tiny cloud right beside the vesicles." | §3 |
| `narration.js:155` | "Calcium triggers vesicles ... to merge with the membrane; how many is down to chance." | C | Add the odds: "often none, usually one." | §2 |
| `narration.js:155` | "drifts across the synapse (a narrow gap)" | **W** (×2) | "Drifts" implies slow and directed. The *synapse* is the whole junction; the gap is the *synaptic cleft*. Use: "spreads across the synaptic cleft (a gap about 20 nm wide) in under a millionth of a second". | §1, §4 |
| `narration.js:155` | "briefly opens channels on the next neuron, and is then cleared away" | C/A | Add what flows and how big: "...opens channels that let Na⁺ in (and some K⁺ out), nudging the next neuron's voltage up by under a millivolt: one synapse alone cannot make it fire. The messenger then diffuses away and is pumped into helper cells." | §5, §6 |
| `narration.js:156–157` (bodyNone) | "Real synapses often fail like this; reliability comes from having many of them." | C | Keep. Make the sim's odds match this (currently a 4.7% failure rate). | [Allen & Stevens 1994](https://pmc.ncbi.nlm.nih.gov/articles/PMC45023) |
| `narration.js:161` | "Ca²⁺ is about 2 mM outside and 0.0001 mM inside ... E_Ca ≈ +130 mV" | A | 2 mM is a slice value. In vivo it is ~1.0–1.2 mM ([Forsberg](https://discovery-pp.ucl.ac.uk/10072062/3/Forsberg_Ionized%20calcium%20in%20human%20cerebrospinal%20fluid%20and%20its%20influence%20on%20intrinsic%20and%20synaptic%20excitability%20of%20hippocampal%20pyramidal%20neurons%20in%20the%20rat.pdf)), giving E_Ca ≈ +125 mV (my Nernst calculation at 37 °C, 100 nM inside). Write "about 1.2 mM in the brain (2 mM in lab slices)". | §2 |
| `narration.js:162` | "Release rises roughly with the 4th power of Ca²⁺ entry (Dodge & Rahamimoff 1967)" | A | Dodge & Rahamimoff varied *extracellular* Ca²⁺ at the frog NMJ. Write "≈ 4th power of calcium (Dodge & Rahamimoff 1967), because about 4 Ca²⁺ must bind the sensor". (Not re-verified here.) | §3 Gaps |
| `narration.js:162` | "Each docked vesicle releases with probability p ≈ 0.1–0.9 per spike." | **W** | Conflates per-synapse Pr with per-vesicle Pv. Write: "Each synapse releases at least one vesicle with probability ≈ 0.1–0.9 (often ≈ 0.2–0.5 in cortex/hippocampus; more than half of spikes fail at many CA1 contacts). Per docked vesicle it is lower: Pr = 1 − (1 − Pv)^N." | §2 |
| `narration.js:163` | "A vesicle is about 40 nm wide and holds about 2,000–5,000 glutamate molecules." | A | Estimates run from ~3,600 to ~8,000, and there is no direct central measurement. Write "a few thousand (estimates ≈ 3,600–8,000)". | [BioNumbers](https://bionumbers.hms.harvard.edu/bionumber.aspx?id=108622) |
| `narration.js:163` | "The gap is about 20 nm." | C | Make the scene match it (see synapse.js:19). | §7 |
| `narration.js:163` | "Total synaptic delay ≈ 0.5–1 ms." | **W** (dated) | At body temperature it is ≈ 0.15–0.5 ms. Sabatini & Regehr measured 150 µs from the start of the presynaptic AP to the start of the postsynaptic current. 0.5–1 ms is a room-temperature/NMJ-era figure. Add: "Crossing the gap takes about a microsecond; most of the delay is calcium channels opening and vesicle fusion." | [Sabatini & Regehr 1996](https://sabatini.hms.harvard.edu/publications/timing-neurotransmission-fast-synapses-mammalian-brain) |
| `narration.js:164` | "The number released is a binomial draw" | C | Also show this run's N, Pv and k, plus a running tally of failures/1/2+ across "Fire again" presses. | — |
| `synapse.js:14–15` (header) | "Sizes are roughly to scale ... vesicle ≈ 40 nm, cleft ≈ 20 nm" | **W** | The code gives a cleft of ≈ 35 nm at the centre and ≈ 68 nm at the vesicle row (§7). | code |
| `synapse.js:12` (header) | receptors "pass Na⁺" | A | Non-selective: Na⁺ in, K⁺ out, net inward. | §5 |
| `synapse.js:19–21` | PRE_Y = 1, POST_Y = −1, R_PRE = 21, R_POST = 13 | **W** | Flat parallel membranes across \|x\| ≲ 7 (the AZ/PSD), separation ≈ 1.15 units (20 nm if 1 unit = 17.4 nm), curving away only beyond the PSD edge. E.g. PRE_Y = 0.58, POST_Y = −0.58, with a piecewise function that is flat inside \|x\| < 7. Move vesicles, channels and receptors to match. | §7 |
| `synapse.js:36–40, 50–51` | 6 docked + 4 reserve vesicles | A | Keep 6–10 docked. Add a dim cluster of ~20–40 smaller-looking reserve vesicles further up, to convey a pool of ~200. | [Schikorski & Stevens](https://pmc.ncbi.nlm.nih.gov/articles/PMC6573206) |
| `synapse.js:54, 58` | 10 molecules per vesicle, dot radius 0.13 | A | Raise to ~100–300 per vesicle (InstancedMesh makes this cheap), shrink the dots to ~0.05–0.07, and state "each dot ≈ 10–30 molecules". The spreading cloud then looks like a cloud, and most molecules visibly never bind. | §4 |
| `synapse.js:70–82` | Ca²⁺ channels between docked vesicles, ~19 nm from the vesicle centres | **C** | Keep. This is the nanodomain arrangement. | §3 |
| `synapse.js:73, 77, 89` | Receptors reuse the Ca²⁺ channel stave geometry | A/W | Give receptors a distinct silhouette: a pore in the membrane plus large extracellular "clamshell" binding domains reaching ~⅔ of the way into the cleft (height not verified here), with 4 binding sites. | §4 Gaps |
| `synapse.js:86` | 7 receptors | A | Cluster them opposite the docked vesicles (the nanocolumn), with a few outside the cluster. | [Tang 2016](https://ideas.repec.org/a/nat/nature/v536y2016i7615d10.1038_nature19058.html) |
| `synapse.js:102–107` | 16 Ca²⁺ ions with their home in the cleft; once inside they wander up to y = 8.5 | A | Ca²⁺ does come from the extracellular side, so the cleft is a valid source. Inside, replace long-wandering ions with a bright nanodomain cloud that fades within a few frames of the channel closing, plus a faint residual glow. | §3 |
| `synapse.js:120–128` | `start()` pre-draws fusions with p = 0.4 before any Ca²⁺ enters | **W** | (a) Lower Pv to ≈ 0.1–0.15 (§2). (b) Make causality visible: each docked vesicle's draw happens when the Ca²⁺ cloud at its neighbouring channel peaks, and only that vesicle can fuse. | §2, §3 |
| `synapse.js:126` | Fusion at 1.3 + k·0.45 s | A | Fine for MVR timing. With a 1-vesicle-typical draw, it becomes mostly moot. | §2 |
| `synapse.js:138` | Membrane flash for the AP arrival | C | Keep. | — |
| `synapse.js:140–145` | All 5 Ca²⁺ channels open for 1.6 s | A | Let each channel open stochastically and briefly (flickers), so that some vesicles have no open neighbour this time. That is the physical reason for failures. | §3 |
| `synapse.js:159–177` | Vesicle sinks and flattens into the membrane over 1.1 s; transmitter released at 45% | A | Show a fusion pore opening first (a narrow neck through which molecules stream), then collapse. Shorten fusion relative to Ca²⁺ entry. | §1 |
| `synapse.js:180–182` | `if (!v.released) v.released = false;` | — | A no-op line (code tidiness, not science). | code |
| `synapse.js:174` | Released molecules get an initial downward velocity −0.4 | A/W | Transmitter has no directed push. Start with zero mean velocity and let diffusion do it; in a 20 nm slab it reaches the far side immediately anyway. | §4 |
| `synapse.js:194` | OU random walk, D ≈ 0.115 units²/s | **W** | The biggest problem. Crossing should take ≲ 0.1–0.2 s of screen time even in slow motion. Either raise D ~100–1000× (σ ≈ 16–50 with τ = 0.03 s), or, better, play a separate "ultra-slow-motion" sub-phase with an on-screen clock ("+0.5 µs ... +1 µs") during which the cloud fills the cleft, then resume normal slow-motion. Do not let molecules visibly "float". | §1, §4 |
| `synapse.js:200–205` | Capture radius √0.5 ≈ 0.71 units (≈ 12 nm); up to 2 per receptor; binds only if age < 3 s | A | Shrink the radius to ~0.3. Allow up to 4 per receptor. Binding happens only while local concentration is high (fine as is). | §4 |
| `synapse.js:209` | Cleared by fading in place after 4 s | **W** (visual) | Molecules exit at the cleft edges and are taken up by transporters on an astrocyte process drawn at the edge. Fade happens only after uptake. Timing: most gone within ~1–2 ms of real time. | §6 |
| `synapse.js:211–216` | Bound molecules let go after a fixed 1.2 s and can rebind | A | Use an exponential random dwell (mean ≈ 0.5 ms real); rebinding is rare. Correct concept: binding is brief and reversible, and the transmitter never enters the cell. | §4 |
| `synapse.js:227` | Receptor opens when ≥1 molecule is bound | **W** | Open when ≥2 are bound; brighten the pore further with 3–4 (subconductance → full). | §4 |
| `synapse.js:230` | Amber pore glow = Na⁺ | A | Add occasional amber dots entering and rare cyan K⁺ dots leaving the same pore. | §5 |
| `synapse.js:234–235` | Postsynaptic glow saturates at 3 open receptors | A/W | Keep the glow local and modest, and add a tiny voltage readout ("+0.5 mV at the cell body; ~15–30 mV needed to fire"). | §5 |
| `tour.js:148` | Stage 10: dur 11 s, animDelay 6 s | A | With faster crossing, keep the duration but give the time to the slow-motion clock and the EPSP/tally. Consider splitting into 10a (Ca²⁺ → fusion) and 10b (cleft → receptors → clearance). | — |
| `tour.js:182, 489` | Shows `bodyNone` 3 s after start if no release | C | Keep. With honest odds this text will appear often, so make it encouraging and statistical ("about half of spikes at a synapse like this release nothing"). | §2 |
| Spec `NEURON_FIRING_SPEC.md:288–291` | Microdomains of 10–100 µM; fusion in ~0.1–0.2 ms; crossing in ~10 µs; 0.3–1 mV at soma | C/A | Consistent with the sources, except crossing (~1 µs by calculation) and Pv (see narration.js:162). | §1–§5 |

### Inferences
- **Order of fixes by impact on "janky" and on truth:** (1) faster cleft diffusion with an honest µs clock; (2) a flat 20 nm cleft; (3) honest release odds with first-run handling plus a tally; (4) Ca²⁺ nanodomain → neighbouring-vesicle causality; (5) two ligands to open, most transmitter unbound, a distinct receptor shape; (6) edge exit plus astrocyte uptake; (7) the Math panel corrections (Pr vs Pv, the delay, Ca²⁺ levels, molecule counts); (8) the narration wording ("synaptic cleft", ion flow, EPSP size).
- **Suggested piecewise time map,** reusing the `makeWarp` idea from `tour.js`. Real → screen: AP arrival + Ca²⁺ current (0–300 µs) → ~3 s. Ca²⁺→fusion lag (~60 µs) → ~1 s. Fusion pore + cleft fill (~1–5 µs) → ~1.5 s, with a "µs" clock and a "slowed a further 100×" badge. Receptor opening and current (0.2–3 ms) → ~3 s. Clearance tail (~2 ms) → ~1.5 s. Then a "+20 ms" card for the soma EPSP and an optional "+50 ms" card for endocytosis. Put a visible time ruler on screen so the variable slowdown is disclosed, not hidden.

### Gaps
- I could not run the sim in a browser this session to time events on screen. Timings were derived from the code; screenshot `screenshots/wip/walk/w061_s10_t19.3.png` was viewed and shows a zero-release run with all 10 vesicles intact and Ca²⁺ ions still scattered through the cleft at t = 19 s.
- Textbook passages (Kandel, Purves) were not retrievable (NCBI Bookshelf showed a CAPTCHA). Key numbers rest on primary papers and reviews instead.
