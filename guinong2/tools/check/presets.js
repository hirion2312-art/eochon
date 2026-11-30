// 시작 동물 6종 · 표정 9종을 한 장씩: node presets.js out
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], mode = process.argv[3] || 'kinds';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  const items = mode === 'kinds' ? ['puppy', 'squirrel', 'cat', 'bunny', 'bear', 'fox'] : ['basic', 'happy', 'excited', 'shy', 'surprised', 'sleepy', 'sad', 'cry', 'angry'];
  const yaws = mode === 'kinds' ? [0, .8, 2.6] : [0];
  const files = [];
  for (const it of items) for (const yaw of yaws) {
    await p.evaluate(([it, yaw, mode]) => { const s = window.G2S; if (mode === 'kinds') s.load(0, { kind: it, over: {} }); else { s.load(0, { kind: 'puppy', over: {} }); s.select(0); s.setExpr(it); }
      s.ring.visible = false; s.shadows.forEach(m => m.visible = false); s.critters.forEach((c, k) => { c.root.visible = k === 0; c.root.position.set(0, 0, 0); c.root.rotation.y = yaw; c.params.noBlink = true; });
      const h = s.critters[0].height; s.setCam({ pos: [0, h * .55, h * 4.6], look: [0, h * .45, 0] }); }, [it, yaw, mode]);
    await p.waitForTimeout(450); const fn = `${out}/p-${mode}-${it}-${yaw}.png`; await p.screenshot({ path: fn }); files.push(fn);
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
  const cols = mode === 'kinds' ? 6 : 5;
  require('child_process').execSync(`python3 -c "
from PIL import Image
fs='${files.join(',')}'.split(','); n=len(fs); cols=${cols}; ny=${yaws.length}
if '${mode}'=='kinds':
  o=Image.new('RGB',(cols*300,ny*300),'white')
  for k,f in enumerate(fs): o.paste(Image.open(f).convert('RGB').crop((150,150,750,750)).resize((300,300)),((k//ny)*300,(k%ny)*300))
else:
  rows=(n+cols-1)//cols; o=Image.new('RGB',(cols*300,rows*300),'white')
  for k,f in enumerate(fs): o.paste(Image.open(f).convert('RGB').crop((250,120,650,520)).resize((300,300)),((k%cols)*300,(k//cols)*300))
o.save('${out}/sheet-${mode}.png')"`);
})();
