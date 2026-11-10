/* =============================================================================
   NARRATION. All the words in the app live here, so they are easy to edit.
   -----------------------------------------------------------------------------
   Each stage has:
     label  short name used in the top stage bar
     title  the narration panel heading
     body   2–4 short sentences (HTML allowed). Define each technical term in
            short parentheses the first time it appears.
     math   content for the collapsed "Math specifics" panel (the ONLY place
            numbers and equations appear)
   Color classes inside the text: .na sodium, .k potassium, .ca calcium,
   .st structure, .sig signal. They match the colors in the 3D scene.
   ========================================================================== */
window.NF = window.NF || {};
NF.TEXT = {
  // always-visible model + scale line under the narration (per stage via `scale`)
  scaleDefault: 'A computer model of a squid’s giant nerve fibre, a classic subject of nerve research. It runs at a cool temperature and in slow motion, so each step is easy to watch. One dot stands for many ions; crossings are exaggerated.',
  scaleExplore: 'A computer model of squid nerve-fibre channels. Mammalian neurons work in the same basic way, only faster and with somewhat different channels.',
  stages: [
    {
      label: 'Rest',
      caption: 'At rest, the inside of a nerve cell is slightly more negative than the outside.',
      title: 'A neuron at rest',
      body: `<p>Everything you think, feel or do runs on signals in cells like this one: a neuron (a nerve cell). Its thin skin, the membrane, separates two salty liquids; the electrical difference between them is the voltage. There is lots of <b class="na">sodium (Na⁺)</b> outside and lots of <b class="k">potassium (K⁺)</b> inside.</p>
             <p>Ions (atoms carrying an electric charge) jiggle at random. A few always-open potassium channels (tiny tunnels through the membrane) let K⁺ wander out now and then. That leaves the inside slightly more negative than the outside, and it stays that way.</p>`,
      math: { trace: true,
        title: 'Resting potential',
        sections: [
          { h: 'Voltage across the membrane', p: 'V = V<sub>inside</sub> − V<sub>outside</sub> ≈ −65 mV in this model (−60 to −70 mV in real neurons).' },
          { h: 'Concentrations (a real mammalian neuron, mM)', p: 'Na⁺ 145 outside / 15 inside. K⁺ 5 outside / 140 inside.' },
          { h: 'Nernst potential', eq: 'E = (RT / zF) · ln([out] / [in])', p: 'Mammalian neuron at 37 °C: E<sub>K</sub> ≈ −89 mV, E<sub>Na</sub> ≈ +61 mV. In this run (squid axon values): E<sub>K</sub> = −77 mV, E<sub>Na</sub> = +50 mV. Each is the voltage at which that ion’s inward and outward drift balance.' },
          { h: 'Why rest is near E<sub>K</sub>', p: 'At rest the membrane is about 25–40× more permeable to K⁺ than Na⁺ (P<sub>K</sub> : P<sub>Na</sub> ≈ 1 : 0.04), so the voltage sits close to E<sub>K</sub>, pulled up by a small Na⁺ leak (in real neurons partly through NALCN channels; not drawn here). It is a steady state, not an equilibrium. In the Hodgkin–Huxley model some resting K⁺ also flows through partly open voltage-gated channels.' },
          { h: 'The pump', p: 'Na⁺/K⁺-ATPase: 3 Na⁺ out, 2 K⁺ in, per ATP. It adds only a few mV directly; its job is keeping the gradients over minutes to hours.' }
        ],
        note: 'What you are watching: the classic squid giant axon model (Hodgkin & Huxley 1952), run cold (6.3 °C) and slowed thousands of times. A warm mammalian neuron works the same way, several times faster and with somewhat different channels (simply warming these squid kinetics would give about 30×; real mammalian spikes are 2–5× briefer). Ion counts are symbolic: each dot stands for many ions, crossings are exaggerated, only positive ions are drawn (the inside also holds negative ions and proteins), and channels are drawn far more crowded than in real membrane. Colors are a code, not what ions look like.'
      }
    },
    {
      label: 'Input',
      caption: 'Many small nudges from other neurons arrive and add up.',
      title: 'A signal arrives',
      scale: 'Input pulses are animated by hand (not computed). Each touch stands for a group of synapses.',
      body: `<p>Other neurons pass messages to this one at synapses (meeting points where one neuron nudges the next), mostly on its dendrites (the branching input wires). Each nudge is a small electrical blip that fades as it travels toward the soma (the cell body).</p>
             <p>One nudge is far too weak to matter, but many arriving together add up.</p>`,
      math: {
        title: 'Synaptic input',
        sections: [
          { h: 'Synaptic current', eq: 'I<sub>syn</sub> = g<sub>syn</sub>(t) · (V − E<sub>syn</sub>)', p: 'A synapse changes a conductance, not a fixed voltage. For glutamate (AMPA) E<sub>syn</sub> ≈ 0 mV and g decays with τ ≈ 2 ms.' },
          { h: 'Size of one input', p: 'A single distal input is about 0.2–1 mV at the soma. Reaching threshold takes tens of near-simultaneous inputs (spatial summation) or rapid repeats (temporal summation).' },
          { h: 'Fading with distance', eq: 'λ = √(R<sub>m</sub> · d / 4R<sub>i</sub>)', p: 'Dendrites are leaky cables. Typical length constant λ ≈ 300–800 µm; membrane time constant τ<sub>m</sub> ≈ 10–50 ms.' }
        ],
        note: 'Input processing is graded and location-dependent. Only the output spike is all-or-none. The input pulses in this stage are animated by hand, not computed.'
      }
    },
    {
      label: 'Tipping point',
      caption: 'Past the tipping point, each sodium ion that enters makes the inside less negative, which opens more sodium channels.',
      title: 'The tipping point',
      body: `<p>The added-up nudges reach the axon initial segment (the start of the output cable). It is packed with sodium channels (tunnels for Na⁺, the sodium ion) whose gates (little doors) swing open when the inside becomes less negative.</p>
             <p>A few open and let Na⁺ in. That makes the inside less negative, which opens more. Past the tipping point, the threshold, this feeds itself and runs to completion: a spike (one brief, full-size surge of voltage, also called an action potential). Under normal conditions a spike comes out full size, or not at all.</p>`,
      math: { trace: true,
        title: 'Threshold',
        sections: [
          { h: 'What threshold really is', p: 'Not a fixed voltage. It is the moment the inward Na⁺ current starts to exceed the outward K⁺ + leak current, so the depolarization feeds itself.' },
          { h: 'In this run', p: 'The net ionic current I<sub>Na</sub> + I<sub>K</sub> + I<sub>L</sub> turns inward at about −57 mV. After recent firing (some Na⁺ channels still inactivated) it would be higher.' },
          { h: 'Positive feedback', p: 'Depolarization → more Na⁺ channels open → more Na⁺ enters → more depolarization.' },
          { h: 'Why the AIS', p: 'The axon initial segment has more Na⁺ channels per area than the soma (estimates range from a few times to about 50 times; the number is disputed), including a low-threshold type (Nav1.6) at its far end, and it is electrically small. So the spike starts there, not in the cell body.' }
        ],
        note: 'Each drawn channel flickers open at random. Near threshold the model’s open fraction (m³) is only about 0.1–0.2%, so on screen small probabilities are lifted (square root) to make the first openings visible. The close-up uses the squid model’s channels, not AIS-specific channel types.'
      }
    },
    {
      label: 'Rising',
      caption: 'Sodium rushes in and the inside of the cell turns positive.',
      title: 'The rise (depolarization)',
      body: `<p>Now many more sodium channels open. Na⁺ is crowded outside and the inside is negative, so its random steps carry it in through the open channels far more often than out.</p>
             <p>The Na⁺ that gets in spreads into the cell, and its positive charge flips the inside to positive: depolarization (the inside becoming less negative, here even positive). Only a tiny fraction of the ions cross, so the amounts on each side barely change; what changes is the voltage.</p>`,
      math: { trace: true,
        title: 'Rising phase',
        sections: [
          { h: 'Sodium conductance', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> · m³ · h', p: 'ḡ<sub>Na</sub> = 120 mS/cm², E<sub>Na</sub> = +50 mV (squid model). Three fast “m” activation gates must all open; the slower “h” gate must not yet have closed.' },
          { h: 'Gate kinetics', eq: 'dx/dt = α<sub>x</sub>(V)(1 − x) − β<sub>x</sub>(V)·x', p: 'Activation is fast (τ<sub>m</sub> ≈ 0.1–0.5 ms). In this run the membrane depolarizes at up to about 300 mV/ms. At most about a quarter of the Na⁺ channels conduct at the same moment.' },
          { h: 'How much Na⁺ actually enters', p: 'In a squid giant axon one spike changes internal Na⁺ by about 1 part in 100,000; in a 1 µm mammalian axon about 0.5%, and a few % in the thinnest (0.1–0.2 µm) axons. One real spike through this patch would move less than one dot’s worth. As a check on the model: it lets in about 4.2 pmol/cm² of Na⁺ per impulse at 18.5 °C, against the 4.3 Hodgkin and Huxley measured.' }
        ]
      }
    },
    {
      label: 'Peak',
      caption: 'Sodium channels plug themselves, so the rise stops.',
      title: 'The peak',
      body: `<p>The rise stops. Each sodium channel has a second gate: a short loop on its inner side that swings in and plugs the channel shortly after it opens. This is inactivation (a channel shutting itself even though it is still switched on).</p>
             <p>As the plugs go in one by one, less Na⁺ gets through. At the same time, the slower potassium channels begin to open.</p>`,
      math: { trace: true,
        title: 'Peak',
        sections: [
          { h: 'Why the peak stops short of E<sub>Na</sub>', p: 'Peak ≈ +40 mV, below E<sub>Na</sub> = +50 mV, because h (inactivation) is already falling and n (K⁺ activation) is rising. The driving force (V − E<sub>Na</sub>) also shrinks as V nears E<sub>Na</sub>.' },
          { h: 'Two separate gates', p: 'Activation (m, fast) and inactivation (h, slower, τ<sub>h</sub> ≈ 1–8 ms) are different parts of the channel. A channel can be activated and inactivated at once: open activation gate, inactivation gate shut, no current. In real Na⁺ channels the inactivation gate is a short loop (the IFM motif) that docks beside the inner gate.' },
          { h: 'Delayed rectifier K⁺', eq: 'g<sub>K</sub> = ḡ<sub>K</sub> · n⁴', p: 'Four slower “n” gates, τ<sub>n</sub> ≈ 1–5.5 ms.' },
          { h: 'Na⁺ leaving too', eq: 'outflux / influx = exp((V − E<sub>Na</sub>) · F / RT)', p: 'Near the peak Na⁺ ions also leave. Compare the number leaving per moment (outflux) with the number entering (influx): at +40 mV the outflux is about two-thirds of the influx, so net entry slows a lot. At rest it is under 1%. (Ussing flux ratio; the drawn crossings illustrate the ratio, not the exact counts.)' }
        ],
        note: 'In this model about 40% of Na⁺ channels are already inactivated at rest. The drawn inactivation gates show the extra inactivation caused by the spike; how many are shut follows the model.'
      }
    },
    {
      label: 'Falling',
      caption: 'Potassium rushes out, so the inside goes negative again.',
      title: 'The fall (repolarization)',
      body: `<p>The potassium (K⁺) channels are open now. Sodium (Na⁺) is still pouring in (in this model most of it enters after the peak), but K⁺ leaves even faster, so the inside loses positive charge.</p>
             <p>That pulls the voltage back down: repolarization (the inside returning to negative). Again only a tiny share of the K⁺ crosses, so the amounts on each side barely change.</p>`,
      math: { trace: true,
        title: 'Falling phase',
        sections: [
          { h: 'Potassium current', eq: 'I<sub>K</sub> = ḡ<sub>K</sub> · n⁴ · (V − E<sub>K</sub>)', p: 'ḡ<sub>K</sub> = 36 mS/cm², E<sub>K</sub> = −77 mV (squid model). The net current is now outward; in this run V falls at up to about 70 mV/ms.' },
          { h: 'Charge balance', p: 'The K⁺ that leaves roughly equals the Na⁺ that entered. Again a negligible fraction of the pool.' },
          { h: 'Overlap (energy waste)', p: 'In this run about 88% of the Na⁺ enters after the voltage peak, so Na⁺ and K⁺ flows overlap: about 13× the minimum Na⁺ charge needed (6.3 °C), about 4× in a squid axon at 18.5 °C, about 1.3× in mammalian axons (Alle et al. 2009).' }
        ]
      }
    },
    {
      label: 'Undershoot',
      caption: 'Potassium keeps leaving a moment too long, so the voltage dips below rest.',
      title: 'The undershoot',
      body: `<p>Potassium channels close slowly, so for a moment extra K⁺ keeps leaving.</p>
             <p>The inside dips a little more negative than at rest: the undershoot (a brief dip below the resting level). As the last potassium gates close, it drifts back.</p>`,
      math: { trace: true,
        title: 'Afterhyperpolarization',
        sections: [
          { h: 'How low', p: 'Minimum ≈ −76 mV in this run, close to E<sub>K</sub> = −77 mV, because g<sub>K</sub> is still above its resting value.' },
          { h: 'Why it ends', p: 'n decays back toward rest with τ<sub>n</sub> of several ms at these voltages. Many mammalian neurons add Ca²⁺-activated K⁺ channels (SK, BK) for longer undershoots that regulate firing rate.' }
        ]
      }
    },
    {
      label: 'Recovery',
      caption: 'Until the sodium plugs let go, a new spike is hard or impossible.',
      title: 'A short recovery',
      body: `<p>Now the plugs on the sodium channels let go, one by one. Until enough have, this stretch of membrane cannot fire again at all; for a while after that it fires only with a stronger push, because the tipping point has moved. This quiet time is the refractory period (the time when firing again is hard or impossible).</p>
             <p>The sodium–potassium pump (a protein that burns fuel to carry Na⁺ out and K⁺ back in) works far more slowly, over seconds to minutes. It tops up the supplies; it does not make the spike.</p>`,
      math: { trace: true,
        title: 'Refractory period',
        sections: [
          { h: 'Absolute refractory period', p: 'In this model (6.3 °C): about 3–4 ms after the push. h is near zero and extra K⁺ channels are open, so practically no push can produce a spike. In warm mammalian neurons: about 1 ms.' },
          { h: 'Relative refractory period', p: 'In this model until about 15 ms. h is partly recovered and n is still raised, so a spike needs a stronger push and is smaller.' },
          { h: 'Recovery time', p: 'In this run h returns to 90% of its resting value about 12 ms after the input began (τ<sub>h</sub> at rest ≈ 8.5 ms at 6.3 °C).' },
          { h: 'One-way travel', p: 'The membrane just behind the spike is refractory, so the spreading current can excite only the patch ahead.' },
          { h: 'The pump’s cycle (Post–Albers)', p: 'Bind 3 Na⁺ inside, use one ATP, close off (occlude) so the ions are trapped, open outward and release the Na⁺; bind 2 K⁺ outside, close off, open inward and release the K⁺. One pump cycles in about 10 ms at body temperature, but a cell needs very many cycles to undo even one spike, so full recovery takes seconds to minutes. Here one cycle is drawn over several seconds.' }
        ]
      }
    },
    {
      label: 'Travel',
      caption: 'The spike races down the axon, rebuilt at each gap in the myelin.',
      title: 'Racing down the axon',
      scale: 'Spacing is not to scale: the gaps are drawn far longer, and the wrapped stretches far shorter, than real. The clock shows model time; the Math panel gives the speeds.',
      body: `<p>Watch the spike (the brief surge of voltage) race down the axon (the long output cable). Most of the axon is wrapped in myelin (a fatty sleeve made by helper cells), with small bare gaps called nodes.</p>
             <p>A wrapped stretch passes the voltage on very fast, so the spike is rebuilt only at the nodes (the bright rings), back to full size each time. That is what makes it quick. The nodes just behind it are still recovering, so it does not turn back.</p>`,
      math: {
        title: 'Saltatory conduction',
        sections: [
          { h: 'In this run', p: 'About 30 m/s, about 33 µs per internode; each node’s spike lasts about 0.7 ms, so all 11 drawn nodes are depolarized at the same moment: the spike is a wave far longer than the drawn axon, not a packet hopping between nodes. It starts at the far end of the axon initial segment, where the input is injected (its channels are about 5× denser than the soma’s), and also spreads back into the soma. Glow = voltage; node rings = Na⁺ current flowing in at that node.' },
          { h: 'Myelinated speed (real fibers)', p: 'v ≈ 6 m/s per µm of fiber diameter (axon + myelin; Hursh 1939): a 10 µm fiber conducts at about 60 m/s at body temperature. About 20 µs per internode in rat nerve at 37 °C.' },
          { h: 'Unmyelinated speed', p: 'v grows only with √d: a 1 µm C-fiber manages about 0.5–2 m/s; the squid giant axon (500 µm) needs its huge size to reach about 20 m/s.' },
          { h: 'Why myelin works', p: 'Many wraps in series cut the internode’s capacitance (and leak) by about the number of wraps, so it needs very little charge to change voltage. Na⁺ channels sit at the nodes (about 1,000 to several thousand per µm², almost none under the myelin).' },
          { h: 'Safety factor', p: 'Current delivered to the next node ÷ current needed to fire it ≈ 5–7 in healthy fibers. Below 1, conduction fails.' }
        ],
        note: 'This view runs a cable model: soma, axon initial segment, active nodes, passive internodes, with squid-type channels at 18.5 °C (mammalian nodes use other K⁺ channels, such as Kv7 and K2P leak channels). Not to scale: real internodes are about 100× the fiber diameter and nodes only about 1 µm long.'
      }
    },
    {
      label: 'Synapse',
      caption: 'At the tip, calcium makes the cell release a chemical message to the next neuron.',
      title: 'Passing the message on',
      scale: 'Vesicles, gap and receptors are drawn to scale with each other. Time is slowed by a different amount at each step (the clock shows model time). One dot is many molecules.',
      body: `<p>At the axon terminal (the output tip), the spike opens calcium channels at random. Each open one lets in a tiny cloud of <b class="ca">calcium (Ca²⁺)</b>. A vesicle (a tiny bubble of chemical messenger) next to a cloud may fuse with the membrane and release its messenger, a neurotransmitter.</p>
             <p>The messenger crosses the synaptic cleft (the tiny gap to the next cell) and briefly opens channels there that let Na⁺ in. One synapse gives only a small nudge: it takes many together to fire the next neuron.</p>`,
      bodyNone: `<p>At the axon terminal (the output tip), the spike opens calcium channels at random. Each open one lets in a tiny, intense cloud of <b class="ca">calcium (Ca²⁺)</b>.</p>
             <p>This time, by chance, no vesicle (bubble of chemical messenger) was released. Small synapses fail like this on more than half of spikes; reliability comes from having many of them. Press Fire again to try once more.</p>`,
      math: {
        title: 'Chemical synapse',
        sections: [
          { h: 'Calcium gradient', p: 'Ca²⁺ is about 1.2 mM in the fluid around brain cells (2 mM in many lab experiments) and 0.0001 mM inside: roughly 10,000 : 1, so E<sub>Ca</sub> ≈ +120–130 mV. Near an open channel it briefly reaches ~100 µM (a nanodomain).' },
          { h: 'Release', p: 'Release rises roughly with the 4th power of Ca²⁺ entry (Dodge & Rahamimoff 1967). Per docked vesicle the chance P<sub>v</sub> is often about 0.1; for the whole synapse P<sub>r</sub> = 1 − (1 − P<sub>v</sub>)<sup>N</sup>. Small central synapses release nothing on many spikes.' },
          { h: 'Timing and sizes', p: 'A vesicle is about 40 nm wide and holds a few thousand glutamate molecules (estimates ≈ 3,600–8,000). The cleft is about 20 nm and is crossed in under 1 µs. Ca²⁺ entry to fusion ≈ 60 µs; spike to receptor current ≈ 0.15–0.5 ms at body temperature. One synapse moves the cell body by about 0.3–1.7 mV.' },
          { h: 'In this run', p: 'Each Ca²⁺ channel opens at random. A docked vesicle next to an open one fuses with a set chance, so the number released varies, often zero (here P<sub>v</sub> ≈ 0.1). The first time through the tour, one vesicle is released on purpose so you can see it. Receptors (AMPA-like) open with two molecules bound and pass Na⁺ in and some K⁺ out.' }
        ]
      }
    }
  ],

  // Explore scenarios: menu text (narration + math are filled in explore.js)
  scenarios: [
    { id: 'race',     t: 'Myelin race',               d: 'Two axons of the same width. One is wrapped in myelin. Which signal arrives first?' },
    { id: 'refract',  t: 'Firing twice, quickly',     d: 'Try to fire again too soon and see why the second spike fails.' },
    { id: 'rate',     t: 'Stronger input',            d: 'A stronger push gives more spikes, not bigger ones.' },
    { id: 'drugs',    t: 'Toxins and drugs',          d: 'Block one kind of channel and watch what the spike loses.' },
    { id: 'ms',       t: 'Multiple sclerosis',        d: 'Damaged myelin slows and then blocks the signal; warmth makes it worse.' },
    { id: 'dendrite', t: 'Adding up inputs',          d: 'Inputs add up if they arrive together, and one kind of inhibition can quietly cancel them.' },
    { id: 'kplus',    t: 'Too much potassium',        d: 'Raise outside potassium: the neuron first fires on its own, then cannot fire at all.' },
    { id: 'energy',   t: 'The energy bill',           d: 'How much fuel each spike costs, with and without myelin.' },
    { id: 'noise',    t: 'Random channels',           d: 'Near threshold, the same input sometimes fires and sometimes does not.' }
  ]
};

// Explore scenario narration + Math panel content (edit freely)
NF.TEXT.scn = {
  race: {
    title: 'Myelin race',
    caption: 'Myelin makes a spike travel much faster along an axon of the same width.',
    body: `<p>Two axons of exactly the same width. The top one is wrapped in myelin (a fatty sleeve) with gaps called nodes; the bottom one is bare.</p>
           <p>Press <b>Fire</b>. On the bare axon the spike has to be rebuilt at every point along the way. On the wrapped one it is rebuilt only at the nodes.</p>`,
    math: { title: 'Conduction velocity', sections: [
      { h: 'This run (model)', p: '{{race}}' },
      { h: 'Real fibers', p: 'Myelinated: v ≈ 6 m/s per µm of fiber diameter (Hursh 1939), so about 60 m/s for 10 µm. Unmyelinated: v grows only with √d, about 0.5–2 m/s for a 1 µm C-fiber.' },
      { h: 'Why', p: 'Myelin cuts the internode capacitance by about the number of wraps, so a node can charge the next node quickly. The unmyelinated axon has to charge every patch of full-capacitance membrane.' },
      { h: 'What is the same, what differs', p: 'Both axons are 10 µm wide and 10 mm long, with the same Hodgkin–Huxley channel kinetics at 18.5 °C (squid) and the same axoplasm resistivity (70 Ω·cm). The nodes are packed with Na⁺ channels: ḡ<sub>Na</sub> 2500 mS/cm² at a node against 120 along the bare axon (about 20×), as in real fibers, where the Na⁺ channels gather at the nodes.' },
      { h: 'Model vs real', p: 'Here myelin wins by about 14×. Real myelinated fibers of 10 µm are about 20–50× faster than a bare axon of the same width, and mammalian fibers at 37 °C are faster overall.' }
    ] }
  },
  refract: {
    title: 'Firing twice, quickly',
    body: `<p>Push the membrane twice and choose how long to wait between the pushes.</p>
           <p>Right after a spike most sodium channels are still plugged (inactivated), so a second push cannot open enough of them. Watch the plugs: the longer you wait, the more of them have let go.</p>`,
    math: { trace: true, title: 'Refractory periods', sections: [
      { h: 'Protocol', p: 'Two 0.5 ms current pulses (20 µA/cm², or 80 µA/cm² for the stronger push) separated by 5, 10 or 20 ms. HH squid model at 6.3 °C.' },
      { h: 'Absolute refractory period', p: 'h is near zero and many K⁺ channels are still open: almost no push works. Here the 5 ms gap needs about 30× the usual push (about 560 µA/cm² against the 20 used for the first push), and even then only a stub that peaks near 0 mV; at a 3 ms gap nothing up to 6,000 µA/cm² fires.' },
      { h: 'Relative refractory period', p: 'h is partly recovered and n is still raised: a stronger push can fire a slightly smaller spike (the 10 ms gap).' },
      { h: 'Body temperature', p: 'This squid model cannot make a normal spike at 37 °C. Warm mammalian neurons have an absolute refractory period of about 1 ms. Here the 5 ms gap is effectively absolute: only an enormous push (hundreds of µA/cm²) would fire.' },
      { h: 'Two causes', p: 'Plugged Na⁺ channels (h low) mean fewer channels can open; open K⁺ channels (n still high) let K⁺ leave and pull the voltage back down, so any Na⁺ that does enter has to fight a strong outward current.' }
    ] }
  },
  rate: {
    title: 'Stronger input',
    body: `<p>Hold the input steady and change how strong it is. Above a minimum, the cell fires over and over, and a stronger push brings each next spike sooner.</p>
           <p>You get more spikes, not bigger ones: this is how neurons signal "how much" (frequency coding). In this squid model the spikes even shrink noticeably at very strong input, because the sodium channels have less time to recover.</p>`,
    math: { title: 'Frequency coding', sections: [
      { h: 'Input', p: 'A steady current into the HH patch: about 6.5 to 40 µA/cm². From about 2.3 µA/cm² the patch fires one spike and stops; it fires over and over only above about 6.3 µA/cm², starting abruptly at about 50 spikes/s (class 2 excitability).' },
      { h: 'Rate', p: '{{rate}}' },
      { h: 'Amplitude', p: 'Peaks fall from about +40 mV to about +13 mV at the strongest input, because h cannot fully recover between spikes. Real neurons show the same trend; the rate changes far more than the size.' }
    ] }
  },
  drugs: {
    title: 'Toxins and drugs',
    body: `<p><b>TTX</b> (pufferfish toxin) caps the outside of sodium channels: no spike at all. <b>TEA</b> blocks potassium channels, so the inside stays positive longer and the spike gets wide.</p>
           <p><b>Lidocaine</b> (a numbing drug) slips into sodium channels from the inside, mostly into ones that are open or plugged (inactivated). A busy nerve has more of those, so it is blocked more than a quiet one.</p>`,
    math: { trace: true, title: 'Channel blockers', sections: [
      { h: 'TTX', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> m³h · (1 − f<sub>TTX</sub>)', p: 'Blocks the outer pore, regardless of voltage. Here f = 1.' },
      { h: 'TEA', eq: 'g<sub>K</sub> = ḡ<sub>K</sub> n⁴ · (1 − f<sub>TEA</sub>)', p: 'Here f = 0.75, with a small holding current (−3.3 µA/cm², as experimenters use) so the cell rests at −65 mV instead of firing on its own. Spike width (above −20 mV) goes from about 1.7 ms to about 2.7 ms, and one push gives one spike (a stronger block, f = 0.9, keeps firing even with the holding current). TEA acts from the inside in squid axons (from the outside in many mammalian neurons).' },
      { h: 'Lidocaine (use-dependent)', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> m³h · (1 − D)', p: 'D binds open and inactivated channels and unbinds slowly. Fast pushes (every 25 ms) leave no time to unbind, so D builds up; slow pushes (every 150 ms) give it time to leave. The caps drawn on the channels follow D directly (one of five capped ≈ 20% bound).' }
    ], note: 'Unbinding is sped up here (k<sub>off</sub> 0.006/ms, τ ≈ 170 ms at 6.3 °C) so the effect shows within seconds; at this temperature real lidocaine unbinds over seconds.' }
  },
  ms: {
    title: 'Multiple sclerosis',
    body: `<p>In multiple sclerosis (MS) the immune system damages myelin. The bared stretch soaks up charge, so the next node charges slowly: the signal slows and, if the damage is bad enough, stops.</p>
           <p>Warmth makes sodium channels shut sooner, so less charge reaches the next node: a hot bath can tip a weak fiber into failure (Uhthoff's phenomenon). The drug 4-AP blocks the exposed potassium channels and can rescue it.</p>`,
    math: { title: 'Demyelination', sections: [
      { h: 'Damage', p: 'Three internodes lose wraps: mild 20, moderate 8, severe 3 (healthy 150). The internode capacitance rises as C<sub>m</sub>/wraps.' },
      { h: 'Exposed Kv1 channels', p: 'Kv1 potassium channels near each node are normally hidden under the myelin. Exposed, they let charge leak out. 4-AP blocks them (dalfampridine is used clinically in MS). Here the block is partial (half the Kv1 channels): enough to rescue the moderately damaged fiber over the whole warmth range, while a 40% block fails at the warmest settings. How 4-AP helps people with MS is not settled: it may act on exposed axonal channels, on synapses, or both.' },
      { h: 'Temperature', eq: 'φ = 3<sup>(T − 6.3)/10</sup>', p: 'All gates speed up with warmth (Q10 = 3). The Na⁺ current becomes briefer and delivers less charge, so the safety factor falls.' },
      { h: 'This run', p: '{{ms}}' }
    ], note: 'The squid kinetics only show heat block in a cooler range, so the temperature shown is the model temperature + 8 °C. The direction and mechanism are real.' }
  },
  dendrite: {
    title: 'Adding up inputs',
    body: `<p>Inputs arrive far out on a dendrite; each burst stands for a group of synapses firing together. One burst fades before it reaches the axon initial segment; two arriving close together add up and fire the neuron. Two far apart in time do not.</p>
           <p>An inhibitory input (one that makes firing less likely) can work in a surprising way: it hardly changes the voltage, yet it opens a leak that drains the excitation (a shunt). Other inhibition does push the voltage down.</p>`,
    math: { title: 'Dendritic integration', sections: [
      { h: 'Model', p: 'A passive dendrite (24 × 15 µm, 2 µm wide), an HH soma and an AIS with 5× the Na⁺ conductance, at 20 °C.' },
      { h: 'Excitation', eq: 'I = g<sub>E</sub>(t) · (V − 0 mV)', p: 'AMPA-like: 6 nS per burst, decaying with τ = 2 ms. One burst gives about 9 mV at the soma. A single synapse gives roughly 0.2–1 nS, so a burst stands for roughly 6–30 synapses active together.' },
      { h: 'Shunting inhibition', eq: 'I = g<sub>I</sub>(t) · (V − (−65 mV))', p: 'GABA_A-like, 40 nS, τ = 8 ms. Its reversal equals rest, so alone it moves V by about 0 mV, but its conductance drains the excitatory current on its way to the soma. E<sub>GABA</sub> was set exactly at rest on purpose, to show pure shunting. Real E<sub>Cl</sub> varies between cells and over development; often it sits a little below rest, and then inhibition also hyperpolarizes.' },
      { h: 'Temporal summation', p: '1 ms apart the two EPSPs overlap and sum; 15 ms apart the first has decayed (τ<sub>m</sub> ≈ 10 ms) before the second arrives.' }
    ] }
  },
  kplus: {
    title: 'Too much potassium',
    body: `<p>In hyperkalemia (high blood potassium) there is more K⁺ outside, so less K⁺ leaks out and the resting inside becomes less negative.</p>
           <p>Raise it a little and the neuron turns twitchy: in this model it fires on its own. Raise it further and it fires only small spikes on its own, because many sodium channels stay plugged (shut by their inner plug). Raise it a lot and the inside is held up so far that the neuron can no longer fire.</p>`,
    math: { trace: true, title: 'Hyperkalemia', sections: [
      { h: 'Nernst', eq: 'E<sub>K</sub> = (RT/F) · ln([K]<sub>out</sub> / [K]<sub>in</sub>)', p: '{{kplus}}' },
      { h: 'The levels', p: 'The model only uses the ratio to normal outside K⁺: E<sub>K</sub> = −77 mV + (RT/F) · ln(ratio), at 6.3 °C. The buttons label the ratios ×1, 1.5, 2, 3 and 4 as blood K⁺ with 5 mM as normal (5, 7.5, 10, 15, 20 mM). The squid model\'s own normal outside K⁺ is about 16 mM (E<sub>K</sub> = −77 mV against about 400 mM inside), so in squid terms the same ratios are about 16, 24, 33, 49 and 65 mM.' },
      { h: 'Why firing fails', p: 'A depolarized membrane lowers h (Na⁺ inactivation): fewer channels are available. At ×1.5 the patch fires full spikes on its own, at ×2 only small ones; from ×3 it settles at a depolarized rest and cannot fire at all (depolarization block).' },
      { h: 'Clinically', p: 'Normal blood K⁺ is about 3.5–5 mM; above about 6.5 mM is dangerous, mainly for the heart. The brain\'s neurons are shielded from blood K⁺ swings by the blood–brain barrier; the heart is not, which is why hyperkalemia is a cardiac emergency.' }
    ], note: 'In this model the leak reversal shifts by 30% of the change in E<sub>K</sub> (part of the leak is K⁺).' }
  },
  energy: {
    title: 'The energy bill',
    body: `<p>Every spike lets Na⁺ in, and the pump has to push it back out, spending ATP (the cell's fuel molecule) on every few Na⁺ it moves.</p>
           <p>Compare the fuel needed to send one spike the same distance with and without myelin.</p>`,
    math: { title: 'ATP cost', sections: [
      { h: 'Ledger', eq: 'ATP = Q<sub>Na</sub> / (3e)', p: 'Q<sub>Na</sub> is the Na⁺ charge that entered (∫ I<sub>Na</sub> dt), e = 1.602 × 10⁻¹⁹ C.' },
      { h: 'This run (10 mm of 10 µm axon)', p: '{{energy}}' },
      { h: 'Real savings are smaller', p: 'This squid-type axon wastes Na⁺: its Na⁺ and K⁺ currents overlap, so about 4× the minimum charge enters per spike at 18.5 °C (the minimum is just what charges the membrane). Mammalian axons waste far less (about 1.3×), so the real saving from myelin is smaller than this run\'s ratio. Myelin also has its own upkeep: the oligodendrocytes (glial cells) that make and maintain it spend energy too.' },
      { h: 'The brain\'s budget', p: 'About 20% of the body\'s resting energy at about 2% of its mass. Most signaling energy goes to synapses and spikes (Attwell & Laughlin 2001; Harris & Attwell 2012).' }
    ] }
  },
  noise: {
    title: 'Random channels',
    body: `<p>Each channel opens and closes at random. With thousands of them the randomness mostly averages out, but near threshold it still matters.</p>
           <p>Give the same push several times: sometimes it fires, sometimes not. With fewer channels the patch even fires on its own.</p>`,
    math: { trace: true, title: 'Channel noise', sections: [
      { h: 'Model', p: 'Each Na⁺ channel is an 8-state Markov chain (m0–m3 × h), each K⁺ channel a 5-state chain (n0–n4); transitions are binomial draws every 0.01 ms.' },
      { h: 'Channel counts', p: 'Many: 30,000 Na⁺ and 9,000 K⁺ channels. Few: 3,000 and 900. Noise in the open count scales as 1/√N.' },
      { h: 'Patch size', p: 'ḡ<sub>Na</sub> = 120 mS/cm² is 1,200 pS/µm². At about 18 pS per channel that is about 67 Na⁺ channels per µm², so 30,000 channels fill about 450 µm² of membrane (a patch about 21 µm on a side). The K⁺ count gives the same area (360 pS/µm² ÷ 18 pS ≈ 20 per µm²). The Few patch is ten times smaller, about 45 µm².' },
      { h: 'The push', p: 'A 1 ms pulse of 6.9 µA/cm², just below the deterministic HH threshold (about 7). With the Many patch it fires about half the time (measured 51–52% over 1,000 runs).' }
    ], note: 'Reliability is an achievement of large numbers, not a built-in property (spec §13).' }
  }
};

// -- round 4: end-of-tour recap, common myths, presenter notes (education report §4b, §4e, §4d) --
// The recap: one line per stage, in the tour's own words (the label under each icon is the stage label).
NF.TEXT.recap = {
  title: 'One nerve impulse, in ten steps',
  lines: [
    'Potassium drifts out, leaving the inside slightly negative.',
    'Small nudges arrive and add up as they travel in.',
    'Past the tipping point, sodium coming in makes the inside less negative, which lets in even more sodium.',
    'Sodium floods in and the inside turns positive.',
    'Sodium channels plug themselves; potassium channels open.',
    'Potassium leaves and the inside goes negative again.',
    'Slow potassium channels keep letting potassium out, so the voltage dips just below rest.',
    'The plugs let go; for a while a new spike is hard.',
    'The spike is rebuilt at each node, back to full size, forward only.',
    'Calcium triggers a chemical message to the next neuron.'
  ],
  closing: 'That is one nerve impulse: random ions and a few kinds of channel. Under normal conditions it comes out full size every time, and the next neuron decides by adding many together. The pump restores the balance slowly, over minutes.'
};
// Common myths (Explore menu, last row). target: { stage: n } is the tour stage number (1-based);
// { scenario: id, control: 'button text' } opens that experiment and presses that control.
NF.TEXT.myths = [
  { myth: 'The pump makes the spike.', truth: 'The pump works over minutes; channels make the spike in milliseconds.', target: { stage: 8 } },
  { myth: 'Sodium and potassium swap sides during a spike.', truth: 'Only a tiny fraction crosses; the voltage changes, the amounts do not.', target: { stage: 4 } },
  { myth: 'Ions are drawn to where they belong.', truth: 'Every ion moves at random; more happen to cross one way. Watch the dots.', target: { stage: 1 } },
  { myth: 'A neuron is an on/off switch for its input.', truth: 'Inputs add up and can cancel; only the final spike is all-or-nothing.', target: { scenario: 'dendrite' } },
  { myth: 'Threshold is one fixed voltage.', truth: 'It moves with recent history: soon after a spike, only a stronger push works.', target: { scenario: 'refract' } },
  { myth: 'A stronger input makes a bigger spike.', truth: 'It makes more spikes, not bigger ones (each comes out full size unless the input is extreme).', target: { scenario: 'rate' } },
  { myth: 'Myelin is just insulation.', truth: 'It also makes the stretches between gaps charge up quickly, so the spike only has to be rebuilt at the gaps.', target: { scenario: 'race' } },
  { myth: 'Inhibition always pushes the voltage down.', truth: 'Some inhibition hardly changes the voltage and just opens a leak.', target: { scenario: 'dendrite', control: 'Inhibition alone' } },
  { myth: 'The same input always gives the same result.', truth: 'Channels open and close by chance, so near the tipping point the same push sometimes fires and sometimes does not.', target: { scenario: 'noise' } },
  { myth: 'Firing costs the cell almost nothing.', truth: 'Every spike lets ions leak across, and the pump has to spend fuel to put them back.', target: { scenario: 'energy' } }
];
// Presenter notes: one talking point per stage, shown with N in presenter mode only.
NF.TEXT.notes = [
  'Ask where the electricity comes from: ions jiggling at random and a few always-open potassium channels, so nothing is ever completely still.',
  'A single nudge fades, but the neuron adds many together; it is more like a vote than a switch.',
  'The tipping point is not a fixed voltage; ask what would make it easier to reach.',
  'Point at the meter: the voltage changes a lot while the ion counts barely change, so ions do not swap sides.',
  'Name the two things that end the rise, the sodium plugs and potassium leaving; the pump is not one of them.',
  'Charge leaving makes the inside negative again, and again only a tiny fraction of the ions cross.',
  'Ask why it dips below rest: the potassium channels are slow to close.',
  'Link to Explore, “Firing twice, quickly”; the pump works over minutes, not milliseconds.',
  'Compare it to a relay race: the spike is rebuilt at each node, the same size, in one direction.',
  'Close the loop: the next neuron is back at the input stage, and one synapse is rarely enough on its own.'
];

// -- round 6: prediction moments (T2-08; education report §4c). Off by default (Settings, "Ask me before key moments").
// Shown when the tour advances into stage `before` (1-based). No digits; no score: the reveal line shows whatever is picked.
NF.TEXT.predict = {
  eyebrow: 'What do you think happens next?',
  skip: 'Skip',
  items: [
    { before: 3, q: 'The nudges have added up. What happens next?',
      choices: ['The voltage drifts back to rest.', 'A few sodium channels open, then more.', 'Nothing changes.'],
      reveal: 'Yes: a few sodium channels open, and the sodium they let in opens more. The spike is under way.' },
    { before: 5, q: 'The inside is now positive. What stops the rise?',
      choices: ['A pump pushes the sodium out.', 'The sodium channels shut themselves.', 'The sodium runs out.'],
      reveal: 'The sodium channels shut themselves. A pump does clear the sodium later, but far too slowly for this.' },
    { before: 7, q: 'Potassium is still leaving as the spike ends. Where does the voltage go?',
      choices: ['Settle exactly at rest.', 'Dip below rest.', 'Stay positive.'],
      reveal: 'It dips below rest.' },
    { before: 9, q: 'As the spike travels, will it shrink?',
      choices: ['Fade a little each step.', 'Stay the same size.'],
      reveal: 'It stays the same size.' }
  ]
};
