const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [vw, vh, tag] of [[1280, 800, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); const errs = [];
    p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
    await p.evaluate(() => { localStorage.clear(); });
    await p.click('#tabs [data-tab="face"]'); await p.click('#expr button:nth-child(2)'); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${out}/tab-face-${tag}.png` });
    await p.click('#tabs [data-tab="look"]'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/tab-look-${tag}.png` });
    console.log(tag, errs.join('\n') || 'no errors');
  }
  await b.close();
})();
