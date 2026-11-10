// Measures how quickly ions follow channel openings during stages 3–7.
// For each 0.25 s of tour time it prints: stage, V, open Na channels,
// conducting Na/K channels, Na/K ions mid-crossing, crossings started
// (naOut = Na⁺ crossings outward, Ussing efflux). Then it counts outward Na⁺
// over 30 s of stage 1 (rest), which should be essentially zero.
// Usage: node tools/crossing-probe.js
const path = require('path');
const PW = process.env.PW || path.join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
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
    // pump (T1-11): in stage 8 it completes cycles, uses the ATP mark once per
    // cycle with an occluded pause at each flip, and never stalls; in stages
    // 3–7 it waits (no ions held, ATP mark gone after a short fade)
    NF.settings.autoAdvance = false;
    a.enterStage(7, { jump: true, instant: true });
    let cycles = 0, used = 0, prev = 0, prevAtp = '', occl = 0, half = 0, halfMax = 0, prevBound = 0;
    for (let k = 0; k < 3000; k++) {
      a.fastForward(0.1);
      const p = a.pumpState();
      if (p.atp === 'used' && prevAtp !== 'used') used++;
      if ((p.phase === 1 || p.phase === 3) && Math.abs(a.pumpPose() - 0.5) < 0.01) occl++;
      if (prev === 3 && p.phase === 0) cycles++;
      // half-loaded and waiting (the stall the 7–8 s unbind rule prevents)
      half = (p.bound > 0 && (p.phase === 0 ? p.bound < 3 : p.phase === 2 && p.bound < 2) && p.bound === prevBound && p.phase === prev) ? half + 0.1 : 0;
      halfMax = Math.max(halfMax, half);
      prev = p.phase; prevAtp = p.atp; prevBound = p.bound;
    }
    out.push('PUMP (stage 8, 300 s): ' + cycles + ' cycles, ATP used ' + used + ' times, occluded frames ' + occl + ', longest half-loaded wait ' + halfMax.toFixed(1) + ' s');
    out.push((cycles >= 1 && Math.abs(used - cycles) <= 1 && occl >= cycles * 2 * 4 && halfMax < 9 ? 'PASS' : 'FAIL') + ' pump cycles with ATP once per cycle and occluded pauses, never stalls');
    a.enterStage(2, { jump: true, instant: true }); a.fastForward(2);
    let busy = 0; for (let k = 0; k < 200 && a.T.i <= 6; k++) { a.fastForward(0.1); const p = a.pumpState(); if (p.phase !== 0 || p.bound || p.atpAlpha > 0.02) busy++; }
    out.push((busy === 0 ? 'PASS' : 'FAIL') + ' pump waits in stages 3-7 (' + busy + ' busy frames)');
    NF.settings.autoAdvance = true;
    return out;
  });
  console.log('stg\tt\tV\tINa\tIK\tnaGate\tnaCond\tkvCond\tnaMoving\tkMoving\tnaStarted\tkStarted\tnaOut');
  console.log(rows.join('\n'));
  if (errs.length) console.log('ERRORS', errs);
  await browser.close();
})();
