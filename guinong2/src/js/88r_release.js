/* ===================== 건물 ⑥-2 상점가 치어 방류소 =====================
   본섬 상점가 낚시 상점 옆(터 12). 큰길에서 짧은 골목이 들어와요. 어촌생활 방류소(흰 타일 벽 · 파란 박공지붕 · 큰 수조 창 · 앞마당 둥근 치어 수조 ·
   지붕 물탱크 · 바람개비)를 귀농생활2 섬에 맞게 다시 지었어요.
   안: 치어 수조 셋(참돔 · 광어 · 전복) · 산소 발생기 · 방류 대기 수조 → 수문 레버 → 바다로 가는 물길 · 왼벽 바다 창 수조 · 방류 기록판 · 그림 이젤 ·
       곰 관장님 책상 · 구경하는 토끼.
   놀이: 수조를 고르고 「뜰채로 뜨기」 → 내 캐릭터가 걸어가 뜰채로 떠서 대기 수조로 휙 → 레버 「수문 열기」 → 물길로 바다에 방류 · 기록판에 남아요.
         먹이 주기 · 산소 켜고 끄기 · 유리 톡톡도 몸짓과 함께 해요. 돈과는 상관없어요(어촌생활의 후원 방류권은 가져오지 않았어요).
   내 물고기 그리기 · 방류 신청서(전용 인터페이스)는 시안을 사용자에게 보여 주고 정한 뒤 만들어요(making/release/).
   기록: g2.rel.v1 */
const REL = { st: { total: 0, sp: { tai: 0, flat: 0, abal: 0 }, log: [], pump: true, basin: [], day: "", taken: { tai: 0, flat: 0, abal: 0 } }, L: 10, D: 7, WH: 3.2, BZ: -2.4,
  glow: [], lamps: [], ext: null, live: null, go: null, g: null, fx: [] };
try { const s = JSON.parse(localStorage.getItem("g2.rel.v1") || "null"); if (s) REL.st = { ...REL.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const relSave = () => { try { localStorage.setItem("g2.rel.v1", JSON.stringify(REL.st)); } catch (e) { /* 무시 */ } };
const REL_SP = {
  tai: { name: "참돔", color: "#f08a86", stock: 1000, say: "분홍빛 참돔 치어예요. 자라면 바다의 왕이 돼요." },
  flat: { name: "광어", color: "#a8885f", stock: 800, say: "바닥에 납작 붙어 있다가 휙 미끄러져요. 두 눈이 한쪽에 있어요." },
  abal: { name: "전복", color: "#8f8676", stock: 600, say: "아기 전복은 수조 벽에 딱 붙어 천천히 기어 다녀요." },
};
const REL_BASIN_MAX = 30;
function relDay() { const k = new Date(Date.now() + 9 * 3600e3); return k.toISOString().slice(0, 10); }
function relToday() { const st = REL.st; if (st.day !== relDay()) { st.day = relDay(); st.taken = { tai: 0, flat: 0, abal: 0 }; st.todayN = 0; relSave(); } return st; }
const relBasinN = () => REL.st.basin.reduce((a, b) => a + b.n, 0);

/* 흰 · 하늘 타일 */
function tileTex() {
  return kitTex("reltile", 256, (g, w, h) => {
    g.fillStyle = "#c9d9df"; g.fillRect(0, 0, w, h); const R = mulberry(12), n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 236 + R() * 14; g.fillStyle = `rgb(${v - 6},${v},${v + 4})`; g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(i * s + 6, j * s + 6, s * .35, 3); }
  });
}
/* 작은 치어(종류별 모양). 뿌리 그룹을 돌려줘요 */
function relFry(sp, k = 1) {
  const f = new THREE.Group(), c = col(REL_SP[sp].color), m = new THREE.MeshStandardMaterial({ color: c, roughness: .45, emissive: c, emissiveIntensity: .12 });
  if (sp === "abal") { const sh = new THREE.Mesh(new THREE.SphereGeometry(.05 * k, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: c, roughness: .35, metalness: .3, emissive: col("#9fc7c0"), emissiveIntensity: .12 })); sh.scale.set(1, .45, .75); f.add(sh);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.045 * k, .008 * k, 6, 16), stdMat("#c9d8cf", { roughness: .3, metalness: .4 })); rim.rotation.x = Math.PI / 2; rim.scale.set(1, .75, 1); f.add(rim); }
  else if (sp === "flat") { const b = new THREE.Mesh(new THREE.SphereGeometry(.06 * k, 12, 8), m); b.scale.set(1.25, .22, 1); f.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(.035 * k, .05 * k, 4), m); t.rotation.z = Math.PI / 2; t.scale.set(1, 1, .3); t.position.x = -.09 * k; f.add(t);
    for (const z of [-.02, .02]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.008 * k, 6, 4), stdMat("#1b1815")); e.position.set(.035 * k, .014 * k, z * k); f.add(e); } }
  else { const b = new THREE.Mesh(new THREE.SphereGeometry(.05 * k, 12, 8), m); b.scale.set(1.6, 1, .6); f.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(.035 * k, .06 * k, 4), m); t.rotation.z = Math.PI / 2; t.position.x = -.1 * k; f.add(t);
    const e = new THREE.Mesh(new THREE.SphereGeometry(.009 * k, 6, 4), stdMat("#1b1815")); e.position.set(.05 * k, .012 * k, .02 * k); f.add(e); }
  f.userData.noWalk = true; return f;
}

