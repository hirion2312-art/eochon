/* ===================== 건물 안에서 걷기 =====================
   모든 건물 안에서 내 캐릭터로 걸어 다녀요. 섬에서 걷다가 들어오면 바로 걷고, 아니면 안 화면의 「걸어 보기」를 눌러요.
   - 막는 것: 안 장면의 모양을 20cm 칸으로 나눠(IW.vox) 발 높이와 견줘요(섬 걷기와 같은 WK.step · WK.tall). 잘라 보기로 숨긴 벽도 막아요.
     창밖 그림(MeshBasicMaterial) · 바깥 땅은 빼요. 걸을 수 있는 곳은 벽 그룹들을 감싼 네모 안이에요.
   - 사람(NPC)은 동그라미로 막아요(SkinnedMesh의 뿌리 자리).
   - 카메라: 안 카메라(벽 잘라 보기)의 바라보는 곳을 내 캐릭터로 옮겨요. 끌기 · 휠은 그대로.
   - 문 앞(I.walkStart, 없으면 앞벽 가운데)에 가면 「나가기」, 고를 수 있는 물건(I.pickables) 옆에 가면 「고르기」(E · 단추). */
const IW = { on: false, c: null, I: null, x: 0, y: 0, z: 0, showY: 0, face: Math.PI, speed: 0, phase: 0, gait: 0, vox: null, box: null, npcs: [], near: null, busy: 0 };

