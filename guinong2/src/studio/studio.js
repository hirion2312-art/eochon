/* ===================== 캐릭터 공방 =====================
   두 친구를 나란히 세워 두고, 고른 친구를 꾸며요. 강아지 몸 · 머리 · 얼굴 배치가 모든 동물의 기본형(CRIT_BASE)이고,
   「시작 동물」은 그 위에 귀 · 꼬리 · 무늬 · 색을 끼운 묶음일 뿐이에요. 귀 · 꼬리 · 눈 · 눈썹 · 코 · 입 · 표정 · 무늬를 마음대로 섞어요.
   바꾼 값은 이 브라우저에만 저장돼요(localStorage). 「설정 복사」로 값을 꺼낼 수 있어요. */
const SLOTS0 = [{ kind: "squirrel", over: {} }, { kind: "puppy", over: {} }];
const SPOTS = [[-.72, 0, .1], [.72, 0, .1]];
const BODY_SW = ["#fffdf8", "#fcefcf", "#f9dcc8", "#f8e7a6", "#d9efdc", "#d7e8f5", "#e7ddf5", "#f3d1dc", "#c9a27e", "#d9d6d0", "#4a443e"];
const EAR_SW = [null, "#1b1815", "#4a3b32", "#8a6a4e", "#c9a27e", "#f2a865", "#f3d1dc", "#fcefcf", "#d7e8f5", "#fffdf8"];
const MARK_SW = [null, "#4a3b32", "#8a6a4e", "#c98a4b", "#e0a064", "#9aa3ab", "#e58f9e", "#7fa7c9", "#fffdf8"];
const BELLY_SW = ["#fffaf1", "#fbe3c8", "#f4e2c8", "#f8d7d0", "#e8f0dc", "#e3ecf5", "#d9d6d0", "#4a443e"];
const INNER_SW = ["#f4bcc2", "#f6b9ab", "#e58f9e", "#fffaf1", "#f4e2c8", "#1b1815"];
let SLOTS = JSON.parse(JSON.stringify(SLOTS0));
try { const s = JSON.parse(localStorage.getItem("g2.studio.v7") || "null"); if (Array.isArray(s) && s.length === SLOTS0.length) SLOTS = s; } catch (e) { /* 저장 공간을 못 쓰면 처음 값으로 */ }
const save = () => { try { localStorage.setItem("g2.studio.v7", JSON.stringify(SLOTS)); } catch (e) { /* 무시 */ } };
let sel = 0, view = "front", yaw = 0, CAM_OVR = null;
const critters = SLOTS0.map(() => null);

