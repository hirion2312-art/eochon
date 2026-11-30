// 그림과 나란히 비교: 캐릭터 하나씩 정면에서 찍고, 그림 조각과 붙여요
const { chromium } = require('playwright');
const { execSync } = require('child_process');
const REF = process.env.REF || require('path').join(__dirname, '../../ref/crops');   // 그림 조각 (다람쥐 · 강아지)
(async () => {
  const out = process.argv[2], tag = process.argv[3] || 'front';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = [];
  p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/studio.html'); await p.waitForFunction(() => window.G2S, null, { timeout: 120000 });
  await p.addStyleTag({ content: '#panel,#card,#viewBar,#ref{display:none!important} #studio{grid-template-columns:1fr!important}' });
  await p.waitForTimeout(400);
  const yaw = +(process.env.YAW || 0);
  for (const [i, nm] of [[0, 'sq'], [1, 'pp']]) {
    await p.evaluate(([i, yaw]) => { const s = window.G2S; s.ring.visible = false; s.shadows.forEach(m => m.visible = false); s.critters.forEach((c, k) => { c.root.visible = k === i; c.root.position.set(0, 0, 0); c.root.rotation.y = yaw; c.params.noBlink = true; });
      const h = s.critters[i].height; s.setCam({ pos: [0, h * .5, h * 6.6], look: [0, h * .47, 0] }); }, [i, yaw]);
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/m-${nm}.png`, clip: { x: 390, y: 150, width: 500, height: 500 } });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
  execSync(`python3 -c "
from PIL import Image
rows=[]
for n in ['sq','pp']:
    a=Image.open('${REF}/ref-'+n+'.png').convert('RGB'); m=Image.open('${out}/m-'+n+'.png').convert('RGB')
    a.thumbnail((420,420)); m=m.resize((420,420))
    row=Image.new('RGB',(860,430),'white'); row.paste(a,(0,0)); row.paste(m,(440,0)); rows.append(row)
o=Image.new('RGB',(860,860),'white')
for k,r in enumerate(rows): o.paste(r,(0,k*430))
o.save('${out}/compare-${tag}.png')"`);
})();
