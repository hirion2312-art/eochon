/* ===================== 건물 ⑥-1 상점가 낚시 상점 =====================
   본섬 상점가 서쪽 끝(터 11). 큰길(들어오는 길)에서 짧은 골목이 들어와 가게 앞마당에서 끝나요. 가게 앞은 동쪽 큰길을 봐요.
   바깥: 바랜 바다색 판벽 가게 · 청록 골함석 박공지붕 · 큰 물고기 간판(「낚시 상점」) · 지붕 위 물고기 바람개비 ·
         처마에 매단 알록달록 부표 · 걸어 말리는 그물 · 툇마루 같은 데크 · 낚싯대 거치대 · 미끼 통 · 칠판 「오늘의 물때」 ·
         마당의 나무 배(받침대 위) · 쌓은 아이스박스 · 장화 · 의자에 앉은 단골 고양이.
   안: 나무 바닥 · 천장에 걸친 그물 · 낚싯대 벽 · 루어 벽 · 유리 진열 계산대(릴) · 미끼 냉장고 · 수족관(물고기가 헤엄쳐요) · 박제 물고기 액자 ·
       태클박스 · 갈매기 모빌 · 여우 사장님(조끼 · 벙거지).
   전용 UI 「낚시 수첩」: 물때표(오늘 한국 시각 · 음력으로 n물 · 하루 물높이 곡선 · 지금 · 입질 좋은 때) · 어종 도감(8종 · 철 · 자리) ·
   도구 빌리기(낚싯대 · 미끼 한 벌 — 실제 낚시는 다음 업데이트). 기록 g2.fish.v1 */
const FISH = { st: { rent: null, seen: [] }, L: 10, D: 7, WH: 3.0, BZ: -2.6, glow: [], lamps: [], frame: null, vane: null, live: null };
try { const s = JSON.parse(localStorage.getItem("g2.fish.v1") || "null"); if (s) FISH.st = { ...FISH.st, ...s }; } catch (e) { /* 처음 값으로 */ }
const fishSave = () => { try { localStorage.setItem("g2.fish.v1", JSON.stringify(FISH.st)); } catch (e) { /* 무시 */ } };

const FISH_DEX = [   // [id, 이름, 색, 몸길이비, 몸높이비, 철(달), 자리, 한 줄]
  ["ureok", "우럭", "#6a6f6a", 1, .42, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "포구섬 방파제 테트라포드 틈", "사계절 손님. 바위 틈을 좋아해요"],
  ["mackerel", "고등어", "#4f8fc0", 1.2, .3, [8, 9, 10, 11], "포구섬 부두 끝", "가을 저녁 떼로 몰려와요"],
  ["horse", "전갱이", "#8fb3c9", 1.1, .32, [6, 7, 8, 9, 10], "선착장 불빛 아래", "밤 불빛에 모여요"],
  ["bream", "감성돔", "#5a6470", 1, .45, [9, 10, 11, 12, 1], "방파제 끝 · 갯바위", "낚시꾼들의 꿈. 조심성이 많아요"],
  ["halfbeak", "학꽁치", "#b9d0d8", 1.5, .18, [11, 12, 1, 2], "모래톱섬 잔교", "부리가 길쭉한 겨울 물고기"],
  ["webfoot", "주꾸미", "#c9876a", .8, .5, [9, 10, 11], "들섬 앞바다 (배낚시)", "가을엔 주꾸미 볶음!"],
  ["goby", "망둥어", "#a89373", .9, .3, [8, 9, 10], "모래톱섬 갯벌 물골", "아무거나 잘 물어요. 첫 물고기로 딱"],
  ["flounder", "도다리", "#9a8a6a", .9, .55, [3, 4, 5], "들섬 앞 모래 바닥", "봄 도다리 쑥국의 그 도다리"],
];
const FISH_GEAR = [["bamboo", "대나무 낚싯대", "가볍고 손맛이 좋아요. 처음이라면 이거", "#c9a06a"], ["cast", "원투 낚싯대", "멀리 던져 바닥 고기를 노려요", "#3f6b8e"], ["lure", "루어 낚싯대", "가짜 미끼로 고등어 · 전갱이", "#c94b3b"]];
const FISH_BAIT = [["worm", "갯지렁이", "거의 모든 물고기가 좋아해요"], ["krill", "크릴", "밑밥 겸 미끼, 감성돔이 좋아해요"], ["spoon", "반짝이 루어", "떼고기에 딱"]];

/* 물때: 한국 시각 날짜 → 음력 날(초승달 기준) · 서해 7물때식 이름 · 만조 시각 · 물높이 */
function fishTide(date = new Date()) {
  const kst = new Date(date.getTime() + 9 * 3600e3), syn = 29.530588, ref = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
  const age = ((date.getTime() / 864e5 - ref) % syn + syn) % syn, lday = Math.floor(age) + 1, d = ((lday - 1) % 15) + 1;
  const name = d === 8 ? "조금" : d === 9 ? "무시" : d >= 10 ? `${d - 9}물` : `${d + 6}물`, spring = Math.abs(Math.cos(Math.PI * 2 * age / syn));
  const amp = .55 + .45 * spring, hw = ((age * .8 + 5.2) % 12.42 + 12.42) % 12.42;   // 만조: 날마다 약 48분씩 늦어져요
  const h = (t) => amp * Math.cos(Math.PI * 2 * (t - hw) / 12.42);
  const hours = kst.getUTCHours() + kst.getUTCMinutes() / 60;
  const highs = [hw, hw + 12.42].filter((t) => t < 24), lows = [hw + 6.21, hw - 6.21, hw + 18.63].filter((t) => t >= 0 && t < 24).sort((a, b) => a - b);
  return { lday, name, amp, spring, hw, h, hours, highs, lows, kst };
}
const hhmm = (t) => `${String(Math.floor(t) % 24).padStart(2, "0")}:${String(Math.round((t % 1) * 60) % 60).padStart(2, "0")}`;
function fishSvg(f, w = 120, h = 60) {   // 물고기 옆모습: 몸길이 · 높이 비로 모양을 바꿔요
  const [, , c, len, ht] = f, L = 80 * len, H = 80 * ht, x0 = (w - L - 18) / 2 + 4, cy = h / 2;
  if (f[0] === "webfoot") return `<svg viewBox="0 0 ${w} ${h}"><ellipse cx="${w / 2 - 14}" cy="${cy - 4}" rx="20" ry="16" fill="${c}" stroke="#2b2a22" stroke-width="2"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${w / 2 - 2} ${cy - 6 + i * 3}q${16 + i * 4} ${-6 + i * 5} ${30 + i * 3} ${2 + i * 2}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join("")}<circle cx="${w / 2 - 22}" cy="${cy - 6}" r="2.5" fill="#2b2a22"/></svg>`;
  return `<svg viewBox="0 0 ${w} ${h}"><path d="M${x0} ${cy}C${x0 + L * .25} ${cy - H / 2} ${x0 + L * .7} ${cy - H / 2} ${x0 + L} ${cy}C${x0 + L * .7} ${cy + H / 2} ${x0 + L * .25} ${cy + H / 2} ${x0} ${cy}Z" fill="${c}" stroke="#2b2a22" stroke-width="2"/>
    <path d="M${x0 + L - 2} ${cy}l16 -${H / 2.4}v${H / 1.2}z" fill="${c}" stroke="#2b2a22" stroke-width="2" stroke-linejoin="round"/>${f[0] === "halfbeak" ? `<path d="M${x0} ${cy + 1}l-12 2" stroke="#2b2a22" stroke-width="2"/>` : ""}
    <path d="M${x0 + L * .3} ${cy - H / 2 + 3}q${L * .15} -8 ${L * .32} 0" fill="${c}" stroke="#2b2a22" stroke-width="1.6"/><circle cx="${x0 + L * .14}" cy="${cy - H * .1}" r="2.6" fill="#2b2a22"/><path d="M${x0 + L * .26} ${cy - H * .28}q-4 ${H * .28} 0 ${H * .56}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/></svg>`;
}

