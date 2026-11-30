// 판자집 점검: 바깥(정면 · 비스듬히 · 위 · 밤) → 들어가기 → 안(낮 · 밤 · 탭 셋)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.env.ONLY || 'out,in';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const vw = +(process.env.VW || 1280), vh = +(process.env.VH || 800), tag = process.env.TAG || 'd';
  const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2; g.setHour(hr); g.CAM.anim = null; const s = g.HOME.ext.spot; Object.assign(g.CAM, { tx: s.x + (c.dx || 0), tz: s.z + (c.dz || 0), dist: c.dist, pitch: c.pitch, yaw: g.HOME.ext.face + c.yaw }); }, [c, hr]); await p.waitForTimeout(2200); await p.screenshot({ path: `${out}/h-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 17, pitch: .2, yaw: .05, dz: -3.5 });
    await cam('q', { dist: 19, pitch: .38, yaw: .75, dz: -3 });
    await cam('q2', { dist: 18, pitch: .3, yaw: -.8, dz: -3 });
    await cam('top', { dist: 34, pitch: 1.35, yaw: 0, dz: -3 });
    await cam('back', { dist: 18, pitch: .3, yaw: 2.6, dz: -3 });
    await cam('night', { dist: 17, pitch: .24, yaw: .3, dz: -3 }, 20.5);
  }
  if (only.includes('in')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('home'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/h-${tag}-in-day.png` }); console.log('shot in-day');
    await p.click('.nbTabs [data-tab="life"]'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/h-${tag}-in-life.png` });
    await p.click('.nbTabs [data-tab="story"]'); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/h-${tag}-in-story.png` });
    await p.click('.nbTabs [data-tab="deco"]'); await p.click('[data-wall="stripe"]'); await p.click('[data-floor="wood"]'); await p.click('[data-quilt="#7fa7c9"]'); await p.waitForTimeout(800);
    await p.screenshot({ path: `${out}/h-${tag}-in-deco.png` });
    await p.evaluate(() => { window.G2.setHour(21); const I = window.G2.BLD.inside; I.view.tYaw = -.6; I.view.tPitch = .55; I.view.tDist = 7; }); await p.waitForTimeout(2000);
    await p.screenshot({ path: `${out}/h-${tag}-in-night.png` }); console.log('shot in-night');
    await p.evaluate(() => { const I = window.G2.BLD.inside; I.view.tYaw = .2; I.view.tPitch = 1.2; I.view.tDist = 8; }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/h-${tag}-in-top.png` });
    await p.evaluate(() => window.G2.exit()); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/h-${tag}-exit.png` });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
