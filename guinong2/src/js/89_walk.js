/* ===================== 걸어 다니기 =====================
   캐릭터를 직접 움직여요. 키보드(WASD · 방향키, Shift 달리기, E 들어가기)나 화면 조이스틱(끝까지 밀면 달리기).
   - 키는 글자가 아니라 자판 자리(e.code)로 읽어요. 한글 입력 상태에서도 WASD가 돼요.
   - 설 수 있는 곳: 땅(물 위로 나온 곳) · 길과 다리 · 땅 위 철길 · 부두 · 방파제 · 건물의 계단과 마루
   - 건물 · 울타리 · 다리 난간은 모양을 20cm 칸으로 나눠(WALK.vox: 칸마다 면이 있는 높이들) 발 높이와 견줘요.
     발보다 STEP 이하면 딛고 올라가고, STEP과 TALL 사이면 막고, 그 위(처마 · 대문 지붕)는 아래로 지나가요.
   - 길 · 다리(WALK.strips)는 선과 폭으로 계산해서 다리 위와 아래를 구분해요. 나무 · 바위(WALK.rounds)는 동그라미로 막아요.
   - 처음 걸을 때 한 번만 준비해요(prepareWalk). 새 건물은 exterior 그룹만 있으면 저절로 들어가요.
   - 들어가는 자리: ext.walkDoor(있으면) 또는 ext.door에서 WALK_BACK만큼 문 쪽으로. (ext.door는 카메라가 보는 자리라 문에서 멀어요) */
const WALK = { on: false, ready: false, loading: false, riding: false, busy: 0, c: null, who: "squirrel", x: 0, y: 0, z: 0, showY: 0, face: 0, speed: 0, phase: 0, camD: 6, near: null, savedAt: 0,
  keys: new Set(), stick: { x: 0, y: 0 }, vox: new Map(), strips: new Map(), rounds: new Map(), stats: null };
const WALK_BACK = { home: 1.1, station: 6.8, office: 7.4, realty: 7.4 };
const WK = { cell: .2, grid: 8, step: .5, tall: 1.15, r: .26, drop: 1, shore: .12, walk: 2.7, run: 5.4 };

