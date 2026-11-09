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
        ]
      }
    },
    {
      label: 'Rising',
      title: 'Depolarization',
      body: `<p>Now most sodium channels are open. Na⁺, crowded outside and drawn toward the negative inside, wanders in far more often than it wanders out.</p>
             <p>That positive charge flips the inside to positive: depolarization (the inside turning positive). Only a tiny number of ions cross, so the amounts on each side barely change. What changes is the voltage.</p>`,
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
          { h: 'Recovery time', p: 'In this run h returns to 90% of its resting value about 10 ms after the stimulus (τ<sub>h</sub> at rest ≈ 5–8 ms at 6.3 °C; about 30× faster at body temperature).' },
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
             <p>Calcium triggers vesicles (tiny bubbles of chemical messenger) to merge with the membrane; how many is down to chance. The messenger, a neurotransmitter, drifts across the synapse (a narrow gap) and nudges the next neuron.</p>`,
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
