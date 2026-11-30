// 아래쪽(턱 · 몸 · 다리)을 가까이: node zoom.js out tag  (YAWS env: 쉼표로 각도)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tag = process.argv[3], yaws = (process.env.YAWS || '0,0.75,1.5708,3.1416').split(',').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  await p.waitForTimeout(400); const files = [];
  for (const [i, nm] of [[0, 'sq'], [1, 'pp']]) for (const [k, yaw] of yaws.entries()) {
    await p.evaluate(([i, yaw]) => { const s = window.G2S; s.ring.visible = false; s.shadows.forEach(m => m.visible = false); s.critters.forEach((c, k) => { c.root.visible = k === i; c.root.position.set(0, 0, 0); c.root.rotation.y = yaw; c.params.noBlink = true; });
      const h = s.critters[i].height; s.setCam({ pos: [0, h * .4, h * 2.5], look: [0, h * .3, 0] }); }, [i, yaw]);
    await p.waitForTimeout(400); const fn = `${out}/z-${tag}-${nm}-${k}.png`; await p.screenshot({ path: fn }); files.push(fn);
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
  require('child_process').execSync(`python3 -c "
from PIL import Image
fs='${files.join(',')}'.split(','); n=${yaws.length}
o=Image.new('RGB',(n*400,800),'white')
for k,f in enumerate(fs): o.paste(Image.open(f).convert('RGB').resize((400,400)),((k%n)*400,(k//n)*400))
o.save('${out}/zoom-${tag}.png')"`);
})();