/* ---------- 준비: 막는 것과 딛는 것 모으기 ---------- */
const voxKey = (x, z) => (Math.floor(x / WK.cell) + 32768) * 65536 + Math.floor(z / WK.cell) + 32768;
const gridKey = (i, j) => (i + 4096) * 8192 + j + 4096;
function gridAdd(map, x0, z0, x1, z1, item) {
  for (let i = Math.floor(x0 / WK.grid); i <= Math.floor(x1 / WK.grid); i++) for (let j = Math.floor(z0 / WK.grid); j <= Math.floor(z1 / WK.grid); j++) { const k = gridKey(i, j); if (!map.has(k)) map.set(k, []); map.get(k).push(item); }
}
const gridGet = (map, x, z) => map.get(gridKey(Math.floor(x / WK.grid), Math.floor(z / WK.grid))) || [];
function voxPoint(x, y, z) { const k = voxKey(x, z), h = Math.round(y * 20) / 20, a = WALK.vox.get(k); if (!a) WALK.vox.set(k, [h]); else if (!a.includes(h)) a.push(h); }
function voxTriangle(a, b, c) {
  const D = .15, nu = Math.max(1, Math.ceil(a.distanceTo(b) / D)), nv = Math.max(1, Math.ceil(Math.max(a.distanceTo(c), b.distanceTo(c)) / D));
  for (let j = 0; j <= nv; j++) { const v = j / nv, n = Math.max(1, Math.ceil(nu * (1 - v)));
    for (let i = 0; i <= n; i++) { const u = (i / n) * (1 - v), w = 1 - u - v; voxPoint(a.x * w + b.x * u + c.x * v, a.y * w + b.y * u + c.y * v, a.z * w + b.z * u + c.z * v); } }
}
async function prepareWalk() {
  const t0 = performance.now(); let last = t0; const rest = async () => { if (performance.now() - last > 14) { await tick(); last = performance.now(); } };
  const addStrip = (prof, hw, top, thick, kind) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; gridAdd(WALK.strips, Math.min(a[0], b[0]) - hw, Math.min(a[1], b[1]) - hw, Math.max(a[0], b[0]) + hw, Math.max(a[1], b[1]) + hw, { a, b, hw, top, thick, kind, id: prof }); } };
  for (const r of ROADS) if (r.k !== "path") addStrip(r.prof, r.hw, .07, .95, "road");
  for (const r of RAILS) addStrip(r.prof, 2.1, .32, .9, "rail");
  for (const p of PLAN.piers) addStrip(resample(p.map(W2), 2).map(([x, z]) => [x, z, 1.55]), p === PLAN.piers[1] ? 3.2 : 1.7, 0, .22, "pier");
  for (const p of PLAN.breakwaters) addStrip(resample(p.map(W2), 2.2).map(([x, z]) => [x, z, 2.1]), 2.2, 0, 3.2, "pier");

  scene.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), I = new THREE.Matrix4(), A = new THREE.Vector3(), B2 = new THREE.Vector3(), C = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  // 나무 · 바위
  for (const name of ["nature", "paths"]) scene.getObjectByName(name).traverse((o) => {
    const rock = o.material === PMAT.stone; if (!o.isInstancedMesh || o.userData.small || !o.castShadow || (name === "paths" && !rock)) return;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I); I.decompose(P, Q, S); const r = rock ? Math.max(S.x, S.z) * .82 : .32 * S.x; gridAdd(WALK.rounds, P.x - r - 1, P.z - r - 1, P.x + r + 1, P.z + r + 1, { x: P.x, z: P.z, r, top: rock ? P.y + S.y * .7 : P.y + 6 }); }
  });
  // 건물 · 마당 · 말뚝 · 다리 난간
  const meshes = [], collect = (o, only) => { if (!o || o === STN.train) return; if (o.isMesh && !o.isSkinnedMesh && o.geometry && (!only || o.material === only)) meshes.push(o); for (const k of o.children) collect(k, only); };
  collect(scene.getObjectByName("buildings")); for (const g of BLD.pick) collect(g); collect(scene.getObjectByName("plots")); collect(scene.getObjectByName("paths"), PMAT.mint);
  for (const o of new Set(meshes)) {
    const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (!mat || mat.blending === THREE.AdditiveBlending) continue;
    if (o.isInstancedMesh && !o.castShadow && o.parent && o.parent.name === "plots") continue;   // 빈터의 줄 · 깃발은 지나가요(열차에서 빈터 안에 내려도 안 갇히게). 말뚝은 막아요
    const p = o.geometry.attributes.position, x = o.geometry.index, n = x ? x.count : p.count, count = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < count; k++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); }
      for (let i = 0; i + 2 < n; i += 3) {
        A.fromBufferAttribute(p, x ? x.getX(i) : i).applyMatrix4(M); B2.fromBufferAttribute(p, x ? x.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(p, x ? x.getX(i + 2) : i + 2).applyMatrix4(M);
        voxTriangle(A, B2, C); if ((i & 255) === 0) await rest();
      }
      await rest();
    }
  }
  WALK.ready = true; WALK.stats = { ms: Math.round(performance.now() - t0), cells: WALK.vox.size, meshes: meshes.length };
}

