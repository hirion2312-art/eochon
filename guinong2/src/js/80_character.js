/* ===================== 캐릭터 몸 모델 (Tripo 몸 + 관절) =====================
   2026-12-01 사용자 결정: 시작 동물 6종 모두 사용자 다람쥐 그림으로 만든 Tripo 몸을 써요. 예전 코드 몸은 legacy/80_character_v0.9.0.js에 있어요(빌드에 안 들어가요).
   - 몸 데이터 78_critter_mesh.js · 관절 · 귀 · 꼬리 79_critter_rig.js · 얼굴 · 무늬 · 색 · 움직임은 이 파일이에요.
   - 부품 좌표: 머리 반폭 = 1, 턱 끝(볼 사이 V 입) = 0, 정면이 +z. 얼굴 · 모자 · 안경 · 조끼 자리는 모두 이 좌표로 적어요.
   - 머리 아래 물결과 가운데 V는 입이에요. 모든 동물이 같이 쓰는 특징이라 바꾸지 않아요. 체형 조절도 넣지 않아요(사용자 결정).
   - 머리: flat(다람쥐 그림, 높이 1.265) · dome(강아지 그림의 둥근 지붕, 높이 1.44)
   - 얼굴 · 몸 무늬는 캔버스에 그려 앞 · 뒤에서 비춰 입혀요(UV 없음). 움직이기 전 자리를 기준으로 해서 관절을 움직여도 무늬가 안 미끄러져요.
     같은 생김새의 캐릭터는 그림을 같이 써요(critShare). 귀 · 꼬리 무늬는 셰이더로 그려요.
   - 「시작 동물」(CRIT_PRESETS)은 기본형(CRIT_BASE) 위에 부품 · 무늬 · 색만 끼운 묶음이에요. 부품 목록은 CRIT_PARTS, 표정은 CRIT_EXPRS예요.
   - makeCritter()가 돌려주는 것: root · model(부품 좌표) · head / chest(관절을 따라다니는 부품 좌표 자리: 모자 · 안경 / 조끼) · params · height · animate · setLight · pose · dispose */
