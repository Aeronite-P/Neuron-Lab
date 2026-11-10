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
    return out;
  });
  console.log('stg\tt\tV\tINa\tIK\tnaGate\tnaCond\tkvCond\tnaMoving\tkMoving\tnaStarted\tkStarted\tnaOut');
  console.log(rows.join('\n'));
  if (errs.length) console.log('ERRORS', errs);
  await browser.close();
})();