/* ---------- 바깥 ---------- */
function releaseExterior(parent) {
  const pad = PADS.find((p) => p.n === 12); if (!pad) return null;
  const S = REL, { L, D, WH, BZ } = S;
  const G = new THREE.Group(); G.position.set(pad.cx, pad.h, pad.cz); G.rotation.y = -pad.a; parent.add(G); G.updateMatrixWorld(true);
  const M = {
    tile: stdMat("#eef6f8", { map: tileTex(), roughness: .45 }), blue: stdMat("#2f6fb0", { roughness: .55 }), deep: stdMat("#245a8f", { roughness: .6 }), white: stdMat("#f7f8f6", { roughness: .6 }),
    roof: stdMat("#3478bd", { map: tinTex(), roughness: .45, metalness: .25, side: THREE.DoubleSide }), base: stdMat("#ffffff", { map: blockTex(), roughness: .95 }), iron: stdMat("#3a3f40", { metalness: .5, roughness: .45 }),
    pave: stdMat("#d9dcd8", { map: paverTex(), roughness: .95 }), hose: stdMat("#3d9a6a", { roughness: .5 }), glass: new THREE.MeshStandardMaterial({ color: col("#dff1f6"), transparent: true, opacity: .28, roughness: .05, metalness: .2, depthWrite: false }),
    water: new THREE.MeshStandardMaterial({ color: col("#4fa7c9"), transparent: true, opacity: .55, roughness: .1, emissive: col("#2f86b0"), emissiveIntensity: .25, depthWrite: false }),
  };
  const add = (geo, mat, x, y, z, p = G, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const bld = grp(0, 0, BZ), FZ = D / 2, FL = .35;
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(22, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); yard.position.set(0, .04, .8); yard.receiveShadow = true; G.add(yard);
  // 기초 · 앞 포장 마당 · 계단
  add(uvBox(L + .3, FL, D + .3), M.base, 0, FL / 2, 0, bld);
  add(uvBox(L - 1, .08, 3.6), M.pave, 0, .05, FZ + 2.0, bld, false); add(uvBox(2.2, .18, .5), M.base, 0, .09, FZ + .4, bld);
  // 벽: 흰 타일 · 아랫단 파란 띠 · 앞: 큰 수조 창(왼쪽) · 유리문 · 창(오른쪽)
  const walls = grp(0, FL, 0, 0, bld);
  add(uvBox(L, WH, .16), M.tile, 0, WH / 2, -FZ, walls); for (const s of [-1, 1]) add(uvBox(.16, WH, D), M.tile, s * L / 2, WH / 2, 0, walls);
  const AX0 = -4.3, AX1 = -1.1, AY0 = .75, AY1 = 2.35;   // 큰 수조 창 구멍
  for (const [x0, x1, y0, y1] of [[-L / 2, AX0, 0, WH], [AX1, -.8, 0, WH], [AX0, AX1, 0, AY0], [AX0, AX1, AY1, WH], [.8, L / 2, 0, WH]]) add(uvBox(x1 - x0, y1 - y0, .16), M.tile, (x0 + x1) / 2, (y0 + y1) / 2, FZ, walls);
  add(uvBox(1.6, WH - 2.3, .16), M.tile, 0, 2.3 + (WH - 2.3) / 2, FZ, walls);
  for (const [w, x, z, ry] of [[L + .04, 0, FZ + .01, 0], [L + .04, 0, -FZ - .01, 0], [D + .04, L / 2 + .01, 0, Math.PI / 2], [D + .04, -L / 2 - .01, 0, Math.PI / 2]]) { const b = add(uvBox(w, .55, .04), M.blue, x, .27, z, walls, false); b.rotation.y = ry; }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(uvBox(.2, WH + .05, .2), M.white, sx * L / 2, WH / 2, sz * FZ, walls);
  // 옆벽 파도 벽화
  { const mt = textCanvasTex(1024, 384, (g, w, h) => { g.clearRect(0, 0, w, h); const lay = [["#bfe3ef", 150], ["#7cc3dc", 210], ["#3f8fc0", 270], ["#2f6fb0", 330]];
      lay.forEach(([c, y], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 70 + i * 1.3) * 26 - Math.max(0, Math.sin(x / 140 + i)) * 30); g.lineTo(w, h); g.closePath(); g.fill(); });
      g.strokeStyle = "#ffffff"; g.lineWidth = 6; for (let x = 60; x < w; x += 180) { g.beginPath(); g.arc(x, 170, 36, Math.PI * .9, Math.PI * 2.1); g.stroke(); }
      for (const [x, y, s, c] of [[220, 250, 1, "#f08a86"], [520, 300, .8, "#f2c94c"], [800, 260, 1.1, "#f08a86"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 40 * s, 18 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 36 * s, y); g.lineTo(x - 70 * s, y - 20 * s); g.lineTo(x - 70 * s, y + 20 * s); g.fill(); } });
    for (const s of [-1, 1]) { const m = add(new THREE.PlaneGeometry(D - .5, 2.1), new THREE.MeshStandardMaterial({ map: mt, transparent: true, roughness: .6 }), s * (L / 2 + .09), 1.4, 0, walls, false); m.rotation.y = s * Math.PI / 2; } }
  // 큰 수조 창: 얕은 물 상자 안에 치어가 헤엄쳐요
  S.winFish = [];
  { const wx = -2.7, ww = 3.2, wh = 1.6, aq = grp(wx, 1.55, FZ, 0, walls); const wu = windowUnit(ww, wh, { cols: 1, rows: 1, frameMat: M.blue }); aq.add(wu);
    wu.traverse((o) => { if (o.material === glassMat()) o.visible = false; });
    add(new THREE.PlaneGeometry(ww, wh), M.glass, 0, 0, .085, aq, false); add(new THREE.PlaneGeometry(ww, wh), M.water, 0, 0, -.2, aq, false);
    for (const s of [-1, 1]) add(uvBox(.03, wh, .45), M.blue, s * ww / 2, 0, -.2, aq, false); for (const s of [-1, 1]) add(uvBox(ww, .03, .45), M.blue, 0, s * wh / 2, -.2, aq, false);
    const back = textCanvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7cc8e0"); gr.addColorStop(1, "#2f6f9a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#e4d7b0"; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, h - 30 - Math.sin(x / 50) * 10); g.lineTo(w, h); g.fill(); g.strokeStyle = "#3f8a4f"; g.lineWidth = 8; for (let x = 30; x < w; x += 70) { g.beginPath(); g.moveTo(x, h - 30); g.quadraticCurveTo(x + 18, h - 90, x - 6, h - 150); g.stroke(); } });
    const bm = new THREE.MeshStandardMaterial({ map: back, emissive: col("#ffffff"), emissiveMap: back, emissiveIntensity: .25, roughness: .8 }); add(new THREE.PlaneGeometry(ww, wh), bm, 0, 0, -.42, aq, false); S.glow.push({ material: bm, k: .7, base: .3 });
    const sps = ["tai", "tai", "flat", "tai", "abal", "tai", "flat", "tai", "tai", "tai", "flat", "tai"];
    sps.forEach((sp, i) => { const f = relFry(sp, 2.2); aq.add(f); S.winFish.push({ f, sp, ph: i * 1.13, y: sp === "flat" ? -.62 : sp === "abal" ? -.65 : -.4 + (i % 5) * .2, sp2: .25 + (i % 4) * .07, w: ww / 2 - .3 }); }); }
  { const dr = grp(0, 0, FZ + .02, 0, walls); add(uvBox(1.5, 2.3, .06), M.blue, 0, 1.15, -.02, dr); const gl = add(new THREE.PlaneGeometry(1.25, 2.05), glassMat(), 0, 1.15, .02, dr, false); S.glow.push({ material: gl.material, k: .9 });
    add(uvBox(.05, .6, .05), M.white, .45, 1.1, .08, dr, false);
    const st = textCanvasTex(256, 128, (g, w, h) => { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, 7); g.fill(); g.fillStyle = "#2f6fb0"; g.font = "700 40px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("어서 와요", w / 2, 78); });
    add(new THREE.PlaneGeometry(.55, .28), new THREE.MeshStandardMaterial({ map: st, transparent: true }), 0, 1.55, .04, dr, false); }
  { const wu = windowUnit(1.8, 1.2, { cols: 3, rows: 2, frameMat: M.white }); wu.position.set(2.9, 1.6, FZ + .02); walls.add(wu); wu.traverse((o) => { if (o.material === glassMat()) S.glow.push({ material: o.material, k: .9 }); }); }
  // 박공지붕(파랑) · 박공 흰 삼각 · 용마루
  const RH = 1.6, ov = .5, eY = FL + WH;
  for (const s of [-1, 1]) add(corrugated(L + .9, [eY - .1, s * (FZ + ov)], [eY + RH, 0]), M.roof, 0, 0, 0, bld);
  add(uvBox(L + .95, .12, .28), M.deep, 0, eY + RH + .02, 0, bld);
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-FZ, 0); sh.lineTo(FZ, 0); sh.lineTo(0, RH); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); g.rotateY(Math.PI / 2); add(g, M.tile, s * L / 2 - .07, eY, 0, bld); }
  // 간판: 「치어 방류소」 · 참돔 · 광어 · 전복
  { const sg = textCanvasTex(1024, 300, (g, w, h) => { g.fillStyle = "#2f6fb0"; const r = 40; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
      g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.beginPath(); for (let x = 30; x <= w - 30; x += 12) g.lineTo(x, 255 + Math.sin(x / 26) * 8); g.stroke();
      g.fillStyle = "#ffffff"; g.font = "700 120px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("치어 방류소", w / 2, 140); g.font = "700 50px 'Gowun Dodum', sans-serif"; g.fillStyle = "#cfe9f5"; g.fillText("참돔 · 광어 · 전복", w / 2, 215); });
    const m = new THREE.MeshStandardMaterial({ map: sg, roughness: .5, emissive: col("#ffffff"), emissiveMap: sg, emissiveIntensity: 0 }); S.sign = m;
    add(new THREE.PlaneGeometry(3.6, 1.05), m, 0, eY + .62, FZ + ov + .02, bld, false); }
  // 현수막(오른쪽 처마 아래)
  { const bn = textCanvasTex(768, 128, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#d6402f"; g.font = "700 58px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("치어 방류 체험 — 오늘도 바다로!", w / 2, 84); });
    const m = add(new THREE.PlaneGeometry(3.4, .55), new THREE.MeshStandardMaterial({ map: bn, side: THREE.DoubleSide, roughness: .9 }), 2.9, eY - .55, FZ + .12, bld, false); m.rotation.x = -.05; }
  // 지붕 물탱크 · 관 · 고래 바람개비
  { const tk = grp(-2.6, eY + 1.35, -1.0, 0, bld); add(new THREE.CylinderGeometry(.55, .55, 1.0, 20), M.blue, 0, .5, 0, tk); add(new THREE.CylinderGeometry(.57, .57, .06, 20), M.white, 0, 1.02, 0, tk); add(new THREE.CylinderGeometry(.57, .57, .06, 20), M.white, 0, .3, 0, tk);
    for (const [x, z] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) add(uvBox(.06, .7, .06), M.iron, x, -.3, z, tk);
    add(new THREE.CylinderGeometry(.05, .05, .7, 8), M.white, .3, -.3, .3, tk); }
  { const vn = grp(2.8, eY + RH - .2, 0, 0, bld); add(new THREE.CylinderGeometry(.02, .02, 1.1, 6), M.iron, 0, .55, 0, vn); const f = new THREE.Shape(); f.moveTo(-.45, .02); f.bezierCurveTo(-.3, .22, .25, .22, .38, .02); f.bezierCurveTo(.25, -.12, -.3, -.12, -.45, .02); f.moveTo(.36, .02); f.lineTo(.55, .18); f.lineTo(.5, .02); f.lineTo(.55, -.12); f.lineTo(.36, .02);
    const wh = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: false }), M.deep); wh.position.set(0, 1.12, 0); wh.castShadow = true; const piv = grp(0, 0, 0, 0, vn); piv.add(wh); S.vane = piv;
    const sp = add(new THREE.CylinderGeometry(.006, .012, .22, 5), M.white, -.3, 1.36, .015, piv, false); sp.rotation.z = .3; }
  // 앞마당 둥근 치어 수조 둘 · 산소 호스 · 기포
  S.yardFry = []; S.bubbles = [];
  for (const [x, sp] of [[-3.3, "tai"], [3.4, "flat"]]) { const tg = grp(x, 0, FZ + 2.3, 0, bld);
    add(new THREE.CylinderGeometry(.85, .9, .2, 28), M.blue, 0, .1, 0, tg); add(new THREE.CylinderGeometry(.8, .8, .75, 28, 1, true), M.glass, 0, .55, 0, tg, false);
    add(new THREE.CylinderGeometry(.78, .78, .6, 28), M.water, 0, .5, 0, tg, false); add(new THREE.TorusGeometry(.8, .04, 8, 32), M.blue, 0, .93, 0, tg).rotation.x = Math.PI / 2;
    for (let i = 0; i < 9; i++) { const f = relFry(sp, 1.6); tg.add(f); S.yardFry.push({ f, sp, ph: i * .7, r: .25 + (i % 3) * .17, y: sp === "flat" ? .27 : .35 + (i % 3) * .12, s: .5 + (i % 4) * .12 }); }
    const hz = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .3, -.3), new THREE.Vector3(0, .98, -.55), new THREE.Vector3(0, 1.0, -1.2), new THREE.Vector3(0, .45, -1.75)]); add(new THREE.TubeGeometry(hz, 16, .018, 6), M.hose, 0, 0, 0, tg, false);
    for (let i = 0; i < 6; i++) { const b = add(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshStandardMaterial({ color: col("#ffffff"), transparent: true, opacity: .7 }), (i % 2 - .5) * .05, .25, -.3, tg, false); S.bubbles.push({ b, ph: i / 6, y0: .25, y1: .82 }); } }
  // 벽 등 · 처마 등
  for (const x of [-1.05, 1.05]) { const lt = add(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .4 }), x, FL + 2.35, FZ + .2, bld, false); S.glow.push({ material: lt.material, k: 2.2 }); }
  { const pl = new THREE.PointLight(0xffc77a, 0, 10, 1.5); pl.position.set(0, FL + 2.2, FZ + 1.2); bld.add(pl); S.lamps.push(pl); }
  // 뒤로 나가는 방류 물길(안의 물길이 오른벽을 지나 땅속으로)
  { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(L / 2, FL + .55, -FZ + 1.0), new THREE.Vector3(L / 2 + .7, FL + .35, -FZ + 1.0), new THREE.Vector3(L / 2 + 1.0, .05, -FZ + 1.0), new THREE.Vector3(L / 2 + 1.0, -.6, -FZ + 1.0)]); add(new THREE.TubeGeometry(c, 16, .14, 10), M.blue, 0, 0, 0, bld); }
  // 골목 팻말
  { const sp = grp(1.4, 0, FZ + 7.4, -.3, bld); add(uvBox(.1, 1.4, .1), M.iron, 0, .7, 0, sp); const ar = textCanvasTex(320, 96, (g, w, h) => { g.fillStyle = "#2f6fb0"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w - 40, 0); g.lineTo(w, h / 2); g.lineTo(w - 40, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#fff"; g.font = "700 46px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("방류소", w / 2 - 14, 64); });
    add(new THREE.PlaneGeometry(.95, .29), new THREE.MeshStandardMaterial({ map: ar, transparent: true, side: THREE.DoubleSide }), 0, 1.25, .06, sp, false).rotation.y = Math.PI; }
  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 12, name: "방류소", isle: "main", pos: w(0, eY + RH + 2.2, BZ), obj: G });
  S.ext = { G, bld }; return { group: G, door: w(0, 0, BZ + FZ + 9), doorYaw: G.rotation.y, walkDoor: w(0, 0, BZ + FZ + 1.6) };
}
function releaseExteriorUpdate(t, hr, light, night) {
  const S = REL; if (!S.ext) return;
  for (const g of S.glow) if (g.material) g.material.emissiveIntensity = (g.base || 0) + night * g.k;
  for (const l of S.lamps) l.intensity = night * 7;
  if (S.sign) S.sign.emissiveIntensity = .15 + night * .6;
  if (S.vane) S.vane.rotation.y = Math.sin(t * .19) * .9 + Math.sin(t * .63) * .3;
  for (const q of S.winFish || []) { const a = t * q.sp2 + q.ph, x = Math.sin(a) * q.w; q.f.position.set(q.sp === "abal" ? -1.2 + (q.ph % 2.4) : x, q.y + (q.sp === "abal" ? 0 : Math.sin(a * 2.1) * .06), -.2 + Math.cos(a * .8) * .1); if (q.sp === "abal") continue;; q.f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; }
  for (const q of S.yardFry || []) { const a = t * q.s + q.ph; if (q.sp === "flat") { q.f.position.set(Math.cos(a * .3) * q.r, q.y, Math.sin(a * .3) * q.r); q.f.rotation.y = -a * .3 - Math.PI / 2; } else { q.f.position.set(Math.cos(a) * q.r, q.y + Math.sin(a * 3) * .03, Math.sin(a) * q.r); q.f.rotation.y = -a - Math.PI / 2; } }
  for (const q of S.bubbles || []) { const k = (t * .6 + q.ph) % 1; q.b.position.y = mix(q.y0, q.y1, k); q.b.material.opacity = .7 * (1 - k); }
}