/* ---------- 바깥 ---------- */
function fishingExterior(parent) {
  const pad = PADS.find((p) => p.n === 11); if (!pad) return null;
  const S = FISH, { L, D, WH, BZ } = S;
  const G = new THREE.Group(); G.position.set(pad.cx, pad.h, pad.cz); G.rotation.y = -pad.a; parent.add(G); G.updateMatrixWorld(true); S.frame = { G };
  const M = {
    board: stdMat("#6f9fb2", { map: sidingTex(), roughness: .9 }), trim: stdMat("#f3efe4", { roughness: .7 }), roof: stdMat("#3f8087", { map: tinTex(), roughness: .6, metalness: .25, side: THREE.DoubleSide }),
    wood: stdMat("#a77b52", { map: plankTex(), roughness: .8 }), dark: stdMat("#5a3d2a", { map: plankTex(), roughness: .8 }), base: stdMat("#ffffff", { map: blockTex(), roughness: .95 }),
    iron: stdMat("#3a3f40", { metalness: .5, roughness: .45 }), rope: stdMat("#c9b48a", { roughness: 1 }), net: new THREE.MeshStandardMaterial({ color: col("#4f6f5f"), roughness: 1, transparent: true, opacity: .75, side: THREE.DoubleSide }),
    yellow: stdMat("#f2c94c", { roughness: .5 }), red: stdMat("#d6402f", { roughness: .5 }), white: stdMat("#f7f4ec", { roughness: .6 }), soil: stdMat("#ffffff", { map: yardTex(), roughness: 1 }),
  };
  const add = (geo, mat, x, y, z, p = G, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = G) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const lampMat = () => new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffcf80"), emissiveIntensity: 0, roughness: .4 });
  const bld = grp(0, 0, BZ), FZ = D / 2, FL = .45;
  // 마당 흙 · 자갈
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(22, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3 })); yard.position.set(0, .04, .8); yard.receiveShadow = true; G.add(yard);
  // 기초 · 데크(툇마루) · 계단
  add(uvBox(L + .3, FL, D + .3), M.base, 0, FL / 2, 0, bld);
  add(uvBox(L + .3, .1, 2.2), M.wood, 0, FL + .05, FZ + 1.25, bld); for (const x of [-L / 2, -L / 4, 0, L / 4, L / 2]) add(uvBox(.14, FL, .14), M.dark, x, FL / 2, FZ + 2.25, bld);
  add(uvBox(1.8, .22, .4), M.wood, 0, .11, FZ + 2.55, bld);
  // 벽: 판벽 · 모서리 흰 기둥 · 앞 창 둘 · 가운데 문(유리 반 · 나무 반)
  const walls = grp(0, FL, 0, 0, bld);
  add(uvBox(L, WH, .16), M.board, 0, WH / 2, -FZ, walls); for (const s of [-1, 1]) add(uvBox(.16, WH, D), M.board, s * L / 2, WH / 2, 0, walls);
  for (const [x0, x1] of [[-L / 2, -.8], [.8, L / 2]]) { const w = x1 - x0; add(uvBox(w, WH, .16), M.board, (x0 + x1) / 2, WH / 2, FZ, walls); }
  add(uvBox(1.6, WH - 2.2, .16), M.board, 0, 2.2 + (WH - 2.2) / 2, FZ, walls);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(uvBox(.2, WH + .05, .2), M.trim, sx * L / 2, WH / 2, sz * FZ, walls);
  for (const x of [-3, 3]) { const wu = windowUnit(1.7, 1.2, { cols: 3, rows: 2, frameMat: M.trim }); wu.position.set(x, 1.55, FZ + .02); walls.add(wu); wu.traverse((o) => { if (o.material && o.material === glassMat()) S.glow.push(o); });
    add(uvBox(1.95, .08, .3), M.trim, x, .9, FZ + .1, walls); const box = grp(x, .62, FZ + .26, 0, walls); add(uvBox(1.8, .3, .3), M.wood, 0, 0, 0, box); for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(.09, 8, 6), stdMat(["#e9c46a", "#f2a13a", "#d6402f"][i % 3]), -.75 + i * .25, .2, 0, box, false); }
  { const dr = grp(0, 0, FZ + .02, 0, walls); add(uvBox(1.5, 2.2, .08), M.dark, 0, 1.1, 0, dr); const gl = add(new THREE.PlaneGeometry(1.0, .9), glassMat(), 0, 1.6, .05, dr, false); S.glow.push(gl); add(new THREE.SphereGeometry(.05, 8, 6), M.yellow, .55, 1.05, .07, dr, false);
    const open = textCanvasTex(256, 96, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3f8087"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = "#d6402f"; g.font = "700 48px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("영업 중", w / 2, 66); });
    add(new THREE.PlaneGeometry(.5, .19), new THREE.MeshStandardMaterial({ map: open }), 0, 1.3, .06, dr, false); }
  // 박공지붕: 골함석 두 판 · 박공 삼각 판벽 · 용마루 덮개
  const RH = 1.7, ov = .55, eY = FL + WH;
  for (const s of [-1, 1]) { const g = corrugated(L + 1.0, [eY - .12, s * (FZ + ov)], [eY + RH, 0]); add(g, M.roof, 0, 0, 0, bld); }
  add(uvBox(L + 1.05, .12, .3), M.roof, 0, eY + RH + .02, 0, bld);
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-FZ, 0); sh.lineTo(FZ, 0); sh.lineTo(0, RH); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }); g.rotateY(Math.PI / 2); add(g, M.board, s * L / 2 - .07, eY, 0, bld); }
  // 간판: 큰 물고기 모양 판 + 「낚시 상점」
  { const sg = textCanvasTex(1024, 400, (g, w, h) => { g.fillStyle = "#f2c94c"; g.beginPath(); g.moveTo(60, 200); g.bezierCurveTo(240, 20, 700, 20, 860, 200); g.bezierCurveTo(700, 380, 240, 380, 60, 200); g.fill(); g.beginPath(); g.moveTo(850, 200); g.lineTo(1000, 80); g.lineTo(1000, 320); g.closePath(); g.fill();
      g.strokeStyle = "#2b2a22"; g.lineWidth = 14; g.beginPath(); g.moveTo(60, 200); g.bezierCurveTo(240, 20, 700, 20, 860, 200); g.bezierCurveTo(700, 380, 240, 380, 60, 200); g.stroke(); g.beginPath(); g.moveTo(850, 200); g.lineTo(1000, 80); g.lineTo(1000, 320); g.closePath(); g.stroke();
      g.fillStyle = "#2b2a22"; g.beginPath(); g.arc(180, 170, 22, 0, 7); g.fill(); g.font = "700 130px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("낚시 상점", 500, 212); });
    const m = new THREE.MeshStandardMaterial({ map: sg, transparent: true, alphaTest: .4, roughness: .6, emissive: col("#ffffff"), emissiveMap: sg, emissiveIntensity: 0, side: THREE.DoubleSide }); S.sign = m;
    add(new THREE.PlaneGeometry(4.2, 1.64), m, 0, eY + .75, FZ + ov + .05, bld, false); }
  // 지붕 위 물고기 바람개비
  { const vn = grp(-L / 2 + 1.2, eY + RH + .1, 0, 0, bld); add(new THREE.CylinderGeometry(.02, .02, 1.1, 6), M.iron, 0, .55, 0, vn); const f = new THREE.Shape(); f.moveTo(-.4, 0); f.quadraticCurveTo(-.1, .18, .25, 0); f.lineTo(.42, .14); f.lineTo(.42, -.14); f.lineTo(.25, 0); f.quadraticCurveTo(-.1, -.18, -.4, 0);
    const fish = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: false }), M.iron); fish.position.set(0, 1.12, 0); fish.castShadow = true; const piv = grp(0, 0, 0, 0, vn); piv.add(fish); S.vane = piv;
    for (const [a, c] of [[0, "N"], [Math.PI / 2, "E"]]) add(uvBox(.5, .015, .015), M.iron, 0, .85, 0, vn).rotation.y = a; }
  // 처마 부표 · 그물 · 처마 등
  { const R = mulberry(5), cols = ["#d6402f", "#f2a13a", "#f7f4ec", "#3f8087", "#f2c94c"]; for (let i = 0; i < 9; i++) { const x = -L / 2 + .4 + i * (L - .8) / 8, y = eY - .5 - R() * .5;
      add(new THREE.CylinderGeometry(.006, .006, eY - y, 4), M.rope, x, (eY + y) / 2, FZ + ov - .1, bld, false); const b = add(new THREE.SphereGeometry(.13 + R() * .06, 12, 10), stdMat(cols[i % 5], { roughness: .4 }), x, y, FZ + ov - .1, bld); b.scale.y = 1.15; } }
  { const ng = new THREE.PlaneGeometry(2.6, 1.6, 20, 12), q = ng.attributes.position; for (let k = 0; k < q.count; k++) q.setZ(k, Math.sin(q.getX(k) * 2.2) * .08 + (q.getY(k) < 0 ? -.12 * (-q.getY(k)) : 0)); ng.computeVertexNormals();
    const tx = textCanvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 3; for (let i = -w; i < w * 2; i += 22) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } });
    const nm = M.net.clone(); nm.map = tx; nm.alphaMap = tx; nm.alphaTest = .3; const n = add(ng, nm, L / 2 + .12, 1.4 + FL, .3, bld, false); n.rotation.y = Math.PI / 2; }
  { const lt = add(new THREE.CylinderGeometry(.12, .16, .26, 10), lampMat(), 1.1, eY - .35, FZ + ov - .2, bld, false); S.glow.push(lt); const pl = new THREE.PointLight(0xffc77a, 0, 9, 1.5); pl.position.set(1.1, eY - .7, FZ + 1.4); bld.add(pl); S.lamps.push(pl); }
  // 데크 위: 낚싯대 거치대(Tripo) · 미끼 통(Tripo) · 칠판 「오늘의 물때」 · 장화 · 의자와 단골 고양이
  placeModel(bld, "fish-rodrack", { pos: [-3.6, FL + .1, FZ + 1.5], rotY: 0, height: 1.9, fallback: (g) => { for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.012, .02, 1.9, 5), M.dark); r.position.set(-.5 + i * .2, .95, 0); r.rotation.z = (i - 2.5) * .03; g.add(r); } } });
  placeModel(bld, "fish-bait", { pos: [3.7, FL + .1, FZ + 1.6], rotY: -.3, height: .7, fallback: (g) => { const m = new THREE.Mesh(softBox(.8, .6, .5, .06), M.white); m.position.y = .3; g.add(m); } });
  { const T = fishTide(), ch = textCanvasTex(320, 400, (g, w, h) => { g.fillStyle = "#2f3e33"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a77b52"; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.fillStyle = "#f3eedc"; g.textAlign = "center";
      g.font = "700 38px 'Gowun Batang', serif"; g.fillText("오늘의 물때", w / 2, 60); g.font = "700 64px 'Gowun Dodum', sans-serif"; g.fillStyle = "#f2c94c"; g.fillText(T.name, w / 2, 140); g.fillStyle = "#f3eedc"; g.font = "28px 'Gowun Dodum', sans-serif";
      g.fillText("만조 " + T.highs.map(hhmm).join(" · "), w / 2, 200); g.fillText("간조 " + T.lows.map(hhmm).join(" · "), w / 2, 240); g.fillStyle = "#9fd3c7"; g.fillText("입질: 물 바뀔 때!", w / 2, 300); g.strokeStyle = "#f3eedc"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 24; i++) { const x = 30 + i * 10.8, y = 352 - T.h(i) * 30; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
    const ab = grp(2.4, 0, FZ + 3.4, -.25, bld); for (const s of [-1, 1]) { const b = add(new THREE.BoxGeometry(.7, .88, .04), [M.wood, M.wood, M.wood, M.wood, new THREE.MeshStandardMaterial({ map: ch }), new THREE.MeshStandardMaterial({ map: ch })], 0, .48, s * .15, ab); b.rotation.x = s * .2; } }
  for (const [x, c] of [[-1.5, "#3f6b8e"], [-1.25, "#3f6b8e"]]) { const bt = grp(x, FL + .1, FZ + .55, .2, bld); add(new THREE.CylinderGeometry(.075, .08, .36, 10), stdMat(c, { roughness: .4 }), 0, .18, 0, bt); add(softBox(.17, .1, .26, .04), stdMat(c, { roughness: .4 }), 0, .05, .05, bt); }
  { const ch = grp(1.9, FL + .1, FZ + 1.3, -.4, bld); add(uvBox(.5, .05, .45), M.wood, 0, .42, 0, ch); for (const [x, z] of [[-.2, -.18], [.2, -.18], [-.2, .18], [.2, .18]]) add(uvBox(.04, .42, .04), M.dark, x, .21, z, ch); add(uvBox(.5, .45, .04), M.wood, 0, .66, -.21, ch);
    S.cat = makeCritter(critParams("cat", { unit: .38, outline: .02, eyes: "line", brows: "none", blinkSeed: 4.4 })); S.cat.root.position.set(0, .45, 0); ch.add(S.cat.root); }
  // 마당: 나무 배(Tripo, 받침대) · 아이스박스 더미 · 부표 무더기(Tripo) · 해송 한 그루 · 골목 쪽 팻말
  { const bt = grp(-5.8, 0, FZ + 4.2, .5, bld); for (const z of [-.9, .9]) { add(uvBox(1.2, .4, .14), M.dark, 0, .2, z, bt); }
    placeModel(bt, "fish-boat", { pos: [0, .38, 0], rotY: Math.PI / 2, height: .95, fallback: (g) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.wood); m.scale.set(.75, .45, 1.9); m.rotation.x = Math.PI; m.position.y = .45; g.add(m); } }); }
  { const ib = grp(5.4, 0, FZ + 3.3, -.3, bld); [[0, 0, 0, "#f7f4ec"], [.62, 0, .05, "#4f8fc0"], [.3, .42, 0, "#f7f4ec"]].forEach(([x, y, z, c]) => { add(softBox(.6, .42, .4, .05), stdMat(c, { roughness: .5 }), x, y + .21, z, ib); add(uvBox(.62, .05, .42), stdMat("#d6402f"), x, y + .43, z, ib); }); }
  placeModel(bld, "fish-buoys", { pos: [6.2, 0, -1.2], rotY: -.8, height: .9, fallback: (g) => { for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), stdMat(["#d6402f", "#f2a13a", "#f7f4ec"][i % 3])); b.position.set((i % 3) * .35 - .35, .22 + Math.floor(i / 3) * .36, 0); g.add(b); } } });
  { const tg = grp(-8.2, 0, -3, 0, bld), R = mulberry(8); add(new THREE.CylinderGeometry(.16, .26, 3.4, 8), stdMat("#5a4636"), 0, 1.7, 0, tg).rotation.z = .12;
    for (let i = 0; i < 6; i++) { const s = new THREE.SphereGeometry(1, 10, 7); s.scale(1.2 + R() * .4, .42, 1.1 + R() * .3); add(s, stdMat(i % 2 ? "#3f6e46" : "#2f5a3a", { roughness: .85 }), (R() - .5) * 1.6 + .3, 3.0 + i * .28, (R() - .5) * 1.4, tg); } }
  { const sp = grp(1.2, 0, FZ + 7.6, -.3, bld); add(uvBox(.1, 1.4, .1), M.dark, 0, .7, 0, sp); const ar = textCanvasTex(320, 96, (g, w, h) => { g.fillStyle = "#3f8087"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w - 40, 0); g.lineTo(w, h / 2); g.lineTo(w - 40, h); g.lineTo(0, h); g.fill(); g.fillStyle = "#fff"; g.font = "700 44px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("낚시 상점", w / 2 - 14, 64); });
    add(new THREE.PlaneGeometry(.95, .29), new THREE.MeshStandardMaterial({ map: ar, transparent: true, side: THREE.DoubleSide }), 0, 1.25, .06, sp, false).rotation.y = Math.PI; }
  const w = (x, y, z) => G.localToWorld(new THREE.Vector3(x, y, z));
  SIGNS.push({ n: 11, name: "낚시 상점", isle: "main", pos: w(0, eY + RH + 2.2, BZ), obj: G });
  S.ext = { G, bld }; return { group: G, door: w(0, 0, BZ + FZ + 9), doorYaw: G.rotation.y, walkDoor: w(0, 0, BZ + FZ + 2.2) };
}
function fishingExteriorUpdate(t, hr, light, night) {
  for (const m of FISH.glow) if (m.material) m.material.emissiveIntensity = night * (m.geometry.type === "PlaneGeometry" ? .9 : 2.2);
  for (const l of FISH.lamps) l.intensity = night * 7;
  if (FISH.sign) FISH.sign.emissiveIntensity = night * .5;
  if (FISH.vane) FISH.vane.rotation.y = Math.sin(t * .23) * .8 + Math.sin(t * .71) * .25;
  if (FISH.cat) { FISH.cat.setLight(clamp(.35 + light * .68, .35, 1)); FISH.cat.animate(t); }
}

