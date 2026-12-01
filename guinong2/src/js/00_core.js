/* ===================== 귀농생활2 · 공통 도구 =====================
   이 폴더의 js 파일은 이름 순서대로 이어 붙여 모듈 스크립트 하나가 돼요(tools/build.py).
   그래서 파일끼리 맨 위 이름(const · function)을 그대로 같이 써요. 겹치는 이름을 만들지 않게 조심해요. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";   // 밖에서 만든 3D 모델(.glb · Tripo 등)을 불러올 때 (84_build_kit의 placeModel)
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";   // Tripo .glb는 EXT_meshopt_compression으로 눌러 담겨 와요

const VER = "0.10.0";
const U = 1.5;                                   // 기획 지도 1칸 = 1.5m
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const MOBILE = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
const tick = () => new Promise((r) => setTimeout(r, 0));
const W2 = (p) => [(p[0] - 500) * U, (p[1] - 350) * U];   // 지도 좌표 → 세계 좌표(m). 지도 위 = 북쪽 = -z

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s) { let v = 0, a = .5, f = 1; for (let i = 0; i < 4; i++) { v += a * vnoise(x * f, y * f, s + i * 17); f *= 2; a *= .5; } return v / .9375; }

/* 곡선 (Catmull-Rom) · 고르게 다시 나누기 */
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]; }
function crClosed(p, seg) { const o = [], n = p.length; for (let i = 0; i < n; i++) for (let k = 0; k < seg; k++) o.push(cr(p[(i - 1 + n) % n], p[i], p[(i + 1) % n], p[(i + 2) % n], k / seg)); return o; }
function crOpen(p, seg) { const o = [], n = p.length; for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) o.push(cr(p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(n - 1, i + 2)], k / seg)); o.push(p[n - 1].slice()); return o; }
function jitter(poly, amp, seed) {   // 해안선을 자연스럽게 (기획 지도와 같은 식 · 같은 씨앗 → 같은 모양)
  const n = poly.length;
  return poly.map((p, i) => {
    const a = poly[(i - 1 + n) % n], b = poly[(i + 1) % n]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const o = (fbm(p[0] * .016, p[1] * .016, seed) - .5) * 2 * amp + (vnoise(p[0] * .08, p[1] * .08, seed + 5) - .5) * 2 * amp * .3;
    return [p[0] + nx * o, p[1] + ny * o];
  });
}
function resample(poly, step) {
  const out = [poly[0].slice()]; let need = step;
  for (let i = 1; i < poly.length; i++) {
    let ax = poly[i - 1][0], az = poly[i - 1][1]; const bx = poly[i][0], bz = poly[i][1];
    let L = Math.hypot(bx - ax, bz - az);
    while (L >= need) { const t = need / L; ax += (bx - ax) * t; az += (bz - az) * t; out.push([ax, az]); L -= need; need = step; }
    need -= L;
  }
  const e = poly[poly.length - 1], l = out[out.length - 1]; if (Math.hypot(e[0] - l[0], e[1] - l[1]) > step * .25) out.push(e.slice());
  return out;
}
function movingAvg(a, w, loop) {
  const n = a.length, o = new Array(n);
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = -w; k <= w; k++) { let j = i + k; if (loop) j = (j + n) % n; else if (j < 0 || j >= n) continue; s += a[j]; c++; } o[i] = s / c; }
  return o;
}
function chamfer(inside, W, H) {   // 안쪽 칸마다 바깥까지의 거리(칸)
  const n = W * H, d = new Float32Array(n), A = 1, B2 = 1.4142;
  for (let i = 0; i < n; i++) d[i] = inside[i] ? 1e6 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!d[i]) continue; let v = d[i]; if (x > 0) v = Math.min(v, d[i - 1] + A); if (y > 0) { v = Math.min(v, d[i - W] + A); if (x > 0) v = Math.min(v, d[i - W - 1] + B2); if (x < W - 1) v = Math.min(v, d[i - W + 1] + B2); } d[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!d[i]) continue; let v = d[i]; if (x < W - 1) v = Math.min(v, d[i + 1] + A); if (y < H - 1) { v = Math.min(v, d[i + W] + A); if (x < W - 1) v = Math.min(v, d[i + W + 1] + B2); if (x > 0) v = Math.min(v, d[i + W - 1] + B2); } d[i] = v; }
  return d;
}
const col = (hex) => new THREE.Color(hex);
function canvasTex(w, h, paint, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
/* 바람 · 시간: 셰이더들이 같이 쓰는 값 */
const UNI = { time: { value: 0 }, wind: { value: 1 } };
