/* ===================== 건물 안 체험: 고르기 · 흰 테두리 · 옆 정보 상자 · 1인칭 종이 =====================
   오른쪽 수첩 대신, 건물 안의 것들을 직접 골라요 (시안: making/proposal).
   - thing(I, obj, spec): 고를 수 있는 것으로 올려요. spec = { label, info: () => ({ cat, color, title, desc, meta, actions: [{ label, run, primary }] }), onSelect, onDeselect }
     · 누르거나(탭) 걸어가서 E → 흰 테두리 + 물건 옆 정보 상자. 단추 하나로 바로 하거나, 종이를 1인칭으로 펴요.
   - ixPaper(I, { focus, build(sheet, P), onClose, wide }): 카메라가 종이(책상) 위로 내려가고 화면 가득 종이를 써요. Esc · 「일어나기」로 돌아와요.
     P(종이 도구): P.row(이름, 내용) · P.hand(값, 글자 수) · P.circles(목록, 고른 것, 바뀔 때) · P.sign(서명할 때) · P.stamp(찍을 때) · P.done(단추 글, 할 일) · P.close()
   - 고르기는 84_build_kit의 누르기(I.pickables · I.onPick)와 89w_inside_walk의 E를 그대로 써요. */
const IX = { I: null, sel: null, paper: null };

const OUTLINE_MAT = new THREE.ShaderMaterial({   // 흰 테두리: 물건이 스텐실 1을 찍고, 바깥으로 민 껍데기는 스텐실이 1이 아닌 곳에만 · 늘 맨 위에
  side: THREE.BackSide, depthTest: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc,
  uniforms: { w: { value: .009 }, c: { value: new THREE.Color("#ffffff") } },
  vertexShader: "uniform float w; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * w * -mv.z; gl_Position = projectionMatrix * mv; }",
  fragmentShader: "uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }" });
function outlineOn(g, on) {   // 메시마다 한 번 준비하고 켜고 꺼요 (Tripo 모델이 늦게 와도 다시 준비). 사람(SkinnedMesh)은 빼요
  const meshes = []; g.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.userData.isOutline && o.visible !== false && o.geometry && o.geometry.attributes.normal) meshes.push(o); });
  for (const m of meshes) {
    if (!m.userData.outline) {
      if (Array.isArray(m.material)) m.material = m.material.map((x) => x.clone()); else m.material = m.material.clone();
      const o = new THREE.Mesh(m.geometry, OUTLINE_MAT); o.userData.isOutline = true; o.userData.noWalk = true; o.renderOrder = 20; m.renderOrder = 19; m.add(o); m.userData.outline = o;
    }
    m.userData.outline.visible = on;
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) Object.assign(mt, { stencilWrite: on, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp });
  }
}
const escHTML = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function thing(I, obj, spec) { obj.userData.thing = spec; obj.userData.label = spec.label; (I.pickables = I.pickables || []).push(obj); if (!I.onPick) I.onPick = (o) => ixSelect(I, o); return obj; }
function ixSelect(I, o) {
  const card = $("itemCard");
  if (IX.sel && IX.sel !== o) { outlineOn(IX.sel, false); const sp = IX.sel.userData.thing; if (sp && sp.onDeselect) sp.onDeselect(IX.sel); }
  IX.sel = o || null; IX.I = I;
  if (!o) { card.hidden = true; return; }
  outlineOn(o, true); const sp = o.userData.thing; if (sp && sp.onSelect) sp.onSelect(o);
  ixCard();
}
function ixCard() {   // 정보 상자 다시 그리기 (단추를 누른 뒤 값이 바뀌면 다시 불러요)
  const o = IX.sel, card = $("itemCard"); if (!o) return; const sp = o.userData.thing, inf = sp.info ? sp.info() : { title: sp.label };
  card.className = "side"; card.style.setProperty("--c", inf.color || "#3f8a5c");
  card.innerHTML = `<button type="button" class="icX" aria-label="닫기">×</button>${inf.cat ? `<span class="icCat">${escHTML(inf.cat)}</span>` : ""}<h3>${escHTML(inf.title)}</h3>${inf.desc ? `<p>${inf.desc}</p>` : ""}
    ${inf.price || inf.meta ? `<div class="icRow"><b>${inf.price ? escHTML(inf.price) : ""}<small>${inf.meta ? escHTML(inf.meta) : ""}</small></b></div>` : ""}
    ${(inf.actions || []).length ? `<div class="icActs">${inf.actions.map((a, i) => `<button type="button" data-act="${i}" class="${a.primary === false ? "ghost" : ""}">${escHTML(a.label)}</button>`).join("")}</div>` : ""}`;
  card.hidden = false;
  card.querySelector(".icX").onclick = () => ixSelect(IX.I, null);
  card.querySelectorAll("[data-act]").forEach((b) => { b.onclick = () => { const a = inf.actions[+b.dataset.act]; if (a && a.run) a.run(); }; });
}
function ixUpdate(I, dt) {   // 정보 상자가 고른 것 옆(오른쪽)에 붙어 따라다녀요. 휴대폰은 화면 아래 카드
  const card = $("itemCard"), o = IX.sel; if (!o || card.hidden || IX.paper) return;
  if (o.userData.thing) outlineOn(o, true);
  const box = new THREE.Box3().setFromObject(o); if (box.isEmpty()) return; const c = box.getCenter(new THREE.Vector3()), P = new THREE.Vector3(box.max.x, c.y, c.z), Q = c.clone();
  P.project(I.cam); Q.project(I.cam); if (Q.z > 1) return;
  if (innerWidth < 640) { card.style.left = "50%"; card.style.top = ""; card.classList.add("dock"); return; }
  const sx = (Math.max(P.x, Q.x) + 1) / 2 * innerWidth, sy = (1 - Q.y) / 2 * innerHeight, w = card.offsetWidth || 240;
  const left = sx + 34 + w > innerWidth - 12 ? Math.max(12, (Q.x + 1) / 2 * innerWidth - 60 - w) : sx + 34;
  const top = clamp(sy, 90, innerHeight - 120), L0 = parseFloat(card.style.left) || 0, T0 = parseFloat(card.style.top) || 0;   // 1~2px 떨림은 무시해요
  if (Math.abs(left - L0) > 2) card.style.left = Math.round(left) + "px"; if (Math.abs(top - T0) > 2) card.style.top = Math.round(top) + "px"; card.classList.toggle("flip", left < (Q.x + 1) / 2 * innerWidth);
}