/* ---------- 안 ---------- */
const REL_TANKS = [["tai", -2.6], ["flat", -1.3], ["abal", 0]], REL_TZ = -2.5, REL_TR = .5, REL_TH = .7;
function releaseInterior() {
  const S0 = REL, IL = S0.L - .4, ID = S0.D - .4, WH = 3.0, T = .2; relToday();
  const S = new THREE.Scene(), I = { scene: S, title: "치어 방류소", uiClass: "relUI", target: new THREE.Vector3(0, .8, -.2), yaw0: .15, pitch0: .8, dist0: 11.5, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [5, 17] }, walls: [], views: [], walkStart: { x: 0, z: ID / 2 - .7 }, tanks: [] };
  const M = {
    floor: stdMat("#dfe9ec", { map: terrazzoTex(), roughness: .35 }), tile: stdMat("#f2f8fa", { map: tileTex(), roughness: .4 }), plaster: stdMat("#e9f2f5", { map: plasterTex(), roughness: .9 }), blue: stdMat("#2f6fb0", { roughness: .5 }),
    deep: stdMat("#245a8f", { roughness: .55 }), white: stdMat("#f7f8f6", { roughness: .55 }), wood: stdMat("#b48a5e", { map: plankTex(), roughness: .7 }), iron: stdMat("#5a6266", { metalness: .55, roughness: .4 }),
    glass: new THREE.MeshStandardMaterial({ color: col("#e6f4f8"), transparent: true, opacity: .22, roughness: .05, metalness: .15, depthWrite: false, side: THREE.DoubleSide }),
    water: new THREE.MeshStandardMaterial({ color: col("#5fb3d1"), transparent: true, opacity: .42, roughness: .08, emissive: col("#2f8fb8"), emissiveIntensity: .3, depthWrite: false }),
    hose: stdMat("#3d9a6a", { roughness: .5 }), sand: stdMat("#e6d6ad", { roughness: 1 }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const nw = (o) => { o.userData.noWalk = true; return o; };
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1 })); gnd.position.y = -.35; S.add(gnd);
  add(uvBox(S0.L + .3, .35, S0.D + .3), stdMat("#ffffff", { map: blockTex() }), 0, -.18, 0); add(uvBox(IL, .04, ID), M.floor, 0, .02, 0);
  const W = {}, mk = (key, n, build, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; build(full); const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .35, T), M.blue, s[0], .17, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const wall2 = (P, w, x, z, ry) => { const lo = add(uvBox(w, 1.2, T), M.tile, x, .6, z, P); lo.rotation.y = ry; const hi = add(uvBox(w, WH - 1.2, T), M.plaster, x, 1.2 + (WH - 1.2) / 2, z, P); hi.rotation.y = ry; const bd = add(uvBox(w, .08, T + .03), M.blue, x, 1.22, z, P, false); bd.rotation.y = ry; };
  const sea = textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.5, "#e8f1ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#4f8fc0"; g.fillRect(0, h * .55, w, h * .45); g.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, h * .6 + (i * 37) % (h * .35), 30, 2); });
  // 뒤벽: 「바다로 보내요」 글씨 · 기록 사진 대신 물결 띠
  mk("back", [0, 0, -1], (P) => { wall2(P, IL, 0, -ID / 2 - T / 2, 0);
    const tx = textCanvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#2f6fb0"; g.font = "700 76px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("작은 친구들, 넓은 바다로!", w / 2, 92); });
    add(new THREE.PlaneGeometry(4.2, .52), new THREE.MeshStandardMaterial({ map: tx, transparent: true }), -1.3, 2.4, -ID / 2 + .01, P, false); }, [[0, 0, -ID / 2 - T / 2, IL]]);
  // 왼벽: 바다 창 수조(벽 길이만큼)
  mk("left", [-1, 0, 0], (P) => { wall2(P, ID, -IL / 2 - T / 2, 0, Math.PI / 2); }, [[-IL / 2 - T / 2, 0, 0, ID, Math.PI / 2]]);
  { const aq = grp(-IL / 2 + .4, 0, 0, Math.PI / 2); I.aqua = aq; const AL = 3.8, AH = 1.9, AD = .7;
    add(uvBox(AL + .2, .42, AD + .1), M.blue, 0, .21, 0, aq); add(uvBox(AL + .2, .1, AD + .1), M.blue, 0, .42 + AH + .05, 0, aq);
    add(uvBox(AL, AH, AD), M.glass, 0, .42 + AH / 2, 0, aq, false); add(uvBox(AL - .04, AH - .2, AD - .04), M.water, 0, .42 + (AH - .2) / 2, 0, aq, false);
    const back = textCanvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8fd2e6"); gr.addColorStop(1, "#245f88"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 120, 0); g.lineTo(i * 120 + 60, 0); g.lineTo(i * 120 - 80, h); g.lineTo(i * 120 - 140, h); g.fill(); } });
    add(new THREE.PlaneGeometry(AL - .05, AH - .05), new THREE.MeshBasicMaterial({ map: back, toneMapped: false }), 0, .42 + AH / 2, -AD / 2 + .03, aq, false);
    add(uvBox(AL - .06, .12, AD - .06), M.sand, 0, .48, 0, aq, false); const R = mulberry(31);
    for (let i = 0; i < 9; i++) { const w2 = nw(add(new THREE.ConeGeometry(.05, .4 + R() * .4, 5), stdMat(i % 2 ? "#3f8a4f" : "#5aa05a"), -1.7 + i * .42, .75, -.2 + R() * .3, aq, false)); w2.userData.sway = R() * 6; (I.weeds = I.weeds || []).push(w2); }
    for (let i = 0; i < 5; i++) add(new THREE.DodecahedronGeometry(.08 + R() * .07), stdMat("#9a9488"), -1.5 + i * .75, .56, (R() - .5) * .3, aq, false);
    I.aqFish = []; const sps = ["tai", "tai", "flat", "tai", "abal", "tai", "tai", "flat", "tai", "tai", "tai", "flat", "tai", "tai"];
    sps.forEach((sp, i) => { const f = relFry(sp, sp === "abal" ? 1.6 : 1.9); aq.add(f); I.aqFish.push({ f, sp, ph: i * 1.31, y: sp === "flat" ? .6 : sp === "abal" ? .56 : .8 + (i % 5) * .25, s: .22 + (i % 4) * .06, z: -.2 + (i % 3) * .15, w: AL / 2 - .3, run: 0 }); });
    I.aqBub = []; for (let i = 0; i < 10; i++) { const b = nw(add(new THREE.SphereGeometry(.025, 6, 4), new THREE.MeshStandardMaterial({ color: col("#ffffff"), transparent: true, opacity: .6 }), 1.4 + (i % 2) * .05, .6, .1, aq, false)); I.aqBub.push({ b, ph: i / 10 }); }
    I.ripple = nw(add(new THREE.RingGeometry(.05, .08, 24), new THREE.MeshBasicMaterial({ color: col("#ffffff"), transparent: true, opacity: 0, side: THREE.DoubleSide }), 0, 1.2, AD / 2 + .01, aq, false));
    const lt = new THREE.PointLight(0x9fe3ff, 1.3, 4, 1.5); lt.position.set(0, 2.1, .4); aq.add(lt); }
  // 오른벽: 방류 기록판 · 창 · 물길이 나가는 구멍
  mk("right", [1, 0, 0], (P) => { wall2(P, ID, IL / 2 + T / 2, 0, Math.PI / 2);
    const wu = windowUnit(1.3, 1.0, { cols: 2, rows: 2, frameMat: M.white }); wu.position.set(IL / 2 + .02, 1.7, 2.1); wu.rotation.y = -Math.PI / 2; P.add(wu); const v = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ map: sea, toneMapped: false })); v.position.set(IL / 2 + 1, 1.7, 2.1); v.rotation.y = -Math.PI / 2; P.add(v); I.views.push(v);
    add(new THREE.CircleGeometry(.22, 20), stdMat("#1d2a33"), IL / 2 - .005, .66, REL_TZ, P, false).rotation.y = -Math.PI / 2; }, [[IL / 2 + T / 2, 0, 0, ID, Math.PI / 2]]);
  { const bd = grp(IL / 2 - .06, 1.55, .5, -Math.PI / 2, W.right); I.board = bd; /* 오른벽을 잘라 보면 같이 숨어요 */ add(uvBox(1.7, 1.15, .05), M.wood, 0, 0, 0, bd);
    I.boardTex = textCanvasTex(512, 352, (g, w, h) => relBoardPaint(g, w, h)); add(new THREE.PlaneGeometry(1.56, 1.02), new THREE.MeshStandardMaterial({ map: I.boardTex, roughness: .8 }), 0, 0, .03, bd, false); }
  // 앞벽
  mk("front", [0, 0, 1], (P) => { for (const [x0, x1] of [[-IL / 2, -.8], [.8, IL / 2]]) wall2(P, x1 - x0, (x0 + x1) / 2, ID / 2 + T / 2, 0); add(uvBox(1.6, WH - 2.3, T), M.plaster, 0, 2.3 + (WH - 2.3) / 2, ID / 2 + T / 2, P);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(IL + 4, 3), new THREE.MeshBasicMaterial({ map: sea, toneMapped: false })); v.position.set(0, 1.5, ID / 2 + 2); v.rotation.y = Math.PI; P.add(v); I.views.push(v); }, [[-2.9, 0, ID / 2 + T / 2, 4.2], [2.9, 0, ID / 2 + T / 2, 4.2]]);
  // 치어 수조 셋: 둥근 유리 · 물 · 이름표 · 기포 돌 · 뜰채(테두리에 걸어 둠)
  I.bub = [];
  REL_TANKS.forEach(([sp, x], ti) => {
    const tg = grp(x, 0, REL_TZ), info = REL_SP[sp], tk = { sp, g: tg, x, z: REL_TZ, fry: [], feed: 0 }; I.tanks.push(tk);
    add(new THREE.CylinderGeometry(REL_TR + .04, REL_TR + .06, .16, 28), M.blue, 0, .08, 0, tg); add(new THREE.CylinderGeometry(REL_TR, REL_TR, REL_TH - .16, 28, 1, true), M.glass, 0, .16 + (REL_TH - .16) / 2, 0, tg, false);
    tk.water = add(new THREE.CylinderGeometry(REL_TR - .02, REL_TR - .02, REL_TH - .28, 28), M.water, 0, .16 + (REL_TH - .28) / 2, 0, tg, false); add(new THREE.TorusGeometry(REL_TR, .03, 8, 32), M.blue, 0, REL_TH, 0, tg).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(REL_TR - .03, REL_TR - .03, .02, 28), M.sand, 0, .17, 0, tg, false);
    const lb = textCanvasTex(256, 96, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); g.fillStyle = info.color; g.fillRect(0, 0, 18, h); g.fillStyle = "#245a8f"; g.font = "700 46px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText(info.name + " 치어", w / 2 + 8, 64); });
    add(new THREE.PlaneGeometry(.5, .19), new THREE.MeshStandardMaterial({ map: lb }), 0, .08, REL_TR + .065, tg, false);
    const n = sp === "abal" ? 7 : sp === "flat" ? 6 : 10;
    for (let i = 0; i < n; i++) { const f = relFry(sp, 1.15); tg.add(f); tk.fry.push({ f, ph: i * (Math.PI * 2 / n) + ti, r: sp === "abal" ? REL_TR - .05 : .12 + (i % 3) * .1, y: sp === "flat" ? .2 : sp === "abal" ? .22 + (i % 4) * .09 : .26 + (i % 3) * .09, s: .7 + (i % 4) * .15 }); }
    for (let i = 0; i < 5; i++) { const b = nw(add(new THREE.SphereGeometry(.018, 6, 4), new THREE.MeshStandardMaterial({ color: col("#ffffff"), transparent: true, opacity: .7 }), .18, .2, -.2, tg, false)); I.bub.push({ b, ph: i / 5 + ti * .13 }); }
    // 뜰채: 자루 · 고리 · 그물 주머니
    const net = new THREE.Group(); net.userData.noWalk = true; S.add(net);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1, 6).translate(0, .5, 0), M.wood); handle.castShadow = true; net.add(handle);
    const head = new THREE.Group(); net.add(head); const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .012, 6, 24), M.iron); head.add(ring);
    const bag = new THREE.Mesh(new THREE.ConeGeometry(.125, .2, 14, 1, true), new THREE.MeshStandardMaterial({ color: col("#e8f0e4"), transparent: true, opacity: .55, side: THREE.DoubleSide, roughness: 1 })); bag.rotation.x = -Math.PI / 2; bag.position.z = -.1; head.add(bag);
    tk.net = { g: net, handle, head, catch: [] };
    const restBase = new THREE.Vector3(x + .36, REL_TH + .4, REL_TZ + .3), restHead = new THREE.Vector3(x + .2, REL_TH - .12, REL_TZ + .1); tk.net.rest = [restBase, restHead]; relPlaceNet(tk.net, restBase, restHead);
  });
  // 산소 발생기(뒤 왼쪽 구석) · 호스
  { const pg = grp(-3.85, 0, -2.75); I.pump = pg; add(softBox(.62, .72, .46, .05), M.white, 0, .36, 0, pg); add(uvBox(.5, .12, .02), stdMat("#1d2a33"), 0, .52, .235, pg, false);
    I.pumpLed = add(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshStandardMaterial({ color: col("#5fd47a"), emissive: col("#5fd47a"), emissiveIntensity: 1.5 }), -.18, .34, .245, pg, false);
    I.pumpBtn = add(new THREE.CylinderGeometry(.065, .065, .04, 16), stdMat("#d6402f", { roughness: .4 }), .14, .34, .245, pg, false); I.pumpBtn.rotation.x = Math.PI / 2;
    const tx = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "#1d2a33"; g.fillRect(0, 0, w, h); g.fillStyle = "#9fe3ff"; g.font = "700 34px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("산소 O₂", w / 2, 44); });
    add(new THREE.PlaneGeometry(.3, .075), new THREE.MeshBasicMaterial({ map: tx }), .06, .52, .246, pg, false);
    for (const [sp, x] of REL_TANKS) { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-3.6, .45, -2.95), new THREE.Vector3((x - 3.6) / 2, .95, -3.05), new THREE.Vector3(x - .1, REL_TH + .2, REL_TZ - .35), new THREE.Vector3(x + .05, .25, REL_TZ - .2)]); nw(add(new THREE.TubeGeometry(c, 24, .014, 5), M.hose, 0, 0, 0, S, false)); } }
  // 방류 대기 수조 · 수문 · 물길 · 레버
  { const bx = 2.2, bg = grp(bx, 0, REL_TZ); I.basin = bg; const BW = 1.2, BD = .75, BH = .8;
    add(uvBox(BW + .1, .3, BD + .1), M.blue, 0, .15, 0, bg); add(uvBox(BW, BH - .3, BD), M.glass, 0, .3 + (BH - .3) / 2, 0, bg, false); I.basinWater = add(uvBox(BW - .04, BH - .42, BD - .04), M.water.clone(), 0, .3 + (BH - .42) / 2, 0, bg, false);
    add(uvBox(BW + .1, .05, BD + .1), M.blue, 0, BH, 0, bg, false);
    const lb = textCanvasTex(320, 96, (g, w, h) => { g.fillStyle = "#245a8f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 44px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("방류 대기", w / 2, 62); });
    add(new THREE.PlaneGeometry(.6, .18), new THREE.MeshStandardMaterial({ map: lb }), 0, .15, BD / 2 + .056, bg, false);
    I.gate = add(uvBox(.04, .3, .42), stdMat("#7f9aa8", { metalness: .4, roughness: .4 }), BW / 2 + .02, .55, 0, bg); I.bFry = [];
    // 물길: 대기 수조 오른쪽 → 오른벽 구멍(조금씩 내려가요)
    const x0 = bx + BW / 2 + .04, x1 = IL / 2 - .02, ch = new THREE.CylinderGeometry(.19, .19, x1 - x0, 16, 1, true, Math.PI / 2, Math.PI); ch.rotateZ(Math.PI / 2); ch.rotateX(-Math.PI / 2);
    const chute = add(ch, new THREE.MeshStandardMaterial({ color: col("#2f6fb0"), side: THREE.DoubleSide, roughness: .5 }), (x0 + x1) / 2, .74, REL_TZ, S); chute.rotation.z = -Math.atan2(.14, x1 - x0);
    for (const xx of [x0 + .3, x1 - .4]) add(uvBox(.06, .5, .06), M.iron, xx, .25, REL_TZ, S);
    I.chute = { x0, x1, y0: .66, y1: .52 };   // 물길 바닥 높이(들어가는 쪽 · 나가는 쪽)
    const st = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "rgba(255,255,255,0)"; g.clearRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,255,255,${.3 + (i % 3) * .2})`; g.fillRect(i * 19, (i * 23) % h, 14, 4); } });
    st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(4, 1); I.streamTex = st;
    I.stream = nw(add(new THREE.PlaneGeometry(x1 - x0, .26), new THREE.MeshStandardMaterial({ color: col("#7fd0ec"), map: st, transparent: true, opacity: 0, emissive: col("#3fa0c8"), emissiveIntensity: .4, depthWrite: false }), (x0 + x1) / 2, .64, REL_TZ, S, false));
    I.stream.rotation.x = -Math.PI / 2; I.stream.rotation.y = 0; I.stream.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), -Math.atan2(.14, x1 - x0));
    // 레버: 받침 · 손잡이(돌아가요)
    const lv = grp(3.55, 0, -1.95); I.lever = lv; add(uvBox(.18, .3, .18), M.deep, 0, .15, 0, lv); const piv = new THREE.Group(); piv.position.set(0, .3, 0); lv.add(piv); I.leverPiv = piv;
    add(new THREE.CylinderGeometry(.025, .025, .42, 8).translate(0, .21, 0), M.iron, 0, 0, 0, piv); add(new THREE.SphereGeometry(.055, 12, 8), stdMat("#d6402f", { roughness: .4 }), 0, .44, 0, piv);
    const sg = textCanvasTex(256, 64, (g, w, h) => { g.fillStyle = "#f2c94c"; g.fillRect(0, 0, w, h); g.fillStyle = "#1d2a33"; g.font = "700 36px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("수문 ↓ 당겨요", w / 2, 45); });
    add(new THREE.PlaneGeometry(.17, .045), new THREE.MeshStandardMaterial({ map: sg }), 0, .2, .092, lv, false); }
  // 이젤(내 물고기 그리기) · 물감 탁자
  { const eg = grp(-2.3, 0, 2.25, Math.PI / 2); I.easel = eg; for (const [x, rz] of [[-.32, -.08], [.32, .08]]) add(uvBox(.05, 1.55, .05), M.wood, x, .76, 0, eg).rotation.z = rz; const bl = add(uvBox(.05, 1.4, .05), M.wood, 0, .68, -.32, eg); bl.rotation.x = -.25;
    add(uvBox(.8, .04, .1), M.wood, 0, .62, .05, eg);
    const pic = textCanvasTex(512, 384, (g, w, h) => { g.fillStyle = "#fffdf6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9d8e0"; g.lineWidth = 2; for (let y = 40; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = "#f08a86"; g.beginPath(); g.ellipse(250, 190, 120, 62, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(140, 190); g.lineTo(60, 130); g.lineTo(60, 250); g.fill(); g.fillStyle = "#1b1815"; g.beginPath(); g.arc(320, 175, 10, 0, 7); g.fill(); g.strokeStyle = "#1b1815"; g.lineWidth = 5; g.beginPath(); g.arc(330, 205, 18, .2, 1.4); g.stroke();
      g.fillStyle = "#2f6fb0"; g.font = "700 40px 'Gowun Dodum', sans-serif"; g.fillText("내 물고기", 170, 330); });
    add(new THREE.PlaneGeometry(.78, .6), new THREE.MeshStandardMaterial({ map: pic, roughness: .9 }), 0, .98, .06, eg, false); }
  { const pt = grp(-3.85, 0, 2.5); I.paints = pt; add(uvBox(.9, .06, .6), M.wood, 0, .62, 0, pt); for (const [x, z] of [[-.38, -.24], [.38, -.24], [-.38, .24], [.38, .24]]) add(uvBox(.05, .6, .05), M.wood, x, .3, z, pt);
    ["#d6402f", "#f2c94c", "#2f6fb0", "#3f8a4f", "#f08a86", "#1b1815"].forEach((c, i) => { const t2 = add(new THREE.CylinderGeometry(.03, .03, .16, 8), stdMat(c, { roughness: .4 }), -.3 + (i % 3) * .14, .69, -.1 + Math.floor(i / 3) * .12, pt, false); t2.rotation.z = Math.PI / 2; });
    add(new THREE.CylinderGeometry(.07, .06, .14, 12), stdMat("#c9d8e0", { roughness: .3 }), .3, .72, .1, pt, false); for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(.008, .008, .3, 5), M.wood, .28 + i * .02, .85, .1, pt, false).rotation.z = (i - 1) * .15; }
  // 관장님 책상 · 곰 관장님(모자 · 앞치마) · 구경하는 토끼
  { const dk = grp(2.6, 0, 1.35); I.desk = dk; add(uvBox(1.8, .78, .7), M.blue, 0, .39, 0, dk); add(uvBox(1.9, .05, .78), M.white, 0, .8, 0, dk);
    for (let i = 0; i < 4; i++) add(uvBox(.3, .006, .4), M.white, -.5 + i * .012, .83 + i * .006, 0, dk, false).rotation.y = i * .05;
    add(new THREE.CylinderGeometry(.06, .06, .1, 12), stdMat("#d6402f"), .55, .87, -.05, dk, false); }
  I.boss = makeCritter(critParams("bear", { unit: .5, outline: .022, blinkSeed: 2.7, vest: "#2f6fb0" })); I.boss.root.position.set(2.6, .02, .62); S.add(I.boss.root); I.bossYaw = 0;
  { const P = I.boss.params, cap = grp(0, P.headH - .08, 0, 0, I.boss.head); cap.scale.setScalar(1 / P.unit); add(new THREE.SphereGeometry(.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), stdMat("#2f6fb0"), 0, 0, 0, cap); add(new THREE.CylinderGeometry(.2, .2, .02, 18, 1, false, -Math.PI / 2, Math.PI), stdMat("#245a8f"), 0, .005, .18, cap); }
  I.kid = makeCritter(critParams("bunny", { unit: .4, outline: .02, blinkSeed: 5.2 })); I.kid.root.position.set(-3.25, .02, .9); I.kid.root.rotation.y = -Math.PI / 2; S.add(I.kid.root);
  // 등
  I.lamps = [[-1.8, -.6], [1.8, -.2]].map(([x, z]) => { add(new THREE.CylinderGeometry(.006, .006, .5, 4), M.iron, x, WH - .25, z, S, false); nw(add(new THREE.ConeGeometry(.28, .22, 16, 1, true), stdMat("#2f6fb0", { side: THREE.DoubleSide, metalness: .3 }), x, WH - .55, z, S, false));
    add(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffd49a"), emissiveIntensity: 2 }), x, WH - .62, z, S, false); const l = new THREE.PointLight(0xffe2b8, 2.4, 9, 1.3); l.position.set(x, WH - .75, z); S.add(l); return l; });
  add(uvBox(1.6, .02, .8), stdMat("#2f6fb0", { roughness: 1 }), 0, .04, ID / 2 - .55, S, false);
  I.hemi = new THREE.HemisphereLight(0xe6f3ff, 0x8a9aa0, .65); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.0); I.sun.position.set(3, 8, 9); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.near = 1; sc.far = 26; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  relBasinShow(I);
  I.update = (dt, hr, t) => relUpdate(I, dt, t);
  I.dispose = () => { relStopAll(I); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [I.boss, I.kid]) f.dispose(); REL.live = null; };
  releaseThings(I);
  REL.live = I; return I;
}
function relPlaceNet(net, base, head) {   // 자루 아래끝(손) → 고리(머리)
  const d = new THREE.Vector3().subVectors(head, base), len = Math.max(.2, d.length());
  net.g.position.copy(base); net.handle.scale.set(1, len, 1); net.handle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  net.head.position.copy(d); const flat = new THREE.Vector3(d.x, 0, d.z); if (flat.lengthSq() < 1e-6) flat.set(0, 0, 1); flat.normalize();
  net.head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0)); net.head.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), Math.atan2(flat.x, flat.z));
}
function relBoardPaint(g, w, h) {
  const st = REL.st; g.fillStyle = "#2f3e33"; g.fillRect(0, 0, w, h); g.fillStyle = "#f3eedc"; g.textAlign = "center";
  g.font = "700 40px 'Gowun Batang', serif"; g.fillText("방류 기록판", w / 2, 52); g.font = "26px 'Gowun Dodum', sans-serif"; g.fillStyle = "#9fd3c7"; g.fillText(`오늘 ${st.todayN || 0}마리 · 모두 ${st.total}마리`, w / 2, 96);
  const keys = Object.keys(REL_SP), mx = Math.max(10, ...keys.map((k) => st.sp[k] || 0));
  keys.forEach((k, i) => { const y = 140 + i * 56, n = st.sp[k] || 0; g.textAlign = "left"; g.fillStyle = "#f3eedc"; g.font = "700 28px 'Gowun Dodum', sans-serif"; g.fillText(REL_SP[k].name, 30, y + 22); g.fillStyle = REL_SP[k].color; g.fillRect(120, y, 300 * n / mx, 30); g.fillStyle = "#f3eedc"; g.font = "24px 'Gowun Dodum', sans-serif"; g.fillText(n + "마리", 120 + 300 * n / mx + 10, y + 23); });
  g.textAlign = "center"; g.fillStyle = "#f2c94c"; g.font = "22px 'Gowun Dodum', sans-serif"; const L0 = st.log[0]; g.fillText(L0 ? `마지막: ${L0.d} ${L0.t}` : "아직 방류한 적 없어요", w / 2, 330);
}
function relBoardRedraw(I) { const t = I.boardTex; if (!t) return; const g = t.image.getContext("2d"); relBoardPaint(g, t.image.width, t.image.height); t.needsUpdate = true; }
function relBasinShow(I) {   // 대기 수조 안 치어(종류 비율대로 최대 18마리)
  for (const q of I.bFry) q.f.removeFromParent(); I.bFry = []; const tot = relBasinN(); if (!tot) return;
  const n = Math.min(18, tot); let k = 0;
  for (const b of REL.st.basin) { const m = Math.max(1, Math.round(n * b.n / tot)); for (let i = 0; i < m && k < 18; i++, k++) { const f = relFry(b.sp, 1.15); I.basin.add(f); I.bFry.push({ f, sp: b.sp, ph: k * .9, y: b.sp === "flat" ? .36 : b.sp === "abal" ? .34 : .42 + (k % 3) * .08, s: .6 + (k % 4) * .12 }); } }
}

/* ---------- 몸짓: 자세 열쇠(초, 자세)를 부드럽게 이어요 ---------- */
const REL_REST = { armR: { rz: 4 }, armL: { rz: 4 } };
const REL_ARMS = (rx, rz = -45, sy = 3.4, s = 1.15, fore = -10) => ({ armR: { rx, rz, sy, s }, foreR: { rx: fore }, armL: { rx, rz, sy, s }, foreL: { rx: fore } });
function relGest(c, keys, hooks = []) { REL.g = { c, keys, t0: performance.now() / 1000, hooks: hooks.map(([t, fn]) => ({ t, fn, done: false })) }; }
function relGestStep(now) {
  const G = REL.g; if (!G) return null; const t = now - G.t0, K = G.keys;
  for (const h of G.hooks) if (!h.done && t >= h.t) { h.done = true; h.fn(); }
  if (t >= K[K.length - 1][0]) { G.c.pose(null); REL.g = null; for (const h of G.hooks) if (!h.done) { h.done = true; h.fn(); } return null; }
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const [t0, a] = K[i], [t1, b] = K[i + 1], k = smooth(0, 1, (t - t0) / Math.max(.001, t1 - t0)); const P = critMixPose(a, b, k); G.c.pose(P); return t;
}
/* 걸어가서(서는 자리) → 물건을 보고 → 할 일. 걷지 않던 중이면 걷기를 켜요 */
function relGo(I, stand, look, then) {
  if (REL.go || REL.g || REL.busy) { toast("하던 걸 마저 하고 있어요"); return; }
  if (!IW.on) inWalkStart(); if (!IW.on || !IW.c) { then(); return; }
  ixSelect(I, null); REL.busy = true; REL.go = { x: stand[0], z: stand[1], lx: look[0], lz: look[1], then, t0: performance.now() / 1000, stuck: 0 };
}
function relGoStep(dt, now) {
  const g = REL.go; if (!g || !IW.on) return; const dx = g.x - IW.x, dz = g.z - IW.z, d = Math.hypot(dx, dz);
  if (IW.speed > .05 && now - g.t0 > .2) { REL.go = null; REL.busy = false; return; }   // 손으로 걸으면 그만둬요
  if (d > .06 && now - g.t0 < 6) {
    const step = Math.min(d, WK.walk * .8 * dt), nx = IW.x + dx / d * step, nz = IW.z + dz / d * step; let h = inStand(nx, nz, IW.y);
    if (h === null) for (const a of [.6, -.6, 1.1, -1.1]) { const c = Math.cos(a), s = Math.sin(a), mx = (dx * c - dz * s) / d * step, mz = (dx * s + dz * c) / d * step, hh = inStand(IW.x + mx, IW.z + mz, IW.y); if (hh !== null) { IW.x += mx; IW.z += mz; IW.y = hh; h = -1; break; } }
    else { IW.x = nx; IW.z = nz; IW.y = h; }
    if (h === null) g.stuck += dt; if (g.stuck > .8) { const s = inFree(g.x, g.z); if (s) { IW.x = s.x; IW.z = s.z; IW.y = s.y; IW.showY = s.y; } }
    IW.gait = 1; IW.phase += step * 3.5; let turn = (Math.atan2(dx, dz) - IW.face) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2; IW.face += turn * Math.min(1, dt * 10);
    return;
  }
  const want = Math.atan2(g.lx - IW.x, g.lz - IW.z); let turn = (want - IW.face) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
  IW.face += turn * Math.min(1, dt * 9); if (Math.abs(turn) < .06) { IW.face = want; REL.go = null; g.then(); }
}
function relStopAll(I) { if (REL.g) REL.g.c.pose(null, true); REL.g = null; REL.go = null; REL.busy = false; REL.fx = []; REL.scoop = null; REL.lever = null; REL.gateT = 0; REL.handful = null; if (I && I.tanks) for (const tk of I.tanks) { tk.net.catch.forEach((f) => f.removeFromParent()); tk.net.catch = []; } }
const relHands = (c) => c.hand("R", new THREE.Vector3()).lerp(c.hand("L", new THREE.Vector3()), .5);
/* 뜰채로 뜨기: 손을 앞으로 뻗어 물속을 휘휘 → 들어 올려 → 대기 수조 쪽으로 휙(치어가 날아가요) */
function relScoop(I, tk) {
  const st = relToday(), info = REL_SP[tk.sp]; if (relBasinN() >= REL_BASIN_MAX) { toast(`대기 수조가 가득 찼어요(${REL_BASIN_MAX}마리). 레버로 수문을 열어 바다로 보내요`); return; }
  if (st.taken[tk.sp] >= info.stock) { toast(`오늘 ${info.name} 치어는 다 보냈어요. 내일 또 와요`); return; }
  relGo(I, [tk.x, REL_TZ + .95], [tk.x, REL_TZ], () => {
    const n = Math.min(3 + Math.floor(Math.random() * 4), REL_BASIN_MAX - relBasinN(), info.stock - st.taken[tk.sp]);
    const side = Math.sign(I.basin.position.x - tk.x) || 1;   // 대기 수조가 오른쪽(화면)이면 몸을 그쪽으로 틀어요
    const REACH = { root: { squash: .97 }, chest: { rx: -4 }, head: { rx: 14 }, ...REL_ARMS(-108, -42), legR: { rx: -8 }, legL: { rx: 8 } };   // 손이 수조 테두리 높이(약 0.6m)에서 앞으로
    const SWEEP = { ...REACH, chest: { rx: -4, ry: 16 } }, SWEEP2 = { ...REACH, chest: { rx: -4, ry: -16 } };
    const LIFT = { root: { squash: 1.03 }, chest: { rx: -10 }, head: { rx: -6 }, ...REL_ARMS(-125, -42, 3.4, 1.15, -12) };
    const FLICK = { root: { squash: 1.02 }, chest: { rx: -8, ry: -30 * side }, head: { ry: -22 * side }, ...REL_ARMS(-120, -42, 3.4, 1.15, -4) };
    REL.scoop = { tk, n, t0: performance.now() / 1000, side };
    relGest(IW.c, [[0, REL_REST], [.45, REACH], [.85, SWEEP], [1.25, SWEEP2], [1.75, LIFT], [2.15, FLICK], [2.75, REL_REST]], [
      [1.3, () => { for (let i = 0; i < Math.min(n, 5); i++) { const f = relFry(tk.sp, 1.15); I.scene.add(f); tk.net.catch.push(f); } }],
      [1.95, () => { const H = new THREE.Vector3(); tk.net.head.getWorldPosition(H); const B = new THREE.Vector3(); I.basin.getWorldPosition(B);
        tk.net.catch.forEach((f, i) => REL.fx.push({ kind: "hop", f, a: H.clone(), b: B.clone().add(new THREE.Vector3((i - 2) * .14, .5, (i % 2 - .5) * .2)), t0: performance.now() / 1000 + i * .08, dur: .85 })); tk.net.catch = []; }],
      [2.9, () => { REL.st.basin.push({ sp: tk.sp, n }); st.taken[tk.sp] += n; relSave(); relBasinShow(I); toast(`${info.name} 치어 ${n}마리를 대기 수조로! (대기 ${relBasinN()}마리)`); REL.scoop = null; REL.busy = false; }],
    ]);
  });
}
/* 먹이 주기: 한 줌 쥐고 두 번 휙휙 · 알갱이가 손에서 날아가 물에 떨어지면 치어가 몰려와요 */
function relFeed(I, tk) {
  relGo(I, [tk.x + .15, REL_TZ + .95], [tk.x, REL_TZ], () => {
    const WIND = { chest: { rx: -6, ry: -12 }, armR: { rx: -70, rz: 30, sy: 2.4, s: 1.1 }, foreR: { rx: -60 }, armL: { rz: 6 } }, TOSS = { chest: { rx: -4, ry: 8 }, head: { rx: 8 }, armR: { rx: -118, rz: -22, sy: 3.2, s: 1.12 }, foreR: { rx: -4 }, armL: { rz: 6 } };
    const handful = new THREE.Group(); for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.018, 5, 4), stdMat("#a8743f")); p.position.set((i % 3 - 1) * .02, Math.floor(i / 3) * .02, (i % 2) * .02); handful.add(p); } I.scene.add(handful); REL.handful = handful;
    const toss = () => { const P = IW.c.hand("R", new THREE.Vector3()), T = new THREE.Vector3(tk.x, REL_TH - .06, REL_TZ);
      for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.012, 5, 4), stdMat("#a8743f")); I.scene.add(p); REL.fx.push({ kind: "pellet", f: p, a: P.clone(), b: T.clone().add(new THREE.Vector3((Math.random() - .5) * .5, 0, (Math.random() - .5) * .5)), t0: performance.now() / 1000 + i * .03, dur: .55, sink: 2.4 }); }
      tk.feed = performance.now() / 1000 + 5; };
    relGest(IW.c, [[0, REL_REST], [.35, WIND], [.6, TOSS], [.95, WIND], [1.2, TOSS], [1.7, REL_REST]], [[.6, toss], [1.2, () => { toss(); handful.removeFromParent(); REL.handful = null; }], [1.75, () => { REL.busy = false; toast(`${REL_SP[tk.sp].name} 치어들이 먹이에 몰려와요`); }]]);
  });
}
/* 유리 톡톡: 검지로 두 번 · 물결 · 물고기가 흩어져요 · 토끼도 깜짝 */
function relTap(I) {
  const P = new THREE.Vector3(); I.aqua.getWorldPosition(P);
  relGo(I, [P.x + .78, .3], [P.x, .3], () => {
    const POINT = { chest: { rx: -4 }, armR: { rx: -115, rz: -28, sy: 3.3, s: 1.1 }, foreR: { rx: -8 }, armL: { rz: 6 } }, TAP = { ...POINT, foreR: { rx: -34 } };
    const tap = () => { const H = IW.c.hand("R", new THREE.Vector3()); I.aqua.worldToLocal(H); I.ripple.position.set(H.x, clamp(H.y, .6, 2.2), I.ripple.position.z); I.ripple.userData.t0 = performance.now() / 1000; for (const q of I.aqFish) q.run = performance.now() / 1000 + 1.6; I.kidHop = performance.now() / 1000; };
    relGest(IW.c, [[0, REL_REST], [.35, POINT], [.5, TAP], [.65, POINT], [.8, TAP], [.95, POINT], [1.4, REL_REST]], [[.5, tap], [.8, tap], [1.45, () => { REL.busy = false; }]]);
  });
}
/* 산소 발생기 단추 누르기 */
function relPump(I) {
  const P = new THREE.Vector3(); I.pump.getWorldPosition(P);
  relGo(I, [P.x + .38, P.z + .7], [P.x + .38, P.z - .3], () => {   // 오른손이 단추에 닿도록 조금 오른쪽(몸 기준)에 서요
    const PRESS = { chest: { rx: 6 }, head: { rx: 10 }, armR: { rx: -88, rz: -18, sy: 3, s: 1.1 }, foreR: { rx: -22 }, armL: { rz: 6 } }, PUSH = { ...PRESS, armR: { rx: -88, rz: -18, sy: 3.4, s: 1.1 }, foreR: { rx: -4 } };
    relGest(IW.c, [[0, REL_REST], [.4, PRESS], [.6, PUSH], [.8, PRESS], [1.25, REL_REST]], [[.6, () => { REL.st.pump = !REL.st.pump; relSave(); I.pumpBtn.position.z = .23; setTimeout(() => { I.pumpBtn.position.z = .245; }, 220); toast(REL.st.pump ? "산소를 켰어요. 보글보글" : "산소를 껐어요. 치어들이 숨차해요!"); }], [1.3, () => { REL.busy = false; }]]);
  });
}
/* 수문 레버: 두 손으로 잡고 몸을 뒤로 젖혀 당겨요 → 수문이 열리고 물길로 치어가 바다로 */
function relRelease(I) {
  if (!relBasinN()) { toast("대기 수조가 비었어요. 치어 수조에서 뜰채로 떠 와요"); return; }
  const P = new THREE.Vector3(); I.lever.getWorldPosition(P);
  relGo(I, [P.x, P.z + .45], [P.x, P.z], () => {
    const GRAB = { chest: { rx: -10 }, head: { rx: -8 }, ...REL_ARMS(-125, -45, 3.4, 1.15, -10) }, PULL = { root: { pz: -6, squash: .97 }, chest: { rx: -18 }, head: { rx: -6 }, ...REL_ARMS(-100, -45, 3.0, 1.12, -14), legR: { rx: -14 }, legL: { rx: 10 } };
    const CHEER = { chest: { rx: -8 }, head: { rx: -14 }, armR: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreR: { rz: 15 }, armL: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreL: { rz: 15 }, earAR: { rx: 12 }, earAL: { rx: 12 } };
    REL.lever = { t0: performance.now() / 1000 };
    relGest(IW.c, [[0, REL_REST], [.4, GRAB], [1.1, PULL], [1.5, PULL], [1.9, REL_REST], [2.3, REL_REST], [2.7, CHEER], [3.4, CHEER], [3.9, REL_REST]], [
      [1.1, () => { relOpenGate(I); }], [3.95, () => { REL.busy = false; }],
    ]);
  });
}
function relOpenGate(I) {
  const now = performance.now() / 1000, st = relToday(), list = st.basin.slice(), n = relBasinN();
  REL.gateT = now; const C = I.chute; I.bFry.forEach((q, i) => { const a = new THREE.Vector3(); q.f.getWorldPosition(a); q.f.removeFromParent(); I.scene.add(q.f); q.f.position.copy(a);
    REL.fx.push({ kind: "slide", f: q.f, a, b: new THREE.Vector3(C.x1 + .1, C.y1 - .05, REL_TZ), via: new THREE.Vector3(C.x0 + .05, C.y0, REL_TZ), t0: now + .25 + i * .14, dur: 1.4 }); }); I.bFry = [];
  setTimeout(() => {
    for (const b of list) st.sp[b.sp] = (st.sp[b.sp] || 0) + b.n; st.total += n; st.todayN = (st.todayN || 0) + n; st.basin = [];
    const d = new Date(Date.now() + 9 * 3600e3), when = `${d.getUTCMonth() + 1}/${d.getUTCDate()}`, tm = `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
    const parts = {}; for (const b of list) parts[b.sp] = (parts[b.sp] || 0) + b.n; const txt = Object.entries(parts).map(([k, v]) => `${REL_SP[k].name} ${v}`).join(" · ");
    st.log.unshift({ d: when, t: `${txt}마리`, n }); st.log = st.log.slice(0, 12); relSave(); if (REL.live) { relBoardRedraw(REL.live); relBasinShow(REL.live); }
    toast(`${txt}마리가 바다로 갔어요! 모두 ${st.total}마리`); if (REL.live) { REL.live.bossCheer = performance.now() / 1000; }
  }, 2600);
}

