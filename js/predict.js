/* =============================================================================
   Prediction moments (T2-08): an optional question before stages 3, 5, 7, 9
   -----------------------------------------------------------------------------
   Off by default (Settings, "Ask me before key moments"). When the tour
   ADVANCES into one of those stages (auto-advance, the next button or →),
   tour.js asks intercept() first; if it returns true the stage is not entered
   yet. The tour is paused and `pending` holds the auto-advance, so the
   previous stage stays on its last frame. Any answer shows a one-line reveal
   for ~2.5 s, then the stage is entered; Esc or Skip enters it at once.
   Direct jumps (step bar, Restart, Fire again, Explore, the recap) cancel
   or skip it. No score, nothing remembered. Never in presenter mode,
   Explore or under the recap.
   ========================================================================== */
window.NF = window.NF || {};
// the setting lives with the others (ui.js binds the toggle at boot)
if (NF.settings && NF.ui) NF.settings.predict = NF.ui.store.get('predict', false) === true;
NF.predict = (function () {
  const $ = (id) => document.getElementById(id);
  const REVEAL_MS = 2500;
  const P = { pending: false, target: -1, opts: null, wasPlaying: false, timer: null, revealed: false };

  const app = () => NF.appInstance;
  const text = () => NF.TEXT.predict;
  const itemFor = (i) => (text() && text().items.find(x => x.before === i + 1)) || null;
  const card = () => $('predict');

  function show(item, i, opts) {
    const a = app(), c = card(), T = text();
    P.pending = true; P.target = i; P.opts = Object.assign({}, opts); P.revealed = false;
    P.wasPlaying = a.playing; a.setPlaying(false);
    a.ui.hideGlossary && a.ui.hideGlossary();
    $('predictEye').textContent = T.eyebrow;
    $('predictQ').textContent = item.q;
    $('predictReveal').textContent = item.reveal;
    $('predictSkip').textContent = T.skip;
    const box = $('predictChoices'); box.innerHTML = '';
    item.choices.forEach((ch, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.textContent = ch; b.setAttribute('aria-keyshortcuts', String(k + 1));
      b.addEventListener('click', () => pick(k));
      box.appendChild(b);
    });
    c.classList.remove('revealed', 'show'); c.hidden = false;
    const s = $('predictScrim'); s.classList.add('open'); s.classList.remove('show');
    if (!NF.settings.reduceMotion) void c.offsetWidth;
    c.classList.add('show'); s.classList.add('show');
    box.firstChild.focus({ preventScroll: true });
  }
  function close() {
    clearTimeout(P.timer); P.timer = null;
    const c = card(), s = $('predictScrim');
    const had = c.contains(document.activeElement);
    c.hidden = true; c.classList.remove('show', 'revealed'); s.classList.remove('open', 'show');
    P.pending = false; P.target = -1; P.revealed = false;
    return had;
  }
  // enter the held stage (after a reveal, Skip or Esc)
  function finish() {
    if (!P.pending) return;
    const i = P.target, opts = Object.assign({}, P.opts, { predicted: true }), play = P.wasPlaying;
    close();
    const a = app();
    if (play) a.setPlaying(true);
    a.enterStage(i, opts);
    const step = document.querySelector('#steps .step.current');
    if (step) step.focus({ preventScroll: true });
  }
  function pick() {
    if (!P.pending || P.revealed) return;
    P.revealed = true;
    const c = card(); c.classList.add('revealed'); c.focus({ preventScroll: true });
    P.timer = setTimeout(finish, REVEAL_MS);
  }
  // something else took over (a jump, presenter, Explore): drop the card, keep the tour as it was
  function cancel() {
    if (!P.pending) return;
    const play = P.wasPlaying, had = close();
    if (play) app().setPlaying(true);
    if (had) document.activeElement.blur();
  }

  function intercept(i, opts) {
    opts = opts || {};
    if (opts.predicted) return false;
    const a = app();
    const advance = !!(a && a.T) && i === a.T.i + 1 && !opts.fromAfar && !opts.instant;
    if (P.pending) { if (advance && i === P.target) return true; cancel(); return false; }
    if (!NF.settings.predict || !advance || a.mode !== 'tour') return false;
    if (a.ui.isPresenter() || a.ui.isRecap()) return false;
    const item = itemFor(i);
    if (!item) return false;
    show(item, i, opts);
    return true;
  }

  // keys while the card is up: 1/2/3 pick, Esc skips (or ends the reveal); Tab stays inside the card
  window.addEventListener('keydown', (e) => {
    if (!P.pending || e.metaKey || e.ctrlKey || e.altKey) return;
    const c = card(), k = e.key;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); return; }
    if (/^[1-9]$/.test(k) && !P.revealed) {
      const b = $('predictChoices').children[+k - 1];
      e.stopPropagation();
      if (b) { e.preventDefault(); pick(+k - 1); }
      return;
    }
    if ((k === ' ' || k === 'Enter') && c.contains(e.target)) { e.stopPropagation(); return; }   // the focused button handles it
    if (k === 'Tab') {
      const f = [...c.querySelectorAll('button')].filter(b => b.offsetParent !== null);
      if (!f.length) { e.preventDefault(); return; }
      const at = f.indexOf(document.activeElement);
      const next = e.shiftKey ? (at <= 0 ? f.length - 1 : at - 1) : (at < 0 || at === f.length - 1 ? 0 : at + 1);
      e.preventDefault(); e.stopPropagation(); f[next].focus();
    }
  }, true);

  function wire() {
    $('predictSkip').addEventListener('click', () => finish());
    // presenter mode or Explore starting while the card is up drops it
    if (window.MutationObserver) new MutationObserver(() => {
      const b = document.body.classList;
      if (P.pending && (b.contains('presenter') || b.contains('explore'))) cancel();
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  if (document.getElementById('predict')) wire(); else document.addEventListener('DOMContentLoaded', wire, { once: true });

  return { intercept, get pending() { return P.pending; }, get revealed() { return P.revealed; }, skip: finish, cancel };
})();
