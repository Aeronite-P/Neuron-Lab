# Stage 9: Saltatory conduction along a myelinated axon (physiology + audit of the sim)

Scope note: mammalian CNS/PNS axons are the default. Where the sim uses squid Hodgkin–Huxley (HH) kinetics, that is flagged. Code citations are local files in `/Users/aeronite/Personal Projects/neuron-firing/`. I also ran the sim's own stage 9 cable model in node (`js/model.js`, same parameters as `js/tour.js:73-74`) to measure what it actually computes. The probe scripts are in the session scratchpad: `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/probe9.js` and `/private/tmp/claude-501/-Users-aeronite/80f8cbcb-790a-4cbf-aa3b-7b5785ad0d24/scratchpad/probe9b.js`. Those numbers are labelled "[sim model run]".

Budget caveat: several primary papers (Huxley & Stämpfli 1949, Cohen et al. 2020, Kole et al. 2008, McIntyre et al. 2002) were reached only through abstracts, model-database pages or citing reviews, not their full text. Each place where that matters is flagged.

---

## Q1. What actually happens: AIS initiation, passive spread under myelin, regeneration at nodes. Is "jumping" accurate, and what is the modern view?

### Takeaway
The spike starts at the distal axon initial segment (AIS) and is regenerated only at nodes of Ranvier. Between nodes, current flows passively but continuously, and the internode still takes real time to charge (about 20 µs per internode in rat fibres at 37 °C). Because the spike lasts much longer than one internodal delay, it covers many internodes at once: its rising phase alone can span about 25 nodes. "Jumps" is fair only for where the spike is *regenerated*. It is wrong if it implies a small packet hopping from gap to gap. Newer work (Cohen et al. 2020) adds a second current path: a conductive periaxonal space under the myelin, so the internodal axon membrane does charge, with attenuated waves that lag behind the nodal spikes.

