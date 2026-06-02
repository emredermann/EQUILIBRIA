/* ══════════════════════════════════════════════════
   EQUILIBRIA — Preview Section (3D Configurator)
   4 Products: Basic Reformer, Tower Reformer,
               Combo Cadillac, Long Foot Cadillac
   window.PreviewSection { mount, destroy }
══════════════════════════════════════════════════ */
window.PreviewSection = (function () {
  'use strict';

  /* ── State ── */
  var _renderer = null, _scene = null, _camera = null;
  var _clock = null, _rafId = null, _controls = null;
  var _materials = null, _modelGroup = null;
  var _resizeHandler = null;
  var _currentProduct = 'basic';

  /* ── Selection state ── */
  var _sel = {
    leather: { label: 'Cashmere White',   color: '#F9F9F6', rough: 0.62 },
    wood:    { label: 'Walnut',            color: '#3D2210', rough: 0.72 },
    metal:   { label: 'Champagne Gold',    color: '#D4AF37', metal: 0.92, rough: 0.18 },
    spring:  { label: 'Medium' },
    rope:    { label: 'Cream',             color: '#DDD0B8' }
  };

  /* ── Product camera configs ── */
  var CAM = {
    basic:    { radius: 7.8,  phi: 1.06, theta: 0.72, ty: 0.65 },
    tower:    { radius: 9.5,  phi: 1.00, theta: 0.80, ty: 0.95 },
    combo:    { radius: 11.5, phi: 0.98, theta: 0.72, ty: 1.15 },
    longfoot: { radius: 12.0, phi: 1.02, theta: 0.78, ty: 0.90 },
  };

  /* ══════════════════════════
     SIMPLE ORBIT CONTROLS
  ══════════════════════════ */
  function OrbitControls(cam, el, ty) {
    this.cam    = cam;
    this.el     = el;
    this.target = new THREE.Vector3(0, ty || 0.65, 0);
    this._r     = 7.8; this._phi = 1.06; this._th = 0.72;
    this._auto  = true; this._dn = false; this._prev = { x:0, y:0 };
    this._rTid  = null;

    this._md = this._onMD.bind(this);
    this._mm = this._onMM.bind(this);
    this._mu = this._onMU.bind(this);
    this._td = this._onTD.bind(this);
    this._tm = this._onTM.bind(this);

    el.addEventListener('mousedown', this._md);
    window.addEventListener('mousemove', this._mm);
    window.addEventListener('mouseup',   this._mu);
    el.addEventListener('touchstart', this._td, { passive: true });
    el.addEventListener('touchmove',  this._tm, { passive: true });
    el.addEventListener('touchend',   this._mu);
    this._apply();
  }
  OrbitControls.prototype._apply = function () {
    var s = Math.sin(this._phi), c = Math.cos(this._phi);
    var x = this._r * s * Math.sin(this._th);
    var y = this._r * c;
    var z = this._r * s * Math.cos(this._th);
    this.cam.position.set(this.target.x + x, this.target.y + y, this.target.z + z);
    this.cam.lookAt(this.target);
  };
  OrbitControls.prototype._drag = function (dx, dy) {
    this._th  -= dx * 0.009;
    this._phi  = Math.max(0.28, Math.min(1.32, this._phi + dy * 0.007));
    this._apply();
  };
  OrbitControls.prototype._onMD = function (e) {
    this._dn = true; this._auto = false;
    this._prev = { x: e.clientX, y: e.clientY };
    clearTimeout(this._rTid);
  };
  OrbitControls.prototype._onMM = function (e) {
    if (!this._dn) return;
    this._drag(e.clientX - this._prev.x, e.clientY - this._prev.y);
    this._prev = { x: e.clientX, y: e.clientY };
  };
  OrbitControls.prototype._onMU = function () {
    if (!this._dn) return;
    this._dn = false;
    var self = this;
    this._rTid = setTimeout(function () { self._auto = true; }, 2200);
  };
  OrbitControls.prototype._onTD = function (e) {
    if (e.touches.length !== 1) return;
    this._dn = true; this._auto = false;
    this._prev = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    clearTimeout(this._rTid);
  };
  OrbitControls.prototype._onTM = function (e) {
    if (!this._dn || e.touches.length !== 1) return;
    this._drag(e.touches[0].clientX - this._prev.x, e.touches[0].clientY - this._prev.y);
    this._prev = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  OrbitControls.prototype.update = function (dt) {
    if (this._auto && !this._dn) { this._th += 0.16 * dt; this._apply(); }
  };
  OrbitControls.prototype.setCam = function (cfg) {
    this._r = cfg.radius; this._phi = cfg.phi; this._th = cfg.theta;
    this.target.y = cfg.ty;
    this._apply();
  };
  OrbitControls.prototype.dispose = function () {
    this.el.removeEventListener('mousedown', this._md);
    window.removeEventListener('mousemove', this._mm);
    window.removeEventListener('mouseup',   this._mu);
    this.el.removeEventListener('touchstart', this._td);
    this.el.removeEventListener('touchmove',  this._tm);
    this.el.removeEventListener('touchend',   this._mu);
    clearTimeout(this._rTid);
  };

  /* ══════════════════════════
     SCENE SETUP
  ══════════════════════════ */
  var _sceneMats = [];

  function initScene(wrap) {
    var W = wrap.clientWidth  || 800;
    var H = wrap.clientHeight || 600;

    _renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    _renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    _renderer.setSize(W, H);
    _renderer.shadowMap.enabled = true;
    _renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    _renderer.physicallyCorrectLights = true;
    _renderer.toneMapping        = THREE.ACESFilmicToneMapping;
    _renderer.toneMappingExposure = 1.18;
    _renderer.outputEncoding     = THREE.sRGBEncoding;
    wrap.appendChild(_renderer.domElement);

    _scene = new THREE.Scene();
    _scene.background = new THREE.Color(0xF0EBE2);
    _scene.fog = new THREE.FogExp2(0xF0EBE2, 0.016);

    _camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 80);
    _clock  = new THREE.Clock();

    /* Sun-drenched wellness studio lighting */
    var ambient = new THREE.AmbientLight(0xFFFBF5, 0.90);
    _scene.add(ambient);

    var sun = new THREE.DirectionalLight(0xFFF9EC, 2.0);
    sun.position.set(-6, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.width  = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near  = 0.5;
    sun.shadow.camera.far   = 30;
    sun.shadow.camera.left  = -10;
    sun.shadow.camera.right =  10;
    sun.shadow.camera.top   =  10;
    sun.shadow.camera.bottom = -10;
    sun.shadow.bias   = -0.0004;
    sun.shadow.radius = 3;
    _scene.add(sun);

    var fill = new THREE.DirectionalLight(0xEFF6FF, 0.75);
    fill.position.set(7, 4, 3);
    _scene.add(fill);

    var back = new THREE.DirectionalLight(0xFFF4E8, 0.30);
    back.position.set(0, 5, -8);
    _scene.add(back);

    var top2 = new THREE.DirectionalLight(0xFFFFFF, 0.28);
    top2.position.set(0, 14, 0);
    _scene.add(top2);

    /* Static ground + wall */
    var gMat = new THREE.MeshStandardMaterial({ color: 0xEDE5D8, roughness: 0.90, metalness: 0.0 });
    var wMat = new THREE.MeshStandardMaterial({ color: 0xF4EEE5, roughness: 0.96, metalness: 0.0 });
    var sMat = new THREE.MeshStandardMaterial({ color: 0xE5DDD0, roughness: 0.98, metalness: 0.0 });
    _sceneMats.push(gMat, wMat, sMat);

    var gnd = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), gMat);
    gnd.rotation.x = -Math.PI * 0.5; gnd.position.y = 0;
    gnd.receiveShadow = true; _scene.add(gnd);

    var wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), wMat);
    wall.position.set(0, 7, -7); wall.receiveShadow = true; _scene.add(wall);

    var stripe = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.2), sMat);
    stripe.rotation.x = -Math.PI * 0.5; stripe.position.set(0, 0.001, 0);
    stripe.receiveShadow = true; _scene.add(stripe);

    /* Resize handler */
    _resizeHandler = function () {
      var nW = wrap.clientWidth, nH = wrap.clientHeight;
      if (nW < 1 || nH < 1) return;
      _renderer.setSize(nW, nH);
      _camera.aspect = nW / nH;
      _camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', _resizeHandler);

    /* Controls */
    _controls = new OrbitControls(_camera, wrap, CAM.basic.ty);
    _controls.setCam(CAM.basic);

    /* Build initial model */
    switchProduct('basic');

    /* Animation loop */
    animate();
  }

  /* ══════════════════════════
     MATERIAL FACTORY
  ══════════════════════════ */
  function makeMats() {
    return {
      wood:    new THREE.MeshStandardMaterial({ color: new THREE.Color(_sel.wood.color),    roughness: _sel.wood.rough,    metalness: 0.02 }),
      leather: new THREE.MeshStandardMaterial({ color: new THREE.Color(_sel.leather.color), roughness: _sel.leather.rough, metalness: 0.00 }),
      gold:    new THREE.MeshStandardMaterial({ color: new THREE.Color(_sel.metal.color),   roughness: _sel.metal.rough,   metalness: _sel.metal.metal }),
      chrome:  new THREE.MeshStandardMaterial({ color: new THREE.Color(0xC8C0B0),           roughness: 0.12, metalness: 0.94 }),
      rope:    new THREE.MeshStandardMaterial({ color: new THREE.Color(_sel.rope.color),    roughness: 0.94, metalness: 0.00 }),
    };
  }

  /* ══════════════════════════
     GEOMETRY HELPERS
  ══════════════════════════ */
  function box(g, w, h, d, mat, px, py, pz, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  }
  function cyl(g, rt, rb, h, seg, mat, px, py, pz, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), mat);
    m.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true; g.add(m); return m;
  }
  function tor(g, r, tube, s1, s2, mat, px, py, pz, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, s1 || 8, s2 || 24), mat);
    m.position.set(px || 0, py || 0, pz || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    m.castShadow = true; g.add(m); return m;
  }

  /* ══════════════════════════
     SHARED REFORMER CORE
  ══════════════════════════ */
  function addCore(g, mats, L, W, ft, lh) {
    var fy  = lh + ft * 0.5;
    var lw  = ft * 0.88;

    /* Frame rails */
    box(g, L, ft, ft, mats.wood, 0, fy, -(W*0.5 - ft*0.5));
    box(g, L, ft, ft, mats.wood, 0, fy,  (W*0.5 - ft*0.5));

    /* End + mid cross-members */
    [-(L*0.5 - ft*0.5), (L*0.5 - ft*0.5), -0.85, 1.10, 2.10].forEach(function (x) {
      box(g, ft, ft, W, mats.wood, x, fy, 0);
    });

    /* Legs */
    [
      [-(L*0.5-ft), lh*0.5, -(W*0.5-ft)],
      [-(L*0.5-ft), lh*0.5,  (W*0.5-ft)],
      [ (L*0.5-ft), lh*0.5, -(W*0.5-ft)],
      [ (L*0.5-ft), lh*0.5,  (W*0.5-ft)],
    ].forEach(function (p) { box(g, lw, lh, lw, mats.wood, p[0], p[1], p[2]); });

    /* Chrome inner rails */
    var irY = fy + ft*0.5 + 0.016;
    var irZ = W*0.5 - ft - 0.09;
    box(g, L-0.22, 0.025, 0.025, mats.chrome, 0, irY, -irZ);
    box(g, L-0.22, 0.025, 0.025, mats.chrome, 0, irY,  irZ);

    /* Carriage */
    var cX  = -0.42, cL = 1.52, cW = W - 0.24;
    var cBY = irY + 0.015;
    box(g, cL, 0.055, cW,       mats.wood,    cX, cBY+0.028, 0);
    box(g, cL-0.05, 0.10, cW-0.05, mats.leather, cX, cBY+0.105, 0);

    var srX = cX - cL*0.5 + 0.13;
    var srY = cBY + 0.06 + 0.09;
    box(g, 0.11, 0.19, 0.27, mats.leather, srX, srY, -(cW*0.5-0.175));
    box(g, 0.11, 0.19, 0.27, mats.leather, srX, srY,  (cW*0.5-0.175));
    box(g, 0.38, 0.065, cW-0.10, mats.leather, cX+cL*0.5-0.22, cBY+0.145, 0, 0.18, 0, 0);

    box(g, cL, 0.06, 0.025, mats.wood, cX, cBY+0.085, -(cW*0.5+0.012));
    box(g, cL, 0.06, 0.025, mats.wood, cX, cBY+0.085,  (cW*0.5+0.012));

    /* Footbar */
    var fbX = L*0.5 - 1.24;
    var fbY = fy + ft + 0.20;
    cyl(g, 0.032, 0.032, W-0.16, 16, mats.gold, fbX, fbY, 0, Math.PI*0.5);
    cyl(g, 0.026, 0.026, 0.20,   8,  mats.wood, fbX, fbY-0.10, -(W*0.5-0.19));
    cyl(g, 0.026, 0.026, 0.20,   8,  mats.wood, fbX, fbY-0.10,  (W*0.5-0.19));

    /* Springs (5) */
    var spStartX = cX + cL*0.5;
    var spEndX   = fbX - 0.04;
    var spLen    = spEndX - spStartX;
    var spY      = cBY + 0.04;
    [-0.28,-0.14,0,0.14,0.28].forEach(function (z) {
      cyl(g, 0.010, 0.010, spLen, 6, mats.gold, spStartX+spLen*0.5, spY, z, 0, 0, Math.PI*0.5);
    });

    /* Risers + top bar + pulleys */
    var rX  = -(L*0.5 - ft - 0.02);
    var rH  = 1.02;
    var rY  = fy + ft*0.5 + rH*0.5;
    var rZ1 = -(W*0.5 - ft - 0.09);
    var rZ2 =  (W*0.5 - ft - 0.09);

    box(g, 0.062, rH, 0.062, mats.wood, rX, rY, rZ1);
    box(g, 0.062, rH, 0.062, mats.wood, rX, rY, rZ2);

    var topY = fy + ft + rH + 0.028;
    box(g, 0.052, 0.052, W-0.10, mats.wood, rX, topY, 0);

    var plY = topY + 0.066;
    tor(g, 0.068, 0.019, 8, 24, mats.gold, rX, plY, rZ1, 0, Math.PI*0.5);
    tor(g, 0.068, 0.019, 8, 24, mats.gold, rX, plY, rZ2, 0, Math.PI*0.5);
    cyl(g, 0.012, 0.012, 0.10, 8, mats.gold, rX, plY, rZ1, Math.PI*0.5);
    cyl(g, 0.012, 0.012, 0.10, 8, mats.gold, rX, plY, rZ2, Math.PI*0.5);

    /* Ropes */
    [rZ1, rZ2].forEach(function (z) {
      cyl(g, 0.007, 0.007, 0.30, 5, mats.rope, rX+0.04, plY-0.16, z);
      cyl(g, 0.007, 0.007, 0.52, 5, mats.rope, rX+0.31, plY-0.44, z, 0, 0, -0.45);
    });

    /* Hooks */
    [rZ1, rZ2].forEach(function (z) {
      tor(g, 0.022, 0.008, 6, 12, mats.gold, srX, srY+0.13, z, Math.PI*0.5);
    });

    return { fy: fy, irY: irY, rX: rX, rZ1: rZ1, rZ2: rZ2, topY: topY, plY: plY, fbX: fbX, fbY: fbY, srX: srX, srY: srY };
  }

  /* ══════════════════════════
     PRODUCT 1: BASIC REFORMER
  ══════════════════════════ */
  function buildBasic() {
    var g = new THREE.Group();
    var mats = makeMats();
    var L = 4.8, W = 1.18, ft = 0.072, lh = 0.64;
    addCore(g, mats, L, W, ft, lh);
    return { group: g, mats: mats };
  }

  /* ══════════════════════════
     PRODUCT 2: TOWER REFORMER
  ══════════════════════════ */
  function buildTower() {
    var g = new THREE.Group();
    var mats = makeMats();
    var L = 4.8, W = 1.18, ft = 0.072, lh = 0.64;
    var refs = addCore(g, mats, L, W, ft, lh);
    var fy = refs.fy;
    var rZ1 = refs.rZ1, rZ2 = refs.rZ2;

    /* Tower at FOOT end (positive X) */
    var tX  = L*0.5 - ft;
    var tH  = 2.52;
    var tBY = fy + ft*0.5;

    box(g, 0.068, tH, 0.068, mats.wood, tX, tBY + tH*0.5, rZ1);
    box(g, 0.068, tH, 0.068, mats.wood, tX, tBY + tH*0.5, rZ2);

    /* Top connecting bar */
    var tTopY = tBY + tH + 0.034;
    box(g, 0.055, 0.055, W-0.10, mats.wood, tX, tTopY, 0);

    /* Push-through bars at 3 heights */
    [0.65, 1.22, 1.78].forEach(function (h) {
      cyl(g, 0.022, 0.022, W-0.12, 12, mats.gold, tX, tBY+h, 0, Math.PI*0.5);
    });

    /* Arm spring rings (2 per side) */
    [0.90, 1.50].forEach(function (h) {
      [rZ1, rZ2].forEach(function (z) {
        tor(g, 0.032, 0.011, 7, 14, mats.gold, tX, tBY+h, z, Math.PI*0.5);
      });
    });

    /* Roll-down bar hanging from top */
    cyl(g, 0.018, 0.018, W-0.12, 12, mats.gold, tX, tTopY-0.28, 0, Math.PI*0.5);
    /* Cables from top bar to roll-down bar */
    [rZ1, rZ2].forEach(function (z) {
      cyl(g, 0.006, 0.006, 0.30, 4, mats.rope, tX, tTopY-0.14, z, 0, 0, 0);
    });

    /* Back support beam between risers and tower */
    box(g, L-0.12, ft, ft, mats.wood, 0, tBY+1.90, rZ1);
    box(g, L-0.12, ft, ft, mats.wood, 0, tBY+1.90, rZ2);

    return { group: g, mats: mats };
  }

  /* ════════════════════════════════
     PRODUCT 3: COMBO CADILLAC REFORMER
  ════════════════════════════════ */
  function buildCombo() {
    var g = new THREE.Group();
    var mats = makeMats();
    var L = 4.8, W = 1.18, ft = 0.072, lh = 0.64;
    var refs = addCore(g, mats, L, W, ft, lh);
    var fy = refs.fy;

    /* 4 corner posts of Cadillac frame */
    var pH  = 2.80;
    var pW  = 0.075;
    var pBY = fy + ft*0.5;
    var pX1 = -(L*0.5 + 0.04), pX2 = L*0.5 + 0.04;
    var pZ1 = -(W*0.5 + 0.04), pZ2 =  W*0.5 + 0.04;
    var pMidY = pBY + pH*0.5;

    box(g, pW, pH, pW, mats.wood, pX1, pMidY, pZ1);
    box(g, pW, pH, pW, mats.wood, pX1, pMidY, pZ2);
    box(g, pW, pH, pW, mats.wood, pX2, pMidY, pZ1);
    box(g, pW, pH, pW, mats.wood, pX2, pMidY, pZ2);

    /* Overhead rails (2 long side rails) */
    var oY = pBY + pH + pW*0.5;
    box(g, L+0.08+pW, pW, pW, mats.wood, 0, oY, pZ1);
    box(g, L+0.08+pW, pW, pW, mats.wood, 0, oY, pZ2);

    /* 3 overhead cross bars */
    [-L*0.35, 0, L*0.35].forEach(function (x) {
      box(g, pW, pW, W+0.08+pW*2, mats.wood, x, oY, 0);
    });

    /* 2 hanging exercise bars */
    [-L*0.15, L*0.18].forEach(function (x) {
      cyl(g, 0.022, 0.022, W+0.08, 14, mats.gold, x, oY-0.42, 0, Math.PI*0.5);
      /* Chains/ropes from overhead to bar */
      [pZ1+0.05, pZ2-0.05].forEach(function (z) {
        cyl(g, 0.006, 0.006, 0.42, 4, mats.rope, x, oY-0.21, z, 0, 0, 0);
      });
    });

    /* Trapeze bar in center */
    var trZ1 = pZ1 + 0.08, trZ2 = pZ2 - 0.08;
    cyl(g, 0.018, 0.018, Math.abs(trZ2-trZ1), 10, mats.gold, 0, oY-0.68, 0, Math.PI*0.5);
    [trZ1, trZ2].forEach(function (z) {
      cyl(g, 0.006, 0.006, 0.68, 4, mats.rope, 0, oY-0.34, z, 0, 0, 0);
    });

    /* Side spring rails */
    [pZ1, pZ2].forEach(function (z) {
      box(g, L+0.08, ft*0.8, ft*0.8, mats.gold, 0, pBY+0.85, z);
      box(g, L+0.08, ft*0.8, ft*0.8, mats.gold, 0, pBY+1.55, z);
    });

    return { group: g, mats: mats };
  }

  /* ════════════════════════════════════
     PRODUCT 4: LONG FOOT CADILLAC REFORMER
  ════════════════════════════════════ */
  function buildLongFoot() {
    var g = new THREE.Group();
    var mats = makeMats();
    var L = 6.0, W = 1.18, ft = 0.072, lh = 0.64;
    var refs = addCore(g, mats, L, W, ft, lh);
    var fy = refs.fy;

    /* Cadillac section at foot end */
    var cX  = L*0.5 + 0.05;
    var cH  = 2.80;
    var cBY = fy + ft*0.5;
    var cZ1 = -(W*0.5 + 0.04), cZ2 = W*0.5 + 0.04;
    var pW  = 0.075;

    /* 2 groups of tall posts at foot */
    [[cX, cX-1.5]].forEach(function (xs) {
      xs.forEach(function (x) {
        box(g, pW, cH, pW, mats.wood, x, cBY + cH*0.5, cZ1);
        box(g, pW, cH, pW, mats.wood, x, cBY + cH*0.5, cZ2);
      });
    });

    /* Top rails connecting foot Cadillac posts */
    var cfTopY = cBY + cH + pW*0.5;
    box(g, 1.5+pW, pW, pW, mats.wood, cX-0.75, cfTopY, cZ1);
    box(g, 1.5+pW, pW, pW, mats.wood, cX-0.75, cfTopY, cZ2);
    box(g, pW, pW, W+0.08+pW*2, mats.wood, cX,    cfTopY, 0);
    box(g, pW, pW, W+0.08+pW*2, mats.wood, cX-1.5, cfTopY, 0);

    /* Cadillac exercise bars */
    [0.55, 1.12, 1.68].forEach(function (h) {
      cyl(g, 0.020, 0.020, W-0.08, 12, mats.gold, cX, cBY+h, 0, Math.PI*0.5);
    });

    /* Extended table/mat surface at foot */
    box(g, 1.48, 0.045, W-0.22, mats.wood,    cX-0.75, cBY+0.025, 0);
    box(g, 1.44, 0.08,  W-0.26, mats.leather, cX-0.75, cBY+0.115, 0);

    /* Arm spring attachments */
    [0.75, 1.35].forEach(function (h) {
      [cZ1, cZ2].forEach(function (z) {
        tor(g, 0.030, 0.010, 6, 12, mats.gold, cX, cBY+h, z, Math.PI*0.5);
      });
    });

    /* Foot bar at the very end */
    cyl(g, 0.030, 0.030, W-0.12, 14, mats.gold, cX+0.75, cBY+0.22, 0, Math.PI*0.5);

    /* Hanging bar from top */
    cyl(g, 0.018, 0.018, W-0.10, 12, mats.gold, cX-0.75, cfTopY-0.44, 0, Math.PI*0.5);
    [cZ1+0.06, cZ2-0.06].forEach(function (z) {
      cyl(g, 0.006, 0.006, 0.44, 4, mats.rope, cX-0.75, cfTopY-0.22, z, 0, 0, 0);
    });

    return { group: g, mats: mats };
  }

  /* ══════════════════════════
     PRODUCT SWITCHER
  ══════════════════════════ */
  var BUILD = { basic: buildBasic, tower: buildTower, combo: buildCombo, longfoot: buildLongFoot };

  function switchProduct(id) {
    _currentProduct = id;

    /* Dispose old model */
    if (_modelGroup) {
      _modelGroup.traverse(function (obj) {
        if (obj.isMesh && obj.geometry) obj.geometry.dispose();
      });
      _scene.remove(_modelGroup);
      _modelGroup = null;
    }

    /* Dispose old materials */
    if (_materials) {
      Object.keys(_materials).forEach(function (k) {
        if (_materials[k] && _materials[k].dispose) _materials[k].dispose();
      });
      _materials = null;
    }

    /* Build new */
    var result = BUILD[id]();
    _modelGroup = result.group;
    _materials  = result.mats;
    _scene.add(_modelGroup);

    /* Adjust camera */
    if (_controls) _controls.setCam(CAM[id] || CAM.basic);

    /* Re-apply current selections */
    applyLeather(_sel.leather.color, _sel.leather.rough);
    applyWood(_sel.wood.color,       _sel.wood.rough);
    applyMetal(_sel.metal.color,     _sel.metal.metal, _sel.metal.rough);
    if (_materials.rope) _materials.rope.color.set(_sel.rope.color);
  }

  /* ══════════════════════════
     MATERIAL UPDATERS
  ══════════════════════════ */
  function applyLeather(c, r) {
    if (!_materials) return;
    _materials.leather.color.set(c);
    _materials.leather.roughness = r || 0.62;
    _materials.leather.needsUpdate = true;
  }
  function applyWood(c, r) {
    if (!_materials) return;
    _materials.wood.color.set(c);
    _materials.wood.roughness = r || 0.72;
    _materials.wood.needsUpdate = true;
  }
  function applyMetal(c, m, r) {
    if (!_materials) return;
    _materials.gold.color.set(c);
    _materials.gold.metalness = m || 0.92;
    _materials.gold.roughness = r || 0.18;
    _materials.gold.needsUpdate = true;
  }

  /* ══════════════════════════
     ANIMATION LOOP
  ══════════════════════════ */
  function animate() {
    _rafId = requestAnimationFrame(animate);
    if (_controls) _controls.update(_clock.getDelta());
    if (_renderer && _scene && _camera) _renderer.render(_scene, _camera);
  }

  /* ══════════════════════════
     CONTROLS HTML
  ══════════════════════════ */
  function getControlsHTML() {
    return `
<!-- Product Tabs -->
<div class="product-tabs" id="product-tabs">
  <button class="product-tab active" data-prod="basic">Basic<br>Reformer</button>
  <button class="product-tab" data-prod="tower">Tower<br>Reformer</button>
  <button class="product-tab" data-prod="combo">Combo<br>Cadillac</button>
  <button class="product-tab" data-prod="longfoot">Long Foot<br>Cadillac</button>
</div>

<!-- Config Header -->
<div class="prev-hdr">
  <h2 class="prev-hdr-ttl">Configurator</h2>
  <p class="prev-hdr-sub">Customize your design — the 3D model updates in real-time</p>
</div>

<!-- Accordion -->
<div class="acc-list">

  <!-- 01 Hardwood Frame -->
  <div class="acc-item" id="acc-1">
    <div class="acc-hdr">
      <div class="acc-hdr-l">
        <span class="acc-num">01</span>
        <span class="acc-lbl">Hardwood Frame</span>
      </div>
      <svg class="acc-arr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="acc-body">
      <div class="acc-inner">
        <div class="opt-list" id="wood-opts">
          <button class="opt-btn active" data-color="#3D2210" data-rough="0.72">
            <span class="opt-sw" style="background:#3D2210"></span>Walnut
          </button>
          <button class="opt-btn" data-color="#7A5C1E" data-rough="0.78">
            <span class="opt-sw" style="background:#7A5C1E"></span>Oak
          </button>
          <button class="opt-btn" data-color="#7B2D2D" data-rough="0.68">
            <span class="opt-sw" style="background:#7B2D2D"></span>Cherry
          </button>
          <button class="opt-btn" data-color="#C4A558" data-rough="0.75">
            <span class="opt-sw" style="background:#C4A558"></span>Maple
          </button>
          <button class="opt-btn" data-color="#1A1208" data-rough="0.65">
            <span class="opt-sw" style="background:#1A1208"></span>Ebony
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- 02 Artisanal Leather (open) -->
  <div class="acc-item open" id="acc-2">
    <div class="acc-hdr">
      <div class="acc-hdr-l">
        <span class="acc-num">02</span>
        <span class="acc-lbl">Artisanal Leather</span>
      </div>
      <svg class="acc-arr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="acc-body">
      <div class="acc-inner">
        <div class="swatch-row" id="leather-opts">
          <div class="sw-item active" data-color="#F9F9F6" data-rough="0.62" data-label="Cashmere White">
            <div class="sw-dot" style="background:#F9F9F6;box-shadow:0 2px 10px rgba(0,0,0,.18)"></div>
            <span class="sw-name">Cashmere White</span>
          </div>
          <div class="sw-item" data-color="#2C3531" data-rough="0.55" data-label="Charcoal Black">
            <div class="sw-dot" style="background:#2C3531"></div>
            <span class="sw-name">Charcoal Black</span>
          </div>
          <div class="sw-item" data-color="#C4956A" data-rough="0.60" data-label="Elegant Tan">
            <div class="sw-dot" style="background:#C4956A"></div>
            <span class="sw-name">Elegant Tan</span>
          </div>
          <div class="sw-item" data-color="#9CAF9A" data-rough="0.63" data-label="Sage Green">
            <div class="sw-dot" style="background:#9CAF9A"></div>
            <span class="sw-name">Sage Green</span>
          </div>
          <div class="sw-item" data-color="#D4A5A5" data-rough="0.60" data-label="Powder Pink">
            <div class="sw-dot" style="background:#D4A5A5"></div>
            <span class="sw-name">Powder Pink</span>
          </div>
          <div class="sw-item" data-color="#1B2A4A" data-rough="0.57" data-label="Navy Blue">
            <div class="sw-dot" style="background:#1B2A4A"></div>
            <span class="sw-name">Navy Blue</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 03 Resistance Springs -->
  <div class="acc-item" id="acc-3">
    <div class="acc-hdr">
      <div class="acc-hdr-l">
        <span class="acc-num">03</span>
        <span class="acc-lbl">Resistance Springs</span>
      </div>
      <svg class="acc-arr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="acc-body">
      <div class="acc-inner">
        <div class="resist-grid" id="spring-opts">
          <button class="resist-btn" data-label="Light">Light</button>
          <button class="resist-btn active" data-label="Medium">Medium</button>
          <button class="resist-btn" data-label="Heavy">Heavy</button>
          <button class="resist-btn" data-label="Extra Heavy">Extra Heavy</button>
        </div>
      </div>
    </div>
  </div>

  <!-- 04 Metal Accents -->
  <div class="acc-item" id="acc-4">
    <div class="acc-hdr">
      <div class="acc-hdr-l">
        <span class="acc-num">04</span>
        <span class="acc-lbl">Metal Accents</span>
      </div>
      <svg class="acc-arr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="acc-body">
      <div class="acc-inner">
        <div class="opt-list" id="metal-opts">
          <button class="opt-btn active" data-color="#D4AF37" data-metal="0.92" data-rough="0.18">
            <span class="opt-sw" style="background:#D4AF37"></span>Champagne Gold
          </button>
          <button class="opt-btn" data-color="#D0D0D0" data-metal="0.96" data-rough="0.10">
            <span class="opt-sw" style="background:#D0D0D0"></span>Polished Chrome
          </button>
          <button class="opt-btn" data-color="#1C1C1C" data-metal="0.55" data-rough="0.35">
            <span class="opt-sw" style="background:#1C1C1C"></span>Matte Black
          </button>
          <button class="opt-btn" data-color="#C4A0A0" data-metal="0.88" data-rough="0.22">
            <span class="opt-sw" style="background:#C4A0A0"></span>Rose Gold
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- 05 Rope & Weaving -->
  <div class="acc-item" id="acc-5">
    <div class="acc-hdr">
      <div class="acc-hdr-l">
        <span class="acc-num">05</span>
        <span class="acc-lbl">Rope &amp; Weaving</span>
      </div>
      <svg class="acc-arr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M4 7l5 5 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="acc-body">
      <div class="acc-inner">
        <div class="opt-list" id="rope-opts">
          <button class="opt-btn active" data-color="#DDD0B8">
            <span class="opt-sw" style="background:#DDD0B8"></span>Cream
          </button>
          <button class="opt-btn" data-color="#3A3A3A">
            <span class="opt-sw" style="background:#3A3A3A"></span>Anthracite
          </button>
          <button class="opt-btn" data-color="#4A7CA5">
            <span class="opt-sw" style="background:#4A7CA5"></span>Ocean Blue
          </button>
          <button class="opt-btn" data-color="#8B2635">
            <span class="opt-sw" style="background:#8B2635"></span>Burgundy
          </button>
        </div>
      </div>
    </div>
  </div>

</div><!-- /acc-list -->

<!-- Footer CTA -->
<div class="prev-footer">
  <div class="prev-summary">
    <span class="sum-tag" id="sum-wood">Walnut</span>
    <span class="sum-tag" id="sum-leather">Cashmere White</span>
    <span class="sum-tag" id="sum-metal">Champagne Gold</span>
    <span class="sum-tag" id="sum-spring">Medium Tension</span>
  </div>
  <button class="prev-cta-btn" id="prev-order-btn">
    INQUIRE &amp; SCHEDULE INSTALLATION
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <path d="M2 7H12M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  </button>
</div>`;
  }

  /* ══════════════════════════
     WIRE UI
  ══════════════════════════ */
  function wireUI() {
    /* Product tabs */
    document.querySelectorAll('.product-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.product-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        var prod = tab.dataset.prod;
        var cvs  = document.getElementById('three-wrap');
        if (cvs) cvs.style.opacity = '0.5';
        setTimeout(function () {
          switchProduct(prod);
          if (cvs) cvs.style.opacity = '1';
        }, 120);
      });
    });

    /* Accordion */
    document.querySelectorAll('.acc-hdr').forEach(function (hdr) {
      hdr.addEventListener('click', function () {
        var item   = hdr.closest('.acc-item');
        var isOpen = item.classList.contains('open');
        document.querySelectorAll('.acc-item').forEach(function (i) { i.classList.remove('open'); });
        if (!isOpen) item.classList.add('open');
      });
    });

    /* Leather swatches */
    document.querySelectorAll('#leather-opts .sw-item').forEach(function (sw) {
      sw.addEventListener('click', function () {
        document.querySelectorAll('#leather-opts .sw-item').forEach(function (s) { s.classList.remove('active'); });
        sw.classList.add('active');
        var c = sw.dataset.color, r = parseFloat(sw.dataset.rough) || 0.62;
        _sel.leather = { label: sw.dataset.label || sw.querySelector('.sw-name').textContent, color: c, rough: r };
        applyLeather(c, r);
        updateSummary();
      });
    });

    /* Wood options */
    document.querySelectorAll('#wood-opts .opt-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#wood-opts .opt-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var c = btn.dataset.color, r = parseFloat(btn.dataset.rough) || 0.72;
        _sel.wood = { label: btn.textContent.trim(), color: c, rough: r };
        applyWood(c, r);
        updateSummary();
      });
    });

    /* Metal options */
    document.querySelectorAll('#metal-opts .opt-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#metal-opts .opt-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var c = btn.dataset.color, m = parseFloat(btn.dataset.metal) || 0.92, r = parseFloat(btn.dataset.rough) || 0.18;
        _sel.metal = { label: btn.textContent.trim(), color: c, metal: m, rough: r };
        applyMetal(c, m, r);
        updateSummary();
      });
    });

    /* Spring options */
    document.querySelectorAll('#spring-opts .resist-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#spring-opts .resist-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        _sel.spring = { label: btn.dataset.label || btn.textContent.trim() };
        updateSummary();
      });
    });

    /* Rope options */
    document.querySelectorAll('#rope-opts .opt-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#rope-opts .opt-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var c = btn.dataset.color;
        _sel.rope = { label: btn.textContent.trim(), color: c };
        if (_materials) { _materials.rope.color.set(c); _materials.rope.needsUpdate = true; }
        updateSummary();
      });
    });

    /* CTA */
    var orderBtn = document.getElementById('prev-order-btn');
    if (orderBtn) orderBtn.addEventListener('click', openOrderModal);
  }

  function updateSummary() {
    var ws = document.getElementById('sum-wood');
    var ls = document.getElementById('sum-leather');
    var ms = document.getElementById('sum-metal');
    var ss = document.getElementById('sum-spring');
    if (ws) ws.textContent = _sel.wood.label;
    if (ls) ls.textContent = _sel.leather.label;
    if (ms) ms.textContent = _sel.metal.label;
    if (ss) ss.textContent = (_sel.spring.label || 'Medium') + ' Tension';
  }

  /* ══════════════════════════
     ORDER MODAL
  ══════════════════════════ */
  function openOrderModal() {
    var prodLabels = { basic:'Basic Reformer', tower:'Tower Reformer', combo:'Combo Cadillac', longfoot:'Long Foot Cadillac' };
    var html = `
<div class="modal-ey">Inquiry &amp; Installation</div>
<h2 class="modal-ttl">Request Your Custom<br>Pilates Reformer</h2>
<p class="modal-sub">Your configuration is summarized below. Leave your contact details, and our team will reach out to you within 24 hours.</p>

<div class="modal-sum">
  <div class="modal-sum-ttl">Selected Configuration</div>
  <div class="modal-sum-row"><span class="sum-k">Model</span><span class="sum-v">${prodLabels[_currentProduct] || 'Basic Reformer'}</span></div>
  <div class="modal-sum-row"><span class="sum-k">Hardwood Frame</span><span class="sum-v">${_sel.wood.label}</span></div>
  <div class="modal-sum-row"><span class="sum-k">Artisanal Leather</span><span class="sum-v">${_sel.leather.label}</span></div>
  <div class="modal-sum-row"><span class="sum-k">Metal Accents</span><span class="sum-v">${_sel.metal.label}</span></div>
  <div class="modal-sum-row"><span class="sum-k">Spring Tension</span><span class="sum-v">${_sel.spring.label || 'Medium'}</span></div>
  <div class="modal-sum-row"><span class="sum-k">Estimated Delivery</span><span class="sum-v">6–8 Weeks</span></div>
</div>

<div class="modal-form">
  <div class="form-row">
    <div class="form-group">
      <label class="form-label" for="mo-name">Full Name</label>
      <input class="form-input" id="mo-name" type="text" placeholder="Your Full Name">
    </div>
    <div class="form-group">
      <label class="form-label" for="mo-phone">Phone Number</label>
      <input class="form-input" id="mo-phone" type="tel" placeholder="Your Phone Number">
    </div>
  </div>
  <div class="form-group">
    <label class="form-label" for="mo-email">Email Address</label>
    <input class="form-input" id="mo-email" type="email" placeholder="you@example.com">
  </div>
  <button class="btn-gold modal-cta" id="modal-ok">
    <span>Confirm &amp; Send Inquiry</span>
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7H12M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
  </button>
</div>`;

    window.openModal(html);

    setTimeout(function () {
      var btn = document.getElementById('modal-ok');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var name  = (document.getElementById('mo-name')  || {}).value || '';
        var email = (document.getElementById('mo-email') || {}).value || '';
        if (!name.trim()) { window.showToast('Please enter your name.', 'error'); return; }
        if (!email.includes('@')) { window.showToast('Please enter a valid email.', 'error'); return; }
        btn.textContent = 'Sending...'; btn.disabled = true;
        setTimeout(function () {
          window.closeModal();
          window.showToast('✓ Inquiry received! We will contact you within 24 hours.', 'success');
          btn.textContent = 'Confirm & Send Inquiry'; btn.disabled = false;
        }, 1600);
      });
    }, 60);
  }

  /* ══════════════════════════
     MOUNT / DESTROY
  ══════════════════════════ */
  function mount(container) {
    container.innerHTML = `
<div class="preview-section">
  <div class="preview-left" id="three-wrap" style="transition:opacity .15s ease">
    <span class="cvs-label">Handcrafted Pilates Equipment</span>
    <span class="cvs-hint">
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style="opacity:.5">
        <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" stroke-width="1.2"/>
        <path d="M6.5 4v5M4 6.5h5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      </svg>
      Drag to Orbit
    </span>
  </div>
  <div class="preview-right" id="config-wrap"></div>
</div>`;

    var cw = document.getElementById('config-wrap');
    if (cw) cw.innerHTML = getControlsHTML();

    requestAnimationFrame(function () {
      var wrap = document.getElementById('three-wrap');
      if (wrap) initScene(wrap);
      wireUI();
      updateSummary();
    });
  }

  function destroy() {
    if (_rafId) { cancelAnimationFrame(_rafId); _rafId = null; }
    if (_controls) { _controls.dispose(); _controls = null; }
    if (_resizeHandler) { window.removeEventListener('resize', _resizeHandler); _resizeHandler = null; }

    if (_modelGroup) {
      _modelGroup.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
      if (_scene) _scene.remove(_modelGroup);
      _modelGroup = null;
    }
    if (_materials) {
      Object.keys(_materials).forEach(function (k) { if (_materials[k] && _materials[k].dispose) _materials[k].dispose(); });
      _materials = null;
    }
    _sceneMats.forEach(function (m) { if (m.dispose) m.dispose(); });
    _sceneMats = [];

    if (_renderer) {
      _renderer.dispose();
      if (_renderer.domElement && _renderer.domElement.parentNode) {
        _renderer.domElement.parentNode.removeChild(_renderer.domElement);
      }
      _renderer = null;
    }
    _scene = null; _camera = null; _clock = null;
  }

  return { mount: mount, destroy: destroy };
})();
