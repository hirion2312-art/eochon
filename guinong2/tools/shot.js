// 귀농생활2 화면 점검: dist/를 http로 띄운 뒤 섬마다 · 위에서 · 정면에서 · 들어오는 길 장면을 찍어요.
// 사용법: python3 guinong2/tools/build.py --local <three 폴더>
//         (cd guinong2/dist && python3 -m http.server 8790 &)
//         node guinong2/tools/shot.js <출력 폴더> [시각(기본 10.5)]
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.', hour = +(process.argv[3] || 10.5);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const t0 = Date.now();
  await p.goto('http://localhost:' + (process.env.PORT || 8790) + '/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  console.log('loaded in', ((Date.now() - t0) / 1000).toFixed(1), 's', await p.evaluate(() => JSON.stringify(window.G2 ? window.G2.NAT : document.getElementById('loadMsg').textContent)));
  if (!(await p.evaluate(() => !!window.G2))) { console.log(errs.join('\n')); await b.close(); return; }
  await p.evaluate((h) => window.G2.setHour(h), hour);
  const shots = (process.env.SHOTS || 'all,main,port,farm,sand,station,home').split(',');
  for (const id of shots) {
    await p.evaluate((id) => { const g = window.G2, q = g.PRESETS.find(x => x.id === id); g.goTo(q, .01); }, id);
    await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/g2-${id}.png` }); console.log('shot', id);
  }
  if (process.env.EXTRA !== '0') {
    for (const [nm, cam] of [['top-main', { tx: -45, tz: -105, dist: 420, pitch: 1.45, yaw: 0 }], ['front-shops', { tx: -45, tz: -60, dist: 70, pitch: .18, yaw: .1 }], ['front-port', { tx: -150, tz: 230, dist: 120, pitch: .22, yaw: -.3 }]]) {
      await p.evaluate((c) => { const g = window.G2; g.CAM.anim = null; Object.assign(g.CAM, c); }, cam);
      await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/g2-${nm}.png` }); console.log('shot', nm);
    }
    await p.evaluate(() => window.G2.startDrive()); await p.waitForTimeout(9000); await p.screenshot({ path: `${out}/g2-drive.png` }); console.log('shot drive');
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
