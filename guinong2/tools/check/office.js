// 동사무소 점검: 바깥(정면 · 비스듬히 · 위 · 마당 · 밤) → 민원실(낮 · 번호표 · 전입 신고 · 주민 카드 · 방송 · 게시판 · 밤 · 직원 쪽)
// node office.js <폴더>   (ONLY=out | in, 휴대폰은 VW=390 VH=844 TAG=m)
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
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2, G = g.OFC.frame.G; g.setHour(hr); g.CAM.anim = null; const v = G.localToWorld(new G.position.constructor(c.lx || 0, 0, c.lz || 0)); Object.assign(g.CAM, { tx: v.x, tz: v.z, dist: c.dist, pitch: c.pitch, yaw: G.rotation.y + c.yaw }); }, [c, hr]); await p.waitForTimeout(+(process.env.WAIT || 2600)); await p.screenshot({ path: `${out}/o-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 34, pitch: .2, yaw: .05, lz: 2 });
    await cam('q', { dist: 38, pitch: .36, yaw: .75, lz: 0 });
    await cam('top', { dist: 60, pitch: 1.35, yaw: 0, lz: 2 });
    await cam('yard', { dist: 15, pitch: .16, yaw: -.5, lz: 6, lx: 2 });
    await cam('gate', { dist: 16, pitch: .1, yaw: .3, lz: 12, lx: -4 });
    await cam('wide', { dist: 110, pitch: .45, yaw: .5, lz: 0 });
    await cam('night', { dist: 32, pitch: .22, yaw: .35, lz: 2 }, 20.5);
  }
  if (only.includes('in')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('office'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/o-${tag}-in.png` });
    await p.click('.pull'); await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/o-${tag}-in-ticket.png` });
    await p.fill('input[name="nm"]', '이재헌'); await p.click('[data-kind="squirrel"]'); await p.click('[data-from="3"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/o-${tag}-in-form.png` });
    await p.click('.stamp'); await p.waitForTimeout(2000); await p.screenshot({ path: `${out}/o-${tag}-in-card.png` });
    await p.click('.wins [data-tab="cast"]'); await p.click('.onair'); await p.waitForTimeout(6500); await p.screenshot({ path: `${out}/o-${tag}-in-cast.png` });
    await p.click('.wins [data-tab="board"]'); await p.fill('.write textarea', '감 따러 가실 분! 판자집 앞에서 모여요.'); await p.click('[data-col="g"]'); await p.click('.pinIt'); await p.waitForTimeout(600); await p.screenshot({ path: `${out}/o-${tag}-in-board.png` });
    await p.evaluate(() => { const I = window.G2.BLD.inside; I.view.tYaw = .2; I.view.tPitch = .3; I.view.tDist = 8; I.target.set(-5.2, 1.3, 3.0); }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}/o-${tag}-in-cork.png` });
    await p.evaluate(() => { const I = window.G2.BLD.inside; I.view.tYaw = .1; I.view.tPitch = .42; I.view.tDist = 10; I.target.set(1, 1.1, -1.5); }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}/o-${tag}-in-staff.png` });
    await p.evaluate(() => { window.G2.setHour(20); const I = window.G2.BLD.inside; I.view.tYaw = .7; I.view.tPitch = .7; I.view.tDist = 15; I.target.set(0, .9, 0); }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}/o-${tag}-in-night.png` });
    await p.evaluate(() => { const I = window.G2.BLD.inside; I.view.tYaw = 0; I.view.tPitch = 1.28; I.view.tDist = 18; }); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}/o-${tag}-in-top.png` });
    await p.click('#inExit'); await p.waitForTimeout(1500);
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