/* ---------- 설 수 있는지 ---------- */
function stripsAt(x, z) {   // 이 자리를 덮는 길 · 다리 · 철길: [{ top, bottom, kind }]
  const near = new Map();   // 같은 길에서는 가장 가까운 조각만. 비탈길의 앞쪽(더 높은) 조각을 머리 위 다리로 잘못 보지 않게
  for (const s of gridGet(WALK.strips, x, z)) {
    const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], t = clamp(((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const d = Math.hypot(x - s.a[0] - dx * t, z - s.a[1] - dz * t), old = near.get(s.id);
    if (d <= s.hw && (!old || d < old.d)) { const top = mix(s.a[2], s.b[2], t) + s.top; near.set(s.id, { d, top, bottom: top - s.thick, kind: s.kind }); }
  }
  return [...near.values()];
}
/* 발 높이 y에서 (x, z)로 갈 수 있으면 새 발 높이, 못 가면 null */
function standAt(x, z, y) {
  const g = groundAt(x, z), reach = y + WK.step; let best = -Infinity;
  if (g > WK.shore) { if (g > reach) return null; best = g; }
  const strips = stripsAt(x, z);
  for (const s of strips) if (s.top <= reach && !(s.kind === "rail" && g < WK.shore)) best = Math.max(best, s.top);   // 바다 위 철길은 위험해서 못 가요
  for (const [ox, oz] of [[0, 0], [.12, 0], [-.12, 0], [0, .12], [0, -.12]]) for (const h of WALK.vox.get(voxKey(x + ox, z + oz)) || []) if (h <= reach && h > best && h > y - WK.drop) best = h;
  if (best === -Infinity || y - best > WK.drop) return null;
  for (const s of strips) if (s.top > best + WK.step && s.bottom < best + WK.tall) return null;
  for (let k = 0; k < 9; k++) {
    const a = k * Math.PI / 4, r = k < 8 ? WK.r : 0;
    for (const h of WALK.vox.get(voxKey(x + Math.cos(a) * r, z + Math.sin(a) * r)) || []) if (h > best + WK.step && h < best + WK.tall) return null;
  }
  for (const o of gridGet(WALK.rounds, x, z)) if (o.top > best + WK.step && Math.hypot(x - o.x, z - o.z) < o.r + WK.r) return null;
  for (const f of FRIENDS) if (f.root.visible && Math.hypot(x - f.root.position.x, z - f.root.position.z) < 1.05) return null;
  for (const p of PONDS) if (Math.hypot(x - p.x, z - p.z) < p.r * .95 + WK.r && best < p.h + .3) return null;
  return best;
}
function topAt(x, z) { let h = groundAt(x, z); for (const s of stripsAt(x, z)) if (s.kind !== "rail" || h > WK.shore) h = Math.max(h, s.top); return h; }
function freeSpot(x, z, y) {   // 가까운 설 수 있는 자리 (안에서 바깥으로 돌며 찾아요)
  for (let r = 0; r < 90; r += r < 6 ? .5 : 2) { const n = r ? Math.ceil(r * 4) : 1;
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = standAt(px, pz, r === 0 && Number.isFinite(y) ? y : topAt(px, pz)); if (h !== null) return { x: px, y: h, z: pz }; } }
  return null;
}
function walkMove(dx, dz) {
  const len = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(len / .09)), W = WALK; let moved = 0;
  const stuck = standAt(W.x, W.z, W.y) === null;
  for (let i = 0; i < n; i++) {
    const sx = dx / n, sz = dz / n, go = (mx, mz) => {
      const x = W.x + mx, z = W.z + mz, d = Math.hypot(mx, mz); if (d < 1e-5) return false;
      let h = standAt(x, z, W.y);
      if (h !== null) { const g0 = groundAt(W.x, W.z), g1 = groundAt(x, z); if (Math.abs(h - g1) < .02 && g1 - g0 > d * 1.25) h = null; }   // 너무 가파른 비탈
      if (h === null && stuck && groundAt(x, z) > WK.shore) h = topAt(x, z);   // 끼어 있으면 빠져나올 수 있게
      if (h === null) return false; W.x = x; W.z = z; W.y = h; moved += d; return true;
    };
    if (go(sx, sz)) continue;
    let ok = false;   // 벽을 따라 미끄러지기
    for (const a of [.5, -.5, 1, -1, 1.35, -1.35]) { const k = Math.cos(a), c = k * k, s = Math.sin(a) * k; if (go(sx * c - sz * s, sx * s + sz * c)) { ok = true; break; } }
    if (!ok) break;
  }
  return moved;
}

