const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  await p.evaluate(() => { const s = window.G2S; s.select(0); s.set({ mouth: .16, plump: .75, bodyH: .8, legK: 1.8, armK: 1.5 }); s.select(1); s.set({ mouth: 0, plump: .45, bodyH: .45, legK: .5, armK: .6, ears: 'long', tail: 'puff', bow: true, blush: true }); });
  await p.waitForTimeout(1500); await p.screenshot({ path: out + '/extremes.png' });
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
