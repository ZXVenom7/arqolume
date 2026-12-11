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

  /* The studies are pictures of other sites, so the headline inside one is not a heading of this page:
     after every mount it becomes a plain block with the same styling hooks (.pv-h1). The page keeps exactly one h1. */
  if (!P.__flat) {
    P.__flat = true;
    var rawMount = P.mount;
    P.mount = function (host) {
      var ctl = rawMount.apply(this, arguments);
      [].slice.call(host.querySelectorAll('h1,h2')).forEach(function (h) {
        var n = doc.createElement('div'); n.className = 'pv-h1';
        [].slice.call(h.attributes).forEach(function (a) { n.setAttribute(a.name, a.value); });
        n.innerHTML = h.innerHTML; h.parentNode.replaceChild(n, h);
      });
      return ctl;
    };
  }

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
    panel.insertBefore(el('h2', 'visually-hidden', K.label.slice(0, -1) + ' references'), panel.firstChild);   // keeps the heading order valid: h1, h2, then one h3 per category
    var filters = el('div', 'pv-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', K.label + ' categories');
    var chips = [['all', 'All']].concat(K.cats);
    chips.forEach(function (c) {
      var n = c[0] === 'all' ? list.length : list.filter(function (d) { return d.cat === c[0]; }).length;
      var b = el('button', 'pv-filter', c[1] + ' <i>' + n + '</i>'); b.type = 'button'; b.setAttribute('data-filter', c[0]);
      b.setAttribute('data-label', c[1]);
      b.setAttribute('aria-label', c[1] + ', ' + n + ' ' + (n === 1 ? K.noun.slice(0, -1) : K.noun));
      b.addEventListener('click', function () { setFilter(kind, c[0], true); });
      filters.appendChild(b);
    });
    panel.appendChild(filters); fadeEdges(filters);
    var count = el('p', 'pv-count'); panel.appendChild(count);
    /* The empty state is never a dead end: it offers the other catalogue (when it has matches) and a way to clear. */
    var none = el('div', 'pv-none'); none.hidden = true;
    none.appendChild(el('p', 'pv-none-text'));
    var acts = el('div', 'pv-none-actions');
    var sw = el('button', 'btn btn--primary', ''); sw.type = 'button'; sw.setAttribute('data-pv-switch', ''); sw.hidden = true;
    sw.addEventListener('click', function () { var o = kind === 'web' ? 'app' : 'web'; setKind(o, true); announce(panelCount(o)); });
    var clr = el('button', 'btn', 'Clear search'); clr.type = 'button'; clr.setAttribute('data-pv-clear', '');
    clr.addEventListener('click', function () { clearNarrow(true); });
    acts.appendChild(sw); acts.appendChild(clr); none.appendChild(acts); panel.appendChild(none);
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
        var thumb = el('div', 'pv-thumb', frameHtml(d)); thumb.setAttribute('aria-hidden', 'true'); thumb.setAttribute('inert', ''); thumb.inert = true;
        thumb.querySelector('.pv-screen').innerHTML = '<span class="pv-ph"><b>' + d.ref + '</b><i>' + d.host + '</i></span>';   // shown until the study mounts: never a blank box   // a picture of the study: nothing in it takes focus or is announced
        var btn = el('button', 'pv-open', '<span class="pv-meta"><span class="pv-ref">Reference · ' + d.host + '</span><span class="pv-name">' + d.ref + (d.style ? ' <span class="pv-tag">' + d.style + '</span>' : '') + '</span><span class="pv-line">' + d.take + '</span><span class="visually-hidden">. Third-party ' + (kind === 'web' ? 'website' : 'app') + ' in ' + catLabel(d) + '. Opens the ARQOLUME study on the device stage.</span></span>');
        btn.type = 'button';   // the name is the visible text plus the hidden sentence above, so a voice command that says the visible words matches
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
  /* No row ends with a single card: a last row of one is fixed with one more column when that divides cleanly,
     otherwise the final card becomes a wide feature row (picture on the left, text beside it). */
  function balance(kind) {
    var panel = panels[kind]; if (panel.hidden) return;
    [].slice.call(panel.querySelectorAll('.pv-grid')).forEach(function (g) {
      g.style.removeProperty('grid-template-columns'); g.style.removeProperty('--pvc');
      [].slice.call(g.querySelectorAll('.pv-card--wide')).forEach(function (c) { c.classList.remove('pv-card--wide'); });
      if (!g.offsetParent) return;
      var vis = [].slice.call(g.querySelectorAll('.pv-card:not([hidden])')), n = vis.length;
      var cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
      if (cols < 2 || n <= cols || n % cols !== 1) return;
      var c2 = cols + 1, max = g.classList.contains('pv-grid--app') ? 6 : 4;
      if (c2 <= max && n % c2 !== 1) g.style.gridTemplateColumns = 'repeat(' + c2 + ', minmax(0, 1fr))';
      else { g.style.setProperty('--pvc', cols); vis[n - 1].classList.add('pv-card--wide'); }
    });
  }
  var balTimer = 0;
  window.addEventListener('resize', function () { clearTimeout(balTimer); balTimer = setTimeout(function () { balance(state.kind); }, 120); });
  /* Hero: three real studies in a slow drift, wide screens only (decorative, so hidden from assistive technology). */
  var artEl = section.querySelector('[data-pv-art]'), artQ = window.matchMedia('(min-width: 1100px)');
  function buildArt() {
    if (!artEl || artEl.querySelector('.pv-hf') || !artQ.matches) return;
    ['queue', 'foldware', 'veloce'].forEach(function (id, i) {
      var d = P.map[id]; if (!d) return;
      var f = el('div', 'pv-hf pv-hf--' + (i + 1), frameHtml(d)); artEl.appendChild(f);
      P.mount(f.querySelector('.pv-screen'), d, {});
    });
  }
  if (artQ.addEventListener) artQ.addEventListener('change', buildArt);
  function narrowed() { return !!(state.goal || state.q); }
  /* Search is case-, accent- and spacing-insensitive ("aurele" finds Aurèle); every word must match, either in the
     reference's own text or, for a few buyer words, through the category it belongs to. */
  function norm(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var SYN = {
    booking: ['travel', 'biz'], book: ['travel', 'biz'], reservation: ['travel', 'biz'], reserve: ['travel', 'biz'], appointment: ['travel', 'biz'],
    shop: ['ecom', 'shop', 'food'], store: ['ecom', 'shop', 'food'], ecommerce: ['ecom', 'shop', 'food'], 'e-commerce': ['ecom', 'shop', 'food'], shopping: ['ecom', 'shop', 'food'],
    saas: ['saas'], software: ['saas'], startup: ['saas'],
    restaurant: ['food'], food: ['food'], grocery: ['food'],
    fitness: ['health'], health: ['health'], wellness: ['health'],
    finance: ['finance'], bank: ['finance'], banking: ['finance']
  };
  function synFor(w) { return SYN[w] || (w.length > 3 && w.slice(-1) === 's' ? SYN[w.slice(0, -1)] : null) || (w.length > 4 && w.slice(-3) === 'ing' ? SYN[w.slice(0, -3)] : null); }
  function hay(d) { return d._hay || (d._hay = norm([d.ref, d.host, d.style, d.take, d.line, catLabel(d), d.kind === 'web' ? 'website' : 'app'].join(' '))); }
  function matches(d) {
    if (state.goal && GOALS[state.goal][d.kind].indexOf(d.cat) === -1) return false;
    if (!state.q) return true;
    var h = hay(d);
    return norm(state.q).split(/\s+/).every(function (w) { if (!w) return true; var s = synFor(w); return h.indexOf(w) !== -1 || (!!s && s.indexOf(d.cat) !== -1); });
  }
  function totalFor(kind) { return P.list.filter(function (d) { return d.kind === kind && matches(d); }).length; }
  function panelCount(kind) { var c = panels[kind].querySelector('.pv-count'); return c ? c.textContent : ''; }
  /* One polite live region for the whole catalogue: a hidden tab's own text is never announced. */
  var liveEl = doc.createElement('p'), liveTimer = 0;
  liveEl.className = 'visually-hidden'; liveEl.setAttribute('role', 'status'); liveEl.setAttribute('aria-live', 'polite');
  var kindsEl = section.querySelector('.pv-kinds'); if (kindsEl) kindsEl.parentNode.insertBefore(liveEl, kindsEl);
  function announce(t) { clearTimeout(liveTimer); liveTimer = setTimeout(function () { liveEl.textContent = t; }, 350); }
  /* Mobile filter rows scroll sideways; a soft fade shows which edge has more. */
  function fadeEdges(n) {
    function u() { var max = n.scrollWidth - n.clientWidth; n.style.setProperty('--fl', n.scrollLeft > 4 ? '1' : '0'); n.style.setProperty('--fr', max > 4 && n.scrollLeft < max - 4 ? '1' : '0'); }
    n.addEventListener('scroll', u, { passive: true }); window.addEventListener('resize', u); window.addEventListener('load', u); u();
  }
  function describe() { return (state.q ? '\u201c' + state.q + '\u201d' : '') + (state.q && state.goal ? ' in ' : '') + (state.goal ? GOALS[state.goal].label : ''); }
  function applyFilter(kind) {
    var K = KINDS[kind], f = state.filter[kind], panel = panels[kind], shown = 0, total = 0, narrow = narrowed();
    // a category with no match for the current search cannot stay selected
    if (narrow && f !== 'all' && !P.list.some(function (d) { return d.kind === kind && d.cat === f && matches(d); })) f = state.filter[kind] = 'all';
    var flipEls = window.ArqFlip && !panel.hidden ? [].slice.call(panel.querySelectorAll('.pv-card, .pv-group-head')) : null, flipWas = flipEls && window.ArqFlip.snap(flipEls);
    [].slice.call(panel.querySelectorAll('.pv-filter')).forEach(function (b) {
      var c = b.getAttribute('data-filter');
      var n = P.list.filter(function (d) { return d.kind === kind && (c === 'all' || d.cat === c) && (!narrow || matches(d)); }).length;
      b.setAttribute('aria-pressed', String(c === f));
      b.querySelector('i').textContent = n;                       // counts follow the search and goal
      b.hidden = narrow && c !== 'all' && !n;                      // a category with nothing to show is not offered
      b.setAttribute('aria-label', b.getAttribute('data-label') + ', ' + n + ' ' + (n === 1 ? K.one : K.noun));
    });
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
      var other = kind === 'web' ? 'app' : 'web', on = totalFor(other);
      noneEl.hidden = !!total;
      var swBtn = noneEl.querySelector('[data-pv-switch]'), clrBtn = noneEl.querySelector('[data-pv-clear]');
      noneEl.querySelector('.pv-none-text').textContent = total ? '' : 'No ' + name + K.one + ' references match ' + describe() + '.' + (on ? ' ' + on + ' ' + KINDS[other].one + ' reference' + (on === 1 ? ' matches' : 's match') + ' in ' + KINDS[other].label + '.' : ' Try a different word, or clear the search to see everything.');
      swBtn.hidden = !on; swBtn.textContent = 'Show ' + on + ' ' + KINDS[other].one + ' reference' + (on === 1 ? '' : 's');
      clrBtn.textContent = state.q && state.goal ? 'Clear search and goal' : state.goal ? 'Clear goal' : 'Clear search';
    } else {
      noneEl.hidden = true;
      countEl.textContent = shown === total ? 'Showing ' + total + ' ' + name + K.one + ' reference' + (total === 1 ? '' : 's') : 'Showing ' + shown + ' of ' + total + ' ' + K.one + ' references, a few from each category.';
    }
    var ab = panel.querySelector('.pv-all');
    balance(kind);
    if (flipEls) window.ArqFlip.play(flipEls, flipWas);
    if (ab) { ab.hidden = narrow || f !== 'all'; ab.setAttribute('aria-pressed', String(!!showAll[kind])); ab.textContent = showAll[kind] ? 'Show fewer per category' : 'Show all ' + total + ' ' + K.one + ' references'; }
  }
  /* Goal shortcuts and search narrow both catalogues at once; one control undoes them. */
  var find = section.querySelector('[data-pv-find]'), qEl = find && find.querySelector('input[type="search"]'), resetEl = find && find.querySelector('[data-pv-reset]');
  var goalBtns = find ? [].slice.call(find.querySelectorAll('[data-goal]')) : [];
  function applyNarrow(auto) {
    stopPreview();
    var switched = '';
    if (auto && narrowed()) {
      // A new search looks across everything: an old category chip must not hide the match.
      ['web', 'app'].forEach(function (k) { var f = state.filter[k]; if (f !== 'all' && !P.list.some(function (d) { return d.kind === k && d.cat === f && matches(d); }) && totalFor(k)) state.filter[k] = 'all'; });
      // The tab in view has nothing, the other has something: go there. (A tab chosen by hand is never overridden.)
      var o = state.kind === 'web' ? 'app' : 'web';
      if (!totalFor(state.kind) && totalFor(o)) { setKind(o); switched = o; }
    }
    persist();
    goalBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-goal') === state.goal)); });
    if (resetEl) resetEl.hidden = !narrowed();
    applyFilter('web'); applyFilter('app');
    kindBtns.forEach(function (b) {
      var k = b.getAttribute('data-kind'), all = P.list.filter(function (d) { return d.kind === k; }), n = all.filter(matches).length;
      b.querySelector('span').textContent = narrowed() ? n + ' of ' + all.length + ' references' : all.length + ' references';
    });
    if (auto) announce(narrowed() ? (panelCount(state.kind) || panels[state.kind].querySelector('.pv-none-text').textContent) + (switched ? ' Switched to ' + KINDS[switched].label + '.' : '') : 'Showing all 60 references.');
  }
  function clearNarrow(focus) { state.goal = ''; state.q = ''; if (qEl) qEl.value = ''; applyNarrow(!!focus); if (focus && qEl) qEl.focus(); }
  goalBtns.forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-goal'); state.goal = state.goal === g ? '' : g; applyNarrow(true); }); });
  if (qEl) { qEl.value = state.q; qEl.addEventListener('input', function () { state.q = qEl.value.replace(/\s+/g, ' ').trim().slice(0, 60); applyNarrow(true); }); }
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
    balance(kind);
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
    siblings: function (id) { var d = P.map[id]; return P.list.filter(function (x) { return x.kind === d.kind && x.cat === d.cat && (!narrowed() || x === d || matches(x)); }); },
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
  [].slice.call(section.querySelectorAll('.pv-goal-row')).forEach(fadeEdges);
  setKind(state.kind); applyNarrow(); buildArt();
  section.classList.add('is-ready');
})();