/* ---------- 누구로 걸을지 ---------- */
function walkChoices() {   // 시작 동물 6 + 공방에서 꾸민 친구(같은 주소의 공방에 저장했을 때)
  const out = Object.entries(CRIT_PRESETS).map(([k, v]) => ({ id: k, name: v.name, kind: k, over: {} }));
  try { const s = JSON.parse(localStorage.getItem("g2.studio.v7") || "null"); if (Array.isArray(s)) s.forEach((q, i) => { if (q && Object.hasOwn(CRIT_PRESETS, q.kind) && q.over && Object.keys(q.over).length) out.push({ id: "studio" + i, name: "공방 친구 " + (i + 1), kind: q.kind, over: q.over }); }); } catch (e) { /* 공방 설정을 못 읽으면 시작 동물만 */ }
  return out;
}
function setWho(id) {
  const list = walkChoices(), q = list.find((c) => c.id === id) || list.find((c) => c.id === "squirrel"), W = WALK;
  if (W.c) { scene.remove(W.c.root); W.c.dispose(); }
  const p = critParams(q.kind, { ...q.over, unit: .46, blinkSeed: 7.3 }); if (q.over.eyeK) p.eyeR *= q.over.eyeK; if (q.over.tailK) p.tailSize = q.over.tailK;
  W.who = q.id; W.c = makeCritter(p); W.c.root.visible = W.on; scene.add(W.c.root); $("walkWho").textContent = q.name + " ↻";
  hideTwin();
}
function hideTwin() { ["squirrel", "puppy"].forEach((k, i) => { if (FRIENDS[i]) FRIENDS[i].root.visible = !(WALK.on && WALK.who === k); }); }   // 마당에 같은 친구가 둘이 되지 않게
function walkSave() { try { localStorage.setItem("g2.walk.v1", JSON.stringify({ who: WALK.who, x: +WALK.x.toFixed(2), y: +WALK.y.toFixed(2), z: +WALK.z.toFixed(2), face: +WALK.face.toFixed(2) })); } catch (e) { /* 저장할 수 없어도 걸을 수 있어요 */ } }
function walkLoad() { try { const s = JSON.parse(localStorage.getItem("g2.walk.v1") || "null"); return s && [s.x, s.y, s.z].every(Number.isFinite) ? s : null; } catch (e) { return null; } }

/* ---------- 시작 · 그만 ---------- */
function walkHome() {   // 집 앞: 같은 친구로 걸으면 그 친구가 서 있던 자리에서 (남은 친구가 카메라 앞을 가리지 않게), 아니면 두 친구보다 조금 앞
  const s = HOME.ext ? HOME.ext.spot : new THREE.Vector3(CAM.tx, 0, CAM.tz), a = HOME.ext ? HOME.ext.face : 0, f = FRIENDS[["squirrel", "puppy"].indexOf(WALK.who)];
  if (f) return { x: f.root.position.x + Math.sin(a) * .5, z: f.root.position.z + Math.cos(a) * .5, face: a };
  return { x: s.x + Math.sin(a) * 1.9, z: s.z + Math.cos(a) * 1.9, face: a };
}
async function startWalk(at) {
  const W = WALK; if (W.on || W.loading || BLD.inside) return;
  if (!W.ready) { W.loading = true; $("walkBtn").disabled = true; toast("걸을 준비를 하고 있어요…"); try { await prepareWalk(); } catch (e) { console.error(e); toast("걸을 준비를 하다 문제가 생겼어요"); return; } finally { W.loading = false; $("walkBtn").disabled = false; } }
  if (BLD.inside || CAM.drive) return;
  beginWalk(at);
}
function beginWalk(at) {
  const W = WALK, saved = walkLoad();
  if (!W.c) setWho((saved && saved.who) || "squirrel");
  const want = at || saved || walkHome(), home = walkHome();
  W.on = true; hideTwin(); W.on = false;   // 자리를 찾기 전에 같은 친구부터 숨겨요
  const s = freeSpot(want.x, want.z, want.y) || freeSpot(home.x, home.z); if (!s) { hideTwin(); toast("걸을 수 있는 자리를 찾지 못했어요"); return; }
  Object.assign(W, { on: true, x: s.x, y: s.y, z: s.z, showY: s.y, speed: 0, near: null }); if (Number.isFinite(want.face)) W.face = want.face;
  clearWalkInput(); hideBCard(); hideHint();
  W.c.root.visible = true;
  CAM.anim = null; CAM.yaw = W.face + Math.PI * .86; CAM.pitch = .3; CAM.dist = W.camD = MOBILE ? 7.5 : 6.5;
  document.body.classList.add("walking"); $("walkBar").hidden = false; $("walkBtn").textContent = "그만 걷기";
  toast(MOBILE ? "왼쪽 조이스틱으로 걷고, 화면을 끌어 둘러봐요" : "WASD로 걷기 · Shift로 달리기 · 끌어서 둘러보기");
}
function stopWalk() {
  const W = WALK; if (!W.on) return; if (FSH.on) fshStop(true); walkSave(); W.on = false; clearWalkInput(); showAct(null);
  if (W.c) W.c.root.visible = false; hideTwin();
  document.body.classList.remove("walking"); $("walkBar").hidden = true; $("walkBtn").textContent = "걸어 다니기";
  CAM.pitch = Math.max(CAM.pitch, .35); CAM.dist = Math.max(CAM.dist, 16);
}
/* 트럭 · 열차: 걷다가 탔으면 내린 자리에서 다시 걸어요 */
function walkDepart() { if (WALK.on) { stopWalk(); WALK.riding = true; } }
function walkArrive(x, z) { if (!WALK.riding) return; WALK.riding = false; if (WALK.ready) beginWalk({ x, z }); }

