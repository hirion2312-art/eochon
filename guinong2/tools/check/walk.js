// 걷기 점검: 길 따라가기 · 다리 가장자리 · 바닷가 · 건물까지 걸어가기 · 열차에서 내린 자리 (숫자) + 사진 몇 장
// node walk.js <폴더>   (설치된 Edge는 CH=msedge, 휴대폰은 VW=390 VH=844 TAG=m)
// 정상: roads의 막힌 곳은 0(들어오는 길은 역 쪽 시작점 근처 1곳) · fell 0 · off 0 · water 0 · 건물까지 거리 2.4m(트럭 3.6m)보다 짧음 · 내린 자리에서 섬 가운데까지 1m 안쪽
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', tag = process.env.TAG || 'd';
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.setDefaultTimeout(600000);
  p.on('pageerror', (e) => errs.push('PE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html'); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  await p.evaluate(() => { localStorage.removeItem('g2.walk.v1'); window.G2.setHour(11); document.getElementById('walkBtn').click(); });
  await p.waitForFunction(() => window.G2.WALK.on, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/walk-${tag}-start.png` });

  const result = await p.evaluate(async () => {
    const G2 = window.G2, W = G2.WALK, R = { prepare: W.stats }, start = { x: W.x, y: W.y, z: W.z }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // 1. 모든 길을 앞뒤로 따라가요: 「길 번호: 막힌 곳 수」
    R.roads = {};
    G2.ROADS.forEach((r, n) => { if (r.k === 'path') return;
      R.roads[n] = [r.prof, [...r.prof].reverse()].map((P) => { let stops = 0; Object.assign(W, { x: P[0][0], z: P[0][1], y: P[0][2] + .07 });
        for (let i = 1; i < P.length; i++) { for (let t = 0; t < 60; t++) { const dx = P[i][0] - W.x, dz = P[i][1] - W.z, l = Math.hypot(dx, dz); if (l < .15) break; const s = Math.min(.12, l); if (G2.walkMove(dx / l * s, dz / l * s) < .01) break; }
          if (Math.hypot(P[i][0] - W.x, P[i][1] - W.z) > 1.2) { stops++; Object.assign(W, { x: P[i][0], z: P[i][1], y: P[i][2] + .07 }); } }
        return stops; }); });
    // 2. 다리 양옆으로 밀어요. fell = 다리 아래로 떨어짐, off = 물 위에 섬
    R.bridge = { tests: 0, fell: 0, off: 0 };
    for (const r of G2.ROADS) { if (r.k === 'path') continue; const P = r.prof;
      for (let i = 2; i < P.length - 2; i++) { const [x, z, h] = P[i]; if (G2.groundAt(x, z) > h - 1.2) continue; const tx = P[i + 1][0] - P[i - 1][0], tz = P[i + 1][1] - P[i - 1][1], l = Math.hypot(tx, tz);
        for (const s of [1, -1]) { Object.assign(W, { x, z, y: h + .07 }); for (let k = 0; k < 70; k++) G2.walkMove(-tz / l * s * .12, tx / l * s * .12);
          R.bridge.tests++; if (W.y < h - 1) R.bridge.fell++; if (G2.groundAt(W.x, W.z) <= .12 && !G2.stripsAt(W.x, W.z).length) R.bridge.off++; } } }
    // 3. 섬마다 24방향으로 바다까지 걸어요
    const isles = G2.PRESETS.filter((q) => !['all', 'home', 'friends'].includes(q.id)); R.sea = { walks: 0, water: 0 };
    for (const q of isles) for (let a = 0; a < 24; a++) { const s = G2.freeSpot(q.x, q.z); if (!s) continue; Object.assign(W, s); const g = a / 24 * Math.PI * 2;
      for (let k = 0; k < 1500; k++) if (G2.walkMove(Math.cos(g) * .3, Math.sin(g) * .3) < .005) break;
      R.sea.walks++; if (G2.groundAt(W.x, W.z) <= .12 && !G2.stripsAt(W.x, W.z).some((t) => t.kind !== 'rail')) R.sea.water++; }
    // 4. 걸어서 갈 수 있는 곳을 모두 찾아, 목표까지 가장 가까워진 거리를 재요
    const reach = (targets, max = 4000000) => {
      const S = .6, sx = W.x, sz = W.z, seen = new Set(), I = [0], J = [0], Y = [W.y], key = (i, j, y) => ((i + 6000) * 12000 + j + 6000) * 8 + (Math.max(0, Math.round(y / 3)) & 7), best = targets.map(() => 1e9); seen.add(key(0, 0, W.y));
      for (let h = 0; h < I.length && I.length < max; h++) { const x = sx + I[h] * S, z = sz + J[h] * S; targets.forEach((t, k) => { best[k] = Math.min(best[k], Math.hypot(x - t.x, z - t.z)); });
        for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(I[h] + a, J[h] + c, Y[h]); if (seen.has(k)) continue; let y = Y[h];
          for (const t of [.34, .67, 1]) { y = G2.standAt(x + a * S * t, z + c * S * t, y); if (y === null) break; } if (y === null) continue;
          const g0 = G2.groundAt(x, z), g1 = G2.groundAt(x + a * S, z + c * S); if (Math.abs(y - g1) < .02 && g1 - g0 > S * 1.25) continue;
          seen.add(k); I.push(I[h] + a); J.push(J[h] + c); Y.push(y); } }
      return best.map((v) => +v.toFixed(2)); };
    Object.assign(W, start);
    const goals = G2.BUILDINGS.map((q) => [q.id, G2.walkDoor(q)]).filter((q) => q[1]), far = reach(goals.map((q) => q[1])); R.buildings = Object.fromEntries(goals.map((q, i) => [q[0], far[i]]));
    // 5. 열차에서 내린 자리 → 그 섬 가운데
    R.arrive = {};
    for (const id of ['sand', 'sun', 'star']) { G2.ride(id); await wait(400); document.getElementById('driveBtn').click(); await wait(900); const q = isles.find((t) => t.id === id); R.arrive[id] = W.on ? reach([G2.freeSpot(q.x, q.z)])[0] : '걷기로 안 돌아옴'; }
    document.getElementById('walkHome').click();
    return R;
  });
  console.log(JSON.stringify(result, null, 1));

  for (const id of ['home', 'station', 'office', 'realty', 'mart']) {
    await p.evaluate((n) => { const G2 = window.G2, q = G2.BUILDINGS.find((t) => t.id === n), d = G2.walkDoor(q), s = G2.freeSpot(d.x, d.z); Object.assign(G2.WALK, s, { showY: s.y, face: q.ext.doorYaw + Math.PI }); Object.assign(G2.CAM, { yaw: q.ext.doorYaw + .5, pitch: .25, dist: 7 }); }, id);
    await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/walk-${tag}-${id}.png` });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
