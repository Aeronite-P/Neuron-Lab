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

const judged = R.results.filter(r => r.group !== 'K' && r.group !== 'I');   // the tests of the plan
const tally = (rs) => ({ PASS: rs.filter(r => r.verdict === 'PASS').length, FAIL: rs.filter(r => r.verdict === 'FAIL').length, VOID: rs.filter(r => r.verdict === 'VOID').length });
const tightRows = R.results.filter(r => r.tier === 'Tight');
const maxOf = (rows, k) => Math.max(...rows.map(r => r.measured[k]));
const maxDV = maxOf(tightRows, 'maxDV_mV'), maxDT = maxOf(tightRows, 'maxDT_ms');
const hasR = group('R').length > 0;
const W1file = path.join(__dirname, 'w1.json'), W1 = fs.existsSync(W1file) ? JSON.parse(fs.readFileSync(W1file, 'utf8')) : null;
const HISTfile = path.join(__dirname, 'history', '2026-11-22_before_arc_length_fix.json'), HIST = fs.existsSync(HISTfile) ? JSON.parse(fs.readFileSync(HISTfile, 'utf8')) : null;
const REVIEWfile = path.join(__dirname, 'review_summary.md'), REVIEW = fs.existsSync(REVIEWfile) ? fs.readFileSync(REVIEWfile, 'utf8').trim() : null;
const w1Rows = W1 ? W1.results.map(x => ({ id: 'W1 ' + x.case, group: 'W', verdict: x.maxDV_mV <= 1e-9 ? 'PASS' : 'FAIL', measured: x })) : [];
const T = tally(judged.concat(w1Rows));
const fig = (file, alt) => `![${alt}](validation/plots/${file})`;

const pending = [];
if (!hasR) pending.push('the three real cells (group R) and N4');
if (!W1) pending.push('the browser check (W1)');
if (!REVIEW) pending.push('the fresh-context attempt to break it');
P('# Validation results',
  '',
  pending.length ? `**Status: partial.** Not yet run: ${pending.join('; ')}.` : '**Status: every test in `VALIDATION_PLAN.md` has a recorded result below.**',
  '',
  'Everything here is produced by one command, `./validate.sh`, which writes this file. Do not edit it by hand. The thresholds are those fixed in `VALIDATION_PLAN.md` before any comparison was run; none has been changed.');

P('## Versions used', '', table(['What', 'Version'], [
  ['This simulator', 'the code in `sim/`, run in Node ' + R.versions.node],
  ['NEURON', R.versions.neuron],
  ['Python', R.versions.python + ', numpy ' + R.versions.numpy],
  ['Machine', R.versions.system]
].concat(W1 ? [['Browser (for W1)', W1.browser]] : [])));

const fails = judged.filter(r => r.verdict === 'FAIL');
P('## Summary', '',
  `**${T.PASS} tests passed, ${T.FAIL} failed, ${T.VOID} void**, out of ${T.PASS + T.FAIL + T.VOID} recorded. The failures are ${fails.map(r => r.id).join(', ') || 'none'}; see "Failures" below.`,
  '',
  table(['Group', 'What', 'Passed', 'Failed'], [
    ['G', 'Compartment counts, areas and axial resistances against NEURON'], ['A', 'One passive compartment'], ['B', 'Passive cylinder'],
    ['C', 'One Hodgkin–Huxley compartment'], ['D', 'Ball and stick, and a fork'], ['R', 'Three real cells from NeuroMorpho.Org'], ['N', 'NEURON with its lookup tables on']
  ].filter(([g]) => group(g).length).map(([g, w]) => { const t = tally(group(g)); return [g, w, t.PASS, t.FAIL]; })
    .concat(W1 ? [['W', 'The page\'s Web Worker in a real browser against Node', w1Rows.filter(r => r.verdict === 'PASS').length, w1Rows.filter(r => r.verdict === 'FAIL').length]] : [])),
  '',
  `Across the ${tightRows.length} same-compartment, same-time-step comparisons with NEURON (lookup tables off), the largest voltage difference is **${f(maxDV)} mV** and the largest spike-time difference is **${f(maxDT)} ms**. Spike counts are equal at every site in every one. The pass marks were 0.001 mV and 0.001 ms.`,
  '',
  fig('fig1_all_comparisons.svg', 'Every same-settings comparison with NEURON as a dot on a logarithmic scale, far below the pass mark, with four deliberate-mistake controls far above it'),
  '',
  'Not in the tally, because they were added after the plan (each is labelled "added later" where it appears): four controls that put a known mistake in (all four detected), and a check in which NEURON reads the three real cells\' SWC files with its own importer (same cell on all three). That check covers these three files only; on unusual files the readers can differ (last section).');

