// 지도 좌표로 카메라를 옮겨 찍어요: node tour.js 폴더 '{"이름":[mx,my,dist,pitch,yawDeg]}'
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } });
  await p.goto('http://localhost:8790/index.html'); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  for (const [nm, [mx, my, dist, pitch, yaw, hr]] of Object.entries(JSON.parse(process.argv[3]))) {
    await p.evaluate(([mx, my, dist, pitch, yaw, hr]) => { const g = window.G2; g.setHour(hr || 11); g.CAM.anim = null; Object.assign(g.CAM, { tx: (mx - 500) * 1.5, tz: (my - 350) * 1.5, dist, pitch, yaw: yaw * Math.PI / 180 }); }, [mx, my, dist, pitch, yaw, hr]);
    await p.waitForTimeout(2600); await p.screenshot({ path: `${process.argv[2]}/t-${nm}.png` }); }
  await b.close(); })();
