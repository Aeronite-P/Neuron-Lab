// Plays one stage (or a run of stages) in REAL time, the way a viewer sees it, and
// saves a contact sheet of frames taken every STEP seconds (scene area only).
// Usage: node tools/filmstrip.js <stage 1-10> <seconds> <out.jpg>   (env: STEP=1, W, H, COLS=4, PRE=js to run first)
const path = require('path'), fs = require('fs'), cp = require('child_process');
const PW = process.env.PW || path.join(__dirname, 'node_modules', 'playwright-core');
const { chromium } = require(PW);
const stage = +(process.argv[2] || 4), secs = +(process.argv[3] || 20), out = process.argv[4] || path.join(__dirname, '..', 'screenshots', 'wip', 'film.jpg');
const W = +(process.env.W || 1440), H = +(process.env.H || 900), STEP = +(process.env.STEP || 1), COLS = +(process.env.COLS || 4);
(async () => {
  const tmp = out.replace(/\.jpg$/, '') + '_frames'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errs = []; page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); }); page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T);
  await page.waitForTimeout(1600);
  if (process.env.PRE) await page.evaluate(process.env.PRE);
  await page.evaluate((i) => { const a = NF.appInstance; a.enterStage(i, { jump: true, fromAfar: true }); a.setPlaying(true); }, stage - 1);
  const t0 = Date.now(); const info = [];
  for (let k = 0; k * STEP <= secs; k++) {
    const wait = t0 + k * STEP * 1000 - Date.now(); if (wait > 0) await page.waitForTimeout(wait);
    const s = await page.evaluate(() => { const a = NF.appInstance; return { i: a.T.i + 1, t: +a.T.t.toFixed(1), V: Math.round(a.MS.V) }; });
    const f = path.join(tmp, `f${String(k).padStart(3, '0')}.png`);
    await page.screenshot({ path: f }); info.push(`${path.basename(f)}|s${s.i} t${s.t} V${s.V}`);
  }
  await browser.close();
  fs.writeFileSync(path.join(tmp, 'info.txt'), info.join('\n'));
  const py = `
import sys, os
from PIL import Image, ImageDraw
tmp, out, cols, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
info = [l.split('|') for l in open(os.path.join(tmp, 'info.txt')).read().split('\\n') if l]
x0 = 0 if os.environ.get('FULL') else int(W * 0.25)
cw, ch = 620, int(620 * H / (W - x0))
rows = (len(info) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cw, rows * ch), (0, 0, 0)); d = ImageDraw.Draw(sheet)
for k, (f, lab) in enumerate(info):
    im = Image.open(os.path.join(tmp, f)).convert('RGB').crop((x0, 0, W, H)).resize((cw, ch))
    x, y = (k % cols) * cw, (k // cols) * ch
    sheet.paste(im, (x, y)); d.text((x + 6, y + ch - 14), lab, fill=(255, 255, 0))
sheet.save(out, quality=85)
`;
  cp.execFileSync('python3', ['-c', py, tmp, out, String(COLS), String(W), String(H)], { env: process.env });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('filmstrip:', out, errs.length ? '\nconsole:\n' + [...new Set(errs)].join('\n') : '| console clean');
})().catch(e => { console.error(e); process.exit(1); });
