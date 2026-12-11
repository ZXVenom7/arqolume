/* ARQOLUME Our Work page — live device stage.
   Four concept demo sites run as same-folder iframes at real viewports (laptop 1280×723, phone 390×880),
   scaled into the screens of the hardware photos. Iframes load only near the viewport, only for the
   devices on screen, and are released when a project or device is no longer shown. */
(function () {
  'use strict';
  var root = document.documentElement;
  var box = document.querySelector('[data-showcase]');
  if (!box) return;

  var WORK = box.getAttribute('data-work-base'), ASSETS = box.getAttribute('data-asset-base') || '';   // paths relative to the page
  if (WORK === null) WORK = 'work/';

  var PROJECTS = {
    'maison-aurele': { name: 'Maison Aurèle', sector: 'Luxury beauty salon · Booking',
      desc: 'Ivory, burgundy lacquer and a booking flow that only offers times long enough for the treatment a guest picks.',
      tryIt: 'Pick a treatment, then explore appointment times.' },
    'salt-and-ember': { name: 'Salt & Ember', sector: 'Modern restaurant · Mobile menu',
      desc: 'A phone-first page that answers what hungry guests ask: what’s cooking, are you open right now, and where are you?',
      tryIt: 'Browse a menu section, then check opening hours or directions.' },
    'ledgerline': { name: 'Ledgerline', sector: 'Technology startup · Product site',
      desc: 'A product site for a fictional invoice-automation tool, built around one workflow a finance team can follow in seconds.',
      tryIt: 'Step an invoice from capture through extraction and matching to approval.' },
    'orrin-goods': { name: 'Orrin Goods', sector: 'E-commerce brand · Product page',
      desc: 'A leather-goods product page where imagery, colour choice and honest details work together to support the decision.',
      tryIt: 'Change the tote’s colour, then switch the size and watch the stock note.' }
  };

  var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
  var panel = box.querySelector('[role="tabpanel"]');
  var shell = box.querySelector('[data-sc-shell]');
  var stage = box.querySelector('.sc-stage');
  var rig = box.querySelector('.sc-rig');
  var status = box.querySelector('.sc-status');
  var expandBtn = box.querySelector('[data-sc="expand"]');
  var closeBtn = box.querySelector('[data-sc="close"]');
  var resetBtn = box.querySelector('[data-sc="reset"]');
  var tryBtn = box.querySelector('[data-sc="try"]'), exitBtn = box.querySelector('[data-sc="exit"]');
  var catches = [].slice.call(box.querySelectorAll('.dev-catch'));
  var switchBtns = [].slice.call(box.querySelectorAll('[data-dev]'));
  var devs = {};
  [].slice.call(box.querySelectorAll('[data-dev-box]')).forEach(function (d) {
    var scr = d.querySelector('.dev-scr');
    devs[d.getAttribute('data-dev-box')] = { el: d, scr: scr, vp: d.querySelector('.dev-vp'), poster: d.querySelector('.dev-poster'),
      vw: +scr.getAttribute('data-vw'), vh: +scr.getAttribute('data-vh'), frame: null };
  });

  var wideQ = window.matchMedia('(min-width: 760px)');
  var fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionPaused = function () { return reduceQ.matches || (window.ArqMotion && window.ArqMotion.paused()); };

  var state = { project: 'maison-aurele', show: 'phone', expanded: false, armed: false, exploring: false };

  var HOME = ASSETS;   // site root relative to this page
  function demoUrl(slug) { return WORK + slug + '/demo/index.html'; }
  function kindName(k) { return k === 'laptop' ? 'desktop' : 'mobile'; }
  function needed() { return state.expanded || !wideQ.matches ? [state.show] : ['laptop', 'phone']; }

  /* Scale each real-size viewport into its screen. */
  function fit(k) { var d = devs[k]; var w = d.scr.clientWidth; if (w) d.vp.style.setProperty('--s', (w / d.vw).toFixed(5)); }
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function () { Object.keys(devs).forEach(fit); });
    Object.keys(devs).forEach(function (k) { ro.observe(devs[k].scr); });
  } else { window.addEventListener('resize', function () { Object.keys(devs).forEach(fit); }); }
  Object.keys(devs).forEach(fit);

  function setPoster(k) {
    var d = devs[k], src = ASSETS + 'assets/img/stage/poster-' + state.project + '-' + kindName(k) + '.webp';
    if (d.poster.getAttribute('src') !== src) d.poster.src = src;
  }
  function release(k) {
    var d = devs[k];
    if (d.frame) { d.frame.src = 'about:blank'; d.frame.remove(); d.frame = null; }
    d.scr.classList.remove('is-loaded');
  }
  function load(k, force) {
    var d = devs[k], url = demoUrl(state.project);
    if (d.frame && !force && d.frame.getAttribute('data-src') === url) return;
    release(k);
    setPoster(k);
    var f = document.createElement('iframe');
    f.setAttribute('data-src', url);
    f.title = PROJECTS[state.project].name + ' demo website, ' + (k === 'laptop' ? 'desktop view in the laptop' : 'mobile view in the phone');
    f.addEventListener('load', function () {
      if (f.getAttribute('src') === 'about:blank' || d.frame !== f) return;
      setTimeout(function () { if (d.frame === f) d.scr.classList.add('is-loaded'); }, 120);
    });
    gate(f, state.exploring);
    f.src = url;
    d.vp.appendChild(f);
    d.frame = f;
  }
  function sync(force) {
    var need = needed();
    Object.keys(devs).forEach(function (k) {
      setPoster(k);
      if (state.armed && need.indexOf(k) > -1) load(k, force); else release(k);
    });
    stage.setAttribute('data-show', state.show);
    switchBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-dev') === state.show)); });
  }

  /* Outside Explore mode a demo cannot take the pointer, the wheel or keyboard focus: the transparent
     .dev-catch button lies over each screen, and the frame is out of the tab order. (The frame itself is
     never made inert or pointer-events:none: Chromium keeps routing the wheel past a frame that started
     out that way.) */
  function gate(frame, open) {
    frame.tabIndex = open ? 0 : -1;
    if (open) frame.removeAttribute('aria-hidden'); else frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('data-gate', open ? 'open' : 'closed');
  }

  /* Explore mode: the visitor steps into the demo on purpose and steps out with Exit demo or Escape. */
  function setExploring(on, opts) {
    opts = opts || {};
    state.exploring = on;
    shell.classList.toggle('is-exploring', on);
    exitBtn.hidden = !on;
    Object.keys(devs).forEach(function (k) { if (devs[k].frame) gate(devs[k].frame, on); });
    if (on) {
      tilt(0, 0);                                           // the device holds still while it is being used
      var k = opts.device && devs[opts.device].frame ? opts.device : needed()[0];
      if (!state.expanded && devs[k].frame) { try { devs[k].frame.focus({ preventScroll: true }); } catch (e) { devs[k].frame.focus(); } }
      status.textContent = 'Inside the ' + PROJECTS[state.project].name + ' demo. Press Escape or Exit demo to leave.';
    } else {
      if (opts.focus) back().focus({ preventScroll: true });
      if (!opts.quiet) status.textContent = 'Left the demo.';
    }
  }
  var enteredAt = 0;   // a deliberate entry is not undone by a scroll report that was already on its way
  function explore(device) {
    enteredAt = performance.now();
    if (!state.armed) { state.armed = true; sync(); }
    if (!wideQ.matches) { if (device) state.show = device; expand(); return; }   // small screens: straight to the expanded view
    setExploring(true, { device: device });
  }
  /* The control that opened the demo gets focus back when the visitor leaves it. */
  var opener = null;
  function back() { var o = opener && opener.isConnected && opener.offsetParent !== null ? opener : tryBtn; opener = null; return o; }
  function reveal() { var y = shell.getBoundingClientRect().top; if (y < 70 || y > window.innerHeight * 0.45) window.scrollBy({ top: y - 96, behavior: motionPaused() ? 'auto' : 'smooth' }); }
  if (tryBtn) tryBtn.addEventListener('click', function () { opener = tryBtn; if (wideQ.matches) reveal(); explore(); });
  exitBtn.addEventListener('click', function () { setExploring(false, { focus: true }); });
  catches.forEach(function (b) { b.addEventListener('click', function () { opener = b; explore(b.getAttribute('data-catch')); }); });

  /* Project selection (tabs with arrow keys, automatic activation). */
  function select(i, focus) {
    var tab = tabs[i], slug = tab.getAttribute('data-project'), p = PROJECTS[slug];
    tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; });
    if (focus) tab.focus();
    var row = tab.parentNode; if (row.scrollWidth > row.clientWidth + 1) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'auto' });
    if (slug === state.project && (state.armed ? devs[needed()[0]].frame : true)) return;
    state.project = slug;
    if (state.exploring && !state.expanded) setExploring(false, { quiet: true });   // a new project arrives fresh
    panel.setAttribute('aria-labelledby', tab.id);
    [].slice.call(box.querySelectorAll('[data-sc-text]')).forEach(function (n) {
      var key = n.getAttribute('data-sc-text'); n.textContent = key === 'try' ? p.tryIt : p[key];
    });
    var dl = box.querySelector('[data-sc-link="demo"]'); dl.href = demoUrl(slug); dl.setAttribute('aria-label', 'Open the ' + p.name + ' demo as a full page');
    box.querySelector('[data-sc-link="start"]').href = HOME + 'index.html?project=' + slug + '#enquiry';
    box.querySelector('[data-sc-link="case"]').href = WORK + slug + '/index.html';
    sync();
    settle();
    status.textContent = p.name + ' preview loaded.';
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n == null) return;
      e.preventDefault();
      select((n + tabs.length) % tabs.length, true);
    });
  });

  /* The hardware settles when the project changes. */
  function settle() {
    if (motionPaused() || !rig.animate || state.expanded) return;
    [devs.laptop.el, devs.phone.el].forEach(function (el, i) {
      el.animate([{ translate: '0 0' }, { translate: '0 ' + (i ? 10 : 6) + 'px' }, { translate: '0 0' }],
        { duration: 650, delay: i * 70, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }

  /* Device switch (narrow screens and expanded view). */
  switchBtns.forEach(function (b) {
    b.addEventListener('click', function () { state.show = b.getAttribute('data-dev'); sync(); status.textContent = 'Showing the ' + state.show + ' preview.'; });
  });
  resetBtn.addEventListener('click', function () { sync(true); status.textContent = 'Preview reset to the start of the ' + PROJECTS[state.project].name + ' demo.'; });

  /* Expanded view: a modal layer; everything else on the page is inert until it closes. */
  var inerted = [];
  function setInert(on) {
    if (on) {
      var n = shell;
      while (n && n !== document.body) {
        [].slice.call(n.parentNode.children).forEach(function (sib) {
          if (sib !== n && !sib.inert && sib.tagName !== 'SCRIPT') { sib.inert = true; inerted.push(sib); }
        });
        n = n.parentNode;
      }
    } else { inerted.forEach(function (s) { s.inert = false; }); inerted = []; }
  }
  function expand() {
    if (state.expanded) return;
    state.expanded = true; state.armed = true;
    if (wideQ.matches) state.show = 'laptop';
    shell.classList.add('is-expanded');
    shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-modal', 'true');
    shell.setAttribute('aria-label', PROJECTS[state.project].name + ' preview, expanded');
    root.classList.add('sc-locked');
    closeBtn.hidden = false;
    setInert(true);
    tilt(0, 0);
    sync();
    setExploring(true);
    closeBtn.focus();
  }
  function collapse() {
    if (!state.expanded) return;
    state.expanded = false;
    shell.classList.remove('is-expanded');
    shell.removeAttribute('role'); shell.removeAttribute('aria-modal'); shell.removeAttribute('aria-label');
    root.classList.remove('sc-locked');
    closeBtn.hidden = true;
    setInert(false);
    if (wideQ.matches) state.show = 'phone';
    setExploring(false, { quiet: true });
    sync();
    back().focus();
  }
  expandBtn.addEventListener('click', expand);
  /* #project=slug in the address picks a project; only a click steps into it. */
  function indexOf(slug) { for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('data-project') === slug) return i; return -1; }
  closeBtn.addEventListener('click', collapse);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (state.expanded) { e.preventDefault(); collapse(); }
    else if (state.exploring) { e.preventDefault(); setExploring(false, { focus: true }); }
  });

  /* Escape pressed inside a preview hands keyboard focus back to the page. */
  window.addEventListener('message', function (e) {
    if (!e.data || e.data.arq !== 'escape') return;
    var from = Object.keys(devs).filter(function (k) { return devs[k].frame && devs[k].frame.contentWindow === e.source; })[0];
    if (!from) return;
    if (state.expanded) { collapse(); return; }
    if (state.exploring) setExploring(false, { focus: true });
  });

  /* Tilt on fine pointers; it stops while the pointer or keyboard focus is inside a screen. */
  var interacting = false, raf = 0, target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  function tilt(x, y) { target.x = x; target.y = y; if (!raf) raf = requestAnimationFrame(step); }
  function step() {
    raf = 0;
    cur.x += (target.x - cur.x) * 0.12; cur.y += (target.y - cur.y) * 0.12;
    if (Math.abs(target.x - cur.x) < 0.01 && Math.abs(target.y - cur.y) < 0.01) { cur.x = target.x; cur.y = target.y; }
    if (cur.x === 0 && cur.y === 0) { rig.style.removeProperty('--rx'); rig.style.removeProperty('--ry'); }
    else { rig.style.setProperty('--rx', cur.x.toFixed(3) + 'deg'); rig.style.setProperty('--ry', cur.y.toFixed(3) + 'deg'); }
    if (cur.x !== target.x || cur.y !== target.y) raf = requestAnimationFrame(step);
  }
  stage.addEventListener('pointermove', function (e) {
    if (!fineQ.matches || motionPaused() || interacting || state.exploring || state.expanded || !wideQ.matches) return;
    var r = stage.getBoundingClientRect();
    var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    tilt(-ny * 4, nx * 5);
  });
  stage.addEventListener('pointerleave', function () { tilt(0, 0); });
  Object.keys(devs).forEach(function (k) {
    devs[k].scr.addEventListener('pointerenter', function () { interacting = true; tilt(0, 0); });
    devs[k].scr.addEventListener('pointerleave', function () { interacting = document.activeElement && document.activeElement.tagName === 'IFRAME'; });
  });
  window.addEventListener('blur', function () {
    setTimeout(function () { if (document.activeElement && stage.contains(document.activeElement)) { interacting = true; tilt(0, 0); } }, 0);
  });
  window.addEventListener('focus', function () { interacting = false; });
  if (window.ArqMotion) window.ArqMotion.on(function (p) { if (p) tilt(0, 0); });

  /* Lazy start: arm (create iframes) shortly before the stage scrolls into view, play the arrival once. */
  function arm() {
    if (state.armed) return;
    state.armed = true;
    sync();
  }
  function arrive() {
    if (stage.classList.contains('is-arrived')) return;
    if (motionPaused()) { stage.classList.add('is-arrived'); return; }
    stage.classList.add('is-arriving');
    requestAnimationFrame(function () { requestAnimationFrame(function () { stage.classList.add('is-arrived'); }); });
    setTimeout(function () { stage.classList.remove('is-arriving'); }, 2400);
  }
  if ('IntersectionObserver' in window) {
    if (!motionPaused()) stage.classList.add('is-armed');
    new IntersectionObserver(function (es, obs) { if (es[0].isIntersecting) { arm(); obs.disconnect(); } }, { rootMargin: '400px 0px' }).observe(stage);
    new IntersectionObserver(function (es, obs) { if (es[0].isIntersecting) { arrive(); obs.disconnect(); } }, { threshold: 0.25 }).observe(stage);
    // Scrolling the stage away ends Explore mode, so the page never stays captured by a demo out of sight.
    new IntersectionObserver(function (es) { if (!es[0].isIntersecting && state.exploring && !state.expanded && performance.now() - enteredAt > 800) setExploring(false, { quiet: true }); }).observe(stage);
  } else { arm(); stage.classList.add('is-arrived'); }

  var onWide = function () { if (!state.expanded) state.show = wideQ.matches ? 'phone' : state.show; sync(); tilt(0, 0); };
  if (wideQ.addEventListener) wideQ.addEventListener('change', onWide); else wideQ.addListener(onWide);
  sync();
  var picked = /^#project=([a-z-]+)$/.exec(window.location.hash || ''), pi = picked ? indexOf(picked[1]) : -1;
  if (pi > 0) select(pi);
  window.addEventListener('hashchange', function () { var m = /^#project=([a-z-]+)$/.exec(window.location.hash || ''), i = m ? indexOf(m[1]) : -1; if (i > -1) select(i); });
})();