/* ---------- 문 앞에서 들어가기 ---------- */
function walkDoor(b) {
  if (b.id === "truck") return STN.truck ? { x: STN.truck.position.x, z: STN.truck.position.z, r: 3.6 } : null;   // 트럭은 exterior가 따로 없어요
  if (!b.ext) return null;
  if (b.ext.walkDoor) return { x: b.ext.walkDoor.x, z: b.ext.walkDoor.z, r: 2.4 };
  if (b.ext.door) { const a = b.ext.doorYaw || 0, k = WALK_BACK[b.id] ?? 7.4; return { x: b.ext.door.x - Math.sin(a) * k, z: b.ext.door.z - Math.cos(a) * k, r: 2.4 }; }
  return null;
}
function showAct(b) {
  if (WALK.near === b) return; WALK.near = b; const el = $("walkAct"); el.hidden = !b;
  if (b) { el.querySelector("b").textContent = b.name; el.querySelector("span").textContent = b.actionLabel || "들어가기"; }
}
function walkAct() {
  const b = WALK.near; if (!b || !WALK.on || BLD.inside || performance.now() < WALK.busy) return;
  WALK.busy = performance.now() + 1800; clearWalkInput(); hideBCard();
  if (b.action) { b.action(); return; }
  if (b.ext.doorYaw != null) { WALK.face = b.ext.doorYaw; CAM.yaw = b.ext.doorYaw + .35; }   // 나올 때 문을 등지고 서요
  walkSave(); showAct(null); enterBuilding(b.id);
}

/* ---------- 매 프레임 ---------- */
function clearWalkInput() { WALK.keys.clear(); WALK.stick.x = WALK.stick.y = 0; const k = $("stickKnob"); if (k) k.style.transform = ""; }
function walkUpdate(dt, now) {
  const W = WALK; if (!W.on || CAM.drive) return;
  const K = W.keys, has = (...a) => a.some((k) => K.has(k)), free = now > W.busy && !FSH.on;   // 낚시하는 동안은 서 있어요 (82_fishing)
  let r = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft") + W.stick.x, f = has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown") + W.stick.y, m = Math.hypot(r, f);
  if (!free || m < .12) { r = f = m = 0; } else if (m > 1) { r /= m; f /= m; m = 1; }
  const run = has("ShiftLeft", "ShiftRight") || Math.hypot(W.stick.x, W.stick.y) > .92, top = run ? WK.run : WK.walk, want = m * top;
  W.speed = mix(W.speed, want, Math.min(1, dt * (want > W.speed ? 9 : 14))); if (W.speed < .02) W.speed = 0;
  let moved = 0;
  if (m) {
    const s = Math.sin(CAM.yaw), c = Math.cos(CAM.yaw), dx = (-s * f + c * r) / m, dz = (-c * f - s * r) / m;
    moved = walkMove(dx * W.speed * dt, dz * W.speed * dt);
    let turn = (Math.atan2(dx, dz) - W.face) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2;
    W.face += turn * Math.min(1, dt * 11); CAM.yaw -= r * dt * .55;   // 옆으로 걸으면 카메라도 천천히 따라 돌아요
  }
  const real = dt > 0 ? moved / dt : 0; W.gait = mix(W.gait || 0, clamp(real / WK.walk, 0, 1), Math.min(1, dt * 10)); W.phase += moved * 3.5;
  W.showY = Math.abs(W.y - W.showY) > 2 ? W.y : mix(W.showY, W.y, Math.min(1, dt * 14));
  W.c.root.position.set(W.x, W.showY + .02, W.z); W.c.root.rotation.y = W.face; W.c.animate(now / 1000, { speed: W.gait, phase: W.phase });
  let near = null, nd = 1e9; for (const b of BUILDINGS) { const d = walkDoor(b); if (!d) continue; const q = Math.hypot(W.x - d.x, W.z - d.z); if (q < d.r && q < nd) { nd = q; near = b; } }
  if (!near && free) near = fshSpotNear();   // 바다를 보고 서면 「낚시하기」
  showAct(free ? near : null);
  if (now - W.savedAt > 4000) { W.savedAt = now; walkSave(); }
}
function camBlocked(x, y, z) {
  if (y < Math.max(groundAt(x, z), 0) + .3) return true;
  for (const s of stripsAt(x, z)) if (y > s.bottom - .15 && y < s.top + .3) return true;
  let n = 0; for (const [ox, oz] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) if ((WALK.vox.get(voxKey(x + ox, z + oz)) || []).some((h) => Math.abs(h - y) < .14)) n++;
  return n >= 3;   // 빨랫줄 · 말뚝처럼 가는 것은 지나쳐요
}
function walkCam(dt) {   // 따라가는 카메라: 벽 · 땅 · 다리에 막히면 바로 다가가고, 트이면 천천히 물러나요
  const W = WALK; CAM.pitch = clamp(CAM.pitch, -.05, 1.25); CAM.dist = clamp(CAM.dist, 2.6, 18);
  const ty = W.showY + .95, cp = Math.cos(CAM.pitch), ux = Math.sin(CAM.yaw) * cp, uy = Math.sin(CAM.pitch), uz = Math.cos(CAM.yaw) * cp;
  let far = CAM.dist; for (let s = .5; s <= CAM.dist; s += .15) if (camBlocked(W.x + ux * s, ty + uy * s, W.z + uz * s)) { far = Math.max(1.1, s - .3); break; }
  W.camD = far < W.camD ? far : mix(W.camD, far, Math.min(1, dt * 4));
  CAM.tx = W.x; CAM.tz = W.z; CAM.ty = W.showY;
  camera.position.set(W.x + ux * W.camD, ty + uy * W.camD, W.z + uz * W.camD); camera.lookAt(W.x, ty, W.z);
}

