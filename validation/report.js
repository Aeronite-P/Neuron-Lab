// Writes VALIDATION.md from validation/results.json. Every number in the report comes from
// that file, which judge.js writes.   Run:  node validation/report.js
const fs = require('fs'), path = require('path');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json'), 'utf8'));

const f = (x) => {
  if (x === null || x === undefined) return 'n/a';
  if (typeof x !== 'number') return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  return a < 1e-3 || a >= 1e5 ? x.toExponential(1).replace('e', ' × 10^').replace('^-', '^−') : String(+x.toPrecision(3));
};
const list = (a) => a.map(f).join(', ');
const group = (g) => R.results.filter(r => r.group === g);
const get = (id) => R.results.find(r => r.id === id);
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
const out = [];
const P = (...s) => out.push(...s, '');

const judged = R.results.filter(r => r.group !== 'K');
const tally = (rs) => ({ PASS: rs.filter(r => r.verdict === 'PASS').length, FAIL: rs.filter(r => r.verdict === 'FAIL').length, VOID: rs.filter(r => r.verdict === 'VOID').length });
const T = tally(judged);
const tightRows = R.results.filter(r => r.tier === 'Tight');
const maxDV = Math.max(...tightRows.map(r => r.measured.maxDV_mV)), maxDT = Math.max(...tightRows.map(r => r.measured.maxDT_ms));

P('# Validation results',
  '',
  '**Status: partial.** This file covers the first part of the test ladder in `VALIDATION_PLAN.md`: geometry (G), one passive compartment (A), a passive cylinder (B), one Hodgkin–Huxley compartment (C), a ball-and-stick cell and a fork (D), and NEURON with its lookup tables on (N1 to N3). Not yet run: the three real cells (group R), N4, the browser check (W1) and the fresh-context attempt to break it. Plots will be added with group R.',
  '',
  'Everything here is produced by one command, `./validate.sh`, which writes this file. Do not edit it by hand.');

P('## Versions used', '', table(['What', 'Version'], [
  ['This simulator', 'the code in `sim/`, run in Node ' + R.versions.node],
  ['NEURON', R.versions.neuron],
  ['Python', R.versions.python + ', numpy ' + R.versions.numpy],
  ['Machine', R.versions.system]
]));

P('## Summary', '',
  `${T.PASS} tests passed, ${T.FAIL} failed, ${T.VOID} void, out of ${judged.length} recorded so far. The thresholds are those fixed in \`VALIDATION_PLAN.md\` before any comparison was run.`,
  '',
  table(['Group', 'What', 'Passed', 'Failed'], [
    ['G', 'Compartment counts, areas and axial resistances against NEURON'], ['A', 'One passive compartment'], ['B', 'Passive cylinder'],
    ['C', 'One Hodgkin–Huxley compartment'], ['D', 'Ball and stick, and a fork'], ['N', 'NEURON with its lookup tables on']
  ].map(([g, w]) => { const t = tally(group(g)); return [g, w, t.PASS, t.FAIL]; })),
  '',
  `Across the ${tightRows.length} same-compartment, same-time-step comparisons with NEURON (tables off), the largest voltage difference is **${f(maxDV)} mV** and the largest spike-time difference is **${f(maxDT)} ms**. Spike counts are equal at every site in every one. The pass marks were 0.001 mV and 0.001 ms.`);

const fails = judged.filter(r => r.verdict === 'FAIL');
P('## Failures');
if (!fails.length) P('None so far.');
for (const r of fails) {
  const m = r.measured, a = m.addedLater;
  P(`### ${r.id}: ${r.what}`, '',
    `- Threshold (fixed in the plan): ${r.threshold}.`,
    `- Measured: spike counts ${JSON.stringify(m.spikesThis)} (this simulator) and ${JSON.stringify(m.spikesNeuron)} (NEURON); largest spike-time difference **${f(m.maxDT_ms)} ms**. **FAIL.**`,
    `- Largest voltage difference (reported, not judged): ${f(m.maxDV_mV_notJudged)} mV.`,
    a ? `- Added after the failure was seen, as a diagnosis, not judged: the difference at each soma spike in turn is ${list(a.somaSpikeTimeDiffs_ms)} ms, so it grows steadily from spike to spike. NEURON with its tables off against NEURON with its tables on, with this simulator not involved, differs by ${f(a.neuronTablesOffAgainstTablesOn_maxDT_ms)} ms, the same amount.` : '');
}
if (fails.length) P('**What these failures mean.** The two programs fire the same number of spikes, but the spike times drift apart by more than the one time step (0.025 ms) the plan allowed. The whole of that drift is also present between NEURON and itself when only its lookup tables are switched on or off. So it comes from the table approximation inside NEURON, and the builder\'s estimate of its size, made before running anything, was too small. The thresholds have not been changed. The practical consequence: someone who runs NEURON with its default settings will see spike times that differ from this simulator\'s by a few hundredths of a millisecond over these 100 ms runs, growing with each spike. With `usetable_hh = 0` the difference is the one in the Summary.');

