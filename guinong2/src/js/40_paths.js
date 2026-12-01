/* ===================== 길 · 다리 · 철길 · 부두 · 방파제 =====================
   길은 기획 지도의 선을 2m 간격으로 나눠 「높이 길」(profile)을 만들고, 그 높이로 땅을 다진 뒤 띠 메시를 깔아요.
   바다 위 구간은 다리가 돼요: 상판 · 난간 · 교각이 저절로 붙어요. 바다열차 순환선도 같은 방식(바다 위는 고가). */
const ROADS = PLAN.roads.map((r) => ({ k: r.k, name: r.name, to: r.to, pts: resample(crOpen(r.p.map(W2), 8), 2), hw: r.k === "main" ? 3.3 : r.k === "lane" ? 2.2 : .9 }));
const RAILS = [
  { loop: true, pts: (() => { const c = crClosed(PLAN.loop.map(W2), 10); c.push(c[0].slice()); return resample(c, 2); })() },
  { loop: false, pts: resample(crOpen(PLAN.mainRail.map(W2), 8), 2) },
];
const DECK_H = 4.4, RAIL_SEA_H = 3.6;

function profile(pts, kind, loop) {
  const rail = kind === "rail";
  const raw = pts.map(([x, z]) => { const sd = sdAt(x, z); if (sd < 2) return rail ? RAIL_SEA_H : DECK_H; return Math.max(groundAt(x, z), rail ? 1.7 : 1.15); });   // 건물 터를 먼저 다진 높이를 따라가요
  let h = raw.slice();
  for (let p = 0; p < 3; p++) h = movingAvg(h, rail ? 16 : 9, loop);
  h = h.map((v, i) => (sdAt(pts[i][0], pts[i][1]) < 0 ? Math.max(v, rail ? 3.1 : 3.4) : v));
  h = movingAvg(h, 3, loop);
  return pts.map((p, i) => [p[0], p[1], h[i]]);
}
function planPaths() {
  for (const r of ROADS) {
    r.prof = profile(r.pts, "road", false);
    if (r.to) { const pad = PADS.find((p) => p.n === r.to);   // 건물 앞에서 끝나는 길: 끝 36m를 그 터 높이까지 천천히 올려요(내려요)
      if (pad) { let s = 0; for (let i = r.prof.length - 1; i >= 0; i--) { if (i < r.prof.length - 1) s += Math.hypot(r.prof[i + 1][0] - r.prof[i][0], r.prof[i + 1][1] - r.prof[i][1]); const t = 1 - smooth(4, 36, s); r.prof[i][2] = mix(r.prof[i][2], pad.h, t); } } }
  }
  // 갈림길: 길 끝이 다른 길(먼저 놓인 길) 위에 닿으면, 그 끝 24m를 닿은 자리 높이에 맞춰요 → 두 길이 같은 높이에서 만나 한쪽이 묻히지 않아요
  const joinEnds = (list, reach = 6, span = 24) => list.forEach((r, ri) => { if (r.k === "path" || r.loop) return;
    for (const end of [0, 1]) { const P = r.prof, e = end ? P[P.length - 1] : P[0]; let best = null, bd = reach * reach;
      list.forEach((o, oi) => { if (oi >= ri || o.k === "path") return; for (const q of o.prof) { const d = (q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2; if (d < bd) { bd = d; best = q; } } });
      if (!best) continue; let sAcc = 0;
      for (let k = 0; k < P.length; k++) { const i = end ? P.length - 1 - k : k; if (k) { const j = end ? i + 1 : i - 1; sAcc += Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); } if (sAcc > span) break; P[i][2] = mix(P[i][2], best[2], 1 - smooth(0, span, sAcc)); } } });
  joinEnds(ROADS);
  const rank = { path: 0, lane: 1, main: 2 };   // 큰길을 마지막에 다져서 갈림길에서 큰길 높이가 이겨요
  for (const r of [...ROADS].sort((a, c) => rank[a.k] - rank[c.k])) {
    if (r.k === "path") stampLine(r.prof, .8, 3, .9, { w: .55, dirtR: 1.1 });
    else stampLine(r.prof, r.hw + .5, 8, r.k === "main" ? .55 : .7, { dirtR: 1.8, force: true });
  }
  for (const rl of RAILS) rl.prof = profile(rl.pts, "rail", rl.loop);
  joinEnds(RAILS.map((rl) => ({ prof: rl.prof, loop: false, k: "rail" })), 8, 40);
  for (const rl of RAILS) stampLine(rl.prof, 2.6, 10, .45, { dy: -.35, force: true });
  for (const t of PLAN.tides) stampLine(resample(crOpen(t.map(W2), 8), 2).map(([x, z]) => [x, z, -.05]), 2.4, 6, 0, { sea: true, sand: 1, dy: 0 });
  for (const [x, y, rx, ry] of PLAN.mud) {
    const [cx, cz] = W2([x, y]); const pts = [];
    for (let a = 0; a < 1; a += .04) for (let d = 0; d <= 1; d += .34) pts.push([cx + Math.cos(a * 6.283) * rx * U * d * .8, cz + Math.sin(a * 6.283) * ry * U * d * .8, .22]);
    stampLine(pts, 6, 12, 0, { sea: true, mud: 1, dy: 0, w: .95 });
  }
}

