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

  function mount(container, options) {
    options = options || {};
    var THREE = window.THREE;
    if (!THREE || !container) return null;
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; // hex colours are sRGB

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'emblem-canvas';
    var opaque = !!options.bg;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: !opaque, premultipliedAlpha: true,
        powerPreference: 'high-performance', preserveDrawingBuffer: !!options.still });
    } catch (e) { return null; }
    if (!renderer || !renderer.getContext()) return null;

    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var maxDpr = options.maxDpr || (coarse ? 1.5 : 1.75);   // capped harder on touch devices
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    if (opaque) renderer.setClearColor(new THREE.Color(options.bg), 1); else renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    var scene = new THREE.Scene();
    scene.environment = studioEnvironment(THREE, renderer);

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
    var S = 0.05; // 96-unit logo grid → world units
    var brushed = brushedTexture(THREE);
    var face = new THREE.MeshPhysicalMaterial({   // front and back faces: bright brushed silver
      color: 0xe9ecf2, metalness: 1, roughness: 0.26, roughnessMap: brushed,
      bumpMap: brushed, bumpScale: 0.002, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 1.2
    });
    var wall = new THREE.MeshPhysicalMaterial({   // sides and bevels: darker silver; bevels catch the softbox
      color: 0x9da3ae, metalness: 1, roughness: 0.3, clearcoat: 0.2, clearcoatRoughness: 0.3, envMapIntensity: 1.05
    });
    var extrude = { depth: 14, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 1.2, bevelOffset: -1.2, bevelSegments: 8, curveSegments: 72 };

    var scrollGroup = new THREE.Group(), pointerGroup = new THREE.Group(), poseGroup = new THREE.Group();
    scrollGroup.add(pointerGroup); pointerGroup.add(poseGroup); scene.add(scrollGroup);

    function upright(side) {
      var geo = new THREE.ExtrudeGeometry(arcShape(THREE, side), extrude);
      geo.translate(0, 0, -7);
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
    var dot = new THREE.Mesh(new THREE.SphereGeometry(8 * S, 64, 48), dotMat);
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
    var slow = 0, ratio = renderer.getPixelRatio();
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 }, scr = { v: 0, tv: 0 };
    var orbit = !!options.orbit, enabled = true, orb = { yaw: 0, pitch: 0, v: 0, drag: false, touched: false, lx: 0, ly: 0, lt: 0 };
    var FRAME_MS = coarse ? 1000 / 30 : 1000 / 60;   // the sweep is slow; touch devices render at 30 fps

    function animating() { return !reduced && !isPaused(); }
    function frameTick(now) {
      raf = 0;
      if (lost || !visible || !onscreen || !enabled) return;
      if (last && now - last < FRAME_MS - 2) { request(); return; }
      var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      // A struggling GPU gets fewer pixels rather than a stuttering page.
      if (last && now - last > 48) { if (++slow > 24 && ratio > 0.75) { ratio = Math.max(0.75, ratio - 0.25); renderer.setPixelRatio(ratio); resize(); slow = 0; } }
      else if (slow > 0) slow--;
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
      setPose(p);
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
        pointerGroup.rotation.y = ptr.x * 0.07;   // ±4°
        pointerGroup.rotation.x = ptr.y * 0.045;  // ±2.6°
      }
      scr.v += (scr.tv - scr.v) * (1 - Math.exp(-dt * 7));
      scrollGroup.rotation.y = -scr.v * 0.35;
      scrollGroup.position.y = scr.v * 0.4;
      renderer.render(scene, camera);
      if (firstFrame) { firstFrame = false; if (options.onFirstFrame) options.onFirstFrame(); }
      var settled = !animating() && pulse < 0 &&
        Math.abs(ptr.tx - ptr.x) < 0.0015 && Math.abs(ptr.ty - ptr.y) < 0.0015 && Math.abs(scr.tv - scr.v) < 0.0015 && !orb.drag && orb.v === 0;
      if (!settled) request(); else last = 0;
    }
    function request() { if (!raf && !lost) raf = requestAnimationFrame(frameTick); }
    function clampUnit(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }
    function onPointer(e) {
      if (isPaused()) return;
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
    function onResize() { resize(); request(); }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (options.onLost) options.onLost(); });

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
    request();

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
      destroy: function () {
        io.disconnect();
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        renderer.dispose();
      }
    };
  }

  window.ArqEmblem = { mount: mount, introPoseAt: introPoseAt, REST: REST, INTRO_END: INTRO_END, HOP: HOP, SPIN: SPIN, FRAMES: FRAMES };
})();
