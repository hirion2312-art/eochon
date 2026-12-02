/* ===================== 건물 ④ 윗마을 복덕방 (부동산) =====================
   본섬 윗마을, 동사무소 북서쪽 언덕(터 22). 동사무소 앞 골목에서 가지 길이 올라와 돌담 대문 앞에서 끝나요.
   바깥: 장대석 기단 위 작은 한옥 — 처마 끝이 살짝 들린 우진각 기와지붕(용마루 · 추녀마루 · 서까래), 짙은 나무 기둥 · 도리와 흰 회벽,
         한지 창살 창, 가운데 세 칸은 유리 미닫이(매물 쪽지가 붙어 있어요), 「복덕방」 현판, 툇마루 · 댓돌 · 신발,
         돌담(기와 얹음) · 일각대문 · 판석 디딤길 · 굽은 소나무 · 맨드라미 화단 · 외등 · 「오늘의 매물」 입간판 · 평상 위 바둑(이웃 둘).
   안: 마루 · 봉당 · 기둥과 도리 · 지적도(집터 12칸, 내 집 ★) · 벽시계 · 가훈 · 사장님 책상(전화 · 주판 · 장부 · 녹색 갓 등) ·
       서류 서랍장 · 금고 · 손님 자리(등나무 의자 · 보리차) · 난로 · 낮잠 자는 고양이 · 집 모형 진열장(집이 자라는 다섯 단계).
   전용 UI 「복덕방 장부」: 천 표지 장부 · 옆 색인 꼬리표 세 개 — 집터 지도(지적도 · 찜) · 집 늘리기(조건 · 계약서 · 도장) · 매물 쪽지(현장 보기).
   기록은 이 브라우저에 (g2.realty.v1). */
const RLT = {
  st: { picks: [], contract: null, seen: 0 },
  L: 11, D: 6.5, FL: .6, WH: 2.6, BZ: -2.2,
  glow: [], lamps: [], live: null, frame: null,
};
try { const s = JSON.parse(localStorage.getItem("g2.realty.v1") || "null"); if (s) RLT.st = { ...RLT.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const rltSave = () => { try { localStorage.setItem("g2.realty.v1", JSON.stringify(RLT.st)); } catch (e) { /* 무시 */ } };

/* ---------- 질감: 기와 · 한지 창살 · 장대석 ---------- */
function giwaTex() {   // 검회색 기와: 비탈을 따라 내려가는 수키와 줄 · 겹친 암키와 · 빗물 얼룩
  return kitTex("giwa", 256, (g, w, h) => {
    const R = mulberry(101); g.fillStyle = "#5a5f66"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) {
      const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(.18, "rgba(255,255,255,.18)"); gr.addColorStop(.42, "rgba(255,255,255,.05)"); gr.addColorStop(.6, "rgba(0,0,0,.25)"); gr.addColorStop(1, "rgba(0,0,0,.05)"); g.fillStyle = gr; g.fillRect(x, 0, 64, h);
      for (let y = 0; y < h; y += 32) { g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.ellipse(x + 20, y + 30, 16, 4, 0, 0, Math.PI); g.fill(); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x + 6, y + 2, 26, 2); }
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${R() < .5 ? "40,44,48" : "150,150,140"},${R() * .12})`; g.fillRect(R() * w, R() * h, 2 + R() * 10, 2 + R() * 30); }
  });
}
function hanjiTex() {   // 한지 바른 띠살 창: 옅은 미색 종이 + 나무 살
  return kitTex("hanji", 256, (g, w, h) => {
    const R = mulberry(103); g.fillStyle = "#f5eedc"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(190,170,130,${R() * .12})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1); }
    g.fillStyle = "#6a4a32"; for (let x = 0; x <= w; x += 32) g.fillRect(x - 3, 0, 6, h); for (const y of [0, 48, 96, 160, 208, 256]) g.fillRect(0, y - 3, w, 6);
  });
}
function stoneSlabTex() {   // 장대석 기단: 길쭉한 화강암 덩이 · 줄눈
  return kitTex("slab", 256, (g, w, h) => {
    const R = mulberry(107); g.fillStyle = "#8d877c"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -60 : 0; x < w; x += 120) { const v = 170 + R() * 40 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(x + 3, y + 3, 114, 58); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,76,68,${R() * .18})`; g.fillRect(x + 5 + R() * 110, y + 5 + R() * 54, 2, 2); } }
  });
}

/* 우진각 기와지붕: 처마 끝이 살짝 들리고 비탈이 오목한 높이장 메시 + 밑면(서까래 색) */
function giwaRoof(Lx, Dz, ov, rise, lift = .32) {
  const Xe = Lx / 2 + ov, Ze = Dz / 2 + ov, NX = 56, NZ = 34, pos = [], uv = [], idx = [], under = [];
  const hAt = (x, z) => { const dx = Xe - Math.abs(x), dz = Ze - Math.abs(z), d = Math.min(dx, dz), t = clamp(d / Ze, 0, 1);
    const e = 1 - smooth(0, 1.9, d), c = Math.max(Math.pow(Math.abs(x) / Xe, 6), Math.pow(Math.abs(z) / Ze, 6)); return rise * Math.pow(t, 1.35) + e * c * lift; };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const x = -Xe + (i / NX) * 2 * Xe, z = -Ze + (j / NZ) * 2 * Ze, y = hAt(x, z), front = (Ze - Math.abs(z)) < (Xe - Math.abs(x));
    pos.push(x, y, z); uv.push(front ? x * 1.6 : z * 1.6, front ? z : x); under.push(x, y - .14, z); }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const top = new THREE.BufferGeometry(); top.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); top.setIndex(idx); top.computeVertexNormals();
  const bot = new THREE.BufferGeometry(); bot.setAttribute("position", new THREE.Float32BufferAttribute(under, 3)); bot.setIndex(idx.slice().reverse()); bot.computeVertexNormals();
  return { top, bot, hAt, Xe, Ze };
}

