const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tag = process.argv[3];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  await p.waitForTimeout(500);
  for (const [i, nm] of [[0, 'sq'], [1, 'pp']]) for (const [yaw, vn] of [[0, 'f'], [.75, 'q'], [Math.PI, 'b']]) {
    await p.evaluate(([i, yaw]) => { const s = window.G2S; s.ring.visible = false; s.shadows.forEach(m => m.visible = false); s.critters.forEach((c, k) => { c.root.visible = k === i; c.root.position.set(0, 0, 0); c.root.rotation.y = yaw; c.params.noBlink = true; });
      const h = s.critters[i].height; s.setCam({ pos: [0, h * .58, h * 5.2], look: [0, h * .46, 0] }); }, [i, yaw]);
    await p.waitForTimeout(500); await p.screenshot({ path: `${out}/c-${tag}-${nm}-${vn}.png` });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
  require('child_process').execSync(`python3 -c "
from PIL import Image
o=Image.new('RGB',(1350,900),'white')
for r,n in enumerate(['sq','pp']):
  for c,v in enumerate(['f','q','b']):
    im=Image.open('${out}/c-${tag}-'+n+'-'+v+'.png').convert('RGB').crop((100,100,800,800)).resize((450,450)); o.paste(im,(c*450,r*450))
o.save('${out}/grid-${tag}.png')"`);
})();