const CRIT_HEADS = { flat: 1.265, dome: 1.44 };
const CRIT_FACE = { x: -1.15, top: 1.8, size: 2.3 }, CRIT_BODY = { x: -.95, top: .9, size: 1.9 };   // 그림판이 덮는 자리(부품 좌표)
const CRIT_BASE = {
  name: "", unit: .36, ink: "#1b1815", line: .052, tex: 1024,
  body: "#ffffff", ear: null, innerEar: "#f4bcc2", tailCol: null, mark: null, belly: "#fbe3c8", bowCol: null, blushCol: "#f6b7bf",
  head: "flat", headH: 1.265, depth: .7, mouthX: 0, bodyW: .665, bodyH: .76, bodyD: .475,
  eyes: "dot", eyeCX: 0, eyeGap: .475, eyeY: .42, eyeTilt: 0, eyeR: .092,
  brows: "none", browCX: 0, browGap: .475, browY: .66, browTilt: 0, browLift: 0,
  nose: "oval", noseX: 0, noseY: .21, noseRX: .065, noseRY: .042, noseRot: 0,
  lips: "none", blush: false, sweat: false, tears: false, anger: false,
  stripes: false, speck: false, eyePatch: false, spots: false, muzzle: false, bellyPatch: false, backStripes: false, socks: false, bow: false, vest: null,
  ears: "pointy", earK: 1, earPat: "auto", tail: "big", tailSize: 1, tailPat: "auto",
};
const NOSE_KINDS = { dot: { noseRX: .06, noseRY: .054, noseRot: 0 }, oval: { noseRX: .065, noseRY: .042, noseRot: 0 }, dash: { noseRX: .052, noseRY: .05, noseRot: -.4 }, tri: { noseRX: .07, noseRY: .054, noseRot: 0 } };
const CRIT_PRESETS = {   // 시작 동물: 모두 같은 기본형 + 부품
  puppy: { name: "강아지", head: "dome", headH: 1.44, ear: "#1b1815", tailCol: "#1b1815", ears: "flop", tail: "ball", brows: "dots" },
  squirrel: { name: "다람쥐", ears: "pointy", tail: "big", stripes: true, brows: "grumpy" },
  cat: { name: "고양이", body: "#fde9c9", mark: "#e0a064", innerEar: "#f6b9ab", ears: "cat", tail: "cat", stripes: true, nose: "tri", ...NOSE_KINDS.tri, lips: "cat" },
  bunny: { name: "토끼", ears: "long", tail: "bunny", nose: "tri", ...NOSE_KINDS.tri, lips: "cat", blush: true },
  bear: { name: "곰", body: "#c9a27e", belly: "#f4e2c8", innerEar: "#f4e2c8", ears: "round", tail: "bunny", muzzle: true, bellyPatch: true },
  fox: { name: "여우", body: "#f2a865", belly: "#fffaf1", innerEar: "#fffaf1", mark: "#4a3b32", ears: "fox", tail: "fox", nose: "dot", ...NOSE_KINDS.dot, muzzle: true, bellyPatch: true, socks: true },
};
const critParams = (kind, over = {}) => ({ ...CRIT_BASE, ...(CRIT_PRESETS[kind] || {}), ...over });
/* 공방 고르기 목록 (값, 이름) */
const CRIT_PARTS = {
  ears: [["flop", "늘어진 귀"], ["pointy", "뾰족 귀"], ["cat", "세모 귀"], ["fox", "큰 세모 귀"], ["long", "긴 귀"], ["lop", "처진 긴 귀"], ["round", "동글 귀"], ["mouse", "큰 동글 귀"], ["folded", "접힌 귀"], ["none", "귀 없음"]],
  tail: [["ball", "공 꼬리"], ["big", "큰 꼬리"], ["cat", "긴 꼬리"], ["fox", "복슬 꼬리"], ["bunny", "솜뭉치 꼬리"], ["curl", "꼬불 꼬리"], ["puff", "작은 혹 꼬리"], ["stub", "뭉툭 꼬리"], ["none", "꼬리 없음"]],
  eyes: [["dot", "콩 눈"], ["big", "반짝 눈"], ["oval", "세로 눈"], ["smile", "웃는 눈"], ["line", "졸린 눈"], ["squint", "질끈 눈"]],
  brows: [["none", "없음"], ["grumpy", "뚱한 눈썹"], ["dots", "점 눈썹"], ["short", "짧은 눈썹"], ["angry", "화난 눈썹"], ["worried", "걱정 눈썹"]],
  nose: [["oval", "납작 코"], ["dot", "점 코"], ["tri", "세모 코"], ["dash", "짧은 코"]],
  lips: [["none", "턱 입만"], ["smile", "방긋 입"], ["cat", "ω 입"], ["open", "벌린 입"], ["o", "오 입"], ["frown", "시무룩 입"]],
  extras: [["blush", "볼터치"], ["sweat", "땀방울"], ["tears", "눈물"], ["anger", "뿔난 표시"]],
  earPat: [["auto", "동물대로"], ["none", "없음"], ["inner", "귀 속"], ["tip", "귀 끝"], ["rings", "줄"], ["spots", "점"]],
  tailPat: [["auto", "동물대로"], ["none", "없음"], ["curl", "말린 선"], ["tip", "꼬리 끝"], ["rings", "줄"], ["spots", "점"]],
  patterns: [["stripes", "정수리 줄무늬"], ["eyePatch", "눈 얼룩"], ["spots", "점박이"], ["muzzle", "주둥이 색"], ["bellyPatch", "배 무늬"], ["backStripes", "등 줄무늬"], ["socks", "양말"], ["speck", "작은 점"], ["bow", "리본"]],
};
/* 표정: 눈 · 눈썹 · 입 · 꾸밈을 한 번에. 「기본」은 동물 처음 얼굴로 */
const CRIT_EXPR_KEYS = ["eyes", "brows", "lips", "blush", "sweat", "tears", "anger", "browLift"];
const CRIT_EXPRS = [
  ["basic", "기본", {}], ["happy", "방긋", { eyes: "smile", lips: "smile", blush: true }], ["excited", "신나", { eyes: "squint", lips: "open", blush: true }],
  ["shy", "부끄", { eyes: "smile", lips: "cat", blush: true, sweat: true }], ["surprised", "깜짝", { eyes: "big", lips: "o", browLift: .07, brows: "short" }],
  ["sleepy", "졸려", { eyes: "line", lips: "o", brows: "none" }], ["sad", "시무룩", { brows: "worried", lips: "frown" }],
  ["cry", "엉엉", { eyes: "squint", brows: "worried", lips: "open", tears: true }], ["angry", "뿔남", { brows: "angry", lips: "frown", anger: true }],
];