/* ---------- 바깥 ---------- */
function realtyExterior(parent) {
  const pad = PADS.find((p) => p.n === 22); if (!pad) return null;
  const S = RLT, { L, D, FL, WH, BZ } = S;
  const G = new THREE.Group(); G.position.set(pad.cx, pad.h, pad.cz); G.rotation.y = -pad.a; parent.add(G); G.updateMatrixWorld(true); S.frame = { G };
  const M = {
    plaster: stdMat("#ffffff", { map: plasterTex(), roughness: .95 }), timber: stdMat("#5a3d2a", { map: plankTex(), roughness: .8 }), timberLt: stdMat("#8a6446", { map: plankTex(), roughness: .8 }),
    slab: stdMat("#ffffff", { map: stoneSlabTex(), roughness: .95 }), giwa: stdMat("#d9dde2", { map: giwaTex(), roughness: .7, side: THREE.DoubleSide }), under: stdMat("#6e4e36", { roughness: .9, side: THREE.DoubleSide }),
    ridge: stdMat("#3e4248", { roughness: .7 }), mortar: stdMat("#efece4", { roughness: .9 }), hanji: stdMat("#ffffff", { map: hanjiTex(), roughness: .9, emissive: col("#ffcf8a"), emissiveIntensity: 0 }),
    alu: stdMat("#3a2a1e", { roughness: .6 }), stone: stdMat("#a59f94", { roughness: .95 }), soil: stdMat("#ffffff", { map: soilTex(), roughness: 1 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }),
    bark: stdMat("#6a5444", { roughness: .95 }), pine: stdMat("#3f6e46", { roughness: .85 }), pineDk: stdMat("#2f5a3a", { roughness: .85 }), wood: stdMat("#8a6446", { map: plankTex(), roughness: .8 }), leaf: stdMat("#5d8a3c", { roughness: .85 }),
    paper: stdMat("#fbf7ee", { roughness: .9 }), red: stdMat("#c94b3b", { roughness: .5 }),
  };
  const add = (geo, mat, x, y, z, p = G, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const lampMat = () => new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .4 });
  const bld = grp(0, 0, BZ);

  // 기단(장대석) · 툇마루 · 댓돌
  add(uvBox(L + 1.2, FL, D + 1.0), M.slab, 0, FL / 2, .1, bld);
  add(uvBox(L + 1.24, .06, D + 1.04), M.slab, 0, FL + .01, .1, bld);
  const deck = grp(0, FL, D / 2 + .05, 0, bld); add(uvBox(L - .1, .1, 1.05), M.timberLt, 0, .3, .52, deck); for (let x = -L / 2 + .4; x < L / 2; x += 1.1) add(uvBox(.14, .3, .14), M.timber, x, .15, .95, deck);
  add(uvBox(1.6, .22, .55), M.slab, 0, .11, D / 2 + 1.55, bld); add(uvBox(1.3, .18, .45), M.slab, 0, FL - .1, D / 2 + 1.25, bld);
  for (const s of [-1, 1]) { const sh = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); sh.scale(.07, .06, .15); add(sh, stdMat("#f4f1ea", { roughness: .6 }), s * .12, FL + .08, D / 2 + 1.25, bld).rotation.y = s * .15; }
  // 기둥 · 도리 · 인방 (짙은 나무) 과 회벽 칸 · 창
  const walls = grp(0, FL, 0, 0, bld), bays = [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5];
  for (const z of [D / 2, -D / 2]) for (const x of bays) add(uvBox(.24, WH, .24), M.timber, x, WH / 2, z, walls);
  for (const x of [-L / 2, L / 2]) for (const z of [-1.1, 1.1]) add(uvBox(.24, WH, .24), M.timber, x, WH / 2, z, walls);
  for (const z of [D / 2, -D / 2]) add(uvBox(L + .3, .3, .28), M.timber, 0, WH + .1, z, walls);
  for (const x of [-L / 2, L / 2]) add(uvBox(.28, .3, D + .3), M.timber, x, WH + .1, 0, walls);
  const panel = (x0, x1, z, side = false) => {   // 회벽 칸 하나: 아래 회벽 · 인방 · 위 한지 창(빛남)
    const w = Math.abs(x1 - x0) - .24, cx = (x0 + x1) / 2, m = (geo, mat, y, h, dz = 0) => { const o = add(geo, mat, side ? z : cx, y, side ? cx : z + dz, walls); if (side) o.rotation.y = Math.PI / 2; return o; };
    m(uvBox(w, .95, .16), M.plaster, .475, .95); m(uvBox(w, .1, .2), M.timber, 1.0, .1);
    const win = m(uvBox(w * .78, 1.05, .08), M.hanji, 1.62, 1.05); S.glow.push(win); m(uvBox(w, .5, .16), M.plaster, 2.35, .5);
    for (const s of [-1, 1]) { const o = add(uvBox(.08, 1.05, .14), M.timber, side ? z : cx + s * (w * .39 + .04), 1.62, side ? cx + s * (w * .39 + .04) : z, walls); void o; }
    m(uvBox(w * .78 + .2, .08, .16), M.timber, 1.07, .08, .02); m(uvBox(w * .78 + .2, .08, .16), M.timber, 2.17, .08, .02);
  };
  panel(-5.5, -3.3, D / 2); panel(3.3, 5.5, D / 2); for (let i = 0; i < 5; i++) panel(bays[i], bays[i + 1], -D / 2);
  for (const x of [-L / 2, L / 2]) { panel(-3.25, -1.1, x, true); panel(-1.1, 1.1, x, true); panel(1.1, 3.25, x, true); }
  // 가운데 세 칸: 유리 미닫이 네 짝 + 매물 쪽지
  const listing = (k) => textCanvasTex(160, 210, (g, w, h) => { const t = [["매매", "윗마을 집터", "볕 잘 듦"], ["전세", "상점가 빈 가게", "큰길 앞"], ["급매", "들섬 밭 한 뙈기", "물 좋음"], ["월세", "포구섬 포차 자리", "바다 앞"], ["매매", "언덕 위 큰집 터", "전망 최고"], ["전세", "판자집 옆 칸", "이웃 좋음"]][k % 6];
    g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2a22"; g.lineWidth = 3; g.beginPath(); g.moveTo(40, 92); g.lineTo(80, 60); g.lineTo(120, 92); g.lineTo(120, 130); g.lineTo(40, 130); g.closePath(); g.stroke(); g.strokeRect(70, 106, 18, 24);
    g.fillStyle = t[0] === "급매" ? "#c94b3b" : "#2f6b55"; g.font = "700 30px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText(t[0], w / 2, 40); g.fillStyle = "#2b2a22"; g.font = "700 19px 'Gowun Dodum', sans-serif"; g.fillText(t[1], w / 2, 160); g.fillStyle = "#6d6656"; g.font = "16px 'Gowun Dodum', sans-serif"; g.fillText(t[2], w / 2, 186); });
  { const dg = grp(0, 0, D / 2 - .02, 0, walls), pw = 6.6 / 4;
    for (let k = 0; k < 4; k++) { const x = -3.3 + pw / 2 + k * pw + .12 * (k % 2 ? -1 : 1), z = k % 2 ? .04 : -.04;
      for (const [fx, fy, fw, fh] of [[-pw / 2 + .04, 1.25, .08, 2.5], [pw / 2 - .04, 1.25, .08, 2.5], [0, .06, pw, .12], [0, 2.47, pw, .08], [0, .95, pw, .06]]) add(uvBox(fw, fh, .06), M.alu, x + fx, fy, z, dg);
      const gl = add(new THREE.PlaneGeometry(pw - .1, 2.3), glassMat(), x, 1.28, z, dg, false); S.glow.push(gl);
      for (let c = 0; c < 2; c++) if ((k + c) % 3 !== 2) add(new THREE.PlaneGeometry(.32, .42), new THREE.MeshStandardMaterial({ map: listing(k * 2 + c), roughness: .9 }), x + (c - .5) * .42, 1.62 - c * .5, z + .035, dg, false).rotation.z = (k + c) % 2 ? .04 : -.05; } }
  // 현판 「복덕방」
  { const hp = textCanvasTex(1024, 220, (g, w, h) => { g.fillStyle = "#3e2a1c"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a356"; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = "#f3e6c4"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 120px 'Gowun Batang', serif"; g.fillText("복 덕 방", w / 2, 92); g.font = "700 34px 'Gowun Dodum', sans-serif"; g.fillStyle = "#d9c08a"; g.fillText("윗마을 부동산 · 집 · 땅 · 가게", w / 2, 175); });
    add(new THREE.BoxGeometry(3.4, .74, .08), [M.timber, M.timber, M.timber, M.timber, new THREE.MeshStandardMaterial({ map: hp, roughness: .6 }), M.timber], 0, FL + WH - .02, D / 2 + .2, bld); }
  // 지붕 · 용마루 · 추녀마루 · 서까래 끝
  const eY = FL + WH + .2, R = giwaRoof(L, D, 1.15, 2.05); const roof = grp(0, eY, 0, 0, bld);
  add(R.top, M.giwa, 0, 0, 0, roof); add(R.bot, M.under, 0, 0, 0, roof, false);
  const rl = R.Xe - R.Ze, ry = R.hAt(0, 0);
  add(uvBox(2 * rl + .6, .34, .4), M.ridge, 0, ry + .16, 0, roof); add(uvBox(2 * rl + .62, .1, .42), M.mortar, 0, ry + .03, 0, roof);
  for (const s of [-1, 1]) { const e = add(uvBox(.42, .5, .44), M.ridge, s * (rl + .35), ry + .38, 0, roof); e.rotation.z = -s * .35; }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {   // 추녀마루: 용마루 끝 → 처마 귀
    const ax = sx * rl, az = 0, bx = sx * (R.Xe - .15), bz = sz * (R.Ze - .15), A = new THREE.Vector3(ax, ry + .12, az), Bv = new THREE.Vector3(bx, R.hAt(bx, bz) + .12, bz), len = A.distanceTo(Bv);
    const m = add(uvBox(.26, .22, len), M.ridge, (A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2, roof); m.lookAt(roof.localToWorld(Bv.clone())); }
  for (const sz of [-1, 1]) for (let x = -R.Xe + .5; x < R.Xe - .5; x += .38) {   // 처마 밑 서까래 끝 (앞 · 뒤)
    const z0 = sz * (D / 2 + .1), z1 = sz * (R.Ze - .1), y0 = R.hAt(x, z0) - .2, y1 = R.hAt(x, z1) - .18, len = Math.hypot(z1 - z0, y1 - y0);
    const c = add(new THREE.CylinderGeometry(.045, .05, len, 6), M.under, x, (y0 + y1) / 2, (z0 + z1) / 2, roof, false); c.rotation.x = Math.PI / 2 + Math.atan2(y1 - y0, Math.abs(z1 - z0)) * -sz; }
  // 굴뚝(돌) · 처마 등
  add(uvBox(.6, 1.3, .6), M.slab, -L / 2 - .9, .65, -D / 2 + .6, bld); add(new THREE.CylinderGeometry(.18, .2, .6, 10), M.slab, -L / 2 - .9, 1.6, -D / 2 + .6, bld);
  { const lt = add(new THREE.CylinderGeometry(.13, .16, .3, 8), lampMat(), 2.4, FL + WH - .25, D / 2 + .9, bld, false); S.glow.push(lt); const pl = new THREE.PointLight(0xffc77a, 0, 8, 1.5); pl.position.set(2.4, FL + WH - .5, D / 2 + 1.2); bld.add(pl); S.lamps.push(pl); }

  // 마당: 흙 · 판석 디딤길 · 돌담(기와) · 일각대문 · 소나무 · 화단 · 평상 바둑 · 외등 · 입간판
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(21, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); yard.position.set(0, .04, 1.2); yard.receiveShadow = true; G.add(yard);
  { const Rn = mulberry(23); for (let i = 0; i < 7; i++) { const z = 8.4 - i * 1.0, x = (Rn() - .5) * .25; const st = new THREE.CylinderGeometry(.42, .45, .08, 7); const m = add(st, M.stone, x, .04, z); m.scale.set(1 + Rn() * .25, 1, .8); m.rotation.y = Rn() * 3; } }
  const WALLZ = 8.8, wallRun = (x0, z0, x1, z1) => {   // 돌담: 둥근 막돌 세 켜 + 흙 줄눈 + 기와 갓
    const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), Rn = mulberry((x0 * 13 + z0 * 7) | 0), wg = grp((x0 + x1) / 2, 0, (z0 + z1) / 2, -ang);
    add(uvBox(len, .9, .5), stdMat("#9a8a70", { map: soilTex(), roughness: 1 }), 0, .45, 0, wg);
    const stones = []; for (let r = 0; r < 3; r++) for (let x = -len / 2 + .2; x < len / 2; x += .34 + Rn() * .12) stones.push([x, .16 + r * .3, (Rn() - .5) * .06, .2 + Rn() * .06, .14 + Rn() * .04, .27, Rn() * 3]);
    for (const sd of [-1, 1]) instanced(wg, ROCKGEO(), M.stone, stones.map((q) => [q[0], q[1], sd * .23 + q[2], q[3], q[4], q[5], q[6]]), true);
    const cap = add(uvBox(len + .1, .14, .78), M.giwa, 0, 1.0, 0, wg); void cap; add(uvBox(len + .1, .12, .2), M.ridge, 0, 1.1, 0, wg); };
  wallRun(-10.6, WALLZ, -1.5, WALLZ); wallRun(1.5, WALLZ, 10.6, WALLZ); wallRun(-10.6, WALLZ, -10.6, -7.5); wallRun(10.6, WALLZ, 10.6, -7.5); wallRun(-10.6, -7.5, 10.6, -7.5);
  { const gt = grp(0, 0, WALLZ); for (const s of [-1, 1]) { add(uvBox(.26, 2.3, .26), M.timber, s * 1.45, 1.15, 0, gt); add(uvBox(.5, .3, .5), M.slab, s * 1.45, .15, 0, gt); }
    add(uvBox(3.3, .2, .3), M.timber, 0, 2.3, 0, gt); const gr = giwaRoof(2.9, .5, .45, .55, .2); const rg = grp(0, 2.42, 0, 0, gt); add(gr.top, M.giwa, 0, 0, 0, rg); add(gr.bot, M.under, 0, 0, 0, rg, false); add(uvBox(2.2, .16, .2), M.ridge, 0, gr.hAt(0, 0) + .08, 0, rg);
    for (const s of [-1, 1]) { const dr = add(uvBox(1.35, 1.9, .06), M.timberLt, s * 1.6, 1.0, .5, gt); dr.rotation.y = s * 1.2; } }   // 활짝 열어 둔 대문 두 짝
  realtyPine(G, M, -7.2, 0, 4.6);
  { const Rn = mulberry(9), cols = ["#c8323c", "#e04d5a", "#f2a13a", "#f6d25b"]; for (const s of [-1, 1]) { const bed = grp(s * 6.2, 0, 8.0); add(uvBox(5.5, .2, .9), M.slab, 0, .1, 0, bed); add(uvBox(5.3, .05, .7), M.soil, 0, .21, 0, bed);
      for (let i = 0; i < 26; i++) { const x = (Rn() - .5) * 5, z = (Rn() - .5) * .5; add(new THREE.CylinderGeometry(.012, .016, .3, 4), M.leaf, x, .36, z, bed, false); const f = add(new THREE.SphereGeometry(.07, 8, 6), stdMat(cols[i % 4], { roughness: .7 }), x, .52, z, bed, false); f.scale.set(1, 1.5, .7); } } }
  { const ps = grp(5.3, 0, 4.4, -.25);   // 평상 · 바둑 · 이웃 둘
    placeModel(ps, "island-pyeongsang", { height: .9, fallback: (g) => { const m = new THREE.Mesh(uvBox(2, .1, 1.4), M.timberLt); m.position.y = .45; g.add(m); } });
    placeModel(ps, "realty-baduk", { pos: [0, .56, 0], height: .42, fallback: (g) => { const m = new THREE.Mesh(uvBox(.6, .25, .6), stdMat("#d9b072")); m.position.y = .12; g.add(m); } });
    const npc = (k, x, z, ry, over) => { const c = makeCritter(critParams(k, { unit: .42, outline: .02, ...over })); c.root.position.set(x, 0, z); c.root.rotation.y = ry; ps.add(c.root); S.players = S.players || []; S.players.push(c); };
    npc("bear", -1.45, 0, Math.PI / 2, { body: "#b9a28c", blinkSeed: 1.7 }); npc("puppy", 1.45, .1, -Math.PI / 2, { body: "#efe6d6", ear: "#8a6446", tailCol: "#8a6446", blinkSeed: 2.9 }); }
  { const lp = grp(-2.6, 0, 9.6); add(new THREE.CylinderGeometry(.06, .08, 2.6, 8), M.iron, 0, 1.3, 0, lp); add(uvBox(.5, .05, .05), M.iron, .2, 2.5, 0, lp);
    const lt = add(new THREE.BoxGeometry(.26, .34, .26), lampMat(), .42, 2.25, 0, lp, false); S.glow.push(lt); add(new THREE.ConeGeometry(.24, .16, 4), M.iron, .42, 2.5, 0, lp).rotation.y = Math.PI / 4;
    const pl = new THREE.PointLight(0xffc77a, 0, 12, 1.5); pl.position.set(.42, 2.1, 0); lp.add(pl); S.lamps.push(pl); }
  { const ab = grp(2.8, 0, 10.0, -.3), board = textCanvasTex(256, 320, (g, w, h) => { g.fillStyle = "#2f3e33"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a6446"; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.fillStyle = "#f3eedc"; g.textAlign = "center"; g.font = "700 34px 'Gowun Batang', serif"; g.fillText("오늘의 매물", w / 2, 52);
      g.font = "24px 'Gowun Dodum', sans-serif"; ["윗마을 집터 8칸", "상점가 빈 가게", "들섬 밭 한 뙈기", "포구섬 포차 자리"].forEach((t, i) => g.fillText("· " + t, w / 2, 110 + i * 46)); g.fillStyle = "#f2a13a"; g.font = "700 22px 'Gowun Dodum', sans-serif"; g.fillText("상담 환영 · 차 한잔", w / 2, 296); });
    for (const s of [-1, 1]) { const b = add(new THREE.BoxGeometry(.62, .8, .04), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: board }), new THREE.MeshStandardMaterial({ map: board })], 0, .45, s * .14, ab); b.rotation.x = s * .2; } }
  { const mb = grp(-1.95, 0, 9.3); add(uvBox(.08, 1.0, .08), M.timber, 0, .5, 0, mb); add(softBox(.34, .24, .22, .04), stdMat("#3f7d74", { roughness: .5 }), 0, 1.1, 0, mb); add(uvBox(.18, .02, .01), M.iron, 0, 1.15, .115, mb); }

  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 22, name: "윗마을 복덕방", isle: "main", pos: w(0, eY + 3.6, BZ), obj: G });
  S.ext = { G, bld }; return { group: G, door: w(0, 0, BZ + D / 2 + 9), doorYaw: G.rotation.y };
}
function realtyPine(g, M, x, y, z) {   // 굽은 소나무: 비스듬히 휜 줄기 마디 · 넓적한 잎 덩이 층
  const R = mulberry(61), tg = new THREE.Group(); tg.position.set(x, y, z); g.add(tg);
  let p = new THREE.Vector3(0, 0, 0), dir = new THREE.Vector3(.25, 1, .1).normalize(); const pts = [p.clone()];
  for (let i = 0; i < 6; i++) { dir.add(new THREE.Vector3((R() - .45) * .5, 0, (R() - .5) * .35)).normalize(); p = p.clone().addScaledVector(dir, .9 + R() * .3); pts.push(p.clone()); }
  const trunk = new THREE.Mesh(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => .32 * (1 - u * .65), 40, 10), M.bark); trunk.castShadow = true; tg.add(trunk);
  const tip = pts[pts.length - 1];
  for (let i = 0; i < 9; i++) { const base = pts[3 + (i % 4)], a = R() * 6.28, d = 1.0 + R() * 1.6, s = .9 + R() * .6, geo = new THREE.SphereGeometry(s, 12, 8), q = geo.attributes.position;
    for (let k = 0; k < q.count; k++) { const f = 1 + (vnoise(q.getX(k) * 2 + i, q.getY(k), q.getZ(k) * 2) - .5) * .5; q.setXYZ(k, q.getX(k) * f * 1.3, q.getY(k) * f * .38, q.getZ(k) * f * 1.3); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, i % 2 ? M.pine : M.pineDk); m.position.set(base.x + Math.cos(a) * d, base.y + .5 + R() * .5, base.z + Math.sin(a) * d); m.castShadow = true; m.receiveShadow = true; tg.add(m); }
  const crown = new THREE.SphereGeometry(1.3, 12, 8); crown.scale(1.5, .45, 1.4); const c = new THREE.Mesh(crown, M.pine); c.position.copy(tip).add(new THREE.Vector3(0, .3, 0)); c.castShadow = true; tg.add(c);
}
function realtyExteriorUpdate(t, hr, light, night) {
  for (const m of RLT.glow) m.material.emissiveIntensity = night * (m.material.map && m.material.map === KTEX.hanji ? 1.2 : m.geometry.type === "PlaneGeometry" ? .9 : 2.4);
  for (const l of RLT.lamps) l.intensity = night * 7;
  if (RLT.players) for (const c of RLT.players) { c.setLight(clamp(.35 + light * .68, .35, 1)); c.animate(t); }
}

