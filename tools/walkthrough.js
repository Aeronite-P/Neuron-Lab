// Plays the whole guided tour the way a viewer sees it (auto-advance on, 1×),
// screenshots every STEP seconds, and checks automatically:
//   - console errors / warnings
//   - NaN in the model sample or the camera
//   - ion labels overlapping a UI panel or leaving the screen
//   - narration text overflowing its panel
// Then builds contact sheets (3×2 grids) with Python/Pillow for quick review.
// Usage: node tools/walkthrough.js [outDir]    (env: W, H, STEP)
const path = require('path'), fs = require('fs'), cp = require('child_process');
const PW = process.env.PW || path.join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
const out = process.argv[2] || path.join(__dirname, '..', 'screenshots', 'wip', 'walk');
const W = +(process.env.W || 1440), H = +(process.env.H || 900), STEP = +(process.env.STEP || 2.5);
(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  require('./_noread')(browser);   // the tour's own timings; the reading card has its own checks
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(1600);   // past the 1.2 s load mark
  const problems = [];
  const files = [];
  for (let k = 0; k < 120; k++) {
    const r = await page.evaluate((STEP) => {
      const a = NF.appInstance; a.fastForward(STEP);
      const bad = [];
      const ms = a.MS, cam = a.ctx.camera.position;
      if ([ms.V, ms.m, ms.h, ms.n, cam.x, cam.y, cam.z].some(v => !isFinite(v))) bad.push('NaN in model or camera');
      const rects = a.ui.panelRects();
      for (const el of document.querySelectorAll('.iontag .lbl')) {
        if (el.parentElement.style.opacity === '0') continue;   // already fading out
        const r = el.getBoundingClientRect();
        if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push('ion label off screen: ' + el.textContent);
        for (const p of rects) if (r.right > p.left && r.left < p.right && r.bottom > p.top && r.top < p.bottom) bad.push('ion label over a panel: ' + el.textContent);
      }
      const narr = document.getElementById('narr');
      if (narr && narr.scrollHeight > narr.clientHeight + 2 && getComputedStyle(narr).overflowY !== 'auto') bad.push('narration overflows');
      return { stage: a.T.i + 1, t: +a.T.t.toFixed(1), done: a.T.done, end: document.getElementById('endPrompt') && getComputedStyle(document.getElementById('endPrompt')).display !== 'none', bad };
    }, STEP);
    await page.waitForTimeout(120);
    const f = path.join(out, `w${String(k).padStart(3, '0')}_s${r.stage}_t${r.t}.png`);
    await page.screenshot({ path: f }); files.push(f);
    for (const b of r.bad) problems.push(`frame ${k} (stage ${r.stage}, t ${r.t}): ${b}`);
    if (r.stage === 10 && r.t > 30) break;
  }
  console.log('frames:', files.length);
  console.log(problems.length ? 'PROBLEMS:\n' + [...new Set(problems)].join('\n') : 'automatic checks: no problems');
  console.log(errs.length ? 'console:\n' + errs.join('\n') : 'console: clean');
  await browser.close();
  // contact sheets
  const py = `
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], 'w*.png')))
for s in range(0, len(fs), 6):
    grid = Image.new('RGB', (1440, 1350), (0, 0, 0))
    d = ImageDraw.Draw(grid)
    for j, f in enumerate(fs[s:s+6]):
        im = Image.open(f).convert('RGB').resize((720, 450))
        x, y = (j % 2) * 720, (j // 2) * 450
        grid.paste(im, (x, y)); d.text((x + 8, y + 432), os.path.basename(f), fill=(255, 255, 0))
    grid.save(os.path.join(sys.argv[1], 'sheet_%02d.png' % (s // 6)))
`;
  cp.execFileSync('python3', ['-c', py, out]);
})().catch(e => { console.error(e); process.exit(1); });