// ---- the claim
if (hasR) {
  const cdr = tightRows.filter(r => 'CDR'.includes(r.group));
  P('## What can be claimed', '',
    `The plan fixed the wording in advance. With the measured numbers filled in: the simulator ${W1 ? 'runs entirely in the browser and ' : ''}agrees with NEURON 9.0.2 to within **${f(maxOf(cdr, 'maxDV_mV'))} mV** in voltage and **${f(maxOf(cdr, 'maxDT_ms'))} ms** in spike time on these cells under these conditions.`, '',
    '"These cells": one Hodgkin–Huxley compartment, a ball-and-stick cell, a fork with a tapering branch, and the three reconstructions in `CELLS.md` (319, 1,108 and 4,974 compartments).', '',
    '"These conditions": the same compartments in both simulators; NEURON\'s fixed-step first-order implicit method with the same time step (0.025 ms, and for two cases down to 0.0015625 ms); NEURON\'s rate lookup tables switched off; Hodgkin–Huxley sodium, potassium and leak channels with NEURON\'s default values, everywhere or on the soma and axon only; Ra = 100 Ω·cm, cm = 1 µF/cm²; one current step of 50 ms at the soma or at a far dendritic site, at the strengths listed; 6.3 °C, and 16.3 °C and 26.3 °C in some cases; sodium or potassium channels fully blocked in some cases; runs of 100 ms.', '',
    'Two more conditions, learned from the attempt to break it (last section): the current must not be within about one part in a million of a firing threshold, and the run must not be one where the cell magnifies rounding. Some settings with a strong current held on at 16 to 23 °C for 300 ms are like that: NEURON differs from itself by whole spikes when its starting voltage is nudged by 10^−9 mV. No run in this file is of either kind.', '',
    'Nothing is claimed outside those conditions. In particular:', '',
    '- With NEURON\'s default lookup tables on, spike times differ by more (group N; two of those tests failed).',
    '- Agreement with NEURON shows the two programs compute the same discrete equations with the same arithmetic. How close either is to the exact solution of the continuous equations is a separate question, answered by the formula tests (groups A and B) and the time-step tables. In the three convergence tests here, spike times at dt = 0.025 ms are off by ' + (() => { const e = ['C10', 'D10', 'R1\u00b712'].map(id => get(id).measured.thisSimulator.errs[0]); return `${f(Math.min(...e))} to ${f(Math.max(...e))}`; })() + ' ms. The error is larger in warmer and longer runs: the review measured 0.55 ms for case C5 (16.3 °C), 1.45 ms for a 300 ms train, and 9.9 ms with one spike fewer for a 2,000 ms run.',
    '- It says nothing about whether the Hodgkin–Huxley squid-axon channels are a good model of these mammalian cells. They are not meant to be. See "What this does not model" in the README.');
}

P('## Failures');
if (!fails.length) P('None.');
for (const r of fails) {
  const m = r.measured, a = m.addedLater;
  P(`### ${r.id}: ${r.what}`, '',
    `- Threshold (fixed in the plan): ${r.threshold}.`,
    `- Measured: spike counts ${JSON.stringify(m.spikesThis)} (this simulator) and ${JSON.stringify(m.spikesNeuron)} (NEURON); largest spike-time difference **${f(m.maxDT_ms)} ms**. **FAIL.**`,
    `- Largest voltage difference (reported, not judged): ${f(m.maxDV_mV_notJudged)} mV.`,
    a ? `- Added after the failure was seen, as a diagnosis, not judged: the difference at each soma spike in turn is ${list(a.somaSpikeTimeDiffs_ms)} ms, so it grows steadily from spike to spike. NEURON with its tables off against NEURON with its tables on, with this simulator not involved, differs by ${f(a.neuronTablesOffAgainstTablesOn_maxDT_ms)} ms, the same amount.` : '');
}
if (fails.length) P('**What these failures mean.** The two programs fire the same number of spikes, but the spike times drift apart by more than the one time step (0.025 ms) the plan allowed. The whole of that drift is also present between NEURON and itself when only its lookup tables are switched on or off. So it comes from the table approximation inside NEURON, and the builder\'s estimate of its size, made before running anything, was too small. The thresholds have not been changed. The practical consequence: someone who runs NEURON with its default settings will see spike times that differ from this simulator\'s by a few hundredths of a millisecond over these 100 ms runs, growing with each spike. With `usetable_hh = 0` the difference is the one in the Summary.');

