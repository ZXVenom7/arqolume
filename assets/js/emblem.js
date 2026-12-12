/* ARQOLUME — real-time 3D emblem (Three.js r147, classic build in assets/vendor/three.min.js).
 *
 * Modelled from the official symbol path (assets/img/brand/arqolume-symbol-dark.svg, 96-unit grid):
 * two separately extruded, bevelled silver uprights with a central split and a suspended violet sphere.
 * The canvas is transparent, so the page shows through around the metal.
 *
 * The same scene, renderer and animation loop produce:
 *   - the live hero (mount with no `still`): the emblem rests at REST with a slow light sweep and a damped
 *     pointer response, and (options.backdrop) broad smoked-metal ribbons drift behind and in front of it
 *     across the whole hero, while the emblem stays anchored to options.anchor (the .hero-art box);
 *   - the loading clip (assets/video/arqolume-loader-*), rendered frame by frame from introPoseAt(t):
 *     one 360-degree spin, one hop, the sphere settling a fraction later;
 *   - every poster and still on the site (mount with `still`).
 *
 * window.ArqEmblem.mount(container, options) returns a controller, or null if WebGL fails.
 *   options.frame      'square' (hero, 1:1) | 'tall' (4:5) | 'intro' (loader clip, feet near the bottom edge)
 *   options.backdrop   true adds the ribbons
 *   options.orbit      true: the visitor turns the emblem (drag, or the controller's turn()); no page-pointer or
 *                      scroll response. It turns slowly by itself until first touched.
 *   options.anchor     element whose box is the emblem's square frame inside a larger container
 *   options.anchorRect [centreX, centreY, size] in container pixels (stills)
 *   options.still      { t, intro, pose, shot, clock, emblem } renders one frame and stops
 *   options.sculpture  true: the About sculpture. Its own pose and camera, a hovering sphere, and
 *                      play('enter' | 'v1' | 'v2' | 'v3') light and motion responses. Nothing here
 *                      touches the loader clip or the hero.
 *   options.bg      CSS hex for an opaque background (used for the intro clip); transparent otherwise
 *   options.isPaused() → true while the visitor has paused animations
 */
