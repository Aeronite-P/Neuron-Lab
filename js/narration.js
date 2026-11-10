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
  stages: [
    {
      label: 'Rest',
      title: 'A neuron at rest',
      body: `<p>This is a neuron (a nerve cell). Its thin skin, the membrane, separates two salty liquids: lots of <b class="na">sodium (Na⁺)</b> outside and lots of <b class="k">potassium (K⁺)</b> inside.</p>
             <p>Every ion (a charged atom) jiggles at random. A few always-open potassium leak channels (tiny tunnels through the membrane) let K⁺ wander out now and then, which leaves the inside slightly negative.</p>`,
      math: {
        title: 'Resting potential',
        sections: [
          { h: 'Voltage across the membrane', p: 'V = V<sub>inside</sub> − V<sub>outside</sub> ≈ −65 mV in this model (−60 to −70 mV in real neurons).' },
          { h: 'Concentrations (mammalian neuron, mM)', p: 'Na⁺ 145 outside / 15 inside. K⁺ 5 outside / 140 inside.' },
          { h: 'Nernst potential', eq: 'E = (RT / zF) · ln([out] / [in])', p: 'At 37 °C: E<sub>K</sub> ≈ −89 mV, E<sub>Na</sub> ≈ +61 mV. Each is the voltage at which that ion’s inward and outward drift balance.' },
          { h: 'Why rest is near E<sub>K</sub>', p: 'At rest the membrane is about 25–40× more permeable to K⁺ than Na⁺ (P<sub>K</sub> : P<sub>Na</sub> ≈ 1 : 0.04), so the voltage sits close to E<sub>K</sub>, pulled slightly up by a small Na⁺ leak. It is a steady state, not an equilibrium.' },
          { h: 'The pump', p: 'Na⁺/K⁺-ATPase: 3 Na⁺ out, 2 K⁺ in, per ATP. It adds only a few mV directly; its job is keeping the gradients over minutes to hours.' }
        ],
        note: 'The tour runs the Hodgkin–Huxley (1952) model quietly in the background. Ion counts on screen are symbolic: each crossing stands for many ions.'
      }
    },
    {
      label: 'Input',
      title: 'A signal arrives',
      body: `<p>Other neurons touch this one on its dendrites (the branching input wires). Each touch opens a few channels and sends a small electrical nudge toward the soma (the cell body).</p>
             <p>The nudge fades as it travels. One is far too weak, but many arriving together add up.</p>`,
      math: {
        title: 'Synaptic input',
        sections: [
          { h: 'Synaptic current', eq: 'I<sub>syn</sub> = g<sub>syn</sub>(t) · (V − E<sub>syn</sub>)', p: 'A synapse changes a conductance, not a fixed voltage. For glutamate (AMPA) E<sub>syn</sub> ≈ 0 mV and g decays with τ ≈ 2 ms.' },
          { h: 'Size of one input', p: 'A single distal input is about 0.2–1 mV at the soma. Reaching threshold takes tens of near-simultaneous inputs (spatial summation) or rapid repeats (temporal summation).' },
          { h: 'Fading with distance', eq: 'λ = √(R<sub>m</sub> · d / 4R<sub>i</sub>)', p: 'Dendrites are leaky cables. Typical length constant λ ≈ 300–800 µm; membrane time constant τ<sub>m</sub> ≈ 10–50 ms.' }
        ],
        note: 'Input processing is graded and location-dependent. Only the output spike is all-or-none.'
      }
    },
    {
      label: 'Threshold',
      title: 'The tipping point',
      body: `<p>The combined nudge reaches the axon initial segment (the first stretch of the axon), which is packed with voltage-gated sodium channels (tunnels that open when the inside becomes less negative).</p>
             <p>A few of their gates flick open and let Na⁺ in, which opens more gates. Past this tipping point, the threshold, the loop feeds itself and cannot be stopped. That is why a neuron fires all the way or not at all.</p>`,
      math: {
        title: 'Threshold',
        sections: [
          { h: 'What threshold really is', p: 'Not a fixed voltage. It is the moment the inward Na⁺ current starts to exceed the outward K⁺ + leak current, so the depolarization feeds itself.' },
          { h: 'In this run', p: 'The net ionic current I<sub>Na</sub> + I<sub>K</sub> + I<sub>L</sub> turns inward at about −57 mV. After recent firing (some Na⁺ channels still inactivated) it would be higher.' },
          { h: 'Positive feedback', p: 'Depolarization → more Na⁺ channels open → more Na⁺ enters → more depolarization.' },
          { h: 'Why the AIS', p: 'Na⁺ channel density in the axon initial segment is roughly 30–50× that of the soma, so the spike starts there, not in the cell body.' }
        ],
        note: 'Each drawn channel flickers open at random. Near threshold the model’s open fraction (m³) is only about 0.5%, so on screen small probabilities are lifted (square root) to make the first openings visible.'
      }
    },
    {
      label: 'Rising',
      title: 'Depolarization',
      body: `<p>Now most sodium channels are open. Na⁺ is crowded outside and the inside is negative, so its random steps carry it in through the open channels far more often than out.</p>
             <p>The Na⁺ that gets in stays inside, and its positive charge flips the inside to positive: depolarization (the inside turning positive). Each glowing dot stands for many ions, yet only a tiny fraction cross, so the amounts on each side barely change; what changes is the voltage.</p>`,
      math: {
        title: 'Rising phase',
        sections: [
          { h: 'Sodium conductance', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> · m³ · h', p: 'ḡ<sub>Na</sub> = 120 mS/cm², E<sub>Na</sub> = +50 mV (squid model). Three fast “m” activation gates must all open; the slower “h” gate must not yet have closed.' },
          { h: 'Gate kinetics', eq: 'dx/dt = α<sub>x</sub>(V)(1 − x) − β<sub>x</sub>(V)·x', p: 'Activation is fast (τ<sub>m</sub> ≈ 0.1–0.5 ms). The membrane can depolarize at up to about 500 mV/ms.' },
          { h: 'How much Na⁺ actually enters', p: 'In a squid giant axon one spike changes internal Na⁺ by about 1 part in 100,000; even in a thin mammalian axon it is well under 1%.' }
        ]
      }
    },
    {
      label: 'Peak',
      title: 'The peak',
      body: `<p>Each sodium channel has a second gate: a plug on a short chain that swings into the opening about a millisecond after the channel opens. This inactivation (the channel plugging itself) stops the sodium flow.</p>
             <p>At the same time, slower voltage-gated potassium channels begin to open.</p>`,
      math: {
        title: 'Peak',
        sections: [
          { h: 'Why the peak stops short of E<sub>Na</sub>', p: 'Peak ≈ +40 mV, below E<sub>Na</sub> = +50 mV, because h (inactivation) is already falling and n (K⁺ activation) is rising. The driving force (V − E<sub>Na</sub>) also shrinks as V nears E<sub>Na</sub>.' },
          { h: 'Two separate gates', p: 'Activation (m, fast) and inactivation (h, slower, τ<sub>h</sub> ≈ 1–5 ms) are different parts of the channel. A channel can be activated and inactivated at once: open gate, plugged pore, no current.' },
          { h: 'Delayed rectifier K⁺', eq: 'g<sub>K</sub> = ḡ<sub>K</sub> · n⁴', p: 'Four slower “n” gates, τ<sub>n</sub> ≈ 1–5 ms.' }
        ],
        note: 'In this model about 40% of Na⁺ channels are already inactivated at rest. The plugs drawn here show the extra inactivation caused by the spike.'
      }
    },
    {
      label: 'Falling',
      title: 'Repolarization',
      body: `<p>With the sodium channels plugged and the potassium channels open, K⁺ wanders out more than in.</p>
             <p>Losing that positive charge makes the inside negative again: repolarization (the inside returning to negative).</p>`,
      math: {
        title: 'Falling phase',
        sections: [
          { h: 'Potassium current', eq: 'I<sub>K</sub> = ḡ<sub>K</sub> · n⁴ · (V − E<sub>K</sub>)', p: 'ḡ<sub>K</sub> = 36 mS/cm², E<sub>K</sub> = −77 mV (squid model). The net current is now outward and V falls at about 100–200 mV/ms.' },
          { h: 'Charge balance', p: 'The K⁺ that leaves roughly equals the Na⁺ that entered. Again a negligible fraction of the pool.' }
        ]
      }
    },
    {
      label: 'Undershoot',
      title: 'The undershoot',
      body: `<p>Potassium channels close slowly, so for a moment extra K⁺ keeps leaving.</p>
             <p>The inside dips a little more negative than at rest: the undershoot (a brief dip below the resting level). As the last potassium gates close, it drifts back.</p>`,
      math: {
        title: 'Afterhyperpolarization',
        sections: [
          { h: 'How low', p: 'Minimum ≈ −76 mV in this run, close to E<sub>K</sub> = −77 mV, because g<sub>K</sub> is still above its resting value.' },
          { h: 'Why it ends', p: 'n decays back toward rest with τ<sub>n</sub> of several ms at these voltages. Many mammalian neurons add Ca²⁺-activated K⁺ channels (SK, BK) for longer undershoots that regulate firing rate.' }
        ]
      }
    },
    {
      label: 'Reset',
      title: 'A short recovery',
      body: `<p>The sodium plugs let go one by one and the gates reset. Until enough have recovered, this patch cannot fire again: the refractory period (a short recovery time). That is why the signal only travels forward.</p>
             <p>In the background, the sodium–potassium pump (a protein that uses energy to swap 3 Na⁺ out for 2 K⁺ in) slowly keeps both sides stocked. It does not make the spike.</p>`,
      math: {
        title: 'Refractory period',
        sections: [
          { h: 'Absolute refractory period', p: 'About 1 ms at 37 °C. h is near zero, so no stimulus of any strength can produce a spike.' },
          { h: 'Relative refractory period', p: 'Several ms. h is partly recovered and n is still raised, so a spike needs a stronger push and is slightly smaller.' },
          { h: 'Recovery time', p: 'In this run h returns to 90% of its resting value about 12 ms after the input began (τ<sub>h</sub> at rest ≈ 5–8 ms at 6.3 °C; about 30× faster at body temperature).' },
          { h: 'One-way travel', p: 'The membrane just behind the spike is refractory, so the spreading current can excite only the patch ahead.' }
        ]
      }
    },
    {
      label: 'Travel',
      title: 'Jumping down the axon',
      body: `<p>The spike now travels down the axon (the long output cable). Most of it is wrapped in myelin (a fatty sleeve made by helper cells), with small gaps called nodes.</p>
             <p>The wrapped stretches need very little charge, so they charge up almost instantly. The spike only has to be rebuilt at each node, so it seems to jump from node to node, always the same size.</p>`,
      math: {
        title: 'Saltatory conduction',
        sections: [
          { h: 'Myelinated speed', p: 'v ≈ 6 m/s per µm of fiber diameter (Hursh 1939): a 10 µm fiber conducts at about 60 m/s.' },
          { h: 'Unmyelinated speed', p: 'v grows only with √d: a 1 µm C-fiber manages about 0.5–2 m/s; the squid giant axon (500 µm) needs its huge size to reach about 20 m/s.' },
          { h: 'Why myelin works', p: 'Many wraps in series cut the internode’s capacitance (and leak) by about the number of wraps, so it needs very little charge to change voltage. Na⁺ channels sit at the nodes (about 1000–2000 per µm²).' },
          { h: 'Safety factor', p: 'Current delivered to the next node ÷ current needed to fire it ≈ 5–7 in healthy fibers. Below 1, conduction fails.' }
        ],
        note: 'This view runs a cable model: active nodes, passive internodes. Not to scale: real internodes are about 100× the fiber diameter.'
      }
    },
    {
      label: 'Synapse',
      title: 'Passing the message on',
      body: `<p>At the axon terminal (the output tip), the spike opens calcium channels and <b class="ca">calcium (Ca²⁺)</b> wanders in.</p>
             <p>Calcium triggers vesicles (tiny bubbles of chemical messenger) to merge with the membrane; how many is down to chance. The messenger, a neurotransmitter, drifts across the synapse (a narrow gap), briefly opens channels on the next neuron, and is then cleared away.</p>`,
      bodyNone: `<p>At the axon terminal (the output tip), the spike opens calcium channels and <b class="ca">calcium (Ca²⁺)</b> wanders in.</p>
             <p>This time, by chance, no vesicle (bubble of chemical messenger) was released. Real synapses often fail like this; reliability comes from having many of them. Press Fire again to try once more.</p>`,
      math: {
        title: 'Chemical synapse',
        sections: [
          { h: 'Calcium gradient', p: 'Ca²⁺ is about 2 mM outside and 0.0001 mM inside: roughly 10,000 : 1, so E<sub>Ca</sub> ≈ +130 mV.' },
          { h: 'Release', p: 'Release rises roughly with the 4th power of Ca²⁺ entry (Dodge & Rahamimoff 1967). Each docked vesicle releases with probability p ≈ 0.1–0.9 per spike.' },
          { h: 'Sizes', p: 'A vesicle is about 40 nm wide and holds about 2,000–5,000 glutamate molecules. The gap is about 20 nm. Total synaptic delay ≈ 0.5–1 ms.' },
          { h: 'In this run', p: 'The number released is a binomial draw from the docked vesicles, so it differs on every run.' }
        ]
      }
    }
  ],

  // Explore scenarios: menu text (narration + math are filled in explore.js)
  scenarios: [
    { id: 'race',     t: 'Myelin race',               d: 'Two axons of the same width. One is wrapped in myelin. Which signal arrives first?' },
    { id: 'refract',  t: 'Firing twice, quickly',     d: 'Try to fire again too soon and see why the second spike fails.' },
    { id: 'rate',     t: 'Stronger input',            d: 'A stronger push gives more spikes, not bigger ones.' },
    { id: 'drugs',    t: 'Toxins and drugs',          d: 'Pufferfish toxin, a potassium blocker, and a numbing drug.' },
    { id: 'ms',       t: 'Multiple sclerosis',        d: 'Damaged myelin slows and then blocks the signal; warmth makes it worse.' },
    { id: 'dendrite', t: 'Adding up inputs',          d: 'Timing matters, and inhibition can quietly short-circuit excitation.' },
    { id: 'kplus',    t: 'Too much potassium',        d: 'Raise outside potassium and the neuron loses its ability to fire.' },
    { id: 'energy',   t: 'The energy bill',           d: 'How much fuel each spike costs, with and without myelin.' },
    { id: 'noise',    t: 'Random channels',           d: 'Near threshold, the same input sometimes fires and sometimes does not.' }
  ]
};

