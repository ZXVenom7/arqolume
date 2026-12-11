/* ARQOLUME Design Studio — the reference catalogue: Websites / Apps, category filters and groups, hover previews.
   Each card names a real third-party website or app (previews-refs.js) and shows ARQOLUME's own study in that direction.
   Choosing a card hands its concept to the device stage (studio.js) through ArqPreviews.gallery.onSelect;
   the catalogue itself never opens a viewer. Depends on site.js, previews-core.js and the two concept files. */
(function () {
  'use strict';
  var P = window.ArqPreviews, doc = document, root = doc.documentElement;
  var section = doc.getElementById('previews');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  function still() { return reduce.matches || root.classList.contains('motion-paused'); }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  var watchLines = window.ArqLines ? window.ArqLines.watch : function () {};

  if (!section || !P) return;

  /* ---- Catalogue ----------------------------------------------------------------------- */
  var KINDS = {
    web: { label: 'Websites', noun: 'websites', one: 'website', cats: [['ecom', 'E-commerce & Products'], ['studio', 'Portfolios & Creative Studios'], ['saas', 'Software & SaaS'], ['biz', 'Business & Services'], ['travel', 'Travel & Hospitality'], ['edit', 'Editorial & Publishing']], first: 3 },
    app: { label: 'Apps', noun: 'apps', one: 'app', cats: [['shop', 'Shopping'], ['food', 'Food & Grocery'], ['travel', 'Travel'], ['health', 'Health & Fitness'], ['finance', 'Finance'], ['life', 'Lifestyle']], first: 5 }
  };
  var state = { kind: 'web', filter: { web: 'all', app: 'all' }, goal: '', q: '' };
  /* Goal shortcuts map onto the catalogue's own categories. */
  var GOALS = { sell: { label: 'selling products', web: ['ecom'], app: ['shop', 'food'] }, book: { label: 'bookings and stays', web: ['travel', 'biz'], app: ['travel'] }, software: { label: 'explaining software', web: ['saas'], app: [] } };
  try { var saved = JSON.parse(sessionStorage.getItem('arq-previews') || 'null'); if (saved && KINDS[saved.kind]) { state.kind = saved.kind; state.filter.web = saved.filter.web || 'all'; state.filter.app = saved.filter.app || 'all'; state.goal = GOALS[saved.goal] ? saved.goal : ''; state.q = typeof saved.q === 'string' ? saved.q.slice(0, 60) : ''; } } catch (e) {}
  function persist() { try { sessionStorage.setItem('arq-previews', JSON.stringify(state)); } catch (e) {} }

  var kindBtns = [].slice.call(section.querySelectorAll('.pv-kind'));
  var panels = { web: section.querySelector('[data-pv-panel="web"]'), app: section.querySelector('[data-pv-panel="app"]') };
  var cards = {};      // id → { card, btn, screen, ctl, d }

  function frameHtml(d) {
    return d.kind === 'web'
      ? '<span class="pv-frame"><span class="pv-frame-in"><span class="pv-bar"><i></i><i></i><i></i><em></em></span><span class="pv-screen"></span></span></span>'
      : '<span class="pv-frame pv-frame--app"><span class="pv-frame-in"><span class="pv-screen"></span></span></span>';
  }
  function catLabel(d) { var c = KINDS[d.kind].cats.filter(function (x) { return x[0] === d.cat; })[0]; return c ? c[1] : ''; }

  function build(kind) {
    var K = KINDS[kind], panel = panels[kind], list = P.list.filter(function (d) { return d.kind === kind; });
    var filters = el('div', 'pv-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', K.label + ' categories');
    var chips = [['all', 'All']].concat(K.cats);
    chips.forEach(function (c) {
      var n = c[0] === 'all' ? list.length : list.filter(function (d) { return d.cat === c[0]; }).length;
      var b = el('button', 'pv-filter', c[1] + ' <i>' + n + '</i>'); b.type = 'button'; b.setAttribute('data-filter', c[0]);
      b.setAttribute('aria-label', c[1] + ', ' + n + ' ' + (n === 1 ? K.noun.slice(0, -1) : K.noun));
      b.addEventListener('click', function () { setFilter(kind, c[0], true); });
      filters.appendChild(b);
    });
    panel.appendChild(filters);
    var count = el('p', 'pv-count'); count.setAttribute('aria-live', 'polite'); panel.appendChild(count);
    var none = el('p', 'pv-none'); none.hidden = true; panel.appendChild(none);
    var allBtn = el('button', 'pv-all text-link', ''); allBtn.type = 'button';
    allBtn.addEventListener('click', function () { showAll[kind] = !showAll[kind]; applyFilter(kind); });
    panel.appendChild(allBtn);
    K.cats.forEach(function (c) {
      var items = list.filter(function (d) { return d.cat === c[0]; });
      if (!items.length) return;
      var g = el('section', 'pv-group'); g.setAttribute('data-cat', c[0]);
      var title = c[1] + ' ' + K.noun, hid = 'pv-g-' + kind + '-' + c[0];
      g.setAttribute('aria-labelledby', hid);
      g.appendChild(el('div', 'pv-group-head', '<h3 class="pv-group-title" id="' + hid + '" tabindex="-1">' + title + '</h3><span class="pv-group-n">' + items.length + (items.length === 1 ? ' reference' : ' references') + '</span>'));
      var grid = el('div', 'pv-grid' + (kind === 'app' ? ' pv-grid--app' : ''));
      items.forEach(function (d, i) {
        var card = el('article', 'pv-card'); card.setAttribute('data-id', d.id); card.setAttribute('data-i', i);
        var thumb = el('div', 'pv-thumb', frameHtml(d)); thumb.setAttribute('aria-hidden', 'true'); thumb.setAttribute('inert', ''); thumb.inert = true;   // a picture of the study: nothing in it takes focus or is announced
        var btn = el('button', 'pv-open', '<span class="pv-meta"><span class="pv-ref">Reference · ' + d.host + '</span><span class="pv-name">' + d.ref + (d.style ? ' <span class="pv-tag">' + d.style + '</span>' : '') + '</span><span class="pv-line">' + d.take + '</span></span>');
        btn.type = 'button'; btn.setAttribute('aria-label', 'Reference: ' + d.ref + ', a third-party ' + (kind === 'web' ? 'website' : 'app') + ' in ' + catLabel(d) + '. ' + d.take + ' Open the ARQOLUME study on the device stage.');
        card.appendChild(thumb); card.appendChild(btn); grid.appendChild(card);
        cards[d.id] = { card: card, btn: btn, screen: thumb.querySelector('.pv-screen'), ctl: null, d: d };
        wire(cards[d.id]);
      });
      g.appendChild(grid);
      if (items.length > K.first) {
        var more = el('button', 'btn pv-more', 'Show all ' + items.length + ' ' + title); more.type = 'button';
        more.addEventListener('click', function () { setFilter(kind, c[0], true, true); });
        g.appendChild(more);
      }
      panel.appendChild(g);
      watchLines(g.querySelector('.pv-group-title'));
    });
  }

  /* Cards mount their mini-interface only when they come near the screen. */
  var mountIo = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      var c = cards[e.target.getAttribute('data-id')]; if (!c) return;
      if (e.isIntersecting && !c.ctl) c.ctl = P.mount(c.screen, c.d, {});
      if (!e.isIntersecting && active === c) stopPreview();
    });
  }, { rootMargin: '300px 0px' }) : null;

  /* Hover / keyboard-focus preview: one card at a time plays its own interaction. */
  var active = null, autoTimer = 0, autoStep = 0;
  function stopPreview() {
    if (!active) return;
    clearInterval(autoTimer); autoTimer = 0;
    if (active.ctl) { active.ctl.live(false); active.ctl.reset(); }
    active = null;
  }
  function startPreview(c) {
    if (active === c || still() || api.busy) return;
    stopPreview();
    if (!c.ctl) c.ctl = P.mount(c.screen, c.d, {});
    active = c; autoStep = 0;
    c.ctl.live(true);
    var seq = c.d.auto || [];
    if (!seq.length) return;
    var run = function () { if (active !== c) return; c.ctl.set(seq[autoStep % seq.length]); autoStep++; };
    setTimeout(run, 220);
    autoTimer = setInterval(run, c.d.every || 1000);
  }
  function wire(c) {
    if (mountIo) mountIo.observe(c.card); else c.ctl = P.mount(c.screen, c.d, {});
    c.btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') startPreview(c); });
    c.btn.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && active === c && doc.activeElement !== c.btn) stopPreview(); clearTilt(c); });
    c.btn.addEventListener('focus', function () { if (c.btn.matches(':focus-visible')) startPreview(c); });
    c.btn.addEventListener('blur', function () { if (active === c) stopPreview(); });
    c.btn.addEventListener('pointermove', function (e) {            // shallow depth and a rim highlight
      if (e.pointerType !== 'mouse' || !fine.matches || still()) return;
      var f = c.card.querySelector('.pv-frame'), r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      f.style.setProperty('--tx', ((x - 0.5) * 5).toFixed(2)); f.style.setProperty('--ty', ((0.5 - y) * 4).toFixed(2));
      f.style.setProperty('--mx', x.toFixed(2)); f.style.setProperty('--my', y.toFixed(2));
    });
    c.btn.addEventListener('click', function () { stopPreview(); if (api.onSelect) api.onSelect(c.d.id, c.btn); });
  }
  function clearTilt(c) { var f = c.card.querySelector('.pv-frame'); f.style.removeProperty('--tx'); f.style.removeProperty('--ty'); }

  /* ---- Kind and filter ------------------------------------------------------------------ */
  var showAll = {};
  function narrowed() { return !!(state.goal || state.q); }
  function hay(d) { return d._hay || (d._hay = [d.ref, d.host, d.style, d.take, d.line, catLabel(d), d.kind === 'web' ? 'website' : 'app'].join(' ').toLowerCase()); }
  function matches(d) {
    if (state.goal && GOALS[state.goal][d.kind].indexOf(d.cat) === -1) return false;
    if (!state.q) return true;
    var h = hay(d); return state.q.toLowerCase().split(/\s+/).every(function (w) { return !w || h.indexOf(w) !== -1; });
  }
  function describe() { return (state.q ? '\u201c' + state.q + '\u201d' : '') + (state.q && state.goal ? ' in ' : '') + (state.goal ? GOALS[state.goal].label : ''); }
  function applyFilter(kind) {
    var K = KINDS[kind], f = state.filter[kind], panel = panels[kind], shown = 0, total = 0, narrow = narrowed();
    var flipEls = window.ArqFlip && !panel.hidden ? [].slice.call(panel.querySelectorAll('.pv-card, .pv-group-head')) : null, flipWas = flipEls && window.ArqFlip.snap(flipEls);
    [].slice.call(panel.querySelectorAll('.pv-filter')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === f)); });
    [].slice.call(panel.querySelectorAll('.pv-group')).forEach(function (g) {
      var mine = f === 'all' || g.getAttribute('data-cat') === f, any = 0;
      var cs = [].slice.call(g.querySelectorAll('.pv-card'));
      cs.forEach(function (card, i) {
        var ok = !narrow || matches(cards[card.getAttribute('data-id')].d);
        var vis = ok && (narrow || f !== 'all' || !!showAll[kind] || i < K.first);
        card.hidden = !vis; if (mine && ok) { total++; if (vis) { shown++; any++; } }
      });
      g.hidden = !mine || (narrow && !any);
      var more = g.querySelector('.pv-more'); if (more) more.hidden = narrow || f !== 'all' || !!showAll[kind];
    });
    var name = f === 'all' ? '' : K.cats.filter(function (c) { return c[0] === f; })[0][1] + ' ';
    var countEl = panel.querySelector('.pv-count'), noneEl = panel.querySelector('.pv-none');
    if (narrow) {
      countEl.textContent = total ? 'Showing ' + total + ' ' + name + K.one + ' reference' + (total === 1 ? '' : 's') + ' for ' + describe() + '.' : '';
      var other = kind === 'web' ? 'app' : 'web', on = P.list.filter(function (d) { return d.kind === other && matches(d); }).length;
      noneEl.hidden = !!total;
      noneEl.textContent = total ? '' : 'No ' + name + K.one + ' references match ' + describe() + '.' + (on ? ' ' + on + ' ' + KINDS[other].one + ' reference' + (on === 1 ? ' does' : 's do') + ': switch to ' + KINDS[other].label + ' above.' : ' Try a different word, or clear the search to see everything.');
    } else {
      noneEl.hidden = true;
      countEl.textContent = shown === total ? 'Showing ' + total + ' ' + name + K.one + ' reference' + (total === 1 ? '' : 's') : 'Showing ' + shown + ' of ' + total + ' ' + K.one + ' references, a few from each category.';
    }
    var ab = panel.querySelector('.pv-all');
    if (flipEls) window.ArqFlip.play(flipEls, flipWas);
    if (ab) { ab.hidden = narrow || f !== 'all'; ab.setAttribute('aria-pressed', String(!!showAll[kind])); ab.textContent = showAll[kind] ? 'Show fewer per category' : 'Show all ' + total + ' ' + K.one + ' references'; }
  }
  /* Goal shortcuts and search narrow both catalogues at once; one control undoes them. */
  var find = section.querySelector('[data-pv-find]'), qEl = find && find.querySelector('input[type="search"]'), resetEl = find && find.querySelector('[data-pv-reset]');
  var goalBtns = find ? [].slice.call(find.querySelectorAll('[data-goal]')) : [];
  function applyNarrow() {
    stopPreview(); persist();
    goalBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-goal') === state.goal)); });
    if (resetEl) resetEl.hidden = !narrowed();
    applyFilter('web'); applyFilter('app');
    kindBtns.forEach(function (b) {
      var k = b.getAttribute('data-kind'), all = P.list.filter(function (d) { return d.kind === k; }), n = all.filter(matches).length;
      b.querySelector('span').textContent = narrowed() ? n + ' of ' + all.length + ' references' : all.length + ' references';
    });
  }
  function clearNarrow(focus) { state.goal = ''; state.q = ''; if (qEl) qEl.value = ''; applyNarrow(); if (focus && qEl) qEl.focus(); }
  goalBtns.forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-goal'); state.goal = state.goal === g ? '' : g; applyNarrow(); }); });
  if (qEl) { qEl.value = state.q; qEl.addEventListener('input', function () { state.q = qEl.value.replace(/\s+/g, ' ').trim().slice(0, 60); applyNarrow(); }); }
  if (resetEl) resetEl.addEventListener('click', function () { clearNarrow(true); });
  function setFilter(kind, f, user, focusTitle) {
    stopPreview();
    state.filter[kind] = f; persist(); applyFilter(kind);
    if (focusTitle) { var t = panels[kind].querySelector('.pv-group:not([hidden]) .pv-group-title'); if (t) { t.focus({ preventScroll: true }); var y = t.getBoundingClientRect().top; if (y < 80 || y > window.innerHeight * 0.6) window.scrollBy({ top: y - 110, behavior: still() ? 'auto' : 'smooth' }); } }
  }
  function setKind(kind, focus) {
    stopPreview();
    state.kind = kind; persist();
    kindBtns.forEach(function (b) { var on = b.getAttribute('data-kind') === kind; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    for (var k in panels) panels[k].hidden = k !== kind;
  }
  kindBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { setKind(b.getAttribute('data-kind')); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setKind(kindBtns[(i + 1) % 2].getAttribute('data-kind'), true); }
    });
  });

  /* ---- What the device stage needs from the catalogue ------------------------------------ */
  var api = P.gallery = {
    state: state, cards: cards, kinds: KINDS, busy: false, onSelect: null,
    catLabel: catLabel, stop: stopPreview, setKind: setKind, setFilter: setFilter,
    /* The designs in the same category, in catalogue order. */
    siblings: function (id) { var d = P.map[id]; return P.list.filter(function (x) { return x.kind === d.kind && x.cat === d.cat; }); },
    /* Make sure a design's card is on show (right tab, and its category opened if the card sits past
       the first row); returns the card's button. */
    reveal: function (id) {
      var c = cards[id]; if (!c) return null;
      if (c.d.kind !== state.kind) setKind(c.d.kind);
      if (c.card.hidden || c.card.closest('[hidden]')) setFilter(c.d.kind, c.d.cat);
      if (c.card.hidden || c.card.closest('[hidden]')) clearNarrow();
      return c.btn;
    }
  };
  if (window.ArqMotion) window.ArqMotion.on(function (paused) { if (paused) stopPreview(); });
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) stopPreview(); });

  /* ---- Start ------------------------------------------------------------------------------ */
  build('web'); build('app');
  setKind(state.kind); applyNarrow();
  section.classList.add('is-ready');
})();
