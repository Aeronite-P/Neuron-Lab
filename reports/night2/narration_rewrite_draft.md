# Narration rewrite draft (T2-01, T2-02)

Source: education review §3 rewrites, corrected against the science review (S2, S5, S8, S12) and the model.
Rules: one idea per stage, ≤ ~75 words, terms defined inline once, no digits anywhere in `body` or `scale`,
the same words in the tour and in Explore ("plug"), "spike (action potential)" defined once in stage 3.
The Math panels are unchanged except where noted.

## Scale lines
- default: `A computer model of a squid's giant nerve fibre (the first one ever measured in detail), run cold and in slow motion. One dot stands for many ions; crossings are exaggerated.`
- stage 2 (keep): `Input pulses are animated by hand (not computed). Each touch stands for a group of synapses.`
- stage 9: `Spacing is not to scale: the gaps are drawn far longer and the wrapped stretches far shorter than real. The clock shows model time.`
- stage 10: `Vesicles, gap and receptors are drawn to scale with each other. Time is slowed by a different amount at each step (the clock shows model time). One dot is many molecules.`
- Explore (keep): `Model: squid giant axon channels. Mammalian neurons work the same way, faster and with somewhat different channels.` → reword without the citation: `A computer model of squid nerve-fibre channels. Mammalian neurons work the same way, faster and with somewhat different channels.`

## Stage bodies

### 1 Rest — "A neuron at rest"
<p>Everything you think, feel or do runs on signals in cells like this one: a neuron (a nerve cell). Its thin skin, the membrane, separates two salty liquids, with lots of <b class="na">sodium (Na⁺)</b> outside and lots of <b class="k">potassium (K⁺)</b> inside.</p>
<p>Ions (atoms carrying an electric charge) jiggle at random. A few always-open potassium channels (tiny tunnels through the membrane) let K⁺ wander out now and then. That leaves the inside slightly more negative than the outside, and it stays that way.</p>
(78 words)

### 2 Input — "A signal arrives"
<p>Other neurons pass messages to this one at synapses (meeting points where one neuron nudges the next), mostly on its dendrites (the branching input wires). Each nudge is a small electrical blip that fades as it travels toward the soma (the cell body).</p>
<p>One nudge is far too weak to matter, but many arriving together add up.</p>
(57 words)

### 3 Threshold — "The tipping point"
<p>The added-up nudges reach the axon initial segment (the start of the output cable). It is packed with sodium channels whose gates (little doors) swing open when the inside becomes less negative.</p>
<p>A few open and let Na⁺ in, which opens more. Past the tipping point, the threshold, this feeds itself and runs to completion: a spike (one brief, full-size surge of voltage, also called an action potential). A spike happens in full, or not at all.</p>
(78 words)

### 4 Rising — "Depolarization" (title → "The rise (depolarization)")
<p>Now many more sodium channels open. Na⁺ is crowded outside and the inside is negative, so its random steps carry it in through the open channels far more often than out.</p>
<p>The Na⁺ that gets in spreads into the cell, and its positive charge flips the inside to positive: depolarization (the inside turning positive). Only a tiny fraction of the ions cross, so the amounts on each side barely change; what changes is the voltage.</p>
(76 words; unchanged in substance)

### 5 Peak — "The peak"
<p>The rise stops. Each sodium channel has a second gate: a short loop on its inner side that swings in and plugs the channel shortly after it opens. This is inactivation (a channel shutting itself even though it is still switched on).</p>
<p>As the plugs go in one by one, less Na⁺ gets through. At the same time, the slower potassium channels begin to open.</p>
(66 words)

### 6 Falling — "Repolarization" (title → "The fall (repolarization)")
<p>The potassium channels are open now. Na⁺ is still pouring in (in this model most of it enters after the peak), but K⁺ leaves even faster, so the inside loses positive charge.</p>
<p>That pulls the voltage back down: repolarization (the inside returning to negative). Again only a tiny share of the K⁺ crosses, so the amounts on each side barely change.</p>
(63 words; the mammalian "leaner" sentence moves to the Math note, which already has the overlap numbers)

### 7 Undershoot — keep the current body (40 words)

### 8 Reset — "A short recovery" (label → "Recovery")
<p>Now the plugs let go, one by one. Until enough have, this patch cannot fire again at all; for a while after that it fires only with a stronger push, because the tipping point has moved. This quiet time is the refractory period (a short recovery time).</p>
<p>Meanwhile the sodium–potassium pump (a protein that burns fuel to carry Na⁺ out and K⁺ back in) works far more slowly, over seconds to minutes. It keeps the supplies topped up; it does not make the spike.</p>
(80 words)

### 9 Travel — "Racing down the axon"
<p>The spike now races down the axon (the long output cable). Most of the axon is wrapped in myelin (a fatty sleeve made by helper cells), with small bare gaps called nodes.</p>
<p>A wrapped stretch passes the voltage on very fast, so the spike is rebuilt only at the nodes, at full size every time. That is what makes it quick. The nodes just behind it are still recovering (grey), so it does not turn back.</p>
(76 words; "covers many nodes at once" and "spreads back into the soma" stay in the Math panel)

### 10 Synapse — "Passing the message on"
<p>At the axon terminal (the output tip), the spike opens calcium (<b class="ca">Ca²⁺</b>) channels. A vesicle (a tiny bubble of chemical messenger) sitting next to an open channel may fuse with the membrane and release its messenger, called a neurotransmitter.</p>
<p>The messenger spreads across the synaptic cleft (the tiny gap to the next cell) and opens channels there, letting Na⁺ in. One synapse gives only a small nudge: it takes many together to fire the next neuron.</p>
(75 words)
bodyNone: keep, with "vesicle" now defined above.

## Math notes to adjust alongside
- Stage 1 note: "about 30× faster" → "several times faster (its spikes are briefer, with somewhat different channels; warming these squid kinetics alone would give about 30×)".
- Stage 6 note: add the moved sentence "Mammalian neurons are leaner: their sodium channels shut sooner, so the two flows overlap much less."
- Stage 9 Math: add "The push is injected at the far end of the AIS, where the input arrives in stage 3; its denser channels fire it a few microseconds before the soma." Node spike "about 0.7 ms". "does not turn back along the axon".
- Stage 10 body/Math: Math "0.3–1.7 mV" stays; body says "a small nudge".
- Stage 5 Math: τh "about 1–8 ms", τn "about 1–5.5 ms".

## Other copy (index.html, round 3 when C's file is free)
- Header subtitle: `one nerve impulse (action potential), step by step`.
- Meter label: `Inside of the cell, compared with outside`.
- Top-bar labels: 3 "Tipping point", 8 "Recovery".