function relUpdate(I, dt, t) {
  const now = performance.now() / 1000, day = t.light, night = t.night, st = REL.st;
  I.scene.background = col("#e5eef2").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .4 + day * .45; I.sun.intensity = day * 1.0; I.sun.color.copy(t.sun);
  for (const l of I.lamps) l.intensity = 1.6 + night * 2.2;
  for (const v of I.views) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
  // 걸어가기 · 몸짓 · 뜰채(손에 쥐어요)
  relGoStep(dt, now); const gt = relGestStep(now);
  for (const tk of I.tanks) {
    const sc = REL.scoop && REL.scoop.tk === tk ? REL.scoop : null, N = tk.net;
    if (sc && gt !== null && IW.c) {
      const base = relHands(IW.c), C = new THREE.Vector3(tk.x, 0, REL_TZ), toMe = new THREE.Vector3(IW.x - tk.x, 0, IW.z - REL_TZ).normalize(), B = I.basin.position;
      const water = C.clone().addScaledVector(toMe, .12).setY(REL_TH - .32), up = C.clone().setY(REL_TH + .45), fl = up.clone().add(new THREE.Vector3(Math.sign(B.x - tk.x) * .3, .12, 0));
      let head; const sw = (a) => water.clone().add(new THREE.Vector3(Math.cos(a) * .17, 0, Math.sin(a) * .12));
      if (gt < .45) head = N.rest[1].clone().lerp(water, smooth(0, 1, gt / .45));
      else if (gt < 1.25) head = sw((gt - .45) / .8 * Math.PI * 2.2);
      else if (gt < 1.75) head = sw(Math.PI * 2.2).lerp(up, smooth(0, 1, (gt - 1.25) / .5));
      else if (gt < 2.15) head = up.clone().lerp(fl, smooth(0, 1, (gt - 1.75) / .4));
      else head = fl.clone().lerp(N.rest[1], smooth(0, 1, (gt - 2.15) / .6));
      if (gt > 2.15) base.lerp(N.rest[0], smooth(0, 1, (gt - 2.15) / .6));   // 끝에는 다시 테두리에 걸어요
      relPlaceNet(N, base, head); N.moved = true;
      N.catch.forEach((f, i) => { const H = new THREE.Vector3(); N.head.getWorldPosition(H); f.position.copy(H).add(new THREE.Vector3((i - 2) * .04, -.08 + Math.abs(Math.sin(now * 14 + i)) * .03, 0)); f.rotation.set(0, now * 3 + i, Math.sin(now * 20 + i) * .6); });
    } else if (N.moved !== false) { relPlaceNet(N, N.rest[0], N.rest[1]); N.moved = !!sc; }
    // 치어 움직임: 산소가 꺼지면 느려지고 수면으로 · 먹이를 주면 위로 모여요
    const fed = tk.feed > now, slow = st.pump ? 1 : .35;
    for (const q of tk.fry) { const a = now * q.s * slow + q.ph;
      if (tk.sp === "abal") { const ang = q.ph + Math.sin(now * .05 + q.ph) * .3; q.f.position.set(Math.cos(ang) * q.r, q.y + Math.sin(now * .1 + q.ph) * .03, Math.sin(ang) * q.r); q.f.rotation.set(0, -ang, Math.PI / 2); continue; }
      const r = fed ? q.r * .45 : q.r, y = fed ? REL_TH - .2 : !st.pump ? REL_TH - .17 + Math.sin(a * 4) * .01 : tk.sp === "flat" ? q.y + Math.max(0, Math.sin(a * .7)) * .05 : q.y + Math.sin(a * 3) * .03;
      const k = tk.sp === "flat" && !fed ? .3 : 1; q.f.position.x = mix(q.f.position.x, Math.cos(a * k) * r, Math.min(1, dt * 4)); q.f.position.z = mix(q.f.position.z, Math.sin(a * k) * r, Math.min(1, dt * 4)); q.f.position.y = mix(q.f.position.y, y, Math.min(1, dt * 3)); q.f.rotation.y = -a * k - Math.PI / 2; }
  }
  for (const q of I.bub) { const k = (now * .7 + q.ph) % 1; q.b.visible = st.pump; q.b.position.y = mix(.2, REL_TH - .14, k); q.b.position.x = .18 + Math.sin(k * 9 + q.ph * 6) * .02; q.b.material.opacity = .7 * (1 - k); }
  I.pumpLed.material.emissiveIntensity = st.pump ? 1.2 + Math.sin(now * 3) * .4 : 0; I.pumpLed.material.color.set(st.pump ? "#5fd47a" : "#4a4a4a");
  // 바다 창 수조
  for (const q of I.aqFish) { const run = q.run > now ? 2.6 : 1, a = now * q.s * run + q.ph, x = Math.sin(a) * q.w;
    if (q.sp === "abal") { q.f.position.set(-1.6 + (q.ph % 3.2), q.y, q.z); continue; }
    q.f.position.set(x, q.y + Math.sin(a * 2.1) * .06 + (run > 1 ? -.1 : 0), q.z + (run > 1 ? -.12 : 0)); q.f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; }
  for (const q of I.aqBub) { const k = (now * .45 + q.ph) % 1; q.b.position.y = mix(.6, 2.15, k); q.b.position.x = 1.4 + Math.sin(k * 8 + q.ph * 9) * .04; q.b.material.opacity = .6 * (1 - k * k); }
  for (const w2 of I.weeds || []) w2.rotation.z = Math.sin(now * 1.2 + w2.userData.sway) * .12;
  { const r = I.ripple, t0 = r.userData.t0 || -9, k = (now - t0) / .7; r.material.opacity = k < 1 ? .8 * (1 - k) : 0; r.scale.setScalar(1 + k * 4); }
  // 대기 수조 치어 · 레버 · 수문 · 물줄기
  for (const q of I.bFry) { const a = now * q.s + q.ph; q.f.position.set(Math.cos(a) * .38, q.y + Math.sin(a * 3) * .02, Math.sin(a) * .2); q.f.rotation.y = -a - Math.PI / 2; }
  { const L0 = REL.lever && gt !== null, lt = L0 ? gt : 99; let ang = 0;   // 몸짓 시간에 맞춰요
    if (lt < 1.9 && IW.c) { const piv = I.leverPiv, W = new THREE.Vector3(); piv.getWorldPosition(W); const H = relHands(IW.c), dz = H.z - W.z, dy = H.y - W.y; const aim = Math.atan2(dz, dy);   // 손잡이 끝이 손을 따라가요
      ang = lt < .4 ? aim * smooth(0, 1, lt / .4) : aim; ang = clamp(ang, 0, 1.3); }
    else ang = mix(I.leverPiv.rotation.x, 0, Math.min(1, dt * 5));
    I.leverPiv.rotation.x = ang; if (REL.lever && gt === null) REL.lever = null; }
  { const gt2 = REL.gateT ? now - REL.gateT : 99, open = gt2 < 3.6 ? smooth(0, .3, gt2) * (1 - smooth(3.1, 3.6, gt2)) : 0; I.gate.position.y = .55 + open * .32;
    I.stream.material.opacity = open * .85; I.streamTex.offset.x -= dt * 1.8; I.basinWater.scale.y = 1 - open * .25; I.basinWater.position.y = .3 + (.8 - .42) / 2 - open * .05; }
  // 효과: 날아가는 치어 · 먹이 알갱이 · 물길 미끄럼
  REL.fx = REL.fx.filter((e) => { const k = (now - e.t0) / e.dur; if (k < 0) { e.f.visible = e.kind !== "pellet"; if (e.kind === "hop") e.f.position.copy(e.a); return true; } e.f.visible = true;
    if (e.kind === "hop") { if (k >= 1) { e.f.removeFromParent(); return false; } e.f.position.lerpVectors(e.a, e.b, k); e.f.position.y += Math.sin(Math.PI * k) * .8; e.f.rotation.z = k * 9; return true; }
    if (e.kind === "pellet") { if (k < 1) { e.f.position.lerpVectors(e.a, e.b, k); e.f.position.y += Math.sin(Math.PI * k) * .25; return true; } const s = (now - e.t0 - e.dur) / e.sink; if (s >= 1) { e.f.removeFromParent(); return false; } e.f.position.y = e.b.y - s * .25; e.f.scale.setScalar(1 - s); return true; }
    if (e.kind === "slide") { if (k >= 1) { e.f.removeFromParent(); return false; } if (k < .25) e.f.position.lerpVectors(e.a, e.via, k / .25); else e.f.position.lerpVectors(e.via, e.b, (k - .25) / .75); e.f.rotation.y = 0; e.f.rotation.z = Math.sin(now * 18) * .3; return true; }
    return false; });
  if (REL.handful && IW.c) REL.handful.position.copy(IW.c.hand("R", new THREE.Vector3()));
  // 관장님: 고르면 나를 봐요 · 방류하면 만세 · 토끼: 유리 톡톡에 깡충
  { const B = I.boss, cheer = I.bossCheer && now - I.bossCheer < 1.8; let yaw = 0; if (IW.on && Math.hypot(IW.x - B.root.position.x, IW.z - B.root.position.z) < 3.2) yaw = clamp(Math.atan2(IW.x - B.root.position.x, IW.z - B.root.position.z), -1.2, 1.2);
    I.bossYaw = mix(I.bossYaw, yaw, Math.min(1, dt * 3)); B.root.rotation.y = I.bossYaw;
    if (cheer && !I.bossPosed) { B.pose({ chest: { rx: -8 }, head: { rx: -12 }, armR: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreR: { rz: 15 }, armL: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreL: { rz: 15 } }); I.bossPosed = true; }
    if (!cheer && I.bossPosed) { B.pose(null); I.bossPosed = false; } }
  { const k = I.kidHop ? now - I.kidHop : 9; I.kid.root.position.y = .02 + (k < .5 ? Math.sin(k / .5 * Math.PI) * .18 : 0); }
  const fk = clamp(.5 + day * .5, .5, 1.05); for (const f of [I.boss, I.kid]) { f.setLight(fk); f.animate(now); }
}