/* ---------- 안: 가게 ---------- */
function fishingInterior() {
  const S0 = FISH, IL = S0.L - .4, ID = S0.D - .4, WH = 3.0, T = .2;
  const S = new THREE.Scene(), I = { scene: S, title: "낚시 상점", uiClass: "fishUI", target: new THREE.Vector3(-.3, .8, .2), yaw0: -.2, pitch0: .8, dist0: 11.5, limits: { yaw: [-1.25, 1.25], pitch: [.35, 1.3], dist: [5, 17] }, walls: [], glow: [], views: [], walkStart: { x: 0, z: ID / 2 - .7 } };
  const M = {
    floor: stdMat("#b98a5a", { map: plankTex(), roughness: .6 }), board: stdMat("#8fb6c4", { map: sidingTex(), roughness: .9 }), trim: stdMat("#f3efe4", { roughness: .7 }), wood: stdMat("#a77b52", { map: plankTex(), roughness: .7 }),
    dark: stdMat("#5a3d2a", { map: plankTex(), roughness: .7 }), iron: stdMat("#3a3f40", { metalness: .5, roughness: .45 }), white: stdMat("#f7f4ec", { roughness: .6 }), glass: new THREE.MeshStandardMaterial({ color: col("#dff1f6"), transparent: true, opacity: .25, roughness: .05, metalness: .2 }),
    water: new THREE.MeshStandardMaterial({ color: col("#5fb3c9"), transparent: true, opacity: .45, roughness: .1, emissive: col("#3f8fb0"), emissiveIntensity: .3 }), rope: stdMat("#c9b48a", { roughness: 1 }), yellow: stdMat("#f2c94c", { roughness: .5 }),
  };
  const add = (geo, mat, x, y, z, p = S, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const grp = (x, y, z, ry = 0, p = S) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); return g; };
  const gnd = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: yardTex(), transparent: true, depthWrite: false, roughness: 1 })); gnd.position.y = -.45; S.add(gnd);
  add(uvBox(S0.L + .3, .45, S0.D + .3), stdMat("#ffffff", { map: blockTex() }), 0, -.23, 0); add(uvBox(IL, .04, ID), M.floor, 0, .02, 0);
  const W = {}, mk = (key, n, build, stubs) => { const full = new THREE.Group(); S.add(full); W[key] = full; build(full); const stub = new THREE.Group(); S.add(stub); for (const s of stubs) add(uvBox(s[3], .35, T), M.dark, s[0], .17, s[2], stub).rotation.y = s[4] || 0; stub.visible = false; I.walls.push({ full, stub, n: new THREE.Vector3(...n) }); };
  const sea = textCanvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc9ea"); gr.addColorStop(.5, "#e8f1ee"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#4f8fc0"; g.fillRect(0, h * .55, w, h * .45); g.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, h * .6 + (i * 37) % (h * .35), 30, 2); });
  // 뒤벽: 낚싯대 벽(가로 걸이) · 박제 물고기 액자(Tripo) · 시계
  mk("back", [0, 0, -1], (P) => { add(uvBox(IL, WH, T), M.board, 0, WH / 2, -ID / 2 - T / 2, P); add(uvBox(IL, .25, T + .02), M.dark, 0, .12, -ID / 2 - T / 2 + .01, P);
    const rk = I.rods = grp(-1.6, 0, -ID / 2 + .08, 0, P); for (const y of [1.0, 1.45, 1.9, 2.35]) { add(uvBox(4.2, .04, .1), M.dark, 0, y, 0, rk); }
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const c = ["#3f6b8e", "#c94b3b", "#c9a06a", "#2f4a3c"][(i + k) % 4], r = add(new THREE.CylinderGeometry(.01, .016, 3.8, 5), stdMat(c, { roughness: .4 }), 0, 1.05 + i * .45 + k * .08, .05 + k * .03, rk, false); r.rotation.z = Math.PI / 2; add(new THREE.CylinderGeometry(.03, .03, .2, 8), M.dark, -1.5, 1.05 + i * .45 + k * .08, .05 + k * .03, rk, false).rotation.z = Math.PI / 2; }
    I.trophy = placeModel(P, "fish-trophy", { pos: [2.6, 1.55, -ID / 2 + .06], height: .7, fallback: (g) => { const m = new THREE.Mesh(uvBox(1.2, .55, .06), M.dark); m.position.y = .3; g.add(m); } });
    const sh = textCanvasTex(384, 96, (g, w, h) => { g.fillStyle = "#3f8087"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 52px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("낚싯대 · 릴", w / 2, 66); });
    add(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshStandardMaterial({ map: sh }), -1.6, 2.75, -ID / 2 + .06, P, false); }, [[0, 0, -ID / 2 - T / 2, IL]]);
  // 왼벽: 루어 벽(타공판에 알록달록 루어) · 창
  mk("left", [-1, 0, 0], (P) => { add(uvBox(T, WH, ID), M.board, -IL / 2 - T / 2, WH / 2, 0, P); add(uvBox(T + .02, .25, ID), M.dark, -IL / 2 - T / 2 + .01, .12, 0, P);
    const pb = I.lures = grp(-IL / 2 + .05, 0, -.6, Math.PI / 2, P), peg = textCanvasTex(512, 256, (g, w, h) => { g.fillStyle = "#d9c9a8"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(60,40,20,.45)"; for (let x = 12; x < w; x += 24) for (let y = 12; y < h; y += 24) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } });
    add(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshStandardMaterial({ map: peg, roughness: .9 }), 0, 1.55, 0, pb, false); const R = mulberry(19), lc = ["#d6402f", "#f2c94c", "#7fbf5a", "#4f8fc0", "#c75a8a", "#f2a13a", "#f7f4ec"];
    for (let i = 0; i < 28; i++) { const x = -1.6 + (i % 7) * .53, y = 2.15 - Math.floor(i / 7) * .38, lg = grp(x, y, .04, 0, pb); add(new THREE.CylinderGeometry(.004, .004, .1, 4), M.iron, 0, -.05, 0, lg, false); const b = add(new THREE.SphereGeometry(.05, 10, 8), stdMat(lc[i % 7], { roughness: .3, metalness: .2 }), 0, -.14, 0, lg, false); b.scale.set(.7, 1.5, .7); add(new THREE.ConeGeometry(.025, .06, 6), stdMat(lc[(i + 3) % 7]), 0, -.24, 0, lg, false).rotation.x = Math.PI; }
    const ls = textCanvasTex(384, 96, (g, w, h) => { g.fillStyle = "#d6402f"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "700 52px 'Gowun Dodum', sans-serif"; g.textAlign = "center"; g.fillText("루어 · 바늘", w / 2, 66); });
    add(new THREE.PlaneGeometry(1.4, .35), new THREE.MeshStandardMaterial({ map: ls }), 0, 2.62, .02, pb, false);
    const wu = windowUnit(1.2, 1.0, { cols: 2, rows: 2, frameMat: M.trim }); wu.position.set(-IL / 2 - .02, 1.6, 2.0); wu.rotation.y = Math.PI / 2; P.add(wu); const v = new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.MeshBasicMaterial({ map: sea, toneMapped: false })); v.position.set(-IL / 2 - 1, 1.6, 2.0); v.rotation.y = Math.PI / 2; P.add(v); I.views.push(v); }, [[-IL / 2 - T / 2, 0, 0, ID, Math.PI / 2]]);
  // 오른벽: 수족관(물고기 헤엄) · 미끼 냉장고(Tripo)
  mk("right", [1, 0, 0], (P) => { add(uvBox(T, WH, ID), M.board, IL / 2 + T / 2, WH / 2, 0, P); add(uvBox(T + .02, .25, ID), M.dark, IL / 2 + T / 2 - .01, .12, 0, P);
    placeModel(P, "fish-bait", { pos: [IL / 2 - .45, .02, 1.7], rotY: -Math.PI / 2, height: .9, fallback: (g) => { const m = new THREE.Mesh(softBox(.9, .8, .6, .05), M.white); m.position.y = .4; g.add(m); } }); }, [[IL / 2 + T / 2, 0, 0, ID, Math.PI / 2]]);
  { const tk = grp(IL / 2 - .5, 0, -1.4, -Math.PI / 2); I.tank = tk; add(uvBox(2.2, .75, .7), M.dark, 0, .375, 0, tk); add(uvBox(2.1, .9, .6), M.glass, 0, 1.22, 0, tk, false); add(uvBox(2.06, .72, .56), M.water, 0, 1.13, 0, tk, false); add(uvBox(2.2, .08, .7), M.dark, 0, 1.71, 0, tk);
    add(uvBox(2.0, .08, .5), stdMat("#d9c9a8", { roughness: 1 }), 0, .8, 0, tk); for (let i = 0; i < 5; i++) { const pl = add(new THREE.ConeGeometry(.05, .35 + i * .05, 5), stdMat("#4f8a4f"), -.8 + i * .4, 1.0, (i % 2 - .5) * .2, tk, false); pl.rotation.z = (i - 2) * .1; }
    I.tankFish = []; const fc = ["#f2a13a", "#d6402f", "#f2c94c", "#7fbfd0", "#f7f4ec", "#f2a13a"];
    for (let i = 0; i < 6; i++) { const f = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), stdMat(fc[i], { roughness: .4, emissive: col(fc[i]), emissiveIntensity: .15 })); b.scale.set(1.6, 1, .6); f.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(.04, .07, 4), b.material); t.rotation.z = Math.PI / 2; t.position.x = -.12; f.add(t); tk.add(f); I.tankFish.push({ f, ph: i * 1.7, y: 1.0 + (i % 3) * .18, sp: .4 + (i % 3) * .15 }); }
    const tl = new THREE.PointLight(0x9fe3ff, 1.2, 3, 1.5); tl.position.set(0, 1.6, .2); tk.add(tl); }
  mk("front", [0, 0, 1], (P) => { for (const [x0, x1] of [[-IL / 2, -.8], [.8, IL / 2]]) add(uvBox(x1 - x0, WH, T), M.board, (x0 + x1) / 2, WH / 2, ID / 2 + T / 2, P); add(uvBox(1.6, WH - 2.2, T), M.board, 0, 2.2 + (WH - 2.2) / 2, ID / 2 + T / 2, P);
    for (const x of [-3, 3]) { const wu = windowUnit(1.7, 1.2, { cols: 3, rows: 2, frameMat: M.trim }); wu.position.set(x, 1.55, ID / 2 - .02); wu.rotation.y = Math.PI; P.add(wu); }
    const v = new THREE.Mesh(new THREE.PlaneGeometry(IL + 4, 3), new THREE.MeshBasicMaterial({ map: sea, toneMapped: false })); v.position.set(0, 1.5, ID / 2 + 2); v.rotation.y = Math.PI; P.add(v); I.views.push(v); }, [[-2.9, 0, ID / 2 + T / 2, 4.2], [2.9, 0, ID / 2 + T / 2, 4.2]]);
  // 천장 그물 · 부표 · 갈매기 모빌 · 등
  { const ng = new THREE.PlaneGeometry(3.4, 2.2, 20, 12), q = ng.attributes.position; for (let k = 0; k < q.count; k++) q.setZ(k, -Math.abs(Math.sin(q.getX(k) * 1.4)) * .18 - Math.cos(q.getY(k) * 1.3) * .12); ng.computeVertexNormals();
    const tx = textCanvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#ffffff"; g.lineWidth = 3; for (let i = -w; i < w * 2; i += 26) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.stroke(); } });
    const n = add(ng, new THREE.MeshStandardMaterial({ color: col("#4f6f5f"), map: tx, alphaMap: tx, transparent: true, opacity: .55, alphaTest: .3, side: THREE.DoubleSide, roughness: 1 }), -2.6, WH - .04, -2.0, S, false); n.rotation.x = Math.PI / 2; n.userData.noWalk = true;
    for (let i = 0; i < 5; i++) { const b = add(new THREE.SphereGeometry(.12, 10, 8), stdMat(["#d6402f", "#f2a13a", "#f7f4ec"][i % 3], { roughness: .4 }), -2.8 + i * 1.2, WH - .55, -.4 + (i % 2) * .6, S, false); b.userData.noWalk = true; } }
  I.gulls = []; for (let i = 0; i < 3; i++) { const g = grp(1.5 + i * .5, WH - .7 - i * .15, 1 - i * .4); const sh = new THREE.Shape(); sh.moveTo(-.25, 0); sh.quadraticCurveTo(-.12, .1, 0, 0); sh.quadraticCurveTo(.12, .1, .25, 0); sh.quadraticCurveTo(.12, .04, 0, -.03); sh.quadraticCurveTo(-.12, .04, -.25, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: col("#ffffff"), side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2 + .3; g.add(m); g.userData.noWalk = true; I.gulls.push(g); }
  I.lamps = [[-2.5, 0], [2.0, -.5]].map(([x, z]) => { add(new THREE.CylinderGeometry(.006, .006, .5, 4), M.iron, x, WH - .25, z, S, false); const sh = add(new THREE.ConeGeometry(.28, .22, 16, 1, true), stdMat("#3f8087", { side: THREE.DoubleSide, metalness: .3 }), x, WH - .55, z, S, false); sh.userData.noWalk = true;
    add(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshStandardMaterial({ color: col("#fff4dc"), emissive: col("#ffd49a"), emissiveIntensity: 2 }), x, WH - .62, z, S, false); const l = new THREE.PointLight(0xffd8a0, 2.4, 9, 1.3); l.position.set(x, WH - .75, z); S.add(l); return l; });
  // 유리 계산대(릴 진열) · 태클박스(Tripo) · 금전 통 · 여우 사장님
  { const ct = grp(-2.6, 0, 1.4); I.counter = ct; add(uvBox(2.6, .9, .75), M.dark, 0, .45, 0, ct); add(uvBox(2.5, .5, .65), M.glass, 0, .95, 0, ct, false); add(uvBox(2.62, .05, .77), M.trim, 0, 1.22, 0, ct);
    for (let i = 0; i < 5; i++) { const r = grp(-1 + i * .5, .78, 0, 0, ct); add(new THREE.CylinderGeometry(.08, .08, .07, 16), stdMat(["#c9ced1", "#3a3f40", "#c9a356"][i % 3], { metalness: .6, roughness: .3 }), 0, .04, 0, r).rotation.z = Math.PI / 2; add(uvBox(.04, .1, .04), M.iron, 0, .1, 0, r); }
    placeModel(ct, "fish-tackle", { pos: [.75, 1.25, -.05], rotY: .3, height: .28, fallback: (g) => { const m = new THREE.Mesh(softBox(.45, .22, .28, .03), stdMat("#3f8087")); m.position.y = .11; g.add(m); } });
    add(uvBox(.32, .16, .25), stdMat("#c9a356", { metalness: .5, roughness: .4 }), -.8, 1.33, 0, ct); }
  I.boss = makeCritter(critParams("fox", { unit: .48, outline: .022, blinkSeed: 6.1, vest: "#7a7a4e" })); I.boss.root.position.set(-2.8, .02, .55); S.add(I.boss.root);
  { const P = I.boss.params, hat = grp(0, P.headH - .1, 0, 0, I.boss.head); hat.scale.setScalar(1 / P.unit); add(new THREE.CylinderGeometry(.3, .26, .14, 20), stdMat("#9a8a5a", { roughness: .9 }), 0, .02, 0, hat); add(new THREE.CylinderGeometry(.42, .42, .02, 24), stdMat("#9a8a5a", { roughness: .9 }), 0, -.04, 0, hat); }
  // 손님: 루어 벽 앞 다람쥐 · 수족관 보는 강아지
  I.guests = [["squirrel", -3.9, -1.7, -1.7], ["puppy", 3.3, -.9, 1.5]].map(([k, x, z, ry], i) => { const c = makeCritter(critParams(k, { unit: .44, outline: .022, blinkSeed: i * 2.3 })); c.root.position.set(x, .02, z); c.root.rotation.y = ry; S.add(c.root); return c; });
  // 바닥: 아이스박스 · 장화 · 양동이 · 매트
  { const ib = grp(1.2, 0, 1.6, .3); add(softBox(.6, .42, .4, .05), M.white, 0, .21, 0, ib); add(uvBox(.62, .05, .42), stdMat("#d6402f"), 0, .43, 0, ib); }
  add(new THREE.CylinderGeometry(.18, .15, .32, 14, 1, true), stdMat("#4f8fc0", { side: THREE.DoubleSide }), 2.0, .18, 2.0);
  add(uvBox(1.6, .02, .8), stdMat("#3f5a4a", { roughness: 1 }), 0, .04, ID / 2 - .55, S, false);
  I.hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a6a48, .6); S.add(I.hemi);
  I.sun = new THREE.DirectionalLight(0xfff1dc, 1.1); I.sun.position.set(3, 8, 9); I.sun.castShadow = true; I.sun.shadow.mapSize.set(1024, 1024); const sc = I.sun.shadow.camera; sc.left = sc.bottom = -8; sc.right = sc.top = 8; sc.near = 1; sc.far = 26; I.sun.shadow.bias = -.0006; S.add(I.sun, I.sun.target);
  I.update = (dt, hr, t) => {
    const time = performance.now() / 1000, day = t.light, night = t.night;
    S.background = col("#e5ecea").lerp(col("#1d2130"), clamp(night * 1.1, 0, 1)); I.hemi.intensity = .35 + day * .45; I.sun.intensity = day * 1.1; I.sun.color.copy(t.sun);
    for (const l of I.lamps) l.intensity = 1.6 + night * 2.2;
    for (const v of I.views) v.material.color.copy(t.hor).lerp(col("#ffffff"), .35 * day).multiplyScalar(.3 + day * .8);
    for (const q of I.tankFish) { const a = time * q.sp + q.ph, x = Math.sin(a) * .85; q.f.position.set(x, q.y + Math.sin(a * 2.3) * .05, Math.cos(a * .7) * .15); q.f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; }
    I.gulls.forEach((g, i) => { g.rotation.y = time * .4 + i * 2.1; g.position.y += Math.sin(time * 1.3 + i) * .0008; });
    const fk = clamp(.5 + day * .5, .5, 1.05); for (const f of [I.boss, ...I.guests]) { f.setLight(fk); f.animate(time); }
  };
  I.dispose = () => { S.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const f of [I.boss, ...I.guests]) f.dispose(); FISH.live = null; };
  fishingThings(I);
  FISH.live = I; return I;
}

