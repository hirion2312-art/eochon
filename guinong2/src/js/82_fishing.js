/* ===================== 낚시 (어촌생활 규칙 그대로 · 귀농생활2 화면) =====================
   사용자 결정(2026-12-02): 「낚시 콘텐츠 그대로 가져와」 — 규칙 · 확률 · 수치는 어촌생활 그대로, 화면은 귀농생활2답게 새로 · 돈 도입 · 상점가 낚시 상점에 연결.
   - 규칙은 81_yc_fishing.js(YC, 어촌생활에서 자동으로 옮긴 코드)가 해요. 여기는 화면 · 낚시 자리 · 손에 든 낚싯대 · 찌 · 저장만.
   - 낚시 자리: 걸어 다니다 바다(물 · 부두 끝 · 방파제 · 바닷가)를 보고 서면 「낚시하기」(E).
   - 흐름(어촌생활 그대로): 꾹 눌러 힘 모으기 → 던지기 → 입질 기다리기(빠르게 7~18초 · 느긋하게 25~60초) → 「!」 2.2초 안에 챔질 → 손맛 싸움 → 가방
     · 6%는 잡동사니 · 보물 · 전설(5) 이상은 수면 돌파 연출 · 첫 싸움은 연습(물고기 힘 55%) · Lv.5까지 초보 보호
   - 기록: g2.yc.v1 (돈 · 경험치 · 장비 · 미끼 · 가방 · 도감 · 기록). 돈 단위는 어촌생활과 같아요(안쪽 1 = 100원).
   - 낚시 상점(88f_fishing.js)에서 장비를 사고 물고기를 팔아요(fshShopPaper · fshSellPaper · fshDexPaper). */
const FSH_KEY = "g2.yc.v1", FSH_CHARGE_MS = 1100, FSH_ROD_L = 1.75, FSH_GRIP = .3;
function fshNew() { return { v: 1, gold: 300, baits: { shrimp: 5 }, bait: "worm", bag: [], dex: {}, caught: 0, rod: "bamboo", rods: ["bamboo"], reel: "basic", reels: ["basic"], line: "nylon", lines: ["nylon"], gear: [], equip: [], tools: {}, xp: 0, stats: {}, rodUp: {}, off: {}, speed: "test", drag: 3, autoDrag: true }; }
const YCP = (() => { const p = fshNew(); try { const s = JSON.parse(localStorage.getItem(FSH_KEY) || "null"); if (s && typeof s === "object") for (const k in p) if (s[k] !== undefined && s[k] !== null && typeof s[k] === typeof p[k]) p[k] = s[k]; } catch (e) { /* 처음 값으로 */ } return p; })();
const FSH = { on: false, phase: "off", end: 0, charge: null, castD: 0, from: null, to: null, rod: null, rodId: null, rodTop: 1, hand: null, handOf: null, bob: null, line: null, fx: [], hold: false, holdFish: null, breach: null, hookFish: null, ui: false, saveT: 0, lastPose: "" };
YC.setProfile(YCP); YC.S.speed = YCP.speed; YC.S.autoDrag = YCP.autoDrag; YC.S.drag = YCP.drag;
function fshSave() { clearTimeout(FSH.saveT); FSH.saveT = setTimeout(() => { try { localStorage.setItem(FSH_KEY, JSON.stringify(YCP)); } catch (e) { /* 저장 공간이 없으면 이번 판만 */ } }, 250); fshHud(); }
YC.on.save = fshSave; YC.on.toast = (t) => toast(String(t)); YC.on.jump = () => fshJumpFx(); YC.on.saved = (kind, ico, txt) => fshSaved(ico, txt);
const fshLv = () => YC.levelOf(YCP.xp || 0), fshUid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const fshVib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 진동 없음 */ } };
const fshTier = (t) => `<i class="fTier" style="--tc:var(--t${t})">${YC.TIERS[t].name}</i>`;
const fshArt = (f) => { try { return YC.fishArt(f).src; } catch (e) { return ""; } };

/* ---------- 물과 낚시 자리 ---------- */
function fshWater(x, z) {   // 탁 트인 물: 땅이 물보다 낮고, 길 · 다리 · 부두 · 배가 덮지 않은 곳
  if (groundAt(x, z) > WK.shore - .02 || stripsAt(x, z).length) return false;
  return !(WALK.vox.get(voxKey(x, z)) || []).some((h) => h > -.4);
}
const FSH_SPOT = { id: "fishspot", name: "바다", actionLabel: "낚시하기", action: () => fshStart() };
function fshSpotNear() {
  const W = WALK, fx = Math.sin(W.face), fz = Math.cos(W.face); if (W.y > 7) return null;
  for (let d = .7; d <= 2.6; d += .3) if (fshWater(W.x + fx * d, W.z + fz * d)) return FSH_SPOT;
  return null;
}
function fshTarget(pow) {   // 던진 힘만큼 멀리(3~12m), 물이 아니면 앞으로 당겨요
  const W = WALK, fx = Math.sin(W.face), fz = Math.cos(W.face);
  for (let d = 3 + pow * 9; d >= 1.2; d -= .4) { const x = W.x + fx * d, z = W.z + fz * d; if (fshWater(x, z)) return new THREE.Vector3(x, .03, z); }
  return new THREE.Vector3(W.x + fx * 2, .03, W.z + fz * 2);
}

/* ---------- 몸짓: 매 프레임 자세를 새로 계산해요 ----------
   어깨가 턱 높이이고 머리가 어깨보다 넓어서, 팔을 위로 들면 손이 머리 뒤에 숨어요(v0.14.0 자세가 거의 안 보였던 까닭).
   그래서 ① 팔은 턱 아래 앞쪽 · 머리 옆 바깥에서 움직이고 길이를 늘여요(sy, 79_critter_rig.js)
   ② 허리 비틀기 · 숙이기 · 몸 낮추기 · 뛰기 · 다리 버티기 · 귀 · 꼬리까지 같이 움직여서 뒤에서 봐도 동작이 읽혀요.
   단계마다 목표 자세를 정하면 관절마다 용수철(FA)이 따라가요 → 끊김 없이 넘어가고, 빠른 동작은 살짝 튕겨요 */
const FA_HOLD = { root: { squash: 1 }, chest: { rx: 6 }, head: { rx: 7 }, armR: { rx: -72, rz: -45, sy: 3.4, s: 1.15 }, foreR: { rx: -10 }, armL: { rx: -72, rz: -45, sy: 3.4, s: 1.15 }, foreL: { rx: -10 }, legR: { rx: -6 }, legL: { rx: 6 } };   // 양손을 앞으로 쭉 뻗어 가운데에서 낚싯대를 쥐어요
const FA_WIND = { root: { pz: -3, squash: .9 }, hips: { ry: 12 }, chest: { rx: -12, ry: 32 }, head: { rx: -4, ry: -30 }, armR: { rx: 35, rz: 78, sy: 1.9 }, foreR: { rx: -75 }, armL: { rx: -84, rz: -6, sy: 1.7 }, foreL: { rx: -8 },
  legR: { rx: 18 }, legL: { rx: -20 }, tail1: { rx: -18 }, earAR: { rx: -12 }, earAL: { rx: -12 } };
const FA_THROW = { root: { pz: 4, squash: 1.07 }, hips: { ry: -10 }, chest: { rx: 20, ry: -26 }, head: { rx: 12, ry: 12 }, armR: { rx: -84, rz: -45, sy: 3.4, s: 1.15 }, foreR: { rx: -4 }, armL: { rx: -84, rz: -45, sy: 3.4, s: 1.15 }, foreL: { rx: -4 },
  legR: { rx: -24 }, legL: { rx: 22 }, tail1: { rx: 22 }, earAR: { rx: 18 }, earAL: { rx: 18 } };
