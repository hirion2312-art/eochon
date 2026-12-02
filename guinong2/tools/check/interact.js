// 건물 안 체험 점검(수첩 없는 건물): 고르기 → 흰 테두리 · 옆 정보 상자 → 단추 → 1인칭 종이(손글씨 · 동그라미 · 서명 · 도장 · 내기)
// node interact.js <폴더>   (ONLY=office | mart, 휴대폰은 VW=390 VH=844 TAG=m)
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], tag = process.env.TAG || 'd', only = process.env.ONLY;
  const b = await chromium.launch({ channel: process.env.CH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 800) } }); const errs = [];
  p.on('pageerror', (e) => errs.push('PE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8790/index.html', { timeout: 120000 }); await p.waitForFunction(() => window.G2, null, { timeout: 300000 });
  await p.evaluate(() => { for (const k of ['g2.office.v1', 'g2.mart.v1', 'g2.home.v1', 'g2.station.v1', 'g2.realty.v1', 'g2.fish.v1']) try { localStorage.removeItem(k); } catch (e) {} });
  const shot = (nm) => p.screenshot({ path: `${out}/ix-${tag}-${nm}.png` });
  const pick = (label) => p.evaluate((label) => { const I = window.G2.BLD.inside, o = I.pickables.find((x) => x.userData.label === label || x.userData.id === label); window.G2.ixSelect(I, o); return !!o; }, label);
  const act = async (i = 0) => { await p.click(`#itemCard [data-act="${i}"]`, { force: true }); };
  const enter = async (id) => { await p.evaluate((id) => { window.G2.setHour(11); window.G2.enter(id); }, id); await p.waitForFunction(() => window.G2.BLD.inside, null, { timeout: 60000 }); await p.waitForTimeout(2600); };
  const leave = async () => { await p.evaluate(() => window.G2.exit()); await p.waitForFunction(() => !window.G2.BLD.inside, null, { timeout: 20000 }); await p.waitForTimeout(700); };
  const sign = async () => { const c = await p.locator('#paper canvas').boundingBox(); await p.mouse.move(c.x + 20, c.y + 30); await p.mouse.down(); for (let i = 0; i < 12; i++) await p.mouse.move(c.x + 20 + i * 12, c.y + 22 + Math.sin(i) * 12); await p.mouse.up(); };
  const stampAt = async (sel) => { await p.click('#paper .pStamp'); const r = await p.locator(sel).boundingBox(); await p.mouse.click(r.x + r.width * .8, r.y + r.height * .5); };
  const R = {};
  if (!only || only === 'office') {
    await enter('office'); R.officePanel = await p.evaluate(() => document.getElementById('inUI').hidden); await shot('office-in');
    await pick('번호표 기계'); await p.waitForTimeout(900); await shot('office-ticket'); await act(0); await p.waitForTimeout(1500);
    R.ticket = await p.evaluate(() => window.G2.OFC.st.ticket);
    await pick('1번 창구 · 고양이 주무관'); await p.waitForTimeout(600); await shot('office-clerk'); await act(0); await p.waitForTimeout(1800); await shot('office-form-empty');
    await p.fill('#paper input.hand', '이재헌'); await p.click('#paper .circles >> nth=0 >> .opt >> nth=1'); await p.click('#paper .circles >> nth=1 >> .opt >> nth=1');
    await sign(); await stampAt('#paper .signPad'); await p.waitForTimeout(600); await shot('office-form-done');
    await p.click('#paper .pBot button'); await p.waitForTimeout(2600); await shot('office-card');
    R.reg = await p.evaluate(() => window.G2.OFC.st.reg); await p.click('#paper .pBot button'); await p.waitForTimeout(900);
    await pick('이웃 게시판'); await act(1); await p.waitForTimeout(1800); await p.fill('#paper textarea.hand', '감 따러 가실 분! 판자집 앞에서 모여요.'); await p.click('#paper [data-col="g"]'); await shot('office-note');
    await p.click('#paper .pBot button'); await p.waitForTimeout(1500); R.notes = await p.evaluate(() => window.G2.OFC.st.notes.length);
    await pick('이웃 게시판'); await act(0); await p.waitForTimeout(1800); await shot('office-board'); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    await pick('마을 방송 책상'); await act(0); await p.waitForTimeout(1800); await p.click('#paper .pBot button'); await p.waitForTimeout(5000); await shot('office-cast'); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    await leave();
  }
  if (!only || only === 'mart') {
    await enter('mart'); R.martPanel = await p.evaluate(() => document.getElementById('inUI').hidden);
    await pick('egg'); await p.waitForTimeout(1500); await shot('mart-egg'); await act(0); await p.waitForTimeout(400); await pick('ramen'); await p.waitForTimeout(800); await act(0); await act(0); await p.waitForTimeout(500); await shot('mart-ramen');
    R.cart = await p.evaluate(() => window.G2.MART.st.cart);
    await pick('계산대'); await p.waitForTimeout(700); await shot('mart-counter'); await act(0); await p.waitForTimeout(2200); await shot('mart-receipt');
    await stampAt('#paper .stampCard'); await p.waitForTimeout(700); await shot('mart-stamped'); await p.click('#paper .pBot button'); await p.waitForTimeout(900);
    R.mart = await p.evaluate(() => ({ stamps: window.G2.MART.st.stamps, bag: window.G2.MART.st.bag }));
    await pick('씨앗 달력'); await act(0); await p.waitForTimeout(1800); await shot('mart-cal'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    await leave();
  }
  if (!only || only === 'home') {
    await enter('home'); R.homePanel = await p.evaluate(() => document.getElementById('inUI').hidden); await shot('home-in');
    await pick('벽 · 벽지'); await p.waitForTimeout(800); await shot('home-wall'); await act(1); await p.waitForTimeout(500); R.wall = await p.evaluate(() => window.G2.HOME.st.wall);
    await pick('집 공책'); await act(0); await p.waitForTimeout(1800); await p.fill('#paper textarea.hand', '오늘 처음으로 공책을 썼다.'); await shot('home-diary'); await p.click('#paper .pBot button'); await p.waitForTimeout(1200);
    R.diary = await p.evaluate(() => (window.G2.HOME.st.diary || []).length); await leave();
  }
  if (!only || only === 'station') {
    await enter('station'); await pick('매표 창구 · 곰 역장님'); await p.waitForTimeout(800); await shot('station-bear'); await act(0); await p.waitForTimeout(1800);
    await p.click('#paper [data-to]:not([data-to="eochon"]) >> nth=0', { force: true }); await p.waitForTimeout(300); await stampAt('#paper .receipt'); await p.waitForTimeout(600); await shot('station-ticket');
    R.tickets = await p.evaluate(() => window.G2.STN.st.tickets); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    await pick('매표 창구 · 곰 역장님'); await act(1); await p.waitForTimeout(1800); await stampAt('#paper .sheet'); await p.waitForTimeout(900); await shot('station-stamp'); R.stamp = await p.evaluate(() => window.G2.STN.st.stamps.eochon || null);
    await p.keyboard.press('Escape'); await p.waitForTimeout(600); await leave();
  }
  if (!only || only === 'realty') {
    await enter('realty'); await pick('지적도'); await p.waitForTimeout(800); await shot('realty-map0'); await act(0); await p.waitForTimeout(1800);
    await p.click('#paper [data-lot="5"]', { force: true }); await p.waitForTimeout(300); await p.click('#paper [data-pin]', { force: true }); await p.waitForTimeout(300); await shot('realty-map'); R.picks = await p.evaluate(() => window.G2.RLT.st.picks);
    await p.keyboard.press('Escape'); await p.waitForTimeout(700); await pick('토선생'); await act(0); await p.waitForTimeout(1800); await shot('realty-contract'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
    await pick('토선생'); await act(1); await p.waitForTimeout(1800); await p.click('#paper [data-ad="2"]', { force: true }); await p.waitForTimeout(300); await shot('realty-ads'); await p.keyboard.press('Escape'); await p.waitForTimeout(600); await leave();
  }
  if (!only || only === 'fishing') {
    await enter('fishing'); await pick('여우 사장님'); await p.waitForTimeout(800); await shot('fish-boss'); await act(0); await p.waitForTimeout(1800); await shot('fish-tide'); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
    await pick('여우 사장님'); await act(1); await p.waitForTimeout(1800); await p.click('#paper .circles >> nth=0 >> .opt >> nth=0'); await p.click('#paper .circles >> nth=1 >> .opt >> nth=1'); await sign(); await stampAt('#paper .signPad'); await p.waitForTimeout(500); await shot('fish-rent');
    await p.click('#paper .pBot button'); await p.waitForTimeout(1200); R.rent = await p.evaluate(() => window.G2.FISH.st.rent);
    await pick('계산대 · 어종 도감'); await act(0); await p.waitForTimeout(1800); await p.click('#paper [data-fish="bream"]', { force: true }); await shot('fish-dex'); await p.keyboard.press('Escape'); await p.waitForTimeout(600); await leave();
  }
  console.log(JSON.stringify(R)); console.log(errs.filter((e) => !/404|GL Driver/.test(e)).slice(0, 10).join('\n') || 'no errors'); await b.close();
})();
