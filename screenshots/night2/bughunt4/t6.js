const { chromium } = require('/Users/aeronite/Personal Projects/neuron-firing/tools/node_modules/playwright-core');
const S = '/Users/aeronite/Personal Projects/neuron-firing/screenshots/night2/bughunt4/';
const URL = 'file:///Users/aeronite/Personal Projects/neuron-firing/index.html';
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  for (const reduced of [false, true]) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto(URL, { waitUntil: 'commit' });
    await p.waitForTimeout(200); await p.screenshot({ path: S + `load_${reduced}_0.2.png` });
    const a = await p.evaluate(() => [...document.querySelectorAll('.ld-mark *')].map(e => getComputedStyle(e).animationName + ':' + getComputedStyle(e).strokeDashoffset));
    await p.waitForTimeout(1300); await p.screenshot({ path: S + `load_${reduced}_1.5.png` });
    console.log('reduced', reduced, a.join(' '), 'loading class', await p.evaluate(() => document.getElementById('loading').className + ' op=' + getComputedStyle(document.getElementById('loading')).opacity));
    await p.close();
  }
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  p.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text().slice(0,100)); });
  await p.route('**/vendor/three-bundle.js', r => r.abort());
  const t0 = Date.now(); await p.goto(URL);
  let msg = null; for (let k = 0; k < 120; k++) { await p.waitForTimeout(100); const t = await p.evaluate(() => document.getElementById('loading').textContent); if (!/Neuron Firing/.test(t) ) { msg = t; break; } }
  console.log('blocked: after', Date.now() - t0, 'ms:', msg, await p.evaluate(() => document.getElementById('loading').className + ' svg=' + document.querySelectorAll('#loading svg').length));
  await p.screenshot({ path: S + 'load_blocked.png' }); await p.waitForTimeout(8000); console.log('later', await p.evaluate(() => document.getElementById('loading').textContent + '|' + getComputedStyle(document.getElementById('loading')).opacity));
  await browser.close();
})();