/* ---------- 먹선: 뒷면을 법선 쪽으로 부풀림. 붓처럼 굵기가 조금씩 흔들려요. 관절이 있는 몸(SkinnedMesh)에도 써요 ---------- */
function inkMaterial(color, thickness) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, toneMapped: false, uniforms: { color: { value: col(color) }, thickness: { value: thickness } },
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
      uniform float thickness; attribute float inkK;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec3 n = normalize(normalMatrix * objectNormal); vec4 mv = modelViewMatrix * vec4(transformed, 1.);
        mv.xyz += n * thickness * inkK * (.78 + .44 * n3(position * 6.)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color;\nvoid main(){ gl_FragColor = vec4(color, 1.);\n#include <colorspace_fragment>\n}`,
  });
}
function softShade(geo, lo = .955) {   // 그림처럼 거의 평평하게, 아래쪽만 아주 살짝 어둡게
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const k = lo + (1 - lo) * clamp(n.getY(i) * .6 + .6, 0, 1); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); return geo;
}
function smoothNormals(geo) {   // 같은 자리 꼭짓점의 법선을 평균 → 먹선이 모서리에서 갈라지지 않게
  geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal, acc = new Map(), key = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return geo;
}
/* 선반 몸: 옆 윤곽(prof: [반지름, 높이], 위→아래)을 돌려 깎아요. sx · sz 반폭, n 각진 정도, deform(x, y, z, phi, y0, r) → [x, y, z] */
function shellGeo(prof, { sx = 1, sz = 1, n = 2, NC = 96, uv, deform } = {}) {
  const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const rows = prof.length, cols = NC + 1, pos = new Float32Array(rows * cols * 3), uvs = new Float32Array(rows * cols * 2), idx = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const phi = -Math.PI + (i / NC) * Math.PI * 2, [r, y0] = prof[j], k = (j * cols + i);
    let x = r * sx * spow(Math.sin(phi), 2 / n), z = r * sz * spow(Math.cos(phi), 2 / n), y = y0;
    if (deform) [x, y, z] = deform(x, y, z, phi, y0, r);
    pos.set([x, y, z], k * 3); if (uv) uvs.set(uv(phi, y0), k * 2);
  }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < NC; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal;
  for (let j = 0; j < rows; j++) { const a = j * cols, b = a + NC; const v = new THREE.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
  for (const j of [0, rows - 1]) if (prof[j][0] < 1e-3) { const up = j === 0 ? 1 : -1; for (let i = 0; i < cols; i++) nr.setXYZ(j * cols + i, 0, up, 0); }
  return g;
}
function smoothProf(pts, step) { return resample(crOpen(pts, 10), step); }
function tubeAlong(curve, radius, NS = 44, NR = 12, closed = false) {   // 곡선을 따라 둥근 관 · 양 끝을 닫음(고리면 이어 붙임) (character.js curledTailGeo를 일반화)
  const frames = curve.computeFrenetFrames(NS, closed), pos = [], idx = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS, c = curve.getPointAt(s), r = radius(s), nn = frames.normals[i], b = frames.binormals[i];
    for (let j = 0; j < NR; j++) { const a = (j / NR) * Math.PI * 2; pos.push(c.x + r * (Math.cos(a) * nn.x + Math.sin(a) * b.x), c.y + r * (Math.cos(a) * nn.y + Math.sin(a) * b.y), c.z + r * (Math.cos(a) * nn.z + Math.sin(a) * b.z)); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b2 = i * NR + ((j + 1) % NR), c = a + NR, d = b2 + NR; idx.push(a, b2, c, b2, d, c); }
  if (!closed) for (const [ring, s] of [[0, 0], [NS, 1]]) { const c = curve.getPointAt(s), ctr = pos.length / 3; pos.push(c.x, c.y, c.z); for (let j = 0; j < NR; j++) { const a = ring * NR + j, b2 = ring * NR + ((j + 1) % NR); if (s) idx.push(ctr, a, b2); else idx.push(ctr, b2, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lathe(points, seg = 24) { return new THREE.LatheGeometry(smoothProf(points, .01).map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), seg); }   // points는 아래 → 위

/* ---------- 얼굴 그림 (붓 먹 점) ---------- */
function inkBlob(g, cx, cy, rx, ry, seed, rot = 0) {
  const R = mulberry(seed); g.beginPath(); const N = 40, wob = Array.from({ length: 4 }, () => R() * 6.28);
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, k = 1 + .05 * Math.sin(a * 2 + wob[0]) + .03 * Math.sin(a * 3 + wob[1]) + .018 * Math.sin(a * 5 + wob[2]), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    const xr = x * Math.cos(rot) - y * Math.sin(rot), yr = x * Math.sin(rot) + y * Math.cos(rot); i ? g.lineTo(cx + xr, cy + yr) : g.moveTo(cx + xr, cy + yr); }
  g.closePath(); g.fill();
  g.globalAlpha = .2; for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = .9 + R() * .16; g.beginPath(); g.arc(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.min(rx, ry) * (.04 + R() * .06), 0, 7); g.fill(); } g.globalAlpha = 1;
}
function brush(g, pts, w, seed) {
  const R = mulberry(seed);
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / (w * .18)));
    for (let k = 0; k < n; k++) { const t = k / n, s = (i - 1 + t) / (pts.length - 1), taper = .66 + .34 * Math.sin(Math.PI * clamp(s * .92 + .04, 0, 1)); g.beginPath(); g.arc(mix(ax, bx, t), mix(ay, by, t), w * .5 * taper * (.9 + R() * .2), 0, 7); g.fill(); } }
}
function paintCritterFace(p, blink) {
  const W = p.tex, H = W, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = p.body; g.fillRect(0, 0, W, H);
  const hh = p.headH, pxY = W / CRIT_FACE.size, hk = hh / 1.44;
  // 정면에서 본 자리(x, y) → 그림 위 자리 X · Y. 정면에서 그대로 비추므로 휘지 않아요
  const P = (x, y) => ({ X: (x - CRIT_FACE.x) * pxY, Y: (CRIT_FACE.top - y) * pxY, sx: pxY });
  // 정면 좌표로 그린 모양을 칠해요
  const shape = (fn, N = 48) => { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = fn((i / N) * Math.PI * 2), q = P(x, y); i ? g.lineTo(q.X, q.Y) : g.moveTo(q.X, q.Y); } g.closePath(); };
  const blob = (cx, cy, rx, ry, seed, color, rot = 0) => { const R = mulberry(seed), w = [R() * 6.3, R() * 6.3]; g.fillStyle = color;
    shape((a) => { const k = 1 + .06 * Math.sin(a * 2 + w[0]) + .035 * Math.sin(a * 3 + w[1]), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; }); g.fill(); };
  const stroke = (pts, w, seed, color = p.ink) => { g.fillStyle = color; const m0 = pts[pts.length >> 1], q0 = P(m0[0], m0[1]); brush(g, pts.map(([x, y]) => { const q = P(x, y); return [q.X, q.Y]; }), w * q0.sx, seed); };
  const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(-1 + (2 * i) / n));
  const ink = p.ink, mark = p.mark || ink, eR = p.eyeR;
  const eyes = [[p.eyeCX - p.eyeGap, p.eyeY - p.eyeTilt / 2], [p.eyeCX + p.eyeGap, p.eyeY + p.eyeTilt / 2]];
  const mx = p.mouthX, my = Math.min(p.noseY - .118, .17);
  // 1. 바탕 무늬: 주둥이 색 · 점박이 · 눈 얼룩
  if (p.muzzle) blob(0, .11, .34, .22, 5, p.belly);
  if (p.spots) [[-.78, .98, .13, .1], [.7, 1.16, .1, .08], [-.3, 1.3, .08, .06], [.88, .62, .08, .1], [-.92, .42, .07, .09], [.35, 1.36, .06, .05]].forEach(([x, y, rx, ry], i) => blob(x, y * hk, rx, ry, 50 + i, mark));
  if (p.eyePatch) { const [ex, ey] = eyes[1]; blob(ex + .02, ey + .02, eR * 2.3, eR * 2.2, 21, mark, .3); }
  if (p.blush) { for (const [ex, ey] of eyes) { const q = P(ex * 1.04, ey - .17); const gr = g.createRadialGradient(q.X, q.Y, 0, q.X, q.Y, .15 * q.sx); gr.addColorStop(0, p.blushCol); gr.addColorStop(1, p.blushCol + "00"); g.fillStyle = gr; g.beginPath(); g.ellipse(q.X, q.Y, .16 * q.sx, .085 * pxY, 0, 0, 7); g.fill(); } }
  if (p.stripes) for (const x of [-.2, 0, .2]) {   // 정수리 줄무늬 3개 (다람쥐 그림: 위는 가늘고 아래는 굵은 붓선)
    const a = P(x - .012, hh + .1), b = P(x + .012, p.eyeY + .41), w1 = .012 * pxY, w2 = .021 * pxY; g.fillStyle = mark;
    g.beginPath(); g.moveTo(a.X - w1, a.Y); g.lineTo(b.X - w2, b.Y); g.arc(b.X, b.Y, w2, Math.PI, 0, true); g.lineTo(a.X + w1, a.Y); g.closePath(); g.fill();
  }
  if (p.speck) { const q = P(p.eyeCX + p.eyeGap - .25, p.eyeY + .17); g.fillStyle = ink; inkBlob(g, q.X, q.Y, .02 * q.sx, .03 * pxY, 9, .4); }
  // 2. 눈썹
  const by = p.browY + p.browLift;
  if (p.brows && p.brows !== "none") for (const [s, dy] of [[-1, -p.browTilt / 2], [1, p.browTilt / 2]]) {
    const bx = p.browCX + s * p.browGap, y = by + dy, out = bx + s * .11, inn = bx - s * .11;
    if (p.brows === "grumpy") stroke([[bx - s * .15, y - .155], [bx - s * .1, y - .105]], .026, 71 + s);   // 다람쥐 그림: 눈 안쪽 위의 짧은 빗금
    else if (p.brows === "dots") { const q = P(bx, y); g.fillStyle = ink; inkBlob(g, q.X, q.Y, .044 * q.sx, .058 * pxY, 70 + s, s * .1); }
    else if (p.brows === "short") stroke([[out, y - .01], [bx, y + .022], [inn, y - .01]], .05, 72 + s);
    else if (p.brows === "angry") stroke([[out, y + .055], [bx, y + .005], [inn, y - .05]], .056, 74 + s);
    else if (p.brows === "worried") stroke([[out, y - .045], [bx, y + .0], [inn, y + .06]], .05, 76 + s);
  }
  // 3. 눈 (깜빡임은 뜬 눈 종류만)
  const open = ["dot", "big", "oval"].includes(p.eyes);
  eyes.forEach(([ex, ey], k) => {
    const q = P(ex, ey), s = k ? 1 : -1;
    if (blink && open) { const rx = eR * q.sx, ry = eR * 1.03 * pxY; g.fillStyle = ink; brush(g, [[q.X - rx * 1.1, q.Y - ry * .1], [q.X - rx * .4, q.Y + ry * .35], [q.X + rx * .4, q.Y + ry * .35], [q.X + rx * 1.1, q.Y - ry * .1]], p.line * .85 * q.sx, 90 + k); return; }
    if (p.eyes === "big") { blob(ex, ey, eR * 1.32, eR * 1.4, 11 + k * 3, ink); blob(ex - eR * .42, ey + eR * .5, eR * .4, eR * .4, 60 + k, "#ffffff"); blob(ex + eR * .4, ey - eR * .45, eR * .17, eR * .17, 62 + k, "#ffffff"); }
    else if (p.eyes === "oval") blob(ex, ey, eR * .72, eR * 1.5, 11 + k * 3, ink);
    else if (p.eyes === "smile") stroke(arc(10, (t) => [ex + t * eR * 1.15, ey - eR * .35 + eR * .8 * (1 - t * t)]), .06, 80 + k);
    else if (p.eyes === "line") stroke(arc(8, (t) => [ex + t * eR * 1.2, ey - eR * .1 - eR * .12 * (1 - t * t)]), .055, 82 + k);
    else if (p.eyes === "squint") stroke([[ex + s * eR * .85, ey + eR * .8], [ex - s * eR * .8, ey], [ex + s * eR * .85, ey - eR * .8]], .055, 84 + k);
    else { g.fillStyle = ink; inkBlob(g, q.X, q.Y, eR * q.sx, eR * 1.03 * pxY, 11 + k * 3, (k ? 1 : -1) * .05); }
  });
  // 4. 코
  if (p.nose === "tri") { const nx = p.noseX, ny = p.noseY, w = p.noseRX, h = p.noseRY; g.fillStyle = ink; g.strokeStyle = ink; g.lineJoin = "round"; g.lineWidth = .03 * P(nx, ny).sx;
    g.beginPath(); [[nx - w, ny + h * .55], [nx + w, ny + h * .55], [nx, ny - h * .95]].forEach(([x, y], i) => { const q = P(x, y); i ? g.lineTo(q.X, q.Y) : g.moveTo(q.X, q.Y); }); g.closePath(); g.fill(); g.stroke(); }
  else { const q = P(p.noseX, p.noseY); g.fillStyle = ink; inkBlob(g, q.X, q.Y, p.noseRX * q.sx, p.noseRY * pxY, 41, p.noseRot); }
  // 5. 입 (턱 V 입 위에 덧그리는 표정 입)
  if (p.lips === "smile") stroke(arc(10, (t) => [mx + t * .1, my - .04 * (1 - t * t)]), .04, 101);
  else if (p.lips === "cat") stroke(arc(16, (t) => [mx + t * .12, my + .005 - .035 * Math.sin(Math.PI * Math.abs(t))]), .034, 102);
  else if (p.lips === "frown") stroke(arc(10, (t) => [mx + t * .1, my - .03 + .045 * (1 - t * t)]), .045, 103);
  else if (p.lips === "o") blob(mx, my - .01, .04, .045, 104, ink);
  else if (p.lips === "open") { blob(mx, my - .012, .07, .058, 105, ink); blob(mx, my - .043, .04, .021, 106, "#f08f95"); }
  // 6. 꾸밈: 눈물 · 땀방울 · 뿔난 표시
  const drop = (cx, cy, r, up, seed) => { g.lineWidth = .022 * P(cx, cy).sx; g.strokeStyle = ink; g.fillStyle = "#a9d6f2";
    shape((a) => { const ca = Math.cos(a), sa = Math.sin(a), tip = Math.max(0, up ? sa : -sa); return [cx + ca * r * (1 - .75 * tip * tip), cy + sa * r * (1 + .9 * tip)]; }); g.fill(); g.stroke(); };
  if (p.tears) eyes.forEach(([ex, ey], k) => { drop(ex + (k ? .04 : -.04), ey - eR * 2.1, .05, true, 110 + k); });
  if (p.sweat) drop(.6, .96 * hk + .06, .06, true, 112);
  if (p.anger) { const ax = -.52, ay = 1.12 * hk, d = .055;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx2, sy2], i) => stroke([[ax + sx2 * d * 2.2, ay + sy2 * d * .55], [ax + sx2 * d * .85, ay + sy2 * d * .85], [ax + sx2 * d * .55, ay + sy2 * d * 2.2]], .024, 120 + i, "#e0574a")); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* 머리 뒤 · 몸 앞뒤 그림 (정면 좌표 그대로. 뒤는 뒤에서 비춰요) */
