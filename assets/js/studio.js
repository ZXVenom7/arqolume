/* ARQOLUME Design Studio — the device stage for the 60 concepts.
   One chosen concept runs as a live interface inside the laptop and phone hardware (the same artwork and
   screen positions as the Our Work stage). Websites mount twice, once per device, each laid out for its own
   screen width; apps mount in the phone only. Only the selected concept and the devices on show are mounted:
   the previous one is destroyed, timers and listeners included, before the next arrives.
   Depends on site.js, previews-core.js, the two concept files and previews-gallery.js. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var P = window.ArqPreviews, G = P && P.gallery;
  var view = doc.querySelector('[data-studio-stage]'), browse = doc.querySelector('[data-studio-browse]');
  if (!P || !G || !view || !browse) return;

  var shell = view.querySelector('[data-ds-shell]'), stage = view.querySelector('.sc-stage'), rig = view.querySelector('.sc-rig');
  var status = view.querySelector('.sc-status'), credit = view.querySelector('[data-ds-credit]'), more = view.querySelector('[data-ds-more]');
  var enquire = view.querySelector('[data-ds-link="enquire"]'), nameEl = view.querySelector('#ds-name');
  var btn = {}; [].slice.call(view.querySelectorAll('[data-ds]')).forEach(function (b) { btn[b.getAttribute('data-ds')] = b; });
  var switchBtns = [].slice.call(view.querySelectorAll('[data-dev]'));
  var devs = {};
  [].slice.call(view.querySelectorAll('[data-dev-box]')).forEach(function (el) {
    devs[el.getAttribute('data-dev-box')] = { el: el, scr: el.querySelector('.dev-scr'), host: el.querySelector('[data-ds-screen]'), ctl: null };
  });

  var wideQ = window.matchMedia('(min-width: 760px)');
  var fineQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduceQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  function paused() { return root.classList.contains('motion-paused'); }
  function still() { return reduceQ.matches || paused(); }

  var cur = null;            // the selected concept: { id, d }
  var token = 0;             // rises with every selection; late work from an older selection checks it and stops
  var show = 'phone';        // device on show when only one fits (small screens, expanded view)
  var expanded = false, onScreen = true;
  var left = null;           // where the visitor was in the catalogue: { y, id }

  function isWeb() { return cur && cur.d.kind === 'web'; }
  function needed() {
    if (!cur) return [];
    if (!isWeb()) return ['phone'];
    return wideQ.matches && !expanded ? ['laptop', 'phone'] : [show];
  }
  function typeName(d) { return d.kind === 'web' ? 'website' : 'app'; }
  function href(id) { return '#concept=' + id; }
  function idFromHash() { var m = /^#concept=([\w-]+)/.exec(location.hash); return m && P.map[m[1]] ? m[1] : null; }

  /* ---- Mounting ---------------------------------------------------------------------------- */
  function copy(s) { var o = {}; for (var k in s) o[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; return o; }
  function liveNow() { return onScreen && !doc.hidden && (reduceQ.matches || !paused()); }
  function release(k) {
    var d = devs[k];
    if (d.ctl) { d.ctl.destroy(); d.ctl = null; }
    d.host.innerHTML = '';
    d.scr.classList.remove('is-loaded');
  }
  function mount(k, state) {
    var d = devs[k], c = cur.d, my = token;
    release(k);
    d.host.setAttribute('aria-label', 'ARQOLUME study after ' + c.ref + ', ' + (k === 'laptop' ? 'laptop view' : 'phone view'));
    d.ctl = P.mount(d.host, c, {
      interactive: true, narrow: c.kind === 'web' && k === 'phone',
      // What a visitor does on one device shows on the other: both screens are the same site.
      onChange: function (s) {
        if (my !== token) return;
        Object.keys(devs).forEach(function (o) { if (o !== k && devs[o].ctl) devs[o].ctl.sync(copy(s)); });
      }
    });
    if (state) d.ctl.sync(copy(state));
    d.ctl.live(liveNow());
    // The screen lights once the concept's photograph is ready; a slow image from an older choice is ignored.
    var done = function () { if (my === token && devs[k].ctl === d.ctl) d.scr.classList.add('is-loaded'); };
    if (c.img) { var im = new Image(); im.onload = im.onerror = done; im.src = '../assets/img/previews/' + c.img + '.webp'; setTimeout(done, 1500); }
    else done();
  }
  /* Bring the mounted devices in line with what should be on show, keeping the visitor's state. */
  function sync(fresh) {
    var need = needed(), state = null;
    if (!fresh) Object.keys(devs).forEach(function (k) { if (devs[k].ctl && !state) state = devs[k].ctl.get(); });
    Object.keys(devs).forEach(function (k) {
      if (need.indexOf(k) === -1) release(k);
      else if (fresh || !devs[k].ctl) mount(k, state);
    });
    stage.setAttribute('data-show', isWeb() ? show : 'phone');
    stage.scrollLeft = 0;                                   // phones pan the enlarged laptop sideways: start at its left edge
    shell.setAttribute('data-kind', cur ? cur.d.kind : 'web');
    switchBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-dev') === show)); });
  }
  function setLive() { var on = liveNow(); Object.keys(devs).forEach(function (k) { if (devs[k].ctl) devs[k].ctl.live(on); }); }

  /* ---- Selecting a concept ------------------------------------------------------------------- */
  function text(key, value) { [].slice.call(view.querySelectorAll('[data-ds-text="' + key + '"]')).forEach(function (n) { n.textContent = value; }); }
  function fill() {
    var d = cur.d, cat = G.catLabel(d), sibs = G.siblings(d.id), i = sibs.indexOf(d), kind = typeName(d);
    text('name', d.ref); text('line', d.take); text('hint', d.hint);
    text('cat', cat + ' · ' + (d.kind === 'web' ? 'Website' : 'App'));
    text('catname', cat + ' ' + (d.kind === 'web' ? 'websites' : 'apps'));
    text('pos', (i + 1) + ' of ' + sibs.length);
    text('study', '“' + d.study + '” is an original ARQOLUME study in this direction, built with sample content. It uses no code, images, text or logos from ' + d.ref + '.');
    text('flag', 'ARQOLUME study · after ' + d.ref);
    var visit = view.querySelector('[data-ds-link="visit"]');
    visit.href = d.url; visit.textContent = 'Visit ' + d.ref + ' ↗';
    visit.setAttribute('aria-label', 'Visit ' + d.ref + ' at ' + d.host + ' (third-party site, opens in a new tab)');
    // The enquiry carries the reference's name and address, its type and its category.
    enquire.href = '../index.html?reference=' + encodeURIComponent(d.ref) + '&refurl=' + encodeURIComponent(d.url) + '&type=' + kind + '&category=' + encodeURIComponent(cat) + '#enquiry';
    enquire.setAttribute('aria-label', 'Build something like ' + d.ref + ' for my business');
    credit.textContent = d.ref + ' is a third-party ' + (d.kind === 'web' ? 'website' : 'app') + '. ARQOLUME did not build it and is not affiliated with it; its name and trademarks belong to its owner. We use it as a design reference only and build every project from the client’s own brand, content and assets.';
    more.innerHTML = '';
    sibs.forEach(function (x) {
      var b = doc.createElement('a'); b.className = 'ds-chip'; b.href = href(x.id); b.textContent = x.ref;
      if (x === d) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function (e) { e.preventDefault(); if (x !== cur.d) select(x.id, { push: true, top: true }); });
      more.appendChild(b);
    });
    btn.prev.disabled = btn.next.disabled = sibs.length < 2;
    doc.title = d.ref + ' — ' + cat + ' ' + kind + ' reference | ARQOLUME Design Studio';
  }
  function showStage() {
    if (!view.hidden) return;
    G.stop(); G.busy = true;
    browse.hidden = true; view.hidden = false;
  }
  /* select(id): the one way a concept reaches the stage. Screens, title, instruction and enquiry link all
     change in this one synchronous step, so they can never disagree. */
  function select(id, opts) {
    opts = opts || {};
    var d = P.map[id]; if (!d) return false;
    if (cur && cur.id === id && !view.hidden) return true;
    token++;
    if (view.hidden) left = { y: window.pageYOffset, id: id, known: !opts.direct };
    if (expanded) collapse(true);
    cur = { id: id, d: d };
    if (d.kind === 'web' && !wideQ.matches) show = 'phone';      // small screens open in the touch-sized phone layout
    showStage();
    fill();
    sync(true);
    if (opts.push) { try { history.pushState({ concept: id }, '', href(id)); } catch (e) {} }
    if (opts.top !== false) window.scrollTo(0, 0);
    arrive();
    if (opts.focus !== false) nameEl.focus({ preventScroll: true });
    status.textContent = 'The study after ' + d.ref + ' is on the ' + (d.kind === 'web' ? (needed().length > 1 ? 'laptop and the phone' : show) : 'phone') + '.';
    return true;
  }

  /* Back to designs: the catalogue returns exactly as it was left, on the card of the design just viewed. */
  function back(opts) {
    opts = opts || {};
    if (view.hidden) return;
    token++;
    if (expanded) collapse(true);
    var id = cur ? cur.id : null;
    Object.keys(devs).forEach(release);
    cur = null;
    view.hidden = true; browse.hidden = false; G.busy = false;
    doc.title = pageTitle;
    if (opts.push) { try { history.pushState(null, '', '#previews'); } catch (e) {} }
    var card = id ? G.reveal(id) : null;
    var place = function () {
      if (left && left.known) window.scrollTo(0, left.y);
      if (card) {
        var r = card.getBoundingClientRect();
        if (!left || !left.known || r.top < 90 || r.bottom > window.innerHeight - 10) card.scrollIntoView({ block: 'center' });
        card.focus({ preventScroll: true });
      }
    };
    place(); requestAnimationFrame(place);
  }

  /* ---- Controls -------------------------------------------------------------------------------- */
  function step(n) { var s = G.siblings(cur.id), i = s.indexOf(cur.d); select(s[(i + n + s.length) % s.length].id, { push: true, top: false, focus: false }); }
  btn.back.addEventListener('click', function () { back({ push: true }); });
  btn.prev.addEventListener('click', function () { step(-1); });
  btn.next.addEventListener('click', function () { step(1); });
  btn.reset.addEventListener('click', function () {
    Object.keys(devs).forEach(function (k) { if (devs[k].ctl) devs[k].ctl.reset(); });
    status.textContent = 'The study reset to its starting state.';
  });
  switchBtns.forEach(function (b) {
    b.addEventListener('click', function () { show = b.getAttribute('data-dev'); sync(); status.textContent = 'Showing the study on the ' + show + '.'; });
  });

  /* Expanded view: the same concept, one device at full size; the rest of the page is inert until it closes. */
  var inerted = [];
  function setInert(on) {
    if (on) {
      var n = shell;
      while (n && n !== doc.body) {
        [].slice.call(n.parentNode.children).forEach(function (sib) { if (sib !== n && !sib.inert && sib.tagName !== 'SCRIPT') { sib.inert = true; inerted.push(sib); } });
        n = n.parentNode;
      }
    } else { inerted.forEach(function (s) { s.inert = false; }); inerted = []; }
  }
  function expand() {
    if (expanded || !cur) return;
    expanded = true;
    if (isWeb() && wideQ.matches) show = 'laptop';
    shell.classList.add('is-expanded');
    shell.setAttribute('role', 'dialog'); shell.setAttribute('aria-modal', 'true'); shell.setAttribute('aria-label', 'Study after ' + cur.d.ref + ', expanded');
    root.classList.add('sc-locked');
    btn.close.hidden = false;
    setInert(true); tilt(0, 0);
    sync();
    btn.close.focus();
  }
  function collapse(quiet) {
    if (!expanded) return;
    expanded = false;
    shell.classList.remove('is-expanded');
    shell.removeAttribute('role'); shell.removeAttribute('aria-modal'); shell.removeAttribute('aria-label');
    root.classList.remove('sc-locked');
    btn.close.hidden = true;
    setInert(false);
    if (wideQ.matches) show = 'phone';
    if (!quiet) { sync(); btn.expand.focus(); }
  }
  btn.expand.addEventListener('click', expand);
  btn.close.addEventListener('click', function () { collapse(); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && expanded) { e.preventDefault(); collapse(); } });

  /* ---- Hardware motion (as on the Our Work stage) ------------------------------------------------ */
  var raf = 0, target = { x: 0, y: 0 }, at = { x: 0, y: 0 }, inside = false;
  function tilt(x, y) { target.x = x; target.y = y; if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    at.x += (target.x - at.x) * 0.12; at.y += (target.y - at.y) * 0.12;
    if (Math.abs(target.x - at.x) < 0.01 && Math.abs(target.y - at.y) < 0.01) { at.x = target.x; at.y = target.y; }
    if (at.x === 0 && at.y === 0) { rig.style.removeProperty('--rx'); rig.style.removeProperty('--ry'); }
    else { rig.style.setProperty('--rx', at.x.toFixed(3) + 'deg'); rig.style.setProperty('--ry', at.y.toFixed(3) + 'deg'); }
    if (at.x !== target.x || at.y !== target.y) raf = requestAnimationFrame(frame);
  }
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fineQ.matches || still() || inside || expanded || !wideQ.matches) return;
    var r = stage.getBoundingClientRect();
    tilt(-((e.clientY - r.top) / r.height - 0.5) * 4, ((e.clientX - r.left) / r.width - 0.5) * 5);
  });
  stage.addEventListener('pointerleave', function () { tilt(0, 0); });
  Object.keys(devs).forEach(function (k) {      // the device holds still while its screen is being used
    devs[k].scr.addEventListener('pointerenter', function () { inside = true; tilt(0, 0); });
    devs[k].scr.addEventListener('pointerleave', function () { inside = false; });
    devs[k].scr.addEventListener('focusin', function () { tilt(0, 0); });
  });
  var arrived = false;
  function arrive() {
    if (still() || expanded) { stage.classList.add('is-arrived'); arrived = true; return; }
    if (!arrived) {             // first time: the hardware rises into place
      arrived = true;
      stage.classList.add('is-armed', 'is-arriving');
      requestAnimationFrame(function () { requestAnimationFrame(function () { stage.classList.add('is-arrived'); }); });
      setTimeout(function () { stage.classList.remove('is-arriving'); }, 2400);
      return;
    }
    if (!rig.animate) return;   // afterwards: a short settle when the design changes
    needed().forEach(function (k, i) {
      devs[k].el.animate([{ translate: '0 0' }, { translate: '0 ' + (i ? 10 : 6) + 'px' }, { translate: '0 0' }], { duration: 650, delay: i * 70, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
  }

  /* ---- Staying in step with the page ---------------------------------------------------------------- */
  if (window.ArqMotion) window.ArqMotion.on(function (p) { if (p) tilt(0, 0); setLive(); });
  doc.addEventListener('visibilitychange', setLive);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting || expanded; setLive(); }).observe(stage);
  var onWide = function () { if (!cur) return; if (!expanded && wideQ.matches) show = 'phone'; sync(); tilt(0, 0); };
  if (wideQ.addEventListener) wideQ.addEventListener('change', onWide); else wideQ.addListener(onWide);

  /* Address: every concept has its own (#concept=<id>), so links, refresh, Back and Forward all work. */
  var pageTitle = doc.title;
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.addEventListener('popstate', function () {
    var id = idFromHash();
    if (id) select(id, { top: view.hidden });
    else back();
  });
  window.addEventListener('pagehide', function () { try { sessionStorage.setItem('arq-studio-y', view.hidden ? String(window.pageYOffset) : ''); } catch (e) {} });
  G.onSelect = function (id) { select(id, { push: true }); };
  P.stage = { show: function (id) { return select(id, { push: true }); }, back: function () { back({ push: true }); }, current: function () { return cur ? cur.id : null; }, devices: devs };

  var first = idFromHash();
  if (first) select(first, { direct: true, focus: false });
  else {                     // a reload of the catalogue comes back where it was
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    try { var y = +sessionStorage.getItem('arq-studio-y'); if (y && nav && nav.type !== 'navigate') requestAnimationFrame(function () { window.scrollTo(0, y); }); } catch (e) {}
  }
})();
