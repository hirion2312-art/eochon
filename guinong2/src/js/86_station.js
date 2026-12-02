/* ===================== 건물 ② 어촌역 역사 · 매표소 (+ 역전 광장 · 트럭 승강장) =====================
   게임의 첫 장면이에요. 순환선 동쪽에 선로와 나란히 서고, 뒤는 승강장 · 바다열차, 앞은 역전 광장으로 가는 길.
   바깥: 돌 기초 · 파란 판벽 아랫단 · 회벽 · 시멘트 기와 박공지붕(뒤로 길게 내려 승강장 지붕) · 앞 박공 현관(이름판 · 진짜 시계) ·
         물고기 풍향계 · 벽돌 굴뚝 · 가로등 · 벤치 · 화분 통 · 자판기 · 빨간 우체통 · 승강장(노란 안전선 · 역 이름판) · 바다열차 두 칸.
   역전 광장: 느티나무 둥근 화단 · 벤치 · 트럭 타는 곳 쉼터 · 기사님 트럭(누르면 「들어오는 길」을 타요).
   안(대합실): 체크 타일 · 나무 징두리 · 긴 의자 · 난로 · 큰 벽시계(지금 시각) · 출발 안내판 · 군도 지도 · 작은 책방 · 매표 창구(곰 역장님).
   전용 UI 「매표소 창구」: 승차권(노선도 · 표 받기 · 열차 타기 = 선로를 따라 실제로 달려요) · 시간표(넘김판) · 역 스탬프(도장 찍기).
   기록은 이 브라우저에 (g2.station.v1). */
const STN = {
  st: { stamps: {}, tickets: 0 },
  L: 16, D: 8, FL: 1.0, WH: 3.6, RISE: 2.3,
  frame: null, glow: [], lamps: [], clock: null, vane: null, train: null,
};
try { const s = JSON.parse(localStorage.getItem("g2.station.v1") || "null"); if (s) STN.st = { ...STN.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const stnSave = () => { try { localStorage.setItem("g2.station.v1", JSON.stringify(STN.st)); } catch (e) { /* 무시 */ } };
/* 순환선 역들 (선로 순서: 어촌역 → 모래톱역 → 해돋이역 → 별빛역 → 어촌역) */
const LOOP_STOPS = [
  { id: "eochon", name: "어촌역", isle: "station", at: [176, 398], icon: "fish" },
  { id: "sand", name: "모래톱역", isle: "sand", at: [652, 616], icon: "shell" },
  { id: "sun", name: "해돋이역", isle: "sun", at: [930, 560], icon: "sun" },
  { id: "star", name: "별빛역", isle: "star", at: [808, 114], icon: "star" },
];
function loopIndexOf(mapXY) { const [x, z] = W2(mapXY), P = RAILS[0].prof; let bi = 0, bd = 1e9; P.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; }
/* 어촌역에서 가는 길: 모래톱 · 해돋이는 앞으로(선로 번호가 커지는 쪽), 별빛은 뒤로 */
function rideRoute(toId) {
  const P = RAILS[0].prof, N = P.length - 1, a = loopIndexOf(LOOP_STOPS[0].at), b = loopIndexOf(LOOP_STOPS.find((s) => s.id === toId).at);
  const fwd = (b - a + N) % N, back = (a - b + N) % N, out = [];
  if (fwd <= back) for (let k = 0; k <= fwd; k++) out.push(P[(a + k) % N]); else for (let k = 0; k <= back; k++) out.push(P[(a - k + N) % N]);
  let len = 0; for (let i = 1; i < out.length; i++) len += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]);
  return { pts: out, len, dir: fwd <= back ? "모래톱 · 해돋이 방면" : "별빛 방면" };
}
/* 시간표: 모래톱 · 해돋이 방면은 매시 05 · 25 · 45분, 별빛 방면은 15 · 35 · 55분 */
function nextTrains(hr, n = 6) {
  const out = [], m0 = Math.floor(hr * 60);
  for (let m = m0; out.length < n && m < m0 + 240; m++) { const mm = ((m % 60) + 60) % 60; if ([5, 25, 45].includes(mm)) out.push({ m, dir: "모래톱 · 해돋이 방면", to: "해돋이역" }); if ([15, 35, 55].includes(mm)) out.push({ m, dir: "별빛 방면", to: "별빛역" }); }
  return out.map((t) => ({ ...t, hh: Math.floor(t.m / 60) % 24, mm: t.m % 60, left: t.m - hr * 60 }));
}
function stampSVG(stop, size = 110) {   // 역 스탬프: 둥근 테 · 역 이름 · 그림
  const icons = { fish: '<path d="M30 55c10-14 30-14 42 0-12 14-32 14-42 0z"/><path d="M30 55l-10-8v16z"/><circle cx="62" cy="52" r="2.5" fill="currentColor"/><path d="M38 70h34M44 76h22" />', shell: '<path d="M55 38c-14 0-22 12-22 24h44c0-12-8-24-22-24z"/><path d="M55 38v24M45 41l5 21M65 41l-5 21"/>', sun: '<path d="M30 64h50"/><path d="M38 64a17 17 0 0 1 34 0"/><path d="M55 36v-6M40 42l-4-4M70 42l4-4"/>', star: '<path d="M55 34l6 13 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2z"/>' };
  return `<svg viewBox="0 0 110 110" width="${size}" height="${size}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="55" cy="55" r="50"/><circle cx="55" cy="55" r="41" stroke-width="1.6"/>${icons[stop.icon]}</g><text x="55" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor" font-family="'Gowun Batang', serif">${stop.name}</text><text x="55" y="27" text-anchor="middle" font-size="8.5" letter-spacing="1" fill="currentColor" font-family="'IBM Plex Mono', monospace">SEA LOOP</text></svg>`;
}

