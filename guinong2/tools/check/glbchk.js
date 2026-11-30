const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('console', m => console.log(m.type(), m.text()));
  await p.goto('http://localhost:8790/index.html'); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  console.log(await p.evaluate(async () => { const g = window.G2, s = g.HOME.ext.spot; const a = g.placeModel(g.scene(), process.env.MODEL || "zz-test-box", { pos: [s.x + 2, 0, s.z], height: 1.5, ink: true }); await new Promise(r => setTimeout(r, 25000)); const m = a.children[0]; const bb = new (m.position.constructor)(); return JSON.stringify({ loaded: a.children.length, scale: m && +m.scale.x.toFixed(3), outline: m && m.children[0] && m.children[0].children.length, minY: m && +m.position.y.toFixed(3) }); }));
  await b.close();
})();
