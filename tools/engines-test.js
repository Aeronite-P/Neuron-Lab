// Loads index.html via file:// in WebKit (Safari's engine) and/or Firefox and reports console errors.
// Needs: cd tools && npx playwright@1.48.2 install webkit firefox
const path = require('path');
const pw = require(path.join(__dirname, 'node_modules', 'playwright-core'));
(async () => {
  for (const name of (process.argv[2] || 'webkit,firefox').split(',')) {
    let browser;
    try { browser = await pw[name].launch({ headless: true }); }
    catch (e) { console.log(name + ': not installed (' + e.message.split('\n')[0] + ')'); continue; }
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
    let ok = false;
    try { await page.waitForFunction(() => window.NF && NF.appInstance && NF.appInstance.T, null, { timeout: 30000 }); ok = true; } catch (e) { }
    if (ok) {
      await page.evaluate(() => { const a = NF.appInstance; a.enterStage(4, { jump: true, fromAfar: true, instant: true }); a.fastForward(5); });
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(__dirname, '..', 'screenshots', 'ui', `engine_${name}.png`) });
    }
    console.log(name + ': app started = ' + ok + (errs.length ? '\n  ' + [...new Set(errs)].join('\n  ') : ', console clean'));
    await browser.close();
  }
})();
