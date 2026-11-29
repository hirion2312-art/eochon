/* ===================== 캐릭터 몸 모델 (그림 실측판) =====================
   치이카와 라이프심(hirion2312-art/chiikawa · character.js)의 몸 구조(선반 머리 · 원통 UV 얼굴 그림 · 뒷면 부풀리기 먹선 · 몸 표면 팔 · 꼬리 ·
   통통 걸음 · 숨쉬기 · 깜빡임)를 가져와, 2026-11-29 그림(guinong2/ref/sketch-2026-11-29.jpg)을 픽셀 단위로 재서 맞췄어요.
   잰 방법: 그림을 캐릭터마다 잘라 먹 덩어리(눈 · 코 · 눈썹 · 줄무늬)의 중심 · 크기와, 가로 · 세로 줄마다 윤곽선 자리를 읽었어요.
   단위: 머리 반폭 = 1, 높이는 턱선 가운데(가장 낮은 곳) = 0. 그림 속 붓선 굵기 ≈ .06, 턱선은 조금 더 굵게(≈ .085).
   - 다람쥐: 머리 높이 1.29(위가 평평) · 세모 귀(바깥 선이 수직, 정수리 위로 .17) · 얼굴 중심이 왼쪽으로 −.12 · 눈 간격 ±.50 · 눈 높이 .50
             코 (−.10, .275) · 줄무늬 3개(.78 ~ 1.29) · 오른쪽 눈 왼쪽 위 작은 먹 점 · 몸 반폭 .725 높이 .70 · 큰 타원 꼬리
   - 강아지: 머리 높이 1.44(둥근 지붕) · 까만 귀(왼쪽 (−1.03, .85) 45° 처짐, 오른쪽 (.87, 1.0) 32° 처짐) · 눈 간격 ±.55 높이 .41/.48(고개 기울임)
             눈썹 점 (−.51, .73) (.49, .79) · 납작한 코 (.04, .27) · 몸 반폭 .70 높이 .80 · 옆구리 아래 까만 공 꼬리
   - 토끼:   머리 높이 1.34(공) · 가운데 선을 함께 쓰는 긴 귀 두 개(폭 .23, 정수리 위로 .72) · 눈 높이 .44/.51 · 작은 코 (−.02, .19)
             붓선으로만 그린 리본 · 몸 반폭 .64 높이 .80 · 옆구리 작은 혹 꼬리
   - 공통: 입 대신 턱선(가운데가 가장 낮은 얕은 U, 붓 흔들림) · 옆선이 곧고 바닥이 평평한 네모 몸 · 바닥 모서리 작은 발
   - 팔: 그림 속 좌우 길이 차이는 의도가 아니래요(2026-11-29) → 세 친구 모두 같은 비율 · 좌우 대칭(ARMS). 팔 길이는 꾸미기로(armK)
   얼굴은 원작 그림 · 스캔 없이 코드로 붓 먹 점을 찍어요. */