const FA_CHEER = { chest: { rx: -8 }, head: { rx: -14 }, armR: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreR: { rz: 15 }, armL: { rx: -10, rz: 92, sy: 2.4, s: 1.1 }, foreL: { rz: 15 },   /* 위로 들면 머리에 가려서 수평으로 활짝 */ earAR: { rx: 12 }, earAL: { rx: 12 }, tail1: { rx: -24 } };
const FA_SAD = { root: { squash: .94 }, chest: { rx: 18 }, head: { rx: 24, rz: 7 }, armR: { rx: -20, rz: 14, sy: 1.3 }, foreR: { rx: -8 }, armL: { rx: 6, rz: 6 }, earAR: { rx: 30, rz: 28 }, earAL: { rx: 30, rz: 28 }, tail1: { rx: 28 }, tail2: { rx: 14 } };
const FA_ONE = { sy: 1, s: 1, squash: 1 }, FA = { x: {}, v: {} };
const faEase = { out: (k) => 1 - (1 - k) ** 3, back: (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, io: (k) => k * k * (3 - 2 * k) };
const faMix = (a, b, k) => critMixPose(a, b, clamp(k, 0, 1));
function faAdd(P, id, c, v) { const o = (P[id] = P[id] || {}); o[c] = (o[c] ?? FA_ONE[c] ?? 0) + v; }   // 자세에 값을 더해요(흔들기 · 숨쉬기)
function fshAnimTarget(now) {   // → { 자세, 용수철 세기 }
  const ph = FSH.phase, tau = now - (FSH.pt0 || now), s = now / 1000, R = YC.REEL; let P, w = 14;
  FSH.wind = 0;
  if (ph === "charge") {   // 뒤로 젖히며 힘 모으기: 힘이 오르내리는 만큼 몸을 더 낮추고 팔이 떨려요
    const k = faEase.out(Math.min(1, tau / 320)), p = FSH.charge ? FSH.charge.p : 0; FSH.wind = k; P = faMix(FA_HOLD, FA_WIND, k); w = 26;
    faAdd(P, "root", "squash", -.05 * p); faAdd(P, "chest", "rx", -6 * p); faAdd(P, "armR", "rz", Math.sin(now * .05) * 3 * p); faAdd(P, "head", "rx", Math.sin(now * .043) * 1.5 * p);
  } else if (ph === "cast") {   // 휘둘러 던지기(앞 0.27초) → 따라 숙였다가 → 다시 잡기
    const k = clamp(tau / YC.CAST_MS, 0, 1);
    if (k < .3) { const q = k / .3; P = faMix(FA_WIND, FA_THROW, faEase.back(q)); FSH.wind = 1 - faEase.out(q); w = 60; }
    else { P = faMix(FA_THROW, FA_HOLD, faEase.io((k - .3) / .7)); w = 20; }
  } else if (ph === "reel" || ph === "breach") {   // 버티기: 장력만큼 뒤로 눕고, 물고기가 달리면 몸이 끌려가며 떨려요. 감을 땐 왼손이 릴을 돌려요
    const tr = ph === "breach" ? 1 : R.on ? clamp(R.tension / R.g.lineMax, 0, 1.1) : .4, run = R.on && R.st === "run" ? 1 : 0, lat = Math.sin(now / 820) * (run ? 1 : .4);
    P = { root: { pz: -3 - 4 * tr, px: lat * 3 * tr, squash: 1 - .06 * tr }, hips: { ry: -lat * 8 }, chest: { rx: -10 - 18 * tr, ry: lat * 12, rz: Math.sin(now * .028) * 5 * tr * (.4 + run) }, head: { rx: ph === "breach" ? -16 : 10 + 6 * tr },
      armR: { rx: -72 - 14 * tr, rz: -45, sy: 3.4, s: 1.15 }, foreR: { rx: -10 }, armL: { rx: -72 - 14 * tr, rz: -45, sy: 3.4, s: 1.15 }, foreL: { rx: -10 },
      legR: { rx: -26, rz: 8 }, legL: { rx: 24, rz: 8 }, earAR: { rx: -28 * tr }, earAL: { rx: -28 * tr }, tail1: { rx: -26 * tr }, tail2: { rx: -10 * tr } };
    if (FSH.hold || ph === "breach") { const a = now * (ph === "breach" ? .02 : .016); faAdd(P, "armL", "rx", 7 * Math.sin(a)); faAdd(P, "armL", "rz", 5 * Math.cos(a)); faAdd(P, "foreL", "rx", 12 * Math.cos(a)); faAdd(P, "root", "py", .8 * Math.abs(Math.sin(a))); }
    if (tau < 420 && ph === "reel") { const e = Math.sin(Math.PI * tau / 420); faAdd(P, "chest", "rx", -24 * e); faAdd(P, "armR", "rx", -30 * e); faAdd(P, "root", "pz", -4 * e); faAdd(P, "root", "py", 4 * e); }   // 챔질: 확 잡아채요
    w = 22;
  } else if (ph === "catch") {   // 만세: 세 번 콩콩 뛰고 팔을 활짝(물고기는 머리 위)
    const hop = (tau / 430) % 1, n = tau / 430, h = n < 3 ? Math.sin(Math.PI * hop) : 0; P = faMix(FA_HOLD, FA_CHEER, faEase.back(Math.min(1, tau / 260)));
    faAdd(P, "root", "py", h * 9); faAdd(P, "root", "squash", n < 3 ? (hop < .12 || hop > .9 ? -.09 : .05 * h) : 0);
    faAdd(P, "armR", "rz", 10 * h); faAdd(P, "armL", "rz", 10 * h); faAdd(P, "tail1", "ry", 26 * Math.sin(now * .022)); faAdd(P, "tail3", "rz", 18 * Math.sin(now * .022 + 1)); faAdd(P, "head", "rz", 6 * Math.sin(now * .011));
    w = 24;
  } else if (ph === "miss") {   // 아쉬움: 한숨 쉬듯 들썩였다가 축 처져요
    const k = faEase.io(Math.min(1, tau / 500)); P = faMix(FA_HOLD, FA_SAD, k); if (tau < 600) faAdd(P, "chest", "rx", -10 * Math.sin(Math.PI * tau / 600)); w = 12;
  } else {   // 잡고 기다리기: 숨쉬기 · 가끔 두리번 · 가끔 낚싯대 툭툭. 입질이면 깜짝 놀라 앞으로
    P = faMix(FA_HOLD, {}, 0); const br = Math.sin(s * 2.1); faAdd(P, "root", "squash", .014 * br); faAdd(P, "chest", "rx", 1.8 * br);
    faAdd(P, "head", "ry", 9 * Math.sin(s * .45) * Math.max(0, Math.sin(s * .21))); faAdd(P, "tail1", "ry", 9 * Math.sin(s * 1.6)); faAdd(P, "tail3", "rz", 6 * Math.sin(s * 1.6 + 1));
    if (ph === "wait") { const tw = (s % 3.4) / 3.4; if (tw > .9) { const e = Math.sin(Math.PI * (tw - .9) / .1); faAdd(P, "armR", "rx", -9 * e); faAdd(P, "chest", "rx", -3 * e); } }
    if (ph === "bite") {
      const j = Math.min(1, tau / 140), sh = Math.sin(now * .06); faAdd(P, "root", "py", 4 * Math.sin(Math.PI * j)); faAdd(P, "chest", "rx", 12 * j); faAdd(P, "head", "rx", 10 * j); faAdd(P, "head", "rz", 4 * sh);
      faAdd(P, "earAR", "rx", 16 * j); faAdd(P, "earAL", "rx", 16 * j); faAdd(P, "tail1", "rx", -22 * j); faAdd(P, "armR", "rx", -10 * j + 3 * sh); faAdd(P, "armL", "rx", -10 * j - 3 * sh); w = 30;
    }
  }
  return { P, w };
}
function fshAnim(dt, now) {   // 용수철로 따라가요(덜 감쇠: 빠른 동작 끝에 살짝 튕겨요)
  const c = WALK.c; if (!c) return; const { P, w } = fshAnimTarget(now), T = {}, X = FA.x, Vv = FA.v, z = .72;
  for (const id in P) for (const k in P[id]) T[id + "." + k] = P[id][k];
  for (const key in X) if (!(key in T)) T[key] = FA_ONE[key.split(".")[1]] ?? 0;
  const n = Math.max(1, Math.ceil(dt * 240)), h = Math.min(dt, .1) / n;
  for (const key in T) {
    let x = X[key] ?? FA_ONE[key.split(".")[1]] ?? 0, v = Vv[key] || 0; const t = T[key];
    for (let i = 0; i < n; i++) { v += (w * w * (t - x) - 2 * z * w * v) * h; x += v * h; }
    X[key] = x; Vv[key] = v;
  }
  const out = {}; for (const key in X) { const [id, k] = key.split("."); (out[id] = out[id] || {})[k] = X[key]; }
  c.pose(out);
}
function fshPose(off) { if (!WALK.c) return; if (off === null) { WALK.c.pose(null); FA.x = {}; FA.v = {}; } }   // 낚시를 그만둘 때 0.2초에 걸쳐 걷기 자세로

/* ---------- 손에 든 낚싯대 · 찌 · 줄 ---------- */
function fshToon(color) { return new THREE.MeshToonMaterial({ color, gradientMap: YC.toonGrad() }); }
function fshRodObj(id) {
  const g = new THREE.Group(), m = YC.ROD3D.get(id), r = YC.RODS.find((x) => x.id === id) || YC.RODS[0];
  if (m) { const mesh = YC.rodMesh(id, false); if (mesh) { const k = FSH_ROD_L / m.top; mesh.scale.set(k * 1.7, k, k * 1.7); g.add(mesh); /* 멀리서도 보이게 굵기만 1.7배 */ } }
  if (!g.children.length) {   // 3D 묶음이 없을 때(아티팩트): 색만 맞춘 낚싯대
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.007, .02, FSH_ROD_L - .3, 8).translate(0, .3 + (FSH_ROD_L - .3) / 2, 0), fshToon(r.color)));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.026, .03, .34, 10).translate(0, .17, 0), fshToon(0x4a3426)));
    const rl = YC.REELS.find((x) => x.id === YCP.reel) || YC.REELS[0];
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .045, 16).rotateZ(Math.PI / 2).translate(0, .36, .065), fshToon(rl.color)));
    for (let k = 1; k <= 4; k++) g.add(new THREE.Mesh(new THREE.TorusGeometry(.016 - k * .002, .003, 6, 12).translate(0, .3 + k * .32, .02), fshToon(0xd9d4c8)));
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function fshBobObj() {
  const g = new THREE.Group(), top = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), fshToon(0xe2402a));
  const bot = new THREE.Mesh(new THREE.SphereGeometry(.055, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), fshToon(0xfbf7ee));
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .12, 6).translate(0, .1, 0), fshToon(0xf2c94c)); g.add(top, bot, stick); return g;
}
function fshGear() {   // 낚싯대 · 찌 · 줄을 장면에 놓아요 (친구를 바꾸면 손 자리를 다시 잡아요)
  const c = WALK.c; if (!c) return;
  if (FSH.rodId !== YCP.rod || !FSH.rod) { if (FSH.rod) scene.remove(FSH.rod); FSH.rod = fshRodObj(YCP.rod); FSH.rodId = YCP.rod; scene.add(FSH.rod); }
  if (!FSH.bob) { FSH.bob = fshBobObj(); scene.add(FSH.bob); }
  if (!FSH.line) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(24 * 3), 3)); FSH.line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xf4f1e8, transparent: true, opacity: .85 })); FSH.line.frustumCulled = false; scene.add(FSH.line); }
  FSH.rod.visible = FSH.bob.visible = FSH.line.visible = true;
}
function fshHideGear() { for (const o of [FSH.rod, FSH.bob, FSH.line]) if (o) o.visible = false; }
const _fhR = new THREE.Vector3(), _fhL = new THREE.Vector3(), _fv = new THREE.Vector3(), _fu = new THREE.Vector3(0, 1, 0), _fq = new THREE.Quaternion();
function fshRodTip() { return FSH.tip || new THREE.Vector3(WALK.x, WALK.showY + 1.5, WALK.z); }
function fshPlaceRod(now) {   // 낚싯대 각도: 단계마다 (손 자리에서 세계 좌표로)
  const c = WALK.c; if (!FSH.rod || !c || !c.hand) return;
  const W = WALK, ph = FSH.phase, R = YC.REEL; let el = 52, side = .12;
  if (ph === "charge") { el = 52 + 70 * FSH.charge.p; side = .12 + .9 * FSH.wind; }
  else if (ph === "cast") { const k = clamp(1 - (FSH.end - Date.now()) / YC.CAST_MS, 0, 1); el = k < .3 ? 122 - k / .3 * 92 : 30 + (k - .3) / .7 * 16; side = .12 + .9 * FSH.wind; }
  else if (ph === "wait") el = 46 + Math.sin(now / 900) * 1.5;
  else if (ph === "bite") el = 44 - Math.abs(Math.sin(now / 90)) * 5;
  else if (ph === "reel" && R.on) { const tr = clamp(R.tension / R.g.lineMax, 0, 1.1); el = 58 + tr * 18 + (FSH.hold ? 6 : 0); side = .12 + Math.sin(now / 700) * .18 * (R.st === "run" ? 1.5 : .6); }
  else if (ph === "breach") el = 78;
  else if (ph === "catch") { el = 68; side = .95; }
  else if (ph === "miss") { el = 22; side = .3; }
  const a = W.face + side, ce = Math.cos(el * Math.PI / 180);
  _fv.set(Math.sin(a) * ce, Math.sin(el * Math.PI / 180), Math.cos(a) * ce);
  const hp = c.hand("R", _fhR), hl = c.hand("L", _fhL); hp.lerp(hl, ph === "catch" || ph === "miss" ? 0 : .5 * (1 - (FSH.wind || 0)));   // 두 손 가운데(젖힐 때 · 만세 · 놓침은 오른손으로)
  FSH.rod.quaternion.setFromUnitVectors(_fu, _fv); FSH.rod.position.copy(hp).addScaledVector(_fv, -FSH_GRIP);
  FSH.tip = FSH.rod.position.clone().addScaledVector(_fv, FSH_ROD_L);
}
function fshBobPos(now) {
  const ph = FSH.phase, b = FSH.bob; if (!b) return;
  if (ph === "cast") { const k = clamp(1 - (FSH.end - Date.now()) / YC.CAST_MS, 0, 1), s = FSH.from, e = FSH.to; b.position.lerpVectors(s, e, k); b.position.y = mix(s.y, e.y, k) + Math.sin(k * Math.PI) * (1.2 + FSH.castD * .18); return; }
  if (ph === "ready" || ph === "charge" || ph === "off") { const t = fshRodTip(); b.position.set(t.x, t.y - .55, t.z); return; }
  if (ph === "reel" && YC.REEL.on) {   // 남은 거리만큼 멀어지고, 돌진하면 옆으로 끌려가요
    const R = YC.REEL, W = WALK, fx = Math.sin(W.face), fz = Math.cos(W.face), d = 1.4 + (FSH.castD - 1.4) * clamp(R.dist / R.dist0, 0, 1.6), lat = Math.sin(now / 820) * (R.st === "run" || R.st === "charge" ? 1.6 : .55) * clamp(d / 6, .3, 1);
    let x = W.x + fx * d + fz * lat, z = W.z + fz * d - fx * lat; if (!fshWater(x, z)) { x = FSH.to.x; z = FSH.to.z; }
    b.position.x = mix(b.position.x, x, .08); b.position.z = mix(b.position.z, z, .08); b.position.y = .02 - (R.st === "dive" ? .05 : 0) + Math.sin(now / 120) * .012;
    if (R.lineOut > .05 && Math.random() < .08) fshRing(b.position, .35, .7); return;
  }
  b.position.copy(FSH.to || b.position);
  if (ph === "bite") b.position.y = .03 - (Math.sin(now / 80) > .2 ? .08 : 0);
  else b.position.y = .03 + Math.sin(now / 520) * .015;
}
function fshLine() {
  if (!FSH.line || !FSH.bob) return;
  const t = fshRodTip(), b = FSH.bob.position, arr = FSH.line.geometry.attributes.position.array, R = YC.REEL, d = t.distanceTo(b);
  const tight = FSH.phase === "reel" && R.on ? clamp(R.tension / R.g.lineMax, 0, 1) : FSH.phase === "bite" ? .7 : FSH.phase === "cast" ? .9 : .35, sag = (1 - tight) * d * .14;
  for (let i = 0; i < 24; i++) { const u = i / 23; arr[i * 3] = mix(t.x, b.x, u); arr[i * 3 + 1] = mix(t.y, b.y + .1, u) - sag * 4 * u * (1 - u); arr[i * 3 + 2] = mix(t.z, b.z, u); }
  FSH.line.geometry.attributes.position.needsUpdate = true;
  FSH.line.material.color.setHex(FSH.phase === "reel" && R.on && tight > .9 ? 0xff6a4a : 0xf4f1e8);
}
/* 물결 · 물고기 튀기 같은 잠깐 효과 */
const FSH_RING_GEO = new THREE.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2);
function fshRing(p, r = .5, dur = .9, color = 0xffffff) { const m = new THREE.Mesh(FSH_RING_GEO, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .8, depthWrite: false })); m.position.set(p.x, .04, p.z); scene.add(m); FSH.fx.push({ m, t0: performance.now(), dur: dur * 1000, up: (k) => { m.scale.setScalar(.15 + r * k); m.material.opacity = .8 * (1 - k); } }); }
function fshFxUpdate(now) {
  FSH.fx = FSH.fx.filter((e) => { const k = (now - e.t0) / e.dur; if (k >= 1) { scene.remove(e.m); if (e.m.material && e.m.isMesh && e.m.geometry !== FSH_RING_GEO && !e.keepGeo) e.m.geometry.dispose(); if (e.m.material && e.m.material.dispose && !e.keepMat) e.m.material.dispose(); if (e.done) e.done(); return false; } e.up(k); return true; });
}
function fshFishObj(f, sizeCm) {   // 3D 물고기(묶음 · 직접 만든 것) 또는 그림. 길이 1 = 몸길이
  let o = YC.fishMesh(f.id);
  if (!o) { const tex = new THREE.CanvasTexture(YC.fishArt(f).el); tex.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); s.scale.set(1, .5, 1); s.userData.sprite = true; o = new THREE.Group(); o.add(s); }
  o.scale.multiplyScalar(clamp(sizeCm / 100 * 1.3, .3, 3.4)); o.traverse((x) => { if (x.isMesh) x.castShadow = true; }); return o;
}
function fshJumpFx() {   // 싸움 중 점프 · 몸부림: 찌 자리에서 물고기가 튀어 올라요
  const R = YC.REEL; if (!R.on || !FSH.bob) return; const f = R.r.f, p = FSH.bob.position.clone(), o = fshFishObj(f, YC.baseSize(f) * (R.r.k || 1)), base = o.scale.x, h = .9 + f.tier * .12, spin = Math.random() * 6;
  scene.add(o); fshRing(p, .8, .9); fshVib(20);
  FSH.fx.push({ m: o, keepGeo: true, keepMat: true, t0: performance.now(), dur: 950, up: (k) => { o.position.set(p.x, .1 + Math.sin(k * Math.PI) * h, p.z); o.rotation.set(Math.PI / 2 - k * Math.PI, spin, 0); o.scale.setScalar(base); if (k > .9 && !o.userData.sp) { o.userData.sp = 1; fshRing(p, 1, .9); } } });
}

