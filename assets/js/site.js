/* ARQOLUME — shared site behaviour (plain JavaScript, no build step). */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var CFG = window.ARQ_CONFIG || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function validUrl(u) { return typeof u === 'string' && /^https:\/\/[^\s]+$/.test(u); }
  function validEmail(e) { return typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }

  /* Smooth in-page scrolling only after load, so arriving at index.html#about lands instantly. */
  function ready() { setTimeout(function () { root.classList.add('is-ready'); }, 50); }
  if (doc.readyState === 'complete') ready(); else window.addEventListener('load', ready);

  /* Header state -------------------------------------------------------------------- */
  var header = $('.site-header');
  function onScrollHeader() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* Mobile menu: Escape, focus trap, focus return, scroll position kept ------------- */
  var menu = $('#mobile-menu'), openBtn = $('.menu-btn'), closeBtn = menu && $('.close-btn', menu);
  var lastFocus = null, menuT = 0;
  function focusables() { return $$('a[href], button:not([disabled])', menu); }
  function openMenu() {
    lastFocus = doc.activeElement;
    clearTimeout(menuT); menu.classList.remove('is-closing');
    menu.hidden = false;
    doc.body.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
    doc.addEventListener('keydown', menuKeys);
  }
  function closeMenu(returnFocus) {
    if (menu.hidden || menu.classList.contains('is-closing')) return;
    if (motionOff()) menu.hidden = true;
    else { menu.classList.add('is-closing'); menuT = setTimeout(function () { menu.hidden = true; menu.classList.remove('is-closing'); }, 160); }
    doc.body.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('keydown', menuKeys);
    if (returnFocus !== false && lastFocus) lastFocus.focus();
  }
  function menuKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (menu && openBtn) {
    openBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', function () { closeMenu(); });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var href = a.getAttribute('href') || '';
        var target = href.charAt(0) === '#' ? doc.getElementById(href.slice(1)) : null;
        closeMenu(false);
        if (!target) return; // other pages: normal navigation
        // Same-page anchor: scroll after the menu (and its scroll lock) is gone.
        e.preventDefault();
        try { history.pushState(null, '', href); } catch (err) {}
        requestAnimationFrame(function () {
          target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        });
      });
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) closeMenu(false); });
  }

  /* Active section in the desktop nav (home page) ----------------------------------- */
  var navLinks = $$('.nav a[data-section]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var sections = navLinks.map(function (a) { return doc.getElementById(a.getAttribute('data-section')); }).filter(Boolean);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-section') === en.target.id); });
        if (window.ArqNavInk) window.ArqNavInk();
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Line-by-line heading reveal (shared: section headings here, category titles in the Design Studio).
     Words are wrapped only for the moment of the reveal, grouped into the lines the browser actually
     produced, then unwrapped again, so wrapping, selection and the accessible name stay natural. */
  function revealLines(h) {
    if (h.__ln) return; h.__ln = 1;
    h.classList.remove('ln-wait');
    if (reduceMotion.matches) return;
    var original = h.innerHTML, i = 0;
    (function wrap(node) {
      [].slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(part)); return; }
            var s = doc.createElement('span'); s.className = 'ln-w'; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') wrap(c);
      });
    })(h);
    var words = h.querySelectorAll('.ln-w'), top = null, line = -1;
    for (i = 0; i < words.length; i++) { var t = words[i].offsetTop; if (top === null || Math.abs(t - top) > 4) { line++; top = t; } words[i].style.setProperty('--ln', line); }
    setTimeout(function () { h.innerHTML = original; }, 620 + (line + 1) * 40 + 80);
  }
  var lineIo = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { revealLines(e.target); lineIo.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 }) : null;
  function watchLines(h) { if (!lineIo || reduceMotion.matches) return; h.classList.add('ln-wait'); lineIo.observe(h); }
  window.ArqLines = { watch: watchLines };
  $$('.section-head .h2, .pv-head .h2').forEach(function (h) { h.classList.remove('reveal'); h.classList.add('is-in'); watchLines(h); });

  /* One underline for the desktop nav: it travels to whichever link is current. */
  (function () {
    var nav = $('.nav'); if (!nav || !$('a', nav)) return;
    var ink = doc.createElement('span'); ink.className = 'nav-ink'; ink.setAttribute('aria-hidden', 'true'); nav.appendChild(ink);
    var placed = false;
    function place() {
      var a = $('a.is-active', nav) || $('a[aria-current="page"]', nav), u = nav.getBoundingClientRect();
      if (!a || !u.width) { ink.style.opacity = '0'; return; }
      var r = a.getBoundingClientRect();
      if (!placed) ink.style.transition = 'none';
      ink.style.opacity = '1'; ink.style.top = (r.bottom - u.top - 3) + 'px';
      ink.style.transform = 'translateX(' + (r.left - u.left).toFixed(1) + 'px) scaleX(' + r.width.toFixed(1) + ')';
      if (!placed) { void ink.offsetWidth; ink.style.transition = ''; placed = true; }
    }
    nav.classList.add('has-ink'); place();
    window.ArqNavInk = place;
    window.addEventListener('resize', place); window.addEventListener('load', place);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(place);
  })();

  /* Scroll progress: a fine filament in the left gutter. It follows the page scroll directly, with no easing,
     and is not shown inside an embedded demo or on a page that fits the screen. */
  (function () {
    try { if (window.top !== window.self) return; } catch (e) { return; }
    var line = doc.createElement('div'); line.className = 'scroll-line'; line.setAttribute('aria-hidden', 'true');
    line.innerHTML = '<i></i><b></b>'; line.hidden = true; doc.body.appendChild(line);
    var fill = line.firstChild, tip = line.lastChild, max = 0, h = 0, drawQ = false, measQ = false;
    function draw() {
      drawQ = false; if (line.hidden) return;
      var p = max ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
      tip.style.transform = 'translateY(' + (p * h).toFixed(1) + 'px)';
      tip.style.opacity = p > 0.003 ? '1' : '0';
    }
    function measure() {
      measQ = false;
      max = Math.max(0, root.scrollHeight - window.innerHeight);
      line.hidden = max < 8; h = line.hidden ? 0 : line.clientHeight; draw();
    }
    function measureSoon() { if (!measQ) { measQ = true; requestAnimationFrame(measure); } }
    window.addEventListener('scroll', function () { if (!drawQ) { drawQ = true; requestAnimationFrame(draw); } }, { passive: true });
    window.addEventListener('resize', measureSoon); window.addEventListener('load', measure); window.addEventListener('pageshow', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measureSoon).observe(doc.body);
    measure();
    window.ArqScrollLine = measure;
  })();

  /* Shared layout transition: things that stay slide to their new place, things that arrive settle in. */
  window.ArqFlip = {
    snap: function (els) {
      return els.map(function (el) {
        if (el.hidden || !el.offsetParent) return null;
        return el.getBoundingClientRect();
      });
    },
    play: function (els, before) {
      if (motionOff()) return;
      var n = 0, vh = window.innerHeight, E = 'cubic-bezier(.22,1,.36,1)';
      els.forEach(function (el, i) {
        if (!el.animate || el.hidden || !el.offsetParent) return;
        var r = el.getBoundingClientRect(), b = before[i];
        if (r.bottom < 0 || r.top > vh) return;
        var dx = b ? b.left - r.left : 0, dy = b ? b.top - r.top : 0;
        if (b && Math.abs(dy) > vh * 0.6) b = null;                 // came from far away: it arrives instead of flying across the page
        if (b) {
          if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
          el.animate([{ transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' }, { transform: 'none' }], { duration: 320, easing: E });
        } else {
          el.animate([{ opacity: 0.35, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: Math.min(n++, 8) * 24, easing: E, fill: 'backwards' });
        }
      });
    }
  };

  /* Brand statement headline: complete by default (see site.css). The entrance is an extra: it plays once, the
     first time the heading scrolls into view, and only if it was not already on screen when the page started
     (a refresh part-way down, a restored scroll position, back navigation). Nothing here ever hides the text,
     and the animation ends on the default state, so an interrupted or skipped entrance still leaves it complete. */
  (function () {
    var st = doc.getElementById('statement-title');
    if (!st || !('IntersectionObserver' in window) || reduceMotion.matches) return;
    var r = st.getBoundingClientRect(), vh = window.innerHeight || doc.documentElement.clientHeight;
    if (r.top < vh && r.bottom > 0) return;                    // already in view: show it as it is
    if (r.bottom <= 0) return;                                 // already scrolled past: never animate on the way back
    var stIo = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      stIo.disconnect();
      if (reduceMotion.matches) return;
      st.classList.add('st-go');
      setTimeout(function () { st.classList.remove('st-go'); }, 350 + 4 * 45 + 200);
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    stIo.observe(st);
    window.addEventListener('pageshow', function (e) { if (e.persisted) { stIo.disconnect(); st.classList.remove('st-go'); } });
  })();

  /* Reveal on scroll (content is visible without JS) -------------------------------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    // Whatever is already on screen (or above it) stays as it is; only content still below gets an entrance.
    reveals.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
    root.classList.add('reveal-on');
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Services: tabs-like on desktop (one always open), accordion on mobile ---------------
     Every way of choosing a service (click, keyboard, touch drag) goes through selectService().
     The real panels switch at once, so the highlighted row, copy, tags and CTA are always those of the
     latest choice. The swipe is played by a throw-away copy of the old preview, flicked off inside the
     new preview's clipped frame while the new artwork scales up from 97 % underneath. */
  var triggers = $$('.service-trigger');
  var desktopQ = window.matchMedia('(min-width: 1024px)');
  var SWIPE_MS = 500;
  function panelOf(btn) { return doc.getElementById(btn.getAttribute('aria-controls')); }
  function setService(btn, open) {
    var panel = panelOf(btn);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) panel.hidden = !open;
  }
  function motionOff() { return reduceMotion.matches || root.classList.contains('motion-paused'); }
  // Each preview's artwork sits in one wrapper, the "card" that is swiped.
  $$('.service-visual').forEach(function (v) {
    var card = doc.createElement('div'); card.className = 'sv-card';
    while (v.firstChild) card.appendChild(v.firstChild);
    v.appendChild(card);
  });
  function cardOf(btn) { var p = panelOf(btn); return p && p.querySelector('.sv-card'); }
  var live = [], swipeSeq = 0;                     // running swipe: animations and the flying copy
  function clearSwipe() {
    swipeSeq++;
    live.forEach(function (x) { if (x.cancel) x.cancel(); else if (x.parentNode) x.parentNode.removeChild(x); });
    live = [];
    $$('.service-visual.is-swiping').forEach(function (v) { v.classList.remove('is-swiping'); });
  }
  function ghostOf(card) {
    // A copy of the outgoing artwork, with its looping animations at the same point in their cycle.
    var g = card.cloneNode(true); g.classList.add('sv-ghost'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('inert', '');
    $$('[id]', g).forEach(function (n) { n.removeAttribute('id'); });
    return g;
  }
  function syncLoops(from, to) {
    if (!from.getAnimations) return;
    var a = from.getAnimations({ subtree: true }), b2 = to.getAnimations({ subtree: true });
    for (var i = 0; i < a.length && i < b2.length; i++) { try { b2[i].currentTime = a[i].currentTime; } catch (e) {} }
  }
  function landing(card) {
    // The new artwork's own parts arrive left to right as it lands (Mark, Type & colour, Application…).
    var parts = $$('.sv-flow .flow-step, .app-kpis > div, .app-row, .ag-req, .sys-node', card);
    parts.forEach(function (el, i) {
      // Dimmed, never hidden: the incoming artwork is readable from the moment the old card moves.
      live.push(el.animate([{ opacity: 0.4, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
        { duration: 360, delay: 150 + i * 85, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    });
  }
  /* opts: dir (-1 = card leaves to the left, 1 = to the right), fromX (px, when a finger already moved it),
     touch (true when a finger did the swiping, so no contact glow is drawn). */
  function selectService(btn, opts) {
    opts = opts || {};
    var desktop = desktopQ.matches;
    var current = triggers.filter(function (t) { return t.getAttribute('aria-expanded') === 'true'; })[0];
    var isOpen = btn.getAttribute('aria-expanded') === 'true';
    if (!opts.swap) {
      if (desktop) { if (isOpen) return; }
      else { clearSwipe(); setService(btn, !isOpen); return; }    // accordion rows open and close in place
    }
    var oldCard = current && current !== btn ? cardOf(current) : null;
    var newCard = cardOf(btn), frame = newCard && newCard.parentNode;
    var animate = !!(oldCard && newCard && newCard.animate && !motionOff());
    clearSwipe();                                   // an earlier swipe still running is dropped, not queued
    var ghost = null, anchorTop = 0;
    if (animate) { ghost = ghostOf(oldCard); if (!desktop) anchorTop = oldCard.getBoundingClientRect().top; }
    // The actual switch: one place, immediate.
    triggers.forEach(function (t) { if (desktop || t === btn || t === current) setService(t, t === btn); });
    if (!animate) return;
    if (!desktop) {                                 // accordion: keep the preview where the finger left it
      var shift = newCard.getBoundingClientRect().top - anchorTop;
      if (shift) window.scrollBy({ top: shift, left: 0, behavior: 'instant' });
    }
    var dir = opts.dir || -1, w = frame.clientWidth, x0 = opts.fromX || 0, p0 = Math.min(1, Math.abs(x0) / w);
    frame.classList.add('is-swiping');
    if (!opts.touch) { var tip = doc.createElement('i'); tip.className = 'sv-touch'; ghost.appendChild(tip); }
    ghost.style.setProperty('--dir', String(dir));
    frame.appendChild(ghost);
    syncLoops(oldCard, ghost);
    live.push(ghost);
    // The old artwork stays put until the next one has decoded (or 1.2 s has passed), then the swap plays.
    var seq = swipeSeq, waiting = $$('img', newCard).filter(function (im) { return !(im.complete && im.naturalWidth); });
    if (waiting.length && waiting[0].decode) {
      var started = false, start = function () { if (started || seq !== swipeSeq) return; started = true; fly(); };
      if (x0) ghost.style.transform = 'translateX(' + x0 + 'px)';
      waiting.forEach(function (im) { im.loading = 'eager'; });
      Promise.all(waiting.map(function (im) { return im.decode().catch(function () {}); })).then(start);
      setTimeout(start, 1200);
      return;
    }
    fly();
    function fly() {
    var ms = Math.max(260, SWIPE_MS * (1 - p0 * 0.7));
    var out = ghost.animate([
      { transform: 'translateX(' + x0 + 'px) rotate(' + (dir * 3 * p0) + 'deg)' },
      { transform: 'translateX(' + (dir * w * 1.08) + 'px) rotate(' + (dir * 3) + 'deg)' }
    ], { duration: ms * 0.84, easing: p0 ? 'cubic-bezier(.3,.6,.3,1)' : 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
    var inn = newCard.animate([{ transform: 'scale(.97)' }, { transform: 'scale(.97)', offset: 0.42 }, { transform: 'scale(1)' }],
      { duration: ms, easing: 'cubic-bezier(.22,1,.36,1)' });
    var detail = frame.parentNode.querySelector('.service-detail');
    var txt = detail && detail.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 0, transform: 'translateY(6px)', offset: 0.3 }, { opacity: 1, transform: 'none' }],
      { duration: ms * 0.9, easing: 'cubic-bezier(.22,1,.36,1)' });
    live.push(out, inn, ghost); if (txt) live.push(txt);
    landing(newCard);
    out.onfinish = function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); };
    inn.onfinish = function () { frame.classList.remove('is-swiping'); live = []; };
    }
  }
  // Service artwork is fetched and decoded as the section approaches, so a switch has its picture ready.
  if (triggers.length && 'IntersectionObserver' in window) new IntersectionObserver(function (en, obs) {
    if (!en[0].isIntersecting) return; obs.disconnect();
    $$('.service-visual img').forEach(function (im) { if (im.closest('.sv-optic')) return; im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); });
  }, { rootMargin: '700px 0px' }).observe(triggers[0].closest('section') || triggers[0]);
  triggers.forEach(function (btn, i) {
    btn.addEventListener('click', function () { selectService(btn); });
    btn.addEventListener('keydown', function (e) {
      var k = e.key, next = null;
      if (k === 'ArrowDown') next = triggers[(i + 1) % triggers.length];
      else if (k === 'ArrowUp') next = triggers[(i - 1 + triggers.length) % triggers.length];
      else if (k === 'Home') next = triggers[0];
      else if (k === 'End') next = triggers[triggers.length - 1];
      if (next) { e.preventDefault(); next.focus(); }
    });
  });
  /* Touch: drag the preview itself. It follows the finger; a deliberate horizontal flick moves one service
     on or back, a short drag settles back. Vertical movement is left to the page (touch-action: pan-y). */
  $$('.service-visual').forEach(function (frame) {
    var btn = doc.getElementById(frame.parentNode.getAttribute('aria-labelledby'));
    var idx = triggers.indexOf(btn), card = frame.querySelector('.sv-card');
    var g = null;   // gesture state
    function under(target) {
      var u = ghostOf(cardOf(target)); u.classList.add('sv-under'); frame.insertBefore(u, card); return u;
    }
    function end(commit) {
      if (!g) return;
      var s = g; g = null;
      frame.classList.remove('is-dragging');
      if (!s.active) return;
      var w = frame.clientWidth, dir = s.dx < 0 ? -1 : 1, target = triggers[idx - dir];
      if (performance.now() - s.t > 90) s.vx = 0;                 // the finger paused before lifting: a drag, not a flick
      var fast = Math.abs(s.vx) > 0.45 && (s.vx < 0 ? -1 : 1) === dir;
      if (s.under && s.under.parentNode) s.under.parentNode.removeChild(s.under);
      card.style.transform = '';
      if (commit && target && (Math.abs(s.dx) > w * 0.28 || fast)) {
        selectService(target, { swap: true, dir: dir, fromX: motionOff() ? 0 : s.dx, touch: true });
      } else if (!motionOff() && card.animate) {
        card.animate([{ transform: 'translateX(' + s.dx + 'px) rotate(' + (3 * s.dx / w) + 'deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      frame.addEventListener('click', function stop(e) { e.stopPropagation(); e.preventDefault(); }, { capture: true, once: true });
      setTimeout(function () { frame.dispatchEvent(new Event('arq:dragend')); }, 0);
    }
    frame.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || btn.getAttribute('aria-expanded') !== 'true' || frame.classList.contains('is-orbit')) return;   // a drag on the live model turns it
      clearSwipe();
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, vx: 0, t: e.timeStamp, lx: e.clientX, active: false, under: null, to: null };
    });
    frame.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.active) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;   // not (yet) a horizontal drag
        g.active = true; frame.classList.add('is-dragging');
        try { frame.setPointerCapture(g.id); } catch (err) {}
      }
      var dt = e.timeStamp - g.t; if (dt > 0) g.vx = 0.7 * g.vx + 0.3 * ((e.clientX - g.lx) / dt);
      g.t = e.timeStamp; g.lx = e.clientX;
      var dir = dx < 0 ? -1 : 1, target = triggers[idx - dir], w = frame.clientWidth;
      if (!target) dx = dx * 0.25;                                        // first / last service: resist
      g.dx = dx;
      if (motionOff()) return;                                            // no follow; the flick still counts
      if (g.to !== target) { if (g.under && g.under.parentNode) g.under.parentNode.removeChild(g.under); g.under = target ? under(target) : null; g.to = target; }
      card.style.transform = 'translateX(' + dx + 'px) rotate(' + (3 * dx / w) + 'deg)';
    });
    frame.addEventListener('pointerup', function (e) { if (g && e.pointerId === g.id) end(true); });
    frame.addEventListener('pointercancel', function (e) { if (g && e.pointerId === g.id) end(false); });
  });
  function normaliseServices() {
    clearSwipe();
    if (!desktopQ.matches) return;
    var open = triggers.filter(function (b2) { return b2.getAttribute('aria-expanded') === 'true'; });
    triggers.forEach(function (b2) { setService(b2, b2 === (open[0] || triggers[0])); });
  }
  if (desktopQ.addEventListener) desktopQ.addEventListener('change', normaliseServices);
  normaliseServices();

  /* Service 05: Exploded / Assembled optical study -----------------------------------
     The view on screen stays until the requested one has been fetched and decoded; only then do the two
     cross-fade. Every request carries a number, and only the latest one may change the picture, so rapid taps
     settle on the last choice. If a view cannot be loaded, the working one stays and stays marked as selected. */
  (function () {
    var box = $('[data-optic]'), sw = $('[data-optic-switch]');
    if (!box || !sw) return;
    var imgs = {}, btns = {}, status = $('[role="status"]', sw), order = [];
    $$('img', box).forEach(function (im) { imgs[im.getAttribute('data-view')] = im; });
    $$('button', sw).forEach(function (b) { btns[b.getAttribute('data-view')] = b; order.push(b); });
    var BASE = 'assets/img/services/optic-';
    function pick() {            // one file per view, sized for the frame on this screen
      var frame = $('.service-panel:not([hidden]) .service-visual'), list = $('.services-list');
      var w = (frame && frame.clientWidth) || (list && list.clientWidth) || window.innerWidth || 640;
      w *= Math.min(window.devicePixelRatio || 1, 2);
      return w <= 700 ? 640 : w <= 1040 ? 960 : 1440;
    }
    var size = pick(), cache = {};
    function url(v) { return BASE + v + '-' + size + '.webp'; }
    function load(v) {           // fetched and decoded once; a failure is forgotten so a later tap can try again
      if (cache[v]) return cache[v];
      var p = new Promise(function (res, rej) {
        var im = new Image();
        im.onload = function () { var d = im.decode ? im.decode() : null; if (d && d.then) d.then(function () { res(url(v)); }, function () { res(url(v)); }); else res(url(v)); };
        im.onerror = function () { rej(new Error('image')); };
        im.src = url(v);
      });
      cache[v] = p; p.catch(function () { if (cache[v] === p) delete cache[v]; });
      return p;
    }
    // The default view uses the same file the loader fetches, so it is downloaded once.
    imgs.exploded.removeAttribute('srcset'); imgs.exploded.removeAttribute('sizes'); imgs.exploded.setAttribute('src', url('exploded'));

    var shown = 'exploded', want = 'exploded', still = 'exploded', seq = 0, outTimer = 0;
    function mark() {
      Object.keys(btns).forEach(function (v) {
        btns[v].setAttribute('aria-pressed', v === shown ? 'true' : 'false');
        if (v === want && want !== shown) btns[v].setAttribute('aria-busy', 'true'); else btns[v].removeAttribute('aria-busy');
      });
    }
    function flip(v) {
      var inn = imgs[v], out = imgs[still];
      if (inn !== out) {
        clearTimeout(outTimer);
        out.classList.remove('is-on'); out.classList.add('is-out'); out.setAttribute('aria-hidden', 'true');
        inn.classList.remove('is-out'); inn.classList.add('is-on'); inn.removeAttribute('aria-hidden');
        outTimer = setTimeout(function () { out.classList.remove('is-out'); }, 260);
      }
      still = v; if (shown === 'live') showLive(false);
      shown = v; mark();
    }
    function choose(v) {
      if (v === 'live') { chooseLive(); return; }
      if (!imgs[v]) return;
      want = v; var mine = ++seq; mark();
      if (status) status.textContent = '';
      if (v === shown) return;
      load(v).then(function (src) {
        var el = imgs[v];
        if (el.getAttribute('src') !== src) el.setAttribute('src', src);
        var d = el.decode ? el.decode() : null;
        return d && d.then ? d.then(null, function () {}) : null;      // already in the cache: decode failing here is not a load failure
      }).then(function () {
        if (mine !== seq) return;
        flip(v);
      }, function () {
        if (mine !== seq) return;
        want = shown; mark();
        if (status) status.textContent = btns[v].textContent + ' view could not be loaded. Showing the ' + btns[shown].textContent + ' view.';
      });
    }
    /* Live 3D: the official emblem as a real mesh the visitor can turn. Offered only where WebGL exists; it is
       fetched and started on request, and shown once it has drawn its first frame. */
    var liveHost = null, liveCtl = null, liveP = null, frameEl = box.closest('.service-visual') || box.parentNode, note = $('.note', frameEl), NOTE = note ? note.textContent : '';
    function showLive(on) {
      liveHost.classList.toggle('is-on', on); frameEl.classList.toggle('is-orbit', on);
      liveHost.tabIndex = on ? 0 : -1; if (on) liveHost.removeAttribute('aria-hidden'); else liveHost.setAttribute('aria-hidden', 'true');
      if (note) note.textContent = on ? 'ARQOLUME emblem · live 3D · drag to rotate' : NOTE;
      if (liveCtl) liveCtl.enable(on);
    }
    function need(src, have) {
      return new Promise(function (res, rej) {
        if (have()) return res();
        var sc = doc.createElement('script'); sc.src = src; sc.async = true;
        sc.onload = function () { if (have()) res(); else rej(new Error('script')); };
        sc.onerror = function () { rej(new Error('script')); };
        doc.head.appendChild(sc);
      });
    }
    function liveLost() {
      if (liveCtl) { try { liveCtl.destroy(); } catch (e) {} if (liveCtl.canvas && liveCtl.canvas.parentNode) liveCtl.canvas.parentNode.removeChild(liveCtl.canvas); }
      liveCtl = null; liveP = null;
      if (shown !== 'live') return;
      seq++; showLive(false); shown = want = still; mark();
      if (status) status.textContent = 'The 3D view stopped. Showing the ' + btns[shown].textContent + ' view.';
    }
    function liveReady() {
      if (liveP) return liveP;
      var a = $('[data-emblem][data-three]'), p = new Promise(function (res, rej) {
        if (!a) return rej(new Error('paths'));
        var t = setTimeout(function () { rej(new Error('timeout')); }, 12000);
        need(a.getAttribute('data-three'), function () { return !!window.THREE; }).then(function () {
          return need(a.getAttribute('data-emblem'), function () { return !!window.ArqEmblem; });
        }).then(function () {
          if (liveCtl) { clearTimeout(t); return res(); }
          liveCtl = window.ArqEmblem.mount(liveHost, { frame: 'square', orbit: true, bg: '#0a0713', isPaused: window.ArqMotion.paused,
            onFirstFrame: function () { clearTimeout(t); res(); }, onLost: liveLost });
          if (!liveCtl) { clearTimeout(t); return rej(new Error('webgl')); }
          window.ArqMotion.on(function () { if (liveCtl) liveCtl.wake(); });
        }).catch(function (e) { clearTimeout(t); rej(e); });
      });
      liveP = p; p.catch(function () { if (liveP === p) liveP = null; });
      return p;
    }
    function chooseLive() {
      want = 'live'; var mine = ++seq; mark();
      if (status) status.textContent = '';
      if (shown === 'live') return;
      liveReady().then(function () {
        if (mine !== seq) return;
        shown = 'live'; showLive(true); mark();
      }, function () {
        if (mine !== seq) return;
        want = shown; mark();
        if (status) status.textContent = 'The 3D view could not be loaded. Showing the ' + btns[shown].textContent + ' view.';
      });
    }
    // Offered once the rendering check (whenTier, below) has run: creating a context here would start the GPU
    // connection, about half a second of main-thread time, during page load. The option joins the end of the row.
    function bindView(b, i) {
      b.addEventListener('click', function () { choose(b.getAttribute('data-view')); });
      b.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); order[(i + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length].focus();
      });
    }
    function addLive() {
      if (liveHost) return;
      liveHost = doc.createElement('div'); liveHost.className = 'sv-live'; liveHost.tabIndex = -1;
      liveHost.setAttribute('role', 'group'); liveHost.setAttribute('aria-roledescription', '3D model'); liveHost.setAttribute('aria-hidden', 'true');
      liveHost.setAttribute('aria-label', 'ARQOLUME emblem, a live 3D model. Drag to rotate it, or use the arrow keys. Home resets the view.');
      box.appendChild(liveHost);
      liveHost.addEventListener('keydown', function (e) {
        if (!liveCtl || shown !== 'live') return;
        var k = e.key;
        if (k === 'ArrowLeft') liveCtl.turn(-0.262, 0); else if (k === 'ArrowRight') liveCtl.turn(0.262, 0);
        else if (k === 'ArrowUp') liveCtl.turn(0, -0.12); else if (k === 'ArrowDown') liveCtl.turn(0, 0.12);
        else if (k === 'Home') liveCtl.reset(); else return;
        e.preventDefault();
      });
      var lb = doc.createElement('button'); lb.type = 'button'; lb.setAttribute('data-view', 'live'); lb.setAttribute('aria-pressed', 'false'); lb.textContent = 'Live 3D';
      sw.insertBefore(lb, status || null); btns.live = lb; order.push(lb); bindView(lb, order.length - 1);
      sw.setAttribute('aria-label', 'Study view');
    }
    order.forEach(bindView);
    if (window.WebGLRenderingContext && $('[data-emblem][data-three]')) whenTier(function (t) { if (t !== 'none') addLive(); });
    // Default view first, as the services section nears the screen; the other view after it.
    function warm() { var next = function () { load('assembled').catch(function () {}); }; load('exploded').then(next, next); }
    var sec = doc.getElementById('services');
    if (sec && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); warm(); } }, { rootMargin: '700px 0px' });
      io.observe(sec);
    } else warm();
    window.ArqOptic = { state: function () { return { shown: shown, want: want, size: size, still: still, live: liveCtl ? liveCtl.angle() : null }; } };
  })();

  /* Pause decorative loops (CSS loops, the hero light sweep, the device tilt) ------------ */
  var motionListeners = [];
  window.ArqMotion = {
    paused: function () { return root.classList.contains('motion-paused'); },
    on: function (fn) { motionListeners.push(fn); }
  };
  $$('.motion-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var paused = root.classList.toggle('motion-paused');
      try { localStorage.setItem('arq-motion-paused', paused ? '1' : '0'); } catch (e) {}
      syncToggles();
      motionListeners.forEach(function (fn) { fn(paused); });
    });
  });
  function syncToggles() {
    var paused = root.classList.contains('motion-paused');
    $$('.motion-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', paused ? 'true' : 'false');
      var t = $('.t', b); if (t) t.textContent = paused ? 'Play animations' : 'Pause animations';
    });
  }
  try { if (localStorage.getItem('arq-motion-paused') === '1') root.classList.add('motion-paused'); } catch (e) {}
  syncToggles();

  /* Config-driven contact details and social links ------------------------------------ */
  var email = CFG.contact && validEmail(CFG.contact.email) ? CFG.contact.email : '';
  $$('[data-contact-email]').forEach(function (el) {
    if (!email) { el.hidden = true; return; }
    el.hidden = false;
    var a = el.tagName === 'A' ? el : $('a', el);
    if (a) { a.href = 'mailto:' + email; if (a.hasAttribute('data-show-address')) a.textContent = email; }
  });
  $$('[data-talk-link]').forEach(function (a) {
    // "Have a question? Let's talk." goes to email when configured, otherwise to the form.
    if (email) a.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Question for ARQOLUME');
  });
  var social = CFG.social || {}, socialList = $('[data-social-list]');
  if (socialList) {
    var names = { instagram: 'Instagram', linkedin: 'LinkedIn', behance: 'Behance', fiverr: 'Fiverr' };
    Object.keys(names).forEach(function (k) {
      if (!validUrl(social[k]) || $('[data-social="' + k + '"]', socialList)) return;   // already in the page's own markup
      var li = doc.createElement('li'), a = doc.createElement('a');
      a.href = social[k]; a.textContent = names[k]; a.rel = 'noopener noreferrer'; a.target = '_blank';
      a.setAttribute('aria-label', names[k] + ' (opens in a new tab)');
      li.appendChild(a); socialList.appendChild(li);
    });
    var col = socialList.closest('[data-social-col]');
    if (col) col.hidden = !socialList.children.length;
  }
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* Hero: poster first, then the live emblem without blocking interaction ------------- */
  var art = $('.hero-art[data-emblem]');
  var glOk, tierCache, tierWait;      // no initial values: the studio viewer above asks before this line has run
  function releaseGl(gl) { var x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  function webglAvailable() {
    if (glOk != null) return glOk;
    try { var c = doc.createElement('canvas'), gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')); glOk = !!gl; releaseGl(gl); }
    catch (e) { glOk = false; }
    return glOk;
  }
  /* Rendering tier for the live emblem, from what this browser actually reports and does (never the user agent,
     screen size, operating system or GPU name, which privacy settings may hide):
       'gpu'      WebGL without a performance caveat → the live emblem starts by itself (tier 1). If its frames
                  then run slow it lowers its pixel ratio step by step and idles at 30 fps on touch (tier 2).
       'software' the browser refuses failIfMajorPerformanceCaveat (WebGL would be software-rendered), or this
                  visit already fell back (frames stayed too slow at the lowest step, or the context was lost
                  twice) → the identical poster stays, with an optional "Turn it in 3D" control (tier 3).
       'none'     no WebGL at all → the poster only, no control.
     The check runs in a worker on an OffscreenCanvas: the first WebGL context of a page starts the browser's GPU
     connection, about half a second of work that would otherwise block the page. Started there, it also leaves the
     connection ready, so the live emblem's own context is quick. Without worker WebGL it runs here instead. */
  function probeSource() { return "onmessage=function(){var c=new OffscreenCanvas(1,1),o={failIfMajorPerformanceCaveat:true},g=null,a=null;" +
    "try{g=c.getContext('webgl2',o)||c.getContext('webgl',o)}catch(e){}" +
    "try{a=g||new OffscreenCanvas(1,1).getContext('webgl2')||new OffscreenCanvas(1,1).getContext('webgl')}catch(e){}" +
    "[g,a].forEach(function(x){var l=x&&x.getExtension('WEBGL_lose_context');if(l)l.loseContext()});postMessage({gpu:!!g,any:!!a})}"; }
  function tierHere() {
    if (!webglAvailable()) return 'none';
    var gl = null;
    try { var c = doc.createElement('canvas'), o = { failIfMajorPerformanceCaveat: true }; gl = c.getContext('webgl2', o) || c.getContext('webgl', o); } catch (e) { gl = null; }
    releaseGl(gl);
    return gl ? 'gpu' : 'software';
  }
  function whenTier(cb) {
    if (tierCache) return cb(tierCache);
    if (tierWait) return tierWait.push(cb);
    tierWait = [cb];
    var finish = function (t) { if (!tierCache) tierCache = t; var l = tierWait; tierWait = null; l.forEach(function (f) { f(tierCache); }); };
    if (!window.WebGLRenderingContext) return finish('none');
    try { if (sessionStorage.getItem('arq-3d-static') === '1') return finish('software'); } catch (e) {}
    if (window.Worker && window.OffscreenCanvas && window.Blob && window.URL) {
      try {
        var url = URL.createObjectURL(new Blob([probeSource()], { type: 'text/javascript' })), w = new Worker(url), settled = false;
        var here = function () { if (settled) return; settled = true; w.terminate(); URL.revokeObjectURL(url); finish(tierHere()); };
        var timer = setTimeout(here, 4000);
        w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); clearTimeout(timer); here(); };
        w.onmessage = function (e) {
          if (settled) return; clearTimeout(timer);
          // A worker without WebGL (older Safari) says nothing about the page itself: check here then.
          if (!e.data || !e.data.any) return here();
          settled = true; w.terminate(); URL.revokeObjectURL(url);
          // The page itself must be able to draw too (a page can be refused WebGL that its workers have). With the
          // GPU connection already open this check takes a few milliseconds; its context is released at once.
          glOk = null; finish(!webglAvailable() ? 'none' : e.data.gpu ? 'gpu' : 'software');
        };
        w.postMessage(1);
        return;
      } catch (e) { try { URL.revokeObjectURL(url); } catch (x) {} /* no worker from a blob: check here */ }
    }
    setTimeout(function () { finish(tierHere()); }, 0);   // after the current script, not while the page is evaluating it
  }
  var hero = art && art.closest('.hero'), stage = hero && hero.querySelector('.hero-stage');
  var liveQ = window.matchMedia('(min-width: 768px)'), heroCtl = null, heroLost = false, backdrop = null, heroLosses = 0, heroForced = false;
  var grab = $('[data-hero-grab]'), hint = $('[data-hero-hint]'), floor = $('.hero-floor');
  function setLive(on) {
    if (!hero) return;
    hero.classList.toggle('is-live', !!on);
    // Once the mesh is live, the optional "Turn it in 3D" control has done its job, wherever the visitor is now.
    if (on && stage) { var wk = $('.hero-wake', stage), st = $('.hero-wake-status', stage); if (wk) { wk.remove(); if (st) st.textContent = 'The 3D emblem is ready. Drag it, or use the arrow keys, to turn it.'; } }
    // The grab area and its hint exist only while the real mesh is on screen; the poster is not a control.
    if (grab) grab.hidden = !on;
    if (hint) hint.hidden = !on;
  }
  function heroUsed() { try { return sessionStorage.getItem('arq-hero-used') === '1'; } catch (e) { return false; } }
  function floorLight(peak, ms) {
    if (!floor || !floor.animate) return;
    floor.animate([{ opacity: 0 }, { opacity: peak, offset: 0.12 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
  }
  function onHeroAct(name) {
    if (name === 'use') { if (hint) hint.classList.add('is-used'); try { sessionStorage.setItem('arq-hero-used', '1'); } catch (e) {} }
    else if (name === 'orb') floorLight(0.95, 1150);       // the sphere's pulse reaches the plinth
    else if (name === 'spin') floorLight(0.45, 950);
  }
  if (hint && heroUsed()) hint.classList.add('is-used');
  function lowPower() {
    var conn = navigator.connection;
    return !!(conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  }
  var heroImgs = null, motionHooked = false;
  function startEmblem(forced) {
    // The poster stays without WebGL. On low-power or metered devices and where WebGL would be software-rendered
    // (tier 3) it stays too, with the option to turn it in 3D. With reduced motion the mesh is still there to
    // turn by hand; it just never moves by itself.
    if (!art || !stage || heroCtl) return;
    if (!(window.CSS && CSS.supports && CSS.supports('width', '1cqw'))) return;     // the live frame is placed with container units
    if (forced && !webglAvailable()) return;
    if (!forced && lowPower()) return whenTier(function (t) { if (t !== 'none') offerEmblem(); });
    if (!forced && tierCache !== 'gpu') return whenTier(function (t) { if (t === 'gpu') startEmblem(); else if (t === 'software') offerEmblem(); });
    heroForced = !!forced;
    var src = art.getAttribute('data-three'), emb = art.getAttribute('data-emblem');
    // The artwork without its baked emblem is fetched first; the baked emblem only leaves once the live one
    // has drawn a frame. From 768px that is the whole empty stage. Below it the portrait artwork stays and a
    // small patch covers the emblem in it: nothing large is painted late, so the largest paint stays early.
    var ready = heroImgs ? 1 : 0, placed = !!heroImgs;     // a second start (after a fallback) reuses the images
    if (!heroImgs) {
      var empty = new Image(), cover = new Image();
      heroImgs = [empty, cover];
      empty.className = 'stage-img stage-empty'; cover.className = 'stage-patch';
      [empty, cover].forEach(function (im) { im.alt = ''; im.decoding = 'async'; im.onload = function () { if (placed) return; placed = true; go(); }; });
      backdrop = function () {
        var im = liveQ.matches ? empty : cover;
        if (!im.getAttribute('src')) im.src = art.getAttribute(!liveQ.matches ? 'data-stage-patch' : stage.clientWidth * Math.min(window.devicePixelRatio || 1, 2) <= 1000 ? 'data-stage-small' : 'data-stage');
      };
      stage.insertBefore(empty, stage.firstChild); stage.insertBefore(cover, art);
      backdrop();
    }
    function go() {
      if (++ready < 2 || heroCtl || !window.ArqEmblem) return;
      try {
        heroCtl = window.ArqEmblem.mount(art, {
          frame: 'square', staged: true,
          interactive: true, handle: grab, onAct: onHeroAct,
          isPaused: window.ArqMotion.paused,
          onFirstFrame: function () { heroLost = false; setLive(true); },
          // Context lost: the poster returns; a second loss in this visit keeps the poster (tier 3).
          onLost: function () { heroLost = true; setLive(false); if (++heroLosses >= 2) toStatic(); },
          // Frames stayed too slow even at the lowest pixel ratio: the identical poster replaces the live mesh.
          onSlow: function () { if (!heroForced) toStatic(); }
        });
      } catch (e) { heroCtl = null; }
      if (!heroCtl) { setLive(false); return; }
      art.__ctl = heroCtl;
      if (!motionHooked) { motionHooked = true; window.ArqMotion.on(function () { if (heroCtl) heroCtl.wake(); }); }
    }
    // The scene's pieces are built in short tasks (ArqEmblem.prepare) before mounting, so input stays responsive.
    var build = function () { if (window.ArqEmblem && window.ArqEmblem.prepare) window.ArqEmblem.prepare(go); else go(); };
    if (window.ArqEmblem) build();      // already loaded (the visitor asked for 3D after a fallback): never fetched or run twice
    else loadScript(src, function () { loadScript(emb, build); });
  }
  // Tier 3 for the rest of this visit: the live mesh crossfades back to the poster it started from (the same
  // 260 ms fade as a lost context), then it is released and the optional control is offered.
  function toStatic() {
    try { sessionStorage.setItem('arq-3d-static', '1'); } catch (e) {}
    tierCache = 'software';
    var ctl = heroCtl; heroCtl = null; art.__ctl = null;
    try { if (ctl) ctl.enable(false); } catch (e) {}      // no more frames, even if the pointer or scroll asks
    setLive(false);
    setTimeout(function () {
      try { if (ctl) ctl.destroy(); } catch (e) {}
      var cv = art.querySelector('canvas'); if (cv) cv.remove();
      offerEmblem();
    }, 400);
  }
  // The optional control on the poster. Not offered without WebGL; it fades in and leaves once the mesh is live.
  function offerEmblem() {
    if (!stage || heroCtl || tierCache === 'none' || !window.WebGLRenderingContext || $('.hero-wake', stage)) return;
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'hero-wake';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="9.2" ry="3.7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M17.4 6.4l2.9 2.3-3.5 1.2" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span>Turn it in 3D</span>';
    var say = $('.hero-wake-status', stage);
    if (!say) { say = doc.createElement('span'); say.className = 'hero-wake-status visually-hidden'; say.setAttribute('role', 'status'); stage.appendChild(say); }
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-disabled') === 'true') return;
      // aria-disabled, not disabled: a disabled button would drop keyboard focus to the page
      b.setAttribute('aria-disabled', 'true'); b.querySelector('span').textContent = 'Loading 3D…';
      say.textContent = 'Loading the 3D emblem.';
      startEmblem(true);
      var tries = 0, t = setInterval(function () {
        var on = hero.classList.contains('is-live');
        // Gives up after 15 s only if nothing is building; a scene waiting for the hero to come back on screen is not
        // a failure (setLive removes the control when it goes live).
        if (on || ++tries > 60) {
          clearInterval(t);
          if (!on && heroCtl) return;
          if (on) {
            // Focus follows only if the visitor is still on this control (not, say, typing in the enquiry form).
            var still = doc.activeElement === b || doc.activeElement === doc.body;
            b.remove(); say.textContent = 'The 3D emblem is ready. Drag it, or use the arrow keys, to turn it.';
            if (still && grab && !grab.hidden) grab.focus({ preventScroll: true });
          } else { b.removeAttribute('aria-disabled'); b.querySelector('span').textContent = 'Turn it in 3D'; say.textContent = 'The 3D emblem could not be loaded. The picture stays.'; }
        }
      }, 250);
    });
    stage.appendChild(b);
  }
  // Crossing 768px swaps the artwork (portrait or landscape) under the same live emblem.
  function onLiveQ() { if (backdrop) backdrop(); if (heroCtl) heroCtl.wake(); }
  if (liveQ.addEventListener) liveQ.addEventListener('change', onLiveQ);
  var scriptWait;                         // src -> callbacks while loading, true once run (never fetched or run twice)
  function loadScript(src, cb) {
    if (!src) return;
    scriptWait = scriptWait || {};
    var w = scriptWait[src];
    if (w === true) { if (cb) cb(); return; }
    if (w) { if (cb) w.push(cb); return; }
    scriptWait[src] = cb ? [cb] : [];
    var s = doc.createElement('script');
    s.src = src; s.async = true;
    s.onload = function () { var l = scriptWait[src]; scriptWait[src] = true; l.forEach(function (f) { f(); }); };
    s.onerror = function () { delete scriptWait[src]; /* poster stays */ };
    doc.head.appendChild(s);
  }
  if (art) {
    // The live emblem waits for the intro to hand over, so the clip plays without competing for the GPU.
    var afterLoad = function () {
      // Without the loader, let the copy's entrance (about 1.4 s from first paint) finish first as well.
      if (!root.classList.contains('intro-pending')) return setTimeout(schedule, Math.max(0, 1500 - performance.now()));
      // The still hero (backdrop and emblem posters, copy) is revealed and painted first; the live scene
      // starts a beat later, so building it never stalls the reveal itself.
      doc.addEventListener('arq:intro-done', function () { setTimeout(schedule, 1500); }, { once: true });
      // Fetch (not run) the 3D scripts while the loader plays, so the live scene follows the reveal closely.
      if (!reduceMotion.matches && !lowPower()) whenTier(function (t) {
        if (t === 'gpu') ['data-three', 'data-emblem'].forEach(function (k) {
          var l = doc.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = art.getAttribute(k); doc.head.appendChild(l);
        });
      });
    };
    if (doc.readyState === 'complete') afterLoad(); else window.addEventListener('load', afterLoad);
  }
  function schedule() {
    // Start right after load so the first rendered frame meets the poster during the first second.
    (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(function () { startEmblem(); }, { timeout: 600 });   // never the deadline as 'forced'
  }

  /* Selected work: the Maison Aurèle booking demo is mounted only when asked for ------------
     The same widget, styles and script as the case-study page (assets/js/work.js, assets/css/work.css). */
  var proofBtn = $('[data-proof-start]'), proofDemo = $('[data-proof-demo]'), proofPoster = $('[data-proof-poster]');
  if (proofBtn && proofDemo) (function () {
    var state = 'idle', base = (art && art.getAttribute('data-emblem') || 'assets/js/emblem.js').replace(/js\/emblem\.js$/, '');
    function show(on) {
      proofDemo.hidden = !on; if (proofPoster) proofPoster.hidden = on;
      proofBtn.setAttribute('aria-expanded', on ? 'true' : 'false');
      proofBtn.textContent = on ? 'Show the screens' : 'Try the booking demo';
    }
    function fail() { state = 'failed'; proofBtn.removeAttribute('aria-busy'); show(true); var f = $('[data-proof-fail]', proofDemo), p = $('.phone-frame', proofDemo); if (f) f.hidden = false; if (p) p.hidden = true; }
    function ready() {
      var shot = proofPoster && !proofPoster.hidden ? $('img', proofPoster) : null, pr = shot ? shot.getBoundingClientRect() : null;
      state = 'ready'; proofBtn.removeAttribute('aria-busy'); show(true);
      var phone = $('.phone-frame', proofDemo);
      if (pr && pr.width && phone && phone.animate && !motionOff()) {
        // The phone screen on the poster sits in its right-hand fifth; the live phone starts there and settles.
        var fr = phone.getBoundingClientRect(), k = Math.max(pr.width * 0.2 / fr.width, pr.height * 0.7 / fr.height);
        var dx = pr.left + pr.width * 0.885 - (fr.left + fr.width / 2), dy = pr.top + pr.height * 0.64 - (fr.top + fr.height / 2);
        phone.animate([{ transform: 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + k.toFixed(3) + ')', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
      var first = $('.bk-opt', proofDemo) || $('.bk-body', proofDemo);
      if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
      var r = proofDemo.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight) proofDemo.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    proofBtn.addEventListener('click', function () {
      if (state === 'loading') return;
      if (state === 'ready' || state === 'failed') { show(proofDemo.hidden); return; }
      state = 'loading'; proofBtn.setAttribute('aria-busy', 'true');
      var left = 2, bad = false, t = setTimeout(function () { if (state === 'loading') fail(); }, 12000);
      function one(ok) { if (!ok) bad = true; if (--left) return; clearTimeout(t); if (state !== 'loading') return; if (bad || !$('.bk-opt', proofDemo)) fail(); else ready(); }
      var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'css/work.css';
      l.onload = function () { one(true); }; l.onerror = function () { one(false); }; doc.head.appendChild(l);
      var sc = doc.createElement('script'); sc.src = base + 'js/work.js';
      sc.onload = function () { one(true); }; sc.onerror = function () { one(false); }; doc.head.appendChild(sc);
    });
  })();

  /* About: living sculpture and the three values ------------------------------------------
     One path (activate) for hover, keyboard focus and tap. The entrance runs once per page visit and is
     followed, once, by the first value's response. */
  var about = doc.getElementById('about');
  if (about && about.querySelector('.about-art')) (function () {
    var artBox = about.querySelector('.about-art'), rows = $$('.principle[data-value]', about);
    var sculpt = null, entered = false, autoDone = false, wanted = null;
    function still() { return reduceMotion.matches || root.classList.contains('motion-paused'); }
    function artVisible() { var r = artBox.getBoundingClientRect(); return r.bottom > 80 && r.top < window.innerHeight - 80; }
    function activate(row, how) {
      if (how === 'hover' && row.classList.contains('is-active') && sculpt && sculpt.playing() === row.getAttribute('data-value')) return;
      rows.forEach(function (r) { r.classList.toggle('is-active', r === row); r.classList.remove('is-lit'); });
      if (!still()) { void row.offsetWidth; row.classList.add('is-lit'); }     // restart the divider light
      // The sculpture answers only when it can be seen; otherwise the row's own accent is the feedback.
      if (sculpt && artVisible()) sculpt.play(row.getAttribute('data-value'));
    }
    rows.forEach(function (row) {
      row.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') activate(row, 'hover'); });
      row.addEventListener('focus', function () { if (row.matches(':focus-visible')) activate(row, 'focus'); });
      row.addEventListener('click', function () { activate(row, 'tap'); });
      row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(row, 'key'); } });
    });
    function firstImpression() {
      if (!entered || autoDone) return;
      if (still()) { autoDone = true; rows[0].classList.add('is-active'); return; }
      if (!sculpt) return;                                  // waits for the live scene
      autoDone = true;
      wanted = 'v1';
      sculpt.play('enter');
    }
    function onEffectEnd(name) {
      if (name === 'enter' && wanted === 'v1') {            // first visit: the first value answers once
        wanted = null;
        if (!rows.some(function (r) { return r.classList.contains('is-active'); })) activate(rows[0], 'auto');
      }
    }
    function startSculpture() {
      // The same rendering tier as the hero: where WebGL would be software-rendered its still artwork stays.
      if (sculpt || !artBox || reduceMotion.matches || !art) return;
      if (tierCache !== 'gpu') return whenTier(function (t) { if (t === 'gpu') startSculpture(); });
      var go = function () {
        if (sculpt || !window.ArqEmblem) return;
        try {
          sculpt = window.ArqEmblem.mount(artBox, { frame: 'tall', sculpture: true, isPaused: window.ArqMotion.paused,
            onFirstFrame: function () { artBox.classList.add('is-live'); setTimeout(firstImpression, 300); },
            onLost: function () { artBox.classList.remove('is-live'); }, onEffectEnd: onEffectEnd });
        } catch (e) { sculpt = null; }
        if (sculpt) window.ArqMotion.on(function () { sculpt.wake(); });
      };
      if (window.ArqEmblem) go();
      else loadScript(art.getAttribute('data-three'), function () { loadScript(art.getAttribute('data-emblem'), go); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en, obs) { if (en[0].isIntersecting) { startSculpture(); obs.disconnect(); } }, { rootMargin: '500px 0px' }).observe(about);
      new IntersectionObserver(function (en, obs) {
        if (!en[0].isIntersecting) return;
        entered = true; about.classList.add('is-entered'); obs.disconnect(); firstImpression();
      }, { threshold: 0.3 }).observe(about);
    } else { about.classList.add('is-entered'); }
  })();

  var study = $('.about-figure--study');
  if (study && 'IntersectionObserver' in window && !reduceMotion.matches && study.getBoundingClientRect().top > window.innerHeight) {
    study.classList.add('is-dim');
    new IntersectionObserver(function (en, obs) { if (en[0].isIntersecting) { study.classList.add('is-lit'); obs.disconnect(); } }, { threshold: 0.3 }).observe(study);
  }

  /* Process: the lens film ---------------------------------------------------------------
     Plays while its frame is in view and motion is allowed; the poster (the original still) shows otherwise.
     The four stages below follow the film's clock. */
  var media = $('.process-media');
  if (media) (function () {
    var film = media.querySelector('video'), toggle = media.querySelector('.process-toggle');
    var steps = $$('#process .t-step'), line = $('#process .timeline');
    var STAGE_AT = [0, 2.0, 3.9, 7.7], GLINT_AT = 9.95;      // front opens / layers separate / mechanism / reassembly
    var inView = false, userPaused = false, loaded = false, raf = 0, lastStage = -1, glinted = false;
    function motionOff() { return reduceMotion.matches || root.classList.contains('motion-paused'); }
    function setLabel() { var playing = !film.paused; toggle.setAttribute('aria-pressed', String(!playing)); toggle.querySelector('.t').textContent = playing ? 'Pause film' : 'Play film'; }
    function mark() {
      raf = 0;
      var t = film.currentTime, s = 0;
      for (var i = 0; i < STAGE_AT.length; i++) if (t >= STAGE_AT[i]) s = i;
      if (s !== lastStage) { lastStage = s; steps.forEach(function (el, k) { el.classList.toggle('is-current', k === s); }); }
      if (t >= GLINT_AT && !glinted) { glinted = true; media.classList.add('is-glint'); }
      if (glinted && t > 0.9 && t < GLINT_AT) { glinted = false; media.classList.remove('is-glint'); }
      if (!film.paused) raf = requestAnimationFrame(mark);
    }
    function play() {
      if (!loaded) {
        loaded = true;
        $$('source', film).forEach(function (s) { s.src = s.getAttribute('data-src'); });
        film.load();
      }
      var p = film.play(); if (p && p.catch) p.catch(function () {});
    }
    function update() { if (inView && !userPaused && !motionOff()) play(); else if (!film.paused) film.pause(); }
    film.addEventListener('playing', function () { media.classList.add('is-film'); if (line) line.classList.add('is-synced'); setLabel(); if (!raf) raf = requestAnimationFrame(mark); });
    film.addEventListener('pause', setLabel);
    film.addEventListener('error', function () { media.classList.remove('is-film'); if (line) line.classList.remove('is-synced'); }, true);
    toggle.hidden = false; setLabel();
    toggle.addEventListener('click', function () {
      if (film.paused) { userPaused = false; play(); } else { userPaused = true; film.pause(); }   // a click may start it even with motion reduced
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }, { threshold: 0.35 }).observe(media);
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) { if (!film.paused) film.pause(); } else update(); });
    window.ArqMotion.on(function () { update(); });
  })();

  /* Enquiry form ---------------------------------------------------------------------- */
  var form = $('#enquiry-form');
  if (form) initForm(form);

  function initForm(form) {
    var E = CFG.enquiry || {};
    var provider = (E.provider || '').toLowerCase();
    var endpoint = E.endpoint || '';
    // Formspree can be configured by form ID alone (enquiry.formId), which is all its dashboard gives you.
    if (!endpoint && provider === 'formspree' && /^[a-z0-9]{6,20}$/i.test(E.formId || '')) endpoint = 'https://formspree.io/f/' + E.formId;
    var configured = /^https:\/\//.test(endpoint) && (provider === 'formspree' || provider === 'custom' || (provider === 'web3forms' && !!E.accessKey)) || provider === 'netlify';
    // Netlify Forms only exists on the published site: a copy opened from a folder has nowhere to send to.
    var onWeb = /^https?:$/.test(window.location.protocol);
    var statusBox = $('#form-status', form);
    var submitBtn = $('.submit-btn', form);
    var submitLabel = $('.label-text', submitBtn);
    var startedAt = Date.now();
    var pending = false;

    var LIMITS = { name: [2, 80], email: [6, 254], company: [0, 100], message: [20, 3000] };

    // Preselect a service from ?service= (service CTAs) — the visitor can still change it.
    var select = form.elements.service;
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get('service');
    wanted = ({ creative: 'custom', brand: 'custom' })[wanted] || wanted;
    if (wanted && select && $$('option', select).some(function (o) { return o.value === wanted; })) {
      select.value = wanted;
      var note = $('#service-note', form);
      if (note) { note.hidden = false; }
    }
    // Same-page service links update the select without a reload.
    $$('a[data-service]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (!select) return;
        e.preventDefault();
        var id = a.getAttribute('data-service');
        select.value = id;
        var note = $('#service-note', form); if (note) note.hidden = false;
        setError('service', '');
        try { history.pushState(null, '', '?service=' + encodeURIComponent(id) + '#enquiry'); } catch (err) {}
        doc.getElementById('enquiry').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
        setTimeout(function () { firstEmpty().focus({ preventScroll: true }); }, reduceMotion.matches ? 0 : 700);
      });
    });

    // The message draft follows the visitor between pages of the site (this tab only), so nothing typed is lost.
    var DRAFT = 'arq-enquiry-draft', msgEl = form.elements.message;
    function saveDraft() { try { if (msgEl.value) sessionStorage.setItem(DRAFT, msgEl.value); else sessionStorage.removeItem(DRAFT); } catch (err) {} }
    if (msgEl) {
      try { var draft = sessionStorage.getItem(DRAFT); if (draft && !msgEl.value) msgEl.value = draft.slice(0, 3000); } catch (err) {}
      msgEl.addEventListener('input', saveDraft);
    }
    /* A selection made elsewhere on the site arrives in the address and stays attached to the enquiry:
         Design Studio → ?reference=Name&refurl=https://…&type=website|app&category=…
         Workflows     → ?workflow=Name&wfid=1…40&wfcat=…
       It is named beside the form, written into the message as one editable sentence, and sent with the
       enquiry as its own fields (selection_type, selection, selection_url, selection_category). */
    var AUTO = /I(?:'m interested in a project like the [^\n]{1,40}? concept[^\n]{0,90}?|'m interested in an? (?:website|app) based on the [^\n]{1,60}? concept|'d like an? (?:website|app) with a similar experience to [^\n]{1,300}?, built with my own branding and content|'d like to build the [^\n]{1,90}? workflow[^\n]{0,80}? for my business)\./;
    function tidy(t, n) { return (t || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
    function safeUrl(u) { u = tidy(u, 200); return /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/[^\s"'<>]*)?$/i.test(u) ? u : ''; }
    var selection = null;
    (function () {
      var ref = tidy(params.get('reference'), 60), wf = tidy(params.get('workflow'), 60), old = tidy(params.get('design'), 40);
      var PROJECTS = {
        'ledgerline': ['Ledgerline', 'webapp', 'an invoice workflow for a finance team'],
        'maison-aurele': ['Maison Aurèle', 'web', 'a booking website for a salon'],
        'orrin-goods': ['Orrin Goods', 'web', 'an online shop with product finishes'],
        'salt-and-ember': ['Salt & Ember', 'web', 'a restaurant website with menu and reservations']
      }, pj = PROJECTS[params.get('project')];
      if (pj && !wf && !ref && !old) {
        selection = { type: 'project', label: 'Chosen project', name: pj[0], url: '', category: 'Concept project', service: pj[1],
          text: pj[0] + ' · Concept project',
          sentence: "I'm interested in a project like the " + pj[0] + ' concept (' + pj[2] + ').' };
        return;
      }
      var type = params.get('type') === 'app' ? 'app' : 'website', an = type === 'app' ? 'an app' : 'a website';
      if (wf) {
        var id = parseInt(params.get('wfid'), 10), cat = tidy(params.get('wfcat'), 50);
        selection = { type: 'workflow', label: 'Chosen workflow', name: wf, url: '', category: cat, service: 'ai',
          text: wf + (id >= 1 && id <= 99 ? ' · Workflow ' + id : '') + (cat ? ' · ' + cat : ''),
          sentence: "I'd like to build the " + wf + ' workflow' + (cat ? ' (' + cat + ')' : '') + ' for my business.' };
      } else if (ref) {
        var url = safeUrl(params.get('refurl')), rc = tidy(params.get('category'), 50);
        selection = { type: 'reference-' + type, label: 'Chosen reference', name: ref, url: url, category: rc, service: type === 'website' ? 'web' : 'webapp',
          text: ref + ' · ' + (type === 'app' ? 'App' : 'Website') + ' reference' + (rc ? ' · ' + rc : '') + (url ? ' · ' + url : ''),
          sentence: "I'd like " + an + ' with a similar experience to ' + ref + (url ? ' (' + url + ')' : '') + ', built with my own branding and content.' };
      } else if (old) {
        var oc = tidy(params.get('category'), 50);
        selection = { type: 'design-' + type, label: 'Chosen design', name: old, url: '', category: oc, service: type === 'website' ? 'web' : 'webapp',
          text: old + ' · ' + (type === 'app' ? 'App' : 'Website') + ' concept' + (oc ? ' · ' + oc : ''),
          sentence: "I'm interested in " + an + ' based on the ' + old + ' concept.' };
      }
    })();
    var dNote = $('#design-note', form);
    function clearSelection() { selection = null; if (dNote) dNote.hidden = true; }
    if (selection && msgEl) {
      var sentence = selection.sentence;
      if (!msgEl.value.trim()) msgEl.value = sentence;
      else if (AUTO.test(msgEl.value)) msgEl.value = msgEl.value.replace(AUTO, function () { return sentence; });   // an earlier choice is replaced, not stacked
      else if (msgEl.value.indexOf(sentence) === -1) msgEl.value = (msgEl.value.replace(/\s+$/, '') + '\n\n' + sentence).slice(0, 3000);
      saveDraft();
      if (selection.service && select && !select.value) select.value = selection.service;
      var refEl = form.elements.reference; if (refEl && !refEl.value) refEl.value = selection.text.slice(0, 200);
      if (dNote) {
        var kindEl = $('[data-design-kind]', dNote); if (kindEl) kindEl.textContent = selection.label;
        $('[data-design-text]', dNote).textContent = selection.name;     // the full detail is in the Reference field
        dNote.hidden = false;
        $('[data-design-clear]', dNote).addEventListener('click', function () {
          clearSelection();
          if (form.elements.reference) form.elements.reference.value = '';
          msgEl.value = msgEl.value.replace(sentence, '').replace(/^\s+|\s+$/g, '');
          saveDraft(); updateCount();
          try { history.replaceState(null, '', window.location.pathname + '#enquiry'); } catch (err) {}
          msgEl.focus();
        });
      }
    }

    // Arriving at the form from a service, project, reference or workflow link puts the cursor in the first empty field.
    function firstEmpty() {
      var order = ['name', 'email', 'company'].map(function (n) { return form.elements[n]; }).filter(Boolean);
      for (var i = 0; i < order.length; i++) if (!order[i].value) return order[i];
      return msgEl || order[0];
    }
    if (location.hash === '#enquiry' && (selection || params.get('service'))) {
      setTimeout(function () { try { firstEmpty().focus({ preventScroll: true }); } catch (err) {} }, reduceMotion.matches ? 50 : 900);
    }

    // Live character counter.
    var msg = form.elements.message, counter = $('#message-count', form);
    function updateCount() { if (counter) counter.textContent = msg.value.length + ' / ' + LIMITS.message[1]; }
    if (msg) { msg.addEventListener('input', updateCount); updateCount(); }

    if (!configured) showStatus('info', unavailableContent(false));

    function fieldWrap(name) { var el = form.elements[name]; if (!el) return null; return (el.length && !el.tagName ? el[0] : el).closest('.field'); }
    function setError(name, text) {
      var wrap = fieldWrap(name); if (!wrap) return;
      var out = $('.field-error', wrap);
      wrap.classList.toggle('has-error', !!text);
      if (out) out.textContent = text || '';
      var el = form.elements[name];
      var inputs = el.length && !el.tagName ? Array.prototype.slice.call(el) : [el];
      inputs.forEach(function (i) { if (text) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
    }
    function values() {
      return {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        company: form.elements.company.value.trim(),
        reference: form.elements.reference ? form.elements.reference.value.replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 200) : '',
        service: form.elements.service.value,
        budget: (form.querySelector('input[name="budget"]:checked') || {}).value || '',
        message: form.elements.message.value.trim(),
        website: form.elements.website ? form.elements.website.value : ''
      };
    }
    function validate(v) {
      var errs = {};
      if (v.name.length < LIMITS.name[0]) errs.name = 'Please enter your full name.';
      else if (v.name.length > LIMITS.name[1]) errs.name = 'Please keep your name under ' + LIMITS.name[1] + ' characters.';
      if (!v.email) errs.email = 'Please enter your email address.';
      else if (!validEmail(v.email) || v.email.length > LIMITS.email[1]) errs.email = 'Please enter a valid email address, like name@company.com.';
      if (v.company.length > LIMITS.company[1]) errs.company = 'Please keep the company name under ' + LIMITS.company[1] + ' characters.';
      if (!v.service) errs.service = 'Please choose the service you need.';
      if (!v.budget) errs.budget = 'Please choose a budget range, or "I\'m not sure yet".';
      if (v.message.length < LIMITS.message[0]) errs.message = 'Please tell us a little more about the project (at least ' + LIMITS.message[0] + ' characters).';
      else if (v.message.length > LIMITS.message[1]) errs.message = 'Please shorten the description to ' + LIMITS.message[1] + ' characters.';
      return errs;
    }
    ['name', 'email', 'company', 'service', 'message'].forEach(function (n) {
      var el = form.elements[n]; if (!el) return;
      el.addEventListener('blur', function () {
        if (!fieldWrap(n).classList.contains('has-error') && !el.value) return;
        var errs = validate(values()); setError(n, errs[n]);
      });
      el.addEventListener('input', function () {
        if (fieldWrap(n).classList.contains('has-error')) { var errs = validate(values()); setError(n, errs[n]); }
      });
    });
    $$('input[name="budget"]', form).forEach(function (r) { r.addEventListener('change', function () { setError('budget', ''); }); });

    function setPending(on) {
      pending = on;
      submitBtn.disabled = on;
      submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
      if (submitLabel) submitLabel.textContent = on ? 'Sending…' : 'Send enquiry';
    }
    function showStatus(kind, html) {
      statusBox.className = 'form-status form-status--' + kind;
      statusBox.innerHTML = html;
      statusBox.hidden = false;
      var retry = $('[data-retry]', statusBox);
      if (retry) retry.addEventListener('click', function () { form.requestSubmit ? form.requestSubmit() : submit(); });
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function mailtoFromForm() {
      var v = values();
      var body = 'Name: ' + v.name + '\nEmail: ' + v.email + (v.company ? '\nCompany: ' + v.company : '') +
        '\nService: ' + (select.options[select.selectedIndex] || {}).text + '\nBudget: ' + v.budget +
        (selection ? '\n' + selection.label + ': ' + selection.text : '') + '\n\n' + v.message;
      return 'mailto:' + email + '?subject=' + encodeURIComponent('Project enquiry from ' + (v.name || 'the website')) + '&body=' + encodeURIComponent(body);
    }
    function unavailableContent(afterSubmit) {
      var h = '<h3>' + (afterSubmit ? 'Your enquiry was not sent' : 'Online enquiries are not connected yet') + '</h3>' +
        '<p>' + (afterSubmit ? 'The enquiry form is not connected to a mailbox yet, so nothing was sent. Your details are still in the form.' :
        'You can fill in the form, but it can\'t deliver messages until the studio connects it to a mailbox.') + '</p>';
      if (email) h += '<div class="actions"><a class="btn btn--small btn--light" href="' + esc(afterSubmit ? mailtoFromForm() : 'mailto:' + email) + '">' + (afterSubmit ? 'Send it by email instead' : 'Email ' + esc(email)) + '</a></div>';
      return h;
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); submit(); });

    function submit() {
      if (pending) return; // duplicate clicks while a request is in flight
      var v = values();
      var errs = validate(v);
      ['name', 'email', 'company', 'service', 'budget', 'message'].forEach(function (n) { setError(n, errs[n]); });
      var firstBad = Object.keys(errs)[0];
      if (firstBad) {
        showStatus('error', '<h3>Please check ' + (Object.keys(errs).length === 1 ? 'one field' : Object.keys(errs).length + ' fields') + '</h3><p>The highlighted fields need attention before we can send your enquiry.</p>');
        var el = form.elements[firstBad]; (el.length && !el.tagName ? el[0] : el).focus();
        return;
      }
      if (v.website) { // honeypot filled: almost certainly a bot. Do not send.
        showStatus('success', '<h3>Thank you</h3><p>Your enquiry has been received.</p>');
        return;
      }
      // Bot guard: a send within 2.5 s of the form starting waits out the rest quietly (autofill users never see an error).
      var early = 2500 - (Date.now() - startedAt);
      if (early > 0) { pending = true; setTimeout(function () { pending = false; submit(); }, early); return; }
      if (!configured) { showStatus('info', unavailableContent(true)); statusBox.focus(); return; }
      if (provider === 'netlify' && !onWeb) {
        showStatus('info', '<h3>Your enquiry was not sent</h3><p>This is a local copy of the site. The enquiry form sends from the published website only. Your details are still in the form.</p>' +
          (email ? '<div class="actions"><a class="btn btn--small btn--light" href="' + esc(mailtoFromForm()) + '">Send it by email instead</a></div>' : ''));
        statusBox.focus(); return;
      }

      var payload, headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
      var serviceLabel = (select.options[select.selectedIndex] || {}).text;
      if (provider === 'web3forms') {
        payload = { access_key: E.accessKey, subject: E.subject, from_name: 'ARQOLUME website', replyto: v.email, name: v.name, email: v.email, company: v.company, service: serviceLabel, budget: v.budget, reference: v.reference, message: v.message, botcheck: '' };
      } else {
        payload = { name: v.name, email: v.email, _replyto: v.email, company: v.company, service: serviceLabel, service_id: v.service, budget: v.budget, reference: v.reference, message: v.message, _subject: E.subject, _gotcha: '' };
      }
      // The reference or workflow the visitor chose travels as its own fields, as well as in the message.
      if (selection) { payload.selection_type = selection.type; payload.selection = selection.name; payload.selection_url = selection.url; payload.selection_category = selection.category; }
      payload.page = window.location.pathname.split('/').slice(-1)[0] || 'index.html';
      var target = endpoint, body = JSON.stringify(payload);
      if (provider === 'netlify') {
        // Netlify Forms takes a normal form post to the site itself. Field names match the form in index.html,
        // which is where Netlify learns them when the site is deployed.
        var fields = { 'form-name': form.getAttribute('name') || 'arqolume-enquiries', subject: E.subject || '', name: v.name, email: v.email, company: v.company, service: serviceLabel, budget: v.budget, reference: v.reference, message: v.message,
          selection_type: payload.selection_type || '', selection: payload.selection || '', selection_url: payload.selection_url || '', selection_category: payload.selection_category || '', page: payload.page, website: '' };
        target = '/'; headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        body = Object.keys(fields).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(fields[k]); }).join('&');
      }

      if (provider === 'web3forms') {
        // Web3Forms refuses the permission check a browser makes before a JSON post, so the enquiry goes as plain
        // form fields (their documented form-data method), which needs no such check.
        var fd = new FormData();
        Object.keys(payload).forEach(function (k) { if (k !== 'botcheck') fd.append(k, payload[k] == null ? '' : payload[k]); });
        body = fd; headers = { 'Accept': 'application/json' };
      }

      setPending(true);
      showStatus('info', '<h3>Sending your enquiry…</h3><p>Please keep this page open.</p>');
      var controller = 'AbortController' in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

      fetch(target, { method: 'POST', headers: headers, body: body, signal: controller ? controller.signal : undefined })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
        })
        .then(function (r) {
          clearTimeout(timer);
          var accepted = r.res.ok && (provider === 'netlify' || r.data.ok === true || r.data.success === true);      // Netlify answers a stored submission with 200 and a page, not JSON
          if (accepted) {
            setPending(false);
            form.reset(); updateCount(); saveDraft(); clearSelection();
            try { history.replaceState(null, '', window.location.pathname + '#enquiry'); } catch (err) {}
            showStatus('success', '<h3>Thank you, ' + esc(v.name.split(' ')[0]) + '. Your enquiry has been received.</h3><p>We reply to every enquiry personally, usually within two working days, at <strong>' + esc(v.email) + '</strong>.</p>');
            statusBox.focus();
            return;
          }
          var reason = '';
          if (r.data && r.data.errors && r.data.errors.length) reason = r.data.errors.map(function (x) { return x.message; }).join(' ');
          else if (r.data && r.data.message && !r.data.success) reason = r.data.message;
          fail(reason ? 'The form service replied: ' + reason : 'The form service did not accept the enquiry (status ' + r.res.status + ').');
        })
        .catch(function (err) {
          clearTimeout(timer);
          fail(err && err.name === 'AbortError' ? 'The connection timed out.' : 'We couldn\'t reach the form service. Please check your connection.');
        });
    }
    function fail(reason) {
      setPending(false);
      var h = '<h3>Your enquiry was not sent</h3><p>' + esc(reason) + ' Your details are still in the form.</p><div class="actions"><button type="button" class="btn btn--small btn--light" data-retry>Try again</button>';
      if (email) h += '<a class="btn btn--small" href="' + esc(mailtoFromForm()) + '">Send it by email instead</a>';
      h += '</div>';
      showStatus('error', h);
      statusBox.focus();
    }
  }
})();
