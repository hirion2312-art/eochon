/* ===================== 캐릭터 몸 모델 (그림 대조판) =====================
   치이카와 라이프심(hirion2312-art/chiikawa · character.js)의 몸 구조(선반 머리 · 원통 UV 얼굴 그림 · 뒷면 부풀리기 먹선 · 몸 표면 팔 · 꼬리 관 ·
   통통 걸음 · 숨쉬기 · 깜빡임)를 가져와, 2026-11-29 그림(다람쥐 · 강아지 · 토끼)을 선 하나하나 재서 다시 빚었어요.
   그림에서 잰 값 (머리 반폭 = 1):
   - 다람쥐: 머리 높이 1.20(위가 평평한 찹쌀떡, 볼 쪽이 가장 넓음) · 몸 반폭 .73 · 몸 높이 .73 · 눈 x ±.55 y .42 r .10 · 코 y .20 · 줄무늬 3개
   - 강아지: 머리 높이 1.34(둥근 지붕) · 눈 x −.52/+.57 y .39 · 눈썹 점 y .69 · 코(납작한 타원) y .21 · 까만 귀 좌우 기울기 다름 · 옆구리 까만 공 꼬리
   - 토끼:   머리 높이 1.19(공) · 긴 귀 높이 .75 · 눈 x ±.52 y .37 · 코(기울어진 짧은 점) y .09 · 흰 리본 · 몸 높이 .92 · 팔 없음
   - 공통: 입 대신 물결 턱선(양 볼이 처지고 가운데가 솟음) · 옆선이 곧고 바닥이 평평한 네모 몸 · 바닥 모서리 작은 발 · 붓선 굵기 ≈ 머리 반폭의 5.6%
   얼굴은 원작 그림 · 스캔 없이 코드로 붓 먹 점을 찍어요. y = 0은 턱선 높이, 몸 바닥은 −bodyH. */
const FACE_SPAN_X = 3, FACE_SPAN_T = 1.7;
const HEAD_PROF = {   // [반지름, 높이] 정수리 → 턱 (높이는 headH 배율)
  mochi: [[0, 1], [.45, .996], [.68, .975], [.79, .92], [.83, .81], [.88, .67], [.96, .5], [1, .34], [.995, .2], [.955, .095], [.84, .028], [.52, 0], [0, -.01]],
  dome: [[0, 1], [.3, .985], [.52, .94], [.7, .855], [.84, .725], [.95, .55], [1, .36], [.995, .21], [.955, .1], [.84, .03], [.52, 0], [0, -.01]],
  round: [[0, 1], [.38, .976], [.64, .9], [.84, .765], [.96, .585], [1, .405], [.99, .24], [.945, .11], [.83, .033], [.5, 0], [0, -.01]],
};
const CRIT_BASE = {
  name: "", unit: .36, ink: "#1d1a17", line: .074,
  body: "#ffffff", ear: null, tailCol: null, mark: null, bowCol: "#ffffff", blushCol: "#f6b7bf",
  head: "round", headH: 1.2, depth: .8, square: 2, wave: .075, waveX: .5,
  bodyW: .72, bodyH: .74, bodyD: .58,
  eyeX: .53, eyeY: .4, eyeR: .1, eyeDX: 0, nose: "dot", noseX: 0, noseY: .2, noseRX: .066, noseRY: .062, noseRot: 0,
  brows: false, browX: .49, browY: .69, browDX: 0, stripes: false, blush: false, bow: false,
  ears: "none", earW: 1, tail: "none", tailSide: 1, tailSize: 1, armL: .62, armR: .62, arms: true, armSize: 1.25,
};
const CRIT_PRESETS = {
  squirrel: { name: "다람쥐", head: "mochi", headH: 1.2, square: 2, bodyW: .73, bodyH: .8, eyeX: .55, eyeY: .42, eyeR: .115, noseX: -.03, noseY: .21, noseRX: .07, noseRY: .068,
    stripes: true, ears: "pointy", earW: 1.32, tail: "bushy", tailSize: 1.28, armL: .62, armR: 1.42, wave: .085 },
  puppy: { name: "강아지", head: "dome", headH: 1.34, square: 2, bodyW: .74, bodyH: .82, eyeX: .545, eyeDX: .025, eyeY: .39, eyeR: .112, nose: "oval", noseX: .06, noseY: .21, noseRX: .078, noseRY: .056,
    brows: true, browX: .49, browY: .69, browDX: .01, ears: "flop", earW: 1.3, ear: "#1d1a17", tail: "ball", tailSize: 1.15, tailCol: "#1d1a17", armL: .78, armR: .42, wave: .08 },
  bunny: { name: "토끼", head: "round", headH: 1.19, square: 2, bodyW: .66, bodyH: .9, bodyD: .55, eyeX: .52, eyeY: .37, eyeR: .112, nose: "dash", noseX: 0, noseY: .1, noseRX: .046, noseRY: .028, noseRot: -.6,
    ears: "long", earW: 1.45, tail: "puff", tailSize: 1.15, bow: true, arms: false, wave: .06 },
};
const critParams = (kind, over = {}) => ({ ...CRIT_BASE, ...(CRIT_PRESETS[kind] || {}), ...over });

