/* Civic Day London — three.js hero
   "Unity ribbon": one continuous cloth, Sierra Leone stripes
   dissolving into the Union Jack, flowing behind the title. */
(function () {
  const canvas = document.getElementById('hero-gl');
  if (!canvas || !window.THREE) return;

  const state = { motion: 'full', ribbon: true, amp: 1 };

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 50);
  camera.position.set(0, 0, 6);

  scene.add(new THREE.AmbientLight(0xbfd4ff, 1.05));
  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-2, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x45d0e8, 0.5);
  rim.position.set(3, -2, 2);
  scene.add(rim);

  /* ---------- blended flag texture (SL -> UK) ---------- */
  function ribbonTexture() {
    const W = 2048, H = 320;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');

    /* Sierra Leone stripes across the full band */
    x.fillStyle = '#1EB53A'; x.fillRect(0, 0, W, H / 3);
    x.fillStyle = '#F4F8FF'; x.fillRect(0, H / 3, W, H / 3);
    x.fillStyle = '#0072C6'; x.fillRect(0, (H / 3) * 2, W, H / 3);

    /* Union Jack on a temp canvas, alpha-masked into the right side */
    const t = document.createElement('canvas');
    t.width = W; t.height = H;
    const g = t.getContext('2d');
    const ux = W * 0.30, uw = W - ux;
    g.save();
    g.beginPath(); g.rect(ux, 0, uw, H); g.clip();
    g.fillStyle = '#012169'; g.fillRect(ux, 0, uw, H);
    g.strokeStyle = '#F4F8FF'; g.lineWidth = H * 0.22;
    g.beginPath(); g.moveTo(ux, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(ux, H); g.stroke();
    g.strokeStyle = '#C8102E'; g.lineWidth = H * 0.075;
    g.beginPath(); g.moveTo(ux, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(ux, H); g.stroke();
    g.fillStyle = '#F4F8FF';
    g.fillRect(ux + uw / 2 - H * 0.17, 0, H * 0.34, H);
    g.fillRect(ux, H / 2 - H * 0.17, uw, H * 0.34);
    g.fillStyle = '#C8102E';
    g.fillRect(ux + uw / 2 - H * 0.1, 0, H * 0.2, H);
    g.fillRect(ux, H / 2 - H * 0.1, uw, H * 0.2);
    g.restore();

    /* dissolve mask: transparent until ~38%, solid by ~62% */
    g.globalCompositeOperation = 'destination-in';
    const grad = g.createLinearGradient(W * 0.36, 0, W * 0.62, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    x.drawImage(t, 0, 0);

    /* soft top/bottom edge fade so the cloth reads as light fabric */
    const edge = x.createLinearGradient(0, 0, 0, H);
    edge.addColorStop(0, 'rgba(7,13,36,0.32)');
    edge.addColorStop(0.18, 'rgba(7,13,36,0)');
    edge.addColorStop(0.82, 'rgba(7,13,36,0)');
    edge.addColorStop(1, 'rgba(7,13,36,0.32)');
    x.fillStyle = edge;
    x.fillRect(0, 0, W, H);

    /* satin sheen: soft diagonal highlight bands for a fabric feel */
    x.globalCompositeOperation = 'soft-light';
    const sheen = x.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0.0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    sheen.addColorStop(0.58, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(1.0, 'rgba(255,255,255,0)');
    x.fillStyle = sheen;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 16;
    return tex;
  }

  /* ---------- ribbon mesh ---------- */
  const RIB_W = 16, RIB_H = 2.1, SEG_X = 280, SEG_Y = 24;
  const ribGeo = new THREE.PlaneGeometry(RIB_W, RIB_H, SEG_X, SEG_Y);
  const ribMat = new THREE.MeshStandardMaterial({
    map: ribbonTexture(), side: THREE.DoubleSide,
    roughness: 0.66, metalness: 0.08,
    transparent: true, opacity: 0.93
  });
  const ribbon = new THREE.Mesh(ribGeo, ribMat);
  ribbon.userData.base = ribGeo.attributes.position.array.slice();
  ribbon.position.set(0, 1.3, -2.4);
  ribbon.rotation.z = -0.06;

  /* echo streamer: a thin luminous thread shadowing the ribbon's path */
  const echoGeo = new THREE.PlaneGeometry(RIB_W, 0.05, SEG_X, 1);
  const echoMat = new THREE.MeshBasicMaterial({
    color: 0x8ce6a8, transparent: true, opacity: 0.32,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  const echo = new THREE.Mesh(echoGeo, echoMat);
  echo.userData.base = echoGeo.attributes.position.array.slice();
  echo.position.set(0, 0.78, -2.6);
  echo.rotation.z = -0.07;

  const group = new THREE.Group();
  group.add(ribbon);
  group.add(echo);
  scene.add(group);

  /* ---------- particles ---------- */
  const COUNT = 300;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const speed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 2] = -Math.random() * 4;
    speed[i] = 0.05 + Math.random() * 0.22;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x9fe8b6, size: 0.045, sizeAttenuation: true,
    transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ---------- ribbon path animation ---------- */
  /* Flag-in-wind: the cloth is gripped at the left (mast) and flutters more
     toward the free right edge. Travelling waves run left -> right, with
     billowing depth folds and ruffled top/bottom edges. */
  function flow(mesh, t, phase, zScale) {
    const attr = mesh.geometry.attributes.position;
    const base = mesh.userData.base;
    const a = state.amp;
    for (let i = 0; i < attr.count; i++) {
      const bx = base[i * 3], by = base[i * 3 + 1];
      const u = (bx + RIB_W / 2) / RIB_W;        // 0 mast -> 1 free edge
      const v = by / RIB_H;                       // -0.5 .. 0.5 vertical
      const grip = u * u;                         // flutter grows toward free edge

      const w1 = Math.sin(u * 6.2 - t * 2.0 + phase);
      const w2 = Math.sin(u * 11.0 - t * 3.2 + phase + v * 2.2);
      const w3 = Math.sin(u * 3.0 - t * 1.15 + phase);

      // vertical lift: slow banner arc + finer flutter, anchored at the mast
      const lift = (w3 * 0.34 + w1 * 0.18) * a * (0.16 + grip);
      // depth billow (z): cloth bellies out, strongest at the free edge
      const fold = (w1 * 0.46 + w2 * 0.2) * a * (0.12 + grip) * zScale;
      // ruffled top & bottom edges
      const edge = Math.sin(v * 6.0 + t * 1.7 + u * 4.0) * 0.06 * a * grip;

      attr.array[i * 3 + 1] = by + lift + edge;
      attr.array[i * 3 + 2] = fold;
    }
    attr.needsUpdate = true;
    if (mesh === ribbon) mesh.geometry.computeVertexNormals();
  }

  /* ---------- pointer parallax ---------- */
  let mx = 0, my = 0;
  window.addEventListener('pointermove', function (e) {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- sizing ---------- */
  const hero = document.getElementById('hero');
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- tweaks + reduced motion ---------- */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function applyTweaks(d) {
    state.motion = prefersReduced ? 'calm' : (d.motion || 'full');
    state.amp = state.motion === 'full' ? 1 : 0.45;
    state.ribbon = d.flags !== false;
    ribbon.visible = echo.visible = state.ribbon;
    pMat.opacity = state.motion === 'full' ? 0.5 : 0.28;
    if (d.accent) {
      pMat.color = new THREE.Color(d.accent);
      echoMat.color = new THREE.Color(d.accent);
    }
  }
  window.addEventListener('civic-tweaks', function (e) { applyTweaks(e.detail || {}); });
  applyTweaks({});

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    if (state.ribbon) {
      flow(ribbon, t, 0, 1);
      flow(echo, t, 1.35, 0.7);
    }
    const drift = state.motion === 'full' ? 1 : 0.35;
    const arr = pGeo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      arr[i * 3 + 1] += speed[i] * 0.016 * drift;
      if (arr[i * 3 + 1] > 4.8) arr[i * 3 + 1] = -4.8;
    }
    pGeo.attributes.position.needsUpdate = true;
    group.rotation.y += ((mx * 0.06) - group.rotation.y) * 0.04;
    group.rotation.x += ((-my * 0.03) - group.rotation.x) * 0.04;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();
