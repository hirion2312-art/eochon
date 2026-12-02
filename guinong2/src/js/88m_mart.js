/* ===================== 건물 ⑤ 섬마을마트 (들섬) =====================
   들섬 큰길 남쪽(터 24). 큰길에서 바로 들어오는 앞마당(보도블록 · 주차 칸)이 있고, 가게는 터 안쪽에서 큰길을 바라봐요.
   바깥: 크림색 판벽 단층 가게 — 통유리 앞면 · 자동문 · 초록 줄무늬 차양 · 「섬마을마트」 간판(밤에 불) · 옥상 난간 · 실외기 · 물탱크,
         동쪽에 붙은 작은 비닐하우스(씨앗 · 모종), 앞마당엔 채소 · 과일 상자 매대 · 아이스크림 냉동고 · 쇼핑카트 보관대 · 쌀 · 비료 포대 팔레트 ·
         배달 스쿠터 · 「오늘 특가」 깃발 · 벤치 · 가로등 · 주차 칸.
   안: 데코타일 바닥 · 형광등 · 진열대 세 줄(물건은 색 상자 묶음) · 음료 냉장고 벽(밤에 빛) · 채소 코너 · 씨앗 회전 진열대 · 계산대(금전등록기 · 저울) ·
       장바구니 더미 · 구역 간판 · 곰 사장님(초록 앞치마) · 장 보는 이웃.
   전용 UI 「장보기 수첩」: 장보기(먹거리 · 살림 · 씨앗) → 장바구니 · 씨앗 달력(지금 심기 좋은 것) · 계산대(영수증 · 적립 도장 카드 10칸 → 선물).
   돈은 아직 없어요(사용자 결정 2026-12-01): 값은 보여 주되 계산하면 「살림 바구니」에 담기고 적립 도장을 찍어요. 기록 g2.mart.v1 */
const MART = {
  st: { cart: {}, bag: {}, stamps: 0, gifts: 0, receipts: 0 },
  W: 24, D: 13, H: 4.2, BZ: -5.5,
  glow: [], lamps: [], sign: null, frame: null, live: null,
};
try { const s = JSON.parse(localStorage.getItem("g2.mart.v1") || "null"); if (s) MART.st = { ...MART.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const martSave = () => { try { localStorage.setItem("g2.mart.v1", JSON.stringify(MART.st)); } catch (e) { /* 무시 */ } };

const MART_ITEMS = [   // [id, 이름, 값(원), 갈래, 색, 한 줄]
  ["tofu", "두부 한 모", 1500, "food", "#f3efe2", "옆 섬 콩으로 만든 두부"], ["egg", "달걀 한 판", 6900, "food", "#f2d9a8", "들섬 닭들이 낳았어요"], ["milk", "우유 한 팩", 2400, "food", "#dfeaf3", "아침에 들어와요"],
  ["ramen", "라면 다섯 봉", 4200, "food", "#e0533f", "비 오는 날엔 이거죠"], ["apple", "사과 한 봉지", 5000, "food", "#d24b3e", "언덕 과수원 사과"], ["tangerine", "귤 한 봉지", 4000, "food", "#f2a13a", "난로 옆에 두고 까먹어요"],
  ["pegs", "빨래집게", 2000, "home", "#7fb7d9", "판자집 빨랫줄에 딱"], ["gloves", "고무장갑", 1800, "home", "#e8899a", "설거지 · 김장 · 밭일"], ["candle", "양초 두 개", 3000, "home", "#f6e7b8", "바람 부는 밤을 위해"],
  ["cloth", "행주 세 장", 1500, "home", "#f4f1ea", "삶아 쓰는 면 행주"], ["coil", "모기향", 3500, "home", "#5f8a4a", "여름 평상의 냄새"], ["bulb", "전구", 2500, "home", "#fff2b0", "따뜻한 색 전구"],
  ["lettuce", "상추 씨앗", 1000, "seed", "#7fbf5a", "비닐하우스에선 한겨울에도"], ["radish", "무 씨앗", 1200, "seed", "#c9d6e6", "늦여름에 뿌려 늦가을에"], ["cabbage", "배추 씨앗", 1500, "seed", "#b9d98a", "김장 배추"],
  ["potato", "씨감자", 3000, "seed", "#c9a06a", "봄에 심어 하지에 캐요"], ["pepper", "고추 모종", 2000, "seed", "#d6402f", "오월에 옮겨 심어요"], ["sunflower", "해바라기 씨앗", 1000, "seed", "#f2c94c", "마당 울타리 옆에"],
];
const MART_SEEDCAL = { lettuce: [[3, 4, 5, 8, 9], [4, 5, 6, 9, 10]], radish: [[8, 9], [10, 11]], cabbage: [[8], [11]], potato: [[3, 4], [6, 7]], pepper: [[5], [7, 8, 9]], sunflower: [[4, 5], [8, 9]] };   // [심는 달, 거두는 달]
const MART_GIFTS = ["씨앗 꾸러미", "천 장바구니", "마트 머그컵", "모종삽", "들섬 꿀 한 병"];

/* ---------- 질감: 간판 · 씨앗 봉지 · 물건 상자 ---------- */
function seedPacketTex() {   // 씨앗 봉지 여섯 가지 (3×2): 그림 · 이름띠
  return kitTex("seedpk", 512, (g, w, h) => {
    const items = MART_ITEMS.filter((x) => x[3] === "seed"), cw = w / 3, ch = h / 2;
    items.forEach(([id, nm, , , c], i) => { const x = (i % 3) * cw, y = Math.floor(i / 3) * ch;
      g.fillStyle = "#fbf7ee"; g.fillRect(x + 6, y + 6, cw - 12, ch - 12); g.fillStyle = c; g.fillRect(x + 6, y + 6, cw - 12, ch * .55);
      g.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 30 + k * 26, y + 40 + (k % 2) * 30, 12, 0, 7); g.fill(); }
      g.fillStyle = "#3f6b3a"; g.beginPath(); g.ellipse(x + cw / 2, y + ch * .36, 34, 20, 0, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x + cw / 2, y + ch * .36, 16, 0, 7); g.fill();
      g.fillStyle = "#2b2a22"; g.font = "700 26px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText(nm.replace(" 씨앗", ""), x + cw / 2, y + ch * .8); });
  });
}
function goodsTex() {   // 진열대 물건 앞면: 칸칸이 다른 색 포장 (재질 색 없이 그대로)
  return kitTex("goods", 512, (g, w, h) => {
    const R = mulberry(77), pal = ["#e0533f", "#f2a13a", "#f2c94c", "#7fbf5a", "#4f8fc0", "#f4f1ea", "#c75a8a", "#8a6446", "#3f7d74", "#fbe7a1"];
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w;) { const bw = 22 + R() * 40 | 0, c = pal[R() * pal.length | 0]; g.fillStyle = c; g.fillRect(x + 1, y + 6 + R() * 10, bw - 2, 58);
      g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x + 4, y + 22, bw - 8, 6); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x + bw - 4, y + 10, 3, 52); x += bw; }
  });
}

