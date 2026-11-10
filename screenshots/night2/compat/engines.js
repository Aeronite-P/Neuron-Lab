// Engine run: node engines.js <webkit|firefox|chrome>
const path = require('path');
const ROOT = '/Users/aeronite/Personal Projects/neuron-firing';
const pw = require(ROOT + '/tools/node_modules/playwright-core');
const name = process.argv[2];
const OUT = ROOT + '/screenshots/night2/compat/';
(async () => {
  const opts = { headless: true };
  let br;
  if (name === 'chrome') br = await pw.chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  else br = await pw[name].launch(opts);
  const run = async (reduce) => {
    const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    const logs = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', e => logs.push('pageerror: ' + e.message));
    page.on('requestfailed', r => logs.push('requestfailed: ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));
    await page.goto('file://' + ROOT + '/index.html');
    let ok = true;
    try { await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 }); } catch (e) { ok = false; }
    console.log(`[${name} reduce=${reduce}] started=${ok}`);
    if (ok) {
      await page.waitForTimeout(1500);
      const info = await page.evaluate(() => {
        const r = NF.appInstance.ctx.renderer; const gl = r.getContext();
        const d = gl.getExtension('WEBGL_debug_renderer_info');
        const fonts = []; document.fonts.forEach(f => fonts.push(f.family + ' ' + f.weight + ' ' + f.status));
        return { gl2: r.capabilities.isWebGL2, renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'n/a', fonts, interLoaded: document.fonts.check('14px Inter'), bodyFont: getComputedStyle(document.body).fontFamily, reduceMotionSetting: NF.settings.reduceMotion, mq: matchMedia('(prefers-reduced-motion: reduce)').matches, pr: r.getPixelRatio() };
      });
      console.log(JSON.stringify(info));
      const shots = [['stage1_t12', 0, 12], ['stage4', 3, 6], ['stage9', 8, 8], ['stage10', 9, 10]];
      for (const [n, i, t] of shots) {
        await page.evaluate(([i, t]) => { const a = NF.appInstance; a.enterStage(i, { jump: true, fromAfar: true }); a.fastForward(t); }, [i, t]);
        await page.waitForTimeout(600);
        if (!reduce) await page.screenshot({ path: `${OUT}${name}_${n}.jpg`, type: 'jpeg', quality: 80 });
      }
      await page.evaluate(() => { NF.appInstance.enterScenario('race'); NF.appInstance.fastForward(4); });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT}${name}_race${reduce ? '_reduce' : ''}.jpg`, type: 'jpeg', quality: 80 });
      const st = await page.evaluate(() => ({ stage: NF.appInstance.T.i, mode: NF.appInstance.mode, V: NF.appInstance.MS.V }));
      console.log('after race', JSON.stringify(st));
    } else {
      console.log('loading text:', await page.evaluate(() => document.getElementById('loading') && document.getElementById('loading').textContent));
      await page.screenshot({ path: `${OUT}${name}_fail.jpg`, type: 'jpeg', quality: 80 });
    }
    console.log('LOGS:\n  ' + [...new Set(logs)].join('\n  '));
    await ctx.close();
  };
  await run(false);
  await run(true);
  await br.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