/* ---------- 재질 (캔버스로 그린 질감) ---------- */
const PMAT = {};
function pathMaterials() {
  const speck = (g, w, h, n, cols, r0, r1, R) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; g.beginPath(); g.arc(R() * w, R() * h, r0 + R() * (r1 - r0), 0, 7); g.fill(); } };
  const road = canvasTex(256, 512, (g, w, h) => {
    const R = mulberry(3); g.fillStyle = "#a9a49a"; g.fillRect(0, 0, w, h);
    speck(g, w, h, 5000, ["#9c978d", "#b4afa5", "#a29d93", "#bdb8ae"], .6, 1.8, R);
    const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, "rgba(90,80,60,.35)"); sh.addColorStop(.06, "rgba(90,80,60,0)"); sh.addColorStop(.94, "rgba(90,80,60,0)"); sh.addColorStop(1, "rgba(90,80,60,.35)"); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(250,248,240,.82)"; g.fillRect(w * .07, 0, w * .025, h); g.fillRect(w * .905, 0, w * .025, h);
    g.fillStyle = "rgba(240,200,90,.75)"; for (let y = 0; y < h; y += 128) g.fillRect(w * .49, y + 20, w * .02, 70);
    for (let i = 0; i < 14; i++) { g.strokeStyle = "rgba(70,66,60,.25)"; g.lineWidth = 1; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 18; y += R() * 14; g.lineTo(x, y); } g.stroke(); }
  }, true);
  const lane = canvasTex(256, 512, (g, w, h) => {
    const R = mulberry(5); g.fillStyle = "#c4a985"; g.fillRect(0, 0, w, h);
    speck(g, w, h, 4200, ["#b39875", "#d3bb98", "#a88e6c", "#ddc8a8", "#9d8668"], .8, 2.4, R);
    g.fillStyle = "rgba(110,150,70,.55)"; for (let i = 0; i < 900; i++) { const x = w * (.45 + (R() - .5) * .12), y = R() * h; g.fillRect(x, y, 1.5, 3 + R() * 4); }
    for (const e of [0, w]) { const gr = g.createLinearGradient(e, 0, e ? e - w * .12 : w * .12, 0); gr.addColorStop(0, "rgba(100,140,60,.7)"); gr.addColorStop(1, "rgba(100,140,60,0)"); g.fillStyle = gr; g.fillRect(e ? e - w * .12 : 0, 0, w * .12, h); }
  }, true);
  const ballast = canvasTex(256, 256, (g, w, h) => { const R = mulberry(8); g.fillStyle = "#8a857d"; g.fillRect(0, 0, w, h); speck(g, w, h, 3500, ["#77736c", "#9c978e", "#6c6862", "#aaa59c"], 1, 2.6, R); }, true);
  const plank = canvasTex(256, 256, (g, w, h) => {
    const R = mulberry(12); for (let y = 0; y < h; y += 32) { g.fillStyle = ["#b8946a", "#ad8a60", "#c19d72"][(y / 32) % 3]; g.fillRect(0, y, w, 32); g.fillStyle = "rgba(60,40,20,.5)"; g.fillRect(0, y + 30, w, 2);
      g.strokeStyle = "rgba(90,60,30,.25)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(0, y + 4 + R() * 24); g.bezierCurveTo(w * .3, y + R() * 30, w * .6, y + R() * 30, w, y + 4 + R() * 24); g.stroke(); } }
  }, true);
  const conc = canvasTex(256, 256, (g, w, h) => { const R = mulberry(15); g.fillStyle = "#dcd6ca"; g.fillRect(0, 0, w, h); speck(g, w, h, 2500, ["#d2ccc0", "#e6e1d6", "#cbc5b8"], .5, 1.5, R); g.fillStyle = "rgba(120,110,95,.25)"; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 1.5); }, true);
  PMAT.main = new THREE.MeshStandardMaterial({ map: road, roughness: .93, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  PMAT.lane = new THREE.MeshStandardMaterial({ map: lane, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const plain = canvasTex(256, 256, (g, w, h) => { const R = mulberry(4); g.fillStyle = "#a9a49a"; g.fillRect(0, 0, w, h); speck(g, w, h, 2600, ["#9c978d", "#b4afa5", "#a29d93", "#bdb8ae"], .6, 1.8, R);
    for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(70,66,60,.22)"; g.lineWidth = 1; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - .5) * 18; y += R() * 14; g.lineTo(x, y); } g.stroke(); } }, true);
  const lanePlain = canvasTex(256, 256, (g, w, h) => { const R = mulberry(6); g.fillStyle = "#c4a985"; g.fillRect(0, 0, w, h); speck(g, w, h, 2400, ["#b39875", "#d3bb98", "#a88e6c", "#ddc8a8", "#9d8668"], .8, 2.4, R); }, true);
  PMAT.jmain = new THREE.MeshStandardMaterial({ map: plain, roughness: .93, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });   // 갈림길 이음매 판 (큰길)
  PMAT.jlane = new THREE.MeshStandardMaterial({ map: lanePlain, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });   // (골목)
  PMAT.ballast = new THREE.MeshStandardMaterial({ map: ballast, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  PMAT.plank = new THREE.MeshStandardMaterial({ map: plank, roughness: .85 });
  PMAT.conc = new THREE.MeshStandardMaterial({ map: conc, roughness: .9 });
  PMAT.concPlain = new THREE.MeshStandardMaterial({ color: col("#d9d3c6"), roughness: .9 });
  PMAT.rail = new THREE.MeshStandardMaterial({ color: col("#c9ccd0"), roughness: .35, metalness: .7 });
  PMAT.sleeper = new THREE.MeshStandardMaterial({ color: col("#6e5642"), roughness: .9 });
  PMAT.mint = new THREE.MeshStandardMaterial({ color: col("#9fd0c1"), roughness: .6 });
  PMAT.wood = new THREE.MeshStandardMaterial({ color: col("#8a6a48"), roughness: .85 });
  PMAT.stone = new THREE.MeshStandardMaterial({ color: col("#a9a49b"), roughness: .95, flatShading: true });
}

/* ---------- 띠 메시 ---------- */
function frame(prof, i) { const n = prof.length, a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; return [tx, tz, -tz, tx]; }
/* off: 가운데에서 옆으로 · hw: 반폭 · top: 높이 더하기 · thick > 0 이면 옆면 · 밑면까지 있는 판 */
function slab(prof, { off = 0, hw, top = 0, thick = 0, vScale = 8, uFlip = false }) {
  const n = prof.length; if (n < 2) return null;
  const P = [], UV = [], I = []; let v = 0;
  const rows = [];
  for (let i = 0; i < n; i++) {
    const [x, z, h] = prof[i], [, , nx, nz] = frame(prof, i); if (i) v += Math.hypot(x - prof[i - 1][0], z - prof[i - 1][1]) / vScale;
    const cx = x + nx * off, cz = z + nz * off, y = h + top;
    rows.push({ L: [cx + nx * hw, y, cz + nz * hw], R: [cx - nx * hw, y, cz - nz * hw], v });
  }
  const quad = (A, Bq, C, D, va, vb, u0 = 0, u1 = 1) => { const o = P.length / 3; P.push(...A, ...Bq, ...C, ...D); UV.push(u0, va, u1, va, u0, vb, u1, vb); I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); };
  const dn = (p) => [p[0], p[1] - thick, p[2]];
  for (let i = 1; i < n; i++) {
    const a = rows[i - 1], b = rows[i];
    quad(a.L, a.R, b.L, b.R, a.v, b.v, uFlip ? 1 : 0, uFlip ? 0 : 1);
    if (thick > 0) { quad(dn(a.R), dn(a.L), dn(b.R), dn(b.L), a.v, b.v); quad(dn(a.L), a.L, dn(b.L), b.L, a.v, b.v, 0, .2); quad(a.R, dn(a.R), b.R, dn(b.R), a.v, b.v, 0, .2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function addMesh(parent, geo, mat, cast = true, recv = true) { if (!geo) return null; const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m; }
function instanced(parent, geo, mat, list, cast = true) {   // list: [x, y, z, sx, sy, sz, ry, rx?]
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D();
  list.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.scale.set(q[3], q[4], q[5]); o.rotation.set(q[7] || 0, q[6] || 0, q[8] || 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = cast; im.receiveShadow = true; parent.add(im); return im;
}
function spans(prof, test, pad = 2) {   // 조건이 이어지는 구간들 [i0, i1]
  const out = []; let s = -1;
  for (let i = 0; i < prof.length; i++) { const ok = test(prof[i]); if (ok && s < 0) s = i; if ((!ok || i === prof.length - 1) && s >= 0) { out.push([Math.max(0, s - pad), Math.min(prof.length - 1, (ok ? i : i - 1) + pad)]); s = -1; } }
  return out;
}
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(.5, .5, 1, 14);

/* 갈림길: 길 끝이 다른 길에 닿는 곳마다 ① 가지길을 큰길 가장자리 안쪽에서 자르고 ② 무늬 없는 포장 판(큰길 폭 + 모서리를 비스듬히 넓힌 입구)으로 덮어요
   → 가지길의 네모난 끝 · 흰 테두리 · 점선이 큰길 위로 겹쳐 보이지 않아요. 넓은 길이 좁은 길 끝에 닿는 경우(들어오는 길 끝 → 골목)는 좁은 길 쪽에서 한 번만 만들어요 */
const JUNCTIONS = [];
function planJunctions() {
  JUNCTIONS.length = 0;
  const near = (prof, x, z) => { let bi = 0, bd = 1e9; prof.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; bi = i; } }); return { i: bi, d: bd }; };
  ROADS.forEach((r) => { if (r.k === "path") return; r.drawProf = r.prof.slice();
    for (const end of [0, 1]) { const e = end ? r.prof[r.prof.length - 1] : r.prof[0]; let best = null;
      for (const o of ROADS) { if (o === r || o.k === "path") continue; const n = near(o.prof, e[0], e[1]); if (n.d < o.hw + 2 && (!best || o.hw > best.o.hw || (o.hw === best.o.hw && n.d < best.d))) best = { o, ...n }; }   // 닿는 길이 여럿이면 넓은 길을 기준으로
      if (!best) {   // 막다른 길 끝: 둥근 회차 판 (네모나게 뚝 끊기지 않게)
        const R = r.hw + (r.k === "main" ? 1.4 : .6), pts = []; for (let k = 0; k < 20; k++) { const t = k / 20 * Math.PI * 2; pts.push([e[0] + Math.cos(t) * R, e[1] + Math.sin(t) * R]); }
        JUNCTIONS.push({ q: e, o: r, r, pts, k: r.k === "main" ? "main" : "lane" }); continue; }
      if (r.hw > best.o.hw) continue;
      const o = best.o, q = o.prof[best.i], [tx, tz, nx, nz] = frame(o.prof, best.i);
      // 가지길 자르기: 큰길 중심에서 o.hw + .9 안쪽 점은 그리지 않아요
      const cut = o.hw + .9, P = r.drawProf; while (P.length > 2) { const k = end ? P.length - 1 : 0; if (Math.hypot(P[k][0] - q[0], P[k][1] - q[1]) < cut) { if (end) P.pop(); else P.shift(); } else break; }
      // 입구: 가지길 위에서 큰길 중심부터 o.hw + 1.7 떨어진 점 · 그 점의 가지길 폭
      const RP = r.prof; let mi = end ? RP.length - 1 : 0; for (let k = 0; k < RP.length; k++) { const i = end ? RP.length - 1 - k : k; mi = i; if (Math.hypot(RP[i][0] - q[0], RP[i][1] - q[1]) >= o.hw + 1.7) break; }
      const [, , bnx, bnz] = frame(RP, mi), m = RP[mi], L = r.hw + 1.6, hw = o.hw;
      const pts = [[q[0] - tx * L - nx * hw, q[1] - tz * L - nz * hw], [q[0] + tx * L - nx * hw, q[1] + tz * L - nz * hw], [q[0] + tx * L + nx * hw, q[1] + tz * L + nz * hw], [q[0] - tx * L + nx * hw, q[1] - tz * L + nz * hw], [m[0] + bnx * r.hw, m[1] + bnz * r.hw], [m[0] - bnx * r.hw, m[1] - bnz * r.hw]];
      JUNCTIONS.push({ q, o, r, pts, k: o.k === "main" ? "main" : "lane" });
    } });
}
function hull2(pts) { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
function junctionMesh(J) {   // 볼록 껍질을 부채꼴로: 높이는 두 길 중 가까운 점 높이 + 길 윗면
  const H = hull2(J.pts), hAt = (x, z) => { let bd = 1e9, h = J.q[2]; for (const pr of [J.o.prof, J.r.prof]) for (const q of pr) { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < bd) { bd = d; h = q[2]; } } return h + .075; };
  const ring = []; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length]; for (let t = 0; t < 1; t += .25) ring.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); }
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length, pos = [], uv = [], idx = [];
  const put = (x, z) => { pos.push(x, hAt(x, z), z); uv.push(x / 6, z / 6); };
  put(cx, cz); for (const [x, z] of ring) put(mix(cx, x, .5), mix(cz, z, .5)); for (const [x, z] of ring) put(x, z);
  const n = ring.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = 1 + i, b = 1 + j, c = 1 + n + i, d = 1 + n + j; idx.push(0, b, a, a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildPaths(scene) {
  pathMaterials(); planJunctions();
  const G = new THREE.Group(); G.name = "paths"; scene.add(G);
  for (const J of JUNCTIONS) { const m = addMesh(G, junctionMesh(J), J.k === "main" ? PMAT.jmain : PMAT.jlane, false, true); m.renderOrder = 1; }
  const posts = [], bars = [], pillars = [], sleepers = [];
  for (const r of ROADS) {
    if (r.k === "path") continue;
    addMesh(G, slab(r.drawProf || r.prof, { hw: r.hw, top: .07, vScale: r.k === "main" ? 13 : 9 }), PMAT[r.k], false, true);
    for (const [i0, i1] of spans(r.prof, (p) => groundAt(p[0], p[1]) < p[2] - 1.2, 3)) {   // 다리
      const sub = r.prof.slice(i0, i1 + 1);
      addMesh(G, slab(sub, { hw: r.hw + .45, top: .02, thick: .95, vScale: 6 }), PMAT.conc);
      for (const s of [1, -1]) {
        addMesh(G, slab(sub, { off: s * (r.hw + .32), hw: .09, top: 1.12, thick: .12, vScale: 4 }), PMAT.mint);
        addMesh(G, slab(sub, { off: s * (r.hw + .32), hw: .16, top: .26, thick: .24, vScale: 4 }), PMAT.concPlain);
        for (let i = 0; i < sub.length; i += 1) { const [x, z, h] = sub[i], [, , nx, nz] = frame(sub, i); posts.push([x + nx * s * (r.hw + .32), h + .68, z + nz * s * (r.hw + .32), .1, .9, .1]); }
      }
      for (let i = 4; i < sub.length - 4; i += 8) { const [x, z, h] = sub[i], gy = groundAt(x, z), top = h - .9; if (top - gy < 1) continue; const [tx, tz] = frame(sub, i);
        for (const s of [-.55, .55]) pillars.push([x - tz * s * r.hw * 1.2, (top + gy) / 2 - .5, z + tx * s * r.hw * 1.2, 1.25, top - gy + 1, 1.25]);
        bars.push([x, top - .2, z, r.hw * 2.6, .5, 1.1, -Math.atan2(tz, tx) + Math.PI / 2]); }
    }
  }
  for (const rl of RAILS) {
    const p = rl.prof;
    addMesh(G, slab(p, { hw: 2.1, top: .32, thick: .9, vScale: 6 }), PMAT.ballast, false, true);
    for (const s of [-.72, .72]) addMesh(G, slab(p, { off: s, hw: .05, top: .55, thick: .13, vScale: 4 }), PMAT.rail, false, false);
    for (let i = 0; i < p.length - 1; i++) { const [tx, tz] = frame(p, i), ry = -Math.atan2(tz, tx) + Math.PI / 2;
      for (const t of [0, 1 / 3, 2 / 3]) { const x = mix(p[i][0], p[i + 1][0], t), z = mix(p[i][1], p[i + 1][1], t), h = mix(p[i][2], p[i + 1][2], t); sleepers.push([x, h + .38, z, 2.5, .13, .26, ry]); } }
    for (const [i0, i1] of spans(p, (q) => groundAt(q[0], q[1]) < q[2] - 1.4, 3)) {
      const sub = p.slice(i0, i1 + 1);
      addMesh(G, slab(sub, { hw: 2.5, top: -.55, thick: 1.15, vScale: 6 }), PMAT.conc);
      for (let i = 3; i < sub.length - 3; i += 7) { const [x, z, h] = sub[i], gy = groundAt(x, z), top = h - 1.7; if (top - gy < .8) continue; pillars.push([x, (top + gy) / 2, z, 1.7, top - gy + .6, 1.7]); }
    }
  }
  instanced(G, BOX, PMAT.mint, posts, false);
  instanced(G, CYL, PMAT.concPlain, pillars, true);
  instanced(G, BOX, PMAT.concPlain, bars, true);
  instanced(G, BOX, PMAT.sleeper, sleepers, false);
  // 낚시 데크 (부두): 나무 판 + 기둥
  const dposts = [];
  for (const pr of PLAN.piers) { const pts = resample(pr.map(W2), 2).map(([x, z]) => [x, z, 1.55]); addMesh(G, slab(pts, { hw: pr === PLAN.piers[1] ? 3.2 : 1.7, top: 0, thick: .22, vScale: 4 }), PMAT.plank);
    for (let i = 0; i < pts.length; i += 2) { const [x, z] = pts[i], gy = Math.min(groundAt(x, z), 0); for (const s of [-1.5, 1.5]) { const [, , nx, nz] = frame(pts, i); dposts.push([x + nx * s, (1.4 + gy) / 2, z + nz * s, .26, 1.4 - gy, .26]); } } }
  instanced(G, CYL, PMAT.wood, dposts, true);
  // 방파제: 바위 더미 + 콘크리트 덮개
  const rocks = [], R = mulberry(31);
  for (const bw of PLAN.breakwaters) { const pts = resample(bw.map(W2), 2.2).map(([x, z]) => [x, z, 2.1]);
    addMesh(G, slab(pts, { hw: 2.2, top: 0, thick: 3.2, vScale: 6 }), PMAT.conc);
    for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i], [, , nx, nz] = frame(pts, i); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const d = 2.6 + k * 1.6 + R() * .6, sc = 1.1 + R() * .9; rocks.push([x + nx * s * d, .4 - k * .7 + R() * .3, z + nz * s * d, sc * 1.3, sc, sc * 1.2, R() * 6, R() * .6]); } } }
  instanced(G, ROCKGEO(), PMAT.stone, rocks, true);
  return G;
}
let _rockGeo = null;
function ROCKGEO() { if (_rockGeo) return _rockGeo; const g = new THREE.DodecahedronGeometry(1, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .82 + .3 * vnoise(x * 3 + 9, z * 3 + y * 2, 5); p.setXYZ(i, x * k, y * k * .72, z * k); } g.computeVertexNormals(); return (_rockGeo = g); }