(function () {
  'use strict';

  var INTRO_END = 1.8;          // length of the loader choreography (seconds)
  // One turn, then one hop. The turn's long tail overlaps the take-off: the last few degrees finish in the
  // air, so the spin flows into the hop with no stop between them. Contact with the baseline is at HOP[1].
  var SPIN = [0.15, 1.02], HOP = [0.93, 1.2];
  var REST = { rotY: -0.2, rotX: 0.07, halves: 0, dotY: 0, key: 0, glow: 1, lift: 0, expo: 1 };

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeOutQuint(t) { return 1 - Math.pow(1 - t, 5); }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }

  /* Loader choreography: a pure function of time, so any frame can be rendered on its own.
     Front-facing at t = 0 and again from the end of the spin, so first and last frames match. */
  function hopAt(t) { var h = seg(t, HOP[0], HOP[1]); return 4 * h * (1 - h); }
  function introPoseAt(t) {
    var x = seg(t, SPIN[0], SPIN[1]), up = Math.pow(x, 1.8), spin = up / (up + Math.pow(1 - x, 2.2));  // quick start, long glide to the exact front
    var hop = hopAt(t), sphereHop = hopAt(t - 0.045);      // the sphere trails the arch by a few frames
    var settle = seg(t, HOP[1], HOP[1] + 0.24);
    return {
      rotY: Math.PI * 2 * spin,                  // exactly one turn about the vertical axis
      rotX: 0.045,
      halves: 0,
      lift: 0.15 * hop,                          // about 10 CSS px at the desktop lockup size
      dotY: 0.15 * (sphereHop - hop) - 0.055 * Math.sin(Math.PI * settle) * (1 - settle),
      key: lerp(-1.1, 0.15, spin),               // highlight travels around the bevel during the turn
      glow: 1, expo: 1
    };
  }
  function restPose() { var p = {}; for (var k in REST) p[k] = REST[k]; return p; }

  function arcShape(THREE, side) {
    // Centred, y-up copy of: M14 90 V46 A34 34 0 0 1 42 12.53 V26.92 A20 20 0 0 0 28 46 V90 Z
    var s = new THREE.Shape();
    var aOut = Math.acos(6 / 34), aIn = Math.acos(6 / 20);
    if (side < 0) {
      s.moveTo(-34, -44); s.lineTo(-34, 0);
      s.absarc(0, 0, 34, Math.PI, Math.PI - aOut, true);
      s.lineTo(-6, Math.sqrt(400 - 36));
      s.absarc(0, 0, 20, Math.PI - aIn, Math.PI, false);
      s.lineTo(-20, -44);
    } else {
      s.moveTo(34, -44); s.lineTo(34, 0);
      s.absarc(0, 0, 34, 0, aOut, false);
      s.lineTo(6, Math.sqrt(400 - 36));
      s.absarc(0, 0, 20, aIn, 0, true);
      s.lineTo(20, -44);
    }
    s.closePath();
    return s;
  }

  function brushedTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = c.height = 512;
    var g = c.getContext('2d');
    g.fillStyle = 'rgb(110,110,110)';
    g.fillRect(0, 0, 512, 512);
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 2600; i++) {
      var x = rnd() * 512, v = 80 + rnd() * 70;
      g.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.12 + rnd() * 0.2) + ')';
      g.lineWidth = 0.5 + rnd() * 1.2;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 3, 512); g.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 46, 1 / 46);
    return tex;
  }

  /* Studio for the metal to reflect: near-black room, one broad white softbox overhead-front (the broad
     reflection on the bevels), narrow white strip right, and violet strips behind for the rim. */
  function studioEnvironment(THREE, renderer) {
    var env = new THREE.Scene();
    env.background = new THREE.Color(0x060609);
    env.add(new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40),
      new THREE.MeshBasicMaterial({ color: 0x0a0a10, side: THREE.BackSide })));
    function panel(w, h, col, pos, rot) {
      var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      p.position.set(pos[0], pos[1], pos[2]); p.rotation.set(rot[0], rot[1], rot[2]);
      env.add(p);
    }
    var W = function (i) { return new THREE.Color(i, i, i * 1.02); };
    panel(18, 7, W(6.5), [-1, 8.5, 6], [Math.PI / 2.6, 0, 0]);       // broad overhead-front softbox
    panel(1.2, 14, W(7), [13, 1, 3], [0, -Math.PI / 2, 0]);          // narrow side strip (right)
    panel(28, 7, W(3.4), [0, 7.5, 14], [-0.45, Math.PI, 0]);         // broad front softbox, upper half
    panel(28, 6, W(1.1), [0, 1.5, 15], [0, Math.PI, 0]);             // dimmer lower half: a gradient on the faces
    var V = new THREE.Color(0x795cff).multiplyScalar(2.6);
    panel(1.4, 16, V, [-11, 2, -9], [0, Math.PI / 3.5, 0]);          // violet rim strip, back-left
    panel(1.4, 16, V.clone().multiplyScalar(0.7), [11, 2, -9], [0, -Math.PI / 3.5, 0]);  // back-right
    panel(30, 30, W(0.05), [0, -9.5, 0], [-Math.PI / 2, 0, 0]);      // faint floor
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromScene(env, 0.03);
    pm.dispose();
    return rt.texture;
  }

  /* What the ribbons reflect: a dim ceiling (the smoked body colour), one long bright strip overhead
     (the streak that slides across a band as it tilts) and low violet panels for the edges. */
  function ribbonEnvironment(THREE, renderer) {
    var env = new THREE.Scene();
    env.background = new THREE.Color(0x050508);
    function panel(w, h, col, pos, rot) {
      var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide }));
      p.position.set(pos[0], pos[1], pos[2]); p.rotation.set(rot[0], rot[1], rot[2]);
      env.add(p);
    }
    var W = function (i) { return new THREE.Color(i, i, i * 1.03); };
    panel(60, 60, W(0.14), [0, 14, 0], [Math.PI / 2, 0, 0]);           // ceiling: base tone of the bands
    panel(26, 60, W(0.42), [17, 13.5, 0], [Math.PI / 2, 0, 0]);        // brighter to the right, away from the copy
    panel(44, 1.6, W(5.5), [6, 12, 5], [Math.PI / 2, 0, 0.5]);         // long strip: the travelling streak
    panel(30, 3.5, W(1.3), [8, 11, -4], [Math.PI / 2, 0, -0.35]);      // softer second strip
    var V = new THREE.Color(0x795cff);
    panel(40, 5, V.clone().multiplyScalar(1.15), [6, 3.5, -16], [0, 0, 0]);       // violet horizon behind
    panel(5, 14, V.clone().multiplyScalar(0.55), [17, 5, 2], [0, -Math.PI / 2, 0]);  // violet wall, right
    var pm = new THREE.PMREMGenerator(renderer);
    var rt = pm.fromScene(env, 0.02);
    pm.dispose();
    return rt.texture;
  }

  /* About sculpture: the low side view of the About still, so the poster and the live canvas match. */
  var SCULPT = { shot: { fov: 21, cam: [4.2, -1.6, 13.2], target: [0.1, -0.15, 0] }, pose: { rotY: -0.62, rotX: 0.04, key: 0.45, expo: 1.05 } };

  var FRAMES = {
    square: { fov: 24, cam: [0, 0.35, 15.2], target: [0, -0.22, 0] },
    tall:   { fov: 24, cam: [0, 0.35, 17.6], target: [0, -0.3, 0] },
    intro:  { fov: 14.7, cam: [0, -0.2, 18], target: [0, -0.2, 0] }   // level, long lens; feet near the bottom edge
  };

  /* Hero ribbons: elliptical bands of smoked brushed metal around the emblem (world units, emblem at 0).
     c centre, r ellipse radii (across, depth), w half-width, tilt toward the camera, roll about the view
     axis, a/f amplitude and angular frequency of the three slow oscillations, ph phase. */
  var RIBBONS = [
    { c: [1.3, -1.85, 0.2], r: [6.6, 3.2],  w: 0.95, tilt: 0.27, roll: -0.10, a: [0.045, 0.040, 0.07], f: [0.52, 0.37, 0.29], ph: 0.0, col: 0x7b8090 },
    { c: [4.5, -3.9, -1.5], r: [15, 6.5],   w: 1.5,  tilt: 0.22, roll: 0.085, a: [0.030, 0.028, 0.05], f: [0.41, 0.31, 0.23], ph: 1.9, col: 0x666b79 },
    { c: [-4.5, 2.2, -8],   r: [11, 5.5],   w: 1.2,  tilt: 0.46, roll: -0.30, a: [0.040, 0.035, 0.06], f: [0.33, 0.27, 0.19], ph: 4.1, col: 0x4a4e5a }
  ];
  function ribbonGeometry(THREE, rx, rz, halfW, halfT) {
    var N = 240, M = 14, pos = [], nor = [], uv = [], idx = [], i, j;
    for (i = 0; i <= N; i++) {
      var th = (i / N) * Math.PI * 2, cx = Math.cos(th), sy = Math.sin(th);
      var nx = rz * cx, ny = rx * sy, nl = Math.sqrt(nx * nx + ny * ny); nx /= nl; ny /= nl;   // outward, in plane
      for (j = 0; j <= M; j++) {
        var ph = (j / M) * Math.PI * 2, c = Math.cos(ph), sn = Math.sin(ph);
        pos.push(rx * cx + nx * halfW * c, rz * sy + ny * halfW * c, halfT * sn);
        var ax = nx * c / halfW, ay = ny * c / halfW, az = sn / halfT, al = Math.sqrt(ax * ax + ay * ay + az * az);
        nor.push(ax / al, ay / al, az / al);
        uv.push(i / N, j / M);
      }
    }
    for (i = 0; i < N; i++) for (j = 0; j < M; j++) {
      var p = i * (M + 1) + j, q = p + M + 1;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  /* Start-up in small steps --------------------------------------------------------------------
     Building the hero scene used to run as two long main-thread tasks (scene, then shader compile in the first
     frame). prepare() builds the same pieces ahead, one short task each, so input is handled between them;
     mount({ staged: true }) then takes them over and compiles one material per task while the poster is still
     up. Same geometry, textures, materials and settings: the rendered frame is unchanged. */
  var EXTRUDE = { depth: 14, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.2, bevelOffset: -1.2, bevelSegments: 8, curveSegments: 72 };
  var UNIT = 0.05;   // 96-unit logo grid → world units
  var pre = null;
  function nextTask(fn) {
    if (window.scheduler && window.scheduler.postTask) { window.scheduler.postTask(fn, { priority: 'user-visible' }).catch(function () {}); return; }
    setTimeout(fn, 0);
  }
  function uprightGeometry(THREE, side) {
    var geo = new THREE.ExtrudeGeometry(arcShape(THREE, side), EXTRUDE);
    geo.translate(0, 0, -7);
    return geo;
  }
  function createRenderer(THREE, canvas, options) {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: !options.bg, premultipliedAlpha: true,
        powerPreference: 'high-performance', preserveDrawingBuffer: !!options.still });
    } catch (e) { return null; }
    return renderer && renderer.getContext() ? renderer : null;
  }
  function configure(THREE, renderer, options) {
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var maxDpr = options.maxDpr || (coarse ? 1.5 : 1.75);   // capped harder on touch devices
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    if (options.bg) renderer.setClearColor(new THREE.Color(options.bg), 1); else renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
  }
  // Builds the live hero's pieces (default options: transparent, animated) in separate tasks, then calls done.
  function prepare(done) {
    var THREE = window.THREE, p = { geo: [] }, i = 0;
    if (!THREE) { nextTask(done); return; }
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
    var steps = [
      function () { p.brushed = brushedTexture(THREE); },
      function () { p.geo[0] = uprightGeometry(THREE, -1); },
      function () { p.geo[1] = uprightGeometry(THREE, 1); },
      function () { p.sphere = new THREE.SphereGeometry(8 * UNIT, 64, 48); },
      function () { p.canvas = document.createElement('canvas'); p.renderer = createRenderer(THREE, p.canvas, {}); if (!p.renderer) throw 0; configure(THREE, p.renderer, {}); },
      function () { p.env = studioEnvironment(THREE, p.renderer); }
    ];
    (function run() {
      try { steps[i](); } catch (e) { pre = null; nextTask(done); return; }   // mount() then builds everything itself
      if (++i < steps.length) { nextTask(run); return; }
      pre = p; nextTask(done);
    })();
  }

  function mount(container, options) {
    options = options || {};
    var THREE = window.THREE;
    if (!THREE || !container) return null;
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; // hex colours are sRGB

    // Pieces from prepare() fit only the default live set-up (transparent, animated, default pixel-ratio cap).
    var ready = options.staged && pre && !options.bg && !options.maxDpr && !options.still ? pre : null;
    if (ready) pre = null;
    var canvas = ready ? ready.canvas : document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'emblem-canvas';
    var renderer = ready ? ready.renderer : createRenderer(THREE, canvas, options);
    if (!renderer) return null;
    if (!ready) configure(THREE, renderer, options);
    var coarse = window.matchMedia('(pointer: coarse)').matches;

    var scene = new THREE.Scene();
    scene.environment = ready ? ready.env : studioEnvironment(THREE, renderer);

    var frame = FRAMES[options.frame] || FRAMES.square;
    var camera = new THREE.PerspectiveCamera(frame.fov, 1, 0.1, 100);
    var shotNow = frame;
    function applyShot(shot) {
      var f = shotNow = shot || frame;
      camera.fov = f.fov;
      camera.position.set(f.cam[0], f.cam[1], f.cam[2]);
      camera.lookAt(new THREE.Vector3(f.target[0], f.target[1], f.target[2]));
      camera.updateProjectionMatrix();
    }

    /* Geometry and materials -------------------------------------------------------------- */
    var S = UNIT;
    var brushed = ready ? ready.brushed : brushedTexture(THREE);
    var face = new THREE.MeshPhysicalMaterial({   // front and back faces: bright brushed silver
      color: 0xe9ecf2, metalness: 1, roughness: 0.26, roughnessMap: brushed,
      bumpMap: brushed, bumpScale: 0.002, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 1.2
    });
    var wall = new THREE.MeshPhysicalMaterial({   // sides and bevels: darker silver; bevels catch the softbox
      color: 0x9da3ae, metalness: 1, roughness: 0.3, clearcoat: 0.2, clearcoatRoughness: 0.3, envMapIntensity: 1.05
    });

    var scrollGroup = new THREE.Group(), pointerGroup = new THREE.Group(), poseGroup = new THREE.Group();
    scrollGroup.add(pointerGroup); pointerGroup.add(poseGroup); scene.add(scrollGroup);

    function upright(side) {
      var geo = ready ? ready.geo[side < 0 ? 0 : 1] : uprightGeometry(THREE, side);
      var mesh = new THREE.Mesh(geo, [face, wall]);
      mesh.scale.setScalar(S);
      var g = new THREE.Group(); g.add(mesh);
      return g;
    }
    var left = upright(-1), right = upright(1);
    poseGroup.add(left, right);

    var dotMat = new THREE.MeshPhysicalMaterial({
      color: 0x6f4ff7, metalness: 0, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2,
      emissive: 0x795cff, emissiveIntensity: 0.0, envMapIntensity: 0.55
    });
    var dot = new THREE.Mesh(ready ? ready.sphere : new THREE.SphereGeometry(8 * S, 64, 48), dotMat);
    var dotBase = -14 * S;
    dot.position.set(0, dotBase, 0);
    poseGroup.add(dot);

    /* Lights: white key that travels, violet rim from behind, violet glow from the sphere ------ */
    scene.add(new THREE.HemisphereLight(0xe6e8ff, 0x08080c, 0.12));
    var key = new THREE.DirectionalLight(0xffffff, 1.5);
    scene.add(key); scene.add(key.target);
    var rimL = new THREE.DirectionalLight(0x8a6dff, 1.6); rimL.position.set(-6, 3, -7); scene.add(rimL);
    var rimR = new THREE.DirectionalLight(0xb7a2ff, 0.9); rimR.position.set(7, 4, -6); scene.add(rimR);
    var glowLight = new THREE.PointLight(0x795cff, 0, 3.2, 2);
    glowLight.position.set(0, dotBase, 0.9);
    poseGroup.add(glowLight);

    var baseY = 0;
    function setPose(p) {
      poseGroup.rotation.set(p.rotX, p.rotY, 0);
      poseGroup.position.y = baseY + (p.lift || 0);
      left.position.x = -p.halves; right.position.x = p.halves;
      dot.position.y = dotBase + p.dotY;
      glowLight.position.y = dot.position.y;
      var glow = p.glow == null ? 1 : p.glow;
      glowLight.intensity = 2.2 * glow;
      dotMat.emissiveIntensity = 0.16 * glow;
      rimL.intensity = 0.5 + 1.1 * glow; rimR.intensity = 0.3 + 0.6 * glow;
      renderer.toneMappingExposure = 1.1 * (p.expo == null ? 1 : p.expo);
      // Key light travels across the front, so a broad highlight runs over the bevels.
      var a = -0.55 + p.key * 0.6;
      key.position.set(Math.sin(a) * 9, 7.5, Math.cos(a) * 9);
    }

    /* Backdrop ribbons (hero only) --------------------------------------------------------- */
    var ribbons = [], glintA = null, glintB = null, glintTheta = 2.2, pulse = -1;
    if (options.backdrop) {
      face.fog = wall.fog = dotMat.fog = false;
      scene.fog = new THREE.Fog(0x09090e, 14.5, 30);          // the far ribbon dissolves into the page black
      var ribEnv = ribbonEnvironment(THREE, renderer);
      var grain = brushed.clone(); grain.needsUpdate = true;
      grain.rotation = Math.PI / 2; grain.repeat.set(2.2, 26);  // brushed along the length of each band
      RIBBONS.forEach(function (d) {
        var mat = new THREE.MeshPhysicalMaterial({ color: d.col, metalness: 1, roughness: 0.36, roughnessMap: grain,
          bumpMap: grain, bumpScale: 0.0025, clearcoat: 0.2, clearcoatRoughness: 0.4, envMap: ribEnv, envMapIntensity: d.env || 1 });
        var mesh = new THREE.Mesh(ribbonGeometry(THREE, d.r[0], d.r[1], d.w, 0.075), mat);
        var inner = new THREE.Group(), outer = new THREE.Group();
        inner.add(mesh); outer.add(inner); outer.position.set(d.c[0], d.c[1], d.c[2]);
        scene.add(outer);
        ribbons.push({ d: d, mesh: mesh, inner: inner, outer: outer });
      });
      // Two small lights that ride the first ribbon: one circles for good, one joins for the reveal pulse.
      glintA = new THREE.PointLight(0xd8ccff, 0, 7.5, 2); glintB = new THREE.PointLight(0xa58bff, 0, 7.5, 2);
      ribbons[0].mesh.add(glintA); ribbons[0].mesh.add(glintB);
    }
    function ridePoint(light, theta, lift) {
      var d = RIBBONS[0];
      light.position.set(d.r[0] * Math.cos(theta), d.r[1] * Math.sin(theta), lift);
    }
    function poseBackdrop(time, dt) {
      if (!ribbons.length) return;
      for (var i = 0; i < ribbons.length; i++) {
        var r = ribbons[i], d = r.d;
        r.inner.rotation.x = -Math.PI / 2 + d.tilt + d.a[0] * Math.sin(d.f[0] * time + d.ph);
        r.outer.rotation.z = d.roll + d.a[1] * Math.sin(d.f[1] * time + d.ph * 2.1);
        r.mesh.rotation.z = d.a[2] * Math.sin(d.f[2] * time + d.ph * 3.3);
      }
      var boost = 0;
      if (pulse >= 0) {                                   // reveal: light runs both ways from under the feet
        pulse += dt / 1.6;
        if (pulse >= 1) pulse = -1; else boost = (1 - pulse) * (1 - pulse);
      }
      glintTheta -= dt * 0.42;
      ridePoint(glintA, glintTheta, 1.6);
      glintA.intensity = 5 + 34 * boost;
      if (pulse >= 0) { ridePoint(glintB, -Math.PI / 2 + 1.5 * easeOutCubic(pulse), 1.4); glintB.intensity = 40 * boost; }
      else glintB.intensity = 0;
    }

    /* Sizing ------------------------------------------------------------------------------- */
    var anchor = options.anchor || null, anchorRect = options.anchorRect || null;
    function resize() {
      var w = container.clientWidth || 1, h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      var a = anchorRect;
      if (anchor) {
        // getBoundingClientRect differences cancel scroll; transforms on the anchor are avoided in CSS.
        var cr = container.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
        a = [ar.left - cr.left + ar.width / 2, ar.top - cr.top + ar.height / 2, ar.width];
      }
      if (a && a[2] > 0) {
        // The emblem keeps its square framing inside the anchor box; the rest of the container is the
        // same projection extended outwards, so one camera serves emblem and ribbons.
        var Wv = 2 * Math.max(a[0], w - a[0]), Hv = 2 * Math.max(a[1], h - a[1]);
        camera.fov = 2 * Math.atan(Math.tan(shotNow.fov * Math.PI / 360) * Hv / a[2]) * 180 / Math.PI;
        camera.aspect = Wv / Hv;
        camera.setViewOffset(Wv, Hv, Wv / 2 - a[0], Hv / 2 - a[1], w, h);
      } else { camera.aspect = w / h; }
      camera.updateProjectionMatrix();
    }
    applyShot((options.still && options.still.shot) || (options.sculpture ? SCULPT.shot : null));
    container.appendChild(canvas);
    resize();

    /* Still mode (posters, intro frames) --------------------------------------------------- */
    if (options.still) {
      var st = options.still;
      var sp = st.intro ? introPoseAt(st.t != null ? st.t : INTRO_END) : restPose();
      if (st.pose) Object.keys(st.pose).forEach(function (k) { sp[k] = st.pose[k]; });
      setPose(sp);
      if (st.emblem === false) poseGroup.visible = false;
      poseBackdrop(st.clock || 0, 0);
      renderer.render(scene, camera);
      return { canvas: canvas, renderer: renderer,
        render: function (t) { setPose(introPoseAt(t)); renderer.render(scene, camera); },
        renderAt: function (clock) { poseBackdrop(clock, 0); renderer.render(scene, camera); } };
    }

    /* About sculpture ---------------------------------------------------------------------
       Idle: the sphere drifts a few pixels and its violet light slides over the nearest metal face.
       play(name) starts one response; a new call replaces the running one (pose values are eased, so the
       change is continuous and nothing queues). Lights are children of the emblem, so every highlight
       follows the real geometry as it turns. */
    if (options.sculpture) {
      var sReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var sPaused = options.isPaused || function () { return false; };
      var base = restPose(); for (var bk in SCULPT.pose) base[bk] = SCULPT.pose[bk];
      var scan = new THREE.PointLight(0xffffff, 0, 2.4, 2), violet = new THREE.PointLight(0x8f72ff, 0, 2.6, 2);
      poseGroup.add(scan); poseGroup.add(violet);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.016, 8, 72),
        new THREE.MeshBasicMaterial({ color: 0xa58bff, transparent: true, opacity: 0, depthWrite: false }));
      ring.rotation.x = Math.PI / 2 + 0.55; ring.position.set(0, dotBase - 0.46, 0); poseGroup.add(ring);   // tipped toward the low camera
      glowLight.distance = 3.9;
      // A point on an upright: u 0 = foot, 1 = top beside the split; r = distance from the arch centre.
      var armPoint = function (side, u, r, z) {
        var straight = 2.2, d = u * (straight + r * 1.37);
        if (d <= straight) return [side * r, -2.2 + d, z];
        var th = (d - straight) / r;
        return [side * r * Math.cos(th), r * Math.sin(th), z];
      };
      var bell = function (x) { return Math.sin(Math.PI * clamp01(x)); };
      /* Light streaks that lie on the metal itself: thin strips following an upright's real outline, drawn
         additively, with a soft spot of light slid along them. wall = on the inner side wall, else on the
         front face at distance r from the arch centre. */
      var spot = (function () {
        var c = document.createElement('canvas'); c.width = 256; c.height = 32;
        var g = c.getContext('2d'), h = g.createLinearGradient(0, 0, 256, 0);
        h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(0.5, 'rgba(255,255,255,1)'); h.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = h; g.fillRect(0, 0, 256, 32);
        var v = g.createLinearGradient(0, 0, 0, 32);
        v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = v; g.fillRect(0, 0, 256, 32);
        return new THREE.CanvasTexture(c);
      })();
      var streak = function (side, r, w, color, span, wall) {
        var N = 90, pos = [], uvs = [], idx = [], i;
        for (i = 0; i <= N; i++) {
          var u = i / N, a3 = wall ? armPoint(side, u, r, -w / 2) : armPoint(side, u, r - w / 2, 0.436), b3 = wall ? armPoint(side, u, r, w / 2) : armPoint(side, u, r + w / 2, 0.436);
          pos.push(a3[0], a3[1], a3[2], b3[0], b3[1], b3[2]); uvs.push(u, 0, u, 1);
          if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx);
        var tex = spot.clone(); tex.needsUpdate = true; tex.repeat.x = 1 / span;
        var m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
          depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }));
        m.visible = false; poseGroup.add(m);
        return function (u0, opacity) { tex.offset.x = 0.5 - u0 / span; m.material.opacity = opacity; m.visible = opacity > 0.01; };
      };
      var stEnter = streak(-1, 1.16, 0.3, 0xdfe6ff, 0.36, false);     // silver, left upright, toward the inner bevel
      var stEdge = streak(1, 1.06, 0.1, 0xffffff, 0.22, false);       // fine white line on the right upright's inner bevel
      var stFace = streak(1, 1.36, 0.6, 0xcfd6ff, 0.5, false);        // faint wash behind it: the brushed face shows
      var stUp = streak(-1, 0.985, 0.62, 0x9a7dff, 0.42, true);       // violet, up the left inner wall
      var stDown = streak(1, 1.14, 0.26, 0x8f72ff, 0.44, false);      // softer violet, down the right upright
      var DUR = { enter: 1.5, v1: 1.7, v2: 1.95, v3: 2.3 };
      var sRaf = 0, sLast = 0, sTime = 0, sOn = true, sVis = !document.hidden, sLost = false, sFirst = true;
      var eff = null, turn = 0, dx = 0, settleY = sReduced ? 0 : -0.09, hover = 0;
      var sFrame = function (now) {
        sRaf = 0;
        if (sLost || !sVis || !sOn) return;
        var still = sReduced || sPaused();
        var dt = sLast ? Math.min((now - sLast) / 1000, 0.1) : 0; sLast = now;
        if (still) { eff = null; dt = 0; } else sTime += dt;
        var t = eff ? sTime - eff.t0 : 0, name = eff ? eff.name : '';
        if (eff && t > DUR[name]) { var fin = eff; eff = null; name = ''; if (options.onEffectEnd) options.onEffectEnd(fin.name); }
        var turnT = 0, dxT = 0, dxK = 6, hoverT = 1, scanI = 0, violetI = 0, glowB = 0, ringK = -1, p3, a;
        stEnter(0, 0); stEdge(0, 0); stFace(0, 0); stUp(0, 0); stDown(0, 0);
        if (name === 'enter') {            // silver reflection from the outer shoulder down the inner bevel
          a = easeInOutCubic(seg(t, 0, 0.9));
          p3 = armPoint(-1, lerp(1, 0.48, a), lerp(1.55, 1.04, a), 0.6); scan.position.set(p3[0], p3[1], p3[2]);
          scanI = 6 * bell(seg(t, 0, 0.9));
          stEnter(lerp(0.98, 0.44, a), 0.85 * bell(seg(t, 0, 0.9)));
          settleY = -0.09 * (1 - easeOutCubic(seg(t, 0.78, 1.45)));   // the sphere lifts as the light reaches it
          hoverT = seg(t, 0.9, 1.5);
        } else if (name === 'v1') {        // a fine white highlight inspects one machined bevel
          a = easeInOutCubic(seg(t, 0.1, 1.2));
          p3 = armPoint(1, 1 - a, 1.64, 0.5); scan.position.set(p3[0], p3[1], p3[2]);
          scanI = 8 * Math.pow(bell(seg(t, 0.1, 1.2)), 0.7);
          stEdge(1 - a, 1.0 * Math.pow(bell(seg(t, 0.1, 1.2)), 0.6)); stFace(1 - a + 0.06, 0.2 * bell(seg(t, 0.1, 1.2)));
          turnT = 0.1 * bell(seg(t, 0, 1.7));                         // turns a few degrees toward the light
        } else if (name === 'v2') {        // violet pulse up the left inner face, softer return down the right
          var up = seg(t, 0, 0.72), down = seg(t, 0.86, 1.66);
          if (t < 0.8) { p3 = armPoint(-1, lerp(0.4, 1, easeInOutCubic(up)), 1.03, 0.22); violetI = 7 * bell(up); stUp(lerp(0.4, 0.98, easeInOutCubic(up)), 0.95 * bell(up)); }
          else { p3 = armPoint(1, lerp(1, 0.4, easeInOutCubic(down)), 1.03, 0.22); violetI = 3.5 * bell(down); stDown(lerp(0.98, 0.42, easeInOutCubic(down)), 0.5 * bell(down)); }
          violet.position.set(p3[0], p3[1], p3[2]);
          glowB = 1.3 * bell(seg(t, 1.5, 1.95));                      // …and catches the sphere
        } else if (name === 'v3') {        // off-centre, glide to the axis, one tiny magnetic snap, ring
          dxK = 22;
          if (t < 0.14) dxT = 0.17 * seg(t, 0, 0.14);
          else if (t < 0.86) dxT = 0.17 * (1 - easeInOutCubic(seg(t, 0.14, 0.86)));
          else dxT = -0.016 * bell(seg(t, 0.86, 0.99));
          ringK = t >= 0.93 ? seg(t, 0.93, 1.55) : -1;
          hoverT = seg(t, 1.75, 2.3);                                  // holds the aligned pose for a beat
          glowB = 0.5 * bell(seg(t, 0.88, 1.3));
        }
        var k = function (rate) { return dt ? 1 - Math.exp(-dt * rate) : 1; };
        turn += (turnT - turn) * k(6); dx += (dxT - dx) * k(dxK); hover += (hoverT - hover) * k(5);
        if (still) { turn = 0; dx = 0; hover = 0; settleY = 0; }
        var p = {}; for (var pk in base) p[pk] = base[pk];
        p.rotY += turn;
        p.dotY = settleY + hover * 0.03 * Math.sin(sTime * Math.PI * 2 / 6.2);   // about 6 px of drift at page size
        setPose(p);
        dot.position.x = dx; glowLight.position.x = dx; ring.position.x = dx;
        glowLight.intensity = 3.0 * (1 + glowB); dotMat.emissiveIntensity = 0.16 + 0.5 * glowB;
        scan.intensity = scanI; violet.intensity = violetI;
        if (ringK >= 0 && ringK < 1) { ring.visible = true; ring.scale.setScalar(0.45 + 1.5 * easeOutCubic(ringK)); ring.material.opacity = 0.95 * (1 - ringK); }
        else ring.visible = false;
        renderer.render(scene, camera);
        if (sFirst) { sFirst = false; if (options.onFirstFrame) options.onFirstFrame(); }
        if (!still) sRequest(); else sLast = 0;
      };
      var sRequest = function () { if (!sRaf && !sLost) sRaf = requestAnimationFrame(sFrame); };
      var sIo = new IntersectionObserver(function (en) { sOn = en[0].isIntersecting; if (sOn) { sLast = 0; sRequest(); } });
      sIo.observe(container);
      var sOnVis = function () { sVis = !document.hidden; if (sVis) { sLast = 0; sRequest(); } };
      var sOnResize = function () { resize(); sRequest(); };
      document.addEventListener('visibilitychange', sOnVis);
      window.addEventListener('resize', sOnResize);
      canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); sLost = true; if (options.onLost) options.onLost(); });
      sRequest();
      return {
        canvas: canvas,
        play: function (name) { if (!DUR[name] || sReduced || sPaused()) return false; eff = { name: name, t0: sTime }; sRequest(); return true; },
        playing: function () { return eff ? eff.name : ''; },
        wake: function () { sLast = 0; sRequest(); },
        destroy: function () { sIo.disconnect(); document.removeEventListener('visibilitychange', sOnVis); window.removeEventListener('resize', sOnResize); renderer.dispose(); }
      };
    }

    /* Live mode: rest pose, slow light sweep, pointer and scroll response ---------------------- */
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var isPaused = options.isPaused || function () { return false; };
    var raf = 0, last = 0, clock = 0, visible = !document.hidden, onscreen = true, lost = false, firstFrame = true;
    var gated = !!ready;   // staged: no frame until every material is compiled (the poster stays meanwhile)
    var slow = 0, slowSum = 0, calmUntil = 0, dead = false, ratio = renderer.getPixelRatio();
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 }, scr = { v: 0, tv: 0 };
    var orbit = !!options.orbit, enabled = true, orb = { yaw: 0, pitch: 0, v: 0, drag: false, touched: false, lx: 0, ly: 0, lt: 0 };
    var FRAME_MS = coarse ? 1000 / 30 : 1000 / 60;   // the sweep is slow; touch devices render at 30 fps

    /* Interactive hero: the visitor turns the real mesh -----------------------------------------
       click or tap: one full turn about the emblem's own vertical axis (2 s), opened by a violet pulse
       drag: free yaw with momentum, pitch within +-14 degrees (mouse and pen; a vertical touch drag scrolls)
       sphere: a click on it sends one pulse of violet light over the metal
       4 s after the last input the emblem eases back to its rest pose
       With reduced motion or the pause control: no drift, no momentum, no return; a click steps 45 degrees. */
    var inter = !!options.interactive && !orbit, handle = inter ? options.handle : null;
    var TAU = Math.PI * 2, SPIN_S = 2, BACK_S = 1.5, IDLE_MS = 4000, PITCH = 0.24;
    var act = { yaw: 0, pitch: 0, v: 0, drag: false, moved: false, id: -1, sx: 0, sy: 0, lx: 0, ly: 0, lt: 0, spin: null, back: null,
      idleAt: 0, hover: 0, hoverT: 0, orbP: -1, lightP: -1, calmQ: 0, used: false, spins: 0, pulses: 0 };
    var nowMs = 0, feetY = -2.1, shadow = null, ring = null, ray = null, ndc = null, dotWorld = null;
    if (inter) {
      left.children[0].geometry.computeBoundingBox();
      feetY = left.children[0].geometry.boundingBox.min.y * S;
      // Contact shadow: two soft patches under the feet, on the plinth, that turn with the emblem.
      var sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
      var sg = sc.getContext('2d');
      [-1, 1].forEach(function (side) {
        var cx = 128 + side * 62, g2 = sg.createRadialGradient(cx, 64, 2, cx, 64, 46);
        g2.addColorStop(0, 'rgba(0,0,0,0.9)'); g2.addColorStop(0.55, 'rgba(0,0,0,0.42)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
        sg.fillStyle = g2; sg.fillRect(0, 0, 256, 128);
      });
      shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = feetY - 0.004; shadow.renderOrder = -1;
      var shadowGroup = new THREE.Group(); shadowGroup.add(shadow); pointerGroup.add(shadowGroup); shadow.userData.group = shadowGroup;
      // One thin ring of light for the sphere's pulse; it faces the camera.
      ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 96),
        new THREE.MeshBasicMaterial({ color: 0xa58bff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
      ring.visible = false; scene.add(ring);
      ray = new THREE.Raycaster(); ndc = new THREE.Vector2(); dotWorld = new THREE.Vector3();
    }
    function calm() { return reduced || isPaused(); }
    function busy() { return act.drag || !!act.spin || !!act.back || act.v !== 0 || act.orbP >= 0 || act.lightP >= 0 || Math.abs(act.hoverT - act.hover) > 0.002 || (act.idleAt > 0 && !calm()); }
    function envelope(x) { return x < 0 || x >= 1 ? 0 : Math.min(1, x / 0.1) * (1 - x) * (1 - x); }   // quick rise, long fall
    function emit(name) { if (options.onAct) { try { options.onAct(name); } catch (e) {} } }
    function used() { if (!act.used) { act.used = true; emit('use'); } }
    function home() { return Math.round(act.yaw / TAU) * TAU; }
    function spin() {
      used();
      if (act.spin) return false;
      act.v = 0; act.back = null; act.lightP = 0; act.spins++;
      if (calm()) { act.yaw += TAU / 8; act.idleAt = 0; }
      else act.spin = { from: act.yaw, to: home() + TAU, p0: act.pitch, t: 0 };
      emit('spin'); last = last || 0; request();
      return true;
    }
    function pulseOrb() { used(); act.orbP = 0; act.pulses++; emit('orb'); request(); return true; }
    function goHome() {
      act.v = 0; act.spin = null; act.idleAt = 0;
      if (calm()) { act.yaw = 0; act.pitch = 0; act.back = null; }
      else if (Math.abs(act.yaw - home()) > 0.001 || Math.abs(act.pitch) > 0.001) act.back = { y0: act.yaw, y1: home(), p0: act.pitch, t: 0 };
      request();
    }
    function nudge(yaw, pitch) {
      used(); act.spin = null; act.back = null;
      if (calm()) act.yaw += yaw; else act.v = Math.max(-7, Math.min(7, act.v + yaw * 4));
      act.pitch = Math.max(-PITCH, Math.min(PITCH, act.pitch + (pitch || 0)));
      act.idleAt = performance.now() + IDLE_MS; request();
    }
    // Advances the interaction by dt and writes it into the pose.
    function stepAct(p, dt) {
      var still = calm();
      act.hover += (act.hoverT - act.hover) * (dt ? 1 - Math.exp(-dt * 7) : 1);
      if (act.spin) {
        act.spin.t += dt / SPIN_S;
        var u = act.spin.t >= 1 ? 1 : easeInOutCubic(act.spin.t);
        act.yaw = lerp(act.spin.from, act.spin.to, u); act.pitch = lerp(act.spin.p0, 0, u);
        if (act.spin.t >= 1) { act.spin = null; act.yaw = 0; act.pitch = 0; act.idleAt = 0; emit('rest'); }
      } else if (!act.drag) {
        if (act.v) { act.yaw += act.v * dt; act.v *= Math.exp(-dt * 2.4); if (Math.abs(act.v) < 0.03) act.v = 0; }
        if (act.back) {
          act.back.t += dt / BACK_S;
          var b = act.back.t >= 1 ? 1 : easeInOutCubic(act.back.t);
          act.yaw = lerp(act.back.y0, act.back.y1, b); act.pitch = lerp(act.back.p0, 0, b);
          if (act.back.t >= 1) { act.back = null; act.yaw = 0; act.pitch = 0; emit('rest'); }
        } else if (!still && act.idleAt && act.v === 0 && nowMs >= act.idleAt) goHome();
      }
      // The idle drift fades out while the visitor has the emblem, and back in at rest.
      var away = act.drag || act.spin || act.back || act.v || Math.abs(act.yaw) > 0.0005 || Math.abs(act.pitch) > 0.0005 ? 1 : 0;
      act.calmQ += ((away ? 0 : 1) - act.calmQ) * (dt ? 1 - Math.exp(-dt * 2.5) : 1);
      var drift = still ? 0 : act.calmQ * 0.035 * Math.sin(clock * TAU / 11);           // +-2 degrees, 11 s
      p.rotY += act.yaw + drift; p.rotX += act.pitch;
      if (!still) p.dotY += 0.03 * Math.sin(clock * TAU / 5.4);                           // the sphere levitates
      p.dotY += 0.02 * act.hover;
      if (act.lightP >= 0) { act.lightP += dt / 0.95; if (act.lightP >= 1) act.lightP = -1; }
      if (act.orbP >= 0) { act.orbP += dt / 1.15; if (act.orbP >= 1) act.orbP = -1; }
      var le = envelope(act.lightP);
      p.glow = (p.glow == null ? 1 : p.glow) * (1 + 0.4 * act.hover) + 1.5 * le;
      p.expo = (p.expo == null ? 1 : p.expo) * (1 + 0.05 * le);
    }
    // After setPose: keep the feet on the plinth while pitched, place the shadow, light the sphere's pulse.
    function afterAct(p) {
      var th = p.rotX, th0 = REST.rotX;
      poseGroup.position.y += feetY * (1 - Math.cos(th)) - feetY * (1 - Math.cos(th0));
      poseGroup.position.z = -feetY * Math.sin(th) + feetY * Math.sin(th0);
      var sgp = shadow.userData.group; sgp.rotation.set(REST.rotX, p.rotY, 0); sgp.position.y = poseGroup.position.y;
      var oe = envelope(act.orbP);
      if (oe > 0) {
        glowLight.intensity += 11 * oe; glowLight.distance = 3.2 + 2.4 * oe;
        dotMat.emissiveIntensity += 1.25 * oe; dot.scale.setScalar(1 + 0.05 * oe);
        rimL.intensity += 0.8 * oe; rimR.intensity += 0.5 * oe;
      } else { glowLight.distance = 3.2; dot.scale.setScalar(1); }
      if (act.orbP >= 0 && act.orbP < 0.75) {
        var k = act.orbP / 0.75;
        dot.getWorldPosition(dotWorld); ring.position.copy(dotWorld); ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar(0.9 + 2.3 * easeOutCubic(k)); ring.material.opacity = 0.8 * (1 - k) * (1 - k); ring.visible = true;
      } else ring.visible = false;
    }
    // What a click at this point lands on: the sphere, or the emblem as a whole.
    function hitAt(x, y) {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return 'body';
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      scene.updateMatrixWorld(); ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects([dot, left.children[0], right.children[0]], false);
      if (hits.length) return hits[0].object === dot ? 'orb' : 'body';
      dot.getWorldPosition(dotWorld);
      return ray.ray.distanceToPoint(dotWorld) < 8 * S * 1.6 ? 'orb' : 'body';     // a near miss in the gap still counts
    }

    function animating() { return !reduced && !isPaused(); }
    function frameTick(now) {
      raf = 0;
      if (dead || lost || !visible || !onscreen || !enabled) return;
      // Touch devices idle at 30 fps; while the visitor has the emblem (or it is turning) every frame is drawn.
      var hot = inter && (act.drag || act.spin || act.back || act.v !== 0 || act.orbP >= 0 || act.lightP >= 0);
      if (last && now - last < (hot ? 1000 / 60 : FRAME_MS) - 2) { request(); return; }
      var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      // A struggling GPU gets fewer pixels rather than a stuttering page.
      // Frames over 48 ms count as slow; good frames cancel them out, and the first half second after any restart
      // (first frame, tab shown again, resize) is not judged. Twelve net slow frames lower the pixel ratio a step;
      // frames under 15 fps on average go straight to the lowest step. Still slow there, it is reported once
      // (options.onSlow) and the page shows the poster: about 2 s of slow frames on a very weak device.
      if (!last) calmUntil = now + 500;
      else if (now > calmUntil && now - last > 48) {
        slowSum += now - last;
        if (++slow > 12) {
          var avg = slowSum / slow; slow = 0; slowSum = 0;
          if (ratio > 0.75) { ratio = avg > 66 ? 0.75 : Math.max(0.75, ratio - 0.25); renderer.setPixelRatio(ratio); resize(); }
          else if (options.onSlow) { var onSlow = options.onSlow; options.onSlow = null; onSlow(); return; }
        }
      }
      else if (slow > 0) { slowSum -= slowSum / slow; slow--; }
      last = now;
      var p = restPose();
      if (animating()) {
        clock += dt;
        p.key = Math.sin(clock * (Math.PI * 2 / 14)) * 0.85;  // one slow pass of light every 14 s
        // Entrance: the scene starts exactly on the poster's pose, then one quicker pass of light crosses the
        // arch and the sphere rides it and settles. Both terms are zero at the start and at the end.
        var e1 = (clock - 0.4) / 2.4;
        if (e1 > 0 && e1 < 1) { p.key += 0.55 * Math.sin(Math.PI * e1); p.dotY += 0.026 * Math.sin(Math.PI * 2 * e1) * (1 - e1); }
      }
      nowMs = now;
      if (inter) stepAct(p, dt);
      setPose(p);
      if (inter) afterAct(p);
      if (!animating()) pulse = -1;            // paused mid-pulse: drop it, so the loop can stop
      poseBackdrop(clock, animating() ? dt : 0);
      var k = 1 - Math.exp(-dt * 4.5);
      ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
      if (orbit) {
        if (!orb.drag) {
          if (animating() && !orb.touched) orb.yaw += dt * 0.35;        // an unprompted slow turn, until the visitor takes over
          orb.yaw += orb.v * dt; orb.v *= Math.exp(-dt * 3); if (Math.abs(orb.v) < 0.02) orb.v = 0;
        }
        pointerGroup.rotation.y = orb.yaw; pointerGroup.rotation.x = orb.pitch;
      } else {
        var gain = inter ? 1 + 1.3 * act.hover : 1;   // the tilt deepens while the pointer is on the emblem
        pointerGroup.rotation.y = ptr.x * 0.07 * gain;   // ±4°
        pointerGroup.rotation.x = ptr.y * 0.045 * gain;  // ±2.6°
      }
      scr.v += (scr.tv - scr.v) * (1 - Math.exp(-dt * 7));
      scrollGroup.rotation.y = -scr.v * 0.35;
      scrollGroup.position.y = scr.v * 0.4;
      renderer.render(scene, camera);
      if (firstFrame) { firstFrame = false; if (options.onFirstFrame) options.onFirstFrame(); }
      var settled = !animating() && pulse < 0 &&
        Math.abs(ptr.tx - ptr.x) < 0.0015 && Math.abs(ptr.ty - ptr.y) < 0.0015 && Math.abs(scr.tv - scr.v) < 0.0015 && !orb.drag && orb.v === 0 && !(inter && busy());
      if (!settled) request(); else last = 0;
    }
    function request() { if (!raf && !lost && !gated && !dead) raf = requestAnimationFrame(frameTick); }
    function clampUnit(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }
    function onPointer(e) {
      if (isPaused() || (inter && act.drag && act.moved)) return;
      var r = (anchor || container).getBoundingClientRect();
      ptr.tx = clampUnit(((e.clientX - r.left) / r.width) * 2 - 1);
      ptr.ty = clampUnit(((e.clientY - r.top) / r.height) * 2 - 1);
      request();
    }
    function onLeave() { ptr.tx = 0; ptr.ty = 0; request(); }
    function onScroll() {
      var hero = container.closest('.hero');
      scr.tv = reduced ? 0 : clamp01(window.scrollY / (hero ? hero.offsetHeight : window.innerHeight));
      if (onscreen && visible) request();
    }
    var io = new IntersectionObserver(function (entries) {
      onscreen = entries[0].isIntersecting;
      if (onscreen) { last = 0; request(); }
    });
    io.observe(container);
    if (anchor && 'ResizeObserver' in window) new ResizeObserver(function () { resize(); request(); }).observe(anchor);
    function onVis() { visible = !document.hidden; if (visible) { last = 0; request(); } }
    function onResize() { resize(); last = 0; request(); }   // a resize (a phone's address bar too) restarts the slow-frame grace
    function onCtxLost(e) { e.preventDefault(); lost = true; if (options.onLost) options.onLost(); }
    function onCtxBack() { lost = false; last = 0; firstFrame = true; request(); }
    canvas.addEventListener('webglcontextlost', onCtxLost);
    canvas.addEventListener('webglcontextrestored', onCtxBack);

    if (finePointer && !reduced && !orbit) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    if (!orbit) window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    function clampPitch(v) { return v < -0.5 ? -0.5 : v > 0.5 ? 0.5 : v; }
    if (orbit) {
      // One full drag across the frame is about three quarters of a turn. Release keeps a little momentum.
      container.addEventListener('pointerdown', function (e) {
        if (e.button) return;
        orb.drag = true; orb.touched = true; orb.v = 0; orb.lx = e.clientX; orb.ly = e.clientY; orb.lt = e.timeStamp;
        try { container.setPointerCapture(e.pointerId); } catch (x) {}
        request();
      });
      container.addEventListener('pointermove', function (e) {
        if (!orb.drag) return;
        var w = container.clientWidth || 1, dy = (e.clientX - orb.lx) / w * Math.PI * 1.5, ms = Math.max(1, e.timeStamp - orb.lt);
        orb.yaw += dy; orb.pitch = clampPitch(orb.pitch + (e.clientY - orb.ly) / w * 1.6);
        orb.v = 0.6 * orb.v + 0.4 * dy / (ms / 1000);
        orb.lx = e.clientX; orb.ly = e.clientY; orb.lt = e.timeStamp;
        request();
      });
      var orbEnd = function (e) {
        if (!orb.drag) return;
        orb.drag = false;
        orb.v = reduced || isPaused() || e.timeStamp - orb.lt > 90 ? 0 : Math.max(-6, Math.min(6, orb.v));
        request();
      };
      container.addEventListener('pointerup', orbEnd); container.addEventListener('pointercancel', orbEnd); container.addEventListener('lostpointercapture', orbEnd);
      if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); last = 0; request(); }).observe(container);
    } else onScroll();
    var listeners = [];
    function on(el, type, fn, opt) { el.addEventListener(type, fn, opt); listeners.push([el, type, fn, opt]); }
    if (inter && handle) {
      var endDrag = function (e, click) {
        if (!act.drag || (e && e.pointerId !== act.id)) return;
        act.drag = false; handle.classList.remove('is-grabbing');
        try { handle.releasePointerCapture(act.id); } catch (x) {}
        if (click && !act.moved) { if (hitAt(e.clientX, e.clientY) === 'orb') pulseOrb(); else spin(); }
        else if (act.moved) act.v = calm() || !e || e.timeStamp - act.lt > 90 ? 0 : Math.max(-7, Math.min(7, act.v));
        if (act.moved || Math.abs(act.yaw) > 0.0005) act.idleAt = performance.now() + IDLE_MS;
        emit('release'); last = last || 0; request();
      };
      on(handle, 'pointerdown', function (e) {
        if (e.button || act.drag) return;
        used();
        act.drag = true; act.moved = false; act.id = e.pointerId; act.sx = act.lx = e.clientX; act.sy = act.ly = e.clientY; act.lt = e.timeStamp;
        try { handle.setPointerCapture(e.pointerId); } catch (x) {}
        request();
      });
      on(handle, 'pointermove', function (e) {
        if (!act.drag || e.pointerId !== act.id) return;
        if (!act.moved) {
          var far = Math.abs(e.clientX - act.sx) + Math.abs(e.clientY - act.sy);
          if (far < (e.pointerType === 'mouse' ? 4 : 8)) return;
          // It is a drag: it takes over from a running turn or return, from where the emblem is now.
          act.moved = true; act.spin = null; act.back = null; act.v = 0; act.idleAt = 0;
          ptr.tx = 0; ptr.ty = 0; act.lx = e.clientX; act.ly = e.clientY; act.lt = e.timeStamp;
          handle.classList.add('is-grabbing'); emit('drag');
          return;
        }
        var w = canvas.clientWidth || 1, dyaw = (e.clientX - act.lx) / w * Math.PI * 1.25, ms = Math.max(1, e.timeStamp - act.lt);
        act.yaw += dyaw;
        if (e.pointerType !== 'touch') act.pitch = Math.max(-PITCH, Math.min(PITCH, act.pitch + (e.clientY - act.ly) / w * 1.1));
        act.v = 0.55 * act.v + 0.45 * dyaw / (ms / 1000);
        act.lx = e.clientX; act.ly = e.clientY; act.lt = e.timeStamp;
        request();
      });
      on(handle, 'pointerup', function (e) { endDrag(e, true); });
      on(handle, 'pointercancel', function (e) { endDrag(e, false); });
      on(handle, 'lostpointercapture', function (e) { endDrag(e, false); });
      on(handle, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { act.hoverT = 1; request(); } });
      on(handle, 'pointerleave', function () { act.hoverT = 0; request(); });
      on(handle, 'click', function (e) { if (e.detail === 0) spin(); });          // keyboard and assistive activation
      on(handle, 'keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowLeft') nudge(-0.3, 0); else if (k === 'ArrowRight') nudge(0.3, 0);
        else if (k === 'ArrowUp') nudge(0, -0.06); else if (k === 'ArrowDown') nudge(0, 0.06);
        else if (k === 'Home' || k === 'Escape') { used(); goHome(); }
        else return;
        e.preventDefault();
      });
      on(handle, 'dragstart', function (e) { e.preventDefault(); });
    }
    request();


    if (gated) {
      // One material per task (the three main materials), in this scene with its real lights, so their programs are ready before the first
      // frame needs it; the textures are uploaded in a task of their own. Then frames start as before.
      var units = [[left.children[0], [face]], [left.children[0], [wall]], [dot, dotMat]], u = 0;
      // three.js r147 reads each program's uniforms as soon as it is linked, which waits for that shader to compile
      // (KHR_parallel_shader_compile cannot help there), so one program per task keeps each wait short.
      var warmStep = function () {
        if (lost) { gated = false; return; }
        if (u < units.length) {
          var o = units[u][0], keep = o.material, hold = [];
          scene.traverse(function (x) { if (x !== o && x.material) { hold.push([x, x.material]); x.material = null; } });
          o.material = units[u][1];
          try { renderer.compile(scene, camera); } catch (e) {}
          o.material = keep; hold.forEach(function (h) { h[0].material = h[1]; });
        } else if (u === units.length) { try { renderer.initTexture(brushed); } catch (e) {} }
        else { gated = false; last = 0; request(); return; }
        u++; nextTask(warmStep);
      };
      nextTask(warmStep);
    }
    return {
      canvas: canvas,
      wake: function () { last = 0; request(); },     // call after the pause toggle changes
      turn: function (yaw, pitch) {                   // keyboard: eased when motion is allowed, immediate otherwise
        orb.touched = true;
        if (reduced || isPaused()) orb.yaw += yaw; else orb.v += yaw * 3;
        orb.pitch = clampPitch(orb.pitch + (pitch || 0)); last = 0; request();
      },
      reset: function () { orb.yaw = 0; orb.pitch = 0; orb.v = 0; last = 0; request(); },
      enable: function (on) { enabled = !!on; if (enabled) { last = 0; request(); } },
      angle: function () { return { yaw: orb.yaw, pitch: orb.pitch, v: orb.v, touched: orb.touched, drag: orb.drag }; },
      pulse: function () { if (ribbons.length && animating()) { pulse = 0; glintTheta = -Math.PI / 2; request(); } },
      spin: function () { return inter ? spin() : false; },
      pulseOrb: function () { return inter ? pulseOrb() : false; },
      home: function () { if (inter) goHome(); },
      hit: function (x, y) { return inter ? hitAt(x, y) : null; },
      act: function () {
        return { yaw: act.yaw, pitch: act.pitch, v: act.v, drag: act.drag && act.moved, spinning: !!act.spin, returning: !!act.back, hover: act.hover,
          orb: act.orbP >= 0, light: act.lightP >= 0, used: act.used, spins: act.spins, pulses: act.pulses, idle: act.idleAt > 0, lost: lost,
          rotY: poseGroup.rotation.y, rotX: poseGroup.rotation.x, dotY: dot.position.y, glow: glowLight.intensity, ratio: renderer.getPixelRatio(),
          tris: renderer.info.render.triangles, calls: renderer.info.render.calls, frames: renderer.info.render.frame };
      },
      destroy: function () {
        // Nothing may draw or answer after this: the frame loop stops, the canvas's context events are let go and
        // the GPU context itself is released (not left for the browser to collect).
        dead = true; gated = true;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        canvas.removeEventListener('webglcontextlost', onCtxLost);
        canvas.removeEventListener('webglcontextrestored', onCtxBack);
        listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          var m = o.material; (m ? (m.length ? m : [m]) : []).forEach(function (x) { for (var q in x) { if (x[q] && x[q].isTexture) x[q].dispose(); } x.dispose(); });
        });
        if (scene.environment) scene.environment.dispose();
        io.disconnect();
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        renderer.dispose();
        try { renderer.forceContextLoss(); } catch (e) {}
      }
    };
  }

  window.ArqEmblem = { mount: mount, prepare: prepare, introPoseAt: introPoseAt, REST: REST, INTRO_END: INTRO_END, HOP: HOP, SPIN: SPIN, FRAMES: FRAMES };
})();
