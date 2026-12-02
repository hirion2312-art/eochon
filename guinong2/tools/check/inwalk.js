// 건물 안 걷기 점검: 건물마다 들어가서 「걸어 보기」 → 앞으로 걷기 · 옆으로 걷기 → 사진, 마트는 물건 고르기(눌러서 · E로)
// node inwalk.js <폴더>   (ONLY=mart 처럼 건물 하나만, 휴대폰은 VW=390 VH=844 TAG=m)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tag = process.env.TAG || 'd', only = process.env.ONLY;
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 }); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  const hold = async (keys, ms) => { for (const k of keys) await p.keyboard.down(k); await p.waitForTimeout(ms); for (const k of keys) await p.keyboard.up(k); };
  const st = () => p.evaluate(() => { const w = window.G2.IW; return { on: w.on, x: +w.x.toFixed(2), z: +w.z.toFixed(2), y: +w.y.toFixed(2), near: w.near && (w.near.exit ? 'exit' : w.near.name) }; });
  const R = {};
  for (const id of ['home', 'station', 'office', 'realty', 'mart']) {
    if (only && only !== id) continue;
    await p.evaluate((id) => { window.G2.setHour(11); window.G2.enter(id); }, id); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.click('#inWalkBtn'); await p.waitForTimeout(1200); const s0 = await st();
    await hold(['KeyW'], 1600); const s1 = await st(); await p.screenshot({ path: `${out}/iw-${tag}-${id}-a.png` });
    await hold(['KeyA'], 1200); await hold(['KeyW'], 900); const s2 = await st(); await p.screenshot({ path: `${out}/iw-${tag}-${id}-b.png` });
    await hold(['KeyS'], 3500); const s3 = await st();
    R[id] = { start: s0, fwd: s1, side: s2, back: s3, moved: +Math.hypot(s1.x - s0.x, s1.z - s0.z).toFixed(2) };
    if (id === 'mart') {
      // 1) 화면에서 눌러 고르기: 달걀
      const xy = await p.evaluate(() => { const I = window.G2.BLD.inside, g = I.items.egg, v = g.getWorldPosition(new g.position.constructor()); v.y += .08; v.project(I.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
      await p.evaluate(() => window.G2.inWalkStop()); await p.evaluate(() => { const I = window.G2.BLD.inside; I.target.set(-2.5, .8, 2.2); Object.assign(I.view, { tDist: 5, tPitch: .45, tYaw: -.1 }); }); await p.waitForTimeout(1600);
      const xy2 = await p.evaluate(() => { const I = window.G2.BLD.inside, g = I.items.egg, v = g.getWorldPosition(new g.position.constructor()); v.y += .08; v.project(I.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; });
      await p.mouse.click(xy2[0], xy2[1]); await p.waitForTimeout(1400); await p.screenshot({ path: `${out}/iw-${tag}-mart-pick.png` });
      R.pick = await p.evaluate(() => { const I = window.G2.BLD.inside; return { sel: I.sel && I.sel.userData.id, card: !document.getElementById('itemCard').hidden }; });
      await p.click('#itemCard .icAdd'); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/iw-${tag}-mart-add.png` });
      R.cart = await p.evaluate(() => window.G2.MART.st.cart);
      // 2) 걸어가서 E: 씨앗 매대
      await p.evaluate(() => { window.G2.martSelect(null); window.G2.inWalkStart(); const w = window.G2.IW; Object.assign(w, { x: 9.6, z: -1.6, face: Math.PI / 2 }); }); await p.waitForTimeout(900);
      await hold(['KeyD'], 300); await p.waitForTimeout(500); R.nearSeed = (await st()).near; await p.keyboard.press('KeyE'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/iw-${tag}-mart-seed.png` });
      R.pickSeed = await p.evaluate(() => { const I = window.G2.BLD.inside; return I.sel && I.sel.userData.id; });
      await p.evaluate(() => { window.G2.martSelect(null); const I = window.G2.BLD.inside; window.G2.inWalkStop(); I.target.set(-.6, .8, .6); Object.assign(I.view, { tDist: 18, tPitch: .78, tYaw: -.2 }); }); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/iw-${tag}-mart-all.png` });
    }
    await p.evaluate(() => window.G2.exit()); await p.waitForFunction(() => !window.G2.BLD.inside, null, { timeout: 20000 }); await p.waitForTimeout(800);
  }
  console.log(JSON.stringify(R)); console.log(errs.filter((e) => !/404|GL Driver/.test(e)).slice(0, 10).join('\n') || 'no errors'); await b.close();
})();