/* ---------- 시작 · 끝 ---------- */
function fshStart() {
  if (FSH.on || !WALK.on || BLD.inside || !fshSpotNear()) return;
  if (!FSH.loaded) { FSH.loaded = true; try { YC.loadFishModels(); } catch (e) { console.warn("낚시 3D", e); } }
  FSH.on = true; document.body.classList.add("fishing"); showAct(null); clearWalkInput();
  CAM.yaw = WALK.face + Math.PI + .38; CAM.pitch = .3; CAM.dist = MOBILE ? 6.4 : 5.6;
  fshGear(); fshSet("ready"); fshHud(); fshUiShow(true);
  if (!(YCP.stats.casts > 0)) fshSay("꾹 누르고 있으면 힘이 오르내려요. 85~97%에서 손을 떼면 「완벽한 캐스팅」이에요", 7000);
}
function fshStop(force) {
  if (!FSH.on) return;
  if (!force && (FSH.phase === "reel" || FSH.phase === "breach")) { toast("물고기와 싸우는 중이에요. 끝나면 그만할 수 있어요"); return; }
  if (YC.REEL.on) { YC.REEL.on = false; fshFightUi(false); }
  if (FSH.breach) fshBreachEnd(true);
  FSH.on = false; FSH.phase = "off"; FSH.charge = null; FSH.hold = false; document.body.classList.remove("fishing", "fsh-bite");
  fshHideGear(); fshDropFish(); fshPose(null); fshUiShow(false); fshBang(false);
}
function fshSet(ph, dur = 0) {
  FSH.phase = ph; FSH.end = Date.now() + dur; document.body.classList.toggle("fsh-bite", ph === "bite");
  FSH.pt0 = performance.now();
  if (ph === "ready") { fshDropFish(); FSH.to = null; }
  fshBtn(); fshStatus();
}

/* ---------- 던지기 · 입질 ---------- */
function fshPress(down) {
  if (!FSH.on) return; const ph = FSH.phase;
  if (ph === "reel") { fshHold(down); return; }
  if (down && ph === "ready") { FSH.charge = { t0: performance.now(), p: 0 }; fshSet("charge"); return; }
  if (!down && ph === "charge") { const pw = FSH.charge.p; fshCast(pw, true); return; }
  if (down && ph === "bite") { fshHook(); return; }
  if (down && ph === "wait") fshSay("찌를 보고 기다려요. 「!」가 뜨면 그때 눌러요", 2400);
}
function fshCast(pow, manual) {
  const S = YC.S; let b = YCP.bait;
  if (b !== "worm") { if ((YCP.baits[b] || 0) <= 0) { YCP.bait = b = "worm"; toast("미끼가 떨어져서 지렁이로 바꿨어요"); } else YCP.baits[b]--; }
  S.castBait = b; S.castPow = pow == null ? .55 + Math.random() * .3 : clamp(pow, 0, 1); S.castPerfect = !!manual && S.castPow >= .85 && S.castPow <= .97;
  YC.stat("casts"); if (S.castPerfect) { YC.stat("perfectCasts"); fshSay("완벽한 캐스팅! 입질이 빨라지고 좋은 물고기가 더 잘 와요", 3000); fshVib(25); }
  else if (manual && S.castPow < .25) fshSay("살짝 던졌어요 · 멀리 던질수록 좋은 물고기가 와요", 2600);
  FSH.charge = null; FSH.from = fshRodTip().clone(); FSH.to = fshTarget(S.castPow); FSH.castD = Math.hypot(FSH.to.x - WALK.x, FSH.to.z - WALK.z);
  fshSave(); fshSet("cast", YC.CAST_MS);
}
function fshHook() {
  const S = YC.S; S.hooked = true; fshRing(FSH.bob.position, .6, .6); fshVib(30);
  if (Math.random() < .06) { fshJunk(); return; }
  fshFightStart(YC.rollFish(S.castBait));
}
function fshMiss(msg) { fshSet("miss", YC.MISS_MS); if (msg) fshSay(msg, 2600); }
function fshJunk() {   // 어촌생활 junkCatch 그대로 (돈 · 미끼 · 경험치)
  const J = YC.JUNK, j = J[YC.weighted(J.map((x) => x.w))]; let g = 0, extra = "";
  if (Array.isArray(j.gold)) g = Math.round(j.gold[0] + Math.random() * (j.gold[1] - j.gold[0])); if (g) YCP.gold += g;
  if (j.bait) { const b = ["krill", "paste", "squid"][Math.floor(Math.random() * 3)], n = 2 + Math.floor(Math.random() * 3); YCP.baits[b] = (YCP.baits[b] || 0) + n; extra = " · " + (YC.BAITS.find((x) => x.id === b) || {}).name + " " + n + "개"; }
  YC.stat("junk_" + j.id); fshXp(j.xp); fshSave(); fshSet("catch", 1600);
  fshCard({ icon: j.ico, title: j.name + "를 건졌어요", sub: (j.notes ? j.notes[Math.floor(Math.random() * j.notes.length)] + " " : j.line ? j.line + " " : "") + (g ? "+" + YC.won(g) : "") + extra, big: j.id === "chest" });
}