function paramsOf(i) {
  const s = SLOTS[i], base = critParams(s.kind), o = s.over;
  const p = { ...base, ...o };
  p.eyeR = base.eyeR * (o.eyeK ?? 1); p.headH = base.headH * (o.headK ?? 1); if (o.tailK != null) p.tailSize = o.tailK;
  if (o.plump != null) p.bodyW = o.plump;
  if ((o.arms === undefined) && base.arms === null && o.wantArms) p.arms = [[.75, .2], [.75, .2]];
  p.blinkSeed = i * 1.3;
  return p;
}
/* ---------- 3D ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $("gl"), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene(); scene.background = col("#fbf8f1"); scene.fog = new THREE.Fog(0xfbf8f1, 9, 22);
const camera = new THREE.PerspectiveCamera(19, 1, .05, 80);
const stage = new THREE.Group(); scene.add(stage);
{ const paper = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#fbf8f1"; g.fillRect(0, 0, w, h); const R = mulberry(3); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(120,100,70,${R() * .05})`; g.fillRect(R() * w, R() * h, 1.5, 1.5); } g.strokeStyle = "rgba(150,130,100,.08)"; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, true);
  paper.repeat.set(10, 10); const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: paper })); scene.add(floor); }
const blob = canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(70,55,35,.32)"); gr.addColorStop(.6, "rgba(70,55,35,.12)"); gr.addColorStop(1, "rgba(70,55,35,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const shadows = SPOTS.map(([x, , z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.position.set(x, .002, z); m.scale.setScalar(.95); stage.add(m); return m; });
const ring = new THREE.Mesh(new THREE.RingGeometry(.44, .48, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: col("#d6652a"), transparent: true, opacity: .8 })); ring.position.y = .004; stage.add(ring);

function rebuild(i) {
  if (critters[i]) { stage.remove(critters[i].root); critters[i].dispose(); }
  const c = makeCritter(paramsOf(i)); c.root.position.set(...SPOTS[i]); c.root.userData.slot = i; c.root.traverse((o) => { o.userData.slot = i; });
  stage.add(c.root); critters[i] = c;
}
for (let i = 0; i < SLOTS.length; i++) rebuild(i);

/* ---------- 조작 ---------- */
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
$("gl").addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, yaw }; $("gl").setPointerCapture(e.pointerId); });
$("gl").addEventListener("pointermove", (e) => { if (!down) return; yaw = down.yaw + (e.clientX - down.x) * .008; if (view === "spin") setView("front"); });
$("gl").addEventListener("pointerup", (e) => {
  if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) {
    const r = $("gl").getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(critters.map((c) => c.root), true).find((h) => h.object.userData.slot != null && h.object.material && h.object.material.type !== "ShaderMaterial");
    if (hit) select(hit.object.userData.slot);
  }
  down = null;
});
function setView(v) { view = v; document.querySelectorAll("#viewBar [data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === v)); }
document.querySelectorAll("#viewBar [data-view]").forEach((b) => (b.onclick = () => { setView(b.dataset.view); if (b.dataset.view === "front") yaw = 0; }));
$("refBtn").onclick = () => { const f = $("ref"), on = f.hidden; f.hidden = !on; $("refBtn").setAttribute("aria-pressed", String(on)); };

/* ---------- 꾸미기 판 ---------- */
const chipRow = (id, items, isOn, onPick) => { const box = $(id); box.innerHTML = ""; for (const [v, label] of items) { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.classList.toggle("on", isOn(v)); b.onclick = () => onPick(v); box.appendChild(b); } };
const swRow = (id, list, cur, onPick, noneLabel = "몸과 같은 색") => { const box = $(id); box.innerHTML = ""; for (const c of list) { const b = document.createElement("button"); b.type = "button"; if (c) b.style.setProperty("--c", c); else b.className = "none"; b.title = c ? c : noneLabel; b.setAttribute("aria-label", c ? "색 " + c : noneLabel); b.classList.toggle("on", (c || null) === (cur || null)); b.onclick = () => onPick(c); box.appendChild(b); } };
function set(kv) { Object.assign(SLOTS[sel].over, kv); save(); rebuild(sel); panel(); }
function select(i) { sel = i; panel(); }
function setExpr(id) {   // 표정: 표정 묶음 값을 지우고 새로 넣어요 (「기본」은 동물 처음 얼굴로)
  const o = SLOTS[sel].over; for (const k of CRIT_EXPR_KEYS) delete o[k];
  const e = CRIT_EXPRS.find((x) => x[0] === id); Object.assign(o, e ? e[2] : {}); o.expr = id; save(); rebuild(sel); panel();
}
function panel() {
  const p = paramsOf(sel), o = SLOTS[sel].over, face = (kv) => { delete SLOTS[sel].over.expr; set(kv); };
  $("whoName").textContent = p.name || "친구"; $("whoDot").style.background = p.body === "#ffffff" ? "#2f2a25" : p.body;
  chipRow("kind", Object.entries(CRIT_PRESETS).map(([k, v]) => [k, v.name]), (v) => SLOTS[sel].kind === v, (v) => { SLOTS[sel] = { kind: v, over: {} }; save(); rebuild(sel); panel(); });
  chipRow("head", [["dome", "둥근 지붕"], ["mochi", "찹쌀떡"], ["round", "동글"]], (v) => p.head === v, (v) => set({ head: v }));
  chipRow("ears", CRIT_PARTS.ears, (v) => p.ears === v, (v) => set({ ears: v }));
  chipRow("tail", CRIT_PARTS.tail, (v) => p.tail === v, (v) => set({ tail: v }));
  chipRow("expr", CRIT_EXPRS.map(([k, l]) => [k, l]), (v) => (o.expr || "basic") === v, setExpr);
  chipRow("eyes", CRIT_PARTS.eyes, (v) => p.eyes === v, (v) => face({ eyes: v }));
  chipRow("brows", CRIT_PARTS.brows, (v) => p.brows === v, (v) => face({ brows: v }));
  chipRow("nose", CRIT_PARTS.nose, (v) => p.nose === v, (v) => set({ nose: v, ...NOSE_KINDS[v] }));
  chipRow("lips", CRIT_PARTS.lips, (v) => p.lips === v, (v) => face({ lips: v }));
  chipRow("extras", CRIT_PARTS.extras, (v) => !!p[v], (v) => face({ [v]: !p[v] }));
  chipRow("marks", CRIT_PARTS.patterns, (v) => !!p[v], (v) => set({ [v]: !p[v] }));
  swRow("cBody", BODY_SW, p.body, (c) => set({ body: c }));
  swRow("cMark", MARK_SW, p.mark, (c) => set({ mark: c }), "먹색");
  swRow("cBelly", BELLY_SW, p.belly, (c) => set({ belly: c }));
  swRow("cEar", EAR_SW, p.ear, (c) => set({ ear: c }));
  swRow("cInner", INNER_SW, p.innerEar, (c) => set({ innerEar: c }));
  swRow("cTail", EAR_SW, p.tailCol, (c) => set({ tailCol: c }));
  const bind = (id, val, fn) => { const el = $(id); el.value = val; el.oninput = () => { Object.assign(SLOTS[sel].over, fn(+el.value)); clearTimeout(bind.t); bind.t = setTimeout(() => { save(); rebuild(sel); }, 60); }; };
  bind("eyeSize", o.eyeK ?? 1, (v) => ({ eyeK: v })); bind("eyeX", p.eyeGap, (v) => ({ eyeGap: v })); bind("eyeT", p.eyeY, (v) => ({ eyeY: v })); bind("browY", p.browY, (v) => ({ browY: v }));
  bind("mouth", p.mouth, (v) => ({ mouth: v })); bind("plump", p.bodyW, (v) => ({ plump: v })); bind("headK", o.headK ?? 1, (v) => ({ headK: v })); bind("armK", o.armK ?? 1, (v) => ({ armK: v })); bind("legK", o.legK ?? 1, (v) => ({ legK: v })); bind("bodyHk", p.bodyH, (v) => ({ bodyH: v }));
  bind("earK", p.earK, (v) => ({ earK: v })); bind("tailK", p.tailSize, (v) => ({ tailK: v }));
}
document.querySelectorAll("#tabs [data-tab]").forEach((b) => (b.onclick = () => {
  document.querySelectorAll("#tabs [data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
  document.querySelectorAll(".tabPane").forEach((pn) => { pn.hidden = pn.dataset.pane !== b.dataset.tab; });
}));
$("resetBtn").onclick = () => { SLOTS[sel] = JSON.parse(JSON.stringify(SLOTS0[sel])); SLOTS[sel].kind = SLOTS0[sel].kind; save(); rebuild(sel); panel(); };
$("copyBtn").onclick = async () => { const txt = JSON.stringify(SLOTS, null, 1); try { await navigator.clipboard.writeText(txt); note("설정을 복사했어요"); } catch (e) { note("복사가 막혀 있어요. 콘솔의 G2S.dump()로 볼 수 있어요"); } };
function note(t) { let el = $("toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); } el.textContent = t; el.classList.add("on"); clearTimeout(note.h); note.h = setTimeout(() => el.classList.remove("on"), 2200); }
panel(); $("ver").textContent = "v" + VER;

/* ---------- 그리기 ---------- */
function fit() { const r = $("stage").getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
new ResizeObserver(fit).observe($("stage")); fit();
let last = performance.now(), phase = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), t = now / 1000; last = now;
  if (view === "spin") yaw += dt * .55;
  stage.rotation.y = mix(stage.rotation.y, yaw, Math.min(1, dt * 8));
  const walking = view === "walk"; phase += dt * (walking ? 9 : 0);
  critters.forEach((c, i) => c && c.animate(t, { speed: walking ? 1 : 0, phase: phase + i * 1.1 }));
  const s = SPOTS[sel]; ring.position.x = s[0]; ring.position.z = s[2]; ring.material.opacity = .55 + Math.sin(t * 3) * .25;
  if (CAM_OVR) { camera.position.set(...CAM_OVR.pos); camera.lookAt(...CAM_OVR.look); renderer.render(scene, camera); requestAnimationFrame(frame); return; }
  const narrow = camera.aspect < 1, dist = narrow ? 15 : 11;   /* 좁은 화각 · 눈높이에서: 그림처럼 원근이 거의 없게 */
  camera.position.set(0, narrow ? .75 : .62, dist); camera.lookAt(0, narrow ? .62 : .52, -.15);
  renderer.render(scene, camera); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.G2S = { SLOTS, select, set, setExpr, setView, load: (i, v) => { SLOTS[i] = v; rebuild(i); panel(); }, critters, ring, shadows, setCam: (c) => { CAM_OVR = c; }, dump: () => JSON.stringify(SLOTS) };
