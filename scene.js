/* 3D: το ράφι-Π της αρχικής και το κομμάτι του υπολογιστή. Χωρίς WebGL η σελίδα δουλεύει κανονικά με εικόνες. */
const Steel = (() => {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const num = s => parseFloat(String(s).replace(',', '.').replace(/[^\d.]/g, ''));
  /* ---------- διατομές σε mm: [εξωτερικό, ...τρύπες] ---------- */
  const circ = (r, n = 56, x = 0, y = 0) => [...Array(n)].map((_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
  const rr = (w, h, r) => {
    const o = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([a, b, q]) => { for (let i = 0; i <= 5; i++) { const t = Math.PI / 2 * (q + i / 5); o.push([a * (w / 2 - r) + r * Math.cos(t), b * (h / 2 - r) + r * Math.sin(t)]); } });
    return o;
  };
  const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const beam = (h, b, t, f) => { const x = b / 2, y = h / 2, w = t / 2; return [[-x, -y], [x, -y], [x, -y + f], [w, -y + f], [w, y - f], [x, y - f], [x, y], [-x, y], [-x, y - f], [-w, y - f], [-w, -y + f], [-x, -y + f]]; };
  const chan = (h, b, t, f) => { const x = b / 2, y = h / 2; return [[-x, -y], [x, -y], [x, -y + f], [-x + t, -y + f], [-x + t, y - f], [x, y - f], [x, y], [-x, y]]; };
  const ell = (a, b, t) => [[-b / 2, -a / 2], [b / 2, -a / 2], [b / 2, -a / 2 + t], [-b / 2 + t, -a / 2 + t], [-b / 2 + t, a / 2], [-b / 2, a / 2]];
  const strip = (p, t) => {
    const a = [], b = [], n = p.length, U = (i, j) => { const x = p[j][0] - p[i][0], y = p[j][1] - p[i][1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    for (let i = 0; i < n; i++) {
      const v = i < n - 1 ? U(i, i + 1) : U(i - 1, i), u = i ? U(i - 1, i) : v; let kx = u[0] + v[0], ky = u[1] + v[1]; const l = Math.hypot(kx, ky) || 1; kx /= l; ky /= l;
      const d = t / 2 / Math.max(.35, kx * u[0] + ky * u[1]); a.push([p[i][0] - ky * d, p[i][1] + kx * d]); b.push([p[i][0] + ky * d, p[i][1] - kx * d]);
    }
    return [...b, ...a.reverse()];
  };
  const wave = (w, n, h, soft) => { const p = [], s = w / n; if (soft) { for (let i = 0; i <= n * 10; i++) p.push([-w / 2 + i * s / 10, h / 2 * Math.sin(i / 10 * 2 * Math.PI)]); return p; } for (let i = 0; i < n; i++) { const x = -w / 2 + i * s; p.push([x, -h / 2], [x + s * .3, -h / 2], [x + s * .42, h / 2], [x + s * .78, h / 2], [x + s * .9, -h / 2]); } p.push([w / 2, -h / 2]); return p; };

  /* κωδικός πίνακα + γραμμή + στήλη → σχήμα. Τα πάχη που δεν δίνει ο κατάλογος (δοκοί) είναι ενδεικτικά. */
  function profile(x, r, col) {
    const c = x.code, n = String(r.size).split(/x|×/).map(num), t = col == null ? 0 : num(x.columns[col]);
    if (c === 'PM-SK') return { loops: [circ(n[0] / 2), circ(n[0] / 2 - t)], w: n[0], h: n[0], dia: 1, tone: 'galv' };
    if (c === 'PO4-R') return { loops: [circ(n[0] / 2)], w: n[0], h: n[0], dia: 1 };
    if (c === 'PO4-S') return { loops: [rr(n[0], n[0], n[0] * .04)], w: n[0], h: n[0] };
    if (c === 'PO5') return { loops: [rect(n[0], t)], w: n[0], h: t };
    if (c === 'PO6') return { loops: [ell(n[0], n[0], t)], w: n[0], h: n[0] };
    if (c === 'PO7') return { loops: [ell(n[0], n[1], t)], w: n[1], h: n[0] };
    if (c === 'PO3') { const [a, b] = x.columns[col].split('x').map(num), T = Math.max(num(r.size) * 3, 7); return { loops: [rect(a, T)], w: a, h: T, len: b, sheet: 1, real: num(r.size), tone: 'galv' }; }
    if (r.h) { const h = r.h, b = r.b, U = c.includes('UPN'), H = c.includes('HE'); return { loops: [U ? chan(h, b, h * .045 + 2, h * .06 + 3) : beam(h, b, H ? h * .035 + 3 : h * .025 + 2, H ? h * .055 + 4 : h * .04 + 2)], w: b, h }; }
    if (c.startsWith('PO1')) { const [a, b] = n; return { loops: [rr(b, a, Math.min(a, b) * .09 + t * .6), rr(b - 2 * t, a - 2 * t, Math.min(a, b) * .05 + .4)], w: b, h: a, tone: c.startsWith('PO15') ? 'galv' : '' }; }
    if (c === 'TG-C') { const h = num(r.size.split('-')[0]), b = h * .42; return { loops: [strip([[b / 2, h / 2 - h * .13], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, -h / 2 + h * .13]], 4)], w: b, h, onlyH: 1, tone: 'galv' }; }
    if (c === 'TG-Z') { const h = num(r.size.split('-')[0]), b = h * .4; return { loops: [strip([[-b, h / 2 - h * .12], [-b, h / 2], [0, h / 2], [0, -h / 2], [b, -h / 2], [b, -h / 2 + h * .12]], 4)], w: b * 2, h, onlyH: 1, tone: 'galv' }; }
    if (c === 'ST-T') return { loops: [strip(wave(900, 5, 60), 8)], w: 900, h: 60, sheet: 1, nodim: 1, tone: /Χρωμ/i.test(r.size) ? 'paint' : 'galv', len: 1500 };
    if (c === 'ST-A') return { loops: [strip(wave(800, 9, 30, 1), 7)], w: 800, h: 30, sheet: 1, nodim: 1, tone: 'galv', len: 1500 };
    if (c === 'ST-K') return { loops: [strip(wave(1000, 5, 55, 1), 8)], w: 1000, h: 55, sheet: 1, nodim: 1, tone: 'paint', len: 500 + 3000 * num(r.size.split('·')[1]) / 6 };
    if (c === 'PAS') return { loops: [strip([[-26, 8], [-18, 8], [-18, -10], [-6, -10], [-6, 6], [6, 6], [6, -10], [18, -10], [18, 8], [26, 8]], 2.4)], w: 52, h: 18, nodim: 1, tone: 'galv' };
    return { loops: [rect(100, 100)], w: 100, h: 100 };
  }

  let T, M, tex;
  /* λεία πλαϊνά + κομμένο πρόσωπο· προς τα πίσω σκουραίνει, σαν μέσα σε ράφι */
  function geo(loops, L, fade = 0) {
    const pos = [], nor = [], uv = [], col = [], idx = []; let v = 0;
    loops.forEach((lp, li) => {
      let area = 0; lp.forEach((p, i) => { const q = lp[(i + 1) % lp.length]; area += p[0] * q[1] - q[0] * p[1]; });
      if ((area > 0) === (li > 0)) lp = lp.slice().reverse();
      const n = lp.length, N = lp.map((p, i) => { const q = lp[(i + 1) % n], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
      let per = 0;
      const mix = (a, b) => { if (a[0] * b[0] + a[1] * b[1] < .8) return b; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
      for (let i = 0; i < n; i++) {
        const p = lp[i], q = lp[(i + 1) % n], a = mix(N[(i + n - 1) % n], N[i]), b = mix(N[(i + 1) % n], N[i]), e = Math.hypot(q[0] - p[0], q[1] - p[1]);
        for (const [s, m, u] of [[p, a, per], [q, b, per + e]]) for (const z of [0, -L]) { pos.push(s[0], s[1], z); nor.push(m[0], m[1], 0); uv.push(u * .5, z * .16); const k = z ? 1 - fade : (li ? 1 - fade * .55 : 1); col.push(k, k, k); }
        idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 4; per += e;
      }
    });
    const side = idx.length, V = a => a.map(p => new T.Vector2(p[0], p[1])), all = loops.flat(), f = T.ShapeUtils.triangulateShape(V(loops[0]), loops.slice(1).map(V));
    for (const z of [0, -L]) { all.forEach(p => { pos.push(p[0], p[1], z); nor.push(0, 0, z ? -1 : 1); uv.push(p[0], p[1]); const k = z ? 1 - fade : 1; col.push(k, k, k); });
      f.forEach(([a, b, c]) => { const A = all[a], B = all[b], C_ = all[c], ccw = (B[0] - A[0]) * (C_[1] - A[1]) - (B[1] - A[1]) * (C_[0] - A[0]) > 0; (ccw !== !!z) ? idx.push(v + a, v + b, v + c) : idx.push(v + a, v + c, v + b); }); v += all.length; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    g.addGroup(0, side, 0); g.addGroup(side, idx.length - side, 1); return g;
  }
  const scaled = (p, k) => p.loops.map(l => l.map(q => [q[0] * k, q[1] * k]));

  function grain() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, 256, 256);
    let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) { const a = R(); g.fillStyle = `rgba(${a > .5 ? '255,255,255' : '40,40,40'},${.03 + R() * .09})`; g.fillRect(R() * 256, R() * 256 - 40, .6 + R() * 2.2, 30 + R() * 160); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function kit(canvas, back) {
    const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const env = new T.Scene(), P = (w, h, x, y, z, e, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(e), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    env.background = new T.Color(.1, .12, .15); P(8, 3, -4, 8, 3, 13); P(1.4, 10, 9, 2, 3, 9, 0xffeed8); P(6, 6, -9, 2, 1, 4.2, 0xd6e8ff); P(3, 5, -5, 3, 10, 2.6); P(2, 5, 6, 3, 10, 1.7); P(14, 2, 0, 5, -10, 4, 0xd8e8ff); if (back) { P(7, 5, 7, 1.6, -8, 2.6, 0xeef4ff); P(7, 5, -7, 1.6, -8, 2.6, 0xeef4ff); } P(20, 20, 0, -8, 0, .28);
    const pm = new T.PMREMGenerator(r), s = new T.Scene(); s.environment = pm.fromScene(env, .03).texture; pm.dispose();
    tex ||= grain();
    const m = (color, rough, metal, o = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, vertexColors: true, ...o });
    M = {
      steel: [m(0x5d6873, .52, .95, { roughnessMap: tex }), m(0xa9b3bd, .38, .9)], galv: [m(0x9fabb5, .5, .95, { roughnessMap: tex }), m(0xd3dbe2, .36, .9)],
      paint: [m(0xb5432c, .45, .1), m(0xd9dde0, .5, .6)], hot: [m(0x7c8894, .48, .95, { roughnessMap: tex }), m(0xe8a33d, .45, .05)],
      blue: m(0x1f4e79, .34, .05, { vertexColors: false }), dark: m(0x0f2942, .4, .05, { vertexColors: false }), amber: m(0xe8a33d, .4, .05, { vertexColors: false })
    };
    const sun = new T.DirectionalLight(0xffffff, 1.9); sun.position.set(-4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 }); s.add(sun, sun.target);
    const fl = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .3 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), h = g.createRadialGradient(64, 64, 4, 64, 64, 64); h.addColorStop(0, 'rgba(8,20,34,.62)'); h.addColorStop(.55, 'rgba(8,20,34,.3)'); h.addColorStop(1, 'rgba(8,20,34,0)'); g.fillStyle = h; g.fillRect(0, 0, 128, 128);
    const ao = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); ao.rotation.x = -Math.PI / 2; ao.position.y = .004; ao.renderOrder = -1; s.add(ao);
    return { r, s, fl, ao, M };
  }
  /* σχεδιάζει μόνο όταν κάτι κινείται */
  function loop(step, draw) { let on = 0, last = 0; const f = t => { const dt = Math.min(.12, (t - last) / 1000 || .016); last = t; const more = step(dt); draw(); if (more) requestAnimationFrame(f); else on = 0; }; return () => { if (!on) { on = 1; last = performance.now(); requestAnimationFrame(f); } }; }
  const ease = (a, b, dt, s = 7) => reduce || Math.abs(a - b) < .0015 ? b : a + (b - a) * (1 - Math.exp(-s * dt));

  /* ============ ράφι-Π ============ */
  function rack(canvas, items, onPick) {
    const { r, s, ao, M } = kit(canvas), cam = new T.PerspectiveCamera(27, 1, .5, 60), K = 1 / 250, L = 7, picks = [];
    ao.scale.set(8.2, 10.5, 1); ao.position.z = -2.9;
    const cyl = (rad, len, mat, x, y, z, rz = 0) => { const m = new T.Mesh(new T.CylinderGeometry(rad, rad, len, 40), mat); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = m.receiveShadow = true; s.add(m); return m; };
    for (const z of [0, -6.2]) {
      for (const x of [-2.42, 2.42]) { cyl(.27, 4.4, M.blue, x, 2.2, z); cyl(.36, .2, M.amber, x, 4.02, z); cyl(.4, .06, M.dark, x, .03, z); }
      cyl(.36, 6.9, M.blue, 0, 4.48, z, Math.PI / 2); for (const x of [-3.46, 3.46]) cyl(.33, .03, M.dark, x, 4.48, z, Math.PI / 2);
      for (const y of [1.86, 3.02]) { const b = new T.Mesh(new T.BoxGeometry(4.6, .16, .2), M.blue); b.position.set(0, y - .09, z); b.castShadow = b.receiveShadow = true; s.add(b); }
    }
    const Y = [0.02, 1.86, 3.02], obj = new T.Object3D(); let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    items.forEach((it, id) => {
      const p = profile(it.x, it.r, it.col), g = geo(scaled(p, K), L, .82), w = p.w * K, h = p.h * K, spots = it.spots(w, h), mat = M[p.tone || 'steel'];
      const im = new T.InstancedMesh(g, mat, spots.length - 1); im.castShadow = im.receiveShadow = true; let n = 0, me;
      spots.forEach(([x, y, a = 0], i) => { const z = .32 + rnd() * .1; if (i === it.pick) { me = new T.Mesh(g, mat); me.position.set(it.at + x, Y[it.level] + y, z); me.rotation.z = a; me.castShadow = me.receiveShadow = true; return; } obj.position.set(it.at + x, Y[it.level] + y, z); obj.rotation.set(0, 0, a); obj.updateMatrix(); im.setMatrixAt(n++, obj.matrix); });
      im.userData.id = me.userData.id = id; s.add(im, me); picks.push({ im, me, mat, z0: me.position.z, z: 0 });
    });
    let sel = -1, hov = -1, yaw = .24, pitch = .1, ty = yaw, tp = pitch, W = 1, H = 1;
    const step = dt => {
      let more = 0;
      picks.forEach((p, i) => { const to = i === sel ? 2.5 : i === hov ? .45 : 0, z = ease(p.z, to, dt); if (z !== p.z) more = 1; p.z = z; p.me.position.z = p.z0 + z; });
      const a = ease(yaw, ty, dt, 5), b = ease(pitch, tp, dt, 5); if (a !== yaw || b !== pitch) more = 1; yaw = a; pitch = b; return more;
    };
    const draw = () => {
      const asp = W / H, d = Math.max(12.4, 16.1 / asp), c = new T.Vector3(.12, 2.18, .2);
      cam.aspect = asp; cam.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * d, c.y + Math.sin(pitch) * d, c.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(c); cam.updateProjectionMatrix(); r.render(s, cam);
    };
    const go = loop(step, draw), ray = new T.Raycaster(), at = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const q = ray.intersectObjects(picks.flatMap(p => [p.im, p.me]))[0]; return q ? q.object.userData.id : -1; };
    new ResizeObserver(() => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); draw(); }).observe(canvas);
    let dn = null;
    canvas.addEventListener('pointerdown', e => { dn = { x: e.clientX, y: e.clientY, a: ty, m: 0 }; });
    canvas.addEventListener('pointermove', e => {
      if (dn && e.buttons) { const dx = e.clientX - dn.x; if (Math.abs(dx) > 6 && !dn.m) { dn.m = 1; canvas.setPointerCapture(e.pointerId); } if (dn.m) { ty = Math.max(-.55, Math.min(.5, dn.a - dx * .004)); go(); } return; }
      if (e.pointerType !== 'mouse') return; const h = at(e); if (h !== hov) { hov = h; canvas.style.cursor = h < 0 ? 'grab' : 'pointer'; go(); }
    });
    canvas.addEventListener('pointerup', e => { if (dn && !dn.m) { const i = at(e); if (i >= 0) onPick(i); } dn = null; });
    canvas.addEventListener('pointercancel', () => dn = null); canvas.addEventListener('pointerleave', () => { if (hov >= 0) { hov = -1; go(); } });
    go();
    return { select(i) { picks.forEach((p, k) => p.me.material = k === i ? M.hot : p.mat); sel = i; go(); }, snap: () => { draw(); return canvas.toDataURL('image/png'); } };
  }

  /* ============ κομμάτι υπολογιστή ============ */
  function piece(canvas, labels) {
    const { r, s, fl, ao, M } = kit(canvas, 1), cam = new T.PerspectiveCamera(26, 1, .1, 80), G = new T.Group(); s.add(G); fl.position.y = -1.3;
    const lm = new T.LineBasicMaterial({ color: 0xe8a33d }), lines = new T.LineSegments(new T.BufferGeometry(), lm); G.add(lines);
    let mesh, yaw = -.62, pitch = .3, ty = yaw, tp = pitch, R = 2.4, tR = 2.4, W = 1, H = 1, an = [], cur;
    function set(x, row, col, len, qty, pos) {
      const p = profile(x, row, col); let k, L;
      if (p.sheet) { k = (.72 + .28 * pos) * 2.6 / Math.max(p.w, (p.len || 0) * .62); L = p.len * k; }
      else { k = (.6 + .55 * pos) / Math.max(p.w, p.h); L = 1.5 + 2.7 * Math.min(1, Math.sqrt(Math.max(0, len) / 12)); }
      const w = p.w * k, h = p.h * k, n = Math.max(1, Math.min(24, Math.round(qty || 1))), flat = p.sheet || h < w * .35, cols = flat ? 1 : Math.min(n, Math.max(1, Math.round(Math.sqrt(n * h / w)))), rows = Math.ceil(n / cols), gx = w * 1.04 + .015, gy = h + (flat ? .02 : .012);
      if (mesh) { G.remove(mesh); mesh.geometry.dispose(); mesh.dispose(); }
      mesh = new T.InstancedMesh(geo(scaled(p, k), L, .12), M[p.tone || 'steel'], n); mesh.castShadow = mesh.receiveShadow = true;
      const o = new T.Object3D(), BW = cols * gx, BH = rows * gy;
      for (let i = 0; i < n; i++) { const c = i % cols, q = Math.floor(i / cols); o.position.set(-BW / 2 + gx * (c + .5), -BH / 2 + gy * (q + .5), L / 2 + (i ? ((i * 37) % 7 - 3) * .012 : 0)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
      G.add(mesh); fl.position.y = -BH / 2 - .005; ao.position.y = fl.position.y + .002; ao.scale.set(BW * 1.5 + .9, L * 1.18 + .5, 1); tR = Math.max(1.75, Math.hypot(BW, BH, L) / 2 * 1.06);
      const x0 = -BW / 2, y0 = -BH / 2, z = L / 2 + .02, e = .14, a = x0 - e, b = y0 + (gy - h) / 2, xl = x0 + (gx - w) / 2, zz = BW / 2 + e; an = []; const P = [], seg = (A, B) => P.push(...A, ...B);
      const dot = v => String(v).replace('.', ',');
      if (!p.nodim) { if (!p.sheet) { seg([a, b, z], [a, b + h, z]); seg([a - .05, b, z], [a + .05, b, z]); seg([a - .05, b + h, z], [a + .05, b + h, z]); an.push([[a - .06, b + h / 2, z], (p.dia ? 'Ø' : '') + dot(p.h) + ' mm', 'l']); }
        if (!p.dia && !p.onlyH) { const yy = y0 - .001, z2 = z + e; seg([xl, yy, z2], [xl + w, yy, z2]); seg([xl, yy, z2 - .05], [xl, yy, z2 + .05]); seg([xl + w, yy, z2 - .05], [xl + w, yy, z2 + .05]); an.push([[xl + w / 2, yy, z2 + .05], dot(p.w) + ' mm', 'b']); } }
      const lt = p.sheet ? (x.code === 'PO3' ? dot(p.len) + ' mm' : '') : x.perSheet ? row.size.split(' · ')[0] : dot(len) + ' m';
      if (lt) { seg([zz, y0, L / 2], [zz, y0, -L / 2]); seg([zz - .05, y0, L / 2], [zz + .05, y0, L / 2]); seg([zz - .05, y0, -L / 2], [zz + .05, y0, -L / 2]); an.push([[zz + .05, y0, 0], lt, 'r']); }
      lines.geometry.dispose(); lines.geometry = new T.BufferGeometry(); lines.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      labels.replaceChildren(...an.map(q => { const d = document.createElement('span'); d.className = q[2]; d.textContent = q[1]; return d; })); cur = 1; go();
    }
    const v = () => new T.Vector3(), step = dt => { const a = ease(yaw, ty, dt, 9), b = ease(pitch, tp, dt, 9), c = ease(R, tR, dt, 6), m = a !== yaw || b !== pitch || c !== R; yaw = a; pitch = b; R = c; return m; };
    const draw = () => {
      const asp = W / H, d = R / Math.sin(cam.fov * Math.PI / 360) / Math.min(1, asp * .92) * .84; cam.aspect = asp; cam.position.set(Math.sin(-yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); r.render(s, cam);
      [...labels.children].forEach((el, i) => { if (!an[i]) return; const q = v().fromArray(an[i][0]).project(cam); el.style.transform = `translate(${Math.max(an[i][2] === 'l' ? 76 : 40, Math.min(W - (an[i][2] === 'r' ? 82 : 34), (q.x + 1) / 2 * W))}px,${Math.max(14, Math.min(H - 14, (1 - q.y) / 2 * H))}px)`; });
    };
    const go = loop(step, draw);
    new ResizeObserver(() => { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); if (cur) draw(); }).observe(canvas);
    let dn; const lim = (a, b, c) => Math.max(b, Math.min(c, a));
    canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, ty, tp]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!dn) return; ty = lim(dn[2] + (e.clientX - dn[0]) * .008, -1.45, 1.45); if (e.pointerType === 'mouse') tp = lim(dn[3] + (e.clientY - dn[1]) * .006, .04, 1.2); if (!reduce) { yaw = ty; pitch = tp; } go(); });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => dn = null);
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -.15, ArrowRight: .15 }[e.key]; if (k) { ty = lim(ty + k, -1.45, 1.45); e.preventDefault(); go(); } });
    return { set };
  }
  const load = () => import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js').then(m => { T = m; });
  return { load, rack, piece };
})();