/* ---------- 전용 UI: 낚시 수첩 ---------- */
/* ---------- 가게 안에서 직접: 여우 사장님(물때표 · 도구 빌리기 1인칭) · 계산대 도감 책(1인칭) · 수족관 · 루어 벽 · 낚싯대 벽 · 박제 ---------- */
function fishingThings(I) {
  const st = FISH.st;
  thing(I, I.boss.root, { label: "여우 사장님", info: () => { const T = fishTide(); return { cat: "사장님", color: "#3f8087", title: "여우 사장님", desc: `“오늘은 <b>${T.name}</b>이에요. ${T.spring > .75 ? "물이 많이 움직여서 고기가 활발해요." : T.spring < .3 ? "물이 조용해요. 갯바위 산책하기 좋아요." : "방파제 낚시 딱 좋은 날이죠."}”`, meta: st.rent ? `빌린 것: ${FISH_GEAR.find((x) => x[0] === st.rent.gear)[1]} · ${FISH_BAIT.find((x) => x[0] === st.rent.bait)[1]}` : "",
    actions: [{ label: "물때표 보기", run: () => fishTidePaper(I) }, { label: st.rent ? "도구 바꿔 빌리기" : "도구 빌리기", primary: false, run: () => fishRentPaper(I) }] }; } });
  thing(I, I.counter, { label: "계산대 · 어종 도감", info: () => ({ cat: "계산대", color: "#3f8087", title: "유리 계산대 · 도감 책", desc: "유리 안엔 릴, 위엔 손때 묻은 어종 도감이 펼쳐져 있어요.", actions: [{ label: "도감 넘겨 보기", run: () => fishDexPaper(I) }] }) });
  thing(I, I.tank, { label: "수족관", info: () => ({ cat: "수족관", color: "#4f8fc0", title: "작은 수족관", desc: "주황 · 노랑 물고기 여섯 마리가 헤엄쳐요. 사장님 말로는 다 이름이 있대요." }) });
  if (I.lures) thing(I, I.lures, { label: "루어 · 바늘 벽", info: () => ({ cat: "루어", color: "#d6402f", title: "루어 · 바늘 벽", desc: "반짝이 스푼, 작은 물고기 모양 미노우, 바늘 묶음이 스물여덟 가지." }) });
  if (I.rods) thing(I, I.rods, { label: "낚싯대 벽", info: () => ({ cat: "낚싯대", color: "#3f6b8e", title: "낚싯대 · 릴 벽", desc: "대나무 낚싯대부터 원투대 · 루어대까지. 빌리려면 사장님께.", actions: [{ label: "사장님께 빌리기", run: () => fishRentPaper(I) }] }) });
  if (I.trophy) thing(I, I.trophy, { label: "박제 물고기", info: () => ({ cat: "액자", color: "#5a3d2a", title: "사장님의 감성돔", desc: "“그해 가을 방파제 끝에서 잡은 녀석이에요. 52cm!”" }) });
}
function fishFocus(I, obj, y = 1.2) { const P = new THREE.Vector3(); obj.getWorldPosition(P); P.y = y; return P; }
function fishTidePaper(I) {   // 1인칭 물때표 (오늘 한국 시각 · 음력)
  const T = fishTide(), W = 320, H = 150, px = (t) => 18 + t / 24 * (W - 30), py = (v) => H / 2 + 6 - v * 52;
  let path = ""; for (let i = 0; i <= 96; i++) { const t = i / 4; path += (i ? "L" : "M") + px(t).toFixed(1) + " " + py(T.h(t)).toFixed(1); }
  const good = [...T.highs, ...T.lows].map((t) => [Math.max(0, t - 1), Math.min(24, t + 1)]), now = T.hours, rising = T.h(now + .1) > T.h(now);
  ixPaper(I, { focus: fishFocus(I, I.counter, 1.25), dist: 1.6, pitch: 1.15, wide: true, build: (sheet, P) => {
    P.title("오늘의 물때", `음력 ${T.lday}일 · ${T.name}`);
    P.text(`<svg viewBox="0 0 ${W} ${H + 24}" style="width:100%;height:auto;display:block;background:linear-gradient(#f4fafb,#e6f2f3);border-radius:10px">${good.map(([a, b]) => `<rect x="${px(a)}" y="6" width="${px(b) - px(a)}" height="${H}" fill="rgba(242,201,76,.25)"/>`).join("")}<path d="${path} L${px(24)} ${H + 6} L${px(0)} ${H + 6}Z" fill="rgba(79,143,192,.25)"/><path d="${path}" fill="none" stroke="#2f6a70" stroke-width="2.5"/>${[0, 6, 12, 18, 24].map((t) => `<text x="${px(t)}" y="${H + 20}" font-size="10" text-anchor="middle" fill="#6d7f80">${t}시</text>`).join("")}<line x1="${px(now)}" x2="${px(now)}" y1="4" y2="${H + 6}" stroke="#d6402f" stroke-dasharray="3 3"/><circle cx="${px(now)}" cy="${py(T.h(now))}" r="5" fill="#d6402f" stroke="#fff" stroke-width="2"/></svg>
      <p class="pText">만조 <b>${T.highs.map(hhmm).join(" · ")}</b> · 간조 <b>${T.lows.map(hhmm).join(" · ")}</b> · 노란 띠는 입질 좋은 때(물 바뀌기 앞뒤 한 시간).</p>
      <p class="pText">지금 ${hhmm(now)}, 물이 <b>${rising ? "들어오는(들물)" : "빠지는(날물)"}</b> 중이에요. ${rising ? "방파제 끝으로 가 봐요." : "갯벌 물골에서 망둥어가 잘 나와요."}</p>`, "");
    P.done("일어나기", P.close);
  } });
}
function fishDexPaper(I) {   // 1인칭 어종 도감: 넘겨 보며 고르기
  const st = FISH.st, month = fishTide().kst.getUTCMonth() + 1; let sel = null;
  ixPaper(I, { focus: fishFocus(I, I.counter, 1.25), dist: 1.6, pitch: 1.15, wide: true, build: (sheet, P) => {
    P.title("섬 어종 도감", `${month}월`);
    const box = P.text("", "");
    const draw = () => { box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${FISH_DEX.map((f) => `<div data-fish="${f[0]}" style="cursor:pointer;display:grid;justify-items:center;padding:6px 2px;border-radius:10px;border:1px solid #e2eceb;background:${f[5].includes(month) ? "#f1f9f8" : "#fff"};${sel === f[0] ? "box-shadow:0 0 0 2px #f2c94c" : ""};opacity:${f[5].includes(month) ? 1 : .7}">${fishSvg(f)}<b style="font-size:13px">${f[1]}</b><small style="font-size:11px;color:#6d7f78">${f[5].includes(month) ? "지금 철" : `${f[5][0]}~${f[5][f[5].length - 1]}월`}</small></div>`).join("")}</div>
      ${sel ? (() => { const f = FISH_DEX.find((x) => x[0] === sel); return `<p class="pText"><b>${f[1]}</b> — ${escHTML(f[7])}<br>자리: ${escHTML(f[6])} · 철: ${f[5].join(" · ")}월 · 잡은 수: 아직 0마리</p>`; })() : '<p class="pText">물고기를 누르면 자세히 봐요.</p>'}`; };
    box.addEventListener("click", (e) => { const d = e.target.closest("[data-fish]"); if (!d) return; e.stopPropagation(); sel = d.dataset.fish; if (!st.seen.includes(sel)) { st.seen.push(sel); fishSave(); } draw(); });
    draw(); P.done("일어나기", P.close);
  } });
}
function fishRentPaper(I) {   // 1인칭 대여 쪽지: 낚싯대 · 미끼에 펜 동그라미 · 서명 · 내 도장
  const st = FISH.st, T = fishTide(); let gear = st.rent ? st.rent.gear : null, bait = st.rent ? st.rent.bait : null, signed = false, stamped = false, bot = null;
  ixPaper(I, { focus: fishFocus(I, I.counter, 1.25), dist: 1.6, pitch: 1.15, build: (sheet, P) => {
    P.title("낚시 도구 대여증", "낚시 상점 · 여우 사장");
    const chk = () => { if (!bot) return; const need = [!gear && "낚싯대", !bait && "미끼", !signed && "서명", !stamped && "도장"].filter(Boolean); bot.set(!need.length, need.length ? need.join(" · ") + "이 필요해요" : "다 썼어요"); };
    P.row("낚싯대", P.circles(FISH_GEAR.map(([id, n]) => [id, escHTML(n)]), gear, (v) => { gear = v; chk(); }));
    P.row("미끼", P.circles(FISH_BAIT.map(([id, n]) => [id, escHTML(n)]), bait, (v) => { bait = v; chk(); }));
    P.row("빌린 날", `<span class="hand" style="font-size:26px">${T.kst.getUTCFullYear()}. ${T.kst.getUTCMonth() + 1}. ${T.kst.getUTCDate()}.</span>`);
    P.row("빌린 사람", P.sign(() => { signed = true; chk(); }));
    P.text("낚시는 다음 업데이트에서 할 수 있어요. 도구는 그때까지 맡아 둘게요.");
    bot = P.done("빌리기", () => { st.rent = { gear, bait, date: T.kst.toISOString().slice(0, 10) }; fishSave(); P.fly(() => { P.close(); toast("낚시 도구 한 벌을 빌렸어요. 물때 맞춰 가 봐요!"); }); }, false);
    P.stamp(() => ((OFC.st && OFC.st.reg && OFC.st.reg.name) || "손님").slice(0, 3), () => { stamped = true; chk(); }); chk();
  } });
}

BUILDINGS.push({ id: "fishing", name: "낚시 상점", isle: "main", plots: [11], settle: true, desc: "상점가 서쪽 끝 바다색 판잣집 낚시 가게. 오늘의 물때를 알려 주고 낚싯대를 빌려줘요. 처마엔 부표가 주렁주렁.", exterior: fishingExterior, interior: fishingInterior, ui: null });
