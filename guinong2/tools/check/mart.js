// 섬마을마트 점검 + 제작 과정 자료(같은 카메라로 Tripo 모델 넣기 전 · 후): 바깥 → 안 → 전용 UI
// node mart.js <폴더>   (ONLY=out | in | ui, TAG=before | after, 휴대폰은 VW=390 VH=844)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], only = process.env.ONLY || 'out,in,ui', tag = process.env.TAG || 'd';
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  await p.evaluate(() => { try { localStorage.removeItem('g2.mart.v1'); } catch (e) {} });
  // 바깥: lx/lz는 가게 앞(+z = 큰길 쪽) 기준
  const cam = async (nm, c, hr = 11) => { await p.evaluate(([c, hr]) => { const g = window.G2, F = g.MART.frame.G; g.setHour(hr); g.CAM.anim = null; const v = F.localToWorld(new F.position.constructor(c.lx || 0, 0, c.lz || 0)); const a = F.getWorldQuaternion(new F.quaternion.constructor()); const yawF = 2 * Math.atan2(a.y, a.w); Object.assign(g.CAM, { tx: v.x, tz: v.z, dist: c.dist, pitch: c.pitch, yaw: yawF + c.yaw }); }, [c, hr]); await p.waitForTimeout(+(process.env.WAIT || 3000)); await p.screenshot({ path: `${out}/m-${tag}-${nm}.png` }); console.log('shot', nm); };
  if (only.includes('out')) {
    await cam('front', { dist: 40, pitch: .22, yaw: .05, lz: 2 });
    await cam('q', { dist: 46, pitch: .42, yaw: .7, lz: 0 });
    await cam('top', { dist: 70, pitch: 1.35, yaw: 0, lz: 2 });
    await cam('stand', { dist: 9, pitch: .2, yaw: -.35, lz: 3.5, lx: -7 });      // 채소 매대 · 포대
    await cam('sacks', { dist: 5.5, pitch: .28, yaw: .15, lz: 2.4, lx: -10.2 });         // 쌀 · 비료 포대
    await cam('freezer', { dist: 7.5, pitch: .3, yaw: .35, lz: 2.4, lx: 8.2 });         // 냉동고 · 카트
    await cam('scooter', { dist: 7, pitch: .25, yaw: .5, lz: 4.5, lx: 15.2 });         // 스쿠터 · 비닐하우스
    await cam('house', { dist: 16, pitch: .3, yaw: 1.3, lz: -6, lx: 17 });        // 비닐하우스
    await cam('night', { dist: 36, pitch: .2, yaw: .3, lz: 2 }, 20.5);
  }
  if (only.includes('in') || only.includes('ui') || only.includes('items')) {
    await p.evaluate(() => { window.G2.setHour(11); window.G2.enter('mart'); }); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/m-${tag}-in.png` });
    const view = async (nm, c) => { await p.evaluate((c) => { const I = window.G2.BLD.inside; I.target.set(c.tx, .8, c.tz); Object.assign(I.view, { tDist: c.dist, tPitch: c.pitch, tYaw: c.yaw }); }, c); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/m-${tag}-in-${nm}.png` }); console.log('shot in', nm); };
    if (only.includes('in')) {
      await view('counter', { tx: -7.0, tz: 2.9, dist: 3.6, pitch: .5, yaw: -.15 });    // 금전등록기 · 사장님
      await view('seedrack', { tx: 8.4, tz: -.6, dist: 5, pitch: .3, yaw: .35 });      // 씨앗 진열대
      await view('produce', { tx: 5.6, tz: 2.4, dist: 5, pitch: .5, yaw: .2 });        // 채소 상자
      await view('basket', { tx: -1.2, tz: 3.6, dist: 3.2, pitch: .55, yaw: -.2 });      // 장바구니 더미
      await view('aisle', { tx: -1.5, tz: 0, dist: 8, pitch: .45, yaw: -.1 });         // 진열대 · 장바구니
      await p.evaluate(() => window.G2.setHour(21)); await view('night', { tx: 1.5, tz: .5, dist: 17, pitch: .78, yaw: -.25 }); await p.evaluate(() => window.G2.setHour(11));
      await view('home', { tx: 1.5, tz: .5, dist: 17, pitch: .78, yaw: -.25 });
    }
    if (only.includes('items')) {   // 물건 진열 · 고르기 (제작 자료: 물건마다 전 · 후)
      await view('items-food', { tx: -1.6, tz: 2.2, dist: 4.4, pitch: .5, yaw: 0 });
      await view('items-home', { tx: -10.5, tz: -1.1, dist: 4.6, pitch: .45, yaw: -1.15 });
      await view('items-seed', { tx: 10.6, tz: -1.8, dist: 4.2, pitch: .45, yaw: 1.15 });
      for (const id of (process.env.SPIN || 'egg,ramen,gloves,bulb,sunflower,pepper').split(',')) {
        await p.evaluate((id) => { const I = window.G2.BLD.inside, g = I.items[id]; window.G2.martSelect(id); I.target.set(g.position.x, .9, g.position.z); Object.assign(I.view, { tDist: 3.2, tPitch: .35, tYaw: g.position.x < -8 ? -1.15 : g.position.x > 8 ? 1.15 : 0 }); }, id);
        await p.waitForTimeout(2200); await p.screenshot({ path: `${out}/m-${tag}-spin-${id}.png` }); console.log('spin', id);
      }
      await p.evaluate(() => window.G2.martSelect(null));
    }
    if (only.includes('ui')) {
      await p.click('[data-inc="tangerine"]'); await p.click('[data-inc="tangerine"]'); await p.click('[data-inc="egg"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/m-${tag}-ui-shop.png` });
      await p.click('[data-cat="seed"]'); await p.click('[data-inc="lettuce"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/m-${tag}-ui-seed.png` });
      await p.click('.tabs [data-tab="cal"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/m-${tag}-ui-cal.png` });
      await p.click('.tabs [data-tab="pay"]'); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/m-${tag}-ui-pay.png` });
      await p.click('.payBtn'); await p.waitForTimeout(2600); await p.screenshot({ path: `${out}/m-${tag}-ui-receipt.png` });
    }
  }
  console.log(errs.filter((e) => !/GL Driver|404|모델을 못/.test(e)).slice(0, 15).join('\n') || 'no errors'); await b.close();
})();
