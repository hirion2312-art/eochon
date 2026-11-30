/* ===================== 캐릭터 몸 모델 (그림 실측판) =====================
   치이카와 라이프심(hirion2312-art/chiikawa · character.js)의 몸 구조(선반 머리 · 원통 UV 얼굴 그림 · 뒷면 부풀리기 먹선 · 몸 표면 팔 · 꼬리 ·
   통통 걸음 · 숨쉬기 · 깜빡임)를 가져와, 2026-11-29 그림(guinong2/ref/sketch-2026-11-29.jpg)을 픽셀 단위로 재서 맞췄어요.
   잰 방법: 그림을 캐릭터마다 잘라 먹 덩어리(눈 · 코 · 눈썹 · 줄무늬)의 중심 · 크기와, 가로 · 세로 줄마다 윤곽선 자리를 읽었어요.
   단위: 머리 반폭 = 1, 높이는 턱선 가운데(가장 낮은 곳) = 0. 그림 속 붓선 굵기 ≈ .06, 턱선은 조금 더 굵게(≈ .085).
   - 다람쥐: 머리 높이 1.29(위가 평평) · 세모 귀(바깥 선이 수직, 정수리 위로 .17) · 얼굴 중심이 왼쪽으로 −.12 · 눈 간격 ±.50 · 눈 높이 .50
             코 (−.10, .275) · 줄무늬 3개(.78 ~ 1.29) · 오른쪽 눈 왼쪽 위 작은 먹 점 · 몸 반폭 .725 높이 .70 · 큰 타원 꼬리
   - 강아지: 머리 높이 1.44(둥근 지붕) · 까만 귀(왼쪽 (−1.03, .85) 45° 처짐, 오른쪽 (.87, 1.0) 32° 처짐) · 눈 간격 ±.55 높이 .41/.48(고개 기울임)
             눈썹 점 (−.51, .73) (.49, .79) · 납작한 코 (.04, .27) · 몸 반폭 .70 높이 .80 · 옆구리 아래 까만 공 꼬리
   - (토끼는 2026-11-29 사용자 요청으로 뺐어요. 긴 귀 · 리본은 꾸미기 부품으로 남겨 둬요)
   - 입: 볼 사이 턱선에서 아래로 삐죽 나온 둥근 끝 V가 입이에요(2026-11-30 사용자 설명). 그림 실측: 입 끝이 볼보다 ≈ .09 낮고 폭 ±.27,
          다람쥐 x ≈ 0 · 강아지 x ≈ +.10. 머리 아래 앞쪽을 빚어 만들고(mouth 깊이 · mouthW 폭 · mouthX 자리 · cheek 볼 볼록), 턱선 먹선이 그 윤곽을 따라가요
   - 몸: 작고 둥근 콩 · 달걀 몸(2026-11-30 요청: 각지고 큰 네모 몸 대신). 반폭 .60 · 높이 .62 · 깊이 .50, 단면은 타원, 배 아래가 가장 넓고 바닥이 둥글어요
   - 팔: 그림 속 좌우 길이 차이는 의도가 아니래요(2026-11-29) → 모두 같은 비율 · 좌우 대칭(CRIT_BASE.arms). 팔 길이는 꾸미기로(armK)
   - 기본형(2026-11-30 요청): 강아지 몸 · 머리(둥근 지붕) · 얼굴 배치(눈 · 눈썹 · 코 · 입 자리)가 모든 동물의 기본형(CRIT_BASE)이에요.
     「시작 동물」(CRIT_PRESETS: 강아지 · 다람쥐 · 고양이 · 토끼 · 곰 · 여우)은 이 위에 부품 · 무늬 · 색만 끼운 묶음이에요.
     부품 목록은 CRIT_PARTS(귀 9 · 꼬리 8 · 눈 6 · 눈썹 5 · 코 4 · 입 6 · 꾸밈 4 · 무늬 9), 표정은 CRIT_EXPRS(눈 · 눈썹 · 입 · 꾸밈을 한 번에).
     얼굴은 paintCritterFace(정면 좌표로 그린 모양을 머리 둘레에 맞게 휘어 칠함), 몸 무늬는 paintCritterBody(몸 둘레를 펼친 그림)에 그려요.
     위 다람쥐 실측값 중 얼굴 자리(−.12 치우침 등)는 이제 쓰지 않아요. 다람쥐도 강아지 얼굴 배치를 써요(머리 모양 · 귀 · 꼬리 · 무늬만 다람쥐)
   - 다리: 동그란 배 밑, 몸 앞쪽에서 나온 짧고 가는 기둥 두 개로 서요(2026-11-30 요청으로 짧고 얇게. legH 길이 · legR 굵기, 꾸미기로 길이 조절)
   얼굴은 원작 그림 · 스캔 없이 코드로 붓 먹 점을 찍어요. */
