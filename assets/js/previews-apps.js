/* ARQOLUME design previews — the 20 app concepts. Original mini-interfaces with local sample state only:
   nothing is ordered, booked, charged or sent. Categories: shop, food, travel, health, finance, life. */
(function () {
  'use strict';
  var P = window.ArqPreviews, S = P.seg, R = P.rng, O = P.out, B = P.btn;
  function A(d) { d.kind = 'app'; P.add(d); }
  function rep(n, fn) { var a = []; for (var i = 0; i < n; i++) a.push(fn(i)); return a.join(''); }
  function step(k, min, max) { return '<span class="step"><button type="button" data-add="' + k + '=-1" data-min="' + min + '" aria-label="Fewer">−</button><b data-txt="' + k + '"></b><button type="button" data-add="' + k + '=1" data-max="' + max + '" aria-label="More">+</button></span>'; }

  A({ id: 'selvedge', name: 'Selvedge', cat: 'shop', ref: 'Loom', line: 'Pick a size and watch the bag fill.', hint: 'Choose a size and add the coat to the bag.',
    bg: '#fff7ef', fg: '#232327', ac: '#9f472f', font: 'serif', img: 'fashion',
    a: '<div class="a-row"><small class="kick">Seller story · Lisbon</small><span class="bag">Bag <b data-txt="bag"></b></span></div><h1>The winter edit</h1><div class="a-photo ph"></div>' +
      '<div class="a-row"><b>Wool wrap coat · burgundy</b><b>$186</b></div>' + S('sz', ['Small', 'Medium', 'Large']) + B('data-add="bag=1" data-max="9"', 'Add to bag') + '<div class="a-row"><small>Sample bag</small>' + O('tot') + '</div>',
    s: { sz: 1, bag: 0, bp: 0 }, on: function (s) { s.bp = s.bag % 2; },
    u: function (s) { return { bag: String(s.bag), tot: s.bag ? s.bag + ' × ' + ['S', 'M', 'L'][s.sz] + ' · $' + s.bag * 186 : 'Bag is empty' }; }, auto: [{ sz: 2 }, { bag: 1 }, { bag: 2 }, { sz: 1, bag: 0 }], every: 900 });

  var KO = [['Amber desk lamp', '$120'], ['Cobalt desk lamp', '$145']];
  A({ id: 'kiln', name: 'Kiln', cat: 'shop', ref: 'Atelier', line: 'Switch between two lamp finishes and reserve one from the stock sheet.', hint: 'Switch the piece, then reserve one and watch the stock.',
    bg: '#261e1d', fg: '#f7f4ed', ac: '#ffad58', font: 'serif', img: 'glass',
    a: '<small class="kick">Studio lighting</small><h1>Studio objects</h1><div class="a-photo ph"></div>' + S('o', ['Amber', 'Cobalt']) +
      '<div class="a-card sheet"><div class="a-row"><span data-txt="nm"></span><b data-txt="pr"></b></div><div class="a-row"><small>In the studio</small><b class="stk" data-txt="st"></b></div></div>' + B('data-do="res"', '<span data-txt="b"></span>') + '<small class="dim" data-txt="note"></small>',
    s: { o: 0, s0: 3, s1: 2, r: 0 }, acts: { res: function (s) { var k = 's' + s.o; if (s[k] > 0) { s[k]--; s.r++; } } },
    u: function (s) { var left = s['s' + s.o]; return { nm: KO[s.o][0], pr: KO[s.o][1], st: left + ' left', b: left ? 'Reserve this piece' : 'None left', note: s.r ? s.r + ' reserved in this demo only' : 'Sample stock. Nothing is reserved for real.' }; },
    auto: [{ o: 1 }, { s1: 1, r: 1 }, { o: 0 }, { s1: 2, r: 0 }], every: 1000 });

  var BT = ['Order received', 'In the pan', 'Plated', 'At the pass'];
  A({ id: 'basil-table', name: 'Basil Table', cat: 'food', ref: 'Saffron', line: 'Choose a dish and follow the simulated kitchen timeline.', hint: 'Choose a dish, send the demo order and follow the kitchen.',
    bg: '#fff8ef', fg: '#232327', ac: '#a94322', font: 'serif', img: 'food',
    a: '<small class="kick">Trattoria Verde · open</small><h1>Dinner tonight</h1><div class="a-photo ph"></div>' + S('d', ['Basil orecchiette', 'Lemon gnocchi']) + B('data-do="go"', '<span data-txt="b"></span>') +
      '<ol class="kt">' + BT.map(function (t, i) { return '<li style="--i:' + i + '"><i></i>' + t + '</li>'; }).join('') + '</ol><small class="dim">Simulated kitchen. Nothing is ordered.</small>',
    s: { d: 0, k: -1, p: 0 }, acts: { go: function (s) { s.k = 0; s.p = 0; } },
    tick: function (s, dt) { if (s.k < 0 || s.k >= 3) return false; s.p += dt / 1.6; if (s.p >= 1) { s.p = 0; s.k++; } return true; },
    u: function (s) { return { b: s.k < 0 ? 'Send demo order' : s.k >= 3 ? 'Send again' : 'Cooking…', '--prog': s.k < 0 ? 0 : Math.min(3, s.k + s.p) }; }, auto: [{ d: 1 }, { k: 0, p: 0 }, { k: 2, p: 0 }, { k: -1, d: 0 }], every: 1100 });

  var MS = [['Baby spinach', 3], ['Curly kale', 4]];
  A({ id: 'market-row', name: 'Market Row', cat: 'food', ref: 'Fresh', line: 'Swap an unavailable grocery item and see the basket total update.', hint: 'Replace the unavailable rocket and watch the subtotal.',
    bg: '#f3f8e8', fg: '#232327', ac: '#407322', img: 'greens',
    a: '<small class="kick">Farm shop · delivery today</small><h1>Your green basket</h1><div class="a-photo ph"></div><ul class="bk"><li><span>Vine tomatoes</span><b>$4</b></li><li><span>Sourdough loaf</span><b>$5</b></li>' +
      '<li class="swap"><span><s>Wild rocket</s> <em data-txt="it"></em></span><b data-txt="ip"></b></li></ul><small class="dim">Rocket is unavailable. Choose a substitute:</small>' + S('sub', ['Spinach · $3', 'Kale · $4']) + '<div class="a-row tot"><span>Subtotal</span><b data-txt="st"></b></div>',
    s: { sub: -1 }, u: function (s) { var m = MS[s.sub]; return { it: m ? '→ ' + m[0] : 'unavailable', ip: m ? '$' + m[1] : '—', st: '$' + (9 + (m ? m[1] : 0)) }; }, auto: [{ sub: 0 }, { sub: 1 }, { sub: -1 }], every: 1100 });

  var PD = [['Fri 12', 140], ['Sat 13', 160], ['Sun 14', 120]];
  A({ id: 'passage', name: 'Passage', cat: 'travel', ref: 'Wander', line: 'Change dates and nights on a city stay; the estimate follows.', hint: 'Change the arrival day and the number of nights.',
    bg: '#f2f9fa', fg: '#232327', ac: '#176c87', font: 'serif', img: 'travel',
    a: '<small class="kick">Sea-view suite · Liguria</small><h1>Stay in Liguria</h1><div class="a-photo ph"></div><small class="dim">Arrive</small>' + S('d', PD.map(function (d) { return d[0]; })) +
      '<div class="a-row"><span>Nights</span>' + step('n', 1, 5) + '</div><div class="a-card est"><small>Estimate</small><b data-txt="tot"></b><span data-txt="rate"></span></div><small class="dim">Sample prices. No booking is made.</small>',
    s: { d: 0, n: 2 }, u: function (s) { return { n: String(s.n), tot: '$' + PD[s.d][1] * s.n, rate: '$' + PD[s.d][1] + ' a night × ' + s.n }; }, auto: [{ d: 1 }, { n: 3 }, { n: 4 }, { d: 0, n: 2 }], every: 900 });

  var SH = [['Cala House', 'Sleeps 6 · cove access'], ['Dune Villa', 'Sleeps 4 · sea garden'], ['Pine Loft', 'Sleeps 2 · cliff path']];
  A({ id: 'salt-house', name: 'Salt House', cat: 'travel', ref: 'Cove', line: 'Move between coastal villas and save one to a shortlist.', hint: 'Step between villas and save one to the shortlist.',
    bg: '#fff5ed', fg: '#232327', ac: '#a34834', font: 'serif', img: 'coast',
    a: '<div class="a-row"><small class="kick">Private stays</small><span class="sl">♥ <b data-txt="cnt"></b></span></div><h1>The coastal edit</h1><div class="car"><div class="trk">' + rep(3, function (i) { return '<i class="ph v' + i + '"></i>'; }) + '</div></div>' +
      '<div class="a-row"><div><b data-txt="nm"></b><br><small data-txt="ds"></small></div><button type="button" class="hrt" data-do="save" aria-label="Save to shortlist">♥</button></div>' +
      '<div class="a-row pnav"><button type="button" class="pchip" data-add="i=-1" data-min="0">← Previous</button><span data-txt="pg"></span><button type="button" class="pchip" data-add="i=1" data-max="2">Next →</button></div>',
    s: { i: 0, s0: 0, s1: 0, s2: 0, sv: 0 }, acts: { save: function (s) { s['s' + s.i] = s['s' + s.i] ? 0 : 1; } }, on: function (s) { s.sv = s['s' + s.i]; },
    u: function (s) { return { nm: SH[s.i][0], ds: SH[s.i][1], pg: (s.i + 1) + ' of 3', cnt: String(s.s0 + s.s1 + s.s2) }; }, auto: [{ i: 1 }, { s1: 1 }, { i: 2 }, { i: 0, s1: 0 }], every: 1000 });

  var RL = [22, 35, 0, 48, 30, 54, 40], DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  A({ id: 'rep-lab', name: 'Rep Lab', cat: 'health', ref: 'Pulse', line: 'Tap a workout bar to see its minutes fill the activity ring.', hint: 'Tap any day\'s bar: the ring animates to that workout.',
    bg: '#231a24', fg: '#f7f4ed', ac: '#ff7898',
    a: '<small class="kick">Active minutes</small><h1>Activity journal</h1><div class="ringw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="bg"/><circle cx="60" cy="60" r="50" class="fg" pathLength="100"/></svg><div><b data-txt="min"></b><small>of 60 min</small></div></div>' +
      '<div class="wk">' + RL.map(function (m, i) { return '<button type="button" class="bar" data-set="b=' + i + '" style="--h:' + Math.max(6, m * 1.6) + '" aria-label="' + DAYS[i] + ': ' + m + ' minutes"><i></i><small>' + DAYS[i] + '</small></button>'; }).join('') + '</div><div class="a-row"><span data-txt="lbl"></span><b data-txt="pct"></b></div>',
    s: { b: 3 }, u: function (s) { var m = RL[s.b]; return { min: String(m), pct: Math.round(m / 60 * 100) + '%', lbl: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][s.b] + (m ? ' · tempo run' : ' · rest day'), '--pc': Math.min(100, m / 60 * 100) }; },
    auto: [{ b: 5 }, { b: 1 }, { b: 6 }, { b: 3 }], every: 900 });

  var PN = [['6 × 400 m', 'Fast, 90 s jog between', 6], ['4 × 800 m', 'Steady, 2 min walk between', 4], ['Mobility', 'Hips, calves, 25 min', 3]];
  A({ id: 'pace-notes', name: 'Pace Notes', cat: 'health', ref: 'Stride', line: 'Pick a training day to reveal its interval session.', hint: 'Choose a day and its interval session builds below.',
    bg: '#f1f6e9', fg: '#232327', ac: '#40822a',
    a: '<small class="kick">This training week</small><h1>Interval plan</h1>' + S('d', ['Mon', 'Wed', 'Fri']) + '<div class="a-card ses"><small>Next session</small><b data-txt="t"></b><span data-txt="ds"></span><div class="ivs">' + rep(6, function (i) { return '<i style="--k:' + i + '"></i>'; }) + '</div></div>' +
      '<div class="a-row"><span>Planned load</span><b data-txt="ld"></b></div><div class="load"><i></i></div>',
    s: { d: 0 }, u: function (s) { return { t: PN[s.d][0], ds: PN[s.d][1], ld: ['High', 'Medium', 'Easy'][s.d], '--n': PN[s.d][2], '--ld': [88, 62, 30][s.d] }; }, auto: [{ d: 1 }, { d: 2 }, { d: 0 }] });

  var TC = [['Groceries', 94, 410, 12], ['Transport', 48, 190, 9], ['Eating out', 76, 320, 7], ['Home', 68, 320, 4]];
  A({ id: 'tally', name: 'Tally', cat: 'finance', ref: 'Ledger', line: 'Switch the budget period and inspect a spending category.', hint: 'Switch week or month, then tap a category.',
    bg: '#172030', fg: '#f7f4ed', ac: '#8cbcff', font: 'mono',
    a: '<small class="kick">Spending overview</small><h1 data-txt="tot"></h1>' + S('pd', ['Week', 'Month']) + '<div class="cats">' + TC.map(function (c, i) { return '<button type="button" class="ct" data-set="c=' + i + '" style="--w:calc(var(--c' + i + ') * 1%)"><span>' + c[0] + '</span><b data-txt="a' + i + '"></b><i></i></button>'; }).join('') + '</div><div class="a-card det"><span data-txt="det"></span></div><small class="dim">Illustrative figures.</small>',
    s: { pd: 0, c: -1 }, u: function (s) { var k = s.pd ? 2 : 1, tot = 0, o = {}; TC.forEach(function (c, i) { tot += c[k]; o['a' + i] = '$' + c[k]; }); TC.forEach(function (c, i) { o['--c' + i] = Math.round(c[k] / (s.pd ? 410 : 94) * 100); });
      o.tot = '$' + tot.toLocaleString('en-US'); o.det = s.c < 0 ? 'Tap a category to inspect it' : TC[s.c][0] + ' · $' + TC[s.c][k] + ' · ' + TC[s.c][3] * (s.pd ? 4 : 1) + ' purchases'; return o; },
    auto: [{ pd: 1 }, { c: 2 }, { pd: 0 }, { c: -1 }], every: 1000 });

  A({ id: 'aurum', name: 'Aurum', cat: 'finance', ref: 'Vault', line: 'Freeze a virtual card and watch it frost over.', hint: 'Freeze the card, then thaw it.',
    bg: '#242422', fg: '#f7f4ed', ac: '#e7ba54', font: 'serif',
    a: '<small class="kick">Everyday spending</small><h1>Your virtual card</h1><div class="vc"><small>Aurum</small><i class="chip2"></i><b data-txt="num"></b><span>Sample card</span><i class="frost"></i></div><div class="a-row"><span>Status</span><b class="stt" data-txt="st"></b></div>' +
      B('data-tog="fz"', '<span data-txt="b"></span>') + '<div class="a-card"><div class="a-row"><span>Online payments</span><b data-txt="on"></b></div><div class="a-row"><span>Contactless</span><b data-txt="on"></b></div></div><small class="dim">Local demo. No real card exists.</small>',
    s: { fz: 0 }, u: function (s) { return { num: s.fz ? '•••• •••• •••• ••••' : '•••• •••• •••• 0482', st: s.fz ? 'Frozen' : 'Active', b: s.fz ? 'Thaw card' : 'Freeze card', on: s.fz ? 'Paused' : 'On' }; }, auto: [{ fz: 1 }, { fz: 0 }], every: 1500 });

  var DW = ['Morning walk · 20 min', 'Take vitamin D', 'Evening stretch'];
  A({ id: 'daywell', name: 'Daywell', cat: 'health', ref: 'Mendo', line: 'Tick off care-plan reminders and the day\'s ring closes.', hint: 'Mark reminders complete and watch the ring.',
    bg: '#eff7f3', fg: '#232327', ac: '#187d75',
    a: '<small class="kick">Daily check-in</small><h1>My care plan</h1><div class="ringw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="bg"/><circle cx="60" cy="60" r="50" class="fg" pathLength="100"/></svg><div><b data-txt="dn"></b><small>of 3 done</small></div></div>' +
      '<div class="rem">' + DW.map(function (t, i) { return '<button type="button" class="rm" data-tog="t' + i + '"><i>✓</i><span>' + t + '</span></button>'; }).join('') + '</div><small class="dim">Fictional records, kept on this screen only.</small>',
    s: { t0: 1, t1: 0, t2: 0 }, u: function (s) { var n = s.t0 + s.t1 + s.t2; return { dn: String(n), '--pc': n / 3 * 100 }; }, auto: [{ t1: 1 }, { t2: 1 }, { t1: 0, t2: 0 }], every: 1000 });

  var HF = [['Courtyard Loft', '2 bed · 84 m² · $2,150'], ['Parkside Studio', 'Studio · 41 m² · $1,280'], ['Canal House', '3 bed · 120 m² · $3,400']];
  A({ id: 'housefile', name: 'Housefile', cat: 'life', ref: 'Haven', line: 'Tap a map pin to open its property sheet and save the listing.', hint: 'Tap a pin, read the sheet, save the listing.',
    bg: '#f0f2ff', fg: '#232327', ac: '#596fbb', img: 'house',
    a: '<small class="kick">Local property guide</small><h1>Spaces to keep</h1><div class="map a-grow"><i class="st1"></i><i class="st2"></i><i class="pk"></i>' + rep(3, function (i) { return '<button type="button" class="pin p' + i + '" data-set="p=' + i + '" aria-label="' + HF[i][0] + '">●</button>'; }) +
      '<div class="sht"><i class="ph"></i><div><b data-txt="nm"></b><small data-txt="ds"></small></div><button type="button" class="hrt" data-do="save" aria-label="Save listing">♥</button></div></div><div class="a-row"><span>Saved listings</span><b data-txt="cnt"></b></div>',
    s: { p: -1, s0: 0, s1: 0, s2: 0, sv: 0 }, acts: { save: function (s) { if (s.p >= 0) s['s' + s.p] = s['s' + s.p] ? 0 : 1; } }, on: function (s) { s.sv = s.p >= 0 ? s['s' + s.p] : 0; },
    u: function (s) { var h = HF[s.p < 0 ? 0 : s.p]; return { nm: h[0], ds: h[1], cnt: String(s.s0 + s.s1 + s.s2) }; }, auto: [{ p: 0 }, { s0: 1 }, { p: 2 }, { p: -1, s0: 0 }], every: 1000 });

  var SA = [['Violet Hours', 214], ['After Rain', 187]];
  function mmss(t) { t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  A({ id: 'side-a', name: 'Side A', cat: 'life', ref: 'Tempo', line: 'Press play: the record slides out and spins; pause and it stops.', hint: 'Play and pause; the record and playhead follow.',
    bg: '#201b35', fg: '#f7f4ed', ac: '#b697ff', font: 'serif',
    a: '<small class="kick">Independent recordings</small><h1>Listening room</h1><div class="deck"><i class="rec"></i><div class="jk"><b class="serif" data-txt="t"></b></div></div>' + S('tr', ['Violet Hours', 'After Rain']) +
      '<div class="ph2"><i></i></div><div class="a-row"><small data-txt="el"></small><small data-txt="du"></small></div>' + B('data-tog="pl"', '<span data-txt="b"></span>') + '<small class="dim">Simulated player. No audio is loaded.</small>',
    s: { pl: 0, pos: 0, tr: 0 }, on: function (s) { if (s._t !== s.tr) { s.pos = 0; s._t = s.tr; } },
    tick: function (s, dt) { if (!s.pl) return false; s.pos += dt / 24; if (s.pos >= 1) s.pos = 0; return true; },
    u: function (s) { var d = SA[s.tr][1]; return { t: SA[s.tr][0], el: mmss(s.pos * d), du: mmss(d), b: s.pl ? 'Pause' : 'Play', '--ps': s.pos * 100 }; }, auto: [{ pl: 1 }, { pl: 1, pos: 0.35 }, { pl: 0 }], every: 1400 });

  var FS = [['Which crop gives the subject more room to breathe?', ['Tight on the face', 'Wide with empty sky'], 1], ['Rhythm in a layout comes mostly from…', ['Repeating intervals', 'More colours'], 0], ['Negative space is…', ['Wasted area', 'An active shape'], 1]];
  A({ id: 'field-school', name: 'Field School', cat: 'life', ref: 'Lumen', line: 'Answer a practice card and the course progress moves on.', hint: 'Answer the card, then move to the next one.',
    bg: '#fff9ed', fg: '#232327', ac: '#996b20', font: 'serif',
    a: '<small class="kick">A course in composition</small><h1>Lesson notebook</h1><div class="prg"><i></i></div><div class="a-row"><small>Course progress</small><b data-txt="pr"></b></div><div class="a-card pc"><small data-txt="qn"></small><b data-txt="q"></b>' +
      '<button type="button" class="pchip an" data-set="ans=0"><span data-txt="a0"></span></button><button type="button" class="pchip an" data-set="ans=1"><span data-txt="a1"></span></button><p class="fb" data-txt="fb"></p></div>' + B('data-do="next"', 'Next card'),
    s: { q: 0, ans: -1, done: 0, ok: 0 }, acts: { next: function (s) { if (s.ans < 0) return; s.done = Math.min(3, s.done + 1); s.q = (s.q + 1) % 3; s.ans = -1; } }, on: function (s) { s.ok = s.ans < 0 ? 0 : (s.ans === FS[s.q][2] ? 1 : 2); },
    u: function (s) { var c = FS[s.q]; return { qn: 'Practice card ' + (s.q + 1) + ' of 3', q: c[0], a0: c[1][0], a1: c[1][1], fb: s.ans < 0 ? 'Choose an answer.' : s.ans === c[2] ? 'Yes. That is the idea.' : 'Not quite. Look again at the other option.', pr: Math.round(s.done / 3 * 100) + '%', '--dn': s.done }; },
    auto: [{ ans: 1 }, { q: 1, ans: -1, done: 1 }, { ans: 0 }, { q: 0, ans: -1, done: 0 }], every: 1000 });

  var VP = [['East Gate', '$8', '6 min'], ['Market Hall', '$12', '9 min'], ['Old Quay', '$15', '13 min']];
  A({ id: 'via', name: 'Via', cat: 'travel', ref: 'Dash', line: 'Choose a pickup point and preview the route and fare.', hint: 'Change the pickup point: the route redraws and the fare updates.',
    bg: '#eef8ff', fg: '#232327', ac: '#1974a4',
    a: '<small class="kick">Sample ride estimate</small><h1>City pickup</h1><div class="vmap a-grow"><svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path class="rd" d="M0 60H200M0 140H200M50 0V200M130 0V200"/><path class="rt r0" pathLength="1" d="M50 180V140H130V40"/><path class="rt r1" pathLength="1" d="M20 60H130V40"/><path class="rt r2" pathLength="1" d="M180 180V140H130V40"/></svg><i class="dst">◆</i><i class="carp"></i></div>' +
      S('pk', VP.map(function (v) { return v[0]; })) + '<div class="a-card"><div class="a-row"><span>Fare</span><b data-txt="fa"></b></div><div class="a-row"><span>Arrives in</span><b data-txt="tm"></b></div></div><small class="dim">Preview only. No ride is requested.</small>',
    s: { pk: 0 }, u: function (s) { return { fa: VP[s.pk][1], tm: VP[s.pk][2] }; }, auto: [{ pk: 1 }, { pk: 2 }, { pk: 0 }], every: 1300 });

  A({ id: 'room-tone', name: 'Room Tone', cat: 'life', ref: 'Nest', line: 'Turn the thermostat and switch the lamp scene; the room responds.', hint: 'Drag the temperature and change the lamp scene.',
    bg: '#1a2231', fg: '#f7f4ed', ac: '#9acaff', img: 'room',
    a: '<small class="kick">Connected room demo</small><h1>Living room</h1><div class="a-photo ph rm"><i class="tint"></i></div><div class="dial"><svg viewBox="0 0 120 70" aria-hidden="true"><path class="bg" d="M10 62 A50 50 0 0 1 110 62"/><path class="fg" pathLength="100" d="M10 62 A50 50 0 0 1 110 62"/></svg><b><span data-txt="t"></span>°</b></div>' +
      '<label class="rng"><span class="visually-hidden">Temperature</span><input type="range" min="17" max="25" data-rng="t" aria-label="Temperature"></label>' + S('sc', ['Day', 'Evening', 'Film']) + '<small class="dim" data-txt="st"></small>',
    s: { t: 21, sc: 0 }, u: function (s) { return { t: String(s.t), st: (s.t >= 22 ? 'Heating' : s.t <= 19 ? 'Cooling' : 'Holding') + ' · lamp scene ' + ['Day', 'Evening', 'Film'][s.sc], '--tp': (s.t - 17) / 8 * 100 }; },
    auto: [{ t: 24 }, { sc: 1 }, { t: 18, sc: 2 }, { t: 21, sc: 0 }], every: 1000 });

  A({ id: 'exhale', name: 'Exhale', cat: 'health', ref: 'Still', line: 'Choose a session length and start a breathing timer.', hint: 'Pick a length, start the timer, pause it.',
    bg: '#172725', fg: '#f7f4ed', ac: '#a4d3b8', font: 'serif',
    a: '<small class="kick">A moment of quiet</small><h1>Breathing space</h1><div class="br a-grow"><i class="o1"></i><i class="o2"></i><b data-txt="tm"></b><small data-txt="ph"></small></div>' +
      '<div class="seg" role="group"><button type="button" data-set="len=1;left=60;run=0">1 min</button><button type="button" data-set="len=3;left=180;run=0">3 min</button><button type="button" data-set="len=5;left=300;run=0">5 min</button></div>' + B('data-tog="run"', '<span data-txt="b"></span>'),
    s: { len: 1, run: 0, left: 60 }, tick: function (s, dt) { if (!s.run) return false; s.left -= dt; if (s.left <= 0) { s.left = 0; s.run = 0; } return true; },
    u: function (s) { var el = s.len * 60 - s.left; return { tm: mmss(s.left), ph: !s.run ? (s.left <= 0 ? 'Session complete' : 'Ready when you are') : (Math.floor(el / 4) % 2 ? 'Breathe out' : 'Breathe in'), b: s.run ? 'Pause' : (s.left <= 0 ? 'Done' : 'Start') }; },
    auto: [{ run: 1 }, { run: 1 }, { run: 0, left: 60 }], every: 1600 });

  var BA = [['Equities', 60, 'Global index fund · 14 holdings'], ['Bonds', 30, 'Short-dated gilts · 6 holdings'], ['Cash', 10, 'Instant access · 1 account']];
  A({ id: 'balance-arc', name: 'Balance Arc', cat: 'finance', ref: 'Orbit', line: 'Select a slice of the allocation to inspect its holding.', hint: 'Select a slice of the allocation.',
    bg: '#162133', fg: '#f7f4ed', ac: '#8bcdf5',
    a: '<small class="kick">Illustrative holdings</small><h1>Portfolio mix</h1><div class="dn"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="s0" cx="60" cy="60" r="44" pathLength="100" stroke-dasharray="59 41" stroke-dashoffset="0"/><circle class="s1" cx="60" cy="60" r="44" pathLength="100" stroke-dasharray="29 71" stroke-dashoffset="-60"/><circle class="s2" cx="60" cy="60" r="44" pathLength="100" stroke-dasharray="9 91" stroke-dashoffset="-90"/></svg><div><b data-txt="pc"></b><small data-txt="nm"></small></div></div>' +
      '<div class="lg">' + BA.map(function (b, i) { return '<button type="button" class="pchip l' + i + '" data-set="sg=' + i + '"><i></i>' + b[0] + ' · ' + b[1] + '%</button>'; }).join('') + '</div><div class="a-card"><span data-txt="ds"></span></div><small class="dim">Fictional portfolio.</small>',
    s: { sg: 0 }, u: function (s) { return { pc: BA[s.sg][1] + '%', nm: BA[s.sg][0], ds: BA[s.sg][2] }; }, auto: [{ sg: 1 }, { sg: 2 }, { sg: 0 }] });

  var MG = [['Invent a title', 'A Field Guide to Violet Hours'], ['Set the mood', 'Rain against an open studio window, a kettle ticking as it cools.'], ['First line', 'Nobody had asked the lighthouse what it thought.']];
  A({ id: 'marginalia', name: 'Marginalia', cat: 'life', ref: 'Muse', line: 'Tap a suggestion to reveal a prewritten creative exchange.', hint: 'Tap a suggestion and read the prewritten reply.',
    bg: '#251e32', fg: '#f7f4ed', ac: '#c9a5ff', font: 'serif',
    a: '<small class="kick">A private drafting space</small><h1>Creative notebook</h1><div class="chat a-grow"><p class="me" data-txt="q"></p><p class="it" data-txt="a"></p></div><div class="sg">' + MG.map(function (m, i) { return '<button type="button" class="pchip" data-set="q=' + i + ';n=0">' + m[0] + '</button>'; }).join('') + '</div><small class="dim">Prewritten samples. No model is called.</small>',
    s: { q: -1, n: 0 }, tick: function (s, dt) { if (s.q < 0 || s.n >= MG[s.q][1].length) return false; s.n = Math.min(MG[s.q][1].length, s.n + Math.ceil(dt * 45)); return true; },
    u: function (s) { return { q: s.q < 0 ? 'Choose a suggestion below' : MG[s.q][0], a: s.q < 0 ? '' : MG[s.q][1].slice(0, s.n) }; }, auto: [{ q: 0, n: 0 }, { q: 1, n: 0 }, { q: -1, n: 0 }], every: 1800 });

  var NL = [['Friday', 24], ['Saturday', 32]];
  A({ id: 'night-list', name: 'Night List', cat: 'life', ref: 'Gather', line: 'Choose a date and ticket quantity; the demo total keeps up.', hint: 'Change the night and the number of tickets.',
    bg: '#fff1f5', fg: '#232327', ac: '#a83c65', font: 'cond', img: 'studio',
    a: '<small class="kick">Live at the warehouse</small><h1>On the calendar</h1><div class="a-photo ph"></div>' + S('d', ['Fri 21', 'Sat 22']) + '<div class="a-row"><span>Tickets</span>' + step('q', 1, 6) + '</div><div class="stubs">' + rep(6, function (i) { return '<i style="--k:' + i + '"></i>'; }) + '</div>' +
      '<div class="a-row tot"><span>Demo total</span><b data-txt="tot"></b></div><small class="dim">Sample tickets. Nothing is sold.</small>',
    s: { d: 0, q: 1 }, u: function (s) { return { q: String(s.q), tot: '$' + NL[s.d][1] * s.q }; }, auto: [{ q: 2 }, { q: 3 }, { d: 1 }, { d: 0, q: 1 }], every: 900 });
})();