/* ---------- 손맛 싸움 (어촌생활 startReel · reelFrame · fightOver · endReel) ---------- */
function fshFightStart(r) {
  const R = YC.REEL; Object.assign(R, YC.reelInit(r, null, YC.gearStats()), { sim: false, acc: 0 });
  r.manual = R.manual; R.practice = !(YCP.stats.fights > 0); if (R.practice) { R.P *= .55; R.S0 *= .6; }
  R.guard = fshLv() <= 5; R.guardT = 0; R.guards = 0; YC.stat("fights"); FSH.hold = false;
  fshSet("reel"); fshFightUi(true);
  const spk = Object.keys(R.sp || {}).map((k) => YC.SPECIAL_KO[k]).filter(Boolean);
  $("ffName").textContent = "??? · " + YC.MOTION_KO[R.type] + (spk.length ? " · " + spk.join(" ") : "");
  $("ffGuard").hidden = !R.guard; $("ffPractice").hidden = !R.practice;
  if (r.f.tier >= 3) fshSay("⚠ 대물 입질! 몸부림칠 땐 꼭 손을 떼요", 4000);
  fshDrawFight();
}
function fshHold(on) { const R = YC.REEL; if (!R.on) return; if (on && R.guardT > 0) return; FSH.hold = on; R.hold = on; }
function fshFightFrame(dt) {
  const R = YC.REEL; if (!R.on) return;
  R.acc = Math.min(.25, R.acc + dt);
  while (R.acc >= 1 / 60) {
    R.acc -= 1 / 60; R.time += 1 / 60; R.hold = FSH.hold;
    if (R.guard && R.hold && (R.tension / R.g.lineMax > .93 || R.heat > .88)) { R.hold = FSH.hold = false; R.guardT = .8; R.guards++; fshVib(30); }   // 🐣 초보 보호: 대신 손을 떼요
    if (R.guardT > 0) { R.guardT -= 1 / 60; R.hold = false; }
    const out = YC.fightStep(1 / 60, R);
    if (out) { fshDrawFight(); fshFightOver(out); return; }
  }
  if (R.heat > .85 || R.tension / R.g.lineMax > .85) fshVib(14);
  fshDrawFight();
  if (R.time > 120) fshFightOver("time");
}
const FSH_WHY = { snap: (l) => "줄이 끊겼어요! 남은 거리 " + l + "m · 장력이 빨개지면 손을 떼요", heat: (l) => "과열로 줄이 끊겼어요… 남은 거리 " + l + "m · 돌진할 땐 손을 떼서 식혀요",
  shake: () => "점프할 때 바늘이 빠졌어요 · 물고기가 뛰면 손을 떼요", twist: () => "몸을 비틀 때 감아서 줄이 꼬여 끊겼어요 · 🌀 비틀 땐 손을 떼요",
  snag: () => "바위 쪽으로 숨어서 줄이 쓸려 끊겼어요 · 🪨 잠수할 땐 감아서 끌어내요", slack: () => "역주 때 줄이 느슨해져서 바늘이 빠졌어요 · 💨 달려올 땐 꾹 감아요",
  far: (l, R) => "줄이 다 풀려서(" + R.g.far + "m) 도망갔어요 · 지쳤을 때 감아요", time: () => "너무 오래 싸워서 물고기가 빠져나갔어요" };
function fshFightOver(out) {
  const R = YC.REEL, left = Math.max(0, R.dist).toFixed(1);
  if (out === "land") { R.perfect = R.maxHeat < .5 && !R.shook; fshEndReel(true); return; }
  if (out === "snap" || out === "heat") YC.stat("snaps");
  if (FSH_LOSE[out]) YC.stat("lose_" + out);
  const card = fshLoseWill(out); fshEndReel(false, (FSH_WHY[out] || FSH_WHY.time)(left, R), card);
  if (card) setTimeout(() => fshLoseCard(out), 700);
}
function fshEndReel(ok, why, quiet) {
  const R = YC.REEL; if (!R.on) return; R.on = false; R.hold = FSH.hold = false; fshFightUi(false);
  try { YC.wearGear(); } catch (e) { /* 채비 없음 */ }
  if (!ok) { fshVib(60); fshRing(FSH.bob.position, 1, 1); fshMiss(why); return; }
  if (R.r.f.tier >= 5) { fshBreachStart(R.r, R.perfect); return; }   // 전설 이상: 수면 돌파 연출 뒤에 들어 올려요
  fshLand(R.r, R.perfect);
}
function fshSaved(ico, txt) {   // 「버팀!」: 장비 덕분에 버틴 순간 (싸움마다 종류별로 한 번)
  const box = $("fshFight"); if (!box) return; fshVib([20, 40, 60]);
  const el = document.createElement("div"); el.className = "ffSave"; el.innerHTML = `<span>${ico}</span><b>버팀!</b><small>${escHTML(txt)}</small>`; box.append(el); setTimeout(() => el.remove(), 2200);
}
function fshDrawFight() {
  const R = YC.REEL, g = R.g, tr = clamp(R.tension / g.lineMax, 0, 1.05), q = (id) => $(id);
  q("ffTen").style.width = Math.min(100, tr * 100) + "%"; q("ffTen").dataset.lv = tr > .9 ? "bad" : tr > .72 ? "mid" : "";
  q("ffHeat").style.width = (R.heat * 100) + "%"; q("ffHeat").dataset.lv = R.heat > .75 ? "bad" : R.heat > .45 ? "mid" : "";
  const setT = (id, t) => { const e = q(id); if (e.textContent !== t) e.textContent = t; };
  setT("ffTenS", tr > .9 ? "위험!" : tr > .72 ? "조심" : "안전"); setT("ffHeatS", R.heat > .75 ? "과열!" : R.heat > .45 ? "뜨거움" : "괜찮음");
  setT("ffDistT", Math.max(0, R.dist).toFixed(1) + "m" + (R.dist > g.far * .7 ? " / " + g.far + "m" : ""));
  const pr = clamp(1 - (R.dist - g.landAt) / Math.max(1, R.dist0 - g.landAt), 0, 1); q("ffProg").style.width = (pr * 100) + "%"; q("ffFish").style.left = (pr * 100) + "%";
  const fRev = R.st === "feint" && (R.feintLen - R.stT) >= R.feintLen * (1 - g.sense) * .95;
  const D = R.guardT > 0 ? ["stop", "✋", "손 떼는 중", "🐣 초보 보호가 대신 손을 뗐어요 · 다시 꾹 누르세요"]
    : R.st === "charge" ? ["go", "👆", "꾹 감기!", "💨 역주! 이쪽으로 달려와요 · 줄이 느슨해지기 전에 감아요"]
    : R.st === "spin" ? ["stop", "✋", "손 떼기!", "🌀 몸을 비틀어요 · 감으면 줄이 꼬여요"]
    : fRev ? ["stop", "✋", "속임수!", "🎭 지친 척이에요 · 곧 돌진해요"]
    : R.burst ? ["stop", "✋", "손 떼기!", "🎭 속았어요! 갑자기 돌진해요"]
    : R.heat > .75 ? ["stop", "✋", "손 떼기!", "🔥 릴이 너무 뜨거워요 · 떼면 식어요"]
    : tr > .9 ? ["stop", "✋", "손 떼기!", "🧵 줄이 끊어지기 직전이에요" + (YC.S.autoDrag ? "" : " · 드랙을 풀어요(－)")]
    : R.st === "rage" ? ["stop", "✋", "손 떼기!", "몸부림 중 · 버티지 말고 놔 주세요"]
    : R.st === "jump" ? ["stop", "✋", "손 떼기!", "점프 중엔 바늘이 빠질 수 있어요"]
    : R.st === "run" ? ["stop", "✋", "잠깐 떼기", "돌진 중 · 감으면 릴이 뜨거워져요"]
    : (R.st === "tired" || R.st === "feint") ? ["go", "👆", "꾹 눌러 감기!", "물고기가 지쳤어요 · 지금이 기회!"]
    : R.st === "dive" && R.sp && R.sp.snag ? ["go", "👆", "감아서 끌어내기", "🪨 바위 쪽으로 숨어요 · 감고 있어야 줄이 안 쓸려요"]
    : R.st === "dive" ? ["slow", "🤏", "살살 감기", "잠수하며 버티는 중 · 눌렀다 뗐다"]
    : ["slow", "🤏", "살살 감기", "천천히 끌려오는 중"];
  const box = q("ffDo"); if (box.dataset.do !== D[0]) { box.dataset.do = D[0]; $("fshBtn").dataset.do = D[0]; }
  setT("ffDoI", D[1]); setT("ffMsg", D[2]); setT("ffWhy", D[3]);
  const gs = [["🌀 줄 꼬임", R.twist], ["🪨 바위 쓸림", R.snag], ["💨 줄 느슨함", R.slack]].sort((a, b) => b[1] - a[1])[0], sp = q("ffSp"), on = gs[1] > .04;
  if (sp.hidden === on) sp.hidden = !on; if (on) { setT("ffSpL", gs[0]); q("ffSpBar").style.width = Math.min(100, gs[1] * 100) + "%"; }
  q("fshFight").classList.toggle("guarding", R.guardT > 0); q("fshFight").classList.toggle("hot", R.heat > .75 || tr > .9);
  const ds = q("ffSteps").children; for (let i = 0; i < ds.length; i++) ds[i].classList.toggle("on", i < R.drag);
  q("ffAuto").setAttribute("aria-pressed", String(!!YC.S.autoDrag)); $("fshBtn").classList.toggle("on", !!R.hold);
}
function fshDrag(d) { const R = YC.REEL, S = YC.S; if (d === "auto") S.autoDrag = !S.autoDrag; else { S.autoDrag = false; S.drag = clamp((R.on ? R.drag : S.drag) + d, 1, 5); if (R.on) R.drag = S.drag; } YCP.autoDrag = S.autoDrag; YCP.drag = S.drag; fshSave(); if (R.on) fshDrawFight(); }