// ---- G
P('## Group G: geometry', '', 'Each cell is built by this simulator, written out as 3D points and compartment counts, and rebuilt in NEURON from that file. Relative difference of a and b is |a − b| / max(a, b). Pass mark: 1 × 10^−9.', '');
{
  const cells = [...new Set(group('G').map(r => r.id.slice(3)))];
  P(table(['Cell', 'Compartments per section', 'G1 counts', 'G2 areas: largest relative difference', 'G3 axial resistances: largest relative difference'], cells.map((c) => {
    const g1 = get('G1 ' + c), g2 = get('G2 ' + c), g3 = get('G3 ' + c);
    return ['`' + c + '`', g1.measured.compartments.join(' + '), g1.verdict, `${f(g2.measured.maxRelDiff)} ${g2.verdict}`, `${f(g3.measured.maxRelDiff)} ${g3.verdict}`];
  })),
    '',
    'For cells cut by the d_lambda rule, G1 also checks that NEURON\'s own rule (`lambda_f` from its `stdlib.hoc`) gives the same count for every section. A difference of 0 means the two numbers are identical to the last binary digit.',
    '',
    'Note: the plan says G is run "for every cell used in groups D, E and R". There is no group E; that is a slip in the plan. G was run for every cell in A, B, C and D.');
}

// ---- A
{
  const a1 = get('A1').measured, a2 = get('A2').measured, a3 = get('A3');
  P('## Group A: one passive compartment', '',
    `Steady deflection D = ${f(a1.D_mV)} mV, time constant ${f(a1.tau_ms)} ms.`, '',
    table(['Test', 'What', 'Measured', 'Threshold', 'Verdict'], [
      ['A1', 'against the exact exponential, dt = 0.025 ms', `max \\|ΔV\\| = ${f(a1.maxDV_mV)} mV = ${f(a1.fractionOfD * 100)} % of D`, get('A1').threshold.replace('|dV|', '\\|ΔV\\|'), get('A1').verdict],
      ['A2', 'error ratio each time dt is halved (0.1 down to 0.00625 ms)', `errors ${list(a2.maxDV_mV)} mV; ratios ${list(a2.ratios)}`, '1.7 to 2.3', get('A2').verdict],
      ['A3', 'against NEURON, dt = 0.025 ms', `max \\|ΔV\\| = ${f(a3.measured.maxDV_mV)} mV`, '0.001 mV', a3.verdict]
    ]));
}
// ---- B
{
  const b1 = get('B1').measured, b2 = get('B2').measured, b3 = get('B3').measured, b4 = get('B4'), ck = b1.formulaSelfCheck;
  P('## Group B: a passive cylinder against the exact cable solution', '',
    `Length constant ${f(b1.lambda_um)} µm, time constant ${f(b1.tau_ms)} ms, steady deflection at the injection site D = ${f(b1.D_mV)} mV.`, '',
    `The formula was checked against itself first, in units of I·R∞: against its own steady state (largest difference ${f(ck.steadyErr)}), against a numerical integration of its time derivative (${f(ck.integralErr)}), and against the known square-root rise just after switch-on (${f(ck.startErr)}).`, '',
    table(['Test', 'What', 'Measured', 'Threshold', 'Verdict'], [
      ['B1', 'steady state with 5, 15, 45, 135 compartments', `errors ${list(b1.maxDV_mV)} mV; ratios ${list(b1.ratios)}`, '7 to 11 (a second-order method gives 9)', get('B1').verdict],
      ['B2', 'time course, 135 compartments, dt = 0.025 ms, from 1 ms after each switch', `max \\|ΔV\\| = ${f(b2.maxDV_mV)} mV = ${f(b2.fractionOfD * 100)} % of D`, '0.25 % of D', get('B2').verdict],
      ['B3', 'error ratio each time dt is halved (0.05 down to 0.00625 ms), 405 compartments', `errors ${list(b3.maxDV_mV)} mV; ratios ${list(b3.ratios)}`, '1.7 to 2.3', get('B3').verdict],
      ['B4', 'against NEURON, 135 compartments, whole run', `max \\|ΔV\\| = ${f(b4.measured.maxDV_mV)} mV`, '0.001 mV', b4.verdict]
    ]), '',
    `Reported, not judged (as the plan says): over the whole run of B2, including the first millisecond after each switch, the largest error is ${f(b2.wholeRunMaxDV_mV)} mV = ${f(b2.wholeRunFractionOfD * 100)} % of D.`);
}
// ---- tight tables
const tightTable = (rows) => table(['Test', 'Case', 'Spikes at each site (this simulator / NEURON)', 'max \\|ΔV\\| (mV)', 'max \\|Δt_spike\\| (ms)', 'Verdict'],
  rows.map(r => [r.id, r.what.replace(/, against NEURON.*$/, '').replace(/ against NEURON.*$/, ''), `${r.measured.spikesThis.join(' ')} / ${r.measured.spikesNeuron.join(' ')}`, f(r.measured.maxDV_mV), f(r.measured.maxDT_ms), r.verdict]));
