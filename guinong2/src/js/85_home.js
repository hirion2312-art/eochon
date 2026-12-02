/* ===================== 건물 ① 내 판자집 (주택가 집터 ★) =====================
   게임이 시작되는 집이에요. 널빤지 벽 · 골함석 지붕(타이어 · 돌로 눌러 둠) · 옆벽 함석 덧댐 · 연통 · 장작더미,
   마당엔 장독대 · 수돗가 · 평상(귤 바구니) · 김장 배추 텃밭 · 빨랫줄 · 감나무 · 싸리 울타리 · 빨간 우체통.
   안: 장판 · 벽지 · 난로(주전자) · 깔아 둔 요와 이불 · 앉은뱅이 밥상 · 방석 · 옷장 · 선반(라디오 · 책) · 달력(오늘 날짜) · 백열전구.
   전용 UI 「집 수첩」: 꾸미기(벽지 · 장판 · 이불 · 커튼) · 살림(전등 줄 · 커튼 · 난로 · 소품 놓기) · 집 이야기(집이 자라는 길).
   집 꾸미기는 이 브라우저에 저장돼요(g2.home.v1). 나중에 서버 저장으로 옮겨요. */
const HOME = {
  st: { wall: "flower", floor: "yellow", quilt: "#e68a8a", curtain: "#f4e6c8", light: true, curtainOpen: true, stove: true, props: { radio: true, books: true, frame: true, calendar: true, plant: true, fan: false }, since: 0 },
  SW: 5.4, SD: 4.0, P: .3, HF: 2.35, HB: 1.95, T: .1, door: [-1.75, -.93, 1.78], win: [.55, 1.65, .95, 1.75],
  ext: null, glow: [], yardLamp: null, live: null,
};
try { const s = JSON.parse(localStorage.getItem("g2.home.v1") || "null"); if (s) HOME.st = { ...HOME.st, ...s, props: { ...HOME.st.props, ...(s.props || {}) } }; } catch (e) { /* 저장 공간을 못 쓰면 처음 값으로 */ }
if (!HOME.st.since) HOME.st.since = Date.now();
const homeGlass = () => HOME.glassM || (HOME.glassM = glassMat().clone());   // 집 창은 따로 (방 전등을 끄면 이 집 창만 어두워지게)
const homeSave = () => { try { localStorage.setItem("g2.home.v1", JSON.stringify(HOME.st)); } catch (e) { /* 무시 */ } };
homeSave();

/* ---------- 질감: 벽지 · 장판 · 이불 · 창밖 ---------- */
const WALLPAPERS = { flower: "빛바랜 꽃", stripe: "하늘 줄무늬", dot: "민트 물방울", plain: "한지 흰 벽" };
const FLOORS = { yellow: "콩기름 장판", green: "연두 장판", wood: "나무 무늬", check: "꽃자리 장판" };
const QUILTS = ["#e68a8a", "#f0b45b", "#7fa7c9", "#8cbf88", "#b79ad6", "#e9e2d3"];
const CURTAINS = ["#f4e6c8", "#f2c4c4", "#cfe0ee", "#d8e8c8", "#f3e39b"];
function wallpaperTex(kind) {
  return kitTex("wp-" + kind, 512, (g, w, h) => {
    const R = mulberry(31);
    if (kind === "stripe") { g.fillStyle = "#e7eef0"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = "#cbd9e1"; g.fillRect(x, 0, 22, h); g.fillStyle = "#b5c8d3"; g.fillRect(x + 34, 0, 4, h); } }
    else if (kind === "dot") { g.fillStyle = "#d9eadb"; g.fillRect(0, 0, w, h); g.fillStyle = "#f5f8ef"; for (let y = 0; y < h; y += 42) for (let x = (y / 42) % 2 ? 21 : 0; x < w + 21; x += 42) { g.beginPath(); g.arc(x, y + 10, 6, 0, 7); g.fill(); } }
    else if (kind === "plain") { g.fillStyle = "#f2ece1"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(170,150,120,.18)"; for (let i = 0; i < 260; i++) { g.lineWidth = .6 + R(); g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + (R() - .5) * 30, y + (R() - .5) * 30, x + (R() - .5) * 40, y + (R() - .5) * 40); g.stroke(); } }
    else { g.fillStyle = "#efe6d2"; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w + 32; x += 64) { const cx = x + (R() - .5) * 10, cy = y + 26 + (R() - .5) * 10, c = R() < .55 ? "#e3a59c" : "#9fb6cf";
        g.fillStyle = "#9dbb8a"; g.beginPath(); g.ellipse(cx + 9, cy + 7, 6, 2.5, .6, 0, 7); g.fill(); g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, 4.2, 0, 7); g.fill(); } g.fillStyle = "#f3dc8a"; g.beginPath(); g.arc(cx, cy, 2.6, 0, 7); g.fill(); } }
    g.fillStyle = "rgba(160,130,90,.06)"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(R() * w, R() * h, 20 + R() * 60, 0, 7); g.fill(); }
  });
}
function floorTex(kind) {
  return kitTex("fl-" + kind, 512, (g, w, h) => {
    const R = mulberry(41), base = { yellow: "#d8a24c", green: "#b3c287", wood: "#c3955f", check: "#dcae5c" }[kind];
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === "wood") { for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(${R() < .5 ? "120,80,40" : "255,230,190"},${.08 + R() * .1})`; g.fillRect(0, y, w, 64); g.fillStyle = "rgba(90,60,30,.4)"; g.fillRect(0, y + 62, w, 2); g.strokeStyle = "rgba(100,65,30,.15)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, y + 6 + R() * 52); g.bezierCurveTo(w * .3, y + R() * 64, w * .7, y + R() * 64, w, y + 6 + R() * 52); g.stroke(); } } }
    else {
      for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 70, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${R() < .5 ? "150,90,30" : "255,225,160"},.12)`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      if (kind === "check") { g.strokeStyle = "rgba(150,90,30,.22)"; g.lineWidth = 2; for (let k = -w; k < w * 2; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k, h); g.lineTo(k + h, 0); g.stroke(); } g.fillStyle = "rgba(200,80,60,.25)"; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 32, y, 4, 0, 7); g.fill(); } }
      g.fillStyle = "rgba(110,70,30,.38)"; g.fillRect(0, 0, w, 2); g.fillRect(0, h / 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w / 2, 0, 2, h);
    }
  });
}
function quiltTex(color) {
  return kitTex("qu-" + color, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); const c = col(color), hl = c.clone().lerp(col("#ffffff"), .45).getStyle(), dk = c.clone().multiplyScalar(.78).getStyle();
    g.strokeStyle = hl; g.lineWidth = 2; g.setLineDash([6, 5]); for (let k = -w; k < w * 2; k += 48) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k, h); g.lineTo(k + h, 0); g.stroke(); } g.setLineDash([]);
    g.fillStyle = dk; for (let y = 24; y < h; y += 96) for (let x = 24; x < w; x += 96) { for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 4, a, 0, 7); g.fill(); } g.fillStyle = hl; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = dk; }
  });
}
function windowViewTex() {   // 창밖 그림: 하늘 · 먼 산 · 울타리 · 감나무 가지 (색은 시간에 따라 재질 색으로 바꿔요)
  return kitTex("winview", 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.62, "#e8f1ee"); gr.addColorStop(.63, "#8fb07a"); gr.addColorStop(1, "#6f9258"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#a7bfa4"; g.beginPath(); g.moveTo(0, h * .63); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * .63 - 40 - Math.sin(x * .012) * 30 - Math.sin(x * .031) * 12); g.lineTo(w, h * .63); g.fill();
    g.fillStyle = "#8a6a4a"; for (let x = 6; x < w; x += 14) g.fillRect(x, h * .66, 4, 46 + (x * 7) % 12); g.fillRect(0, h * .7, w, 4); g.fillRect(0, h * .76, w, 4);
    g.strokeStyle = "#5a4130"; g.lineWidth = 7; g.beginPath(); g.moveTo(w, h * .1); g.quadraticCurveTo(w * .7, h * .14, w * .55, h * .05); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(w * .75, h * .13); g.quadraticCurveTo(w * .66, h * .26, w * .6, h * .3); g.stroke();
    g.fillStyle = "#f08a24"; for (const [x, y] of [[.62, .29], [.7, .2], [.58, .07], [.8, .15], [.66, .1]]) { g.beginPath(); g.arc(w * x, h * y, 9, 0, 7); g.fill(); }
  });
}