/* ---------- 잡았을 때 (어촌생활 landFish) ---------- */
function fshLand(r, perfect) {
  const f = r.f, k = Math.round((r.k || 1) * (perfect ? 1.1 : 1) * 100) / 100, size = Math.round(YC.baseSize(f) * k * 10) / 10, price = YC.priceFor(f, k);
  const item = { id: fshUid(), fishId: f.id, name: f.name, tier: f.tier, size, k, price, ts: Date.now(), hooked: !!perfect };
  const d = YCP.dex[f.id] || { n: 0, best: 0 }, first = d.n === 0; d.n++; d.best = Math.max(d.best, size); d.bestK = Math.max(d.bestK || 0, k); YCP.dex[f.id] = d;
  fshXp(YC.xpFor(r, perfect, false)); YCP.caught = (YCP.caught || 0) + 1;
  YC.stat("t" + f.tier); if (k >= 2.2) YC.stat("monster"); if (fshNight()) YC.stat("nightCatch"); if (perfect) YC.stat("perfectFights"); if (r.manual) YC.stat("manualWins");
  const sv = YC.fishSell(item), isToday = f.id === YC.todayFish(); let sold = false;
  if (YCP.bag.length >= YC.BAG_MAX) { YCP.gold += sv; sold = true; } else YCP.bag.unshift(item);
  fshSave(); fshSet("catch", YC.CATCH_MS + (f.tier >= 3 ? 1200 : 0)); fshHoldFish(f, size);
  fshRing(FSH.bob.position, 1.2, 1.1); fshVib(f.tier >= 3 ? [30, 50, 90] : 40);
  fshCard({ art: fshArt(f), tier: f.tier, title: f.name, size: YC.fmtSize(size), sub: YC.sizeLabel(k) + " 개체 ×" + k.toFixed(2) + (perfect ? " · 퍼펙트!" : "") + (first ? " · 도감 신규!" : ""),
    sell: sold ? "가방이 가득 차서 바로 팔았어요 +" + YC.won(sv) : "가방에 넣었어요 · 지금 팔면 " + YC.won(sv), tag: YC.mulTag(f.id) + (isToday ? " · 팔면 1.5배!" : ""), today: isToday, big: f.tier >= 3 });
}
const fshNight = () => { const hh = HOUR === null ? kstHour() : HOUR; return hh >= 19.5 || hh < 5; };
function fshXp(n) {   // 어촌생활 gainXp: 레벨이 오르면 새로 살 수 있는 것을 알려 줘요
  n = Math.max(1, Math.round(n)); const before = fshLv(); YCP.xp = (YCP.xp || 0) + n; const after = fshLv();
  if (after > before) { const all = [...YC.BAITS, ...YC.RODS, ...YC.REELS, ...YC.LINES, ...YC.TACKLES, ...YC.TOOLS.filter((t) => t.id === "net")].filter((it) => (it.lv || 1) === after && it.id !== "merchant").map((it) => it.name);
    setTimeout(() => fshCard({ icon: "🎣", title: "낚시 Lv." + after + " 달성!", sub: all.length ? "낚시 상점에서 새로 살 수 있어요: " + all.join(", ") : "더 큰 물고기에 도전해 보세요", big: true }), 2400); }
}
function fshHoldFish(f, sizeCm) {   // 머리 위로 번쩍
  fshDropFish(); const o = fshFishObj(f, sizeCm); o.userData.len = clamp(sizeCm / 100 * 1.3, .3, 3.4); FSH.holdFish = o; scene.add(o);
}
function fshDropFish() { if (FSH.holdFish) { scene.remove(FSH.holdFish); FSH.holdFish = null; } }
function fshPlaceHeld(now) {
  const o = FSH.holdFish; if (!o || !WALK.c) return; const W = WALK, h = WALK.c.height || 1, L = o.userData.len;
  o.position.set(W.x + Math.sin(W.face) * .25, W.showY + h + .2 + L * .12 + Math.sin(now / 180) * .03, W.z + Math.cos(W.face) * .25);
  o.rotation.set(0, W.face + Math.PI / 2, Math.sin(now / 160) * .15); if (o.children[0] && o.children[0].userData.sprite) o.rotation.set(0, 0, 0);
}

/* ---------- 수면 돌파 (전설 이상 · 어촌생활 v1.83) ---------- */
const FSH_RUMBLE = [0, 0, 0, 2.3, 2.5, 2.8, 3.0, 3.3, 3.6, 4.0], FSH_AIR = 1.7;
function fshBreachStart(r, perfect) {
  FSH.phase = "breach"; FSH.pt0 = performance.now(); const f = r.f, sizeCm = YC.baseSize(f) * (r.k || 1), o = fshFishObj(f, sizeCm); o.visible = false; scene.add(o);
  FSH.breach = { r, perfect, o, len: clamp(sizeCm / 100 * 1.3, .3, 3.4), t0: performance.now(), rumble: FSH_RUMBLE[f.tier] || 2.5, p: FSH.bob.position.clone(), lastRing: 0, flashed: false };
  $("fshSkip").hidden = false; document.body.classList.add("fsh-breach"); fshSay("⚠ 물 밑에서 뭔가 거대한 것이 올라와요…", 2600);
}
function fshBreachFrame(now) {
  const B = FSH.breach; if (!B) return; const t = (now - B.t0) / 1000, W = WALK, p = B.p;
  if (t < B.rumble) {   // 우르릉: 물결 · 흔들림이 점점 커져요
    const k = t / B.rumble; if (now - B.lastRing > 330 - k * 180) { B.lastRing = now; fshRing(p, .8 + k * 2.4, 1.2, k > .7 ? 0xfff2c0 : 0xffffff); fshVib(12 + k * 20); }
    const s = .03 + k * .12; camera.position.x += (Math.random() - .5) * s; camera.position.y += (Math.random() - .5) * s;
    FSH.bob.position.y = .03 - k * .1 + Math.sin(now / 50) * .03 * k; return;
  }
  if (!B.flashed) { B.flashed = true; const fl = $("fshFlash"); fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); fshRing(p, 3.4, 1.4, 0xfff2c0); fshRing(p, 2.2, 1, 0xffffff); fshVib([60, 40, 120]); B.o.visible = true; FSH.bob.visible = false; }
  const u = (t - B.rumble) / FSH_AIR; if (u >= 1) { fshBreachEnd(false); return; }
  const e = u < .5 ? .5 - .5 * Math.pow(1 - 2 * u, 1.6) : .5 + .5 * Math.pow(2 * u - 1, 1.6);   // 꼭대기에서 느려져요
  const hx = W.x + Math.sin(W.face) * .25, hz = W.z + Math.cos(W.face) * .25, top = 3 + B.len * 1.2;
  B.o.position.set(mix(p.x, hx, e), mix(.1, W.showY + 1.6, e) + Math.sin(e * Math.PI) * top, mix(p.z, hz, e));
  B.o.rotation.set(Math.PI / 2 - e * Math.PI * 1.1, W.face + Math.PI / 2, Math.sin(e * 9) * .3);
  const mid = B.o.position.clone().lerp(new THREE.Vector3(W.x, W.showY + 1.2, W.z), .35); camera.lookAt(mid);
}
function fshBreachEnd(cancel) {
  const B = FSH.breach; if (!B) return; FSH.breach = null; scene.remove(B.o); $("fshSkip").hidden = true; document.body.classList.remove("fsh-breach"); if (FSH.bob) FSH.bob.visible = true;
  if (!cancel) fshLand(B.r, B.perfect);
}

/* ---------- 놓친 이유 카드 (어촌생활 loseCard · Lv.15까지 · 이유마다 처음 3번) ---------- */
const FSH_LOSE = {
  snap: ["🧵", "줄이 끊겼어요", ["줄이 너무 팽팽해져서(빨간 선을 넘어서) 끊어졌어요. 물고기가 세게 당기는데 계속 감고 있으면 이렇게 돼요.", "다음엔 「🧵 줄 팽팽함」 막대가 노랗게 되면 손을 떼세요. 가운데가 빨간 「✋ 손 떼기」면 무조건 떼요.", "장비로도 해결돼요. 낚싯줄이나 낚싯대를 바꾸면 끊어지기 전까지 더 버텨요. 가장 싸고 효과 좋은 건 「카본 줄」이에요."]],
  heat: ["🔥", "릴이 과열돼서 끊겼어요", ["물고기가 줄을 끌고 나가는 동안 계속 감으면 릴이 뜨거워져요. 「🔥 릴 열」이 가득 찬 채 1초쯤 지나면 줄이 끊겨요.", "다음엔 물고기가 돌진할 때(가운데 빨간 「✋」) 손을 떼서 식혀요. 손을 떼면 열이 빨리 내려가요.", "릴을 바꾸면 열이 덜 오르고 빨리 식어요. 「트랩 찌」 채비도 열을 20% 줄여 줘요."]],
  shake: ["🪝", "바늘이 빠졌어요", ["물고기가 물 위로 뛰어오를 때 감고 있으면 바늘이 빠질 수 있어요.", "「점프!」가 뜨면 손을 떼요. 「미늘 바늘」 채비(Lv.5)를 달면 점프 때 감아도 절대 안 빠져요."]],
  far: ["🐟", "너무 멀리 도망갔어요", ["계속 손을 떼고만 있으면 물고기가 멀리 가 버려요. 물고기가 지쳤을 때(초록 「👆 꾹 감기」) 힘껏 감아야 해요.", "「코르크 찌」는 물고기 체력을 15% 줄여 줘서 싸움이 짧아져요. 「뜰채」가 있으면 3m 앞에서 바로 건져요."]],
  twist: ["🌀", "줄이 꼬여서 끊겼어요", ["어떤 물고기는 몸을 빙글빙글 비틀어요(「🌀 비틀기」). 그때 감고 있으면 「🌀 줄 꼬임」 막대가 차고, 가득 차면 줄이 끊겨요.", "비틀 땐 손을 떼요. 「회전 도래」 채비와 꼬임 방지가 좋은 낚싯대(이리듐 · 흑요석 · 용궁 · 신화)가 꼬임을 줄여 줘요."]],
  snag: ["🪨", "바위에 줄이 쓸렸어요", ["가라앉는 물고기는 잠수하면서 바위 틈으로 숨어요(「🪨 바위 숨기」). 그때 손을 떼고 있으면 「🪨 바위 쓸림」 막대가 차서 줄이 끊겨요.", "잠수할 땐 감아서 끌어내요. 「납 찌」와 들어 올리는 힘이 좋은 낚싯대(갯바위 · 선상 · 티타늄 지깅대 · 심해)가 도와줘요."]],
  slack: ["💨", "줄이 느슨해져서 빠졌어요", ["빠른 물고기는 갑자기 이쪽으로 달려와요(「💨 역주」). 줄이 느슨해지면 「💨 줄 느슨함」 막대가 차고, 가득 차면 바늘이 빠져요.", "달려올 땐 꾹 감아서 줄을 팽팽하게 해요. 「미늘 바늘」 · 「대물 서클훅」과 감도가 좋은 낚싯대(루어대 · 카본 · 원투 · 용궁)가 도와줘요."]],
};
const fshLoseWill = (out) => !!FSH_LOSE[out] && (fshLv() <= 15 || ["twist", "snag", "slack"].includes(out)) && (YCP.stats["lose_" + out] || 0) <= 3;
function fshLoseCard(out) {
  const C = FSH_LOSE[out], el = $("fshLose"); if (!C) return;
  el.innerHTML = `<div class="flBox"><span class="flIco">${C[0]}</span><h3>${C[1]}</h3>${C[2].map((t, i) => `<p><b>${i + 1}</b>${escHTML(t)}</p>`).join("")}<p class="flShop">장비는 본섬 상점가 <b>낚시 상점</b>에서 바꿀 수 있어요.</p><button type="button">알겠어요</button></div>`;
  el.hidden = false; el.querySelector("button").onclick = () => { el.hidden = true; }; el.querySelector("button").focus({ preventScroll: true });
}

