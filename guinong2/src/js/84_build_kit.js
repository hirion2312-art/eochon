/* ===================== 건물 공용 도구 =====================
   건물마다 따로 짓되(85_ 이후 파일 하나에 건물 하나), 질감 · 모양 도구와 「안으로 들어가기」 틀은 여기서 같이 써요.
   - 질감: 캔버스로 그린 판자 · 함석 · 시멘트 블록 · 장판 · 벽지. UV는 미터 단위(질감 한 장 = 1m × 1m)라 크기가 달라도 결이 같아요.
   - 모양: uvBox(미터 UV 상자) · wallShape(구멍 뚫린 벽) · corrugated(골함석) · softBox(둥근 모서리 상자) · jar(옹기)
   - 건물 등록: BUILDINGS.push({ id, name, isle, desc, exterior(scene) → { group, door }, interior() → { scene, ... }, ui(box) })
   - 섬에서 건물을 누르면 이름 카드(#bcard) → 「들어가기」 → 안 화면(#inside: 자기 장면 · 자기 카메라 · 전용 UI) */
const BUILDINGS = [];
const BLD = { pick: [], card: null, inside: null, fade: 0 };
const KTEX = {};

/* ---------- 질감 ---------- */
function kitTex(key, size, paint) { if (KTEX[key]) return KTEX[key]; const t = canvasTex(size, size, paint, true); return (KTEX[key] = t); }
function plankTex() {   // 세로 널빤지: 바랜 나뭇결 · 틈 · 못 자국 (밝은 회갈색이라 재질 색으로 물들여 써요)
  return kitTex("plank", 512, (g, w, h) => {
    const R = mulberry(77); let x = 0;
    while (x < w) {
      const bw = 52 + R() * 34, v = 200 + R() * 40 | 0, tint = R() * 14 - 7;
      g.fillStyle = `rgb(${v},${v - 8 + tint | 0},${v - 22 | 0})`; g.fillRect(x, 0, bw, h);
      g.strokeStyle = "rgba(80,60,40,.16)"; g.lineWidth = 1.2;
      for (let k = 0; k < 9; k++) { const gx = x + 4 + R() * (bw - 8); g.beginPath(); g.moveTo(gx, 0); for (let y = 0; y <= h; y += 32) g.lineTo(gx + Math.sin(y * .02 + k) * 2.5 + (R() - .5) * 1.5, y); g.stroke(); }
      if (R() < .45) { const ky = R() * h, kx = x + bw * (.3 + R() * .4); g.fillStyle = "rgba(90,60,35,.35)"; g.beginPath(); g.ellipse(kx, ky, 5 + R() * 4, 9 + R() * 6, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(90,60,35,.25)"; g.beginPath(); g.ellipse(kx, ky, 10, 18, 0, 0, 7); g.stroke(); }
      const sh = g.createLinearGradient(x, 0, x + bw, 0); sh.addColorStop(0, "rgba(40,30,20,.22)"); sh.addColorStop(.12, "rgba(40,30,20,0)"); sh.addColorStop(.88, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(255,255,255,.08)"); g.fillStyle = sh; g.fillRect(x, 0, bw, h);
      g.fillStyle = "rgba(30,22,15,.75)"; g.fillRect(x + bw - 3, 0, 3, h);
      for (const ny of [h * .08, h * .58]) { g.fillStyle = "rgba(60,45,35,.8)"; g.beginPath(); g.arc(x + bw / 2, ny, 2.6, 0, 7); g.fill(); g.fillStyle = "rgba(150,90,50,.25)"; g.fillRect(x + bw / 2 - 1.5, ny, 3, 16 + R() * 20); }
      x += bw;
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,110,95,${R() * .08})`; g.beginPath(); g.arc(R() * w, R() * h, 10 + R() * 40, 0, 7); g.fill(); }
  });
}
function tinTex() {   // 함석: 칠 바램 · 녹 얼룩 · 빗물 자국 (재질 색으로 칠 색을 정해요)
  return kitTex("tin", 512, (g, w, h) => {
    const R = mulberry(91); g.fillStyle = "#e9e9e6"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x, 0, 4, h); g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(x + 9, 0, 4, h); }
    for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(160,80,30,${.35 + R() * .35})`); gr.addColorStop(1, "rgba(160,80,30,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 30; i++) { const x = R() * w, y = R() * h * .7, l = 40 + R() * 160; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(140,70,30,.35)"); gr.addColorStop(1, "rgba(140,70,30,0)"); g.fillStyle = gr; g.fillRect(x, y, 2 + R() * 4, l); }
    g.fillStyle = "rgba(50,50,50,.5)"; for (let y = 24; y < h; y += 170) for (let x = 8; x < w; x += 64) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  });
}
function blockTex() {   // 시멘트 블록 (기초 · 굴뚝 받침)
  return kitTex("block", 256, (g, w, h) => {
    const R = mulberry(13); g.fillStyle = "#b9b4aa"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { const v = 150 + R() * 80 | 0; g.fillStyle = `rgba(${v},${v - 3},${v - 10},.5)`; g.fillRect(R() * w, R() * h, 1.6, 1.6); }
    g.fillStyle = "rgba(80,75,65,.55)"; for (let y = 0; y < h; y += 51.2) { g.fillRect(0, y, w, 3); const off = (y / 51.2) % 2 ? 64 : 0; for (let x = off; x < w + 1; x += 128) g.fillRect(x, y, 3, 51.2); }
    const gr = g.createLinearGradient(0, h * .6, 0, h); gr.addColorStop(0, "rgba(90,80,60,0)"); gr.addColorStop(1, "rgba(90,80,60,.18)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
function soilTex() {   // 밭흙 · 마당흙
  return kitTex("soil", 256, (g, w, h) => {
    const R = mulberry(17); g.fillStyle = "#7a5a3e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = R(); g.fillStyle = v < .5 ? "rgba(60,42,28,.5)" : "rgba(150,120,90,.35)"; g.beginPath(); g.arc(R() * w, R() * h, .6 + R() * 1.8, 0, 7); g.fill(); }
  });
}
function yardTex() {   // 다진 마당 흙 (가장자리는 풀로 스며들게 투명)
  if (KTEX.yard) return KTEX.yard;
  const t = canvasTex(512, 512, (g, w, h) => {
    const R = mulberry(23), cx = w / 2, cy = h / 2;
    const gr = g.createRadialGradient(cx, cy, w * .16, cx, cy, w * .5); gr.addColorStop(0, "rgba(176,150,112,1)"); gr.addColorStop(.72, "rgba(170,146,106,.92)"); gr.addColorStop(1, "rgba(170,146,106,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * w * .46, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, v = R(); g.fillStyle = v < .5 ? `rgba(120,98,70,${.4 * (1 - d / (w * .5))})` : `rgba(205,185,150,${.4 * (1 - d / (w * .5))})`; g.fillRect(x, y, 1.5 + R() * 2, 1.5 + R() * 2); }
    for (let i = 0; i < 120; i++) { const a = R() * 6.283, d = w * (.3 + R() * .17), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.fillStyle = "rgba(95,140,60,.5)"; g.fillRect(x, y, 2, 4 + R() * 6); }
  }, false);
  return (KTEX.yard = t);
}
const KMAT = {};
function kmat(key, make) { return KMAT[key] || (KMAT[key] = make()); }
const stdMat = (color, o = {}) => new THREE.MeshStandardMaterial({ color: col(color), roughness: .85, ...o });

/* ---------- 모양 ---------- */
function uvBox(w, h, d, size = 1) {   // 상자 · UV를 미터 단위로 (면마다 실제 크기만큼 질감이 반복)
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / size, uv.getY(i) * dims[f][1] / size); }
  return g;
}
function wallShape(pts, holes = [], depth = .1) {   // 벽 한 장: 윤곽 [x, y][] + 구멍 [x0, y0, x1, y1][] → 두께 depth (+z 쪽으로). UV = 미터
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x0, y0, x1, y1] of holes) sh.holes.push(new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)]));
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
}
function corrugated(w, fr, bk, { pitch = .076, amp = .016 } = {}) {   // 골함석 판: 앞 가장자리 fr [y, z] → 뒤 가장자리 bk [y, z], 폭 w (x 가운데 0). 골은 비탈 방향으로
  const N = Math.ceil(w / pitch) * 8, pos = [], uv = [], idx = [], dy = bk[0] - fr[0], dz = bk[1] - fr[1], L = Math.hypot(dy, dz), ny = -dz / L, nz = dy / L, up = ny < 0 ? -1 : 1;
  for (let i = 0; i <= N; i++) { const x = -w / 2 + (i / N) * w, o = amp * Math.sin((x / pitch) * Math.PI * 2) * up;
    for (const j of [0, 1]) { pos.push(x, mix(fr[0], bk[0], j) + ny * up * o, mix(fr[1], bk[1], j) + nz * up * o); uv.push(x + w / 2, j * L); } }
  for (let i = 0; i < N; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.userData.normal = new THREE.Vector3(0, ny * up, nz * up); g.userData.at = (x, s) => new THREE.Vector3(x, mix(fr[0], bk[0], s), mix(fr[1], bk[1], s)); return g;
}
function softBox(w, h, d, r = .04, seg = 3) {   // 모서리가 둥근 상자 (이불 · 방석 · 베개 · 가구)
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const sh = new THREE.Shape(), x0 = -w / 2 + r, y0 = -h / 2 + r, x1 = w / 2 - r, y1 = h / 2 - r;
  sh.moveTo(x0, -h / 2); sh.lineTo(x1, -h / 2); sh.absarc(x1, y0, r, -Math.PI / 2, 0); sh.lineTo(w / 2, y1); sh.absarc(x1, y1, r, 0, Math.PI / 2); sh.lineTo(x0, h / 2); sh.absarc(x0, y1, r, Math.PI / 2, Math.PI); sh.lineTo(-w / 2, y0); sh.absarc(x0, y0, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: 0, bevelSegments: seg, curveSegments: seg * 2 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
function jarGeo(h = .8, rw = .36) {   // 옹기 항아리: 좁은 굽 · 불룩한 배 · 짧은 목 (+뚜껑은 따로)
  return new THREE.LatheGeometry(smoothProf([[0, 0], [rw * .55, 0], [rw * .78, h * .12], [rw, h * .45], [rw * .92, h * .72], [rw * .62, h * .9], [rw * .55, h * .95], [rw * .58, h], [rw * .5, h], [0, h * .98]], .01).map(([r, y]) => new THREE.Vector2(r, y)), 28);
}
function glassMat() { return kmat("glass", () => new THREE.MeshStandardMaterial({ color: col("#9fb8c2"), roughness: .08, metalness: .35, emissive: col("#ffc98a"), emissiveIntensity: 0 })); }
function textCanvasTex(w, h, paint) { return canvasTex(w, h, paint, false); }

/* ---------- 섬: 건물 짓기 · 누르기 · 카드 ---------- */
function buildBuildings(scene) {
  const G = new THREE.Group(); G.name = "buildings"; scene.add(G);
  for (const b of BUILDINGS) { try { const ex = b.exterior(G); b.ext = ex; if (ex && ex.group) { ex.group.traverse((o) => { o.userData.bid = b.id; }); BLD.pick.push(ex.group); } } catch (e) { console.error(b.id, e); } }
  // 카드 · 안 화면 단추
  $("bcClose").onclick = () => hideBCard(); $("bcEnter").onclick = () => { const b = BLD.card; hideBCard(); if (!b) return; if (b.action) b.action(); else enterBuilding(b.id); };
  $("inExit").onclick = () => exitBuilding();
  addEventListener("keydown", (e) => { if (e.key === "Escape" && BLD.inside) exitBuilding(); });
  const el = $("gl"), ray = new THREE.Raycaster(), v2 = new THREE.Vector2(); let down = null;
  el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
  el.addEventListener("pointerup", (e) => {
    if (!down || BLD.inside || CAM.drive || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const r = el.getBoundingClientRect(); v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v2, camera);
    const hit = ray.intersectObjects(BLD.pick, true)[0];
    if (hit && hit.object.userData.bid) showBCard(BUILDINGS.find((b) => b.id === hit.object.userData.bid)); else hideBCard();
  });
  return G;
}
function showBCard(b) {
  BLD.card = b; const c = $("bcard"); $("bcIsle").textContent = ISLES[b.isle].name + " · " + ISLES[b.isle].role; $("bcName").textContent = b.name; $("bcDesc").textContent = b.desc;
  $("bcEnter").textContent = b.actionLabel || "들어가기"; c.style.setProperty("--c", ISLES[b.isle].c); c.hidden = false; requestAnimationFrame(() => c.classList.add("on"));
}
function hideBCard() { const c = $("bcard"); c.classList.remove("on"); BLD.card = null; setTimeout(() => { if (!BLD.card) c.hidden = true; }, 250); }
function fadeTo(fn) { const f = $("fade"); f.classList.add("on"); setTimeout(() => { fn(); requestAnimationFrame(() => setTimeout(() => f.classList.remove("on"), 60)); }, 380); }

/* ---------- 안 화면: 건물마다 자기 장면 · 자기 카메라(벽 잘라 보기) · 전용 UI ---------- */
function enterBuilding(id) {
  const b = BUILDINGS.find((x) => x.id === id); if (!b || BLD.inside) return;
  if (!WALK.on && b.ext && b.ext.door) { const d = b.ext.door; goTo({ id: "", x: d.x, z: d.z, dist: 9, pitch: .32, yaw: b.ext.doorYaw ?? CAM.yaw }, 1.1); }
  setTimeout(() => fadeTo(() => {
    const I = b.interior(); I.b = b; I.cam = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .05, 200);
    I.view = { yaw: I.yaw0 ?? .55, pitch: I.pitch0 ?? .72, dist: I.dist0 ?? 9, tYaw: I.yaw0 ?? .55, tPitch: I.pitch0 ?? .72, tDist: I.dist0 ?? 9 };
    BLD.inside = I; document.body.classList.add("inside");
    $("inEyebrow").textContent = ISLES[b.isle].name + " · " + b.name; $("inTitle").textContent = I.title || b.name;
    const box = $("inUI"); box.innerHTML = ""; box.className = "inUI " + (I.uiClass || ""); if (b.ui) b.ui(box, I);
    $("inside").hidden = false; insideFit(); $("inWalkBtn").textContent = "걸어 보기";
    if (WALK.on) setTimeout(() => { if (BLD.inside === I) inWalkStart(); }, 450);   // 섬에서 걷다가 들어오면 안에서도 바로 걸어요
  }), 700);
}
function exitBuilding() {
  const I = BLD.inside; if (!I) return;
  fadeTo(() => { inWalkLeave(); if (I.dispose) I.dispose(); BLD.inside = null; $("itemCard").hidden = true; document.body.classList.remove("inside"); $("inside").hidden = true; $("inUI").innerHTML = ""; });
}
function insideFit() {   // 전용 UI가 덮는 쪽을 피해 방을 가운데에 (넓은 화면: 오른쪽 수첩 → 왼쪽으로 · 세로 화면: 아래 수첩 → 위로)
  const I = BLD.inside; if (!I) return; const w = innerWidth, h = innerHeight, tall = w < h; I.cam.aspect = w / h; I.cam.fov = tall ? 54 : 36;
  I.distK = tall ? 1.55 : 1; if (tall) I.cam.setViewOffset(w, h, 0, h * .2, w, h); else I.cam.setViewOffset(w, h, Math.min(190, w * .13), 0, w, h);
  I.cam.updateProjectionMatrix();
}
addEventListener("resize", insideFit);
function bindInsideControls(el) {   // 안에서는 끌기 = 둘러보기(앞쪽 반 바퀴), 휠 · 집기 = 가까이
  const ptrs = new Map(); let last = null, pinch = null, down = null;
  el.addEventListener("pointerdown", (e) => { if (!BLD.inside) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = { x: e.clientX, y: e.clientY }; down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  el.addEventListener("pointerup", (e) => {   // 짧게 누르면 고르기: 고를 수 있는 물건(I.pickables)을 눌렀는지 봐요
    const I = BLD.inside; if (!I || !down || !I.pickables || !I.onPick || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7 || performance.now() - down.t > 450) return;
    const r = el.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), I.cam);
    const hit = ray.intersectObjects(I.pickables, true)[0]; if (!hit) { if (I.onPick) I.onPick(null); return; }
    let o = hit.object; while (o && !I.pickables.includes(o)) o = o.parent; if (o) I.onPick(o);
  });
  el.addEventListener("pointermove", (e) => {
    const I = BLD.inside; if (!I || !ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) I.view.tDist *= pinch / Math.max(1, d); pinch = d; return; }
    I.view.tYaw -= (e.clientX - last.x) * .006; I.view.tPitch += (e.clientY - last.y) * .004; last = { x: e.clientX, y: e.clientY };
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", (e) => { const I = BLD.inside; if (!I) return; I.view.tDist *= Math.exp(e.deltaY * .0011); }, { passive: true });
}
function insideUpdate(dt, hr) {
  const I = BLD.inside, V = I.view, L = I.limits || { yaw: [-1.25, 1.25], pitch: [.3, 1.25], dist: [4.5, 13] };
  V.tYaw = clamp(V.tYaw, L.yaw[0], L.yaw[1]); V.tPitch = clamp(V.tPitch, L.pitch[0], L.pitch[1]); V.tDist = clamp(V.tDist, L.dist[0], L.dist[1]);
  const k = Math.min(1, dt * 7); V.yaw = mix(V.yaw, V.tYaw, k); V.pitch = mix(V.pitch, V.tPitch, k); V.dist = mix(V.dist, V.tDist, k);
  inWalkUpdate(dt);
  const t = I.target || new THREE.Vector3(0, .9, 0), cp = Math.cos(V.pitch), D = V.dist * (I.distK || 1);
  I.cam.position.set(t.x + Math.sin(V.yaw) * cp * D, t.y + Math.sin(V.pitch) * D, t.z + Math.cos(V.yaw) * cp * D); I.cam.lookAt(t);
  // 벽 잘라 보기: 카메라 쪽을 향한 벽은 아랫단만 남겨요
  if (I.walls) { const dir = new THREE.Vector3().subVectors(I.cam.position, t).setY(0).normalize(); for (const w of I.walls) { const cut = w.n.dot(dir) > -.02; w.full.visible = !cut; if (w.stub) w.stub.visible = cut; } }
  if (I.update) I.update(dt, hr, todAt(hr));
}

/* ---------- 질감 더 (역 · 가게용) ---------- */
function plasterTex() {   // 회벽: 미색 · 고운 얼룩 · 흙손 자국
  return kitTex("plaster", 512, (g, w, h) => {
    const R = mulberry(51); g.fillStyle = "#f1ebde"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 70, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${R() < .5 ? "200,188,165" : "255,255,250"},.07)`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.strokeStyle = "rgba(170,155,130,.06)"; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.arc(x, y, 18 + R() * 30, R() * 6, R() * 6 + 1.4); g.stroke(); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,110,90,${R() * .06})`; g.fillRect(R() * w, R() * h, 1.4, 1.4); }
  });
}
function sidingTex() {   // 가로 판벽(칠): 판마다 그림자 줄 · 붓 자국 (재질 색으로 칠 색)
  return kitTex("siding", 256, (g, w, h) => {
    const R = mulberry(57); g.fillStyle = "#eeeeec"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) { const sh = g.createLinearGradient(0, y, 0, y + 32); sh.addColorStop(0, "rgba(0,0,0,.2)"); sh.addColorStop(.18, "rgba(0,0,0,0)"); sh.addColorStop(.9, "rgba(255,255,255,.12)"); g.fillStyle = sh; g.fillRect(0, y, w, 32);
      g.strokeStyle = "rgba(0,0,0,.06)"; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, y + 6 + R() * 22); g.lineTo(w, y + 6 + R() * 22); g.stroke(); } }
  });
}
function roofTileTex() {   // 시멘트 기와: 겹친 비늘 줄 (재질 색으로 기와 색)
  return kitTex("rtile", 256, (g, w, h) => {
    const R = mulberry(61); g.fillStyle = "#d9d9d6"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = ((y / 32) % 2) * 21 - 21; x < w; x += 42) { const v = 205 + R() * 40 | 0; g.fillStyle = `rgb(${v},${v},${v - 3})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 42, y); g.lineTo(x + 42, y + 26); g.quadraticCurveTo(x + 21, y + 34, x, y + 26); g.closePath(); g.fill();
      g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x, y + 26, 42, 4); g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(x + 40, y, 2, 26); }
  });
}
function paverTex() {   // 보도블록 (네모 · 엇갈림 · 살짝 다른 색)
  return kitTex("paver", 256, (g, w, h) => {
    const R = mulberry(67); g.fillStyle = "#8e877c"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < w; x += 64) { const v = R(), c = v < .7 ? [196, 188, 174] : v < .88 ? [178, 160, 140] : [160, 150, 138]; const k = R() * 14 - 7; g.fillStyle = `rgb(${c[0] + k},${c[1] + k},${c[2] + k})`; g.fillRect(x + 1.5, y + 1.5, 61, 29); }
    for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(90,80,70,${R() * .12})`; g.fillRect(R() * w, R() * h, 1.2, 1.2); }
  });
}
function terrazzoTex() {   // 대합실 바닥: 크림 · 쑥색 체크 타일 + 테라초 알갱이
  return kitTex("terrazzo", 256, (g, w, h) => {
    const R = mulberry(71);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? "#b9c4a4" : "#efe7d4"; g.fillRect(x * 128, y * 128, 128, 128); }
    for (let i = 0; i < 1600; i++) { g.fillStyle = ["rgba(120,110,95,.35)", "rgba(255,255,255,.5)", "rgba(160,120,90,.3)"][i % 3]; g.beginPath(); g.arc(R() * w, R() * h, .7 + R() * 1.6, 0, 7); g.fill(); }
    g.fillStyle = "rgba(90,80,65,.35)"; g.fillRect(0, 0, w, 2); g.fillRect(0, 128, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(128, 0, 2, h);
  });
}
function wainscotTex() {   // 벽 아랫단 나무 판 (세로 판 · 꿀색)
  return kitTex("wains", 256, (g, w, h) => {
    const R = mulberry(73); for (let x = 0; x < w; x += 32) { const v = R() * 16 - 8; g.fillStyle = `rgb(${176 + v},${124 + v},${78 + v})`; g.fillRect(x, 0, 32, h); g.fillStyle = "rgba(60,35,15,.45)"; g.fillRect(x + 30, 0, 2, h);
      g.strokeStyle = "rgba(90,55,25,.18)"; for (let k = 0; k < 4; k++) { const gx = x + 4 + R() * 24; g.beginPath(); g.moveTo(gx, 0); g.bezierCurveTo(gx + 3, h * .3, gx - 3, h * .7, gx + 1, h); g.stroke(); } }
  });
}
function brickTex() {   // 붉은 벽돌 (길이쌓기): 1m에 5장 × 15켜, 장마다 색 · 그을음이 조금씩 달라요
  return kitTex("brick", 512, (g, w, h) => {
    const R = mulberry(83), ch = h / 15, bw = w / 5; g.fillStyle = "#c9bfae"; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 15; r++) for (let k = -1; k < 6; k++) { const x = k * bw + (r % 2 ? bw / 2 : 0), y = r * ch, v = R(), t = R() * 18 - 9;
      const c = v < .12 ? [120, 62, 46] : v < .3 ? [176, 92, 66] : v < .85 ? [158, 78, 56] : [190, 112, 80]; g.fillStyle = `rgb(${c[0] + t | 0},${c[1] + t * .6 | 0},${c[2] + t * .5 | 0})`; g.fillRect(x + 3, y + 3, bw - 6, ch - 6);
      g.fillStyle = "rgba(255,230,200,.10)"; g.fillRect(x + 3, y + 3, bw - 6, 3); g.fillStyle = "rgba(40,15,8,.16)"; g.fillRect(x + 3, y + ch - 6, bw - 6, 3);
      for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(${R() < .5 ? "60,25,15" : "230,190,160"},${R() * .18})`; g.fillRect(x + 4 + R() * (bw - 10), y + 4 + R() * (ch - 10), 2 + R() * 3, 2); } }
    for (let i = 0; i < 30; i++) { const x = R() * w, y = R() * h * .5, l = 40 + R() * 140, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, "rgba(70,60,50,.10)"); gr.addColorStop(1, "rgba(70,60,50,0)"); g.fillStyle = gr; g.fillRect(x, y, 3 + R() * 6, l); }
  });
}
function rubbleTex() {   // 돌 석축: 크고 작은 막돌을 켜로 쌓고 줄눈 (재질 색으로 돌 색)
  return kitTex("rubble", 512, (g, w, h) => {
    const R = mulberry(97); g.fillStyle = "#6f6a60"; g.fillRect(0, 0, w, h); let y = 0;
    while (y < h) { const rh = 46 + R() * 40; let x = -R() * 60;
      while (x < w) { const sw = 60 + R() * 90, v = 165 + R() * 50 | 0, t = R() * 16 - 8; g.fillStyle = `rgb(${v + t | 0},${v - 2 | 0},${v - 10 - t | 0})`; const r = 10 + R() * 10;
        g.beginPath(); g.roundRect ? g.roundRect(x + 4, y + 4, sw - 8, rh - 8, r) : g.rect(x + 4, y + 4, sw - 8, rh - 8); g.fill();
        const gr = g.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, "rgba(255,255,255,.14)"); gr.addColorStop(1, "rgba(0,0,0,.2)"); g.fillStyle = gr; g.fill();
        for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${R() < .5 ? "60,55,45" : "230,225,210"},${R() * .2})`; g.fillRect(x + 8 + R() * (sw - 16), y + 8 + R() * (rh - 16), 3, 2); } x += sw; }
      y += rh; }
    for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(80,110,60,${.2 + R() * .2})`; g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 10, 0, 7); g.fill(); }
  });
}
function vinylTex() {   // 관공서 바닥: 30cm 데코타일 (미색 · 회녹색 엇갈림) + 잔 얼룩
  return kitTex("vinyl", 256, (g, w, h) => {
    const R = mulberry(87), n = 3, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? "#cfd3c4" : "#ece6d6"; g.fillRect(x * s, y * s, s, s); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = ["rgba(110,110,95,.22)", "rgba(255,255,255,.35)", "rgba(90,120,100,.18)"][i % 3]; g.fillRect(R() * w, R() * h, 1.3 + R() * 1.6, 1.3); }
    g.fillStyle = "rgba(80,80,70,.28)"; for (let k = 0; k <= n; k++) { g.fillRect(k * s - 1, 0, 2, h); g.fillRect(0, k * s - 1, w, 2); }
  });
}
function corkTex() {   // 코르크 판
  return kitTex("cork", 256, (g, w, h) => {
    const R = mulberry(89); g.fillStyle = "#c79a62"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { g.fillStyle = R() < .5 ? `rgba(120,80,40,${R() * .4})` : `rgba(235,200,150,${R() * .4})`; g.beginPath(); g.arc(R() * w, R() * h, .5 + R() * 1.8, 0, 7); g.fill(); }
  });
}
/* 창: 틀 · 창살(cols × rows) · 유리. 벽면(z = 0) 앞쪽에 붙여요. 반환: 그룹 */
function windowUnit(w, h, { cols = 2, rows = 3, frameMat, depth = .16, glow = null } = {}) {
  const g = new THREE.Group(), fm = frameMat || stdMat("#f3efe6", { roughness: .6 }), t = .07;
  for (const [x, y, sw, sh] of [[-w / 2 - t / 2, 0, t, h + 2 * t], [w / 2 + t / 2, 0, t, h + 2 * t], [0, h / 2 + t / 2, w + 2 * t, t], [0, -h / 2 - t / 2, w + 2 * t, t]]) { const m = new THREE.Mesh(uvBox(sw, sh, depth), fm); m.position.set(x, y, 0); m.castShadow = true; g.add(m); }
  for (let i = 1; i < cols; i++) { const m = new THREE.Mesh(uvBox(.035, h, .05), fm); m.position.set(-w / 2 + (i * w) / cols, 0, .02); g.add(m); }
  for (let i = 1; i < rows; i++) { const m = new THREE.Mesh(uvBox(w, .035, .05), fm); m.position.set(0, -h / 2 + (i * h) / rows, .02); g.add(m); }
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat()); gl.position.z = -.02; g.add(gl); if (glow) glow.push(gl);
  const sill = new THREE.Mesh(uvBox(w + .3, .06, depth + .12), fm); sill.position.set(0, -h / 2 - t - .03, .06); sill.castShadow = true; g.add(sill);
  return g;
}

/* ---------- 밖에서 만든 3D 모델 (.glb · 예: Tripo) ----------
   파일은 guinong2/assets/models/<이름>.glb 에 두면 빌드가 dist/models/로 복사해요. 아티팩트에 올릴 때는 files로 함께 올려요.
   placeModel(부모, "이름", { pos, rotY, height, fallback })
   - 빈 그룹을 바로 돌려주고, 모델이 오면 그 안에 넣어요(화면이 멈추지 않아요).
   - height: 모델 높이를 이 값(m)에 맞춰 키워요/줄여요. 바닥(가장 낮은 점)을 그룹 원점에 맞춰요.
   - fallback(그룹): 파일이 없거나 못 읽으면 대신 코드로 만들어 넣어요(그래서 모델 없이도 게임이 돌아가요).
   - ink: true 면 캐릭터와 같은 먹선(뒷면 부풀림)을 둘러요. */
const MODELS = { cache: new Map(), loader: null, base: "models/" };
function loadModel(name) {
  if (!MODELS.loader) { MODELS.loader = new GLTFLoader(); MODELS.loader.setMeshoptDecoder(MeshoptDecoder); }
  const inl = window.__G2_MODELS && window.__G2_MODELS[name];   // 아티팩트판: 빌드가 페이지 안에 넣어 둔 모델(base64) — 아티팩트는 .glb 파일을 따로 못 올려요
  if (!MODELS.cache.has(name)) MODELS.cache.set(name, new Promise((ok, no) => {
    if (inl) { const bin = atob(inl), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i); MODELS.loader.parse(buf.buffer, "", (g) => ok(g.scene), no); }
    else MODELS.loader.load(MODELS.base + name + ".glb", (g) => ok(g.scene), undefined, no);
  }));
  return MODELS.cache.get(name).then((src) => src.clone(true));
}
function placeModel(parent, name, { pos = [0, 0, 0], rotY = 0, height = null, fallback = null, ink = false, inkColor = "#1b1815", inkWidth = .02, onLoad = null, hide = null } = {}) {   // hide: 모델이 오면 숨길 코드 모델 조각들 (못 오면 그대로 보여요)
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; g.userData.model = name; parent.add(g);
  loadModel(name).then((m) => {
    const meshes = []; m.traverse((o) => { if (o.isMesh) meshes.push(o); });   // 먼저 모아 두고 먹선을 붙여요 (돌면서 붙이면 끝없이 돌아요)
    const inkM = ink ? inkMaterial(inkColor, inkWidth) : null;
    for (const o of meshes) { o.castShadow = true; o.receiveShadow = true; if (inkM && o.geometry) { if (!o.geometry.attributes.inkK) o.geometry.setAttribute("inkK", new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count).fill(1), 1)); o.add(new THREE.Mesh(o.geometry, inkM)); } }
    const box = new THREE.Box3().setFromObject(m), sz = box.getSize(new THREE.Vector3());
    if (height && sz.y > 0) m.scale.multiplyScalar(height / sz.y);
    const b2 = new THREE.Box3().setFromObject(m), c = b2.getCenter(new THREE.Vector3()); m.position.x -= c.x; m.position.z -= c.z; m.position.y -= b2.min.y;
    const bid = (() => { let o = parent; while (o) { if (o.userData && o.userData.bid) return o.userData.bid; o = o.parent; } return null; })();
    if (bid) m.traverse((o) => { o.userData.bid = bid; });   // 섬에서 눌러 건물 카드가 뜨게
    g.add(m); if (hide) for (const h of hide) h.visible = false; if (onLoad) onLoad(g, m);
  }).catch((e) => { console.warn("모델을 못 불러와서 코드로 대신 그려요:", name, e && e.message ? e.message : e); if (fallback) fallback(g); });
  return g;
}
