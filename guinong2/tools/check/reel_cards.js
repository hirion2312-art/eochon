// 릴스용 세로 카드(1080×1920) 만들기: 소품마다 「프롬프트 → Tripo 모델 → 게임 전 · 후」 한 장
// node reel_cards.js <making 폴더>   (예: guinong2/making/mart)  · README.md 표에서 소품 · 프롬프트를 읽어요
// 결과: <폴더>/reel/card-<이름>.png, <폴더>/reel/cover.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2]), out = path.join(dir, 'reel'); fs.mkdirSync(out, { recursive: true });
const md = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
const rows = md.split('\n').filter((l) => /^\| `[a-z-]+` /.test(l)).map((l) => { const c = l.split('|').map((s) => s.trim()); const [, id, label] = c[1].match(/`([^`]+)`\s*(.*)/); return { id, label, place: c[2], prompt: c[3], time: c[4] }; });
const SHOT = JSON.parse(fs.readFileSync(path.join(dir, 'shots.json'), 'utf8'));   // { "mart-cart": "freezer", ... } 소품 → 전후 사진 이름
const uri = (f) => fs.existsSync(f) ? 'data:image/' + (f.endsWith('.webp') ? 'webp' : 'png') + ';base64,' + fs.readFileSync(f).toString('base64') : '';
const css = `*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:#f6f1e4;font-family:'Gowun Dodum','Malgun Gothic',sans-serif;color:#2b2a22;overflow:hidden}
.top{padding:70px 70px 30px}.tag{display:inline-block;padding:10px 24px;border-radius:99px;background:#2b2a22;color:#fff8e6;font-size:30px;letter-spacing:.04em}.tag b{color:#7fe0b0}
h1{font-size:84px;margin:26px 0 8px;line-height:1.1}h1 small{display:block;font-size:34px;color:#6d6656;margin-top:12px;font-weight:400}
.prompt{margin:26px 70px 0;padding:30px 34px;border-radius:26px;background:#1f2421;color:#d9f2e3;font:30px/1.45 'Consolas','D2Coding',monospace;box-shadow:0 20px 40px -24px rgba(0,0,0,.6)}.prompt i{display:block;font-style:normal;color:#7fe0b0;font-size:24px;margin-bottom:10px;font-family:'Gowun Dodum',sans-serif}
.prompt .cur{display:inline-block;width:16px;height:32px;background:#7fe0b0;vertical-align:-5px}
.model{position:relative;margin:30px auto 0;width:520px;height:520px;border-radius:36px;background:radial-gradient(circle at 50% 40%,#fff,#ece6d6);display:grid;place-items:center;box-shadow:0 24px 50px -30px rgba(60,40,10,.6)}
.model img{position:absolute;inset:56px 40px 56px;width:calc(100% - 80px);height:calc(100% - 112px);object-fit:contain}.model span{position:absolute;left:24px;top:20px;font-size:26px;color:#8a7e68}.model em{position:absolute;right:24px;bottom:20px;font-style:normal;font-size:26px;color:#3f8a5c}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:40px 70px 0}.pair figure{position:relative;border-radius:22px;overflow:hidden;height:560px;background:#ddd}.pair img{width:100%;height:100%;object-fit:cover;object-position:50% 45%;transform:none}
.pair figcaption{position:absolute;left:14px;top:14px;padding:6px 16px;border-radius:99px;font-size:26px;background:rgba(43,42,34,.85);color:#fff}.pair .after figcaption{background:#3f8a5c}
.foot{position:absolute;left:70px;right:70px;bottom:64px;display:flex;justify-content:space-between;font-size:28px;color:#8a7e68}`;
const card = (r) => `<html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="top"><span class="tag">귀농생활2 × <b>Tripo</b> · Text to 3D</span><h1>${r.label}<small>${r.place}</small></h1></div>
<div class="prompt"><i>Tripo에 쓴 글 (프롬프트)</i>${r.prompt}<span class="cur"></span></div>
<div class="model">${uri(path.join(dir, 'tripo-' + r.id + '.webp')) ? `<img src="${uri(path.join(dir, 'tripo-' + r.id + '.webp'))}">` : ''}<span>Tripo가 만든 3D 모델</span><em>${r.time}</em></div>
<div class="pair"><figure><img src="${uri(path.join(dir, 'before', 'm-before-' + SHOT[r.id] + '.png'))}"><figcaption>넣기 전</figcaption></figure><figure class="after"><img src="${uri(path.join(dir, 'after', 'm-after-' + SHOT[r.id] + '.png'))}"><figcaption>Tripo 모델</figcaption></figure></div>
<div class="foot"><span>징검다리 군도 · 섬마을마트</span><span>${r.id}.glb</span></div></body></html>`;
const cover = () => `<html><head><meta charset="utf-8"><style>${css}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin:30px 70px}.grid div{position:relative;height:320px;border-radius:28px;background:radial-gradient(circle at 50% 40%,#fff,#ece6d6);display:grid;place-items:center}.grid img{position:absolute;inset:18px;width:calc(100% - 36px);height:calc(100% - 36px);object-fit:contain}</style></head><body>
<div class="top"><span class="tag">귀농생활2 × <b>Tripo</b></span><h1>글 한 줄로<br>마트 소품 ${rows.length}개<small>Tripo Text to 3D로 만들어 섬에 놓았어요</small></h1></div>
<div class="grid">${rows.slice(0, 8).map((r) => `<div><img src="${uri(path.join(dir, 'tripo-' + r.id + '.webp'))}"></div>`).join('')}</div></body></html>`;
(async () => {
  const b = await chromium.launch({ channel: process.env.CH || undefined }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const r of rows) { await p.setContent(card(r)); await p.waitForTimeout(150); await p.screenshot({ path: path.join(out, `card-${r.id}.png`) }); console.log('card', r.id); }
  await p.setContent(cover()); await p.waitForTimeout(150); await p.screenshot({ path: path.join(out, 'cover.png') }); console.log('cover');
  await b.close();
})();