/* ---------- 화면 ---------- */
function fshDom() {
  if (FSH.ui) return; FSH.ui = true; const app = $("app"), add = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); const e = t.content.firstChild; app.appendChild(e); return e; };
  add(`<button id="fshHud" type="button" aria-label="낚시 가방 · 도감 열기"><span class="fhMoney"></span><span class="fhLv"><b></b><i><s></s></i></span><span class="fhBag"></span></button>`);
  add(`<div id="fshUI" hidden><p id="fshSay" aria-live="polite"></p>
    <div class="fuRow"><button type="button" id="fshBait" title="미끼 바꾸기"></button><button type="button" id="fshBookBtn">가방 · 도감</button><button type="button" id="fshQuit">그만하기 <kbd>Esc</kbd></button></div>
    <button type="button" id="fshBtn" aria-label="낚시 단추 (스페이스)"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="fbTrack" cx="50" cy="50" r="45"/><path class="fbSweet" d=""/><circle class="fbRing" cx="50" cy="50" r="45" pathLength="100"/></svg><span id="fshBtnT"></span><kbd>Space</kbd></button></div>`);
  add(`<div id="fshFight" hidden><div class="ffHead"><b id="ffName"></b><span id="ffPractice" hidden>🐣 첫 싸움은 연습이에요 · 물고기가 약해요</span><span id="ffGuard" hidden>🐣 초보 보호 (Lv.5까지)</span></div>
    <div id="ffDo" data-do="slow"><i id="ffDoI"></i><div><b id="ffMsg"></b><small id="ffWhy"></small></div></div>
    <div class="ffBar"><label>🧵 줄 팽팽함 <em id="ffTenS"></em></label><div class="ffTrack"><i id="ffTen"></i><span class="ffLine" title="끊어지는 선"></span></div></div>
    <div class="ffBar"><label>🔥 릴 열 <em id="ffHeatS"></em></label><div class="ffTrack"><i id="ffHeat"></i></div></div>
    <div class="ffBar sp" id="ffSp" hidden><label id="ffSpL"></label><div class="ffTrack"><i id="ffSpBar"></i></div></div>
    <div class="ffDist"><span>🎣</span><div class="ffTrack prog"><i id="ffProg"></i><b id="ffFish">🐟</b></div><em id="ffDistT"></em></div>
    <div class="ffDrag"><span>드랙</span><button type="button" id="ffMinus" aria-label="드랙 풀기">－</button><span id="ffSteps"><i></i><i></i><i></i><i></i><i></i></span><button type="button" id="ffPlus" aria-label="드랙 조이기">＋</button><button type="button" id="ffAuto" aria-pressed="true">자동</button></div></div>`);
  add(`<div id="fshCard" hidden></div>`); add(`<div id="fshBang" hidden>!</div>`); add(`<div id="fshFlash" aria-hidden="true"><b>파앙!</b></div>`);
  add(`<button id="fshSkip" type="button" hidden>건너뛰기 ›</button>`); add(`<div id="fshLose" hidden role="dialog" aria-label="놓친 이유"></div>`);
  add(`<aside id="fshBook" hidden><div class="fbHead"><div class="fbTabs" role="tablist"></div><button type="button" class="fbX" aria-label="닫기">×</button></div><div class="fbBody"></div></aside>`);
  const btn = $("fshBtn");
  btn.addEventListener("pointerdown", (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); fshPress(true); });
  const up = (e) => { if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId); fshPress(false); };
  btn.addEventListener("pointerup", up); btn.addEventListener("pointercancel", up); btn.addEventListener("contextmenu", (e) => e.preventDefault());
  $("fshQuit").onclick = () => fshStop(false); $("fshBookBtn").onclick = () => fshBook("bag"); $("fshHud").onclick = () => fshBook("bag");
  $("fshBait").onclick = () => { const own = YC.BAITS.filter((b) => b.id === "worm" || (YCP.baits[b.id] || 0) > 0), i = own.findIndex((b) => b.id === YCP.bait); YCP.bait = own[(i + 1) % own.length].id; fshSave(); fshStatus(); };
  $("ffMinus").onclick = () => fshDrag(-1); $("ffPlus").onclick = () => fshDrag(1); $("ffAuto").onclick = () => fshDrag("auto");
  $("fshSkip").onclick = () => { const B = FSH.breach; if (B) { B.t0 = performance.now() - (B.rumble + FSH_AIR) * 1000; B.flashed = true; } };
  $("fshBook").querySelector(".fbX").onclick = () => fshBook(null);
  addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (e.key === "Escape" && !$("fshLose").hidden) { $("fshLose").hidden = true; return; }
    if (e.key === "Escape" && !$("fshBook").hidden) { fshBook(null); return; }
    if (!FSH.on) return;
    if (e.code === "Space") { e.preventDefault(); if (!e.repeat) fshPress(true); }
    else if (e.key === "Escape") fshStop(false);
    else if (YC.REEL.on && (e.key === "-" || e.code === "Minus")) fshDrag(-1);
    else if (YC.REEL.on && (e.key === "=" || e.key === "+" || e.code === "Equal")) fshDrag(1);
  });
  addEventListener("keyup", (e) => { if (FSH.on && e.code === "Space") fshPress(false); });
  addEventListener("blur", () => { if (FSH.on) fshPress(false); });
  fshHud();
}
function fshUiShow(on) { fshDom(); $("fshUI").hidden = !on; if (!on) { $("fshFight").hidden = true; fshBook(null); } fshStatus(); fshBtn(); }
function fshFightUi(on) { $("fshFight").hidden = !on; document.body.classList.toggle("fsh-fight", on); }
function fshHud() {
  if (!FSH.ui) return; const lv = fshLv(), a = YC.xpNeed(lv), b = YC.xpNeed(lv + 1), h = $("fshHud");
  h.querySelector(".fhMoney").textContent = YC.won(YCP.gold); h.querySelector(".fhLv b").textContent = "낚시 Lv." + lv;
  h.querySelector(".fhLv s").style.width = (lv >= YC.LV_MAX ? 100 : clamp((YCP.xp - a) / Math.max(1, b - a), 0, 1) * 100) + "%";
  h.querySelector(".fhBag").textContent = "가방 " + YCP.bag.length + "/" + YC.BAG_MAX;
  if (!$("fshBook").hidden) fshBookDraw();
}
function fshSay(t, ms = 2600) { const el = $("fshSay"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(fshSay.h); fshSay.h = setTimeout(() => { el.classList.remove("on"); fshStatus(); }, ms); }
function fshStatus() {
  if (!FSH.ui) return; const b = YC.BAITS.find((x) => x.id === YCP.bait) || YC.BAITS[0];
  $("fshBait").innerHTML = `미끼 <b>${b.name}</b> ${b.id === "worm" ? "∞" : "×" + (YCP.baits[b.id] || 0)}`;
  const el = $("fshSay"); if (el.classList.contains("on")) return;
  const S = YC.S, t = { ready: "꾹 눌러 힘을 모았다가 떼면 던져요", charge: "85~97%에서 떼면 완벽한 캐스팅!", cast: "휘익—", wait: "찌를 보며 기다려요 · 입질까지 " + (S.speed === "test" ? "7~18초" : "25~60초"), bite: "입질! 지금 눌러요!", catch: "", miss: "", reel: "", breach: "" }[FSH.phase];
  el.textContent = t || ""; el.classList.toggle("quiet", !t);
}
function fshBtn() {
  if (!FSH.ui) return; const b = $("fshBtn"), ph = FSH.phase, p = FSH.charge ? FSH.charge.p : 0, sweet = ph === "charge" && p >= .85 && p <= .97;
  const txt = ph === "ready" ? "꾹 눌러<br>던지기" : ph === "charge" ? (sweet ? "지금!" : Math.round(p * 100) + "%") : ph === "cast" || ph === "wait" ? "기다리는<br>중" : ph === "bite" ? "챔질!" : ph === "reel" ? "꾹 눌러<br>감기" : "…";
  if (b.dataset.t !== txt) { b.dataset.t = txt; $("fshBtnT").innerHTML = txt; }
  b.dataset.ph = ph; b.classList.toggle("sweet", sweet); b.style.setProperty("--p", (ph === "charge" ? p * 100 : 0).toFixed(1));
  if (!b.dataset.sw) { b.dataset.sw = 1; const arc = (a0, a1) => { const P = (a) => [50 + 45 * Math.sin(a * 2 * Math.PI), 50 - 45 * Math.cos(a * 2 * Math.PI)].map((v) => v.toFixed(2)).join(" "); return `M${P(a0)} A45 45 0 0 1 ${P(a1)}`; }; b.querySelector(".fbSweet").setAttribute("d", arc(.85, .97)); }
}
function fshBang(show) {
  const el = $("fshBang"); if (!el) return; const on = show !== false && FSH.phase === "bite" && FSH.bob;
  if (!on) { if (!el.hidden) el.hidden = true; return; }
  const p = FSH.bob.position.clone(); p.y += .55; p.project(camera); el.hidden = false; el.style.transform = `translate(-50%,-100%) translate(${((p.x + 1) / 2 * innerWidth) | 0}px,${((1 - p.y) / 2 * innerHeight) | 0}px)`;
}
function fshCard(c) {   // 잡은 것 · 레벨 · 잡동사니 알림 카드 (화면 위 가운데)
  const el = $("fshCard"); fshDom();
  el.innerHTML = `${c.art ? `<img src="${c.art}" alt="">` : `<span class="fcIco">${c.icon || "🎣"}</span>`}<div><div class="fcT">${c.tier != null ? fshTier(c.tier) : ""}<b>${escHTML(c.title)}</b>${c.size ? `<span class="fcSize">${c.size}</span>` : ""}</div>
    ${c.sub ? `<p>${escHTML(c.sub)}</p>` : ""}${c.sell ? `<p class="fcSell">${escHTML(c.sell)}</p>` : ""}${c.tag ? `<p class="fcTag${c.today ? " today" : ""}">${escHTML(c.tag)}</p>` : ""}</div>`;
  el.className = c.big ? "big" : ""; if (c.tier != null) el.style.setProperty("--tc", `var(--t${c.tier})`); el.hidden = false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
  clearTimeout(fshCard.h); fshCard.h = setTimeout(() => { el.hidden = true; }, c.big ? 5600 : 4600);
}

/* ---------- 가방 · 도감 · 장비 (걷는 중에도 · 상점에서도 같은 그림) ---------- */
const FSH_TABS = [["bag", "가방"], ["dex", "도감"], ["gear", "장비"]];
function fshBook(tab) { fshDom(); const el = $("fshBook"); if (!tab) { el.hidden = true; return; } FSH.bookTab = tab; el.hidden = false; fshBookDraw(); }
function fshBookDraw() {
  const el = $("fshBook"), tab = FSH.bookTab || "bag";
  el.querySelector(".fbTabs").innerHTML = FSH_TABS.map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-tab="${k}">${n}</button>`).join("");
  el.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { FSH.bookTab = b.dataset.tab; fshBookDraw(); }; });
  const body = el.querySelector(".fbBody"); body.innerHTML = "";
  body.appendChild(tab === "bag" ? fshBagView(false) : tab === "dex" ? fshDexView() : fshGearView(false));
}
function fshEl(html) { const d = document.createElement("div"); d.innerHTML = html; return d; }
function fshBagView(canSell, onChange) {
  const tf = YC.BUILTIN.find((f) => f.id === YC.todayFish()), total = YCP.bag.reduce((a, it) => a + YC.fishSell(it), 0);
  const d = fshEl(`<div class="fsToday"><img src="${tf ? fshArt(tf) : ""}" alt=""><span>오늘의 생선 <b>${tf ? tf.name : ""}</b> · 팔면 ×${YC.TODAY_FISH_MUL}</span></div>
    <div class="fsSum"><span>${YCP.bag.length}/${YC.BAG_MAX}마리 · 지금 팔면 <b>${YC.won(total)}</b></span>${canSell && YCP.bag.length ? `<button type="button" class="fsAll">모두 팔기</button>` : ""}</div>
    ${YCP.bag.length ? `<ul class="fsList">${YCP.bag.map((it, i) => { const f = YC.BUILTIN.find((x) => x.id === it.fishId); return `<li style="--tc:var(--t${it.tier})"><img src="${f ? fshArt(f) : ""}" alt=""><div><b>${escHTML(it.name)}</b> ${fshTier(it.tier)}<small>${YC.fmtSize(it.size)} · ${YC.sizeLabel(it.k)} ×${(+it.k).toFixed(2)} · ${escHTML(YC.mulTag(it.fishId))}</small></div><span class="fsPrice">${YC.won(YC.fishSell(it))}</span>${canSell ? `<button type="button" data-sell="${i}">팔기</button>` : ""}</li>`; }).join("")}</ul>`
    : `<p class="fsEmpty">가방이 비었어요. 바다를 보고 서서 「낚시하기」를 눌러 봐요.</p>`}
    ${canSell ? "" : `<p class="fsNote">물고기는 본섬 상점가 <b>낚시 상점</b>에서 팔아요. 값은 날마다(한국 시각 자정) 바뀌어요.</p>`}`);
  const sell = (idx) => { const list = idx == null ? YCP.bag.slice() : [YCP.bag[idx]]; let sum = 0; for (const it of list) sum += YC.fishSell(it); YCP.bag = idx == null ? [] : YCP.bag.filter((_, i) => i !== idx); YCP.gold += sum; YC.stat("sold", list.length); fshSave(); toast(`${list.length === 1 ? list[0].name : list.length + "마리"}를 팔았어요 +${YC.won(sum)}`); if (onChange) onChange(); };
  d.querySelectorAll("[data-sell]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); sell(+b.dataset.sell); }; });
  const all = d.querySelector(".fsAll"); if (all) all.onclick = (e) => { e.stopPropagation(); sell(null); };
  return d;
}
function fshDexView() {
  let tier = FSH.dexTier ?? -1, sel = FSH.dexSel || null; const own = Object.keys(YCP.dex).length, d = document.createElement("div");
  const draw = () => {
    const list = YC.BUILTIN.filter((f) => tier < 0 || f.tier === tier), f = sel && YC.BUILTIN.find((x) => x.id === sel), dx = f && YCP.dex[f.id];
    d.innerHTML = `<div class="fdTop"><b>${own}</b> / ${YC.BUILTIN.length}종</div><div class="fdTiers"><button type="button" data-t="-1" aria-pressed="${tier < 0}">모두</button>${YC.TIERS.map((t, i) => `<button type="button" data-t="${i}" aria-pressed="${tier === i}" style="--tc:var(--t${i})">${t.name}</button>`).join("")}</div>
      ${f ? `<div class="fdSel" style="--tc:var(--t${f.tier})">${dx ? `<img src="${fshArt(f)}" alt="">` : `<div class="fdQ">?</div>`}<div><b>${dx ? escHTML(f.name) : "???"}</b> ${fshTier(f.tier)}<p>${dx ? escHTML(f.desc || "") : "아직 못 잡았어요."}</p><small>${f.where ? YC.WHERE_KO[f.where] + " · " : ""}${dx ? `잡은 수 ${dx.n}마리 · 가장 큰 것 ${YC.fmtSize(dx.best)}` : `보통 ${YC.fmtSize(YC.baseSize(f))}쯤`}</small></div></div>` : ""}
      <div class="fdGrid">${list.map((x) => { const got = YCP.dex[x.id]; return `<button type="button" data-f="${x.id}" class="${got ? "got" : ""}${sel === x.id ? " sel" : ""}" style="--tc:var(--t${x.tier})">${got ? `<img src="${fshArt(x)}" alt="">` : `<span>?</span>`}<small>${got ? escHTML(x.name) : "???"}</small></button>`; }).join("")}</div>`;
    d.querySelectorAll("[data-t]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); tier = FSH.dexTier = +b.dataset.t; draw(); }; });
    d.querySelectorAll("[data-f]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); sel = FSH.dexSel = b.dataset.f; draw(); }; });
  };
  draw(); return d;
}
/* 장비: shop이면 상점 진열대(사기 · 강화), 아니면 가진 것 중에서 바꾸기 */
const FSH_CATS = [["rod", "낚싯대"], ["reel", "릴"], ["line", "줄"], ["bait", "미끼"], ["tackle", "채비"], ["tool", "도구"]];
function fshGearList(cat) { return cat === "rod" ? YC.RODS.filter((r) => r.id !== "merchant") : cat === "reel" ? YC.REELS : cat === "line" ? YC.LINES : cat === "bait" ? YC.BAITS : cat === "tackle" ? YC.TACKLES : YC.TOOLS.filter((t) => t.id === "net"); }
function fshOwns(cat, it) { return cat === "rod" ? YCP.rods.includes(it.id) : cat === "reel" ? YCP.reels.includes(it.id) : cat === "line" ? YCP.lines.includes(it.id) : cat === "bait" ? it.id === "worm" || (YCP.baits[it.id] || 0) > 0 : cat === "tackle" ? YCP.gear.some((g) => g.id === it.id) : !!YCP.tools[it.id]; }
function fshUsing(cat, it) { return cat === "rod" ? YCP.rod === it.id : cat === "reel" ? YCP.reel === it.id : cat === "line" ? YCP.line === it.id : cat === "bait" ? YCP.bait === it.id : cat === "tackle" ? YC.equipped().some((g) => g.id === it.id) : !!YCP.tools[it.id]; }
function fshStatLine(cat, it) {
  if (cat === "rod") return `버티는 힘 ×${it.tens.toFixed(2)} · 채비 ${it.slots}칸 · ${YC.rodPerkText(it)}`;
  if (cat === "reel") return `열 ×${it.heat} · 식힘 ${it.cool} · 감기 ${it.speed} · 줄 ${it.len || 60}m`;
  if (cat === "line") return it.add ? `버티는 힘 +${Math.round(it.add * 100)}%` : "기본";
  if (cat === "bait") { const p = it.p, s = p.reduce((a, b) => a + b, 0); return YC.TIERS.map((t, i) => p[i] ? `${t.name} ${(p[i] / s * 100).toFixed(p[i] / s < .01 ? 1 : 0)}%` : "").filter(Boolean).slice(0, 6).join(" · ") + (YC.APEX_CHANCE[it.id] ? ` · 태초 ${(YC.APEX_CHANCE[it.id] * 100).toFixed(1)}%` : ""); }
  if (cat === "tackle") { const mine = YCP.gear.filter((g) => g.id === it.id); return `${YC.TACKLE_USES}번 쓰면 닳아요${mine.length ? ` · 가진 것 ${mine.length}개(남은 ${mine.map((g) => g.left).join(" · ")}번)` : ""}`; }
  return "";
}
function fshGearView(shop, onChange) {
  let cat = FSH.gearCat || "rod", sel = null; const d = document.createElement("div"), lv = () => fshLv();
  const act = (it, how) => {
    if (how === "buy" || how === "buy10") { const n = how === "buy10" ? 10 : 1, cost = it.price * n; if (YCP.gold < cost) { toast("돈이 모자라요 (" + YC.won(cost) + ")"); return; }
      YCP.gold -= cost;
      if (cat === "rod") { YCP.rods.push(it.id); YCP.rod = it.id; } else if (cat === "reel") { YCP.reels.push(it.id); YCP.reel = it.id; } else if (cat === "line") { YCP.lines.push(it.id); YCP.line = it.id; }
      else if (cat === "bait") { YCP.baits[it.id] = (YCP.baits[it.id] || 0) + n; YCP.bait = it.id; } else if (cat === "tackle") { const g = { uid: fshUid(), id: it.id, left: YC.TACKLE_USES }; YCP.gear.push(g); if (YCP.equip.length < YC.curRod().slots && !YC.hasTackle(it.id)) YCP.equip.push(g.uid); }
      else YCP.tools[it.id] = true;
      YC.stat("buys"); toast(`${it.name}${n > 1 ? " " + n + "개" : ""}를 샀어요 −${YC.won(cost)}`); }
    else if (how === "use") { if (cat === "rod") YCP.rod = it.id; else if (cat === "reel") YCP.reel = it.id; else if (cat === "line") YCP.line = it.id; else if (cat === "bait") YCP.bait = it.id;
      else if (cat === "tackle") { const g = YCP.gear.filter((x) => x.id === it.id).sort((a, b) => a.left - b.left)[0], slots = YC.curRod().slots; if (!slots) { toast("이 낚싯대는 채비를 달 수 없어요"); return; } if (YCP.equip.length >= slots) YCP.equip.shift(); YCP.equip.push(g.uid); } }
    else if (how === "off") YCP.equip = YCP.equip.filter((u) => (YCP.gear.find((g) => g.uid === u) || {}).id !== it.id);
    else if (how === "up") { const n = YC.rodUpLv(it.id), cost = YC.rodUpCost(it, n); if (YCP.gold < cost) { toast("돈이 모자라요 (" + YC.won(cost) + ")"); return; } YCP.gold -= cost; YCP.rodUp[it.id] = n + 1; toast(`${it.name} 강화 +${n + 1} · 버티는 힘 +${3 * (n + 1)}%`); }
    YCP.equip = YCP.equip.filter((u) => YCP.gear.some((g) => g.uid === u)); fshSave(); draw(); if (onChange) onChange();
  };
  const draw = () => {
    const list = fshGearList(cat).filter((it) => shop || fshOwns(cat, it)), L = lv();
    d.innerHTML = `<div class="fgCats">${FSH_CATS.map(([k, n]) => `<button type="button" data-c="${k}" aria-pressed="${k === cat}">${n}</button>`).join("")}</div>
      ${cat === "tackle" ? `<p class="fsNote">지금 낚싯대(${YC.curRod().name})는 채비 <b>${YC.curRod().slots}칸</b> · 단 것: ${YC.equipped().map((g) => (YC.TACKLES.find((t) => t.id === g.id) || {}).name).join(", ") || "없음"}</p>` : ""}
      <ul class="fgList">${list.map((it, i) => { const owns = fshOwns(cat, it), using = fshUsing(cat, it), lock = (it.lv || 1) > L, up = cat === "rod" && owns ? YC.rodUpLv(it.id) : 0;
        const btns = [];
        if (shop && !lock && (!owns || cat === "bait" || cat === "tackle") && it.price > 0) { btns.push(`<button type="button" data-a="buy" data-i="${i}" ${YCP.gold < it.price ? "disabled" : ""}>사기 ${YC.won(it.price)}</button>`); if (cat === "bait") btns.push(`<button type="button" data-a="buy10" data-i="${i}" class="ghost" ${YCP.gold < it.price * 10 ? "disabled" : ""}>10개</button>`); }
        if (owns && !using && cat !== "tool") btns.push(`<button type="button" data-a="use" data-i="${i}" class="ghost">${cat === "tackle" ? "달기" : "쓰기"}</button>`);
        if (using && cat === "tackle") btns.push(`<button type="button" data-a="off" data-i="${i}" class="ghost">떼기</button>`);
        if (shop && cat === "rod" && owns && it.price > 0 && up < YC.ROD_UP_MAX) btns.push(`<button type="button" data-a="up" data-i="${i}" class="ghost" ${YCP.gold < YC.rodUpCost(it, up) ? "disabled" : ""}>강화 +${up + 1} · ${YC.won(YC.rodUpCost(it, up))}</button>`);
        return `<li class="${using ? "using" : ""}${lock ? " lock" : ""}${sel === i ? " sel" : ""}" data-row="${i}"><div class="fgName"><b>${escHTML(it.name)}${up ? ` +${up}` : ""}</b>${using ? `<i class="fgOn">쓰는 중</i>` : ""}${lock ? `<i class="fgLock">Lv.${it.lv}부터</i>` : ""}${cat === "bait" && it.id !== "worm" ? `<i class="fgCnt">×${YCP.baits[it.id] || 0}</i>` : ""}</div>
          <p>${escHTML(it.desc || it.note || "")}</p><small>${escHTML(fshStatLine(cat, it))}</small>${btns.length ? `<div class="fgBtns">${btns.join("")}</div>` : ""}${sel === i ? `<div class="fgRates" data-rates>예상 성공률 계산 중…</div>` : ""}</li>`; }).join("") || `<li class="fsEmpty">아직 없어요. 낚시 상점에서 사요.</li>`}</ul>
      ${shop ? `<p class="fsNote">줄을 누르면 「지금 장비 → 이걸로 바꾸면」 등급별 예상 성공률을 봐요(사람처럼 0.3초 늦게 반응하는 시뮬레이션).</p>` : `<div class="fgSpeed"><span>입질 기다림</span><button type="button" data-speed="test" aria-pressed="${YC.S.speed === "test"}">빠르게 7~18초</button><button type="button" data-speed="real" aria-pressed="${YC.S.speed !== "test"}">느긋하게 25~60초</button></div>`}`;
    d.querySelectorAll("[data-c]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); cat = FSH.gearCat = b.dataset.c; sel = null; draw(); }; });
    d.querySelectorAll("[data-a]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); act(list[+b.dataset.i], b.dataset.a); }; });
    d.querySelectorAll("[data-speed]").forEach((b) => { b.onclick = (e) => { e.stopPropagation(); YC.S.speed = YCP.speed = b.dataset.speed; if (FSH.phase === "wait") FSH.end = Date.now() + YC.waitMs(); fshSave(); draw(); fshStatus(); }; });
    if (shop && ["rod", "reel", "line", "tackle"].includes(cat)) d.querySelectorAll("[data-row]").forEach((li) => { li.onclick = () => { sel = sel === +li.dataset.row ? null : +li.dataset.row; draw(); }; });
    const box = d.querySelector("[data-rates]"); if (box && sel != null) fshRates(cat, list[sel], box);
  };
  draw(); return d;
}
function fshRates(cat, it, box) {   // 어촌생활 simRates: 지금 장비 vs 이걸로 바꾸면 (등급별)
  const cur = { rod: YCP.rod, reel: YCP.reel, line: YCP.line, tackles: YC.equipped().map((g) => g.id) }, ov = { ...cur };
  if (cat === "tackle") { const slots = YC.curRod().slots; ov.tackles = slots ? [...cur.tackles.filter((t) => t !== it.id), it.id].slice(-slots) : []; } else ov[cat] = it.id;
  YC.simRates(cur, (a) => YC.simRates(ov, (b) => { if (!box.isConnected) return;
    const top = Math.max(3, ...YC.TIERS.map((_, t) => (a[t] > .02 || b[t] > .02 ? t : 0)));   /* 어촌생활도 일반 · 고급은 계산하지 않아요(거의 100%) */
    box.innerHTML = `<b>예상 성공률</b> <small>지금 → 이걸로 · 일반 · 고급은 거의 다 잡혀요</small>` + YC.TIERS.map((t, i) => [t, i]).slice(2, Math.min(10, top + 2)).map(([t, i]) => `<div class="frRow" style="--tc:var(--t${i})"><span>${t.name}</span><i><s style="width:${a[i] * 100}%"></s></i><i class="nw"><s style="width:${b[i] * 100}%"></s></i><em class="${b[i] > a[i] + .02 ? "up" : b[i] < a[i] - .02 ? "dn" : ""}">${Math.round(a[i] * 100)}→${Math.round(b[i] * 100)}%</em></div>`).join(""); }));
}

/* ---------- 낚시 상점(88f)에서 쓰는 1인칭 종이 ---------- */
function fshShopPaper(I, focus, cat) {
  if (cat) FSH.gearCat = cat;
  ixPaper(I, { focus, dist: 1.6, pitch: 1.15, wide: true, onClose: fshHud, build: (sheet, P) => {
    const head = P.title("낚시 상점 진열대", ""), sub = head.querySelector("span") || head.appendChild(document.createElement("span"));
    const money = () => { sub.textContent = `내 돈 ${YC.won(YCP.gold)} · 낚시 Lv.${fshLv()}`; };
    const box = P.text("", "ycShop"); box.appendChild(fshGearView(true, money)); money(); P.done("일어나기", P.close);
  } });
}
function fshSellPaper(I, focus) {
  ixPaper(I, { focus, dist: 1.6, pitch: 1.15, wide: true, onClose: fshHud, build: (sheet, P) => {
    const head = P.title("물고기 팔기", ""), sub = head.querySelector("span") || head.appendChild(document.createElement("span")), box = P.text("", "ycShop");
    const draw = () => { sub.textContent = `내 돈 ${YC.won(YCP.gold)}`; box.innerHTML = ""; box.appendChild(fshBagView(true, draw)); }; draw(); P.done("일어나기", P.close);
  } });
}
function fshDexPaper(I, focus) {
  ixPaper(I, { focus, dist: 1.6, pitch: 1.15, wide: true, build: (sheet, P) => { P.title("바다 물고기 도감", `${Object.keys(YCP.dex).length} / ${YC.BUILTIN.length}종`); const box = P.text("", "ycShop"); box.appendChild(fshDexView()); P.done("일어나기", P.close); } });
}

/* ---------- 매 프레임 (90_main: 카메라 다음) ---------- */
function fshUpdate(dt, now) {
  YC.SWIM_T.value = now / 1000; try { YC.updateTier89Auras(dt, now / 1000); } catch (e) { /* 오라 없음 */ }
  fshFxUpdate(now); if (!FSH.ui && WALK.on) fshDom();
  if (FSH.ui) $("fshHud").hidden = !(WALK.on && !BLD.inside) && !FSH.on;
  if (!FSH.on) return;
  if (!WALK.on || BLD.inside) { fshStop(true); return; }
  const t = Date.now();
  switch (FSH.phase) {
    case "charge": { const x = ((performance.now() - FSH.charge.t0) / FSH_CHARGE_MS) % 2; FSH.charge.p = x < 1 ? x : 2 - x; fshBtn(); break; }
    case "cast": if (t >= FSH.end) { fshSet("wait", YC.waitMs()); fshRing(FSH.to, .5, .8); if (YC.S.castPerfect) fshRing(FSH.to, 1, 1, 0xfff2c0); } break;
    case "wait": if (t >= FSH.end) { fshSet("bite", YC.BITE_MS); fshRing(FSH.to, .45, .5); fshVib([40, 60, 40]); } break;
    case "bite": if (t >= FSH.end) fshMiss("입질을 놓쳤어요. 「!」가 뜨면 눌러요"); break;
    case "reel": fshFightFrame(dt); break;
    case "catch": case "miss": if (t >= FSH.end) fshSet("ready"); break;
  }
  fshAnim(dt, now); fshPlaceRod(now); fshBobPos(now); fshLine(); fshPlaceHeld(now); fshBang();
  if (FSH.phase === "breach") fshBreachFrame(now);
}
