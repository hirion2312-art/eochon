// 아무 자리나 찍기: node look2.js out tag '[{"tx":..,"tz":..,"dist":..,"pitch":..,"yaw":..,"hr":..}, ...]'
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tag = process.argv[3], cams = JSON.parse(process.argv[4]);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 });
  await p.waitForFunction(() => window.G2 || /문제/.test(document.getElementById('loadMsg')?.textContent || ''), null, { timeout: 300000 });
  if (!(await p.evaluate(() => !!window.G2))) { console.log(await p.evaluate(() => document.getElementById('loadMsg').textContent), errs.join('\n')); await b.close(); return; }
  for (const [k, c] of cams.entries()) {
    await p.evaluate((c) => { const g = window.G2; g.setHour(c.hr ?? 11); g.CAM.anim = null; Object.assign(g.CAM, { tx: c.tx, tz: c.tz, dist: c.dist, pitch: c.pitch, yaw: c.yaw }); }, c);
    await p.waitForTimeout(2300); await p.screenshot({ path: `${out}/${tag}-${k}.png` }); console.log('shot', k);
  }
  if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL));
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
