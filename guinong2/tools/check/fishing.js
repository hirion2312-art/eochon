// 낚시 상점 점검 + 제작 과정 자료(같은 카메라로 Tripo 모델 넣기 전 · 후): 바깥 → 안 → 전용 UI
// node fishing.js <폴더>   (ONLY=out | in | ui, TAG=before | after, 휴대폰은 VW=390 VH=844)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.env.ONLY || 'out,in,ui', tag = process.env.TAG || 'd';
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  await p.evaluate(() => { try { localStorage.removeItem('g2.fish.v1'); } catch (e) {} });
  // 바깥: lx/lz는 가게 앞(+z = 큰길 쪽) 기준
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2, F = g.FISH.frame.G; g.setHour(hr); g.CAM.anim = null; const v = F.localToWorld(new F.position.constructor(c.lx || 0, 0, c.lz || 0)); const a = F.getWorldQuaternion(new F.quaternion.constructor()); const yawF = 2 * Math.atan2(a.y, a.w); Object.assign(g.CAM, { tx: v.x, tz: v.z, dist: c.dist, pitch: c.pitch, yaw: yawF + c.yaw }); }, [c, hr]); await p.waitForTimeout(+(process.env.WAIT || 3000)); await p.screenshot({ path: `${out}/f-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 28, pitch: .2, yaw: .05, lz: 0 });
    await cam('q', { dist: 32, pitch: .4, yaw: .7, lz: 0 });
    await cam('top', { dist: 50, pitch: 1.35, yaw: 0, lz: 1 });
    await cam('deck', { dist: 7, pitch: .25, yaw: -.4, lz: 2.3, lx: -2.5 });       // 낚싯대 거치대
    await cam('bait', { dist: 5.5, pitch: .3, yaw: .5, lz: 2.4, lx: 3.4 });       // 미끼 통
    await cam('boat', { dist: 7, pitch: .3, yaw: -.6, lz: 5, lx: -5.6 });         // 나무 배
    await cam('buoys', { dist: 6, pitch: .25, yaw: 1.0, lz: -3.6, lx: 6 });       // 부표 무더기
    await cam('sign', { dist: 12, pitch: .15, yaw: .2, lz: 1, lx: 0 });           // 간판 · 바람개비
    await cam('night', { dist: 26, pitch: .2, yaw: .35, lz: 1 }, 20.5);
  }
  if (only.includes('in') || only.includes('ui')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('fishing'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/f-${tag}-in.png` });
    const view = async (nm, c) => { await p.evaluate((c) => { const I = window.G2.BLD.inside; I.target.set(c.tx, .8, c.tz); Object.assign(I.view, { tDist: c.dist, tPitch: c.pitch, tYaw: c.yaw }); }, c); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/f-${tag}-in-${nm}.png` }); console.log('shot in', nm); };
    if (only.includes('in')) {
      await view('counter', { tx: -2.3, tz: 1.4, dist: 3.6, pitch: .45, yaw: .1 });     // 태클박스 · 사장님
      await view('trophy', { tx: 2.6, tz: -2.6, dist: 4, pitch: .2, yaw: .05 });        // 박제 물고기
      await view('baitin', { tx: 4.2, tz: 1.5, dist: 4, pitch: .35, yaw: .7 });         // 미끼 냉장고
      await view('tank', { tx: 4.2, tz: -1.4, dist: 4.5, pitch: .3, yaw: .6 });         // 수족관
      await view('lures', { tx: -4.4, tz: -.6, dist: 4.5, pitch: .2, yaw: -.8 });       // 루어 벽
      await p.evaluate(() => window.G2.setHour(21)); await view('night', { tx: -.3, tz: .2, dist: 11.5, pitch: .8, yaw: -.2 }); await p.evaluate(() => window.G2.setHour(11));
      await view('home', { tx: -.3, tz: .2, dist: 11.5, pitch: .8, yaw: -.2 });
    }
    if (only.includes('ui')) {
      await p.screenshot({ path: `${out}/f-${tag}-ui-tide.png` });
      await p.click('.tabs [data-tab="dex"]'); await p.click('[data-fish="bream"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/f-${tag}-ui-dex.png` });
      await p.click('.tabs [data-tab="gear"]'); await p.click('[data-gear="lure"]'); await p.click('.rent'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/f-${tag}-ui-gear.png` });
    }
  }
  console.log(errs.filter((e) => !/GL Driver|404|모델을 못/.test(e)).slice(0, 15).join(' | ') || 'no errors'); await b.close();
})();
