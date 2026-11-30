/* ===================== 땅 =====================
   1) 해안선 → 1m 격자 「해안까지 거리」(SD: 땅 +, 바다 −)
   2) 기본 높이 HB (2m 격자): 모래톱 → 들 → 산, 바다는 깊어지는 바닥
   3) 터 다지기: 길 · 철길 · 건물 터 · 집터를 스탬프로 평평하게 (FW 무게 · FT 목표 높이)
   4) 최종 높이 HF = HB와 FT를 FW로 섞기 → 재질 섞기(모래 · 바위 · 흙 · 갯벌) → 지형 메시 */
const WB = { x0: -780, z0: -555, w: 1560, d: 1110 };
const CELL = 2, GX = WB.w / CELL, GZ = WB.d / CELL, NX = GX + 1, NZ = GZ + 1, NV = NX * NZ;
const RX = WB.w, RZ = WB.d;
const ISL = PLAN.islands.map((pts, i) => jitter(crClosed(pts, 10), pts.length < 8 && i > 0 ? 5 : 11, PLAN.seed + i * 31).map(W2));
const MTS = PLAN.mountains.map(([x, y, r, h]) => [...W2([x, y]), r * U, h * 62]);
let SD = null;
const HB = new Float32Array(NV), HF = new Float32Array(NV), FW = new Float32Array(NV), FT = new Float32Array(NV), DIRT = new Float32Array(NV), MUD = new Float32Array(NV), SANDX = new Float32Array(NV);

function buildSD() {
  const c = document.createElement("canvas"); c.width = RX; c.height = RZ; const g = c.getContext("2d");
  g.translate(-WB.x0, -WB.z0); g.fillStyle = "#000";
  for (const isl of ISL) { g.beginPath(); isl.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z))); g.closePath(); g.fill(); }
  const d = g.getImageData(0, 0, RX, RZ).data, n = RX * RZ, land = new Uint8Array(n), sea = new Uint8Array(n), al = new Float32Array(n);
  for (let i = 0; i < n; i++) { al[i] = d[i * 4 + 3] / 255; land[i] = al[i] > .5 ? 1 : 0; sea[i] = 1 - land[i]; }
  const dIn = chamfer(land, RX, RZ), dOut = chamfer(sea, RX, RZ);
  SD = new Float32Array(n);
  for (let i = 0; i < n; i++) SD[i] = land[i] ? (dIn[i] <= 1.01 ? al[i] - .5 : dIn[i] - .5) : (dOut[i] <= 1.01 ? al[i] - .5 : -(dOut[i] - .5));
}
function sdAt(x, z) {
  const fx = clamp(x - WB.x0 - .5, 0, RX - 1.001), fz = clamp(z - WB.z0 - .5, 0, RZ - 1.001), i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, k = j * RX + i;
  return mix(mix(SD[k], SD[k + 1], tx), mix(SD[k + RX], SD[k + RX + 1], tx), tz);
}
function gridAt(A, x, z) {
  const fx = clamp((x - WB.x0) / CELL, 0, GX - .001), fz = clamp((z - WB.z0) / CELL, 0, GZ - .001), i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j, k = j * NX + i;
  return mix(mix(A[k], A[k + 1], tx), mix(A[k + NX], A[k + NX + 1], tx), tz);
}
const groundAt = (x, z) => gridAt(HF, x, z);
const baseAt = (x, z) => gridAt(HB, x, z);
const vx = (i) => WB.x0 + i * CELL, vz = (j) => WB.z0 + j * CELL;

function baseH(x, z, sd) {
  if (sd < 0) { const d = -sd; return -.35 - 11.8 * (1 - Math.exp(-d / 38)) + (fbm(x * .015, z * .015, 7) - .5) * 1.4 * Math.min(1, d / 10); }
  const n = fbm(x * .0055, z * .0055, 3), n2 = fbm(x * .028, z * .028, 11);
  let h = .32 + 1.5 * smooth(0, 16, sd);
  const inland = smooth(6, 60, sd);
  h += inland * (1.2 + 7 * n * n);
  let m = 0; for (const [mx, mz, r, mh] of MTS) { const dx = x - mx, dz = z - mz; m += mh * Math.exp(-(dx * dx + dz * dz) / (r * r * .5)); }
  h += m * (.75 + .5 * n) * smooth(0, 9, sd);
  h += (n2 - .5) * 2.4 * inland * (.4 + Math.min(1, m / 15));
  return h;
}
function computeBase() {
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = vx(i), z = vz(j); HB[j * NX + i] = baseH(x, z, sdAt(x, z)); }
}