/* ---------- 먹선: 뒷면을 법선 쪽으로 부풀림. 붓처럼 굵기가 조금씩 흔들려요 ---------- */
function inkMaterial(color, thickness) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, toneMapped: false, uniforms: { color: { value: col(color) }, thickness: { value: thickness } },
    vertexShader: `uniform float thickness;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.);
        mv.xyz += n * thickness * (.74 + .5 * n3(position * 7.)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color;\nvoid main(){ gl_FragColor = vec4(color, 1.);\n#include <colorspace_fragment>\n}`,
  });
}
function softShade(geo, lo = .95) {   // 그림처럼 거의 평평하게, 아래쪽만 아주 살짝 어둡게
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const k = lo + (1 - lo) * clamp(n.getY(i) * .6 + .6, 0, 1); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); return geo;
}
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/* 선반 몸: 옆 윤곽(prof: [반지름, 높이])을 초타원 단면으로 돌려 깎아요. sx · sz 반폭, n 각진 정도, deform(x, y, z, phi, y0) → [x, y, z] */
function shellGeo(prof, { sx = 1, sz = 1, n = 2, NC = 96, uv, deform } = {}) {
  const rows = prof.length, cols = NC + 1, pos = new Float32Array(rows * cols * 3), uvs = new Float32Array(rows * cols * 2), idx = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const phi = -Math.PI + (i / NC) * Math.PI * 2, [r, y0] = prof[j], k = (j * cols + i);
    let x = r * sx * spow(Math.sin(phi), 2 / n), z = r * sz * spow(Math.cos(phi), 2 / n), y = y0;
    if (deform) [x, y, z] = deform(x, y, z, phi, y0, r);
    pos.set([x, y, z], k * 3); if (uv) uvs.set(uv(phi, y0), k * 2);
  }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < NC; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); if (uv) g.setAttribute("uv", new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal;   // 뒤 이음매 · 꼭짓점의 법선을 맞춰 먹선이 갈라지지 않게
  for (let j = 0; j < rows; j++) { const a = j * cols, b = a + NC; const v = new THREE.Vector3(nr.getX(a) + nr.getX(b), nr.getY(a) + nr.getY(b), nr.getZ(a) + nr.getZ(b)).normalize(); nr.setXYZ(a, v.x, v.y, v.z); nr.setXYZ(b, v.x, v.y, v.z); }
  for (const j of [0, rows - 1]) if (prof[j][0] < 1e-3) { const up = j === 0 ? 1 : -1; for (let i = 0; i < cols; i++) nr.setXYZ(j * cols + i, 0, up, 0); }
  return g;
}
function smoothProf(pts, step) { return resample(crOpen(pts, 10), step); }
function tubeAlong(curve, radius, NS = 44, NR = 20) {   // character.js curledTailGeo를 일반화: 곡선을 따라 둥근 단면, 양 끝은 둥글게 닫음
  const frames = curve.computeFrenetFrames(NS, false), pos = [], idx = [];
  for (let i = 0; i <= NS; i++) { const s = i / NS, c = curve.getPointAt(s), r = radius(s), nn = frames.normals[i], b = frames.binormals[i];
    for (let j = 0; j < NR; j++) { const a = (j / NR) * Math.PI * 2; pos.push(c.x + r * (Math.cos(a) * nn.x + Math.sin(a) * b.x), c.y + r * (Math.cos(a) * nn.y + Math.sin(a) * b.y), c.z + r * (Math.cos(a) * nn.z + Math.sin(a) * b.z)); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b2 = i * NR + ((j + 1) % NR), c = a + NR, d = b2 + NR; idx.push(a, b2, c, b2, d, c); }
  for (const [ring, s] of [[0, 0], [NS, 1]]) { const c = curve.getPointAt(s), ctr = pos.length / 3; pos.push(c.x, c.y, c.z); for (let j = 0; j < NR; j++) { const a = ring * NR + j, b2 = ring * NR + ((j + 1) % NR); if (s) idx.push(ctr, a, b2); else idx.push(ctr, b2, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lathe(points, seg = 24) { return new THREE.LatheGeometry(smoothProf(points, .01).map(([x, y]) => new THREE.Vector2(Math.max(0, x), y)), seg); }

/* ---------- 얼굴 그림 (붓 먹 점) ---------- */
function inkBlob(g, cx, cy, rx, ry, seed, rot = 0) {
  const R = mulberry(seed); g.beginPath(); const N = 36, wob = Array.from({ length: 6 }, () => R() * 6.28);
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, k = 1 + .045 * Math.sin(a * 2 + wob[0]) + .03 * Math.sin(a * 3 + wob[1]) + .02 * Math.sin(a * 5 + wob[2]), x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    const xr = x * Math.cos(rot) - y * Math.sin(rot), yr = x * Math.sin(rot) + y * Math.cos(rot); i ? g.lineTo(cx + xr, cy + yr) : g.moveTo(cx + xr, cy + yr); }
  g.closePath(); g.fill();
  g.globalAlpha = .18; for (let i = 0; i < 40; i++) { const a = R() * 6.28, d = .92 + R() * .14; g.beginPath(); g.arc(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.min(rx, ry) * (.04 + R() * .05), 0, 7); g.fill(); } g.globalAlpha = 1;   // 먹이 번진 가장자리
}
function brush(g, pts, w, seed) {
  const R = mulberry(seed);
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / (w * .2)));
    for (let k = 0; k < n; k++) { const t = k / n, s = (i - 1 + t) / (pts.length - 1), taper = .62 + .38 * Math.sin(Math.PI * clamp(s * .9 + .05, 0, 1)); g.beginPath(); g.arc(mix(ax, bx, t), mix(ay, by, t), w * .5 * taper * (.92 + R() * .16), 0, 7); g.fill(); } }
}
function paintCritterFace(p, prof, blink) {
  const W = 2048, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
  g.fillStyle = p.body; g.fillRect(0, 0, W, H);
  const hh = p.headH, pxX = W / FACE_SPAN_X, pxY = H / FACE_SPAN_T;
  const rAt = (y) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((a[1] - y) * (b[1] - y) <= 0) { const t = (y - a[1]) / ((b[1] - a[1]) || 1); return mix(a[0], b[0], t); } } return .1; };
  // 정면에서 본 자리(x, y) → 그림 위 자리 X · Y와, 정면 1칸이 그림에서 몇 픽셀인지(sx: 머리 둘레에 감기는 만큼 늘어남)
  const P = (x, y) => {
    const r = Math.max(.08, rAt(y)), s = clamp(x / r, -.97, .97), phi = Math.asin(clamp(spow(s, p.square / 2), -.999, .999));
    const ds = 1e-3, phi2 = Math.asin(clamp(spow(clamp(s + ds, -.999, .999), p.square / 2), -.999, .999));
    return { X: W / 2 + phi * .95 * pxX, Y: (hh - y) / FACE_SPAN_T * H, sx: Math.min(5 * pxX, Math.abs(phi2 - phi) / (ds * r) * .95 * pxX) };
  };
  const ink = p.ink; g.fillStyle = ink; g.lineCap = g.lineJoin = "round";
  if (p.blush) { for (const s of [-1, 1]) { const q = P(s * (p.eyeX + .04), p.eyeY - .14); const gr = g.createRadialGradient(q.X, q.Y, 0, q.X, q.Y, .15 * q.sx); gr.addColorStop(0, p.blushCol); gr.addColorStop(1, p.blushCol + "00"); g.fillStyle = gr; g.beginPath(); g.ellipse(q.X, q.Y, .16 * q.sx, .085 * pxY, 0, 0, 7); g.fill(); } g.fillStyle = ink; }
  if (p.stripes) {   // 정수리 줄무늬 3개: 위 선에서 바로 내려와요 (그림: x −.28/−.10/+.11 → −.29/−.15/+.08, 길이 ≈ .45)
    g.fillStyle = p.mark || ink;
    [[-.28, hh + .02, -.29, hh - .45], [-.1, hh + .02, -.15, hh - .5], [.11, hh + .02, .08, hh - .47]].forEach(([x0, y0, x1, y1], i) => {
      const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14, q = P(mix(x0, x1, t) + Math.sin(t * 3.1 + i) * .006, mix(y0, y1, t)); pts.push([q.X, q.Y]); }
      const q0 = P(x0, y1 + .1); brush(g, pts, p.line * q0.sx * 1.1, 31 + i);
    });
    g.fillStyle = ink;
  }
  if (p.brows) for (const s of [-1, 1]) { const q = P(s * p.browX + p.browDX, p.browY); inkBlob(g, q.X, q.Y, .038 * q.sx, .058 * pxY, 70 + s, s * .08); }
  for (const s of [-1, 1]) {
    const q = P(s * p.eyeX + p.eyeDX, p.eyeY), rx = p.eyeR * q.sx, ry = p.eyeR * pxY;
    if (blink) brush(g, [[q.X - rx * 1.1, q.Y - ry * .1], [q.X - rx * .4, q.Y + ry * .35], [q.X + rx * .4, q.Y + ry * .35], [q.X + rx * 1.1, q.Y - ry * .1]], p.line * .8 * q.sx, 90 + s);
    else inkBlob(g, q.X, q.Y, rx, ry, 11 + s * 3, s * .05);
  }
  { const q = P(p.noseX, p.noseY); inkBlob(g, q.X, q.Y, p.noseRX * q.sx, p.noseRY * pxY, 41, p.noseRot); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- 몸 만들기 ---------- */
function makeCritter(params) {
  const p = { ...CRIT_BASE, ...params }, mats = [], ink = inkMaterial(p.ink, p.line * p.unit);
  const mat = (color, extra = {}) => { const m = new THREE.MeshBasicMaterial({ color: col(color), vertexColors: true, toneMapped: false, ...extra }); m.userData.base = m.color.clone(); mats.push(m); return m; };
  const root = new THREE.Group(), puppet = new THREE.Group(), model = new THREE.Group();
  root.add(puppet); puppet.add(model); model.scale.setScalar(p.unit); model.position.y = (p.bodyH + p.line * .9 + .015) * p.unit;
  const part = (geo, parent, pos, m, outline = true) => { softShade(geo); const mesh = new THREE.Mesh(geo, m); mesh.position.set(...pos); mesh.castShadow = true; if (outline) mesh.add(new THREE.Mesh(geo, ink)); parent.add(mesh); return mesh; };
  const hh = p.headH, bodyCol = p.body;

  // 머리: 옆 윤곽 + 초타원 단면 + 물결 턱 (양 볼은 처지고 가운데는 그대로)
  const prof = smoothProf(HEAD_PROF[p.head] || HEAD_PROF.round, .012).map(([r, y]) => [r, y * hh]);
  prof[0][0] = 0; prof[prof.length - 1][0] = 0;
  const lobeA = Math.asin(clamp(p.waveX, 0, .95));
  const head = shellGeo(prof, { sx: 1, sz: p.depth, n: p.square, uv: (phi, y0) => [.5 + (phi * .95) / FACE_SPAN_X, 1 - (hh - y0) / FACE_SPAN_T],
    deform: (x, y, z, phi, y0, r) => {
      const low = smooth(hh * .34, hh * .03, y0), front = smooth(-.15, .45, z / Math.max(.05, r * p.depth));
      const lobes = Math.exp(-(((Math.abs(x) - p.waveX) / .24) ** 2)), mid = Math.exp(-((x / .17) ** 2));
      const d = p.wave * low * front * (lobes - .45 * mid);
      return [x * (1 + Math.max(0, d) * .9), y - d, z * (1 + Math.max(0, d) * .4)];
    } });
  const faceTex = { open: paintCritterFace(p, prof, false), blink: paintCritterFace(p, prof, true) };
  const faceMat = mat("#ffffff", { map: faceTex.open });
  part(head, model, [0, 0, 0], faceMat);

  // 몸: 옆선이 곧고 바닥이 평평한 네모 (위는 머리 속에 묻힘)
  const bh = p.bodyH, bodyProf = smoothProf([[0, .3], [.55, .285], [.86, .19], [.975, .03], [1, -.12], [1, -bh + .13], [.99, -bh + .05], [.95, -bh + .008], [.62, -bh], [0, -bh]], .015);
  bodyProf[0][0] = 0; bodyProf[bodyProf.length - 1][0] = 0;
  part(shellGeo(bodyProf, { sx: p.bodyW, sz: p.bodyD, n: 3.4, NC: 72 }), model, [0, 0, 0], mat(bodyCol));
  const sideX = (y) => { for (let i = 1; i < bodyProf.length; i++) { const a = bodyProf[i - 1], b = bodyProf[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)) * p.bodyW; } return p.bodyW; };

  // 물결 턱선: 정면에서 본 머리 아래 윤곽(x마다 가장 낮은 점)을 따라 몸 앞면에 먹선을 그어요. 입 · 볼 역할 (그림에서 가장 중요한 선)
  {
    const hp = head.attributes.position, bins = 96, low = new Array(bins + 1).fill(1e9), X0 = -1.15, X1 = 1.15;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); if (z < -.05 || y > hh * .4) continue; const b2 = Math.round((x - X0) / (X1 - X0) * bins); if (b2 >= 0 && b2 <= bins && y < low[b2]) low[b2] = y; }
    const ex = p.bodyW * .995, zf = (x) => p.bodyD * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / p.bodyW), 3.4)), 1 / 3.4);
    const xs = [], ys = [];
    for (let b2 = 0; b2 <= bins; b2++) { const x = X0 + (b2 / bins) * (X1 - X0); if (Math.abs(x) > ex + .06 || low[b2] > 1e8) continue; xs.push(x); ys.push(low[b2]); }
    const ys2 = movingAvg(ys, 2, false), pts = xs.map((x, k) => new THREE.Vector3(clamp(x, -ex, ex), ys2[k] - .004, Math.max(.05, zf(clamp(x, -ex, ex)) * .97) + .012));
    if (pts.length > 4) {
      const lw = p.line * .58, chin = new THREE.Mesh(tubeAlong(new THREE.CatmullRomCurve3(pts), (u) => lw * (.85 + .15 * Math.sin(u * 23.0)) * Math.min(1, u * 14, (1 - u) * 14 + .3), 120, 8), new THREE.MeshBasicMaterial({ color: col(p.ink), toneMapped: false }));
      chin.material.userData.base = chin.material.color.clone(); mats.push(chin.material); model.add(chin);
    }
  }
  // 발: 바닥 모서리에서 살짝 비어져 나온 작은 덩이 (그림의 모서리 꺾임)
  const footGeo = new THREE.SphereGeometry(1, 18, 12); footGeo.scale(.1, .066, .1);
  const feet = [-1, 1].map((s) => part(footGeo.clone(), model, [s * (p.bodyW - .035), -bh + .052, p.bodyD * .42], mat(bodyCol)));

  // 팔: 턱 바로 밑 옆구리에서 비죽 나온 뭉툭이. 각도는 아래(0)에서 바깥으로
  const arms = [];
  if (p.arms) {
    const armGeo = lathe([[0, -.218], [.034, -.212], [.066, -.18], [.093, -.12], [.104, -.05], [.095, .01], [0, .03]].map(([x, y]) => [x * p.armSize, y * p.armSize]), 20);
    armGeo.scale(1, 1, .82);
    for (const s of [-1, 1]) {
      const ang = s < 0 ? p.armL : p.armR, joint = new THREE.Group(), y = -.09;
      joint.position.set(s * (sideX(y) - .02), y, .05); joint.rotation.z = s * ang; model.add(joint);
      part(armGeo.clone(), joint, [0, 0, 0], mat(bodyCol)); arms.push({ joint, side: s, ang });
    }
  }

  // 귀
  const earCol = p.ear || bodyCol, rAt = (y) => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if ((a[1] - y) * (b[1] - y) <= 0) return mix(a[0], b[0], (y - a[1]) / ((b[1] - a[1]) || 1)); } return 0; };
  if (p.ears === "pointy") {   // 세모 귀: 바깥선은 머리 옆선을 이어 올라가고, 안쪽 선은 비스듬히 정수리 선으로
    const geo = lathe([[0, -.16], [.215, -.16], [.215, -.04], [.16, .1], [.09, .24], [.035, .33], [0, .35]].map(([x, y]) => [x * p.earW, y * p.earW]), 28); geo.scale(1, 1, .5);
    for (const s of [-1, 1]) { const y = hh * .95, ear = part(geo.clone(), model, [s * (rAt(y) * .84 + .04), y, -.02], mat(earCol)); ear.rotation.z = -s * .2; }
  } else if (p.ears === "flop") {   // 까만 늘어진 귀 (왼쪽은 아래로 더 처지고, 오른쪽은 거의 옆으로)
    const geo = new THREE.SphereGeometry(1, 24, 16);
    [[-1, .26, .12, hh * .6, .95], [1, .2, .11, hh * .7, -.25]].forEach(([s, a, b, y, rot]) => {
      const g2 = geo.clone(); g2.scale(a * p.earW, b * p.earW, .07);
      const ear = part(g2, model, [s * (rAt(y) * .97 + .05), y, .06], mat(earCol)); ear.rotation.set(.1, s * .25, rot);
    });
  } else if (p.ears === "long") {   // 나란히 선 긴 귀 (사이에 먹선이 보이게 살짝 띄움)
    const geo = lathe([[0, -.46], [.07, -.44], [.1, -.32], [.11, -.1], [.105, .14], [.088, .3], [.055, .4], [0, .43]].map(([x, y]) => [x * p.earW, y]), 22); geo.scale(1, 1, .58);
    for (const s of [-1, 1]) { const ear = part(geo.clone(), model, [s * .122 * p.earW, hh + .36, -.03], mat(earCol)); ear.scale.y = 1.15; ear.rotation.z = -s * .045; }
  }

  // 꼬리
  let tail = null; const tailCol = p.tailCol || bodyCol, ts = p.tailSize, side = p.tailSide;
  if (p.tail === "bushy") {   // 몸 옆 큰 둥근 꼬리: 바닥 옆에서 나가 위로 둥글게 돌아 팔 높이에서 몸 쪽으로 말려 들어옴
    const pts = [[-.05, -bh + .2, -.1], [.18, -bh + .1, -.16], [.44, -bh + .2, -.2], [.6, -bh + .48, -.22], [.58, -.12, -.2], [.42, .02, -.16], [.22, -.02, -.12], [.13, -.13, -.1]].map(([x, y, z]) => new THREE.Vector3(side * x * ts, y * (ts * .3 + .7), z));
    const geo = tubeAlong(new THREE.CatmullRomCurve3(pts, false, "centripetal"), (u) => (.12 + .17 * Math.sin(Math.PI * Math.min(1, u * 1.08))) * ts * (u > .88 ? Math.sqrt(Math.max(.06, 1 - ((u - .88) / .12) ** 2)) : 1));
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW - .02), 0, -.02); model.add(tail);
    part(geo, tail, [0, 0, 0], mat(tailCol));
  } else if (p.tail === "ball") {   // 옆구리 아래 까만 공
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW + .015), -bh + .22, -.12); model.add(tail);
    part(new THREE.SphereGeometry(.1 * ts, 18, 14), tail, [0, 0, 0], mat(tailCol));
  } else if (p.tail === "puff") {   // 옆구리 작은 흰 혹
    tail = new THREE.Group(); tail.position.set(side * (p.bodyW + .01), -bh + .3, -.06); model.add(tail);
    part(new THREE.SphereGeometry(.085 * ts, 18, 14), tail, [0, 0, 0], mat(tailCol));
  }
  // 리본: 턱 밑 가운데, 먹선만 있는 흰 리본 (고리 둘 · 매듭 · 꼬리 끈 둘)
  if (p.bow) {
    const g = new THREE.Group(), fz = p.bodyD + .035; g.position.set(0, -.07, fz); model.add(g); const bm = mat(p.bowCol);
    const loop = new THREE.SphereGeometry(1, 18, 12); loop.scale(.17, .058, .035);
    for (const s of [-1, 1]) { const m = part(loop.clone(), g, [s * .19, -.005, 0], bm); m.rotation.z = -s * .22; }
    part(new THREE.SphereGeometry(.032, 12, 10), g, [0, 0, .012], bm);
    const strap = new THREE.CapsuleGeometry(.024, .12, 4, 8);
    for (const s of [-1, 1]) { const m = part(strap.clone(), g, [s * .07, -.075, .004], bm); m.rotation.z = s * .5; }
  }

  const height = (hh + bh + (p.ears === "long" ? .7 : p.ears === "pointy" ? .3 : 0)) * p.unit;
  function animate(time, { speed = 0, phase = 0 } = {}) {
    const swing = Math.sin(phase), breathe = Math.sin(time * 2.2) * (1 - speed), st = 1 + (1 - Math.abs(swing)) * .04 * speed + breathe * .012;
    puppet.position.y = Math.abs(swing) * .1 * p.unit * speed; puppet.scale.set(1 / st, st, 1 / st); puppet.rotation.z = swing * .06 * speed;
    feet[0].position.z = p.bodyD * .42 + swing * .14 * speed; feet[1].position.z = p.bodyD * .42 - swing * .14 * speed;
    for (const a of arms) { a.joint.rotation.x = swing * .55 * speed * a.side; a.joint.rotation.z = a.side * (a.ang + Math.sin(time * 2.2) * .03 * (1 - speed)); }
    if (tail) tail.rotation.y = Math.sin(time * 3.1) * (.05 + .14 * speed) * (p.tail === "bushy" ? .7 : 1);
    faceMat.map = !p.noBlink && (time + (p.blinkSeed || 0)) % 3.7 > 3.56 ? faceTex.blink : faceTex.open;
  }
  function setLight(k) { for (const m of mats) m.color.copy(m.userData.base).multiplyScalar(k); }
  function dispose() { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) m.dispose(); ink.dispose(); faceTex.open.dispose(); faceTex.blink.dispose(); }
  return { root, model, params: p, height, animate, setLight, dispose };
}
