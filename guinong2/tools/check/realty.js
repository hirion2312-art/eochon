// 복덕방 점검: 바깥(정면 · 비스듬히 · 위 · 마당 · 대문 · 넓게 · 밤) → 안(낮 · 지적도 · 찜 · 집 늘리기 · 계약 · 매물 쪽지 · 밤)
// node realty.js <폴더>   (ONLY=out | in, 휴대폰은 VW=390 VH=844 TAG=m)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.env.ONLY || 'out,in', tag = process.env.TAG || 'd';
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2, G = g.RLT.frame.G; g.setHour(hr); g.CAM.anim = null; const v = G.localToWorld(new G.position.constructor(c.lx || 0, 0, c.lz || 0)); Object.assign(g.CAM, { tx: v.x, tz: v.z, dist: c.dist, pitch: c.pitch, yaw: G.rotation.y + c.yaw }); }, [c, hr]); await p.waitForTimeout(+(process.env.WAIT || 2600)); await p.screenshot({ path: `${out}/r-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 30, pitch: .2, yaw: .05, lz: 0 });
    await cam('q', { dist: 34, pitch: .38, yaw: .75, lz: 0 });
    await cam('top', { dist: 52, pitch: 1.35, yaw: 0, lz: 0 });
    await cam('yard', { dist: 13, pitch: .14, yaw: -.55, lz: 4, lx: 3 });
    await cam('roof', { dist: 12, pitch: .3, yaw: .6, lz: -1, lx: 4 });
    await cam('gate', { dist: 14, pitch: .1, yaw: .25, lz: 11, lx: -1 });
    await cam('wide', { dist: 100, pitch: .45, yaw: .5, lz: 0 });
    await cam('night', { dist: 28, pitch: .2, yaw: .35, lz: 1 }, 20.5);
  }
  if (only.includes('in')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('realty'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/r-${tag}-in.png` });
    await p.click('[data-lot="5"]'); await p.waitForTimeout(300); await p.click('.pickBtn'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/r-${tag}-in-lot.png` });
    await p.evaluate(() => { const g = window.G2; g.OFC.st.reg = { name: '이재헌' }; g.OFC.st.notes = [{}]; g.STN.st.stamps = { eochon: 1 }; g.HOME.st.since = Date.now() - 5 * 864e5; });
    await p.click('.idx [data-tab="ads"]'); await p.click('.idx [data-tab="grow"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/r-${tag}-in-grow.png` });
        await p.click('.sign').catch(() => console.log('sign disabled')); await p.waitForTimeout(1200); await p.screenshot({ path: `${out}/r-${tag}-in-contract.png` });
    await p.click('.idx [data-tab="ads"]'); await p.click('[data-ad="2"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/r-${tag}-in-ads.png` });
    const view = async (nm, c) => { await p.evaluate((c) => { const I = window.G2.BLD.inside; I.target.set(c.tx, .7, c.tz); Object.assign(I.view, { tDist: c.dist, tPitch: c.pitch, tYaw: c.yaw }); }, c); await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/r-${tag}-in-${nm}.png` }); };
    await view('desk', { tx: -2.9, tz: -1.4, dist: 5.5, pitch: .5, yaw: -.3 });
    await view('guest', { tx: 2.2, tz: 0, dist: 6, pitch: .55, yaw: .5 });
    await view('shelf', { tx: 3.6, tz: -1.2, dist: 5, pitch: .35, yaw: -.55 });
    await view('back', { tx: 0, tz: -2.2, dist: 7, pitch: .3, yaw: 0 });
    await p.evaluate(() => window.G2.setHour(21)); await view('night', { tx: -.4, tz: .1, dist: 12.5, pitch: .82, yaw: -.25 });
  }
  console.log(errs.length ? errs.slice(0, 15).join('\n') : 'no errors'); await b.close();
})();