### Cited Findings
- **Initiation site.** Distal AIS Nav1.6 channels drive spike initiation, and proximal AIS Nav1.2 channels support backpropagation into the soma (cortical pyramidal neurons; quantitative immunostaining plus axonal bleb recordings plus modelling) — [Hu et al. 2009, Nat Neurosci 12:996 (ModelDB entry)](https://modeldb.science/123897); summary in [ION/CAS news release](https://english.ion.ac.cn/News/ResearchNews/2015year/200907/t20090730_216530.html).
- **AIS needs high Na⁺ density.** Models need about 2,500 pS/µm² of Na⁺ conductance at the AIS to reproduce the measured axonal rate of rise, initiation and backpropagation. Density is kept high by anchoring to the cytoskeleton — [Kole et al. 2008, Nat Neurosci 11:178 (abstract, ANU portal)](https://researchportalplus.anu.edu.au/en/publications/action-potential-generation-requires-a-high-sodium-channel-densit/); [PubMed 18204443](https://pubmed.ncbi.nlm.nih.gov/18204443/). (I could not verify the sim's "30–50× the soma" figure from these abstracts; see Gaps.)
- **Classic evidence for saltation.** Huxley & Stämpfli 1949 (frog single fibres) found a large jump in the timing of the action current at each node, plus some delay *within* each internode — [Huxley & Stämpfli 1949, J Physiol 108:315 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1392492). A later paper by Hodler, Stämpfli & Tasaki argued that spread of potential along the myelin sheath, rather than "saltation in time", largely sets internodal conduction time, as summarized in search results pointing to [PMC1195321](https://pmc.ncbi.nlm.nih.gov/articles/PMC1195321/). (Only the abstract and snippet were read; the figures themselves were not checked.)
- **The rising phase alone spans many nodes.** Worked example from the author of *Intermediate Physics for Medicine and Biology*: rise time about 0.5 ms × 85 m/s gives a 42.5 mm upstroke. With internodes of about 1.7 mm, that is about 25 nodes at once. He cites Huxley & Stämpfli's Fig. 13 as showing the upstroke spread over many nodes, and says he prefers "to think of propagation as being nearly continuous" — [Roth, Hobbie & Roth blog, 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html). (Secondary source: a physicist's blog tied to a textbook, not peer-reviewed.)
- **Modern view: double cable / periaxonal nanocircuit.** In rat neocortical L5 pyramidal axons there is a "nanoscale but conductive" periaxonal space, incompletely sealed at the paranodes, that separates the potential across the myelin from the potential across the internodal axon membrane. A double-cable model reproduces "rapid nodal potentials running ahead of attenuated waves in the internodal axolemma", and the submyelin space acts as a second longitudinal conducting pathway — [Cohen et al. 2020, Cell 180 (abstract and highlights)](https://vufind-test.katalog.k.utb.cz/SummonRecord/FETCH-LOGICAL-c554t-b9ed53cc97319ef12eff884000ecebe8444fab5dd75c9d6ac064dd2ee53b35373); model at [ModelDB 260967](https://modeldb.science/260967), which gives the periaxonal resistivity as about 50 Ω·cm.
- **The double cable is now standard in quantitative models.** The McIntyre–Richardson–Grill mammalian fibre model represents nodes, paranodes and internodes explicitly, with a myelin sheath of finite impedance — [McIntyre, Richardson & Grill 2002, J Neurophysiol 87:995](https://scholars.duke.edu/publication/751333).
- **Myelin's main electrical effect.** Myelin cuts internodal capacitance and conductance, so less charge is needed per unit length and propagation is faster. The physicist's framing calls lower effective capacitance the main source of speed — [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html). The project spec, misconception #8, makes the same point — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:356`.

### Inferences
- A faithful picture has three layers at once: (1) a **broad voltage envelope** covering tens of internodes, (2) **discrete sites of inward Na⁺ current** (nodes) firing in sequence about 20 µs apart, and (3) **continuous local-circuit current**: forward inside the axon, out through the membrane ahead, and back outside, with the internode charging smoothly rather than instantly. "Saltatory" describes (2), not (1).
- The textbook phrase "the AP jumps from node to node" is defensible shorthand for "it is *regenerated* only at nodes". As an animation, a single bright dot hopping between gaps is misleading. Roth's estimate and the sim's own model (Q2) both show many nodes depolarized together.
- Cohen et al. 2020 matters for the visuals: in single-cable models, the sim's included, the internodal axon membrane reaches full spike amplitude (Q2 [sim model run]). In the double-cable picture it carries an attenuated, lagging wave. Both are "passive" under the myelin. The single-cable picture is acceptable for teaching, but the internode should not look as "active" as a node.

### Gaps
- I did not read the full text of Cohen et al. 2020, so I have no values for periaxonal width, the percentage attenuation of the internodal wave, or measured velocity. Get these from the paper's results before quoting numbers.
- I could not fetch Huxley & Stämpfli's Fig. 13 to confirm the "upstroke over many nodes" reading directly.
- I found no peer-reviewed study that counts how many nodes are simultaneously above threshold in mammalian fibres. The estimates here are arithmetic (velocity × duration ÷ internode length) plus the sim's own model.

---

## Q2. Real numbers: geometry, speeds, timing, channel densities, AIS composition

### Takeaway
Real internodes are about 0.2–2 mm, roughly 100× the fibre diameter. Nodes are about 1 µm, roughly 1/1000 of an internode. Internodal conduction time is about 20 µs at 37 °C, speed is about 6 m/s per µm of fibre diameter, and a spike lasts a few tenths of a millisecond to about 1 ms. So the voltage wave covers roughly 10–30 internodes. Nodal Na⁺ channel density estimates range from about 1,000 to more than 10,000 per µm², against nearly zero under the myelin. Nav1.6 dominates at nodes and the distal AIS, Nav1.2 the proximal AIS, Kv7 (KCNQ2/3) sits at nodes and Kv1 at juxtaparanodes. In mammals, nodal repolarization relies heavily on TREK-1/TRAAK leak-type K⁺ channels rather than HH-style delayed rectifiers.

### Cited Findings
- **Node length.** Mean 1.08 µm by electron microscopy (n = 46, range 0.7–1.4 µm) in rat optic nerve. With light microscopy the range is 4.4-fold in optic nerve and 8.7-fold in cortex. Node length varies more between axons than along one axon. Modelled effect on conduction speed is about 20% — [Arancibia-Cárcamo et al. 2017, eLife 6:e23329](https://elifesciences.org/articles/23329). Nav1.6 staining scales linearly with node length — [same](https://pmc.ncbi.nlm.nih.gov/articles/5313058).
- **Internodal conduction time.** Mean about 19.7 µs at 37 °C in normal rat ventral-root fibres with internodes of 0.75–1.45 mm. It is much longer and more variable after diphtheria-toxin demyelination — [Rasminsky & Sears 1972, J Physiol (PMC1331198)](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331198). It rises from about 20 µs to about 200 µs before block with anti-galactocerebroside serum — [PMC1250357](https://pmc.ncbi.nlm.nih.gov/articles/PMC1250357).
- **Speed and wavelength example.** 85 m/s, internode 1.7 mm, upstroke about 0.5 ms → about 25 nodes in the upstroke alone (textbook Table 6.2 values) — [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html).
- **Speed scaling.** Myelinated: v ≈ 6 m/s per µm of *outer fibre* diameter (Hursh 1939). Unmyelinated: v ∝ √d, about 0.5–2 m/s for C fibres. Internode ≈ 100 × fibre diameter. As stated in the project spec — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:228, 244`. (These are standard textbook values. I did not re-fetch Hursh's original this session.)
- **Nodal Na⁺ channel density.** [³H]saxitoxin binding in rabbit sciatic nerve gave about 12,000 per µm² of nodal membrane. Ritchie later called 10,000/µm² the highest estimate and suggested a corrected nodal area might lower it to 3,000–5,000/µm² — [search summary of Ritchie & Rogart 1977, PNAS, and Ritchie 1979 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC393228). Premyelinated or immature membrane has about 2 saxitoxin sites/µm² — [Waxman et al. 1989 (PubMed 2537496)](https://pubmed.ncbi.nlm.nih.gov/2537496). Conflict: the commonly quoted "1,000–2,000/µm²" (used in the sim and spec) sits at the low end of these binding estimates. Report it as a range of roughly 1,000 to more than 5,000.
- **Nodal molecular layout.** Nav1.6 is the main nodal Na⁺ α subunit — [Salzer 2008 review](https://www.weizmann.ac.il/mcb/peles/sites/mcb.peles/files/2023-01/salzer_2008.pdf). KCNQ2/3 (Kv7.2/7.3) sit at nodes. Kv1 channels cluster at juxtaparanodes beneath the myelin and are excluded from Caspr-labelled paranodes — [Rasband 2010 review on clustered K⁺ channels (PMC2990350)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2990350). Juxtaparanodal Kv1 associates with Caspr2/TAG-1 — [Peles lab 2023/24 review](https://www.weizmann.ac.il/mcb/peles/sites/mcb.peles/files/2024-01/Sys2023.pdf); overview in [Rasband & Peles 2021, Nat Rev Neurosci](https://www.weizmann.ac.il/mcb/peles/sites/mcb.peles/files/2023-01/rasband_peles_nrn2021.pdf).
- **Mammalian nodal repolarization.** TREK-1 and TRAAK, thermosensitive and mechanosensitive two-pore-domain "leak" K⁺ channels, are highly clustered at nodes of rat trigeminal Aβ fibres, at more than 3,000× their density on the soma. Knockdown cut conduction speed by about 50%, and nodes followed stimulation up to 200 Hz without significant failure — [Kanda et al. 2019, Neuron (PMC6895425)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6895425); [press summary](https://www.sciencedaily.com/releases/2019/11/191106085504.htm). Brohawn et al. 2019 is cited alongside it as a companion finding that TRAAK/TREK-1 are the principal nodal repolarizers — [Frontiers 2025 review](https://www.frontiersin.org/journals/cellular-neuroscience/articles/10.3389/fncel.2025.1627517/pdf). (Brohawn's paper itself was not read.)
- **AIS composition.** Nav1.6 is distal (low threshold, initiates) and Nav1.2 proximal (supports backpropagation) — [Hu et al. 2009](https://modeldb.science/123897). The spec puts the AIS at "the first 20–60 µm of axon" — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:106`.
- **Myelin capacitance in a mammalian model.** In the McIntyre et al. 2002 table, myelin capacitance is 0.1 µF/cm² and nodal/internodal axolemma 2 µF/cm² — [secondary table (PMC4325909)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4325909/table/T4). Whether that value is per lamella was not confirmed.
- **[sim model run] Stage 9 model as configured** (`js/tour.js:73-74`; `js/model.js:242-288`: 10 µm axon, 1 µm nodes, 1,000 µm internodes, 150 wraps, squid HH at 18.5 °C, nodal gNa 2,500 mS/cm²):
  - Conduction velocity 30.2 m/s; internodal conduction time 33 µs.
  - Nodal spike peak +45 mV; half-width 0.82 ms; 10–90% rise time 0.16 ms.
  - At the peak, **all 11 of 11 nodes are simultaneously above half-amplitude**, so the spike is wider than the whole drawn axon (≈ 30 m/s × 0.82 ms ≈ 25 mm, against a 10 mm model axon).
  - With 40 internodes at 18.5 °C, up to 24 nodes are above half-amplitude together. At 37 °C with 40 internodes: v = 48 m/s, internodal time 20.7 µs (close to the rat value), half-width 0.19 ms, 10 nodes above half-amplitude at once.
  - The steepest-rise front (dV/dt > 20% of max) is about 1.2 mm long (median), about 1 internode.
  - Within one internode, the 0 mV crossing advances fairly smoothly: node → 2/10 of the internode in 8 µs, → 5/10 in 20 µs, → 8/10 in 32 µs, → next node in 38 µs. It does not "pause at the node, then flash across".
  - Mid-internode axon membrane peaks at +45 mV, the same as the nodes (single-cable behaviour).

### Inferences
- Rough count of nodes depolarized at once in a typical mammalian large fibre: speed 50–100 m/s × spike duration about 0.3–1 ms ÷ internode about 1 mm ≈ **15–100 internodes**, depending on how "depolarized" is defined (upstroke only, above half-amplitude, or above rest). The sim's own 37 °C run gives about 10 nodes above half-amplitude. Either way, it is never "one node at a time".
- G-ratio (axon diameter ÷ outer fibre diameter) of about 0.6–0.8 is the commonly cited optimum. The sim draws about 0.35 (Q6). I did not fetch a source for the g-ratio value this session, so treat it as standard background (see Gaps).
- On wraps and capacitance: each turn of a glial process adds two membranes, so capacitance should fall by roughly 2× the number of turns, not 1×. The model's `cm = 1/wraps` (`js/model.js:271`) may be treating a "wrap" as one membrane. This is my reasoning from myelin structure and is unconfirmed (see Gaps). Either way it is a factor of 2 and does not change the teaching point.
- The model's nodal K⁺ is an HH delayed rectifier (`js/model.js:261`, gK = 80). Mammalian nodes repolarize mainly through Na⁺ inactivation plus K2P leak (TREK-1/TRAAK) and Kv7, with Kv1 hidden under the myelin. This is oversimplified but acceptable if disclosed. It matters more for the MS/4-AP Explore scenario, which already models juxtaparanodal Kv1 (`js/model.js:272-276`).

### Gaps
- No source fetched for the g-ratio (Rushton 1951; Chomiak & Hu 2009 report about 0.6–0.7 in CNS) or myelin lamellar periodicity. I did not verify either this session.
- No source fetched for the mammalian nodal spike duration at 37 °C. The 0.19 ms half-width above is the sim's own HH-at-37 °C number, not a measurement.
- Not confirmed whether myelin capacitance in standard models scales with lamellae or with 2× lamellae; check McIntyre et al. 2002 (DOI 10.1152/jn.00353.2001).
- The "Nav density in the AIS ≈ 30–50× the soma" figure in the narration (`js/narration.js:60`) was not verified. Kole et al. 2008 frames earlier patch data as showing only a marginal difference and argues for a high density from modelling and imaging, but the abstracts did not give a fold-change.
- The safety-factor figure of 5–7 (Tasaki) was not re-fetched.

---

## Q3. Does the AP propagate backwards? Refractoriness and back-propagation

### Takeaway
Along the axon, a spike travels one way because the nodes behind it are refractory: their Na⁺ channels are inactivated, and in mammals K⁺ conductance is raised. At the initiation site, though, the spike goes *both* ways: forward down the axon and backward into the soma and dendrites, helped by proximal AIS Nav1.2. A spike started artificially in the middle of an axon also travels both ways.

### Cited Findings
- Proximal AIS Nav1.2 promotes backpropagation of the spike to the soma, while distal Nav1.6 initiates it — [Hu et al. 2009](https://modeldb.science/123897); [Buffington & Rasband review citing it (search summary)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2828138).
- Kole et al. 2008's model needed high AIS Na⁺ density to reproduce both initiation and backpropagation — [Kole et al. 2008 abstract](https://researchportalplus.anu.edu.au/en/publications/action-potential-generation-requires-a-high-sodium-channel-densit/).
- Backpropagation into dendrites of neocortical pyramidal neurons was shown directly with paired dendritic and somatic recordings — [Stuart & Sakmann 1994, Nature 367:69](https://www.nature.com/articles/367069a0). (Cited from prior knowledge; not fetched this session.)
- The sim's text already says the refractory patch behind the spike blocks backward excitation — `js/narration.js:123, 131`. That matches the spec's section 8 — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:206`.

### Inferences
- Stage 9 currently injects current at the *first node* (`js/tour.js:74`, inj = compartment 0 by default in `js/model.js` runCable) and lets the AIS glow fade to zero (`js/tour.js:485`). So the sim never shows the spike leaving the AIS and spreading back into the soma. A faithful rebuild starts the wave at the distal AIS, with a dimmer, slightly later backward wave into the soma and, if wanted, the proximal dendrites.
- To make one-way travel visible, colour the nodes behind the wave as refractory (for example a desaturated "recovering" tint that fades over about 1–2 ms of model time) so viewers see *why* the wave cannot turn back.
- Tour ordering problem: stage 8 ("Reset", recovery about 12 ms after input at 18.5 °C) comes *before* stage 9 ("Travel"). In reality the spike reaches a terminal 1–10 mm away within about 0.1–0.5 ms of initiation, during the "Rising/Peak/Falling" stages, long before the reset. The tour implies the spike waits for recovery and then travels. Fix: either move "Travel" to right after "Peak", or keep the order and add one sentence such as "This happened while the patch was still at its peak; we rewound to follow it."

### Gaps
- No fetched source on how far backpropagating spikes invade dendrites in specific cell types (it varies a lot by cell type). Not needed for stage 9 unless the rebuild shows it.

---

## Q4. Do ions travel along the axon? Common misconceptions in saltatory-conduction animations

### Takeaway
No. What travels is a voltage wave: a pattern of membrane charging carried by local currents. Individual ions move only tiny distances. Na⁺ enters at nodes and spreads a short way, and the axial current is carried by many ions each drifting a little, mostly K⁺ inside. The biggest animation errors are: a single dot hopping gap to gap; ions or "charges" shown flying down the axon; the internode shown as instantaneous; myelin shown as merely "insulation"; and myelin shown as raising the spike's size.

### Cited Findings
- The concentrations barely change during a spike: about 1 part in 10⁵ of internal Na⁺ in squid, well under 1% in thin mammalian axons, so the visuals should keep gradients constant and change only voltage and channel states — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:124, 350`. The sim already says so — `js/narration.js:75`.
- Misconception: myelin "insulates like a wire coating" only. The main effect is lowering capacitance so the internode charges fast, with regeneration only at nodes — `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:356`; the physics view is in [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html).
- Education and practice material commonly drills "jumps node-to-node" as the correct answer and contrasts it with "continuously depolarize every segment under myelin" — [Varsity Tutors practice item](https://students.varsitytutors.com/practice/subjects/ap-biology/help/understanding-neural-cells). Other material correctly notes that myelin raises speed but not spike amplitude — [RevisionDojo IB guide](https://www.revisiondojo.com/blog/saltatory-conduction-ib-biology-study-guide). One lesson plan attributes speed to "leaping between nodes" and teaches it with dominoes, which reinforces the hopping-packet picture — [Flip Education lesson](https://flipeducation.ai/curriculum/gb/biology/year-13/action-potentials-and-nerve-impulse). (These are test-prep sites, not research. They show which framing students are trained on, not evidence of what is true.)
- One test-prep page gives a speed gain of "5–50 orders of magnitude", which is wrong. The real gain over an unmyelinated axon of the same diameter is roughly 10–100× — same search results; the sim's own race shows about 10× (`MORNING_REPORT.md:31`).

### Inferences
- The most damaging misconceptions for this sim are (a) "only one node is active at a time" and (b) "the internode is skipped, with nothing happening under the myelin". The current stage 9 visual risks (a), because the glow mostly encodes dV/dt (`js/tour.js:472-474`), so a narrow bright front about 1 internode long moves along while the depolarized region behind it is drawn at only about 10% brightness. The text "charge up almost instantly" plus "seems to jump" risks (b).
- Showing ions in stage 9 would be misleading unless they are drawn as tiny local moves (Na⁺ entering at nodes only, a few nm in an ion-scale inset). The neuron-scale view should show *current loops*, not particles.

### Gaps
- I found **no peer-reviewed neuroscience-education study** specifically on saltatory-conduction misconceptions. Searches returned only test-prep and lesson sites. Treat "common misconception" claims here as expert consensus and inference, not measured student data.
- No fetched source gives a quantitative ion drift distance per spike along the axon. The "tiny distances" point is standard physics (current carried by drift of many ions, plus Na⁺ concentration change of less than 1%) and is unquantified here.

---

## Q5. How to show it honestly given scale (time and space compression); essential vs misleading cues

### Takeaway
Real proportions cannot fit on screen: 1 µm nodes against 1 mm internodes, and a wave tens of millimetres long. So compress, say exactly what was compressed, and keep the *ratios that carry the meaning*: the wave is much longer than an internode, the nodes fire in sequence about 20 µs apart, many nodes are depolarized at once, the internode charges smoothly (not instantly, not actively), and the nodes behind are refractory.

### Cited Findings
- Internodal delay is about 20 µs in mammals at 37 °C — [Rasminsky & Sears 1972](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331198). The upstroke spans about 25 nodes — [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html). Nodal spikes run ahead of attenuated internodal waves — [Cohen et al. 2020](https://vufind-test.katalog.k.utb.cz/SummonRecord/FETCH-LOGICAL-c554t-b9ed53cc97319ef12eff884000ecebe8444fab5dd75c9d6ac064dd2ee53b35373).
- Node length is about 1 µm — [Arancibia-Cárcamo et al. 2017](https://elifesciences.org/articles/23329). Internode is about 100× diameter — spec `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:244`.
- [sim model run] Stage 9 plays 0.72 ms of model time over 8 s (`js/tour.js:464`), a slowdown of about 11,000×. So one internode takes about 0.37 s on screen.
- The project's own "Glow is never decorative" rule says "axon glow = voltage along the axon" — `js/neuron.js:11-14`. The stage 9 code actually encodes mostly the *rate of rise* — `js/tour.js:470-474`. Explore's myelin race, MS and energy views use the same rule — `js/explore.js:142, 147`.

### Inferences (recommended encoding for a faithful rebuild)
1. **Voltage envelope (essential).** Glow brightness = membrane voltage (V − V_rest), not dV/dt. With a model like the current one this lights 10–25 internodes at once, with a sharper leading edge and a long tail. Add an optional thin "leading edge" highlight (dV/dt) if wanted, but make it secondary.
2. **Nodes as the active sites (essential).** Draw node "sparks" or rings from the **inward Na⁺ current** at each node (`gNa·m³h·(V−ENa)`, already computable from the model state), not from dV/dt. This gives the honest saltatory cue: discrete sources firing in sequence about 20–35 µs apart, while the voltage envelope stays continuous.
3. **Internode = passive (essential).** The internode brightens smoothly from both ends, but is drawn without "spark" sparkle, in a different hue or with a softer texture than the nodes. Do not make the myelin sheath itself glow with the axon's voltage (`js/neuron.js:266`, texGain 0.22 on the sheath). Glowing myelin suggests the sheath carries the signal.
4. **Local-circuit current (very useful).** Small arrows inside the axon pointing forward from the active nodes, exiting at the nodes ahead, and returning outside. Animate them as flow intensity, not travelling particles.
5. **Refractory wake (essential for one-way travel).** Nodes behind the wave take a "recovering" tint that fades over a couple of ms of model time.
6. **Scale disclosure (essential).** A small persistent scale strip: "Shown: 10 internodes, each drawn about 8× its width (real: about 100×). Nodes drawn about 100× too long. Time slowed about 10,000×: one internode about 20 µs in a warm-blooded animal." Optionally offer a "true proportions" inset: a 1D strip in which a 1-pixel node sits every 1,000 pixels with the voltage envelope over it, to show the wave really is wider than many internodes.
7. **Start at the AIS (essential for continuity).** Begin from the distal AIS with a backward branch into the soma (Q3).
8. **Show many nodes at once (essential).** Either lengthen the drawn axon in internode count (for example 25–40 shorter-looking internodes) or keep 10 and say that the real wave would cover them all. Under the current model, it does cover all of them.
9. **Misleading cues to avoid:** a single moving dot; a pause at each node followed by a flash across the internode (the model does not do this; see Q2); particles streaming along the axon; the spike getting bigger with myelin; an internode that lights "instantly".

### Gaps
- No user-testing evidence on which of these encodings students understand best. These are design recommendations grounded in the physiology, not tested pedagogy.

---

## Q6. Line-by-line audit of stage 9 (text, visuals, model), with fixes

### Takeaway
The narration is mostly right but has three soft spots: the "jumping" title framing, "charge up almost instantly", and nodal Na⁺ density quoted only at the low end. The real problems are visual. The glow encodes mainly the rising front, so the spike looks like a short packet, while the model has the whole drawn axon depolarized at once. The drawn proportions are far off: node length, internode-to-diameter ratio and g-ratio. The wave starts at node 1 rather than the AIS, and the tour order puts travel after recovery. The model is a reasonable single-cable HH at 18.5 °C, disclosed only partly.

### Cited Findings (audit table; "Source" = the code location audited plus the physiology source)

**Narration, `js/narration.js`**
- `:137` title "Jumping down the axon". **Oversimplified, borderline misleading.** It primes the hopping-packet picture. Fix: "Racing down the axon" or "Rebuilt at every node". Physiology: [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html); [Cohen 2020](https://modeldb.science/260967).
- `:138` "Most of it is wrapped in myelin (a fatty sleeve made by helper cells), with small gaps called nodes." **Correct.** Optional: name the cells (oligodendrocytes in the brain, Schwann cells in nerves) and say the nodes are about 1/1000 of the length.
- `:139` "The wrapped stretches need very little charge, so they charge up almost instantly." **Oversimplified.** They charge *quickly*, not instantly: about 20 µs per internode in rat fibres at 37 °C, roughly equal to the whole internodal conduction time ([Rasminsky & Sears 1972](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331198)). The model shows a smooth sweep across each internode (Q2). Fix: "…so they charge up very fast, in a few hundredths of a millisecond."
- `:139` "The spike only has to be rebuilt at each node, so it seems to jump from node to node, always the same size." **Correct core, but add the many-nodes fact.** Fix: "The spike is rebuilt only at the nodes, always at full size. It is so long that it covers dozens of nodes at once, and the nodes fire one after another down the line. That is why it is called saltatory (from the Latin for 'to leap')." Physiology: [Roth 2012](https://hobbieroth.blogspot.com/2012/03/saltatory-conduction.html); [sim model run: 11/11 nodes above half-amplitude at once].
- `:143` Math "v ≈ 6 m/s per µm of fiber diameter (Hursh 1939): a 10 µm fiber conducts at about 60 m/s." **Correct**, but note it is the *outer* fibre diameter including myelin. The model uses a 10 µm *axon* (`js/model.js:244`), which with g ≈ 0.7 is about a 14 µm fibre. Fix: add "(fiber = axon + myelin)".
- `:144` Unmyelinated √d, C fibre 0.5–2 m/s, squid about 20 m/s. **Correct.** Spec `:228`; the model test reproduces 19 m/s (`MORNING_REPORT.md:60`).
- `:145` "Many wraps in series cut the internode's capacitance (and leak) by about the number of wraps…" **Correct in direction. The factor is possibly 2× the number of wraps** (two membranes per wrap; my unverified inference, Q2 Gaps). Fix: "by roughly the number of membrane layers (two per wrap)", once confirmed.
- `:145` "Na⁺ channels sit at the nodes (about 1000–2000 per µm²)". **Low end of the published range.** Saxitoxin estimates are about 3,000–12,000/µm² ([Ritchie & Rogart via search summary](https://pmc.ncbi.nlm.nih.gov/articles/PMC393228)). Fix: "about 1,000 to several thousand per µm², against almost none under the myelin." Optionally add "Nav1.6 type" ([Salzer 2008](https://www.weizmann.ac.il/mcb/peles/sites/mcb.peles/files/2023-01/salzer_2008.pdf)).
- `:146` Safety factor 5–7. **Commonly cited (Tasaki). Not re-verified this session.** Keep.
- `:148` Note "Not to scale: real internodes are about 100× the fiber diameter." **Correct but incomplete.** Fix: add the time slowdown (about 11,000×), node length (real about 1 µm, roughly 1/1000 of an internode), squid kinetics at 18.5 °C (real mammalian at 37 °C is about 2–4× faster), and "the real spike covers many internodes at once".
- **Missing (add to Math panel):** internodal conduction time about 20 µs ([Rasminsky & Sears 1972](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331198)); Kv1 at juxtaparanodes, Kv7 and TREK-1/TRAAK at nodes ([Rasband 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2990350); [Kanda 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6895425)); the AIS → backward-into-soma branch ([Hu 2009](https://modeldb.science/123897)).

**Visual encoding, `js/tour.js`**
- `:472-474` Axon glow = `sqrt(dV/dt)` (dominant, capped at 1.2) + `0.12·b²` (voltage, at most about 0.12). **Misleading for the core lesson.** The front of steepest rise is about 1.2 mm, about 1 internode [sim model run], so the viewer sees a short bright packet. The fully depolarized region (all 11 nodes at peak) is drawn at about 10% brightness. It also contradicts the "glow = voltage" rule at `js/neuron.js:14`. Fix: make voltage the primary channel (Q5 item 1).
- `:477-479` Node ring glow = nodal dV/dt. **Acceptable but not ideal.** dV/dt at a node is large partly because of passive charging from the node behind. Fix: drive the rings from the inward nodal Na⁺ current, the real "regeneration" signal (Q5 item 2).
- `:464` Playback 0.72 ms over 8 s (about 11,000× slower), ending at arrival + 0.35 ms. **Acceptable, but undisclosed.** At the end of playback node 0 is still at +11 mV and node 10 at +35 mV [sim model run]: the stage ends with the whole axon depolarized and never shows repolarization or the refractory wake. Fix: run to about 2–3 ms so the tail and the refractory nodes are visible, and show a model-time clock.
- `:74` and `js/model.js` `runCable` default inj = 0: the spike is injected at the first node, and `:485` fades the AIS glow out. **Wrong for continuity.** Spikes start at the distal AIS and also backpropagate into the soma ([Hu 2009](https://modeldb.science/123897); [Kole 2008](https://researchportalplus.anu.edu.au/en/publications/action-potential-generation-requires-a-high-sodium-channel-densit/)). Fix: include an AIS compartment at the head of the cable (and optionally the soma), and drive the AIS and soma glow from it.
- `:126-149` stage order Reset (8) → Travel (9). **Wrong in timing as presented.** Conduction is over within about 0.1–1 ms, long before the about 12 ms recovery (`js/narration.js:129`). Fix: reorder, or add "rewind" wording (Q3).
- `:146` camera `axon` pose (`:103`, refit at `:115` to about 30 world units wide). **Fine.** It frames the whole axon, which suits a long-wavelength depiction.

**Geometry, `js/neuron.js`** (world units; axon about 21 units long)
- `:262` `nodeGap = 0.2` units vs internode about 1.84 units: node ≈ 1/9 of an internode (real about 1/1000). **Unavoidably exaggerated; acceptable if disclosed.** Fix: shrink to about 0.06–0.08 units, or keep it and state "nodes drawn about 100× too long" ([Arancibia-Cárcamo 2017](https://elifesciences.org/articles/23329)).
- `:252` axon radius 0.13 → 0.11 (diameter about 0.24) against an internode of 1.84: **ratio about 8 (real about 100)**. Acceptable compression, disclosed at `narration.js:148`.
- `:275` sheath outer radius about 0.35 against axon radius about 0.12: **g-ratio about 0.35 (real about 0.6–0.8)**. The myelin is drawn about 2–3× too thick relative to the axon. Fix: outer radius about 0.17–0.19 for an axon radius of 0.12 (g ≈ 0.65–0.7). Background value; the g-ratio source was not fetched (Q2 Gaps).
- `:274-275` "rounded ends (paranodes)" taper. **Good**: paranodes are real, where the myelin loops attach. Consider a faint juxtaparanode band (Kv1 location) for the MS scenario.
- `:266` myelin sheath samples the axon voltage texture (texGain 0.22). **Misleading.** The sheath appears to carry the signal. Fix: no voltage glow on myelin, or only a very faint, clearly different tint representing the periaxonal/internodal axon membrane potential *under* it ([Cohen 2020](https://modeldb.science/260967)).
- `:231` AIS length 1.7 units against radius 0.17: AIS about 5 diameters long (real 20–60 µm on a roughly 1 µm proximal axon, i.e. tens of diameters). **Minor; acceptable.**
- `:281-283` 11 node rings (first one just after the AIS, last one at the axon end before the terminals) mapped one-to-one to `cable.nodeIdx`. **Correct mapping** (`js/tour.js:77-86`).

**Model, `js/model.js`**
- `:244-246` 10 µm, 1 µm node, 1,000 µm internode, 150 wraps, Ri 70, squid HH at 18.5 °C, nodal gNa 2,500, gK 80. **Oversimplified but acceptable.** Geometry is realistic (internode/diameter = 100 ✓, node 1 µm ✓). Kinetics are squid at 18.5 °C (half-width 0.82 ms; mammalian at 37 °C is about 4× briefer). Nodal K⁺ is HH-style rather than mammalian K2P/Kv7 ([Kanda 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6895425)). Velocity is 30 m/s against about 50–60 expected for a 10 µm mammalian fibre. The 37 °C run gives 48 m/s and a 20.7 µs internodal time, matching [Rasminsky & Sears 1972](https://pmc.ncbi.nlm.nih.gov/articles/PMC1331198) well. Fix: consider running the tour cable at 37 °C (the MS scenario's temperature offset is a separate issue, `DECISIONS.md:14`), or state "squid channels, cooled" in the note.
- `:271` internode `cm = 1/wraps`, `gL = 0.3/wraps`, single cable. **Acceptable.** It is the classic single-cable approximation. It makes the internodal axon membrane reach full spike amplitude (+45 mV mid-internode [sim model run]), whereas the double-cable view gives an attenuated, lagging wave ([Cohen 2020](https://vufind-test.katalog.k.utb.cz/SummonRecord/FETCH-LOGICAL-c554t-b9ed53cc97319ef12eff884000ecebe8444fab5dd75c9d6ac064dd2ee53b35373)). Possible factor-of-2 issue in wraps vs membranes (Q2 Gaps).
- `:272-276` juxtaparanodal Kv1 exposure as myelin thins. **Good and physiologically grounded** ([Rasband 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2990350)).

**Project docs**
- `PLAN.md:17` "white pulse jumps node to node". **This is the design intent that produced the packet look.** Update it to "a long voltage wave covering many internodes; nodes spark in sequence".
- `/Users/aeronite/Downloads/NEURON_FIRING_SPEC.md:244` "the signal between nodes is passive, electrotonic, and nearly instantaneous" and `:252` "Animate: the spike 'jumping' node to node with a passive gray wave between them". **Oversimplified.** "Nearly instantaneous" conflicts with about 20 µs per internode, and "jumping" is the framing to retire. Keep the "passive wave between them" idea, but make it span many internodes.
- `MORNING_REPORT.md:19` "front lingers at each node and sweeps across each internode". **Not borne out by the model**: within an internode the 0 mV crossing is roughly uniform (8, 12, 12 and 6 µs steps across fifths of the internode) [sim model run]. `MORNING_REPORT.md:87` already admits the spike spans many nodes, and says this is "noted in the Math panel", but **the Math panel (`js/narration.js:141-148`) does not actually say that.** Fix: add it.

### Inferences (priority order for the rebuild)
1. Switch the glow to voltage-primary, and drive node sparks from inward Na⁺ current. This removes the "packet" and keeps an honest saltatory cue.
2. Start at the distal AIS, with a backward branch into the soma, and fix the stage order or add rewind wording.
3. Run long enough to show the tail and a refractory wake.
4. Fix the g-ratio, shrink the node gaps, and remove the voltage glow from the myelin sheath.
5. Rewrite the title and body text (`narration.js:137-139`) and expand the Math note (`:148`): many nodes at once, about 20 µs per internode, the slowdown, squid kinetics, fibre vs axon diameter, a wider Na⁺ density range.
6. Optional "true proportions" inset and local-current arrows.
7. Optional model upgrade: 37 °C, mammalian nodal K⁺ (leak/K2P + Kv7), and possibly a coarse double cable to show the attenuated internodal axon membrane potential.

### Gaps
- I did not run the sim in a browser this session, so the visual claims come from code plus the numerical model run, not from watching the frames. What the owner experiences as "janky" (for example frame snapping from `Math.round(tc/0.004)` at `js/tour.js:465` with no interpolation between 4 µs frames, or camera timing) was not checked visually.
- Stage 10 (synapse) was out of scope here beyond the travel-to-terminal handoff (`js/tour.js:484`).