/* ---------- 고르기 · 정보 상자 · 할 일 ---------- */
function releaseThings(I) {
  const st = REL.st;
  for (const tk of I.tanks) { const info = REL_SP[tk.sp];
    thing(I, tk.g, { label: info.name + " 치어 수조", info: () => { relToday(); return { cat: "치어 수조", color: info.color, title: `${info.name} 치어 수조`, desc: info.say + (st.pump ? "" : " <b>산소가 꺼져 있어 숨차해요!</b>"), meta: `오늘 남은 치어 ${info.stock - st.taken[tk.sp]}마리 · 대기 수조 ${relBasinN()}/${REL_BASIN_MAX}`,
      actions: [{ label: "뜰채로 뜨기", run: () => relScoop(I, tk) }, { label: "먹이 주기", primary: false, run: () => relFeed(I, tk) }] }; } }); }
  thing(I, I.basin, { label: "방류 대기 수조", info: () => { const parts = {}; for (const b of st.basin) parts[b.sp] = (parts[b.sp] || 0) + b.n; const txt = Object.entries(parts).map(([k, v]) => `${REL_SP[k].name} ${v}마리`).join(" · ");
    return { cat: "대기 수조", color: "#245a8f", title: "방류 대기 수조", desc: txt ? `바다로 갈 준비를 마친 치어들: <b>${txt}</b>. 옆의 레버를 당기면 수문이 열려요.` : "아직 비어 있어요. 치어 수조에서 뜰채로 떠 오면 여기로 들어와요.", meta: `${relBasinN()}/${REL_BASIN_MAX}마리`,
      actions: [{ label: "수문 열기", run: () => relRelease(I) }] }; } });
  thing(I, I.lever, { label: "수문 레버", info: () => ({ cat: "레버", color: "#d6402f", title: "수문 레버", desc: "두 손으로 잡고 힘껏 당기면 대기 수조의 수문이 열려, 치어들이 물길을 타고 바다로 나가요.", meta: `대기 ${relBasinN()}마리`, actions: [{ label: "당겨서 방류하기", run: () => relRelease(I) }] }) });
  thing(I, I.pump, { label: "산소 발생기", info: () => ({ cat: "산소", color: "#3d9a6a", title: "산소 발생기", desc: st.pump ? "보글보글, 세 수조에 산소를 넣고 있어요. 치어들이 힘차게 헤엄쳐요." : "꺼져 있어요! 치어들이 수면에 올라와 뻐끔거려요.", actions: [{ label: st.pump ? "끄기" : "켜기", primary: !st.pump, run: () => relPump(I) }] }) });
  thing(I, I.aqua, { label: "바다 창 수조", info: () => ({ cat: "수조", color: "#2f6fb0", title: "바다 창 수조", desc: "조금 자란 참돔 · 광어 · 전복이 바다로 가기 전에 지내는 큰 수조예요. 토끼가 코를 박고 구경 중이에요.", actions: [{ label: "유리 톡톡", run: () => relTap(I) }] }) });
  thing(I, I.board, { label: "방류 기록판", info: () => { const L = st.log.slice(0, 4).map((x) => `${x.d} ${escHTML(x.t)}`).join("<br>"); return { cat: "기록", color: "#2f3e33", title: "방류 기록판", desc: L || "아직 방류한 적이 없어요. 첫 기록을 남겨 봐요!", meta: `오늘 ${st.todayN || 0}마리 · 모두 ${st.total}마리` }; } });
  thing(I, I.easel, { label: "그림 이젤", info: () => ({ cat: "이젤", color: "#f08a86", title: "내 물고기 그리기", desc: "직접 그린 물고기에 이름을 붙여 바다로 보내는 곳이에요. <b>화면 모양을 지금 고르는 중</b>이라 곧 열려요." }) });
  thing(I, I.paints, { label: "물감 탁자", info: () => ({ cat: "물감", color: "#f2c94c", title: "물감 탁자", desc: "빨강 · 노랑 · 파랑 · 초록 · 분홍 · 검정 물감과 붓통. 이젤에서 쓸 거예요." }) });
  thing(I, I.boss.root, { label: "곰 관장님", info: () => ({ cat: "관장님", color: "#2f6fb0", title: "곰 관장님", desc: st.total ? `“벌써 <b>${st.total}</b>마리나 보냈네요! 바다가 고마워할 거예요.”` : "“어서 와요! 치어 수조에서 뜰채로 떠서 대기 수조에 모은 다음, 레버를 당기면 바다로 가요.”", meta: `오늘 방류 ${st.todayN || 0}마리 · 산소 ${st.pump ? "켜짐" : "꺼짐"}` }) });
  thing(I, I.kid.root, { label: "구경하는 토끼", info: () => ({ cat: "손님", color: "#c75a8a", title: "구경하는 토끼", desc: "“저기 납작한 게 광어래! 눈이 한쪽에 몰려 있어!”" }) });
}

BUILDINGS.push({ id: "release", name: "방류소", isle: "main", plots: [12], settle: true, desc: "낚시 상점 옆 흰 타일 · 파란 지붕 건물. 참돔 · 광어 · 전복 치어를 뜰채로 떠서 수문을 열어 바다로 보내요. 큰 수조 창엔 치어가 헤엄쳐요.", exterior: releaseExterior, interior: releaseInterior, ui: null });
