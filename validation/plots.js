// Draws the figures of VALIDATION.md as plain SVG files in validation/plots/.
// Every number drawn comes from validation/results.json or from rerunning a case here.
// Static images (a Markdown file cannot run scripts), so the exact values are in the tables.
//   Run:  node validation/plots.js      (after judge.js)
const fs = require('fs'), path = require('path');
const L = require('./lib'), AN = require('./analytic');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'results.json'), 'utf8'));
const DIR = path.join(__dirname, 'plots'); fs.mkdirSync(DIR, { recursive: true });

// colours: three series colours checked with a colour-blindness validator (all pairs), on a
// near-white surface. Text is never drawn in a series colour.
const C = { surface: '#fcfcfb', text: '#0b0b0b', text2: '#52514e', grid: '#e4e3de', axis: '#b9b8b1', s1: '#2a78d6', s2: '#eb6834', s3: '#1baf7a', ref: '#8d8c85' };
const FONT = 'font-family="-apple-system, BlinkMacSystemFont, \'Segoe UI\', Helvetica, Arial, sans-serif"';
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow10 = (e) => '10' + String(e).split('').map(ch => SUP[ch]).join('');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const n2 = (x) => +x.toFixed(2);

// one plotting panel: returns helpers that map data to pixels and collect SVG
function panel(o) {
  const { x0, y0, w, h, xr, yr, xlog, ylog } = o, out = [];
  const tx = (v) => x0 + ((xlog ? Math.log10(v) : v) - xr[0]) / (xr[1] - xr[0]) * w;
  const ty = (v) => y0 + h - ((ylog ? Math.log10(v) : v) - yr[0]) / (yr[1] - yr[0]) * h;
  for (const t of o.yticks) { const y = n2(ty(t.v)); out.push(`<line x1="${x0}" x2="${x0 + w}" y1="${y}" y2="${y}" stroke="${C.grid}" stroke-width="1"/>`, `<text x="${x0 - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${C.text2}">${esc(t.label)}</text>`); }
  out.push(`<line x1="${x0}" x2="${x0 + w}" y1="${y0 + h}" y2="${y0 + h}" stroke="${C.axis}" stroke-width="1"/>`);
  for (const t of o.xticks) { const x = n2(tx(t.v)); out.push(`<line x1="${x}" x2="${x}" y1="${y0 + h}" y2="${y0 + h + 4}" stroke="${C.axis}" stroke-width="1"/>`, `<text x="${x}" y="${y0 + h + 17}" text-anchor="middle" font-size="11" fill="${C.text2}">${esc(t.label)}</text>`); }
  if (o.xlabel) out.push(`<text x="${x0 + w / 2}" y="${y0 + h + 34}" text-anchor="middle" font-size="11" fill="${C.text2}">${esc(o.xlabel)}</text>`);
  if (o.ylabel) out.push(`<text x="${x0}" y="${y0 - 10}" font-size="11" fill="${C.text2}">${esc(o.ylabel)}</text>`);
  return {
    out, tx, ty,
    line(xs, ys, color, width, step) { let d = ''; for (let i = 0; i < xs.length; i += step || 1) d += (d ? 'L' : 'M') + n2(tx(xs[i])) + ' ' + n2(ty(ys[i])); out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width || 2}" stroke-linejoin="round" stroke-linecap="round"/>`); },
    dot(x, y, color, r) { out.push(`<circle cx="${n2(tx(x))}" cy="${n2(ty(y))}" r="${r || 4}" fill="${color}" stroke="${C.surface}" stroke-width="2"/>`); },
    text(x, y, s, anchor, color, dx, dy) { out.push(`<text x="${n2(tx(x)) + (dx || 0)}" y="${n2(ty(y)) + (dy || 0)}" text-anchor="${anchor || 'start'}" font-size="11" fill="${color || C.text2}">${esc(s)}</text>`); },
    raw(s) { out.push(s); }
  };
}
// legend entries: { kind: 'line' | 'dot', color, label }
function legend(x, y, items) {
  let s = '', cx = x;
  for (const it of items) {
    s += it.kind === 'line' ? `<line x1="${cx}" x2="${cx + 18}" y1="${y - 4}" y2="${y - 4}" stroke="${it.color}" stroke-width="2" stroke-linecap="round"/>` : `<circle cx="${cx + 9}" cy="${y - 4}" r="4" fill="${it.color}"/>`;
    s += `<text x="${cx + 24}" y="${y}" font-size="11" fill="${C.text}">${esc(it.label)}</text>`;
    cx += 24 + it.label.length * 6.1 + 18;
  }
  return s;
}
function save(name, w, h, title, subtitle, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${FONT} role="img" aria-label="${esc(title)}">
<rect width="${w}" height="${h}" fill="${C.surface}"/>
<text x="24" y="28" font-size="14" font-weight="600" fill="${C.text}">${esc(title)}</text>
<text x="24" y="46" font-size="11" fill="${C.text2}">${esc(subtitle)}</text>
${body.join('\n')}
</svg>\n`;
  fs.writeFileSync(path.join(DIR, name), svg); console.log('plots: ' + name);
}
const linTicks = (a, b, step, fmt) => { const t = []; for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9; v += step) t.push({ v, label: fmt ? fmt(v) : String(+v.toFixed(6)) }); return t; };
const get = (id) => R.results.find(r => r.id === id);
const byId = new Map(L.runs().map(c => [c.id, c]));

// ---------------------------------------------------------------- figure 1: every comparison at a glance
{
  const tightRows = R.results.filter(r => r.tier === 'Tight'), K = R.results.filter(r => r.group === 'K');
  const groups = [['A, B', r => r.group === 'A' || r.group === 'B'], ['C', r => r.group === 'C'], ['D', r => r.group === 'D'],
    ['R1', r => r.measured.cell === 'R1'], ['R2', r => r.measured.cell === 'R2'], ['R3', r => r.measured.cell === 'R3']]
    .map(([name, f]) => ({ name, rows: tightRows.filter(f) })).filter(g => g.rows.length);
  groups.push({ name: 'controls', rows: K, control: true });
  const W = 760, H = 400, total = groups.reduce((a, g) => a + g.rows.length + 2, 0);
  const p = panel({ x0: 70, y0: 110, w: W - 100, h: 230, xr: [0, total], yr: [-15, 2], ylog: true, yticks: [-15, -12, -9, -6, -3, 0].map(e => ({ v: 10 ** e, label: pow10(e) })), xticks: [], ylabel: 'largest voltage difference from NEURON, mV (logarithmic scale)' });
  const yT = p.ty(1e-3);
  p.raw(`<line x1="70" x2="${W - 30}" y1="${n2(yT)}" y2="${n2(yT)}" stroke="${C.text2}" stroke-width="1"/>`);
  p.raw(`<text x="${W - 30}" y="${n2(yT) - 6}" text-anchor="end" font-size="11" fill="${C.text}">pass mark, 0.001 mV</text>`);
  let k = 1;
  for (const g of groups) {
    const start = k;
    for (const r of g.rows) { p.dot(k + 0.5, Math.max(r.measured.maxDV_mV, 1e-15), g.control ? C.s2 : C.s1); k++; }
    p.raw(`<text x="${n2(p.tx((start + k) / 2))}" y="${110 + 230 + 18}" text-anchor="middle" font-size="11" fill="${C.text2}">${esc(g.name)}</text>`);
    p.raw(`<text x="${n2(p.tx((start + k) / 2))}" y="${110 + 230 + 32}" text-anchor="middle" font-size="10" fill="${C.text2}">${g.rows.length} ${g.control ? 'runs' : (g.rows.length === 1 ? 'test' : 'tests')}</text>`);
    k += 2;
  }
  p.raw(legend(70, 74, [{ kind: 'dot', color: C.s1, label: 'same settings in both simulators' }, { kind: 'dot', color: C.s2, label: 'control: one small mistake put in on purpose' }]));
  save('fig1_all_comparisons.svg', W, H, 'Every same-settings comparison with NEURON, and the four controls',
    `One dot per test: the largest voltage difference over all recorded sites and times. ${tightRows.length} tests, lookup tables off.`, p.out);
}

// ---------------------------------------------------------------- figure 2: traces and their difference, real cells
for (const rc of (R.real.cells || [])) {
  const id = `${rc.id}.3`, c = byId.get(id), a = L.runSim(c), b = L.readNeuron(c), far = a.v.length - 1;
  const W = 760, H = 490, x0 = 70, w = W - 100;
  const p1 = panel({ x0, y0: 110, w, h: 180, xr: [0, 100], yr: [-90, 50], yticks: linTicks(-80, 40, 40), xticks: linTicks(0, 100, 20), ylabel: 'membrane voltage, mV' });
  p1.line(a.t, a.v[0], C.s1, 2, 2); p1.line(a.t, a.v[far], C.s2, 2, 2);
  for (let i = 80; i < b.t.length; i += 160) { p1.dot(b.t[i], b.v[0][i], C.s1, 4); p1.dot(b.t[i], b.v[far][i], C.s2, 4); }
  p1.raw(legend(x0, 74, [{ kind: 'line', color: C.s1, label: 'this simulator, soma' }, { kind: 'line', color: C.s2, label: `this simulator, far site (${Math.round(rc.sites[far].distance_um)} µm away)` }, { kind: 'dot', color: C.ref, label: 'dots: NEURON, every 4 ms' }]));
  // the difference, in a unit chosen so the largest value is a few units
  const raw = [0, far].map(q => Float64Array.from(a.v[q], (v, i) => v - b.v[q][i]));
  const m = Math.max(...raw.map(d => d.reduce((s, v) => Math.max(s, Math.abs(v)), 0))), e = m > 0 ? Math.floor(Math.log10(m)) : -12;
  const diff = raw.map(d => d.map(v => v / 10 ** e)), top = Math.ceil(m / 10 ** e * 1.1), step = top <= 2 ? 1 : top <= 6 ? 2 : 5;
  const p2 = panel({ x0, y0: 348, w, h: 90, xr: [0, 100], yr: [-top, top], yticks: linTicks(-top, top, step), xticks: linTicks(0, 100, 20), xlabel: 'time, ms (current on from 10 to 60 ms)', ylabel: `this simulator minus NEURON, in units of ${pow10(e)} mV` });
  p2.line(a.t, diff[0], C.s1, 2, 2); p2.line(a.t, diff[1], C.s2, 2, 2);
  save(`fig2_${rc.id}_traces.svg`, W, H, `${rc.id}·3: ${rc.cell}, ${rc.compartments.toLocaleString('en-US')} compartments, all active, ${c.stim.amp} nA at the soma`,
    'Top: both simulators on the same axes; the dots sit on the lines. Bottom: their difference, on a far finer scale (see its unit).', p1.out.concat(p2.out));
}

// ---------------------------------------------------------------- figure 3: error against time step
{
  const W = 760, H = 400, dtTicks = [0.1, 0.025, 0.00625, 0.0015625].map(v => ({ v, label: String(v) }));
  const left = panel({ x0: 70, y0: 110, w: 290, h: 220, xlog: true, ylog: true, xr: [Math.log10(0.001), Math.log10(0.15)], yr: [-4, -1], yticks: [-4, -3, -2, -1].map(e => ({ v: 10 ** e, label: pow10(e) })), xticks: dtTicks, xlabel: 'time step dt, ms', ylabel: 'voltage error against the exact formula, mV' });
  const right = panel({ x0: 440, y0: 110, w: 290, h: 220, xlog: true, ylog: true, xr: [Math.log10(0.001), Math.log10(0.15)], yr: [-3, 0], yticks: [-3, -2, -1, 0].map(e => ({ v: 10 ** e, label: pow10(e) })), xticks: dtTicks, xlabel: 'time step dt, ms', ylabel: 'spike-time error against the more exact answer, ms' });
  const series = (p, dts, errs, color, label, dy, left) => { p.line(dts, errs, color, 2); dts.forEach((d, i) => p.dot(d, errs[i], color)); p.text(dts[0], errs[0], label, left ? 'end' : 'start', C.text, left ? -8 : 8, dy == null ? 4 : dy); };
  const refLine = (p, x1, y1, x2) => { p.raw(`<path d="M${n2(p.tx(x1))} ${n2(p.ty(y1))}L${n2(p.tx(x2))} ${n2(p.ty(y1 * x2 / x1))}" stroke="${C.ref}" stroke-width="1" fill="none"/>`); p.text(x1, y1, 'error halves when dt halves', 'end', C.text2, -10, -2); };
  const a2 = get('A2').measured, b3 = get('B3').measured;
  refLine(left, 0.1, 0.05, 0.004);
  series(left, a2.dt_ms, a2.maxDV_mV, C.s1, 'A2', 4); series(left, b3.dt_ms, b3.maxDV_mV, C.s2, 'B3', -4, true);
  refLine(right, 0.025, 0.6, 0.0015625);
  const conv = [['C10', C.s1, 14], ['D10', C.s2, -6]].concat(get('R1·12') ? [['R1·12', C.s3, 4]] : []);
  for (const [id, color, dy] of conv) { const m = get(id).measured; series(right, m.dt_ms, m.thisSimulator.errs, color, id, dy); }
  left.raw(legend(70, 74, [{ kind: 'line', color: C.s1, label: 'A2 one compartment' }, { kind: 'line', color: C.s2, label: 'B3 cylinder' }]));
  right.raw(legend(440, 74, [{ kind: 'line', color: C.s1, label: 'C10' }, { kind: 'line', color: C.s2, label: 'D10' }].concat(get('R1·12') ? [{ kind: 'line', color: C.s3, label: 'R1·12 real cell' }] : [])));
  save('fig3_error_against_time_step.svg', W, H, 'The error shrinks in proportion to the time step',
    'Both axes logarithmic. Grey line: the slope of a first-order method. NEURON’s fixed step gives the same points as this simulator.', left.out.concat(right.out));
}

// ---------------------------------------------------------------- figure 4: the cable against its exact solution
{
  const c = byId.get('B'), r = L.runSim(c), g = L.spec.membranes.passive.default.g;
  const lambda = Math.sqrt(1 * 1e-4 / (4 * c.Ra * g)) * 1e4, tau = c.cm / g * 1e-3, rInf = c.Ra * 4 / Math.PI * 1e-2 * lambda, Lc = 1000 / lambda, X0 = c.stim.x * Lc;
  const exact = (X, t) => c.vInit + c.stim.amp * rInf * (AN.cableStep(X, X0, Lc, (t - c.stim.delay) / tau) - AN.cableStep(X, X0, Lc, (t - c.stim.delay - c.stim.dur) / tau));
  const W = 760, H = 380, p = panel({ x0: 70, y0: 110, w: W - 130, h: 200, xr: [0, 100], yr: [-66, -58], yticks: linTicks(-66, -58, 2), xticks: linTicks(0, 100, 20), xlabel: 'time, ms (current on from 10 to 60 ms, injected at 0.1 of the length)', ylabel: 'membrane voltage, mV' });
  const cols = [C.s1, C.s2, C.s3], ts = []; for (let t = 0; t <= 100.0001; t += 0.25) ts.push(t);
  c.record.forEach((s, q) => {
    p.line(ts, ts.map(t => exact(s.x * Lc, t)), cols[q], 2);
    for (let i = 100; i < r.t.length; i += 200) p.dot(r.t[i], r.v[q][i], cols[q], 4);
    p.text(40, exact(s.x * Lc, 40), `at ${s.x} of the length`, 'middle', C.text, 0, -9);
  });
  p.raw(legend(70, 74, [{ kind: 'line', color: C.ref, label: 'lines: exact cable formula' }, { kind: 'dot', color: C.ref, label: 'dots: this simulator, 135 compartments, every 5 ms' }]));
  save('fig4_cable_against_formula.svg', W, H, 'B2: a passive cylinder against the exact cable solution',
    'Three recording sites along a sealed cylinder 1000 µm long and 1 µm wide.', p.out);
}