/* ---------- 바깥: 집 · 마당 ---------- */
function homeExterior(parent) {
  const me = LOTS.find((l) => l.mine); if (!me) return null;
  const H = HOME, { SW, SD, P, HF, HB, T } = H, [dx0, dx1, DH] = H.door, [wx0, wx1, wy0, wy1] = H.win;
  const nr = nearestRoad(me.x, me.z), rx = nr.p[0] - me.x, rz = nr.p[1] - me.z, rl = Math.hypot(rx, rz) || 1;
  const G = new THREE.Group(); G.position.set(me.x, me.h, me.z); G.rotation.y = Math.atan2(rx / rl, rz / rl); parent.add(G);
  const hz = -3.2, house = new THREE.Group(); house.position.z = hz; G.add(house);
  const M = {
    wall: stdMat("#a88e70", { map: plankTex(), roughness: .93 }), dark: stdMat("#6a523f", { map: plankTex() }), door: stdMat("#78a097", { map: plankTex(), roughness: .8 }),
    frame: stdMat("#e8e0cd", { map: plankTex(), roughness: .8 }), roof: stdMat("#6f97a3", { map: tinTex(), roughness: .5, metalness: .35, side: THREE.DoubleSide }),
    rust: stdMat("#a26a48", { map: tinTex(), roughness: .6, metalness: .3, side: THREE.DoubleSide }), patch: stdMat("#b9b4aa", { map: tinTex(), roughness: .55, metalness: .3, side: THREE.DoubleSide }),
    block: stdMat("#ffffff", { map: blockTex() }), rubber: stdMat("#26262a", { roughness: .92 }), pipe: stdMat("#8d9192", { metalness: .6, roughness: .42 }), soot: stdMat("#3a3634", { metalness: .4, roughness: .6 }),
    onggi: stdMat("#5a3823", { roughness: .3, metalness: .06 }), stone: stdMat("#a29d93", { roughness: .95 }), soil: stdMat("#ffffff", { map: soilTex(), roughness: 1 }),
    leaf: stdMat("#5f8f3d", { roughness: .8 }), cab: stdMat("#b9d58e", { roughness: .7 }), cabDk: stdMat("#6e9f4a", { roughness: .75 }), red: stdMat("#c63a2f", { roughness: .5 }), blue: stdMat("#4f86c6", { roughness: .45 }),
    styro: stdMat("#f1f0ea", { roughness: .95 }), brass: stdMat("#c9a356", { metalness: .7, roughness: .35 }), stick: stdMat("#9b7b55", { roughness: .95 }), bark: stdMat("#5b4636", { roughness: .95 }),
    kaki: stdMat("#f08a24", { roughness: .45 }), kakiLeaf: stdMat("#c39a3e", { roughness: .8 }), mailbox: stdMat("#c94b3b", { roughness: .5 }), deck: stdMat("#b48c60", { map: plankTex(), roughness: .85 }),
  };
  const add = (geo, mat, x, y, z, parentG = house, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parentG.add(m); return m; };

  // 기초 · 벽
  add(uvBox(SW + .16, P, SD + .16), M.block, 0, P / 2, 0);
  const walls = new THREE.Group(); walls.position.y = P; house.add(walls);
  add(wallShape([[-SW / 2, 0], [dx0, 0], [dx0, DH], [dx1, DH], [dx1, 0], [SW / 2, 0], [SW / 2, HF], [-SW / 2, HF]], [[wx0, wy0, wx1, wy1]], T), M.wall, 0, 0, SD / 2 - T, walls);
  add(wallShape([[-SW / 2, 0], [SW / 2, 0], [SW / 2, HB], [-SW / 2, HB]], [], T), M.wall, 0, 0, -SD / 2, walls);
  const side = [[-SD / 2, 0], [SD / 2, 0], [SD / 2, HF], [-SD / 2, HB]];
  add(wallShape(side, [], T), M.wall, SW / 2, 0, 0, walls).rotation.y = -Math.PI / 2;
  add(wallShape(side, [], T), M.wall, -SW / 2 + T, 0, 0, walls).rotation.y = -Math.PI / 2;
  for (const [x, z, h] of [[-SW / 2, SD / 2, HF], [SW / 2, SD / 2, HF], [-SW / 2, -SD / 2, HB], [SW / 2, -SD / 2, HB]]) add(uvBox(.13, h, .13), M.dark, x, h / 2, z, walls);
  add(uvBox(SW + .12, .1, .15), M.dark, 0, HF - .05, SD / 2 + .01, walls);
  add(uvBox(SW + .12, .08, .12), M.dark, 0, .04, SD / 2 + .01, walls);
  // 옆벽 함석 덧댐 (왼쪽 · 오른쪽 뒤)
  { const g = corrugated(1.5, [1.55, 0], [.08, 0]); const m = add(g, M.patch, -SW / 2 - .02, 0, .35, walls); m.rotation.y = Math.PI / 2;
    const g2 = corrugated(1.1, [1.3, 0], [.25, 0]); const m2 = add(g2, M.rust, SW / 2 + .02, 0, -1.1, walls); m2.rotation.y = -Math.PI / 2; }
  // 문: 문틀 · 문짝(위쪽 유리 네 칸) · 손잡이 · 계단
  { const cx = (dx0 + dx1) / 2, w = dx1 - dx0, z = SD / 2;
    add(uvBox(.08, DH + .08, .16), M.frame, dx0 - .04, DH / 2, z - .04, walls); add(uvBox(.08, DH + .08, .16), M.frame, dx1 + .04, DH / 2, z - .04, walls); add(uvBox(w + .16, .08, .16), M.frame, cx, DH + .04, z - .04, walls);
    const leaf = new THREE.Group(); leaf.position.set(dx0, 0, z - .045); leaf.rotation.y = -.04; walls.add(leaf);
    add(uvBox(w, DH - .02, .045), M.door, w / 2, DH / 2, 0, leaf);
    const gl = add(new THREE.PlaneGeometry(w * .62, .58), homeGlass(), w / 2, DH * .72, .026, leaf, false); H.glow.push(gl);
    for (const [ox, oy, sw, sh] of [[0, 0, .03, .6], [0, 0, w * .64, .03], [-w * .32, 0, .03, .62], [w * .32, 0, .03, .62], [0, .3, w * .64, .03], [0, -.3, w * .64, .03]]) add(uvBox(sw, sh, .02), M.frame, w / 2 + ox, DH * .72 + oy, .03, leaf);
    add(new THREE.SphereGeometry(.035, 12, 10), M.brass, w - .09, DH * .5, .05, leaf);
    add(uvBox(1.2, .16, .55), M.block, cx, -.08 + .0, z + .3, walls); add(uvBox(.9, .14, .4), M.block, cx, -.22, z + .7, walls);
    // 차양 · 문 위 전구
    const aw = corrugated(1.3, [DH + .42, 0], [DH + .26, .62]); add(aw, M.roof, cx, 0, z, walls);
    for (const s of [-.5, .5]) { const br = add(uvBox(.04, .04, .62), M.dark, cx + s, DH + .2, z + .25, walls); br.rotation.x = .45; }
    add(uvBox(.04, .12, .1), M.pipe, cx, DH + .22, z + .05, walls);
    const bulb = add(new THREE.SphereGeometry(.055, 14, 12), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .3 }), cx, DH + .14, z + .1, walls, false); H.glow.push(bulb);
    H.yardLamp = new THREE.PointLight(0xffc77a, 0, 9, 1.6); H.yardLamp.position.set(cx, P + DH + .05, hz + z + .4); G.add(H.yardLamp);
  }
  // 창: 틀 · 십자 창살 · 유리 · 창턱 · 스티로폼 화분 상자
  { const z = SD / 2, cx = (wx0 + wx1) / 2, cy = (wy0 + wy1) / 2, w = wx1 - wx0, h = wy1 - wy0;
    for (const [x, y, sw, sh] of [[wx0 - .035, cy, .07, h + .14], [wx1 + .035, cy, .07, h + .14], [cx, wy1 + .035, w + .14, .07], [cx, wy0 - .035, w + .14, .07]]) add(uvBox(sw, sh, .15), M.frame, x, y, z - .04, walls);
    const gl = add(new THREE.PlaneGeometry(w, h), homeGlass(), cx, cy, z - .06, walls, false); H.glow.push(gl);
    add(uvBox(.035, h, .04), M.frame, cx, cy, z - .04, walls); add(uvBox(w, .035, .04), M.frame, cx, cy, z - .04, walls);
    add(uvBox(w + .3, .05, .24), M.frame, cx, wy0 - .09, z + .08, walls);
    add(uvBox(1.0, .26, .3), M.styro, cx, wy0 - .4, z + .2, walls); add(uvBox(.94, .02, .26), M.soil, cx, wy0 - .27, z + .2, walls);
    for (let i = 0; i < 4; i++) { const g = new THREE.SphereGeometry(.1, 10, 8); g.scale(1, .7, 1); add(g, i % 2 ? M.cab : M.leaf, cx - .33 + i * .22, wy0 - .2, z + .2, walls); }
    for (const s of [-.35, .35]) add(uvBox(.04, .2, .25), M.dark, cx + s, wy0 - .58, z + .1, walls);
  }
  // 지붕: 골함석(파란 칠 바램) + 녹슨 덧판 + 앞 가장자리 + 타이어 · 돌
  const yr = (z) => P + HF + .07 + (z - SD / 2) * ((HF - HB) / SD);
  const fz = SD / 2 + .45, bz = -SD / 2 - .35, roofG = corrugated(SW + .7, [yr(fz), fz], [yr(bz), bz]);
  add(roofG, M.roof, 0, 0, 0); const pr = corrugated(1.15, [yr(fz) + .012, fz], [yr(bz) + .012, bz]); add(pr, M.rust, 1.05, .012, 0);
  { const n = roofG.userData.normal, at = (x, s) => roofG.userData.at(x, s), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    const tg = new THREE.TorusGeometry(.3, .1, 10, 22);
    for (const [x, s] of [[-1.5, .35], [.2, .62]]) { const m = add(tg, M.rubber, 0, 0, 0); m.position.copy(at(x, s)).addScaledVector(n, .1); m.quaternion.copy(q); }
    for (const [x, s, k] of [[1.6, .3, .22], [-.6, .75, .18], [2.3, .7, .16]]) { const m = add(ROCKGEO(), M.stone, 0, 0, 0); m.scale.setScalar(k); m.position.copy(at(x, s)).addScaledVector(n, k * .6); }
    const trim = add(uvBox(SW + .72, .06, .08), M.patch, 0, yr(fz) + .01, fz); trim.rotation.x = -Math.atan((HF - HB) / SD); }
  // 연통: 왼쪽 벽에서 나와 위로 (안 난로와 같은 자리)
  { const x0 = -SW / 2, y0 = P + 1.75, z0 = .9, out = .48;
    const h1 = add(new THREE.CylinderGeometry(.065, .065, out, 14), M.pipe, x0 - out / 2, y0, z0); h1.rotation.z = Math.PI / 2;
    add(new THREE.SphereGeometry(.072, 14, 10), M.pipe, x0 - out, y0, z0);
    add(new THREE.CylinderGeometry(.065, .065, 1.35, 14), M.pipe, x0 - out, y0 + .68, z0);
    add(new THREE.CylinderGeometry(.068, .068, .3, 14), M.soot, x0 - out, y0 + 1.5, z0);
    add(new THREE.ConeGeometry(.17, .12, 16), M.soot, x0 - out, y0 + 1.78, z0);
    for (const y of [y0 + .6, y0 + 1.15]) add(uvBox(out, .03, .03), M.dark, x0 - out / 2, y, z0);
  }
  // 장작더미 (오른쪽 벽 · 작은 함석 차양)
  { const logs = [], R = mulberry(5); for (let r = 0; r < 5; r++) for (let k = 0; k < 13 - r; k++) logs.push([SW / 2 + .5 + (R() - .5) * .04, .09 + r * .14, -1.5 + k * .155 + r * .077, .15, .5 + R() * .08, .15, 0, 0, Math.PI / 2]);
    const im = instanced(house, CYL, stdMat("#9b7552", { roughness: .9 }), logs, true);
    const sh = corrugated(2.3, [1.25, 0], [1.0, .75]); const m = add(sh, M.rust, SW / 2 + .02, 0, -.45); m.rotation.y = Math.PI / 2; void im; }

  // ---------- 마당 ----------
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(17, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
  yard.position.set(0, .04, hz + 3.6); yard.receiveShadow = true; G.add(yard);
  const Y = (geo, mat, x, y, z) => add(geo, mat, x, y, z, G);
  // 디딤돌: 길 쪽에서 문 앞까지
  { const R = mulberry(9), door = (dx0 + dx1) / 2; for (let i = 0; i < 9; i++) { const t = i / 8, z = mix(9.2, hz + SD / 2 + 1.25, t), x = mix(.3, door, t * t) + (R() - .5) * .18; const g = new THREE.CylinderGeometry(.32, .35, .08, 7); const m = Y(g, M.stone, x, .03, z); m.scale.set(1 + R() * .3, 1, .8 + R() * .3); m.rotation.y = R() * 3; } }
  // 평상 + 귤 바구니
  { const px = 3.7, pz = hz + 4.6, top = .46, pg = new THREE.Group(); pg.position.set(px, 0, pz); pg.rotation.y = -.12; G.add(pg);
    for (let i = 0; i < 7; i++) add(uvBox(2.0, .045, .17), M.deck, 0, top, -.56 + i * .187, pg);
    for (const [x, z] of [[-.92, -.58], [.92, -.58], [-.92, .58], [.92, .58]]) add(uvBox(.09, top, .09), M.dark, x, top / 2, z, pg);
    add(uvBox(2.0, .1, .06), M.dark, 0, top - .08, .62, pg); add(uvBox(2.0, .1, .06), M.dark, 0, top - .08, -.62, pg);
    const bk = add(new THREE.CylinderGeometry(.2, .15, .12, 18, 1, true), stdMat("#b98a4a", { side: THREE.DoubleSide, roughness: .9 }), .45, top + .08, .1, pg); void bk;
    const R = mulberry(3); for (let i = 0; i < 7; i++) { const a = i * .9, d = i ? .1 : 0; add(new THREE.SphereGeometry(.055, 12, 10), M.kaki, .45 + Math.cos(a) * d, top + .14 + (i ? 0 : .03) + R() * .02, .1 + Math.sin(a) * d, pg); }
    placeModel(pg, "island-pyeongsang", { height: .9, hide: [...pg.children] });
  }
  // 장독대: 돌 단 + 옹기 셋
  { const jx = -5.2, jz = hz + 1.6; Y(uvBox(2.1, .24, 1.25), M.block, jx, .12, jz); const jar0 = G.children.length;
    for (const [x, z, h, r] of [[-.55, -.15, .86, .4], [.2, .12, .68, .33], [.75, -.2, .5, .25]]) { const m = Y(jarGeo(h, r), M.onggi, jx + x, .24, jz + z); void m; const lid = new THREE.SphereGeometry(r * .62, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); lid.scale(1, .32, 1); Y(lid, M.onggi, jx + x, .24 + h, jz + z); }
    placeModel(G, "island-onggi", { pos: [jx, .24, jz], height: .95, hide: G.children.slice(jar0) }); }
  // 수돗가: 수도꼭지 · 빨간 고무 대야 · 파란 양동이
  { const sx = -3.5, sz = hz + 2.55; Y(uvBox(1.0, .06, 1.0), M.block, sx, .03, sz);
    Y(new THREE.CylinderGeometry(.03, .03, .78, 10), M.pipe, sx - .3, .45, sz - .3); Y(uvBox(.05, .05, .16), M.pipe, sx - .3, .8, sz - .23); Y(uvBox(.12, .03, .03), M.red, sx - .3, .86, sz - .3);
    Y(new THREE.LatheGeometry([[0, 0], [.3, 0], [.4, .18], [.43, .2], [.41, .2], [.3, .03], [0, .03]].map(([r, y]) => new THREE.Vector2(r, y)), 28), M.red, sx + .05, .06, sz + .05);
    Y(new THREE.CylinderGeometry(.15, .12, .3, 18, 1, true), M.blue, sx + .42, .21, sz - .32).material.side = THREE.DoubleSide; }
  // 텃밭: 두 이랑 · 김장 배추
  { const tx = 6.3, tz = hz + 6.2, R = mulberry(12);
    for (const ox of [-.6, .6]) { Y(softBox(.85, .26, 3.6, .1), M.soil, tx + ox, .1, tz);
      for (let i = 0; i < 6; i++) { const z = tz - 1.5 + i * .6, s = .85 + R() * .3; const g = new THREE.SphereGeometry(.17, 14, 10); g.scale(s, 1.25 * s, s); Y(g, M.cab, tx + ox + (R() - .5) * .08, .37, z);
        for (let k = 0; k < 4; k++) { const lg = new THREE.SphereGeometry(.15, 10, 8); lg.scale(1.1, .45, .7); const m = Y(lg, M.cabDk, tx + ox + Math.cos(k * 1.57) * .14, .3, z + Math.sin(k * 1.57) * .14); m.rotation.set(0, k * 1.57, .5); } } } }
  // 빨랫줄: 기둥 둘 · 처진 줄 · 수건 · 셔츠 · 양말
  const cloths = [];
  { const A = new THREE.Vector3(-7.3, 1.85, hz + 5.2), Bp = new THREE.Vector3(-3.0, 1.85, hz + 6.7);
    for (const p of [A, Bp]) { Y(new THREE.CylinderGeometry(.05, .06, 1.95, 10), M.stick, p.x, .97, p.z); Y(uvBox(.42, .05, .05), M.stick, p.x, 1.85, p.z).rotation.y = -.33; }
    const sag = (t) => new THREE.Vector3().lerpVectors(A, Bp, t).add(new THREE.Vector3(0, -Math.sin(Math.PI * t) * .22, 0));
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => sag(i / 11))), 40, .012, 6), stdMat("#efe9dc")); rope.castShadow = true; G.add(rope);
    for (const [t, w, h, c] of [[.22, .5, .7, "#f1b7a2"], [.47, .62, .55, "#f5f2ea"], [.66, .16, .26, "#7fa7c9"], [.71, .16, .26, "#7fa7c9"], [.83, .42, .5, "#f3e39b"]]) {
      const g = new THREE.PlaneGeometry(w, h, 6, 6); g.translate(0, -h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .02 + p.getY(i) * p.getY(i) * .06); g.computeVertexNormals();
      const m = new THREE.Mesh(g, stdMat(c, { side: THREE.DoubleSide, roughness: .95 })); m.position.copy(sag(t)); m.rotation.y = Math.atan2(Bp.x - A.x, Bp.z - A.z) - Math.PI / 2; m.castShadow = true; G.add(m); cloths.push({ m, ph: t * 9 });
    } }
  // 감나무: 잎은 거의 지고 감이 주렁주렁 (늦가을)
  { const tx = -7.4, tz = hz - .9, R = mulberry(21), tg = new THREE.Group(); tg.position.set(tx, 0, tz); G.add(tg);
    const trunk = add(new THREE.CylinderGeometry(.12, .2, 2.1, 10), M.bark, 0, 1.05, 0, tg); trunk.rotation.z = .08;
    const tips = [];
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + R() * .4, l = 1.1 + R() * .7, br = new THREE.Group(); br.position.set(.08, 1.6 + R() * .5, 0); br.rotation.set(Math.sin(a) * .9, 0, Math.cos(a) * .9 + .1); tg.add(br);
      add(new THREE.CylinderGeometry(.035, .07, l, 7), M.bark, 0, l / 2, 0, br); br.updateMatrixWorld(true); tips.push(br); void a; }
    tg.updateMatrixWorld(true);
    const blobs = [[0, 2.95, 0, .95], [.85, 2.6, .3, .62], [-.75, 2.7, -.2, .68], [.2, 3.45, -.35, .55], [-.3, 2.4, .7, .5]];
    const leafM = [stdMat("#c9963a", { roughness: .85 }), stdMat("#a8873a", { roughness: .85 }), stdMat("#d9a94a", { roughness: .85 })];
    for (const [bx, by, bz, s] of blobs) for (let k = 0; k < 7; k++) {   // 듬성듬성 남은 잎 뭉치 (둥근 면 · 빛 받는 쪽이 밝게)
      const g = new THREE.SphereGeometry(s * (.32 + R() * .16), 12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k2 = 1 + (vnoise(p.getX(i) * 6 + k, p.getY(i) * 6, p.getZ(i) * 6 + bx * 9) - .5) * .35; p.setXYZ(i, p.getX(i) * k2, p.getY(i) * k2 * .8, p.getZ(i) * k2); } g.computeVertexNormals();
      const a2 = R() * 6.28, e = (R() - .25) * 1.2; add(g, leafM[k % 3], bx + Math.cos(a2) * Math.cos(e) * s * .7, by + Math.sin(e) * s * .55, bz + Math.sin(a2) * Math.cos(e) * s * .7, tg); }
    for (const [bx, by, bz, s] of blobs) for (let k = 0; k < 5; k++) { const a2 = R() * 6.28, l = s * (.7 + R() * .5), tw = new THREE.Group(); tw.position.set(bx * .55, by - .55, bz * .55); tw.rotation.set(Math.sin(a2) * .9, 0, Math.cos(a2) * .9); tg.add(tw); add(new THREE.CylinderGeometry(.012, .03, l, 6), M.bark, 0, l / 2, 0, tw); }
    const fruits = []; for (let i = 0; i < 34; i++) { const b = blobs[i % blobs.length], a = R() * 6.28, e = (R() - .3) * 1.2, r = b[3] * (.95 + R() * .1); fruits.push([tx + b[0] + Math.cos(a) * Math.cos(e) * r, b[1] + Math.sin(e) * r * .8, tz + b[2] + Math.sin(a) * Math.cos(e) * r, .085, .075, .085, R() * 3]); }
    const sp = new THREE.SphereGeometry(1, 12, 10); const fm = new THREE.InstancedMesh(sp, M.kaki, fruits.length), o = new THREE.Object3D();
    fruits.forEach((q, i) => { o.position.set(q[0] - tx, q[1], q[2] - tz); o.scale.set(q[3], q[4], q[5]); o.rotation.y = q[6]; o.updateMatrix(); fm.setMatrixAt(i, o.matrix); }); fm.castShadow = true; tg.add(fm); void tips;
  }
  // 싸리 울타리: 앞 · 옆 (길 쪽 가운데는 열려 있어요)
  { const sticks = [], rails = [], R = mulberry(33), F = 9.4, E = 9.4;
    const run = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .07), ang = Math.atan2(bz - az, bx - ax);
      for (let i = 0; i <= n; i++) { const t = i / n, h = .72 + R() * .2; sticks.push([mix(ax, bx, t) + (R() - .5) * .03, h / 2, mix(az, bz, t) + (R() - .5) * .03, .03, h, .03, 0, (R() - .5) * .08, (R() - .5) * .08]); }
      for (const y of [.25, .55]) rails.push([(ax + bx) / 2, y, (az + bz) / 2, .035, L, .035, -ang, 0, Math.PI / 2]);
      for (const t of [0, .5, 1]) if (n > 4) rails.push([mix(ax, bx, t), .5, mix(az, bz, t), .07, 1.0, .07, 0, 0, 0]); };
    run(-E, F, -1.0, F); run(1.4, F, E, F); run(-E, F, -E, hz + 1); run(E, F, E, hz + 3);
    instanced(G, CYL, M.stick, sticks, true); instanced(G, CYL, stdMat("#7a5f40", { roughness: .95 }), rails, true); }
  // 우체통 · 문패
  { const mx = 2.1, mz = 8.7; Y(uvBox(.09, 1.05, .09), M.dark, mx, .52, mz); Y(softBox(.36, .26, .24, .05), M.mailbox, mx, 1.15, mz); Y(uvBox(.2, .02, .01), M.rubber, mx, 1.2, mz + .125);
    const plate = textCanvasTex(256, 96, (g, w, h) => { g.fillStyle = "#e9d6b2"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a5638"; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = "#3a2a18"; g.font = "700 46px 'Gowun Batang', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("내 판자집", w / 2, h / 2 + 3); });
    Y(new THREE.BoxGeometry(.5, .19, .025), [M.deck, M.deck, M.deck, M.deck, new THREE.MeshStandardMaterial({ map: plate, roughness: .8 }), M.deck], mx, .82, mz + .06); }

  // 이름표 · 문 앞 자리 · 친구들 자리
  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z)); G.updateMatrixWorld(true);
  SIGNS.push({ n: 0, name: "내 판자집", isle: "main", pos: w(0, P + HF + 1.4, hz), obj: house, mine: true });
  HOME.ext = { G, house, cloths, spot: w(0, 0, hz + SD / 2 + 3.6), face: G.rotation.y };
  const door = w((dx0 + dx1) / 2, 0, hz + SD / 2 + 2.2);
  return { group: house, door, doorYaw: G.rotation.y };
}
function homeExteriorUpdate(t, light, night) {   // 밤엔 창 · 문 유리 · 문 위 전구가 따뜻하게
  const lit = HOME.st.light ? 1 : .12;
  for (const m of HOME.glow) m.material.emissiveIntensity = night * (m.geometry.type === "SphereGeometry" ? 2.2 : 1.1 * lit);
  if (HOME.yardLamp) HOME.yardLamp.intensity = night * 6;
  if (HOME.ext) for (const c of HOME.ext.cloths) c.m.rotation.x = Math.sin(t * 1.6 + c.ph) * .12 + .06;
}

