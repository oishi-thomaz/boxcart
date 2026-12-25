// a sunny lawn park around the car: paved circle, flower beds, cherry trees, hills, ferris wheel, monorail. Metres, y up.
export function addPark(THREE, scene) {
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, ...o });
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; };
  const inst = (g, m, list, tint) => { const o = new THREE.InstancedMesh(g, m, list.length), d = new THREE.Object3D(), c = new THREE.Color(); list.forEach((t, i) => { d.position.set(t[0], t[1], t[2]); d.scale.set(t[3], t[4] ?? t[3], t[5] ?? t[3]); d.rotation.set(0, t[6] || 0, 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (tint) o.setColorAt(i, c.set(tint(i, t))); }); o.frustumCulled = false; scene.add(o); return o; };
  const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r], C = [.4, .45];      // centre of the plaza

  // sky
  const sky = add(new THREE.SphereGeometry(400, 32, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){float t=smoothstep(0.,.42,normalize(p).y);gl_FragColor=vec4(mix(vec3(.80,.925,.98),vec3(.27,.62,.90),t),1.);}' }));
  sky.renderOrder = -1;
  scene.fog = new THREE.Fog(0xcfe6ee, 45, 260);
  const puff = new THREE.IcosahedronGeometry(1, 3), cl = [];
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + rr(-.12, .12), y = rr(30, 62), s = rr(4, 7.5), t = [-Math.sin(a), Math.cos(a)], [x, z] = pol(215, a); for (let k = -3; k <= 3; k++) { const q = s * (1 - Math.abs(k) * .2) * rr(.85, 1.15); cl.push([x + t[0] * k * s * .95, y + q * .32, z + t[1] * k * s * .95, q, q * .72, q]); } }
  inst(puff, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: .93 }), cl);

  // lawn with mown stripes
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#6fa648'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#7bb252'; for (let i = 0; i < 4; i++) x.fillRect(i * 256, 0, 128, 1024);
  for (let i = 0; i < 26000; i++) { x.fillStyle = R() > .5 ? 'rgba(60,120,30,.20)' : 'rgba(200,235,120,.20)'; x.fillRect(R() * 1024, R() * 1024, 2, rr(3, 8)); }
  const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const gt = tex(c); gt.repeat.set(70, 70);
  const flat = (g, m, y) => { const o = add(g, m, C[0], y, C[1]); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o; };
  flat(new THREE.CircleGeometry(300, 96), M(0xffffff, { map: gt }), -.03);

  // paved circle, drawn as rings of stones
  const p = document.createElement('canvas'); p.width = p.height = 2048; const q = p.getContext('2d'); q.translate(1024, 1024);
  q.fillStyle = '#c9b797'; q.beginPath(); q.arc(0, 0, 1024, 0, 7); q.fill();
  const tone = ['#ead9ba', '#e4d0ad', '#efe1c6', '#dfcaa8'], warm = ['#dd9c80', '#d79073', '#e3a88e'];
  for (let k = 0; k < 13; k++) { const r0 = k * 78 + 4, r1 = k * 78 + 75, n = Math.max(6, Math.round(6.283 * (r0 + 40) / 125)), pal = k === 12 || k === 8 ? warm : tone; for (let i = 0; i < n; i++) { const a0 = (i + (k % 2) / 2) / n * 6.283, w = 6.283 / n, g = 3.5 / Math.max(r1, 30), g0 = 3.5 / Math.max(r0, 12); q.fillStyle = pal[Math.floor(R() * pal.length)]; q.beginPath(); q.arc(0, 0, r1, a0 + g, a0 + w - g); q.arc(0, 0, r0, a0 + w - g0, a0 + g0, true); q.fill(); } }
  flat(new THREE.CircleGeometry(5.3, 96), M(0xffffff, { map: tex(p) }), 0);
  const kerb = flat(new THREE.TorusGeometry(5.32, .09, 8, 120), M(0xf4ecdc), .0); kerb.scale.z = .8;
  // four paths
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .35, o = flat(new THREE.PlaneGeometry(46, 2.6), M(0xe6d5b4), -.012); o.rotation.z = -a; const [px, pz] = pol(28, a); o.position.x += px; o.position.z += pz; }
  const onPath = (r, a, w) => [0, 1, 2, 3].some(i => { const d = a - (i * Math.PI / 2 + .35); return Math.cos(d) > 0 && Math.abs(Math.sin(d)) * r < w; });

  // flower beds hugging the circle
  const leaf = [], fl = [], FC = [0xff5d8f, 0xffd23f, 0xffffff, 0xf0453a, 0xff9ec4];
  for (let i = 0; i < 1500; i++) { const a = R() * 6.283, r = rr(5.75, 6.75); if (onPath(r, a, 1.6)) continue; const [fx, fz] = pol(r, a), h = rr(.16, .3), s = rr(.05, .08); leaf.push([C[0] + fx, h * .42, C[1] + fz, .09, h * .5, .09]); fl.push([C[0] + fx, h, C[1] + fz, s, s * .8, s, 0, FC[Math.floor((a / 6.283 * 20)) % 5]]); }
  const small = new THREE.IcosahedronGeometry(1, 1);
  inst(small, M(0x4c9a3c), leaf); inst(small, M(0xffffff, { roughness: .8 }), fl, (i, t) => t[7]);

  // trees, all farther out than the camera path
  const trunk = [], crown = [], shade = [], cone = [];
  const tree = (r, a, s, kind) => { const [tx, tz] = pol(r, a), X = C[0] + tx, Z = C[1] + tz; shade.push([X + s * .5, .0, Z - s * .7, s * 2.6, 1, s * 2.2]);
    if (kind === 2) { trunk.push([X, s * .5, Z, .16 * s, s, .16 * s]); for (let k = 0; k < 3; k++) cone.push([X, s * (1.5 + k * 1.05), Z, s * (1.25 - k * .3), s * 1.9, s * (1.25 - k * .3)]); return; }
    trunk.push([X, s * .9, Z, .17 * s, s * 1.8, .17 * s]);
    const col = kind ? [0xffb3cf, 0xffc6dc, 0xf99fc2, 0xffd9e7] : [0x4f9e3e, 0x5eae48, 0x458f3a, 0x73bb52];
    for (let k = 0; k < 11; k++) { const b = R() * 6.283, d = k ? rr(.5, 1.25) * s : 0; crown.push([X + Math.cos(b) * d, s * rr(2.1, 3.5), Z + Math.sin(b) * d, s * rr(.7, 1.1), s * rr(.6, .9), s * rr(.7, 1.1), b, col[k % 4]]); } };
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rr(-.04, .04), r = rr(23, 29); if (!onPath(r, a, 3.4)) tree(r, a, rr(.85, 1.2), i % 5 === 3 ? 0 : 1); }
  for (let i = 0; i < 74; i++) { const a = i / 74 * 6.283 + rr(-.04, .04), r = rr(36, 52); if (!onPath(r, a, 3)) tree(r, a, rr(1.25, 1.8), i % 6 === 2 ? 1 : i % 4 === 1 ? 2 : 0); }
  for (let i = 0; i < 120; i++) tree(rr(66, 88), i / 120 * 6.283, rr(1.7, 2.4), i % 5 === 1 ? 2 : 0);
  inst(new THREE.CylinderGeometry(.7, 1, 1, 8), M(0x7a5238), trunk);
  inst(new THREE.IcosahedronGeometry(1, 2), M(0xffffff), crown, (i, t) => t[7]);
  inst(new THREE.ConeGeometry(1, 1, 10), M(0x3f8a45), cone);
  const sh = new THREE.CircleGeometry(1, 24); sh.rotateX(-Math.PI / 2);
  inst(sh, new THREE.MeshBasicMaterial({ color: 0x1f4a1c, transparent: true, opacity: .26, depthWrite: false }), shade).position.y = -.01;

  // hills
  const hl = []; for (let i = 0; i < 22; i++) { const [hx, hz] = pol(rr(185, 215), i / 22 * 6.283); hl.push([hx, -8, hz, rr(38, 58), rr(20, 33), rr(38, 58)]); }
  inst(new THREE.IcosahedronGeometry(1, 4), M(0x6fae86), hl);

  // benches and lamps
  const wood = M(0xb87944), iron = M(0x4a5a5a);
  for (const a of [1.13, 2.7, 4.27, 5.84]) { const g = new THREE.Group(), b = (w, h, d, m, X, Y, Z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(X, Y, Z); g.add(o); };
    for (let k = 0; k < 3; k++) { b(1.7, .04, .13, wood, 0, .44, -.16 + k * .16); b(1.7, .12, .035, wood, 0, .58 + k * .16, .28 + k * .02); } for (const s of [-.7, .7]) { b(.06, .44, .45, iron, s, .22, 0); b(.05, .55, .05, iron, s, .7, .31); }
    const [bx, bz] = pol(18.5, a); g.position.set(C[0] + bx, 0, C[1] + bz); g.rotation.y = -a + Math.PI / 2; scene.add(g); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .35 + (i % 2 ? .12 : .13), [lx, lz] = pol(20.5, a); add(new THREE.CylinderGeometry(.05, .08, 3.6, 8), iron, C[0] + lx, 1.8, C[1] + lz); add(new THREE.SphereGeometry(.26, 16, 12), M(0xfffbe8, { emissive: 0x555040 }), C[0] + lx, 3.75, C[1] + lz); }

  // ferris wheel
  { const g = new THREE.Group(), w = M(0xffffff, { roughness: .6 }), a = -.93, rad = 21, cy = 27, tube = (A, B, r, m) => { const v = new THREE.Vector3().subVectors(B, A), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v.length(), 6), m); o.position.copy(A).addScaledVector(v, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(o); }, V = (X, Y, Z) => new THREE.Vector3(X, Y, Z);
    for (const s of [-1.3, 1.3]) { const o = new THREE.Mesh(new THREE.TorusGeometry(rad, .28, 8, 90), w); o.position.set(0, cy, s); g.add(o); for (const e of [-10, 10]) tube(V(e, 0, s * 3), V(0, cy, s * 1.2), .5, w); }
    for (let i = 0; i < 24; i++) { const t = i / 24 * 6.283, X = Math.cos(t) * rad, Y = cy + Math.sin(t) * rad; tube(V(0, cy, 0), V(X, Y, 0), .1, w); const k = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 10), M([0xf0453a, 0xffd23f, 0x3aa7e0, 0xff7fae][i % 4], { roughness: .5 })); k.position.set(X * 1.06, cy + Math.sin(t) * rad * 1.06 - .6, 0); g.add(k); }
    const [wx, wz] = pol(120, a); g.position.set(wx, 0, wz); g.lookAt(0, 0, 0); scene.add(g); }

  // monorail on its beam
  { const a = 2.55 + Math.PI * .5, g = new THREE.Group(), conc = M(0xdcdcd6), W = M(0xfafafa, { roughness: .4 }), B = M(0x2d6fc4, { roughness: .4 }), gl = M(0x24333d, { roughness: .2 }), b = (w, h, d, m, X, Y, Z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(X, Y, Z); g.add(o); };
    b(190, 1.1, .9, conc, 0, 8.6, 0); for (let i = -5; i <= 5; i++) { b(1.2, 8.2, 1.2, conc, i * 18, 4.1, 0); b(1.6, .7, 2.6, conc, i * 18, 7.8, 0); }
    for (let i = -1.5; i <= 1.5; i++) { const X = i * 10.6 + 6; b(10.1, 2.9, 2.8, W, X, 10.6, 0); b(10.15, .45, 2.86, B, X, 9.75, 0); b(9.2, 1.0, 2.88, gl, X, 11.0, 0); }
    const [mx, mz] = pol(60, a); g.position.set(mx, 0, mz); g.lookAt(0, 0, 0); scene.add(g); }
}
