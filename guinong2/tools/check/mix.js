const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  const combos = [
    [{ kind: 'puppy', over: { ears: 'mouse', ear: null, tail: 'curl', tailCol: null, spots: true, eyePatch: true, mark: '#8a6a4e', body: '#f3d1dc' } }, [0, 2.8]],
    [{ kind: 'bunny', over: { ears: 'lop', eyes: 'oval', backStripes: true, mark: '#8a6a4e', body: '#fcefcf' } }, [0, 3.14]],
    [{ kind: 'fox', over: { head: 'mochi', eyes: 'big' } }, [0, .8]],
    [{ kind: 'puppy', over: { head: 'round', ears: 'pointy', ear: null, tail: 'puff', tailCol: null, brows: 'short', lips: 'smile', bow: true, bowCol: '#f3a6b8' } }, [0, .8]],
  ];
  const files = [];
  for (const [slot, yaws] of combos) for (const yaw of yaws) {
    await p.evaluate(([slot, yaw]) => { const s = window.G2S; s.load(0, slot); s.ring.visible = false; s.shadows.forEach(m => m.visible = false); s.critters.forEach((c, k) => { c.root.visible = k === 0; c.root.position.set(0, 0, 0); c.root.rotation.y = yaw; c.params.noBlink = true; });
      const h = s.critters[0].height; s.setCam({ pos: [0, h * .55, h * 4.6], look: [0, h * .45, 0] }); }, [slot, yaw]);
    await p.waitForTimeout(450); const fn = `${out}/mx-${files.length}.png`; await p.screenshot({ path: fn }); files.push(fn);
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
  require('child_process').execSync(`python3 -c "
from PIL import Image
fs='${files.join(',')}'.split(',')
o=Image.new('RGB',(4*300,2*300),'white')
for k,f in enumerate(fs): o.paste(Image.open(f).convert('RGB').crop((150,150,750,750)).resize((300,300)),((k//2)*300,(k%2)*300))
o.save('${out}/sheet-mix.png')"`);
})();
