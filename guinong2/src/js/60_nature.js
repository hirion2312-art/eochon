/* ===================== 나무 · 풀 · 꽃 · 바위 =====================
   전부 InstancedMesh. 바람에 흔들리는 건 재질에 작은 셰이더 조각을 끼워서(UNI.time).
   심을 자리: 땅이고 · 비탈이 너무 가파르지 않고 · 터 · 길 · 모래 · 갯벌이 아닌 곳. */
const NAT = { trees: 0, grass: 0, flowers: 0, rocks: 0 };
function windMaterial(opts, amp, from) {
  const m = new THREE.MeshStandardMaterial(opts);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = UNI.time; sh.uniforms.uWind = UNI.wind;
    sh.vertexShader = "uniform float uTime; uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], 0., instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.);
      #endif
      float hh = max(position.y - ${from.toFixed(2)}, 0.);
      float sw = sin(uTime * 1.3 + ip.x * .07 + ip.z * .05) + .5 * sin(uTime * 2.7 + ip.x * .19 - ip.z * .13);
      transformed.x += sw * ${amp.toFixed(3)} * hh * uWind; transformed.z += cos(uTime * 1.1 + ip.z * .06) * ${(amp * .7).toFixed(3)} * hh * uWind;`);
  };
  return m;
}
function paint(geo, fn) { const p = geo.attributes.position, c = new Float32Array(p.count * 3), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { fn(t, p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; } geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); return geo; }
const NI = (g) => (g.index ? g.toNonIndexed() : g);
function lumpy(geo, amt, seed, radial) {   // 울퉁불퉁하게. radial이면 법선을 공 모양으로 둬서 부드러운 덩어리처럼 보여요
  const p = geo.attributes.position, nrm = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vnoise(x * 1.7 + 11, z * 1.7 + y * 1.3, seed) - .5) * amt; p.setXYZ(i, x * k, y * k, z * k); if (radial) { const l = Math.hypot(x, y, z) || 1; nrm.setXYZ(i, x / l, y / l, z / l); } }
  if (!radial) geo.computeVertexNormals(); return geo;
}
function treeGeos() {
  const trunk = (h, r) => paint(NI(new THREE.CylinderGeometry(r * .7, r, h, 7).translate(0, h / 2, 0)), (c, x, y) => c.set("#6b4f38").multiplyScalar(.85 + y * .05));
  const leafy = (parts, c0, c1, seed) => mergeGeometries(parts.map(([x, y, z, r], k) => paint(lumpy(new THREE.IcosahedronGeometry(r, 2), .26, seed + k, true).translate(x, y, z), (c, xx, yy) => { const t = clamp((yy - 1.8) / 3.6, 0, 1); c.set(c0).lerp(col(c1), t); })));
  const broad = mergeGeometries([trunk(2.6, .28), leafy([[0, 3.5, 0, 1.75], [1, 3.1, .45, 1.25], [-.9, 3.2, -.35, 1.3], [.15, 4.4, -.2, 1.15]], "#3f6e34", "#86b55a", 3)]);
  const round = mergeGeometries([trunk(2.2, .24), leafy([[0, 3.2, 0, 1.6], [.5, 4.0, .2, 1.05], [-.55, 3.9, -.1, 1.0]], "#4a7a3a", "#9cc463", 8)]);
  const cherry = mergeGeometries([trunk(2.3, .26), leafy([[0, 3.3, 0, 1.7], [1.05, 3.0, .3, 1.2], [-1, 3.05, -.3, 1.25], [.1, 4.1, -.1, 1.1]], "#d98aa3", "#ffd9e4", 13)]);
  const willow = mergeGeometries([trunk(2.4, .25), leafy([[0, 3.2, 0, 1.6], [.9, 2.6, .3, 1.15], [-.85, 2.7, -.25, 1.15]], "#6f9a45", "#bcd98a", 17)]);
  const cone = (r, h, y, s) => paint(NI(lumpy(new THREE.ConeGeometry(r, h, 9, 2).translate(0, y, 0), .12, s)), (c, x, yy) => c.set("#2f5a40").lerp(col("#5e8f5c"), clamp((yy - y + h / 2) / h, 0, 1) * .8));
  const pine = mergeGeometries([trunk(2.2, .22), cone(1.9, 2.7, 2.6, 1), cone(1.5, 2.3, 3.9, 2), cone(1.05, 1.9, 5.0, 3), cone(.6, 1.3, 5.9, 4)]);
  return { broad, round, cherry, willow, pine };
}
function grassGeo() {   // 풀 한 포기: 잎 11장. 앞뒤 두 번 그려서(법선은 위로) 어느 쪽에서 봐도 밝아요
  const P = [], C = [], N = [], R = mulberry(5), base = col("#5f8c3c"), tip = col("#c2db86");
  for (let b = 0; b < 11; b++) {
    const a = b / 11 * Math.PI * 2 + R() * .6, r = .04 + R() * .26, h = .22 + R() * .36, w = .05 + R() * .03, lean = .08 + R() * .16;
    const cx = Math.cos(a) * r, cz = Math.sin(a) * r, px = -Math.sin(a) * w, pz = Math.cos(a) * w, top = [cx + Math.cos(a) * lean, h, cz + Math.sin(a) * lean];
    const tri = [[cx - px, 0, cz - pz], [cx + px, 0, cz + pz], top];
    for (const order of [[0, 1, 2], [1, 0, 2]]) for (const v of order) { P.push(...tri[v]); const c = base.clone().lerp(tip, v === 2 ? 1 : 0); C.push(c.r, c.g, c.b); N.push(0, 1, 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); return g;
}
function flowerGeo() {
  const stem = paint(NI(new THREE.CylinderGeometry(.012, .015, .32, 4).translate(0, .16, 0)), (c) => c.set("#4f7d35"));
  const head = paint(new THREE.IcosahedronGeometry(.075, 0).scale(1, .6, 1).translate(0, .34, 0), (c) => c.set("#ffffff"));
  const leaf = paint(new THREE.IcosahedronGeometry(.05, 0).scale(1.6, .3, .8).translate(.05, .1, 0), (c) => c.set("#5d8d3e"));
  return mergeGeometries([stem, head, leaf]);
}
function plantable(x, z, opt = {}) {
  const sd = sdAt(x, z); if (sd < (opt.coast ?? 4)) return false;
  const k = Math.round((z - WB.z0) / CELL) * NX + Math.round((x - WB.x0) / CELL); if (k < 0 || k >= NV) return false;
  if (FW[k] > (opt.fw ?? .12) || DIRT[k] > .15 || MUD[k] > .1 || SANDX[k] > .1) return false;
  const h = HF[k]; if (h < (opt.minH ?? 1.6)) return false;
  const s = Math.hypot(groundAt(x + 1.5, z) - groundAt(x - 1.5, z), groundAt(x, z + 1.5) - groundAt(x, z - 1.5)) / 3; if (s > (opt.slope ?? .9)) return false;
  return true;
}
function inForest(x, z) { let f = 0; for (const p of PLAN.forests) { const [cx, cz] = W2([p.x, p.y]), d = ((x - cx) / (p.rx * U)) ** 2 + ((z - cz) / (p.ry * U)) ** 2; f = Math.max(f, 1 - smooth(.6, 1.15, d)); } return f; }
function buildNature(scene) {
  const G = new THREE.Group(); G.name = "nature"; scene.add(G);
  const geos = treeGeos(), R = mulberry(101), lists = { broad: [], round: [], cherry: [], willow: [], pine: [] };
  const sp = MOBILE ? 6 : 4.4;
  for (let z = WB.z0; z < WB.z0 + WB.d; z += sp) for (let x = WB.x0; x < WB.x0 + WB.w; x += sp) {
    const px = x + (R() - .5) * sp * .9, pz = z + (R() - .5) * sp * .9;
    if (!plantable(px, pz, { coast: 5, slope: .95 })) continue;
    const h = groundAt(px, pz), n = fbm(px * .011, pz * .011, 21), dens = clamp((n - .46) * 2.6 + inForest(px, pz) * 1.1 + smooth(8, 26, h) * .5, 0, 1);
    if (R() > dens) continue;
    const kind = h > 22 || (n > .62 && R() < .5) ? "pine" : R() < .55 ? "broad" : "round";
    lists[kind].push([px, h - .15, pz, R()]);
  }
  for (const av of PLAN.avenues) {
    const pts = resample(crOpen(av.p.map(W2), 8), 2), prof = profile(pts, "road", false);
    for (let i = 2; i < prof.length; i += 5) { const [x, z] = prof[i], [, , nx, nz] = frame(prof, i); for (const s of [-1, 1]) { const tx = x + nx * s * 6.2, tz = z + nz * s * 6.2; if (plantable(tx, tz, { coast: 3, fw: .35 })) lists[av.k].push([tx, groundAt(tx, tz) - .1, tz, R()]); } }
  }
  const tint = { broad: ["#ffffff", "#e9f2d8", "#f3f7e6", "#dfe8c8"], round: ["#ffffff", "#f0f6dc", "#e4eed0"], pine: ["#ffffff", "#e6efe2", "#dde8d8"], cherry: ["#ffffff", "#fff0f4", "#ffe4ec"], willow: ["#ffffff", "#f1f7e2"] };
  for (const [k, list] of Object.entries(lists)) {
    if (!list.length) continue;
    const mat = windMaterial({ vertexColors: true, roughness: .9 }, k === "willow" ? .03 : .018, 1.6);
    const im = new THREE.InstancedMesh(geos[k], mat, list.length), o = new THREE.Object3D();
    list.forEach(([x, y, z, r], i) => { const s = (k === "pine" ? .85 : .75) + r * .65; o.position.set(x, y, z); o.rotation.set(0, r * 40, 0); o.scale.set(s, s * (.9 + (r * 7 % 1) * .25), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col(tint[k][(r * 97 | 0) % tint[k].length])); });
    im.castShadow = true; im.receiveShadow = true; G.add(im); NAT.trees += list.length;
  }
  // 풀 · 꽃: 128m 조각으로 나눠야 화면 밖 조각을 건너뛰어요
  const chunk = 128, gGeo = grassGeo(), fGeo = flowerGeo(), gMat = windMaterial({ vertexColors: true, roughness: 1 }, .22, 0), fMat = windMaterial({ vertexColors: true, roughness: .8 }, .12, .1);
  const fCols = ["#ffffff", "#fff1a8", "#ffd0dc", "#d8c4ff", "#ffe2b8", "#ffffff"].map(col);
  const meadows = PLAN.meadows.map((m) => { const [cx, cz] = W2([m.x, m.y]); return { cx, cz, w: m.w * U, d: m.h * U, a: m.a }; });
  const inMeadow = (x, z) => meadows.some((m) => { const c = Math.cos(m.a), s = Math.sin(m.a), ox = x - m.cx, oz = z - m.cz, lx = ox * c + oz * s, lz = -ox * s + oz * c; return Math.abs(lx) < m.w / 2 && Math.abs(lz) < m.d / 2; });
  const gStep = MOBILE ? 2.2 : 1.6;
  for (let cz = WB.z0; cz < WB.z0 + WB.d; cz += chunk) for (let cx = WB.x0; cx < WB.x0 + WB.w; cx += chunk) {
    const gl = [], fl = [];
    for (let z = cz; z < cz + chunk; z += gStep) for (let x = cx; x < cx + chunk; x += gStep) {
      const px = x + (R() - .5) * gStep, pz = z + (R() - .5) * gStep;
      if (!plantable(px, pz, { coast: 7, slope: .7, minH: 1.4, fw: .2 })) continue;
      const n = fbm(px * .035, pz * .035, 51), meadow = inMeadow(px, pz);
      if (meadow || n > .62) { if (R() < (meadow ? .85 : .3)) fl.push([px, groundAt(px, pz), pz, R()]); }
      if (R() < .35 + n * .6) gl.push([px, groundAt(px, pz) - .03, pz, R()]);
    }
    const put2 = (geo, mat, list, sc, colors) => {
      if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
      list.forEach(([x, y, z, r], i) => { const s = sc * (.7 + r * .7); o.position.set(x, y, z); o.rotation.set(0, r * 50, 0); o.scale.set(s, s, s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (colors) im.setColorAt(i, colors[(r * 131 | 0) % colors.length]); });
      im.receiveShadow = true; im.computeBoundingSphere(); im.userData.small = true; G.add(im);
    };
    put2(gGeo, gMat, gl, 1.25); put2(fGeo, fMat, fl, 1.1, fCols); NAT.grass += gl.length; NAT.flowers += fl.length;
  }
  // 바위: 해안 절벽 · 바위 비탈
  const rocks = [];
  for (let i = 0; i < 14000 && rocks.length < 1400; i++) {
    const x = WB.x0 + R() * WB.w, z = WB.z0 + R() * WB.d, sd = sdAt(x, z); if (sd < -3 || sd > 30) continue;
    const k = Math.round((z - WB.z0) / CELL) * NX + Math.round((x - WB.x0) / CELL); if (FW[k] > .2 || MUD[k] > .2 || SANDX[k] > .2) continue;
    const h = groundAt(x, z), s = Math.hypot(groundAt(x + 2, z) - groundAt(x - 2, z), groundAt(x, z + 2) - groundAt(x, z - 2)) / 4;
    if (s < .45 && !(sd < 2 && R() < .08)) continue;
    const sc = .5 + R() * 1.6; rocks.push([x, h - sc * .25, z, sc * (1 + R() * .5), sc * (.6 + R() * .4), sc, R() * 6, (R() - .5) * .4]);
  }
  instanced(G, ROCKGEO(), PMAT.stone, rocks, true); NAT.rocks = rocks.length;
  return G;
}
