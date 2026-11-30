/* ===================== 건물 ③ 본섬 동사무소 =====================
   본섬 윗마을, 윗마을 공원 옆 언덕. 골목길이 정문 앞에서 끝나요. 앞(남쪽)으로 마당, 뒤로 언덕 숲.
   바깥: 붉은 벽돌 2층 · 층마다 흰 콘크리트 띠 · 흰 난간벽 · 초록 방수 옥상(물탱크 · 옥탑 · 마을 방송 확성기) ·
         현관 차양(둥근 기둥 둘 · 「민원실」 간판) · 유리 쌍여닫이문 · 경사로 · 깃대 셋(군도 · 본섬 · 마을 깃발) ·
         노란 은행나무와 떨어진 은행잎 · 마을 알림판 · 자전거(Tripo) · 낮은 벽돌 담 · 세로 간판 문기둥 · 화단.
   안(민원실): 데코타일 바닥 · 연두 칠 징두리 · 긴 창구 셋(번호 전광판) · 대기 의자 · 번호표 발행기 · 정수기 ·
              석유난로 · 기재대 · 이웃 게시판(코르크, 쪽지가 그대로 붙어요) · 본섬 지도 · 서류 캐비닛 · 복사기 ·
              마을 방송 자리(앰프 · 마이크 · 「방송 중」 등). 고양이 주무관 · 여우 이장님.
   전용 UI 「민원 창구」: 번호표 뽑기 → 딩동 전광판 · 1번 창구 전입 신고(서식 · 도장 → 섬 주민 카드) ·
              2번 창구 마을 방송(앰프 패널 · 바늘 · 차임 · 오늘 방송 원고) · 3번 창구 이웃 게시판(쪽지 붙이기 · 떼기).
   기록은 이 브라우저에 (g2.office.v1). 나중에 서버를 붙이면 게시판 쪽지를 이웃과 나눠요. */
