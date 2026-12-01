/* ===================== 건물 터 · 집터 · 광장 · 연못 =====================
   건물은 나중에 하나씩 지어요. 지금은 「공사 터」만: 평평하게 다진 흙바닥 + 모서리 말뚝 · 줄 + 번호 팻말.
   팻말은 가까운 길 쪽을 바라봐요. 주택가는 집터 12칸(칸마다 높이가 조금씩 달라 계단처럼). */
const PADS = [], PLAZAS = [], PONDS = [], LOTS = [], SIGNS = [];
const lotGeom = (() => {
  const L = PLAN.lots, c = Math.cos(L.a), s = Math.sin(L.a), [cx, cz] = W2([L.x, L.y]), dx = L.dx * U, dz = L.dy * U, out = [];
  for (let r = 0; r < L.rows; r++) for (let k = 0; k < L.cols; k++) { const lx = (k - (L.cols - 1) / 2) * dx, lz = (r - (L.rows - 1) / 2) * dz; out.push({ i: r * L.cols + k, x: cx + lx * c - lz * s, z: cz + lx * s + lz * c, w: dx * .8, d: dz * .72, a: L.a, mine: r * L.cols + k === L.mine }); }
  return { cx, cz, dx, dz, a: L.a, cells: out };
})();

function planPlots() {
  for (const b of B) {
    for (const f of b.f) {
      const [cx, cz] = W2([f[0], f[1]]), w = f[2] * U, d = f[3] * U, a = f[4], h = avgBase(cx, cz, w, d, a);
      stampRect(cx, cz, w + 2, d + 2, a, h, 8, 1); PADS.push({ n: b.n, cx, cz, w, d, a, h });
    }
    if (b.plaza) { const [cx, cz] = W2([b.plaza[0], b.plaza[1]]), r = b.plaza[2] * U, h = avgBase(cx, cz, r, r, 0); stampDisc(cx, cz, r + 1, h, 8, .4); PLAZAS.push({ n: b.n, x: cx, z: cz, r, h }); }
    if (b.pond) { const [cx, cz] = W2([b.pond[0], b.pond[1]]), r = b.pond[2] * U, h = avgBase(cx, cz, r, r, 0); stampDisc(cx, cz, r + 3, h, 7, 0); PONDS.push({ n: b.n, x: cx, z: cz, r, h }); }
  }
  for (const f of PLAN.fields) { const [cx, cz] = W2([f.x, f.y]), w = f.w * U, d = f.h * U, h = avgBase(cx, cz, w, d, f.a); stampRect(cx, cz, w, d, f.a, h, 7, .85); PADS.push({ n: 0, kind: f.k, cx, cz, w, d, a: f.a, h }); }
  for (const c of lotGeom.cells) { const h = avgBase(c.x, c.z, c.w, c.d, c.a) + .2; stampRect(c.x, c.z, c.w, c.d, c.a, h, 5, .5); LOTS.push({ ...c, h }); }
  // 집터 사이 골목 (가로 두 줄 · 세로 한 줄)
  const L = PLAN.lots, ca = Math.cos(lotGeom.a), sa = Math.sin(lotGeom.a), loc = (lx, lz) => [lotGeom.cx + lx * ca - lz * sa, lotGeom.cz + lx * sa + lz * ca];
  const alley = (pts) => { const pr = resample(pts, 2).map(([x, z]) => [x, z, baseAt(x, z)]), hs = movingAvg(pr.map((p) => Math.max(p[2], 1.3)), 6); stampLine(pr.map((p, i) => [p[0], p[1], hs[i] + .1]), 1.5, 4, .9, { w: .9 }); };
  for (let r = 0; r < L.rows - 1; r++) { const lz = (r - (L.rows - 2) / 2) * lotGeom.dz; alley([loc(-lotGeom.dx * 2.1, lz), loc(lotGeom.dx * 2.1, lz)]); }
  alley([loc(lotGeom.dx * 2.15, -lotGeom.dz * 1.6), loc(lotGeom.dx * 2.15, lotGeom.dz * 1.7)]);
}

