// 섬 점검: 길 · 철길이 땅에 묻힌 곳 / 뜬 곳, 건물 · 광장 밑 땅 높이 차이, 길이 건물 터를 지나가는 곳
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto('http://localhost:8790/index.html'); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  const r = await p.evaluate(() => {
    const g = window.G2, out = [], gr = g.groundAt;
    const scanRoad = (name, prof, hw, top) => { const bad = []; for (let i = 0; i < prof.length; i++) { const [x, z, h] = prof[i], a = prof[Math.max(0, i - 1)], c = prof[Math.min(prof.length - 1, i + 1)]; let tx = c[0] - a[0], tz = c[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
        let worst = -9; for (const s of [-1, -.5, 0, .5, 1]) { const px = x - tz * s * hw, pz = z + tx * s * hw; worst = Math.max(worst, gr(px, pz) - (h + top)); } if (worst > .04) bad.push([i, x | 0, z | 0, +worst.toFixed(2)]); }
      return bad; };
    g.ROADS.forEach((rd, k) => { if (rd.k === 'path') return; const bad = scanRoad('road' + k, rd.prof, rd.hw, .07); if (bad.length) out.push(`ROAD ${k} ${rd.k} buried ${bad.length}/${rd.prof.length} worst ${Math.max(...bad.map(q => q[3]))} at ${JSON.stringify(bad.sort((a, c) => c[3] - a[3]).slice(0, 4))}`); });
    g.RAILS.forEach((rl, k) => { const bad = scanRoad('rail' + k, rl.prof, 2.1, .32); if (bad.length) out.push(`RAIL ${k} buried ${bad.length}/${rl.prof.length} worst ${Math.max(...bad.map(q => q[3]))} at ${JSON.stringify(bad.sort((a, c) => c[3] - a[3]).slice(0, 4))}`); });
    // 건물 터 · 광장: 터 안 땅이 터 높이와 얼마나 다른지
    for (const pd of g.PADS) { if (!pd.n) continue; const c = Math.cos(pd.a), s = Math.sin(pd.a); let mn = 9, mx = -9; for (let u = -.5; u <= .5; u += .125) for (let v = -.5; v <= .5; v += .125) { const lx = u * pd.w, lz = v * pd.d, x = pd.cx + lx * c - lz * s, z = pd.cz + lx * s + lz * c, d = gr(x, z) - pd.h; mn = Math.min(mn, d); mx = Math.max(mx, d); } if (mn < -.3 || mx > .3) out.push(`PAD ${pd.n} ground-pad ${mn.toFixed(2)}..${mx.toFixed(2)}`); }
    for (const pl of g.PLAZAS) { let mn = 9, mx = -9; for (let a = 0; a < 6.28; a += .4) for (const f of [0, .5, .95]) { const d = gr(pl.x + Math.cos(a) * pl.r * f, pl.z + Math.sin(a) * pl.r * f) - pl.h; mn = Math.min(mn, d); mx = Math.max(mx, d); } if (mn < -.2 || mx > .02) out.push(`PLAZA ${pl.n} ground-disc ${mn.toFixed(2)}..${mx.toFixed(2)}`); }
    for (const l of g.LOTS) { let mn = 9, mx = -9; const c = Math.cos(l.a), s = Math.sin(l.a); for (let u = -.5; u <= .5; u += .25) for (let v = -.5; v <= .5; v += .25) { const lx = u * l.w, lz = v * l.d, d = gr(l.x + lx * c - lz * s, l.z + lx * s + lz * c) - l.h; mn = Math.min(mn, d); mx = Math.max(mx, d); } if (mn < -.3 || mx > .3) out.push(`LOT ${l.i}${l.mine ? '*' : ''} ground-lot ${mn.toFixed(2)}..${mx.toFixed(2)}`); }
    // 길이 건물 터 안을 지나감
    for (const pd of g.PADS) { if (!pd.n) continue; const c = Math.cos(pd.a), s = Math.sin(pd.a); g.ROADS.forEach((rd, k) => { let n = 0; for (const [x, z] of rd.prof) { const ox = x - pd.cx, oz = z - pd.cz, lx = ox * c + oz * s, lz = -ox * s + oz * c; if (Math.abs(lx) < pd.w / 2 + rd.hw - .5 && Math.abs(lz) < pd.d / 2 + rd.hw - .5) n++; } if (n) out.push(`ROAD ${k} ${rd.k} crosses PAD ${pd.n} (${n} pts)`); }); }
    for (const pl of g.PLAZAS) g.ROADS.forEach((rd, k) => { let n = 0; for (const [x, z] of rd.prof) if (Math.hypot(x - pl.x, z - pl.z) < pl.r - 1) n++; if (n) out.push(`ROAD ${k} crosses PLAZA ${pl.n} (${n})`); });
    // 건물 바깥: 그룹 원점 밑 땅
    for (const bb of g.BUILDINGS) { const e = bb.ext; if (!e || !e.group) continue; const box = new e.group.position.constructor(); e.group.getWorldPosition(box); out.push(`BLD ${bb.id} origin y ${box.y.toFixed(2)} ground ${gr(box.x, box.z).toFixed(2)}`); }
    return out.join('\n');
  });
  console.log(r); await b.close(); })();