/* ---------- 바깥 ---------- */
function martExterior(parent) {
  const pad = PADS.find((p) => p.n === 24); if (!pad) return null;
  const S = MART, { W, D, H, BZ } = S;
  const G = new THREE.Group(); G.position.set(pad.cx, pad.h, pad.cz); G.rotation.y = -pad.a; parent.add(G);
  const F = new THREE.Group(); F.rotation.y = Math.PI; G.add(F); G.updateMatrixWorld(true); S.frame = { G: F };   // 가게 앞(+z)이 북쪽 큰길을 봐요
  const M = {
    siding: stdMat("#f1ead8", { map: sidingTex(), roughness: .9 }), trim: stdMat("#3f7d5c", { roughness: .6 }), white: stdMat("#f7f4ec", { roughness: .7 }), base: stdMat("#ffffff", { map: blockTex(), roughness: .95 }),
    roof: stdMat("#b9b4a8", { roughness: .95 }), paver: stdMat("#ffffff", { map: paverTex(), roughness: .95 }), iron: stdMat("#3a3f40", { metalness: .5, roughness: .45 }), steel: stdMat("#c9ced1", { metalness: .6, roughness: .35 }),
    wood: stdMat("#a77b52", { map: plankTex(), roughness: .8 }), crate: stdMat("#c99b62", { map: plankTex(), roughness: .85 }), line: stdMat("#f7f4ec", { roughness: .9 }), leaf: stdMat("#5d8a3c", { roughness: .85 }),
    vinylHouse: new THREE.MeshStandardMaterial({ color: col("#eef6f2"), transparent: true, opacity: .42, roughness: .3, side: THREE.DoubleSide, depthWrite: false }), soil: stdMat("#ffffff", { map: soilTex(), roughness: 1 }),
    tank: stdMat("#5b8fb0", { roughness: .5 }), red: stdMat("#d6402f", { roughness: .5 }),
  };
  const add = (geo, mat, x, y, z, p = F, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = F) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const lampMat = () => new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffe2a8"), emissiveIntensity: 0, roughness: .4 });
  const bld = grp(0, 0, BZ), FZ = D / 2;

  // 앞마당 바닥: 보도블록 + 주차 칸 선 + 턱
  const court = new THREE.Mesh(new THREE.PlaneGeometry(38, 13).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: paverTex(), roughness: .95, polygonOffset: true, polygonOffsetFactor: -3 }));
  court.material.map = court.material.map.clone(); court.material.map.needsUpdate = true; court.material.map.repeat.set(11, 4); court.position.set(-2, .05, 7.2); court.receiveShadow = true; F.add(court);
  for (let i = 0; i < 5; i++) add(new THREE.PlaneGeometry(.12, 4.6).rotateX(-Math.PI / 2), M.line, -20 + i * 2.8, .07, 11.2, F, false);
  add(new THREE.PlaneGeometry(11.3, .12).rotateX(-Math.PI / 2), M.line, -14.4, .07, 8.9, F, false);
  martHedges(F, M);
  // 몸체: 기초 · 판벽 · 모서리 기둥 · 처마 띠 · 옥상 난간
  add(uvBox(W + .4, .5, D + .4), M.base, 0, .25, 0, bld);
  // 가게 앞 시멘트 단(앞마당보다 .5 높음): 소품이 이 위에 서요 · 계단 한 단 · 가장자리 노란 선
  { const conc = stdMat("#d9d4c8", { roughness: .95 }); add(uvBox(W + .4, .5, 2.6), conc, 0, .25, FZ + 1.3, bld); add(uvBox(W - 2, .25, .45), conc, 0, .125, FZ + 2.82, bld);
    add(uvBox(W - 2, .02, .06), stdMat("#f2c94c"), 0, .51, FZ + 2.56, bld, false); }
  for (const [x, z, w, d] of [[0, -FZ, W, .2], [-W / 2, 0, .2, D], [W / 2, 0, .2, D]]) add(uvBox(w, H, d), M.siding, x, .5 + H / 2, z, bld);
  for (const sx of [-1, 1]) { add(uvBox(1.6, H, .22), M.siding, sx * (W / 2 - .8), .5 + H / 2, FZ, bld); add(uvBox(.3, H + .1, .3), M.trim, sx * W / 2, .5 + H / 2, FZ, bld); add(uvBox(.3, H + .1, .3), M.trim, sx * W / 2, .5 + H / 2, -FZ, bld); }
  add(uvBox(W - 3.2, .9, .22), M.siding, 0, .5 + H - .45, FZ, bld);
  add(uvBox(W + .6, .25, D + .6), M.trim, 0, .5 + H + .12, 0, bld); add(uvBox(W + .2, .12, D + .2), M.roof, 0, .5 + H + .3, 0, bld);
  for (const [x, z, w, d] of [[0, FZ + .2, W + .6, .14], [0, -FZ - .2, W + .6, .14], [-W / 2 - .2, 0, .14, D + .6], [W / 2 + .2, 0, .14, D + .6]]) add(uvBox(w, .6, d), M.white, x, .5 + H + .55, z, bld);
  // 통유리 앞면: 창살(초록) · 유리(밤에 빛) · 아랫단 판 · 가운데 자동문 두 짝 · 매트
  { const fx0 = -W / 2 + 1.6, fx1 = W / 2 - 1.6, fy0 = .5, fy1 = .5 + H - .9, fz = FZ;
    add(uvBox(fx1 - fx0, .55, .18), M.trim, 0, fy0 + .27, fz, bld);
    const gl = add(new THREE.PlaneGeometry(fx1 - fx0, fy1 - fy0 - .55), glassMat(), 0, (fy0 + .55 + fy1) / 2, fz - .02, bld, false); S.glow.push(gl);
    for (let x = fx0; x <= fx1 + .01; x += (fx1 - fx0) / 8) add(uvBox(.1, fy1 - fy0, .14), M.trim, x, (fy0 + fy1) / 2, fz + .02, bld);
    add(uvBox(fx1 - fx0, .1, .16), M.trim, 0, fy1 - .05, fz + .02, bld); add(uvBox(fx1 - fx0, .08, .14), M.trim, 0, fy0 + 2.3, fz + .02, bld);
    for (const s of [-1, 1]) { const dr = grp(s * .62, fy0, fz + .1, 0, bld); add(uvBox(1.2, 2.3, .06), M.steel, 0, 1.15, 0, dr); add(new THREE.PlaneGeometry(1.0, 2.05), new THREE.MeshStandardMaterial({ color: col("#cfe3ea"), transparent: true, opacity: .45, roughness: .05 }), 0, 1.15, .04, dr, false); add(uvBox(.04, .5, .06), M.iron, -s * .48, 1.1, .07, dr); }
    add(uvBox(2.8, .03, 1.2), stdMat("#3f5a4a", { roughness: 1 }), 0, .52, fz + .8, bld);
    // 창에 붙은 광고지 (안쪽에서 비쳐요)
    const poster = (t1, t2, c) => textCanvasTex(256, 340, (g, w, h) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, 96); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 50px 'Gowun Dodum', sans-serif"; g.fillText(t1, w / 2, 66); g.fillStyle = "#2b2a22"; g.font = "700 34px 'Gowun Dodum', sans-serif"; t2.split("\n").forEach((l, i) => g.fillText(l, w / 2, 160 + i * 52)); });
    [["특가", "귤 한 봉지\n4,000원", "#e0533f", -7.6], ["새로 왔어요", "상추 · 배추\n씨앗", "#3f7d5c", -5.4], ["적립", "도장 10개면\n선물!", "#f2a13a", 5.4], ["모종", "비닐하우스\n구경하세요", "#5f9a6e", 7.6]].forEach(([a, b, c, x]) =>
      add(new THREE.PlaneGeometry(.9, 1.2), new THREE.MeshStandardMaterial({ map: poster(a, b, c), roughness: .9 }), x, 1.95, fz - .05, bld, false).rotation.y = Math.PI); }
  // 간판 「섬마을마트」(앞 · 밤에 불) + 작은 줄
  { const sg = textCanvasTex(1400, 240, (g, w, h) => { g.fillStyle = "#2f6b4a"; g.fillRect(0, 0, w, h); g.fillStyle = "#3f8a5c"; g.fillRect(0, h - 26, w, 26);
      g.fillStyle = "#fff8e6"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 140px 'Gowun Dodum', sans-serif"; g.fillText("섬마을마트", w / 2 + 40, 104);
      g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(250, 104, 62, 0, 7); g.fill(); g.fillStyle = "#2f6b4a"; g.beginPath(); g.ellipse(250, 92, 18, 34, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(268, 110, 14, 26, .6, 0, 7); g.fill();
      g.fillStyle = "#fbe7a1"; g.font = "700 34px 'Gowun Dodum', sans-serif"; g.fillText("먹거리 · 살림 · 씨앗 · 모종", w / 2 + 40, 214); });
    const mat = new THREE.MeshStandardMaterial({ map: sg, roughness: .5, emissive: col("#ffffff"), emissiveMap: sg, emissiveIntensity: 0 }); S.sign = mat;
    add(new THREE.BoxGeometry(11.5, 1.95, .3), [M.trim, M.trim, M.trim, M.trim, mat, M.trim], 0, .5 + H + .9, FZ + .35, bld); }
  // 차양: 초록 · 흰 줄무늬 천 (비스듬) + 받침대
  { const aw = textCanvasTex(512, 64, (g, w, h) => { for (let x = 0; x < w; x += 64) { g.fillStyle = "#3f8a5c"; g.fillRect(x, 0, 32, h); g.fillStyle = "#f7f4ec"; g.fillRect(x + 32, 0, 32, h); } });
    aw.wrapS = THREE.RepeatWrapping; aw.repeat.set(4, 1);
    const cloth = add(new THREE.PlaneGeometry(W - 3, 2.0), new THREE.MeshStandardMaterial({ map: aw, roughness: .9, side: THREE.DoubleSide }), 0, .5 + H - 1.3, FZ + .9, bld); cloth.rotation.x = -Math.PI / 2 + .42;
    for (let x = -W / 2 + 1.5; x <= W / 2 - 1.4; x += .5) { const v = add(new THREE.ConeGeometry(.25, .3, 3), new THREE.MeshStandardMaterial({ color: col(Math.round((x + 20) / .5) % 2 ? "#3f8a5c" : "#f7f4ec"), roughness: .9 }), x + .25, .5 + H - 1.82, FZ + 1.72, bld, false); v.rotation.x = Math.PI; v.scale.z = .15; }
    for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(.03, .03, 1.8, 6), M.iron, sx * (W / 2 - 1.6), .5 + H - 1.45, FZ + .9, bld).rotation.x = Math.PI / 2 - .42; }
  // 옥상: 실외기 셋 · 물탱크 · 사다리
  for (const [x, z] of [[-7, -3], [-5.6, -3], [6, -2.5]]) { const ac = grp(x, .5 + H + .37, z, 0, bld); add(uvBox(.95, .7, .5), M.white, 0, .35, 0, ac); add(new THREE.CylinderGeometry(.28, .28, .04, 18), M.iron, 0, .37, .26, ac).rotation.x = Math.PI / 2; }
  { const tk = grp(3, .5 + H + .37, -3.5, 0, bld); for (const [x, z] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]]) add(uvBox(.08, 1.0, .08), M.iron, x, .5, z, tk); add(new THREE.CylinderGeometry(.75, .75, 1.3, 24), M.tank, 0, 1.65, 0, tk); add(new THREE.SphereGeometry(.75, 24, 8, 0, 6.3, 0, Math.PI / 2), M.tank, 0, 2.3, 0, tk); }
  { const ld = grp(-W / 2 - .25, 0, -3, 0, bld); for (const s of [-1, 1]) add(uvBox(.05, H + 1.2, .05), M.steel, 0, (H + 1.2) / 2, s * .22, ld); for (let y = .6; y < H + 1; y += .35) add(uvBox(.04, .04, .44), M.steel, 0, y, 0, ld); }
  // 가로등 · 처마 등
  for (const [x, z] of [[-W / 2 - 1.6, FZ + 7], [W / 2 + 1.6, FZ + 7]]) { const lp = grp(x, 0, z, 0, bld); add(new THREE.CylinderGeometry(.07, .1, 4.2, 8), M.iron, 0, 2.1, 0, lp); add(uvBox(.9, .06, .06), M.iron, .4, 4.1, 0, lp);
    const lt = add(new THREE.CylinderGeometry(.18, .26, .22, 12), lampMat(), .8, 3.95, 0, lp, false); S.glow.push(lt); const pl = new THREE.PointLight(0xffe2a8, 0, 16, 1.4); pl.position.set(.8, 3.7, 0); lp.add(pl); S.lamps.push(pl); }
  { const pl = new THREE.PointLight(0xfff0d0, 0, 14, 1.3); pl.position.set(0, .5 + H - 1.6, FZ + 2.6); bld.add(pl); S.lamps.push(pl); }

  // 비닐하우스 (동쪽 · 씨앗과 모종): 반원 활대 · 비닐 · 이랑 · 모종 판
  { const gh = grp(W / 2 + 5.2, 0, -1, 0, bld), L = 9, R = 2.6;
    const tunnel = new THREE.CylinderGeometry(R, R, L, 24, 1, true, Math.PI / 2, Math.PI); tunnel.rotateX(Math.PI / 2);
    add(tunnel, M.vinylHouse, 0, 0, 0, gh, false);
    for (let z = -L / 2; z <= L / 2 + .01; z += 1.5) add(new THREE.TorusGeometry(R, .035, 6, 24, Math.PI), M.steel, 0, 0, z, gh, false);
    for (const s of [-1, 1]) add(new THREE.CircleGeometry(R, 24, 0, Math.PI), M.vinylHouse, 0, 0, s * L / 2, gh, false);
    for (const x of [-1.2, 0, 1.2]) { add(uvBox(.7, .2, L - 1.2), M.soil, x, .1, 0, gh); const R2 = mulberry(31 + x * 10 | 0); for (let z = -L / 2 + 1; z < L / 2 - .8; z += .45) { const lf = add(new THREE.SphereGeometry(.13 + R2() * .05, 8, 6), M.leaf, x + (R2() - .5) * .2, .28, z, gh, false); lf.scale.y = .6; } }
    const sign = textCanvasTex(320, 110, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3f7d5c"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#3f7d5c"; g.textAlign = "center"; g.font = "700 48px 'Gowun Dodum', sans-serif"; g.fillText("모종 · 씨앗", w / 2, 72); });
    add(new THREE.PlaneGeometry(1.4, .48), new THREE.MeshStandardMaterial({ map: sign, roughness: .9 }), 0, 1.7, L / 2 + .03, gh, false); }

  // 앞마당 소품: 채소 · 과일 매대 (Tripo) · 냉동고 (Tripo) · 카트 보관대 + 카트 (Tripo) · 포대 팔레트 (Tripo) · 스쿠터 (Tripo) · 깃발 · 벤치 · 화분
  { const st = grp(-6.2, .5, FZ + 1.55, 0, bld); add(uvBox(4.4, .08, 1.2), M.wood, 0, .78, 0, st); for (const sx of [-2, 2]) for (const sz of [-.5, .5]) add(uvBox(.08, .78, .08), M.wood, sx, .39, sz, st);
    placeModel(st, "mart-crates", { pos: [1.1, .82, 0], height: .62, fallback: () => {} });
    placeModel(st, "mart-crates", { pos: [-1.1, .82, 0], rotY: .08, height: .62, hide: [], fallback: (g) => { const cs = ["#d24b3e", "#7fbf5a", "#f2a13a", "#b9d98a"]; cs.forEach((c, i) => { const b = new THREE.Mesh(uvBox(.9, .3, .6), M.crate); b.position.set(-1.5 + i, .15, 0); g.add(b); const f = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 6, 0, 6.3, 0, Math.PI / 2), stdMat(c)); f.scale.set(1, .4, .7); f.position.set(-1.5 + i, .28, 0); g.add(f); }); } });
    const tag = textCanvasTex(256, 96, (g, w, h) => { g.fillStyle = "#fff8e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#e0533f"; g.font = "700 44px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("오늘 들어온 채소", w / 2, 64); });
    add(new THREE.PlaneGeometry(1.4, .5), new THREE.MeshStandardMaterial({ map: tag }), 0, 1.25, .62, st, false); }
  placeModel(bld, "mart-freezer", { pos: [6.4, .5, FZ + 1.3], rotY: -.15, height: .95, fallback: (g) => { const m = new THREE.Mesh(softBox(1.5, .85, .75, .05), M.white); m.position.y = .43; g.add(m); } });
  { const co = grp(9.8, .5, FZ + 1.6, 0, bld); for (const sz of [-.45, .45]) { add(uvBox(1.8, .04, .04), M.steel, 0, .9, sz, co); for (const sx of [-.9, .9]) add(uvBox(.04, .9, .04), M.steel, sx, .45, sz, co); }
    for (let i = 0; i < 3; i++) placeModel(co, "mart-cart", { pos: [-.55 + i * .35, 0, 0], rotY: Math.PI / 2, height: 1.0, fallback: (g) => { const m = new THREE.Mesh(uvBox(.5, .5, .8), M.steel); m.position.y = .55; g.add(m); } }); }
  placeModel(bld, "mart-sacks", { pos: [-10.4, .5, FZ + 1.2], rotY: .3, height: .95, fallback: (g) => { const m = new THREE.Mesh(softBox(1.2, .8, 1.0, .1), stdMat("#e9e0cb")); m.position.y = .4; g.add(m); } });
  placeModel(F, "mart-scooter", { pos: [W / 2 + 3.6, .05, BZ + FZ + 4.2], rotY: -.9, height: 1.15, fallback: (g) => { const m = new THREE.Mesh(softBox(.5, .8, 1.5, .1), M.red); m.position.y = .5; g.add(m); } });
  { const flag = (t, c) => textCanvasTex(128, 400, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 60px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; [...t].forEach((ch, i) => g.fillText(ch, w / 2, 80 + i * 76)); });
    [[-3.2, "오늘특가", "#e0533f"], [3.2, "씨앗입고", "#3f8a5c"]].forEach(([x, t, c], i) => { const fl = grp(x, 0, BZ + FZ + 6.2, 0, F); add(new THREE.CylinderGeometry(.03, .03, 2.8, 6), M.steel, 0, 1.4, 0, fl); add(new THREE.CylinderGeometry(.18, .2, .12, 10), M.iron, 0, .06, 0, fl);
      const cl = add(new THREE.PlaneGeometry(.5, 1.7, 1, 6), new THREE.MeshStandardMaterial({ map: flag(t, c), roughness: .9, side: THREE.DoubleSide }), .27, 1.75, 0, fl, false); S.flags = S.flags || []; S.flags.push(cl); }); }
  { const bn = grp(-W / 2 + 1.2, .5, FZ + 1.4, 0, bld); add(uvBox(1.6, .06, .42), M.wood, 0, .45, 0, bn); for (const sx of [-.65, .65]) add(uvBox(.06, .45, .38), M.iron, sx, .22, 0, bn); add(uvBox(1.6, .3, .04), M.wood, 0, .72, -.2, bn); }
  for (const [x, z] of [[-1.7, FZ + .7], [1.7, FZ + .7]]) { const ft = grp(x, .5, z, 0, bld); flowerTub(ft, M, x > 0 ? 4 : 8); }

  const w = (x, y, z) => F.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 24, name: "섬마을마트", isle: "farm", pos: w(0, H + 4.2, BZ), obj: G });
  S.ext = { G, F, bld };
  return { group: G, door: w(0, 0, BZ + FZ + 10), doorYaw: G.rotation.y + Math.PI, walkDoor: w(0, 0, BZ + FZ + 1.6) };
}
function martHedges(F, M) {   // 앞마당 둘레: 낮은 회양목 울타리 · 가로수 · 잔디 띠 (보도블록이 너무 넓어 보이지 않게)
  const R = mulberry(57), hedge = [];
  for (let x = -20.5; x <= 16.5; x += .55) for (const z of [13.9]) if (Math.abs(x - 1) > 3.2) hedge.push([x, .35, z, .42 + R() * .06, .36 + R() * .05, .38, R() * 3]);
  for (let z = 1.5; z <= 13.6; z += .55) hedge.push([-21, .35, z, .38, .36 + R() * .05, .42 + R() * .06, R() * 3]);
  const geo = new THREE.SphereGeometry(1, 10, 8); instanced(F, geo, stdMat("#4f7f3c", { roughness: .9 }), hedge, true);
  for (const [x, z] of [[-17, 13.2], [-9, 13.2], [9, 13.2], [15.5, 13.2]]) { const t = new THREE.Group(); t.position.set(x, 0, z); F.add(t);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 2.2, 8), stdMat("#6a5444")); tr.position.y = 1.1; tr.castShadow = true; t.add(tr);
    for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.9 - k * .1, 12, 8), stdMat(k % 2 ? "#6f9e4a" : "#5d8a3c", { roughness: .85 })); b.position.set((R() - .5) * .6, 2.5 + k * .35, (R() - .5) * .6); b.castShadow = true; t.add(b); } }
}
function martExteriorUpdate(t, hr, light, night) {
  for (const m of MART.glow) m.material.emissiveIntensity = night * (m.geometry.type === "PlaneGeometry" ? .9 : 2.4);
  for (const l of MART.lamps) l.intensity = night * 8;
  if (MART.sign) MART.sign.emissiveIntensity = night * .85;
  if (MART.flags) MART.flags.forEach((f, i) => { const q = f.geometry.attributes.position; for (let k = 0; k < q.count; k++) { const x = q.getX(k) + .25; q.setZ(k, Math.sin(t * 2.2 + i + q.getY(k) * 2 + x * 4) * .06 * (x / .5)); } q.needsUpdate = true; });
}