const OFC = {
  st: { reg: null, notes: [], ticket: 0, casts: 0 },
  L: 15, D: 9, FL: .45, F1: 3.3, F2: 3.1, BZ: -3.6,
  glow: [], lamps: [], flags: [], live: null, onAir: 0,
};
try { const s = JSON.parse(localStorage.getItem("g2.office.v1") || "null"); if (s) OFC.st = { ...OFC.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const ofcSave = () => { try { localStorage.setItem("g2.office.v1", JSON.stringify(OFC.st)); } catch (e) { /* 무시 */ } };
const OFC_SEED = [
  { who: "곰 역장", t: "대합실 난로 옆에 파란 우산을 맡아 뒀어요. 주인을 찾아요.", c: "y" },
  { who: "기사님", t: "트럭 타실 분은 역전 광장으로! 짐도 실어 드려요.", c: "b" },
  { who: "고양이 주무관", t: "전입 신고는 1번 창구. 도장이 없어도 괜찮아요.", c: "p" },
  { who: "여우 이장", t: "토요일 오후에 윗마을 공원 은행잎을 같이 쓸어요. 빗자루 빌려 드려요.", c: "g" },
];
const OFC_PAPER = { y: "#fbe7a1", b: "#cfe3f3", p: "#f7d3d6", g: "#d6e9c4", w: "#fbf7ee" };
const ofcNotes = () => [...OFC_SEED.map((n) => ({ ...n, seed: true })), ...OFC.st.notes];
const kstNow = () => new Date(Date.now() + 9 * 3600e3);
const ofcDate = (d = kstNow()) => `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`;
function ofcEmblem(g, x, y, r, ink = "#2f6b55") {   // 마을 표지: 둥근 테 안에 물결 둘 · 새싹 하나 (징검다리 군도 본섬)
  g.save(); g.translate(x, y); g.lineWidth = r * .12; g.strokeStyle = ink; g.fillStyle = ink;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  for (const k of [.28, .55]) { g.beginPath(); g.moveTo(-r * .72, r * k); for (let i = 0; i <= 12; i++) { const t = i / 12; g.lineTo(-r * .72 + t * r * 1.44, r * k + Math.sin(t * Math.PI * 3) * r * .08); } g.stroke(); }
  g.beginPath(); g.moveTo(0, r * .15); g.lineTo(0, -r * .35); g.stroke();
  g.beginPath(); g.ellipse(-r * .2, -r * .45, r * .22, r * .11, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(r * .2, -r * .5, r * .22, r * .11, .5, 0, 7); g.fill();
  g.restore();
}

/* ---------- 바깥 ---------- */
function officeExterior(parent) {
  const pad = PADS.find((p) => p.n === 21); if (!pad) return null;
  const S = OFC, { L, D, FL, F1, BZ } = S, WH = S.F1 + S.F2, T = .25;
  const G = new THREE.Group(); G.position.set(pad.cx, pad.h, pad.cz); G.rotation.y = -pad.a; parent.add(G); G.updateMatrixWorld(true);
  S.frame = { G };
  const M = {
    brick: stdMat("#ffffff", { map: brickTex(), roughness: .92 }), conc: stdMat("#efebe1", { map: plasterTex(), roughness: .9 }), trim: stdMat("#f4f1e8", { roughness: .65 }),
    alu: stdMat("#c9cfd2", { metalness: .5, roughness: .35 }), base: stdMat("#b9b4aa", { map: blockTex(), roughness: .95 }), roofG: stdMat("#5f9a6e", { roughness: .55 }),
    paver: stdMat("#ffffff", { map: paverTex(), roughness: .95 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }), green: stdMat("#2f6b55", { roughness: .6 }),
    tank: stdMat("#8fb6c9", { roughness: .45 }), wood: stdMat("#8a6446", { map: plankTex(), roughness: .8 }), leaf: stdMat("#5d8a3c", { roughness: .85 }), bark: stdMat("#6a5444", { roughness: .95 }),
    soil: stdMat("#ffffff", { map: soilTex(), roughness: 1 }), white: stdMat("#f6f4ee", { roughness: .7 }), red: stdMat("#c94b3b", { roughness: .45 }),
  };
  const add = (geo, mat, x, y, z, p = G, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const lampMat = () => new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .4 });
  const bld = grp(0, 0, BZ);

  // 기초 · 벽 (앞 · 뒤 · 옆). 구멍: 1층 창 · 문, 2층 창
  add(uvBox(L + .5, FL, D + .5), M.base, 0, FL / 2, 0, bld);
  const DW = 1.2, DHt = 2.5, WW = 1.7, gx = [-5.4, -2.9, 2.9, 5.4], bx = [-2.9, 0, 2.9], ux = [-5.4, -2.9, 0, 2.9, 5.4], y1 = .95, h1 = 1.6, y2 = F1 + .75, h2 = 1.5;
  const holes = (xs1, xs2) => [...xs1.map((x) => [x - WW / 2, y1, x + WW / 2, y1 + h1]), ...xs2.map((x) => [x - WW / 2, y2, x + WW / 2, y2 + h2])];
  const walls = grp(0, FL, 0, 0, bld);
  const front = [[-L / 2, 0], [-DW, 0], [-DW, DHt], [DW, DHt], [DW, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]], box = [[-L / 2, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]];
  add(wallShape(front, holes(gx, ux), T), M.brick, 0, 0, D / 2 - T, walls);
  add(wallShape(box, holes(bx, ux), T), M.brick, 0, 0, -D / 2, walls);
  const side = [[-D / 2, 0], [D / 2, 0], [D / 2, WH], [-D / 2, WH]], sideHole = [[-.6, y2, .6, y2 + h2]];
  add(wallShape(side, sideHole, T), M.brick, L / 2, 0, 0, walls).rotation.y = -Math.PI / 2;
  add(wallShape(side, sideHole, T), M.brick, -L / 2 + T, 0, 0, walls).rotation.y = -Math.PI / 2;
  // 흰 콘크리트 띠 (2층 바닥 선) · 난간벽 · 모서리
  const ring = (y, h, out, mat) => { add(uvBox(L + 2 * out, h, out * 2 + T), mat, 0, y, D / 2 - T / 2, walls); add(uvBox(L + 2 * out, h, out * 2 + T), mat, 0, y, -D / 2 + T / 2, walls); add(uvBox(out * 2 + T, h, D), mat, L / 2 - T / 2, y, 0, walls); add(uvBox(out * 2 + T, h, D), mat, -L / 2 + T / 2, y, 0, walls); };
  ring(F1 - .05, .34, .07, M.conc); ring(WH + .4, .8, .04, M.conc); ring(WH + .84, .1, .1, M.trim); ring(.12, .24, .05, M.conc);
  // 창 (알루미늄 틀) · 문 (유리 쌍여닫이)
  const win = (x, y, h, z, ry) => { const w = windowUnit(WW, h, { cols: 2, rows: 2, frameMat: M.alu, glow: S.glow }); w.position.set(x, y + h / 2, z); w.rotation.y = ry; walls.add(w); };
  for (const x of gx) win(x, y1, h1, D / 2 - .1, 0); for (const x of bx) win(x, y1, h1, -D / 2 + .1, Math.PI);
  for (const x of ux) { win(x, y2, h2, D / 2 - .1, 0); win(x, y2, h2, -D / 2 + .1, Math.PI); }
  for (const s of [1, -1]) { const w = windowUnit(1.2, h2, { cols: 2, rows: 2, frameMat: M.alu, glow: S.glow }); w.position.set(s * (L / 2 - .1), y2 + h2 / 2, 0); w.rotation.y = s * Math.PI / 2; walls.add(w); }
  { const dg = grp(0, 0, D / 2 - .12, 0, walls);
    for (const k of [-1, 1]) { add(uvBox(DW - .02, DHt - .02, .05), M.alu, k * DW / 2, DHt / 2, -.02, dg); const gl = add(new THREE.PlaneGeometry(DW - .2, DHt - .3), glassMat(), k * DW / 2, DHt / 2 + .05, .012, dg, false); S.glow.push(gl); add(uvBox(.05, .7, .05), M.alu, k * .14, DHt * .48, .07, dg); }
    for (const [x, y, w, h] of [[-DW - .07, DHt / 2, .14, DHt + .12], [DW + .07, DHt / 2, .14, DHt + .12], [0, DHt + .07, 2 * DW + .28, .14]]) add(uvBox(w, h, .3), M.alu, x, y, 0, dg); }
  // 옥상: 초록 방수 바닥 · 옥탑 · 물탱크 · 마을 방송 확성기
  const top = grp(0, FL + WH, 0, 0, bld);
  add(uvBox(L - .1, .2, D - .1), M.roofG, 0, .1, 0, top);
  { const ot = grp(4.3, .2, -2.3, 0, top); add(uvBox(3, 2.4, 2.8), M.conc, 0, 1.2, 0, ot); add(uvBox(3.3, .16, 3.1), M.trim, 0, 2.48, 0, ot); add(uvBox(.9, 1.9, .06), stdMat("#6f97ad", { roughness: .6 }), -.3, .95, 1.42, ot); add(uvBox(.06, .2, .06), M.iron, .05, .95, 1.47, ot); }
  { const tk = grp(-4.6, .2, -2.4, 0, top); for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) add(uvBox(.08, .7, .08), M.iron, x, .35, z, tk); add(uvBox(1.7, .08, 1.7), M.iron, 0, .72, 0, tk);
    add(new THREE.CylinderGeometry(.82, .82, 1.15, 28), M.tank, 0, 1.33, 0, tk); add(new THREE.SphereGeometry(.82, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.tank, 0, 1.9, 0, tk).scale.y = .35; add(new THREE.CylinderGeometry(.16, .16, .1, 14), M.white, 0, 2.2, 0, tk);
    for (const y of [1.0, 1.65]) { const r = add(new THREE.TorusGeometry(.83, .02, 6, 32), M.white, 0, y, 0, tk); r.rotation.x = Math.PI / 2; } }
  { const sp = grp(-1.2, .2, 1.4, 0, top); add(new THREE.CylinderGeometry(.05, .07, 3.2, 10), M.iron, 0, 1.6, 0, sp); add(uvBox(.9, .06, .06), M.iron, 0, 2.9, 0, sp); add(uvBox(.06, .06, .9), M.iron, 0, 2.9, 0, sp);
    const hornG = new THREE.LatheGeometry([[.05, 0], [.07, .18], [.14, .36], [.3, .52], [.31, .55]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, h = grp(Math.sin(a) * .32, 2.82, Math.cos(a) * .32, a, sp); const m = add(hornG, stdMat("#dfe2df", { metalness: .3, roughness: .45, side: THREE.DoubleSide }), 0, 0, 0, h); m.rotation.x = Math.PI / 2 - .25; }
    for (let i = 0; i < 3; i++) { const w = add(new THREE.CylinderGeometry(.008, .008, 2.4, 4), M.iron, .3 + i * .1, 1.6, -.3 - i * .2, sp, false); w.rotation.z = .5; } }
  // 난간벽 앞: 마을 표지 · 「본섬 동사무소」 글씨
  { const tx = textCanvasTex(1024, 192, (g, w, h) => { g.fillStyle = "#efebe1"; g.fillRect(0, 0, w, h); ofcEmblem(g, 96, h / 2, 62); g.fillStyle = "#2f6b55"; g.font = "700 104px 'Gowun Batang', serif"; g.textBaseline = "middle"; g.fillText("본섬 동사무소", 190, h / 2 + 6); });
    add(new THREE.PlaneGeometry(5.6, 1.05), new THREE.MeshStandardMaterial({ map: tx, roughness: .8 }), 0, FL + WH + .4, D / 2 + .06, bld, false); }
  // 현관: 디딤판 · 계단 · 경사로 · 둥근 기둥 차양 · 「민원실」 간판 · 벽등
  { const z0 = D / 2, pd = 2.8, pw = 5.6, cy = FL + 2.95;
    add(uvBox(pw, FL, pd), M.base, 0, FL / 2, z0 + pd / 2, bld); add(uvBox(pw + .02, .05, pd + .02), M.paver, 0, FL + .01, z0 + pd / 2, bld);
    for (let i = 0; i < 3; i++) add(uvBox(3.4, FL * (i + 1) / 3, .36), M.base, .9, FL * (i + 1) / 6, z0 + pd + .36 * (2.5 - i), bld);
    const ramp = add(uvBox(1.5, .12, 3.2), M.base, -1.9, FL / 2, z0 + pd + 1.45, bld); ramp.rotation.x = Math.atan2(FL, 3.2);
    for (const x of [-2.7, -1.12]) { add(new THREE.CylinderGeometry(.025, .025, 3.25, 6), M.alu, x, FL / 2 + .85, z0 + pd + 1.45, bld).rotation.x = Math.PI / 2 + Math.atan2(FL, 3.2); for (const zz of [z0 + pd, z0 + pd + 2.9]) add(new THREE.CylinderGeometry(.025, .025, .85, 6), M.alu, x, (zz < z0 + pd + 1 ? FL : .1) + .42, zz, bld); }
    add(uvBox(pw + .2, .26, pd + .2), M.conc, 0, cy, z0 + pd / 2, bld); add(uvBox(pw + .24, .05, pd + .24), M.trim, 0, cy + .15, z0 + pd / 2, bld);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.16, .16, cy - FL, 20), M.trim, s * (pw / 2 - .3), FL + (cy - FL) / 2, z0 + pd - .25, bld); add(uvBox(.42, .14, .42), M.base, s * (pw / 2 - .3), FL + .07, z0 + pd - .25, bld); }
    const fs = textCanvasTex(1024, 128, (g, w, h) => { g.fillStyle = "#2f6b55"; g.fillRect(0, 0, w, h); g.fillStyle = "#fbf3e1"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 70px 'Gowun Batang', serif"; g.fillText("민 원 실", w / 2 - 120, h / 2 + 4); g.font = "700 40px 'Gowun Dodum', sans-serif"; g.fillStyle = "#cfe3d4"; g.fillText("· 어서 오세요", w / 2 + 170, h / 2 + 4); });
    add(new THREE.PlaneGeometry(pw + .2, .26 * .95), new THREE.MeshStandardMaterial({ map: fs, roughness: .6 }), 0, cy, z0 + pd + .105, bld, false);
    const wl = add(new THREE.SphereGeometry(.12, 14, 10), lampMat(), 0, cy - .22, z0 + pd - .4, bld, false); S.glow.push(wl);
    const pl = new THREE.PointLight(0xffc77a, 0, 9, 1.5); pl.position.set(0, cy - .4, z0 + pd - .4); bld.add(pl); S.lamps.push(pl); }
  // 화단 (현관 양옆 · 벽돌 테두리 · 국화 · 회양목)
  { const R = mulberry(211), fls = ["#f6d25b", "#f08a5b", "#ffffff", "#c8a2e8", "#e86f5b"], shrub = [stdMat("#4f7d3a", { roughness: .9 }), stdMat("#5f8f44", { roughness: .9 })];
    for (const s of [-1, 1]) { const bed = grp(s * 5.0, 0, BZ + D / 2 + 1.0); add(uvBox(4.0, .4, 1.6), M.brick, 0, .2, 0, bed); add(uvBox(3.7, .05, 1.3), M.soil, 0, .41, 0, bed);
      for (let i = 0; i < 4; i++) { const g2 = new THREE.SphereGeometry(.36 + R() * .1, 12, 9); g2.scale(1, .8, 1); add(g2, shrub[i % 2], -1.4 + i * .95, .64, -.25, bed); }
      for (let i = 0; i < 30; i++) add(new THREE.SphereGeometry(.06, 8, 6), stdMat(fls[i % fls.length], { roughness: .6 }), (R() - .5) * 3.4, .5 + R() * .1, .15 + R() * .4, bed); } }
  // 마당: 보도블록 · 정문 길 · 낮은 벽돌 담 · 문기둥(세로 간판 · 등)
  const YZ0 = BZ + D / 2 + .1, YZ1 = 10.8;
  add(uvBox(29.4, .1, YZ1 - YZ0), M.paver, 0, .02, (YZ0 + YZ1) / 2, G, false).receiveShadow = true;
  add(uvBox(4.2, .1, 2.4), M.paver, 0, .03, YZ1 + 1.1, G, false);
  // 돌 석축: 마당은 언덕을 깎고 메운 터라 왼쪽 · 앞쪽이 길보다 높아요 (땅이 높은 곳은 그냥 묻혀요)
  { const rub = stdMat("#d9d2c4", { map: rubbleTex(), roughness: .95 }), sh = 3.6;
    for (const [x, z, len, ry] of [[-15.4, 0, 22.9, Math.PI / 2], [-8.85, 11.45, 13.1, 0], [8.85, 11.45, 13.1, 0]]) { const m = add(uvBox(len, sh, .5), rub, x, -sh / 2 + .02, z); m.rotation.y = ry; }
    for (const [x, z] of [[-2.45, 11.6], [2.45, 11.6]]) add(uvBox(.5, sh, .9), rub, x, -sh / 2 + .02, z); }
  const wall = (x, z, len, ry) => { const g2 = grp(x, 0, z, ry); add(uvBox(len, .8, .3), M.brick, 0, .4, 0, g2); add(uvBox(len + .04, .08, .38), M.conc, 0, .84, 0, g2); };
  wall(-8.6, YZ1, 12.8, 0); wall(8.6, YZ1, 12.8, 0); wall(-14.85, (YZ1 - 2) / 2, YZ1 + 2, Math.PI / 2); wall(14.85, (YZ1 - 2) / 2, YZ1 + 2, Math.PI / 2);
  for (const s of [-1, 1]) { const p = grp(s * 2.3, 0, YZ1); add(uvBox(.6, 1.7, .6), M.brick, 0, .85, 0, p); add(uvBox(.7, .1, .7), M.conc, 0, 1.75, 0, p);
    const lt = add(new THREE.SphereGeometry(.2, 16, 12), lampMat(), 0, 2.0, 0, p, false); S.glow.push(lt); const pl = new THREE.PointLight(0xffc77a, 0, 12, 1.5); pl.position.set(0, 2.1, 0); p.add(pl); S.lamps.push(pl); }
  { const vs = textCanvasTex(128, 640, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2b2a22"; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#2b2a22"; g.textAlign = "center"; g.font = "700 50px 'Gowun Batang', serif"; [..."본섬동사무소"].forEach((c, i) => g.fillText(c, w / 2, 80 + i * 92)); g.font = "500 18px 'IBM Plex Mono', monospace"; g.fillStyle = "#6d6656"; });
    add(new THREE.BoxGeometry(.34, 1.5, .04), [M.trim, M.trim, M.trim, M.trim, new THREE.MeshStandardMaterial({ map: vs, roughness: .7 }), M.trim], -2.3, .95, YZ1 + .32); }
  // 깃대 셋 (바람에 펄럭여요)
  { const flagTex = (k) => textCanvasTex(256, 160, (g, w, h) => { if (k === 0) { g.fillStyle = "#3c5a8e"; g.fillRect(0, 0, w, h); g.fillStyle = "#fbf7ee"; [[60, 60], [100, 46], [140, 70], [180, 52], [96, 104], [150, 112], [200, 96]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }); }
      else if (k === 1) { g.fillStyle = "#d6652a"; g.fillRect(0, 0, w, h); ofcEmblem(g, w / 2, h / 2, 46, "#fbf7ee"); } else { g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, w, h); ofcEmblem(g, w / 2, h / 2, 46); g.fillStyle = "#5f9a6e"; g.fillRect(0, h - 16, w, 16); } });
    [-10.6, -9.3, -8.0].forEach((x, k) => { const fp = grp(x, 0, 6.6); const hgt = k === 1 ? 7.6 : 7; add(uvBox(.5, .3, .5), M.base, 0, .15, 0, fp); add(new THREE.CylinderGeometry(.04, .06, hgt, 10), M.alu, 0, hgt / 2, 0, fp); add(new THREE.SphereGeometry(.08, 10, 8), stdMat("#c9a356", { metalness: .7, roughness: .3 }), 0, hgt + .05, 0, fp);
      const geo = new THREE.PlaneGeometry(1.5, .95, 14, 4); geo.translate(.75, 0, 0); const fl = add(geo, new THREE.MeshStandardMaterial({ map: flagTex(k), roughness: .8, side: THREE.DoubleSide }), .04, hgt - .55, 0, fp); fl.userData.base = geo.attributes.position.array.slice(); fl.userData.ph = k * 1.7; S.flags.push(fl); }); }
  // 은행나무 (노란 잎) · 떨어진 은행잎 · 벤치
  ginkgo(G, M, 9.6, 0, 5.6);
  { const lv = canvasTex(512, 512, (g, w, h) => { const R = mulberry(5); for (let i = 0; i < 900; i++) { const a = R() * 6.283, d = Math.pow(R(), .7) * w * .48, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d; g.fillStyle = `rgba(${235 + R() * 20 | 0},${185 + R() * 40 | 0},${40 + R() * 30 | 0},${.9 - d / w})`; g.save(); g.translate(x, y); g.rotate(R() * 6); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 7 + R() * 4, -.9, .9); g.closePath(); g.fill(); g.restore(); } }, false);
    const m = add(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: lv, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 }), 9.6, .085, 5.8, G, false); m.receiveShadow = true; }
  stationBench(grp(9.0, 0, 8.9, Math.PI), M); stationBench(grp(12.6, 0, 3.4, -Math.PI / 2), M);
  // 마을 알림판 (담 안쪽, 길 쪽을 봐요): 나무 기둥 · 작은 지붕 · 유리 · 알림 종이
  { const nb = grp(-6.2, 0, YZ1 - .7, 0); for (const s of [-1.1, 1.1]) add(uvBox(.12, 2.2, .12), M.wood, s, 1.1, 0, nb);
    const rf = add(uvBox(2.7, .08, .7), M.green, 0, 2.28, -.05, nb); rf.rotation.x = .18; add(uvBox(2.2, 1.2, .08), M.wood, 0, 1.45, 0, nb);
    const post = textCanvasTex(1024, 560, (g, w, h) => { g.fillStyle = "#c79a62"; g.fillRect(0, 0, w, h); const R = mulberry(31); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(110,70,30,${R() * .3})`; g.fillRect(R() * w, R() * h, 2, 2); }
      g.fillStyle = "#2f6b55"; g.fillRect(0, 0, w, 70); g.fillStyle = "#fbf3e1"; g.font = "700 46px 'Gowun Batang', serif"; g.textBaseline = "middle"; g.fillText("마을 알림판", 28, 38);
      const papers = [[40, 100, 300, 400, "#fbf7ee", "바다열차 시간표", "매시 5 · 25 · 45분"], [370, 110, 290, 220, "#fbe7a1", "은행잎 쓸기", "토요일 오후 두 시"], [690, 96, 300, 300, "#d6e9c4", "김장 나눔", "윗마을 공원 평상"], [380, 350, 280, 180, "#cfe3f3", "전입 신고", "1번 창구로 오세요"], [690, 410, 300, 130, "#f7d3d6", "잃어버린 우산", "역 대합실에"]];
      for (const [x, y, pw, ph, c, t1, t2] of papers) { g.save(); g.translate(x + pw / 2, y + ph / 2); g.rotate((R() - .5) * .08); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-pw / 2 + 6, -ph / 2 + 8, pw, ph); g.fillStyle = c; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.fillStyle = "#2b2a22"; g.font = "700 38px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText(t1, 0, -ph / 2 + 56); g.font = "28px 'Gowun Dodum', sans-serif"; g.fillStyle = "#5b4a36"; g.fillText(t2, 0, -ph / 2 + 104);
        g.fillStyle = "#c94b3b"; g.beginPath(); g.arc(0, -ph / 2 + 14, 9, 0, 7); g.fill(); g.restore(); } });
    add(new THREE.PlaneGeometry(2.04, 1.1), new THREE.MeshStandardMaterial({ map: post, roughness: .3, metalness: .05 }), 0, 1.45, .05, nb, false);
    add(new THREE.PlaneGeometry(2.04, 1.1), new THREE.MeshStandardMaterial({ color: col("#dfeef2"), transparent: true, opacity: .14, roughness: .05, metalness: .3 }), 0, 1.45, .07, nb, false); }
  // 자전거 (Tripo) · 자전거 거치대 · 화분
  { const rack = grp(4.6, 0, 7.4, 0); for (let i = 0; i < 4; i++) { const r = add(new THREE.TorusGeometry(.32, .025, 6, 16, Math.PI), M.alu, -.75 + i * .5, 0, 0, rack); r.rotation.y = Math.PI / 2; }
    add(uvBox(1.8, .03, .03), M.alu, 0, .02, 0, rack);
    placeModel(G, "office-bicycle", { pos: [4.35, 0, 7.4], rotY: Math.PI / 2 + .08, height: 1.0, fallback: (g) => officeBikeFallback(g, M) }); }
  for (const [x, z] of [[-3.2, BZ + D / 2 + 3.0], [3.2, BZ + D / 2 + 3.0]]) flowerTub(grp(x, FL, z), M, x * 11 + z);

  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 21, name: "동사무소", isle: "main", pos: w(0, FL + WH + 4, BZ), obj: G });
  S.ext = { G, bld }; return { group: G, door: w(0, 0, BZ + D / 2 + 9), doorYaw: G.rotation.y };
}
function ginkgo(g, M, x, y, z) {   // 은행나무: 곧은 줄기 · 위로 뻗는 가지 · 노란 잎덩이 (부채꼴로 위가 넓어요)
  const R = mulberry(77), tg = new THREE.Group(); tg.position.set(x, y, z); g.add(tg);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.22, .4, 5.5, 12), M.bark); tr.position.y = 2.75; tr.castShadow = true; tg.add(tr);
  for (let i = 0; i < 6; i++) { const a = i * 1.05, br = new THREE.Group(); br.position.y = 2.2 + i * .45; br.rotation.set(Math.sin(a) * .7, 0, Math.cos(a) * .7); tg.add(br); const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .12, 2.2, 6), M.bark); m.position.y = 1.1; m.castShadow = true; br.add(m); }
  const leafs = [stdMat("#f3c63f", { roughness: .8 }), stdMat("#e9b52e", { roughness: .8 }), stdMat("#f7d65c", { roughness: .8 }), stdMat("#d9a82a", { roughness: .8 })];
  for (let i = 0; i < 22; i++) { const t = i / 22, a = R() * 6.28, d = .4 + R() * (.8 + t * 1.6), s = .9 + R() * .6, geo = new THREE.IcosahedronGeometry(s, 1), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const q = 1 + (vnoise(p.getX(k) * 2 + i, p.getY(k) * 2, p.getZ(k) * 2 + 3) - .5) * .5; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * .8, p.getZ(k) * q); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leafs[i % 4]); m.position.set(Math.cos(a) * d, 3.2 + t * 4.2 + R() * .6, Math.sin(a) * d); m.castShadow = true; m.receiveShadow = true; tg.add(m); }
}
function officeBikeFallback(g, M) {   // 자전거 (모델이 없을 때): 두 바퀴 · 틀 · 바구니
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const tire = stdMat("#2b2e30", { roughness: .8 }), frameM = stdMat("#5f9a8e", { roughness: .4, metalness: .3 });
  for (const z of [-.55, .55]) add(new THREE.TorusGeometry(.33, .03, 8, 24), tire, 0, .34, z).rotation.y = Math.PI / 2;
  for (const [y, z, l, r] of [[.5, -.1, .8, 1.0], [.62, .2, .7, -.6], [.45, -.35, .5, -.3]]) add(new THREE.CylinderGeometry(.022, .022, l, 8), frameM, 0, y, z).rotation.x = r;
  add(uvBox(.18, .05, .26), stdMat("#3a3634"), 0, .86, -.3); add(uvBox(.5, .03, .03), M.alu || frameM, 0, .92, .5); add(uvBox(.32, .2, .26), M.wood || frameM, 0, .78, .7);
}
function officeExteriorUpdate(t, hr, light, night) {
  for (const m of OFC.glow) m.material.emissiveIntensity = night * (m.geometry.type === "SphereGeometry" ? 2.4 : .9);
  for (const l of OFC.lamps) l.intensity = night * 8;
  for (const f of OFC.flags) { const p = f.geometry.attributes.position, b = f.userData.base;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; p.array[i * 3 + 2] = Math.sin(x * 3.2 - t * 4.2 + f.userData.ph) * x * .12 + Math.sin(y * 4 + t * 2.3) * x * .02; }
    p.needsUpdate = true; f.geometry.computeVertexNormals(); }
}

/* ---------- 안: 민원실 ---------- */
function officeInterior() {
  const S0 = OFC, { L, D } = S0, IL = L - .5, ID = D - .5, WH = 3.2, T = .22;
  const S = new THREE.Scene(), I = { scene: S, title: "본섬 동사무소 민원실", uiClass: "ofcUI", target: new THREE.Vector3(-1.0, .8, .3), yaw0: -.32, pitch0: .8, dist0: 17, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [7, 22] }, walls: [], glow: [], npcs: [] };
  const M = {
    plaster: stdMat("#ffffff", { map: plasterTex(), roughness: .95 }), mint: stdMat("#b9d6c2", { map: plasterTex(), roughness: .85 }), floor: stdMat("#ffffff", { map: vinylTex(), roughness: .4 }), trim: stdMat("#f4f1e8", { roughness: .6 }),
    wood: stdMat("#b8895a", { map: plankTex(), roughness: .6 }), dark: stdMat("#6a4a32", { map: plankTex(), roughness: .7 }), iron: stdMat("#2f3433", { metalness: .55, roughness: .45 }), alu: stdMat("#c9cfd2", { metalness: .5, roughness: .35 }),
    green: stdMat("#2f6b55", { roughness: .6 }), cream: stdMat("#f3ecd9", { roughness: .7 }), base: stdMat("#b9b4aa", { map: blockTex() }), leaf: stdMat("#5d8a3c", { roughness: .85 }), seat: stdMat("#d6652a", { roughness: .55 }),
    grey: stdMat("#9aa6a0", { roughness: .5, metalness: .25 }), screen: stdMat("#2c3a3a", { roughness: .2, metalness: .2 }), acryl: new THREE.MeshStandardMaterial({ color: col("#e6f2f2"), transparent: true, opacity: .22, roughness: .05 }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(46, 32).rotateX(-Math.PI / 2), stdMat("#ffffff", { map: paverTex() })); gnd.position.y = -.46; gnd.receiveShadow = true; S.add(gnd);
  add(uvBox(L + .5, .45, D + .5), M.base, 0, -.225, 0); add(uvBox(IL, .03, ID), M.floor, 0, 0, 0);
  // 벽: 앞(문 · 창) · 뒤(창) · 옆 둘. 아랫단은 연두 칠 + 초록 띠
  const DW = 1.2, DHt = 2.5, WW = 1.7, gx = [-5.4, -2.9, 2.9, 5.4], bx = [-2.9, 0, 2.9], y1 = .95, h1 = 1.6;
  const W = {}, mkWall = (key, geo, x, z, ry, n, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; add(geo, M.plaster, x, 0, z, full).rotation.y = ry; const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .35, T), M.mint, s[0], .17, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const hl = (xs) => xs.map((x) => [x - WW / 2, y1, x + WW / 2, y1 + h1]);
  const frontW = [[-L / 2, 0], [-DW, 0], [-DW, DHt], [DW, DHt], [DW, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]], boxW = [[-L / 2, 0], [L / 2, 0], [L / 2, WH], [-L / 2, WH]], endW = [[-D / 2, 0], [D / 2, 0], [D / 2, WH], [-D / 2, WH]];
  mkWall("front", wallShape(frontW, hl(gx), T), 0, D / 2 - T, 0, [0, 0, 1], [[(-L / 2 - DW) / 2, 0, D / 2 - T / 2, L / 2 - DW], [(L / 2 + DW) / 2, 0, D / 2 - T / 2, L / 2 - DW]]);
  mkWall("back", wallShape(boxW, hl(bx), T), 0, -D / 2, 0, [0, 0, -1], [[0, 0, -D / 2 + T / 2, L]]);
  mkWall("right", wallShape(endW, [], T), L / 2, 0, -Math.PI / 2, [1, 0, 0], [[L / 2 - T / 2, 0, 0, D, Math.PI / 2]]);
  mkWall("left", wallShape(endW, [], T), -L / 2 + T, 0, -Math.PI / 2, [-1, 0, 0], [[-L / 2 + T / 2, 0, 0, D, Math.PI / 2]]);
  const paint = (k, x, z, len, ry) => { add(uvBox(len, 1.1, .02), M.mint, x, .55, z, W[k]).rotation.y = ry; add(uvBox(len, .05, .04), M.green, x, 1.12, z, W[k]).rotation.y = ry; add(uvBox(len, .1, .04), M.green, x, .05, z, W[k]).rotation.y = ry; };
  paint("front", (-IL / 2 - DW) / 2, ID / 2 - .01, IL / 2 - DW, 0); paint("front", (IL / 2 + DW) / 2, ID / 2 - .01, IL / 2 - DW, 0);
  paint("back", 0, -ID / 2 + .01, IL, 0); paint("right", IL / 2 - .01, 0, ID, Math.PI / 2); paint("left", -IL / 2 + .01, 0, ID, Math.PI / 2);
  // 창 · 문 · 창밖 (앞: 마당 · 은행나무 / 뒤: 언덕 숲)
  const outside = (back) => textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.7, "#e8f1ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (back) { g.fillStyle = "#7fa36a"; g.beginPath(); g.moveTo(0, h * .5); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .42 - Math.sin(x * .008) * 30 - Math.sin(x * .03) * 8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#5d8a3c"; for (let x = 20; x < w; x += 54) { g.beginPath(); g.arc(x, h * .55 + Math.sin(x) * 10, 34, 0, 7); g.fill(); } }
    else { g.fillStyle = "#c9c2b5"; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = "#a8573e"; g.fillRect(0, h * .66, w, h * .1); g.fillStyle = "#efebe1"; g.fillRect(0, h * .64, w, 6); g.fillStyle = "#f3c63f"; g.beginPath(); g.arc(w * .82, h * .36, 90, 0, 7); g.fill(); g.fillStyle = "#6a5444"; g.fillRect(w * .82 - 8, h * .4, 16, 70); g.fillStyle = "#3c5a8e"; g.fillRect(w * .12, h * .14, 60, 36); g.fillStyle = "#c9cfd2"; g.fillRect(w * .12 - 4, h * .1, 4, h * .6); } });
  for (const [k, s, xs] of [["front", 1, gx], ["back", -1, bx]]) {
    for (const x of xs) { const wu = windowUnit(WW, h1, { cols: 2, rows: 2, frameMat: M.alu }); wu.position.set(x, y1 + h1 / 2, s * (ID / 2 + .03)); wu.rotation.y = s > 0 ? Math.PI : 0; W[k].add(wu); }
    const view = new THREE.Mesh(new THREE.PlaneGeometry(L + 2, 3.2), new THREE.MeshBasicMaterial({ map: outside(s < 0), toneMapped: false })); view.position.set(0, 1.8, s * (D / 2 + 1.4)); view.rotation.y = s > 0 ? Math.PI : 0; W[k].add(view); I.glow.push(view);
  }
  { const dg = grp(0, 0, ID / 2 + .1, Math.PI, W.front); for (const q of [-1, 1]) { add(uvBox(DW - .04, DHt - .04, .05), M.alu, q * DW / 2, DHt / 2, 0, dg); add(new THREE.PlaneGeometry(DW - .22, DHt - .32), glassMat(), q * DW / 2, DHt / 2 + .05, .03, dg, false); add(uvBox(.05, .7, .05), M.alu, q * .14, DHt * .48, .07, dg); }
    for (const [x, y, w, h] of [[-DW - .07, DHt / 2, .14, DHt + .12], [DW + .07, DHt / 2, .14, DHt + .12], [0, DHt + .07, 2 * DW + .28, .14]]) add(uvBox(w, h, .3), M.alu, x, y, 0, dg);
    const mat = add(uvBox(1.8, .02, 1.0), stdMat("#5b4a3a", { roughness: 1 }), 0, .02, .7, dg); void mat; }

  // 민원 창구: 긴 대 · 창구 셋(투명 칸막이) · 번호 전광판 · 창구 이름 · 손님 의자
  const CZ = -.45, CH = .86, wins = [{ x: -3.6, n: 1, name: "전입 신고" }, { x: 0, n: 2, name: "마을 방송" }, { x: 3.6, n: 3, name: "이웃 게시판" }];
  add(uvBox(11.2, CH - .06, .7), M.wood, -.2, (CH - .06) / 2, CZ); add(uvBox(11.4, .06, .86), M.cream, -.2, CH - .03, CZ + .04); add(uvBox(11.2, .12, .02), M.green, -.2, CH - .2, CZ + .36);
  add(uvBox(11.2, .32, .74), M.wood, -.2, .25, CZ - .95);   // 직원 쪽 발판 (주무관이 창구 위로 보이게)
  for (const x of [-1.8, 1.8, -5.6, 5.2]) add(uvBox(.02, .55, .7), M.acryl, x, CH + .27, CZ + .02, S, false);
  I.leds = wins.map((w) => { const g = grp(w.x, 2.45, CZ + .1); add(new THREE.CylinderGeometry(.006, .006, .75, 4), M.iron, -.55, .55, 0, g, false); add(new THREE.CylinderGeometry(.006, .006, .75, 4), M.iron, .55, .55, 0, g, false);
    add(uvBox(1.5, .62, .1), M.green, 0, 0, 0, g); const cv = document.createElement("canvas"); cv.width = 512; cv.height = 210; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.PlaneGeometry(1.42, .56), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .052, g, false); const L2 = { cv, tex, w, num: -1, flash: 0 }; drawWinLED(L2, 0, false); return L2; });
  for (const w of wins) { const st = grp(w.x, 0, CZ + .85); add(new THREE.CylinderGeometry(.2, .2, .07, 18), M.seat, 0, .48, 0, st); add(new THREE.CylinderGeometry(.025, .025, .45, 8), M.alu, 0, .23, 0, st); add(new THREE.CylinderGeometry(.18, .2, .03, 16), M.alu, 0, .015, 0, st);
    add(uvBox(.32, .02, .22), stdMat("#fbf7ee"), w.x - .35, CH + .01, CZ + .12, S, false); add(new THREE.CylinderGeometry(.012, .012, .16, 6), M.iron, w.x - .14, CH + .02, CZ + .16, S, false).rotation.z = Math.PI / 2; }
  // 직원 자리: 책상 셋 · 옛 모니터 · 서류 · 의자, 복사기, 캐비닛(Tripo), 방송 자리(앰프 Tripo · 「방송 중」 등)
  const R = mulberry(131);
  for (const w of wins) { const dk = grp(w.x + (w.n === 2 ? -1.0 : 0), 0, -2.75); add(uvBox(1.5, .05, .75), M.wood, 0, .74, 0, dk); for (const [x, z] of [[-.7, -.33], [.7, -.33], [-.7, .33], [.7, .33]]) add(uvBox(.04, .72, .04), M.alu, x, .36, z, dk); add(uvBox(.5, .62, .7), M.grey, .48, .36, 0, dk);
    add(softBox(.42, .36, .38, .05), M.cream, -.2, .95, -.1, dk); add(new THREE.PlaneGeometry(.32, .24), M.screen, -.2, .97, .095, dk, false); add(uvBox(.4, .02, .14), M.cream, -.2, .77, .22, dk);
    for (let i = 0; i < 4; i++) add(uvBox(.24, .03, .32), stdMat(["#fbf7ee", "#f3ecd9", "#cfe3f3"][i % 3]), .42 + (R() - .5) * .03, .78 + i * .03, -.05, dk, false);
    const ch = grp(0, 0, .65, Math.PI, dk); add(uvBox(.46, .06, .44), M.seat, 0, .46, 0, ch); add(uvBox(.46, .45, .05), M.seat, 0, .74, .21, ch); add(new THREE.CylinderGeometry(.03, .03, .42, 8), M.iron, 0, .22, 0, ch); }
  { const cp = grp(-1.6, 0, -3.75); add(softBox(1.0, .9, .7, .05), M.cream, 0, .45, 0, cp); add(uvBox(1.0, .06, .7), M.grey, 0, .93, 0, cp); add(uvBox(.3, .04, .5), M.screen, .3, .98, 0, cp); add(uvBox(.5, .14, .3), M.cream, -.2, .7, .38, cp); }
  placeModel(S, "office-cabinet", { pos: [-6.55, 0, -3.75], height: 1.15, fallback: (g) => officeCabinetFallback(g, M) });
  placeModel(S, "office-cabinet", { pos: [-5.45, 0, -3.75], height: 1.15, fallback: (g) => officeCabinetFallback(g, M) });
  { const bd = grp(5.4, 0, -3.55); add(uvBox(1.9, .05, .85), M.dark, 0, .74, 0, bd); for (const x of [-.9, .9]) add(uvBox(.06, .72, .8), M.dark, x, .36, 0, bd);
    placeModel(bd, "office-amp", { pos: [0, .765, .02], height: .5, fallback: (g) => officeAmpFallback(g, M) });
    const oa = textCanvasTex(256, 96, (g, w, h) => { g.fillStyle = "#3a1412"; g.fillRect(0, 0, w, h); g.fillStyle = "#ff5a48"; g.font = "700 50px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("방송 중", w / 2, h / 2 + 3); });
    I.onAir = add(uvBox(.7, .26, .06), [M.iron, M.iron, M.iron, M.iron, new THREE.MeshStandardMaterial({ map: oa, emissive: col("#ffffff"), emissiveMap: oa, emissiveIntensity: .05 }), M.iron], 5.4, 2.45, -ID / 2 + .05, W.back);
    }
  // 손님 쪽: 대기 의자 두 줄 · 번호표 발행기 · 정수기 · 석유난로 · 기재대 · 화분
  for (const [x, z] of [[-3.9, 1.4], [-3.9, 2.55]]) officeChairRow(grp(x, 0, z), M);
  placeModel(S, "office-ticket", { pos: [1.85, 0, 3.35], rotY: -.35, height: 1.3, fallback: (g) => officeTicketFallback(g, M) });
  placeModel(S, "office-water", { pos: [6.55, 0, 3.5], rotY: -Math.PI / 2 - .35, height: 1.25, fallback: (g) => officeWaterFallback(g, M) });
  { const ht = grp(1.0, 0, 1.55); add(new THREE.CylinderGeometry(.28, .3, .6, 24), stdMat("#3f7d74", { roughness: .5, metalness: .2 }), 0, .32, 0, ht); add(new THREE.CylinderGeometry(.3, .3, .05, 24), M.alu, 0, .64, 0, ht);
    for (let i = 0; i < 6; i++) { const r = add(new THREE.TorusGeometry(.27, .008, 4, 24), M.iron, 0, .67 + i * .035, 0, ht, false); r.rotation.x = Math.PI / 2; r.scale.setScalar(1 - i * .14); }
    I.heat = add(new THREE.CylinderGeometry(.285, .285, .12, 24, 1, true), new THREE.MeshBasicMaterial({ color: col("#ff7a2e"), toneMapped: false }), 0, .48, 0, ht, false);
    add(new THREE.LatheGeometry([[0, 0], [.12, 0], [.14, .07], [.13, .14], [.05, .18], [0, .19]].map(([r, y]) => new THREE.Vector2(r, y)), 16), stdMat("#d9dcdc", { metalness: .8, roughness: .25 }), 0, .9, 0, ht);
    I.heatLight = new THREE.PointLight(0xff8a3c, 2, 4, 1.6); I.heatLight.position.set(1.0, .5, 1.55); S.add(I.heatLight); }
  { const wd = grp(4.6, 0, 2.6, -.2); add(uvBox(1.5, .04, .7), M.wood, 0, 1.0, 0, wd).rotation.x = .12; for (const x of [-.65, .65]) add(uvBox(.06, 1.0, .5), M.dark, x, .5, 0, wd);
    for (let i = 0; i < 3; i++) add(uvBox(.28, .1, .2), stdMat(["#fbf7ee", "#fbe7a1", "#cfe3f3"][i]), -.45 + i * .45, 1.07, -.22, wd, false);
    add(new THREE.CylinderGeometry(.012, .012, .16, 6), M.iron, .2, 1.04, .05, wd).rotation.z = 1.2; }
  placeModel(S, "office-plant", { pos: [6.55, 0, 2.15], height: 1.55, fallback: (g) => flowerTub(g, M, 7) });
  placeModel(S, "office-plant", { pos: [3.1, 0, 3.6], rotY: 1.3, height: 1.25, fallback: (g) => flowerTub(g, M, 9) });
  // 이웃 게시판(다리 달린 코르크 판, 쪽지가 그대로) · 오른쪽 벽: 알림 포스터 · 왼쪽 벽: 본섬 지도 · 뒤벽: 시계
  { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 560; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const cb = grp(-5.75, 0, 3.45, .42); for (const x of [-1.15, 1.15]) { add(uvBox(.09, 2.15, .09), M.dark, x, 1.07, 0, cb); add(uvBox(.12, .05, .6), M.dark, x, .025, 0, cb); }
    add(uvBox(2.4, 1.36, .06), M.dark, 0, 1.45, 0, cb); add(new THREE.PlaneGeometry(2.28, 1.24), new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }), 0, 1.45, .035, cb, false);
    I.drawCork = () => { drawCorkBoard(cv); tex.needsUpdate = true; }; I.drawCork();
    const hd = textCanvasTex(512, 96, (g, w, h) => { g.fillStyle = "#2f6b55"; g.fillRect(0, 0, w, h); g.fillStyle = "#fbf3e1"; g.font = "700 54px 'Gowun Batang', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("이웃 게시판", w / 2, h / 2 + 4); });
    add(new THREE.PlaneGeometry(1.2, .22), new THREE.MeshStandardMaterial({ map: hd }), 0, 2.26, .02, cb, false); add(uvBox(1.3, .28, .04), M.green, 0, 2.26, -.005, cb); }
  { const mp = textCanvasTex(768, 512, (g, w, h) => { g.fillStyle = "#e6f1f4"; g.fillRect(0, 0, w, h); const p = PLAN.islands[0], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs) - 20, y0 = Math.min(...ys) - 20, k = Math.min(w / (Math.max(...xs) + 20 - x0), (h - 40) / (Math.max(...ys) + 20 - y0)), X = (x) => (x - x0) * k, Y = (y) => (y - y0) * k + 30;
      g.fillStyle = "#cfe3c0"; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); g.strokeStyle = "#8fb07a"; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "#e7dcc4"; g.lineWidth = 8; for (const r of PLAN.roads) { if (!r.p.some(([x, y]) => x > x0 && y > y0 - 10 && x < x0 + w / k && y < 430)) continue; g.beginPath(); r.p.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); }
      const built = new Set(BUILDINGS.flatMap((b) => b.plots || [])); g.font = "700 15px 'Gowun Dodum', sans-serif"; g.textAlign = "center";
      for (const b of B) { if (b.isle !== "main") continue; const at = b.f[0] ? [b.f[0][0], b.f[0][1]] : b.plaza || b.pond || b.at; if (!at) continue; const on = built.has(b.n); g.fillStyle = on ? "#d6652a" : "#fbf7ee"; g.strokeStyle = "#2b2a22"; g.lineWidth = 2; g.beginPath(); g.arc(X(at[0]), Y(at[1]), on ? 9 : 6, 0, 7); g.fill(); g.stroke(); if (on || b.n === 22) { g.fillStyle = "#2b2a22"; g.fillText(b.name.split(" ")[0], X(at[0]), Y(at[1]) - 14); } }
      g.fillStyle = "#2b2a22"; g.font = "700 30px 'Gowun Batang', serif"; g.textAlign = "left"; g.fillText("본섬 마을 지도", 16, 30); g.font = "15px 'Gowun Dodum', sans-serif"; g.fillStyle = "#6d6656"; g.fillText("● 문 연 곳   ○ 지을 곳", w - 190, 28); });
    const mg = grp(-IL / 2 + .04, 1.9, 1.3, Math.PI / 2, W.left); add(uvBox(2.4, 1.65, .05), M.dark, 0, 0, -.03, mg); add(new THREE.PlaneGeometry(2.28, 1.52), new THREE.MeshStandardMaterial({ map: mp, roughness: .8 }), 0, 0, .0, mg, false);
    const ps = textCanvasTex(256, 360, (g, w, h) => { g.fillStyle = "#fbe7a1"; g.fillRect(0, 0, w, h); ofcEmblem(g, w / 2, 90, 54); g.fillStyle = "#2b2a22"; g.font = "700 34px 'Gowun Batang', serif"; g.textAlign = "center"; g.fillText("새로 오셨나요?", w / 2, 200); g.font = "22px 'Gowun Dodum', sans-serif"; g.fillStyle = "#5b4a36"; g.fillText("1번 창구에서", w / 2, 248); g.fillText("전입 신고 하세요", w / 2, 280); g.fillText("도장 없어도 돼요", w / 2, 312); });
    add(new THREE.PlaneGeometry(.62, .87), new THREE.MeshStandardMaterial({ map: ps, roughness: .8 }), IL / 2 - .03, 1.75, -1.6, W.right, false).rotation.y = -Math.PI / 2; }
  { const face = textCanvasTex(256, 256, (g, w) => { g.fillStyle = "#fbf8f0"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = "#2f6b55"; g.stroke(); g.fillStyle = "#2b2a22"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 26px 'IBM Plex Mono', monospace"; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), w / 2 + Math.sin(a) * 92, w / 2 - Math.cos(a) * 92); } });
    const ck = grp(-4.5, 2.35, -ID / 2 + .03, 0, W.back); add(new THREE.CircleGeometry(.36, 32), new THREE.MeshStandardMaterial({ map: face, roughness: .5 }), 0, 0, 0, ck, false);
    const hand = (len, w) => { const h = new THREE.Group(); h.position.z = .02; ck.add(h); const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .01), M.iron); m.position.y = len / 2 - .03; h.add(m); return h; }; I.clock = { h: hand(.18, .03), m: hand(.27, .02) }; }
  // 형광등 (긴 등 셋) · 빛
  I.tubes = [[-3.4, 1.4], [3.0, 1.4], [0, -2.4]].map(([x, z]) => { for (const s of [-.5, .5]) add(new THREE.CylinderGeometry(.005, .005, .5, 4), M.iron, x + s, WH - .3, z, S, false); add(uvBox(1.4, .07, .24), M.trim, x, WH - .58, z);
    const tb = add(new THREE.CylinderGeometry(.035, .035, 1.3, 10), new THREE.MeshStandardMaterial({ color: col("#ffffff"), emissive: col("#eef8ff"), emissiveIntensity: 1.6 }), x, WH - .64, z, S, false); tb.rotation.z = Math.PI / 2;
    const l = new THREE.PointLight(0xf1f6ff, 3, 10, 1.3); l.position.set(x, WH - .8, z); S.add(l); return l; });
  I.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a7a58, .6); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.3); I.sun.position.set(4, 9, 10); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -11; sc.right = sc.top = 11; sc.near = 1; sc.far = 30; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  // 사람들: 고양이 주무관(1번 창구) · 여우 이장님(방송 자리) · 두 친구(번호표 앞)
  const npc = (k, x, y, z, ry, over = {}) => { const c = makeCritter(critParams(k, { unit: .46, outline: .022, ...over })); c.root.position.set(x, y, z); c.root.rotation.y = ry; S.add(c.root); return c; };
  I.clerk = npc("cat", -3.6, .41, -1.25, 0, { blinkSeed: 3.1 }); I.chief = npc("fox", 5.25, 0, -2.7, .45, { blinkSeed: 4.7 });
  { const cap = grp(0, I.chief.model.position.y + I.chief.params.headH * I.chief.params.unit - .02, 0, 0, I.chief.root); add(new THREE.CylinderGeometry(.36, .36, .02, 24), stdMat("#e9d39a", { roughness: .9 }), 0, 0, 0, cap); add(new THREE.CylinderGeometry(.19, .22, .14, 20), stdMat("#e9d39a", { roughness: .9 }), 0, .07, 0, cap); add(new THREE.CylinderGeometry(.222, .222, .04, 20), stdMat("#2f6b55"), 0, .03, 0, cap); }
  I.friends = [["squirrel", -1.75, 1.75, -2.4], ["puppy", -.95, 2.05, -2.75]].map(([k, x, z, ry], i) => npc(k, x, 0, z, ry, { blinkSeed: i * 1.3 }));
  I.update = (dt, hr, t) => {
    const time = performance.now() / 1000, day = t.light, night = t.night;
    S.background = col("#e9e1d2").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .32 + day * .5; I.hemi.color.copy(t.hs); I.sun.intensity = day * 1.4; I.sun.color.copy(t.sun);
    for (const l of I.tubes) l.intensity = 1.8 + night * 2.6;
    for (const v of I.glow) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
    const fl = .8 + Math.sin(time * 6) * .06 + Math.sin(time * 11.3) * .04; I.heatLight.intensity = fl * 2.4; I.heat.material.color.setRGB(1, .45 + fl * .1, .16);
    const h = hr % 12, m = (hr * 60) % 60; I.clock.h.rotation.z = -h / 12 * Math.PI * 2; I.clock.m.rotation.z = -m / 60 * Math.PI * 2;
    I.onAir.material[4].emissiveIntensity = OFC.onAir ? 1.4 + Math.sin(time * 8) * .3 : .05;
    for (const L2 of I.leds) { const want = L2.w.n === OFC.callWin ? OFC.st.ticket : L2.num; if (want !== L2.num || L2.flash > 0) { L2.flash = Math.max(0, L2.flash - dt); if (want !== L2.num) { L2.num = want; L2.flash = 1.6; } drawWinLED(L2, L2.num, L2.flash > 0 && (time * 4 | 0) % 2 === 0); } }
    const fk = clamp(.5 + day * .5, .5, 1.05); for (const f of [...I.friends, I.clerk, I.chief]) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [...I.friends, I.clerk, I.chief]) f.dispose(); OFC.live = null; OFC.onAir = 0; };
  OFC.live = I; return I;
}
function drawWinLED(L2, num, hot) {   // 창구 전광판: 창구 번호 · 이름 · 부르는 번호(빨간 LED)
  const g = L2.cv.getContext("2d"), w = L2.cv.width, h = L2.cv.height; g.fillStyle = "#1e2422"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fbf3e1"; g.font = "700 44px 'Gowun Dodum', sans-serif"; g.textBaseline = "middle"; g.fillText(`${L2.w.n}번 창구`, 22, 48); g.fillStyle = "#cfe3d4"; g.font = "700 40px 'Gowun Batang', serif"; g.fillText(L2.w.name, 22, 150);
  g.fillStyle = "#3a1412"; g.fillRect(w - 214, 24, 192, 162); g.fillStyle = hot ? "#ffd2c8" : "#ff5a48"; g.font = "700 96px 'IBM Plex Mono', monospace"; g.textAlign = "center"; g.fillText(String(num % 1000).padStart(3, "0"), w - 118, 110); g.textAlign = "left";
  L2.tex.needsUpdate = true;
}
function drawCorkBoard(cv) {   // 3D 게시판: 이웃 쪽지를 그대로 (최근 것이 위로)
  const g = cv.getContext("2d"), w = cv.width, h = cv.height, ct = corkTex().image; g.fillStyle = g.createPattern(ct, "repeat"); g.fillRect(0, 0, w, h);
  const notes = ofcNotes().slice(-12), R = mulberry(notes.length * 13 + 5), cols = 4, cw = w / cols, rh = h / 3;
  notes.forEach((n, i) => { const cx = (i % cols) * cw + cw / 2 + (R() - .5) * 20, cy = Math.floor(i / cols) * rh + rh / 2 + (R() - .5) * 16; g.save(); g.translate(cx, cy); g.rotate((R() - .5) * .14);
    g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(-cw * .42 + 5, -rh * .42 + 7, cw * .84, rh * .84); g.fillStyle = OFC_PAPER[n.c] || OFC_PAPER.w; g.fillRect(-cw * .42, -rh * .42, cw * .84, rh * .84);
    g.fillStyle = "#2b2a22"; g.font = "22px 'Gowun Dodum', sans-serif"; g.textAlign = "left"; const words = [...n.t]; let line = "", y = -rh * .42 + 40; const maxW = cw * .74;
    for (const c of words) { if (g.measureText(line + c).width > maxW) { g.fillText(line, -cw * .37, y); line = ""; y += 28; if (y > rh * .3) break; } line += c; } if (y <= rh * .3) g.fillText(line, -cw * .37, y);
    g.fillStyle = "#6d6656"; g.font = "700 18px 'Gowun Dodum', sans-serif"; g.textAlign = "right"; g.fillText("— " + n.who, cw * .37, rh * .36);
    g.fillStyle = ["#c94b3b", "#3c5a8e", "#e9b52e", "#5f9a6e"][i % 4]; g.beginPath(); g.arc(0, -rh * .38, 9, 0, 7); g.fill(); g.restore(); });
}
function officeChairRow(g, M) {   // 이어 붙은 대기 의자 넷 (앞이 창구 쪽)
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(uvBox(2.4, .05, .06), M.alu, 0, .4, 0); for (const x of [-1, 1]) { add(uvBox(.05, .4, .05), M.alu, x, .2, 0); add(uvBox(.05, .04, .5), M.alu, x, .02, 0); }
  for (let i = 0; i < 4; i++) { const x = -.9 + i * .6; add(softBox(.52, .06, .46, .03), M.seat, x, .46, 0); const b = add(softBox(.52, .42, .05, .03), M.seat, x, .74, .24); b.rotation.x = -.12; }
}
function officeCabinetFallback(g, M) { const m = new THREE.Mesh(softBox(.8, 1.35, .6, .03), M.grey); m.position.y = .675; m.castShadow = true; g.add(m); for (let i = 0; i < 4; i++) { const h = new THREE.Mesh(uvBox(.2, .03, .04), M.alu); h.position.set(0, .25 + i * .32, .31); g.add(h); } }
function officeAmpFallback(g, M) { const b = new THREE.Mesh(softBox(.62, .3, .32, .04), M.wood); b.position.y = .15; g.add(b); const f = new THREE.Mesh(new THREE.PlaneGeometry(.52, .22), M.cream); f.position.set(0, .15, .165); g.add(f); const mic = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .06, 4, 8), M.alu); mic.position.set(.42, .22, .05); g.add(mic); }
function officeTicketFallback(g, M) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .9, 10), M.cream); p.position.y = .45; g.add(p); const b = new THREE.Mesh(softBox(.42, .42, .26, .06), stdMat("#e86f5b")); b.position.y = 1.1; g.add(b); const base = new THREE.Mesh(new THREE.CylinderGeometry(.22, .25, .05, 20), M.cream); base.position.y = .025; g.add(base); }
function officeWaterFallback(g, M) { const b = new THREE.Mesh(softBox(.4, .8, .4, .04), M.cream); b.position.y = .4; g.add(b); const bt = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .4, 20), new THREE.MeshStandardMaterial({ color: col("#a9cbe0"), roughness: .1, transparent: true, opacity: .8 })); bt.position.y = 1.0; g.add(bt); }

/* ---------- 전용 UI: 민원 창구 ---------- */
const OFC_KINDS = [["puppy", "강아지", "#fbf4e6"], ["squirrel", "다람쥐", "#d49a62"], ["cat", "고양이", "#fde9c9"], ["bunny", "토끼", "#fbfaf6"], ["bear", "곰", "#c9a27e"], ["fox", "여우", "#f2a865"]];
const OFC_FROM = ["큰 도시", "바닷가 마을", "산골", "다른 섬", "비밀이에요"];
function critFaceSVG(kind, size = 64) {   // 주민 카드 · 서식의 작은 얼굴 (동물마다 귀 모양 · 털색)
  const k = OFC_KINDS.find((x) => x[0] === kind) || OFC_KINDS[0], c = k[2], ink = "#2b2a22";
  const ears = { puppy: `<ellipse cx="15" cy="34" rx="8" ry="14" fill="#1b1815" transform="rotate(18 15 34)"/><ellipse cx="49" cy="34" rx="8" ry="14" fill="#1b1815" transform="rotate(-18 49 34)"/>`,
    squirrel: `<path d="M16 22 L20 6 L28 18Z" fill="${c}" stroke="${ink}" stroke-width="2"/><path d="M48 22 L44 6 L36 18Z" fill="${c}" stroke="${ink}" stroke-width="2"/>`,
    cat: `<path d="M13 26 L16 8 L29 17Z" fill="${c}" stroke="${ink}" stroke-width="2"/><path d="M51 26 L48 8 L35 17Z" fill="${c}" stroke="${ink}" stroke-width="2"/>`,
    bunny: `<ellipse cx="23" cy="10" rx="5" ry="14" fill="${c}" stroke="${ink}" stroke-width="2"/><ellipse cx="41" cy="10" rx="5" ry="14" fill="${c}" stroke="${ink}" stroke-width="2"/>`,
    bear: `<circle cx="17" cy="18" r="7" fill="${c}" stroke="${ink}" stroke-width="2"/><circle cx="47" cy="18" r="7" fill="${c}" stroke="${ink}" stroke-width="2"/>`,
    fox: `<path d="M11 28 L13 4 L30 16Z" fill="${c}" stroke="${ink}" stroke-width="2"/><path d="M53 28 L51 4 L34 16Z" fill="${c}" stroke="${ink}" stroke-width="2"/>` }[kind] || "";
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${kind === "puppy" ? "" : ears}<ellipse cx="32" cy="36" rx="22" ry="20" fill="${c}" stroke="${ink}" stroke-width="2.2"/>${kind === "puppy" ? ears : ""}${{ squirrel: `<path d="M27 19v9M32 17v10M37 19v9" stroke="#8a5530" stroke-width="2.4" stroke-linecap="round"/>`, cat: `<path d="M12 40l8 1M12 45l8-1M52 40l-8 1M52 45l-8-1" stroke="${ink}" stroke-width="1.2" stroke-linecap="round"/>`, fox: `<path d="M14 40 Q32 60 50 40 Q42 54 32 54 Q22 54 14 40Z" fill="#fffaf1"/>`, bear: `<ellipse cx="32" cy="43" rx="9" ry="6.5" fill="#f4e2c8"/>`, bunny: `<ellipse cx="23" cy="10" rx="2.2" ry="9" fill="#f6b9ab"/><ellipse cx="41" cy="10" rx="2.2" ry="9" fill="#f6b9ab"/>` }[kind] || ""}<circle cx="24" cy="35" r="2.6" fill="${ink}"/><circle cx="40" cy="35" r="2.6" fill="${ink}"/><ellipse cx="32" cy="41" rx="2.4" ry="1.6" fill="${ink}"/><path d="M28 45 Q32 49 36 45" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/><circle cx="19" cy="42" r="3" fill="#f6b9ab" opacity=".7"/><circle cx="45" cy="42" r="3" fill="#f6b9ab" opacity=".7"/></svg>`;
}
function castScript(hr) {   // 오늘의 마을 방송 원고: 날짜 · 시각 · 저장한 것으로 만들어요 (같은 날은 같은 날씨 · 물때)
  const d = kstNow(), y = d.getUTCFullYear(), mo = d.getUTCMonth(), day = d.getUTCDate(), doy = Math.floor((Date.UTC(y, mo, day) - Date.UTC(y, 0, 0)) / 864e5), R = mulberry(y * 400 + doy);
  const wx = ["맑음", "구름 조금", "바람이 솔솔", "흐리다 갬", "아침 안개"][(R() * 5) | 0], T2 = [[-3, 5], [-1, 7], [3, 12], [8, 18], [13, 23], [18, 27], [22, 29], [23, 30], [18, 26], [11, 21], [5, 14], [-1, 8]][mo], j = (R() * 3) | 0;
  const tm = (m) => { m = ((m % 1440) + 1440) % 1440; const hh = Math.floor(m / 60), mm = m % 60; return `${hh < 12 ? "오전" : "오후"} ${hh % 12 || 12}:${String(mm).padStart(2, "0")}`; };
  const hi1 = (doy * 50 + 190) % 745, tr = nextTrains(hr, 1)[0], reg = OFC.st.reg, own = OFC.st.notes.length, all = ofcNotes().length;
  const greet = hr >= 5 && hr < 10 ? "좋은 아침이에요." : hr < 14 && hr >= 10 ? "점심은 드셨어요?" : hr >= 14 && hr < 18 ? "나른한 오후예요." : hr >= 18 && hr < 22 ? "저녁 바람이 차요." : "늦은 밤이라 조용히 알려 드려요.";
  const open = BUILDINGS.filter((b) => b.interior).map((b) => b.name);
  return [
    `아, 아, 마이크 시험 중. ${greet} 여기는 본섬 동사무소, 이장입니다.`,
    `오늘은 ${mo + 1}월 ${day}일 ${"일월화수목금토"[d.getUTCDay()]}요일, 날씨는 ${wx}, 기온은 ${T2[0] + j}도에서 ${T2[1] + j}도예요.`,
    `물때는 만조 ${tm(hi1)} · ${tm(hi1 + 745)}. 갯벌 나가실 분은 시간을 꼭 보세요.`,
    `다음 바다열차는 ${String(tr.hh).padStart(2, "0")}:${String(tr.mm).padStart(2, "0")} ${tr.dir}예요.`,
    reg ? `윗마을 판자집에 ${reg.name} 님이 새로 오셨어요. ${OFC_FROM[reg.from] === "비밀이에요" ? "어디서 오셨는지는 비밀이래요." : OFC_FROM[reg.from] + "에서 오셨대요."} 반갑게 인사해 주세요.` : "새로 오신 분은 1번 창구에서 전입 신고를 해 주세요. 도장은 여기 있어요.",
    `마을 소식: ${open.join(" · ")}까지 문을 열었어요. 다음은 부동산이에요.`,
    `이웃 게시판에 쪽지가 ${all}장${own ? `(새 이웃 쪽지 ${own}장)` : ""} 붙어 있어요. 이상, 동사무소에서 알려 드렸습니다.`,
  ];
}
let OFC_AC = null;
function ofcChime(up = true) {   // 딩동댕동 (방송 시작) · 거꾸로 (끝)
  try { OFC_AC = OFC_AC || new (window.AudioContext || window.webkitAudioContext)(); const ac = OFC_AC, notes = up ? [659.25, 523.25, 587.33, 392] : [392, 587.33, 659.25, 523.25];
    notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * .42; o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.18, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.1); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 1.2); });
  } catch (e) { /* 소리 없이 */ }
}
function officeUI(box, I) {
  const st = OFC.st, hrNow = () => (HOUR === null ? kstHour() : HOUR);
  let editing = false, tab = "reg", draft = { name: "", kind: "puppy", from: 0 }, sealed = false, casting = null, noteCol = "y";
  if (st.reg) draft = { ...st.reg };
  box.innerHTML = `
  <section class="desk" aria-label="민원 창구">
    <header class="ledBar">
      <div class="led" aria-live="polite"><small>딩동 · 부르는 번호</small><b class="num">${String(st.ticket % 1000).padStart(3, "0")}</b><span class="call">${st.ticket ? "창구를 골라요" : "번호표를 뽑아요"}</span></div>
      <div class="slot"><button type="button" class="pull">번호표<br>뽑기</button><div class="slip" hidden></div></div>
    </header>
    <div class="wins" role="tablist">
      <button type="button" data-tab="reg" aria-selected="true"><i>1</i><b>전입 신고</b></button>
      <button type="button" data-tab="cast" aria-selected="false"><i>2</i><b>마을 방송</b></button>
      <button type="button" data-tab="board" aria-selected="false"><i>3</i><b>이웃 게시판</b></button>
    </div>
    <div class="page" data-page="reg"></div>
    <div class="page" data-page="cast" hidden></div>
    <div class="page" data-page="board" hidden></div>
  </section>`;
  const $q = (s) => box.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const daysIn = () => { if (!st.reg || !st.reg.t) return 1; return Math.max(1, Math.floor((Date.now() - st.reg.t) / 864e5) + 1); };
  const card = (r) => `<div class="idcard"><div class="icTop"><span>징검다리 군도</span><b>섬 주민 카드</b></div><div class="icBody"><div class="face">${critFaceSVG(r.kind, 76)}</div><dl><dt>이름</dt><dd>${esc(r.name)}</dd><dt>동물</dt><dd>${(OFC_KINDS.find((k) => k[0] === r.kind) || OFC_KINDS[0])[1]}</dd><dt>사는 곳</dt><dd>본섬 윗마을 ★ 판자집</dd><dt>전입일</dt><dd>${r.date}</dd></dl></div><div class="icFoot"><span>본섬 ${String(r.no).padStart(4, "0")}</span><svg viewBox="0 0 120 120" width="46" height="46" class="seal" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="7"/><text x="60" y="54" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor" font-family="'Gowun Batang', serif">본섬</text><text x="60" y="86" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor" font-family="'Gowun Batang', serif">동사무소</text></svg></div></div>`;
  const drawReg = () => {
    const pg = $q('[data-page="reg"]');
    if (st.reg && !sealed && !editing) { pg.innerHTML = `<p class="say">이 섬 주민이에요 <small>오늘로 ${daysIn()}일째</small></p>${card(st.reg)}<p class="note">고양이 주무관: “카드는 잃어버려도 괜찮아요. 여기 다 적혀 있어요.”</p><button type="button" class="ghost redo">신고서 고쳐 쓰기</button>`; return; }
    pg.innerHTML = `<form class="form" autocomplete="off" onsubmit="return false">
      <div class="fTitle"><b>전 입 신 고 서</b><span>본섬 동사무소장 귀하</span></div>
      <label class="row"><span>성명</span><input name="nm" maxlength="8" placeholder="이름 (8자까지)" value="${esc(draft.name)}"></label>
      <div class="row"><span>동물</span><div class="kinds">${OFC_KINDS.map(([k, n]) => `<button type="button" data-kind="${k}" aria-pressed="${draft.kind === k}">${critFaceSVG(k, 34)}<small>${n}</small></button>`).join("")}</div></div>
      <div class="row"><span>전에 살던 곳</span><div class="chips">${OFC_FROM.map((f, i) => `<button type="button" data-from="${i}" aria-pressed="${draft.from === i}">${f}</button>`).join("")}</div></div>
      <div class="row"><span>새 주소</span><p class="fixed">징검다리 군도 본섬 윗마을 주택가 ★ 집터 (판자집)</p></div>
      <div class="row"><span>전입일</span><p class="fixed">${ofcDate()}</p></div>
      <div class="row sign"><span>신고인</span><p class="fixed">${esc(draft.name) || "&nbsp;"}</p><div class="sealSpot">${sealed ? `<i class="inkSeal">${esc((draft.name || "주민").slice(0, 3))}</i>` : "(인)"}</div></div>
    </form>
    <button type="button" class="stamp" ${draft.name.trim() ? "" : "disabled"}>도장 찍고 내기</button>`;
  };
  const drawCast = () => {
    const pg = $q('[data-page="cast"]'), lines = castScript(hrNow());
    pg.innerHTML = `<div class="amp"><div class="vu"><svg viewBox="0 0 160 90" aria-hidden="true"><path d="M14 80 A70 70 0 0 1 146 80" fill="none" stroke="#2b2a22" stroke-width="2"/><path d="M112 30 A70 70 0 0 1 146 80" fill="none" stroke="#c94b3b" stroke-width="5"/>${[...Array(11)].map((_, i) => { const a = Math.PI + i / 10 * Math.PI, x1 = 80 + Math.cos(a) * 64, y1 = 80 + Math.sin(a) * 64, x2 = 80 + Math.cos(a) * 72, y2 = 80 + Math.sin(a) * 72; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#2b2a22" stroke-width="1.6"/>`; }).join("")}<text x="80" y="58" text-anchor="middle" font-size="11" font-family="'IBM Plex Mono', monospace" fill="#6d6656">VU</text><line class="needle" x1="80" y1="80" x2="80" y2="16" stroke="#2b2a22" stroke-width="2.2" stroke-linecap="round" style="transform-origin:80px 80px; transform: rotate(-58deg)"/><circle cx="80" cy="80" r="5" fill="#2b2a22"/></svg></div>
      <div class="knobs"><i></i><i></i><i></i><span class="lamp ${casting ? "on" : ""}">방송 중</span></div>
      <button type="button" class="onair" ${casting ? "disabled" : ""}>${casting ? "방송하는 중…" : "● 마을 방송 하기"}</button></div>
      <div class="script"><p class="sHead">오늘의 방송 원고 <small>${st.casts ? `지금까지 ${st.casts}번 방송했어요` : "여우 이장님이 읽어요"}</small></p><ol>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ol></div>`;
  };
  const drawBoard = () => {
    const pg = $q('[data-page="board"]'), notes = ofcNotes(), R = mulberry(7);
    pg.innerHTML = `<div class="cork">${notes.map((n, i) => `<div class="note" style="--bg:${OFC_PAPER[n.c] || OFC_PAPER.w};--r:${((R() - .5) * 7).toFixed(1)}deg"><i class="pin" style="--pc:${["#c94b3b", "#3c5a8e", "#e9b52e", "#5f9a6e"][i % 4]}"></i><p>${esc(n.t)}</p><span>— ${esc(n.who)}${n.d ? ` · ${n.d}` : ""}</span>${n.seed ? "" : `<button type="button" class="tear" data-del="${i - OFC_SEED.length}" aria-label="쪽지 떼기">떼기</button>`}</div>`).join("")}</div>
      <div class="write"><textarea maxlength="60" rows="2" placeholder="이웃에게 남길 말 (60자까지)"></textarea><div class="wRow"><div class="papers">${Object.keys(OFC_PAPER).map((c) => `<button type="button" data-col="${c}" style="--bg:${OFC_PAPER[c]}" aria-pressed="${c === noteCol}" aria-label="종이 색"></button>`).join("")}</div><button type="button" class="pinIt">압정 꽂기</button></div><p class="note">지금은 이 브라우저에만 붙어요. 마을 서버가 생기면 이웃에게도 보여요.</p></div>`;
  };
  const drawAll = () => { drawReg(); drawCast(); drawBoard(); };
  const setTab = (t) => { tab = t; box.querySelectorAll(".wins button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.tab === t))); box.querySelectorAll(".page").forEach((p) => { p.hidden = p.dataset.page !== t; }); OFC.callWin = { reg: 1, cast: 2, board: 3 }[t]; };
  const led = (msg) => { $q(".num").textContent = String(st.ticket % 1000).padStart(3, "0"); $q(".call").textContent = msg; const l = $q(".led"); l.classList.remove("blink"); void l.offsetWidth; l.classList.add("blink"); };
  box.addEventListener("input", (e) => { if (e.target.name === "nm") { draft.name = e.target.value; const b = $q(".stamp"); if (b) b.disabled = !draft.name.trim(); const sg = $q(".sign .fixed"); if (sg) sg.textContent = draft.name || " "; } });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.tab) { setTab(b.dataset.tab); return; }
    if (b.classList.contains("pull")) { st.ticket++; ofcSave(); const sl = $q(".slip"); sl.hidden = false; sl.innerHTML = `<b>${String(st.ticket % 1000).padStart(3, "0")}</b><small>기다리는 사람 0명</small>`; sl.classList.remove("out"); void sl.offsetWidth; sl.classList.add("out");
      clearTimeout(OFC.slipT); OFC.slipT = setTimeout(() => { sl.classList.add("gone"); }, 3200); sl.classList.remove("gone");
      setTimeout(() => { ofcChime(true); led(`${{ reg: 1, cast: 2, board: 3 }[tab]}번 창구로 오세요`); OFC.callWin = { reg: 1, cast: 2, board: 3 }[tab]; }, 900); return; }
    if (b.dataset.kind) { draft.kind = b.dataset.kind; box.querySelectorAll("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return; }
    if (b.dataset.from) { draft.from = +b.dataset.from; box.querySelectorAll("[data-from]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return; }
    if (b.classList.contains("stamp")) { const nm = draft.name.trim().slice(0, 8); if (!nm) return; draft.name = nm; sealed = true; drawReg(); const s = $q(".inkSeal"); if (s) s.classList.add("press");
      setTimeout(() => { const no = st.reg ? st.reg.no : 12 + ([...nm].reduce((a, c) => a + c.charCodeAt(0), 0) % 80); st.reg = { name: nm, kind: draft.kind, from: draft.from, date: st.reg ? st.reg.date : ofcDate(), t: st.reg ? st.reg.t : Date.now(), no }; ofcSave(); sealed = false; editing = false; drawReg(); const c = $q(".idcard"); if (c) c.classList.add("out"); drawCast(); toast(`${nm} 님, 징검다리 군도 주민이 됐어요`); }, 900); return; }
    if (b.classList.contains("redo")) { draft = { ...st.reg }; sealed = false; editing = true; drawReg(); return; }
    if (b.classList.contains("onair")) { if (casting) return; const lines = castScript(hrNow()); casting = { i: 0 }; OFC.onAir = 1; drawCast(); ofcChime(true);
      const lis = box.querySelectorAll(".script li"), needle = $q(".needle"); let v = 0, raf = 0; const vu = () => { if (!casting || !needle.isConnected) return; v = mix(v, 15 + Math.random() * 55 * (casting.i < lines.length ? 1 : 0), .25); needle.style.transform = `rotate(${-58 + v * 1.7}deg)`; raf = requestAnimationFrame(vu); }; vu();
      const next = () => { if (!casting) return; if (casting.i >= lis.length) { setTimeout(() => { ofcChime(false); casting = null; OFC.onAir = 0; st.casts++; ofcSave(); cancelAnimationFrame(raf); drawCast(); toast("마을 방송을 마쳤어요"); }, 700); return; }
        const li = lis[casting.i], txt = lines[casting.i]; li.classList.add("say"); li.textContent = ""; let k = 0; const ty = setInterval(() => { if (!li.isConnected) { clearInterval(ty); casting = null; OFC.onAir = 0; return; } li.textContent = txt.slice(0, ++k); if (k >= txt.length) { clearInterval(ty); li.classList.remove("say"); li.classList.add("done"); casting.i++; setTimeout(next, 380); } }, 38); };
      lis.forEach((li) => li.classList.add("wait")); setTimeout(next, 1700); return; }
    if (b.dataset.col) { noteCol = b.dataset.col; box.querySelectorAll("[data-col]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); return; }
    if (b.classList.contains("pinIt")) { const ta = $q(".write textarea"), t = ta.value.trim().slice(0, 60); if (!t) { ta.focus(); return; } if (st.notes.length >= 12) st.notes.shift(); st.notes.push({ who: st.reg ? st.reg.name : "새 이웃", t, c: noteCol, d: ofcDate() }); ofcSave(); drawBoard(); drawCast(); if (OFC.live) OFC.live.drawCork(); const c = box.querySelector(".cork"); if (c) c.scrollTop = c.scrollHeight; toast("게시판에 쪽지를 붙였어요"); return; }
    if (b.dataset.del !== undefined) { st.notes.splice(+b.dataset.del, 1); ofcSave(); drawBoard(); drawCast(); if (OFC.live) OFC.live.drawCork(); return; }
  });
  drawAll(); setTab("reg"); OFC.callWin = st.ticket ? 1 : 0;
}

BUILDINGS.push({ id: "office", name: "본섬 동사무소", isle: "main", plots: [21], settle: true, desc: "붉은 벽돌 2층 동사무소. 전입 신고 · 마을 방송 · 이웃 게시판이 다 여기 있어요. 앞마당 은행나무가 노래요.", exterior: officeExterior, interior: officeInterior, ui: officeUI });
