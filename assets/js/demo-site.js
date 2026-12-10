/* ARQOLUME concept demo sites: mobile menu, "book this" shortcuts and the hand-back to the
   homepage preview (Escape inside a preview returns keyboard focus to the ARQOLUME page). */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed) {
    root.classList.add('in-frame');
    var narrow = function () { root.classList.toggle('frame-narrow', window.innerWidth < 600); };
    narrow(); window.addEventListener('resize', narrow);
  }

  // Mobile menu
  var burger = doc.querySelector('.d-burger'), menu = doc.getElementById('d-menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  /* Same-page links scroll only this document. (scrollIntoView and fragment jumps would also scroll the
     ARQOLUME page around a preview.) */
  function scrollToId(id) {
    var t = id && doc.getElementById(id); if (!t) return false;
    var head = doc.querySelector('.d-head'), off = head ? head.offsetHeight + 8 : 0;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - off,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
    return true;
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-book') || e.defaultPrevented) return;
    var id = a.getAttribute('href').slice(1);
    if (id === 'top') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (scrollToId(id)) e.preventDefault();
  });

  // Maison Aurèle: "Book" next to a treatment preselects it in the booking app.
  Array.prototype.forEach.call(doc.querySelectorAll('[data-book]'), function (b) {
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var want = b.getAttribute('data-book');
      scrollToId('book');
      var opts = doc.querySelectorAll('.bk-opt');
      for (var i = 0; i < opts.length; i++) {
        var name = opts[i].querySelector('b');
        if (name && name.textContent === want) { opts[i].click(); break; }
      }
    });
  });

  /* Signature motion: --sp is the scroll progress through the first screen (0 to 1). */
  var spTick = 0;
  function setSp() { spTick = 0; root.style.setProperty('--sp', Math.min(1, (window.pageYOffset || 0) / 460).toFixed(3)); }
  window.addEventListener('scroll', function () { if (!spTick) spTick = requestAnimationFrame(setSp); }, { passive: true });
  setSp();
  // Looping decoration pauses while the page is hidden or its preview is off the visitor's screen.
  var offscreen = false;
  function idle() { root.classList.toggle('is-idle', doc.hidden || offscreen); }
  doc.addEventListener('visibilitychange', idle);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { offscreen = !en[0].isIntersecting; idle(); }).observe(doc.body);
  // Orrin Goods: the tote turns as its colour changes.
  Array.prototype.forEach.call(doc.querySelectorAll('.o-main input[name="colour"]'), function (inp) {
    inp.addEventListener('change', function () {
      var m = doc.querySelector('.o-main .pdp-main'); if (!m) return;
      m.classList.remove('is-turning'); void m.offsetWidth; m.classList.add('is-turning');
    });
  });

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu && !menu.hidden) { setMenu(false); burger.focus(); return; }
    if (framed) { try { window.parent.postMessage({ arq: 'escape' }, '*'); } catch (err) { /* no parent */ } }
  });
})();
