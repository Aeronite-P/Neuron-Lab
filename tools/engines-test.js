// Offline engines test: opens index.html via file:// in Chrome (system), WebKit (Safari's engine) and Firefox
// with ALL network blocked, checks that the app starts, renders stage 4, and that the console is clean.
// Usage: node tools/engines-test.js [chrome,webkit,firefox]
// Needs: system Google Chrome; WebKit + Firefox from Playwright (cd tools && npx playwright@1.48.2 install webkit firefox,
// they land in ~/Library/Caches/ms-playwright/). Set PW to a playwright-core folder to use another copy.
// Screenshots: screenshots/night2/T4-01/engine_<name>_offline.jpg (converted with Pillow if python3 has it).
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const PW = process.env.PW || path.join(__dirname, 'node_modules', 'playwright-core');
const pw = require(PW);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// Known harmless console lines, listed explicitly (anything else fails the run).
const ALLOWED = [
  // Firefox only: a three.js built-in program declares a varying the fragment shader does not read (compat C9).
  /^THREE\.WebGLProgram: Program Info Log: WARNING: Output of vertex shader '\w+' not read by fragment shader\s*$/,
];
const OUT = path.join(__dirname, '..', 'screenshots', 'night2', 'T4-01');

function toJpeg(png) {
  const jpg = png.replace(/\.png$/, '.jpg');
  try {
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=85)', png, jpg]);
    fs.unlinkSync(png); return jpg;
  } catch (e) { return png; }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let failed = 0;
  for (const name of (process.argv[2] || 'chrome,webkit,firefox').split(',')) {
    let browser;
    try {
      browser = name === 'chrome'
        ? await pw.chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] })
        : await pw[name].launch({ headless: true });
    } catch (e) { console.log(`${name}: FAIL, not installed (${e.message.split('\n')[0]})`); failed++; continue; }
    require('./_noread')(browser);   // the tour's own timings
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const msgs = []; const blocked = [];
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') msgs.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', e => msgs.push('pageerror: ' + e.message));
    await page.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue(); blocked.push(u); return r.abort(); });
    await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
    let started = false, t = null, shot = null;
    try { await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 }); started = true; } catch (e) { }
    if (started) {
      t = await page.evaluate(() => Math.round(performance.now()));
      await page.evaluate(() => { const a = NF.appInstance; a.enterStage(3, { jump: true, fromAfar: true, instant: true }); a.fastForward(5); });
      await page.waitForTimeout(2000);   // past the 1.2 s load mark
      const png = path.join(OUT, `engine_${name}_offline.png`);
      await page.screenshot({ path: png }); shot = toJpeg(png);
    }
    // Self-hosted Inter (latin subset; latin-ext and greek load only if a glyph needs them).
    const fonts = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('500 14px Inter', 'Membrane'); });
    await page.waitForTimeout(300);
    const bad = [...new Set(msgs)].filter(m => !ALLOWED.some(re => re.test(m.replace(/^\w+: /, ''))));
    const allowed = [...new Set(msgs)].length - bad.length;
    const ok = started && fonts && bad.length === 0 && blocked.length === 0;
    if (!ok) failed++;
    console.log(`${name}: ${ok ? 'PASS' : 'FAIL'}  started=${started}${t != null ? ' (~' + t + ' ms)' : ''}  inter=${fonts}  network requests=${blocked.length}` +
      `  console ${bad.length ? 'NOT clean' : 'clean'}${allowed ? ' (' + allowed + ' known harmless warning)' : ''}${shot ? '  ' + path.relative(path.join(__dirname, '..'), shot) : ''}` +
      (bad.length ? '\n  ' + bad.join('\n  ') : '') + (blocked.length ? '\n  blocked: ' + [...new Set(blocked)].join('\n  blocked: ') : ''));
    await browser.close();
  }
  process.exit(failed ? 1 : 0);
})();