/* ---------- 터 다지기 스탬프 ---------- */
function eachCell(cx, cz, R, fn) {
  const i0 = Math.max(0, Math.floor((cx - R - WB.x0) / CELL)), i1 = Math.min(GX, Math.ceil((cx + R - WB.x0) / CELL));
  const j0 = Math.max(0, Math.floor((cz - R - WB.z0) / CELL)), j1 = Math.min(GZ, Math.ceil((cz + R - WB.z0) / CELL));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * NX + i, vx(i), vz(j));
}
function put(k, wt, target, force) {
  if (force) { if (wt <= 0) return; FT[k] = FW[k] > 0 ? mix(FT[k], target, wt) : target; FW[k] = Math.max(FW[k], wt); return; }   // 길 · 철길: 옆 터를 길 높이 쪽으로 비스듬히 맞춰요
  if (wt > FW[k]) { FW[k] = wt; FT[k] = target; }
}
function stampRect(cx, cz, w, d, ang, target, margin, dirt) {
  const c = Math.cos(ang), s = Math.sin(ang);
  eachCell(cx, cz, Math.hypot(w, d) / 2 + margin, (k, x, z) => {
    const ox = x - cx, oz = z - cz, lx = ox * c + oz * s, lz = -ox * s + oz * c;
    const dist = Math.hypot(Math.max(Math.abs(lx) - w / 2, 0), Math.max(Math.abs(lz) - d / 2, 0));
    put(k, 1 - smooth(1, margin, dist), target);
    if (dirt) DIRT[k] = Math.max(DIRT[k], (1 - smooth(.2, 1.6, dist)) * dirt);
  });
}
function stampDisc(cx, cz, r, target, margin, dirt) {
  eachCell(cx, cz, r + margin, (k, x, z) => { const dist = Math.max(0, Math.hypot(x - cx, z - cz) - r); put(k, 1 - smooth(1, margin, dist), target); if (dirt) DIRT[k] = Math.max(DIRT[k], (1 - smooth(.2, 1.6, dist)) * dirt); });
}
function stampLine(prof, hw, margin, dirt, o = {}) {
  // force(길 · 철길): 칸마다 「가장 가까운」 길 점의 높이만 써요. 비탈길에서 앞 점 높이가 덮어써 길이 땅에 묻히지 않게요.
  const near = o.force ? new Map() : null;
  for (const [px, pz, ph] of prof) {
    if (!o.sea && sdAt(px, pz) < -1.5) continue;
    eachCell(px, pz, hw + margin, (k, x, z) => {
      const raw = Math.hypot(x - px, z - pz), dist = Math.max(0, raw - hw), wt = (1 - smooth(.6, margin, dist)) * (o.w || 1);
      if (near) { const c = near.get(k); if (!c || raw < c[0]) near.set(k, [raw, wt, ph + (o.dy || -.06)]); } else put(k, wt, ph + (o.dy || -.06), false);
      if (dirt) DIRT[k] = Math.max(DIRT[k], (1 - smooth(.3, o.dirtR || 1.6, dist)) * dirt);
      if (o.mud) MUD[k] = Math.max(MUD[k], (1 - smooth(.5, margin, dist)) * o.mud);
      if (o.sand) SANDX[k] = Math.max(SANDX[k], (1 - smooth(.3, margin * .7, dist)) * o.sand);
    });
  }
  if (near) for (const [k, [, wt, t]] of near) put(k, wt, t, true);
}
/* 건물을 지은 터 다시 다지기 (settle: true인 건물): 길이 옆 터를 깎아 마당이 떠 보이지 않게, 터 안은 터 높이로 · 바깥 2.5m에서 풀어져요 */
function settlePad(p, margin = 2.5) {
  const c = Math.cos(p.a), s = Math.sin(p.a);
  eachCell(p.cx, p.cz, Math.hypot(p.w, p.d) / 2 + margin, (k, x, z) => {
    const ox = x - p.cx, oz = z - p.cz, lx = ox * c + oz * s, lz = -ox * s + oz * c, dist = Math.hypot(Math.max(Math.abs(lx) - p.w / 2, 0), Math.max(Math.abs(lz) - p.d / 2, 0));
    const wt = 1 - smooth(0, margin, dist); if (wt > 0) put(k, wt, p.h, true);
  });
}
function avgBase(cx, cz, w, d, ang) {
  const c = Math.cos(ang), s = Math.sin(ang); let sum = 0, n = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const lx = a * w * .4, lz = b * d * .4; sum += baseAt(cx + lx * c - lz * s, cz + lx * s + lz * c); n++; }
  return Math.max(1.2, sum / n);
}
function finishHeights() {
  for (let k = 0; k < NV; k++) HF[k] = mix(HB[k], FT[k], FW[k]);
  for (const p of PONDS) eachCell(p.x, p.z, p.r + 2, (k, x, z) => { const d = Math.hypot(x - p.x, z - p.z); HF[k] -= 1.1 * (1 - smooth(p.r * .55, p.r + 1, d)); });
}

