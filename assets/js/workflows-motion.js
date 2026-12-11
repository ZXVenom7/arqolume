/* ARQOLUME Workflows — the 40 illustrations, animated.
   Each illustration (assets/img/workflows/NN.svg) is rebuilt inline from workflows-art.js, element for element,
   so its own parts can move: the dashed rail carries a signal in and out, the dial's tick ring and rim react,
   and the strokes of the engraved glyph act out that workflow's brief (the kit's "six-second shot":
   input 0–1.4 s, transformation 1.4–3.9 s, result 3.9–5.2 s, rest to 6 s).
   Every stroke rests in exactly its drawn position at the start and end of the loop, so the paused or
   reduced-motion state is the original artwork. Animations use the Web Animations API on transform,
   opacity and stroke properties only, and run only while the illustration is on screen.
   Depends on workflows-art.js. Used by workflows.js. */
(function () {
  'use strict';
  var ART = window.ArqWorkflowArt; if (!ART) return;
  var LOOP = 6000, LAV = '#dcc5ff', TICK = '#89809e';

  /* ---- markup (identical to the SVG files; ids get a prefix so 40 can share a page) -------------- */
  function T(x, y, fill, size, s, cls) { return '<text' + (cls ? ' class="' + cls + '"' : '') + ' x="' + x + '" y="' + y + '" fill="' + fill + '" font-size="' + size + '" font-family="Arial,sans-serif">' + s + '</text>'; }
  var seq = 0;        // every mounted copy gets its own gradient ids: a hidden copy must never be the one a visible copy points at
  function svgMarkup(n) {
    var a = ART[n - 1], id = 'wfa' + n + '-' + (++seq) + '-', ticks = '', d, k;
    for (d = 0; d < 360; d += 15) ticks += '<path transform="rotate(' + d + ' 0 0)" d="M0 -97v5" stroke="' + TICK + '"/>';
    function col(x, label, lines, cls) { return '<g class="' + cls + '">' + T(x, 419, '#bea9d3', 12, label) + lines.map(function (l, i) { return T(x, 442 + i * 17, '#eee8f4', 14, l); }).join('') + '</g>'; }
    var glyph = a.g.map(function (p) { return '<path class="ar-p" d="' + p + '" fill="none" stroke="' + LAV + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'; }).join('');
    k = n < 10 ? '0' + n : '' + n;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 480" class="wf-art-svg" focusable="false" aria-hidden="true"><defs><radialGradient id="' + id + 'bg"><stop stop-color="#342247"/><stop offset="1" stop-color="#100e16"/></radialGradient><linearGradient id="' + id + 'metal" x2=".82" y2="1"><stop stop-color="#fff"/><stop offset=".21" stop-color="#756e82"/><stop offset=".48" stop-color="#cbc5db"/><stop offset=".68" stop-color="#383341"/><stop offset="1" stop-color="#a695c9"/></linearGradient></defs><rect width="840" height="480" rx="22" fill="url(#' + id + 'bg)"/>' +
      T(38, 47, '#c4adf7', 13, 'ARQOLUME    /    MOTION STUDY') + T(745, 47, '#d5cedd', 14, k + ' / 40') +
      '<g class="ar-rail"><path class="ar-line" d="M80 202 H760" stroke="#8565b3" fill="none" stroke-dasharray="3 8"/><circle class="ar-in" cx="120" cy="202" r="6" fill="#c4a3ff"/><circle class="ar-out" cx="720" cy="202" r="6" fill="#c4a3ff"/></g>' +
      '<g class="ar-fx-rail"></g>' +
      '<g transform="translate(420 202)"><g class="ar-housing"><circle r="105" fill="#18151e" stroke="url(#' + id + 'metal)" stroke-width="7"/><g class="ar-ticks">' + ticks + '</g><circle r="81" fill="#292132" stroke="#a38bb8"/><circle r="72" fill="url(#' + id + 'bg)"/></g><g class="ar-fx-dial"></g>' +
      '<g class="ar-glyph" transform="translate(-62 -62) scale(1.24)"><g class="ar-ghost"></g>' + glyph + '<g class="ar-fx"></g></g></g>' +
      T(38, 353, '#fcf9ff', 33, a.t) + T(39, 381, '#bb9ae9', 12, a.c) + '<path d="M38 397 H802" stroke="#564d62"/>' +
      col(39, 'INPUT', a.i, 'ar-cap ar-cap-in') + col(304, 'TRANSFORMATION', a.x, 'ar-cap ar-cap-x') + col(569, 'RESULT', a.r, 'ar-cap ar-cap-out') + '</svg>';
  }
  var NS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); e.setAttribute('data-fx', ''); parent.appendChild(e); return e; }

  /* ---- timeline builder ---------------------------------------------------------------------------
     Effects add points to per-element, per-property tracks; build() turns each track into one looping
     animation whose first and last keyframes are the element's resting (drawn) state. */
  function Scene(svg) {
    var s = this; s.svg = svg; s.tracks = []; s.anims = [];
    s.p = [].slice.call(svg.querySelectorAll('.ar-p'));
    s.fx = svg.querySelector('.ar-fx'); s.dial = svg.querySelector('.ar-fx-dial'); s.railFx = svg.querySelector('.ar-fx-rail');
    s.ticksG = svg.querySelector('.ar-ticks'); s.tk = [].slice.call(s.ticksG.children); s.ticksUsed = false;
  }
  var REST = { opacity: 1, strokeDashoffset: 0, stroke: LAV, strokeWidth: 2.8, offsetDistance: '0%' };
  Scene.prototype = {
    el: function (i) { return typeof i === 'number' ? this.p[i] : i; },
    track: function (el, prop, rest) {
      for (var i = 0; i < this.tracks.length; i++) if (this.tracks[i].el === el && this.tracks[i].prop === prop) return this.tracks[i];
      var t = { el: el, prop: prop, rest: rest === undefined ? REST[prop] : rest, pts: [] }; this.tracks.push(t); return t;
    },
    key: function (el, prop, pts, rest) { var t = this.track(el, prop, rest); pts.forEach(function (p) { t.pts.push(p); }); return this; },
    /* stroke brightens and thickens for a moment: "this part is active" */
    pulse: function (i, t, d, base, w) {
      var el = this.el(i); d = d || .6; base = base || LAV; w = w || 2.8;
      this.key(el, 'stroke', [[t, base], [t + d * .3, '#ffffff'], [t + d, base]], base);
      this.key(el, 'strokeWidth', [[t, w], [t + d * .3, w + 1.1], [t + d, w]], w);
      return this;
    },
    /* invisible until t (the ghost shows where it belongs) */
    until: function (i, t, fadeIn) { var el = this.el(i); this.key(el, 'opacity', [[.1, 1], [.3, 0], [t - .001, 0], [t + (fadeIn || .001), 1]]); return this; },
    /* stroke draws itself from its first point */
    draw: function (i, t, d) {
      var el = this.el(i); el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1 1';
      this.until(el, t).key(el, 'strokeDashoffset', [[.3, 0], [.32, 1], [t, 1], [t + d, 0, 'cubic-bezier(.4,0,.2,1)']]);
      return this;
    },
    tf: function (i, pts, cx, cy) {          // pts: [t, {x,y,r,sx,sy}, easing]
      var el = this.el(i); if (cx !== undefined) el.style.transformOrigin = cx + 'px ' + cy + 'px';
      this.key(el, 'transform', pts.map(function (p) { var v = p[1]; return [p[0], 'translate(' + (v.x || 0) + 'px,' + (v.y || 0) + 'px) rotate(' + (v.r || 0) + 'deg) scale(' + (v.sx === undefined ? 1 : v.sx) + ',' + (v.sy === undefined ? 1 : v.sy) + ')', p[2]]; }), 'translate(0px,0px) rotate(0deg) scale(1,1)');
      return this;
    },
    move: function (i, pts) { return this.tf(i, pts.map(function (p) { return [p[0], { x: p[1], y: p[2] }, p[3] || 'cubic-bezier(.4,0,.2,1)']; })); },
    rot: function (i, pts, cx, cy) {
      var last = pts[pts.length - 1]; if (last[1] !== 0 && last[0] < 6) pts = pts.concat([[6, last[1], 'linear']]);     // a whole turn ends where it began: hold it, the loop restart is invisible
      return this.tf(i, pts.map(function (p) { return [p[0], { r: p[1] }, p[2] || 'cubic-bezier(.4,0,.2,1)']; }), cx, cy);
    },
    sy: function (i, pts, cx, cy) { return this.tf(i, pts.map(function (p) { return [p[0], { sy: p[1] }, 'ease-in-out']; }), cx, cy); },
    sx: function (i, pts, cx, cy) { return this.tf(i, pts.map(function (p) { return [p[0], { sx: p[1] }, 'ease-in-out']; }), cx, cy); },
    sc: function (i, pts, cx, cy) { return this.tf(i, pts.map(function (p) { return [p[0], { sx: p[1], sy: p[1] }, 'ease-in-out']; }), cx, cy); },
    /* appears displaced at t and travels to its drawn position */
    slide: function (i, t, d, dx, dy) { return this.until(i, t, .2).move(i, [[.3, dx, dy], [t, dx, dy], [t + d, 0, 0]]); },
    /* grows from a baseline (bars) */
    grow: function (i, t, d, oy) { return this.until(i, t).tf(i, [[.3, { sy: .02 }], [t, { sy: .02 }], [t + d, { sy: 1 }, 'cubic-bezier(.2,.9,.3,1.15)']], 50, oy); },
    /* a point of light travelling a path given in glyph units */
    bead: function (d, t, dur, r) {
      var c = mk('circle', { r: r || 2.3, fill: '#ffffff' }, this.fx); c.style.offsetPath = 'path("' + d + '")'; c.style.offsetRotate = '0deg';
      this.key(c, 'offsetDistance', [[t, '0%'], [t + dur, '100%', 'cubic-bezier(.45,0,.25,1)']], '0%');
      this.key(c, 'opacity', [[t - .001, 0], [t + .12, 1], [t + dur - .12, 1], [t + dur, 0]], 0);
      return this;
    },
    /* a small light switching on at a point */
    spark: function (x, y, t, d) { var c = mk('circle', { cx: x, cy: y, r: 2.6, fill: '#ffffff' }, this.fx); this.key(c, 'opacity', [[t - .001, 0], [t + .1, 1], [t + (d || .7), 0]], 0); return this; },
    /* a thin luminous bar: 'v' is a vertical line crossing left→right, 'h' a horizontal line travelling down */
    scan: function (dir, a, b, from, to, t, d) {
      var l = mk('path', { d: dir === 'v' ? 'M0 ' + a + ' V' + b : 'M' + a + ' 0 H' + b, stroke: '#ffffff', 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }, this.fx);
      this.key(l, 'transform', dir === 'v' ? [[t, 'translate(' + from + 'px,0px)'], [t + d, 'translate(' + to + 'px,0px)', 'linear']] : [[t, 'translate(0px,' + from + 'px)'], [t + d, 'translate(0px,' + to + 'px)', 'linear']], dir === 'v' ? 'translate(' + from + 'px,0px)' : 'translate(0px,' + from + 'px)');
      this.key(l, 'opacity', [[t - .001, 0], [t + .15, .95], [t + d - .15, .95], [t + d, 0]], 0);
      return this;
    },
    /* ---- the dial ---- */
    /* Ticks light one after another, clockwise: a bright tick (with a short trail) steps round the ring over the
       drawn ticks, one position at a time. One transform animation, whatever the number of ticks. */
    sweep: function (t, d, from, count) {
      var s = this; s.ticksUsed = true; from = from || 0; count = count || 24;
      var g = mk('g', { 'class': 'ar-tkfx' }, s.dial), i;
      for (i = 0; i < 3; i++) mk('path', { transform: 'rotate(' + (-15 * i) + ')', d: 'M0 -97v5', stroke: '#ffffff', 'stroke-width': 1.6, opacity: [1, .55, .25][i] }, g);
      s.key(g, 'transform', [[t, 'rotate(' + from * 15 + 'deg)'], [t + d, 'rotate(' + (from + count) * 15 + 'deg)', 'steps(' + count + ', end)']], 'rotate(' + from * 15 + 'deg)');
      s.key(g, 'opacity', [[t - .001, 0], [t + .05, 1], [t + d - .05, 1], [t + d + .25, 0]], 0);
      return s;
    },
    /* three arcs of the ring, one after another */
    thirds: function (t, d) {
      var s = this; s.ticksUsed = true;
      var g = mk('g', { 'class': 'ar-tkfx' }, s.dial), i;
      for (i = 0; i < 8; i++) mk('path', { transform: 'rotate(' + 15 * i + ')', d: 'M0 -97v5', stroke: '#ffffff', 'stroke-width': 1.6 }, g);
      s.key(g, 'transform', [[t, 'rotate(0deg)'], [t + d / 3, 'rotate(120deg)', 'steps(1, end)'], [t + 2 * d / 3, 'rotate(240deg)', 'steps(1, end)'], [t + d, 'rotate(240deg)']], 'rotate(0deg)');
      s.key(g, 'opacity', [[t - .001, 0], [t + .15, 1], [t + d / 3 - .12, 1], [t + d / 3, .2], [t + d / 3 + .15, 1], [t + 2 * d / 3 - .12, 1], [t + 2 * d / 3, .2], [t + 2 * d / 3 + .15, 1], [t + d - .1, 1], [t + d + .25, 0]], 0);
      return s;
    },
    turn: function (pts) {                              // the tick ring turns like a dial; ends on a multiple of 15° so the reset is invisible
      this.ticksUsed = true;
      var last = pts[pts.length - 1]; if (last[0] < 6) pts = pts.concat([[6, last[1], 'linear']]);
      this.key(this.ticksG, 'transform', pts.map(function (p) { return [p[0], 'rotate(' + p[1] + 'deg)', p[2] || 'cubic-bezier(.3,0,.2,1)']; }), 'rotate(0deg)');
      return this;
    },
    orbit: function (n, t, d) {                         // points circling just inside the rim
      var g = mk('g', {}, this.dial), i;
      for (i = 0; i < n; i++) { var a = i * 2 * Math.PI / n - Math.PI / 2; mk('circle', { cx: (89 * Math.cos(a)).toFixed(1), cy: (89 * Math.sin(a)).toFixed(1), r: 4, fill: '#ffffff' }, g); }
      this.key(g, 'transform', [[t, 'rotate(0deg)'], [t + d, 'rotate(360deg)', 'cubic-bezier(.4,0,.2,1)']], 'rotate(0deg)');
      this.key(g, 'opacity', [[t - .001, 0], [t + .25, 1], [t + d - .25, 1], [t + d, 0]], 0);
      return this;
    },
    /* ---- what every illustration shares: its rail, end points, rim and captions ---- */
    frame: function () {
      var s = this, svg = s.svg, line = svg.querySelector('.ar-line'), inn = svg.querySelector('.ar-in'), out = svg.querySelector('.ar-out');
      // the dashed rail drifts from input to output (one dash period per second; six periods per loop, so the loop is seamless)
      s.key(line, 'strokeDashoffset', [[6, -66, 'linear']], 0);
      // input: the left end point fires and a signal runs to the dial
      inn.style.transformOrigin = '120px 202px';
      s.key(inn, 'transform', [[.3, 'scale(1)'], [.5, 'scale(1.6)', 'ease-out'], [1.0, 'scale(1)', 'ease-in']], 'scale(1)');
      s.key(inn, 'fill', [[.3, '#c4a3ff'], [.5, '#ffffff'], [1.2, '#c4a3ff']], '#c4a3ff');
      var b1 = mk('circle', { cx: 120, cy: 202, r: 4.5, fill: '#ffffff' }, s.railFx), h1 = mk('circle', { cx: 120, cy: 202, r: 10, fill: '#b79cff' }, s.railFx);
      [b1, h1].forEach(function (b, i) { s.key(b, 'transform', [[.5, 'translate(0px,0px)'], [1.4, 'translate(194px,0px)', 'cubic-bezier(.5,0,.3,1)']], 'translate(0px,0px)'); s.key(b, 'opacity', [[.499, 0], [.6, i ? .35 : 1], [1.3, i ? .35 : 1], [1.42, 0]], 0); });
      // transformation: a violet light travels the silver rim
      var rim = mk('circle', { r: 105, fill: 'none', stroke: '#c7aeff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '46 614' }, s.dial);
      s.key(rim, 'transform', [[1.4, 'rotate(-180deg)'], [3.9, 'rotate(180deg)', 'cubic-bezier(.45,0,.3,1)']], 'rotate(-180deg)');
      s.key(rim, 'opacity', [[1.399, 0], [1.7, .9], [3.6, .9], [3.95, 0]], 0);
      if (!s.ticksUsed) s.sweep(1.45, 2.3);
      // result: the signal leaves for the right end point, which was waiting dimmed and now comes on
      var b2 = mk('circle', { cx: 526, cy: 202, r: 4.5, fill: '#ffffff' }, s.railFx), h2 = mk('circle', { cx: 526, cy: 202, r: 10, fill: '#b79cff' }, s.railFx);
      [b2, h2].forEach(function (b, i) { s.key(b, 'transform', [[3.9, 'translate(0px,0px)'], [4.75, 'translate(194px,0px)', 'cubic-bezier(.5,0,.3,1)']], 'translate(0px,0px)'); s.key(b, 'opacity', [[3.899, 0], [4.0, i ? .35 : 1], [4.65, i ? .35 : 1], [4.77, 0]], 0); });
      out.style.transformOrigin = '720px 202px';
      s.key(out, 'opacity', [[.3, .3], [4.7, .3], [4.85, 1]]);
      s.key(out, 'transform', [[4.7, 'scale(1)'], [4.9, 'scale(1.7)', 'ease-out'], [5.4, 'scale(1)', 'ease-in']], 'scale(1)');
      var ring = mk('circle', { cx: 720, cy: 202, r: 6, fill: 'none', stroke: '#c4a3ff', 'stroke-width': 1.5 }, s.railFx); ring.style.transformOrigin = '720px 202px';
      s.key(ring, 'transform', [[4.8, 'scale(1)'], [5.6, 'scale(3.4)', 'ease-out']], 'scale(1)');
      s.key(ring, 'opacity', [[4.799, 0], [4.85, .8], [5.6, 0]], 0);
      // captions follow the same three beats (visible in the full illustration)
      s.key(svg.querySelector('.ar-cap-in'), 'opacity', [[.3, .38], [.5, 1], [1.4, 1], [1.7, .5], [5.0, .5], [5.4, 1]]);
      s.key(svg.querySelector('.ar-cap-x'), 'opacity', [[.3, .38], [1.4, .38], [1.6, 1], [3.9, 1], [4.2, .5], [5.0, .5], [5.4, 1]]);
      s.key(svg.querySelector('.ar-cap-out'), 'opacity', [[.3, .38], [3.9, .38], [4.1, 1]]);
      // a faint copy of the whole glyph stays in place while strokes are away or not yet drawn
      var ghost = svg.querySelector('.ar-ghost');
      s.p.forEach(function (p) { var c = p.cloneNode(false); c.removeAttribute('class'); c.setAttribute('data-fx', ''); c.removeAttribute('pathLength'); c.removeAttribute('style'); ghost.appendChild(c); });
      s.key(ghost, 'opacity', [[.02, 0], [.12, .26], [5.2, .26], [5.5, 0]], 0);
      return s;
    },
    build: function () {
      var s = this;
      s.tracks.forEach(function (t) {
        var pts = t.pts.slice().sort(function (a, b) { return a[0] - b[0]; }), kf = [], seen = {};
        if (!pts.length) return;
        if (pts[0][0] > 0) pts.unshift([0, t.rest]);
        if (pts[pts.length - 1][0] < 6) pts.push([6, t.rest]);
        pts.forEach(function (p) {
          var off = Math.max(0, Math.min(1, p[0] / 6)); off = Math.round(off * 100000) / 100000;
          while (seen[off]) off = Math.min(1, off + .00001); seen[off] = 1;
          var f = { offset: off }; f[t.prop] = p[1]; kf.push(f);
        });
        // an easing given on a point describes the move INTO it, so it belongs on the keyframe before
        for (var i = 1; i < pts.length; i++) if (pts[i][2]) kf[i - 1].easing = pts[i][2];
        kf.sort(function (a, b) { return a.offset - b.offset; });
        var an = t.el.animate(kf, { duration: LOOP, iterations: Infinity });
        an.pause(); s.anims.push(an);
      });
      s.tracks = null;
      return s;
    }
  };

  /* ---- the 40 choreographies ------------------------------------------------------------------------
     c.p[i] are the glyph's own strokes in file order. Times are seconds in the 6 s loop. Each follows the
     transformation and result written on that illustration. */
  var E = 'cubic-bezier(.3,0,.2,1)';
  var MOTION = {
    /* 01 Signal concierge — waveform in a voice capsule; orbit three tool trays; calendar tile clicks home */
    1: function (c) { c.draw(1, 1.4, .8).orbit(3, 2.0, 1.9).pulse(1, 2.3, .6).pulse(0, 3.9, .8); },
    /* 02 Answer beacon — two source ribbons converge; a sourced reply unfolds */
    2: function (c) { c.slide(1, 1.5, .9, -15, 6).slide(2, 1.7, .9, 15, -4).pulse(1, 2.6, .5).pulse(2, 2.6, .5).draw(0, 2.9, 1.0).pulse(0, 4.0, .8); },
    /* 03 Archive prism — fan indexed pages through glass; a citation tabs the answer */
    3: function (c) { c.slide(1, 1.5, .7, 0, -11).slide(2, 2.0, .8, 0, -23).pulse(1, 2.9, .4).pulse(2, 3.2, .4).pulse(0, 3.9, .8); },
    /* 04 Trend loom — rising topic bars; weave two peaks into a frame */
    4: function (c) { c.grow(2, 1.45, .5, 74).grow(3, 1.75, .5, 74).grow(4, 2.05, .6, 74).draw(0, 2.5, 1.2).spark(62, 27, 3.3, .8).spark(83, 33, 3.6, .8).pulse(1, 3.9, .7); },
    /* 05 Cutting room — split frames across aspect masks; three format tiles align */
    5: function (c) { c.pulse(3, 1.4, .6).move(1, [[1.6, 0, 0], [2.2, -8, 0], [3.2, -8, 0], [3.8, 0, 0]]).move(2, [[1.6, 0, 0], [2.2, 8, 0], [3.2, 8, 0], [3.8, 0, 0]]).pulse(1, 2.3, .5).pulse(2, 2.6, .5).pulse(0, 3.9, .8); },
    /* 06 Vector vault — light nearest points in a lattice; matching fragments stack */
    6: function (c) { c.draw(1, 1.5, .8).draw(2, 2.3, .5).draw(3, 2.8, .5).spark(52, 52, 1.45, 1.0).spark(19, 55, 1.6, .9).spark(50, 23, 2.2, .9).spark(50, 78, 2.75, .9).spark(81, 55, 3.25, .9).pulse(0, 3.9, .8); },
    /* 07 Service switchboard — incoming voice ring; turn a routing dial; an answer waveform returns */
    7: function (c) { c.draw(0, 1.4, .9).turn([[1.9, 0], [2.5, 45], [2.9, 45], [3.5, 105], [5.3, 105], [5.9, 120, 'ease-in-out']]).pulse(1, 2.5, .5).draw(2, 3.9, .7).pulse(2, 4.6, .5); },
    /* 08 Table extractor — scan a moving column grid; clean data rows settle */
    8: function (c) { c.scan('v', 26, 73, 17, 83, 1.5, 1.7).draw(3, 1.95, .45).draw(4, 2.55, .45).draw(1, 3.25, .35).draw(2, 3.55, .35).pulse(0, 3.9, .8); },
    /* 09 Support relay — sort intent through a fork; a reply or handoff lights up */
    9: function (c) { c.pulse(0, 1.4, .6).bead('M44 42 L62 42 L79 43', 1.9, .6).bead('M44 42 L52 60 L66 74', 2.0, .7).draw(1, 2.5, 1.1).pulse(1, 3.9, .8); },
    /* 10 Notebook finder — pivot indexed notebook leaves; a linked note slides forward */
    10: function (c) { c.sx(0, [[1.5, 1], [1.95, .78], [2.4, 1], [2.85, .84], [3.3, 1]], 50, 50).pulse(1, 1.5, .5).pulse(1, 2.4, .5).bead('M50 33 V75', 3.2, .6).pulse(0, 3.9, .8); },
    /* 11 Business inbox — intersect a chat pane with a policy tab; a grounded reply seals */
    11: function (c) { c.pulse(0, 1.4, .5).move(1, [[.3, 0, 0], [.6, 10, 0], [1.6, 10, 0], [2.6, -5, 0], [3.5, -5, 0], [3.9, 0, 0]]).pulse(1, 2.6, .6).pulse(0, 3.9, .7).pulse(1, 4.1, .7); },
    /* 12 Spoken atlas — voice pulse; trace relationships between nodes; a connected answer rings out */
    12: function (c) { c.sy(2, [[1.4, 1], [1.55, .45], [1.7, 1.1], [1.85, .6], [2.0, 1]], 21, 60).sy(3, [[1.45, 1], [1.6, 1.15], [1.75, .5], [1.9, 1.1], [2.05, 1]], 28, 57).draw(0, 2.0, 1.3).spark(42, 30, 2.4, .8).spark(75, 44, 2.75, .8).spark(61, 73, 3.05, .8).draw(1, 3.3, .5).pulse(0, 3.9, .8); },
    /* 13 Garage studio — workshop photo; frame it in a rotating crop gate; a campaign tile develops */
    13: function (c) { c.rot(2, [[1.4, 0], [3.9, 720, E]], 31, 66).rot(3, [[1.4, 0], [3.9, 720, E]], 71, 66).turn([[1.4, 0], [3.9, 90], [5.3, 90], [5.9, 90]]).draw(1, 2.4, .8).pulse(0, 3.9, .9); },
    /* 14 Mail steward — divide tasks on a sorting rail; a drafted reply opens */
    14: function (c) { c.pulse(2, 1.5, .5).pulse(3, 2.0, .5).pulse(2, 2.5, .5).pulse(3, 3.0, .5).move(1, [[3.5, 0, 0], [4.0, 0, -8], [5.0, 0, -8], [5.5, 0, 0]]).pulse(1, 4.0, .7).pulse(0, 3.9, .6); },
    /* 15 Manual lookup — lift a matching manual page; a cited answer docks */
    15: function (c) { c.pulse(0, 1.4, .5).move(1, [[1.6, 0, 0], [2.3, 6, -9], [3.1, 6, -9], [3.8, 0, 0]]).pulse(1, 2.4, .6).draw(2, 3.1, .35).draw(3, 3.45, .35).pulse(0, 3.9, .8); },
    /* 16 Month close — fold totals into a chart; a report cover descends */
    16: function (c) { c.grow(1, 1.5, .55, 65).grow(2, 2.0, .6, 65).grow(3, 2.5, .7, 65).draw(0, 3.2, .5).scan('h', 18, 81, 20, 73, 3.9, 1.0).pulse(3, 4.6, .6); },
    /* 17 Reply desk — compress into three summary bars; a response card tilts open */
    17: function (c) { c.sc(0, [[1.5, 1], [2.3, .84], [3.5, .84], [3.9, 1]], 38, 43).sc(1, [[1.5, 1], [2.3, .84], [3.5, .84], [3.9, 1]], 38, 43).draw(2, 2.4, .5).draw(3, 2.9, .5).pulse(1, 3.9, .7).pulse(2, 4.1, .5).pulse(3, 4.3, .5); },
    /* 18 Document mill — slice pages into indexed segments; ordered record tabs appear */
    18: function (c) { c.slide(1, 1.5, .6, -9, -8).slide(2, 2.0, .7, -18, -15).draw(3, 2.8, .4).draw(4, 3.15, .4).pulse(1, 3.9, .5).pulse(2, 4.15, .5).pulse(0, 4.4, .6); },
    /* 19 Invoice reader — sweep a lens over amount and date; a payable row settles */
    19: function (c) { c.pulse(1, 1.4, .5).scan('v', 30, 63, 17, 63, 1.7, 1.6).spark(30, 52, 2.2, .7).spark(50, 52, 2.9, .7).draw(2, 3.9, .6).pulse(2, 4.5, .6); },
    /* 20 Sales exchange — route each channel token to a shared contact; a deal card gains a stage */
    20: function (c) { c.pulse(0, 1.4, .5).pulse(1, 1.7, .5).bead('M34 32 L53 50', 1.9, .6).bead('M34 69 L53 50', 2.2, .6).pulse(2, 2.5, .5).draw(3, 2.9, .55).draw(4, 3.45, .35).bead('M54 50 H81', 3.9, .5).pulse(4, 4.2, .7); },
    /* 21 Morning edition — rotate stories around an editorial spindle; a digest page opens */
    21: function (c) { c.turn([[1.4, 0], [3.9, 120], [5.3, 120], [5.9, 120]]).draw(1, 1.5, .4).draw(2, 1.95, .7).draw(3, 2.6, .3).draw(4, 2.9, .3).draw(5, 3.3, .4).pulse(0, 3.9, .9); },
    /* 22 Tool carousel — rotate the selected tool to face camera; a result tray extends */
    22: function (c) { c.thirds(1.4, 2.4).rot(0, [[1.4, 0], [2.0, 120], [2.2, 120], [2.8, 240], [3.0, 240], [3.6, 360]], 50, 50).pulse(0, 3.95, .9); },
    /* 23 Search editorial — expand a topic seed's branches into an outline; an article sheet unfolds */
    23: function (c) { c.spark(30, 40, 1.4, .7).draw(1, 1.6, .5).draw(2, 2.2, .6).draw(3, 2.85, .5).pulse(0, 3.9, .9); },
    /* 24 Pipeline dock — match a company to a funnel stage; a CRM card snaps in */
    24: function (c) { c.pulse(0, 1.4, .6).draw(2, 1.9, 1.0).bead('M37 35 H54 V65 H64', 2.0, 1.1).pulse(3, 3.0, .5).move(1, [[.3, 0, 0], [.6, 5, 5], [3.6, 5, 5], [3.9, 0, 0, 'cubic-bezier(.2,1.4,.4,1)']]).pulse(1, 3.9, .9); },
    /* 25 Meal journal — sort sample nutrients into three arcs; a daily log gains a row */
    25: function (c) { c.rot(1, [[1.4, 0], [1.75, -11], [2.2, 8], [2.65, -5], [3.1, 0]], 48, 42).thirds(1.7, 2.1).pulse(0, 3.9, .9); },
    /* 26 Audio press — thread strips through a mixing head; a podcast reel spins up */
    26: function (c) { c.pulse(1, 1.4, .5).sy(2, [[1.7, 1], [2.0, .5], [2.3, 1.15], [2.6, .6], [2.9, 1.05], [3.3, .75], [3.8, 1]], 64, 49).sy(3, [[1.7, 1], [2.0, 1.1], [2.3, .55], [2.6, 1.1], [2.9, .6], [3.3, 1.05], [3.8, 1]], 72, 49).sy(4, [[1.7, 1], [2.0, .6], [2.3, 1.2], [2.6, .8], [2.9, 1.25], [3.3, .6], [3.8, 1]], 80, 49.5).turn([[3.9, 0], [5.2, 180, 'cubic-bezier(.5,0,.6,1)'], [5.9, 240, 'linear']]).pulse(0, 3.9, .6); },
    /* 27 Prospect lens — reveal sample fields through a lens; an enriched profile stacks */
    27: function (c) { var lens = [[1.5, 0, 0], [2.2, -24, -19], [2.8, -26, -9], [3.5, 0, 0]]; c.move(3, lens).move(4, lens).draw(1, 2.1, .4).draw(2, 2.7, .4).pulse(3, 2.2, .5).pulse(0, 3.9, .9); },
    /* 28 Property desk — arrange viewing and contact slips; a task board updates */
    28: function (c) { c.draw(0, 1.4, .6).draw(1, 1.9, .8).sx(2, [[2.7, 1], [3.15, .3], [3.6, 1]], 43, 64).sweep(3.9, 1.1).pulse(2, 3.9, .7); },
    /* 29 Voice archive — align a spoken waveform with a source folio; a cited chat response forms */
    29: function (c) { c.draw(0, 1.4, 1.0).bead('M53 52 L59 44', 2.4, .35).pulse(1, 2.6, .5).draw(2, 2.9, .35).draw(3, 3.25, .35).pulse(0, 3.9, .5).pulse(1, 4.1, .7); },
    /* 30 Product observatory — align feature and keyword tiles; a search brief opens */
    30: function (c) { c.pulse(3, 1.4, .6).move(0, [[1.8, 0, 0], [2.4, 0, -9], [3.1, 0, -9], [3.7, 0, 0]]).draw(2, 2.6, .5).draw(1, 3.0, .85).pulse(0, 3.9, .9); },
    /* 31 Priority scale — tilt a weighted score dial; a draft outreach card advances */
    31: function (c) { c.rot(1, [[.3, 0], [.6, -96], [1.4, -96], [2.5, 13, 'cubic-bezier(.3,0,.2,1)'], [2.95, -6, 'ease-in-out'], [3.4, 0, 'ease-in-out']], 50, 67).pulse(2, 1.8, .4).pulse(3, 2.15, .4).pulse(4, 2.5, .4).pulse(0, 3.9, .9); },
    /* 32 Receipt scanner — slide a luminous OCR bar down (the bar is drawn in the artwork); amount and supplier align */
    32: function (c) { c.move(1, [[.3, 0, 0], [.7, 0, -21], [1.4, 0, -21], [3.6, 0, 26, 'linear'], [3.9, 0, 26], [4.5, 0, 0]]).key(c.p[1], 'stroke', [[1.4, LAV], [1.6, '#ffffff'], [3.6, '#ffffff'], [3.9, LAV]], LAV).pulse(2, 1.75, .6).pulse(3, 2.9, .6).pulse(0, 3.9, .9); },
    /* 33 Account prism — rotate three identity facets; a complete CRM profile docks */
    33: function (c) { c.rot(1, [[1.4, 0], [2.0, 120], [2.25, 120], [2.85, 240], [3.1, 240], [3.7, 360]], 65.3, 39.7).pulse(0, 2.05, .4).pulse(0, 2.9, .4).draw(2, 3.9, .4).draw(3, 4.25, .4).pulse(0, 3.9, .9); },
    /* 34 Call notebook — mark three moments on a meeting waveform's timeline; a preparation sheet folds out */
    34: function (c) { c.draw(0, 1.4, 1.0).bead('M24 70 H74', 2.45, 1.3).pulse(2, 2.7, .45).spark(48, 70, 3.05, .6).pulse(3, 3.35, .45).pulse(1, 3.9, .9); },
    /* 35 Approval gate — hold the envelope at a manual gate; an approval stamp unlocks it */
    35: function (c) { var hold = [[.3, 0, 0], [.6, -11, 0], [1.4, -11, 0], [2.2, 0, 0]]; c.move(0, hold).move(1, hold).sweep(1.4, .8, 0, 12).key(c.p[0], 'stroke', [[2.3, LAV], [2.6, '#9c8fb8'], [3.8, '#9c8fb8'], [4.4, LAV]], LAV).draw(2, 3.9, .55).pulse(2, 4.45, .6).sweep(4.3, .7, 12, 12); },
    /* 36 Delegation orrery — send subtasks to three orbiting discs; their answers reassemble */
    36: function (c) { var d = ART[35].g[0]; c.draw(0, 1.4, 2.2).bead(d, 1.5, 2.2, 2.6).bead(d, 1.9, 1.9, 2.6).bead(d, 2.3, 1.6, 2.6).pulse(0, 3.9, .9); },
    /* 37 Booking dial — rotate available time slots; one appointment locks in */
    37: function (c) { c.pulse(1, 1.4, .5).turn([[1.5, 0], [1.9, 30], [2.2, 30], [2.6, 60], [2.9, 60], [3.3, 90], [5.3, 90], [5.9, 90]]).pulse(2, 1.9, .3).pulse(3, 2.6, .3).draw(4, 3.9, .55).pulse(4, 4.45, .6).pulse(0, 4.5, .7); },
    /* 38 Semantic shelf — sweep a vector shelf for close matches; source snippets bracket the reply */
    38: function (c) { c.move(2, [[.3, 0, 0], [.7, 0, -17], [1.4, 0, -17], [3.3, 0, 15, 'cubic-bezier(.4,0,.6,1)'], [3.9, 0, 0]]).key(c.p[2], 'stroke', [[1.4, LAV], [1.6, '#ffffff'], [3.3, '#ffffff'], [3.8, LAV]], LAV).spark(30, 44, 2.1, .7).spark(66, 58, 2.8, .7).pulse(0, 3.9, .8).pulse(1, 4.1, .8); },
    /* 39 Contact refinery — slot company and role plates into place; a refreshed record glows */
    39: function (c) { c.pulse(1, 1.4, .5).pulse(2, 1.5, .5).slide(3, 1.7, .6, 17, 0).slide(4, 2.4, .6, 17, 0).pulse(3, 2.35, .4).pulse(4, 3.05, .4).pulse(0, 3.9, 1.0); },
    /* 40 Language bridge — pass text through paired language panes; a translated reply emerges */
    40: function (c) { c.pulse(0, 1.4, .6).draw(2, 1.8, .5).draw(3, 2.25, .3).bead('M40 44 L56 50 L66 54', 2.5, .7).draw(1, 2.9, .9).spark(70, 54, 3.7, .8).pulse(1, 3.95, .9); }
  };

  /* mount(host, n) → { play, pause, playing, destroy, svg }   (n = 1…40) */
  function mount(host, n) {
    if (!ART[n - 1] || !MOTION[n] || !('animate' in Element.prototype)) return null;
    var box = document.createElement('span'); box.className = 'wf-art-live'; box.innerHTML = svgMarkup(n);
    var svg = box.firstChild, c = new Scene(svg), on = false;
    host.appendChild(box);
    MOTION[n](c); c.frame(); c.build();
    /* States of one illustration:
         rest   the drawn artwork, nothing running
         idle   the drawn artwork with only its dashed rail drifting slowly: "alive, waiting"
         play   the full six-second sequence, looping
         wind   asked to stop: the sequence in progress runs to its end, then the illustration goes idle
         pause  frozen wherever it is (the expanded view's Pause button) */
    var line = svg.querySelector('.ar-line'), drift = null, main = [], mode = 'rest', timer = 0;
    c.anims.forEach(function (a) { if (!drift && a.effect && a.effect.target === line) drift = a; else main.push(a); });
    function all(f) { c.anims.forEach(f); }
    function clear() { if (timer) { clearTimeout(timer); timer = 0; } }
    function rate(r) { if (drift && drift.playbackRate !== r) drift.playbackRate = r; }
    var api = {
      svg: svg, n: n, count: c.anims.length,
      state: function () { return mode; },
      playing: function () { return mode === 'play' || mode === 'wind'; },
      play: function () { clear(); if (mode === 'play') return; mode = 'play'; rate(1); all(function (a) { a.play(); }); },
      pause: function () { clear(); if (mode === 'pause' || mode === 'rest') return; mode = 'pause'; all(function (a) { a.pause(); }); },
      rest: function () { clear(); mode = 'rest'; rate(1); all(function (a) { a.pause(); a.currentTime = 0; }); },
      idle: function () { clear(); mode = 'idle'; main.forEach(function (a) { a.pause(); a.currentTime = 0; }); if (drift) { rate(.5); drift.play(); } },
      /* Begin the sequence from its first frame. Already playing: nothing happens. Winding down: it simply carries on. */
      start: function () {
        clear();
        if (mode === 'play') return false;
        if (mode === 'wind') { mode = 'play'; return false; }
        mode = 'play'; rate(1);
        main.forEach(function (a) { a.currentTime = 0; a.play(); }); if (drift) drift.play();
        return true;
      },
      /* Stop after the sequence in progress. One that has barely begun (nothing has moved yet) stops at once. */
      wind: function () {
        if (mode !== 'play') return;
        var t = main.length ? (main[0].currentTime || 0) % LOOP : 0;
        if (t < 300) { api.idle(); return; }
        mode = 'wind'; timer = setTimeout(function () { timer = 0; api.idle(); }, LOOP - t);
      },
      time: function (ms) { all(function (a) { a.currentTime = ms; }); },
      destroy: function () { clear(); all(function (a) { a.cancel(); }); if (box.parentNode) box.parentNode.removeChild(box); }
    };
    return api;
  }
  window.ArqWorkflowMotion = { mount: mount, markup: svgMarkup, count: Object.keys(MOTION).length, LOOP: LOOP };
})();
