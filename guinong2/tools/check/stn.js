// 어촌역 점검: 역 기준 카메라 (앞 · 비스듬히 · 승강장 · 밤) → 대합실 (낮 · 탭 셋 · 밤)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.env.ONLY || 'out,in', tag = process.env.TAG || 'd';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2, G = g.STN.frame.G; g.setHour(hr); g.CAM.anim = null; const v = G.localToWorld(new g.STN.frame.G.position.constructor(c.lx || 0, 0, c.lz || 0)); Object.assign(g.CAM, { tx: v.x, tz: v.z, dist: c.dist, pitch: c.pitch, yaw: G.rotation.y + c.yaw }); }, [c, hr]); await p.waitForTimeout(2300); await p.screenshot({ path: `${out}/s-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 30, pitch: .22, yaw: .15, lz: 3 });
    await cam('q', { dist: 34, pitch: .38, yaw: .8 });
    await cam('plat', { dist: 24, pitch: .25, yaw: Math.PI - .55, lz: -6 });
    await cam('plat2', { dist: 16, pitch: .12, yaw: -1.35, lz: -6.5, lx: -4 });
    await cam('night', { dist: 30, pitch: .25, yaw: .45, lz: 3 }, 20.5);
  }
  if (only.includes('in')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('station'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/s-${tag}-in.png` });
    await p.click('[data-to="sand"]'); await p.click('.issue'); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/s-${tag}-in-ticket.png` });
    await p.click('.plates [data-tab="tt"]'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/s-${tag}-in-tt.png` });
    await p.click('.plates [data-tab="sp"]'); await p.click('.stampBtn'); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/s-${tag}-in-sp.png` });
    await p.evaluate(() => { window.G2.setHour(20); const I = window.G2.BLD.inside; I.view.tYaw = -.7; I.view.tPitch = .6; I.view.tDist = 12; }); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/s-${tag}-in-night.png` });
    await p.evaluate(() => { const I = window.G2.BLD.inside; I.view.tYaw = .9; I.view.tPitch = .5; I.view.tDist = 9; I.target.set(3, .9, 0); }); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/s-${tag}-in-booth.png` });
    await p.click('.plates [data-tab="tk"]'); await p.click('.ride'); await p.waitForTimeout(6000); await p.screenshot({ path: `${out}/s-${tag}-ride.png` });
    await p.evaluate(() => window.G2.CAM.drive && document.getElementById('driveBtn').click()); await p.waitForTimeout(3500); await p.screenshot({ path: `${out}/s-${tag}-arrive.png` });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
