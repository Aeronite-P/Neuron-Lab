// Checks of the page itself, in the installed Google Chrome, opened from disk as a visitor would.
// These test the controls and the "works offline" claim. The numbers are tested by validate.sh.
//   Run:  node tools/page_test.js
const fs = require('fs'), os = require('os'), path = require('path');
const { chromium } = require('playwright-core');
let passed = 0, failed = 0;
const ok = (cond, name, detail) => { if (cond) { passed++; console.log('PASS ' + name); } else { failed++; console.log('FAIL ' + name + (detail ? '  ' + detail : '')); } };
(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, offline: true });   // no network at all
  const page = await ctx.newPage();
  const errs = [], urls = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
  page.on('request', r => urls.push(r.url()));
  await page.goto('file://' + path.join(__dirname, '..', 'index.html'));
  await page.waitForFunction(() => window.NVApp && NVApp.state.cell, null, { timeout: 20000 });
  ok(true, 'the page opens from disk with the network switched off');
  ok(urls.every(u => u.startsWith('file:') || u.startsWith('blob:')), 'every file it loads is local', urls.filter(u => !u.startsWith('file:') && !u.startsWith('blob:')).join(' '));

  const set = (id, v) => page.evaluate(([id, v]) => { const e = document.getElementById(id); if (e.type === 'checkbox') { e.checked = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); } else { e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); } }, [id, v]);
  const choose = async (i) => { await page.evaluate((i) => { const s = document.getElementById('cell'); s.value = i; s.onchange(); }, i); await page.waitForTimeout(300); };
  const runToEnd = async () => { await page.evaluate(() => { document.getElementById('reset').click(); }); await set('speed', 100); await page.click('#run'); await page.waitForFunction(() => NVApp.state.state === 'done', null, { timeout: 60000 }); return page.evaluate(() => { const S = NVApp.state, tr = S.traces.get(S.electrode); return { n: tr.t.length, max: Math.max(...tr.v), end: S.t }; }); };

  await choose(3);   // ball and stick
  let r = await runToEnd();
  ok(r.n === 4000 && Math.abs(r.end - 100) < 1e-6, 'a run reaches 100 ms and records every step', JSON.stringify(r));
  ok(r.max > 0, 'the soma fires with the default current', 'peak ' + r.max);
  ok(await page.evaluate(() => document.getElementById('run').textContent) === 'Run again', 'the button offers "Run again" at the end');

  await set('blockNa', true); r = await runToEnd();
  ok(r.max < -20, 'with sodium channels blocked there is no spike', 'peak ' + r.max);
  await set('blockNa', false); await set('blockK', true); r = await runToEnd();
  const kPeak = r.max; await set('blockK', false);
  ok(kPeak > 0, 'with potassium channels blocked the soma still fires', 'peak ' + kPeak);
  await set('amp', 0); r = await runToEnd();
  ok(r.max < -60, 'with no current nothing happens', 'peak ' + r.max);
  await set('amp', 0.3);

  // clicking the cell: electrode, then a recording point
  const target = await page.evaluate(() => { const S = NVApp.state, n = S.cell.nodeAt(1, 0.5), p = S.cell.pos, s = NVApp.view.project(p[3 * n], p[3 * n + 1], p[3 * n + 2]), r = document.getElementById('view').getBoundingClientRect(); return { n, x: r.left + s[0], y: r.top + s[1] }; });
  await page.mouse.click(target.x, target.y);
  ok(await page.evaluate(() => NVApp.state.electrode) === target.n, 'a click on the dendrite moves the electrode there');
  ok(/dendrite, 300 µm from the soma/.test(await page.textContent('#reclist')), 'the electrode\'s place is described in words', await page.textContent('#reclist'));
  await page.check('input[name=mode][value=record]');
  const t2 = await page.evaluate(() => { const S = NVApp.state, n = S.cell.nodeAt(1, 0.2), p = S.cell.pos, s = NVApp.view.project(p[3 * n], p[3 * n + 1], p[3 * n + 2]), r = document.getElementById('view').getBoundingClientRect(); return { n, x: r.left + s[0], y: r.top + s[1] }; });
  const before = await page.evaluate(() => NVApp.state.record.length);
  await page.mouse.click(t2.x, t2.y);
  ok(await page.evaluate(() => NVApp.state.record.length) === before + 1, 'in recording mode a click adds a recording point');
  r = await runToEnd();
  ok(await page.evaluate((n) => NVApp.state.traces.has(n) && NVApp.state.traces.get(n).t.length === 4000, t2.n), 'the new recording point gets a trace');
  await page.check('input[name=mode][value=electrode]');

  // dragging turns the view
  const yaw0 = await page.evaluate(() => NVApp.view.yaw); const box = await page.locator('#view').boundingBox();
  await page.mouse.move(box.x + 60, box.y + 60); await page.mouse.down(); await page.mouse.move(box.x + 160, box.y + 80, { steps: 4 }); await page.mouse.up();
  ok(await page.evaluate(() => NVApp.view.yaw) !== yaw0, 'dragging turns the cell');
  ok(await page.evaluate(() => NVApp.state.electrode) === target.n, 'a drag is not mistaken for a click');

  // passive dendrites
  await set('passive', true); await page.waitForTimeout(300);
  ok(await page.evaluate(() => { const c = NVApp.state.cell; return c.gNaBar[0] > 0 && c.gNaBar[c.nodeAt(1, 0.5)] === 0; }), '"Passive dendrites" removes the channels from the dendrite and keeps them on the soma');
  await set('passive', false); await page.waitForTimeout(300);

  // the largest cell
  await choose(2);
  const big = await page.evaluate(async () => {
    document.getElementById('speed').value = 100; document.getElementById('speed').dispatchEvent(new Event('input'));
    const t0 = performance.now(); let frames = 0, on = true; const tick = () => { frames++; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    document.getElementById('run').click();
    await new Promise(r => { const f = () => (NVApp.state.state === 'done' ? r() : setTimeout(f, 20)); f(); });
    on = false; const s = (performance.now() - t0) / 1000, S = NVApp.state;
    return { seconds: s, fps: frames / s, compartments: S.cell.totals.compartments, peak: Math.max(...S.traces.get(S.electrode).v), farPeak: Math.max(...S.traces.get(S.record[0]).v) };
  });
  ok(big.compartments === 4974, 'the largest cell loads (4,974 compartments)');
  ok(big.fps >= 30, `the largest cell draws smoothly while it runs (${big.fps.toFixed(0)} frames per second; a 100 ms run took ${big.seconds.toFixed(1)} s)`);
  ok(big.peak > 0 && big.farPeak > 0, 'its spike reaches the far recording point', JSON.stringify(big));

  // a file from this computer, and a file that cannot be used
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nv-'));
  fs.writeFileSync(path.join(tmp, 'mine.swc'), '1 1 0 0 0 8 -1\n2 3 8 0 0 0.5 1\n3 3 208 0 0 0.5 2\n4 3 300 90 0 0.4 3\n5 3 300 -90 0 0.4 3\n');
  fs.writeFileSync(path.join(tmp, 'bad.swc'), '1 3 0 0 0 1 -1\n2 3 10 0 0 1 1\n');
  await page.setInputFiles('#file', path.join(tmp, 'mine.swc')); await page.waitForTimeout(400);
  ok(await page.evaluate(() => NVApp.state.morph.sections.length) === 4 && /mine\.swc/.test(await page.textContent('#source')), 'an SWC file from this computer can be opened');
  await page.setInputFiles('#file', path.join(tmp, 'bad.swc')); await page.waitForTimeout(400);
  ok(/could not be used/.test(await page.textContent('#message')) && await page.evaluate(() => NVApp.state.morph.sections.length) === 4, 'a file with no soma is refused with a plain message, and the previous cell stays');
  fs.rmSync(tmp, { recursive: true, force: true });

  ok(urls.every(u => u.startsWith('file:') || u.startsWith('blob:')), 'nothing was requested from the network during any of this');
  ok(errs.length === 0, 'no errors in the browser console', errs.join(' | '));
  await browser.close();
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