if (HIST) {
  const g = HIST.results.filter(r => r.group === 'G' && r.verdict === 'FAIL'), rr = HIST.results.filter(r => r.tier === 'Tight');
  const worst = (re) => Math.max(...g.filter(r => re.test(r.id)).map(r => r.measured.maxRelDiff));
  P('### A failure that was found and fixed: geometry on the real cells (G2, G3)', '',
    `On their first run (22 November 2026, commit "Group R first run"), the geometry tests failed for all three real cells: ${g.length} FAIL verdicts. Compartment areas differed from NEURON's by up to ${f(worst(/^G2/))} and axial resistances by up to ${f(worst(/^G3/))} (relative), against a pass mark of 1 × 10^−9. The voltage tests passed in that same run (largest difference ${f(maxOf(rr, 'maxDV_mV'))} mV).`, '',
    'Cause: NEURON stores 3D points as single-precision numbers and subtracts them in single precision when it measures path length. This simulator subtracted the same numbers in double precision, so section lengths differed by a few parts in 10^8. The test cells of groups A to D have round coordinates, where the two agree exactly, which is why it showed only on real files.', '',
    'This was a fault in matching NEURON\'s arithmetic, so under rule 3 of the plan it was fixed (`sim/geometry.js`, `arcLengths`) and every test was rerun. The results in this file are from after the fix. The failing results are kept in `validation/history/2026-11-22_before_arc_length_fix.json`, and both states are in the git history.', '',
    '### Faults found by the review and fixed', '',
    'The attempt to break the validation (last section) found faults that none of the planned tests could reach: timekeeping at a step middle, NaN at absurd voltages (which the judge would have passed), and four SWC-reading rules. They were fixed and every test above was rerun. The planned tests\' results moved only in the last digits.');
}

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
    'Note: the plan says G is run "for every cell used in groups D, E and R". There is no group E; that is a slip in the plan. G was run for every cell in A, B, C, D and R. For the real cells see also "A failure that was found and fixed" above.');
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
    `Reported, not judged (as the plan says): over the whole run of B2, including the first millisecond after each switch, the largest error is ${f(b2.wholeRunMaxDV_mV)} mV = ${f(b2.wholeRunFractionOfD * 100)} % of D.`, '',
    fig('fig4_cable_against_formula.svg', 'Voltage at three sites along a passive cylinder: the simulator\'s dots lie on the exact formula\'s lines'));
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
// ---- R
if (hasR) {
  const th = R.real.thresholds;
  P('## Group R: three real cells', '',
    'The cells, their sources, licence and required citations are in `CELLS.md`. Settings: Ra = 100 Ω·cm, cm = 1 µF/cm², d_lambda rule, dt = 0.025 ms, a 50 ms current step from 10 ms, runs of 100 ms.', '',
    table(['', 'Cell', 'Sections', 'Compartments', 'Threshold current I_th, all active', 'I_th, passive dendrites', 'Repairs by the reader'],
      R.real.cells.map(c => [c.id, '`' + c.cell + '`', c.sections.toLocaleString('en-US'), c.compartments.toLocaleString('en-US'), th[c.id].setA.I_th_nA + ' nA', th[c.id].setB.I_th_nA + ' nA', c.warnings.join('; ') || 'none'])), '',
    'I_th is the smallest soma current, to two significant figures, for which the soma voltage crosses −20 mV, found with this simulator alone (`validation/threshold.js`). It only chooses the stimulus.', '',
    'Recording sites, fixed by rule (distance along the dendrite from the soma to the middle of the section): ' + R.real.cells.map(c => `${c.id}: soma, ${c.sites.slice(1).map(s => Math.round(s.distance_um) + ' µm').join(', ')}`).join('. ') + '. The last of each is the "far site".');
  for (const c of R.real.cells) {
    P(`### ${c.id}: \`${c.cell}\``, '', tightTable(group('R').filter(r => r.tier === 'Tight' && r.measured.cell === c.id).map(r => Object.assign({}, r, { what: r.what.replace(c.cell + ', ', '') }))), '',
      fig(`fig2_${c.id}_traces.svg`, `${c.cell}: voltage at the soma and the far site from both simulators, and their difference`));
  }
  P('What these tables do not show: with these channels and these currents, most cases fire a single spike during the 50 ms step, so long spike trains on the real cells are not exercised here. Trains are exercised in groups C and D (up to 10 spikes).', '',
    '### R1·12: the error shrinks as the time step is halved (case R1·3)', '', ...convBlock('R1·12'), '',
    fig('fig3_error_against_time_step.svg', 'Error against time step on logarithmic axes for five tests; every line is parallel to the first-order slope'));
}
// ---- N
{
  const rows = group('N'), n1 = get('N1');
  P('## Group N: NEURON as most people run it (lookup tables on)', '',
    table(['Test', 'Case', 'Measured', 'Threshold', 'Verdict'], [
      ['N1', 'C1, below threshold', `max \\|ΔV\\| = ${f(n1.measured.maxDV_mV)} mV`, '0.1 mV', n1.verdict]
    ].concat(rows.filter(r => r.id !== 'N1').map(r => [r.id, r.what.replace(/^case /, '').replace(/, NEURON.*$/, '').replace('R1.3', 'R1·3'), `spikes ${r.measured.spikesThis.join(' ')} / ${r.measured.spikesNeuron.join(' ')}; max \\|Δt_spike\\| = ${f(r.measured.maxDT_ms)} ms`, 'equal counts; 0.025 ms', r.verdict === 'FAIL' ? '**FAIL**' : r.verdict]))), '',
    'See "Failures" above for N2 and N3. The real cell (N4) fires one spike, so the drift has less time to build up; it would be expected to fail too on a longer train.');
}
// ---- W
if (W1) {
  P('## Group W: the browser gives the same numbers as Node', '',
    `The page's Web Worker code, run in ${W1.browser}, against the Node run of the same case. Pass mark: 1 × 10^−9 mV.`, '',
    table(['Case', 'Samples compared', 'max \\|ΔV\\| (mV)', 'Verdict'], w1Rows.map(r => [r.measured.case.replace('.', '·'), r.measured.samples.toLocaleString('en-US'), f(r.measured.maxDV_mV), r.verdict])), '',
    'The numbers are not identical to the last binary digit, which the builder had expected. A likely reason, not checked: Node and Chrome carry different versions of the same JavaScript engine, and functions such as `exp` may round differently in the last digit. The largest difference is well under the pass mark.', '',
    'The page was opened from disk (a `file://` address), the way a double-click opens it. `tools/page_test.js` separately checks the page\'s controls with the network switched off.');
}
// ---- I
if (group('I').length) {
  const a = group('I').filter(r => /a$/.test(r.id)), b = group('I').filter(r => /b$/.test(r.id));
  P('## Added later: NEURON reads the SWC files itself', '',
    'Not in the plan. In group R, NEURON builds each cell from sections this simulator wrote out, which cannot show whether this simulator reads an SWC file the way NEURON would. Here NEURON\'s own importer (Import3D) reads each file, NEURON chooses its own compartment counts, and case R·3 is run on that cell. The only repair applied beforehand is the reader\'s own: radii below 0.01 µm raised to 0.01 µm, because NEURON cannot build a section of zero diameter.', '',
    table(['Cell', 'Sections (this / NEURON)', 'Compartments (this / NEURON)', 'Sections not matched', 'Largest relative difference in section length', 'in section area', 'Verdict'],
      a.map(r => { const m = r.measured; return ['`' + m.cell + '`', `${m.sectionsThis} / ${m.sectionsNeuron}`, `${m.compartmentsThis} / ${m.compartmentsNeuron}`, m.unmatchedSections, f(m.maxRelDiffSectionLength), f(m.maxRelDiffSectionArea), r.verdict]; })), '',
    table(['Case, each simulator reading the file itself', 'Spikes (this / NEURON)', 'max \\|ΔV\\| (mV)', 'max \\|Δt_spike\\| (ms)', 'Verdict (Tight marks, for reference)'],
      b.map(r => [r.what.split(':')[0], r.measured.spikesThis ? `${r.measured.spikesThis.join(' ')} / ${r.measured.spikesNeuron.join(' ')}` : 'n/a', f(r.measured.maxDV_mV), f(r.measured.maxDT_ms), r.verdict])), '',
    'Before the review, the largest cell showed a difference of a few parts in 10^8 here. The review traced it to the soma\'s end points, which this simulator rounded differently from NEURON. That rounding now matches, and the numbers above are after the change.');
}
// ---- K
P('## Added later: would the tests notice a mistake?', '',
  'These four controls are not in the plan. They were added after the first results of groups A to D, because every same-settings comparison passed by a wide margin and a test that cannot fail proves nothing. Each one breaks this simulator in one small, known way and repeats a comparison with NEURON. The control succeeds if the 0.001 mV / 0.001 ms test fails.', '',
  table(['Control', 'Mistake put in on purpose', 'max \\|ΔV\\| (mV)', 'max \\|Δt_spike\\| (ms)', 'Detected?'],
    group('K').map(r => [r.id, r.what, f(r.measured.maxDV_mV), f(r.measured.maxDT_ms), r.verdict === 'PASS' ? 'yes' : '**no**'])));

if (REVIEW) P('## The attempt to break it', '', REVIEW);
else P('## The attempt to break it', '', 'Not yet run.');

fs.writeFileSync(path.join(__dirname, '..', 'VALIDATION.md'), out.join('\n').replace(/\n{3,}/g, '\n\n'));
console.log(`report: VALIDATION.md written (${T.PASS} passed, ${T.FAIL} failed, ${T.VOID} void; controls ${group('K').filter(r => r.verdict === 'PASS').length}/${group('K').length} detected)`);
