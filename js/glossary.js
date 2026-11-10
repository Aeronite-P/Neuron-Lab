/* =============================================================================
   GLOSSARY: one source of truth for the hover words (narration) and the
   "Words" list in Help. Entries are plain words, no numbers (education §4a).
   decorate(root) wraps the first plain-text use of each term in
   <span class="gl" tabindex="0" data-def="...">; ui.js shows the card.
   ========================================================================== */
window.NF = window.NF || {};
NF.GLOSSARY = [
  { term: 'ion', match: ['ions', 'ion'], def: 'An atom or molecule carrying an electric charge.' },
  { term: 'membrane', match: ['membranes', 'membrane'], def: 'The cell’s thin skin. Ions cannot slip through it freely.' },
  { term: 'channel', match: ['channels', 'channel'], def: 'A tiny tunnel through the membrane that lets certain ions pass.' },
  { term: 'gate', match: ['gates', 'gate'], def: 'A little door in a channel that opens or closes.' },
  { term: 'voltage-gated', match: ['voltage-gated'], def: 'Opens or closes depending on the voltage across the membrane.' },
  { term: 'depolarization', match: ['depolarization'], def: 'The inside becoming less negative, even turning positive.' },
  { term: 'repolarization', match: ['repolarization'], def: 'The voltage returning toward its resting level.' },
  { term: 'threshold', match: ['threshold'], def: 'The tipping point past which a spike builds itself.' },
  { term: 'spike', match: ['action potentials', 'action potential', 'spikes', 'spike'], def: 'An action potential: one brief surge of voltage that travels along a neuron.' },
  { term: 'inactivation', match: ['inactivation'], def: 'A sodium channel’s built-in plug blocking the pore soon after it opens.' },
  { term: 'refractory period', match: ['refractory period'], def: 'A short recovery time when a new spike is hard or impossible.' },
  { term: 'voltage', match: ['voltage'], def: 'The electrical difference between the inside of the cell and the outside. The meter shows it.' },
  { term: 'ATP', match: ['ATP'], def: 'The cell’s fuel molecule. Spending one releases a little energy.' },
  { term: 'axon initial segment', match: ['axon initial segment'], def: 'The start of the axon, where the spike is triggered.' },
  { term: 'soma', match: ['soma'], def: 'The cell body, where the inputs add up.' },
  { term: 'synaptic cleft', match: ['synaptic cleft'], def: 'The tiny gap between two neurons, where messenger chemicals cross.' },
  { term: 'hyperkalemia', match: ['hyperkalemia'], def: 'Too much potassium in the blood, which upsets how nerves and the heart fire.' },
  { term: 'inhibition', match: ['inhibitory', 'inhibition'], def: 'Input that makes a neuron less likely to fire.' },
  { term: 'axon', match: ['axons', 'axon'], def: 'The long output cable that carries the spike away.' },
  { term: 'myelin', match: ['myelin'], def: 'A fatty wrap, made by helper cells, that speeds the signal.' },
  { term: 'node', match: ['nodes', 'node'], def: 'A small gap in the myelin where the spike is rebuilt.' },
  { term: 'synapse', match: ['synapses', 'synapse'], def: 'A meeting point where one neuron passes a message to the next.' },
  { term: 'neurotransmitter', match: ['neurotransmitters', 'neurotransmitter'], def: 'A chemical messenger one neuron releases to nudge the next.' },
  { term: 'vesicle', match: ['vesicles', 'vesicle'], def: 'A tiny bubble holding messenger molecules.' },
  { term: 'pump', match: ['pumps', 'pump'], def: 'A protein that uses fuel to push sodium out and potassium in, slowly.' },
  { term: 'undershoot', match: ['undershoot'], def: 'A brief dip below the resting level after a spike.' },
  { term: 'dendrite', match: ['dendrites', 'dendrite'], def: 'A branching input wire that receives nudges from other neurons.' }
];

NF.glossary = (function () {
  // one regex over every match form, longest first; whole words only (letters, digits, hyphens are word chars)
  const forms = [];
  NF.GLOSSARY.forEach((e, i) => e.match.forEach(m => forms.push({ m: m.toLowerCase(), i })));
  forms.sort((a, b) => b.m.length - a.m.length);
  const byForm = new Map(forms.map(f => [f.m, f.i]));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp('(?<![\\p{L}\\p{N}_-])(' + forms.map(f => esc(f.m)).join('|') + ')(?![\\p{L}\\p{N}_-])', 'giu');

  // text inside <b> (colour spans), an existing term, or a control is never wrapped
  const skip = (node, root) => {
    for (let p = node.parentNode; p && p !== root; p = p.parentNode) {
      if (p.nodeType === 1 && (p.tagName === 'B' || p.tagName === 'BUTTON' || p.classList.contains('gl'))) return true;
    }
    return false;
  };
  const parenDelta = (s) => { let d = 0; for (const c of s) { if (c === '(') d++; else if (c === ')') d--; } return d; };

  // Wrap the first plain-text use of each term (outside any "(...)" definition). Idempotent: terms
  // already wrapped count as used and their text is skipped.
  function decorate(root) {
    if (!root) return 0;
    const used = new Set([...root.querySelectorAll('.gl')].map(el => +el.dataset.gi));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; for (let n; (n = walker.nextNode());) nodes.push(n);
    let depth = 0, added = 0;
    for (const node of nodes) {
      const text = node.nodeValue, eligible = !skip(node, root);
      const hits = [];
      if (eligible) {
        RE.lastIndex = 0;
        for (let m; (m = RE.exec(text));) {
          const gi = byForm.get(m[1].toLowerCase());
          if (used.has(gi)) continue;
          if (depth + parenDelta(text.slice(0, m.index)) > 0) continue;   // inside a "(...)" definition
          used.add(gi); hits.push({ at: m.index, len: m[1].length, gi });
        }
      }
      depth = Math.max(0, depth + parenDelta(text));
      // split from the end so earlier offsets stay valid
      for (let k = hits.length - 1; k >= 0; k--) {
        const { at, len, gi } = hits[k];
        const word = node.splitText(at); word.splitText(len);
        const span = document.createElement('span');
        span.className = 'gl'; span.tabIndex = 0; span.dataset.gi = gi; span.dataset.def = NF.GLOSSARY[gi].def;
        word.parentNode.replaceChild(span, word); span.appendChild(word);
        added++;
      }
    }
    return added;
  }
  return { decorate };
})();