/* ---------- 1인칭 종이 ---------- */
function ixPaper(I, { focus, dist = 1.9, pitch = 1.18, yaw = null, build, onClose, wide = false }) {
  if (IX.paper) return; ixSelect(I, null);
  const save = { target: I.target.clone(), view: { ...I.view }, limits: I.limits };
  IX.paper = { I, save, onClose }; document.body.classList.add("paperOn");
  I.limits = { yaw: [-3.2, 3.2], pitch: [.2, 1.45], dist: [.8, 30] };
  I.target.copy(focus); Object.assign(I.view, { tDist: dist, tPitch: pitch, tYaw: yaw === null ? I.view.yaw : yaw });
  const el = $("paper"), sheet = el.querySelector(".sheet"); sheet.innerHTML = ""; sheet.className = "sheet" + (wide ? " wide" : ""); el.querySelector(".pStamp").hidden = true; el.classList.remove("on");
  const P = paperKit(sheet, el); build(sheet, P);
  el.hidden = false; requestAnimationFrame(() => setTimeout(() => el.classList.add("on"), 380));
  setTimeout(() => { const f = sheet.querySelector("input, textarea"); if (f && innerWidth > 640) f.focus({ preventScroll: true }); }, 1300);
}
function ixPaperClose() {
  const p = IX.paper; if (!p) return; const el = $("paper"); el.classList.remove("on"); IX.paper = null; document.body.classList.remove("paperOn");
  const I = p.I; I.limits = p.save.limits; I.target.copy(p.save.target); Object.assign(I.view, { tDist: p.save.view.tDist, tPitch: p.save.view.tPitch, tYaw: p.save.view.tYaw });
  setTimeout(() => { if (!IX.paper) el.hidden = true; }, 420); if (p.onClose) p.onClose();
}
function paperKit(sheet, el) {   // 종이 도구: 손글씨 칸 · 펜 동그라미 · 서명 · 도장 · 내기
  const tool = el.querySelector(".pStamp"); let stamping = null;
  const setStamp = (on) => { tool.setAttribute("aria-pressed", String(!!on)); tool.querySelector("span").textContent = on ? "종이를 눌러요" : "도장 집기"; sheet.classList.toggle("stamping", !!on); };
  tool.onclick = () => { if (!stamping) return; setStamp(tool.getAttribute("aria-pressed") !== "true"); };
  sheet.onclick = (e) => { if (tool.getAttribute("aria-pressed") !== "true" || !stamping) return; const r = sheet.getBoundingClientRect(), m = document.createElement("div"); m.className = "seal"; m.textContent = stamping.text(); m.style.left = (e.clientX - r.left - 32) + "px"; m.style.top = (e.clientY - r.top - 32) + "px"; sheet.appendChild(m); setStamp(false); stamping.fn(); };
  const P = {
    row(label, content, cls = "") { const r = document.createElement("div"); r.className = "pRow " + cls; r.innerHTML = `<span>${escHTML(label)}</span><div class="cell"></div>`; const c = r.querySelector(".cell"); if (typeof content === "string") c.innerHTML = content; else if (content) c.appendChild(content); sheet.appendChild(r); return c; },
    title(t, sub) { const h = document.createElement("div"); h.className = "pTitle"; h.innerHTML = `<b>${escHTML(t)}</b>${sub ? `<span>${escHTML(sub)}</span>` : ""}`; sheet.appendChild(h); return h; },
    text(html, cls = "pText") { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; sheet.appendChild(d); return d; },
    hand(value = "", max = 8, onInput = null, placeholder = "여기에 써요") { const i = document.createElement("input"); i.className = "hand"; i.maxLength = max; i.value = value; i.placeholder = placeholder; i.autocomplete = "off"; if (onInput) i.addEventListener("input", () => onInput(i.value)); return i; },
    handArea(value = "", max = 60, onInput = null, placeholder = "여기에 써요") { const t = document.createElement("textarea"); t.className = "hand area"; t.maxLength = max; t.rows = 3; t.value = value; t.placeholder = placeholder; if (onInput) t.addEventListener("input", () => onInput(t.value)); return t; },
    circles(list, sel, onPick) {   // list: [[값, 보이는 html]] — 누르면 펜으로 동그라미
      const w = document.createElement("div"); w.className = "circles";
      list.forEach(([v, html]) => { const b = document.createElement("button"); b.type = "button"; b.className = "opt"; b.setAttribute("aria-pressed", String(v === sel)); b.innerHTML = `${html}<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="20" rx="47" ry="17"/></svg>`;
        b.onclick = (e) => { if (tool.getAttribute("aria-pressed") === "true") return; e.stopPropagation(); w.querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", "false")); b.setAttribute("aria-pressed", "true"); onPick(v); }; w.appendChild(b); });
      return w;
    },
    sign(onSign) { const w = document.createElement("div"); w.className = "signPad"; w.innerHTML = `<canvas aria-label="서명 칸: 끌어서 서명"></canvas><em>(서명)</em>`; const cv = w.querySelector("canvas"); let g = null, d = false, last = null, signed = false;
      const fit = () => { const r = cv.getBoundingClientRect(), k = devicePixelRatio || 1; if (!r.width) return; cv.width = r.width * k; cv.height = r.height * k; g = cv.getContext("2d"); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#2d4f8f"; g.lineWidth = 2.4; };
      setTimeout(fit, 1250);
      cv.addEventListener("pointerdown", (e) => { if (tool.getAttribute("aria-pressed") === "true") return; if (!g) fit(); d = true; cv.setPointerCapture(e.pointerId); const r = cv.getBoundingClientRect(); last = [e.clientX - r.left, e.clientY - r.top]; e.stopPropagation(); });
      cv.addEventListener("pointermove", (e) => { if (!d) return; const r = cv.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; if (!signed) { signed = true; onSign(); } });
      const up = () => { d = false; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); return w; },
    stamp(text, fn) { stamping = { text, fn }; tool.hidden = false; setStamp(false); },
    done(label, fn, enabled = true) { const r = document.createElement("div"); r.className = "pBot"; r.innerHTML = `<small></small><button type="button">${escHTML(label)}</button>`; const b = r.querySelector("button"); b.disabled = !enabled; b.onclick = (e) => { e.stopPropagation(); fn(); }; sheet.appendChild(r); return { btn: b, note: r.querySelector("small"), set(ok, msg) { b.disabled = !ok; r.querySelector("small").textContent = msg || ""; } }; },
    close: ixPaperClose,
    fly(then) { sheet.classList.add("sent"); setTimeout(then, 650); },
  };
  return P;
}
function bindInteract() {
  $("paper").querySelector(".pBack").onclick = ixPaperClose;
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (IX.paper) { e.preventDefault(); ixPaperClose(); } else if (IX.sel) ixSelect(IX.I, null); }
  });
}
