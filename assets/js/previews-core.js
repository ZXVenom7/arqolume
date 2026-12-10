/* ARQOLUME design previews — engine.
   Each of the 60 concepts is a small live interface built from HTML and CSS (no iframes, video or WebGL).
   A concept is a plain object registered with ArqPreviews.add():
     id, kind ('web' | 'app'), name, cat, style, line (one sentence), bg / fg / ac colours, font,
     a  = markup of its screen (controls are ordinary buttons and sliders inside it),
     s  = its starting state, u(s) = texts and CSS variables derived from the state,
     auto = state changes played as the short hover preview, tick(s, dt) = time-based behaviour.
   State is mirrored onto the screen as data-* attributes and --variables, so each concept's own CSS
   (previews-web.css / previews-apps.css) does the animating. */
(function () {
  'use strict';
  var P = window.ArqPreviews = { list: [], map: {} };
  P.add = function (d) { P.list.push(d); P.map[d.id] = d; };

  /* Small markup helpers used by the concept files. */
  P.seg = function (k, opts, cls) {
    return '<div class="seg' + (cls ? ' ' + cls : '') + '" role="group">' + opts.map(function (o, i) {
      return '<button type="button" data-set="' + k + '=' + i + '">' + o + '</button>';
    }).join('') + '</div>';
  };
  P.rng = function (k, label, min, max) {
    return '<label class="rng"><span>' + label + '</span><input type="range" min="' + min + '" max="' + max + '" data-rng="' + k + '"></label>';
  };
  P.out = function (k, cls) { return '<output class="out' + (cls ? ' ' + cls : '') + '" data-txt="' + k + '"></output>'; };
  P.btn = function (attr, label, cls) { return '<button type="button" class="pb' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + label + '</button>'; };

  function clone(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function chrome(d, narrow) {
    var style = '--bg:' + d.bg + ';--fg:' + d.fg + ';--ac:' + d.ac + (d.img ? ';--img:url(../img/previews/' + d.img + '.webp)' : '');
    var cls = 'pv-ui ' + (d.kind === 'web' ? 'w ' + (d.lay || 'split') : 'a') + ' d-' + d.id + ' f-' + (d.font || 'sans') + (narrow ? ' narrow' : '');
    if (d.kind === 'app') {
      return '<div class="' + cls + '" style="' + style + '"><div class="a-st"><span>9:41</span><i></i><span>5G ▮</span></div>' +
        '<div class="a-h"><b>' + esc(d.name) + '</b><span class="a-av">' + esc(d.name.charAt(0)) + '</span></div><div class="a-b">' + d.a + '</div><div class="a-tab" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div></div>';
    }
    var nav = (d.nav || ['Work', 'About', 'Contact']).map(function (n) { return '<i>' + n + '</i>'; }).join('');
    return '<div class="' + cls + '" style="' + style + '"><div class="w-h"><b>' + esc(d.name) + '</b><nav>' + nav + '</nav><span class="w-cta">' + (d.cta || 'Enquire') + '</span></div>' +
      '<div class="w-b">' + (d.body || ('<div class="w-copy"><small class="kick">' + d.kick + '</small><h1>' + d.h1 + '</h1><p>' + d.p + '</p><div class="ctl">' + (d.c || '') + '</div></div><div class="art">' + d.a + '</div>')) + '</div></div>';
  }

  /* mount(host, concept, { interactive, narrow, onChange }) → controller */
  P.mount = function (host, d, opts) {
    opts = opts || {};
    host.innerHTML = chrome(d, opts.narrow);
    var ui = host.firstChild, s = clone(d.s || {}), timer = 0, last = 0, texts = {};
    if (!opts.interactive) { ui.setAttribute('aria-hidden', 'true'); ui.inert = true; }

    function apply() {
      var k, i, els;
      for (k in s) {
        if (typeof s[k] === 'object') continue;
        ui.setAttribute('data-' + k, String(s[k]));
        if (typeof s[k] === 'number') ui.style.setProperty('--' + k, String(s[k]));
      }
      els = ui.querySelectorAll('[data-set]');
      for (i = 0; i < els.length; i++) {
        var on = els[i].getAttribute('data-set').split(';').every(function (pair) { var kv = pair.split('='); return String(s[kv[0]]) === kv[1]; });
        els[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      els = ui.querySelectorAll('[data-tog]');
      for (i = 0; i < els.length; i++) els[i].setAttribute('aria-pressed', s[els[i].getAttribute('data-tog')] ? 'true' : 'false');
      els = ui.querySelectorAll('[data-rng]');
      for (i = 0; i < els.length; i++) if (document.activeElement !== els[i]) els[i].value = s[els[i].getAttribute('data-rng')];
      var t = d.u ? d.u(s) : null;
      if (t) for (k in t) {
        if (texts[k] === t[k]) continue;
        texts[k] = t[k];
        if (k.slice(0, 2) === '--') { ui.style.setProperty(k, String(t[k])); continue; }
        els = ui.querySelectorAll('[data-txt="' + k + '"]');
        for (i = 0; i < els.length; i++) els[i].textContent = t[k];
      }
    }
    function change(fn) { fn(); if (d.on) d.on(s); apply(); if (opts.onChange) opts.onChange(s); }
    function num(v) { return v !== '' && !isNaN(v) ? +v : v; }

    function onClick(e) {
      var el = e.target.closest('[data-set],[data-tog],[data-add],[data-cyc],[data-do]');
      if (!el || !ui.contains(el) || el.disabled) return;
      change(function () {
        var a;
        if ((a = el.getAttribute('data-set'))) a.split(';').forEach(function (pair) { var kv = pair.split('='); s[kv[0]] = num(kv[1]); });
        else if ((a = el.getAttribute('data-tog'))) s[a] = s[a] ? 0 : 1;
        else if ((a = el.getAttribute('data-add'))) { var kv = a.split('='), v = s[kv[0]] + (+kv[1]); var mn = el.getAttribute('data-min'), mx = el.getAttribute('data-max'); if (mn !== null) v = Math.max(+mn, v); if (mx !== null) v = Math.min(+mx, v); s[kv[0]] = v; }
        else if ((a = el.getAttribute('data-cyc'))) { var kc = a.split('='); s[kc[0]] = (s[kc[0]] + 1) % (+kc[1]); }
        else if ((a = el.getAttribute('data-do')) && d.acts && d.acts[a]) d.acts[a](s);
      });
    }
    function onInput(e) { var k = e.target.getAttribute && e.target.getAttribute('data-rng'); if (k) change(function () { s[k] = +e.target.value; }); }
    function onPtr(e) {
      var el = e.target.closest && e.target.closest('[data-ptr]'); if (!el) return;
      var r = el.getBoundingClientRect();
      ui.style.setProperty('--px', ((e.clientX - r.left) / r.width).toFixed(3)); ui.style.setProperty('--py', ((e.clientY - r.top) / r.height).toFixed(3));
    }
    if (opts.interactive) { ui.addEventListener('click', onClick); ui.addEventListener('input', onInput); ui.addEventListener('pointermove', onPtr); }

    function tick() { var now = Date.now(), dt = Math.min(0.25, (now - last) / 1000); last = now; if (d.tick(s, dt)) apply(); }
    apply();
    return {
      ui: ui, state: s,
      get: function () { return s; },
      set: function (patch) { change(function () { for (var k in patch) s[k] = patch[k]; }); },
      /* Take over another instance's state without announcing it (laptop and phone show one concept). */
      sync: function (other) { for (var k in other) s[k] = other[k]; apply(); },
      reset: function () { s = clone(d.s || {}); texts = {}; ui.style.removeProperty('--px'); ui.style.removeProperty('--py'); apply(); },
      live: function (on) {
        ui.classList.toggle('is-live', !!on);
        if (on && d.tick && !timer) { last = Date.now(); timer = setInterval(tick, 100); }
        if (!on && timer) { clearInterval(timer); timer = 0; }
      },
      destroy: function () { if (timer) clearInterval(timer); host.innerHTML = ''; }
    };
  };
})();
