/* ARQOLUME concept projects — the interactive artefacts on each project page.
   Every demo works with mouse, touch and keyboard, and none sends data anywhere. */
(function () {
  'use strict';
  var doc = document;
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function el(tag, attrs, html) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* 01 Maison Aurèle — booking: treatment → day → time → review ------------------------- */
  function enter(n) { if (!n) return; n.classList.remove('is-enter'); void n.offsetWidth; n.classList.add('is-enter'); }
  var bk = $('[data-demo="booking"]');
  if (bk) (function () {
    var TREATMENTS = [
      { id: 'facial', name: 'Signature facial', mins: 60, price: 95, note: 'Cleanse, massage, mask' },
      { id: 'lacquer', name: 'Lacquer manicure', mins: 45, price: 48, note: 'Shape, cuticle care, gel colour' },
      { id: 'blowout', name: 'Silk blow-dry', mins: 40, price: 42, note: 'Wash, treatment, smooth finish' },
      { id: 'brow', name: 'Brow sculpt & tint', mins: 30, price: 35, note: 'Map, shape, tint' },
      { id: 'ritual', name: 'The Aurèle ritual', mins: 120, price: 210, note: 'Facial, hands and hair, with tea' }
    ];
    // Opening 10:00–18:00 (fictional). Booked blocks per weekday offset, in minutes from 10:00.
    var BOOKED = { 0: [[60, 150], [300, 345]], 1: [[0, 90], [240, 300]], 2: [[120, 240]], 3: [], 4: [[30, 120], [180, 210], [360, 420]] };
    var state = { step: 0, treatment: null, day: null, time: null };
    var body = $('.bk-body', bk), next = $('.bk-next', bk), back = $('.bk-back', bk), bars = $$('.bk-steps i', bk);
    var live = $('.bk-live', bk);
    var start = new Date(); start.setHours(0, 0, 0, 0);
    var days = [];
    for (var i = 1; days.length < 5; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      if (d.getDay() === 0 || d.getDay() === 1) continue; // closed Sunday and Monday
      days.push(d);
    }
    function fmtTime(m) { var h = 10 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
    function freeSlots(dayIdx, mins) {
      var out = [], booked = BOOKED[dayIdx] || [];
      for (var s = 0; s + mins <= 480; s += 30) {
        var clash = booked.some(function (b) { return s < b[1] && s + mins > b[0]; });
        out.push({ m: s, free: !clash });
      }
      return out;
    }
    function t() { return TREATMENTS.filter(function (x) { return x.id === state.treatment; })[0]; }
    var shownStep = -1;
    function render() {
      if (state.step !== shownStep) { if (shownStep !== -1) enter(body); shownStep = state.step; } else body.classList.remove('is-enter');   // choosing within a step never replays the entrance
      bars.forEach(function (b, i) { b.classList.toggle('on', i <= Math.min(state.step, 3)); });
      back.hidden = state.step === 0 || state.step === 4;
      next.hidden = state.step === 4;
      body.innerHTML = '';
      var h, list;
      if (state.step === 0) {
        body.appendChild(el('p', { class: 'bk-h' }, 'Choose a treatment'));
        body.appendChild(el('p', { class: 'bk-sub' }, 'Times shown next fit the length of your treatment.'));
        list = el('div', { class: 'bk-list' });
        TREATMENTS.forEach(function (tr) {
          var b = el('button', { type: 'button', class: 'bk-opt', 'aria-pressed': String(state.treatment === tr.id) },
            '<b>' + tr.name + '</b><em>€' + tr.price + '</em><span>' + tr.mins + ' min · ' + tr.note + '</span>');
          b.addEventListener('click', function () { state.treatment = tr.id; state.time = null; render(); body.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); });
          list.appendChild(b);
        });
        body.appendChild(list);
        next.disabled = !state.treatment; next.textContent = 'Choose a day';
      } else if (state.step === 1 || state.step === 2) {
        var tr = t();
        body.appendChild(el('p', { class: 'bk-h' }, state.step === 1 ? 'Pick a day' : 'Pick a time'));
        body.appendChild(el('p', { class: 'bk-sub' }, tr.name + ' · ' + tr.mins + ' min'));
        var row = el('div', { class: 'bk-days', role: 'group', 'aria-label': 'Day' });
        days.forEach(function (d, i) {
          var any = freeSlots(i, tr.mins).some(function (s) { return s.free; });
          var b = el('button', { type: 'button', class: 'bk-day', 'aria-pressed': String(state.day === i) },
            d.toLocaleDateString('en-GB', { weekday: 'short' }) + '<b>' + d.getDate() + '</b>');
          b.setAttribute('aria-label', d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (any ? '' : ', fully booked'));
          if (!any) b.disabled = true;
          b.addEventListener('click', function () { state.day = i; state.time = null; state.step = 2; render(); var f = body.querySelector('.bk-day[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true }); });
          row.appendChild(b);
        });
        body.appendChild(row);
        if (state.day != null) {
          var grid = el('div', { class: 'bk-times', role: 'group', 'aria-label': 'Start time' });
          freeSlots(state.day, tr.mins).forEach(function (s) {
            var b = el('button', { type: 'button', class: 'bk-time', 'aria-pressed': String(state.time === s.m) }, fmtTime(s.m));
            if (!s.free) { b.disabled = true; b.setAttribute('aria-label', fmtTime(s.m) + ', unavailable'); }
            b.addEventListener('click', function () { state.time = s.m; render(); var f = body.querySelector('.bk-time[aria-pressed="true"]'); if (f) f.focus({ preventScroll: true }); });
            grid.appendChild(b);
          });
          body.appendChild(grid);
        }
        next.disabled = state.time == null; next.textContent = 'Review booking';
      } else if (state.step === 3) {
        var tr3 = t(), d3 = days[state.day];
        body.appendChild(el('p', { class: 'bk-h' }, 'Review'));
        body.appendChild(el('p', { class: 'bk-sub' }, 'Nothing is charged now. Free changes up to 24 hours before.'));
        body.appendChild(el('div', { class: 'bk-sum' },
          '<div><span>Treatment</span><b>' + tr3.name + '</b></div>' +
          '<div><span>When</span><b>' + d3.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + fmtTime(state.time) + '–' + fmtTime(state.time + tr3.mins) + '</b></div>' +
          '<div><span>Price</span><b>€' + tr3.price + '</b></div>'));
        next.disabled = false; next.textContent = 'Continue';
      } else {
        body.appendChild(el('div', { class: 'bk-done' }, '<div class="seal" aria-hidden="true">A</div><p class="bk-h">This is where the demo ends</p><p class="bk-sub">Concept project: no appointment has been booked and nothing was saved or sent. In a live site this step would send your request to the salon, who would confirm by text.</p>'));
        var again = el('button', { type: 'button', class: 'bk-back' }, 'Start again');
        again.addEventListener('click', function () { state = { step: 0, treatment: null, day: null, time: null }; render(); next.focus({ preventScroll: true }); });
        body.appendChild(again);
      }
      if (live) live.textContent = ['Step 1 of 4: choose a treatment', state.step === 1 ? 'Step 2 of 4: pick a day' : 'Step 3 of 4: pick a time', 'Step 3 of 4: pick a time', 'Step 4 of 4: review', 'Demo ended: nothing was booked or sent'][state.step];
    }
    next.addEventListener('click', function () {
      if (next.disabled) return;
      state.step = state.step === 2 || (state.step === 1 && state.time != null) ? 3 : state.step + 1;
      render(); body.focus({ preventScroll: true });
    });
    back.addEventListener('click', function () {
      state.step = state.step === 3 ? 2 : state.step === 2 ? 0 : Math.max(0, state.step - 1);
      if (state.step === 0) { state.day = null; state.time = null; }
      render();
    });
    render();
  })();

  /* 02 Salt & Ember — mobile menu, open-now status, location ---------------------------- */
  var mn = $('[data-demo="menu"]');
  if (mn) (function () {
    // Fictional opening hours, indexed by Date.getDay() (0 = Sunday). null = closed.
    var HOURS = [[12, 21], null, [17, 23], [17, 23], [17, 23], [17, 24], [12, 24]];
    var DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var MENU = {
      'Small plates': [
        ['Charred leeks', 'Smoked almond, brown butter', 9, ['V', 'GF']], ['Ember bread', 'Cultured butter, sea salt', 6, ['V']],
        ['Raw bream', 'Blood orange, chilli, fennel', 13, ['GF']], ['Burnt-onion dip', 'Flatbread from the oven', 8, ['V']] ],
      'From the fire': [
        ['Half chicken', 'Lemon, garlic, fire-roast juices', 24, ['GF']], ['Hanger steak', 'Green sauce, bone-marrow butter', 32, ['GF']],
        ['Whole celeriac', 'Salt-baked, hazelnut, sage', 19, ['V', 'GF']], ['Market fish', 'Ask today\'s catch · brown shrimp butter', 29, ['GF']] ],
      'Sides': [ ['Crispy potatoes', 'Rosemary salt', 6, ['V', 'GF']], ['Bitter leaves', 'Mustard dressing', 6, ['V', 'GF']], ['Coal-roast carrots', 'Honey, chilli', 7, ['V', 'GF']] ],
      'Sweet': [ ['Burnt cheesecake', 'Sour cherries', 9, ['V']], ['Smoked chocolate', 'Olive oil, salt', 9, ['V', 'GF']] ]
    };
    var tabsWrap = $('.mn-tabs', mn), list = $('.mn-body', mn), status = $('.mn-status', mn);
    var filters = { V: false, GF: false }, view = 'menu', current = 'Small plates';
    var now = new Date(), day = now.getDay(), hr = now.getHours() + now.getMinutes() / 60;
    var h = HOURS[day], open = !!h && hr >= h[0] && hr < h[1];
    function hh(x) { var H = Math.floor(x) % 24, M = Math.round((x % 1) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; }
    if (open) { status.textContent = 'Open until ' + hh(h[1]); status.classList.remove('closed'); }
    else {
      var k = 0, nd = day, nh = null;
      if (h && hr < h[0]) nh = h; else { for (k = 1; k < 8; k++) { nd = (day + k) % 7; if (HOURS[nd]) { nh = HOURS[nd]; break; } } }
      status.textContent = 'Closed · opens ' + (k === 0 || (h && hr < h[0]) ? '' : DAYN[nd].slice(0, 3) + ' ') + hh(nh[0]);
      status.classList.add('closed');
    }
    Object.keys(MENU).forEach(function (name, i) {
      var b = el('button', { type: 'button', role: 'tab', 'aria-selected': String(i === 0), id: 'mt-' + i, 'aria-controls': 'mn-panel', tabindex: i === 0 ? '0' : '-1' }, name);
      b.addEventListener('click', function () { var moved = current !== name || view !== 'menu'; current = name; view = 'menu'; setQuick('menu'); renderTabs(); renderList(); if (moved) enter(list); });
      b.addEventListener('keydown', function (e) {
        var bs = $$('[role="tab"]', tabsWrap), idx = bs.indexOf(b), n = null;
        if (e.key === 'ArrowRight') n = bs[(idx + 1) % bs.length]; if (e.key === 'ArrowLeft') n = bs[(idx - 1 + bs.length) % bs.length];
        if (n) { e.preventDefault(); n.focus({ preventScroll: true }); n.click();
          var tr = tabsWrap.getBoundingClientRect(), nr = n.getBoundingClientRect();
          if (nr.left < tr.left || nr.right > tr.right) tabsWrap.scrollLeft += nr.left - tr.left - 16; }
      });
      tabsWrap.appendChild(b);
    });
    function renderTabs() { $$('[role="tab"]', tabsWrap).forEach(function (b) { var on = b.textContent === current && view === 'menu'; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); }
    function renderList() {
      list.classList.remove('is-enter');
      list.innerHTML = '';
      if (view === 'hours') {
        var rows = ''; for (var d = 1; d <= 7; d++) { var di = d % 7, H = HOURS[di];
          rows += '<tr' + (di === day ? ' class="today"' : '') + '><td>' + DAYN[di] + (di === day ? ' (today)' : '') + '</td><td>' + (H ? hh(H[0]) + '–' + hh(H[1]) : 'Closed') + '</td></tr>'; }
        list.appendChild(el('div', { class: 'mn-info' }, '<table aria-label="Opening hours">' + rows + '</table><p style="color:#bfae9b">Kitchen closes 45 minutes before the doors.</p>'));
        return;
      }
      if (view === 'find') {
        list.appendChild(el('div', { class: 'mn-info' }, '<div class="mn-map">' + MAP_SVG + '</div><p><b>14 Harbour Steps</b><br><span style="color:#bfae9b">Fictional address · 4 min walk from the ferry stop. Step-free entrance on Rope Lane.</span></p><p style="color:#bfae9b">In the live site this opens your maps app with walking directions.</p>'));
        return;
      }
      var items = MENU[current].filter(function (d) { return (!filters.V || d[3].indexOf('V') > -1) && (!filters.GF || d[3].indexOf('GF') > -1); });
      if (!items.length) { list.appendChild(el('p', { class: 'mn-empty' }, 'Nothing in this section matches. Try another section or clear a filter.')); return; }
      items.forEach(function (d) {
        list.appendChild(el('div', { class: 'dish' }, '<b>' + d[0] + '</b><em>' + d[2] + '</em><span>' + d[1] + '</span><span class="tags">' + d[3].map(function (t) { return '<i title="' + (t === 'V' ? 'Vegetarian' : 'Gluten-free') + '">' + t + '</i>'; }).join('') + '</span>'));
      });
    }
    function setQuick(v) { $$('.mn-quick button', mn).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); }); }
    $$('.mn-quick button', mn).forEach(function (b) {
      b.addEventListener('click', function () { var was = view; view = b.getAttribute('data-view'); setQuick(view); renderTabs(); renderList(); if (was !== view) enter(list); $('.mn-filters', mn).hidden = view !== 'menu'; tabsWrap.hidden = view !== 'menu'; });
    });
    $$('.mn-filters input', mn).forEach(function (c) { c.addEventListener('change', function () { filters[c.value] = c.checked; renderList(); }); });
    var MAP_SVG = '<svg viewBox="0 0 320 200" role="img" aria-label="Map: the restaurant sits on Harbour Steps, between the ferry stop and Rope Lane"><rect width="320" height="200" fill="#241c17"/><path d="M0 150 C80 130 140 170 220 150 S320 140 320 140 V200 H0Z" fill="#1b2a33"/><path d="M20 0 V200 M0 60 H320 M150 0 V140 M240 0 V150 M0 110 H320" stroke="#3a2e26" stroke-width="10"/><path d="M60 140 L150 110 L190 110" stroke="#ff6a3d" stroke-width="3" fill="none" stroke-dasharray="6 5"/><circle cx="60" cy="140" r="6" fill="#f2e9dc"/><text x="70" y="160" fill="#bfae9b" font-size="10" font-family="sans-serif">Ferry stop</text><circle cx="196" cy="110" r="10" fill="#ff6a3d"/><text x="168" y="90" fill="#f2e9dc" font-size="11" font-weight="700" font-family="sans-serif">SALT &amp; EMBER</text><text x="246" y="76" fill="#bfae9b" font-size="9" font-family="sans-serif">Rope Lane</text></svg>';
    renderList();
  })();

  /* 03 Ledgerline — invoice: capture → extract → match → approve ---------------------- */
  var ll = $('[data-demo="ledger"]');
  if (ll) (function () {
    var stages = $$('.ll-stage', ll), paper = $('.ll-paper', ll), logList = $('.ll-log', ll);
    var run = $('[data-ll="run"]', ll), reset = $('[data-ll="reset"]', ll), step = 0;
    var F = {
      supplier: ['Northfield Packaging Ltd', 'ok', 'Known supplier'],
      number: ['INV-20418', 'ok', 'Unique'],
      po: ['PO-7731', 'ok', 'Open PO found'],
      total: ['€4,814.40', 'warn', '€12.60 over PO'],
      due: ['14 days', 'ok', 'Within terms']
    };
    var LOG = [
      ['09:41', 'Invoice received from ap@northfield.example (PDF, 1 page).'],
      ['09:41', 'Fields read with 99% confidence. Nothing typed by hand.'],
      ['09:42', 'Matched to PO-7731 and goods receipt GR-5520. Total is €12.60 over the PO: within the 1% tolerance, flagged for the approver.'],
      ['09:42', 'Sent to Dana R. (Operations) for approval. Payment scheduled for the next run once approved.']
    ];
    function logLine(i) { logList.appendChild(el('li', {}, '<span class="mono">' + LOG[i][0] + '</span><span>' + LOG[i][1] + '</span>')); }
    function setStages() {
      stages.forEach(function (s, i) { s.classList.toggle('done', i < step); s.classList.toggle('active', i === step); var st = $('.st', s); if (st) st.textContent = i < step ? 'Done' : i === step ? 'Next' : 'Waiting'; });
      run.textContent = ['Capture invoice', 'Extract fields', 'Match to PO', 'Route for approval', 'Complete'][step];
      run.disabled = step >= 4;
    }
    function fill() {
      Object.keys(F).forEach(function (k) {
        var row = $('[data-f="' + k + '"]', ll); if (!row) return;
        $('output', row).textContent = F[k][0];
        var tag = $('i', row); tag.textContent = '';
        tag.className = '';
      });
    }
    function check() {
      Object.keys(F).forEach(function (k) { var row = $('[data-f="' + k + '"]', ll); var tag = $('i', row); tag.textContent = F[k][2]; tag.className = F[k][1]; });
    }
    run.addEventListener('click', function () {
      if (step === 0) { paper.classList.add('visible'); logLine(0); }
      else if (step === 1) { paper.classList.add('scanned'); fill(); logLine(1); }
      else if (step === 2) { check(); logLine(2); }
      else if (step === 3) { logLine(3); var ap = $('.ll-approver', ll); if (ap) ap.hidden = false; }
      step++; setStages();
    });
    reset.addEventListener('click', function () {
      step = 0; logList.innerHTML = ''; paper.classList.remove('scanned');
      $$('[data-f]', ll).forEach(function (r) { $('output', r).textContent = '—'; var i = $('i', r); i.textContent = ''; i.className = ''; });
      var ap = $('.ll-approver', ll); if (ap) ap.hidden = true;
      setStages(); run.focus({ preventScroll: true });
    });
    setStages();
  })();

  /* 04 Orrin Goods — product detail: imagery, colour, size, stock ---------------------- */
  var pdp = $('[data-demo="pdp"]');
  if (pdp) (function () {
    var COLOURS = { tan: { name: 'Saddle tan', body: '#a8673a', dark: '#7c4723', stock: 7 }, espresso: { name: 'Espresso', body: '#4a2e1f', dark: '#2e1b11', stock: 2 }, olive: { name: 'Field olive', body: '#5f6236', dark: '#40421f', stock: 11 } };
    var SIZES = { small: { label: 'Small', price: 245, dims: '30 × 26 × 12 cm · fits a 13" laptop' }, large: { label: 'Large', price: 285, dims: '38 × 32 × 14 cm · fits a 16" laptop' } };
    var main = $('.pdp-main', pdp), price = $('.pdp-price', pdp), cname = $('[data-colour-name]', pdp), stock = $('.pdp-stock', pdp), dims = $('[data-dims]', pdp), add = $('.pdp-add', pdp), note = $('.pdp-note', pdp);
    var view = 'front';
    function state() { return { c: $('input[name="colour"]:checked', pdp).value, s: $('input[name="size"]:checked', pdp).value }; }
    function enter2(x) { x.classList.remove('is-swap'); void x.offsetWidth; x.classList.add('is-swap'); }
    function paint() {
      var st = state(), c = COLOURS[st.c], s = SIZES[st.s];
      pdp.style.setProperty('--leather', c.body); pdp.style.setProperty('--leather-dark', c.dark);
      $$('img[data-tote]', pdp).forEach(function (x) {
        var cur = x.getAttribute('src'), base = cur.slice(0, cur.indexOf('orrin-tote-'));
        var b = base + 'orrin-tote-' + x.getAttribute('data-tote') + '-' + st.c;
        if (x.getAttribute('src') === b + '-640.webp') return;
        x.classList.remove('is-swap');
        x.addEventListener('load', function done() { x.removeEventListener('load', done); enter2(x); });
        x.srcset = b + '-320.webp 320w, ' + b + '-640.webp 640w, ' + b + '-1024.webp 1024w'; x.src = b + '-640.webp';
      });
      cname.textContent = c.name;
      price.innerHTML = '€' + s.price + '<small>incl. VAT</small>';
      dims.textContent = s.dims;
      var n = st.s === 'large' ? Math.max(0, c.stock - 1) : c.stock;
      stock.textContent = n <= 3 ? 'Only ' + n + ' left in ' + c.name.toLowerCase() + ' — made in small batches' : 'In stock · ships in 2–3 working days';
      stock.classList.toggle('low', n <= 3);
      main.setAttribute('aria-label', 'Orrin Market Tote, ' + s.label.toLowerCase() + ', in ' + c.name.toLowerCase() + (view === 'craft' ? ', craft detail photo' : ', ' + view + ' view'));
      $$('[data-view-img]', main).forEach(function (x) { x.hidden = x.getAttribute('data-view-img') !== view; });
    }
    $$('input[name="colour"], input[name="size"]', pdp).forEach(function (i) { i.addEventListener('change', function () { note.textContent = ''; paint(); }); });
    $$('.pdp-thumbs button', pdp).forEach(function (b) {
      b.addEventListener('click', function () {
        view = b.getAttribute('data-view');
        $$('.pdp-thumbs button', pdp).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        paint();
      });
    });
    add.addEventListener('click', function () {
      var st = state();
      note.textContent = 'Concept project: nothing was added. There is no shop, bag or checkout. In a live store this would add the ' + SIZES[st.s].label.toLowerCase() + ' Market Tote in ' + COLOURS[st.c].name.toLowerCase() + ' to your bag.';
    });
    paint();
  })();
})();

/* Case-study live preview: a desktop / mobile switch; the demo itself loads only when asked for. */
(function () {
  'use strict';
  var pv = document.querySelector('[data-cs-preview]');
  if (!pv) return;
  var stage = pv.querySelector('[data-pv-stage]'), vp = pv.querySelector('[data-pv-vp]'), poster = pv.querySelector('[data-pv-poster]');
  var load = pv.querySelector('[data-pv-load]'), slug = pv.getAttribute('data-slug'), frame = null;
  var buttons = [].slice.call(pv.querySelectorAll('[data-pv]'));
  load.hidden = false;
  function fit() { var w = stage.clientWidth, base = pv.getAttribute('data-mode') === 'mobile' ? 390 : 1280; if (w) vp.style.setProperty('--s', (w / base).toFixed(5)); }
  function mode(m) {
    pv.setAttribute('data-mode', m);
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pv') === m)); });
    poster.src = '../../assets/img/stage/poster-' + slug + '-' + (m === 'mobile' ? 'mobile' : 'desktop') + '.webp';
    poster.width = m === 'mobile' ? 600 : 1280; poster.height = m === 'mobile' ? 1354 : 723;
    fit();
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { mode(b.getAttribute('data-pv')); }); });
  load.addEventListener('click', function () {
    frame = document.createElement('iframe');
    frame.src = 'demo/index.html'; frame.title = 'Live demo of the concept project, ' + (pv.getAttribute('data-mode') === 'mobile' ? 'mobile' : 'desktop') + ' size';
    frame.addEventListener('load', function () { poster.hidden = true; });
    vp.appendChild(frame); stage.classList.add('is-live');
    try { frame.focus(); } catch (e) { /* ignore */ }
  });
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit);
  fit();
})();