/* ---------- 바깥 ---------- */
function stationExterior(parent) {
  const pad = PADS.find((p) => p.n === 1); if (!pad) return null;
  const S = STN, { L, D, FL, WH, RISE } = S, H0 = pad.h, P = RAILS[0].prof, ji = loopIndexOf(LOOP_STOPS[0].at);
  const [tx, tz, fnx, fnz] = frame(P, ji), road = W2([215, 415]), sgn = ((road[0] - P[ji][0]) * fnx + (road[1] - P[ji][1]) * fnz) > 0 ? 1 : -1, nx = fnx * sgn, nz = fnz * sgn;
  const RZ = 11.2, cx = P[ji][0] + nx * RZ, cz = P[ji][1] + nz * RZ;
  const G = new THREE.Group(); G.position.set(cx, H0, cz); G.rotation.y = Math.atan2(nx, nz); parent.add(G); G.updateMatrixWorld(true);
  S.frame = { G, ji, sgn, H0 };
  const M = {
    plaster: stdMat("#ffffff", { map: plasterTex(), roughness: .95 }), siding: stdMat("#6f97ad", { map: sidingTex(), roughness: .8 }), trim: stdMat("#f4f1e8", { roughness: .65 }),
    stone: stdMat("#d8d0c2", { map: blockTex(), roughness: .95 }), roof: stdMat("#5d6c78", { map: roofTileTex(), roughness: .7 }), roofDk: stdMat("#46525c", { roughness: .7 }),
    door: stdMat("#3f7d74", { map: plankTex(), roughness: .6 }), wood: stdMat("#8a6446", { map: plankTex(), roughness: .8 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }),
    brick: stdMat("#b06a4f", { map: blockTex(), roughness: .9 }), conc: stdMat("#cfcac0", { map: blockTex(), roughness: .95 }), yellow: stdMat("#f1c232", { roughness: .7 }), white: stdMat("#f6f4ee", { roughness: .7 }),
    paver: stdMat("#ffffff", { map: paverTex(), roughness: .95 }), navy: stdMat("#2f4f6b", { roughness: .6 }), red: stdMat("#c94b3b", { roughness: .45 }), brass: stdMat("#c9a356", { metalness: .7, roughness: .35 }),
    leaf: stdMat("#5d8a3c", { roughness: .85 }), bark: stdMat("#5b4636", { roughness: .95 }),
  };
  const add = (geo, mat, x, y, z, p = G, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const bld = grp(0, 0, 0);

  // 앞마당 보도블록 · 기초 · 계단
  const fore = new THREE.Mesh(uvBox(30, .1, 13), M.paver); fore.position.set(0, .02, D / 2 + 6.2); fore.receiveShadow = true; G.add(fore);
  add(uvBox(L + .4, FL, D + .4), M.stone, 0, FL / 2, 0, bld);
  for (let i = 0; i < 3; i++) add(uvBox(6.4 - i * .2, (i + 1) * FL / 3, .42), M.stone, 0, (i + 1) * FL / 6, D / 2 + 2.6 + .42 * (2 - i) + .21, bld);
  add(uvBox(6.6, FL, 2.4), M.stone, 0, FL / 2, D / 2 + 1.2, bld);   // 현관 바닥
  // 벽: 앞 · 뒤 (문 · 창 구멍), 옆 (박공 삼각 포함)
  const DW = 1.1, DHt = 2.5, winX = [-6.1, -3.4, 3.4, 6.1], WW = 1.3, WHt = 1.8, WY = 1.05;
  const holes = winX.map((x) => [x - WW / 2, WY, x + WW / 2, WY + WHt]);
  const longWall = [[-L / 2, 0], [-DW, 0], [-DW, DHt], [DW, DHt], [DW, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]];
  const walls = grp(0, FL, 0, 0, bld);
  add(wallShape(longWall, holes, .22), M.plaster, 0, 0, D / 2 - .22, walls);
  add(wallShape(longWall, holes, .22), M.plaster, 0, 0, -D / 2, walls);
  const gable = [[-D / 2, 0], [D / 2, 0], [D / 2, WH], [0, WH + RISE], [-D / 2, WH]];
  add(wallShape(gable, [[-.6, 1.6, .6, 2.9]], .22), M.plaster, L / 2, 0, 0, walls).rotation.y = -Math.PI / 2;
  add(wallShape(gable, [[-.6, 1.6, .6, 2.9]], .22), M.plaster, -L / 2 + .22, 0, 0, walls).rotation.y = -Math.PI / 2;
  // 아랫단 판벽 · 띠 · 모서리 · 처마 띠
  const band = (x, z, len, ry) => { const m = add(uvBox(len, .9, .06), M.siding, x, .45, z, walls); m.rotation.y = ry; const t = add(uvBox(len + .02, .08, .1), M.trim, x, .92, z, walls); t.rotation.y = ry; };
  for (const s of [1, -1]) { band((-L / 2 - DW) / 2, s * (D / 2 + .02), L / 2 - DW, 0); band((L / 2 + DW) / 2, s * (D / 2 + .02), L / 2 - DW, 0); band(s * (L / 2 + .02), 0, D + .04, Math.PI / 2); }
  for (const [x, z] of [[-L / 2, -D / 2], [L / 2, -D / 2], [-L / 2, D / 2], [L / 2, D / 2]]) add(uvBox(.2, WH, .2), M.trim, x, WH / 2, z, walls);
  for (const s of [1, -1]) add(uvBox(L + .2, .16, .12), M.trim, 0, WH - .08, s * (D / 2 + .04), walls);
  // 창 · 문
  for (const s of [1, -1]) for (const x of winX) { const w = windowUnit(WW, WHt, { cols: 2, rows: 3, glow: S.glow }); w.position.set(x, WY + WHt / 2, s * (D / 2 - .1)); w.rotation.y = s > 0 ? 0 : Math.PI; walls.add(w); }
  for (const s of [1, -1]) { const dg = grp(0, 0, s * (D / 2 - .12), s > 0 ? 0 : Math.PI, walls);
    for (const k of [-1, 1]) { const leaf = add(uvBox(DW - .04, DHt - .04, .06), M.door, k * DW / 2, DHt / 2, 0, dg); void leaf; const gl = add(new THREE.PlaneGeometry(DW * .62, DHt * .42), glassMat(), k * DW / 2, DHt * .66, .035, dg, false); S.glow.push(gl); add(uvBox(.04, .3, .04), M.brass, k * .12, DHt * .45, .06, dg); }
    for (const [x, y, w, h] of [[-DW - .06, DHt / 2, .12, DHt + .1], [DW + .06, DHt / 2, .12, DHt + .1], [0, DHt + .06, 2 * DW + .24, .12]]) add(uvBox(w, h, .3), M.trim, x, y, 0, dg);
    const tr = add(new THREE.PlaneGeometry(2 * DW - .1, .5), glassMat(), 0, DHt - .3, .04, dg, false); tr.visible = false; }
  { // 승강장 바닥: 선로를 역 기준 좌표로 옮겨, x마다 선로 쪽 승강장 끝(선로 가운데 + 2.3m)을 재요 → 곧은 역사 뒷벽과 휜 선로 사이를 빈틈없이 채워요
    const rl = []; for (let k = -18; k <= 18; k++) { const i = (ji + k + P.length - 1) % (P.length - 1), v = G.worldToLocal(new THREE.Vector3(P[i][0], 0, P[i][1])); rl.push([v.x, v.z]); } rl.sort((a2, b2) => a2[0] - b2[0]);
    const railZ = (x) => { for (let i = 1; i < rl.length; i++) if (rl[i][0] >= x) { const t = (x - rl[i - 1][0]) / ((rl[i][0] - rl[i - 1][0]) || 1); return mix(rl[i - 1][1], rl[i][1], t); } return rl[rl.length - 1][1]; };
    S.railZ = railZ; const X0 = -15, X1 = 15, ST = .5, edge = (x) => railZ(x) + 2.3, inner = () => -D / 2 + .05;
    const ribbon = (fa, fb, y, mat, side = 0) => { const pos = [], uv = [], idx = []; let n = 0;
      for (let x = X0; x <= X1 + 1e-6; x += ST, n++) { const za = fa(x), zb = fb(x); pos.push(x, y, za, x, y, zb); uv.push(x, za, x, zb); }
      for (let i = 0; i < n - 1; i++) { const a2 = i * 2, b2 = a2 + 1, c2 = a2 + 2, d2 = a2 + 3; idx.push(a2, b2, c2, b2, d2, c2); }
      if (side) { const o = pos.length / 3; for (let x = X0, i = 0; x <= X1 + 1e-6; x += ST, i++) { const z = fa(x); pos.push(x, y, z, x, y - side, z); uv.push(x, 0, x, side); } for (let i = 0; i < n - 1; i++) { const a2 = o + i * 2, b2 = a2 + 1, c2 = a2 + 2, d2 = a2 + 3; idx.push(a2, c2, b2, b2, c2, d2); } }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(idx); g2.computeVertexNormals(); const m = new THREE.Mesh(g2, mat); m.receiveShadow = true; m.castShadow = true; G.add(m); return m; };
    ribbon(edge, inner, FL, M.conc, FL + 2.6);   // 옆벽을 깊게 (승강장 끝 아래 땅이 낮아도 빈틈이 안 보이게)
    ribbon((x) => edge(x) + .02, (x) => edge(x) + .2, FL + .006, M.white); ribbon((x) => edge(x) + .45, (x) => edge(x) + .8, FL + .008, M.yellow);
    for (const xe of [X0, X1]) { const z0 = edge(xe), z1 = inner(xe), m = add(uvBox(.3, FL + 2.6, Math.abs(z1 - z0)), M.conc, xe + (xe < 0 ? .15 : -.15), FL / 2 - 1.3, (z0 + z1) / 2); void m; }
    S.postZ = (x) => Math.max(edge(x) + .55, -D / 2 - 4.3);
  }
  // 지붕: 앞 비탈 · 뒤 비탈(승강장 위로 길게 이어짐)
  const yE = FL + WH, yR = yE + RISE, ov = .8, slope = Math.atan2(RISE, D / 2);
  const roofPlate = (z0, y0, z1, y1, len, x = 0, mat = M.roof) => { const l = Math.hypot(z1 - z0, y1 - y0), m = add(uvBox(len, .14, l), mat, x, (y0 + y1) / 2, (z0 + z1) / 2, bld); m.rotation.x = Math.atan2(-(y1 - y0), z1 - z0); return m; };
  const fz = D / 2 + ov, fy = yE - ov * Math.tan(slope);
  roofPlate(0, yR + .08, fz, fy + .08, L + 1.4);
  const bz = -D / 2, by = yE, cz2 = -D / 2 - 4.8, cy2 = yE - .9;
  roofPlate(0, yR + .08, bz, by + .08, L + 1.4); roofPlate(bz, by + .08, cz2, cy2 + .08, L + 7, 0, M.roof);
  add(uvBox(L + 1.5, .22, .3), M.roofDk, 0, yR + .18, 0, bld);   // 용마루
  for (const [z, y] of [[fz, fy], [cz2, cy2]]) add(uvBox(z === fz ? L + 1.42 : L + 7.02, .22, .08), M.trim, 0, y - .02, z, bld);   // 처마 판
  // 승강장 지붕 기둥 · 까치발 · 등
  for (let x = -L / 2 - 3; x <= L / 2 + 3.01; x += 4) { const pz = S.postZ ? S.postZ(x) : cz2 + .5; add(uvBox(.18, cy2 - FL - .1, .18), M.trim, x, FL + (cy2 - FL) / 2 - .05, pz, bld); const br = add(uvBox(.1, .1, 1.2), M.trim, x, cy2 - .45, pz + .4, bld); br.rotation.x = .7;
    const lamp = add(new THREE.SphereGeometry(.11, 14, 10), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0 }), x, cy2 - .35, pz + .4, bld, false); S.glow.push(lamp); }
  // 앞 박공 현관: 기둥 둘 · 작은 박공지붕 · 이름판 · 시계
  { const pw = 6.2, pd = 2.4, z0 = D / 2, pr = 1.5, py = yE - .1, pg = grp(0, 0, 0, 0, bld);
    for (const s of [-1, 1]) { add(uvBox(.26, py - FL, .26), M.trim, s * (pw / 2 - .2), FL + (py - FL) / 2, z0 + pd - .2, pg); add(uvBox(.4, .2, .4), M.stone, s * (pw / 2 - .2), FL + .1, z0 + pd - .2, pg); }
    for (const s of [-1, 1]) { const l = Math.hypot(pw / 2 + .4, pr), m = add(uvBox(.14, l, pd + .9), M.roof, s * (pw / 2 + .4) / 2, py + pr / 2 + .1, z0 + pd / 2 + .2, pg); m.rotation.z = s * (Math.PI / 2 - Math.atan2(pr, pw / 2 + .4)); }
    const tri = add(wallShape([[-pw / 2, 0], [pw / 2, 0], [0, pr]], [], .14), M.plaster, 0, py, z0 + pd - .1, pg);
    add(uvBox(pw + .1, .2, .22), M.trim, 0, py, z0 + pd, pg); void tri;
    const board = textCanvasTex(1024, 256, (g, w, h) => { g.fillStyle = "#2f4f6b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e9dcc0"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = "#fbf3e1"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 140px 'Gowun Batang', serif"; g.fillText("어 촌 역", w / 2, h / 2 - 8); g.font = "500 30px 'IBM Plex Mono', monospace"; g.fillStyle = "#c9d8e2"; g.fillText("EOCHON  ·  바다열차 순환선", w / 2, h - 44); });
    add(new THREE.BoxGeometry(3.6, .9, .1), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: board, roughness: .6 }), M.wood], 0, py - .55, z0 + pd + .08, pg);
    // 시계 (지금 시각)
    const face = textCanvasTex(256, 256, (g, w) => { g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#2f3433"; g.stroke(); g.fillStyle = "#2f3433"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(w / 2, w / 2); g.rotate(a); g.fillRect(-3, -w / 2 + 16, 6, i % 3 ? 14 : 24); g.restore(); } });
    const ck = grp(0, py + .62, z0 + pd + .02, 0, pg); add(new THREE.CylinderGeometry(.42, .42, .1, 32), M.iron, 0, 0, 0, ck).rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(.38, 32), new THREE.MeshStandardMaterial({ map: face, roughness: .5 }), 0, 0, .055, ck, false);
    const hand = (len, w) => { const h = new THREE.Group(); h.position.z = .065; ck.add(h); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .012), M.iron); m.position.y = len / 2 - .03; h.add(m); return h; };
    S.clock = { h: hand(.2, .035), m: hand(.3, .022) };
  }
  // 물고기 풍향계 (용마루 위 작은 환기탑) · 벽돌 굴뚝
  { const vx = -3.2, cup = grp(vx, yR + .1, 0, 0, bld); add(uvBox(.9, .8, .9), M.trim, 0, .4, 0, cup); for (let i = 0; i < 4; i++) add(uvBox(.92, .05, .92), M.roofDk, 0, .18 + i * .16, 0, cup);
    const pyr = add(new THREE.ConeGeometry(.75, .6, 4), M.roof, 0, 1.1, 0, cup); pyr.rotation.y = Math.PI / 4; add(new THREE.CylinderGeometry(.02, .02, 1.0, 8), M.iron, 0, 1.8, 0, cup);
    const fish = new THREE.Shape(); fish.moveTo(-.45, 0); fish.quadraticCurveTo(-.1, .22, .35, 0); fish.quadraticCurveTo(-.1, -.22, -.45, 0); fish.moveTo(.3, 0); fish.lineTo(.55, .16); fish.lineTo(.55, -.16); fish.lineTo(.3, 0);
    const vane = grp(0, 2.1, 0, 0, cup); add(new THREE.ExtrudeGeometry(fish, { depth: .03, bevelEnabled: false }), M.iron, 0, 0, -.015, vane); S.vane = vane;
    add(uvBox(.7, 1.6, .7), M.brick, 4.6, yR - .2, -1.4, bld); add(uvBox(.8, .1, .8), M.trim, 4.6, yR + .62, -1.4, bld); }
  // 승강장: 선로 동쪽 · 노란 안전선 · 하얀 끝선 (선로를 따라 휘어요)
  {
    // 역 이름판 (양쪽 이웃 역)
    const nb = textCanvasTex(1024, 300, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#2f4f6b"; g.fillRect(0, h - 70, w, 70); g.fillStyle = "#2b2a22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 120px 'Gowun Batang', serif"; g.fillText("어촌역", w / 2, 105); g.font = "500 30px 'IBM Plex Mono', monospace"; g.fillStyle = "#7a7060"; g.fillText("EOCHON", w / 2, 185);
      g.fillStyle = "#fbf6ea"; g.font = "700 38px 'Gowun Dodum', sans-serif"; g.textAlign = "left"; g.fillText("← 별빛역", 28, h - 35); g.textAlign = "right"; g.fillText("모래톱역 →", w - 28, h - 35); });
    const sg = grp(-L / 2 - 1.5, FL, -D / 2 - 2.0, 0); add(new THREE.BoxGeometry(3.0, .88, .08), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: nb, roughness: .7 }), new THREE.MeshStandardMaterial({ map: nb, roughness: .7 })], 0, 2.0, 0, sg); for (const s of [-1.35, 1.35]) add(uvBox(.1, 2.5, .1), M.iron, s, 1.25, 0, sg);
    for (const x of [-4.5, 4.5]) { const b = grp(x, FL, -D / 2 - 1.1, Math.PI); stationBench(b, M); } }
  // 앞 소품: 가로등 둘 · 벤치 · 화분 통 · 자판기 · 우체통
  for (const s of [-1, 1]) { const lg = grp(s * 5.2, 0, D / 2 + 4.6); add(new THREE.CylinderGeometry(.07, .1, 3.2, 10), M.iron, 0, 1.6, 0, lg); add(new THREE.CylinderGeometry(.18, .12, .1, 12), M.iron, 0, 3.25, 0, lg);
    const lt = add(new THREE.CylinderGeometry(.16, .2, .38, 6), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .4 }), 0, 3.5, 0, lg, false); S.glow.push(lt); add(new THREE.ConeGeometry(.3, .25, 6), M.iron, 0, 3.8, 0, lg);
    const pl = new THREE.PointLight(0xffc77a, 0, 14, 1.5); pl.position.set(0, 3.3, 0); lg.add(pl); S.lamps.push(pl); }
  for (const x of [-3, 3]) { const b = grp(x, 0, D / 2 + 3.6, 0); stationBench(b, M); }
  for (const [x, z] of [[-7.4, D / 2 + 1.2], [7.4, D / 2 + 1.2], [-3.6, D / 2 + 2.6], [3.6, D / 2 + 2.6]]) flowerTub(grp(x, 0, z), M, x * 7 + z);
  { const v = grp(7.0, FL, D / 2 + .55, 0); add(softBox(1.0, 1.85, .75, .06), M.red, 0, .93, 0, v); const pn = textCanvasTex(256, 384, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = ["#e86f5b", "#f1c232", "#7fa7c9", "#8cbf88", "#b79ad6", "#f0b45b"][(r * 4 + c) % 6]; g.fillRect(16 + c * 58, 26 + r * 88, 40, 62); g.fillStyle = "#2b2a22"; g.fillRect(22 + c * 58, 92 + r * 88, 28, 6); } g.fillStyle = "#2b2a22"; g.fillRect(40, 300, 176, 50); });
    const pm = add(new THREE.PlaneGeometry(.8, 1.15), new THREE.MeshStandardMaterial({ map: pn, emissive: col("#ffffff"), emissiveMap: pn, emissiveIntensity: 0, roughness: .4 }), 0, 1.15, .38, v, false); S.glow.push(pm);
    const vl = new THREE.PointLight(0xfff0d0, 0, 4, 1.8); vl.position.set(0, 1.3, .8); v.add(vl); S.vendLight = vl;
    placeModel(v, "island-vending", { rotY: -Math.PI / 2, height: 1.85, hide: [...v.children].filter((o) => o !== vl) }); }
  { const mb = grp(-7.2, 0, D / 2 + 4.2); add(new THREE.CylinderGeometry(.28, .3, 1.15, 20), M.red, 0, .58, 0, mb); add(new THREE.SphereGeometry(.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.red, 0, 1.15, 0, mb); add(uvBox(.3, .04, .05), M.iron, 0, .95, .28, mb); placeModel(mb, "island-mailbox", { height: 1.3, hide: [...mb.children] }); }

  // 앞마당 양옆 화단 · 회양목 덤불 (빈 흙터를 정원으로)
  { const R = mulberry(41), soil = stdMat("#ffffff", { map: soilTex(), roughness: 1 }), shrub = [stdMat("#4f7d3a", { roughness: .9 }), stdMat("#5f8f44", { roughness: .9 })], fls = ["#f28aa0", "#f6d25b", "#ffffff", "#c8a2e8"];
    for (const s of [-1, 1]) { const bed = grp(s * 16.5, 0, D / 2 + 5.5); add(uvBox(3, .3, 11), M.stone, 0, .15, 0, bed); add(uvBox(2.7, .05, 10.7), soil, 0, .31, 0, bed);
      for (let i = 0; i < 9; i++) { const g2 = new THREE.SphereGeometry(.42 + R() * .2, 12, 9); g2.scale(1, .8, 1); add(g2, shrub[i % 2], (R() - .5) * 1.4, .6, -4.8 + i * 1.2, bed); }
      for (let i = 0; i < 26; i++) add(new THREE.SphereGeometry(.07, 8, 6), stdMat(fls[i % 4], { roughness: .6 }), (R() - .5) * 2.2, .42, (R() - .5) * 10, bed); }
    for (const [x, z] of [[-13, -2], [13, -1], [-12, 2.5], [12.5, 3], [-14.5, .5], [14.5, 1.2]]) { const g2 = new THREE.SphereGeometry(.7 + R() * .4, 12, 9); g2.scale(1, .75, 1); add(g2, shrub[(x > 0) | 0], x, .45, z); } }
  // 바다열차 두 칸 (승강장에 서 있어요)
  S.train = buildTrain(parent, P, ji, sgn, H0);

  // 역전 광장: 느티나무 둥근 화단 · 벤치 · 트럭 타는 곳 · 기사님 트럭
  const plaza = PLAZAS.find((p) => p.n === 2), PZ = new THREE.Group(); parent.add(PZ);
  if (plaza) {
    PZ.position.set(plaza.x, plaza.h, plaza.z); const rd = W2([215, 415]), ang = Math.atan2(rd[0] - plaza.x, rd[1] - plaza.z); PZ.rotation.y = ang;
    const pa = (geo, mat, x, y, z, p = PZ) => add(geo, mat, x, y, z, p);
    pa(new THREE.CylinderGeometry(3.2, 3.3, .55, 40), M.stone, 0, .27, 0); pa(new THREE.CylinderGeometry(2.95, 2.95, .1, 40), stdMat("#ffffff", { map: soilTex() }), 0, .52, 0);
    zelkova(PZ, M, 0, .5, 0);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, b = grp(Math.sin(a) * 4.4, 0, Math.cos(a) * 4.4, a + Math.PI, PZ); stationBench(b, M); }
    // 트럭 타는 곳 쉼터
    const sh = grp(-9, 0, 6, Math.PI * .8, PZ); for (const [x, z] of [[-1.6, -.6], [1.6, -.6], [-1.6, .6], [1.6, .6]]) add(uvBox(.12, 2.4, .12), M.wood, x, 1.2, z, sh);
    const rf = add(uvBox(3.8, .12, 1.9), M.roof, 0, 2.45, 0, sh); rf.rotation.x = -.12; add(uvBox(3.3, .9, .06), M.wood, 0, .9, -.6, sh); stationBench(grp(0, 0, -.2, 0, sh), M);
    const ts = textCanvasTex(512, 160, (g, w, h) => { g.fillStyle = "#f6efe0"; g.fillRect(0, 0, w, h); g.fillStyle = "#d6652a"; g.fillRect(0, 0, 18, h); g.fillStyle = "#2b2a22"; g.font = "700 58px 'Gowun Batang', serif"; g.textBaseline = "middle"; g.fillText("트럭 타는 곳", 44, 62); g.font = "700 28px 'Gowun Dodum', sans-serif"; g.fillStyle = "#6d6656"; g.fillText("기사님이 마을까지 태워 줘요", 46, 124); });
    add(new THREE.BoxGeometry(1.8, .56, .05), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: ts, roughness: .7 }), M.wood], 0, 2.05, .9, sh);
    const lp = grp(6, 0, -6, 0, PZ); add(new THREE.CylinderGeometry(.07, .1, 3.2, 10), M.iron, 0, 1.6, 0, lp); const lt = add(new THREE.SphereGeometry(.2, 14, 10), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0 }), 0, 3.35, 0, lp, false); S.glow.push(lt);
    const pl = new THREE.PointLight(0xffc77a, 0, 16, 1.5); pl.position.set(0, 3.2, 0); lp.add(pl); S.lamps.push(pl);
  }
  const truck = buildTruck(parent);
  if (plaza) { const rd = W2([215, 415]), r2 = W2([248, 422]), dx = rd[0] - plaza.x, dz = rd[1] - plaza.z, l = Math.hypot(dx, dz); truck.position.set(plaza.x + dx / l * (plaza.r - 3.5) + 2, plaza.h + .05, plaza.z + dz / l * (plaza.r - 3.5)); truck.rotation.y = Math.atan2(r2[0] - rd[0], r2[1] - rd[1]); }
  STN.truck = truck;
  BUILDINGS.find((b) => b.id === "truck").ext = { group: truck };
  BLD.pick.push(truck); truck.traverse((o) => { o.userData.bid = "truck"; });

  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 1, name: "어촌역", isle: "station", pos: w(0, yR + 3, 0), obj: G });
  if (plaza) SIGNS.push({ n: 2, name: "역전 광장 · 트럭 타는 곳", isle: "station", pos: new THREE.Vector3(plaza.x, plaza.h + 5, plaza.z), obj: PZ });
  return { group: bld, door: w(0, 0, D / 2 + 8), doorYaw: G.rotation.y };
}
function stationBench(g, M) {   // 나무 벤치 (등받이 · 쇠 다리)
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  for (let i = 0; i < 3; i++) add(uvBox(1.8, .05, .13), M.wood, 0, .46, -.17 + i * .16);
  for (let i = 0; i < 2; i++) { const b = add(uvBox(1.8, .12, .04), M.wood, 0, .72 + i * .17, -.28); b.rotation.x = -.18; }
  for (const s of [-.75, .75]) { add(uvBox(.05, .46, .05), M.iron, s, .23, .2); add(uvBox(.05, .9, .05), M.iron, s, .45, -.26); add(uvBox(.05, .05, .5), M.iron, s, .44, 0); }
}
function flowerTub(g, M, seed) {   // 반 자른 나무통 화분 + 꽃
  const R = mulberry(seed | 0);
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(.5, .42, .5, 18), stdMat("#8a6446", { map: plankTex(), roughness: .85 })); tub.position.y = .25; tub.castShadow = true; g.add(tub);
  for (const y of [.08, .42]) { const r = new THREE.Mesh(new THREE.TorusGeometry(y > .2 ? .49 : .43, .02, 6, 24), M.iron); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const cols = ["#f28aa0", "#f6d25b", "#ffffff", "#c8a2e8", "#f08a5b"];
  for (let i = 0; i < 14; i++) { const a = R() * 6.28, d = R() * .36; const lf = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), M.leaf); lf.position.set(Math.cos(a) * d, .55 + R() * .1, Math.sin(a) * d); g.add(lf);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), stdMat(cols[i % cols.length], { roughness: .6 })); fl.position.set(Math.cos(a) * d, .66 + R() * .12, Math.sin(a) * d); g.add(fl); }
}
function zelkova(g, M, x, y, z) {   // 느티나무: 갈라지는 줄기 · 넓게 퍼진 둥근 잎덩이
  const R = mulberry(88), tg = new THREE.Group(); tg.position.set(x, y, z); g.add(tg);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.32, .5, 2.6, 12), M.bark); tr.position.y = 1.3; tr.castShadow = true; tg.add(tr);
  for (let i = 0; i < 5; i++) { const a = i * 1.26, br = new THREE.Group(); br.position.y = 2.4; br.rotation.set(Math.sin(a) * .6, 0, Math.cos(a) * .6); tg.add(br); const m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .25, 3, 8), M.bark); m.position.y = 1.5; m.castShadow = true; br.add(m); }
  const leafs = [stdMat("#6b9a45", { roughness: .85 }), stdMat("#5d8a3c", { roughness: .85 }), stdMat("#7aa852", { roughness: .85 })];
  for (let i = 0; i < 16; i++) { const a = R() * 6.28, d = 1.5 + R() * 2.6, s = 1.3 + R() * 1.0, geo = new THREE.SphereGeometry(s, 14, 10), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const q = 1 + (vnoise(p.getX(k) * 2 + i, p.getY(k) * 2, p.getZ(k) * 2 + 7) - .5) * .4; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * .75, p.getZ(k) * q); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leafs[i % 3]); m.position.set(Math.cos(a) * d, 4.6 + R() * 1.6 - d * .15, Math.sin(a) * d); m.castShadow = true; m.receiveShadow = true; tg.add(m); }
}
function buildTrain(parent, P, ji, sgn, H0) {   // 바다열차: 크림 · 바다색 두 칸, 둥근 앞머리 · 큰 창 · 대차
  const T = new THREE.Group(); parent.add(T);
  const M = { teal: stdMat("#3f8f95", { roughness: .45, metalness: .1 }), cream: stdMat("#f4ecd8", { roughness: .5 }), roofM: stdMat("#b9c3c4", { roughness: .5, metalness: .3 }), dark: stdMat("#2b3133", { roughness: .7 }), glass: glassMat(), stripe: stdMat("#f1c232", { roughness: .5 }), lamp: new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffe2a8"), emissiveIntensity: 0 }) };
  const Lc = 12, gap = .6, cars = [];
  for (let c = 0; c < 2; c++) {
    const along = (c - .5) * (Lc + gap), k = Math.round(along / 2), i = (ji + k + P.length - 1) % (P.length - 1), [ttx, ttz] = frame(P, i);
    const car = new THREE.Group(); car.position.set(P[i][0], P[i][2] + .55, P[i][1]); car.rotation.y = Math.atan2(ttx, ttz); T.add(car); cars.push(car);
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; car.add(m); return m; };
    add(softBox(2.7, 1.25, Lc, .22), M.teal, 0, 1.15, 0); add(softBox(2.66, 1.25, Lc - .05, .3), M.cream, 0, 2.2, 0); add(softBox(2.4, .4, Lc - .3, .18), M.roofM, 0, 2.9, 0);
    add(uvBox(2.72, .1, Lc - .4), M.stripe, 0, 1.68, 0);
    for (const s of [-1, 1]) { for (let w = 0; w < 6; w++) { const g = add(new THREE.PlaneGeometry(1.25, .78), M.glass, s * 1.335, 2.2, -Lc / 2 + 1.3 + w * 1.88); g.rotation.y = s * Math.PI / 2; STN.glow.push(g); }
      for (const z of [-Lc / 2 + .55, Lc / 2 - .55]) { const d = add(uvBox(.04, 1.9, .9), M.dark, s * 1.34, 1.55, z * .98); void d; } }
    for (const z of [-Lc / 2 + 2.2, Lc / 2 - 2.2]) { add(uvBox(2.2, .5, 2.2), M.dark, 0, .35, z); for (const s of [-.72, .72]) for (const dz of [-.65, .65]) { const wh = add(new THREE.CylinderGeometry(.33, .33, .14, 16), M.dark, s, .33, z + dz); wh.rotation.z = Math.PI / 2; } }
    if (c === 1) {   // 앞머리 (진행 방향 쪽)
      const nose = add(softBox(2.6, 1.9, 1.4, .55), M.teal, 0, 1.6, Lc / 2 + .45); void nose; const ws = add(new THREE.PlaneGeometry(2.0, .85), M.glass, 0, 2.35, Lc / 2 + 1.0); ws.rotation.x = -.45; STN.glow.push(ws);
      for (const s of [-.75, .75]) { const l = add(new THREE.CircleGeometry(.14, 16), M.lamp, s, 1.25, Lc / 2 + 1.16); STN.glow.push(l); }
      const tag = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "#2b3133"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffe2a8"; g.font = "700 36px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("바다열차", w / 2, h / 2 + 2); });
      add(new THREE.PlaneGeometry(.9, .22), new THREE.MeshStandardMaterial({ map: tag, emissive: col("#ffffff"), emissiveMap: tag, emissiveIntensity: .3 }), 0, 2.92, Lc / 2 + .95).rotation.x = -.3;
    } else add(softBox(2.6, 2.3, .5, .3), M.cream, 0, 1.75, -Lc / 2 - .1);
  }
  void sgn; void H0; return T;
}
function buildTruck(parent) {   // 기사님 트럭: 작은 하늘색 1톤 트럭 (둥근 운전석 · 나무 짐칸 · 짐 몇 개)
  const T = new THREE.Group(); parent.add(T);
  const M = { body: stdMat("#7fb3d5", { roughness: .4, metalness: .15 }), white: stdMat("#f4f2ec", { roughness: .5 }), dark: stdMat("#2b2e30", { roughness: .7 }), wood: stdMat("#a98055", { map: plankTex(), roughness: .85 }), glass: stdMat("#3d5563", { roughness: .1, metalness: .4 }), chrome: stdMat("#d9dcdc", { metalness: .8, roughness: .25 }), box: stdMat("#d7b98a", { roughness: .9 }), sack: stdMat("#e9e0c8", { roughness: 1 }), lamp: stdMat("#fff7e0", { roughness: .2 }) };
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; T.add(m); return m; };
  add(softBox(1.75, 1.45, 1.6, .28), M.body, 0, 1.25, 1.35); add(softBox(1.72, .3, 1.5, .1), M.white, 0, .62, 1.38);
  const ws = add(new THREE.PlaneGeometry(1.45, .62), M.glass, 0, 1.6, 2.16); ws.rotation.x = -.12;
  for (const s of [-1, 1]) { const sw = add(new THREE.PlaneGeometry(.9, .55), M.glass, s * .88, 1.58, 1.3); sw.rotation.y = s * Math.PI / 2; add(new THREE.CircleGeometry(.11, 14), M.lamp, s * .6, .95, 2.16); add(uvBox(.06, .12, .1), M.dark, s * .92, 1.6, 1.95); }
  add(uvBox(1.0, .14, .03), M.chrome, 0, .82, 2.17);
  add(uvBox(1.7, .2, 3.0), M.dark, 0, .6, -.95); add(uvBox(1.8, .08, 3.1), M.wood, 0, .74, -.95);
  for (const s of [-1, 1]) add(uvBox(.06, .42, 3.1), M.wood, s * .88, .98, -.95); add(uvBox(1.8, .42, .06), M.wood, 0, .98, -2.48); add(uvBox(1.8, .5, .06), M.wood, 0, 1.02, .55);
  for (const [x, z, s] of [[-.4, -.5, .5], [.35, -.6, .45], [-.3, -1.4, .4], [.1, -.55, .38]]) add(softBox(s, s * .8, s, .03), M.box, x, .78 + s * .4 + (x === .1 ? .4 : 0), z);
  const sk = add(new THREE.SphereGeometry(.35, 14, 10), M.sack, .4, 1.0, -1.7); sk.scale.set(1, .7, 1.3);
  for (const [x, z] of [[-.82, 1.3], [.82, 1.3], [-.82, -1.6], [.82, -1.6]]) { const w = add(new THREE.CylinderGeometry(.33, .33, .22, 18), M.dark, x, .33, z); w.rotation.z = Math.PI / 2; const hc = add(new THREE.CylinderGeometry(.15, .15, .24, 12), M.chrome, x, .33, z); hc.rotation.z = Math.PI / 2; }
  T.userData.bid = "truck"; placeModel(T, "island-truck", { pos: [0, 0, -.1], height: 2.05, hide: [...T.children] });   // Tripo 트럭 (상표 없는 하늘색 1톤). 코드 트럭은 숨겨도 눌러지게 남겨요
  return T;
}
function stationExteriorUpdate(t, hr, light, night) {
  if (STN.vendLight) STN.vendLight.intensity = night * 3;
  for (const m of STN.glow) m.material.emissiveIntensity = night * (m.geometry.type === "SphereGeometry" || m.geometry.type === "CylinderGeometry" ? 2.4 : m.geometry.type === "CircleGeometry" ? 3 : .9);
  for (const l of STN.lamps) l.intensity = night * 9;
  if (STN.clock) { const h = hr % 12, m = (hr * 60) % 60; STN.clock.h.rotation.z = -h / 12 * Math.PI * 2; STN.clock.m.rotation.z = -m / 60 * Math.PI * 2; }
  if (STN.vane) STN.vane.rotation.y = Math.sin(t * .23) * .6 + Math.sin(t * .71) * .15 + .8;
}

