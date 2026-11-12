// Measures how quickly ions follow channel openings during stages 3–7.
// For each 0.25 s of tour time it prints: stage, V, open Na channels,
// conducting Na/K channels, Na/K ions mid-crossing, crossings started
// (naOut = Na⁺ crossings outward, Ussing efflux). Then it counts outward Na⁺
// over 30 s of stage 1 (rest), which should be essentially zero.
// Last: how often one Na⁺ channel carries more than two crossings at once
// (outward Na⁺ is spread to a free pore; should be ~0).
// Usage: node tools/crossing-probe.js
const path = require('path');
const PW = process.env.PW || path.join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  require('./_noread')(browser);   // the tour's own timings; the reading card has its own checks
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  const rows = await page.evaluate(() => {
    const a = NF.appInstance, ions = a.ions, mem = a.membrane;
    const started = { na: 0, k: 0, naOut: 0 };
    const orig = ions.startTransit;
    ions.startTransit = function (i, p, s, o) { started[ions.typeOf(i)]++; if (ions.typeOf(i) === 'na' && s > 0) started.naOut++; return orig.call(this, i, p, s, o); };
    a.enterStage(2, { jump: true, instant: true });
    a.fastForward(5.4);
    const out = [];
    for (let k = 0; k < 400; k++) {
      a.fastForward(0.25);
      const T = a.T;
      if (T.i > 6) break;
      const ch = mem.channels;
      let tna = 0, tk = 0; for (let i = 0; i < ions.N; i++) if (ions.mode[i] === 1) (ions.typeOf(i) === 'na' ? tna++ : tk++);
      out.push([T.i + 1, +T.t.toFixed(2), +a.MS.V.toFixed(0), +a.MS.INa.toFixed(0), +a.MS.IK.toFixed(0),
        ch.filter(c => c.type === 'nav' && c.gate).length,
        ch.filter(c => c.type === 'nav' && c.conduct > 0.5).length,
        ch.filter(c => c.type === 'kv' && c.conduct > 0.5).length,
        tna, tk, started.na, started.k, started.naOut].join('\t'));
    }
    // rest: stage 1 for 30 s
    a.enterStage(0, { jump: true, instant: true });
    const base = started.naOut, baseNa = started.na;
    for (let k = 0; k < 120; k++) { a.fastForward(0.25); if (a.T.i !== 0) a.enterStage(0, { jump: true, instant: true }); }
    out.push('REST (stage 1, 30 s): Na crossings started ' + (started.na - baseNa) + ', of them outward ' + (started.naOut - base));
    // pump (T1-11): it completes full cycles (3 Na⁺ out, 2 K⁺ in, ATP mark
    // used once per cycle, occluded pause at each flip) inside the time a
    // stage gives it, never sits half-loaded for more than ~4 s, and waits
    // in stages 3–7. Three runs each.
    NF.settings.autoAdvance = false;
    function watch(stage, tEnd, from) {
      const r = { done: [], used: 0, occl: 0, halfMax: 0, firstT: null };
      let prev = 0, prevAtp = a.pumpState().atp, half = 0, prevBound = 0;   // a mark still fading from before the watch is not a new use
      for (let k = 1; k <= Math.round(tEnd * 10); k++) {
        a.fastForward(0.1);
        const t = k / 10, p = a.pumpState();
        if (p.atp === 'used' && prevAtp !== 'used') r.used++;
        if ((p.phase === 1 || p.phase === 3) && Math.abs(a.pumpPose() - 0.5) < 0.01) r.occl++;
        if (prev === 3 && p.phase === 0) r.done.push(+t.toFixed(1));
        half = (p.bound > 0 && (p.phase === 0 ? p.bound < 3 : p.phase === 2 && p.bound < 2)) ? half + 0.1 : 0;
        r.halfMax = Math.max(r.halfMax, half);
        prev = p.phase; prevAtp = p.atp; prevBound = p.bound;
      }
      return r;
    }
    const pumpRuns = [];
    for (let run = 0; run < 3; run++) {
      a.resetPump(); a.enterStage(0, { jump: true, instant: true });
      const s1 = watch(0, 22);
      a.enterStage(6, { jump: true, instant: true }); a.fastForward(1);       // pump waiting, as after the spike
      a.enterStage(7, { jump: true, instant: true });
      const s8 = watch(7, 20);
      const ok1 = s1.done.some(t => t >= 7 && t <= 22), ok8 = s8.done.length >= 1;
      const okAll = ok1 && ok8 && s1.halfMax <= 4.2 && s8.halfMax <= 4.2 && Math.abs(s8.used - s8.done.length) <= 1 && s8.occl >= 8 * s8.done.length;
      out.push('PUMP run ' + (run + 1) + ': stage 1 cycles done at ' + JSON.stringify(s1.done) + ' s, stage 8 at ' + JSON.stringify(s8.done) + ' s; ATP used ' + s1.used + '/' + s8.used + ', occluded frames ' + s8.occl + ', longest half-loaded ' + Math.max(s1.halfMax, s8.halfMax).toFixed(1) + ' s');
      out.push((okAll ? 'PASS' : 'FAIL') + ' pump: a full cycle in stage 1 (7–22 s) and in stage 8 (first 20 s), ATP once per cycle, occluded flips, half-loaded ≤ 4 s');
    }
    a.enterStage(2, { jump: true, instant: true }); a.fastForward(2);
    let busy = 0; for (let k = 0; k < 200 && a.T.i <= 6; k++) { a.fastForward(0.1); const p = a.pumpState(); if (p.phase !== 0 || p.bound || p.atpAlpha > 0.02) busy++; }
    out.push((busy === 0 ? 'PASS' : 'FAIL') + ' pump waits in stages 3-7 (' + busy + ' busy frames)');
    // T3-21b: crossings sharing one pore. Stages 3–7 sampled every 0.05 s,
    // three runs: moments when one Na⁺ channel carries more than two ions at
    // once, and moments when an outward Na⁺ shares a pore with an inward one.
    let samples = 0, over2 = 0, over2out = 0, mixed = 0, maxBusy = 0, outStarted = 0;
    NF.settings.autoAdvance = true;
    for (let run = 0; run < 3; run++) {
      const o0 = started.naOut;
      a.enterStage(2, { jump: true, instant: true }); a.fastForward(5.4);
      for (let k = 0; k < 2000 && a.T.i <= 6; k++) {
        a.fastForward(0.05); samples++;
        if (a.refreshBusy) a.refreshBusy();
        let o = false, oo = false, m = false;
        for (const c of mem.channels) {
          if (c.type !== 'nav') continue;
          const b = c.busy || 0, bo = c.busyOut || 0;
          maxBusy = Math.max(maxBusy, b);
          if (b > 2) { o = true; if (bo > 0) oo = true; }
          if (bo > 0 && b > bo) m = true;
        }
        if (o) over2++; if (oo) over2out++; if (m) mixed++;
      }
      outStarted += started.naOut - o0;
    }
    // (an "event" runs from the start of the approach to the far mouth, so
    // ions on opposite sides of the membrane count as sharing the pore; near
    // the peak usually only one Na⁺ channel is unplugged, so the inward
    // stream alone can stack there: reported, not a pass/fail check)
    out.push('POREs (stages 3-7, 3 runs, ' + samples + ' samples at 0.05 s): >2 events on one Na channel ' + over2 + ' (with an outward one ' + over2out + '), outward sharing with inward ' + mixed + ', most on one pore ' + maxBusy + ', outward Na started ' + outStarted);
    NF.settings.autoAdvance = true;
    return out;
  });
  console.log('stg\tt\tV\tINa\tIK\tnaGate\tnaCond\tkvCond\tnaMoving\tkMoving\tnaStarted\tkStarted\tnaOut');
  console.log(rows.join('\n'));
  if (errs.length) console.log('ERRORS', errs);
  await browser.close();
})();
