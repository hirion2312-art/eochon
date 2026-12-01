/* ===================== 카메라 · 조작 · 둘러보기 · 들어오는 길 =====================
   궤도 카메라: 끌기 = 돌리기, 오른쪽 끌기(또는 두 손가락) = 옮기기, 휠(또는 집기) = 가까이/멀리, WASD · QE.
   섬 단추를 누르면 그 섬으로 부드럽게 날아가요. 「들어오는 길」은 기사님 트럭 자리에서 보는 장면. */
let renderer = null, scene = null, camera = null, sunL = null, hemi = null;
const CAM = { tx: 20, ty: 0, tz: 60, yaw: 0, pitch: .96, dist: 1300, anim: null, drive: null };
const PRESETS = [];
function islandCenter(i) { const p = ISL[i]; let x = 0, z = 0; for (const q of p) { x += q[0]; z += q[1]; } return [x / p.length, z / p.length]; }
function makePresets() {
  PRESETS.push({ id: "all", name: "군도 전체", x: 20, z: 60, dist: 1300, pitch: .96, yaw: 0 });
  const tune = { main: [300, .62, .35], port: [230, .6, -.4], station: [190, .62, -.6], farm: [230, .6, .7], sand: [200, .6, .2], sun: [120, .55, .9], star: [120, .58, .5], light: [100, .6, -.8] };
  ISLE_OF_POLY.forEach((k, i) => { const [x, z] = islandCenter(i), t = tune[k]; PRESETS.push({ id: k, name: ISLES[k].name, x, z, dist: t[0], pitch: t[1], yaw: t[2] }); });
  const order = ["all", "main", "port", "farm", "sand", "station", "sun", "star", "light"]; PRESETS.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const me = LOTS.find((l) => l.mine); if (me) PRESETS.push({ id: "home", name: "내 집", x: HOME.ext ? HOME.ext.spot.x : me.x, z: HOME.ext ? HOME.ext.spot.z : me.z, dist: 30, pitch: .42, yaw: HOME.ext ? HOME.ext.face + .5 : .55 });
}
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function goTo(p, dur = 2.2) {
  stopDrive(); stopWalk();
  let dy = (p.yaw - CAM.yaw) % (Math.PI * 2); if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
  CAM.anim = { t: 0, dur, from: { tx: CAM.tx, tz: CAM.tz, yaw: CAM.yaw, pitch: CAM.pitch, ld: Math.log(CAM.dist) }, to: { tx: p.x, tz: p.z, yaw: CAM.yaw + dy, pitch: p.pitch, ld: Math.log(p.dist) } };
  document.querySelectorAll("#isleBar button").forEach((b) => b.classList.toggle("on", b.dataset.id === p.id));
}
function camUpdate(dt) {
  if (CAM.anim) {
    const a = CAM.anim; a.t += dt / a.dur; const k = ease(Math.min(1, a.t)), lift = Math.sin(Math.PI * Math.min(1, a.t)) * .35;
    CAM.tx = mix(a.from.tx, a.to.tx, k); CAM.tz = mix(a.from.tz, a.to.tz, k); CAM.yaw = mix(a.from.yaw, a.to.yaw, k); CAM.pitch = mix(a.from.pitch, a.to.pitch, k);
    CAM.dist = Math.exp(mix(a.from.ld, a.to.ld, k) + lift * Math.abs(a.to.ld - a.from.ld) * .5); if (a.t >= 1) CAM.anim = null;
  }
  if (CAM.drive) return driveUpdate(dt);
  if (WALK.on) return walkCam(dt);
  CAM.pitch = clamp(CAM.pitch, .06, 1.48); CAM.dist = clamp(CAM.dist, 6, 1500);
  CAM.tx = clamp(CAM.tx, WB.x0 + 40, WB.x0 + WB.w - 40); CAM.tz = clamp(CAM.tz, WB.z0 + 40, WB.z0 + WB.d - 40);
  const gy = Math.max(groundAt(CAM.tx, CAM.tz), 0); CAM.ty = mix(CAM.ty, gy, Math.min(1, dt * 4));
  const cp = Math.cos(CAM.pitch), x = CAM.tx + Math.sin(CAM.yaw) * cp * CAM.dist, z = CAM.tz + Math.cos(CAM.yaw) * cp * CAM.dist;
  let y = CAM.ty + Math.sin(CAM.pitch) * CAM.dist; const floor = Math.max(groundAt(x, z), 0) + 2; if (y < floor) y = floor;
  camera.position.set(x, y, z); camera.lookAt(CAM.tx, CAM.ty + Math.min(3, CAM.dist * .02), CAM.tz);
}
/* ---------- 조작 ---------- */
function bindControls(el) {
  const ptrs = new Map(); let mode = null, last = null, pinch = null;
  const stopAuto = () => { if (CAM.anim) CAM.anim = null; };
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("pointerdown", (e) => { if (BLD.inside) return; el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); mode = e.button === 2 || e.shiftKey ? "pan" : "rot"; last = { x: e.clientX, y: e.clientY }; pinch = null; stopAuto(); hideHint(); });
  el.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (CAM.drive || BLD.inside) return;
    if (ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (pinch) { CAM.dist *= pinch.d / Math.max(1, d); if (!WALK.on) pan(m.x - pinch.m.x, m.y - pinch.m.y); } pinch = { d, m }; return;
    }
    const dx = e.clientX - last.x, dy = e.clientY - last.y; last = { x: e.clientX, y: e.clientY };
    if (mode === "rot" || WALK.on) { CAM.yaw -= dx * .0052; CAM.pitch += dy * .0042; } else pan(dx, dy);
  });
  const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) mode = null; else { const p = [...ptrs.values()][0]; last = { x: p.x, y: p.y }; } };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  el.addEventListener("wheel", (e) => { e.preventDefault(); if (BLD.inside) return; stopAuto(); if (!CAM.drive) CAM.dist *= Math.exp(e.deltaY * .0011); hideHint(); }, { passive: false });
  const keys = new Set(); addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || BLD.inside) return; keys.add(e.key.toLowerCase()); if (e.key === "Escape") stopDrive(); });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  CAM.keys = keys;
}
function pan(dx, dy) { const k = CAM.dist * .0016, s = Math.sin(CAM.yaw), c = Math.cos(CAM.yaw); CAM.tx -= (dx * c + dy * s) * k; CAM.tz -= (-dx * s + dy * c) * k; }
function keyUpdate(dt) {
  const K = CAM.keys; if (!K || !K.size || CAM.drive || WALK.on) return;
  const v = CAM.dist * .9 * dt, s = Math.sin(CAM.yaw), c = Math.cos(CAM.yaw); let f = 0, r = 0;
  if (K.has("w") || K.has("arrowup")) f += 1; if (K.has("s") || K.has("arrowdown")) f -= 1; if (K.has("d") || K.has("arrowright")) r += 1; if (K.has("a") || K.has("arrowleft")) r -= 1;
  if (f || r) { CAM.anim = null; CAM.tx += (-s * f + c * r) * v; CAM.tz += (-c * f - s * r) * v; }
  if (K.has("q")) CAM.yaw += dt * 1.2; if (K.has("e")) CAM.yaw -= dt * 1.2; if (K.has("r")) CAM.dist *= 1 - dt; if (K.has("f")) CAM.dist *= 1 + dt;
}
/* ---------- 들어오는 길 (기사님 트럭 자리) ---------- */
function startDrive() {
  walkDepart();
  const prof = ROADS[0].prof, c = [0]; for (let i = 1; i < prof.length; i++) c.push(c[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
  const views = PLAN.views.map(([mx, my, deg, title, line]) => { const [x, z] = W2([mx, my]); let bi = 0, bd = 1e9; prof.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; bi = i; } }); const a = deg * Math.PI / 180; return { s: c[bi], dx: Math.cos(a), dz: Math.sin(a), title, line }; });
  CAM.anim = null; CAM.drive = { prof, c, s: 14, views, look: null, len: c[c.length - 1], cap: -1 };
  document.body.classList.add("driving"); $("driveBtn").textContent = "그만 보기";
}
function stopDrive() { if (!CAM.drive) return; const D = CAM.drive; CAM.drive = null; if (D.onEnd) { document.body.classList.remove("driving"); $("driveBtn").textContent = "들어오는 길 보기"; showCaption(null); D.onEnd(D); return; } document.body.classList.remove("driving"); $("driveBtn").textContent = "들어오는 길 보기"; showCaption(null); walkArrive(CAM.tx, CAM.tz); }
function driveAt(D, s) {
  const { prof, c } = D; s = clamp(s, 0, D.len); let i = 1; while (i < c.length - 1 && c[i] < s) i++;
  const t = (s - c[i - 1]) / ((c[i] - c[i - 1]) || 1), a = prof[i - 1], b = prof[i];
  return { x: mix(a[0], b[0], t), z: mix(a[1], b[1], t), y: mix(a[2], b[2], t), fx: b[0] - a[0], fz: b[1] - a[1] };
}
function driveUpdate(dt) {
  const D = CAM.drive; let w = 0, vi = -1;
  D.views.forEach((v, k) => { const ww = Math.exp(-(((D.s - v.s) / 38) ** 2)); if (ww > w) { w = ww; vi = k; } });
  D.s += (D.speed || 11.1) * (1 - .62 * w) * dt;
  const p = driveAt(D, D.s), ahead = driveAt(D, D.s + 14); let fx = ahead.x - p.x, fz = ahead.z - p.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  let lx = fx, lz = fz; if (vi >= 0) { const v = D.views[vi], k = w * .9; lx = mix(fx, v.dx, k); lz = mix(fz, v.dz, k); const l = Math.hypot(lx, lz) || 1; lx /= l; lz /= l; }
  const want = new THREE.Vector3(p.x + lx * 40, p.y + 1.2 + w * 3, p.z + lz * 40);
  if (!D.look) D.look = want.clone(); D.look.lerp(want, Math.min(1, dt * 2.2));
  camera.position.set(p.x - fx * 1.5, p.y + (D.eye || 2.6), p.z - fz * 1.5); camera.lookAt(D.look);
  CAM.tx = p.x; CAM.tz = p.z;
  const cap = w > .45 ? vi : -1; if (cap !== D.cap) { D.cap = cap; showCaption(cap >= 0 ? D.views[cap] : null, cap); }
  if (D.s >= D.len && D.onEnd) { stopDrive(); return; }
  if (D.s >= D.len) { stopDrive(); if (WALK.on) { toast("다 왔어요. 여기서부터 걸어가요"); return; } const home = PRESETS.find((q) => q.id === "home"); CAM.yaw = Math.atan2(-fx, -fz); CAM.pitch = .2; CAM.dist = 12; CAM.ty = p.y; if (home) goTo(home, 2.6); toast("다 왔어요. 여기가 내 판자집이에요. 집을 누르면 들어갈 수 있어요"); }
}