/* ---------- 안: 사무실(마루 · 봉당) ---------- */
function realtyInterior() {
  const S0 = RLT, { L, D } = S0, IL = L - .5, ID = D - .5, WH = 2.6, T = .2;
  const S = new THREE.Scene(), I = { scene: S, title: "윗마을 복덕방", uiClass: "rltUI", target: new THREE.Vector3(1.1, .7, .3), yaw0: -.2, pitch0: .82, dist0: 12.5, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [5.5, 18] }, walls: [], glow: [], npcs: [], views: [] };
  const M = {
    plaster: stdMat("#ffffff", { map: plasterTex(), roughness: .95 }), timber: stdMat("#5a3d2a", { map: plankTex(), roughness: .8 }), maru: stdMat("#c79a62", { map: plankTex(), roughness: .55 }), slab: stdMat("#ffffff", { map: stoneSlabTex(), roughness: .9 }),
    hanji: stdMat("#ffffff", { map: hanjiTex(), roughness: .9, emissive: col("#fff2d6"), emissiveIntensity: .25 }), felt: stdMat("#3f6b4a", { roughness: .95 }), wood: stdMat("#8a5a36", { map: plankTex(), roughness: .6 }), dark: stdMat("#4a3022", { map: plankTex(), roughness: .7 }),
    brass: stdMat("#c9a356", { metalness: .7, roughness: .35 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }), cream: stdMat("#f3ecd9", { roughness: .8 }), leaf: stdMat("#5d8a3c", { roughness: .85 }), red: stdMat("#b8382c", { roughness: .6 }),
    paper: stdMat("#fbf7ee", { roughness: .9 }), giwa: stdMat("#d9dde2", { map: giwaTex(), roughness: .7 }), glassC: new THREE.MeshStandardMaterial({ color: col("#dfeef2"), transparent: true, opacity: .16, roughness: .05, metalness: .2 }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1 })); gnd.position.y = -.6; gnd.scale.set(1.3, 1, 1); S.add(gnd);
  add(uvBox(L + 1.2, .6, D + 1.0), M.slab, 0, -.3, .1);
  add(uvBox(IL, .04, ID - 1.3), M.maru, 0, .02, -.65);                  // 마루 (안쪽)
  add(uvBox(IL, .04, 1.3), M.slab, 0, -.14, ID / 2 - .65); add(uvBox(IL, .16, .1), M.dark, 0, -.06, ID / 2 - 1.3);   // 봉당 (문 앞, 한 단 낮음) · 마루 귀틀
  // 벽: 기둥 · 도리 · 회벽 · 한지 창 · 창밖. 앞벽은 유리 미닫이(쪽지 뒷면)
  const W = {}, mk = (key, n, build, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; build(full); const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .3, T), M.dark, s[0], .15, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const outside = (kind) => textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.7, "#e8f1ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#8a7a62"; g.fillRect(0, h * .62, w, h * .1); g.fillStyle = "#4b4f55"; g.fillRect(0, h * .6, w, 8); g.fillStyle = "#7fa36a"; g.fillRect(0, h * .72, w, h * .28); if (kind === "front") { g.fillStyle = "#3f6e46"; g.beginPath(); g.ellipse(w * .2, h * .32, 120, 40, 0, 0, 7); g.fill(); g.fillStyle = "#6a5444"; g.fillRect(w * .2 - 8, h * .36, 16, 70); } else { g.fillStyle = "#5d8a3c"; for (let x = 0; x < w; x += 60) { g.beginPath(); g.arc(x, h * .5, 40, 0, 7); g.fill(); } } });
  const wallBand = (P, x0, x1, z, rot) => {   // 회벽 칸: 아래 회벽 · 인방 · 위 한지 창 · 윗벽
    const w = x1 - x0 - .22, cx = (x0 + x1) / 2, g = grp(0, 0, 0, 0, P), put = (geo, mat, y) => { const m = add(geo, mat, rot ? z : cx, y, rot ? cx : z, g); if (rot) m.rotation.y = Math.PI / 2; return m; };
    put(uvBox(w, .95, .14), M.plaster, .475); put(uvBox(w, .1, .18), M.timber, 1.0); const hw = put(uvBox(w * .78, 1.05, .06), M.hanji, 1.62); I.glow.push(hw); put(uvBox(w, .5, .14), M.plaster, 2.35);
    for (const s of [-1, 1]) { const m = add(uvBox(.07, 1.05, .1), M.timber, rot ? z : cx + s * (w * .39 + .035), 1.62, rot ? cx + s * (w * .39 + .035) : z, g); void m; }
  };
  const posts = (P, xs, z, rot) => { for (const x of xs) add(uvBox(.22, WH, .22), M.timber, rot ? z : x, WH / 2, rot ? x : z, P); add(uvBox(rot ? .26 : IL + .3, .28, rot ? ID + .3 : .26), M.timber, rot ? z : 0, WH + .1, rot ? 0 : z, P); };
  const bays = [-5.25, -3.15, -1.05, 1.05, 3.15, 5.25];
  mk("back", [0, 0, -1], (P) => { posts(P, bays, -ID / 2, false); for (let i = 0; i < 5; i++) wallBand(P, bays[i], bays[i + 1], -ID / 2, false); const v = new THREE.Mesh(new THREE.PlaneGeometry(L + 2, 2.4), new THREE.MeshBasicMaterial({ map: outside("back"), toneMapped: false })); v.position.set(0, 1.6, -D / 2 - 1.2); P.add(v); I.views.push(v); }, [[0, 0, -ID / 2, IL]]);
  mk("left", [-1, 0, 0], (P) => { posts(P, [-3.05, -1.05, 1.05, 3.05], -IL / 2, true); for (const [a, b] of [[-3.05, -1.05], [-1.05, 1.05], [1.05, 3.05]]) wallBand(P, a, b, -IL / 2, true); }, [[-IL / 2, 0, 0, ID, Math.PI / 2]]);
  mk("right", [1, 0, 0], (P) => { posts(P, [-3.05, -1.05, 1.05, 3.05], IL / 2, true); for (const [a, b] of [[-3.05, -1.05], [-1.05, 1.05], [1.05, 3.05]]) wallBand(P, a, b, IL / 2, true); }, [[IL / 2, 0, 0, ID, Math.PI / 2]]);
  mk("front", [0, 0, 1], (P) => { posts(P, bays, ID / 2, false); wallBand(P, bays[0], bays[1], ID / 2, false); wallBand(P, bays[4], bays[5], ID / 2, false);
    for (let k = 0; k < 4; k++) { const pw = 6.3 / 4, x = -3.15 + pw / 2 + k * pw; for (const [fx, fy, fw, fh] of [[-pw / 2 + .04, 1.25, .08, 2.5], [pw / 2 - .04, 1.25, .08, 2.5], [0, .06, pw, .12], [0, 2.47, pw, .08], [0, .95, pw, .06]]) add(uvBox(fw, fh, .06), M.dark, x + fx, fy, ID / 2 + (k % 2 ? .04 : -.04), P);
      add(new THREE.PlaneGeometry(pw - .1, 2.3), M.glassC, x, 1.28, ID / 2, P, false); for (let c = 0; c < 2; c++) if ((k + c) % 3 !== 2) add(new THREE.PlaneGeometry(.32, .42), M.paper, x + (c - .5) * .42, 1.62 - c * .5, ID / 2 - .04, P, false); }
    const v = new THREE.Mesh(new THREE.PlaneGeometry(L + 2, 2.4), new THREE.MeshBasicMaterial({ map: outside("front"), toneMapped: false })); v.position.set(0, 1.6, D / 2 + 1.4); v.rotation.y = Math.PI; P.add(v); I.views.push(v); }, [[-4.2, 0, ID / 2, 2.1], [4.2, 0, ID / 2, 2.1]]);
  // 지적도 (뒤벽 가운데) — 집터 12칸 · 내 집 ★ · 골목
  { const map = textCanvasTex(900, 560, (g, w, h) => drawCadastral(g, w, h, true)); const mg = grp(0, 1.72, -ID / 2 + .17, 0, W.back); I.mapObj = mg;
    add(uvBox(2.7, 1.72, .05), M.dark, 0, 0, -.02, mg); add(new THREE.PlaneGeometry(2.56, 1.58), new THREE.MeshStandardMaterial({ map, roughness: .85 }), 0, 0, .01, mg, false);
    for (const [px, py, c] of [[-.9, .4, "#c94b3b"], [.6, .3, "#3c5a8e"], [.2, -.4, "#e9b52e"], [-.3, .1, "#5f9a6e"]]) add(new THREE.SphereGeometry(.035, 8, 6), stdMat(c, { roughness: .4 }), px, py, .04, mg, false); }
  // 벽시계 (Tripo) · 가훈 액자
  placeModel(W.back, "realty-clock", { pos: [-2.15, 1.25, -ID / 2 + .14], rotY: -Math.PI / 2, height: .95, fallback: (g) => { const m = new THREE.Mesh(uvBox(.4, .9, .12), M.wood); m.position.y = .45; g.add(m); } });
  { const gh = textCanvasTex(512, 200, (g, w, h) => { g.fillStyle = "#f5eedc"; g.fillRect(0, 0, w, h); g.fillStyle = "#2b2a22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 70px 'Gowun Batang', serif"; g.fillText("집은 천천히", w / 2, 92); g.font = "26px 'Gowun Batang', serif"; g.fillStyle = "#8a2b20"; g.fillText("— 토선생", w / 2 + 150, 166); });
    const fr = grp(2.2, 2.0, -ID / 2 + .1, 0, W.back); add(uvBox(1.3, .58, .04), M.dark, 0, 0, -.01, fr); add(new THREE.PlaneGeometry(1.2, .48), new THREE.MeshStandardMaterial({ map: gh, roughness: .9 }), 0, 0, .02, fr, false); }
  // 사장님 책상 (녹색 펠트) · 전화(Tripo) · 주판 · 장부 · 갓 등 · 명패 · 의자
  { const dk = grp(-2.9, 0, -1.25); I.desk = dk; add(uvBox(1.8, .06, .85), M.wood, 0, .76, 0, dk); add(uvBox(1.7, .02, .75), M.felt, 0, .8, 0, dk);
    for (const s of [-1, 1]) add(uvBox(.55, .72, .8), M.dark, s * .6, .37, 0, dk); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { add(uvBox(.46, .18, .02), M.wood, s * .6, .18 + i * .22, .41, dk); add(new THREE.SphereGeometry(.02, 8, 6), M.brass, s * .6, .18 + i * .22, .43, dk, false); }
    placeModel(dk, "realty-phone", { pos: [-.6, .81, -.1], rotY: .35, height: .16, fallback: (g) => { const m = new THREE.Mesh(softBox(.24, .1, .2, .03), stdMat("#1e1e22")); m.position.y = .05; g.add(m); } });
    const ab = grp(.05, .815, .1, .1, dk); add(uvBox(.5, .02, .2), M.dark, 0, .01, 0, ab); for (let r = 0; r < 9; r++) { add(new THREE.CylinderGeometry(.004, .004, .2, 4), M.brass, -.22 + r * .055, .03, 0, ab, false).rotation.x = Math.PI / 2; for (let b = 0; b < 4; b++) add(new THREE.SphereGeometry(.016, 6, 4), M.dark, -.22 + r * .055, .03, -.08 + b * .028 + (b > 0 ? .03 : 0), ab, false); }
    for (let i = 0; i < 4; i++) add(uvBox(.32, .05, .24), stdMat(["#7a3328", "#2f4f6b", "#3f6b4a", "#5a3d2a"][i], { roughness: .8 }), .6, .84 + i * .052, -.15, dk);
    add(uvBox(.3, .02, .22), M.paper, .55, .815, .2, dk, false);
    const lmp = grp(.55, .81, -.28, 0, dk); add(new THREE.CylinderGeometry(.06, .07, .03, 12), M.brass, 0, .015, 0, lmp); add(new THREE.CylinderGeometry(.012, .012, .3, 6), M.brass, 0, .17, 0, lmp);
    add(new THREE.CylinderGeometry(.06, .14, .1, 16, 1, true), stdMat("#2f6b45", { side: THREE.DoubleSide, roughness: .4 }), 0, .32, .04, lmp); const bulb = add(new THREE.SphereGeometry(.035, 8, 6), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 2 }), 0, .29, .04, lmp, false); void bulb;
    I.deskLight = new THREE.PointLight(0xffd49a, 1.4, 3.2, 1.6); I.deskLight.position.set(-2.35, 1.0, -1.45); S.add(I.deskLight);
    const np = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "#3e2a1c"; g.fillRect(0, 0, w, h); g.fillStyle = "#e9d39a"; g.font = "700 34px 'Gowun Batang', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("사장 토선생", w / 2, h / 2 + 2); });
    const pl = add(new THREE.BoxGeometry(.42, .1, .06), [M.dark, M.dark, M.dark, M.dark, new THREE.MeshStandardMaterial({ map: np }), M.dark], -.15, .86, .34, dk); pl.rotation.x = -.35;
    const ch = grp(0, 0, -.75, Math.PI, dk); add(softBox(.55, .08, .5, .03), stdMat("#7a3328", { roughness: .7 }), 0, .48, 0, ch); add(softBox(.55, .55, .08, .03), stdMat("#7a3328", { roughness: .7 }), 0, .78, .24, ch); add(new THREE.CylinderGeometry(.03, .03, .44, 8), M.iron, 0, .23, 0, ch); add(new THREE.CylinderGeometry(.25, .25, .03, 5), M.iron, 0, .02, 0, ch); }
  // 서류 서랍장 (왼벽) · 금고(Tripo)
  { const fc = grp(-IL / 2 + .32, 0, .9, Math.PI / 2, W.left); add(uvBox(1.5, 1.7, .5), M.wood, 0, .85, 0, fc); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { add(uvBox(.32, .28, .02), stdMat(r % 2 ? "#a77b52" : "#9a6f48", { map: plankTex() }), -.54 + c * .36, .2 + r * .32, .26, fc); add(new THREE.SphereGeometry(.018, 6, 4), M.brass, -.54 + c * .36, .2 + r * .32, .28, fc, false); add(uvBox(.14, .05, .005), M.paper, -.54 + c * .36, .28 + r * .32, .27, fc, false); }
    add(uvBox(1.56, .06, .56), M.dark, 0, 1.73, 0, fc); for (let i = 0; i < 6; i++) add(uvBox(.05, .3 + (i % 3) * .04, .24), stdMat(["#c75a4a", "#e9e2cf", "#4f7aa8"][i % 3]), -.5 + i * .09, 1.92, 0, fc); }
  I.safe = placeModel(S, "realty-safe", { pos: [-IL / 2 + .5, 0, -ID / 2 + .5], rotY: Math.PI / 4, height: .95, fallback: (g) => { const m = new THREE.Mesh(softBox(.7, .9, .65, .04), stdMat("#3e5a4a", { metalness: .4, roughness: .5 })); m.position.y = .45; g.add(m); } });
  // 손님 자리: 등나무 의자 둘(Tripo) · 낮은 둥근 탁자 · 보리차 · 난로(Tripo 재사용) · 고양이 낮잠
  for (const [x, z, ry] of [[1.0, -.4, .5], [2.6, -.9, -.6]]) placeModel(S, "realty-chair", { pos: [x, .02, z], rotY: ry, height: .95, fallback: (g) => { const m = new THREE.Mesh(softBox(.6, .45, .6, .05), stdMat("#c9a06a")); m.position.y = .22; g.add(m); } });
  { const tb = grp(1.85, .02, -.15); add(new THREE.CylinderGeometry(.42, .42, .04, 28), M.wood, 0, .46, 0, tb); add(new THREE.CylinderGeometry(.04, .06, .44, 10), M.dark, 0, .22, 0, tb); add(new THREE.CylinderGeometry(.22, .25, .03, 16), M.dark, 0, .015, 0, tb);
    add(new THREE.LatheGeometry([[0, 0], [.08, 0], [.1, .05], [.09, .13], [.04, .17], [0, .18]].map(([r, y]) => new THREE.Vector2(r, y)), 18), stdMat("#d9cdb4", { roughness: .3 }), .1, .48, .05, tb);
    for (const [x, z] of [[-.18, .12], [-.05, -.2]]) { add(new THREE.CylinderGeometry(.04, .035, .07, 12), stdMat("#f4f1ea", { roughness: .3 }), x, .515, z, tb); add(new THREE.CylinderGeometry(.034, .034, .005, 12), stdMat("#a5713a", { roughness: .2 }), x, .548, z, tb, false); } }
  placeModel(S, "island-stove", { pos: [3.8, .02, .9], height: .8, fallback: (g) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.22, .24, .5, 16), M.iron); m.position.y = .25; g.add(m); } });
  add(new THREE.CylinderGeometry(.05, .05, 1.9, 10), M.iron, 3.8, 1.75, .9); I.heat = new THREE.PointLight(0xff8a3c, 1.6, 3.4, 1.6); I.heat.position.set(3.8, .45, 1.2); S.add(I.heat);
  add(softBox(.6, .08, .6, .03), stdMat("#c75a4a", { roughness: .95 }), 3.0, .07, 1.0).rotation.y = .3;
  I.cat = makeCritter(critParams("cat", { unit: .3, outline: .016, eyes: "line", brows: "none", blinkSeed: 9 })); I.cat.root.position.set(3.0, .1, 1.0); I.cat.root.rotation.y = -.6; S.add(I.cat.root);
  // 집 모형 진열장 (오른벽): 다섯 단계 미니어처 + Tripo 기와집 모형
  { const sh = grp(IL / 2 - .3, 0, -1.2, -Math.PI / 2, W.right); I.shelf = sh; add(uvBox(2.1, 1.85, .04), M.dark, 0, .925, -.25, sh); for (const sx of [-1, 1]) add(uvBox(.05, 1.85, .45), M.dark, sx * 1.025, .925, -.05, sh); add(uvBox(2.1, .06, .47), M.dark, 0, 1.85, -.05, sh); add(uvBox(2.1, .1, .45), M.dark, 0, .05, -.05, sh); for (let r = 0; r < 3; r++) add(uvBox(2.0, .04, .42), M.wood, 0, .35 + r * .55, 0, sh);
    add(new THREE.PlaneGeometry(2.0, 1.75), M.glassC, 0, .93, .2, sh, false);
    const st = HOME.st.stage || 0;
    for (let k = 0; k < 5; k++) { const x = -.78 + (k % 3) * .62 + (k > 2 ? .3 : 0), y = k > 2 ? .92 : .37, mg = grp(x, y, 0, 0, sh); realtyMiniHouse(mg, k, M); if (k === st) { add(new THREE.CylinderGeometry(.004, .004, .22, 4), M.iron, .14, .2, .05, mg, false); add(new THREE.PlaneGeometry(.08, .05), stdMat("#c94b3b", { side: THREE.DoubleSide }), .18, .28, .05, mg, false); } }
    placeModel(sh, "realty-diorama", { pos: [0, 1.47, 0], height: .32, fallback: (g) => realtyMiniHouse(g, 2, M) }); }
  placeModel(S, "office-plant", { pos: [-IL / 2 + .55, .02, ID / 2 - 1.75], height: 1.15, fallback: (g) => flowerTub(g, M, 5) });
  // 한지 등 둘 · 빛
  I.lanterns = [[-1.2, .4], [2.2, -1.6]].map(([x, z]) => { add(new THREE.CylinderGeometry(.006, .006, .5, 4), M.iron, x, WH - .05, z, S, false); const b = add(new THREE.BoxGeometry(.4, .42, .4), new THREE.MeshStandardMaterial({ map: hanjiTex(), color: col("#fff6e2"), emissive: col("#ffd9a0"), emissiveIntensity: 1.1, roughness: .9 }), x, WH - .5, z, S, false); void b; const l = new THREE.PointLight(0xffd8a0, 2.4, 8, 1.4); l.position.set(x, WH - .7, z); S.add(l); return l; });
  I.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a6a48, .55); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.2); I.sun.position.set(3, 8, 9); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -9; sc.right = sc.top = 9; sc.near = 1; sc.far = 26; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  // 토선생(토끼 사장님, 동그란 안경 · 조끼) · 두 친구(봉당)
  I.boss = makeCritter(critParams("bunny", { unit: .46, outline: .022, body: "#f3efe8", blinkSeed: 5.2, lips: "smile", vest: "#7a6a4e" })); I.boss.root.position.set(-2.9, .3, -2.05); S.add(I.boss.root);
  { const P = I.boss.params, gm = new THREE.Group(); gm.position.set(P.eyeCX, P.eyeY, P.depth * .98); I.boss.head.add(gm);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.19, .022, 6, 20), M.brass); r.position.x = s * P.eyeGap; gm.add(r); }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, P.eyeGap * 2 - .38, 6), M.brass); br.rotation.z = Math.PI / 2; gm.add(br); }
  I.friends = [["squirrel", 1.2, .6, .5], ["puppy", -1.0, 2.35, -.7]].map(([k, x, z, ry], i) => { const c = makeCritter(critParams(k, { unit: .46, outline: .022, blinkSeed: i * 1.3 })); c.root.position.set(x, z > 1.5 ? -.12 : .02, z); c.root.rotation.y = ry; S.add(c.root); return c; });
  I.update = (dt, hr, t) => {
    const time = performance.now() / 1000, day = t.light, night = t.night;
    S.background = col("#e9e1d2").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .3 + day * .5; I.hemi.color.copy(t.hs); I.sun.intensity = day * 1.3; I.sun.color.copy(t.sun);
    for (const l of I.lanterns) l.intensity = 1.6 + night * 2.6;
    for (const v of I.views) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
    for (const h of I.glow) h.material.emissiveIntensity = .15 + day * .35;
    I.heat.intensity = (.8 + Math.sin(time * 6) * .07 + Math.sin(time * 11) * .05) * 1.8;
    const fk = clamp(.5 + day * .5, .5, 1.05); for (const f of [...I.friends, I.boss, I.cat]) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [...I.friends, I.boss, I.cat]) f.dispose(); RLT.live = null; };
  realtyThings(I);
  RLT.live = I; return I;
}
function realtyMiniHouse(g, k, M) {   // 집 모형: 0 판자집 · 1 블록 집 · 2 툇마루 기와집 · 3 사랑채 있는 집 · 4 언덕 위 큰집
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(uvBox(.42, .02, .3), stdMat("#7fa36a"), 0, .01, 0);
  const wallC = ["#a88e70", "#c9c3b6", "#f1ebde", "#f1ebde", "#f1ebde"][k], roofC = ["#6f97a3", "#8b8f92", "#4b4f55", "#4b4f55", "#4b4f55"][k], W = new THREE.MeshStandardMaterial({ color: col(wallC), roughness: .8 }), Rf = new THREE.MeshStandardMaterial({ color: col(roofC), roughness: .6 });
  const house = (x, z, w, d, h, roofH) => { add(uvBox(w, h, d), W, x, .02 + h / 2, z); const r = add(new THREE.ConeGeometry(Math.hypot(w, d) * .62, roofH, 4), Rf, x, .02 + h + roofH / 2, z); r.rotation.y = Math.PI / 4; r.scale.set(w / d > 1 ? 1.15 : 1, 1, w / d > 1 ? .8 : 1); };
  if (k === 4) { add(new THREE.SphereGeometry(.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), stdMat("#7fa36a"), 0, .01, 0).scale.set(1.05, .4, .75); house(0, 0, .24, .15, .1, .08); }
  else if (k === 3) { house(-.07, -.03, .2, .13, .08, .07); house(.12, .07, .1, .09, .06, .05); }
  else house(0, 0, k === 0 ? .18 : .22, .13, k === 0 ? .07 : .09, k === 0 ? .03 : .07);
  if (M && M.timber && k >= 2) add(uvBox(.24, .015, .04), M.timber, 0, .035, .08);
}
/* 지적도 그리기 (안 벽 · 전용 UI 같이 써요): 집터 12칸 · 골목 · 내 집 ★ · 찜한 칸 */
function drawCadastral(g, w, h, wall) {
  g.fillStyle = "#e9f1e2"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(60,110,80,.18)"; g.lineWidth = 1; for (let x = 0; x < w; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const L = PLAN.lots, cw = w * .18, chh = h * .22, ox = w * .1, oy = h * .16, gap = w * .03;
  g.fillStyle = "#e3d6b8"; g.fillRect(ox - gap, oy + chh + gap * .1, 4 * (cw + gap) + gap, gap * .9); g.fillRect(ox - gap, oy + 2 * chh + gap * 1.1, 4 * (cw + gap) + gap, gap * .9); g.fillRect(ox + 4 * (cw + gap) - gap * .6, oy - gap, gap * .9, 3 * chh + gap * 3);
  for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) { const i = r * L.cols + c, x = ox + c * (cw + gap), y = oy + r * (chh + gap), mine = i === L.mine, pick = RLT.st.picks.includes(i);
    g.fillStyle = mine ? "#f6dccb" : pick ? "#fbe7a1" : "#fbf7ee"; g.fillRect(x, y, cw, chh); g.strokeStyle = mine ? "#d6652a" : "#2f6b55"; g.lineWidth = mine ? 4 : 2; g.setLineDash(mine ? [] : [8, 5]); g.strokeRect(x, y, cw, chh); g.setLineDash([]);
    g.fillStyle = "#2f4a3c"; g.font = `700 ${Math.round(h * .05)}px 'IBM Plex Mono', monospace`; g.textAlign = "left"; g.fillText(String(i + 1).padStart(2, "0"), x + 8, y + h * .06);
    if (mine) { g.fillStyle = "#d6652a"; g.font = `700 ${Math.round(h * .08)}px 'Gowun Batang', serif`; g.textAlign = "center"; g.fillText("★", x + cw / 2, y + chh * .66); }
    else if (pick) { g.fillStyle = "#c94b3b"; g.font = `700 ${Math.round(h * .07)}px 'Gowun Dodum', sans-serif`; g.textAlign = "center"; g.fillText("♥", x + cw / 2, y + chh * .66); } }
  g.fillStyle = "#2f4a3c"; g.textAlign = "left"; g.font = `700 ${Math.round(h * .065)}px 'Gowun Batang', serif`; g.fillText("윗마을 주택가 지적도", w * .04, h * .09);
  g.font = `${Math.round(h * .04)}px 'Gowun Dodum', sans-serif`; g.fillStyle = "#6d6656"; g.textAlign = "right"; g.fillText(wall ? "★ 내 집  · 빈 터" : "칸을 눌러 봐요", w * .96, h * .09);
  g.strokeStyle = "#2f4a3c"; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .93, h * .9); g.lineTo(w * .93, h * .78); g.stroke(); g.beginPath(); g.moveTo(w * .915, h * .81); g.lineTo(w * .93, h * .78); g.lineTo(w * .945, h * .81); g.stroke(); g.fillStyle = "#2f4a3c"; g.textAlign = "center"; g.fillText("북", w * .93, h * .95);
}

