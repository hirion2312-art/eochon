/* ===================== 캐릭터 뼈대 · 귀 · 꼬리 =====================
   Tripo로 만든 다람쥐 몸(78_critter_mesh.js)에 관절 18개를 넣고, 귀 · 꼬리를 갈아 끼워요(character-studio에서 옮겨 왔어요).
   - 모델 좌표: X = 0이 가운데, Y가 위, +Z가 정면. 부품 좌표(얼굴 · 모자 · 안경 자리: 머리 반폭 = 1, 턱 끝 = 0)와는
     「모델 = 부품 × CRIT_K + (0, CRIT_OY, CRIT_OZ)」로 바꿔요.
   - R은 정면에서 본 오른쪽(+X), L은 왼쪽(−X). 좌우 관절에 같은 값을 넣으면 대칭으로 움직여요(L은 ry · rz 부호를 바꿔요).
   - 소켓(earSocketR/L · tailSocket)은 귀 · 꼬리 크기를 담는 자리예요. 동작은 넣지 않아요.
   - 모양은 종류마다 한 번만 만들어 모든 캐릭터가 같이 쓰고, 뼈대만 따로 가져요. */
const CRIT_K = .403, CRIT_OY = -.126, CRIT_OZ = .111;
const CRIT_RIG = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), RAD = Math.PI / 180, EAR = CRIT_MESH.earPivot, TAIL = CRIT_MESH.tailPivot;
  const roundEnd = (t, len) => (t > 1 - len ? Math.sqrt(Math.max(0, 1 - ((t - 1 + len) / len) ** 2)) : 1);

  /* ---------- 모양 ---------- */
  const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  function fromPart(name) {
    const part = CRIT_MESH.parts[name], g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(new Int16Array(bytes(part.p)), (v) => v / CRIT_MESH.q), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(part.i)), 1)); g.computeVertexNormals(); return g;
  }
  /* 무늬 · 관절이 같이 쓰는 값: x = 좌우(−1~1), y = 밑동(0) → 끝(1) */
  function setCoord(g, fn) {
    const p = g.attributes.position, out = new Float32Array(p.count * 2), v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) out.set(fn(v.fromBufferAttribute(p, i), i), i * 2);
    g.setAttribute("coord", new THREE.BufferAttribute(out, 2)); return g;
  }
  /* 곡선을 따라 타원 단면을 이어요. side가 있으면 단면의 가로축을 그쪽에 맞춰요 */
  function sweep({ points, width, depth = width, side = null, hidden = 0, rings = 32, around = 22 }) {
    const curve = new THREE.CatmullRomCurve3(points, false, "centripetal"), pos = [], co = [], idx = [];
    for (let i = 0; i < rings; i++) {
      const t = Math.sin((i / rings) * Math.PI / 2), c = curve.getPointAt(t), T = curve.getTangentAt(t), S = V(0, 0, 0), N = V(0, 0, 0);   // 끝으로 갈수록 촘촘하게
      if (side) { S.copy(side).addScaledVector(T, -side.dot(T)).normalize(); N.crossVectors(S, T); }
      else { N.set(0, 0, 1).addScaledVector(T, -T.z).normalize(); S.crossVectors(T, N); }
      for (let j = 0; j < around; j++) {
        const a = (j / around) * Math.PI * 2, q = c.clone().addScaledVector(S, Math.cos(a) * width(t)).addScaledVector(N, Math.sin(a) * depth(t));
        pos.push(q.x, q.y, q.z); co.push(Math.cos(a), clamp((t - hidden) / (1 - hidden), 0, 1));
        const b = i * around + j, n = i * around + (j + 1) % around;
        if (i < rings - 1) idx.push(b, b + around, n, n, b + around, n + around); else idx.push(b, rings * around, n);
      }
    }
    const e = curve.getPointAt(1); pos.push(e.x, e.y, e.z); co.push(0, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("coord", new THREE.Float32BufferAttribute(co, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function blobTail(c, r, axis) {   // 동그란 꼬리. axis는 밑동 → 끝 방향
    const d = V(...axis).normalize(), g = new THREE.SphereGeometry(1, 24, 18).scale(...r).translate(...c), len = Math.abs(d.x * r[0]) + Math.abs(d.y * r[1]) + Math.abs(d.z * r[2]), C = V(...c);
    return setCoord(g, (p) => [0, clamp((p.sub(C).dot(d) / len + 1) / 2, 0, 1)]);
  }
  function edgesOf(g, fn) { const x = g.index.array; for (let k = 0; k < x.length; k += 3) { fn(x[k], x[k + 1]); fn(x[k + 1], x[k + 2]); fn(x[k + 2], x[k]); } }
  function surfaceDistance(g, isSeed) {   // 시작점에서 표면을 따라 잰 거리
    const p = g.attributes.position, n = p.count, near = Array.from({ length: n }, () => new Map()), a = V(0, 0, 0), b = V(0, 0, 0);
    edgesOf(g, (i, j) => { const d = a.fromBufferAttribute(p, i).distanceTo(b.fromBufferAttribute(p, j)); near[i].set(j, d); near[j].set(i, d); });
    const dist = new Float64Array(n).fill(Infinity), done = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (isSeed(i, a.fromBufferAttribute(p, i))) dist[i] = 0;
    for (;;) {
      let best = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (best < 0 || dist[i] < dist[best])) best = i;
      if (best < 0) return dist;
      done[best] = 1; for (const [j, d] of near[best]) dist[j] = Math.min(dist[j], dist[best] + d);
    }
  }
  function openEdgePoints(g) {
    const count = new Map(), out = new Set(); edgesOf(g, (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; count.set(k, (count.get(k) || 0) + 1); });
    for (const [k, n] of count) if (n === 1) k.split(",").forEach((i) => out.add(+i)); return out;
  }
  function mirrored(src) {   // 왼쪽 귀: 크기를 −1로 하지 않고 모양 자체를 뒤집어요. clone()은 userData를 같이 쓰므로 새로 만들어 줘야 해요
    const g = src.clone(); g.userData = {};
    for (const k of ["position", "normal"]) { const a = g.attributes[k]; for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); }
    const x = g.index.array; for (let k = 0; k < x.length; k += 3) { const t = x[k + 1]; x[k + 1] = x[k + 2]; x[k + 2] = t; } return g;
  }
  /* 머리 윗부분만 둥글게(강아지 그림: 높이 1.44) */
  const domeLift = (x, y) => .073 * smooth(.06, .36, y) * Math.max(0, 1 - (x / .4) ** 2);

  /* 오른쪽 귀 (밑동은 머리 속에서 시작해요) */
  const at = (x, y, z = 0) => V(EAR[0] + x, EAR[1] + y, EAR[2] - .05 + z);
  const disc = (r, mid) => (t) => r * Math.sqrt(Math.max(0, 1 - ((t - mid) / (1 - mid)) ** 2)) + .03 * (1 - t) * roundEnd(t, .4);
  const EARS = {
    pointy: () => {   // 다람쥐: Tripo 몸에서 떼어 낸 귀
      const pv = V(...EAR), ax = V(...CRIT_MESH.earTip).sub(pv), len = ax.length(); ax.normalize(); const across = V(ax.y, -ax.x, 0).normalize();
      return setCoord(fromPart("ear"), (p) => { p.sub(pv); return [p.dot(across) / .07, clamp(p.dot(ax) / len, 0, 1)]; });
    },
    cat: () => sweep({ points: [at(-.02, -.07), at(.005, .03, -.01), at(.045, .16, -.03)], hidden: .3, width: (t) => (.018 + .092 * (1 - t) ** .85) * roundEnd(t, .14), depth: (t) => (.014 + .045 * (1 - t)) * roundEnd(t, .14) }),
    fox: () => sweep({ points: [at(-.02, -.07), at(.01, .05, -.02), at(.05, .23, -.06)], hidden: .25, width: (t) => (.016 + .1 * (1 - t) ** .85) * roundEnd(t, .12), depth: (t) => (.014 + .05 * (1 - t)) * roundEnd(t, .12) }),
    round: () => sweep({ points: [at(-.015, -.07), at(.015, .03, -.01), at(.05, .14, -.02)], hidden: .3, width: disc(.098, .52), depth: (t) => .05 * roundEnd(t, .5) }),
    mouse: () => sweep({ points: [at(-.02, -.07), at(.025, .06, -.01), at(.085, .23, -.02)], hidden: .25, width: disc(.145, .54), depth: (t) => .045 * roundEnd(t, .5) }),
    long: () => sweep({ points: [at(-.03, -.07), at(-.02, .08, -.01), at(0, .27, -.03), at(.06, .47, -.04)], hidden: .14, width: (t) => (.048 + .026 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * roundEnd(t, .22), depth: (t) => .036 * roundEnd(t, .22) }),
    folded: () => sweep({ points: [at(-.02, -.07), at(0, .05, -.03), at(.02, .135, -.005), at(.035, .13, .075), at(.045, .06, .13)], hidden: .2, side: V(1, -.25, 0).normalize(), width: (t) => (.018 + .085 * (1 - t) ** .7) * roundEnd(t, .15), depth: (t) => (.018 + .026 * (1 - t)) * roundEnd(t, .15) }),
    lop: () => sweep({ points: [at(-.02, -.05), at(.06, .06), at(.17, .07, .01), at(.255, -.03, .02), at(.285, -.17, .03), at(.285, -.31, .03)], hidden: .12, width: (t) => (.04 + .026 * smooth(.2, .8, t)) * roundEnd(t, .16), depth: (t) => .036 * roundEnd(t, .16) }),
    flop: () => sweep({ points: [at(.06, .0), at(.15, -.045), at(.22, -.1), at(.3, -.2)], hidden: .3, width: (t) => (.03 + .028 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * roundEnd(t, .4), depth: (t) => .042 * roundEnd(t, .4) }),
  };
  const TAILS = {
    big: () => {   // 다람쥐: Tripo 꼬리
      const g = fromPart("tail"), s = V(...TAIL), d = surfaceDistance(g, (_, p) => p.distanceTo(s) < .035), max = d.reduce((m, v) => (Number.isFinite(v) && v > m ? v : m), 0);
      return setCoord(g, (_, i) => [0, Number.isFinite(d[i]) ? d[i] / max : 0]);
    },
    cat: () => sweep({ points: [V(0, -.31, -.04), V(.07, -.34, -.2), V(.27, -.35, -.27), V(.43, -.25, -.26), V(.46, -.07, -.24), V(.54, .06, -.22)], hidden: .1, width: (t) => .036 * roundEnd(t, .06) }),
    fox: () => sweep({ points: [V(0, -.31, -.04), V(.1, -.34, -.2), V(.3, -.27, -.29), V(.45, -.08, -.29), V(.5, .13, -.25)], hidden: .15, width: (t) => (.032 + .09 * smooth(.12, .62, t)) * (1 - .35 * smooth(.62, 1, t)) * roundEnd(t, .3) }),
    stub: () => sweep({ points: [V(0, -.31, -.04), V(.1, -.32, -.2), V(.28, -.28, -.26), V(.44, -.14, -.24)], hidden: .2, width: (t) => (.05 + .05 * t) * roundEnd(t, .28) }),
    curl: () => { const pts = [V(0, -.28, -.05)]; for (let t = 0; t <= 1.0001; t += 1 / 24) { const a = t * Math.PI * 3.2, r = .046 * (1 - .5 * t); pts.push(V(Math.sin(a) * r, -.28 + (1 - Math.cos(a)) * r + t * .02, -.12 - t * .085)); } return sweep({ points: pts, hidden: .1, rings: 70, around: 12, width: (t) => .017 * roundEnd(t, .08) }); },
    bunny: () => blobTail([0, -.27, -.165], [.095, .095, .09], [0, 0, -1]),
    ball: () => blobTail([.298, -.315, .02], [.046, .046, .046], [1, 0, 0]),
    puff: () => blobTail([.288, -.27, .01], [.036, .046, .04], [1, 0, 0]),
  };
  /* 꼬리마다 「말린 선」을 그릴 원호 [x, y, 반지름] */
  const CURL = { big: [.4, .003, .1226], cat: [.45, -.12, .03], fox: [.45, -.06, .07], stub: [.38, -.16, .05], bunny: [0, -.25, .05] };

  /* ---------- 관절 ---------- */
  const REST = {
    root: [0, -.471, .08], hips: [0, -.38, .068], chest: [0, -.22, .068], head: [0, -.07, .08], earSocketR: EAR, earSocketL: [-EAR[0], EAR[1], EAR[2]], tailSocket: TAIL,
    armR: [.262, -.125, .07], foreR: [.328, -.188, .06], legR: [.232, -.4, .092], armL: [-.262, -.125, .07], foreL: [-.328, -.188, .06], legL: [-.232, -.4, .092],
  };
  const BONES = [["root", null], ["hips", "root"], ["chest", "hips"], ["head", "chest"], ["earSocketR", "head"], ["earSocketL", "head"], ["tailSocket", "hips"],
    ["armR", "chest"], ["armL", "chest"], ["foreR", "armR"], ["foreL", "armL"], ["legR", "hips"], ["legL", "hips"],
    ["earAR", "earSocketR"], ["earAL", "earSocketL"], ["earBR", "earAR"], ["earBL", "earAL"], ["tail1", "tailSocket"], ["tail2", "tail1"], ["tail3", "tail2"], ["tail4", "tail3"]];
  const INDEX = Object.fromEntries(BONES.map(([id], i) => [id, i]));
  const JOINTS = BONES.map(([id]) => id).filter((id) => !id.includes("Socket"));

  /* 점마다 어느 관절을 얼마나 따라갈지. blend번 이웃 점과 섞어요(거리가 아니라 면의 연결을 따라가야 팔과 몸통이 안 섞여요) */
  function skin(g, weightOf, blend = 0) {
    const p = g.attributes.position, v = V(0, 0, 0); let W = Array.from({ length: p.count }, (_, i) => weightOf(v.fromBufferAttribute(p, i), i));
    if (blend) {
      const near = Array.from({ length: p.count }, () => new Set()); edgesOf(g, (a, b) => { near[a].add(b); near[b].add(a); });
      for (let r = 0; r < blend; r++) W = W.map((own, i) => {
        const out = {}, n = near[i].size, share = .5 / Math.max(1, n);
        for (const k in own) out[k] = own[k] * (n ? .5 : 1);
        for (const j of near[i]) for (const k in W[j]) out[k] = (out[k] || 0) + W[j][k] * share; return out;
      });
    }
    const si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    W.forEach((w, i) => { const top = Object.entries(w).filter((e) => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, e) => s + e[1], 0); top.forEach(([k, x], n) => { si[i * 4 + n] = INDEX[k]; sw[i * 4 + n] = x / sum; }); });
    g.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4)); return g;
  }
  /* 마무리: 아래쪽만 살짝 어둡게 + 먹선 굵기(묻힌 밑동은 0으로 → 이음매에 선이 안 생겨요) */
  function finish(g, ink = () => 1) {
    const n = g.attributes.position.count, k = new Float32Array(n); for (let i = 0; i < n; i++) k[i] = ink(i);
    g.setAttribute("inkK", new THREE.BufferAttribute(k, 1)); if (!g.attributes.coord) g.setAttribute("coord", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    g.computeBoundingBox(); return softShade(g);
  }
  function centerAt(g, t) {   // 길이 t 근처 단면의 가운데
    const p = g.attributes.position, c = g.attributes.coord, v = V(0, 0, 0);
    for (let w = .05; w < 1; w *= 1.5) { const s = V(0, 0, 0); let n = 0; for (let i = 0; i < p.count; i++) if (Math.abs(c.getY(i) - t) <= w) { s.add(v.fromBufferAttribute(p, i)); n++; } if (n >= 12) return s.divideScalar(n).toArray(); }
    return [...TAIL];
  }
  function bodyGeo() {
    const sh = V(...REST.armR), arm = V(.333, -.262, .034).sub(sh), q = V(0, 0, 0);
    return finish(skin(fromPart("body"), (p) => {
      const s = p.x >= 0 ? "R" : "L", x = Math.abs(p.x);
      if (p.y > -.275 && x > .262 + Math.max(0, -.18 - p.y) * .55) return { [(q.set(x, p.y, p.z).sub(sh).dot(arm) / arm.lengthSq() > .5 ? "fore" : "arm") + s]: 1 };   // 겨드랑이 아래는 팔과 몸 사이 빈틈을 따라 나눠요
      if (p.y < -.41 && x > .17) return { ["leg" + s]: 1 };
      const c = smooth(-.34, -.14, p.y), h = smooth(-.1, -.03, p.y); return { hips: 1 - c, chest: c * (1 - h), head: c * h };   // 목은 머리를 따라가야 고개를 기울여도 틈이 안 보여요
    }, 10));
  }
  function headGeo(dome) {
    const g = fromPart("head");
    if (dome) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + domeLift(p.getX(i), p.getY(i))); g.computeVertexNormals(); }
    return finish(skin(g, () => ({ head: 1 })));
  }
  /* 턱선: 머리 아래 가장자리(앞쪽 물결 · V 입 포함)를 한 바퀴 두르는 먹선. 몸이 뒷면 먹선을 가려서 따로 그려요 */
  function chinGeo() {
    const p = fromPart("head").attributes.position, N = 150, cz = .1, best = Array.from({ length: N }, () => null);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > .1) continue;
      const r = Math.hypot(x, z - cz), a = (Math.atan2(x, z - cz) / (Math.PI * 2) + 1) * N, score = r * mix(1.1, .4, smooth(-.35, .25, (z - cz) / (r || 1))) - y;   // 바깥 아래쪽으로 가장 튀어나온 점(뒤는 몸에 안 묻히게 더 바깥)
      for (let k = Math.floor(a); k <= Math.floor(a) + 1; k++) { const b = best[k % N]; if (!b || score > b.score) best[k % N] = { score, v: [x, y, z] }; }
    }
    const pts = best.filter(Boolean).map((b) => b.v), ax = [0, 1, 2].map((k) => {   // 앞은 물결을 살리고, 옆 · 뒤는 매끈하게
      const raw = pts.map((v) => v[k]), fine = movingAvg(movingAvg(raw, 1, true), 1, true), soft = movingAvg(movingAvg(movingAvg(raw, 5, true), 5, true), 4, true);
      return pts.map((v, i) => mix(soft[i], fine[i], smooth(.1, .22, v[2])));
    });
    const curve = new THREE.CatmullRomCurve3(pts.map((_, i) => V(ax[0][i], ax[1][i] - .003, ax[2][i])), true, "centripetal");
    const front = (u) => smooth(.02, .2, curve.getPointAt(u % 1).z);
    return finish(skin(tubeAlong(curve, (u) => .0125 * (.72 + .28 * front(u)) * (.94 + .06 * Math.sin(u * 61)), 300, 8, true), () => ({ head: 1 })));
  }
  function earGeo(kind, s) {
    const g = s === "R" ? EARS[kind]() : mirrored(EARS[kind]()), c = g.attributes.coord, wide = kind === "pointy";
    const rim = wide ? openEdgePoints(g) : null, far = wide ? surfaceDistance(g, (i) => rim.has(i)) : null;   // Tripo 귀는 밑동이 비스듬해서 숨긴 끝에서부터 재요
    skin(g, (_, i) => { const t = c.getY(i), free = wide ? smooth(.05, .13, far[i]) : smooth(0, .25, t), tip = smooth(.3, .75, t); return { ["earSocket" + s]: 1 - free, ["earA" + s]: free * (1 - tip), ["earB" + s]: free * tip }; }, wide ? 3 : 0);
    g.userData.joints = { ["earA" + s]: wide ? REST["earSocket" + s] : centerAt(g, .06), ["earB" + s]: centerAt(g, .5) };
    return finish(g, (i) => (wide ? smooth(.055, .085, far[i]) : smooth(0, .1, c.getY(i))));
  }
  function tailGeo(kind) {
    const g = TAILS[kind](), c = g.attributes.coord, small = kind === "ball" || kind === "puff" || kind === "bunny";
    skin(g, (_, i) => { const [b, d, e] = [.25, .5, .75].map((k) => smooth(k - .13, k + .13, c.getY(i))); return small ? { tail1: 1 } : { tail1: 1 - b, tail2: b * (1 - d), tail3: b * d * (1 - e), tail4: b * d * e }; });
    g.userData.joints = { tailSocket: small ? centerAt(g, .1) : TAIL, tail1: small ? centerAt(g, .1) : TAIL, tail2: centerAt(g, .25), tail3: centerAt(g, .5), tail4: centerAt(g, .75) };
    return finish(g, (i) => smooth(small ? .1 : 0, small ? .3 : .12, c.getY(i)));
  }
  const cache = new Map(), shared = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

  /* 캐릭터 하나의 뼈대와 (같이 쓰는) 모양 */
  function build({ ears, tail, head, earK = 1, tailK = 1 }) {
    const dome = head === "dome", geos = { head: shared("head" + dome, () => headGeo(dome)), body: shared("body", bodyGeo) }, chin = shared("chin", chinGeo);
    if (EARS[ears]) for (const s of ["R", "L"]) geos["ear" + s] = shared("ear" + ears + s, () => earGeo(ears, s));
    if (TAILS[tail]) geos.tail = shared("tail" + tail, () => tailGeo(tail));
    const rest = { ...REST }; for (const g of Object.values(geos)) Object.assign(rest, g.userData.joints);
    for (const s of ["R", "L"]) { rest["earA" + s] = rest["earA" + s] || rest["earSocket" + s]; rest["earB" + s] = rest["earB" + s] || rest["earA" + s]; }
    for (const k of ["tail1", "tail2", "tail3", "tail4"]) rest[k] = rest[k] || rest.tailSocket;
    const bones = {}, local = {};
    for (const [id, parent] of BONES) {
      const b = (bones[id] = new THREE.Bone()); b.name = id; local[id] = V(...rest[id]);
      if (parent) { local[id].sub(V(...rest[parent])); bones[parent].add(b); } b.position.copy(local[id]);
    }
    // 기본 자세는 회전이 0이라 뼈의 역행렬은 「제자리로 옮기기」뿐이에요. 화면 위치를 안 쓰니 캐릭터가 이미 섬에 서 있어도 어긋나지 않아요
    const skeleton = new THREE.Skeleton(BONES.map(([id]) => bones[id]), BONES.map(([id]) => new THREE.Matrix4().makeTranslation(-rest[id][0], -rest[id][1], -rest[id][2])));
    const lift = dome ? domeLift(EAR[0], EAR[1]) : 0, sink = ears === "pointy" ? .12 * Math.max(0, earK - 1) : 0;   // 큰 Tripo 귀는 밑동을 조금 더 넣어요
    for (const s of ["R", "L"]) { const b = bones["earSocket" + s]; b.position.y += lift - sink * .7; b.position.x -= (s === "R" ? 1 : -1) * sink * .7; b.scale.setScalar(earK); }
    bones.tailSocket.scale.setScalar(tailK);
    /* 자세: { 관절: { rx, ry, rz, sy, s } }(도), root는 px · py · pz(1 = 모델 좌표 .01) · squash도. character-studio 애니메이션 값과 같아요
       sy = 관절부터 끝까지 길이 배수, s = 굵기 배수(기본 1). 팔은 짧고 머리가 커서(어깨가 턱 높이) 그대로 들면 손이 머리 뒤에 숨어요.
       크게 움직일 땐 팔을 1.3~2.4배로 늘여 손이 머리 밖으로 나오게 해요(만화식 늘이기) */
    function pose(P) {
      for (const id of JOINTS) {
        const v = P[id], s = id.endsWith("L") ? -1 : 1, b = bones[id];
        if (v) { b.rotation.set((v.rx || 0) * RAD, s * (v.ry || 0) * RAD, s * (v.rz || 0) * RAD); const g = v.s || 1; b.scale.set(g, v.sy || 1, g); }
        else { b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); }
      }
      const { px = 0, py = 0, pz = 0, squash = 1 } = P.root || {}, w = 1 / Math.sqrt(squash);
      bones.root.position.set(local.root.x + px * .01, local.root.y + py * .01, local.root.z + pz * .01); bones.root.scale.set(w, squash, w);
    }
    /* 관절을 따라다니는 자리. 안에서는 부품 좌표를 그대로 써요(모자 · 안경 · 조끼) */
    function anchor(id) { const a = new THREE.Group(); a.scale.setScalar(CRIT_K); a.position.set(-rest[id][0], CRIT_OY - rest[id][1], CRIT_OZ - rest[id][2]); bones[id].add(a); return a; }
    const top = Math.max(geos.head.boundingBox.max.y, geos.earR ? EAR[1] + lift + (geos.earR.boundingBox.max.y - EAR[1]) * earK : -1);
    return { bones, skeleton, geos, chin, pose, anchor, top };
  }
  return { build, CURL, JOINTS, BONE_IDS: BONES.map(([id]) => id) };   // BONE_IDS: 살의 skinIndex 순서
})();
