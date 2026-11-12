/* =============================================================================
   UI: panels, controls, menus, keyboard shortcuts, presenter mode
   -----------------------------------------------------------------------------
   The UI only shows things and forwards clicks. The tour controller (tour.js)
   decides what happens.
   ========================================================================== */
window.NF = window.NF || {};
NF.ui = (function () {
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('nf.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('nf.' + k, JSON.stringify(v)); } catch (e) { /* private mode: fine */ } }
  };

  function init(h) {
    const ui = { h };
    const stages = NF.TEXT.stages;

    // --- stage steps ---------------------------------------------------------------
    const steps = $('steps');
    stages.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'step'; b.dataset.i = i;
      b.innerHTML = `<span class="num">${i + 1}</span><span class="lbl">${s.label}</span>`;
      b.setAttribute('aria-label', `Stage ${i + 1}: ${s.title}`);
      b.title = s.title;
      b.addEventListener('click', () => h.jump(i));
      steps.appendChild(b);
    });
    ui.setStage = function (i) {
      [...steps.children].forEach((b, k) => {
        b.classList.toggle('current', k === i); b.classList.toggle('past', k < i);
        if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
      ui.setEyebrow(`Stage ${i + 1} of ${stages.length}`);
      ui.stageIndex = i; ui.updateNotes && ui.updateNotes();
    };

    // --- narration (soft fade between stages) -----------------------------------------
    // The eyebrow ("Stage N of 10"), the presenter title and the title/body all change in ONE swap:
    // fade out 180 ms, swap, fade in 280 ms. A call that arrives mid-swap just updates what will be applied.
    // The eyebrow, the scale line and the title/body are one fade group (#narrStep, #narrText, #scaleNote).
    let swapTimer = null, eyeTimer = null;
    const pend = { eyebrow: null, title: null, html: null, scale: null };
    const fadeEls = () => [$('narrText'), $('narrStep'), $('scaleNote')];
    // presenter caption (T3-07): the body's first sentence, tags stripped (the bodies carry no digits)
    const firstSentence = (html) => {
      const d = document.createElement('div'); d.innerHTML = String(html || '').replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, ' ');
      const t = d.textContent.replace(/\s+/g, ' ').trim();
      const m = t.match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : t;
    };
    ui.firstSentence = firstSentence;
    // the presenter caption: a stage's or scenario's own one-line takeaway when it has one
    const captionFor = () => { const a = NF.appInstance; if (!a) return ''; if (a.mode === 'explore') { const id = a.explore && a.explore.active; const t = id && NF.TEXT.scn[id]; return (t && t.caption) || ''; } const st = NF.TEXT.stages[a.T ? a.T.i : 0]; return (st && st.caption) || ''; };
    ui.captionFor = captionFor;
    const flush = () => {
      swapTimer = eyeTimer = null;
      if (pend.eyebrow != null) { $('narrStep').textContent = pend.eyebrow; $('pStage').textContent = pend.eyebrow; pend.eyebrow = null; }
      if (pend.scale != null) { $('scaleText').innerHTML = pend.scale; pend.scale = null; }
      if (pend.title != null) {
        $('narrTitle').textContent = pend.title; $('narrBody').innerHTML = pend.html; $('pName').textContent = pend.title; $('pCaption').textContent = captionFor() || firstSentence(pend.html);
        pend.title = pend.html = null; $('narr').scrollTop = 0;
        hideGloss(); NF.glossary && NF.glossary.decorate($('narrBody'));
      }
      for (const el of fadeEls()) el.classList.remove('out');
      updateMore();
      if (reading) layoutRead();
    };
    // --- read first: the card grows to the middle of the screen, is read, then shrinks back ---------
    // tour.js decides when (enterStage / endReading); this only places the card. The card keeps its own
    // layout box (offset*), so the camera framing does not move while it is magnified.
    let reading = false, readOn = false, dockW = 0, leaveTimer = 0;
    const READ_W = 520;                               // the reading card's own width: a comfortable line length
    function readVars(n, s, x, y) { n.style.setProperty('--read-s', s.toFixed(3)); n.style.setProperty('--read-x', x.toFixed(1) + 'px'); n.style.setProperty('--read-y', y.toFixed(1) + 'px'); }
    function readDock(n) { n.classList.remove('reading', 'read-leave'); document.body.classList.remove('reading'); readOn = false; }
    function layoutRead() {
      const n = $('narr');
      if (!reading) {
        if (!readOn) return;                          // docked already
        const atOnce = NF.settings.reduceMotion || ui.isPresenter() || ui.isCollapsed();
        if (leaveTimer && !atOnce) return;            // on its way
        clearTimeout(leaveTimer); leaveTimer = 0;
        document.body.classList.remove('reading');
        if (atOnce) { readDock(n); updateMore(); return; }
        // shrink back to the card's place at the same line breaks, fade the text for a moment, then
        // hand over to the docked layout (the text re-wraps while it is invisible)
        n.classList.add('read-leave'); readVars(n, dockW / READ_W, 0, 0);
        leaveTimer = setTimeout(() => {
          leaveTimer = 0; n.style.transition = 'none'; readDock(n); void n.offsetHeight; n.style.transition = ''; updateMore();
          h.layoutChanged && h.layoutChanged();
        }, 560);
        return;
      }
      clearTimeout(leaveTimer); leaveTimer = 0;
      const fresh = !readOn;
      if (fresh) { dockW = n.offsetWidth; n.style.transition = 'none'; }
      n.style.setProperty('--read-w', READ_W + 'px');
      n.classList.add('reading'); n.classList.remove('read-leave'); document.body.classList.add('reading'); readOn = true;
      const W = window.innerWidth, H = window.innerHeight, w = n.offsetWidth, hh = n.offsetHeight, top = n.offsetTop, left = n.offsetLeft;
      const mOpen = $('math').classList.contains('open') && !layoutForWidth().sheet;
      const freeW = W - (mOpen ? $('math').getBoundingClientRect().width + 16 : 0);
      const availH = H - top - 88;                    // between the top bar and the playback bar
      const s = Math.max(dockW / READ_W, Math.min(1.75, (freeW - 48) / w, availH / hh));
      const x = Math.max(16, (freeW - w * s) / 2), y = top + Math.max(0, (availH - hh * s) / 2);
      if (fresh) { readVars(n, dockW / READ_W, 0, 0); void n.offsetHeight; n.style.transition = ''; }   // grow from the card's place
      readVars(n, s, x - left, y - top);
    }
    // the docked card's right edge (its own box; the magnified reading card does not move the camera framing)
    ui.narrRight = () => { const n = $('narr'); return n.offsetLeft + (readOn ? dockW : n.offsetWidth); };
    ui.canRead = () => !ui.isPresenter() && !ui.isCollapsed() && !document.body.classList.contains('explore') && window.innerWidth >= 900 && window.innerHeight >= 560;
    ui.isReading = () => reading;
    ui.setReading = function (on) { reading = !!on; if (!reading || !swapTimer) layoutRead(); /* mid-swap: flush() places it with the new text */ };
    $('readGo').addEventListener('click', () => h.continueReading && h.continueReading());
    $('readScrim').addEventListener('click', () => h.continueReading && h.continueReading());
    window.addEventListener('resize', () => { if (reading) layoutRead(); });
    ui.setNarration = function (title, html, instant) {
      pend.title = title; pend.html = html;
      clearTimeout(eyeTimer); eyeTimer = null;
      if (instant || NF.settings.reduceMotion) { clearTimeout(swapTimer); flush(); return; }
      if (swapTimer) return; // mid-swap: the latest content is applied when it fires
      for (const el of fadeEls()) el.classList.add('out');
      swapTimer = setTimeout(flush, 180);
    };
    // the eyebrow and the scale line wait for the setNarration that normally follows in the same tick;
    // if none comes, they are applied on their own on the next tick
    const deferred = () => { if (swapTimer || eyeTimer) return; eyeTimer = setTimeout(flush, 0); };
    ui.setEyebrow = function (t) { pend.eyebrow = t; deferred(); };
    ui.setScale = function (html) { pend.scale = html || ''; deferred(); };
    // bottom fade + scroll reset: #narr gets .more while there is content below the fold
    const narrEl = $('narr');
    function updateMore() { narrEl.classList.toggle('more', narrEl.scrollHeight - narrEl.clientHeight - narrEl.scrollTop > 2); }
    narrEl.addEventListener('scroll', updateMore, { passive: true });
    if (window.ResizeObserver) { const ro = new ResizeObserver(updateMore); ro.observe(narrEl); ro.observe($('narrText')); ro.observe($('scenarioControls')); }
    ui.updateNarrFade = updateMore;
    // an Explore outcome that lands below the fold scrolls into view (at 1280×800 the result sentence
    // could sit under the panel's bottom fade; design discovery 3, D4)
    if (window.MutationObserver) {
      const sc = $('scenarioControls');
      let pendingScroll = 0;
      new MutationObserver(() => {
        if (pendingScroll) return;
        pendingScroll = requestAnimationFrame(() => {
          pendingScroll = 0;
          const out = sc.querySelector('.readout'); if (!out || !out.textContent.trim()) return;
          const r = out.getBoundingClientRect(), n = narrEl.getBoundingClientRect();
          if (r.bottom > n.bottom - 28) narrEl.scrollTo({ top: narrEl.scrollTop + (r.bottom - (n.bottom - 28)), behavior: NF.settings.reduceMotion ? 'auto' : 'smooth' });
        });
      }).observe(sc, { childList: true, subtree: true, characterData: true });
    }

    // --- glossary card (one shared card; terms are wrapped by NF.glossary.decorate) ------------
    // Shows on hover, keyboard focus or tap; hides on leave, blur, Esc, scrolling the panel or a new body.
    const card = document.createElement('div');
    card.id = 'glCard'; card.className = 'panel'; card.setAttribute('role', 'tooltip'); card.hidden = true;
    document.body.appendChild(card);
    let glTerm = null;
    function showGloss(t) {
      if (glTerm && glTerm !== t) glTerm.removeAttribute('aria-describedby');
      glTerm = t; card.textContent = t.dataset.def; card.hidden = false; card.classList.remove('show');
      t.setAttribute('aria-describedby', 'glCard');
      // Outside the narration panel (panel right + 8 px), level with the term's line, so it never hides the
      // sentence being read; clamped inside the viewport and below the top bar. If there is no room to the
      // right (narrow screens), it sits inside the panel just above its bottom edge.
      const r = t.getBoundingClientRect(), nr = narrEl.getBoundingClientRect(), M = 16;
      const bar = $('topbar').getBoundingClientRect().bottom || 0;
      card.style.left = (nr.right + 8) + 'px'; card.style.top = '0px';
      const w = card.offsetWidth, ch = card.offsetHeight;
      let left = nr.right + 8, top;
      if (left + w <= innerWidth - M) {
        // the card's first text line (8 px padding + half of an 18 px line) centred on the term's line
        top = r.top + r.height / 2 - 17;
      } else {
        left = Math.max(M, nr.left + 8); top = nr.bottom - 8 - ch;
      }
      top = Math.max(bar + 8, Math.min(top, innerHeight - M - ch));
      card.style.top = top + 'px'; card.style.left = left + 'px';
      void card.offsetWidth; card.classList.add('show');
    }
    function hideGloss() {
      if (glTerm) glTerm.removeAttribute('aria-describedby');
      glTerm = null; card.hidden = true; card.classList.remove('show');
    }
    ui.hideGlossary = hideGloss;
    const isTerm = (e) => e.target && e.target.classList && e.target.classList.contains('gl') ? e.target : null;
    const body = $('narrBody');
    body.addEventListener('mouseenter', (e) => { const t = isTerm(e); if (t) showGloss(t); }, true);
    body.addEventListener('mouseleave', (e) => { const t = isTerm(e); if (t && t === glTerm && document.activeElement !== t) hideGloss(); }, true);
    body.addEventListener('focus', (e) => { const t = isTerm(e); if (t) showGloss(t); }, true);
    body.addEventListener('blur', (e) => { const t = isTerm(e); if (t && t === glTerm) hideGloss(); }, true);
    // touch: a tap on a term shows its card, a tap anywhere else hides it
    document.addEventListener('pointerdown', (e) => {
      const t = e.target && e.target.closest ? e.target.closest('#narrBody .gl') : null;
      if (t) { if (e.pointerType !== 'mouse') showGloss(t); } else if (glTerm) hideGloss();
    }, true);
    narrEl.addEventListener('scroll', () => { if (glTerm) hideGloss(); }, { passive: true });
    // the Words list in Help, from the same entries
    const words = $('helpWords');
    if (words && NF.GLOSSARY) {
      words.innerHTML = '';
      for (const g of NF.GLOSSARY) {
        const dt = document.createElement('dt'); dt.textContent = g.term;
        const dd = document.createElement('dd'); dd.textContent = g.def;
        words.append(dt, dd);
      }
    }
    document.body.classList.toggle('reduce-motion', !!NF.settings.reduceMotion);

    // --- math panel (closed by default; the only place numbers appear) ------------------
    let mathContent = null;
    ui.setMath = function (c) {
      mathContent = c;
      const el = $('math');
      if (!c) { el.innerHTML = '<p>No details for this view.</p>'; return; }
      let html = `<h3>Math specifics</h3><p class="m-title">${c.title}</p>`;
      for (const s of c.sections) {
        html += `<section><h3>${s.h}</h3>${s.eq ? `<span class="eq">${s.eq}</span>` : ''}<p>${s.p || ''}</p></section>`;
      }
      if (c.note) html += `<p class="note">${c.note}</p>`;
      el.innerHTML = html;
      NF.trace && NF.trace.mount(el, c);
    };
    // which layout the width asks for: under 900 px the Math panel is a bottom sheet (CSS, same breakpoint)
    // and replaces the narration card while it is open
    function layoutForWidth() { return { sheet: window.innerWidth < 900 }; }
    ui.layoutForWidth = layoutForWidth;
    let mathCollapsedNarr = false;   // the sheet collapsed the card; reopen it when the sheet closes
    ui.toggleMath = function (force) {
      const el = $('math'); const open = force != null ? force : !el.classList.contains('open');
      el.classList.toggle('open', open); $('btnMath').classList.toggle('on', open); $('btnMath').setAttribute('aria-expanded', open);
      if (open && layoutForWidth().sheet && !ui.isCollapsed()) { ui.setCollapsed(true, true); mathCollapsedNarr = true; }
      else if (!open && mathCollapsedNarr) { mathCollapsedNarr = false; if (ui.isCollapsed()) ui.setCollapsed(false, true); }
      h.layoutChanged && h.layoutChanged();
    };
    $('btnMath').addEventListener('click', () => ui.toggleMath());

    // --- inside-charge meter (no numbers) -------------------------------------------------
    // maps V in mV onto the track; the words are plain-language states
    const VMIN = -85, VMAX = 50;
    const pct = (v) => (v - VMIN) / (VMAX - VMIN) * 100;
    $('meterRest').style.left = pct(-65) + '%';
    $('meterZero').style.left = pct(0) + '%';
    let lastWord = '', holdWord = null, holdLeft = 0;
    // show a word on the meter for a few seconds (e.g. "past the tipping point")
    // a special word held for a while (in tour time, so pausing keeps it);
    // meterWord(null) clears it
    ui.meterWord = function (w, sec) { holdWord = w; holdLeft = w ? sec : 0; if (w) { $('meterWord').textContent = w; lastWord = w; } };
    // T2-10 (education E18): the state word says where V is AND which way it is going, from the sign of
    // dV/dt over the sample history (a smoothed rate with a small dead band, so it never flickers):
    // at rest / rising / above zero / at its highest (peak stage) / falling / dipping below rest / drifting back to rest.
    // The rate only updates while V moves, so a frozen model (paused, or the reading pause at a stage's end)
    // keeps its direction; in Explore (no dt) a membrane that has settled for 1.5 s is at rest. No numbers.
    const MT = { V: null, rate: 0, dir: 0, age: 9, still: 0, last: 0 };
    ui.setMeter = function (V, restV, dt) {
      const now = performance.now(), step = dt != null ? dt : Math.min(0.1, (now - (MT.last || now)) / 1000); MT.last = now;
      const dv = MT.V == null ? 0 : V - MT.V; MT.V = V;
      let jump = false;
      if (Math.abs(dv) > 15) { MT.rate = 0; MT.dir = 0; MT.still = 0; jump = true; }     // a stage jump, not motion
      else if (step > 0) {
        MT.age += step;
        if (Math.abs(dv) > 1e-4) { MT.rate += (dv / step - MT.rate) * 0.25; MT.still = 0; } else MT.still += step;
        if (MT.rate > 0.05) MT.dir = 1; else if (MT.rate < -0.05) MT.dir = -1;
      }
      if (holdWord) holdLeft -= dt || 0;
      $('meterDot').style.left = Math.max(0, Math.min(100, pct(V))) + '%';
      if (holdWord && holdLeft > 0) return;
      holdWord = null;
      const r = restV != null ? restV : -65, d = V - r, app = NF.appInstance;
      const vp = dt != null && app && app.mode === 'tour' && ui.stageIndex === 4 && app.trace && app.trace.events ? app.trace.events.Vpeak : null;
      let w;
      if (vp != null && V > vp - 6) w = 'at its highest';
      else if (V > 0) w = 'above zero';
      else if ((Math.abs(d) < 4 && (Math.abs(MT.rate) < 1 || MT.still >= 0.5)) || (dt == null && MT.still >= 1.5)) w = 'at rest';
      else if (d > 0) w = MT.dir < 0 ? 'falling' : 'rising';
      else w = MT.dir > 0 ? 'drifting back to rest' : 'dipping below rest';
      // at most one word change every 0.35 s (nothing flashes faster than 3/s)
      if (w !== lastWord && (jump || MT.age >= 0.35 || !lastWord)) { $('meterWord').textContent = w; lastWord = w; MT.age = 0; }
    };
    // model + scale disclosure under the narration, and a model-time clock
    ui.setClock = function (t) { const c = $('clock'); if (c.textContent !== t) c.textContent = t; };
    ui.showMeter = function (on) { $('meter').style.display = on ? '' : 'none'; };
    ui.setHold = function (f) { $('holdFill').style.width = (Math.max(0, Math.min(1, f)) * 100) + '%'; };
    ui.showEnd = function (on) { $('endPrompt').classList.toggle('show', !!on); if (!on) ui.hideRecap(); };
    $('endExplore').addEventListener('click', () => ui.openMenu('explore'));

    // --- end-of-tour recap (T2-05): ten small line icons, the stage labels, one line each -------
    // 24 px glyphs on a 24 grid: rest line, input arrow, tipping curve, rising edge, peak, falling edge,
    // dip, recovery arc (clock), wave along a line, synapse gap with dots
    const RECAP_ICONS = [
      '<path d="M3 14h18"/><path d="M3 18h18" opacity=".45"/>',
      '<path d="M3 12h13"/><path d="m12 7 5 5-5 5"/><path d="M20 6v12" opacity=".45"/>',
      '<path d="M3 17h7c3 0 4-1 5-4s2-7 6-8"/><circle cx="10" cy="17" r="1.2"/>',
      '<path d="M3 19h6l3-14h9"/>',
      '<path d="M3 19c4 0 5-1 6-6s1.5-8 3-8 2 3 3 8 2 6 6 6"/>',
      '<path d="M3 5h9l3 14h6"/>',
      '<path d="M3 10h5c2 0 2.5 7 5.5 7s3.5-7 5.5-7h2"/><path d="M3 10h18" opacity=".3"/>',
      '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M17.5 3v4h-4"/><path d="M12 8v4l2.5 2"/>',
      '<path d="M2 15h20" opacity=".45"/><path d="M5 15c1.5 0 2-6 3.5-6s2 6 3.5 6"/><path d="m17 12 3 3-3 3"/>',
      '<path d="M3 5h6v14H3"/><path d="M21 5h-6v14h6"/><circle cx="12" cy="9" r=".9"/><circle cx="12" cy="13" r=".9"/><circle cx="12" cy="17" r=".9"/>'
    ];
    if (NF.TEXT.recap) {
      $('recapTitle').textContent = NF.TEXT.recap.title;
      $('recapClosing').textContent = NF.TEXT.recap.closing;
      $('recapList').innerHTML = NF.TEXT.recap.lines.map((line, i) =>
        `<li><svg viewBox="0 0 24 24" aria-hidden="true">${RECAP_ICONS[i]}</svg><span class="rl">${stages[i].label}</span><span class="rt">${line}</span></li>`).join('');
    }
    ui.isRecap = () => $('recap').classList.contains('open');
    ui.showRecap = function () {
      if (ui.isPresenter() || !NF.TEXT.recap) return false;   // presenter shows nothing extra
      hideGloss();
      for (const m of menus) $(m).classList.remove('open'); $('scrim').classList.remove('open');   // a menu left open would cover the recap
      const els = [$('recap'), $('recapScrim')];
      for (const el of els) { el.classList.add('open'); el.classList.remove('show'); }
      if (NF.settings.reduceMotion) for (const el of els) el.classList.add('show');
      else { void $('recap').offsetWidth; for (const el of els) el.classList.add('show'); }
      $('recap').focus({ preventScroll: true });
      return true;
    };
    ui.hideRecap = function () {
      if (!ui.isRecap()) return;
      const had = $('recap').contains(document.activeElement);
      for (const el of [$('recap'), $('recapScrim')]) el.classList.remove('open', 'show');
      if (had) document.activeElement.blur();
    };
    $('recapScrim').addEventListener('click', () => ui.hideRecap());
    $('recapFire').addEventListener('click', () => { ui.hideRecap(); h.fire(); });
    $('recapExplore').addEventListener('click', () => { ui.hideRecap(); ui.openMenu('explore'); });

    // --- playback controls -------------------------------------------------------------------
    $('cRestart').addEventListener('click', () => h.restart());
    $('cPrev').addEventListener('click', () => h.prev());
    $('cNext').addEventListener('click', () => h.next());
    $('cPlay').addEventListener('click', () => h.togglePlay());
    $('cFire').addEventListener('click', () => h.fire());
    $('cCam').addEventListener('click', () => h.resetCamera());
    $('cLabels').addEventListener('click', () => h.toggleLabels());
    $('pPrev').addEventListener('click', () => h.prev());
    $('pNext').addEventListener('click', () => h.next());
    $('pPlay').addEventListener('click', () => h.togglePlay());
    $('pBack').addEventListener('click', () => $('backToTour').click());
    $('pExit').addEventListener('click', () => ui.togglePresenter(false));
    document.querySelectorAll('.seg button[data-speed]').forEach(b => b.addEventListener('click', () => h.setSpeed(+b.dataset.speed)));
    const PAUSE = '<path d="M5.5 3.5v9M10.5 3.5v9"/>', PLAY = '<path d="M5 3.2v9.6L12.5 8z"/>';
    ui.setPlaying = function (p) {
      $('playIcon').innerHTML = p ? PAUSE : PLAY;
      $('pPlay').querySelector('svg').innerHTML = p ? PAUSE : PLAY;
      $('cPlay').setAttribute('aria-label', p ? 'Pause (Space)' : 'Play (Space)');
    };
    ui.setSpeed = function (s) { document.querySelectorAll('.seg button[data-speed]').forEach(b => b.classList.toggle('on', +b.dataset.speed === s)); };
    ui.setLabels = function (on) { const b = $('cLabels'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.title = on ? 'Ion labels on (L)' : 'Ion labels off (L)'; };
    ui.setFireEnabled = function (on) { $('cFire').disabled = !on; $('cFire').style.opacity = on ? '' : '0.4'; };

    // --- narration collapse ----------------------------------------------------------------------
    // auto: a layout change (the Math sheet), not the viewer's choice, so it is not remembered
    ui.setCollapsed = function (c, auto) {
      $('narr').classList.toggle('collapsed', c); document.body.classList.toggle('narr-collapsed', c);
      if (!auto) { store.set('collapsed', c); mathCollapsedNarr = false; }
      h.layoutChanged && h.layoutChanged();
    };
    $('narrCollapse').addEventListener('click', () => ui.setCollapsed(true));
    $('narrTab').addEventListener('click', () => ui.setCollapsed(false));
    ui.isCollapsed = () => $('narr').classList.contains('collapsed');

    // --- menus ---------------------------------------------------------------------------------------
    const menus = ['settings', 'explore', 'help', 'myths'];
    let lastOpener = null;
    const restoreFocus = () => {
      const ae = document.activeElement;
      if (ae && ae !== document.body && !menus.some(m => $(m).contains(ae)) && !$('recap').contains(ae)) return;   // focus is already somewhere sensible
      const to = (lastOpener && document.contains(lastOpener) && lastOpener.offsetParent) ? lastOpener : document.querySelector('#steps .step.current');
      if (to) to.focus({ preventScroll: true });
    };
    ui.restoreFocus = restoreFocus;
    ui.openMenu = function (name) {
      const ae = document.activeElement; if (ae && ae !== document.body && !menus.some(m => $(m).contains(ae))) lastOpener = ae;
      ui.hideRecap();
      for (const m of menus) $(m).classList.toggle('open', m === name && !$(m).classList.contains('open'));
      const any = menus.some(m => $(m).classList.contains('open'));
      $('scrim').classList.toggle('open', any && name !== 'settings');
      const ex = $('explore').classList.contains('open'); $('btnExplore').setAttribute('aria-expanded', ex); syncExploreBtn();
      if (any) { const el = $(name); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    };
    ui.closeMenus = function () { ui.hideRecap && ui.hideRecap(); for (const m of menus) $(m).classList.remove('open'); $('scrim').classList.remove('open'); $('btnExplore').setAttribute('aria-expanded', false); syncExploreBtn(); restoreFocus(); };
    // T3-21: the Explore button stays lit (aria-pressed) while a scenario runs, not only while its menu is open
    function syncExploreBtn() {
      const b = $('btnExplore'), run = document.body.classList.contains('explore');
      b.classList.toggle('on', run || $('explore').classList.contains('open')); b.setAttribute('aria-pressed', run);
    }
    syncExploreBtn();
    $('btnSettings').addEventListener('click', (e) => { e.stopPropagation(); ui.openMenu('settings'); });
    $('btnExplore').addEventListener('click', () => ui.openMenu('explore'));
    $('btnHelp').addEventListener('click', () => ui.openMenu('help'));
    $('scrim').addEventListener('click', () => ui.closeMenus());
    document.addEventListener('click', (e) => { if (!$('settings').contains(e.target) && e.target !== $('btnSettings')) $('settings').classList.remove('open'); });

    // settings toggles
    function bindToggle(id, key, onChange) {
      const el = $(id);
      const set = (v) => { el.setAttribute('aria-checked', v); NF.settings[key] = v; store.set(key, v); onChange && onChange(v); };
      el.addEventListener('click', () => set(el.getAttribute('aria-checked') !== 'true'));
      set(NF.settings[key]);
    }
    bindToggle('tAuto', 'autoAdvance');
    bindToggle('tPredict', 'predict');
    bindToggle('tRead', 'readFirst', (v) => { if (!v && h.continueReading) h.continueReading(); });
    bindToggle('tMotion', 'reduceMotion', (v) => { document.body.classList.toggle('reduce-motion', v); h.reduceMotionChanged && h.reduceMotionChanged(v); });
    // graphics: High / Balanced (the app applies it; a click is a manual choice)
    function bindSegment(id, key, onPick) {
      const seg = $(id), btns = [...seg.querySelectorAll('button')];
      const show = (v) => btns.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      btns.forEach(b => b.addEventListener('click', () => { NF.settings[key] = b.dataset.v; show(b.dataset.v); onPick && onPick(b.dataset.v); }));
      show(NF.settings[key]);
      return show;
    }
    const showGfx = bindSegment('segGfx', 'graphics', (v) => { NF.appInstance && NF.appInstance.setGraphics && NF.appInstance.setGraphics(v, { manual: true }); });
    ui.setGraphics = function (level, note) {
      showGfx(level);
      const n = $('gfxNote'); n.textContent = note || ''; n.hidden = !note;
    };

    // explore list
    const list = $('scnList');
    NF.TEXT.scenarios.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'scn';
      b.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${s.t}</span><span class="d">${s.d}</span>`;
      b.title = s.t;
      b.addEventListener('click', () => { ui.closeMenus(); h.enterScenario(s.id); });
      list.appendChild(b);
    });
    // --- common myths (T2-06): last row of the Explore menu; each "Show me" lands on the view that answers it
    if (NF.TEXT.myths) {
      const row = document.createElement('button');
      row.className = 'scn myths-row'; row.id = 'mythsRow'; row.title = 'Common myths';
      row.innerHTML = '<span class="n">–</span><span class="t">Common myths</span><span class="d">Things people often believe about nerve impulses, and a view that shows each one.</span>';
      row.addEventListener('click', () => ui.openMenu('myths'));
      list.appendChild(row);
      const scnName = (id) => (NF.TEXT.scenarios.find(x => x.id === id) || {}).t || id;
      ui.showMyth = function (tg) {
        ui.closeMenus();
        if (tg.stage) { h.jump(tg.stage - 1); return; }
        h.enterScenario(tg.scenario);
        if (tg.control) {
          const b = [...$('scenarioControls').querySelectorAll('button')].find(x => x.textContent.trim() === tg.control);
          if (b) b.click();
        }
      };
      $('mythList').innerHTML = '';
      for (const m of NF.TEXT.myths) {
        const li = document.createElement('li');
        const where = m.target.stage ? `stage ${m.target.stage}, ${stages[m.target.stage - 1].label}` : `Explore, ${scnName(m.target.scenario)}${m.target.control ? ' (' + m.target.control + ')' : ''}`;
        li.innerHTML = `<span class="mm">“${m.myth}”</span><span class="mt">${m.truth}</span>`;
        const b = document.createElement('button'); b.className = 'btn'; b.type = 'button'; b.textContent = 'Show me'; b.title = 'Show me: ' + where;
        b.addEventListener('click', () => ui.showMyth(m.target));
        li.appendChild(b); $('mythList').appendChild(li);
      }
    }
    $('backToTour').addEventListener('click', () => h.exitScenario());
    ui.enterExplore = function (name) { document.body.classList.add('explore'); $('scnName').textContent = name; $('pStage').textContent = 'Explore'; syncControls(); syncExploreBtn(); };
    ui.exitExplore = function () { document.body.classList.remove('explore'); $('scenarioControls').innerHTML = ''; syncControls(); syncExploreBtn(); };
    ui.scenarioControls = $('scenarioControls');
    // scenario buttons are built by explore.js; give each a tooltip from its own text
    if (window.MutationObserver) new MutationObserver(() => {
      for (const b of $('scenarioControls').querySelectorAll('button:not([title])')) { const t = b.textContent.trim(); if (t) b.title = t; }
    }).observe($('scenarioControls'), { childList: true, subtree: true });

    // --- presenter mode ----------------------------------------------------------------------------
    // In presenter + Explore the scenario controls move next to the presenter strip; otherwise they live in #narr.
    function syncControls() {
      const b = document.body, sc = $('scenarioControls');
      const want = b.classList.contains('presenter') && b.classList.contains('explore') ? $('pControls') : $('narr');
      if (sc.parentNode === want) return;
      if (want === $('narr')) $('narr').insertBefore(sc, $('meter')); else want.appendChild(sc);
      updateMore();
    }
    ui.togglePresenter = function (force) {
      const on = force != null ? force : !document.body.classList.contains('presenter');
      document.body.classList.toggle('presenter', on);
      if (!on) ui.toggleNotes && ui.toggleNotes(false);
      hideGloss();
      syncControls();
      ui.closeMenus();
      h.layoutChanged && h.layoutChanged();
      wake();
    };
    // the strip fades to 0.25 after 3 s without mouse or key input and comes back on the next one
    let idleTimer = null;
    function wake() {
      document.body.classList.remove('p-idle'); clearTimeout(idleTimer); idleTimer = null;
      if (ui.isPresenter()) idleTimer = setTimeout(() => document.body.classList.add('p-idle'), 3000);
    }
    for (const ev of ['mousemove', 'keydown', 'pointerdown']) document.addEventListener(ev, () => { if (ui.isPresenter() || idleTimer) wake(); }, { passive: true });
    ui.isPresenter = () => document.body.classList.contains('presenter');
    // presenter notes (T2-07): N toggles one talking point above the strip; presenter mode only, off by default
    ui.updateNotes = function () { const n = NF.TEXT.notes, el = $('pNotes'); if (el && n) el.textContent = n[ui.stageIndex || 0] || ''; };
    ui.toggleNotes = function (force) {
      const on = !!(ui.isPresenter() && (force != null ? force : !document.body.classList.contains('p-notes')));
      document.body.classList.toggle('p-notes', on);
      $('pNotesBtn').classList.toggle('on', on); $('pNotesBtn').setAttribute('aria-pressed', on);
      if (on) ui.updateNotes();
    };
    ui.notesOn = () => document.body.classList.contains('p-notes') && ui.isPresenter();
    $('pNotesBtn').addEventListener('click', () => ui.toggleNotes());

    // --- keyboard shortcuts -------------------------------------------------------------------------
    document.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') e.target.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === ' ' || k === 'Spacebar') {
        // Space is play/pause everywhere except inside the menus (where it
        // activates the focused item, as usual). Enter still activates buttons.
        if (e.target && e.target.closest && e.target.closest('#settings, #explore, #help, #myths, #scenarioControls, #recap .btn')) return;
        e.preventDefault(); h.togglePlay();
      }
      else if (k === 'Enter' && reading && !(e.target && e.target.closest && e.target.closest('button, a, [role="menuitemcheckbox"], .gl'))) { e.preventDefault(); h.continueReading(); }
      else if (k === 'ArrowRight') { e.preventDefault(); h.next(); }
      else if (k === 'ArrowLeft') { e.preventDefault(); h.prev(); }
      else if (k === 'r' || k === 'R') h.restart();
      else if (k === 'l' || k === 'L') h.toggleLabels();
      else if (k === 'p' || k === 'P') ui.togglePresenter();
      else if (k === 'm' || k === 'M') ui.toggleMath();
      else if (k === 'n' || k === 'N') { if (ui.isPresenter()) ui.toggleNotes(); }
      else if (k === '?' || k === '/') ui.openMenu('help');
      else if (k === 'Escape') { if (glTerm) { hideGloss(); return; } ui.closeMenus(); if (ui.isPresenter()) ui.togglePresenter(false); }
    });

    // rectangles the ion tags must avoid (in screen pixels)
    ui.panelRects = function () {
      const out = [];
      for (const id of ['topbar', 'narr', 'controls', 'math', 'pTitle', 'pStrip', 'narrTab', 'pNotes', 'recap']) {
        const el = $(id); if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && getComputedStyle(el).display !== 'none' && !el.classList.contains('collapsed')) out.push(r);
      }
      return out;
    };
    // how far the visible scene centre should shift right (narration panel width)
    // (a bottom-sheet Math panel takes height, not width, so it does not move the centre)
    ui.sceneOffset = function () {
      if (ui.isPresenter()) return 0;
      const m = $('math').classList.contains('open') && !layoutForWidth().sheet ? $('math').getBoundingClientRect().width : 0;
      if (ui.isCollapsed()) return -m / 2;
      return (ui.narrRight() - m) / 2;
    };
    // the load mark finishes drawing (1.2 s after page start) before the 0.6 s fade; reduce motion hides at once
    ui.doneLoading = function () {
      const done = () => $('loading').classList.add('done');
      const wait = NF.settings.reduceMotion ? 0 : 1200 - performance.now();
      if (wait > 0) setTimeout(done, wait); else done();
    };
    ui.setCollapsed(store.get('collapsed', false));
    return ui;
  }

  // global settings (persisted per viewer)
  NF.settings = {
    autoAdvance: store.get('autoAdvance', true),
    reduceMotion: store.get('reduceMotion', (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || false),
    labels: store.get('labels', true),
    readFirst: store.get('readFirst', true) !== false,
    graphics: store.get('graphics', 'high') === 'balanced' ? 'balanced' : 'high'
  };
  return { init, store };
})();