/* ---------- 전용 UI: 복덕방 장부 ---------- */
function realtyLotInfo(i) {   // 칸마다 성격: 볕(아랫줄이 남향) · 전망(오른쪽이 바다) · 넓이 · 값
  const L = PLAN.lots, r = Math.floor(i / L.cols), c = i % L.cols, lot = LOTS.find((l) => l.i === i) || { w: 27.6, d: 22.7 };
  const area = Math.round(lot.w * lot.d / 3.3), sun = ["보통", "좋음", "아주 좋음"][r], view = ["마을", "공원", "언덕", "바다"][c], near = ["윗마을 공원", "판자집 골목", "동사무소", "바닷가 비탈"][c];
  const price = Math.round((area * (3 + r) * (c === 3 ? 1.4 : 1)) / 10) * 10;
  return { area, sun, view, near, price, row: r, col: c };
}
/* ---------- 건물 안에서 직접: 지적도(1인칭 · 찜) · 토선생(집 늘리기 계약서 1인칭 · 매물 쪽지) · 진열장 · 금고 ---------- */
const RLT_ADS = [
  { k: "매매", t: "윗마을 집터 8칸", p: "칸마다 달라요", say: "판자집 옆 칸들이에요. 볕은 아랫줄이 제일 좋고, 오른쪽 끝은 바다가 보여요.", go: { x: 466, y: 212, d: 70 } },
  { k: "전세", t: "상점가 빈 가게", p: "보증금 3,000만 원", say: "큰길 앞 가게 자리. 낚시 상점이 벌써 들어왔지요.", go: { x: 470, y: 330, d: 90 } },
  { k: "급매", t: "들섬 밭 한 뙈기", p: "1,200만 원", say: "물 좋고 바람 좋은 밭이에요. 주인이 도시로 간다고 급하게 내놨어요.", go: { x: 852, y: 346, d: 110 } },
  { k: "월세", t: "포구섬 포차 자리", p: "월 30만 원", say: "저녁이면 불이 들어올 자리예요. 바다 냄새 맡으며 장사하기 좋지요.", go: { x: 300, y: 500, d: 90 } },
  { k: "나중", t: "모래톱 바닷가 오두막", p: "아직 안 나왔어요", say: "모래톱역이 생기면 내놓을 거예요. 미리 찜해 둬도 좋아요.", go: { x: 652, y: 600, d: 90 } },
  { k: "나중", t: "언덕 위 큰집 터", p: "언젠가", say: "마을이 다 내려다보여요. 여기까지는 천천히 오세요. 허허.", go: { x: 555, y: 175, d: 90 } },
];
function realtyReqs() {
  const days = HOME.st.since ? Math.max(1, Math.floor((Date.now() - HOME.st.since) / 864e5) + 1) : 1;
  return [{ t: "이 섬에서 사흘 살기", ok: days >= 3, v: `${Math.min(days, 3)} / 3일` }, { t: "동사무소에서 전입 신고", ok: !!(OFC.st && OFC.st.reg), v: OFC.st && OFC.st.reg ? "했어요" : "아직" },
    { t: "이웃 게시판에 쪽지 하나", ok: !!(OFC.st && OFC.st.notes && OFC.st.notes.length), v: `${OFC.st && OFC.st.notes ? OFC.st.notes.length : 0}장` }, { t: "어촌역 스탬프 찍기", ok: !!(STN.st && STN.st.stamps && STN.st.stamps.eochon), v: STN.st && STN.st.stamps && STN.st.stamps.eochon ? "찍었어요" : "아직" }];
}
function realtyThings(I) {
  const st = RLT.st, cur = () => HOME.st.stage || 0, booked = () => !!(st.contract && st.contract.stage > cur());
  thing(I, I.mapObj, { label: "지적도", info: () => ({ cat: "벽 지도", color: "#2f6b55", title: "윗마을 주택가 지적도", desc: `집터 12칸. ★은 지금 사는 판자집이에요.${st.picks.length ? ` 찜한 칸 ${st.picks.map((i) => i + 1).join(" · ")}번.` : ""}`, actions: [{ label: "가까이 보기", run: () => realtyMapPaper(I) }] }) });
  const talk = () => ({ cat: "사장님", color: "#7a3328", title: "토선생", desc: booked() ? `“${HOME_STAGES[st.contract.stage][0]} 공사 예약해 뒀어요. 목수 아저씨가 곧 와요.”` : "“집은 천천히 늘려도 돼요. 차 한잔 하고 가요.”",
    actions: [{ label: booked() ? "계약서 다시 보기" : "집 늘리기 상담", run: () => realtyContract(I) }, { label: "매물 쪽지 보기", primary: false, run: () => realtyAds(I) }] });
  thing(I, I.boss.root, { label: "토선생", info: talk });
  thing(I, I.desk, { label: "사장님 책상", info: () => ({ ...talk(), cat: "책상", title: "토선생 책상", desc: "장부 · 전화 · 주판 · 매물 쪽지 묶음이 놓여 있어요." }) });
  thing(I, I.shelf, { label: "집 모형 진열장", info: () => ({ cat: "진열장", color: "#8a6446", title: "집이 자라는 다섯 단계", desc: HOME_STAGES.map(([n], i) => (i === cur() ? `<b>▶ ${n}</b>` : n)).join(" → "), meta: booked() ? `${HOME_STAGES[st.contract.stage][0]} 공사 예약됨` : "지금 판자집" }) });
  if (I.safe) thing(I, I.safe, { label: "금고", info: () => ({ cat: "금고", color: "#3e5a4a", title: "초록 무쇠 금고", desc: "“계약서는 여기 넣어 둬요. 다이얼 번호는 비밀!”" }) });
}
function realtyMapPaper(I) {   // 1인칭 지적도: 칸을 누르면 넓이 · 볕 · 전망 · 값, 찜 핀
  const st = RLT.st, L = PLAN.lots; let sel = null;
  const P0 = new THREE.Vector3(); I.mapObj.getWorldPosition(P0);
  ixPaper(I, { focus: P0, dist: 2.3, pitch: .12, yaw: 0, wide: true, build: (sheet, P) => {
    P.title("윗마을 주택가 지적도", "★ 내 집 · ♥ 찜");
    const box = P.text("", "");
    const draw = () => {
      const cw = 64, chh = 54, gap = 9, ox = 14, oy = 30;
      let svg = `<svg viewBox="0 0 320 230" style="width:100%;height:auto;display:block;border:2px solid #2f4a3c;border-radius:4px;background:#e9f1e2"><rect x="${ox - 6}" y="${oy + chh + 1}" width="${4 * (cw + gap) + 4}" height="${gap - 2}" fill="#e3d6b8"/><rect x="${ox - 6}" y="${oy + 2 * chh + gap + 1}" width="${4 * (cw + gap) + 4}" height="${gap - 2}" fill="#e3d6b8"/>`;
      for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) { const i = r * L.cols + c, x = ox + c * (cw + gap), y = oy + r * (chh + gap), mine = i === L.mine, pick = st.picks.includes(i), on = sel === i;
        svg += `<g data-lot="${i}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${cw}" height="${chh}" rx="2" fill="${mine ? "#f6dccb" : pick ? "#fbe7a1" : "#fbf7ee"}" stroke="${on ? "#7a3328" : mine ? "#d6652a" : "#2f6b55"}" stroke-width="${on || mine ? 2.4 : 1.2}" stroke-dasharray="${on || mine ? "" : "4 3"}"/><text x="${x + 5}" y="${y + 12}" font-size="9" font-family="monospace" fill="#2f4a3c">${String(i + 1).padStart(2, "0")}</text>${mine ? `<text x="${x + cw / 2}" y="${y + chh * .7}" font-size="20" text-anchor="middle" fill="#d6652a">★</text>` : pick ? `<text x="${x + cw / 2}" y="${y + chh * .7}" font-size="18" text-anchor="middle" fill="#c94b3b">♥</text>` : ""}</g>`; }
      svg += `</svg>`;
      let card = `<p class="pText">칸을 눌러 집터를 봐요.</p>`;
      if (sel !== null) { const f = realtyLotInfo(sel), mine = sel === L.mine, pick = st.picks.includes(sel);
        card = `<p class="pText"><b>${String(sel + 1).padStart(2, "0")}번 집터</b> · ${f.area}평 · 볕 ${f.sun} · 전망 ${f.view} · ${f.near} 가까이${mine ? " · <b>지금 사는 곳</b>" : ` · 약 ${f.price.toLocaleString()}만 원 <button type="button" class="opt" data-pin aria-pressed="${pick}">${pick ? "♥ 핀 뽑기" : "♡ 찜 핀 꽂기"}</button>`}</p>`; }
      box.innerHTML = svg + card;
    };
    box.addEventListener("click", (e) => { const g = e.target.closest("[data-lot]"); if (g) { e.stopPropagation(); sel = +g.dataset.lot; draw(); return; }
      if (e.target.closest("[data-pin]")) { e.stopPropagation(); const k = st.picks.indexOf(sel); if (k >= 0) st.picks.splice(k, 1); else { if (st.picks.length >= 3) st.picks.shift(); st.picks.push(sel); } rltSave(); draw(); } });
    draw(); P.done("일어나기", P.close);
  } });
}
function realtyContract(I) {   // 1인칭 건축 계약서: 조건 확인 · 서명 · 내 도장
  const st = RLT.st, cur = HOME.st.stage || 0, next = Math.min(cur + 1, HOME_STAGES.length - 1), booked = !!(st.contract && st.contract.stage > cur), R = realtyReqs(), all = R.every((x) => x.ok); let signed = false, stamped = false, bot = null;
  const P0 = new THREE.Vector3(); I.desk.getWorldPosition(P0); P0.y = .85;
  ixPaper(I, { focus: P0, dist: 1.7, pitch: 1.2, build: (sheet, P) => {
    P.title("건 축 계 약 서", "윗마을 복덕방");
    if (cur >= HOME_STAGES.length - 1) { P.text("더 늘릴 집이 없어요. 언덕 위 큰집에서 오래오래 사세요."); P.done("일어나기", P.close); return; }
    P.row("지금 집", escHTML(HOME_STAGES[cur][0])); P.row("늘릴 집", `<b>${escHTML(HOME_STAGES[next][0])}</b> <small style="color:#6d7f78">${escHTML(HOME_STAGES[next][1])}</small>`);
    P.row("조건", `<ul style="list-style:none;margin:0;padding:0;display:grid;gap:3px;width:100%">${R.map((x) => `<li style="display:flex;justify-content:space-between;gap:8px"><span>${x.ok ? "✔" : "○"} ${escHTML(x.t)}</span><em style="font-style:normal;color:#6d7f78">${x.v}</em></li>`).join("")}</ul>`);
    if (booked) { P.row("계약", `${st.contract.date} 예약 · 공사는 목수 아저씨가 와서 해요`); P.text("실제 집 공사는 다음 업데이트에서 이어져요."); P.done("일어나기", P.close); return; }
    if (!all) { P.text("토선생: “조건을 다 채우면 그때 도장 찍어요. 천천히 하세요, 허허.”"); P.done("일어나기", P.close); return; }
    P.text(`위 사람은 ${escHTML(HOME_STAGES[cur][0])}을 <u>${escHTML(HOME_STAGES[next][0])}</u>(으)로 늘리기로 하고 윗마을 복덕방이 이를 맡는다.`);
    P.row("계약자", P.sign(() => { signed = true; chk(); }));
    const chk = () => { if (bot) bot.set(signed && stamped, signed && stamped ? "토선생 도장은 이미 찍혀 있어요" : [!signed && "서명", !stamped && "도장"].filter(Boolean).join(" · ") + "이 필요해요"); };
    bot = P.done("계약하기", () => { st.contract = { stage: next, date: new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10) }; rltSave(); P.fly(() => { P.close(); toast(`${HOME_STAGES[next][0]} 공사를 예약했어요`); }); }, false);
    P.stamp(() => ((OFC.st && OFC.st.reg && OFC.st.reg.name) || "주민").slice(0, 3), () => { stamped = true; chk(); }); chk();
  } });
}
function realtyAds(I) {   // 1인칭 매물 쪽지 묶음: 고르면 토선생 설명 · 현장 보러 가기
  let focus = -1; const P0 = new THREE.Vector3(); I.desk.getWorldPosition(P0); P0.y = .85;
  ixPaper(I, { focus: P0, dist: 1.7, pitch: 1.2, wide: true, build: (sheet, P) => {
    P.title("오늘의 매물 쪽지", "토선생");
    const box = P.text("", "");
    const draw = () => { box.innerHTML = `<div class="corkView" style="background:#dfeef2">${RLT_ADS.map((a, i) => `<div class="nt" data-ad="${i}" style="--bg:#fbf7ee;--r:${((i * 37) % 9 - 4) * .8}deg;--pc:${a.k === "급매" ? "#c94b3b" : "#2f6b55"};cursor:pointer;${focus === i ? "outline:2px solid #7a3328" : ""}"><i></i><b style="color:${a.k === "급매" ? "#c94b3b" : "#2f6b55"}">${a.k}</b><br>${escHTML(a.t)}<small>${escHTML(a.p)}</small></div>`).join("")}</div>${focus >= 0 ? `<p class="pText">토선생: “${escHTML(RLT_ADS[focus].say)}”</p>` : '<p class="pText">쪽지를 누르면 토선생이 설명해 줘요.</p>'}`; bot.set(focus >= 0, ""); };
    box.addEventListener("click", (e) => { const n = e.target.closest("[data-ad]"); if (!n) return; e.stopPropagation(); focus = +n.dataset.ad; draw(); });
    const bot = P.done("현장 보러 가기 →", () => { const a = RLT_ADS[focus].go; P.close(); exitBuilding(); setTimeout(() => goTo({ id: "", x: (a.x - 500) * U, z: (a.y - 350) * U, dist: a.d, pitch: .55, yaw: CAM.yaw }, 2.2), 900); }, false);
    draw();
  } });
}

BUILDINGS.push({ id: "realty", name: "윗마을 복덕방", isle: "main", plots: [22], settle: true, desc: "기와지붕 작은 한옥 부동산. 토선생이 집터 지도를 펴 놓고 기다려요. 마당 평상에선 이웃들이 바둑을 둬요.", exterior: realtyExterior, interior: realtyInterior, ui: null });