function paintCritterBack(p) {
  return canvasTex(512, 512, (g, W) => {
    const k = W / CRIT_FACE.size, hk = p.headH / 1.44; g.fillStyle = p.body; g.fillRect(0, 0, W, W); g.fillStyle = p.mark || p.ink;
    if (p.spots) [[-.5, .95, .13, .11], [.35, 1.1, .1, .085], [.1, .6, .14, .12], [.72, .6, .1, .12], [-.7, .42, .09, .1]].forEach(([x, y, rx, ry], i) => { g.beginPath(); g.ellipse((x - CRIT_FACE.x) * k, (CRIT_FACE.top - y * hk) * k, rx * k, ry * k, i, 0, 7); g.fill(); });
    if (p.backStripes) for (const x of [-.2, 0, .2]) g.fillRect((x - .03 - CRIT_FACE.x) * k, 0, .06 * k, W);
  });
}
function paintCritterBody(p, back) {
  return canvasTex(512, 512, (g, W) => {
    const k = W / CRIT_BODY.size, X = (x) => (x - CRIT_BODY.x) * k, Y = (y) => (CRIT_BODY.top - y) * k, mark = p.mark || p.ink;
    const ell = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), rx * k, ry * k, rot, 0, 7); g.fill(); };
    g.fillStyle = p.body; g.fillRect(0, 0, W, W);
    if (p.bellyPatch && !back) { g.fillStyle = p.belly; ell(0, -.42, .38, .27); }
    g.fillStyle = mark;
    if (p.spots) (back ? [[.2, -.28, .1, .08], [-.28, -.5, .09, .07], [.42, -.6, .06, .07]] : [[-.36, -.28, .08, .07], [.32, -.56, .08, .065], [-.12, -.62, .055, .05]]).forEach((q) => ell(...q));
    if (p.backStripes && back) for (const x of [-.2, 0, .2]) { g.fillRect(X(x - .03), 0, .06 * k, Y(-.6)); ell(x, -.6, .03, .03); }
    if (p.socks) g.fillRect(0, Y(-.765), W, W);
    if (p.vest) {   // 조끼(vest = 색): 몸에 그려서 움직여도 안 파묻혀요
      g.fillStyle = p.vest; g.strokeStyle = p.ink; g.lineWidth = .022 * k; g.lineJoin = "round";
      const panel = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); g.stroke(); };
      if (back) panel([[-.63, .3], [.63, .3], [.63, -.56], [-.63, -.56]]);
      else { for (const s of [-1, 1]) panel([[s * .63, .3], [s * .34, .3], [s * .26, -.08], [s * .012, -.36], [s * .012, -.52], [s * .1, -.6], [s * .63, -.56]]); g.fillStyle = p.ink; for (const y of [-.41, -.5]) ell(.07, y, .018, .018); }
    }
    if (p.bow && !back) {   // 리본: 붓선으로만. 색을 고르면 고리를 그 색으로 채워요
      const y0 = -.2, lw = .03 * k; g.lineCap = "round"; g.lineWidth = lw; g.strokeStyle = p.ink;
      for (const [x, rot] of [[-.14, .2], [.14, -.2]]) { g.beginPath(); g.ellipse(X(x), Y(y0), .125 * k, .055 * k, rot, 0, 7); if (p.bowCol) { g.fillStyle = p.bowCol; g.fill(); } g.stroke(); }
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * .015), Y(y0)); g.quadraticCurveTo(X(s * .04), Y(y0 - .08), X(s * .09), Y(y0 - .13)); g.stroke(); }
      g.fillStyle = p.ink; ell(0, y0, .03, .03);
    }
  });
}
/* 같은 그림은 여러 캐릭터가 같이 쓰고, 마지막 캐릭터가 사라질 때 지워요 */
const CRIT_TEX = new Map();
function critShare(key, make) { let e = CRIT_TEX.get(key); if (!e) CRIT_TEX.set(key, (e = { tex: make(), n: 0 })); e.n++; return { tex: e.tex, free() { if (--e.n === 0) { e.tex.dispose(); CRIT_TEX.delete(key); } } }; }