/* ---------- 안 ---------- */
function homeInterior() {
  const H = HOME, { SW, SD, T } = H, IW = SW - 2 * T, ID = SD - 2 * T, HF = 2.3, HB = 1.92, [dx0, dx1, DH] = H.door, [wx0, wx1, wy0, wy1] = H.win;
  const S = new THREE.Scene(), I = { scene: S, title: "내 판자집", uiClass: "homeUI", target: new THREE.Vector3(0, .7, .1), yaw0: .42, pitch0: .78, dist0: 8.4, limits: { yaw: [-1.3, 1.3], pitch: [.32, 1.3], dist: [4.2, 12.5] }, walls: [], fx: [], walkStart: { x: (dx0 + dx1) / 2, z: ID / 2 - .45 } };
  const mats = {
    wall: stdMat("#ffffff", { map: wallpaperTex(H.st.wall), roughness: .95 }), floor: stdMat("#ffffff", { map: floorTex(H.st.floor), roughness: .45, metalness: .05 }), plank: stdMat("#a88e70", { map: plankTex() }),
    dark: stdMat("#6a523f", { map: plankTex() }), wood: stdMat("#9a6a42", { map: plankTex(), roughness: .6 }), frame: stdMat("#e8e0cd", { map: plankTex() }), door: stdMat("#78a097", { map: plankTex() }),
    iron: stdMat("#2f2d2c", { metalness: .55, roughness: .5 }), steel: stdMat("#c9cccc", { metalness: .8, roughness: .25 }), white: stdMat("#f4f1ea", { roughness: .9 }),
    quilt: stdMat("#ffffff", { map: quiltTex(H.st.quilt), roughness: .95 }), curtain: stdMat(H.st.curtain, { side: THREE.DoubleSide, roughness: .95, transparent: true, opacity: .93 }), brass: stdMat("#c9a356", { metalness: .7, roughness: .35 }),
  };
  I.mats = mats;
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  // 바깥 땅 (잘라 보기 바닥) · 방바닥
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(9, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1 })); gnd.position.y = -.31; gnd.scale.set(1.4, 1, 1.2); S.add(gnd);
  add(uvBox(SW + .16, .3, SD + .16), stdMat("#ffffff", { map: blockTex() }), 0, -.16, 0);
  add(uvBox(IW, .02, ID), mats.floor, 0, -.01, 0);
  // 벽: 안쪽 면은 벽지, 단면은 널빤지. 카메라 쪽 벽은 아랫단만(잘라 보기)
  const wallMats = [mats.wall, mats.plank];
  const W = {}, mkWall = (key, geo, x, y, z, ry, n, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; add(geo, wallMats, x, y, z, full).rotation.y = ry; const stub = new THREE.Group(); S.add(stub); for (const s of stubs) { const m = add(uvBox(s[3], .3, T), wallMats[1], s[0], .15, s[2], stub); m.rotation.y = s[4] || 0; } stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  mkWall("front", wallShape([[-SW / 2, 0], [dx0, 0], [dx0, DH], [dx1, DH], [dx1, 0], [SW / 2, 0], [SW / 2, HF], [-SW / 2, HF]], [[wx0, wy0, wx1, wy1]], T), 0, 0, SD / 2 - T, 0, [0, 0, 1], [[(-SW / 2 + dx0) / 2, 0, SD / 2 - T / 2, dx0 + SW / 2], [(dx1 + SW / 2) / 2, 0, SD / 2 - T / 2, SW / 2 - dx1]]);
  mkWall("back", wallShape([[-SW / 2, 0], [SW / 2, 0], [SW / 2, HB], [-SW / 2, HB]], [], T), 0, 0, -SD / 2, 0, [0, 0, -1], [[0, 0, -SD / 2 + T / 2, SW]]);
  const side = [[-SD / 2, 0], [SD / 2, 0], [SD / 2, HF], [-SD / 2, HB]];
  mkWall("right", wallShape(side, [], T), SW / 2, 0, 0, -Math.PI / 2, [1, 0, 0], [[SW / 2 - T / 2, 0, 0, SD, Math.PI / 2]]);
  mkWall("left", wallShape(side, [], T), -SW / 2 + T, 0, 0, -Math.PI / 2, [-1, 0, 0], [[-SW / 2 + T / 2, 0, 0, SD, Math.PI / 2]]);
  // 걸레받이 · 서까래
  for (const [x, z, l, r, k] of [[0, -ID / 2 + .01, IW, 0, "back"], [IW / 2 - .01, 0, ID, Math.PI / 2, "right"], [-IW / 2 + .01, 0, ID, Math.PI / 2, "left"], [(-IW / 2 + dx0) / 2, ID / 2 - .01, dx0 + IW / 2, 0, "front"], [(dx1 + IW / 2) / 2, ID / 2 - .01, IW / 2 - dx1, 0, "front"]]) add(uvBox(l, .09, .02), mats.dark, x, .045, z, W[k]).rotation.y = r;
  // 벽 위 테두리목 (잘라 보기에서 벽 윗선이 깔끔하게)
  add(uvBox(IW, .07, .06), mats.dark, 0, HB - .035, -ID / 2 + .03, W.back);
  // 문 (안쪽) · 토방 · 고무신
  { const cx = (dx0 + dx1) / 2, w = dx1 - dx0, z = ID / 2;
    add(uvBox(w, DH - .02, .045), mats.door, cx, DH / 2, z + .02, W.front); add(new THREE.SphereGeometry(.035, 12, 10), mats.brass, dx1 - .09, DH * .5, z - .01, W.front);
    for (const [x, y, sw, sh] of [[dx0 - .04, DH / 2, .08, DH + .08], [dx1 + .04, DH / 2, .08, DH + .08], [cx, DH + .04, w + .16, .08]]) add(uvBox(sw, sh, .14), mats.frame, x, y, z - .02, W.front);
    add(uvBox(1.05, .03, .7), stdMat("#ffffff", { map: blockTex() }), cx, .005, z - .38);
    for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(.065, .06, .14); add(g, mats.white, cx + s * .09, .02, z - .36).rotation.y = s * .12; }
  }
  // 창 (안쪽): 틀 · 유리 · 창밖 그림 · 창턱 · 커튼
  { const z = ID / 2, cx = (wx0 + wx1) / 2, cy = (wy0 + wy1) / 2, w = wx1 - wx0, h = wy1 - wy0;
    const F = W.front;
    for (const [x, y, sw, sh] of [[wx0 - .035, cy, .07, h + .14], [wx1 + .035, cy, .07, h + .14], [cx, wy1 + .035, w + .14, .07], [cx, wy0 - .035, w + .14, .07]]) add(uvBox(sw, sh, .14), mats.frame, x, y, z, F);
    add(uvBox(.035, h, .04), mats.frame, cx, cy, z + .06, F); add(uvBox(w, .035, .04), mats.frame, cx, cy, z + .06, F);
    const view = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.2, h * 2.2), new THREE.MeshBasicMaterial({ map: windowViewTex(), toneMapped: false })); view.position.set(cx, cy, z + 1.1); view.rotation.y = Math.PI; F.add(view); I.view3 = view;
    add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: col("#dfeef2"), transparent: true, opacity: .16, roughness: .05, metalness: .2 }), cx, cy, z + .07, F, false);
    add(uvBox(w + .26, .045, .2), mats.frame, cx, wy0 - .06, z - .08, F);
    add(new THREE.CylinderGeometry(.012, .012, w + .6, 8), mats.brass, cx, wy1 + .15, z - .1, F).rotation.z = Math.PI / 2;
    I.curtains = [-1, 1].map((s) => { const g = new THREE.PlaneGeometry(w * .6, h + .42, 14, 4); g.translate(0, -(h + .42) / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * .025); g.computeVertexNormals();
      const m = add(g, mats.curtain, cx + s * w * .3, wy1 + .15, z - .12, F); return { m, s, cx, w }; });
    // 화분 (소품)
    const pot = grp(cx - .28, wy0 - .03, z - .08, 0, F); add(new THREE.CylinderGeometry(.07, .055, .12, 14), stdMat("#b5643c", { roughness: .8 }), 0, .06, 0, pot);
    for (let k = 0; k < 6; k++) { const g = new THREE.SphereGeometry(.06, 8, 6); g.scale(.6, 1.4, .3); const m = add(g, stdMat("#5f8f3d"), Math.cos(k) * .03, .2, Math.sin(k) * .03, pot); m.rotation.set(Math.sin(k * 2) * .5, k, Math.cos(k * 2) * .5); }
    I.props = { plant: pot };
  }
  // 옷장 (뒤 왼쪽)
  { const g = grp(-1.75, 0, -ID / 2 + .27); I.wardrobe = g; add(uvBox(1.3, 1.55, .52), mats.wood, 0, .8, 0, g); add(uvBox(1.36, .06, .56), mats.dark, 0, 1.6, 0, g); add(uvBox(1.3, .06, .5), mats.dark, 0, .04, 0, g);
    add(uvBox(.012, 1.3, .01), mats.dark, 0, .86, .265, g); for (const s of [-1, 1]) { add(uvBox(.5, 1.18, .012), stdMat("#a67650", { map: plankTex(), roughness: .55 }), s * .32, .86, .262, g); add(new THREE.CylinderGeometry(.012, .012, .12, 8), mats.brass, s * .07, .9, .285, g); }
    add(softBox(.6, .2, .4, .03), stdMat("#7f8f6a"), .15, 1.73, 0, g); }
  // 요 · 이불 · 베개 (오른쪽 뒤, 깔아 둠)
  { const g = grp(1.85, 0, -.72); add(softBox(1.0, .08, 2.05, .035), mats.white, 0, .04, 0, g);
    const q = add(softBox(1.04, .12, 1.45, .05), mats.quilt, 0, .13, .32, g); q.rotation.x = -.02; I.quilt = q;
    const fold = add(softBox(1.04, .08, .3, .04), mats.quilt, 0, .23, -.38, g); fold.rotation.x = .25;
    add(softBox(.5, .12, .28, .05), stdMat("#f3ead8"), 0, .14, -.82, g); }
  // 밥상 · 그릇 · 주전자 · 방석
  { const g = grp(-.5, 0, .2), top = .32; I.table = g;
    { const nb = grp(.22, top + .02, -.18, .5, g); add(uvBox(.26, .025, .19), stdMat("#5f9a6e", { roughness: .8 }), 0, .012, 0, nb); add(uvBox(.25, .02, .18), stdMat("#fbf7ee"), 0, .03, 0, nb); add(new THREE.CylinderGeometry(.006, .006, .16, 6), stdMat("#2d4f8f"), .05, .045, .02, nb).rotation.z = Math.PI / 2; I.diary = nb; } add(new THREE.CylinderGeometry(.48, .48, .04, 40), mats.wood, 0, top, 0, g); add(new THREE.CylinderGeometry(.44, .44, .03, 40), mats.dark, 0, top - .03, 0, g);
    for (const a of [.6, 2.2, 3.8, 5.4]) { const l = add(uvBox(.04, top - .04, .05), mats.dark, Math.cos(a) * .3, (top - .04) / 2, Math.sin(a) * .3, g); l.rotation.y = -a; }
    const bowl = new THREE.LatheGeometry([[0, 0], [.04, 0], [.07, .02], [.08, .05], [.075, .05], [0, .012]].map(([r, y]) => new THREE.Vector2(r, y)), 20);
    add(bowl, stdMat("#f4f1ea", { roughness: .35 }), .15, top + .02, .05, g); add(bowl, stdMat("#e9e2cf", { roughness: .35 }), -.12, top + .02, -.12, g);
    add(new THREE.LatheGeometry([[0, 0], [.07, 0], [.09, .04], [.085, .1], [.05, .13], [.02, .14], [0, .145]].map(([r, y]) => new THREE.Vector2(r, y)), 20), stdMat("#6f8f7a", { roughness: .35 }), -.05, top + .02, .18, g);
    for (const [x, z, c] of [[-1.25, .45, "#d9774e"], [.25, .75, "#6f8fb6"]]) add(softBox(.48, .07, .48, .03), stdMat(c, { roughness: .95 }), x, .04, z).rotation.y = .2; }
  // 난로 · 주전자 · 연통 (앞 왼쪽)
  { const g = grp(-2.05, 0, .9); I.stove = g; add(new THREE.CylinderGeometry(.22, .24, .52, 22), mats.iron, 0, .42, 0, g); for (const a of [0, 2.1, 4.2]) add(uvBox(.04, .16, .04), mats.iron, Math.cos(a) * .17, .08, Math.sin(a) * .17, g);
    add(new THREE.CylinderGeometry(.25, .25, .04, 22), mats.iron, 0, .7, 0, g);
    const glow = add(new THREE.PlaneGeometry(.16, .1), new THREE.MeshBasicMaterial({ color: col("#ff8a3c"), toneMapped: false }), .02, .32, .232, g, false); I.stoveGlow = glow;
    add(new THREE.LatheGeometry([[0, 0], [.1, 0], [.12, .06], [.11, .12], [.05, .16], [.03, .17], [0, .175]].map(([r, y]) => new THREE.Vector2(r, y)), 20), mats.steel, .03, .72, 0, g);
    const sp = add(new THREE.CylinderGeometry(.012, .02, .12, 8), mats.steel, .15, .8, 0, g); sp.rotation.z = -1.0;
    add(new THREE.CylinderGeometry(.06, .06, 1.05, 14), mats.iron, -.12, 1.22, 0, g); const h1 = add(new THREE.CylinderGeometry(.06, .06, .36, 14), mats.iron, -.3, 1.75, 0, g); h1.rotation.z = Math.PI / 2;
    add(new THREE.SphereGeometry(.065, 12, 10), mats.iron, -.12, 1.75, 0, g);
    I.stoveLight = new THREE.PointLight(0xff8a3c, 0, 3.2, 1.6); I.stoveLight.position.set(-1.75, .4, 1.1); S.add(I.stoveLight);
    const pipeY = new Set([1.05, .36]); placeModel(g, "island-stove", { height: .82, hide: g.children.filter((o) => !(o.geometry && o.geometry.type === "CylinderGeometry" && pipeY.has(o.geometry.parameters.height)) && !(o.geometry && o.geometry.type === "SphereGeometry")) }); }
  // 선반 (오른쪽 벽 앞): 라디오 · 책
  { const g = grp(IW / 2 - .16, 1.32, .95, 0, W.right); add(uvBox(.3, .035, 1.15), mats.wood, 0, 0, 0, g); for (const z of [-.45, .45]) add(uvBox(.04, .18, .04), mats.dark, .12, -.1, z, g);
    const radio = grp(0, .02, -.25, -Math.PI / 2, g); add(softBox(.36, .2, .14, .025), stdMat("#9b5a3b", { roughness: .45 }), 0, .1, 0, radio);
    const grill = textCanvasTex(128, 64, (c, w, h) => { c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, w, h); c.fillStyle = "#6b5a44"; for (let y = 6; y < h; y += 8) c.fillRect(6, y, w * .55, 3); c.beginPath(); c.arc(w * .82, h * .35, 9, 0, 7); c.fill(); c.beginPath(); c.arc(w * .82, h * .72, 7, 0, 7); c.fill(); });
    add(new THREE.PlaneGeometry(.3, .14), new THREE.MeshStandardMaterial({ map: grill, roughness: .7 }), 0, .1, .072, radio, false); add(new THREE.CylinderGeometry(.006, .006, .22, 6), mats.steel, .14, .26, 0, radio).rotation.z = -.4;
    const books = grp(0, .02, .25, 0, g); [["#c75a4a", .2], ["#4f7aa8", .23], ["#e4c35a", .18], ["#6f9a64", .21], ["#8a6aa8", .17]].forEach(([c, h], i) => { const b = add(uvBox(.16, h, .045), stdMat(c, { roughness: .8 }), 0, h / 2, -.1 + i * .05, books); if (i === 4) { b.rotation.x = .35; b.position.z += .02; } });
    placeModel(radio, "island-radio", { pos: [0, 0, 0], height: .24, hide: [...radio.children] });
    I.props.radio = radio; I.props.books = books; }
  // 달력 (오늘 날짜) · 액자 (두 친구 그림)
  { const kst = new Date(Date.now() + 9 * 3600e3), m = kst.getUTCMonth() + 1, d = kst.getUTCDate(), wd = "일월화수목금토"[kst.getUTCDay()];
    const cal = textCanvasTex(200, 260, (g, w, h) => { g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, w, h); g.fillStyle = "#c94b3b"; g.fillRect(0, 0, w, 56); g.fillStyle = "#fff"; g.font = "700 34px 'Gowun Batang', serif"; g.textAlign = "center"; g.fillText(`${m}월`, w / 2, 40);
      g.fillStyle = wd === "일" ? "#c94b3b" : "#2a2622"; g.font = "700 110px 'IBM Plex Mono', monospace"; g.fillText(String(d), w / 2, 170); g.font = "700 30px 'Gowun Dodum', sans-serif"; g.fillText(wd + "요일", w / 2, 220); g.fillStyle = "#8a7b66"; for (let x = 30; x < w; x += 46) { g.beginPath(); g.arc(x, 8, 4, 0, 7); g.fill(); } });
    const c = add(new THREE.PlaneGeometry(.3, .39), new THREE.MeshStandardMaterial({ map: cal, roughness: .9 }), .55, 1.3, -ID / 2 + .012, W.back, false); I.props.calendar = c;
    const pic = textCanvasTex(220, 170, (g, w, h) => { g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h); g.fillStyle = "#cfe6c8"; g.fillRect(0, h * .62, w, h); g.strokeStyle = "#1b1815"; g.lineWidth = 4; g.lineCap = "round";
      for (const [x, ear] of [[w * .33, "tri"], [w * .67, "flop"]]) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, h * .48, 34, 30, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, h * .78, 20, 18, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#1b1815";
        g.beginPath(); g.arc(x - 12, h * .47, 3.5, 0, 7); g.arc(x + 12, h * .47, 3.5, 0, 7); g.fill(); g.beginPath(); g.arc(x, h * .53, 3, 0, 7); g.fill();
        if (ear === "tri") { g.beginPath(); g.moveTo(x - 30, h * .36); g.lineTo(x - 22, h * .2); g.lineTo(x - 12, h * .3); g.moveTo(x + 30, h * .36); g.lineTo(x + 22, h * .2); g.lineTo(x + 12, h * .3); g.stroke(); }
        else { g.beginPath(); g.ellipse(x - 34, h * .48, 8, 16, .5, 0, 7); g.ellipse(x + 34, h * .46, 8, 15, -.5, 0, 7); g.fill(); } }
      g.fillStyle = "#f08a24"; g.beginPath(); g.arc(w * .86, h * .18, 12, 0, 7); g.fill(); });
    const fr = grp(-.45, 1.45, -ID / 2 + .03, 0, W.back); add(uvBox(.5, .4, .03), mats.dark, 0, 0, 0, fr); add(new THREE.PlaneGeometry(.42, .32), new THREE.MeshStandardMaterial({ map: pic, roughness: .7 }), 0, 0, .017, fr, false); fr.rotation.z = .03; I.props.frame = fr; }
  // 선풍기 (소품)
  { const g = grp(1.25, 0, .85, -.6); add(new THREE.CylinderGeometry(.16, .18, .04, 20), mats.white, 0, .02, 0, g); add(new THREE.CylinderGeometry(.018, .018, .7, 8), mats.white, 0, .37, 0, g);
    const head = grp(0, .74, 0, 0, g); add(new THREE.CylinderGeometry(.06, .06, .12, 14), mats.white, 0, 0, -.06, head).rotation.x = Math.PI / 2;
    const ring = new THREE.TorusGeometry(.2, .008, 6, 32); add(ring, stdMat("#cfd8d6", { metalness: .5, roughness: .4 }), 0, 0, .04, head); add(ring, stdMat("#cfd8d6", { metalness: .5, roughness: .4 }), 0, 0, .1, head);
    const blades = grp(0, 0, .07, 0, head); for (let k = 0; k < 3; k++) { const b = add(new THREE.CircleGeometry(.09, 12), stdMat("#8fc3d8", { side: THREE.DoubleSide, transparent: true, opacity: .85 }), Math.cos(k * 2.09) * .085, Math.sin(k * 2.09) * .085, 0, blades, false); b.scale.set(1, .55, 1); b.rotation.z = k * 2.09; }
    placeModel(g, "island-fan", { height: .95, hide: [...g.children] });
    I.props.fan = g; I.fan = blades; }
  // 백열전구 (줄 · 갓)
  { const y0 = (HF + HB) / 2 - .02; add(new THREE.CylinderGeometry(.006, .006, .38, 6), mats.iron, 0, y0 - .19, 0); add(new THREE.ConeGeometry(.16, .1, 20, 1, true), stdMat("#e8e2d2", { side: THREE.DoubleSide, metalness: .3, roughness: .4 }), 0, y0 - .4, 0);
    I.bulb = add(new THREE.SphereGeometry(.05, 14, 12), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0 }), 0, y0 - .47, 0, S, false);
    I.lamp = new THREE.PointLight(0xffc98a, 0, 9, 1.3); I.lamp.position.set(0, y0 - .5, 0); I.lamp.castShadow = true; I.lamp.shadow.mapSize.set(512, 512); I.lamp.shadow.bias = -.004; S.add(I.lamp); }
  // 빛: 하늘빛 · 창으로 드는 햇빛
  I.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a6a48, .6); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.4); I.sun.position.set(2.5, 4.5, 6.5); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -5; sc.right = sc.top = 5; sc.near = 1; sc.far = 20; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  // 두 친구
  I.friends = [["squirrel", .3, .62, .25], ["puppy", -1.25, 1.05, .55]].map(([k, x, z, ry], i) => { const c = makeCritter(critParams(k, { unit: .46, outline: .022, blinkSeed: i * 1.3 })); c.root.position.set(x, 0, z); c.root.rotation.y = ry; S.add(c.root); return c; });
  homeApply(I);
  I.update = (dt, hr, t) => {
    const time = performance.now() / 1000, st = HOME.st, day = t.light, night = t.night;
    S.background = col("#e9e1d2").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1));
    I.hemi.intensity = .25 + day * .55; I.hemi.color.copy(t.hs); I.sun.intensity = day * (st.curtainOpen ? 1.6 : .5); I.sun.color.copy(t.sun);
    const lampOn = st.light ? 1 : 0; I.lamp.intensity = lampOn * (2.2 + night * 3.2); I.bulb.material.emissiveIntensity = lampOn * 2.5;
    const fl = st.stove ? .75 + Math.sin(time * 7) * .08 + Math.sin(time * 13.1) * .05 : 0; I.stoveLight.intensity = fl * 2.4; I.stoveGlow.material.color.setRGB(fl ? 1 : .25, fl ? .55 * fl + .1 : .2, fl ? .2 : .18);
    I.view3.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.35 + day * .75);
    for (const c of I.curtains) { const k = st.curtainOpen ? .42 : 1; c.m.scale.x = mix(c.m.scale.x, k, Math.min(1, dt * 5)); c.m.position.x = c.cx + c.s * c.w * (st.curtainOpen ? .5 : .25); c.m.rotation.x = Math.sin(time * .9 + c.s) * .015; }
    if (st.props.fan) I.fan.rotation.z += dt * 9;
    const fk = clamp(.42 + day * .6 + lampOn * .35, .35, 1.08); for (const f of I.friends) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of I.friends) f.dispose(); };
  homeThings(I);
  HOME.live = I; return I;
}
function homeApply(I = HOME.live) {   // 수첩에서 바꾼 꾸미기를 방에 바로
  if (!I) return; const st = HOME.st;
  I.mats.wall.map = wallpaperTex(st.wall); I.mats.floor.map = floorTex(st.floor); I.mats.quilt.map = quiltTex(st.quilt); I.mats.curtain.color.set(st.curtain);
  for (const m of [I.mats.wall, I.mats.floor, I.mats.quilt]) m.needsUpdate = true;
  for (const [k, o] of Object.entries(I.props)) o.visible = !!st.props[k];
}

