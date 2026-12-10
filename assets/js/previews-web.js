/* ARQOLUME design previews — the 40 website concepts.
   Original mini-interfaces by ARQOLUME. `ref`/`url` name the public site whose direction inspired each
   one; nothing from those sites is embedded or copied. Categories: ecom, studio, saas, biz, travel, edit. */
(function () {
  'use strict';
  var P = window.ArqPreviews, S = P.seg, R = P.rng, O = P.out, B = P.btn;
  function W(d) { d.kind = 'web'; P.add(d); }
  function rep(n, fn) { var a = []; for (var i = 0; i < n; i++) a.push(fn(i)); return a.join(''); }

  W({ id: 'opaline', name: 'Opaline', cat: 'studio', style: 'Immersive', ref: 'OFF+BRAND', url: 'https://www.itsoffbrand.com',
    line: 'A pearl floats over warm paper and leans toward the pointer.', hint: 'Move over the pearl, then change its finish.',
    bg: '#eae6db', fg: '#232327', ac: '#7449b0', font: 'serif', nav: ['Objects', 'Studio', 'Journal'], cta: 'Visit',
    kick: 'Material studies', h1: 'Objects in suspension', p: 'Immersive studies in material and light.',
    c: S('f', ['Pearl', 'Obsidian']) + O('t'), a: '<div class="orbw" data-ptr><i class="orb"></i><i class="sh"></i></div>',
    s: { f: 0 }, u: function (s) { return { t: s.f ? 'Obsidian · cool light' : 'Pearl · warm light' }; }, auto: [{ f: 1 }, { f: 0 }] });

  W({ id: 'veloce', name: 'Veloce', cat: 'ecom', style: 'Luxury', ref: 'Lamborghini', url: 'https://lamborghini.com',
    line: 'A graphite coupe in amber sidelight; scrub between two camera angles.', hint: 'Drag the camera slider from profile to detail.',
    bg: '#201b18', fg: '#f7f4ed', ac: '#ed955c', font: 'cond', lay: 'poster', img: 'car', nav: ['Models', 'Configure', 'Dealers'], cta: 'Reserve',
    kick: 'Gran turismo', h1: 'Made for the bend.', p: 'Grand touring in two perspectives.',
    c: R('t', 'Camera', 0, 100) + O('lens'), a: '<div class="car ph"></div>',
    s: { t: 0 }, u: function (s) { return { lens: (s.t < 50 ? 'Profile' : 'Detail') + ' · ' + Math.round(35 + s.t * 0.5) + ' mm' }; }, auto: [{ t: 100 }, { t: 0 }], every: 1400 });

  W({ id: 'foldware', name: 'Foldware', cat: 'ecom', style: 'Minimal', ref: 'Apple — MacBook', url: 'https://www.apple.com/macbook-neo',
    line: 'A coloured laptop balanced on a plinth; switch the casing finish.', hint: 'Choose a finish and watch the lid and price change.',
    bg: '#f7f5ee', fg: '#232327', ac: '#9ea94a', nav: ['Laptops', 'Compare', 'Support'], cta: 'Buy',
    kick: 'New · Foldware 13', h1: 'Light on your desk.', p: 'A portable study in colour and balance.',
    c: S('f', ['Citron', 'Graphite', 'Blush']) + O('price'), a: '<div class="lap"><i class="lid"><b data-txt="n"></b></i><i class="base"></i></div><i class="plinth"></i>',
    s: { f: 0 }, u: function (s) { return { n: ['Citron', 'Graphite', 'Blush'][s.f], price: ['From $1,099', 'From $1,199', 'From $1,099'][s.f] }; }, auto: [{ f: 1 }, { f: 2 }, { f: 0 }] });

  var ISS = [['QUE-41', 'Empty state for filters', 'In review', 'Mara'], ['QUE-38', 'Keyboard shortcuts sheet', 'In progress', 'Idris'], ['QUE-35', 'Faster project switcher', 'Todo', 'Lena'], ['QUE-29', 'Archive old cycles', 'Done', 'Tom']];
  W({ id: 'queue', name: 'Queue', cat: 'saas', style: 'Technology', ref: 'Linear', url: 'https://linear.app',
    line: 'A graphite issue tracker; open any task in a compact side panel.', hint: 'Click an issue to open it; close the panel to return.',
    bg: '#101916', fg: '#f7f4ed', ac: '#a7dda5', nav: ['Product', 'Method', 'Pricing'], cta: 'Start',
    kick: 'Issue tracking', h1: 'Work in sequence.', p: 'A focused space for product teams.',
    c: O('st') + B('data-set="o=-1"', 'Close panel', 'ghost'),
    a: '<div class="trk"><div class="col"><small>Cycle 12 · 4 issues</small>' + ISS.map(function (r, i) { return '<button type="button" class="is" data-set="o=' + i + '"><i></i><b>' + r[1] + '</b><em>' + r[0] + '</em></button>'; }).join('') +
      '</div><aside class="pan"><small data-txt="pid"></small><b data-txt="pt"></b><span class="tag" data-txt="ps"></span><p>Assignee · <span data-txt="pa"></span></p><p>Estimate · 2 points</p></aside></div>',
    s: { o: -1 }, u: function (s) { var r = ISS[s.o] || ISS[0]; return { pid: r[0], pt: r[1], ps: r[2], pa: r[3], st: s.o < 0 ? 'No issue open' : r[0] + ' open' }; }, auto: [{ o: 0 }, { o: 2 }, { o: -1 }], every: 1200 });

  W({ id: 'type-spring', name: 'Type Spring', cat: 'studio', style: 'Creative', ref: 'GSAP', url: 'https://gsap.com',
    line: 'Elastic display letters that answer a tension slider.', hint: 'Drag Tension and let go: the letters spring.',
    bg: '#221c32', fg: '#f7f4ed', ac: '#dfed77', font: 'cond', nav: ['Specimens', 'Licence', 'Docs'], cta: 'Get it',
    kick: 'Moving type', h1: 'Stretch the letters.', p: 'An interactive specimen for moving type.',
    c: R('k', 'Tension', 0, 100) + O('v'), a: '<div class="spr">' + 'SPRING'.split('').map(function (c, i) { return '<span style="--i:' + i + '">' + c + '</span>'; }).join('') + '</div>',
    s: { k: 20 }, u: function (s) { return { v: s.k + '%' }; }, auto: [{ k: 95 }, { k: 5 }, { k: 60 }], every: 800 });

  W({ id: 'folio-press', name: 'Folio Press', cat: 'edit', style: 'Editorial', ref: 'Structured', url: 'https://structured.money',
    line: 'A serif magazine cover over a still life; turn the issue.', hint: 'Turn the issue to open the spread, and back.',
    bg: '#f1e9d8', fg: '#232327', ac: '#83633b', font: 'serif', lay: 'edit', img: 'print', nav: ['Issues', 'Essays', 'Subscribe'], cta: 'Subscribe',
    kick: 'Spring issue', h1: 'The shape of quiet', p: 'Objects and ideas from our spring issue.',
    c: B('data-cyc="pg=2"', 'Turn the issue') + O('pn'),
    a: '<div class="mag"><div class="in"><small>Essay</small><b class="serif">On rooms that listen</b><p>A slow walk through six interiors built around silence, with drawings by the studio.</p><i></i><i></i><i></i></div><div class="cv ph"><b class="serif">Folio</b><small>No. 12 · Spring</small></div></div>',
    s: { pg: 0 }, u: function (s) { return { pn: s.pg ? 'Pages 2–3' : 'Cover · No. 12' }; }, auto: [{ pg: 1 }, { pg: 0 }], every: 1500 });

  var PO = [['Tide', 1], ['Marrow', 2], ['Kiosk', 3], ['Loam', 1], ['Verso', 2]];
  W({ id: 'practice-office', name: 'Practice Office', cat: 'studio', style: 'Bold', ref: 'Awesomic', url: 'https://www.awesomic.io',
    line: 'A white studio catalogue; filter a strip of case-study covers.', hint: 'Filter the covers by discipline.',
    bg: '#f9f5ec', fg: '#232327', ac: '#d55f35', font: 'cond', lay: 'full', nav: ['Work', 'Studio', 'Hire us'], cta: 'Brief us',
    body: '<div class="po"><div class="top"><div><small class="kick">Independent studio</small><h1>Works in progress.</h1></div><div class="ctl">' + S('fl', ['All', 'Identity', 'Web', 'Print']) + O('n') + '</div></div><div class="strip">' +
      PO.map(function (c, i) { return '<div class="cv k' + c[1] + '" style="--i:' + i + '"><i></i><b>' + c[0] + '</b><small>' + ['', 'Identity', 'Web', 'Print'][c[1]] + '</small></div>'; }).join('') + '</div></div>',
    s: { fl: 0 }, u: function (s) { return { n: [5, 2, 2, 1][s.fl] + (s.fl === 3 ? ' study' : ' studies') }; }, auto: [{ fl: 1 }, { fl: 2 }, { fl: 3 }, { fl: 0 }] });

  W({ id: 'halo-audio', name: 'Halo Audio', cat: 'ecom', style: 'Product', ref: 'Apple', url: 'https://www.apple.com',
    line: 'A metallic speaker in darkness that turns into its specification view.', hint: 'Switch to Specification and back.',
    bg: '#15171c', fg: '#f7f4ed', ac: '#a4baff', nav: ['Speakers', 'Sound', 'Stores'], cta: 'Order',
    kick: 'Halo One', h1: 'Hear the form.', p: 'A closer look at a spatial sound object.',
    c: S('v', ['Product', 'Specification']) + O('m'),
    a: '<div class="spk"><i class="cyl"></i><i class="glow"></i></div><ul class="pspec"><li><b>360°</b> spatial field</li><li><b>6</b> beam drivers</li><li><b>18 h</b> on one charge</li></ul>',
    s: { v: 0 }, u: function (s) { return { m: s.v ? 'Aluminium · 1.4 kg' : 'Spatial sound object' }; }, auto: [{ v: 1 }, { v: 0 }], every: 1500 });

  W({ id: 'cloudline', name: 'Cloudline', cat: 'travel', style: 'Immersive', ref: 'Air', url: 'https://air.inc',
    line: 'A horizon fading through bands of atmosphere as you change the scene.', hint: 'Pick a time of day and watch the sky re-light.',
    bg: '#e8f2f8', fg: '#232327', ac: '#47708d', font: 'serif', lay: 'poster', nav: ['Routes', 'Cabins', 'Journal'], cta: 'Fly',
    kick: 'Above the weather', h1: 'Between altitudes.', p: 'A slow exploration of the skyline.',
    c: S('sc', ['Dawn', 'Noon', 'Twilight']) + O('alt'), a: '<div class="sky"><i class="sun"></i><i class="bd b1"></i><i class="bd b2"></i><i class="bd b3"></i><i class="bd b4"></i></div>',
    s: { sc: 0 }, u: function (s) { return { alt: ['2,400 m · 06:10', '9,800 m · 12:30', '11,200 m · 19:45'][s.sc] }; }, auto: [{ sc: 1 }, { sc: 2 }, { sc: 0 }], every: 1300 });

  var RT = [['Nice → Olbia', '412 km · 0 h 55'], ['Geneva → Ibiza', '1,020 km · 1 h 50']];
  W({ id: 'aileron', name: 'Aileron', cat: 'travel', style: 'Luxury', ref: 'Hyer Aviation', url: 'https://www.flyhyer.com',
    line: 'An aircraft profile in a sky-blue field; trace its route.', hint: 'Choose a route, then trace it.',
    bg: '#d7eaf1', fg: '#232327', ac: '#355873', font: 'serif', lay: 'full', nav: ['Charter', 'Fleet', 'Routes'], cta: 'Request',
    body: '<div class="ail"><div class="cp"><small class="kick">Private charter</small><h1>Beyond the runway.</h1><div class="ctl">' + S('r', RT.map(function (r) { return r[0]; })) + B('data-tog="go"', '<span data-txt="b"></span>') + O('info') + '</div></div>' +
      '<svg viewBox="0 0 600 220" aria-hidden="true"><path class="gh r0" d="M60 170 C180 40 380 40 540 150"/><path class="gh r1" d="M60 120 C200 200 400 10 540 70"/><path class="rt r0" pathLength="1" d="M60 170 C180 40 380 40 540 150"/><path class="rt r1" pathLength="1" d="M60 120 C200 200 400 10 540 70"/><circle cx="60" cy="170" r="5" class="pt r0"/><circle cx="540" cy="150" r="5" class="pt r0"/><circle cx="60" cy="120" r="5" class="pt r1"/><circle cx="540" cy="70" r="5" class="pt r1"/><path class="pln" d="M-22 -3h30l8-8h4l-4 8h6c2 0 2 3 0 3h-44z"/></svg></div>',
    s: { r: 0, go: 0 }, on: function (s) { if (s._r !== s.r) { if (s._r !== undefined) s.go = 0; s._r = s.r; } },
    u: function (s) { return { info: RT[s.r][1], b: s.go ? 'Reset route' : 'Trace route' }; }, auto: [{ go: 1 }, { go: 0, r: 1 }, { go: 1 }, { go: 0, r: 0 }], every: 1700 });

  var QQ = [['Outline a talk', 'Start with one scene, introduce a tension, then resolve it in three short beats.'], ['Name a studio', 'Three directions: a place (Harbour Row), a tool (Plumb Line), a feeling (Low Tide).'], ['Plan a week', 'Two deep-work mornings, one admin afternoon, and Friday kept clear for review.']];
  W({ id: 'quiet-query', name: 'Quiet Query', cat: 'saas', style: 'Minimal', ref: 'ChatGPT', url: 'https://chatgpt.com',
    line: 'A single prompt on ivory with three scripted responses.', hint: 'Choose a prompt and watch the scripted answer write itself.',
    bg: '#f8f6f1', fg: '#232327', ac: '#796397', font: 'serif', lay: 'full', nav: ['Product', 'Research', 'Sign in'], cta: 'Try',
    body: '<div class="qq"><h1>What is on your mind?</h1><div class="box"><span data-txt="q"></span><i></i></div><div class="ctl">' + QQ.map(function (q, i) { return '<button type="button" class="pchip" data-set="q=' + i + ';n=0">' + q[0] + '</button>'; }).join('') + '</div><p class="ans" data-txt="a"></p><small class="dim">Scripted sample. No model is called.</small></div>',
    s: { q: -1, n: 0 }, tick: function (s, dt) { if (s.q < 0 || s.n >= QQ[s.q][1].length) return false; s.n = Math.min(QQ[s.q][1].length, s.n + Math.ceil(dt * 60)); return true; },
    u: function (s) { return { q: s.q < 0 ? 'Ask anything…' : QQ[s.q][0], a: s.q < 0 ? '' : QQ[s.q][1].slice(0, s.n) }; }, auto: [{ q: 0, n: 0 }, { q: 1, n: 0 }, { q: -1, n: 0 }], every: 1900 });

  W({ id: 'timbre-lab', name: 'Timbre Lab', cat: 'saas', style: 'Technology', ref: 'ElevenLabs', url: 'https://elevenlabs.io',
    line: 'A quiet control desk with colour-coded synthetic voice waveforms.', hint: 'Switch voices; pause and resume the waveform.',
    bg: '#faf2e5', fg: '#232327', ac: '#b66340', nav: ['Voices', 'API', 'Pricing'], cta: 'Sign up',
    kick: 'Synthetic voice', h1: 'Voices in colour.', p: 'Explore three synthetic voice signatures.',
    c: S('v', ['Alto', 'Tenor', 'Bass']) + B('data-tog="pl"', '<span data-txt="b"></span>', 'ghost'),
    a: '<div class="pdesk"><div class="wv">' + rep(26, function (i) { return '<i style="--i:' + i + ';--h:' + (30 + Math.round(Math.abs(Math.sin(i * 1.7)) * 60)) + '"></i>'; }) + '</div><div class="rd"><b data-txt="n"></b><span data-txt="hz"></span></div></div>',
    s: { v: 0, pl: 1 }, u: function (s) { return { b: s.pl ? 'Pause' : 'Play', n: ['Alto · Wren', 'Tenor · Cal', 'Bass · Odo'][s.v], hz: ['220 Hz', '147 Hz', '82 Hz'][s.v] }; }, auto: [{ v: 1 }, { v: 2 }, { v: 0 }] });

  var PC = [['Toggle', 'radius 99 · 2 states'], ['Card', 'radius 14 · elevation 2'], ['Field', 'radius 8 · focus ring'], ['Badge', 'radius 6 · 4 tones']];
  W({ id: 'parts-cabinet', name: 'Parts Cabinet', cat: 'saas', style: 'Creative', ref: 'Osmo', url: 'https://www.osmo.supply',
    line: 'Interface component cards fanned across a canvas; inspect one.', hint: 'Pick a card from the fan to inspect it.',
    bg: '#e1efce', fg: '#232327', ac: '#445f31', nav: ['Components', 'Kits', 'Licence'], cta: 'Browse',
    kick: 'Component supply', h1: 'The component shelf.', p: 'A field kit for playful interfaces.',
    c: O('nm') + O('pr'), a: '<div class="fan">' + PC.map(function (c, i) { return '<button type="button" class="cd c' + i + '" data-set="c=' + i + '"><small>0' + (i + 1) + '</small><b>' + c[0] + '</b><i></i></button>'; }).join('') + '</div>',
    s: { c: 1 }, u: function (s) { return { nm: PC[s.c][0], pr: PC[s.c][1] }; }, auto: [{ c: 2 }, { c: 3 }, { c: 0 }, { c: 1 }], every: 900 });

  W({ id: 'carbon-copy', name: 'Carbon Copy', cat: 'ecom', style: 'Editorial', ref: 'Ditto', url: 'https://trustditto.com',
    line: 'Stationery laid out in a print-workshop grid; switch the ink.', hint: 'Change the ink combination and the set is reprinted.',
    bg: '#fff0c7', fg: '#232327', ac: '#334eaa', font: 'serif', nav: ['Stationery', 'Custom', 'Press'], cta: 'Order',
    kick: 'Print workshop', h1: 'Ink meets paper.', p: 'Experiments from an independent print shop.',
    c: S('k', ['Ultramarine', 'Vermilion', 'Forest']) + O('n'),
    a: '<div class="stn"><div class="lh"><b>CC</b><i></i><i></i><i></i></div><div class="bc"><b>Carbon Copy</b><small>Printers since 1987</small></div><div class="env"><i></i></div><div class="st">✦</div></div>',
    s: { k: 0 }, u: function (s) { return { n: ['on cream wove', 'on blush laid', 'on kraft'][s.k] }; }, auto: [{ k: 1 }, { k: 2 }, { k: 0 }] });

  W({ id: 'unit-works', name: 'Unit Works', cat: 'studio', style: 'Bold', ref: 'DayOS', url: 'https://www.dayos.com',
    line: 'A modular object built from bold cubes that snaps into new arrangements.', hint: 'Snap the cubes into a tower, a bridge or a stair.',
    bg: '#ebe4cf', fg: '#232327', ac: '#df542f', font: 'cond', nav: ['System', 'Projects', 'Contact'], cta: 'Build',
    kick: 'Modular system', h1: 'Built in pieces.', p: 'A modular study in proportion.',
    c: S('m', ['Tower', 'Bridge', 'Stair']) + O('n'), a: '<div class="cubes">' + rep(4, function (i) { return '<i class="q' + i + '"></i>'; }) + '</div>',
    s: { m: 0 }, u: function (s) { return { n: ['4 units · 1 × 4', '4 units · 3 × 2', '4 units · 4 steps'][s.m] }; }, auto: [{ m: 1 }, { m: 2 }, { m: 0 }] });

  W({ id: 'modular-ui', name: 'Modular UI', cat: 'saas', style: 'Product', ref: 'shadcn/ui', url: 'https://ui.shadcn.com',
    line: 'A monochrome component specimen sheet with working states.', hint: 'Use the switch, checkbox, tabs, slider and counter.',
    bg: '#f4f4f2', fg: '#232327', ac: '#4c556f', font: 'mono', nav: ['Docs', 'Components', 'Themes'], cta: 'Install',
    kick: 'Component library', h1: 'Interface specimens', p: 'Explore a small library of tactile controls.',
    c: O('log'),
    a: '<div class="sheet"><div class="cell"><small>Switch</small><button type="button" class="sw" data-tog="sw" aria-label="Switch"><i></i></button></div><div class="cell"><small>Checkbox</small><button type="button" class="ck" data-tog="ck" aria-label="Checkbox">✓</button></div>' +
      '<div class="cell wide"><small>Tabs</small>' + S('tab', ['Account', 'Team', 'Billing'], 'tabs') + '</div><div class="cell wide"><small>Slider</small><input type="range" min="0" max="100" data-rng="val" aria-label="Slider"><span data-txt="val"></span></div>' +
      '<div class="cell wide"><small>Counter</small><button type="button" class="pchip" data-add="cnt=1">Add</button><b data-txt="cnt"></b></div></div>',
    s: { sw: 1, ck: 0, tab: 0, val: 40, cnt: 0 },
    u: function (s) { return { val: s.val + '%', cnt: String(s.cnt), log: 'switch ' + (s.sw ? 'on' : 'off') + ' · ' + (s.ck ? 'checked' : 'unchecked') + ' · ' + ['account', 'team', 'billing'][s.tab] }; },
    auto: [{ sw: 0 }, { ck: 1, tab: 1 }, { val: 80, tab: 2 }, { sw: 1, ck: 0, tab: 0, val: 40 }], every: 800 });

  W({ id: 'bronze-field', name: 'Bronze Field', cat: 'studio', style: 'Immersive', ref: 'Monopo Saigon', url: 'https://monopo.vn',
    line: 'Flowing bronze terrain behind a still masthead; shift the light.', hint: 'Drag Light to move the sun across the terrain.',
    bg: '#24251f', fg: '#f7f4ed', ac: '#ce985f', font: 'serif', lay: 'poster', nav: ['Projects', 'Lab', 'Contact'], cta: 'Hello',
    kick: 'Creative studio', h1: 'Contours in motion.', p: 'A digital landscape in oxidised bronze.',
    c: R('l', 'Light', 0, 100) + O('v'), a: '<div class="ter"><i></i><i></i></div>',
    s: { l: 35 }, u: function (s) { return { v: Math.round(s.l * 1.8) + '° azimuth' }; }, auto: [{ l: 90 }, { l: 10 }, { l: 35 }], every: 1200 });

  var NM = [['Room to think.', 'I · The summit'], ['A longer view.', 'II · The valley'], ['Kept in trust.', 'III · The lake']];
  W({ id: 'northmark', name: 'Northmark', cat: 'biz', style: 'Luxury', ref: 'Origin Financial', url: 'https://www.useorigin.com',
    line: 'A mountain panorama under a serif title; reveal the next chapter.', hint: 'Step through the three chapters.',
    bg: '#eaf0e6', fg: '#232327', ac: '#41654c', font: 'serif', lay: 'poster', img: 'mountain', nav: ['Wealth', 'Planning', 'About'], cta: 'Talk to us',
    kick: 'Private wealth', h1: '<span data-txt="h"></span>', p: 'Field notes from the northern range.',
    c: B('data-cyc="ch=3"', 'Next chapter →') + O('n'), a: '<div class="pano ph"></div>',
    s: { ch: 0 }, u: function (s) { return { h: NM[s.ch][0], n: NM[s.ch][1] }; }, auto: [{ ch: 1 }, { ch: 2 }, { ch: 0 }], every: 1400 });

  W({ id: 'minute-metrics', name: 'Minute Metrics', cat: 'saas', style: 'Minimal', ref: 'Visitors', url: 'https://visitors.now',
    line: 'One headline statistic that unfolds into a restrained chart.', hint: 'Unfold the chart, then change the range.',
    bg: '#faf7fd', fg: '#232327', ac: '#925aad', nav: ['Features', 'Pricing', 'Log in'], cta: 'Start free',
    kick: 'Web analytics', h1: 'Traffic at a glance.', p: 'An independent publication in numbers.',
    c: B('data-tog="open"', '<span data-txt="b"></span>') + S('rg', ['Today', '7 days']),
    a: '<div class="mm"><small>Visitors</small><b data-txt="st"></b><svg viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"><path class="g0" pathLength="1" d="M0 90 L40 70 L80 78 L120 40 L160 52 L200 24 L240 36 L300 12"/><path class="g1" pathLength="1" d="M0 60 L40 84 L80 50 L120 58 L160 22 L200 44 L240 18 L300 30"/></svg><span data-txt="d"></span></div>',
    s: { open: 0, rg: 0 }, u: function (s) { return { st: s.rg ? '48,210' : '6,904', d: s.rg ? '+12% on last week' : '+4% on yesterday', b: s.open ? 'Fold the chart' : 'Unfold the chart' }; },
    auto: [{ open: 1 }, { rg: 1 }, { rg: 0 }, { open: 0 }], every: 1100 });

  var RM = [['Ines Varga', 'Contract draft v3', 'Marked the two clauses we discussed. Happy to sign once you confirm the dates.'], ['Studio Kiln', 'Invoice 2041', 'Attached is the invoice for the March workshop. Payment terms are fourteen days.'], ['Theo Lund', 'Thursday review', 'Could we move the review to 15:00? The prototype needs one more pass.']];
  W({ id: 'relay-mail', name: 'Relay Mail', cat: 'saas', style: 'Technology', ref: 'Superhuman', url: 'https://superhuman.com',
    line: 'An editorial inbox panel sliding over an indigo-to-rose field.', hint: 'Open a message, then mark it done.',
    bg: '#282034', fg: '#f7f4ed', ac: '#d4a6ee', font: 'serif', nav: ['Product', 'Teams', 'Pricing'], cta: 'Get it',
    kick: 'Email, quieter', h1: 'Find your focus.', p: 'A quieter workspace for correspondence.',
    c: O('n'), a: '<div class="mail"><div class="lst">' + RM.map(function (m, i) { return '<button type="button" class="ms m' + i + '" data-set="m=' + i + '"><b>' + m[0] + '</b><span>' + m[1] + '</span></button>'; }).join('') +
      '<p class="zero">Inbox zero.</p></div><article class="rd"><small data-txt="f"></small><b data-txt="sb"></b><p data-txt="bd"></p><button type="button" class="pchip" data-do="done">Done ✓</button><button type="button" class="pchip" data-set="m=-1">Back</button></article></div>',
    s: { m: -1, d0: 0, d1: 0, d2: 0 }, acts: { done: function (s) { if (s.m >= 0) { s['d' + s.m] = 1; s.m = -1; } } },
    u: function (s) { var m = RM[s.m] || RM[0], left = 3 - s.d0 - s.d1 - s.d2; return { f: m[0], sb: m[1], bd: m[2], n: 'Inbox · ' + left, '--left': left }; },
    auto: [{ m: 0 }, { m: -1, d0: 1 }, { m: 1 }, { m: -1, d0: 0 }], every: 1200 });

  W({ id: 'dot-assembly', name: 'Dot Assembly', cat: 'studio', style: 'Creative', ref: 'Hyperstudio', url: 'https://hyperstudio.org',
    line: 'A luminous point mesh sweeping behind oversized studio type.', hint: 'Re-form the points as a field, a cluster or a wave.',
    bg: '#181b21', fg: '#f7f4ed', ac: '#93c5ff', font: 'cond', lay: 'full', nav: ['Work', 'Method', 'Contact'], cta: 'Say hi',
    body: '<div class="dots"><i class="mesh"></i><div class="cp"><small class="kick">Generative identity</small><h1>A studio<br>of points.</h1><div class="ctl">' + S('m', ['Field', 'Cluster', 'Wave']) + O('n') + '</div></div></div>',
    s: { m: 0 }, u: function (s) { return { n: ['1,024 points · flat', '1,024 points · gathered', '1,024 points · rolling'][s.m] }; }, auto: [{ m: 1 }, { m: 2 }, { m: 0 }], every: 1200 });

  var SN = [['Violet Hours', 'Recorded in one room over two nights. Listen for the piano bench at 2:14.'], ['After Rain', 'Tape hiss kept on purpose; the guitar was tuned a half-step down.'], ['Low Tide', 'A single take. The harbour is audible under the last chorus.']];
  W({ id: 'sleeve-notes', name: 'Sleeve Notes', cat: 'edit', style: 'Editorial', ref: 'Audyr', url: 'https://audyr.com',
    line: 'Oversized listening notes and album imagery as a reading spread.', hint: 'Choose a track: the record slides out and the note changes.',
    bg: '#f6e1c8', fg: '#232327', ac: '#ad4338', font: 'serif', nav: ['Records', 'Notes', 'Radio'], cta: 'Listen',
    kick: 'Listening notes', h1: 'Listen closer.', p: '<span data-txt="note"></span>',
    c: SN.map(function (t, i) { return '<button type="button" class="pchip" data-set="t=' + i + '">' + (i + 1) + ' · ' + t[0] + '</button>'; }).join(''),
    a: '<div class="slv"><i class="rec"></i><div class="jk"><b class="serif" data-txt="ttl"></b><small>Side A</small></div></div>',
    s: { t: 0 }, u: function (s) { return { note: SN[s.t][1], ttl: SN[s.t][0] }; }, auto: [{ t: 1 }, { t: 2 }, { t: 0 }], every: 1300 });

  var PS = [['Courtyard House', 'Porto · 2024'], ['Salt Pavilion', 'Lyon · 2023'], ['Archive Stair', 'Ghent · 2022']];
  W({ id: 'plinth-studio', name: 'Plinth Studio', cat: 'studio', style: 'Bold', ref: 'The1 Amsterdam', url: 'https://the1.amsterdam',
    line: 'A condensed wordmark over architectural photography; swap the featured project.', hint: 'Step to the next or previous project.',
    bg: '#e6e4db', fg: '#232327', ac: '#74694b', font: 'cond', lay: 'poster', img: 'house', nav: ['Projects', 'Practice', 'News'], cta: 'Contact',
    kick: 'Architecture & interiors', h1: 'Plinth', p: '<span data-txt="t"></span> · <span data-txt="y"></span>',
    c: B('data-add="i=-1" data-min="0" aria-label="Previous project"', '←', 'ghost') + B('data-add="i=1" data-max="2" aria-label="Next project"', '→', 'ghost') + O('n'), a: '<div class="arc ph"></div>',
    s: { i: 0 }, u: function (s) { return { t: PS[s.i][0], y: PS[s.i][1], n: '0' + (s.i + 1) + ' / 03' }; }, auto: [{ i: 1 }, { i: 2 }, { i: 0 }], every: 1200 });

  W({ id: 'forma-goods', name: 'Forma Goods', cat: 'ecom', style: 'Product', ref: 'Getburnt', url: 'https://www.getburnt.ai',
    line: 'A warm product still with punchy labels and a finish selector.', hint: 'Choose a finish; the lamp, label and price follow.',
    bg: '#f6ebdd', fg: '#232327', ac: '#937146', font: 'cond', lay: 'edit', img: 'glass', nav: ['Shop', 'Materials', 'Stockists'], cta: 'Bag (0)',
    kick: 'Lamp No. 4', h1: 'Designed to glow.', p: 'A collection of quiet domestic objects.',
    c: S('m', ['Stone', 'Amber', 'Smoke']) + O('pr'), a: '<div class="gl ph"></div><b class="lb l1" data-txt="nm"></b><b class="lb l2">Spun steel</b>',
    s: { m: 0 }, u: function (s) { return { nm: ['Stone', 'Amber', 'Smoke'][s.m], pr: ['€64', '€72', '€68'][s.m] }; }, auto: [{ m: 1 }, { m: 2 }, { m: 0 }] });

  W({ id: 'token-room', name: 'Token Room', cat: 'saas', style: 'Immersive', ref: 'AuthKit', url: 'https://authkit.com',
    line: 'Identity cards floating around a softly lit lock; assemble them.', hint: 'Assemble the three credentials to open the lock.',
    bg: '#181e2d', fg: '#f7f4ed', ac: '#9abcff', nav: ['Docs', 'Sign-in', 'Pricing'], cta: 'Start',
    kick: 'Authentication', h1: 'Proof of identity.', p: 'An optical study in layered credentials.',
    c: B('data-tog="v"', '<span data-txt="b"></span>') + O('st'),
    a: '<div class="tok"><i class="lock"><i class="sh"></i></i><div class="idc i0"><small>Passkey</small><b>▦</b></div><div class="idc i1"><small>Email</small><b>@</b></div><div class="idc i2"><small>Device</small><b>◈</b></div></div>',
    s: { v: 0 }, u: function (s) { return { b: s.v ? 'Scatter' : 'Assemble identity', st: s.v ? 'Verified · 3 of 3' : 'Waiting · 0 of 3' }; }, auto: [{ v: 1 }, { v: 0 }], every: 1500 });

  W({ id: 'mortise', name: 'Mortise', cat: 'biz', style: 'Luxury', ref: 'Ashton Bespoke', url: 'https://www.ashtonbespoke.co.uk',
    line: 'Close-ups of fitted joinery; cut between views and choose oak or walnut.', hint: 'Switch the timber, then cut between the three views.',
    bg: '#ece3d3', fg: '#232327', ac: '#855c3b', font: 'serif', lay: 'edit', img: 'room', nav: ['Rooms', 'Process', 'Visit'], cta: 'Consult',
    kick: 'Bespoke joinery', h1: 'Made to measure.', p: 'Explore the grain of fitted interiors.',
    c: S('w', ['Oak', 'Walnut']) + S('cut', ['Room', 'Shelf', 'Joint']) + O('n'), a: '<div class="jn ph"></div><div class="jn wal ph"></div>',
    s: { w: 0, cut: 0 }, u: function (s) { return { n: (s.w ? 'Walnut' : 'Oak') + ' · ' + ['full room', 'shelf detail', 'mitre joint'][s.cut] }; }, auto: [{ w: 1 }, { cut: 1 }, { cut: 2 }, { w: 0, cut: 0 }] });

  var TR = [['7D', '12,480', '+6.1%'], ['30D', '51,902', '+11.4%'], ['90D', '148,330', '+23.8%']];
  W({ id: 'trace-report', name: 'Trace Report', cat: 'saas', style: 'Minimal', ref: 'Seline Analytics', url: 'https://seline.so',
    line: 'A single trend chart with generous space; switch the time range.', hint: 'Switch between 7, 30 and 90 days.',
    bg: '#ebf6ec', fg: '#232327', ac: '#3f765a', nav: ['Product', 'Docs', 'Pricing'], cta: 'Try it',
    kick: 'Analytics', h1: 'Numbers in context.', p: 'A compact publishing desk for analytics.',
    c: S('r', ['7D', '30D', '90D']) + O('dl'),
    a: '<div class="tr"><small>Page views</small><b data-txt="tot"></b><svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path class="p0" pathLength="1" d="M0 80 L50 70 L100 86 L150 50 L200 60 L250 34 L300 40"/><path class="p1" pathLength="1" d="M0 96 L30 80 L60 88 L90 60 L120 70 L150 44 L180 56 L210 30 L240 42 L270 20 L300 26"/><path class="p2" pathLength="1" d="M0 104 C60 96 80 60 120 70 S190 20 230 34 S280 8 300 10"/></svg></div>',
    s: { r: 0 }, u: function (s) { return { tot: TR[s.r][1], dl: TR[s.r][2] + ' vs previous' }; }, auto: [{ r: 1 }, { r: 2 }, { r: 0 }] });

  W({ id: 'chainlight', name: 'Chainlight', cat: 'saas', style: 'Technology', ref: 'Monad', url: 'https://www.monad.com',
    line: 'Luminous network tiles stacked on black; inspect any node.', hint: 'Select a tile to inspect that node.',
    bg: '#201d30', fg: '#f7f4ed', ac: '#c59bff', font: 'mono', nav: ['Network', 'Build', 'Explorer'], cta: 'Docs',
    kick: 'Layer one', h1: 'A connected plane.', p: 'Inspect the layers of a network.',
    c: O('id') + O('lat') + O('pe'), a: '<div class="net">' + rep(12, function (i) { return '<button type="button" class="nd" style="--i:' + i + '" data-set="n=' + i + '" aria-label="Node ' + (i + 1) + '"></button>'; }) + '</div>',
    s: { n: 5 }, u: function (s) { return { id: 'node-' + (1041 + s.n * 7), lat: (18 + (s.n * 13) % 40) + ' ms', pe: (24 + (s.n * 5) % 19) + ' peers' }; }, auto: [{ n: 2 }, { n: 9 }, { n: 6 }, { n: 5 }], every: 800 });

  var RS = [['Harbour Signs', 'Wayfinding'], ['Glasshouse', 'Exhibition'], ['Field Atlas', 'Publication']];
  W({ id: 'rail-studio', name: 'Rail Studio', cat: 'studio', style: 'Creative', ref: 'AREA 17', url: 'https://area17.com',
    line: 'Layered project photography beside a narrow navigation rail; advance the gallery.', hint: 'Advance the stack to the next project.',
    bg: '#f5f0e7', fg: '#232327', ac: '#b74a40', lay: 'full', img: 'art', nav: ['Index', 'Studio', 'Contact'], cta: 'Enquire',
    body: '<div class="rail"><ol class="rl"><li>Index</li><li>Clients</li><li>Awards</li><li>Careers</li></ol><div class="cp"><small class="kick">Selected work</small><h1>Index of projects</h1><p><b data-txt="t"></b> · <span data-txt="k"></span></p><div class="ctl">' + B('data-cyc="i=3"', 'Next project →') + O('n') + '</div></div><div class="stk">' + rep(3, function (i) { return '<i class="ph p' + i + '"></i>'; }) + '</div></div>',
    s: { i: 0 }, u: function (s) { return { t: RS[s.i][0], k: RS[s.i][1], n: '0' + (s.i + 1) + ' / 03' }; }, auto: [{ i: 1 }, { i: 2 }, { i: 0 }], every: 1100 });

  var AR = [['Sparse models, dense habits', 'Why small systems learn routines faster than rules.'], ['Notes on patient software', 'Interfaces that wait: a study of deferred actions.'], ['A grammar for tools', 'Twelve verbs that describe most creative software.'], ['Reading rooms online', 'What quiet libraries can teach long-form sites.']];
  W({ id: 'abstract-review', name: 'Abstract Review', cat: 'edit', style: 'Editorial', ref: 'General Intelligence Company', url: 'https://www.generalintelligencecompany.com',
    line: 'Research abstracts in a newspaper grid; expand one article.', hint: 'Open an abstract to read it across the page.',
    bg: '#f2ede2', fg: '#232327', ac: '#6d6350', font: 'serif', lay: 'full', nav: ['Papers', 'Authors', 'About'], cta: 'Subscribe',
    body: '<div class="abr"><div class="mast"><h1>Research in brief.</h1><span>Vol. 4 · Working papers</span>' + B('data-set="o=-1"', 'All papers', 'ghost') + '</div><div class="grid">' + AR.map(function (a, i) {
      return '<button type="button" class="ab a' + i + '" data-set="o=' + i + '"><small>Paper 0' + (i + 1) + '</small><b class="serif">' + a[0] + '</b><span>' + a[1] + '</span><em>Continued: the full abstract sets out the method, three findings and what remains open, in under four hundred words.</em></button>'; }).join('') + '</div></div>',
    s: { o: -1 }, auto: [{ o: 0 }, { o: 3 }, { o: -1 }], every: 1300 });

  W({ id: 'full-pitch', name: 'Full Pitch', cat: 'studio', style: 'Bold', ref: 'Athletics', url: 'https://athleticsnyc.com',
    line: 'A full-width kinetic wordmark over cropped campaign imagery.', hint: 'Change the pace of the wordmark and the crop.',
    bg: '#252122', fg: '#f7f4ed', ac: '#ffad63', font: 'cond', lay: 'full', img: 'train', nav: ['Campaigns', 'Agency', 'Contact'], cta: 'Pitch us',
    body: '<div class="fp"><i class="shot ph"></i><div class="mq"><span>FULL PITCH — MOVE THE MARK — FULL PITCH — MOVE THE MARK — </span></div><div class="cp"><small class="kick">Identity for movement and sport</small><div class="ctl">' + S('sp', ['Jog', 'Run', 'Sprint']) + O('n') + '</div></div></div>',
    s: { sp: 1 }, u: function (s) { return { n: ['6 km/h', '12 km/h', '24 km/h'][s.sp] }; }, auto: [{ sp: 2 }, { sp: 0 }, { sp: 1 }], every: 1200 });

  var CT = ['Tue 09:40', 'Thu 14:30', 'Fri 11:15'];
  W({ id: 'careday', name: 'Careday', cat: 'biz', style: 'Product', ref: 'August Health', url: 'https://www.augusthealth.com',
    line: 'A calm care dashboard with a step-through sample appointment.', hint: 'Choose a time and step through the sample appointment.',
    bg: '#eff5ec', fg: '#232327', ac: '#527963', nav: ['Care', 'Clinics', 'Sign in'], cta: 'Book',
    kick: 'Sample appointment', h1: 'Your next visit.', p: 'A simple sample appointment desk.',
    c: B('data-add="st=-1" data-min="0"', 'Back', 'ghost') + B('data-add="st=1" data-max="2"', 'Next') + O('pg'),
    a: '<div class="cd"><div class="bar"><i></i></div><div class="pn"><section><small>1 · Choose a time</small>' + S('tm', CT) + '</section><section><small>2 · Details</small><p>Dr. Amara Osei · General check<br>Northside Clinic, Room 3</p></section><section><small>3 · Summary</small><b data-txt="sum"></b><p>Sample only. Nothing is booked or sent.</p></section></div></div>',
    s: { st: 0, tm: 1 }, u: function (s) { return { sum: CT[s.tm] + ' · Dr. Osei', pg: 'Step ' + (s.st + 1) + ' of 3' }; }, auto: [{ tm: 2 }, { st: 1 }, { st: 2 }, { st: 0, tm: 1 }], every: 1000 });

  W({ id: 'mirror-unit', name: 'Mirror Unit', cat: 'studio', style: 'Immersive', ref: 'Auros', url: 'https://auros.global',
    line: 'A metallic sculpture mirrored in a dark floor; orbit it by a few degrees.', hint: 'Drag Orbit to turn the sculpture and its reflection.',
    bg: '#171b21', fg: '#f7f4ed', ac: '#a6cbd3', font: 'serif', nav: ['Works', 'Editions', 'Contact'], cta: 'Enquire',
    kick: 'Sculpture', h1: 'Reflected matter.', p: 'An optical sculpture above a dark floor.',
    c: R('o', 'Orbit', -12, 12) + O('v'), a: '<div class="mu"><div class="sc"><i></i><i></i><i></i></div><div class="sc rf"><i></i><i></i><i></i></div></div>',
    s: { o: 0 }, u: function (s) { return { v: (s.o > 0 ? '+' : '') + s.o + '°' }; }, auto: [{ o: 12 }, { o: -12 }, { o: 0 }], every: 1100 });

  W({ id: 'deux-mains', name: 'Deux Mains', cat: 'ecom', style: 'Luxury', ref: 'Atelier Deux-Cé', url: 'https://deux-ce.com',
    line: 'A handcrafted lamp in a generous margin with a detail loupe.', hint: 'Move the loupe over the piece; change its strength.',
    bg: '#f5ece0', fg: '#232327', ac: '#8e5847', font: 'serif', lay: 'edit', img: 'glass', nav: ['Pieces', 'Atelier', 'Care'], cta: 'Acquire',
    kick: 'Pièce unique', h1: 'A closer look.', p: 'A study of handmade domestic objects.',
    c: S('z', ['2×', '4×']) + O('n'), a: '<div class="obj ph" data-ptr><i class="lp ph"></i></div>',
    s: { z: 0 }, u: function (s) { return { n: s.z ? 'Loupe 4× · spun shade' : 'Loupe 2× · shade and arm' }; }, auto: [{ z: 1 }, { z: 0 }], every: 1500 });

  var PL = [['Sketches', 'Dot grid · 80 pages'], ['Journal', 'Ruled · 120 pages'], ['Recipes', 'Plain · 64 pages']];
  W({ id: 'paper-lane', name: 'Paper Lane', cat: 'saas', style: 'Minimal', ref: 'Goodnotes', url: 'https://www.goodnotes.com',
    line: 'Notebook paper layers with colour tabs; change the active notebook.', hint: 'Pull a notebook to the front by its tab.',
    bg: '#ffedd5', fg: '#232327', ac: '#c16b40', nav: ['Notebooks', 'Templates', 'Download'], cta: 'Get app',
    kick: 'Digital paper', h1: 'A place for notes.', p: 'Three notebooks for different kinds of thinking.',
    c: O('t') + O('d'), a: '<div class="nbs">' + PL.map(function (n, i) { return '<div class="nb n' + i + '"><button type="button" class="tb" data-set="nb=' + i + '">' + n[0] + '</button><i></i><i></i><i></i><i></i></div>'; }).join('') + '</div>',
    s: { nb: 0 }, u: function (s) { return { t: PL[s.nb][0], d: PL[s.nb][1] }; }, auto: [{ nb: 1 }, { nb: 2 }, { nb: 0 }] });

  var MR = [['Revenue', '$84.2k', [40, 55, 48, 70, 62, 85, 92]], ['Orders', '1,306', [60, 42, 66, 50, 74, 58, 80]], ['Refunds', '2.1%', [30, 44, 26, 38, 20, 28, 16]]];
  W({ id: 'metric-room', name: 'Metric Room', cat: 'saas', style: 'Technology', ref: 'Steep', url: 'https://steep.app',
    line: 'A compact metric explorer in a pale panel; toggle the metric.', hint: 'Toggle the metric and the week redraws.',
    bg: '#eaf0fb', fg: '#232327', ac: '#4b67a1', nav: ['Metrics', 'Catalog', 'Pricing'], cta: 'Book demo',
    kick: 'Metrics', h1: 'Inside the signal.', p: 'A three-metric reporting instrument.',
    c: S('m', ['Revenue', 'Orders', 'Refunds']), a: '<div class="mr"><small data-txt="nm"></small><b data-txt="v"></b><div class="pbars">' + rep(7, function (i) { return '<i style="height:calc(var(--b' + i + ') * 1%)"></i>'; }) + '</div><span>Mon — Sun</span></div>',
    s: { m: 0 }, u: function (s) { var o = { nm: MR[s.m][0] + ' · this week', v: MR[s.m][1] }; MR[s.m][2].forEach(function (b, i) { o['--b' + i] = b; }); return o; }, auto: [{ m: 1 }, { m: 2 }, { m: 0 }] });

  W({ id: 'glyph-workshop', name: 'Glyph Workshop', cat: 'studio', style: 'Creative', ref: 'Arsenijs Fabrica', url: 'https://www.arsenijsfabrica.com',
    line: 'Experimental type running around the edge of a rotating object.', hint: 'Tilt the ring of type and switch upright or oblique.',
    bg: '#282121', fg: '#f7f4ed', ac: '#ffcc91', font: 'serif', nav: ['Typefaces', 'Custom', 'Trial'], cta: 'Licence',
    kick: 'Type foundry', h1: 'Orbiting type.', p: 'A variable letterform in two positions.',
    c: R('ax', 'Tilt', 0, 70) + S('ob', ['Upright', 'Oblique']),
    a: '<div class="gw"><i class="core"></i><svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="gw-c" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs><text><textPath href="#gw-c">GLYPH WORKSHOP · VARIABLE · GLYPH WORKSHOP · VARIABLE · </textPath></text></svg></div>',
    s: { ax: 30, ob: 0 }, auto: [{ ax: 65 }, { ob: 1 }, { ax: 10 }, { ob: 0, ax: 30 }], every: 1000 });

  var CF = ['Harbour, 06:10', 'Stairs, noon', 'Market awning', 'Blue door', 'Ferry rail', 'Last light'];
  W({ id: 'contact-press', name: 'Contact Press', cat: 'edit', style: 'Editorial', ref: 'Art + Commerce', url: 'https://artandcommerce.com',
    line: 'A photographic contact sheet that opens into a full-bleed spread.', hint: 'Choose a frame to open it as a spread; close to return.',
    bg: '#eae6dc', fg: '#232327', ac: '#486c74', font: 'serif', lay: 'full', img: 'travel', nav: ['Artists', 'Stories', 'Archive'], cta: 'Commission',
    body: '<div class="cps"><div class="hd"><h1>Collected frames.</h1><span>Roll 14 · Liguria</span></div><div class="sheet">' + CF.map(function (c, i) { return '<button type="button" class="fr ph f' + i + '" data-set="f=' + i + '" aria-label="Frame ' + (i + 1) + ': ' + c + '"><small>' + (i + 1) + 'A</small></button>'; }).join('') +
      '</div><div class="sprd ph"><b class="serif" data-txt="cap"></b><button type="button" class="pchip" data-set="f=-1">Close spread</button></div></div>',
    s: { f: -1 }, u: function (s) { return { cap: CF[s.f < 0 ? 0 : s.f] }; }, auto: [{ f: 1 }, { f: -1 }, { f: 4 }, { f: -1 }], every: 1200 });

  var CN = [['00:00', 'Incident detected', 'Storage node offline. Alert raised and on-call paged.'], ['00:04', 'Failover started', 'Traffic moved to the standby region without data loss.'], ['00:17', 'Data verified', 'Checksums compared across 2.1 million objects.'], ['00:31', 'Service restored', 'Primary back in rotation. Report drafted for review.']];
  W({ id: 'continuum', name: 'Continuum', cat: 'biz', style: 'Bold', ref: 'Assurestor', url: 'https://www.assurestor.com',
    line: 'Large contrasting headlines above a recovery timeline; expand a milestone.', hint: 'Select a milestone on the recovery timeline.',
    bg: '#172626', fg: '#f7f4ed', ac: '#8ad2b5', font: 'cond', lay: 'full', nav: ['Recovery', 'Backup', 'Partners'], cta: 'Assess',
    body: '<div class="cnt"><h1>Down <em>at 00:00.</em><br>Back <em>by 00:31.</em></h1><div class="tl">' + CN.map(function (m, i) { return '<button type="button" class="ml" data-set="m=' + i + '"><i></i><small>' + m[0] + '</small><b>' + m[1] + '</b></button>'; }).join('') + '</div><p class="dt"><b data-txt="t"></b> — <span data-txt="d"></span></p><small class="dim">Sample recovery record.</small></div>',
    s: { m: 1 }, u: function (s) { return { t: CN[s.m][1], d: CN[s.m][2], '--m': s.m }; }, auto: [{ m: 2 }, { m: 3 }, { m: 0 }, { m: 1 }], every: 900 });

  W({ id: 'coreform', name: 'Coreform', cat: 'saas', style: 'Product', ref: 'ORYZO AI', url: 'https://oryzo.ai',
    line: 'An abstract product core revealed through successive translucent panels.', hint: 'Drag Reveal to part the panels and expose the core.',
    bg: '#ebe4f3', fg: '#232327', ac: '#8c59ab', nav: ['Platform', 'Research', 'Company'], cta: 'Request access',
    kick: 'Model platform', h1: 'Layers of clarity.', p: 'A translucent product study in section.',
    c: R('r', 'Reveal', 0, 100) + O('n'), a: '<div class="cf"><i class="core"></i><i class="pn p0"></i><i class="pn p1"></i><i class="pn p2"></i></div>',
    s: { r: 15 }, u: function (s) { return { n: s.r < 34 ? 'Layer 1 · interface' : s.r < 67 ? 'Layer 2 · orchestration' : 'Layer 3 · core model' }; }, auto: [{ r: 55 }, { r: 100 }, { r: 15 }], every: 1100 });
})();
