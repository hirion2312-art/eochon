/* ===================== 바다 · 하늘 · 구름 · 별 =====================
   바다는 셰이더 하나: 바닥 깊이 지도(DEPTH)로 얕은 물 → 깊은 물 색, 해안 거리로 밀려오는 물거품 띠,
   잔물결 법선 · 하늘 반사(프레넬) · 해 반짝임 · 안개. 하늘은 시간대별 색을 섞은 그라데이션 구. */
const SKY = { top: col("#5ea9e6"), hor: col("#d9eef2"), sunDir: new THREE.Vector3(0, 1, 0), sunCol: col("#fff3e0"), fog: col("#cfe6ee"), light: 1, night: 0 };
let WATER = null, SKYM = null, STARS = null; const CLOUDS = [];

function depthTexture() {
  const W = NX, H = NZ, data = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, x = vx(i), z = vz(j), h = HF[k], sd = sdAt(x, z);
    data[k * 4] = clamp(-h / 12, 0, 1) * 255; data[k * 4 + 1] = clamp(-sd / 60, 0, 1) * 255; data[k * 4 + 2] = 0; data[k * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
function buildWater(scene) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: UNI.time, uDepth: { value: depthTexture() }, uBounds: { value: new THREE.Vector4(WB.x0, WB.z0, WB.w, WB.d) },
      uSunDir: { value: SKY.sunDir }, uSunCol: { value: SKY.sunCol }, uTop: { value: SKY.top }, uHor: { value: SKY.hor },
      uFog: { value: SKY.fog }, uFogNear: { value: 300 }, uFogFar: { value: 2400 }, uLight: { value: 1 }, uNight: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      uniform float uTime, uFogNear, uFogFar, uLight, uNight; uniform sampler2D uDepth; uniform vec4 uBounds;
      uniform vec3 uSunDir, uSunCol, uTop, uHor, uFog; varying vec3 vW;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), u.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), u.x), u.y); }
      vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
      vec2 wv(vec2 p, vec2 d, float k, float sp, float a){ float ph = dot(p, d) * k + uTime * sp; return d * cos(ph) * k * a; }
      void main(){
        vec2 uv = (vW.xz - uBounds.xy) / uBounds.zw;
        float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
        vec4 dt = texture2D(uDepth, clamp(uv, 0., 1.));
        float edgeFade = smoothstep(0., .06, min(min(uv.x, 1. - uv.x), min(uv.y, 1. - uv.y)));
        float depth = mix(12., dt.r * 12., inside * edgeFade), coast = mix(60., dt.g * 60., inside * edgeFade);
        float calm = mix(.35, 1., smoothstep(.4, 7., depth));
        vec2 g = wv(vW.xz, normalize(vec2(.8, .6)), .19, 1.1, .32) + wv(vW.xz, normalize(vec2(-.5, .86)), .27, 1.4, .22) + wv(vW.xz, normalize(vec2(.96, -.28)), .55, 2.1, .08) + wv(vW.xz, normalize(vec2(-.2, -.98)), 1.3, 2.9, .035);
        g += (vec2(vn(vW.xz * .9 + uTime * .35), vn(vW.xz * .9 - uTime * .3 + 17.)) - .5) * .18;
        g *= calm;
        vec3 n = normalize(vec3(-g.x, 1., -g.y));
        vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW);
        float fres = .02 + .98 * pow(1. - max(dot(n, V), 0.), 5.);
        vec3 shallow = lin(vec3(.53, .86, .80)), mid = lin(vec3(.20, .62, .71)), deep = lin(vec3(.07, .33, .51));
        vec3 base = mix(shallow, mid, smoothstep(.25, 3.2, depth)); base = mix(base, deep, smoothstep(3., 11., depth));
        float caust = vn(vW.xz * .7 + g * 4. + uTime * .2) * (1. - smoothstep(.2, 2.5, depth));
        base += caust * .06;
        float sunL = max(dot(n, uSunDir), 0.);
        base *= uLight * (.72 + .35 * sunL);
        vec3 R = reflect(-V, n);
        vec3 sky = mix(uHor, uTop, clamp(R.y * 1.8, 0., 1.));
        vec3 c = mix(base, sky, clamp(fres * .75, 0., 1.));
        float sp = pow(max(dot(reflect(-uSunDir, n), V), 0.), 260.);
        c += uSunCol * sp * 3.2 * (1. - uNight * .6);
        c += uSunCol * pow(max(dot(reflect(-uSunDir, n), V), 0.), 18.) * .06;
        float edge = 1. - smoothstep(.0, .45, depth);
        float bands = smoothstep(.72, 1., sin(coast * 1.25 - uTime * 1.5 + vn(vW.xz * .18) * 5.)) * (1. - smoothstep(1., 9., coast));
        float foam = edge * (.55 + .45 * vn(vW.xz * 1.4 + uTime * .4)) + bands * .55 * (.6 + .4 * vn(vW.xz * 2.2 - uTime * .3));
        c = mix(c, vec3(.95, .97, .96) * uLight * 1.05, clamp(foam, 0., 1.) * .85);
        c = mix(c, uFog, smoothstep(uFogNear, uFogFar, dist));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  WATER = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 1, 1).rotateX(-Math.PI / 2), mat);
  WATER.name = "water"; WATER.renderOrder = -1; scene.add(WATER);
}