/* ---------- 전용 UI: 집 수첩 ---------- */
const PROP_ICONS = {
  radio: ["라디오", '<rect x="5" y="11" width="30" height="19" rx="4"/><line x1="10" y1="16" x2="22" y2="16"/><line x1="10" y1="20" x2="22" y2="20"/><line x1="10" y1="24" x2="22" y2="24"/><circle cx="29" cy="18" r="3"/><circle cx="29" cy="25" r="2"/><line x1="26" y1="11" x2="32" y2="4"/>'],
  books: ["책 몇 권", '<rect x="6" y="9" width="6" height="22"/><rect x="12" y="7" width="7" height="24"/><rect x="19" y="10" width="5" height="21"/><path d="M25 12l6-1 3 20-6 1z"/>'],
  frame: ["두 친구 그림", '<rect x="6" y="8" width="28" height="22" rx="1"/><circle cx="15" cy="19" r="4"/><circle cx="25" cy="19" r="4"/><path d="M6 26l8-4 6 3 6-4 8 5"/>'],
  calendar: ["오늘 달력", '<rect x="8" y="7" width="24" height="25" rx="2"/><line x1="8" y1="13" x2="32" y2="13"/><text x="20" y="27" font-size="11" text-anchor="middle" stroke="none" fill="currentColor">30</text>'],
  plant: ["창가 화분", '<path d="M13 24h14l-2 8H15z"/><path d="M20 24c0-6-5-10-9-11 1 5 4 9 9 11zM20 24c0-7 4-12 9-13-1 6-4 10-9 13zM20 24v-12"/>'],
  fan: ["선풍기", '<circle cx="20" cy="15" r="9"/><circle cx="20" cy="15" r="2"/><path d="M20 13c-1-4 1-6 3-6M22 16c4 0 5 2 5 4M18 16c-3 2-5 2-6 0"/><line x1="20" y1="24" x2="20" y2="31"/><line x1="13" y1="32" x2="27" y2="32"/>'],
};
const HOME_STAGES = [
  ["판자집", "널빤지랑 함석으로 지은 첫 집. 바람이 좀 새도 난로 하나면 따뜻해요.", '<path d="M8 34V20l24-3v17z"/><path d="M5 20l28-5"/><rect x="12" y="25" width="5" height="9"/><rect x="21" y="23" width="6" height="5"/>'],
  ["블록 집", "블록으로 벽을 다시 쌓고 슬레이트 지붕을 얹어요. 부엌이 따로 생겨요.", '<path d="M6 34V19h28v15z"/><path d="M3 20l17-9 17 9"/><rect x="10" y="25" width="5" height="9"/><rect x="20" y="23" width="9" height="5"/>'],
  ["툇마루 기와집", "기와지붕에 툇마루. 마당에 앉아 감을 깎아 먹을 수 있어요.", '<path d="M8 34V21h24v13z"/><path d="M2 21c6 0 8-8 18-9 10 1 12 9 18 9"/><line x1="6" y1="28" x2="34" y2="28"/><rect x="17" y="23" width="6" height="5"/>'],
  ["사랑채 있는 집", "친구가 자고 갈 수 있는 작은 사랑채가 마당 건너에 생겨요.", '<path d="M4 34V22h18v12zM25 34v-9h12v9z"/><path d="M1 22c4 0 6-6 12-7 6 1 8 7 12 7"/><path d="M23 25c3 0 4-4 8-5 4 1 5 5 8 5"/>'],
  ["언덕 위 큰집", "마을이 내려다보이는 집. 여기까지는 천천히, 아주 천천히 가요.", '<path d="M2 36c8-6 16-8 36-6"/><path d="M10 29V18h22v11"/><path d="M6 18c5 0 7-7 15-8 8 1 10 8 15 8"/><rect x="18" y="22" width="6" height="7"/>'],
];
/* ---------- 집 안에서 직접: 벽지 · 장판 · 이불 · 커튼 · 전등 · 난로 · 옷장(소품 상자) · 밥상 위 공책(1인칭 일기) · 두 친구 ---------- */
const PROP_NAMES = { radio: "라디오", books: "책 몇 권", frame: "두 친구 그림", calendar: "오늘 달력", plant: "창가 화분", fan: "선풍기" };
function homeThings(I) {
  const st = HOME.st, change = () => { homeSave(); homeApply(I); ixCard(); };
  const pickFrom = (list, cur, set) => list.map(([k, label]) => ({ label: (k === cur() ? "✔ " : "") + label, primary: k === cur(), run: () => { set(k); change(); } }));
  for (const w of I.walls || []) thing(I, w.full, { label: "벽 · 벽지", info: () => ({ cat: "벽지", color: "#a88e70", title: "벽지 바꾸기", desc: `지금: ${WALLPAPERS[st.wall]}`, actions: pickFrom(Object.entries(WALLPAPERS), () => st.wall, (k) => { st.wall = k; }) }) });
  let floor = null; I.scene.traverse((o) => { if (!floor && o.isMesh && o.material === I.mats.floor) floor = o; });
  if (floor) thing(I, floor, { label: "장판", info: () => ({ cat: "장판", color: "#c9a06a", title: "장판 바꾸기", desc: `지금: ${FLOORS[st.floor]}`, actions: pickFrom(Object.entries(FLOORS), () => st.floor, (k) => { st.floor = k; }) }) });
  const QN = ["분홍", "귤색", "하늘", "풀빛", "보라", "무명"], CN = ["미색", "분홍", "하늘", "연두", "노랑"];
  thing(I, I.quilt, { label: "이불", info: () => ({ cat: "이불", color: st.quilt, title: "이불 색", desc: "깔아 둔 요 위의 이불이에요.", actions: QUILTS.map((c, i) => ({ label: (c === st.quilt ? "✔ " : "") + QN[i], primary: c === st.quilt, run: () => { st.quilt = c; change(); } })) }) });
  if (I.curtains && I.curtains[0]) thing(I, I.curtains[0].m.parent || I.curtains[0].m, { label: "창 · 커튼", info: () => ({ cat: "커튼", color: st.curtain, title: "창가 커튼", desc: st.curtainOpen ? "활짝 열어 뒀어요." : "쳐 뒀어요.", actions: [{ label: st.curtainOpen ? "커튼 치기" : "커튼 열기", run: () => { st.curtainOpen = !st.curtainOpen; change(); } }].concat(CURTAINS.map((c, i) => ({ label: (c === st.curtain ? "✔ " : "") + CN[i], primary: false, run: () => { st.curtain = c; change(); } }))) }) });
  thing(I, I.bulb, { label: "백열전구", info: () => ({ cat: "전등", color: "#f2c94c", title: "백열전구", desc: st.light ? "따뜻하게 켜져 있어요." : "꺼져 있어요.", actions: [{ label: "줄 당기기", run: () => { st.light = !st.light; change(); } }] }) });
  if (I.stove) thing(I, I.stove, { label: "난로", info: () => ({ cat: "난로", color: "#c2542f", title: "무쇠 난로", desc: st.stove ? "타닥타닥, 주전자 물이 끓어요." : "꺼 뒀어요.", actions: [{ label: st.stove ? "불 끄기" : "불 붙이기", run: () => { st.stove = !st.stove; change(); } }] }) });
  if (I.wardrobe) thing(I, I.wardrobe, { label: "옷장 · 소품 상자", info: () => ({ cat: "옷장", color: "#8a6446", title: "옷장 서랍 · 소품", desc: "꺼내 놓거나 넣어 둘 소품을 골라요.", actions: Object.entries(PROP_NAMES).map(([k, n]) => ({ label: (st.props[k] ? "넣기 · " : "꺼내기 · ") + n, primary: !st.props[k], run: () => { st.props[k] = !st.props[k]; change(); } })) }) });
  for (const [k, o] of Object.entries(I.props || {})) if (o && k !== "fan" || (o && k === "fan")) thing(I, o, { label: PROP_NAMES[k] || "소품", info: () => ({ cat: "소품", color: "#8a6446", title: PROP_NAMES[k], desc: "방에 놓아 둔 소품이에요.", actions: [{ label: "옷장에 넣기", primary: false, run: () => { st.props[k] = false; change(); ixSelect(I, null); } }] }) });
  if (I.diary) thing(I, I.diary, { label: "집 공책", info: () => ({ cat: "공책", color: "#5f9a6e", title: "집 공책", desc: `이 집에서 ${Math.max(1, Math.floor((Date.now() - st.since) / 864e5) + 1)}일째. 오늘 일을 한 줄 적어요.`, actions: [{ label: "앉아서 펴 보기", run: () => homeDiary(I) }] }) });
  (I.friends || []).forEach((f, i) => thing(I, f.root, { label: i ? "강아지 친구" : "다람쥐 친구", info: () => { const l = i ? ["밥상에 귤 있어?", "난로 옆이 제일 따뜻해.", "오늘 바다 보러 갈래?"] : ["벽지 바꿀 때 나도 골라 줘!", "창밖에 감이 익었어.", "공책에 오늘 일 적었어?"]; return { cat: "친구", color: "#7fa36a", title: i ? "강아지 친구" : "다람쥐 친구", desc: "“" + l[(Date.now() / 5000 | 0) % l.length] + "”" }; } }));
}
function homeDiary(I) {   // 1인칭 집 공책: 날짜 · 집 이야기 · 오늘 한 줄 (손글씨)
  const st = HOME.st; st.diary = st.diary || []; const kst = new Date(Date.now() + 9 * 3600e3), today = `${kst.getUTCMonth() + 1}월 ${kst.getUTCDate()}일`, days = Math.max(1, Math.floor((Date.now() - st.since) / 864e5) + 1);
  let line = ""; const P0 = new THREE.Vector3(); I.diary.getWorldPosition(P0);
  ixPaper(I, { focus: P0, dist: 1.4, pitch: 1.25, build: (sheet, P) => {
    P.title("집 공책", `${today} · ${days}일째`);
    P.text(`<p class="pText">지금 집: <b>${HOME_STAGES[st.stage || 0][0]}</b> — ${HOME_STAGES[st.stage || 0][1]}</p>`, "");
    const old = st.diary.slice(-4).map((d) => `<p class="hand" style="font-size:24px;margin:0;color:#2d4f8f">${escHTML(d.d)} · ${escHTML(d.t)}</p>`).join("");
    P.text(old || '<p class="pText" style="color:#8a9a92">아직 적은 날이 없어요.</p>', "noteSheet");
    P.row(today, P.handArea("", 40, (v) => { line = v; bot.set(!!line.trim(), `${line.length} / 40`); }, "오늘 있었던 일 한 줄"));
    const bot = P.done("적어 두기", () => { st.diary.push({ d: today, t: line.trim().slice(0, 40) }); if (st.diary.length > 60) st.diary.shift(); homeSave(); P.fly(() => { P.close(); toast("공책에 오늘을 적었어요"); }); }, false);
  } });
}

BUILDINGS.push({ id: "home", name: "내 판자집", isle: "main", desc: "널빤지 벽에 함석지붕. 허름해도 난로 하나면 따뜻한, 여기서 시작하는 집이에요.", exterior: homeExterior, interior: homeInterior, ui: null });