const convBlock = (id) => {
  const r = get(id), m = r.measured;
  return [table(['dt (ms)', ...m.dt_ms.map(f)], [
    ['This simulator: error (ms)', ...m.thisSimulator.errs.map(f)],
    ['This simulator: ratio to next', ...(m.thisSimulator.ratios || []).map(f), ''],
    ['NEURON fixed step: error (ms)', ...m.neuronFixedStep.errs.map(f)],
    ['NEURON fixed step: ratio to next', ...(m.neuronFixedStep.ratios || []).map(f), '']
  ]), '', `**${id}: ${r.verdict}.** Threshold: every ratio between 1.7 and 2.3. The more exact answer is NEURON's variable-step method with absolute tolerance 10^−10 (${m.referenceSpikes.join(' and ')} spikes at the judged sites). Loosening that tolerance to 10^−8 moves its spike times by at most ${f(m.referenceSelfCheck_ms)} ms, far below the errors in the table.`];
};
P('## Group C: one Hodgkin–Huxley compartment', '', 'Against NEURON with the same time step (0.025 ms unless stated) and lookup tables off. Pass marks: 0.001 mV, equal spike counts, 0.001 ms.', '',
  tightTable(group('C').filter(r => r.tier === 'Tight' && !r.id.startsWith('C11'))), '',
  '### C10: the error shrinks as the time step is halved', '', 'Error = largest difference in spike time from the more exact answer, over all spikes.', '', ...convBlock('C10'), '',
  '### C11: agreement with NEURON at each of those time steps', '', tightTable(group('C').filter(r => r.id.startsWith('C11'))));
P('## Group D: ball and stick, and a fork', '', 'Sites: ball and stick: soma, dendrite at 0.1, 0.5, 0.9. Fork: soma, trunk 0.5, tapering branch 0.5 and 0.9, other branch 0.5 and 0.9. "Passive dendrite" cases fire at the soma but the spike does not reach −20 mV far along the dendrite, which is why some sites show 0.', '',
  tightTable(group('D').filter(r => r.tier === 'Tight')), '',
  '### D10: the error shrinks as the time step is halved (case D2)', '', ...convBlock('D10'));
// ---- N
{
  const n1 = get('N1'), n2 = get('N2'), n3 = get('N3');
  P('## Group N: NEURON as most people run it (lookup tables on)', '',
    table(['Test', 'Case', 'Measured', 'Threshold', 'Verdict'], [
      ['N1', 'C1, below threshold', `max \\|ΔV\\| = ${f(n1.measured.maxDV_mV)} mV`, '0.1 mV', n1.verdict],
      ['N2', 'C4', `spikes ${n2.measured.spikesThis} / ${n2.measured.spikesNeuron}; max \\|Δt_spike\\| = ${f(n2.measured.maxDT_ms)} ms`, 'equal counts; 0.025 ms', `**${n2.verdict}**`],
      ['N3', 'D2', `spikes ${n3.measured.spikesThis.join(' ')} / ${n3.measured.spikesNeuron.join(' ')}; max \\|Δt_spike\\| = ${f(n3.measured.maxDT_ms)} ms`, 'equal counts; 0.025 ms', `**${n3.verdict}**`]
    ]), '', 'See "Failures" above for N2 and N3. N4 (a real cell) is not yet run.');
}
// ---- K
P('## Added later: would the tests notice a mistake?', '',
  'These four controls are not in the plan. They were added after the first results, because every same-settings comparison passed by a wide margin and a test that cannot fail proves nothing. Each one breaks this simulator in one small, known way and repeats a comparison with NEURON. The control succeeds if the 0.001 mV / 0.001 ms test fails.', '',
  table(['Control', 'Mistake put in on purpose', 'max \\|ΔV\\| (mV)', 'max \\|Δt_spike\\| (ms)', 'Detected?'],
    group('K').map(r => [r.id, r.what, f(r.measured.maxDV_mV), f(r.measured.maxDT_ms), r.verdict === 'PASS' ? 'yes' : '**no**'])));

fs.writeFileSync(path.join(__dirname, '..', 'VALIDATION.md'), out.join('\n').replace(/\n{3,}/g, '\n\n'));
console.log(`report: VALIDATION.md written (${T.PASS} passed, ${T.FAIL} failed, ${T.VOID} void; controls ${group('K').filter(r => r.verdict === 'PASS').length}/${group('K').length} detected)`);