function buildSky(scene) {
  SKYM = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { uTop: { value: SKY.top }, uHor: { value: SKY.hor }, uSunDir: { value: SKY.sunDir }, uSunCol: { value: SKY.sunCol }, uNight: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 uTop, uHor, uSunDir, uSunCol; uniform float uNight; varying vec3 vD;
      void main(){
        float h = clamp(vD.y, -.2, 1.);
        vec3 c = mix(uHor, uTop, pow(smoothstep(-.02, .75, h), .62));
        float s = max(dot(vD, uSunDir), 0.);
        c += uSunCol * (pow(s, 6.) * .28 + pow(s, 64.) * .5) * (1. - uNight * .7);
        c += uSunCol * smoothstep(.9994, .9997, s) * (1.6 - uNight);
        c = mix(c, uHor * .92, smoothstep(.02, -.2, h));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  SKYM.frustumCulled = false; SKYM.renderOrder = -10; scene.add(SKYM);
  // 별
  const sp = [], R = mulberry(9);
  for (let i = 0; i < 1800; i++) { const a = R() * Math.PI * 2, e = Math.asin(.05 + R() * .95); sp.push(Math.cos(a) * Math.cos(e) * 4800, Math.sin(e) * 4800, Math.sin(a) * Math.cos(e) * 4800); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  STARS = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  STARS.frustumCulled = false; scene.add(STARS);
  // 뭉게구름: 부드러운 덩어리 그림을 겹친 판
  const puff = canvasTex(256, 256, (g, w, h) => {
    const r = mulberry(4);
    for (let i = 0; i < 26; i++) { const x = w * (.18 + r() * .64), y = h * (.42 + r() * .26 - (Math.abs(x / w - .5)) * .3), rr = w * (.1 + r() * .16);
      const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(.6, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const sh = g.createLinearGradient(0, h * .4, 0, h * .8); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(120,130,160,.35)"); g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(0, 0, w, h);
  });
  const R2 = mulberry(77);
  for (let i = 0; i < (MOBILE ? 18 : 34); i++) {
    const m = new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false, opacity: .9 });
    const s = new THREE.Sprite(m), sc = 150 + R2() * 260; s.scale.set(sc * 1.9, sc, 1);
    const ang = R2() * Math.PI * 2, rad = 1500 + R2() * 1700;   // 섬 위가 아니라 수평선 쪽에 둘러 띄워요(위에서 내려다볼 때 가리지 않게)
    s.position.set(Math.cos(ang) * rad, 220 + R2() * 260, Math.sin(ang) * rad); s.userData.v = 1.5 + R2() * 2.5; s.userData.a = ang; s.userData.r = rad; s.renderOrder = -5;
    scene.add(s); CLOUDS.push(s);
  }
}

/* ---------- 시간대 (실제 한국 시각) ---------- */
const TOD = (() => {
  const k = (top, hor, sun, si, hs, hg, hi, fog, light, night) => ({ top: col(top), hor: col(hor), sun: col(sun), si, hs: col(hs), hg: col(hg), hi, fog: col(fog), light, night });
  const night = k("#0b1531", "#2b3c6a", "#a9b8ff", .45, "#7080c0", "#2a2a33", .5, "#1f2c4c", .3, 1);
  const pre = k("#26336a", "#9e8ab2", "#ffc6ae", .7, "#a8a0c8", "#4a3a3a", .62, "#8c82aa", .5, .6);
  const dawn = k("#7da6da", "#ffd4b2", "#ffcf9e", 1.7, "#ffe6d0", "#6a5a48", .85, "#f0d8c8", .8, .08);
  const day = k("#5aa7e8", "#d8eef3", "#fff4e2", 2.8, "#e2f1ff", "#7a6a52", 1, "#cfe6ef", 1, 0);
  const gold = k("#6e98d2", "#ffd59c", "#ffcf8a", 2.3, "#ffe8c8", "#6a5440", .9, "#f2d9b6", .92, 0);
  const dusk = k("#404b8c", "#f6a274", "#ff9d6c", 1.3, "#f0c2aa", "#4a3a36", .72, "#c99c92", .66, .35);
  return [[0, night], [4.7, night], [5.5, pre], [6.4, dawn], [7.8, day], [16.3, day], [17.6, gold], [18.8, dusk], [19.9, night], [24, night]];
})();
function kstHour() { const d = new Date(Date.now() + 9 * 3600e3); return d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600; }
function todAt(hr) {
  let i = 0; while (i < TOD.length - 2 && hr >= TOD[i + 1][0]) i++;
  const [h0, A] = TOD[i], [h1, Bk] = TOD[i + 1], t = smooth(0, 1, (hr - h0) / Math.max(.001, h1 - h0)), o = {};
  for (const n of Object.keys(A)) o[n] = A[n].isColor ? A[n].clone().lerp(Bk[n], t) : mix(A[n], Bk[n], t);
  return o;
}
function sunDirAt(hr) {   // 동쪽(+x)에서 떠서 남쪽(+z) 하늘을 지나 서쪽(−x)으로
  const th = (hr - 6.1) / 12.8 * Math.PI, el = Math.sin(clamp(th, 0, Math.PI)) * 1.08;
  if (hr < 5.4 || hr > 19.6) { const mt = ((hr + 12.5) % 24 - 6) / 12 * Math.PI; return new THREE.Vector3(Math.cos(mt) * .6, .75, Math.sin(mt) * .45 + .2).normalize(); }   // 밤엔 달빛
  return new THREE.Vector3(Math.cos(th) * Math.cos(el), Math.max(.06, Math.sin(el)), Math.sin(th) * Math.cos(el) * .8 + .25).normalize();
}