const FACE_SPAN_X = 3, FACE_SPAN_T = 1.9;
const HEAD_PROF = {   // [반지름, 높이] 정수리 → 턱 (그림 실측, 높이는 이 프로필의 정수리 높이로 나눠 headH 배율)
  mochi: [[0, 1.29], [.3, 1.29], [.5, 1.285], [.62, 1.27], [.72, 1.23], [.79, 1.15], [.82, 1.05], [.88, .9], [.96, .67], [1, .5], [1, .35], [.9, .21], [.77, .12], [.56, .05], [.3, .013], [0, 0]],
  dome: [[0, 1.44], [.25, 1.41], [.4, 1.34], [.55, 1.25], [.66, 1.15], [.8, 1], [.9, .86], [.965, .69], [1, .5], [.99, .4], [.94, .27], [.84, .15], [.7, .08], [.5, .04], [.26, .01], [0, 0]],
  round: [[0, 1.34], [.3, 1.3], [.57, 1.2], [.77, 1.03], [.9, .88], [.97, .76], [1, .55], [.99, .45], [.92, .26], [.82, .15], [.7, .09], [.5, .05], [.25, .012], [0, 0]],
};
const CRIT_BASE = {
  name: "", unit: .36, ink: "#1b1815", line: .068, chinLine: .048,
  body: "#ffffff", ear: null, tailCol: null, mark: null, bowCol: null, blushCol: "#f6b7bf",
  head: "round", headH: 1.34, depth: .8, wave: .06,
  bodyW: .68, bodyH: .78, bodyD: .56,
  eyeCX: 0, eyeGap: .53, eyeY: .47, eyeTilt: 0, eyeR: .1,
  nose: "dot", noseX: 0, noseY: .22, noseRX: .065, noseRY: .062, noseRot: 0,
  brows: false, browCX: 0, browGap: .5, browY: .76, browTilt: 0, stripes: false, speck: false, blush: false, bow: false,
  ears: "none", earK: 1, tail: "none", tailSide: 1, tailSize: 1, arms: null, armK: 1,
};
const ARMS = [[.72, .27], [.72, .27]];   // [아래에서 바깥으로 기운 각, 길이] 왼팔 · 오른팔 (세 친구 모두 같게 · 좌우 대칭)
const CRIT_PRESETS = {
  squirrel: { name: "다람쥐", head: "mochi", headH: 1.29, bodyW: .725, bodyH: .7, eyeCX: -.12, eyeGap: .5, eyeY: .5, eyeTilt: .01, eyeR: .097,
    noseX: -.1, noseY: .275, noseRX: .071, noseRY: .062, stripes: true, speck: true, ears: "pointy", tail: "big",
    arms: ARMS },
  puppy: { name: "강아지", head: "dome", headH: 1.44, bodyW: .7, bodyH: .8, eyeCX: -.01, eyeGap: .55, eyeY: .445, eyeTilt: .07, eyeR: .097,
    nose: "oval", noseX: .04, noseY: .27, noseRX: .093, noseRY: .067, brows: true, browCX: -.01, browGap: .5, browY: .76, browTilt: .06,
    ears: "flop", ear: "#1b1815", tail: "ball", tailCol: "#1b1815", arms: ARMS },
  bunny: { name: "토끼", head: "round", headH: 1.34, bodyW: .64, bodyH: .8, bodyD: .54, eyeCX: -.03, eyeGap: .53, eyeY: .475, eyeTilt: .07, eyeR: .102,
    nose: "dash", noseX: -.02, noseY: .19, noseRX: .062, noseRY: .064, noseRot: -.4, ears: "long", earK: 1.22, tail: "puff", bow: true, arms: ARMS },
};
const NOSE_KINDS = { dot: { noseRX: .07, noseRY: .064, noseRot: 0 }, oval: { noseRX: .093, noseRY: .066, noseRot: 0 }, dash: { noseRX: .056, noseRY: .058, noseRot: -.4 } };
const critParams = (kind, over = {}) => ({ ...CRIT_BASE, ...(CRIT_PRESETS[kind] || {}), ...over });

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
function tubeAlong(curve, radius, NS = 44, NR = 12) {   // 곡선을 따라 둥근 관 · 양 끝을 닫음 (character.js curledTailGeo를 일반화)
  const frames = curve.computeFrenetFrames(NS, false), pos = [], idx = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS, c = curve.getPointAt(s), r = radius(s), nn = frames.normals[i], b = frames.binormals[i];
    for (let j = 0; j < NR; j++) { const a = (j / NR) * Math.PI * 2; pos.push(c.x + r * (Math.cos(a) * nn.x + Math.sin(a) * b.x), c.y + r * (Math.cos(a) * nn.y + Math.sin(a) * b.y), c.z + r * (Math.cos(a) * nn.z + Math.sin(a) * b.z)); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b2 = i * NR + ((j + 1) % NR), c = a + NR, d = b2 + NR; idx.push(a, b2, c, b2, d, c); }
  for (const [ring, s] of [[0, 0], [NS, 1]]) { const c = curve.getPointAt(s), ctr = pos.length / 3; pos.push(c.x, c.y, c.z); for (let j = 0; j < NR; j++) { const a = ring * NR + j, b2 = ring * NR + ((j + 1) % NR); if (s) idx.push(ctr, a, b2); else idx.push(ctr, b2, a); } }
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
  const ink = p.ink; g.fillStyle = ink; g.lineCap = g.lineJoin = "round";
  const eyes = [[p.eyeCX - p.eyeGap, p.eyeY - p.eyeTilt / 2], [p.eyeCX + p.eyeGap, p.eyeY + p.eyeTilt / 2]];
  if (p.blush) { for (const [ex, ey] of eyes) { const q = P(ex * 1.04, ey - .17); const gr = g.createRadialGradient(q.X, q.Y, 0, q.X, q.Y, .15 * q.sx); gr.addColorStop(0, p.blushCol); gr.addColorStop(1, p.blushCol + "00"); g.fillStyle = gr; g.beginPath(); g.ellipse(q.X, q.Y, .16 * q.sx, .085 * pxY, 0, 0, 7); g.fill(); } g.fillStyle = ink; }
  if (p.stripes) {   // 정수리 줄무늬 3개 (그림 실측: x −.31/−.13/+.11 → −.31/−.145/+.07, 정수리 선에서 .78까지)
    g.fillStyle = p.mark || ink; const top = hh + .03, k = hh / 1.29;
    [[-.31, -.31, .79], [-.13, -.145, .77], [.11, .07, .8]].forEach(([x0, x1, yEnd], i) => {
      const pts = []; for (let t = 0; t <= 1.0001; t += 1 / 16) { const q = P(mix(x0, x1, t) + Math.sin(t * 3 + i) * .006, mix(top, yEnd * k, t)); pts.push([q.X, q.Y]); }
      brush(g, pts, .046 * P(x0, (top + yEnd * k) / 2).sx, 31 + i);
    });
    g.fillStyle = ink;
  }
  if (p.speck) { const q = P(p.eyeCX + p.eyeGap - .25, p.eyeY + .17); inkBlob(g, q.X, q.Y, .02 * q.sx, .03 * pxY, 9, .4); }   // 그림 속 작은 먹 점
  if (p.brows) for (const [s, dy] of [[-1, -p.browTilt / 2], [1, p.browTilt / 2]]) { const q = P(p.browCX + s * p.browGap, p.browY + dy); inkBlob(g, q.X, q.Y, .044 * q.sx, .058 * pxY, 70 + s, s * .1); }
  eyes.forEach(([ex, ey], k) => {
    const q = P(ex, ey), rx = p.eyeR * q.sx, ry = p.eyeR * 1.03 * pxY;
    if (blink) brush(g, [[q.X - rx * 1.1, q.Y - ry * .1], [q.X - rx * .4, q.Y + ry * .35], [q.X + rx * .4, q.Y + ry * .35], [q.X + rx * 1.1, q.Y - ry * .1]], p.line * .85 * q.sx, 90 + k);
    else inkBlob(g, q.X, q.Y, rx, ry, 11 + k * 3, (k ? 1 : -1) * .05);
  });
  { const q = P(p.noseX, p.noseY); inkBlob(g, q.X, q.Y, p.noseRX * q.sx, p.noseRY * pxY, 41, p.noseRot); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- 몸 만들기 ---------- */
function makeCritter(params) {
  const p = { ...CRIT_BASE, ...params }, mats = [], ink = inkMaterial(p.ink, p.line * p.unit);
  const mat = (color, extra = {}) => { const m = new THREE.MeshBasicMaterial({ color: col(color), vertexColors: true, toneMapped: false, ...extra }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const inkFill = () => { const m = new THREE.MeshBasicMaterial({ color: col(p.ink), toneMapped: false }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const root = new THREE.Group(), puppet = new THREE.Group(), model = new THREE.Group();
  root.add(puppet); puppet.add(model); model.scale.setScalar(p.unit); model.position.y = (p.bodyH + p.line + .02) * p.unit;   // 바닥 먹선이 땅에 묻히지 않게
  const part = (geo, parent, pos, m, outline = true) => { if (!geo.attributes.color) softShade(geo); if (!geo.attributes.inkK) geo.setAttribute("inkK", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1), 1)); const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.castShadow = true; if (outline) mesh.add(new THREE.Mesh(geo, ink)); parent.add(mesh); return mesh; };
  const tag = (m) => { m.userData.attached = true; return m; };
  const hh = p.headH, bodyCol = p.body, inkLine = (pts, r, taper = 10) => { const m = new THREE.Mesh(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => r * (.86 + .14 * Math.sin(u * 19)) * Math.min(1, u * taper + .25, (1 - u) * taper + .25), Math.max(24, pts.length * 4), 8), inkFill()); model.add(m); return m; };

  // 머리: 그림에서 잰 옆 윤곽(가운데가 가장 낮은 얕은 U 턱)을 돌려 깎음. wave는 턱 가운데를 더 처지게(꾸미기)
  const raw = HEAD_PROF[p.head] || HEAD_PROF.round, k0 = hh / raw[0][1];
  const prof = smoothProf(raw.map(([r, y]) => [r, y * k0]), .012); prof[0][0] = 0; prof[prof.length - 1][0] = 0;
  const head = shellGeo(prof, { sx: 1, sz: p.depth, uv: (phi, y0) => [.5 + (phi * .95) / FACE_SPAN_X, 1 - (hh - y0) / FACE_SPAN_T],
    deform: (x, y, z, phi, y0, r) => { if (!p.wave) return [x, y, z]; const d = p.wave * smooth(.3, .02, y0) * smooth(-.1, .5, z / Math.max(.05, r * p.depth)) * Math.exp(-((x / .24) ** 2)); return [x, y - d, z]; } });
  const faceTex = { open: paintCritterFace(p, prof, false), blink: paintCritterFace(p, prof, true) };
  const faceMat = mat("#ffffff", { map: faceTex.open });
  part(head, model, [0, 0, 0], faceMat);

  // 몸: 옆선이 곧고 바닥이 평평한 네모 (위는 머리 속에 묻힘)
  const BN = 2.8, bh = p.bodyH, bodyProf = smoothProf([[0, .4], [.55, .385], [.86, .29], [.975, .12], [1, -.05], [1, -bh + .17], [.985, -bh + .07], [.945, -bh + .015], [.6, -bh], [0, -bh]], .015);
  bodyProf[0][0] = 0; bodyProf[bodyProf.length - 1][0] = 0;
  part(shellGeo(bodyProf, { sx: p.bodyW, sz: p.bodyD, n: BN, NC: 80 }), model, [0, 0, 0], mat(bodyCol));
  const zf = (x) => p.bodyD * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / p.bodyW), BN)), 1 / BN);   // 몸 앞면의 z

  // 턱선: 정면에서 본 머리 아래 윤곽(x마다 가장 낮은 점)을 따라 몸 앞면에 굵은 먹선. 입 · 볼 역할
  {
    const hp = head.attributes.position, bins = 110, low = new Array(bins + 1).fill(1e9), X0 = -1.1, X1 = 1.1;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); if (z < -.05 || y > hh * .45) continue; const b2 = Math.round((x - X0) / (X1 - X0) * bins); if (b2 >= 0 && b2 <= bins && y < low[b2]) low[b2] = y; }
    const ex = p.bodyW + .04, pts = [];
    for (let b2 = 0; b2 <= bins; b2++) { const x = X0 + (b2 / bins) * (X1 - X0); if (Math.abs(x) > ex || low[b2] > 1e8) continue; pts.push([x, low[b2]]); }
    const ys = movingAvg(pts.map((q) => q[1]), 2, false);
    const line = pts.map(([x], k) => new THREE.Vector3(x, ys[k] - .008 + Math.sin(x * 7.3 + 1) * .011, zf(clamp(x, -p.bodyW * .999, p.bodyW * .999)) * .985 + .014));
    if (line.length > 4) inkLine(line, p.chinLine, 18);
    // 뒤쪽: 머리 아래 경계를 몸 뒷면에 가늘게 이어 그려, 옆 · 뒤에서도 머리와 몸이 나뉘어 보이게
    const lowB = new Array(bins + 1).fill(1e9);
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); if (z > .05 || y > hh * .45) continue; const b2 = Math.round((x - X0) / (X1 - X0) * bins); if (b2 >= 0 && b2 <= bins && y < lowB[b2]) lowB[b2] = y; }
    const bx = [], by = [];
    for (let b2 = bins; b2 >= 0; b2--) { const x = X0 + (b2 / bins) * (X1 - X0); if (Math.abs(x) > p.bodyW * .995 || lowB[b2] > 1e8) continue; bx.push(x); by.push(lowB[b2]); }
    const bys = movingAvg(by, 3, false), back = bx.map((x, k) => new THREE.Vector3(x, bys[k] - .006, -zf(x) * .985 - .012));
    const sideF = (s) => { const k = s > 0 ? line.length - 1 : 0; return line[k]; };
    if (back.length > 4) inkLine([sideF(1), new THREE.Vector3(p.bodyW + .012, (sideF(1).y + back[0].y) / 2, 0), ...back, new THREE.Vector3(-p.bodyW - .012, (sideF(-1).y + back[back.length - 1].y) / 2, 0), sideF(-1)], p.chinLine * .72, 40);
  }

  // 발: 바닥 모서리에서 살짝 비어져 나온 작은 덩이 (그림의 모서리 꺾임)
  const footGeo = new THREE.SphereGeometry(1, 20, 14); footGeo.scale(.11, .055, .11);
  const feet = [-1, 1].map((s) => tag(part(footGeo.clone(), model, [s * (p.bodyW - .08), -bh + .042, p.bodyD * .44], mat(bodyCol))));

  // 팔: 턱 바로 밑 옆구리에서 비죽 나온 뭉툭이. [아래에서 바깥으로 기운 각, 길이]
  const arms = [];
  if (p.arms) [-1, 1].forEach((s, k) => {
    const [ang, len] = p.arms[k], L = len * p.armK, R0 = .088;
    const geo = lathe([[0, -L], [R0 * .45, -L + .01], [R0 * .78, -L + .045], [R0, -L * .55], [R0 * 1.02, -.02], [R0 * .9, .04], [0, .06]], 20); geo.scale(1, 1, .82);
    const joint = new THREE.Group(); joint.position.set(s * (p.bodyW - .05), -.09, .07); joint.rotation.set(-.38, 0, s * ang); model.add(joint);
    tag(part(geo, joint, [0, 0, 0], mat(bodyCol))); arms.push({ joint, side: s, ang });
  });

  // 귀
  const earCol = p.ear || bodyCol, ek = p.earK, rAt = (y) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return 0; };
  if (p.ears === "pointy") {   // 세모 귀: 바깥 선이 수직(x ≈ .82), 끝 (.73, 정수리 +.17), 안쪽 선은 비스듬히 정수리 선(.42)으로
    for (const s of [-1, 1]) {
      const pts = [[.8, hh - .34], [.8, hh - .06], [.785, hh + .06 * ek], [.74, hh + .12 * ek], [.69, hh + .11 * ek], [.6, hh + .05 * ek], [.45, hh - .04], [.48, hh - .34]];
      const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(s * x, y)));
      const geo = new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelThickness: .045, bevelSize: .03, bevelSegments: 4, curveSegments: 8 });
      geo.translate(0, 0, -.025); smoothNormals(geo); tag(part(geo, model, [0, 0, -.02], mat(earCol)));
    }
  } else if (p.ears === "flop") {   // 까만 늘어진 귀: 왼쪽 (−1.03, .85) 45°, 오른쪽 (.87, 1.0) −32° (머리 높이 1.44 기준)
    const k = hh / 1.44;
    [[-1.05, .78 * k, .27, .13, .82], [.88, .98 * k, .21, .118, -.56]].forEach(([x, y, a, b, rot]) => {
      const g2 = new THREE.SphereGeometry(1, 26, 18); g2.scale(a * ek, b * ek, .1);
      const ear = tag(part(g2, model, [x * 1.05, y, -.03], mat(earCol))); ear.rotation.set(0, -Math.sign(x) * .45, rot, "YXZ");
    });
  } else if (p.ears === "long") {   // 가운데 선을 함께 쓰는 긴 귀 두 개 (폭 .23, 정수리 위로 .72)
    const geo = lathe([[0, -.47], [.07, -.45], [.105, -.34], [.115, -.1], [.112, .14], [.096, .3], [.06, .39], [0, .42]], 22); geo.scale(1, ek, .62);
    [[-.215, .1], [.05, -.06]].forEach(([x, rot]) => { const ear = tag(part(geo.clone(), model, [x, hh + .3 * ek, -.04], mat(earCol))); ear.rotation.z = rot; });
  }

  // 꼬리
  let tail = null; const tailCol = p.tailCol || bodyCol, ts = p.tailSize, side = p.tailSide;
  if (p.tail === "big") {   // 몸 옆 큰 타원 꼬리 (그림: 가로 .68 · 세로 .95, 중심 x 1.08 · y −.08). 몸 뒤에 있어 몸 옆선에 가려요
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW + .37 * ts), .03, -.22); model.add(tail);
    const g2 = new THREE.SphereGeometry(1, 30, 22); g2.scale(.36 * ts, .5 * ts, .22 * ts); const m = tag(part(g2, tail, [0, 0, 0], mat(tailCol))); m.rotation.z = -side * .14;
  } else if (p.tail === "ball") {   // 옆구리 아래 까만 공
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW + .1), -bh * .74, -.02); model.add(tail);
    tag(part(new THREE.SphereGeometry(.085 * ts, 18, 14), tail, [0, 0, 0], mat(tailCol)));
  } else if (p.tail === "puff") {   // 옆구리 작은 혹
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW + .05), -bh * .62, -.06); model.add(tail);
    const g2 = new THREE.SphereGeometry(1, 18, 14); g2.scale(.075 * ts, .1 * ts, .08 * ts); tag(part(g2, tail, [0, 0, 0], mat(tailCol)));
  }
  // 리본: 그림처럼 붓선으로만 (고리 둘 · 매듭 · 끈 둘). 색을 고르면 고리를 그 색으로 채워요
  if (p.bow) {
    const onBody = (x, y) => new THREE.Vector3(x, y, zf(x) * .99 + .018), lw = p.line * .45;
    const loop = (cx, cy, rx, ry, rot) => { const pts = []; for (let a = 0; a <= Math.PI * 2 + .01; a += Math.PI / 14) { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; pts.push(onBody(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot))); } return pts; };
    inkLine(loop(-.2, -.075, .17, .065, -.2), lw, 60); inkLine(loop(.18, -.085, .16, .065, .22), lw, 60);
    inkLine([onBody(-.02, -.06), onBody(-.07, -.14), onBody(-.12, -.22)], lw, 6); inkLine([onBody(.02, -.065), onBody(.06, -.15), onBody(.1, -.22)], lw, 6);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10), inkFill()); knot.position.copy(onBody(0, -.065)); model.add(knot);
    if (p.bowCol) for (const [cx, cy, rot] of [[-.2, -.075, -.2], [.18, -.085, .22]]) { const s2 = new THREE.Shape(); s2.absellipse(0, 0, .16, .058, 0, Math.PI * 2); const m = new THREE.Mesh(new THREE.ShapeGeometry(s2, 24), mat(p.bowCol)); m.position.copy(onBody(cx, cy)); m.position.z -= .006; m.rotation.z = rot; model.add(m); }
  }

  // 붙은 부품(귀 · 팔 · 발 · 꼬리)은 머리 · 몸 속에 묻힌 부분의 먹선을 꺼요 → 이음매에서 선이 삐져나오지 않고 밖으로 나온 윤곽만 남아요
  {
    const headSD = (x, y, z) => { const yy = clamp(y, 0, hh), d = Math.hypot(x, z / p.depth) - rAt(yy); return Math.max(d, y - hh, -y - .02); };
    const bodySD = (x, y, z) => { const q = Math.pow(Math.abs(x) / p.bodyW, BN) + Math.pow(Math.abs(z) / p.bodyD, BN); return Math.max((Math.pow(q, 1 / BN) - 1) * Math.min(p.bodyW, p.bodyD), -bh - y, y - .4); };
    model.updateMatrixWorld(true); const inv = model.matrixWorld.clone().invert(), v = new THREE.Vector3();
    const attached = []; model.traverse((o) => { if (o.isMesh && o.userData.attached) attached.push(o); });
    for (const m of attached) {
      const M = inv.clone().multiply(m.matrixWorld), pos = m.geometry.attributes.position, kk = m.geometry.attributes.inkK;
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(M); kk.setX(i, smooth(0, .05, Math.min(headSD(v.x, v.y, v.z), bodySD(v.x, v.y, v.z)))); }
      kk.needsUpdate = true;
    }
  }
  const height = (hh + p.bodyH + (p.ears === "long" ? .75 : p.ears === "pointy" ? .17 : 0)) * p.unit;
  function animate(time, { speed = 0, phase = 0 } = {}) {
    const swing = Math.sin(phase), breathe = Math.sin(time * 2.2) * (1 - speed), st = 1 + (1 - Math.abs(swing)) * .04 * speed + breathe * .012;
    puppet.position.y = Math.abs(swing) * .1 * p.unit * speed; puppet.scale.set(1 / st, st, 1 / st); puppet.rotation.z = swing * .06 * speed;
    feet[0].position.z = p.bodyD * .44 + swing * .14 * speed; feet[1].position.z = p.bodyD * .44 - swing * .14 * speed;
    for (const a of arms) { a.joint.rotation.x = -.38 + swing * .55 * speed * a.side; a.joint.rotation.z = a.side * (a.ang + Math.sin(time * 2.2) * .03 * (1 - speed)); }
    if (tail) tail.rotation.y = Math.sin(time * 3.1) * (.04 + .12 * speed);
    faceMat.map = !p.noBlink && (time + (p.blinkSeed || 0)) % 3.7 > 3.56 ? faceTex.blink : faceTex.open;
  }
  function setLight(k) { for (const m of mats) m.color.copy(m.userData.base).multiplyScalar(k); }
  function dispose() { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) m.dispose(); ink.dispose(); faceTex.open.dispose(); faceTex.blink.dispose(); }
  return { root, model, params: p, height, animate, setLight, dispose };
}