/* ---------- 재질 섞기 · 지형 메시 ---------- */
const TERRAIN_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), u.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), u.x), u.y); }
float fb(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * vn(p); p *= 2.03; a *= .5; } return v; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 terrainCol(){
  vec2 p = vWPos.xz;
  float m1 = fb(p * .011), m2 = vn(p * .14), m3 = vn(p * 1.3), m4 = vn(p * 5.1), m5 = fb(p * .004 + 7.);
  vec3 g1 = lin(vec3(.46, .65, .30)), g2 = lin(vec3(.59, .74, .35)), g3 = lin(vec3(.38, .54, .27)), gDry = lin(vec3(.72, .73, .43));
  vec3 grass = mix(g1, g2, smoothstep(.3, .72, m1));
  grass = mix(grass, g3, smoothstep(.55, .82, m2) * .45);
  grass = mix(grass, gDry, smoothstep(.58, .82, m5) * .5 + smoothstep(16., 42., vWPos.y) * .3);
  grass *= .9 + .16 * m3 * m4 + .07 * m4;
  vec3 sand = mix(lin(vec3(.88, .82, .66)), lin(vec3(.95, .90, .77)), m2) * (.95 + .08 * m4);
  sand = mix(sand, lin(vec3(.69, .63, .51)), (1. - smoothstep(.1, .85, vWPos.y)) * .75);
  vec3 rock = mix(lin(vec3(.50, .49, .46)), lin(vec3(.66, .64, .59)), m3) * (.84 + .26 * m4);
  vec3 dirt = mix(lin(vec3(.62, .52, .40)), lin(vec3(.74, .64, .49)), m2) * (.9 + .14 * m3 * m4);
  vec3 mud = mix(lin(vec3(.40, .37, .31)), lin(vec3(.50, .46, .38)), m3) * (.92 + .1 * m4);
  vec3 c = grass;
  c = mix(c, dirt, clamp(vSplat.z, 0., 1.));
  c = mix(c, sand, clamp(vSplat.x, 0., 1.));
  c = mix(c, mud, clamp(vSplat.w, 0., 1.));
  c = mix(c, rock, clamp(vSplat.y, 0., 1.));
  return c;
}`;
function terrainMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .96, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = "attribute vec4 splat;\nvarying vec4 vSplat;\nvarying vec3 vWPos;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSplat = splat; vWPos = (modelMatrix * vec4(transformed, 1.)).xyz;");
    sh.fragmentShader = "varying vec4 vSplat;\nvarying vec3 vWPos;\n" + TERRAIN_GLSL + "\n" + sh.fragmentShader.replace("#include <map_fragment>", "diffuseColor.rgb = terrainCol();");
  };
  return m;
}
function buildTerrain(scene) {
  const pos = new Float32Array(NV * 3), spl = new Float32Array(NV * 4);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = vx(i), z = vz(j), h = HF[k];
    pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
    const hl = HF[j * NX + Math.max(0, i - 1)], hr = HF[j * NX + Math.min(GX, i + 1)], hu = HF[Math.max(0, j - 1) * NX + i], hd = HF[Math.min(GZ, j + 1) * NX + i];
    const slope = Math.hypot(hr - hl, hd - hu) / (2 * CELL), sd = sdAt(x, z), pad = FW[k];
    let sand = sd < 0 ? 1 : (1 - smooth(5, 15, sd)) * (1 - smooth(2.6, 5.2, h));
    sand = Math.max(sand * (1 - pad * .85), SANDX[k]);
    const rock = clamp(smooth(.62, 1.05, slope) * (1 - smooth(.02, .35, pad)) + smooth(40, 54, h) * .5, 0, 1);   // 다진 자리 비탈은 바위 대신 흙 · 풀
    spl[k * 4] = sand; spl[k * 4 + 1] = rock; spl[k * 4 + 2] = DIRT[k]; spl[k * 4 + 3] = MUD[k];
  }
  const idx = [];
  for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) {
    const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
    if (Math.max(HF[a], HF[b], HF[c], HF[d]) < -1.6) continue;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("splat", new THREE.BufferAttribute(spl, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  g.computeVertexNormals(); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, terrainMaterial()); mesh.receiveShadow = true; mesh.castShadow = true; mesh.name = "terrain";
  scene.add(mesh); return mesh;
}