/* ---------- 안: 대합실 · 매표 창구 ---------- */
function stationInterior() {
  const S0 = STN, { L, D } = S0, IL = L - .44, ID = D - .44, WH = 3.4, T = .22;
  const S = new THREE.Scene(), I = { scene: S, title: "어촌역 대합실", uiClass: "stnUI", target: new THREE.Vector3(-.8, .9, 0), yaw0: .25, pitch0: .82, dist0: 15, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [7, 22] }, walls: [], glow: [] };
  const M = {
    plaster: stdMat("#ffffff", { map: plasterTex(), roughness: .95 }), wains: stdMat("#ffffff", { map: wainscotTex(), roughness: .7 }), floor: stdMat("#ffffff", { map: terrazzoTex(), roughness: .35 }), trim: stdMat("#f4f1e8", { roughness: .6 }),
    wood: stdMat("#a8784f", { map: plankTex(), roughness: .6 }), dark: stdMat("#6a4a32", { map: plankTex(), roughness: .7 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }), brass: stdMat("#c9a356", { metalness: .7, roughness: .35 }),
    door: stdMat("#3f7d74", { map: plankTex(), roughness: .6 }), leaf: stdMat("#5d8a3c", { roughness: .85 }), navy: stdMat("#2f4f6b", { roughness: .6 }), cream: stdMat("#fbf6ea", { roughness: .8 }), stone: stdMat("#d8d0c2", { map: blockTex() }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(44, 30).rotateX(-Math.PI / 2), stdMat("#ffffff", { map: paverTex() })); gnd.material.map = paverTex(); gnd.position.y = -1.02; gnd.receiveShadow = true; S.add(gnd);
  add(uvBox(L + .4, 1.0, D + .4), M.stone, 0, -.5, 0); add(uvBox(IL, .03, ID), M.floor, 0, .0, 0);
  // 벽 (앞 · 뒤: 문 · 창 · 창밖 그림 / 옆: 끝벽). 카메라 쪽 벽은 아랫단만
  const DW = 1.1, DHt = 2.5, winX = [-6.1, -3.4, 3.4, 6.1], WW = 1.3, WHt = 1.8, WY = 1.05, holes = winX.map((x) => [x - WW / 2, WY, x + WW / 2, WY + WHt]);
  const W = {}, wallMats = [M.plaster, M.trim];
  const mkWall = (key, geo, x, z, ry, n, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; add(geo, wallMats, x, 0, z, full).rotation.y = ry; const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .35, T), M.wains, s[0], .17, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const longW = [[-L / 2, 0], [-DW, 0], [-DW, DHt], [DW, DHt], [DW, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]];
  mkWall("front", wallShape(longW, holes, T), 0, D / 2 - T, 0, [0, 0, 1], [[(-L / 2 - DW) / 2, 0, D / 2 - T / 2, L / 2 - DW], [(L / 2 + DW) / 2, 0, D / 2 - T / 2, L / 2 - DW]]);
  mkWall("back", wallShape(longW, holes, T), 0, -D / 2, 0, [0, 0, -1], [[(-L / 2 - DW) / 2, 0, -D / 2 + T / 2, L / 2 - DW], [(L / 2 + DW) / 2, 0, -D / 2 + T / 2, L / 2 - DW]]);
  const endW = [[-D / 2, 0], [D / 2, 0], [D / 2, WH], [-D / 2, WH]];
  mkWall("right", wallShape(endW, [], T), L / 2, 0, -Math.PI / 2, [1, 0, 0], [[L / 2 - T / 2, 0, 0, D, Math.PI / 2]]);
  mkWall("left", wallShape(endW, [], T), -L / 2 + T, 0, -Math.PI / 2, [-1, 0, 0], [[-L / 2 + T / 2, 0, 0, D, Math.PI / 2]]);
  // 징두리 판 · 띠 (벽마다)
  const wains = (k, x, z, len, ry) => { add(uvBox(len, .95, .03), M.wains, x, .48, z, W[k]).rotation.y = ry; add(uvBox(len, .06, .06), M.dark, x, .98, z, W[k]).rotation.y = ry; add(uvBox(len, .08, .05), M.trim, x, WH - .04, z, W[k]).rotation.y = ry; };
  for (const [k, s] of [["front", 1], ["back", -1]]) { wains(k, (-IL / 2 - DW) / 2, s * (ID / 2 - .015), IL / 2 - DW, 0); wains(k, (IL / 2 + DW) / 2, s * (ID / 2 - .015), IL / 2 - DW, 0); }
  wains("right", IL / 2 - .015, 0, ID, Math.PI / 2); wains("left", -IL / 2 + .015, 0, ID, Math.PI / 2);
  // 창 · 문 · 창밖 그림 (앞: 광장 · 느티나무 / 뒤: 승강장 · 바다열차)
  const outside = (back) => textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.7, "#e8f1ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (back) { g.fillStyle = "#cfcac0"; g.fillRect(0, h * .78, w, h * .22); g.fillStyle = "#f1c232"; g.fillRect(0, h * .8, w, 5); g.fillStyle = "#f4ecd8"; g.fillRect(60, h * .3, w - 120, h * .26); g.fillStyle = "#3f8f95"; g.fillRect(60, h * .56, w - 120, h * .22); g.fillStyle = "#3d5563"; for (let x = 100; x < w - 120; x += 96) g.fillRect(x, h * .34, 66, h * .17); }
    else { g.fillStyle = "#a7bfa4"; g.beginPath(); g.moveTo(0, h * .7); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .62 - Math.sin(x * .01) * 20); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#c9c2b5"; g.fillRect(0, h * .8, w, h * .2); g.fillStyle = "#6b9a45"; for (const x of [w * .3, w * .72]) { g.beginPath(); g.arc(x, h * .4, 70, 0, 7); g.fill(); g.fillStyle = "#5b4636"; g.fillRect(x - 8, h * .5, 16, 60); g.fillStyle = "#6b9a45"; } } });
  for (const [k, s] of [["front", 1], ["back", -1]]) {
    for (const x of winX) { const wu = windowUnit(WW, WHt, { cols: 2, rows: 3, frameMat: M.trim }); wu.position.set(x, WY + WHt / 2, s * (ID / 2 + .02)); wu.rotation.y = s > 0 ? Math.PI : 0; W[k].add(wu); }
    const view = new THREE.Mesh(new THREE.PlaneGeometry(L + 2, 3.2), new THREE.MeshBasicMaterial({ map: outside(s < 0), toneMapped: false })); view.position.set(0, 1.9, s * (D / 2 + 1.4)); view.rotation.y = s > 0 ? Math.PI : 0; W[k].add(view); I.glow.push(view);
    const dg = grp(0, 0, s * (ID / 2 + .1), s > 0 ? Math.PI : 0, W[k]); for (const q of [-1, 1]) { add(uvBox(DW - .04, DHt - .04, .06), M.door, q * DW / 2, DHt / 2, 0, dg); add(uvBox(.04, .3, .04), M.brass, q * .12, DHt * .45, .05, dg); }
    for (const [x, y, w, h] of [[-DW - .06, DHt / 2, .12, DHt + .1], [DW + .06, DHt / 2, .12, DHt + .1], [0, DHt + .06, 2 * DW + .24, .12]]) add(uvBox(w, h, .3), M.trim, x, y, 0, dg);
  }
  // 매표 창구 칸막이 (오른쪽): 반달 창 · 놋쇠 창살 · 받침 · 「표 파는 곳」
  const px = 3.6, TW = 1.5, TY = 1.0, TH = 1.0;
  { const part = [[-ID / 2, 0], [ID / 2 - 1.3, 0], [ID / 2 - 1.3, 2.3], [ID / 2 - .3, 2.3], [ID / 2 - .3, 0], [ID / 2, 0], [ID / 2, WH], [-ID / 2, WH]];
    const sh = new THREE.Shape(part.map(([x, y]) => new THREE.Vector2(x, y))); const hole = new THREE.Path(); hole.moveTo(-TW / 2, TY); hole.lineTo(TW / 2, TY); hole.lineTo(TW / 2, TY + TH - .3); hole.absarc(0, TY + TH - .3, TW / 2, 0, Math.PI, false); hole.lineTo(-TW / 2, TY); sh.holes.push(hole);
    const m = add(new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }), [M.wains, M.dark], px + .07, 0, 0); m.rotation.y = -Math.PI / 2;
    for (let i = -5; i <= 5; i++) add(new THREE.CylinderGeometry(.012, .012, TH + .2, 6), M.brass, px + .1, TY + (TH + .2) / 2 - .05, i * TW / 11.5, S, false);
    add(uvBox(.5, .06, TW + .5), M.wood, px - .12, TY - .02, 0); add(uvBox(.08, .2, TW + .3), M.brass, px + .12, TY + TH + .45, 0).visible = false;
    const sign = textCanvasTex(512, 128, (g, w, h) => { g.fillStyle = "#2f4f6b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fbf3e1"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 64px 'Gowun Batang', serif"; g.fillText("표 파는 곳", w / 2, h / 2 + 4); });
    const sg = add(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshStandardMaterial({ map: sign, roughness: .6 }), px - .08, TY + TH + .8, 0, S, false); sg.rotation.y = -Math.PI / 2;
    // 창구 안: 책상 · 표 꽂이 · 전화 · 도장 · 역장님(곰, 모자)
    add(uvBox(1.0, .75, 1.6), M.wood, px + 1.6, .38, -2.4); add(uvBox(.3, 1.6, 2.4), M.dark, IL / 2 - .2, .8, .2);
    const rack = textCanvasTex(256, 256, (g, w, h) => { g.fillStyle = "#6a4a32"; g.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { g.fillStyle = "#3a2818"; g.fillRect(6 + c * 41, 6 + r * 41, 36, 36); g.fillStyle = ["#e9d8b0", "#f2c4c4", "#cfe0ee", "#d8e8c8"][(r + c) % 4]; g.fillRect(10 + c * 41, 16 + r * 41, 28, 22); } });
    const rk = add(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshStandardMaterial({ map: rack, roughness: .8 }), IL / 2 - .36, 1.2, .2, S, false); rk.rotation.y = -Math.PI / 2;
    add(softBox(.25, .12, .2, .03), stdMat("#2b2a22"), px + 1.6, .82, -2.6); add(new THREE.CylinderGeometry(.04, .05, .12, 12), M.brass, px - .05, TY + .07, .55); add(uvBox(.18, .03, .12), stdMat("#c94b3b"), px - .1, TY + .03, .3);
    const bear = makeCritter(critParams("bear", { unit: .5, outline: .022, blinkSeed: 2.2 })); bear.root.position.set(px + .62, 0, 0); bear.root.rotation.y = -Math.PI / 2; S.add(bear.root); I.npc = bear;
    const cap = grp(0, bear.params.headH - .08, 0, 0, bear.head); cap.scale.setScalar(1 / bear.params.unit);   // 머리를 따라 움직여요
    add(new THREE.CylinderGeometry(.24, .27, .14, 22), M.navy, 0, .05, 0, cap); add(new THREE.CylinderGeometry(.3, .3, .02, 22), M.navy, 0, -.02, .05, cap).scale.set(1, 1, .9);
    add(new THREE.BoxGeometry(.32, .02, .14), stdMat("#1f2b36"), 0, -.02, .26, cap); add(new THREE.CircleGeometry(.04, 12), M.brass, 0, .06, .245, cap, false);
  }
  // 대합실: 긴 의자 · 난로 · 벽시계 · 출발 안내판 · 군도 지도 · 작은 책방 · 화분
  for (const [x, z, ry] of [[-4.6, .9, 0], [-4.6, -.9, Math.PI], [-.6, .9, 0], [-.6, -.9, Math.PI]]) { const b = grp(x, 0, z, ry); for (let i = 0; i < 3; i++) add(uvBox(3.0, .06, .14), M.wood, 0, .46, -.17 + i * .17, b); add(uvBox(3.0, .5, .06), M.wood, 0, .82, -.3, b); for (const s of [-1.4, 0, 1.4]) add(uvBox(.08, .46, .5), M.dark, s, .23, -.05, b); }
  { const st = grp(-6.9, 0, -2.7); add(new THREE.CylinderGeometry(.3, .32, .75, 20), M.iron, 0, .5, 0, st); add(new THREE.CylinderGeometry(.34, .34, .05, 20), M.iron, 0, .9, 0, st); add(new THREE.LatheGeometry([[0, 0], [.13, 0], [.15, .08], [.14, .16], [.06, .21], [0, .22]].map(([r, y]) => new THREE.Vector2(r, y)), 18), stdMat("#c9cccc", { metalness: .8, roughness: .25 }), 0, .93, 0, st);
    add(new THREE.CylinderGeometry(.07, .07, WH - .9, 12), M.iron, 0, .9 + (WH - .9) / 2, 0, st); I.stoveGlow = add(new THREE.PlaneGeometry(.2, .12), new THREE.MeshBasicMaterial({ color: col("#ff8a3c"), toneMapped: false }), 0, .4, .305, st, false);
    placeModel(st, "island-stove", { height: 1.05, hide: st.children.filter((o) => o.geometry && o.geometry.parameters && o.geometry.parameters.height !== WH - .9) });
    I.stoveLight = new THREE.PointLight(0xff8a3c, 2, 4, 1.6); I.stoveLight.position.set(-6.9, .5, -2.3); S.add(I.stoveLight); }
  // 벽시계 (왼쪽 끝벽 · 지금 시각)
  { const face = textCanvasTex(256, 256, (g, w) => { g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#6a4a32"; g.stroke(); g.fillStyle = "#2b2a22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 26px 'IBM Plex Mono', monospace"; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), w / 2 + Math.sin(a) * 92, w / 2 - Math.cos(a) * 92); } });
    const ck = grp(-IL / 2 + .05, 2.5, -1.4, Math.PI / 2, W.left); add(new THREE.CircleGeometry(.5, 32), new THREE.MeshStandardMaterial({ map: face, roughness: .5 }), 0, 0, 0, ck, false);
    const hand = (len, w) => { const h = new THREE.Group(); h.position.z = .02; ck.add(h); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .01), M.iron); m.position.y = len / 2 - .04; h.add(m); return h; }; I.clock = { h: hand(.26, .04), m: hand(.38, .025) }; }
  // 출발 안내판 (넘김판 · 1분마다 다시 그림)
  { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const bd = grp(-IL / 2 + .06, 2.35, 1.4, Math.PI / 2, W.left); I.boardObj = bd; add(uvBox(2.3, 1.2, .08), M.iron, 0, 0, -.04, bd); add(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .01, bd, false);
    I.board = { cv, tex, last: -1 }; }
  // 군도 지도 (앞벽 · 기획 지도의 섬 모양)
  { const map = textCanvasTex(768, 512, (g, w, h) => { g.fillStyle = "#cfe6ef"; g.fillRect(0, 0, w, h); const k = w / 1000, oy = (h - 700 * k) / 2;
      g.strokeStyle = "rgba(47,79,107,.5)"; g.setLineDash([10, 8]); g.lineWidth = 4; g.beginPath(); PLAN.loop.forEach(([x, y], i) => i ? g.lineTo(x * k, y * k + oy) : g.moveTo(x * k, y * k + oy)); g.closePath(); g.stroke(); g.setLineDash([]);
      PLAN.islands.forEach((p, i) => { g.fillStyle = ISLES[ISLE_OF_POLY[i]].c; g.globalAlpha = .9; g.beginPath(); p.forEach(([x, y], j) => j ? g.lineTo(x * k, y * k + oy) : g.moveTo(x * k, y * k + oy)); g.closePath(); g.fill(); g.globalAlpha = 1; });
      g.fillStyle = "#2b2a22"; g.font = "700 20px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; PLAN.islands.forEach((p, i) => { let x = 0, y = 0; p.forEach((q) => { x += q[0]; y += q[1]; }); g.fillText(ISLES[ISLE_OF_POLY[i]].name, x / p.length * k, y / p.length * k + oy); });
      g.fillStyle = "#c94b3b"; g.beginPath(); g.arc(176 * k, 398 * k + oy, 9, 0, 7); g.fill(); g.font = "700 22px 'Gowun Batang', serif"; g.fillText("지금 여기", 176 * k, 398 * k + oy - 18);
      g.fillStyle = "#2b2a22"; g.font = "700 30px 'Gowun Batang', serif"; g.textAlign = "left"; g.fillText("징검다리 군도", 18, 40); });
    const mp = grp(px - .09, 2.0, -2.25, -Math.PI / 2); add(uvBox(2.5, 1.7, .05), M.dark, 0, 0, -.03, mp); add(new THREE.PlaneGeometry(2.36, 1.56), new THREE.MeshStandardMaterial({ map: map, roughness: .8 }), 0, 0, .0, mp, false); }
  // 작은 책방 (뒤벽 오른쪽 · 책 바꿔 읽기)
  { const bs = grp(-1.95, 0, -ID / 2 + .25, 0, W.back); I.books = bs; add(uvBox(1.5, 1.5, .4), M.wood, 0, .75, 0, bs); const R = mulberry(19);
    for (let r = 0; r < 3; r++) { add(uvBox(1.4, .04, .36), M.dark, 0, .25 + r * .45, .02, bs); let x = -.66; while (x < .6) { const w = .05 + R() * .06, h = .25 + R() * .13; add(uvBox(w, h, .22), stdMat(["#c75a4a", "#4f7aa8", "#e4c35a", "#6f9a64", "#8a6aa8", "#e9e2cf"][(R() * 6) | 0], { roughness: .8 }), x + w / 2, .27 + r * .45 + h / 2, .06, bs); x += w + .01; } }
    const tag = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#6a4a32"; g.font = "700 32px 'Gowun Batang', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("작은 책방", w / 2, h / 2 + 2); });
    add(new THREE.PlaneGeometry(.8, .2), new THREE.MeshStandardMaterial({ map: tag }), 0, 1.62, .2, bs, false); }
  for (const [x, z] of [[-7.2, 3.3], [2.9, 3.2], [2.9, -3.3]]) { const g = grp(x, 0, z); flowerTub(g, { iron: M.iron, leaf: M.leaf }, x * 13 + z); }
  // 전등 (천장 매달린 셋) · 빛
  I.pend = [-5.5, -1.5, 2.0].map((x) => { add(new THREE.CylinderGeometry(.008, .008, .8, 6), M.iron, x, WH - .4, 0); add(new THREE.ConeGeometry(.3, .2, 18, 1, true), stdMat("#3f7d74", { side: THREE.DoubleSide }), x, WH - .85, 0); const b = add(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 2 }), x, WH - .92, 0, S, false); const l = new THREE.PointLight(0xffd49a, 3, 9, 1.4); l.position.set(x, WH - 1.0, 0); S.add(l); return { b, l }; });
  I.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a6a48, .6); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.3); I.sun.position.set(4, 9, 10); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -11; sc.right = sc.top = 11; sc.near = 1; sc.far = 30; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  I.friends = [["squirrel", -2.6, 2.4, .3], ["puppy", -1.6, 2.6, -.2]].map(([k, x, z, ry], i) => { const c = makeCritter(critParams(k, { unit: .46, outline: .022, blinkSeed: i * 1.3 })); c.root.position.set(x, 0, z); c.root.rotation.y = ry; S.add(c.root); return c; });
  I.update = (dt, hr, t) => {
    const time = performance.now() / 1000, day = t.light, night = t.night;
    S.background = col("#e9e1d2").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .3 + day * .5; I.hemi.color.copy(t.hs); I.sun.intensity = day * 1.4; I.sun.color.copy(t.sun);
    for (const p of I.pend) p.l.intensity = 1.6 + night * 3;
    for (const v of I.glow) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
    const fl = .75 + Math.sin(time * 7) * .08 + Math.sin(time * 13.1) * .05; I.stoveLight.intensity = fl * 2.2;
    const h = hr % 12, m = (hr * 60) % 60; I.clock.h.rotation.z = -h / 12 * Math.PI * 2; I.clock.m.rotation.z = -m / 60 * Math.PI * 2;
    const mm = Math.floor(hr * 60); if (mm !== I.board.last) { I.board.last = mm; drawBoard(I.board.cv, hr); I.board.tex.needsUpdate = true; }
    const fk = clamp(.5 + day * .5, .5, 1.05); for (const f of [...I.friends, I.npc]) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [...I.friends, I.npc]) f.dispose(); };
  stationThings(I);
  STN.live = I; return I;
}
function drawBoard(cv, hr) {   // 넘김판 출발 안내: 검은 판 · 노란 글씨 · 칸마다 가로줄
  const g = cv.getContext("2d"), w = cv.width, h = cv.height; g.fillStyle = "#1e2224"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#f1c232"; g.font = "700 40px 'Gowun Dodum', sans-serif"; g.textBaseline = "middle"; g.fillText("떠나는 열차", 28, 42); g.fillStyle = "#9aa3a6"; g.font = "500 30px 'IBM Plex Mono', monospace"; g.textAlign = "right"; g.fillText(`${String(Math.floor(hr) % 24).padStart(2, "0")}:${String(Math.floor((hr * 60) % 60)).padStart(2, "0")}`, w - 28, 42); g.textAlign = "left";
  nextTrains(hr, 5).forEach((t, i) => { const y = 112 + i * 80; g.fillStyle = "#2b3133"; g.fillRect(20, y - 32, w - 40, 64); g.fillStyle = "#14181a"; g.fillRect(20, y - 1, w - 40, 2);
    g.fillStyle = "#ffe2a8"; g.font = "700 42px 'IBM Plex Mono', monospace"; g.fillText(`${String(t.hh).padStart(2, "0")}:${String(t.mm).padStart(2, "0")}`, 40, y + 2);
    g.font = "700 38px 'Gowun Dodum', sans-serif"; g.fillStyle = "#f4f1e8"; g.fillText(t.dir, 230, y + 2); g.textAlign = "right"; g.fillStyle = t.left < 3 ? "#8fe08a" : "#9aa3a6"; g.font = "700 32px 'Gowun Dodum', sans-serif"; g.fillText(t.left < 3 ? "곧 들어와요" : `${Math.ceil(t.left)}분 뒤`, w - 40, y + 2); g.textAlign = "left"; });
}

