// The test tools drive the tour with "Read first, then play" switched off, so their timings are the
// stage's own (the reading card has its own checks in controls-test.js). Call once per browser:
//   require('./_noread')(browser)
// Every page then starts with nf.readFirst = false unless a check has stored its own value.
module.exports = function (browser) {
  const init = () => { try { if (localStorage.getItem('nf.readFirst') == null) localStorage.setItem('nf.readFirst', 'false'); } catch (e) { /* no storage: the default applies */ } };
  const np = browser.newPage.bind(browser), nc = browser.newContext.bind(browser);
  browser.newPage = async (o) => { const p = await np(o); await p.addInitScript(init); return p; };
  browser.newContext = async (o) => { const c = await nc(o); await c.addInitScript(init); return c; };
  return browser;
};
