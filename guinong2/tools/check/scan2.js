// 섬 점검 2차: 갈림길 목록 + 찍기, 땅에 묻힌 물건(건물 조각 · 말뚝 · 팻말 · 나무)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1100, height: 760 } });
  await p.goto('http://localhost:8790/index.html'); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    const g = window.G2, gr = g.groundAt, T = g.scene().getObjectByName('terrain'); const V = T.position.constructor, B3 = new (Object.getPrototypeOf(new V()).constructor === V ? window.G2.scene().constructor : V)(); void B3;
    const out = { jct: [], sunk: [], inst: [] };
    // 갈림길: 길 끝이 다른 길에서 10m 안
    g.ROADS.forEach((r, ri) => { if (r.k === 'path') return; for (const end of [0, 1]) { const e = end ? r.prof[r.prof.length - 1] : r.prof[0]; let bd = 1e9, bo = -1; g.ROADS.forEach((o, oi) => { if (oi === ri || o.k === 'path') return; for (const q of o.prof) { const d = Math.hypot(q[0] - e[0], q[1] - e[1]); if (d < bd) { bd = d; bo = oi; } } }); if (bd < 10) out.jct.push({ r: ri, end, with: bo, d: +bd.toFixed(1), x: +e[0].toFixed(1), z: +e[1].toFixed(1), k: r.k }); } });
    // 건물 조각: 화면에 보이는 메시 중 바닥이 땅 밑으로 들어간 것
    const box = new (g.camera().position.constructor)(); void box;
    const B = g.scene().getObjectByName('buildings');
    const tmpBox = { min: null, max: null };
    B.traverse((o) => { if (!o.isMesh || !o.visible) return; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) return;
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, sx = bb.max.x - bb.min.x, sz = bb.max.z - bb.min.z, h = bb.max.y - bb.min.y;
      if (sx > 25 || sz > 25) return; let worst = -9, top = -9; for (const [u, v] of [[0, 0], [-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) { const y = gr(cx + u * sx, cz + v * sz); worst = Math.max(worst, y - bb.min.y); top = Math.max(top, y - bb.max.y); }
      if (top > -.02) out.sunk.push({ kind: 'buried-all', name: o.parent?.userData?.model || o.geometry.type, x: +cx.toFixed(1), z: +cz.toFixed(1), y: +bb.min.y.toFixed(2), h: +h.toFixed(2), d: +worst.toFixed(2) });
      else if (worst > Math.max(.25, h * .35) && h < 4) out.sunk.push({ kind: 'sunk', name: o.parent?.userData?.model || o.geometry.type, x: +cx.toFixed(1), z: +cz.toFixed(1), y: +bb.min.y.toFixed(2), h: +h.toFixed(2), d: +worst.toFixed(2) }); });
    // 인스턴스(말뚝 · 나무 · 팻말 기둥): 위치 y와 땅 비교
    const M = new (g.camera().matrixWorld.constructor)(), P = new (g.camera().position.constructor)();
    for (const name of ['plots', 'nature']) { const G = g.scene().getObjectByName(name); G.traverse((o) => { if (!o.isInstancedMesh || o.userData.small) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); P.setFromMatrixPosition(M); const d = gr(P.x, P.z) - P.y; if (name === 'nature' && d > .8) out.inst.push({ g: name, n: o.geometry.type, x: +P.x.toFixed(1), z: +P.z.toFixed(1), d: +d.toFixed(2) }); if (name === 'plots' && o.geometry.type === 'BoxGeometry' && d > .35) out.inst.push({ g: name, x: +P.x.toFixed(1), z: +P.z.toFixed(1), d: +d.toFixed(2) }); } }); }
    return out; });
  console.log('JUNCTIONS', r.jct.length); console.log(JSON.stringify(r.jct));
  console.log('SUNK', r.sunk.length); console.log(r.sunk.slice(0, 60).map(s => JSON.stringify(s)).join('\n'));
  console.log('INST', r.inst.length); console.log(r.inst.slice(0, 40).map(s => JSON.stringify(s)).join('\n'));
  if (process.env.SHOTS) for (const [i, j] of r.jct.entries()) { await p.evaluate(([x, z]) => { const g = window.G2; g.setHour(11); g.CAM.anim = null; Object.assign(g.CAM, { tx: x, tz: z, dist: 26, pitch: .75, yaw: .6 }); }, [j.x, j.z]); await p.waitForTimeout(1800); await p.screenshot({ path: `${process.argv[2]}/j-${i}.png` }); }
  await b.close(); })();