/* ---------- 재질: 움직이기 전 자리(vRest)를 기준으로 무늬를 입혀요 ---------- */
function critMaterial(uniforms, declare, paintCode) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    const vary = "varying vec3 vRest; varying vec3 vRestN; varying vec2 vCoord;";
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec2 coord; ${vary}`).replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position; vRestN = normal; vCoord = coord;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${vary}\n${declare}`).replace("#include <map_fragment>", paintCode);
  };
  m.customProgramCacheKey = () => "critter:" + declare + paintCode; return m;
}
function critProjected(front, back, win) {   // 머리 · 몸: 앞뒤 그림을 정면과 뒤에서 비춰요
  const u = { uFront: { value: front }, uBack: { value: back }, uWin: { value: new THREE.Vector3(win.x, win.top, win.size) } };
  return { u, m: critMaterial(u, "uniform sampler2D uFront; uniform sampler2D uBack; uniform vec3 uWin;", `
    vec2 cp = vec2(vRest.x, vRest.y - (${CRIT_OY})) / ${CRIT_K};
    vec2 cuv = vec2((cp.x - uWin.x) / uWin.z, 1. - (uWin.y - cp.y) / uWin.z);
    diffuseColor.rgb *= mix(texture2D(uBack, cuv).rgb, texture2D(uFront, cuv).rgb, smoothstep(-.04, .04, normalize(vRestN).z));`) };
}
const CRIT_PATS = { none: 0, tip: 1, rings: 2, spots: 3, curl: 4, inner: 5 };
function critPatterned(base, mark, kind, curl) {   // 귀 · 꼬리
  const u = { uBase: { value: col(base) }, uMark: { value: col(mark) }, uKind: { value: CRIT_PATS[kind] || 0 }, uCurl: { value: new THREE.Vector3(...(curl || [0, 9, .1])) }, uEar: { value: !curl } };
  return { u, m: critMaterial(u, `uniform vec3 uBase; uniform vec3 uMark; uniform int uKind; uniform vec3 uCurl; uniform bool uEar;
    vec3 ch3(vec3 p){ return fract(sin(vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)))) * 43758.5453); }
    float cSpots(vec3 p){ vec3 c = floor(p), f = fract(p); float b = 10.;
      for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(float(x), float(y), float(z)); b = min(b, length(o + .25 + .5 * ch3(c + o) - f) - .33); } return b; }`, `
    vec3 rp = uEar ? vec3(abs(vRest.x), vRest.yz) : vRest; float cd = 1., ck = 1.;
    if (uKind == 1) cd = .66 - vCoord.y + .025 * sin(rp.x * 90. + rp.z * 70.);
    else if (uKind == 2) cd = .25 - sin(vCoord.y * 27. - 1.2);
    else if (uKind == 3) cd = cSpots(rp * 13.);
    else if (uKind == 4) { vec2 q = vRest.xy - uCurl.xy; float a = clamp(atan(q.x, -q.y), -.84, .84); cd = length(q - uCurl.z * vec2(sin(a), -cos(a))) - min(.0095, uCurl.z * .16); }
    else if (uKind == 5) { cd = length(vec2(vCoord.x / .62, (vCoord.y - .44) / .4)) - 1.; ck = smoothstep(.05, .25, normalize(vRestN).z); }
    float ce = fwidth(cd) + 1e-5; diffuseColor.rgb *= mix(uBase, uMark, ck * (1. - smoothstep(-ce, ce, cd)));`) };
}

