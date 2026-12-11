/* ARQOLUME Workflows — gallery, filters, detail view and the animated flow diagrams.
   Every diagram is drawn from its workflow's own node graph (workflows-data.js): information leaves the trigger,
   travels each connection as a moving point, and lights the step it reaches. One written step = one stage.
   Only diagrams on screen run; reduced motion and the site's "Pause animations" show the finished state and
   leave the steps selectable by hand. Depends on site.js and workflows-data.js. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, D = window.ArqWorkflows;
  var browse = doc.querySelector('[data-wf-browse]'), view = doc.querySelector('[data-wf-detail]');
  if (!D || !browse || !view) return;
  var NS = 'http://www.w3.org/2000/svg', MOTION = window.ArqWorkflowMotion;
  var reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrowQ = window.matchMedia('(max-width: 759.98px)');
  function still() { return reduceQ.matches || root.classList.contains('motion-paused'); }
  function el(tag, cls, html) { var n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function svg(tag, attrs) { var n = doc.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); return n; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CAT = {}; D.cats.forEach(function (c) { CAT[c[0]] = c[1]; });
  var BY = {}; D.list.forEach(function (w) { BY[w.slug] = w; });
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ---- Diagram --------------------------------------------------------------------------------- */
  var ICON = {
    t: '<path d="M11 2 4 11h5l-1 7 7-9h-5z"/>',
    c: '<path d="M3 4h14v9H9l-4 4v-4H3z"/>',
    v: '<path d="M3 10h1M7 6v8M10 3v14M13 6v8M16 10h1"/>',
    a: '<path d="M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8z"/>',
    x: '<path d="M3 6h8M15 6h2M3 14h2M9 14h8"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="14" r="2"/>',
    d: '<path d="M4 5c0-2 12-2 12 0v10c0 2-12 2-12 0zM4 5c0 2 12 2 12 0M4 10c0 2 12 2 12 0"/>',
    f: '<path d="M5 2h7l4 4v12H5zM12 2v4h4"/>',
    q: '<path d="M10 2l8 8-8 8-8-8z"/>',
    h: '<circle cx="10" cy="6" r="3"/><path d="M4 18c0-4 3-6 6-6s6 2 6 6"/>',
    o: '<circle cx="10" cy="10" r="8"/><path d="M6 10l3 3 5-6"/>'
  };
  var KIND = { t: 'Trigger', c: 'Message', v: 'Voice', a: 'AI step', x: 'Action', d: 'Data', f: 'Document', q: 'Decision', h: 'Person', o: 'Outcome' };
  var uid = 0;

  /* diagram(host, workflow, { mini, vertical, onStage }) → { play, pause, goto, stage, stages, destroy } */
  function diagram(host, w, opts) {
    opts = opts || {};
    var mini = !!opts.mini, vert = !!opts.vertical && !mini, id = 'wfd' + (++uid);
    var G = mini ? { nw: 16, nh: 16, cw: 44, rh: 22, pad: 8, arc: 14 } : vert ? { nw: 128, nh: 54, cw: 94, rh: 136, pad: 12, arc: 30 } : { nw: 152, nh: 58, cw: 190, rh: 92, pad: 16, arc: 40 };
    var nodes = {}, minR = 0, maxR = 0, maxC = 0, sameRowBack = false;
    w.g.n.forEach(function (n) { nodes[n[0]] = { id: n[0], label: n[1], type: n[2], col: n[3], row: n[4] }; minR = Math.min(minR, n[4]); maxR = Math.max(maxR, n[4]); maxC = Math.max(maxC, n[3]); });
    var stages = w.g.f.map(function (st) { return st.map(function (e) { var p = e.split('>'); return { key: e, from: nodes[p[0]], to: nodes[p[1]] }; }); });
    stages.forEach(function (st) { st.forEach(function (e) { if (!e.from || !e.to) throw new Error('Workflow ' + w.n + ': unknown node in ' + e.key); if (e.to.col < e.from.col && e.to.row === e.from.row) sameRowBack = true; }); });
    // main axis = direction of flow (left→right, or top→bottom on narrow screens); cross axis = parallel branches
    var mainLen = G.pad * 2 + maxC * G.cw + (vert ? G.nh : G.nw);
    var crossLen = G.pad * 2 + (maxR - minR) * G.rh + (vert ? G.nw : G.nh) + (sameRowBack && maxR === 0 ? G.arc : 0);
    for (var k in nodes) {
      var n = nodes[k];
      n.m0 = G.pad + n.col * G.cw; n.m1 = n.m0 + (vert ? G.nh : G.nw);
      n.c0 = G.pad + (n.row - minR) * G.rh; n.c1 = n.c0 + (vert ? G.nw : G.nh);
      n.mc = (n.m0 + n.m1) / 2; n.cc = (n.c0 + n.c1) / 2;
    }
    function P(m, c) { return vert ? (c.toFixed(1) + ' ' + m.toFixed(1)) : (m.toFixed(1) + ' ' + c.toFixed(1)); }
    function pathOf(e) {
      var s = e.from, t = e.to;
      if (t.col > s.col) { var d = (t.m0 - s.m1) / 2; return 'M' + P(s.m1, s.cc) + ' C' + P(s.m1 + d, s.cc) + ' ' + P(t.m0 - d, t.cc) + ' ' + P(t.m0, t.cc); }
      if (t.col === s.col) return t.row > s.row ? 'M' + P(s.mc, s.c1) + ' L' + P(t.mc, t.c0) : 'M' + P(s.mc, s.c0) + ' L' + P(t.mc, t.c1);
      if (t.row === s.row) return 'M' + P(s.mc, s.c1) + ' C' + P(s.mc, s.c1 + G.arc) + ' ' + P(t.mc, t.c1 + G.arc) + ' ' + P(t.mc, t.c1);   // a return loop
      return s.row > t.row ? 'M' + P(s.m0, s.cc) + ' C' + P(t.mc, s.cc) + ' ' + P(t.mc, s.cc) + ' ' + P(t.mc, t.c1)
                           : 'M' + P(s.m0, s.cc) + ' C' + P(t.mc, s.cc) + ' ' + P(t.mc, s.cc) + ' ' + P(t.mc, t.c0);
    }
    var W = vert ? crossLen : mainLen, H = vert ? mainLen : crossLen;
    var s = svg('svg', { viewBox: '0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0), 'class': 'wf-svg' + (mini ? ' wf-svg--mini' : '') + (vert ? ' wf-svg--v' : ''), focusable: 'false' });
    s.style.setProperty('--wf-w', W.toFixed(0));
    if (mini) s.setAttribute('aria-hidden', 'true');
    else { s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Flow diagram of ' + w.name + ': ' + w.steps.join(' ')); }
    if (!mini) {
      var defs = svg('defs', {});
      defs.innerHTML = '<marker id="' + id + 'a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1l6 3-6 3" fill="none" stroke="context-stroke" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></marker>';
      s.appendChild(defs);
    }
    var edges = {}, gE = svg('g', { 'class': 'wf-edges' }), gD = svg('g', { 'class': 'wf-dots' }), gN = svg('g', { 'class': 'wf-nodes' });
    stages.forEach(function (st) {
      st.forEach(function (e) {
        if (edges[e.key]) return;
        var d = pathOf(e), p = svg('path', { d: d, 'class': 'wf-edge', pathLength: '1', fill: 'none' });
        if (!mini) p.setAttribute('marker-end', 'url(#' + id + 'a)');
        if (e.to.col < e.from.col) p.classList.add('is-back');
        var dot = svg('circle', { r: mini ? 2.2 : 4.5, 'class': 'wf-dot' });
        dot.style.offsetPath = 'path("' + d + '")';
        gE.appendChild(p); gD.appendChild(dot);
        edges[e.key] = { path: p, dot: dot, to: e.to, from: e.from };
      });
    });
    for (var key in nodes) {
      var nd = nodes[key], x = vert ? nd.c0 : nd.m0, y = vert ? nd.m0 : nd.c0, nw = G.nw, nh = vert ? G.nh : G.nh;
      var g = svg('g', { 'class': 'wf-node wf-node--' + nd.type, transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' });
      if (mini) {
        g.appendChild(nd.type === 'q' ? svg('path', { d: 'M8 0l8 8-8 8-8-8z', 'class': 'wf-box' }) : svg(nd.type === 'o' || nd.type === 't' ? 'circle' : 'rect', nd.type === 'o' || nd.type === 't' ? { cx: 8, cy: 8, r: 7, 'class': 'wf-box' } : { x: 1, y: 2, width: 14, height: 12, rx: 3, 'class': 'wf-box' }));
      } else {
        g.appendChild(svg('rect', { x: 0, y: 0, width: nw, height: nh, rx: 13, 'class': 'wf-box' }));
        // narrow screens: the icon shrinks into the corner so the label can be larger
        var ic = svg('g', { 'class': 'wf-ico', transform: vert ? 'translate(' + (nw - 19) + ' 5) scale(.62)' : 'translate(11 ' + ((nh - 20) / 2) + ')' }); ic.innerHTML = ICON[nd.type] || ICON.x; g.appendChild(ic);
        var lx = vert ? 10 : 40, lines = nd.label.split('|'), tx = svg('text', { x: lx, y: nh / 2 - (lines.length - 1) * 8 + (vert ? 2 : 0), 'class': 'wf-label' });
        lines.forEach(function (ln, i) { var ts = svg('tspan', { x: lx, dy: i ? 16 : 0 }); ts.textContent = ln; tx.appendChild(ts); });
        g.appendChild(tx);
        var tt = svg('title', {}); tt.textContent = KIND[nd.type] + ': ' + nd.label.replace('|', ' '); g.appendChild(tt);
      }
      nd.el = g; gN.appendChild(g);
    }
    s.appendChild(gE); s.appendChild(gD); s.appendChild(gN);
    host.textContent = ''; host.appendChild(s);

    var cur = -1, timer = 0, playing = false, dead = false;
    var STEP = mini ? 1100 : 1500, HOLD = mini ? 1800 : 2600;
    var starts = {}; stages[0].forEach(function (e) { starts[e.from.id] = 1; });
    w.g.n.forEach(function (n) { var hasIn = stages.some(function (st) { return st.some(function (e) { return e.to.id === n[0] && e.to.col > e.from.col; }); }); if (!hasIn && n[3] === 0) starts[n[0]] = 1; });
    /* Show the diagram as it stands after stage i (−1 = only the trigger). With animate, stage i's connections are travelled. */
    function apply(i, animate) {
      cur = i;
      var litN = {}, litE = {}, k2;
      for (k2 in starts) litN[k2] = 1;
      for (var a = 0; a <= i; a++) stages[a].forEach(function (e) { litE[e.key] = 1; litN[e.from.id] = 1; litN[e.to.id] = 1; });
      var now = {}; if (i >= 0) stages[i].forEach(function (e) { now[e.key] = 1; });
      for (k2 in edges) {
        var ed = edges[k2];
        ed.path.classList.toggle('is-lit', !!litE[k2]);
        ed.path.classList.remove('is-run'); ed.dot.classList.remove('is-run');
        if (animate && now[k2]) { void ed.path.getBoundingClientRect(); ed.path.classList.add('is-run'); ed.dot.classList.add('is-run'); }
      }
      for (k2 in nodes) {
        var arriving = i >= 0 && stages[i].some(function (e) { return e.to.id === k2; });
        nodes[k2].el.classList.toggle('is-lit', !!litN[k2]);
        nodes[k2].el.classList.toggle('is-now', arriving);
        nodes[k2].el.classList.toggle('is-arriving', arriving && !!animate);
      }
      if (opts.onStage) opts.onStage(i);
    }
    var winding = false;
    function tick() {
      if (dead || !playing) return;
      if (cur >= stages.length - 1) { if (winding) { winding = false; playing = false; timer = 0; return; } apply(-1, false); timer = setTimeout(tick, 700); return; }
      if (opts.hold && cur >= 0 && opts.hold(cur)) { timer = 0; return; }      // waiting for a person: nothing travels until release()
      apply(cur + 1, true);
      timer = setTimeout(tick, cur >= stages.length - 1 ? HOLD : STEP);
    }
    var ctl = {
      stages: stages.length,
      stage: function () { return cur; },
      playing: function () { return playing; },
      play: function () { if (dead) return; winding = false; if (playing) return; if (still()) { apply(stages.length - 1, false); return; } playing = true; clearTimeout(timer); timer = setTimeout(tick, cur < 0 ? 350 : STEP); },
      pause: function () { playing = false; winding = false; clearTimeout(timer); timer = 0; },
      wind: function () { if (!playing) return; if (cur < 0) { ctl.finish(); return; } winding = true; },      // run to the last stage, then stay there
      goto: function (i) { ctl.pause(); apply(Math.max(-1, Math.min(stages.length - 1, i)), !still()); },
      finish: function () { ctl.pause(); apply(stages.length - 1, false); },
      release: function () { if (dead || cur >= stages.length - 1) return; clearTimeout(timer); apply(cur + 1, !still()); timer = playing ? setTimeout(tick, cur >= stages.length - 1 ? HOLD : STEP) : 0; },
      destroy: function () { dead = true; ctl.pause(); host.textContent = ''; }
    };
    apply(still() ? stages.length - 1 : -1, false);
    return ctl;
  }

  /* ---- Gallery --------------------------------------------------------------------------------- */
  var state = { filter: 'all' };
  try { var sv = JSON.parse(sessionStorage.getItem('arq-workflows') || 'null'); if (sv && (sv.filter === 'all' || CAT[sv.filter])) state.filter = sv.filter; } catch (e) {}
  function persist() { try { sessionStorage.setItem('arq-workflows', JSON.stringify(state)); } catch (e) {} }
  var filtersEl = browse.querySelector('[data-wf-filters]'), countEl = browse.querySelector('[data-wf-count]'), grid = browse.querySelector('[data-wf-grid]');
  var cards = {}, HOVER_WAIT = 90, opener = null;      // opener: the control that opened the detail view, so Back can return focus to it

  [['all', 'All workflows']].concat(D.cats).forEach(function (c) {
    var n = c[0] === 'all' ? D.list.length : D.list.filter(function (w) { return w.cat === c[0]; }).length;
    if (!n) return;
    var b = el('button', 'wf-filter', esc(c[1]) + ' <i>' + n + '</i>'); b.type = 'button'; b.setAttribute('data-filter', c[0]);
    b.setAttribute('aria-label', c[1] + ', ' + n + (n === 1 ? ' workflow' : ' workflows'));
    b.addEventListener('click', function () { setFilter(c[0]); });
    filtersEl.appendChild(b);
  });
  /* Narrow screens: the chips scroll sideways; the row fades at whichever edge has more to see. */
  function fadeEdges() {
    var max = filtersEl.scrollWidth - filtersEl.clientWidth, x = filtersEl.scrollLeft;
    filtersEl.style.setProperty('--wf-fl', x > 4 ? '44px' : '0px'); filtersEl.style.setProperty('--wf-fr', x < max - 4 ? '44px' : '0px');
  }
  var fadeQ = 0;      // measured in the next frame, so no layout is forced while the page is still being built
  function fadeSoon() { if (!fadeQ) fadeQ = requestAnimationFrame(function () { fadeQ = 0; fadeEdges(); }); }
  filtersEl.addEventListener('scroll', fadeSoon, { passive: true }); window.addEventListener('resize', fadeSoon); fadeSoon();
  D.list.forEach(function (w) {
    var card = el('article', 'wf-card'); card.setAttribute('data-slug', w.slug); card.setAttribute('data-cat', w.cat);
    var b = el('a', 'wf-open',
      '<span class="wf-poster"><img src="../assets/img/workflows/' + pad2(w.n) + '.svg" width="840" height="480" alt="" loading="lazy" decoding="async"></span>' +
      '<span class="wf-mini" data-mini></span>' +
      '<span class="wf-meta"><span class="wf-num">' + pad2(w.n) + ' <i>' + esc(CAT[w.cat]) + '</i></span><b class="wf-task">' + esc(w.task) + '</b><span class="wf-sub"><i>Workflow design</i> <span class="wf-name">' + esc(w.name) + '</span></span>' +
      '<span class="wf-io"><span><i>Starts with</i>' + esc(w.trigger) + '</span><span><i>Ends with</i>' + esc(w.outcome) + '</span></span>' +
      '<span class="wf-cue">Watch it run <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></span>');
    b.href = '#workflow=' + w.slug;
    b.setAttribute('aria-label', 'Workflow ' + w.n + ': ' + w.task + '. Design name: ' + w.name + '. ' + CAT[w.cat] + '. Open details');
    b.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); opener = b; open(w.slug, { push: true }); });
    card.appendChild(b); grid.appendChild(card);
    var c = cards[w.slug] = { card: card, btn: b, host: b.querySelector('[data-mini]'), poster: b.querySelector('.wf-poster'), ctl: null, art: null, w: w, seen: false,
      on: false, hover: false, focus: false, spot: false, near: false, hv: 0 };
    /* Mouse or pen over the card (the article, which does not move when the link lifts). A short wait keeps a
       cursor that is only passing through from setting off every card it crosses. */
    card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; clearTimeout(c.hv); c.hv = setTimeout(function () { c.hv = 0; unspot(c); c.hover = true; sync(c); }, HOVER_WAIT); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; clearTimeout(c.hv); c.hv = 0; if (c.hover) { c.hover = false; sync(c, true); } });
    b.addEventListener('focus', function () { var kb = true; try { kb = b.matches(':focus-visible'); } catch (er) {} if (kb) { unspot(c); c.focus = true; sync(c); } });
    b.addEventListener('blur', function () { if (c.focus) { c.focus = false; sync(c, true); } });
  });
  /* ---- When a card plays ------------------------------------------------------------------------
     A card on screen is IDLE: the illustration is the drawn artwork with only its dashed rail drifting, and the
     small diagram shows the finished flow. It plays its full sequence while something asks for it:
       hover  a mouse or pen is over the card
       focus  the card has keyboard focus
       spot   pointer devices only: with nothing hovered, one card on screen at a time plays once, in turn
       near   touch devices: the card (or row of cards) nearest the middle of the screen
     When nothing asks any more, the sequence in progress runs to its end and the card goes idle again.
     Cards off screen, behind the expanded view, filtered out, or in a hidden tab run nothing at all. */
  var fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var LOOP_MS = MOTION ? MOTION.LOOP : 6000;
  function wanted(c) { return c.hover || c.focus || c.spot || c.near; }
  function sync(c, stopNow) {
    var live = c.seen && !c.card.hidden && !browse.hidden && !doc.hidden;
    if (!live) { c.on = false; if (c.ctl) c.ctl.finish(); if (c.art) c.art.rest(); return; }
    if (!c.ctl) { c.ctl = diagram(c.host, c.w, { mini: true }); c.ctl.finish(); }
    if (still()) { c.on = false; c.ctl.finish(); if (c.art) c.art.rest(); return; }      // motion off: the still artwork and the finished flow
    if (!c.art && MOTION) { c.art = MOTION.mount(c.poster, c.w.n); if (c.art) c.poster.classList.add('is-live'); }
    if (wanted(c)) {
      if (c.on) return;                                  // already playing for another reason: never restarted
      c.on = true;
      if (!c.ctl.playing()) c.ctl.goto(-1);
      c.ctl.play(); if (c.art) c.art.start();
    } else if (c.on) {
      c.on = false;
      if (stopNow) { c.ctl.finish(); if (c.art) c.art.idle(); }      // the pointer left or focus moved on: the card stops at once and shows its finished flow
      else { c.ctl.wind(); if (c.art) c.art.wind(); }              // a quiet demonstration that nobody asked for ends with its own run
    }
    else if (c.art && (c.art.state() === 'rest' || c.art.state() === 'pause')) c.art.idle();
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      var c = cards[e.target.getAttribute('data-slug')]; if (!c) return;
      c.seen = e.isIntersecting; sync(c);
    });
    nearSoon();
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.2 }) : null;
  for (var sl in cards) { if (io) io.observe(cards[sl].card); else { cards[sl].ctl = diagram(cards[sl].host, cards[sl].w, { mini: true }); cards[sl].ctl.finish(); } }

  /* Pointer devices, only if switched on with ui.ambient(true): a quiet demonstration. Every few seconds, if the visitor is not pointing at or focused on
     a card, the next card on screen plays its sequence once. One timer for the whole page. */
  var spotT = 0, spotOff = 0, spotAt = -1, spotC = null, ambient = false;      // off by default: on a mouse device a card plays only when the pointer (or the keyboard) is on it
  function unspot(except) { clearTimeout(spotOff); spotOff = 0; if (spotC) { var c = spotC; spotC = null; c.spot = false; if (c !== except) sync(c); } }
  function spotTick() {
    spotT = 0;
    if (!ambient || !fineQ.matches || still() || doc.hidden || browse.hidden) return;
    var list = D.list, busy = false, i, c;
    for (i = 0; i < list.length; i++) { c = cards[list[i].slug]; if (c.hover || c.focus || c.hv) busy = true; }
    if (!busy) for (i = 1; i <= list.length; i++) {
      c = cards[list[(spotAt + i) % list.length].slug];
      if (c.seen && !c.card.hidden) { spotAt = (spotAt + i) % list.length; spotC = c; c.spot = true; sync(c); spotOff = setTimeout(unspot, LOOP_MS * .55); break; }      // asked to stop mid-way, so it ends with this one run
    }
    spotT = setTimeout(spotTick, LOOP_MS + 1600);
  }
  function spotPlan() { clearTimeout(spotT); spotT = 0; if (ambient && fineQ.matches && !still() && !doc.hidden && !browse.hidden) spotT = setTimeout(spotTick, 1200); else unspot(); }

  /* Touch devices: the card nearest the middle of the screen plays (a whole row where cards sit side by side);
     its neighbours stay idle. Worked out at most every 150 ms while scrolling. */
  var nearT = 0;
  function nearNow() {
    nearT = 0;
    var pick = [], k, c, r, vh = window.innerHeight, vw = window.innerWidth;
    if (!fineQ.matches && !still() && !doc.hidden && !browse.hidden) {
      for (k in cards) {
        c = cards[k]; if (!c.seen || c.card.hidden) continue;
        r = c.card.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || !r.height) continue;
        // "mostly in view": at least 60% of the card's height is on screen (a card taller than the screen counts when it fills 60% of it)
        if ((Math.min(r.bottom, vh) - Math.max(r.top, 0)) < Math.min(r.height, vh) * 0.6) continue;
        pick.push([Math.abs((r.top + r.bottom) / 2 - vh / 2) - (c.near ? 40 : 0), r.left, c]);      // the one already playing keeps a small advantage, so it does not flip back and forth
      }
      pick.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      pick = pick.slice(0, vw < 700 ? 1 : 2).map(function (p) { return p[2]; });      // one card on a phone, never more than two
    }
    for (k in cards) { c = cards[k]; var n = pick.indexOf(c) > -1; if (c.near !== n) { c.near = n; sync(c); } }
  }
  function nearSoon() { if (fineQ.matches || nearT) return; nearT = setTimeout(nearNow, 150); }
  window.addEventListener('scroll', nearSoon, { passive: true });
  window.addEventListener('resize', nearSoon);
  /* Anything that changes which cards may run: the expanded view opening or closing, a filter, the motion
     setting, the tab being hidden or shown, a mouse being plugged into a tablet. */
  function galleryChanged() { for (var k in cards) sync(cards[k]); clearTimeout(nearT); nearNow(); spotPlan(); }
  if (fineQ.addEventListener) fineQ.addEventListener('change', galleryChanged);
  spotPlan();
  function visible() { return D.list.filter(function (w) { return state.filter === 'all' || w.cat === state.filter; }); }
  /* Phones: the first 8 cards of the current filter, then a button that shows the rest. Filtering starts over at 8. */
  var phoneQ = window.matchMedia('(max-width: 1099.98px)'), PAGE = 8, expanded = false;
  var more = el('div', 'wf-more', '<button class="btn" type="button" data-wf-more></button>'), moreBtn = more.firstChild;
  more.hidden = true; grid.parentNode.insertBefore(more, grid.nextSibling);
  function limit() { return phoneQ.matches && !expanded ? PAGE : Infinity; }
  function applyFilter() {
    [].slice.call(filtersEl.children).forEach(function (b) { var on = b.getAttribute('data-filter') === state.filter; b.setAttribute('aria-pressed', String(on)); if (on && state.filter !== 'all' && filtersEl.scrollWidth > filtersEl.clientWidth) filtersEl.scrollLeft = Math.max(0, b.offsetLeft - (filtersEl.clientWidth - b.offsetWidth) / 2); });
    fadeSoon();
    var flipEls = window.ArqFlip && !browse.hidden ? Object.keys(cards).map(function (k) { return cards[k].card; }) : null, flipWas = flipEls && window.ArqFlip.snap(flipEls);
    var lim = limit(), n = 0, shown = 0, firstNew = null;
    D.list.forEach(function (w) {
      var c2 = cards[w.slug], inF = state.filter === 'all' || w.cat === state.filter, on = inF && n < lim;
      if (inF) n++;
      if (on) shown++;
      c2.card.hidden = !on;
    });
    var kindWord = state.filter === 'all' ? '' : CAT[state.filter] + ' ';
    countEl.textContent = shown === n ? (state.filter === 'all' ? 'Showing all ' + n + ' workflows' : 'Showing ' + n + ' ' + kindWord + (n === 1 ? 'workflow' : 'workflows')) : 'Showing ' + shown + ' of ' + n + ' ' + kindWord + 'workflows';
    more.hidden = shown >= n; moreBtn.textContent = 'Show all ' + n + ' ' + kindWord + 'workflows';
    if (flipEls) window.ArqFlip.play(flipEls, flipWas);
  }
  function setFilter(f) { state.filter = f; expanded = false; persist(); applyFilter(); galleryChanged(); }
  moreBtn.addEventListener('click', function () {
    var before = Object.keys(cards).filter(function (k) { return !cards[k].card.hidden; });
    expanded = true; applyFilter(); galleryChanged();
    var first = D.list.filter(function (w) { return before.indexOf(w.slug) === -1 && !cards[w.slug].card.hidden; })[0];
    if (first) cards[first.slug].btn.focus();      // the button has gone: focus moves to the first card that just appeared
  });
  if (phoneQ.addEventListener) phoneQ.addEventListener('change', function () { applyFilter(); galleryChanged(); });
  /* make sure one card is on screen (a filter or a page of 8 may be hiding it), e.g. when Back returns to it */
  function reveal(c) {
    if (!c.card.hidden) return;
    if (state.filter !== 'all' && c.w.cat !== state.filter) { state.filter = c.w.cat; persist(); }
    if (visible().indexOf(c.w) >= limit()) expanded = true;
    applyFilter(); galleryChanged();
  }

  /* ---- At a glance: every figure is counted from the data ------------------------------------------ */
  (function () {
    var f = { designs: D.list.length, human: D.list.filter(function (w) { return w.human.length; }).length, cats: D.cats.length };
    [].slice.call(browse.querySelectorAll('[data-wf-fact]')).forEach(function (n) { var v = f[n.getAttribute('data-wf-fact')]; if (v != null) n.textContent = String(v); });
  })();

  /* ---- Featured workflow: the Approval gate as a four-stage run ----------------------------------------
     Draft created, AI review, Human approval, Sent. A violet signal travels the rail from stage to stage, waits
     at Human approval (glow and an "Approve" chip, 1.2 s), then reaches Sent. It starts when the strip scrolls
     into view, runs once, and stays on its finished state; Replay runs it again. Reduced motion or the site's
     pause control: all four stages shown complete and still. Positions are measured, so it fits any width. */
  var flow = (function () {
    var box = browse.querySelector('[data-wf-flow]'); if (!box) return null;
    var track = box.querySelector('.wf-flow-track'), stages = [].slice.call(box.querySelectorAll('.wf-rs')), dot = box.querySelector('.wf-signal'),
      rail = box.querySelector('.wf-rail'), fill = box.querySelector('.wf-rail-fill'), chip = box.querySelector('[data-wf-chip]'),
      status = box.querySelector('[data-wf-flow-status]'), replay = box.querySelector('[data-wf-flow-replay]');
    var TRAVEL = 700, HOLD = 1200, timers = [], ran = false, vertical = false, pts = [], last = stages.length - 1;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function say(t) { if (status) status.textContent = t; }
    function state(v) { box.setAttribute('data-state', v); }
    /* done = how many stages are complete (the first ones); now = the stage the signal is on; wait = the stage holding for a person */
    function set(done, now, wait) { stages.forEach(function (li, k) { li.classList.toggle('is-done', k < done); li.classList.toggle('is-now', k === now); li.classList.toggle('is-waiting', k === wait); }); chip.classList.toggle('is-waiting', wait > -1); }
    function measure() {
      var t = track.getBoundingClientRect(); if (!t.width) return false;
      pts = stages.map(function (li) { var r = li.querySelector('.wf-rs-node').getBoundingClientRect(); return { x: r.left + r.width / 2 - t.left, y: r.top + r.height / 2 - t.top }; });
      vertical = Math.abs(pts[0].x - pts[last].x) < 2;
      rail.classList.toggle('is-v', vertical);
      rail.style.left = pts[0].x + 'px'; rail.style.top = pts[0].y + 'px';
      rail.style.width = vertical ? '' : (pts[last].x - pts[0].x) + 'px'; rail.style.height = vertical ? (pts[last].y - pts[0].y) + 'px' : '';
      return true;
    }
    function put(i, ms) {                 // signal and rail fill at stage i, getting there in ms
      if (!pts.length) return;
      var p = pts[i], a = pts[0], z = pts[last], f = vertical ? (p.y - a.y) / (z.y - a.y) : (p.x - a.x) / (z.x - a.x);
      dot.style.transitionDuration = fill.style.transitionDuration = (ms || 0) + 'ms';
      dot.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-50%)';
      fill.style.transform = (vertical ? 'scaleY(' : 'scaleX(') + f.toFixed(4) + ')';
    }
    function finished() { clear(); state('done'); measure(); set(stages.length, -1, -1); put(last, 0); dot.classList.remove('is-on'); chip.textContent = 'Approved'; }
    function run() {
      if (still()) { finished(); return; }
      clear(); ran = true; measure(); state('running');
      dot.classList.remove('is-on'); chip.textContent = 'Approve'; set(0, -1, -1); put(0, 0); void dot.offsetWidth;
      var t = 250; say('Draft created.');
      later(function () { set(0, 0, -1); dot.classList.add('is-on'); }, t); t += 500;
      later(function () { set(1, -1, -1); put(1, TRAVEL); }, t); t += TRAVEL;
      later(function () { set(1, 1, -1); say('AI review.'); }, t); t += 500;
      later(function () { set(2, -1, -1); put(2, TRAVEL); }, t); t += TRAVEL;
      later(function () { set(2, -1, 2); say('Waiting for a person to approve.'); }, t); t += HOLD;
      later(function () { chip.textContent = 'Approved'; set(3, -1, -1); put(3, TRAVEL); }, t); t += TRAVEL;
      later(function () { set(3, 3, -1); }, t); t += 450;
      later(function () { set(4, -1, -1); state('done'); dot.classList.remove('is-on'); say('Approved and sent.'); }, t);
    }
    function sync() {
      var off = still(); replay.hidden = off;
      if (off) finished(); else if (box.getAttribute('data-state') === 'done') { measure(); put(last, 0); }
    }
    replay.addEventListener('click', function () { if (!still()) run(); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (!measure()) return; var st = box.getAttribute('data-state'); if (st === 'done') put(last, 0); else if (st === 'idle') put(0, 0); }).observe(track);
    state('idle'); replay.hidden = still();
    if (still()) finished();
    else if ('IntersectionObserver' in window) {
      replay.hidden = false; set(0, -1, -1);      // the rail and signal are placed by the ResizeObserver below, once the page has its first layout
      var io2 = new IntersectionObserver(function (en) { if (en[0].isIntersecting && !ran && !browse.hidden) { io2.disconnect(); run(); } }, { threshold: 0.3 });
      io2.observe(box);
    } else finished();
    return { sync: sync, state: function () { return box.getAttribute('data-state'); } };
  })();

  /* ---- Detail view ----------------------------------------------------------------------------- */
  var cur = null, big = null, art = null, left = null, pageTitle = doc.title;
  var artHost = view.querySelector('[data-wf="art"]'), artImg = view.querySelector('[data-wf="artimg"]');
  var T = function (key) { return view.querySelector('[data-wf="' + key + '"]'); };
  var stepsEl = T('steps'), stageHost = T('diagram'), playBtn = T('play'), enquire = T('enquire');
  /* One control for both moving pictures of a workflow: its illustration and its flow diagram. */
  /* One control for both moving pictures of a workflow: its illustration and its flow diagram.
     Each runs only when the visitor has not paused it, motion is allowed, the tab is visible and it is on screen. */
  var userPaused = false;
  /* Progress and the human gate. The Approval gate design stops twice at its "Human approval" step: the run
     waits there, in every motion setting, until the visitor gives the answer that step expects. */
  var GATES = { 'approval-gate': { 1: ['The draft is held at the gate. Nothing has been sent.', 'Send back with a note'], 4: ['The revised draft is back at the gate.', 'Approve and send'] } };
  var prog = el('div', 'wf-prog', '<span class="wf-prog-bar"><i></i></span><span class="wf-prog-t"></span>');
  prog.setAttribute('role', 'progressbar'); prog.setAttribute('aria-label', 'Progress through the steps'); prog.setAttribute('aria-valuemin', '0');
  var gateEl = el('div', 'wf-gate', '<p><b>Human approval</b> <span class="wf-gate-t" aria-live="polite"></span></p><button class="btn btn--small btn--primary" type="button"></button>');
  gateEl.setAttribute('role', 'group'); gateEl.setAttribute('aria-label', 'Human approval'); gateEl.hidden = true;
  stageHost.parentNode.insertBefore(prog, stageHost); stageHost.parentNode.insertBefore(gateEl, stageHost);
  var gateBtn = gateEl.querySelector('button'), gateT = gateEl.querySelector('.wf-gate-t');
  function gates() { return cur && GATES[cur.slug] || null; }
  function holdAt(stage) { var g = gates(); return !!(g && g[stage]); }
  function showGate(stage) {
    var g = gates(); gateEl.hidden = !g; if (!g) return;
    var w8 = g[stage];
    gateEl.classList.toggle('is-waiting', !!w8); gateBtn.disabled = !w8;
    gateEl.querySelector('b').textContent = w8 ? 'Waiting for a person' : stage >= cur.g.f.length - 1 ? 'Approved by a person' : 'Human approval';
    gateT.textContent = w8 ? w8[0] : stage >= cur.g.f.length - 1 ? 'Approved. The email has been sent.' : 'The run will stop at Human approval and wait for you.';
    gateBtn.textContent = w8 ? w8[1] : stage >= 4 ? 'Approve and send' : 'Send back with a note';
  }
  gateBtn.addEventListener('click', function () { if (big && holdAt(big.stage())) { big.release(); if (!gateBtn.disabled) return; try { playBtn.focus({ preventScroll: true }); } catch (e) {} } });
  function refresh() {
    var off = still(), go = !userPaused && !off && !doc.hidden && !view.hidden;
    if (big) { if (off) big.pause(); else if (go && onScreen) big.play(); else big.pause(); }      // motion off: it stays on whichever stage is showing (the finished flow, or a step chosen by hand)
    if (art) { if (off) art.rest(); else if (go && artSeen) art.play(); else art.pause(); }
    playBtn.setAttribute('aria-pressed', String(userPaused || off));
    playBtn.querySelector('.t').textContent = off ? 'Next step' : userPaused ? 'Play animation' : 'Pause animation';
  }
  function setPlayLabel() { refresh(); }
  /* A design whose first written step is the trigger itself has one more step than it has stages: that step
     belongs to the moment before anything travels (stage −1). */
  function lead() { return cur ? cur.steps.length - cur.g.f.length : 0; }
  function markStep(stage) {
    var i = stage + lead();
    [].slice.call(stepsEl.children).forEach(function (li, k) {
      li.classList.toggle('is-done', k < i); li.classList.toggle('is-now', k === i);
      var b = li.firstElementChild; if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    var total = cur ? cur.steps.length : 0, at = Math.max(0, Math.min(total, i + 1));
    prog.setAttribute('aria-valuemax', String(total)); prog.setAttribute('aria-valuenow', String(at)); prog.setAttribute('aria-valuetext', 'Step ' + at + ' of ' + total);
    prog.querySelector('i').style.transform = 'scaleX(' + (total ? at / total : 0).toFixed(4) + ')'; prog.querySelector('.wf-prog-t').textContent = 'Step ' + at + ' of ' + total;
    showGate(stage);
  }
  function mountBig(keepStage) {
    var at = big ? big.stage() : -1;
    if (big) big.destroy();
    big = diagram(stageHost, cur, { vertical: narrowQ.matches, onStage: markStep, hold: holdAt });
    stageHost.classList.toggle('is-vertical', narrowQ.matches);
    if (keepStage && at >= 0) big.goto(at);
    refresh();
  }
  function fill() {
    var w = cur, list = visible(), i = list.indexOf(w);
    if (i === -1) { list = D.list; i = list.indexOf(w); }
    T('num').textContent = pad2(w.n) + ' / ' + D.list.length; T('cat').textContent = CAT[w.cat];
    T('task').textContent = w.task; T('name').textContent = w.name; T('sub').textContent = w.sub; T('desc').textContent = w.desc;
    T('human').textContent = w.human.length ? 'Yes. A person steps in at: ' + w.human.join(', ') + '.' : 'None in this design. We add an approval step wherever your process needs a person to decide.';
    T('benefit').textContent = w.benefit;
    T('problem').textContent = w.problem; T('trigger').textContent = w.trigger; T('outcome').textContent = w.outcome;
    T('tools').textContent = w.tools.length ? w.tools.join(' · ') : 'Not fixed by this design. We choose the platforms with you, around the tools you already use.';
    T('pos').textContent = (i + 1) + ' of ' + list.length;
    var ref = T('ref'); ref.textContent = '';
    ref.appendChild(doc.createTextNode('Pattern reference: '));
    if (w.gone) ref.appendChild(doc.createTextNode(w.ref + ' — a public n8n template by a third party that is no longer published. ARQOLUME builds its own implementation for each client.'));
    else {
      var a = doc.createElement('a'); a.href = w.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = w.ref + ' ↗';
      ref.appendChild(a); ref.appendChild(doc.createTextNode(' — a public n8n template by a third party, linked for context. ARQOLUME builds its own implementation for each client.'));
    }
    stepsEl.textContent = '';
    w.steps.forEach(function (st, k) {
      var li = el('li'), b = el('button', 'wf-step', '<i>' + (k + 1) + '</i><span>' + esc(st) + '</span>'); b.type = 'button';
      b.setAttribute('aria-label', 'Step ' + (k + 1) + ' of ' + w.steps.length + ': ' + st);
      b.addEventListener('click', function () { userPaused = true; refresh(); big.goto(k - lead()); });
      li.appendChild(b); stepsEl.appendChild(li);
    });
    enquire.href = '../index.html?workflow=' + encodeURIComponent(w.name) + '&wfid=' + w.n + '&wfcat=' + encodeURIComponent(CAT[w.cat]) + '#enquiry';
    enquire.setAttribute('aria-label', 'Build this workflow: ' + w.name);
    var cta2 = view.querySelector('[data-wf-cta]'); if (cta2) { cta2.setAttribute('href', enquire.getAttribute('href')); cta2.setAttribute('aria-label', enquire.getAttribute('aria-label')); }
    doc.title = w.name + ' — ' + CAT[w.cat] + ' workflow | ARQOLUME';
    // the full illustration, with its input / transformation / result captions
    if (art) { art.destroy(); art = null; }
    artHost.classList.remove('is-live');
    artImg.src = '../assets/img/workflows/' + pad2(w.n) + '.svg';
    artImg.alt = w.name + ': illustration. Input: ' + w.trigger + ' Result: ' + w.outcome;
    if (MOTION && !still()) { art = MOTION.mount(artHost, w.n); if (art) artHost.classList.add('is-live'); }
  }
  function open(slug, o) {
    o = o || {};
    var w = BY[slug]; if (!w) return false;
    if (cur === w && !view.hidden) return true;
    if (view.hidden) { left = { y: window.pageYOffset, known: !o.direct, opener: opener }; opener = null; }
    cur = w; userPaused = false;
    browse.hidden = true; view.hidden = false; galleryChanged();
    fill(); mountBig(false);
    if (o.push) { try { history.pushState({ wf: slug }, '', '#workflow=' + slug); } catch (e) {} }
    if (o.top !== false) window.scrollTo(0, 0);
    if (o.focus !== false) doc.getElementById('wf-name').focus({ preventScroll: true });
    return true;
  }
  function close(o) {
    o = o || {};
    if (view.hidden) return;
    var slug = cur ? cur.slug : null;
    if (big) { big.destroy(); big = null; }
    if (art) { art.destroy(); art = null; artHost.classList.remove('is-live'); }
    cur = null; view.hidden = true; browse.hidden = false; doc.title = pageTitle;
    if (o.push) { try { history.pushState(null, '', '#workflows'); } catch (e) {} }
    var c = slug && cards[slug], op = left && left.opener;
    if (c) reveal(c);
    var place = function () {
      if (left && left.known) window.scrollTo(0, left.y);
      var tg = op && op.isConnected && !op.closest('[hidden]') ? op : c && c.btn;      // Back returns to whatever opened the view: the card, or "See it run"
      if (tg) { var r = tg.getBoundingClientRect(); if (!left || !left.known || r.top < 90 || r.bottom > window.innerHeight - 10) tg.scrollIntoView({ block: 'center' }); tg.focus({ preventScroll: true }); }
      galleryChanged();
    };
    place(); requestAnimationFrame(place);
  }
  function step(d) { var list = visible(); if (list.indexOf(cur) === -1) list = D.list; var i = list.indexOf(cur); open(list[(i + d + list.length) % list.length].slug, { push: true, top: false, focus: false }); }
  var featOpen = browse.querySelector('[data-wf-feature-open]');
  if (featOpen) featOpen.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); opener = featOpen; open('approval-gate', { push: true }); });
  T('back').addEventListener('click', function () { close({ push: true }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !view.hidden && !e.defaultPrevented && !(e.target.closest && e.target.closest('input, textarea, select, [role="dialog"]'))) { e.preventDefault(); close({ push: true }); } });   // Escape leaves the detail view, like Back
  T('prev').addEventListener('click', function () { step(-1); });
  T('next').addEventListener('click', function () { step(1); });
  playBtn.addEventListener('click', function () {
    if (!big) return;
    if (still()) { big.goto(big.stage() >= big.stages - 1 ? -1 : big.stage() + 1); return; }      // motion is off: the button steps through the stages by hand
    userPaused = !userPaused;
    if (!userPaused && big.stage() >= big.stages - 1) big.goto(-1);
    refresh();
  });
  T('replay').addEventListener('click', function () { if (!big) return; big.goto(-1); if (art) art.time(0); userPaused = false; refresh(); });      // both pictures from the top

  /* ---- Staying in step with the page --------------------------------------------------------------- */
  var onScreen = true, artSeen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { artSeen = en[0].isIntersecting; refresh(); }).observe(artHost);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; refresh(); }).observe(stageHost);
  function motionChanged() {
    var p = still();
    galleryChanged(); if (flow) flow.sync();
    if (p && big) big.finish();
    if (!p && cur && !art && MOTION) { art = MOTION.mount(artHost, cur.n); if (art) artHost.classList.add('is-live'); }
    refresh();
  }
  if (window.ArqMotion) window.ArqMotion.on(motionChanged);
  if (reduceQ.addEventListener) reduceQ.addEventListener('change', motionChanged);
  doc.addEventListener('visibilitychange', function () {
    galleryChanged();
    refresh();
  });
  var onNarrow = function () { if (cur) mountBig(true); };
  if (narrowQ.addEventListener) narrowQ.addEventListener('change', onNarrow); else narrowQ.addListener(onNarrow);

  /* Address: #workflow=<slug> per design, so links, refresh, Back and Forward all work. */
  function slugFromHash() { var m = /^#workflow=([\w-]+)/.exec(location.hash); return m && BY[m[1]] ? m[1] : null; }
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.addEventListener('popstate', function () { var s8 = slugFromHash(); if (s8) open(s8, { top: view.hidden }); else close(); });
  applyFilter();
  browse.classList.add('is-ready');
  var first = slugFromHash();
  if (first) open(first, { direct: true, focus: false });
  window.ArqWorkflows.ui = { flow: flow, open: function (s9) { return open(s9, { push: true }); }, close: function () { close({ push: true }); }, current: function () { return cur ? cur.slug : null; }, diagram: function () { return big; }, art: function () { return art; }, cards: cards, pointer: function () { return fineQ.matches; }, ambient: function (on) { ambient = !!on; spotPlan(); }, setFilter: setFilter, state: state };
})();