function inWalkPrepare(I) {
  const vox = new Map(), S = I.scene; S.updateMatrixWorld(true);
  const put = (x, y, z) => { const k = voxKey(x, z), h = Math.round(y * 20) / 20, a = vox.get(k); if (!a) vox.set(k, [h]); else if (!a.includes(h)) a.push(h); };
  const tri = (a, b, c) => { const D = .12, nu = Math.max(1, Math.ceil(a.distanceTo(b) / D)), nv = Math.max(1, Math.ceil(Math.max(a.distanceTo(c), b.distanceTo(c)) / D));
    for (let j = 0; j <= nv; j++) { const v = j / nv, n = Math.max(1, Math.ceil(nu * (1 - v))); for (let i = 0; i <= n; i++) { const u = (i / n) * (1 - v), w = 1 - u - v; put(a.x * w + b.x * u + c.x * v, a.y * w + b.y * u + c.y * v, a.z * w + b.z * u + c.z * v); } } };
  // 걸을 수 있는 네모: 벽 그룹들을 감싼 상자(안쪽으로 조금)
  const box = new THREE.Box3(); for (const w of I.walls || []) box.expandByObject(w.full);
  if (box.isEmpty()) box.set(new THREE.Vector3(-4, 0, -3), new THREE.Vector3(4, 3, 3));
  const M = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), IM = new THREE.Matrix4();
  S.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.geometry || o.userData.noWalk) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (!mat || mat.isMeshBasicMaterial || mat.blending === THREE.AdditiveBlending) return;
    let skip = false; for (let p = o; p; p = p.parent) if (p.userData.noWalk || p.userData.critter) { skip = true; break; } if (skip) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if (bb.max.y < -.15 || bb.min.x > box.max.x + .5 || bb.max.x < box.min.x - .5 || bb.min.z > box.max.z + .5 || bb.max.z < box.min.z - .5) return;   // 바깥 땅 · 멀리 있는 것
    const p = g.attributes.position, x = g.index, n = x ? x.count : p.count, count = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < count; k++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiply(IM); }
      for (let i = 0; i + 2 < n; i += 3) { A.fromBufferAttribute(p, x ? x.getX(i) : i).applyMatrix4(M); B.fromBufferAttribute(p, x ? x.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(p, x ? x.getX(i + 2) : i + 2).applyMatrix4(M); tri(A, B, C); } }
  });
  // 사람: 장면 바로 아래 뿌리 중 SkinnedMesh를 품은 것
  const npcs = []; for (const r of S.children) { let sk = false; r.traverse((o) => { if (o.isSkinnedMesh) sk = true; }); if (sk) npcs.push(r); }
  IW.vox = vox; IW.box = box.expandByScalar(-.28); IW.npcs = npcs;
}
function inStand(x, z, y) {
  const b = IW.box; if (x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z) return null;
  const reach = y + WK.step; let best = -Infinity;
  for (const [ox, oz] of [[0, 0], [.1, 0], [-.1, 0], [0, .1], [0, -.1]]) for (const h of IW.vox.get(voxKey(x + ox, z + oz)) || []) if (h <= reach && h > best && h > y - 1.2) best = h;
  if (best === -Infinity) return null;
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (const h of IW.vox.get(voxKey(x + Math.cos(a) * WK.r, z + Math.sin(a) * WK.r)) || []) if (h > best + WK.step && h < best + WK.tall) return null; }
  for (const h of IW.vox.get(voxKey(x, z)) || []) if (h > best + WK.step && h < best + WK.tall) return null;
  const P = new THREE.Vector3(); for (const r of IW.npcs) { r.getWorldPosition(P); if (Math.hypot(x - P.x, z - P.z) < .42) return null; }
  return best;
}
function inFree(x, z) { for (let r = 0; r < 8; r += .25) { const n = r ? Math.ceil(r * 8) : 1; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = inStand(px, pz, .3); if (h !== null) return { x: px, y: h, z: pz }; } } return null; }
function inWalkStart() {
  const I = BLD.inside; if (!I || IW.on) return;
  if (IW.I !== I) { inWalkPrepare(I); IW.I = I; }
  const st = I.walkStart || { x: (IW.box.min.x + IW.box.max.x) / 2, z: IW.box.max.z - .7 }, s = inFree(st.x, st.z); if (!s) { toast("걸을 자리를 찾지 못했어요"); return; }
  if (!IW.c) { const list = walkChoices(), q = list.find((c) => c.id === WALK.who) || list.find((c) => c.id === "squirrel"); const p = critParams(q.kind, { ...q.over, unit: .46, blinkSeed: 7.3 }); if (q.over.eyeK) p.eyeR *= q.over.eyeK; if (q.over.tailK) p.tailSize = q.over.tailK; IW.c = makeCritter(p); IW.c.root.userData.critter = true; }
  I.scene.add(IW.c.root); Object.assign(IW, { on: true, x: s.x, y: s.y, z: s.z, showY: s.y, face: Math.PI, speed: 0, near: null, start: { x: s.x, z: s.z } });
  I.target0 = I.target0 || I.target.clone(); I.view.tDist = Math.min(I.view.tDist, 7.5); I.view.tPitch = Math.min(I.view.tPitch, .62);
  document.body.classList.add("inwalk"); $("inWalkBtn").textContent = "그만 걷기"; clearWalkInput();
  toast(MOBILE ? "조이스틱으로 걷고 물건 옆에서 「고르기」" : "WASD로 걷기 · 물건 옆에서 E로 고르기 · 문 앞에서 E로 나가기");
}
function inWalkStop(keepBody) {
  if (!IW.on) return; IW.on = false; const I = IW.I; document.body.classList.remove("inwalk"); inShowAct(null); clearWalkInput();
  if ($("inWalkBtn")) $("inWalkBtn").textContent = "걸어 보기";
  if (I && I.target0) { I.target.copy(I.target0); I.view.tDist = I.dist0 ?? I.view.tDist; I.view.tPitch = I.pitch0 ?? I.view.tPitch; }
  if (IW.c && !keepBody) { if (IW.c.root.parent) IW.c.root.parent.remove(IW.c.root); }
}
function inWalkLeave() {   // 건물을 나갈 때(장면이 사라져요): 몸은 다음에 다시 써요
  inWalkStop(); IW.I = null; IW.vox = null;
}
function inShowAct(a) {
  if (IW.near === a) return; IW.near = a; const el = $("inAct"); if (!el) return; el.hidden = !a;
  if (a) { el.querySelector("b").textContent = a.name; el.querySelector("span").textContent = a.label; }
}
function inAct() {
  const a = IW.near; if (!a || performance.now() < IW.busy) return; IW.busy = performance.now() + 500;
  if (a.exit) { exitBuilding(); return; }
  if (a.obj && IW.I && IW.I.onPick) IW.I.onPick(a.obj);
}
function inWalkUpdate(dt) {
  const I = BLD.inside; if (!IW.on || !I || IW.I !== I) return;
  if (IX.paper) { IW.c.animate(performance.now() / 1000, { speed: 0, phase: IW.phase }); return; }   // 종이를 쓰는 동안은 서 있어요
  const now = performance.now(), K = WALK.keys, has = (...a) => a.some((k) => K.has(k));
  let r = has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft") + WALK.stick.x, f = has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown") + WALK.stick.y, m = Math.hypot(r, f);
  if (m < .12) { r = f = m = 0; } else if (m > 1) { r /= m; f /= m; m = 1; }
  const run = has("ShiftLeft", "ShiftRight") || Math.hypot(WALK.stick.x, WALK.stick.y) > .92, want = m * (run ? WK.run * .8 : WK.walk * .85);
  IW.speed = mix(IW.speed, want, Math.min(1, dt * (want > IW.speed ? 9 : 14))); if (IW.speed < .02) IW.speed = 0;
  let moved = 0;
  if (m) {
    const yaw = I.view.yaw, s = Math.sin(yaw), c = Math.cos(yaw), dx = (-s * f + c * r) / m, dz = (-c * f - s * r) / m, len = IW.speed * dt, n = Math.max(1, Math.ceil(len / .07));
    for (let i = 0; i < n; i++) {
      const go = (mx, mz) => { const h = inStand(IW.x + mx, IW.z + mz, IW.y); if (h === null) return false; IW.x += mx; IW.z += mz; IW.y = h; moved += Math.hypot(mx, mz); return true; };
      const sx = dx * len / n, sz = dz * len / n; if (go(sx, sz)) continue;
      let ok = false; for (const a of [.5, -.5, 1, -1, 1.35, -1.35]) { const k = Math.cos(a), cc = k * k, ss = Math.sin(a) * k; if (go(sx * cc - sz * ss, sx * ss + sz * cc)) { ok = true; break; } } if (!ok) break;
    }
    let turn = (Math.atan2(dx, dz) - IW.face) % (Math.PI * 2); if (turn > Math.PI) turn -= Math.PI * 2; if (turn < -Math.PI) turn += Math.PI * 2; IW.face += turn * Math.min(1, dt * 11);
  }
  IW.gait = mix(IW.gait, clamp((dt > 0 ? moved / dt : 0) / WK.walk, 0, 1), Math.min(1, dt * 10)); IW.phase += moved * 3.5;
  IW.showY = mix(IW.showY, IW.y, Math.min(1, dt * 14));
  IW.c.root.position.set(IW.x, IW.showY + .01, IW.z); IW.c.root.rotation.y = IW.face; IW.c.setLight(1); IW.c.animate(now / 1000, { speed: IW.gait, phase: IW.phase });
  I.target.lerp(new THREE.Vector3(IW.x, IW.showY + .8, IW.z), Math.min(1, dt * 6));
  // 할 수 있는 것: 물건 고르기 · 문 앞 나가기
  let act = null, nd = 1.35; const P = new THREE.Vector3();
  for (const o of I.pickables || []) { o.getWorldPosition(P); const d = Math.hypot(IW.x - P.x, IW.z - P.z); if (d < nd) { nd = d; act = { obj: o, name: o.userData.label || "물건", label: "고르기" }; } }
  if (!act && Math.hypot(IW.x - IW.start.x, IW.z - IW.start.z) < .9 && moved === 0 && IW.speed === 0 && now > IW.busy) act = { exit: true, name: I.title || "밖", label: "나가기" };
  inShowAct(act);
}
function bindInsideWalk() {
  $("inWalkBtn").onclick = () => (IW.on ? inWalkStop() : inWalkStart());
  $("inAct").onclick = inAct;
  const MOVE = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight", "ShiftLeft", "ShiftRight"];
  addEventListener("keydown", (e) => {
    if (!BLD.inside || !IW.on || e.ctrlKey || e.metaKey || e.altKey || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (MOVE.includes(e.code)) { WALK.keys.add(e.code); e.preventDefault(); } else if (e.code === "KeyE" && !e.repeat) inAct();
  });
}