/* ---------- 안: 가게 ---------- */
function martInterior() {
  const S0 = MART, IW = S0.W - .5, ID = S0.D - .5, WH = 3.4, T = .2;
  const S = new THREE.Scene(), I = { scene: S, title: "섬마을마트", uiClass: "martUI", target: new THREE.Vector3(-.6, .8, .6), yaw0: -.2, pitch0: .78, dist0: 18, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [7, 24] }, walls: [], glow: [], views: [], walkStart: { x: 0, z: 4.9 } };
  const M = {
    floor: stdMat("#ffffff", { map: vinylTex(), roughness: .6 }), wall: stdMat("#f3efe4", { map: plasterTex(), roughness: .95 }), trim: stdMat("#3f7d5c", { roughness: .6 }), steel: stdMat("#d7dcdf", { metalness: .45, roughness: .4 }),
    shelf: stdMat("#eef0ee", { roughness: .6 }), iron: stdMat("#3a3f40", { metalness: .5, roughness: .45 }), wood: stdMat("#a77b52", { map: plankTex(), roughness: .7 }), crate: stdMat("#c99b62", { map: plankTex(), roughness: .85 }),
    goods: new THREE.MeshStandardMaterial({ map: goodsTex(), roughness: .7 }), counter: stdMat("#f7f4ec", { roughness: .5 }), belt: stdMat("#2f3433", { roughness: .8 }), white: stdMat("#ffffff", { roughness: .6 }),
    fridgeGlass: new THREE.MeshStandardMaterial({ color: col("#dff1f6"), transparent: true, opacity: .25, roughness: .05, metalness: .2, emissive: col("#e8f6ff"), emissiveIntensity: .35 }),
    tube: new THREE.MeshStandardMaterial({ color: col("#ffffff"), emissive: col("#f4fbff"), emissiveIntensity: 1.6 }), leaf: stdMat("#5d8a3c", { roughness: .85 }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(20, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: paverTex(), roughness: 1 })); gnd.position.y = -.5; gnd.scale.set(1.2, 1, 1); S.add(gnd);
  add(uvBox(S0.W + .4, .5, S0.D + .4), stdMat("#ffffff", { map: blockTex() }), 0, -.26, 0);
  add(uvBox(IW, .04, ID), M.floor, 0, .02, 0);
  // 벽: 뒤(냉장고 벽) · 왼(살림 선반) · 오른(씨앗 · 비닐하우스 쪽 문) · 앞(통유리)
  const W = {}, mk = (key, n, build, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; build(full); const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .35, T), M.trim, s[0], .17, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const outside = textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.6, "#eef3ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#b9b4a8"; g.fillRect(0, h * .62, w, h * .38); g.fillStyle = "#7fa36a"; g.fillRect(0, h * .55, w, h * .08); g.fillStyle = "#5d8a3c"; for (let x = 0; x < w; x += 70) { g.beginPath(); g.arc(x, h * .5, 36, 0, 7); g.fill(); } g.fillStyle = "#7a7f80"; g.fillRect(0, h * .74, w, 18); });
  mk("back", [0, 0, -1], (P) => {
    add(uvBox(IW, WH, T), M.wall, 0, WH / 2, -ID / 2 - T / 2, P); add(uvBox(IW, .3, T + .02), M.trim, 0, .15, -ID / 2 - T / 2 + .01, P);
    // 음료 냉장고 벽: 유리문 여섯 · 안쪽 병 · 위 간판
    const fr = grp(1.5, 0, -ID / 2 + .45, 0, P); add(uvBox(9.2, 2.4, .8), M.white, 0, 1.2, -.05, fr);
    for (let i = 0; i < 6; i++) { const x = -3.8 + i * 1.52; add(uvBox(1.4, 2.0, .02), M.steel, x, 1.2, .36, fr);
      const inner = add(new THREE.PlaneGeometry(1.3, 1.9), new THREE.MeshStandardMaterial({ map: goodsTex(), emissive: col("#ffffff"), emissiveMap: goodsTex(), emissiveIntensity: .45, roughness: .5 }), x, 1.2, .3, fr, false); I.glow.push(inner);
      add(new THREE.PlaneGeometry(1.3, 1.9), M.fridgeGlass, x, 1.2, .38, fr, false); add(uvBox(.04, .5, .05), M.steel, x + .58, 1.25, .42, fr); }
    const fs = textCanvasTex(512, 96, (g, w, h) => { g.fillStyle = "#4f8fc0"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 56px 'Gowun Dodum', sans-serif"; g.fillText("시원한 음료 · 우유", w / 2, 68); });
    add(new THREE.PlaneGeometry(3.2, .6), new THREE.MeshStandardMaterial({ map: fs, roughness: .6 }), 1.5, 2.75, -ID / 2 + .05, P, false);
    // 왼쪽 뒤 구석: 직원 문 · 달력
    const dr = grp(-8.6, 0, -ID / 2 + .02, 0, P); add(uvBox(1.0, 2.1, .06), M.trim, 0, 1.05, 0, dr); add(new THREE.SphereGeometry(.04, 8, 6), M.steel, .38, 1.05, .05, dr);
    const ds = textCanvasTex(256, 80, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#3f7d5c"; g.font = "700 40px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("직원만", w / 2, 54); });
    add(new THREE.PlaneGeometry(.6, .2), new THREE.MeshStandardMaterial({ map: ds }), 0, 1.75, .04, dr, false);
  }, [[0, 0, -ID / 2 - T / 2, IW]]);
  mk("left", [-1, 0, 0], (P) => { add(uvBox(T, WH, ID), M.wall, -IW / 2 - T / 2, WH / 2, 0, P); add(uvBox(T + .02, .3, ID), M.trim, -IW / 2 - T / 2 + .01, .15, 0, P);
    // 벽 선반 (살림): 4단 · 물건
    const ws = grp(-IW / 2 + .3, 0, -.2, Math.PI / 2, P); add(uvBox(7.5, 2.0, .05), M.shelf, 0, 1.0, -.24, ws); for (let r = 0; r < 4; r++) { add(uvBox(7.5, .04, .5), M.shelf, 0, .2 + r * .5, 0, ws); add(new THREE.PlaneGeometry(7.4, .36), M.goods, 0, .4 + r * .5, .2, ws, false); }
    const hs = textCanvasTex(512, 96, (g, w, h) => { g.fillStyle = "#f2a13a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 60px 'Gowun Dodum', sans-serif"; g.fillText("생활용품 · 살림", w / 2, 70); });
    add(new THREE.PlaneGeometry(3, .56), new THREE.MeshStandardMaterial({ map: hs }), 0, 2.45, -.2, ws, false); }, [[-IW / 2 - T / 2, 0, 0, ID, Math.PI / 2]]);
  mk("right", [1, 0, 0], (P) => { add(uvBox(T, WH, ID), M.wall, IW / 2 + T / 2, WH / 2, 0, P); add(uvBox(T + .02, .3, ID), M.trim, IW / 2 + T / 2 - .01, .15, 0, P);
    // 비닐하우스로 가는 문 (유리) · 씨앗 봉지 벽걸이
    const gd = grp(IW / 2 - .02, 0, 2.2, -Math.PI / 2, P); add(uvBox(1.4, 2.3, .08), M.trim, 0, 1.15, 0, gd); add(new THREE.PlaneGeometry(1.2, 2.1), new THREE.MeshBasicMaterial({ color: col("#cfe9d6") }), 0, 1.1, .05, gd, false);
    const ph = grp(IW / 2 - .06, 0, -1.6, -Math.PI / 2, P); add(uvBox(3.2, 1.6, .06), stdMat("#cdbb98", { map: corkTex() }), 0, 1.55, 0, ph);
    for (let i = 0; i < 12; i++) { const t = seedPacketTex(), m = new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), k = i % 6, u = (k % 3) / 3, v = Math.floor(k / 3) / 2; m.map = t.clone(); m.map.needsUpdate = true; m.map.repeat.set(1 / 3, .5); m.map.offset.set(u, .5 - v);
      add(new THREE.PlaneGeometry(.4, .55), m, -1.3 + (i % 6) * .52, 1.95 - Math.floor(i / 6) * .7, .05, ph, false); }
    const ss = textCanvasTex(512, 96, (g, w, h) => { g.fillStyle = "#3f8a5c"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 60px 'Gowun Dodum', sans-serif"; g.fillText("씨앗 · 모종", w / 2, 70); });
    add(new THREE.PlaneGeometry(2.2, .42), new THREE.MeshStandardMaterial({ map: ss }), 0, 2.72, .05, ph, false); }, [[IW / 2 + T / 2, 0, 0, ID, Math.PI / 2]]);
  mk("front", [0, 0, 1], (P) => { add(uvBox(IW, .55, T), M.trim, 0, .27, ID / 2 + T / 2, P); add(new THREE.PlaneGeometry(IW, 2.6), new THREE.MeshStandardMaterial({ color: col("#dfeef2"), transparent: true, opacity: .18, roughness: .05 }), 0, 1.85, ID / 2 + .05, P, false);
    for (let i = 0; i <= 8; i++) add(uvBox(.08, WH - .5, .12), M.trim, -IW / 2 + i * IW / 8, (WH - .5) / 2 + .5, ID / 2 + T / 2, P); add(uvBox(IW, .5, T), M.wall, 0, WH - .25, ID / 2 + T / 2, P);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(IW + 4, 3.2), new THREE.MeshBasicMaterial({ map: outside, toneMapped: false })); v.position.set(0, 1.6, ID / 2 + 2.5); v.rotation.y = Math.PI; P.add(v); I.views.push(v); }, [[0, 0, ID / 2 + T / 2, IW]]);
  // 천장 형광등 (줄) · 구역 간판 (매달림)
  for (const x of [-6, -2, 2, 6]) for (const z of [-2.5, 1]) { add(uvBox(1.3, .06, .18), M.white, x, WH - .35, z, S, false); add(uvBox(1.2, .04, .1), M.tube, x, WH - .39, z, S, false); for (const s of [-.5, .5]) add(new THREE.CylinderGeometry(.005, .005, .3, 4), M.iron, x + s, WH - .17, z, S, false); }
  // 진열대 세 줄 (양면): 선반 · 물건 그림 · 끝 매대 · 가격표 띠
  const gondola = (x, z, len) => { const g = grp(x, 0, z, Math.PI / 2); add(uvBox(len, 1.7, .08), M.shelf, 0, .85, 0, g); add(uvBox(len + .04, .14, .9), M.shelf, 0, .07, 0, g);
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { add(uvBox(len, .03, .4), M.shelf, 0, .25 + r * .42, s * .22, g); const pm = add(new THREE.PlaneGeometry(len - .05, .3), M.goods, 0, .42 + r * .42, s * .36, g, false); if (s < 0) pm.rotation.y = Math.PI; add(uvBox(len, .05, .01), stdMat(r % 2 ? "#fbe7a1" : "#f7f4ec"), 0, .25 + r * .42, s * .42, g, false); }
    for (const e of [-1, 1]) { add(uvBox(.06, 1.75, .9), M.trim, e * len / 2, .87, 0, g); } return g; };
  gondola(-4.6, -.6, 4.4); gondola(-1.6, -.6, 4.4); gondola(1.4, -.6, 4.4);
  [["먹거리", "#e0533f", -4.6], ["라면 · 과자", "#f2a13a", -1.6], ["양념 · 쌀", "#8a6446", 1.4]].forEach(([t, c, x]) => { const tx = textCanvasTex(384, 96, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 54px 'Gowun Dodum', sans-serif"; g.fillText(t, w / 2, 66); });
    const sg = add(new THREE.BoxGeometry(1.6, .4, .03), [M.white, M.white, M.white, M.white, new THREE.MeshStandardMaterial({ map: tx }), new THREE.MeshStandardMaterial({ map: tx })], x, 2.55, -.6, S, false); sg.rotation.y = .0;
    for (const s of [-.6, .6]) add(new THREE.CylinderGeometry(.005, .005, .55, 4), M.iron, x + s, 3.0, -.6, S, false); });
  // 채소 · 과일 코너 (앞 오른쪽): 기울인 상자 매대 + Tripo 상자 + 저울
  { const vg = grp(5.6, 0, 2.6, 0); add(uvBox(3.4, .7, 1.3), M.wood, 0, .35, 0, vg);
    placeModel(vg, "mart-crates", { pos: [0, .72, 0], height: .5, fallback: (g) => { ["#d24b3e", "#7fbf5a", "#f2a13a"].forEach((c, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 6, 0, 6.3, 0, Math.PI / 2), stdMat(c)); f.scale.set(1, .4, .8); f.position.set(-1 + i, .1, 0); g.add(f); }); } });
    const tg = textCanvasTex(384, 96, (g, w, h) => { g.fillStyle = "#7fbf5a"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "700 56px 'Gowun Dodum', sans-serif"; g.fillText("채소 · 과일", w / 2, 68); });
    add(new THREE.BoxGeometry(1.6, .4, .03), [M.white, M.white, M.white, M.white, new THREE.MeshStandardMaterial({ map: tg }), new THREE.MeshStandardMaterial({ map: tg })], 0, 2.55, 0, vg, false); for (const s of [-.6, .6]) add(new THREE.CylinderGeometry(.005, .005, .55, 4), M.iron, s, 3.0, 0, vg, false); }
  // 씨앗 회전 진열대 (Tripo) · 장바구니 더미 (Tripo)
  placeModel(S, "mart-seedrack", { pos: [8.6, .02, -.4], height: 1.7, fallback: (g) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.5, 8), new THREE.MeshStandardMaterial({ map: seedPacketTex() })); m.position.y = .9; g.add(m); } });
  placeModel(S, "mart-basket", { pos: [-1.2, .02, 3.6], height: .55, fallback: (g) => { const m = new THREE.Mesh(uvBox(.55, .45, .38), stdMat("#e0533f")); m.position.y = .22; g.add(m); } });
  // 계산대 (앞 왼쪽): 카운터 · 컨베이어 · 금전등록기(Tripo) · 저울 · 비닐봉투 · 껌 진열 · 줄 서는 곳 선
  { const ck = grp(-6.2, 0, 3.0, 0); add(uvBox(3.2, .9, .9), M.counter, 0, .45, 0, ck); add(uvBox(3.24, .05, .94), M.trim, 0, .92, 0, ck); add(uvBox(2.0, .03, .5), M.belt, .5, .96, 0, ck);
    placeModel(ck, "mart-register", { pos: [-.95, .95, -.05], rotY: 2.5, height: .42, fallback: (g) => { const m = new THREE.Mesh(softBox(.45, .3, .4, .04), stdMat("#e8e3d6")); m.position.y = .15; g.add(m); } });
    add(uvBox(.35, .06, .3), M.steel, -.3, .97, .2, ck); add(uvBox(.04, .2, .04), M.steel, -.3, 1.07, .05, ck); add(uvBox(.18, .12, .04), stdMat("#222"), -.3, 1.2, .05, ck);
    for (let i = 0; i < 3; i++) add(uvBox(.28, .02, .2), stdMat(["#f7f4ec", "#e9d9b8", "#dfeaf3"][i]), 1.3, .96 + i * .02, -.25, ck, false);
    const gm = grp(.9, 0, .55, 0, ck); add(uvBox(.6, .8, .25), M.trim, 0, .4, 0, gm); for (let r = 0; r < 3; r++) add(new THREE.PlaneGeometry(.55, .18), M.goods, 0, .2 + r * .22, .13, gm, false);
    add(new THREE.PlaneGeometry(.06, 2.2).rotateX(-Math.PI / 2), stdMat("#f2c94c"), 1.9, .05, .2, ck, false); }
  martItemDisplays(S, I, M, add, grp);
  // 사람들: 곰 사장님(초록 앞치마 · 이름표) · 장 보는 토끼(장바구니) · 씨앗 고르는 다람쥐
  I.boss = makeCritter(critParams("bear", { unit: .5, outline: .022, blinkSeed: 3.1, vest: "#3f8a5c" })); I.boss.root.position.set(-6.6, .02, 2.15); S.add(I.boss.root);
  { const P = I.boss.params, nt = new THREE.Mesh(new THREE.BoxGeometry(.32, .14, .02), [M.white, M.white, M.white, M.white, new THREE.MeshStandardMaterial({ map: textCanvasTex(256, 112, (g, w, h) => { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.fillStyle = "#3f7d5c"; g.fillRect(0, 0, w, 28); g.fillStyle = "#2b2a22"; g.font = "700 50px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("곰 사장", w / 2, 92); }) }), M.white]);
    if (I.boss.chest) { nt.scale.setScalar(1 / P.unit); nt.position.set(.25, 0, .02); I.boss.chest.add(nt); } }
  I.shoppers = [["bunny", 0, 1.0, 2.6, Math.PI], ["squirrel", 8.0, .4, -.3, -2.2]].map(([k, x, z, , ry], i) => { const c = makeCritter(critParams(k, { unit: .46, outline: .022, blinkSeed: i * 2.1 + .4 })); c.root.position.set(x, .02, z); c.root.rotation.y = ry; S.add(c.root); return c; });
  placeModel(S, "mart-basket", { pos: [.35, .02, 1.25], rotY: .4, height: .32, fallback: () => {} });
  // 빛
  I.hemi = new THREE.HemisphereLight(0xf4fbff, 0x9a8a70, .7); S.add(I.hemi);
  I.fill = []; for (const x of [-6, 0, 6]) { const l = new THREE.PointLight(0xf6fbff, 2.6, 12, 1.2); l.position.set(x, WH - .6, 0); S.add(l); I.fill.push(l); }
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.0); I.sun.position.set(4, 10, 12); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -14; sc.right = sc.top = 14; sc.near = 1; sc.far = 34; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  I.update = (dt, hr, t) => {
    martItemsUpdate(I, dt);
    const time = performance.now() / 1000, day = t.light, night = t.night;
    S.background = col("#e9e6dc").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .45 + day * .4; I.sun.intensity = day * 1.1; I.sun.color.copy(t.sun);
    for (const v of I.views) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
    for (const g of I.glow) g.material.emissiveIntensity = .35 + night * .4;
    const fk = clamp(.75 + day * .3, .75, 1.05); for (const f of [I.boss, ...I.shoppers]) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { $("itemCard").hidden = true; MART.ui = null; S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [I.boss, ...I.shoppers]) f.dispose(); MART.live = null; };
  MART.live = I; return I;
}

/* ---------- 물건 진열 · 고르기 (물건마다 Tripo 모델 mart-item-<id>) ---------- */
// [id, x, z, 보이는 높이] — 먹거리: 진열대 끝 매대 / 살림: 왼벽 앞 긴 매대 / 씨앗: 오른벽 씨앗판 앞 매대. 매대 윗면 높이는 .78
const MART_SPOTS = [
  ["tofu", -4.86, 2.2, .17], ["egg", -4.32, 2.2, .14], ["ramen", -1.86, 2.2, .22], ["milk", -1.34, 2.2, .34], ["apple", 1.14, 2.2, .28], ["tangerine", 1.66, 2.2, .26],
  ["pegs", -10.55, -3.0, .2], ["gloves", -10.55, -2.25, .34], ["candle", -10.55, -1.5, .32], ["cloth", -10.55, -.75, .15], ["coil", -10.55, 0, .14], ["bulb", -10.55, .75, .26],
  ["lettuce", 10.6, -3.15, .36], ["radish", 10.6, -2.6, .36], ["cabbage", 10.6, -2.05, .36], ["potato", 10.6, -1.5, .26], ["pepper", 10.6, -.95, .38], ["sunflower", 10.6, -.4, .36],
];
const MART_CAT = { food: ["먹거리", "#e0533f"], home: ["살림", "#f2a13a"], seed: ["씨앗 · 모종", "#3f8a5c"] };
function martItemDisplays(S, I, M, add, grp) {
  I.pickables = []; I.items = {};
  // 매대 셋: 먹거리 끝 매대(진열대 셋 앞) · 살림 긴 매대(왼벽) · 씨앗 매대(오른벽)
  const table = (x, z, w, d, ry = 0) => { const g = grp(x, 0, z, ry); add(uvBox(w, .06, d), M.wood, 0, .75, 0, g); add(uvBox(w - .1, .7, d - .1), M.trim, 0, .36, 0, g); add(uvBox(w + .02, .04, .02), stdMat("#fbe7a1"), 0, .7, d / 2, g, false); return g; };
  for (const x of [-4.6, -1.6, 1.4]) table(x, 2.2, 1.25, .6);
  table(-10.55, -1.12, .7, 4.6); table(10.6, -1.78, .7, 3.4);
  for (const [id, x, z, h] of MART_SPOTS) {
    const it = MART_ITEMS.find((q) => q[0] === id), g = grp(x, .78, z, x < -8 ? Math.PI / 2 : x > 8 ? -Math.PI / 2 : 0);
    g.userData = { pick: true, id, label: it[1], baseY: .78, baseRy: g.rotation.y, h };
    placeModel(g, "mart-item-" + id, { height: h, fallback: (q) => { const m = new THREE.Mesh(softBox(h * .9, h, h * .7, .03), stdMat(it[4], { roughness: .6 })); m.position.y = h / 2; q.add(m); } });
    // 값표: 매대 앞 모서리
    const tag = textCanvasTex(256, 112, (c, w, hh) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, hh); c.fillStyle = MART_CAT[it[3]][1]; c.fillRect(0, 0, w, 14);
      c.fillStyle = "#2b2a22"; c.font = "700 30px 'Gowun Dodum', sans-serif"; c.textAlign = "center"; c.fillText(it[1], w / 2, 54); c.fillStyle = "#c94b3b"; c.font = "700 34px 'IBM Plex Mono', monospace"; c.fillText(martWon(it[2]), w / 2, 98); });
    const tg = new THREE.Mesh(new THREE.PlaneGeometry(.34, .15), new THREE.MeshStandardMaterial({ map: tag, roughness: .9 })); tg.userData.noWalk = true;
    const tp = grp(x, 0, z, g.rotation.y); tg.position.set(0, .66, (x < -8 || x > 8 ? .36 : .31)); tg.rotation.x = -.25; tp.add(tg);
    I.pickables.push(g); I.items[id] = g;
  }
  // 고른 물건 밑 빛 고리
  I.ring = new THREE.Mesh(new THREE.TorusGeometry(.22, .012, 8, 40), new THREE.MeshBasicMaterial({ color: col("#ffd46b"), transparent: true, opacity: .9 })); I.ring.rotation.x = Math.PI / 2; I.ring.visible = false; I.ring.userData.noWalk = true; S.add(I.ring);
  I.sel = null;
  I.onPick = (o) => martSelect(o ? o.userData.id : null);
}
const OUTLINE_MAT = new THREE.ShaderMaterial({   // 흰 테두리: 물건이 스텐실 1을 찍고, 바깥으로 민 껍데기는 스텐실이 1이 아닌 곳에만 · 늘 맨 위에 그려요
  side: THREE.BackSide, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc,
  uniforms: { w: { value: .009 }, c: { value: new THREE.Color("#ffffff") } },
  vertexShader: "uniform float w; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * w * -mv.z; gl_Position = projectionMatrix * mv; }",
  fragmentShader: "uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }" });
function outlineOn(g, on) {   // 물건의 메시마다 한 번 준비하고 켜고 꺼요 (Tripo 모델이 늦게 와도 다시 준비해요)
  const meshes = []; g.traverse((o) => { if (o.isMesh && !o.userData.isOutline) meshes.push(o); });
  for (const m of meshes) {
    if (!m.userData.outline) {
      m.material = m.material.clone(); Object.assign(m.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp });
      const o = new THREE.Mesh(m.geometry, OUTLINE_MAT); o.userData.isOutline = true; o.userData.noWalk = true; o.renderOrder = 20; m.renderOrder = 19; m.add(o); m.userData.outline = o;
    }
    m.userData.outline.visible = on; m.material.stencilWrite = on;
  }
}
function martSelect(id) {
  const I = MART.live, card = $("itemCard"); if (!I) return;
  if (I.sel) outlineOn(I.sel, false);
  I.sel = id ? I.items[id] : null;
  if (!id) { card.hidden = true; return; }
  outlineOn(I.sel, true); card.classList.add("side");
  const it = MART_ITEMS.find((q) => q[0] === id), [cn, cc] = MART_CAT[it[3]], n = MART.st.cart[id] || 0, cal = MART_SEEDCAL[id];
  card.style.setProperty("--c", cc);
  card.innerHTML = `<button type="button" class="icX" aria-label="닫기">×</button><span class="icCat">${cn}</span><h3>${it[1]}</h3><p>${it[5]}${cal ? `<br>심는 달 ${cal[0].join(" · ")}월 · 거두는 달 ${cal[1].join(" · ")}월` : ""}</p>
    <div class="icRow"><b>${martWon(it[2])}<small>${n ? `장바구니에 ${n}개` : "곰 사장님 추천"}</small></b><button type="button" class="icAdd">담기</button></div>`;
  card.hidden = false;
  card.querySelector(".icX").onclick = () => martSelect(null);
  card.querySelector(".icAdd").onclick = () => { MART.st.cart[id] = Math.min(9, (MART.st.cart[id] || 0) + 1); martSave(); if (MART.ui) MART.ui.refresh(it[3]); martSelect(id); toast(`${it[1]}을(를) 장바구니에 담았어요`); };
  if (MART.ui) MART.ui.focus(it[3], id);
}
function martItemsUpdate(I, dt) {
  const P = new THREE.Vector3();
  for (const g of I.pickables || []) { const on = g === I.sel, u = g.userData;
    g.position.y = mix(g.position.y, u.baseY + (on ? .32 : 0), Math.min(1, dt * 8)); const k = mix(g.scale.x, on ? 1.9 : 1, Math.min(1, dt * 8)); g.scale.setScalar(k);
    if (on) g.rotation.y += dt * 1.8; else { let d = (u.baseRy - g.rotation.y) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; g.rotation.y += d * Math.min(1, dt * 6); } }
  const card = $("itemCard");
  if (I.sel) { outlineOn(I.sel, true); I.ring.visible = false; I.ring.position.set(I.sel.position.x, .8, I.sel.position.z); I.ring.scale.setScalar(1 + Math.sin(performance.now() / 300) * .08);
    I.sel.getWorldPosition(P); P.y += I.sel.userData.h * 1.0 + .2; const Q = P.clone(); Q.x += .45; P.project(I.cam); Q.project(I.cam);   // 정보 상자는 물건 옆(오른쪽)에
    if (P.z < 1 && !card.hidden) { const sx = (P.x + 1) / 2 * innerWidth, qx = (Q.x + 1) / 2 * innerWidth; card.style.left = Math.min(innerWidth - 250, Math.max(sx + 28, qx)) + "px"; card.style.top = ((1 - P.y) / 2 * innerHeight) + "px"; } }
  else I.ring.visible = false;
}

/* ---------- 전용 UI: 장보기 수첩 ---------- */
const martWon = (n) => n.toLocaleString("ko-KR") + "원";
function martIcon(id, c) {   // 물건 작은 그림 (SVG)
  const s = { tofu: '<rect x="8" y="12" width="24" height="18" rx="3"/>', egg: '<ellipse cx="14" cy="22" rx="6" ry="8"/><ellipse cx="26" cy="22" rx="6" ry="8"/>', milk: '<path d="M13 32V15l4-6h6l4 6v17z"/>', ramen: '<rect x="7" y="10" width="26" height="20" rx="4"/><path d="M12 18q4 4 8 0t8 0"/>',
    apple: '<circle cx="20" cy="23" r="10"/><path d="M20 13q2-5 6-6"/>', tangerine: '<circle cx="20" cy="22" r="10"/><path d="M18 12h5"/>', pegs: '<path d="M14 8v24M26 8v24"/><circle cx="14" cy="18" r="2"/><circle cx="26" cy="18" r="2"/>', gloves: '<path d="M12 32V16q0-6 4-6v8-10q4 0 4 4v6-6q4 0 4 4v4-2q4 0 4 4v10z"/>',
    candle: '<rect x="15" y="14" width="10" height="18" rx="2"/><path d="M20 13q-3-4 0-7 3 3 0 7"/>', cloth: '<rect x="9" y="10" width="22" height="20" rx="2"/><path d="M9 16h22M9 24h22"/>', coil: '<circle cx="20" cy="21" r="10"/><circle cx="20" cy="21" r="6"/><circle cx="20" cy="21" r="2"/>', bulb: '<circle cx="20" cy="17" r="8"/><rect x="16" y="25" width="8" height="6"/>' }[id];
  return `<svg viewBox="0 0 40 40" aria-hidden="true" style="--c:${c}">${s || '<rect x="10" y="8" width="20" height="26" rx="2"/><circle cx="20" cy="18" r="5"/>'}</svg>`;
}
function martUI(box, I) {
  const st = MART.st, kst = new Date(Date.now() + 9 * 3600e3), month = kst.getUTCMonth() + 1;
  let cat = "food", printing = false, lastReceipt = null, focusId = null;
  const item = (id) => MART_ITEMS.find((x) => x[0] === id);
  box.innerHTML = `
  <section class="pad" aria-label="장보기 수첩">
    <header class="padHead"><b>장보기 수첩</b><span>섬마을마트 · 곰 사장</span></header>
    <nav class="tabs" role="tablist">
      <button type="button" data-tab="shop" aria-selected="true">장보기<i data-count></i></button>
      <button type="button" data-tab="cal" aria-selected="false">씨앗 달력</button>
      <button type="button" data-tab="pay" aria-selected="false">계산대</button>
    </nav>
    <div class="page" data-page="shop"></div><div class="page" data-page="cal" hidden></div><div class="page" data-page="pay" hidden></div>
  </section>`;
  const $q = (s) => box.querySelector(s), cartN = () => Object.values(st.cart).reduce((a, b) => a + b, 0);
  const badge = () => { const n = cartN(), el = $q("[data-count]"); el.textContent = n ? n : ""; el.hidden = !n; };
  const drawShop = () => {
    const pg = $q('[data-page="shop"]'), list = MART_ITEMS.filter((x) => x[3] === cat);
    pg.innerHTML = `<div class="cats" role="group" aria-label="갈래">${[["food", "먹거리"], ["home", "살림"], ["seed", "씨앗 · 모종"]].map(([k, n]) => `<button type="button" data-cat="${k}" aria-pressed="${cat === k}">${n}</button>`).join("")}</div>
      <ul class="goods">${list.map(([id, nm, pr, , c, d]) => { const n = st.cart[id] || 0; return `<li class="${n ? "in" : ""} ${focusId === id ? "focus" : ""}" data-item="${id}">${martIcon(id, c)}<div><b>${nm}</b><small>${d}</small></div><em>${martWon(pr)}</em>
        <span class="qty">${n ? `<button type="button" data-dec="${id}" aria-label="${nm} 빼기">−</button><i>${n}</i>` : ""}<button type="button" data-inc="${id}" aria-label="${nm} 담기">${n ? "+" : "담기"}</button></span></li>`; }).join("")}</ul>
      ${cat === "seed" ? '<p class="note">씨앗은 들섬 밭이나 비닐하우스에 심게 될 거예요(밭 가꾸기는 다음 업데이트).</p>' : ""}`;
    badge();
  };
  const drawCal = () => {
    const pg = $q('[data-page="cal"]'), seeds = MART_ITEMS.filter((x) => x[3] === "seed"), now = seeds.filter(([id]) => MART_SEEDCAL[id][0].includes(month));
    pg.innerHTML = `<p class="say">${month}월이에요. ${now.length ? `지금 심기 좋은 건 <b>${now.map((x) => x[1].replace(" 씨앗", "")).join(" · ")}</b>.` : "밭은 쉬는 달이에요. <b>비닐하우스</b>에선 상추를 키울 수 있어요."}</p>
      <div class="cal"><div class="row head"><span></span>${Array.from({ length: 12 }, (_, i) => `<i class="${i + 1 === month ? "now" : ""}">${i + 1}</i>`).join("")}</div>
      ${seeds.map(([id, nm, , , c]) => `<div class="row"><span>${nm.replace(" 씨앗", "")}</span>${Array.from({ length: 12 }, (_, i) => { const m = i + 1, sow = MART_SEEDCAL[id][0].includes(m), got = MART_SEEDCAL[id][1].includes(m); return `<i class="${sow ? "sow" : ""} ${got ? "get" : ""} ${m === month ? "now" : ""}" style="--c:${c}"></i>`; }).join("")}</div>`).join("")}</div>
      <p class="legend"><i class="sow"></i>심는 달 <i class="get"></i>거두는 달</p>`;
  };
  const drawPay = () => {
    const pg = $q('[data-page="pay"]'), lines = Object.entries(st.cart).filter(([, n]) => n > 0), total = lines.reduce((a, [id, n]) => a + item(id)[2] * n, 0);
    const card = `<div class="card" aria-label="적립 도장 카드 ${st.stamps % 10}칸"><div class="cTop"><b>섬마을마트 적립 카드</b><span>10칸이면 선물 · 받은 선물 ${st.gifts}</span></div><div class="cells">${Array.from({ length: 10 }, (_, i) => `<i class="${i < st.stamps % 10 ? "on" : ""} ${printing && i === st.stamps % 10 - 1 ? "fresh" : ""}">${i < st.stamps % 10 ? "곰" : i + 1}</i>`).join("")}</div></div>`;
    const bag = Object.entries(st.bag).filter(([, n]) => n > 0);
    pg.innerHTML = `${lines.length ? `<ul class="lines">${lines.map(([id, n]) => `<li><span>${item(id)[1]}</span><i>× ${n}</i><em>${martWon(item(id)[2] * n)}</em></li>`).join("")}</ul>
      <p class="total"><span>합계</span><b>${martWon(total)}</b></p><button type="button" class="payBtn" ${printing ? "disabled" : ""}>계산하기 · 도장 받기</button>
      <p class="note">아직 섬에 돈은 없어요. 계산하면 살림 바구니에 담기고 적립 도장을 하나 찍어요.</p>` : '<p class="say">장바구니가 비었어요. <small>「장보기」에서 담아 와요.</small></p>'}
      ${lastReceipt ? `<div class="receipt ${printing ? "printing" : ""}"><b>섬마을마트</b><small>들섬 큰길 · 곰 사장</small><hr>${lastReceipt.lines.map(([nm, n, p]) => `<p><span>${nm} ×${n}</span><em>${martWon(p)}</em></p>`).join("")}<hr><p class="sum"><span>합계</span><em>${martWon(lastReceipt.total)}</em></p><p class="paid"><span>낸 돈</span><em>적립 도장 1개</em></p><small>${lastReceipt.when} · 또 오세요!</small></div>` : ""}
      ${card}
      <div class="bag"><b>살림 바구니</b>${bag.length ? `<ul>${bag.map(([id, n]) => `<li>${martIcon(id, item(id)[4])}<span>${item(id)[1]}</span><i>${n}</i></li>`).join("")}</ul>` : "<p>아직 비었어요.</p>"}</div>`;
  };
  const setTab = (t) => { box.querySelectorAll(".tabs button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.tab === t))); box.querySelectorAll(".page").forEach((p) => { p.hidden = p.dataset.page !== t; }); if (t === "pay") drawPay(); if (t === "shop") drawShop(); };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tab) return setTab(b.dataset.tab);
    if (b.dataset.cat) { cat = b.dataset.cat; return drawShop(); }
    if (b.dataset.inc) { st.cart[b.dataset.inc] = Math.min(9, (st.cart[b.dataset.inc] || 0) + 1); martSave(); return drawShop(); }
    if (b.dataset.dec) { st.cart[b.dataset.dec] = Math.max(0, (st.cart[b.dataset.dec] || 0) - 1); if (!st.cart[b.dataset.dec]) delete st.cart[b.dataset.dec]; martSave(); return drawShop(); }
    if (b.classList.contains("payBtn")) {
      const lines = Object.entries(st.cart).filter(([, n]) => n > 0); if (!lines.length) return;
      lastReceipt = { lines: lines.map(([id, n]) => [item(id)[1], n, item(id)[2] * n]), total: lines.reduce((a, [id, n]) => a + item(id)[2] * n, 0), when: kst.toISOString().slice(0, 16).replace("T", " ") };
      for (const [id, n] of lines) st.bag[id] = (st.bag[id] || 0) + n; st.cart = {}; st.stamps++; st.receipts++;
      let gift = null; if (st.stamps % 10 === 0) { gift = MART_GIFTS[st.gifts % MART_GIFTS.length]; st.gifts++; }
      martSave(); printing = true; drawPay(); badge();
      setTimeout(() => { printing = false; drawPay(); toast(gift ? `도장 열 개! 선물로 「${gift}」을 받았어요` : "고마워요, 또 오세요! 도장 하나 찍었어요"); }, 1600);
    }
  });
  box.addEventListener("click", (e) => { const li = e.target.closest("[data-item]"); if (li && !e.target.closest("button")) martSelect(li.dataset.item); });
  MART.ui = { refresh: (c) => { if (c) cat = c; drawShop(); }, focus: (c, id) => { cat = c; focusId = id; setTab("shop"); const el = box.querySelector(`[data-item="${id}"]`); if (el) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); } };
  drawShop(); drawCal(); setTab("shop");
}

BUILDINGS.push({ id: "mart", name: "섬마을마트", isle: "farm", plots: [24], settle: true, desc: "들섬 큰길 옆 동네 마트. 먹거리 · 살림 · 씨앗을 팔고, 옆 비닐하우스엔 모종이 자라요. 곰 사장님이 적립 도장을 찍어 줘요.", exterior: martExterior, interior: martInterior, ui: martUI });
