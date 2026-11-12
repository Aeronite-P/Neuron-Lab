// Screenshot + console checker (Playwright core + the system Chrome).
// Usage: node tools/shoot.js [outDir] [mode]
//   mode "tour" (default): one screenshot per stage (mid-animation + end)
//   mode "file": just load via file:// and report console errors
// playwright-core lives in the session scratchpad; set PW to its node_modules path.
const path = require('path');
const PW = process.env.PW || require('path').join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
const out = process.argv[2] || path.join(__dirname, '..', 'screenshots', 'wip');
const mode = process.argv[3] || 'tour';
const W = +(process.env.W || 1440), H = +(process.env.H || 900);
(async () => {
  require('fs').mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  require('./_noread')(browser);   // screenshots of the stages themselves, not the reading card
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const url = 'file://' + path.join(__dirname, '..', 'index.html');
  await page.goto(url);
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 });
  await page.waitForTimeout(1600);   // past the 1.2 s load mark
  const extra = process.env.EVAL;
  if (extra) await page.evaluate(extra);
  if (mode === 'tour') {
    const plan = JSON.parse(process.env.PLAN || '[[0,3],[0,13],[1,9],[2,9],[3,4],[4,4],[5,4],[6,4],[7,6],[8,8],[9,12]]');
    for (const [i, t] of plan) {
      await page.evaluate(([i, t]) => { const a = NF.appInstance; a.enterStage(i, { jump: true, fromAfar: true, instant: true }); if (i === 0) a.ctx.rig.set(a.POSE.overview); a.fastForward(t); }, [i, t]);
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(out, `stage${String(i + 1).padStart(2, '0')}_t${t}.png`) });
    }
  } else if (mode === 'shots') {
    const steps = JSON.parse(process.env.STEPS);   // [[name, js], ...]
    for (const [name, js] of steps) { await page.evaluate(js); await page.waitForTimeout(400); await page.screenshot({ path: path.join(out, name + '.png') }); }
  }
  const info = await page.evaluate(() => ({ gl: (() => { const c = document.createElement('canvas').getContext('webgl2'); const d = c && c.getExtension('WEBGL_debug_renderer_info'); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'n/a'; })() }));
  console.log('renderer:', info.gl);
  console.log(logs.length ? logs.join('\n') : 'console: clean');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