/* ---------- 전용 UI: 매표소 창구 ---------- */
/* ---------- 대합실에서 직접: 매표 창구 역장님(승차권 1인칭 · 펀치) · 스탬프 수첩(1인칭 도장) · 출발 안내판 · 책방 · 두 친구 ---------- */
function stationThings(I) {
  const st = STN.st, hrNow = () => (HOUR === null ? kstHour() : HOUR);
  thing(I, I.npc.root, { label: "매표 창구 · 곰 역장님", info: () => ({ cat: "매표소", color: "#2f4f6b", title: "곰 역장님", desc: "“어디로 가요? 표 끊어 줄게요. 역 스탬프도 여기 있어요.”", meta: `지금까지 표 ${st.tickets}장`,
    actions: [{ label: "승차권 끊기", run: () => stationTicket(I) }, { label: "역 스탬프 찍기", primary: false, run: () => stationStamp(I) }] }) });
  if (I.boardObj) thing(I, I.boardObj, { label: "출발 안내판", info: () => ({ cat: "출발 안내", color: "#2b2a22", title: "출발 안내판", desc: nextTrains(hrNow(), 4).map((t) => `${String(t.hh).padStart(2, "0")}:${String(t.mm).padStart(2, "0")} ${t.dir} · ${t.left < 3 ? "곧 들어와요" : Math.ceil(t.left) + "분 뒤"}`).join("<br>"), meta: "모래톱 · 해돋이 방면 5 · 25 · 45분, 별빛 방면 15 · 35 · 55분" }) });
  if (I.books) thing(I, I.books, { label: "작은 책방", info: () => ({ cat: "책방", color: "#6a4a32", title: "바꿔 읽는 책방", desc: "다 읽은 책을 두고 다른 책을 가져가요. 「바다열차 여행기」가 인기예요." }) });
  (I.friends || []).forEach((f, i) => thing(I, f.root, { label: i ? "강아지 친구" : "다람쥐 친구", info: () => ({ cat: "친구", color: "#7fa36a", title: i ? "강아지 친구" : "다람쥐 친구", desc: i ? "“별빛역 가 봤어? 밤에 가면 진짜 예쁘대.”" : "“스탬프 다 모으면 역장님이 선물 준대!”" }) }));
}
function stationBoothFocus(I) { const P = new THREE.Vector3(); I.npc.root.getWorldPosition(P); P.x -= .55; P.y = 1.05; return P; }
function stationTicket(I) {   // 1인칭 승차권: 노선도에서 역 고르기 → 표에 날짜 펀치 → 열차 타기
  const st = STN.st, d = new Date(Date.now() + 9 * 3600e3); let pick = null, punched = false, bot = null;
  ixPaper(I, { focus: stationBoothFocus(I), dist: 1.6, pitch: .9, yaw: -Math.PI / 2, wide: true, build: (sheet, P) => {
    P.title("바다열차 순환선 승차권", "어촌역 매표소");
    const box = P.text("", "");
    const draw = () => {
      const k = .26, pts = PLAN.loop.map(([x, y]) => `${(x * k).toFixed(1)},${(y * k - 6).toFixed(1)}`).join(" ");
      const map = `<svg viewBox="0 0 260 180" style="width:100%;max-width:340px;height:auto;display:block;margin:0 auto;background:#e8f1f4;border-radius:6px"><polygon points="${pts}" fill="none" stroke="#2f4f6b" stroke-width="3" stroke-dasharray="6 5"/>${LOOP_STOPS.map((s) => { const [x, y] = s.at; return `<g data-to="${s.id}" style="cursor:${s.id === "eochon" ? "default" : "pointer"}"><circle cx="${(x * k).toFixed(1)}" cy="${(y * k - 6).toFixed(1)}" r="${pick === s.id ? 8 : 6}" fill="${s.id === "eochon" ? "#c94b3b" : pick === s.id ? "#f2c94c" : "#fff"}" stroke="#2f4f6b" stroke-width="2"/><text x="${(x * k).toFixed(1)}" y="${(y * k - 16).toFixed(1)}" font-size="10" text-anchor="middle" fill="#2f4f6b">${s.name}</text></g>`; }).join("")}</svg>`;
      const s = pick && LOOP_STOPS.find((x) => x.id === pick), r = pick && rideRoute(pick);
      const tk = pick ? `<div class="receipt" style="animation:none;margin-top:10px;background:#f6efdc;font-family:var(--f-mono)"><p><span>바다열차 순환선</span><em>No.${String(1000 + st.tickets + 1).padStart(5, "0")}</em></p><hr><p style="font-size:18px"><span><b>어촌역</b> → <b>${s.name}</b></span><em>${r.dir}</em></p><p><span>${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.</span><em>${punched ? "● 펀치함" : "○ 펀치 전"}</em></p></div>` : '<p class="pText">노선도에서 갈 역을 눌러요.</p>';
      box.innerHTML = map + tk;
      if (bot) bot.set(!!pick && punched, !pick ? "갈 역을 골라요" : punched ? "표를 받았어요. 승강장으로!" : "펀치를 집고 표를 눌러 날짜를 뚫어요");
    };
    box.addEventListener("click", (e) => { const g = e.target.closest("[data-to]"); if (!g || g.dataset.to === "eochon") return; e.stopPropagation(); pick = g.dataset.to; punched = false; draw(); });
    bot = P.done("열차 타기", () => { const to = pick; P.close(); exitBuilding(); setTimeout(() => rideTrain(to), 650); }, false);
    P.stamp(() => "●", () => { if (!pick) return; punched = true; st.tickets++; stnSave(); draw(); P.stamp(() => "●", () => {}); });
    draw();
  } });
}
function stationStamp(I) {   // 1인칭 스탬프 수첩: 어촌역 칸에 직접 도장
  const st = STN.st, d = new Date(Date.now() + 9 * 3600e3);
  ixPaper(I, { focus: stationBoothFocus(I), dist: 1.6, pitch: .9, yaw: -Math.PI / 2, wide: true, build: (sheet, P) => {
    P.title("역 스탬프 수첩", "바다열차 순환선");
    const box = P.text("", "");
    const draw = () => { box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px">${LOOP_STOPS.map((s) => { const got = st.stamps[s.id]; return `<div style="border:1.5px dashed #b9c7cf;border-radius:10px;padding:8px;text-align:center;min-height:130px;display:grid;place-items:center;background:${got ? "#fbf7ee" : "#f4f7f8"}"><div>${got ? stampSVG(s, 84) : `<b style="color:#2f4f6b">${s.name}</b>`}</div><small style="font-size:11px;color:#6d7f78">${got ? got : s.id === "eochon" ? "여기서 찍어요" : "그 역에서"}</small></div>`; }).join("")}</div>`; };
    draw();
    const bot = P.done("일어나기", P.close); bot.set(true, st.stamps.eochon ? "어촌역 도장은 이미 있어요. 한 번 더 찍어도 돼요" : "도장을 집고 수첩을 눌러요");
    P.stamp(() => "어촌", () => { st.stamps.eochon = `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`; stnSave(); setTimeout(() => { sheet.querySelectorAll(".seal").forEach((x) => x.remove()); draw(); toast("어촌역 도장을 찍었어요"); }, 500); });
  } });
}

function rideTrain(toId) {   // 열차 타기: 어촌역에서 선로를 따라 그 역까지 (아래 「그만 보기」로 바로 내려요)
  const r = rideRoute(toId), stop = LOOP_STOPS.find((s) => s.id === toId), prof = r.pts.map(([x, z, h]) => [x, z, h + 1.2]), c = [0];
  for (let i = 1; i < prof.length; i++) c.push(c[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  walkDepart(); CAM.anim = null; if (STN.train) STN.train.visible = false;
  CAM.drive = { prof, c, s: 8, views: [], look: null, len: c[c.length - 1], cap: -1, speed: 30, eye: 1.9,
    onEnd: (D) => { if (STN.train) STN.train.visible = true; const [x, z] = W2(stop.at), p = prof[prof.length - 1], fx = p[0] - prof[Math.max(0, prof.length - 6)][0], fz = p[1] - prof[Math.max(0, prof.length - 6)][1];
      CAM.tx = x; CAM.tz = z; CAM.yaw = Math.atan2(-fx, -fz); CAM.pitch = .3; CAM.dist = 40; goTo({ id: stop.isle, x, z, dist: 95, pitch: .5, yaw: Math.atan2(-fx, -fz) + .6 }, 2.4); toast(`${stop.name}에 내렸어요${D.s < D.len - 5 ? " (중간에 내려 바로 왔어요)" : ""}`); walkArrive(x, z); } };
  document.body.classList.add("driving"); $("driveBtn").textContent = "바로 내리기"; toast(`바다열차 · ${r.dir} · ${stop.name}까지`);
}

BUILDINGS.push({ id: "station", name: "어촌역", isle: "station", plots: [1, 2], desc: "바다열차 순환선의 첫 역. 대합실 난로가 따뜻하고, 곰 역장님이 표를 끊어 줘요.", exterior: stationExterior, interior: stationInterior, ui: null });
BUILDINGS.push({ id: "truck", name: "기사님 트럭", isle: "station", desc: "역 앞 광장에서 기다리는 작은 트럭. 타면 기사님이 섬을 보여 주며 마을까지 데려다줘요.", actionLabel: "트럭 타기", action: () => startDrive(), exterior: () => null });