/* ---------- 몸 만들기 ---------- */
const CRIT_INNER = ["cat", "fox", "round", "mouse", "long"];   // 「동물대로」일 때 귀 속 색을 칠하는 귀
/* 두 자세를 k(0 → a, 1 → b)만큼 섞어요. 없는 값은 기본값(회전 0 · 길이 1 · squash 1)으로 봐요 */
const CRIT_ONE = { sy: 1, s: 1, squash: 1 };
function critMixPose(a, b, k) {
  const out = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[id] || {}, y = b[id] || {}, o = (out[id] = {});
    for (const c of new Set([...Object.keys(x), ...Object.keys(y)])) { const d = CRIT_ONE[c] ?? 0; o[c] = mix(x[c] ?? d, y[c] ?? d, k); }
  }
  return out;
}
/* 앞발 끝 점들(앞팔 관절을 따르는 점 가운데 팔 끝 쪽으로 가장 먼 14개). 모양마다 한 번만 */
function critHandTips(g) {
  if (g.userData.tips) return g.userData.tips;
  const p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, out = {}, names = CRIT_RIG.BONE_IDS;
  for (const s of ["R", "L"]) {
    const fi = names.indexOf("fore" + s), k = s === "R" ? 1 : -1, list = [];
    for (let i = 0; i < p.count; i++) {
      let w = 0; for (let c = 0; c < 4; c++) if (si.getComponent(i, c) === fi) w += sw.getComponent(i, c);
      if (w > .6) list.push([i, (p.getX(i) * k - .262) * .07 - (p.getY(i) + .125) * .137]);   // 어깨 → 앞발 방향으로 얼마나 갔나
    }
    out[s] = list.sort((a, b) => b[1] - a[1]).slice(0, 14).map((e) => e[0]);
  }
  return (g.userData.tips = out);
}
function makeCritter(params) {
  const p = { ...CRIT_BASE, ...params };
  if (!CRIT_HEADS[p.head]) p.head = "flat";   // 예전 공방 설정의 머리 모양(찹쌀떡 · 동글)
  p.headH = CRIT_HEADS[p.head];
  const root = new THREE.Group(), puppet = new THREE.Group(), model = new THREE.Group(), holder = new THREE.Group();
  root.add(puppet); puppet.add(model); model.add(holder);
  model.scale.setScalar(p.unit); model.position.y = ((.471 + CRIT_OY) / CRIT_K + p.line * 1.25) * p.unit;   // 바닥 먹선이 땅에 묻히지 않게
  holder.scale.setScalar(1 / CRIT_K); holder.position.set(0, -CRIT_OY / CRIT_K, -CRIT_OZ / CRIT_K);
  const rig = CRIT_RIG.build({ ears: p.ears, tail: p.tail, head: p.head, earK: p.earK, tailK: p.tailSize }); holder.add(rig.bones.root);

  // 그림: 생김새가 같으면 같이 써요
  const look = JSON.stringify([p.tex, p.ink, p.body, p.mark, p.belly, p.blushCol, p.headH, p.eyes, p.eyeCX, p.eyeGap, p.eyeY, p.eyeTilt, p.eyeR, p.brows, p.browCX, p.browGap, p.browY, p.browTilt, p.browLift, p.nose, p.noseX, p.noseY, p.noseRX, p.noseRY, p.noseRot,
    p.mouthX, p.lips, p.blush, p.sweat, p.tears, p.anger, p.stripes, p.speck, p.eyePatch, p.spots, p.muzzle, p.line]);
  const skinKey = JSON.stringify([p.ink, p.body, p.mark, p.belly, p.bowCol, p.headH, p.spots, p.backStripes, p.bellyPatch, p.socks, p.bow, p.vest]);
  const open = critShare("open" + look, () => paintCritterFace(p, false)), blink = critShare("blink" + look, () => paintCritterFace(p, true));
  const tex = [open, blink, critShare("back" + skinKey, () => paintCritterBack(p)), critShare("bodyF" + skinKey, () => paintCritterBody(p, false)), critShare("bodyB" + skinKey, () => paintCritterBody(p, true))];
  const mark = p.mark || p.ink, earCol = p.ear || p.body, tailCol = p.tailCol || p.body;
  const earPat = p.earPat === "auto" ? (CRIT_INNER.includes(p.ears) ? "inner" : "none") : p.earPat, tailPat = p.tailPat === "auto" ? ({ big: "curl", fox: "tip" }[p.tail] || "none") : p.tailPat;
  const face = critProjected(open.tex, tex[2].tex, CRIT_FACE), mats = { head: face, body: critProjected(tex[3].tex, tex[4].tex, CRIT_BODY) };
  mats.earR = mats.earL = critPatterned(earCol, earPat === "inner" ? p.innerEar : mark, earPat);
  mats.tail = critPatterned(tailCol, tailPat === "tip" ? p.belly : mark, tailPat, CRIT_RIG.CURL[p.tail] || [0, 9, .1]);
  const ink = inkMaterial(p.ink, p.line * p.unit), chinInk = new THREE.MeshBasicMaterial({ color: col(p.ink), toneMapped: false }), I4 = new THREE.Matrix4();
  let bodyMesh = null;
  const put3 = (g, m, shadow) => { const mesh = new THREE.SkinnedMesh(g, m); mesh.bind(rig.skeleton, I4); mesh.frustumCulled = false; mesh.castShadow = shadow; holder.add(mesh); if (g === rig.geos.body && !bodyMesh) bodyMesh = mesh; };   // 움직이면 처음 크기를 벗어날 수 있어서 화면 밖 검사를 꺼요
  for (const [k, g] of Object.entries(rig.geos)) { put3(g, mats[k].m, true); put3(g, ink, false); }
  put3(rig.chin, chinInk, false);
  const head = rig.anchor("head"), chest = rig.anchor("chest"), height = model.position.y + ((rig.top - CRIT_OY) / CRIT_K) * p.unit;

  let fixed = null, last = null, fk = 0, prevT = null;   // pose()로 정한 자세. 있으면 걷기 · 숨쉬기 대신 써요(fk: 섞는 정도, 0.2초쯤에 넘어가요)
  function animate(time, { speed = 0, phase = 0 } = {}) {
    const t = time + (p.blinkSeed || 0), sw = Math.sin(phase) * speed, up = Math.abs(Math.cos(phase)) * speed, still = 1 - speed, br = Math.sin(time * 2.2) * still, sway = Math.sin(time * 3.1) * (.35 + .65 * speed);
    const dt = prevT == null ? 1 : clamp(time - prevT, 0, .1); prevT = time; fk = clamp(fk + (fixed ? 1 : -1) * dt * 5, 0, 1);
    if (fk >= 1) rig.pose(fixed);
    else {
      const ear = t % 5.3 > 5.1 ? -16 * still * Math.sin(((t % 5.3) - 5.1) * Math.PI / .2) : 0;   // 가끔 귀를 쫑긋
      const idle = ({
        root: { py: up * 2.5, rz: -5 * sw, squash: 1 + br * .012 + (up - .5 * speed) * .04 }, chest: { ry: 7 * sw }, head: { rx: 1.2 + 1.2 * br, ry: -5 * sw, rz: 3 * sw },
        legR: { rx: -38 * sw }, legL: { rx: 38 * sw }, armR: { rx: 40 * sw, rz: 4 + 3 * br + 4 * speed }, armL: { rx: -40 * sw, rz: 4 + 3 * br + 4 * speed },
        earBR: { rx: -9 * up, rz: ear }, earBL: { rx: -9 * up }, tail1: { ry: 8 * sway }, tail3: { rz: 6 * Math.sin(time * 2.2 + 1) * (.5 + .5 * speed) }, tail4: { rz: 7 * Math.sin(time * 2.2 + .4) * still },
      });
      rig.pose(fk > 0 && last ? critMixPose(idle, last, fk * fk * (3 - 2 * fk)) : idle);
    }
    face.u.uFront.value = !p.noBlink && t % 3.7 > 3.56 ? blink.tex : open.tex;
  }
  animate(0);
  const pose = (P, snap) => { fixed = P || null; if (P) last = P; if (snap) fk = P ? 1 : 0; if (P && fk >= 1) rig.pose(P); };   // 다 섞인 뒤엔 바로 적용(손에 든 물건이 한 프레임 늦지 않게)   // 예: pose({ armL: { rz: 52 } }) · pose(null)이면 0.2초에 걸쳐 다시 움직여요. snap이면 바로
  const each = new Set(Object.values(mats));
  function setLight(k) { for (const { m } of each) m.color.setScalar(k); }
  function dispose() { for (const { m } of each) m.dispose(); ink.dispose(); chinInk.dispose(); rig.skeleton.dispose(); for (const x of tex) x.free(); }   // 모양은 모두 같이 쓰므로 지우지 않아요
  /* 손끝(앞발 살) 자리를 세계 좌표로: 팔을 늘이거나 비틀어도 살과 똑같이 움직여요. 손에 물건을 쥘 땐 이걸 써요(anchor는 뼈 자리라 늘이면 어긋나요) */
  const tips = critHandTips(rig.geos.body), _hv = new THREE.Vector3();
  function hand(side, out = new THREE.Vector3()) {
    root.updateMatrixWorld(true); out.set(0, 0, 0); const pos = rig.geos.body.attributes.position, ids = tips[side];
    for (const i of ids) { _hv.fromBufferAttribute(pos, i); bodyMesh.applyBoneTransform(i, _hv); out.add(_hv); }
    return bodyMesh.localToWorld(out.divideScalar(ids.length));
  }
  return { root, model, head, chest, params: p, height, animate, setLight, pose, dispose, anchor: rig.anchor, hand };   // anchor("foreR"): 오른손에 낚싯대 같은 걸 쥐어요 (82_fishing)
}