const FACE_SPAN_X = 3, FACE_SPAN_T = 1.9;
const HEAD_PROF = {   // [반지름, 높이] 정수리 → 턱 (그림 실측, 높이는 이 프로필의 정수리 높이로 나눠 headH 배율)
  mochi: [[0, 1.29], [.3, 1.29], [.5, 1.285], [.62, 1.27], [.72, 1.23], [.79, 1.15], [.82, 1.05], [.88, .9], [.96, .67], [1, .5], [1, .35], [.9, .21], [.77, .12], [.56, .05], [.3, .013], [0, 0]],
  dome: [[0, 1.44], [.25, 1.41], [.4, 1.34], [.55, 1.25], [.66, 1.15], [.8, 1], [.9, .86], [.965, .69], [1, .5], [.99, .4], [.94, .27], [.84, .15], [.7, .08], [.5, .04], [.26, .01], [0, 0]],
  round: [[0, 1.34], [.3, 1.3], [.57, 1.2], [.77, 1.03], [.9, .88], [.97, .76], [1, .55], [.99, .45], [.92, .26], [.82, .15], [.7, .09], [.5, .05], [.25, .012], [0, 0]],
};
const CRIT_BASE = {   // 강아지 그림 실측이 모든 동물의 기본형(몸 · 머리 · 얼굴 배치). 종류는 이 위에 부품 · 무늬 · 색만 바꿔요
  name: "", unit: .36, ink: "#1b1815", line: .068, chinLine: .048,
  body: "#ffffff", ear: null, innerEar: "#f4bcc2", tailCol: null, mark: null, belly: "#fbe3c8", bowCol: null, blushCol: "#f6b7bf",
  head: "dome", headH: 1.44, depth: .8, mouth: .095, mouthW: .27, mouthX: .1, cheek: .022,
  bodyW: .6, bodyH: .62, bodyD: .5, legH: .15, legR: .095, legX: .25, legK: 1,
  eyes: "dot", eyeCX: -.01, eyeGap: .55, eyeY: .445, eyeTilt: .07, eyeR: .097,
  brows: "dots", browCX: -.01, browGap: .5, browY: .76, browTilt: .06, browLift: 0,
  nose: "oval", noseX: .04, noseY: .27, noseRX: .093, noseRY: .067, noseRot: 0,
  lips: "none", blush: false, sweat: false, tears: false, anger: false,
  stripes: false, speck: false, eyePatch: false, spots: false, muzzle: false, bellyPatch: false, backStripes: false, socks: false, bow: false,
  ears: "flop", earK: 1, tail: "ball", tailSide: 1, tailSize: 1, arms: [[.8, .25], [.8, .25]], armK: 1,
};
const NOSE_KINDS = { dot: { noseRX: .07, noseRY: .064, noseRot: 0 }, oval: { noseRX: .093, noseRY: .066, noseRot: 0 }, dash: { noseRX: .056, noseRY: .058, noseRot: -.4 }, tri: { noseRX: .08, noseRY: .06, noseRot: 0 } };
const CRIT_PRESETS = {   // 시작 동물: 모두 같은 기본형 + 부품
  puppy: { name: "강아지", ear: "#1b1815", tailCol: "#1b1815" },
  squirrel: { name: "다람쥐", ears: "pointy", tail: "big", stripes: true, speck: true, brows: "none", nose: "dot", ...NOSE_KINDS.dot },
  cat: { name: "고양이", body: "#fde9c9", mark: "#e0a064", innerEar: "#f6b9ab", ears: "cat", tail: "cat", stripes: true, brows: "none", nose: "tri", ...NOSE_KINDS.tri, lips: "cat" },
  bunny: { name: "토끼", ears: "long", tail: "bunny", brows: "none", nose: "tri", ...NOSE_KINDS.tri, lips: "cat", blush: true },
  bear: { name: "곰", body: "#c9a27e", belly: "#f4e2c8", innerEar: "#f4e2c8", ears: "round", tail: "bunny", brows: "none", muzzle: true, bellyPatch: true },
  fox: { name: "여우", body: "#f2a865", belly: "#fffaf1", innerEar: "#fffaf1", mark: "#4a3b32", tailCol: null, ears: "fox", tail: "fox", brows: "none", nose: "dot", ...NOSE_KINDS.dot, muzzle: true, bellyPatch: true, socks: true },
};
const critParams = (kind, over = {}) => ({ ...CRIT_BASE, ...(CRIT_PRESETS[kind] || {}), ...over });
/* 공방 고르기 목록 (값, 이름) */
const CRIT_PARTS = {
  ears: [["flop", "늘어진 귀"], ["pointy", "뾰족 귀"], ["cat", "세모 귀"], ["fox", "큰 세모 귀"], ["long", "긴 귀"], ["lop", "처진 긴 귀"], ["round", "동글 귀"], ["mouse", "큰 동글 귀"], ["none", "귀 없음"]],
  tail: [["ball", "공 꼬리"], ["big", "큰 꼬리"], ["cat", "긴 꼬리"], ["fox", "복슬 꼬리"], ["bunny", "솜뭉치 꼬리"], ["curl", "꼬불 꼬리"], ["puff", "작은 혹 꼬리"], ["none", "꼬리 없음"]],
  eyes: [["dot", "콩 눈"], ["big", "반짝 눈"], ["oval", "세로 눈"], ["smile", "웃는 눈"], ["line", "졸린 눈"], ["squint", "질끈 눈"]],
  brows: [["none", "없음"], ["dots", "점 눈썹"], ["short", "짧은 눈썹"], ["angry", "화난 눈썹"], ["worried", "걱정 눈썹"]],
  nose: [["oval", "납작 코"], ["dot", "점 코"], ["tri", "세모 코"], ["dash", "짧은 코"]],
  lips: [["none", "턱 입만"], ["smile", "방긋 입"], ["cat", "ω 입"], ["open", "벌린 입"], ["o", "오 입"], ["frown", "시무룩 입"]],
  extras: [["blush", "볼터치"], ["sweat", "땀방울"], ["tears", "눈물"], ["anger", "뿔난 표시"]],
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

/* ---------- 먹선: 뒷면을 법선 쪽으로 부풀림. 붓처럼 굵기가 조금씩 흔들려요 ---------- */
function inkMaterial(color, thickness) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, toneMapped: false, uniforms: { color: { value: col(color) }, thickness: { value: thickness } },
    vertexShader: `uniform float thickness; attribute float inkK;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.);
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
function paintCritterFace(p, prof, blink) {
  const W = 2048, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = p.body; g.fillRect(0, 0, W, H);
  const hh = p.headH, pxX = W / FACE_SPAN_X, pxY = H / FACE_SPAN_T;
  const rAt = (y) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return .1; };
  // 정면에서 본 자리(x, y) → 그림 위 자리 X · Y, 정면 1칸이 그림에서 몇 픽셀인지(sx: 머리 둘레에 감기는 만큼 늘어남)
  const P = (x, y) => { const r = Math.max(.08, rAt(y)), s = clamp(x / r, -.97, .97), phi = Math.asin(s); return { X: W / 2 + phi * .95 * pxX, Y: (hh - y) / FACE_SPAN_T * H, sx: Math.min(5 * pxX, .95 * pxX / (r * Math.sqrt(1 - s * s))) }; };
  // 정면 좌표로 그린 모양을 머리 둘레에 맞게 휘어서 칠해요 (가장자리에서도 모양이 안 일그러지게)
  const shape = (fn, N = 48) => { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = fn((i / N) * Math.PI * 2), q = P(x, y); i ? g.lineTo(q.X, q.Y) : g.moveTo(q.X, q.Y); } g.closePath(); };
  const blob = (cx, cy, rx, ry, seed, color, rot = 0) => { const R = mulberry(seed), w = [R() * 6.3, R() * 6.3]; g.fillStyle = color;
    shape((a) => { const k = 1 + .06 * Math.sin(a * 2 + w[0]) + .035 * Math.sin(a * 3 + w[1]), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; }); g.fill(); };
  const stroke = (pts, w, seed, color = p.ink) => { g.fillStyle = color; const m0 = pts[pts.length >> 1], q0 = P(m0[0], m0[1]); brush(g, pts.map(([x, y]) => { const q = P(x, y); return [q.X, q.Y]; }), w * q0.sx, seed); };
  const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(-1 + (2 * i) / n));
  const ink = p.ink, mark = p.mark || ink, eR = p.eyeR;
  const eyes = [[p.eyeCX - p.eyeGap, p.eyeY - p.eyeTilt / 2], [p.eyeCX + p.eyeGap, p.eyeY + p.eyeTilt / 2]];
  const mx = p.mouthX, my = Math.min(p.noseY - .118, .17);
  // 1. 바탕 무늬: 주둥이 색 · 점박이 · 눈 얼룩
  if (p.muzzle) blob((p.noseX + mx) / 2, (p.noseY + my) / 2 - .04, .33, .2, 5, p.belly);
  if (p.spots) [[-.78, .98, .13, .1], [.7, 1.16, .1, .08], [-.3, 1.3, .08, .06], [.88, .62, .08, .1], [-.92, .42, .07, .09], [.35, 1.36, .06, .05]].forEach(([x, y, rx, ry], i) => blob(x, y, rx, ry, 50 + i, mark));
  if (p.eyePatch) { const [ex, ey] = eyes[1]; blob(ex + .02, ey + .02, eR * 2.3, eR * 2.2, 21, mark, .3); }
  if (p.blush) { for (const [ex, ey] of eyes) { const q = P(ex * 1.04, ey - .17); const gr = g.createRadialGradient(q.X, q.Y, 0, q.X, q.Y, .15 * q.sx); gr.addColorStop(0, p.blushCol); gr.addColorStop(1, p.blushCol + "00"); g.fillStyle = gr; g.beginPath(); g.ellipse(q.X, q.Y, .16 * q.sx, .085 * pxY, 0, 0, 7); g.fill(); } }
  if (p.stripes) {   // 정수리 줄무늬 3개 (다람쥐 그림 실측 간격 · 길이, 얼굴 가운데에 맞춤)
    const yAtR = (r) => { for (let i = 1; i < prof.length; i++) if (prof[i][0] >= r) return prof[i][1]; return hh * .5; };   // 정수리에서 반지름 r이 되는 높이
    [[-.19, -.2, .79], [-.01, -.025, .77], [.21, .18, .8]].forEach(([x0, x1, yEnd], i) => {
      const cx = p.eyeCX + .01 + x0, top = Math.min(hh + .03, yAtR(Math.abs(cx) + .2) + .02), end = Math.min(top - .32, p.eyeY + .33);
      const pts = []; for (let t = 0; t <= 1.0001; t += 1 / 16) pts.push([p.eyeCX + .01 + mix(x0, x1, t) + Math.sin(t * 3 + i) * .006, mix(top, end, t)]);
      stroke(pts, .046, 31 + i, mark);
    });
  }
  if (p.speck) { const q = P(p.eyeCX + p.eyeGap - .25, p.eyeY + .17); g.fillStyle = ink; inkBlob(g, q.X, q.Y, .02 * q.sx, .03 * pxY, 9, .4); }
  // 2. 눈썹
  const by = p.browY + p.browLift;
  if (p.brows && p.brows !== "none") for (const [s, dy] of [[-1, -p.browTilt / 2], [1, p.browTilt / 2]]) {
    const bx = p.browCX + s * p.browGap, y = by + dy, out = bx + s * .11, inn = bx - s * .11;
    if (p.brows === "dots") { const q = P(bx, y); g.fillStyle = ink; inkBlob(g, q.X, q.Y, .044 * q.sx, .058 * pxY, 70 + s, s * .1); }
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
  if (p.sweat) drop(.62, 1.02, .06, true, 112);
  if (p.anger) { const ax = -.6, ay = 1.08, d = .055;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx2, sy2], i) => stroke([[ax + sx2 * d * 2.2, ay + sy2 * d * .55], [ax + sx2 * d * .85, ay + sy2 * d * .85], [ax + sx2 * d * .55, ay + sy2 * d * 2.2]], .024, 120 + i, "#e0574a")); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/* 몸 그림: 몸 둘레를 펼친 그림(u = 둘레 각, v = 높이)에 배 무늬 · 점박이 · 등 줄무늬를 칠해요 */
function paintCritterBody(p, halfW, bh) {
  const W = 1024, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = p.body; g.fillRect(0, 0, W, H);
  const top = .42, Y = (y) => (1 - (y + bh) / (top + bh)) * H, X = (phi) => ((phi + Math.PI) / (Math.PI * 2)) * W;
  const at = (x, y, back) => { const hw = Math.max(.05, halfW(y)), a = Math.asin(clamp(x / hw, -.999, .999)); let phi = back ? Math.PI - a : a; if (phi > Math.PI) phi -= Math.PI * 2; return [X(phi), Y(y)]; };
  const poly = (fn, back, N = 48) => { for (const off of [-W, 0, W]) { g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = fn((i / N) * Math.PI * 2), [px, py] = at(x, y, back); i ? g.lineTo(px + off, py) : g.moveTo(px + off, py); } g.closePath(); g.fill(); } };
  const ell = (cx, cy, rx, ry, back, seed) => { const R = mulberry(seed), w = R() * 6.3; poly((a) => { const k = 1 + .05 * Math.sin(a * 3 + w); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }, back); };
  if (p.bellyPatch) { g.fillStyle = p.belly; ell(0, -bh * .5, halfW(-bh * .5) * .62, bh * .36, false, 7); }
  const mark = p.mark || p.ink;
  if (p.spots) { g.fillStyle = mark; [[-.24, -bh * .38, .08, .065, false], [.26, -bh * .6, .065, .055, false], [.16, -bh * .36, .09, .07, true], [-.2, -bh * .58, .075, .06, true], [.43, -bh * .45, .05, .06, true]].forEach(([x, y, rx, ry, back], i) => ell(x, y, rx, ry, back, 30 + i)); }
  if (p.backStripes) { g.fillStyle = mark; for (const [x, i] of [[-.15, 0], [0, 1], [.15, 2]]) { const R = mulberry(40 + i); for (let t = 0; t <= 1; t += .01) { const y = mix(.02, -bh * .72, t), [px, py] = at(x + Math.sin(t * 3 + i) * .008, y, true), hw = Math.max(.05, halfW(y)); const w = .05 * (.8 + .4 * Math.sin(Math.PI * t)) * (W / (Math.PI * 2)) / hw * (.9 + R() * .2); for (const off of [-W, 0, W]) { g.beginPath(); g.arc(px + off, py, w / 2, 0, 7); g.fill(); } } } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- 몸 만들기 ---------- */
function makeCritter(params) {
  const p = { ...CRIT_BASE, ...params }, mats = [], ink = inkMaterial(p.ink, p.line * p.unit);
  const mat = (color, extra = {}) => { const m = new THREE.MeshBasicMaterial({ color: col(color), vertexColors: true, toneMapped: false, ...extra }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const inkFill = () => { const m = new THREE.MeshBasicMaterial({ color: col(p.ink), toneMapped: false }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const root = new THREE.Group(), puppet = new THREE.Group(), model = new THREE.Group();
  root.add(puppet); puppet.add(model); model.scale.setScalar(p.unit); model.position.y = (p.bodyH + p.legH * p.legK + p.line + .02) * p.unit;   // 바닥 먹선이 땅에 묻히지 않게
  const part = (geo, parent, pos, m, outline = true) => { if (!geo.attributes.color) softShade(geo); if (!geo.attributes.inkK) geo.setAttribute("inkK", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1), 1)); const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.castShadow = true; if (outline) mesh.add(new THREE.Mesh(geo, ink)); parent.add(mesh); return mesh; };
  const tag = (m) => { m.userData.attached = true; return m; };
  const hh = p.headH, bodyCol = p.body, inkLine = (pts, r, taper = 10) => { const m = new THREE.Mesh(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => r * (.86 + .14 * Math.sin(u * 19)) * Math.min(1, u * taper + .25, (1 - u) * taper + .25), Math.max(24, pts.length * 4), 8), inkFill()); model.add(m); return m; };

  // 머리: 그림에서 잰 옆 윤곽을 돌려 깎음. 턱 아래 앞쪽만 빚어 입을 만들어요:
  //   볼 사이에서 아래로 삐죽 나온 둥근 끝 V(입) · 그 양옆 살짝 오목 · 볼은 살짝 볼록 (그림 실측: 입 끝이 볼보다 ≈ .09 낮고 폭 ±.27)
  const raw = HEAD_PROF[p.head] || HEAD_PROF.round, k0 = hh / raw[0][1];
  const prof = smoothProf(raw.map(([r, y]) => [r, y * k0]), .012); prof[0][0] = 0; prof[prof.length - 1][0] = 0;
  const head = shellGeo(prof, { sx: 1, sz: p.depth, NC: 160, uv: (phi, y0) => [.5 + (phi * .95) / FACE_SPAN_X, 1 - (hh - y0) / FACE_SPAN_T],
    deform: (x, y, z, phi, y0, r) => {
      const front = smooth(.02, .55, z / Math.max(.05, r * p.depth)) * smooth(.36, .03, y0); if (front <= 0) return [x, y, z];
      const dx = Math.abs(x - p.mouthX), u = dx / p.mouthW, t = .17, uu = (Math.hypot(u, t) - t) / (Math.hypot(1, t) - t);   // 끝만 둥근 V
      const m = uu < 1 ? p.mouth * Math.pow(1 - uu, 1.6) : 0, ch = p.cheek * Math.exp(-(((dx - .5) / .17) ** 2));
      const d = (m + ch) * front; return [x, y - d, z + m * front * .3];
    } });
  const faceTex = { open: paintCritterFace(p, prof, false), blink: paintCritterFace(p, prof, true) };
  const faceMat = mat("#ffffff", { map: faceTex.open });
  part(head, model, [0, 0, 0], faceMat);

  // 몸: 머리 밑에 작은 콩 · 달걀 몸 (단면은 타원, 배 아래가 가장 넓고 바닥은 둥글게). 위쪽은 머리 속에 묻혀요
  const bh = p.bodyH, BW = p.bodyW, BD = p.bodyD;
  const bodyProf = smoothProf([[0, .42], [.5, .41], [.72, .35], [.8, .22], [.84, .08], [.88, -.02], [.95, -bh * .2], [.99, -bh * .37], [1, -bh * .51], [.98, -bh * .65], [.92, -bh * .78], [.8, -bh * .885], [.6, -bh * .96], [.33, -bh * .994], [0, -bh]], .012);
  bodyProf[0][0] = 0; bodyProf[bodyProf.length - 1][0] = 0;
  const bodyRN = (y) => { if (y >= bodyProf[0][1]) return 0; for (let i = 1; i < bodyProf.length; i++) { const a = bodyProf[i - 1], b = bodyProf[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return 0; };
  const bodyHalfW = (y) => bodyRN(y) * BW;
  const bodyTex = paintCritterBody(p, bodyHalfW, bh);
  part(shellGeo(bodyProf, { sx: BW, sz: BD, NC: 80, uv: (phi, y0) => [(phi + Math.PI) / (Math.PI * 2), (y0 + bh) / (.42 + bh)] }), model, [0, 0, 0], mat("#ffffff", { map: bodyTex }));
  const zf = (x, y = 0) => { const r = bodyRN(y); return r <= 0 ? 0 : BD * r * Math.sqrt(Math.max(0, 1 - (x / (BW * r)) ** 2)); };   // 몸 앞면의 z (높이 y에서)

  // 턱선: 정면에서 본 머리 아래 윤곽(x마다 가장 낮은 점 · 입 끝 포함)을 굵은 먹선으로. 몸 앞면이나 머리 앞면 중 앞쪽에 얹어요
  {
    const hp = head.attributes.position, bins = 120, X0 = -1.1, X1 = 1.1, bw = (X1 - X0) / bins, bin = (x) => Math.round((x - X0) / bw);
    const scan = (front) => {
      const low = new Array(bins + 1).fill(1e9), zAt = new Array(bins + 1).fill(-1e9);
      for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); if ((front ? z < -.05 : z > .05) || y > hh * .45) continue; const k = bin(x); if (k >= 0 && k <= bins && y < low[k]) low[k] = y; }
      for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i) * (front ? 1 : -1), k = bin(x); if (k < 0 || k > bins || y > low[k] + .07) continue; if (z > zAt[k]) zAt[k] = z; }
      const xs = [], ys = [], zs = [];
      for (let k = 0; k <= bins; k++) { const x = X0 + k * bw; if (low[k] > 1e8 || Math.abs(x) > bodyHalfW(low[k]) + .035) continue; xs.push(x); ys.push(low[k]); zs.push(zAt[k]); }
      const ysm = movingAvg(movingAvg(ys, 2, false), 1, false), zsm = movingAvg(zs, 2, false);
      return xs.map((x, k) => { const y = ysm[k], zb = zf(clamp(x, -bodyHalfW(y) * .999, bodyHalfW(y) * .999), y); return new THREE.Vector3(x, y - .006, Math.max(zb * .985, zsm[k] - .02) + .016); });
    };
    const line = scan(true), back = scan(false).reverse().map((v) => new THREE.Vector3(v.x, v.y, -v.z));
    line.forEach((v) => { v.y += Math.sin(v.x * 7.3 + 1) * .006; });
    // 한 바퀴 고리: 앞(굵게, 입 · 볼) → 옆 → 뒤(가늘게) → 옆. 이음매에 먹 덩이가 생기지 않게 관 하나로 이어요
    if (line.length > 4 && back.length > 4) {
      const R = line[line.length - 1], L = line[0], B0 = back[0], B1 = back[back.length - 1];
      const side = (a2, b2, s2) => new THREE.Vector3(s2 * (Math.max(Math.abs(a2.x), Math.abs(b2.x)) + .01), (a2.y + b2.y) / 2, (a2.z + b2.z) / 2 * .2);
      const curve = new THREE.CatmullRomCurve3([...line, side(R, B0, 1), ...back, side(L, B1, -1)], true, "centripetal");
      const m = new THREE.Mesh(tubeAlong(curve, (u) => { const q = curve.getPointAt(u % 1); return p.chinLine * (.72 + .28 * smooth(-.05, .2, q.z)) * (.9 + .1 * Math.sin(u * 61)); }, 360, 8, true), inkFill());
      model.add(m);
    }
  }

  // 다리: 동그란 배 밑에서 나온 짧고 통통한 기둥 + 앞으로 살짝 둥근 발. 엉덩이 관절에서 걸을 때 앞뒤로 흔들어요
  const LH = p.legH * p.legK, LR = p.legR, legs = [-1, 1].map((s) => {
    const geo = lathe([[0, -LH - .1], [LR * .7, -LH - .098], [LR * 1.02, -LH - .075], [LR * 1.1, -LH - .035], [LR * 1.06, -LH + .01], [LR * .98, -LH * .5], [LR * .95, 0], [LR * .82, .07], [0, .1]], 24);
    geo.scale(1, 1, 1.12);
    const hip = new THREE.Group(); hip.position.set(s * p.legX * (BW / .6), -bh + .1, .17); model.add(hip);
    tag(part(geo, hip, [0, 0, 0], mat(p.socks ? (p.mark || p.ink) : bodyCol))); return hip;
  });

  // 팔: 어깨(머리 바로 밑) 옆에서 비죽 나온 작은 뭉툭이. [아래에서 바깥으로 기운 각, 길이]
  const arms = [], ARM_RX = -.24;
  if (p.arms) [-1, 1].forEach((s, k) => {
    const [ang, len] = p.arms[k], L = len * p.armK, R0 = .085, jy = -.13;
    const geo = lathe([[0, -L], [R0 * .5, -L + .008], [R0 * .84, -L + .04], [R0, -L * .5], [R0 * 1.02, -.02], [R0 * .9, .045], [0, .07]], 22); geo.scale(1, 1, .86);
    const joint = new THREE.Group(); joint.position.set(s * (bodyHalfW(jy) - .085), jy, .04); joint.rotation.set(ARM_RX, 0, s * ang); model.add(joint);
    tag(part(geo, joint, [0, 0, 0], mat(bodyCol))); arms.push({ joint, side: s, ang });
  });

  // 귀: 머리 옆 윤곽에서 「정수리에서 기운 각」 θ인 자리를 찾아, 그 법선 쪽으로 세워요 (머리 모양이 바뀌어도 제자리)
  const earCol = p.ear || bodyCol, ek = p.earK, rAt = (y) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return 0; };
  const onHead = (th) => { for (let i = 1; i < prof.length; i++) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; if (Math.atan2(-(y1 - y0), r1 - r0) >= th) return { x: (r0 + r1) / 2, y: (y0 + y1) / 2 }; } return { x: 1, y: hh * .5 }; };   // 바깥 법선이 수직에서 th만큼 기운 윤곽 자리
  const innerMat = () => { const m = new THREE.MeshBasicMaterial({ color: col(p.innerEar), toneMapped: false }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const earGroup = (s, th, sink) => { const q = onHead(th), g = new THREE.Group(); g.position.set(s * (q.x - Math.sin(th) * sink), q.y - Math.cos(th) * sink, -.02); g.rotation.set(0, -s * .18, -s * th); model.add(g); return g; };
  const triEar = (w, h, lean, round, withInner) => (s) => {   // 세모 귀: 밑변 w · 높이 h · 끝이 바깥으로 lean · 끝 둥글기 round
    const sh = new THREE.Shape(), tx = lean * w, P2 = (x, y) => new THREE.Vector2(s * x, y);
    sh.moveTo(...P2(-w / 2, -.2).toArray()); sh.lineTo(...P2(-w / 2, 0).toArray());
    sh.quadraticCurveTo(...P2(-w * .42 + tx * .3, h * .5).toArray(), ...P2(tx - round, h - round * .9).toArray());
    sh.quadraticCurveTo(...P2(tx, h + round * .35).toArray(), ...P2(tx + round, h - round * .9).toArray());
    sh.quadraticCurveTo(...P2(w * .46 + tx * .3, h * .5).toArray(), ...P2(w / 2, 0).toArray()); sh.lineTo(...P2(w / 2, -.2).toArray());
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelThickness: .045, bevelSize: .03, bevelSegments: 4, curveSegments: 10 });
    geo.translate(0, 0, -.025); smoothNormals(geo); const g = new THREE.Group(); tag(part(geo, g, [0, 0, 0], mat(earCol)));
    if (withInner) { const ish = new THREE.Shape(), k = .5; ish.moveTo(s * -w * k / 2, .02); ish.quadraticCurveTo(s * (tx * .8 - w * .12), h * .55, s * tx * .85, h * .78); ish.quadraticCurveTo(s * (tx * .8 + w * .14), h * .55, s * w * k / 2, .02); ish.closePath();
      const im = new THREE.Mesh(new THREE.ShapeGeometry(ish, 12), innerMat()); im.position.z = .073; g.add(im); }
    return g;
  };
  const EARS = {
    pointy: { th: .6, sink: .05, make: triEar(.42, .4, .14, .05, false) },          // 다람쥐: 바깥 선이 서 있는 세모
    cat: { th: .66, sink: .05, make: triEar(.4, .33, .06, .06, true) },             // 고양이: 낮고 넓은 세모 + 귀 속
    fox: { th: .58, sink: .06, make: triEar(.5, .56, .1, .05, true) },              // 여우: 크고 높은 세모 + 귀 속
    round: { th: .74, sink: .07, make: (s) => { const g = new THREE.Group(), g2 = new THREE.SphereGeometry(1, 24, 16); g2.scale(.2, .19, .09); tag(part(g2, g, [0, .1, 0], mat(earCol)));
      const im = new THREE.Mesh(new THREE.CircleGeometry(.105, 24), innerMat()); im.position.set(0, .1, .092); g.add(im); return g; } },
    mouse: { th: .86, sink: .09, make: (s) => { const g = new THREE.Group(), g2 = new THREE.SphereGeometry(1, 28, 18); g2.scale(.33, .31, .09); tag(part(g2, g, [0, .2, 0], mat(earCol)));
      const im = new THREE.Mesh(new THREE.CircleGeometry(.2, 28), innerMat()); im.position.set(0, .2, .092); g.add(im); return g; } },
    long: { th: .26, sink: .12, make: (s) => { const g = new THREE.Group(), geo = lathe([[0, -.47], [.07, -.45], [.105, -.34], [.115, -.1], [.112, .14], [.096, .3], [.06, .39], [0, .42]], 22); geo.scale(1, 1, .62);
      tag(part(geo, g, [0, .42, 0], mat(earCol))); const ish = new THREE.Shape(); ish.absellipse(0, 0, .052, .27, 0, Math.PI * 2); const im = new THREE.Mesh(new THREE.ShapeGeometry(ish, 20), innerMat()); im.position.set(0, .48, .074); g.add(im); g.rotation.z = -s * .1; return g; } },
  };
  if (EARS[p.ears]) for (const s of [-1, 1]) { const E = EARS[p.ears], g = earGroup(s, E.th, E.sink), e = E.make(s); e.scale.setScalar(ek); g.add(e); }
  else if (p.ears === "flop") {   // 강아지 그림: 늘어진 귀 왼쪽 (−1.03, .85) 45°, 오른쪽 (.87, 1.0) −32° (머리 높이 1.44 기준)
    const k = hh / 1.44;
    [[-1.05, .78 * k, .27, .13, .82], [.88, .98 * k, .21, .118, -.56]].forEach(([x, y, a, b, rot]) => {
      const g2 = new THREE.SphereGeometry(1, 26, 18); g2.scale(a * ek, b * ek, .1);
      const ear = tag(part(g2, model, [x * 1.05, y, -.03], mat(earCol))); ear.rotation.set(0, -Math.sign(x) * .45, rot, "YXZ");
    });
  } else if (p.ears === "lop") {   // 머리 옆으로 길게 처진 귀
    for (const s of [-1, 1]) { const q = onHead(1.05), g2 = new THREE.SphereGeometry(1, 26, 20); g2.scale(.15 * ek, .42 * ek, .1);
      const ear = tag(part(g2, model, [s * (q.x + .1), q.y - .28 * ek, .04], mat(earCol))); ear.rotation.set(0, s * .5, s * .22, "YXZ"); }
  }

  // 꼬리
  let tail = null; const tailCol = p.tailCol || bodyCol, ts = p.tailSize, side = p.tailSide;
  const backZ = (x, y) => -zf(x, y);
  if (p.tail === "big") {   // 다람쥐: 몸 옆 큰 타원 꼬리 (그림: 가로 .68 · 세로 .95). 몸 뒤에 있어 몸 옆선에 가려요
    tail = new THREE.Group(); tail.position.set(side * (BW + .3 * ts), -bh - LH + .52 * ts, -.42); model.add(tail);
    const g2 = new THREE.SphereGeometry(1, 30, 22); g2.scale(.36 * ts, .5 * ts, .22 * ts); const m = tag(part(g2, tail, [0, 0, 0], mat(tailCol))); m.rotation.z = -side * .14; m.userData.inkRamp = .015;
  } else if (p.tail === "ball") {   // 강아지: 옆구리 아래 공
    tail = new THREE.Group(); tail.position.set(side * (bodyHalfW(-bh * .68) + .05), -bh * .68, -.06); model.add(tail);
    tag(part(new THREE.SphereGeometry(.085 * ts, 18, 14), tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "puff") {   // 옆구리 작은 혹
    tail = new THREE.Group(); tail.position.set(side * (bodyHalfW(-bh * .6) + .03), -bh * .6, -.08); model.add(tail);
    const g2 = new THREE.SphereGeometry(1, 18, 14); g2.scale(.075 * ts, .1 * ts, .08 * ts); tag(part(g2, tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "bunny") {   // 엉덩이 뒤 솜뭉치 (울퉁불퉁 동글)
    const y = -bh * .66; tail = new THREE.Group(); tail.position.set(0, y, backZ(0, y) - .02); model.add(tail);
    const g2 = new THREE.SphereGeometry(.12 * ts, 26, 18), pp = g2.attributes.position; for (let i = 0; i < pp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pp, i), k = 1 + .07 * Math.sin(v.x * 60) * Math.sin(v.y * 55 + 1) * Math.sin(v.z * 50 + 2); pp.setXYZ(i, v.x * k, v.y * k, v.z * k); } g2.computeVertexNormals();
    tag(part(g2, tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "curl") {   // 엉덩이 뒤 꼬불 꼬리
    const y = -bh * .55; tail = new THREE.Group(); tail.position.set(0, y, backZ(0, y) + .02); model.add(tail);
    const pts = []; for (let t = 0; t <= 1.0001; t += 1 / 40) { const a = t * Math.PI * 3.2, r = .085 * (1 - .55 * t) * ts; pts.push(new THREE.Vector3(Math.sin(a) * r, (1 - Math.cos(a)) * r * .8 + t * .02, -t * .17 * ts)); }
    tag(part(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => .034 * ts * Math.min(1, (1 - u) * 6 + .45), 80, 12), tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "cat") {   // 엉덩이에서 옆 · 위로 휘어 올라가는 긴 꼬리
    const y = -bh * .7, x0 = side * .1; tail = new THREE.Group(); tail.position.set(x0, y, backZ(x0, y) + .03); model.add(tail);
    const pts = [[0, 0, 0], [.1, -.05, -.16], [.3, .02, -.28], [.44, .22, -.3], [.46, .46, -.26], [.38, .62, -.22]].map(([x, yy, z]) => new THREE.Vector3(side * x * ts, yy * ts, z * ts));
    tag(part(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => .058 * ts * (1 - .2 * u) * Math.min(1, (1 - u) * 14 + .55), 70, 14), tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "fox") {   // 크고 복슬한 꼬리 + 흰 끝
    const y = -bh * .62, x0 = side * BW * .45; tail = new THREE.Group(); tail.position.set(x0, y, backZ(x0, y) - .02); tail.rotation.set(-.5, 0, -side * .8); model.add(tail);
    const prof2 = [[0, 0], [.1, .03], [.2, .14], [.25, .33], [.24, .52], [.18, .7], [.09, .84], [0, .88]];
    const g2 = lathe(prof2.map(([r, yy]) => [r * ts, yy * ts]), 26); g2.scale(1, 1, .78); tag(part(g2, tail, [0, 0, 0], mat(tailCol)));
    const tip = lathe(prof2.filter(([, yy]) => yy >= .6).map(([r, yy]) => [(r + .012) * ts, yy * ts]).concat([[.0, .885 * ts]]).sort((a2, b2) => a2[1] - b2[1]).map((q, i, arr) => (i === 0 ? [0, q[1]] : q)), 26); tip.scale(1, 1, .78);
    tag(part(tip, tail, [0, .0, 0], mat(p.belly)));
  }
  // 리본: 그림처럼 붓선으로만 (고리 둘 · 매듭 · 끈 둘). 색을 고르면 고리를 그 색으로 채워요
  if (p.bow) {   // 리본: 붓선으로만 (고리 둘 · 매듭 · 끈 둘). 턱선 아래 가슴에. 색을 고르면 고리를 그 색으로 채워요
    const by0 = -.17, onBody = (x, y) => new THREE.Vector3(x, by0 + y, zf(x, by0 + y) * .99 + .018), lw = p.line * .42;
    const loop = (cx, cy, rx, ry, rot) => { const pts = []; for (let a = 0; a <= Math.PI * 2 + .01; a += Math.PI / 14) { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; pts.push(onBody(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot))); } return pts; };
    const L1 = [-.14, .005, .125, .05, -.2], L2 = [.13, -.002, .12, .05, .22];
    if (p.bowCol) for (const [cx, cy, rx, ry, rot] of [L1, L2]) { const s2 = new THREE.Shape(); s2.absellipse(0, 0, rx, ry, 0, Math.PI * 2); const m = new THREE.Mesh(softShade(new THREE.ShapeGeometry(s2, 24)), mat(p.bowCol)); m.position.copy(onBody(cx, cy)); m.position.z -= .004; m.rotation.z = rot; model.add(m); }
    inkLine(loop(...L1), lw, 60); inkLine(loop(...L2), lw, 60);
    inkLine([onBody(-.015, -.005), onBody(-.05, -.07), onBody(-.09, -.13)], lw, 6); inkLine([onBody(.015, -.008), onBody(.045, -.075), onBody(.08, -.13)], lw, 6);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 10), inkFill()); knot.position.copy(onBody(0, 0)); model.add(knot);
  }

  // 붙은 부품(귀 · 팔 · 발 · 꼬리)은 머리 · 몸 속에 묻힌 부분의 먹선을 꺼요 → 이음매에서 선이 삐져나오지 않고 밖으로 나온 윤곽만 남아요
  {
    const headSD = (x, y, z) => { const yy = clamp(y, 0, hh), d = Math.hypot(x, z / p.depth) - rAt(yy); return Math.max(d, y - hh, -y - .02); };
    const bodySD = (x, y, z) => Math.max((Math.hypot(x / BW, z / BD) - bodyRN(clamp(y, -bh + .001, .419))) * Math.min(BW, BD), -bh - y, y - .42);
    model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert(), v = new THREE.Vector3();
    const attached = []; model.traverse((o) => { if (o.isMesh && o.userData.attached) attached.push(o); });
    for (const m of attached) {
      const M = inv.clone().multiply(m.matrixWorld), pos = m.geometry.attributes.position, kk = m.geometry.attributes.inkK;
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(M); kk.setX(i, smooth(0, m.userData.inkRamp || .05, Math.min(headSD(v.x, v.y, v.z), bodySD(v.x, v.y, v.z)))); }
      kk.needsUpdate = true;
    }
  }
  root.updateMatrixWorld(true); const height = new THREE.Box3().setFromObject(root).max.y;
  function animate(time, { speed = 0, phase = 0 } = {}) {
    const swing = Math.sin(phase), breathe = Math.sin(time * 2.2) * (1 - speed), st = 1 + (1 - Math.abs(swing)) * .04 * speed + breathe * .012;
    puppet.position.y = Math.abs(swing) * .1 * p.unit * speed; puppet.scale.set(1 / st, st, 1 / st); puppet.rotation.z = swing * .06 * speed;
    legs[0].rotation.x = swing * .42 * speed; legs[1].rotation.x = -swing * .42 * speed;
    for (const a of arms) { a.joint.rotation.x = ARM_RX + swing * .55 * speed * a.side; a.joint.rotation.z = a.side * (a.ang + Math.sin(time * 2.2) * .03 * (1 - speed)); }
    if (tail) tail.rotation.y = Math.sin(time * 3.1) * (.04 + .12 * speed);
    faceMat.map = !p.noBlink && (time + (p.blinkSeed || 0)) % 3.7 > 3.56 ? faceTex.blink : faceTex.open;
  }
  function setLight(k) { for (const m of mats) m.color.copy(m.userData.base).multiplyScalar(k); }
  function dispose() { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) m.dispose(); ink.dispose(); faceTex.open.dispose(); faceTex.blink.dispose(); }
  return { root, model, params: p, height, animate, setLight, dispose };
}