function signTexture(n, name, colr, mine) {
  return canvasTex(640, 200, (g, w, h) => {
    g.fillStyle = mine ? "#f6dccb" : "#e9d8b8"; g.fillRect(0, 0, w, h);
    const R = mulberry(n * 7 + 3); g.strokeStyle = "rgba(120,85,45,.18)"; g.lineWidth = 2;
    for (let i = 0; i < 9; i++) { g.beginPath(); const y = R() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (R() - .5) * 30, w * .7, y + (R() - .5) * 30, w, y + (R() - .5) * 20); g.stroke(); }
    g.strokeStyle = mine ? "#d6652a" : "#8a6440"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = colr; g.beginPath(); g.arc(98, h / 2, 62, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = "#fffaf0"; g.stroke();
    g.fillStyle = "#fff"; g.font = "700 64px 'IBM Plex Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(mine ? "★" : String(n), 98, h / 2 + 4);
    g.fillStyle = "#3a2a18"; g.textAlign = "left"; let fs = 58; g.font = `700 ${fs}px 'Gowun Dodum', sans-serif`;
    while (g.measureText(name).width > w - 200 && fs > 30) { fs -= 2; g.font = `700 ${fs}px 'Gowun Dodum', sans-serif`; }
    g.fillText(name, 184, h / 2 - 14); g.fillStyle = "#7a6448"; g.font = "700 30px 'Gowun Dodum', sans-serif"; g.fillText(mine ? "여기서 시작해요" : "공사 예정 터", 186, h / 2 + 44);
  });
}
function nearestRoad(x, z) {
  let best = null, bd = 1e9;
  for (const r of ROADS) { if (r.k === "path") continue; for (const p of r.prof) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; best = p; } } }
  return { p: best, d: Math.sqrt(bd) };
}
function buildPlots(scene) {
  const G = new THREE.Group(); G.name = "plots"; scene.add(G);
  const posts = [], ropes = [], flags = [];
  const fence = (cx, cz, w, d, a, h, flagCol) => {
    const c = Math.cos(a), s = Math.sin(a), corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([lx, lz]) => [cx + lx * c - lz * s, cz + lx * s + lz * c]);
    const pts = [];
    for (let e = 0; e < 4; e++) { const A = corners[e], Bc = corners[(e + 1) % 4], L = Math.hypot(Bc[0] - A[0], Bc[1] - A[1]), n = Math.max(1, Math.round(L / 6)); for (let k = 0; k < n; k++) pts.push([mix(A[0], Bc[0], k / n), mix(A[1], Bc[1], k / n), k === 0]); }
    // 말뚝은 땅 위에 박아요(터 높이에 띄우지 않아요). 길 위에 서는 말뚝 · 그 줄은 빼서 길을 막지 않게
    const onRoad = (x, z) => ROADS.some((r) => r.k !== "path" && r.prof.some((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 < (r.hw + .8) ** 2));
    const ok = pts.map(([x, z]) => !onRoad(x, z) && sdAt(x, z) > .5);
    pts.forEach(([x, z, corner], i) => {
      if (!ok[i]) return;
      const y = groundAt(x, z); posts.push([x, y + .5, z, .09, 1.05, .09]);
      if (corner) flags.push([x + .12, y + .9, z, .02, .24, .34, a, 0, 0, flagCol]);
      const j = (i + 1) % pts.length; if (!ok[j]) return;
      const [nx2, nz2] = pts[j], L = Math.hypot(nx2 - x, nz2 - z), y2 = groundAt(nx2, nz2);
      ropes.push([(x + nx2) / 2, (y + y2) / 2 + .82, (z + nz2) / 2, Math.hypot(L, y2 - y), .028, .028, -Math.atan2(nz2 - z, nx2 - x), 0, Math.atan2(y2 - y, L)]);
    });
  };
  const built = new Set(BUILDINGS.flatMap((b) => b.plots || []));   // 건물을 지은 터는 말뚝 · 팻말 대신 건물이 서요
  for (const p of PADS) if (!built.has(p.n)) fence(p.cx, p.cz, p.w, p.d, p.a, p.h, p.n ? ISLES[B.find((b) => b.n === p.n).isle].c : "#5f8f3a");
  for (const l of LOTS) if (!l.mine) fence(l.x, l.z, l.w, l.d, l.a, l.h, "#c9b48a");   // 내 집터는 판자집(85_home)이 울타리 · 문패를 세워요
  instanced(G, BOX, PMAT.wood, posts, true);
  instanced(G, BOX, new THREE.MeshStandardMaterial({ color: col("#f3eddf"), roughness: .9 }), ropes, false);
  const fm = instanced(G, BOX, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 }), flags, false);
  if (fm) flags.forEach((f, i) => fm.setColorAt(i, col(f[9])));
  // 광장: 판석 원
  const slabTex = canvasTex(512, 512, (g, w, h) => {
    const R = mulberry(21); g.fillStyle = "#cfc6b6"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -32 : 0; x < w; x += 64) { const v = 196 + R() * 30 | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 16})`; g.fillRect(x + 2, y + 2, 60, 60); }
  }, true);
  slabTex.repeat.set(5, 5);
  for (const p of PLAZAS) {   // 판석 원: 땅 높이를 따라 깔아요 (길 · 비탈과 만나는 가장자리가 묻히거나 뜨지 않게)
    const RN = 14, SN = 64, pos = [p.x, groundAt(p.x, p.z) + .04, p.z], uv = [.5, .5], idx = [];
    for (let r = 1; r <= RN; r++) for (let k = 0; k < SN; k++) { const a = k / SN * Math.PI * 2, d = p.r * r / RN, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; pos.push(x, groundAt(x, z) + .04, z); uv.push(.5 + Math.cos(a) * r / RN / 2, .5 + Math.sin(a) * r / RN / 2); }
    for (let k = 0; k < SN; k++) idx.push(0, 1 + (k + 1) % SN, 1 + k);
    for (let r = 1; r < RN; r++) for (let k = 0; k < SN; k++) { const a = 1 + (r - 1) * SN + k, b = 1 + (r - 1) * SN + (k + 1) % SN, c = a + SN, d = b + SN; idx.push(a, b, c, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    addMesh(G, geo, new THREE.MeshStandardMaterial({ map: slabTex, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), false, true); }
  // 연못
  const pondMat = new THREE.MeshStandardMaterial({ color: col("#6fb6c2"), roughness: .06, metalness: .05, transparent: true, opacity: .92 });
  const pr = [], R = mulberry(44);
  for (const p of PONDS) { const m = addMesh(G, new THREE.CircleGeometry(p.r * .95, 48).rotateX(-Math.PI / 2), pondMat, false, true); m.position.set(p.x, p.h - .3, p.z);
    for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283, d = p.r * (.95 + R() * .12), sc = .5 + R() * .5; pr.push([p.x + Math.cos(a) * d, p.h - .1, p.z + Math.sin(a) * d, sc * 1.2, sc, sc, R() * 6]); } }
  instanced(G, ROCKGEO(), PMAT.stone, pr, true);
  // 팻말
  const signPostGeo = new THREE.BoxGeometry(.12, 2.1, .12);
  const place = (b, x, z, rad) => {
    const nr = nearestRoad(x, z); let dx = 0, dz = 1;
    if (nr.p && nr.d > 1) { dx = (nr.p[0] - x) / nr.d; dz = (nr.p[1] - z) / nr.d; }
    const off = Math.min(rad, Math.max(0, nr.d - 4)), sx = x + dx * off, sz = z + dz * off;
    let y = groundAt(sx, sz); if (b.n === 8 || b.n === 9) y = Math.max(y, 1.55); if (b.n === 4) y = Math.max(y, 2.1);
    const g = new THREE.Group(); g.position.set(sx, y, sz); g.rotation.y = Math.atan2(dx, dz);
    const tex = signTexture(b.n, b.name, ISLES[b.isle].c, false);
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.1, .97, .09), [PMAT.wood, PMAT.wood, PMAT.wood, PMAT.wood, new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }), PMAT.wood]);
    board.position.y = 1.7; board.castShadow = true; g.add(board);
    for (const s of [-1.2, 1.2]) { const p = new THREE.Mesh(signPostGeo, PMAT.wood); p.position.set(s, 1.05, -.06); p.castShadow = true; g.add(p); }
    G.add(g); SIGNS.push({ n: b.n, name: b.name, isle: b.isle, pos: new THREE.Vector3(sx, y + 2.4, sz), obj: g });
  };
  for (const b of B) {
    if (built.has(b.n)) continue;
    if (b.f.length) { const f = b.f[Math.floor(b.f.length / 2)], [x, z] = W2([f[0], f[1]]); place(b, x, z, Math.min(f[2], f[3]) * U / 2 + 1.6); }
    else if (b.plaza) { const [x, z] = W2(b.plaza); place(b, x, z, b.plaza[2] * U + 1.2); }
    else if (b.pond) { const [x, z] = W2(b.pond); place(b, x, z, b.pond[2] * U + 2); }
    else if (b.at) { const [x, z] = W2(b.at); place(b, x, z, 0); }
  }
  // 내 판자집 자리 팻말 (판자집을 지은 뒤로는 안 세워요: 85_home의 우체통 · 문패가 대신해요)
  const me = LOTS.find((l) => l.mine);
  if (me && !BUILDINGS.some((b) => b.id === "home")) { const g = new THREE.Group(), tex = signTexture(0, "내 판자집 자리", "#d6652a", true);
    const board = new THREE.Mesh(new THREE.BoxGeometry(3.1, .97, .09), [PMAT.wood, PMAT.wood, PMAT.wood, PMAT.wood, new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }), PMAT.wood]); board.position.y = 1.7; board.castShadow = true; g.add(board);
    for (const s of [-1.2, 1.2]) { const p = new THREE.Mesh(signPostGeo, PMAT.wood); p.position.set(s, 1.05, -.06); g.add(p); }
    const nr = nearestRoad(me.x, me.z), dx = nr.p[0] - me.x, dz = nr.p[1] - me.z, L = Math.hypot(dx, dz) || 1;
    g.position.set(me.x + dx / L * (me.d / 2), me.h, me.z + dz / L * (me.d / 2)); g.rotation.y = Math.atan2(dx, dz); G.add(g);
    SIGNS.push({ n: 0, name: "내 판자집 자리", isle: "main", pos: new THREE.Vector3(me.x, me.h + 3, me.z), obj: g, mine: true });
  }
  return G;
}