// Explore scenario narration + Math panel content (edit freely)
NF.TEXT.scn = {
  race: {
    title: 'Myelin race',
    body: `<p>Two axons of exactly the same width. The top one is wrapped in myelin (a fatty sleeve) with gaps called nodes; the bottom one is bare.</p>
           <p>Press <b>Fire</b>. On the bare axon the spike has to be rebuilt at every point along the way. On the wrapped one it is rebuilt only at the nodes.</p>`,
    math: { title: 'Conduction velocity', sections: [
      { h: 'This run (model)', p: '{{race}}' },
      { h: 'Real fibers', p: 'Myelinated: v ≈ 6 m/s per µm of fiber diameter (Hursh 1939), so about 60 m/s for 10 µm. Unmyelinated: v grows only with √d, about 0.5–2 m/s for a 1 µm C-fiber.' },
      { h: 'Why', p: 'Myelin cuts the internode capacitance by about the number of wraps, so a node can charge the next node quickly. The unmyelinated axon has to charge every patch of full-capacitance membrane.' }
    ], note: 'Both axons run the same Hodgkin–Huxley channels at 18.5 °C (squid kinetics), 10 µm wide and 10 mm long. Real mammalian fibers at 37 °C are faster; the ratio is what to compare.' }
  },
  refract: {
    title: 'Firing twice, quickly',
    body: `<p>Push the membrane twice and choose how long to wait between the pushes.</p>
           <p>Right after a spike most sodium channels are still plugged (inactivated), so a second push cannot open enough of them. Watch the plugs: the longer you wait, the more of them have let go.</p>`,
    math: { title: 'Refractory periods', sections: [
      { h: 'Protocol', p: 'Two 0.5 ms current pulses (20 µA/cm², or 80 µA/cm² for the stronger push) separated by 5, 10 or 20 ms. HH squid model at 6.3 °C.' },
      { h: 'Absolute refractory period', p: 'h is near zero: no push of any size works (here, the 5 ms gap).' },
      { h: 'Relative refractory period', p: 'h is partly recovered and n is still raised: a stronger push can fire a slightly smaller spike (the 10 ms gap).' },
      { h: 'Body temperature', p: 'Everything runs about 30× faster at 37 °C: an absolute refractory period of about 1 ms.' }
    ] }
  },
  rate: {
    title: 'Stronger input',
    body: `<p>Hold the input steady and change how strong it is. Every spike that leaves the axon initial segment is the same size.</p>
           <p>A stronger push only brings the next spike sooner. You get more spikes, not bigger ones: this is how neurons signal "how much" (frequency coding).</p>`,
    math: { title: 'Frequency coding', sections: [
      { h: 'Input', p: 'A steady current into the HH patch: 0 to 40 µA/cm². The patch needs about 2.3 µA/cm² (rheobase) to fire repeatedly.' },
      { h: 'Rate', p: '{{rate}}' },
      { h: 'Amplitude', p: 'Every spike peaks within a few mV of +40 mV. The largest input changes the timing, not the size.' }
    ] }
  },
  drugs: {
    title: 'Toxins and drugs',
    body: `<p><b>TTX</b> (pufferfish toxin) caps the outside of sodium channels: no spike at all. <b>TEA</b> blocks potassium channels, so the inside stays positive longer and the spike gets wide.</p>
           <p><b>Lidocaine</b> (a numbing drug) slips into sodium channels from the inside, mostly into ones that keep opening. So it blocks a busy nerve more than a quiet one.</p>`,
    math: { title: 'Channel blockers', sections: [
      { h: 'TTX', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> m³h · (1 − f<sub>TTX</sub>)', p: 'Blocks the outer pore, regardless of voltage. Here f = 1.' },
      { h: 'TEA', eq: 'g<sub>K</sub> = ḡ<sub>K</sub> n⁴ · (1 − f<sub>TEA</sub>)', p: 'Here f = 0.9, with a small holding current so the cell stays at −65 mV. Spike width (above −20 mV) goes from about 1.7 ms to about 3.6 ms.' },
      { h: 'Lidocaine (use-dependent)', eq: 'g<sub>Na</sub> = ḡ<sub>Na</sub> m³h · (1 − D)', p: 'D binds open and inactivated channels and unbinds slowly. Fast pushes (every 25 ms) leave no time to unbind, so D builds up; slow pushes (every 150 ms) give it time to leave.' }
    ] }
  },
  ms: {
    title: 'Multiple sclerosis',
    body: `<p>In multiple sclerosis (MS) the immune system damages myelin. The bared stretch soaks up charge, so the next node charges slowly: the signal slows and, if the damage is bad enough, stops.</p>
           <p>Warmth makes sodium channels shut sooner, so less charge reaches the next node: a hot bath can tip a weak fiber into failure (Uhthoff's phenomenon). The drug 4-AP blocks the exposed potassium channels and can rescue it.</p>`,
    math: { title: 'Demyelination', sections: [
      { h: 'Damage', p: 'Three internodes lose wraps: mild 20, moderate 8, severe 3 (healthy 150). The internode capacitance rises as C<sub>m</sub>/wraps.' },
      { h: 'Exposed Kv1 channels', p: 'Kv1 potassium channels near each node are normally hidden under the myelin. Exposed, they let charge leak out. 4-AP blocks them (dalfampridine is used clinically in MS).' },
      { h: 'Temperature', eq: 'φ = 3<sup>(T − 6.3)/10</sup>', p: 'All gates speed up with warmth (Q10 = 3). The Na⁺ current becomes briefer and delivers less charge, so the safety factor falls.' },
      { h: 'This run', p: '{{ms}}' }
    ], note: 'The squid kinetics only show heat block in a cooler range, so the temperature shown is the model temperature + 8 °C. The direction and mechanism are real.' }
  },
  dendrite: {
    title: 'Adding up inputs',
    body: `<p>Inputs arrive far out on a dendrite. One burst fades before it reaches the axon initial segment; two arriving close together add up and fire the neuron. Two far apart in time do not.</p>
           <p>An inhibitory input on the path barely changes the voltage at all, yet it cancels the excitation: it opens a leak that short-circuits (shunts) the current.</p>`,
    math: { title: 'Dendritic integration', sections: [
      { h: 'Model', p: 'A passive dendrite (24 × 15 µm, 2 µm wide), an HH soma and an AIS with 5× the Na⁺ conductance, at 20 °C.' },
      { h: 'Excitation', eq: 'I = g<sub>E</sub>(t) · (V − 0 mV)', p: 'AMPA-like: 6 nS per burst, decaying with τ = 2 ms. One burst gives about 9 mV at the soma.' },
      { h: 'Shunting inhibition', eq: 'I = g<sub>I</sub>(t) · (V − (−65 mV))', p: 'GABA_A-like, 40 nS, τ = 8 ms. Its reversal equals rest, so alone it moves V by about 0 mV, but its conductance drains the excitatory current on its way to the soma.' },
      { h: 'Temporal summation', p: '1 ms apart the two EPSPs overlap and sum; 15 ms apart the first has decayed (τ<sub>m</sub> ≈ 10 ms) before the second arrives.' }
    ] }
  },
  kplus: {
    title: 'Too much potassium',
    body: `<p>In hyperkalemia (high blood potassium) there is more K⁺ outside, so less K⁺ leaks out and the resting inside becomes less negative.</p>
           <p>A little more makes the neuron twitchy. A lot more holds the inside up, the sodium channels stay plugged, and the neuron can no longer fire.</p>`,
    math: { title: 'Hyperkalemia', sections: [
      { h: 'Nernst', eq: 'E<sub>K</sub> = (RT/F) · ln([K]<sub>out</sub> / [K]<sub>in</sub>)', p: '{{kplus}}' },
      { h: 'Why firing fails', p: 'A depolarized rest lowers h (Na⁺ inactivation): fewer channels are available, so the patch cannot generate a full spike (depolarization block).' },
      { h: 'Clinically', p: 'Normal blood K⁺ is about 3.5–5 mM; above about 6.5 mM is dangerous, mainly for the heart.' }
    ], note: 'In this model the leak reversal shifts by 30% of the change in E<sub>K</sub> (part of the leak is K⁺).' }
  },
  energy: {
    title: 'The energy bill',
    body: `<p>Every spike lets Na⁺ in, and the pump has to push it back out, spending one ATP (the cell's fuel molecule) for every 3 Na⁺ it moves.</p>
           <p>Compare the fuel needed to send one spike the same distance with and without myelin.</p>`,
    math: { title: 'ATP cost', sections: [
      { h: 'Ledger', eq: 'ATP = Q<sub>Na</sub> / (3e)', p: 'Q<sub>Na</sub> is the Na⁺ charge that entered (∫ I<sub>Na</sub> dt), e = 1.602 × 10⁻¹⁹ C.' },
      { h: 'This run (10 mm of 10 µm axon)', p: '{{energy}}' },
      { h: 'The brain\'s budget', p: 'About 20% of the body\'s resting energy at about 2% of its mass. Most signaling energy goes to synapses and spikes (Attwell & Laughlin 2001; Harris & Attwell 2012).' }
    ] }
  },
  noise: {
    title: 'Random channels',
    body: `<p>Each channel opens and closes at random. With thousands of them the randomness mostly averages out, but near threshold it still matters.</p>
           <p>Give the same push several times: sometimes it fires, sometimes not. With fewer channels the patch even fires on its own.</p>`,
    math: { title: 'Channel noise', sections: [
      { h: 'Model', p: 'Each Na⁺ channel is an 8-state Markov chain (m0–m3 × h), each K⁺ channel a 5-state chain (n0–n4); transitions are binomial draws every 0.01 ms.' },
      { h: 'Channel counts', p: 'Many: 30,000 Na⁺ and 9,000 K⁺ channels. Few: 3,000 and 900. Noise in the open count scales as 1/√N.' },
      { h: 'The push', p: 'A 1 ms pulse of 6.8 µA/cm². Deterministic HH needs about 7; with noise it succeeds about half the time.' }
    ], note: 'Reliability is an achievement of large numbers, not a built-in property (spec §13).' }
  }
};