/* ---------- 단추 · 키 · 조이스틱 ---------- */
function bindWalk() {
  $("walkBtn").onclick = () => (WALK.on ? stopWalk() : startWalk());
  $("walkWho").onclick = () => { const list = walkChoices(), i = list.findIndex((c) => c.id === WALK.who); setWho(list[(i + 1) % list.length].id); walkSave(); };
  $("walkHome").onclick = () => { const h = walkHome(), s = freeSpot(h.x, h.z); if (s) { Object.assign(WALK, { x: s.x, y: s.y, z: s.z, showY: s.y, face: h.face }); CAM.yaw = h.face + Math.PI * .86; } };
  $("walkAct").onclick = walkAct;
  const MOVE = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "ShiftLeft", "ShiftRight"];
  addEventListener("keydown", (e) => {
    if (!WALK.on || BLD.inside || CAM.drive || e.ctrlKey || e.metaKey || e.altKey || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (MOVE.includes(e.code)) { WALK.keys.add(e.code); e.preventDefault(); } else if (e.code === "KeyE" && !e.repeat) walkAct();
  });
  addEventListener("keyup", (e) => WALK.keys.delete(e.code));
  addEventListener("blur", clearWalkInput); document.addEventListener("visibilitychange", () => { if (document.hidden) clearWalkInput(); });
  addEventListener("pagehide", () => { if (WALK.on) walkSave(); });
  const st = $("stick"), knob = $("stickKnob"); let id = null;
  const move = (e) => { const b = st.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / (R * .72), y = (e.clientY - b.top - R) / (R * .72); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } WALK.stick.x = x; WALK.stick.y = -y; knob.style.transform = `translate(${x * R * .5}px, ${y * R * .5}px)`; };
  st.addEventListener("pointerdown", (e) => { if (id !== null) return; id = e.pointerId; st.setPointerCapture(id); move(e); e.preventDefault(); });
  st.addEventListener("pointermove", (e) => { if (e.pointerId === id) move(e); });
  const end = (e) => { if (e.pointerId !== id) return; id = null; WALK.stick.x = WALK.stick.y = 0; knob.style.transform = ""; };
  st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end); st.addEventListener("lostpointercapture", end);
}
