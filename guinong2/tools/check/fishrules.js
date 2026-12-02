// 낚시 규칙 점검(숫자만, 브라우저 없이): node tools/check/fishrules.js
// 81_yc_fishing.js를 가짜 three로 불러서 어종 수 · 장비별 이길 확률(등급 0~5) · 미끼별 등급 · 팔기 값을 찍어요
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || require('path').join(__dirname, '../../src/js/81_yc_fishing.js'), 'utf8');
const THREE = new Proxy({}, { get: () => function () {} });
const f = new Function('THREE', 'kstHour', 'GLTFLoader', 'MeshoptDecoder', 'HOUR', src + '\nreturn YC;');
const YC = f(THREE, () => 12, function(){}, {}, null);
const P = { gold: 300, baits: {}, bait: 'worm', bag: [], dex: {}, rod: 'bamboo', rods: ['bamboo'], reel: 'basic', line: 'nylon', gear: [], equip: [], tools: {}, xp: 0, stats: {}, rodUp: {} };
YC.setProfile(P);
console.log('fish', YC.BUILTIN.length, 'rods', YC.RODS.length, 'tiers', YC.TIERS.length);
const g = YC.gearStats();
const rate = (ov, t) => { const pool = YC.BUILTIN.filter(f => f.tier === t); let w = 0, N = 200; for (let i = 0; i < N; i++) { const R = YC.reelInit({ f: pool[i % pool.length], k: 1 }, null, { ...YC.gearStats(ov) }); R.sim = true; let o = null, seen = []; while (!o && R.time < 120) { seen.push(R.st); const st = seen.length > 18 ? seen.shift() : 'run'; R.hold = (st === 'cruise' || st === 'tired' || st === 'dive' || st === 'charge') && R.heat < .55 && R.tension / R.g.lineMax < .85; R.time += 1/60; o = YC.fightStep(1/60, R); } if (o === 'land') w++; } return (w / N * 100).toFixed(0) + '%'; };
for (const ov of [{}, { rod: 'carbon', reel: 'spin', line: 'carbon' }, { rod: 'legend', reel: 'bait', line: 'fluoro' }]) console.log(JSON.stringify(ov), [0,1,2,3,4,5].map(t => rate(ov, t)).join(' '));
YC.S.castPow = .9; const c = {}; for (let i = 0; i < 2000; i++) { const r = YC.rollFish('worm'); c[r.f.tier] = (c[r.f.tier] || 0) + 1; } console.log('worm tiers', JSON.stringify(c));
const it = { fishId: 'b-ureok', k: 1, price: 0 }; console.log('ureok sell', YC.won(YC.fishSell(it)), YC.mulTag('b-ureok'), 'today', YC.todayFish());
console.log('wait', Math.round(YC.waitMs()), 'lv', YC.myLv(), YC.levelOf(500));
