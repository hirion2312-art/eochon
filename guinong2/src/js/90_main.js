/* ===================== 화면 · 시작 ===================== */
let HOUR = null;   // null = 지금 한국 시각 · 숫자 = 미리 보기 시각
const LBL = { on: true, pool: [], isl: [] };
const FRIENDS = [];
/* 두 친구를 내 판자집 마당(디딤돌 옆)에 세워요 (캐릭터 공방과 같은 몸 모델) */
function spawnFriends(scene) {
  const me = LOTS.find((l) => l.mine); if (!me) return;
  const nr = nearestRoad(me.x, me.z), L = Math.hypot(nr.p[0] - me.x, nr.p[1] - me.z) || 1, dx = (nr.p[0] - me.x) / L, dz = (nr.p[1] - me.z) / L;
  const spot = HOME.ext ? HOME.ext.spot : new THREE.Vector3(me.x + dx * (me.d / 2 + 2.4), 0, me.z + dz * (me.d / 2 + 2.4)), cx = spot.x, cz = spot.z, px = dz, pz = -dx;   // 팻말 앞(길 쪽) · 카메라에서 보면 왼쪽부터 다람쥐 · 강아지
  ["squirrel", "puppy"].forEach((k, i) => {
    const c = makeCritter(critParams(k, { unit: .46, outline: .022, blinkSeed: i * 1.3 })), o = (i - .5) * 1.7, x = cx + px * o, z = cz + pz * o;
    c.root.position.set(x, groundAt(x, z) + .07, z);   /* 마당 바닥 판(땅 위 .04)에 짧은 발이 안 묻히게 */
    c.root.rotation.y = Math.atan2(dx, dz) + (i - .5) * .3; scene.add(c.root); FRIENDS.push(c);
  });
  PRESETS.push({ id: "friends", name: "두 친구", x: cx + dx * .6, z: cz + dz * .6, dist: 9, pitch: .2, yaw: Math.atan2(dx, dz) });
}
function hud() {
  const bar = $("isleBar");
  for (const p of PRESETS) { const b = document.createElement("button"); b.type = "button"; b.dataset.id = p.id; b.textContent = p.name; if (ISLES[p.id]) b.style.setProperty("--c", ISLES[p.id].c); b.onclick = () => goTo(p); bar.appendChild(b); }
  $("driveBtn").onclick = () => (CAM.drive ? stopDrive() : startDrive());
  const sl = $("timeRange");
  sl.oninput = () => { HOUR = +sl.value; $("timeNow").hidden = false; };
  $("timeNow").onclick = () => { HOUR = null; $("timeNow").hidden = true; };
  $("tLabels").onchange = (e) => { LBL.on = e.target.checked; };
  $("tGrass").onchange = (e) => { scene.getObjectByName("nature").children.forEach((m) => { if (m.userData.small) m.visible = e.target.checked; }); };
  $("tShadow").onchange = (e) => { renderer.shadowMap.enabled = e.target.checked; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); };
  $("stat").textContent = `건물 터 ${B.length}곳 · 집터 ${LOTS.length}칸 · 나무 ${NAT.trees.toLocaleString()} · 풀 ${NAT.grass.toLocaleString()} · 꽃 ${NAT.flowers.toLocaleString()}`;
  // 이름표 (건물 터 · 섬)
  const box = $("labels");
  for (const s of SIGNS) { const d = document.createElement("div"); d.className = "lb" + (s.mine ? " mine" : ""); d.innerHTML = s.n ? `<b style="background:${ISLES[s.isle].c}">${s.n}</b>${s.name}` : `<b>★</b>${s.name}`; box.appendChild(d); LBL.pool.push({ el: d, pos: s.pos }); }
  ISLE_OF_POLY.forEach((k, i) => { const [x, z] = islandCenter(i), d = document.createElement("div"); d.className = "il"; d.style.setProperty("--c", ISLES[k].c); d.innerHTML = `${ISLES[k].name}<small>${ISLES[k].role}</small>`; box.appendChild(d); LBL.isl.push({ el: d, pos: new THREE.Vector3(x, Math.max(groundAt(x, z), 0) + 40, z) }); });
  setTimeout(hideHint, 9000);
}
function hideHint() { $("hint").classList.add("gone"); }
function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("on"), 3600); }
function showCaption(v, k) { const el = $("caption"); if (!v) { el.classList.remove("on"); return; } el.innerHTML = `<span>${k + 1}</span><b>${v.title}</b><q>${v.line}</q>`; el.classList.add("on"); }
const _v = new THREE.Vector3();
function labelsUpdate() {
  const W = innerWidth, H = innerHeight, cp = camera.position;
  const place = (L, near, far) => {
    _v.copy(L.pos).project(camera); const d = cp.distanceTo(L.pos);
    const vis = LBL.on && !CAM.drive && _v.z < 1 && d > near && d < far && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1;
    L.el.style.opacity = vis ? String(clamp((far - d) / (far * .25), 0, 1)) : "0";
    if (vis) L.el.style.transform = `translate(-50%,-100%) translate(${((_v.x + 1) / 2 * W) | 0}px,${((1 - _v.y) / 2 * H) | 0}px)`;
  };
  for (const L of LBL.pool) place(L, 0, WALK.on ? 60 : 340);
  for (const L of LBL.isl) place(L, 260, 4000);
}
function applyTime(hr) {
  const t = todAt(hr);
  SKY.top.copy(t.top); SKY.hor.copy(t.hor); SKY.sunCol.copy(t.sun); SKY.fog.copy(t.fog); SKY.sunDir.copy(sunDirAt(hr));
  sunL.color.copy(t.sun); sunL.intensity = t.si; hemi.color.copy(t.hs); hemi.groundColor.copy(t.hg); hemi.intensity = t.hi;
  scene.fog.color.copy(t.fog);
  const U2 = WATER.material.uniforms; U2.uLight.value = t.light; U2.uNight.value = t.night; SKYM.material.uniforms.uNight.value = t.night;
  STARS.material.opacity = t.night * .95;
  const fk = clamp(.35 + t.light * .68, .35, 1); for (const f of FRIENDS) f.setLight(fk); if (WALK.c) WALK.c.setLight(fk);
  homeExteriorUpdate(performance.now() / 1000, t.light, t.night);
  stationExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  officeExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  realtyExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  martExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  fishingExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  releaseExteriorUpdate(performance.now() / 1000, hr, t.light, t.night);
  const cc = t.hor.clone().lerp(col("#ffffff"), .55).multiplyScalar(.45 + t.light * .6); for (const c of CLOUDS) c.material.color.copy(cc);
  const hh = Math.floor(hr), mm = Math.floor((hr - hh) * 60), ap = hh < 12 ? "오전" : "오후", h12 = hh % 12 === 0 ? 12 : hh % 12;
  $("timeLabel").textContent = `${ap} ${h12}:${String(mm).padStart(2, "0")}`; if (HOUR === null) $("timeRange").value = hr.toFixed(2);
}
function initRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true, stencil: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe6ef, 400, 2600);
  camera = new THREE.PerspectiveCamera(48, 1, .5, 9000);
  hemi = new THREE.HemisphereLight(0xe2f1ff, 0x7a6a52, 1); scene.add(hemi);
  sunL = new THREE.DirectionalLight(0xffffff, 2.8); sunL.castShadow = true; sunL.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
  sunL.shadow.bias = -.0004; sunL.shadow.normalBias = .6; scene.add(sunL, sunL.target);
  const fit = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 62 : 48; camera.updateProjectionMatrix(); };
  addEventListener("resize", fit); fit();
}
let lastT = performance.now(), shadowSize = 0;
function frameLoop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; UNI.time.value = now / 1000;
  const hr = HOUR === null ? kstHour() : HOUR;
  if (BLD.inside) { applyTime(hr); insideUpdate(dt, hr); renderer.render(BLD.inside.scene, BLD.inside.cam); requestAnimationFrame(frameLoop); return; }
  keyUpdate(dt); walkUpdate(dt, now); camUpdate(dt); fshUpdate(dt, now);
  applyTime(hr);
  const far = clamp(CAM.drive ? 1800 : CAM.dist * 2.6 + 700, 1000, 4200); scene.fog.far = far; scene.fog.near = far * .28;
  WATER.material.uniforms.uFogFar.value = far; WATER.material.uniforms.uFogNear.value = far * .28;
  const ss = clamp((CAM.drive ? 70 : CAM.dist) * .9, 50, 320); if (Math.abs(ss - shadowSize) > 4) { shadowSize = ss; const c = sunL.shadow.camera; c.left = c.bottom = -ss; c.right = c.top = ss; c.near = 1; c.far = ss * 4 + 400; c.updateProjectionMatrix(); }
  const tgt = new THREE.Vector3(CAM.tx, CAM.ty, CAM.tz); sunL.target.position.copy(tgt); sunL.position.copy(tgt).addScaledVector(SKY.sunDir, ss * 2 + 150);
  for (const c of CLOUDS) { c.userData.a += c.userData.v * dt / c.userData.r; c.position.x = Math.cos(c.userData.a) * c.userData.r; c.position.z = Math.sin(c.userData.a) * c.userData.r; }
  for (const f of FRIENDS) f.animate(now / 1000);
  labelsUpdate();
  renderer.render(scene, camera);
  requestAnimationFrame(frameLoop);
}
function step(t, p) { $("loadMsg").textContent = t; $("loadBar").style.width = p + "%"; }
async function boot() {
  $("ver").textContent = "v" + VER;
  try {
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
    step("섬 모양 그리는 중", 6); await tick(); buildSD();
    step("땅 높이 재는 중", 18); await tick(); computeBase();
    step("건물 터 다지는 중", 30); await tick(); planPlots(); for (const q of PLAZAS) settlePad({ cx: q.x, cz: q.z, w: q.r * 2.1, d: q.r * 2.1, a: 0, h: q.h }, 2); finishHeights();
    step("길 · 다리 · 철길 자리 잡는 중", 40); await tick(); planPaths(); for (const b of BUILDINGS) if (b.settle) for (const n of b.plots || []) { const p = PADS.find((q) => q.n === n); if (p) settlePad(p); } finishHeights();
    step("땅 빚는 중", 50); await tick(); initRenderer(); buildSky(scene); buildTerrain(scene); buildWater(scene);
    step("길 놓는 중", 62); await tick(); buildPaths(scene);
    step("집 짓는 중", 68); await tick(); buildBuildings(scene); bindInsideControls($("gl"));
    step("터 표시하는 중", 72); await tick(); buildPlots(scene);
    step("나무 심는 중", 82); await tick(); buildNature(scene);
    step("둘러볼 준비", 95); await tick(); makePresets(); spawnFriends(scene); bindControls($("gl")); hud(); bindWalk(); bindInsideWalk(); bindInteract();
    applyTime(kstHour()); camUpdate(0); renderer.compile(scene, camera);
    $("loading").classList.add("done"); setTimeout(() => $("loading").remove(), 900);
    requestAnimationFrame(frameLoop);
    window.G2 = { CAM, WALK, FSH, YC, YCP, fshStart, fshStop, fshPress, IW, IX, inWalkStart, inWalkStop, martSelect, ixSelect, ixPaperClose, startWalk, stopWalk, standAt, freeSpot, walkDoor, walkMove, stripsAt, sdAt, PRESETS, goTo, enter: enterBuilding, exit: exitBuilding, HOME, STN, OFC, RLT, MART, FISH, REL, fishTide, BLD, ROADS, RAILS, PADS, PLAZAS, LOTS, BUILDINGS, SIGNS, PONDS, ride: rideTrain, placeModel, camera: () => camera, startDrive, stopDrive, setHour: (h) => { HOUR = h; }, groundAt, scene: () => scene, NAT, renderer: () => renderer };
  } catch (e) { console.error(e); step("앗, 섬을 만들다 문제가 생겼어요: " + e.message, 100); }
}
boot();
