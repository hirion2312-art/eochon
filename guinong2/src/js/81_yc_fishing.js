/* ===================== 어촌생활 낚시 (자동으로 옮긴 파일 · 손으로 고치지 마세요) =====================
   tools/port_fishing.py가 저장소 맨 위 index.html(어촌생활 v1.144.0)에서 잘라 왔어요. 규칙 · 확률 · 수치를 고치려면 어촌생활 쪽 기준을 보고
   이 도구의 RANGES · SHIMS · FIXES를 고친 뒤 다시 돌려요. 화면 · 낚시 자리 · 상점 연결은 82_fishing.js예요. */
const YC_ASSET = "yc/";   // 낚싯대 · 릴 · 물고기 3D 묶음 (빌드가 dist/yc/로 복사해요)
const YC = (() => {

  const T3 = THREE, GAME_VER = "1.144.0";
  let P = null;                                  // 내 낚시 기록 (82_fishing.js의 YCP를 setProfile로 넣어요)
  const S = { isOwner: false, speed: "test", castPow: .6, castPerfect: false, userFish: [], records: null, online: false, sound: true };
  const LAB = { fish: 1 };
  // 어촌생활에만 있는 것: 효과 없음 (회 버프 · 이벤트 · 날씨 · 대회 · 배 · 꺼 둔 장비)
  const buffVal = () => 0, evMul = () => 1, wxBite = () => 1, wxLuck = () => 0, wxSize = () => 1, eventOn = () => false, cupOn = () => null;
  const offed = (id) => !!(P && P.off && P.off[id]), atSea = () => false;
  const gameHour = () => kstHour(), isNight = () => { const hh = gameHour(); return hh >= 19.5 || hh < 5; };
  const findFish = (id) => BUILTIN.find((f) => f.id === id) || null, allFish = () => BUILTIN, isShell = () => false;
  const fishTex = new Map(), iconCache = new Map(), OL = "#1d1d22";
  const drawShellArt = () => {}, olStroke = () => {};
  // 화면 쪽 알림은 82_fishing.js가 YC.on에 이어 줘요
  const on = { toast: () => {}, sfx: () => {}, save: () => {}, save2: () => {} };
  const toast = (...a) => on.toast(...a), sfx = (...a) => on.sfx(...a), markDirty = () => on.save();
  const refreshSheet = () => {}, coach = () => {}, pushPresence = () => {}, postSys = () => {}, labSet = () => {};
  // 손맛 싸움 화면은 82_fishing.js가 새로 그려요 (startReel · fightSave는 쓰지 않아요). 싸움 중 점프만 알려 줘요
  const fightJumpFx = () => on.jump(), drawFight = () => {}, showFightPerks = () => {}, setPhase = () => {};
  on.jump = () => {}; on.saved = () => {};
  // r160: 캔버스로 그린 무늬는 sRGB라고 알려 줘야 색이 바래지 않아요
  const ycTex = (c) => { const t = new T3["CanvasTexture"](c); t.colorSpace = T3.SRGBColorSpace; return t; };
  let SPARK_TEX = null;
  function sparkTex() {   // 어촌생활 7580줄과 같아요
    if (SPARK_TEX) return SPARK_TEX;
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.25, "rgba(255,255,255,.85)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(30, 4, 4, 56); g.fillRect(4, 30, 56, 4);
    return (SPARK_TEX = ycTex(c));
  }
  /* ---- 어촌생활 2292~2307줄: 등급 · 미끼 · 태초 확률 ---- */
const TIERS = [   // v1.69: 10등급 (일반·고급·희귀·정예·영웅·전설·환상·신화·초월·태초) · base = ×1배 개체 기준가(U)
  { name: "일반", base: 25 }, { name: "고급", base: 75 }, { name: "희귀", base: 300 }, { name: "정예", base: 700 }, { name: "영웅", base: 1400 },
  { name: "전설", base: 6000 }, { name: "환상", base: 12000 }, { name: "신화", base: 22000 }, { name: "초월", base: 45000 }, { name: "태초", base: 90000 },
];
const TIER_VARS = ["--t0", "--t1", "--t2", "--t3", "--t4", "--t5", "--t6", "--t7", "--t8", "--t9"];
const BAITS = [
  { id: "worm",   name: "지렁이",     price: 0,    p: [80, 17, 2.5, .5, 0, 0, 0, 0, 0],      note: "무료 · 무한", desc: "기본 미끼예요. 공짜라 떨어질 걱정이 없고, 대신 좋은 물고기는 거의 안 물어요." },
  { id: "shrimp", name: "새우",       price: 10,   p: [58, 30, 9, 2.5, .5, 0, 0, 0, 0], desc: "지렁이보다 한 단계 위예요. 고급 물고기가 부쩍 늘어요." },
  { id: "krill",  name: "크릴",       price: 25,   p: [48, 31, 15, 4, 1.5, .5, 0, 0, 0], lv: 2, desc: "희귀가 가끔 물고, 전설도 아주 가끔 나와요." },
  { id: "paste",  name: "특제 떡밥",  price: 50,   p: [38, 33, 19, 6, 3, 1, 0, 0, 0], lv: 3, desc: "비법 반죽 떡밥이에요. 희귀 이상이 네 번에 한 번꼴로 물어요." },
  { id: "squid",  name: "생오징어",   price: 120,  p: [26, 30, 26, 10, 5, 2.4, .6, 0, 0], lv: 6, desc: "싱싱한 오징어예요. 영웅급이 제법 나오는 대물 미끼예요." },
  { id: "lure",   name: "황금 루어",  price: 300,  p: [18, 27, 28, 14, 7, 4, 1.6, .4, 0], lv: 9, desc: "금빛으로 번쩍여 대물을 부르고, 아주 가끔 신화급도 물어요." },
  { id: "legend", name: "전설의 미끼", price: 1500, p: [0, 8, 32, 24, 17, 11, 5.4, 2, .6], lv: 16, desc: "전설 그 자체예요. 일반 물고기는 절대 안 물어요." },
  { id: "primal", name: "태초의 미끼", price: 6000, p: [0, 0, 14, 24, 24, 17, 11, 6.5, 3.5], lv: 60, desc: "바다 맨 밑바닥의 별빛을 빚은 종결 미끼예요. 희귀 아래는 아예 안 물고, 신화 · 초월 · 태초가 자주 와요." },
];
const APEX_CHANCE = { lure: .001, legend: .004, primal: .015 };   // 태초 등급(최상위) 확률 · 상점 설명에도 이 숫자를 그대로 보여요
  /* ---- 어촌생활 2317~2543줄: 기본 물고기 목록 (BUILTIN) ---- */
const BUILTIN = [
  { id: "b-pirami", name: "피라미", tier: 0, min: 8, max: 15, desc: "어디서나 보이는 작은 물고기. 옆구리 줄무늬가 예뻐요.",
    art: { body: "#9db7c2", belly: "#eef3f1", fin: "#7c96a3", pattern: "stripes", pc: "#d98a9a", len: 1, th: .8 } },
  { id: "b-bungeo", name: "붕어", tier: 0, min: 10, max: 30, desc: "낚시의 시작. 둥글고 순한 얼굴.",
    art: { body: "#8f8b5a", belly: "#d9d2a6", fin: "#6e6a42", pattern: "none", len: .9, th: 1.15 } },
  { id: "b-mangdung", name: "망둥어", tier: 0, min: 8, max: 20, desc: "부두 밑에 사는 장난꾸러기. 아무거나 잘 물어요.",
    art: { body: "#8a7a62", belly: "#cfc3ad", fin: "#6b5d48", pattern: "spots", pc: "#5a4c3a", len: 1.05, th: .75 } },
  { id: "b-ureok", name: "우럭", tier: 1, min: 20, max: 45, desc: "바위틈의 회색 신사. 입이 커요.",
    art: { body: "#5d6266", belly: "#a9adb0", fin: "#44494d", pattern: "spots", pc: "#3a3e42", len: .95, th: 1.1 } },
  { id: "b-godeungeo", name: "고등어", tier: 1, min: 25, max: 45, desc: "등의 물결무늬가 바다를 닮았어요.",
    art: { body: "#2f6f86", belly: "#e3ecef", fin: "#25576a", pattern: "waves", pc: "#163c4a", len: 1.1, th: .8 } },
  { id: "b-bollak", name: "볼락", tier: 1, min: 15, max: 30, desc: "눈이 큰 밤의 물고기.",
    art: { body: "#9a5a46", belly: "#e2b7a2", fin: "#7a4232", pattern: "stripes", pc: "#6d3a2c", len: .9, th: 1, eye: 1.4 } },
  { id: "b-chamdom", name: "참돔", tier: 2, min: 40, max: 90, desc: "바다의 여왕. 분홍빛 몸에 푸른 점.",
    art: { body: "#e0727a", belly: "#f7d0cf", fin: "#c95761", pattern: "spots", pc: "#7fd0e8", len: 1, th: 1.15 } },
  { id: "b-nongeo", name: "농어", tier: 2, min: 50, max: 110, desc: "힘 좋은 은빛 사냥꾼.",
    art: { body: "#7f98a3", belly: "#f0f4f4", fin: "#5c7680", pattern: "none", len: 1.15, th: .85 } },
  { id: "b-darangeo", name: "참다랑어", tier: 4, min: 100, max: 250, desc: "쉬지 않고 대양을 달리는 거대한 물고기.", model: "fish/05_Bluefin_Tuna.glb",
    art: { body: "#1f3a5c", belly: "#cfd9e2", fin: "#e8c13a", pattern: "finlets", pc: "#e8c13a", len: 1.05, th: 1 } },
  { id: "b-cheongsaechi", name: "청새치", tier: 4, min: 150, max: 300, desc: "창 같은 주둥이를 가진 바다의 검객.",
    art: { body: "#25507a", belly: "#dbe6ef", fin: "#1d3f60", pattern: "stripes", pc: "#7fb6e6", len: 1.1, th: .7, bill: true, sail: true } },
  { id: "b-goraesangeo", name: "고래상어", tier: 5, min: 400, max: 1000, desc: "세상에서 가장 큰 물고기. 별처럼 흰 점이 가득.",
    art: { body: "#3c5566", belly: "#c9d4da", fin: "#2e4453", pattern: "spots", pc: "#e8f0f3", len: 1.15, th: .9, dense: true } },
  { id: "b-sangalchi", name: "산갈치", tier: 6, min: 300, max: 800, desc: "깊은 바다에서 올라온다는 은빛 리본.",
    art: { body: "#c9d3da", belly: "#f4f7f8", fin: "#e0474c", pattern: "none", len: 1.25, th: .42, crest: true } },
  // v1.20 새 물고기 · where: night(밤) · sea(배 위 깊은 바다) · dawn(새벽·노을)
  { id: "b-jeongaeng", name: "전갱이", tier: 0, min: 15, max: 30, desc: "꼬리 쪽 단단한 비늘(모)이 특징인 등푸른 물고기.", art: { body: "#5f8a8c", belly: "#e8eeea", fin: "#c9b25a", pattern: "finlets", pc: "#d8d0a0", len: 1.05, th: .85 } },
  { id: "b-hakkkong", name: "학꽁치", tier: 0, min: 15, max: 30, desc: "바늘 같은 아래턱을 가진 날씬한 은빛 물고기.", art: { body: "#7fb0c2", belly: "#f2f6f6", fin: "#5f8a9a", pattern: "none", len: 1.25, th: .48, bill: true } },
  { id: "b-bokseom", name: "복섬", tier: 0, min: 8, max: 15, desc: "손바닥만 한 꼬마 복어. 화나면 빵빵해져요.", art: { body: "#8a8a52", belly: "#f2efd8", fin: "#6a6a3a", pattern: "spots", pc: "#4a4a2a", len: .78, th: 1.45, dense: true } },
  { id: "b-noraemi", name: "노래미", tier: 0, min: 15, max: 35, desc: "갈색 얼룩무늬로 바위에 숨는 동네 물고기.", art: { body: "#8a6a4a", belly: "#d9c4a2", fin: "#6a4e34", pattern: "spots", pc: "#5a3e28", len: 1.05, th: .85 } },
  { id: "b-sungeo", name: "숭어", tier: 0, min: 30, max: 60, desc: "물 위로 펄쩍펄쩍 뛰어오르는 은빛 물고기.", art: { body: "#7f8a96", belly: "#eef1f3", fin: "#5f6a76", pattern: "stripes", pc: "#5a6672", len: 1.15, th: .75 } },
  { id: "b-jwichi", name: "쥐치", tier: 1, min: 15, max: 30, desc: "쥐포의 그 물고기. 납작한 마름모 몸.", art: { body: "#a8a080", belly: "#e6e0c8", fin: "#8a8262", pattern: "spots", pc: "#6a6448", len: .82, th: 1.5 } },
  { id: "b-galchi", name: "갈치", tier: 1, min: 60, max: 120, where: "night", desc: "밤바다의 은빛 칼. 불빛을 보고 모여들어요.", art: { shape: "eel", body: "#c9d3da", belly: "#f4f7f8", fin: "#dfe6ea", th: .9, taper: true, shine: true, crest: true } },
  { id: "b-jukkumi", name: "주꾸미", tier: 1, min: 10, max: 25, where: "dawn", desc: "작은 다리 여덟 개. 봄에 맛이 오르는 꼬마 문어.", art: { shape: "octo", body: "#b47a6a", belly: "#e8c4b6", fin: "#a46a5a", pattern: "spots", pc: "#7a4a3e" } },
  { id: "b-gwangeo", name: "광어", tier: 1, min: 35, max: 80, desc: "모래 바닥에 납작 붙은 횟감의 왕. 눈이 왼쪽에 몰려 있어요.", art: { shape: "flat", body: "#8a7a5a", belly: "#c9b896", fin: "#7a6a4a", pattern: "spots", pc: "#5a4c34", len: 1.05 } },
  { id: "b-dodari", name: "도다리", tier: 1, min: 20, max: 35, where: "dawn", desc: "봄 도다리쑥국의 주인공. 광어보다 작고 둥글어요.", art: { shape: "flat", body: "#9a8a62", belly: "#d9c9a6", fin: "#8a7a52", pattern: "spots", pc: "#4a3c28", len: .9, th: 1.05, dense: true } },
  { id: "b-gamseongdom", name: "감성돔", tier: 2, min: 30, max: 60, where: "dawn", desc: "낚시꾼들의 로망. 새벽과 해 질 녘에 잘 물어요.", art: { body: "#4a5662", belly: "#c9d0d6", fin: "#323c46", pattern: "stripes", pc: "#3a4652", len: .95, th: 1.2 } },
  { id: "b-doldom", name: "돌돔", tier: 3, min: 30, max: 60, desc: "흰 몸에 굵은 검은 줄무늬 일곱 개. 갯바위의 제왕.", art: { body: "#e8e4d8", belly: "#f6f4ee", fin: "#2a2a30", pattern: "stripes", pc: "#1e1e24", len: .95, th: 1.25 } },
  { id: "b-bengedom", name: "벵에돔", tier: 2, min: 25, max: 50, where: "night", desc: "검푸른 몸의 갯바위 물고기. 밤에 경계를 풀어요.", art: { body: "#26323e", belly: "#5a6672", fin: "#1a242e", pattern: "none", len: .95, th: 1.15 } },
  { id: "b-bangeo", name: "방어", tier: 3, min: 60, max: 120, where: "sea", desc: "겨울 바다의 기름진 대물. 노란 줄이 옆구리를 가로질러요.", art: { body: "#2f5a7a", belly: "#e8eef2", fin: "#c9b22a", pattern: "finlets", pc: "#e8c93a", len: 1.15, th: .85 } },
  { id: "b-munui", name: "무늬오징어", tier: 3, min: 20, max: 45, where: "night", desc: "몸에 물결무늬가 일렁이는 오징어. 에깅 낚시의 꽃.", art: { shape: "squid", body: "#c9a89a", belly: "#f2e2da", fin: "#d9b8aa", pattern: "waves", pc: "#8a5a4a" } },
  { id: "b-samchi", name: "삼치", tier: 2, min: 60, max: 110, where: "sea", desc: "날카로운 이빨로 미끼를 끊어 가는 은빛 사냥꾼.", art: { body: "#4a6a86", belly: "#eef2f4", fin: "#3a5670", pattern: "spots", pc: "#2a4258", len: 1.25, th: .65 } },
  { id: "b-butjangeo", name: "붕장어", tier: 2, min: 50, max: 100, where: "night", desc: "밤이 되면 굴에서 나오는 길쭉한 바다 장어.", art: { shape: "eel", body: "#7a6a52", belly: "#e2d8c4", fin: "#6a5a42", th: 1.1, crest: true } },
  { id: "b-busiri", name: "부시리", tier: 4, min: 80, max: 180, where: "sea", desc: "방어의 사촌이지만 힘은 한 수 위. 지구력 끝판왕.", art: { body: "#3a6a86", belly: "#f0f4f6", fin: "#d9c23a", pattern: "finlets", pc: "#f2d84a", len: 1.2, th: .85 } },
  { id: "b-hokdom", name: "혹돔", tier: 4, min: 50, max: 100, desc: "이마에 커다란 혹이 솟은 붉은 바위 물고기.", art: { body: "#c96a5a", belly: "#f2c9b8", fin: "#a8483a", pattern: "none", len: 1, th: 1.2, hump: true } },
  { id: "b-daewangmuneo", name: "대왕문어", tier: 4, min: 100, max: 300, where: "sea", desc: "다리를 펴면 어른 키를 훌쩍 넘는 바다의 힘센 손.", art: { shape: "octo", body: "#a8483a", belly: "#f2c4b0", fin: "#b8584a", pattern: "spots", pc: "#7a2e24" } },
  { id: "b-neungseong", name: "능성어", tier: 4, min: 50, max: 90, desc: "굵은 갈색 띠를 두른 바리과 물고기. 맛이 귀해요.", art: { body: "#8a6a4a", belly: "#d9c4a8", fin: "#6a4a32", pattern: "stripes", pc: "#4a3222", len: 1.05, th: 1.05 } },
  { id: "b-dotdom", name: "돗돔", tier: 5, min: 100, max: 200, where: "sea", desc: "전설의 심해 거물. 낚으면 신문에 나요.", art: { body: "#3a4048", belly: "#8a9098", fin: "#2a3038", pattern: "stripes", pc: "#2a2e34", len: 1.1, th: 1.15, eye: 1.4 } },
  { id: "b-dageumbari", name: "다금바리", tier: 5, min: 60, max: 120, where: "night", desc: "제주 바다의 귀한 손님. 맛으로는 따라올 자가 없어요.", art: { body: "#7a5a46", belly: "#d8c0a8", fin: "#5a3e2e", pattern: "spots", pc: "#4a2e20", len: 1.05, th: 1.1, dense: true } },
  { id: "b-geumdom", name: "황금 참돔", tier: 7, min: 60, max: 110, desc: "백 년에 한 번 나타난다는 금빛 참돔. 보면 행운이 온대요.", art: { body: "#f2c230", belly: "#fff2b0", fin: "#e8a21a", pattern: "spots", pc: "#fff6d0", len: 1, th: 1.15, shimmer: true, glow: "rgba(255,216,77,.55)" } },
  { id: "b-byeolgaori", name: "별빛 가오리", tier: 7, min: 150, max: 300, where: "night", desc: "밤하늘을 등에 업은 가오리. 별빛이 반짝여요.", art: { shape: "ray", body: "#1a2450", belly: "#3a4a8a", fin: "#1a2450", pattern: "spots", pc: "#fff6c0", dense: true, glow: "rgba(120,140,255,.45)" } },
  { id: "b-haeryong", name: "바다의 용", tier: 9, min: 300, max: 800, where: "sea", desc: "깊은 바다를 지키는 전설 속 해룡. 비늘이 옥빛으로 빛나요.", model: "fish/b-haeryong.glb", pack: 6, art: { shape: "dragon", body: "#2f9a86", belly: "#bff2e0", fin: "#e8c13a", pc: "#f2e08a", th: 1.25, glow: "rgba(63,214,204,.5)" } },
  // 3D 모델 물고기 (fish/*.glb)
  ...[
    ["b-clown", "흰동가리", 0, 6, 11, "말미잘 사이에 숨어 사는 주황 줄무늬 꼬마.", "01_Clownfish", "#f07a2a", "stripes", "#ffffff"],
    ["b-goldfish", "금붕어", 0, 8, 20, "누가 바다에 풀어 줬을까? 반짝이는 금빛.", "03_Goldfish", "#f2a33a"],
    ["b-betta", "베타", 0, 5, 8, "지느러미가 드레스처럼 하늘거려요.", "13_Betta_Splendens", "#2bb0c9"],
    ["b-bluetang", "블루탱", 2, 15, 30, "새파란 몸에 노란 꼬리.", "02_BlueTang", "#2a5fc2"],
    ["b-angelfish", "엔젤피시", 2, 10, 22, "세로로 길쭉한 우아한 줄무늬.", "04_Angelfish", "#e8e2c8", "stripes", "#333333"],
    ["b-puffer", "복어", 1, 15, 40, "놀라면 동그랗게 부풀어요. 손질은 전문가에게!", "07_Pufferfish", "#e0c04a", "spots", "#6b5a2a"],
    ["b-moray", "곰치", 2, 60, 150, "바위틈에서 고개만 내밀고 있어요.", "15_Moray_Eel", "#5a7a3a"],
    ["b-lionfish", "쏠배감펭", 2, 20, 35, "화려한 지느러미에 독가시가 숨어 있어요.", "16_Red_Lionfish", "#c8402a", "stripes", "#ffffff"],
    ["b-salmon", "연어", 3, 50, 100, "강으로 돌아가는 길에 잠깐 들렀나 봐요.", "06_Atlantic_Salmon", "#d86a5a"],
    ["b-koi", "비단잉어", 2, 40, 90, "붉고 흰 무늬가 비단 같아요.", "12_Koi_Carp", "#f2f0ea", "spots", "#d8402a"],
    ["b-catfish", "큰메기", 3, 80, 200, "긴 수염을 늘어뜨린 바다의 할아버지.", "14_Giant_Catfish", "#5a5048"],
    ["b-barracuda", "꼬치고기", 2, 60, 170, "번개처럼 빠른 은빛 사냥꾼.", "18_Great_Barracuda", "#8a9aa2"],
    ["b-manta", "쥐가오리", 5, 200, 500, "바닷속을 나는 커다란 날개.", "09_MantaRay", "#2e3a4a"],
    ["b-angler", "아귀", 1, 40, 100, "깊은 바다에서 등불을 켜고 기다려요.", "10_DeepSea_Anglerfish", "#4a3a5a"],
    ["b-swordfish", "황새치", 4, 150, 400, "칼날 같은 주둥이로 물살을 가르는 검객.", "11_Swordfish", "#2a4f8a"],
    ["b-whiteshark", "백상아리", 5, 300, 600, "바다의 제왕. 부두 근처에 나타나다니!", "08_GreatWhite_Shark", "#6a7480"],
    ["b-mola", "개복치", 5, 150, 330, "느긋하게 떠다니는 거대한 원반.", "17_Ocean_Sunfish_Mola", "#9aa4ac"],
    ["b-hammerhead", "귀상어", 4, 250, 500, "망치 같은 머리로 바다를 훑어요.", "19_Hammerhead_Shark", "#6a7480"],
    ["b-arowana", "황금 아로와나", 7, 60, 110, "행운을 부르는 황금빛 용.", "20_Golden_Arowana", "#e8b83a"],
  ].map(([id, name, tier, min, max, desc, file, body, pattern, pc]) => ({ id, name, tier, min, max, desc, model: "fish/" + file + ".glb",
    art: { body, belly: "#f2efe6", fin: body, pattern: pattern || "none", pc: pc || body, len: 1, th: 1 } })),
  // v1.23 새 3D 모델 물고기 (fish/models2.json, 나중에 불러옴 · 모델이 오기 전엔 그림으로 보여요)
  ...[
    ["b-oranda", "오란다", 0, 8, 18, "머리에 혹이 몽글몽글한 꼬리 긴 금붕어. 누가 바다에 놓아줬을까요?", "08_fancy_goldfish", "#f28a3a", "spots", "#ffffff"],
    ["b-gajami", "참가자미", 1, 15, 35, "바닥에 납작 엎드려 두 눈만 굴리는 물고기.", "22_flounder", "#8a7a5a", "spots", "#5a4c34"],
    ["b-sameseogi", "삼세기", 0, 15, 30, "울퉁불퉁 못생겼지만 매운탕 맛은 일품.", "GruntSculpin", "#7a6a52", "spots", "#4a3e2e"],
    ["b-haepari", "해파리", 0, 10, 40, "둥실둥실 떠다니다 낚싯줄에 걸려 왔어요. 만지지 마세요!", "Jellyfish", "#e8b8e0"],
    ["b-ssombaengi", "쏨뱅이", 1, 15, 30, "가시가 뾰족한 붉은 바위 물고기.", "rock_fish", "#b8543a", "spots", "#7a2e20"],
    ["b-bass", "배스", 1, 25, 55, "입이 아주 큰 사냥꾼. 루어를 덥석 물어요.", "09_largemouth_bass", "#5f7a3a", "stripes", "#3a4a24"],
    ["b-rtrout", "무지개송어", 3, 30, 60, "옆구리에 무지개빛 띠가 흘러요.", "10_rainbow_trout", "#8aa86a", "spots", "#d86a7a"],
    ["b-piranha", "피라냐", 2, 15, 30, "이빨이 날카로운 은빛 물고기. 손가락 조심!", "17_piranha", "#9aa0a8", "spots", "#d8402a"],
    ["b-mulchong", "물총고기", 2, 15, 30, "물방울을 쏴서 곤충을 떨어뜨리는 명사수.", "Archerfish", "#e8e2c8", "spots", "#2a2a30"],
    ["b-gitdaedom", "깃대돔", 2, 12, 22, "등지느러미가 깃발처럼 길게 휘날려요.", "Moorishidol", "#f2e6a8", "stripes", "#1e1e24"],
    ["b-nabi", "나비고기", 2, 10, 20, "나비처럼 팔랑이는 노란 산호초 물고기.", "Butterfly_Fish", "#f2d23a", "stripes", "#ffffff"],
    ["b-kkomchi", "꼼치", 1, 30, 55, "물렁물렁한 겨울 생선. 시원한 국물의 주인공.", "black_fat_deep_sea_fish", "#3a3a44", "none", "", "night"],
    ["b-ttukji", "뚝지", 1, 20, 40, "동글동글 배에 빨판이 달린 겨울 바다의 귀염둥이.", "brown_fat_deep_sea_fish", "#8a6a4a", "spots", "#5a4430"],
    ["b-hongyeoneo", "홍연어", 3, 50, 80, "알을 낳으러 돌아갈 때 온몸이 붉게 물들어요.", "11_sockeye_salmon", "#d8402a", "none"],
    ["b-haema", "해마", 2, 8, 20, "말 머리를 닮은 물고기. 아빠가 알을 품어요.", "20_seahorse", "#e8a23a", "spots", "#b86a1a"],
    ["b-mandarin", "만다린피시", 2, 5, 8, "주황과 파랑 무늬가 물감처럼 번진 작은 보석.", "23_mandarinfish", "#2a78bb", "waves", "#f28a3a"],
    ["b-jajubok", "자주복", 2, 30, 60, "복어 중의 으뜸. 손질은 꼭 전문가에게!", "Fugu", "#5a6a7a", "spots", "#2a3440"],
    ["b-bineuldom", "비늘돔", 2, 30, 70, "부리 같은 이빨로 산호를 갉아 먹는 앵무 빛 물고기.", "Parrotfish", "#3fb8a8", "waves", "#f2a3c8"],
    ["b-eoreumdom", "어름돔", 2, 30, 60, "두툼한 입술에 점박이 무늬를 두른 따뜻한 바다 물고기.", "Sweetlips", "#e8e2c8", "spots", "#2a2a30"],
    ["b-badagaje", "바닷가재", 5, 25, 50, "커다란 집게 두 개를 휘두르며 올라와요.", "lobster", "#b8402a", "none", "", "night"],
    ["b-deungbul", "초록 등불고기", 6, 20, 45, "깊은 바다에서 초록 불빛을 내며 먹이를 꾀어요.", "green_deep_sea_fish", "#3f8a5a", "spots", "#bff2a0", "sea"],
    ["b-bulgeunsimhae", "붉은 심해어", 6, 25, 50, "빛이 닿지 않는 곳에선 붉은색이 보이지 않는대요.", "red_deep_sea_fish", "#a8302a", "none", "", "sea"],
    ["b-borattukji", "보라 뚝지", 2, 20, 45, "깊은 바다에 사는 뚝지의 보랏빛 사촌.", "purple_fat_deep_sea_fish", "#7a4a9a", "spots", "#4a2a6a", "sea"],
    ["b-silverarowana", "은빛 아로와나", 7, 60, 110, "물 위로 뛰어올라 먹이를 낚아채는 은빛 용.", "25_silver_arowana", "#c9d3da", "none"],
    ["b-cheongsari", "청새리상어", 4, 150, 300, "푸른 등을 가진 날렵한 먼바다 상어.", "Shark", "#3a6a9a", "none", "", "sea"],
    ["b-chilheuk", "칠흑 심해어", 6, 40, 90, "이빨이 바늘처럼 늘어선 깊은 바다의 그림자.", "black_deep_sea_fish", "#1e1e24", "none", "", "sea"],
    ["b-borasimhae", "보라 심해어", 6, 40, 90, "어둠 속에서 보랏빛으로 은은하게 빛나요.", "purple_deep_sea_fish", "#6a3a8a", "spots", "#c9a8f2", "sea"],
    ["b-cheolgap", "철갑상어", 5, 100, 300, "공룡 시대부터 살아온 갑옷 입은 물고기.", "Sturgeon", "#6a7480", "spots", "#3a4048"],
    ["b-topgaori", "톱가오리", 5, 200, 500, "톱날 같은 주둥이로 모래 속 먹이를 찾아요.", "Sawfish", "#8a8a7a", "none", "", "sea"],
    ["b-daewangojing", "대왕오징어", 4, 300, 900, "심해의 거인. 눈이 축구공만 하대요.", "squid", "#c9785a", "spots", "#8a3a2a", "sea"],
    ["b-ilgak", "일각고래", 5, 400, 600, "긴 뿔 하나를 가진 북쪽 바다의 전설. 어쩌다 여기까지 왔을까요?", "Narwhal", "#9aa8b0", "spots", "#5a6870", "sea"],
  ].map(([id, name, tier, min, max, desc, file, body, pattern, pc, where]) => ({ id, name, tier, min, max, desc, ...(where ? { where } : {}), model: "fish/" + file + ".glb", pack: 2,
    art: { body, belly: "#f2efe6", fin: body, pattern: pattern || "none", pc: pc || body, len: 1, th: 1 } })),
  // v1.23 새 그림 물고기 (우리 바다 물고기)
  { id: "b-jeoneo", name: "전어", tier: 0, min: 15, max: 25, where: "dawn", desc: "가을 전어 굽는 냄새에 집 나간 며느리도 돌아온대요.", art: { body: "#6f8fa0", belly: "#eef2f2", fin: "#5a7686", pattern: "spots", pc: "#3a4a56", len: 1, th: .85 } },
  { id: "b-myeolchi", name: "멸치", tier: 0, min: 5, max: 12, desc: "작아도 바다의 기본. 떼로 몰려다녀요.", art: { body: "#9ab8c8", belly: "#f4f8f8", fin: "#8aa6b6", pattern: "stripes", pc: "#c9d8e0", len: 1.1, th: .55 } },
  { id: "b-kkongchi", name: "꽁치", tier: 0, min: 25, max: 35, desc: "길쭉한 몸에 뾰족한 주둥이. 구우면 기름이 자글자글.", art: { body: "#3a5a7a", belly: "#eef2f4", fin: "#2a4660", pattern: "finlets", pc: "#e8c93a", len: 1.25, th: .5, bill: true } },
  { id: "b-jeongeori", name: "정어리", tier: 0, min: 15, max: 25, desc: "옆구리에 검은 점이 일곱 개쯤 줄지어 있어요.", art: { body: "#4a7a9a", belly: "#f2f6f6", fin: "#3a6680", pattern: "spots", pc: "#1e2a34", len: 1.05, th: .7 } },
  { id: "b-nolraegi", name: "놀래기", tier: 0, min: 15, max: 30, desc: "알록달록한 갯바위 단골. 이름처럼 잘 놀라요.", art: { body: "#5aa86a", belly: "#e8f2d8", fin: "#d86a5a", pattern: "waves", pc: "#2a78bb", len: 1, th: .85 } },
  { id: "b-yeolgi", name: "열기", tier: 1, min: 15, max: 30, where: "night", desc: "불볼락이라고도 해요. 밤에 떼로 몰려와요.", art: { body: "#d8784a", belly: "#f2d0b0", fin: "#c25a3a", pattern: "spots", pc: "#a8402a", len: .95, th: 1, eye: 1.35 } },
  { id: "b-chamjogi", name: "참조기", tier: 1, min: 20, max: 35, desc: "노란 배가 반짝이는 굴비의 주인공.", art: { body: "#c9b26a", belly: "#f2d84a", fin: "#a8904a", pattern: "none", len: 1.05, th: .85 } },
  { id: "b-imyeonsu", name: "임연수어", tier: 1, min: 30, max: 50, desc: "굵은 줄무늬가 다섯 개. 껍질 쌈이 별미예요.", art: { body: "#8a9a6a", belly: "#eef0e0", fin: "#6a7a4a", pattern: "stripes", pc: "#3a4428", len: 1.1, th: .8 } },
  { id: "b-hwangeo", name: "황어", tier: 1, min: 30, max: 45, where: "dawn", desc: "봄이면 붉은 띠를 두르고 강을 거슬러 올라요.", art: { body: "#6a7a86", belly: "#f2e6d8", fin: "#d8584a", pattern: "stripes", pc: "#e8784a", len: 1.1, th: .8 } },
  { id: "b-mineo", name: "민어", tier: 3, min: 50, max: 100, desc: "여름 보양식의 왕. 부레까지 버릴 게 없어요.", art: { body: "#a89a7a", belly: "#f0e8d8", fin: "#8a7a5a", pattern: "none", len: 1.15, th: .9 } },
  { id: "b-daegu", name: "대구", tier: 3, min: 50, max: 90, where: "sea", desc: "입이 커서 대구. 한겨울 먼바다에서 올라와요.", art: { body: "#8a8a6a", belly: "#efece0", fin: "#6a6a4a", pattern: "spots", pc: "#5a5a3a", len: 1.1, th: .95 } },
  { id: "b-hongeo", name: "홍어", tier: 2, min: 60, max: 120, where: "dawn", desc: "마름모꼴 가오리. 삭히면 코가 뻥 뚫려요.", art: { shape: "ray", body: "#8a6a5a", belly: "#f2e2d8", fin: "#8a6a5a", pattern: "spots", pc: "#5a3e30" } },
  { id: "b-daebangeo", name: "대방어", tier: 4, min: 90, max: 150, where: "sea", desc: "겨울 바다를 주름잡는 10kg 넘는 방어. 기름이 꽉 찼어요.", art: { body: "#2a4a6a", belly: "#eef2f6", fin: "#c9b22a", pattern: "finlets", pc: "#f2d84a", len: 1.2, th: .95 } },
];
// v1.72 신규 어종 96종 — 물고기 200종 로스터 (오프라인 제작 3D 모델 포함)
BUILTIN.push(
  { id: "b-doroomook", name: "도루묵", tier: 0, min: 15, max: 25, desc: "겨울 동해의 선물. 알이 톡톡 터져요.", model: "fish/b-doroomook.glb", pack: 4, art: { body: "#9aa8a0", belly: "#e8ece8", fin: "#7c8a84", len: 1, th: 1.0 } },
  { id: "b-yangmiri", name: "양미리", tier: 0, min: 12, max: 20, desc: "가늘고 긴 몸. 구워 먹으면 고소해요.", model: "fish/b-yangmiri.glb", pack: 4, art: { body: "#b8c4b0", belly: "#eef2e6", fin: "#9aa88f", len: 1, th: 1.0 } },
  { id: "b-borimyeol", name: "보리멸", tier: 0, min: 10, max: 18, desc: "모래 속에 숨는 작은 물고기.", model: "fish/b-borimyeol.glb", pack: 4, art: { body: "#c2b090", belly: "#efe6d0", fin: "#a08c64", pattern: "spots", pc: "#8a764f", len: 1, th: 1.0 } },
  { id: "b-bingeo", name: "빙어", tier: 0, min: 8, max: 15, desc: "겨울 얼음낚시의 주인공. 투명한 몸이 예뻐요.", model: "fish/b-bingeo.glb", pack: 4, art: { body: "#cfdde2", belly: "#f6fbfc", fin: "#b9ccd2", len: 1, th: 1.0 } },
  { id: "b-mikkuraji", name: "미꾸라지", tier: 0, min: 10, max: 20, desc: "논과 개울의 미끈이. 잡기가 쉽지 않아요.", model: "fish/b-mikkuraji.glb", pack: 4, art: { shape: "eel", body: "#7a6a4f", belly: "#c9b896", fin: "#66583f", len: 1, th: 1.0 } },
  { id: "b-moraemuji", name: "모래무지", tier: 0, min: 8, max: 15, desc: "모래 바닥에 배를 깔고 쉬는 민물고기.", model: "fish/b-moraemuji.glb", pack: 4, art: { body: "#b3a284", belly: "#ece2cc", fin: "#94835f", pattern: "spots", pc: "#7d6c4e", len: 1, th: 1.0 } },
  { id: "b-swiri", name: "쉬리", tier: 0, min: 6, max: 12, desc: "맑은 물에만 사는 작은 보석 같은 물고기.", model: "fish/b-swiri.glb", pack: 4, art: { body: "#8fae6d", belly: "#e6efd8", fin: "#74955a", pattern: "spots", pc: "#5c7f45", len: 1, th: 1.0 } },
  { id: "b-dongsari", name: "동사리", tier: 0, min: 8, max: 15, where: "night", desc: "밤에 돌아다니는 작은 민물 맹수.", model: "fish/b-dongsari.glb", pack: 4, art: { body: "#6d7a56", belly: "#d8dcc4", fin: "#55613f", pattern: "spots", pc: "#47543a", len: 1, th: 1.0 } },
  { id: "b-baengeo", name: "뱅어", tier: 0, min: 5, max: 10, desc: "뼈째 먹는 투명한 실 같은 물고기.", model: "fish/b-baengeo.glb", pack: 4, art: { body: "#dfe9ea", belly: "#ffffff", fin: "#c9d8da", len: 1, th: 1.0 } },
  { id: "b-silchi", name: "실치", tier: 0, min: 4, max: 8, desc: "봄 바다의 실 같은 치어 무리.", model: "fish/b-silchi.glb", pack: 4, art: { body: "#e6eeee", belly: "#ffffff", fin: "#ccdcdc", len: 1, th: 1.0 } },
  { id: "b-cheongeo", name: "청어", tier: 0, min: 20, max: 35, desc: "은빛 비늘이 반짝이는 떼 물고기.", model: "fish/b-cheongeo.glb", pack: 4, art: { body: "#5d7f96", belly: "#e8eef0", fin: "#47687e", pattern: "waves", pc: "#33505f", len: 1, th: 1.0 } },
  { id: "b-baendaengi", name: "밴댕이", tier: 0, min: 10, max: 18, desc: "젓갈로 유명한 작은 생선.", model: "fish/b-baendaengi.glb", pack: 4, art: { body: "#a8b6a4", belly: "#eef0e2", fin: "#87977f", len: 1, th: 1.0 } },
  { id: "b-ungeo", name: "웅어", tier: 0, min: 20, max: 40, where: "dawn", desc: "봄에 강을 거슬러 오르는 은빛 물고기.", model: "fish/b-ungeo.glb", pack: 4, art: { body: "#b9c2c9", belly: "#f2f4f2", fin: "#98a4ab", len: 1, th: 1.0 } },
  { id: "b-bedorachi", name: "베도라치", tier: 0, min: 10, max: 20, desc: "바위틈에 숨는 길쭉한 물고기.", model: "fish/b-bedorachi.glb", pack: 4, art: { shape: "eel", body: "#a8895e", belly: "#e8dcc2", fin: "#8a6c42", pattern: "spots", pc: "#7d6240", len: 1, th: 1.0 } },
  { id: "b-byeongeo", name: "병어", tier: 1, min: 20, max: 35, desc: "납작하고 은빛 도는 고급 생선.", model: "fish/b-byeongeo.glb", pack: 4, art: { body: "#c8ccd2", belly: "#f0f2f4", fin: "#a8adb6", len: 1, th: 0.55 } },
  { id: "b-gapojingeo", name: "갑오징어", tier: 1, min: 20, max: 40, desc: "갑옷 같은 뼈를 가진 오징어. 먹물이 진해요.", model: "fish/b-gapojingeo.glb", pack: 4, art: { shape: "squid", body: "#8a6a4e", belly: "#e6d8c2", fin: "#75573d", pattern: "spots", pc: "#5f4630", len: 1, th: 1.0 } },
  { id: "b-hanchi", name: "한치", tier: 1, min: 15, max: 30, where: "night", desc: "여름밤의 별미. 짧고 통통한 오징어.", model: "fish/b-hanchi.glb", pack: 4, art: { shape: "squid", body: "#d8cfc4", belly: "#f6f1e8", fin: "#c2b4a4", len: 1, th: 1.0 } },
  { id: "b-seongdae", name: "성대", tier: 1, min: 20, max: 40, desc: "날개 같은 지느러미로 바다를 나는 물고기.", model: "fish/b-seongdae.glb", pack: 4, art: { body: "#c26a5a", belly: "#f0d8cc", fin: "#a04a3e", pattern: "stripes", pc: "#7d3a2e", len: 1, th: 1.0 } },
  { id: "b-mulmegi", name: "물메기", tier: 1, min: 25, max: 50, desc: "물컹한 몸, 시원한 탕의 주인공.", model: "fish/b-mulmegi.glb", pack: 4, art: { body: "#9a8f7a", belly: "#e2dccc", fin: "#7d7260", pattern: "spots", pc: "#6b6050", len: 1, th: 1.0 } },
  { id: "b-seodae", name: "서대", tier: 1, min: 20, max: 35, desc: "혀처럼 납작한 가자미 친척.", model: "fish/b-seodae.glb", pack: 4, art: { shape: "flat", body: "#b09a72", belly: "#eadfc6", fin: "#937c56", pattern: "spots", pc: "#77603e", len: 1, th: 1.0 } },
  { id: "b-bakdae", name: "박대", tier: 1, min: 20, max: 35, desc: "껍질째 구우면 일품인 납작 생선.", model: "fish/b-bakdae.glb", pack: 4, art: { shape: "flat", body: "#a89468", belly: "#e6dabb", fin: "#87714c", len: 1, th: 1.0 } },
  { id: "b-munchi", name: "문치가자미", tier: 1, min: 25, max: 45, desc: "점박이 무늬의 고급 가자미.", model: "fish/b-munchi.glb", pack: 4, art: { shape: "flat", body: "#8f7c58", belly: "#ddd0ae", fin: "#76643f", pattern: "spots", pc: "#5f4e30", len: 1, th: 1.0 } },
  { id: "b-yonggajami", name: "용가자미", tier: 1, min: 25, max: 45, desc: "줄무늬가 선명한 가자미.", model: "fish/b-yonggajami.glb", pack: 4, art: { shape: "flat", body: "#97835e", belly: "#e2d4b0", fin: "#7d6a45", pattern: "stripes", pc: "#66552f", len: 1, th: 1.0 } },
  { id: "b-daeha", name: "대하", tier: 1, min: 15, max: 25, desc: "가을 전어와 겨루는 큰 새우.", model: "fish/b-daeha.glb", pack: 4, art: { body: "#d88a6a", belly: "#f6e0d2", fin: "#c06a4c", len: 1, th: 1.0 } },
  { id: "b-kkotsaeu", name: "꽃새우", tier: 1, min: 8, max: 15, desc: "꽃처럼 붉은 작은 새우.", model: "fish/b-kkotsaeu.glb", pack: 4, art: { body: "#d86a7a", belly: "#f8dde0", fin: "#bc4c5c", len: 1, th: 1.0 } },
  { id: "b-gul", name: "굴", tier: 1, min: 5, max: 12, desc: "바다의 우유. 바위에 붙어 살아요.", model: "fish/b-gul.glb", pack: 4, art: { shape: "clam", body: "#8d8578", belly: "#efe9dc", fin: "#6f675c", len: 1, th: 1.0 } },
  { id: "b-meongge", name: "멍게", tier: 1, min: 8, max: 15, desc: "바다 향이 입안 가득 퍼지는 해산물.", model: "fish/b-meongge.glb", pack: 4, art: { shape: "clam", body: "#d8734a", belly: "#f2b183", fin: "#b8552f", len: 1, th: 1.0 } },
  { id: "b-sora", name: "소라", tier: 1, min: 8, max: 15, desc: "쫄깃한 뿔소라. 뿔이 멋져요.", model: "fish/b-sora.glb", pack: 4, art: { shape: "clam", body: "#7d7466", belly: "#e8e0cf", fin: "#5f574b", len: 1, th: 1.0 } },
  { id: "b-geumtae", name: "금태", tier: 2, min: 25, max: 45, desc: "눈볼대. 금빛 눈이 부의 상징이에요.", model: "fish/b-geumtae.glb", pack: 4, art: { body: "#c05a44", belly: "#f0d4c4", fin: "#a04a38", len: 1, th: 1.0 } },
  { id: "b-okdom", name: "옥돔", tier: 2, min: 25, max: 40, desc: "분홍빛 비늘의 귀한 생선.", model: "fish/b-okdom.glb", pack: 4, art: { body: "#d88a94", belly: "#f8e2e0", fin: "#bc6a76", len: 1, th: 1.0 } },
  { id: "b-ginkkoribenge", name: "긴꼬리벵에돔", tier: 2, min: 30, max: 50, desc: "꼬리가 긴 벵에돔의 친척.", model: "fish/b-ginkkoribenge.glb", pack: 4, art: { body: "#7d8a94", belly: "#e2e8ea", fin: "#626e78", pattern: "stripes", pc: "#4c565e", len: 1, th: 1.0 } },
  { id: "b-maljwichi", name: "말쥐치", tier: 2, min: 25, max: 40, desc: "쫄깃한 껍질이 별미인 쥐치.", model: "fish/b-maljwichi.glb", pack: 4, art: { body: "#9aa48e", belly: "#e6ead9", fin: "#7d8770", len: 1, th: 1.0 } },
  { id: "b-gaekjuri", name: "객주리", tier: 2, min: 30, max: 50, desc: "옆으로 납작한 은빛 물고기.", model: "fish/b-gaekjuri.glb", pack: 4, art: { body: "#b9c2c4", belly: "#f0f2ee", fin: "#9aa4a6", len: 1, th: 1.0 } },
  { id: "b-silgogi", name: "실고기", tier: 2, min: 15, max: 25, desc: "바늘처럼 가늘고 긴 물고기.", model: "fish/b-silgogi.glb", pack: 4, art: { shape: "eel", body: "#c2b490", belly: "#eee6ce", fin: "#a08e64", len: 1, th: 1.0 } },
  { id: "b-yongchi", name: "용치놀래기", tier: 2, min: 20, max: 35, desc: "용의 이빨을 닮은 놀래기.", model: "fish/b-yongchi.glb", pack: 4, art: { body: "#7a9a6d", belly: "#e0ecd2", fin: "#5f7f54", pattern: "spots", pc: "#49663f", len: 1, th: 1.0 } },
  { id: "b-hobakdom", name: "호박돔", tier: 2, min: 25, max: 40, desc: "호박색으로 물드는 돔.", model: "fish/b-hobakdom.glb", pack: 4, art: { body: "#d88f4a", belly: "#f8e3c2", fin: "#bc7434", len: 1, th: 1.0 } },
  { id: "b-junchi", name: "준치", tier: 3, min: 30, max: 55, desc: "썩어도 준치라는 그 생선.", model: "fish/b-junchi.glb", pack: 4, art: { body: "#aebf9e", belly: "#eef2e2", fin: "#8fa37e", len: 1, th: 1.0 } },
  { id: "b-bulkbari", name: "붉바리", tier: 3, min: 30, max: 60, desc: "붉은 바리. 횟감의 귀족.", model: "fish/b-bulkbari.glb", pack: 4, art: { body: "#b84a3c", belly: "#f0c8bc", fin: "#9c382c", pattern: "spots", pc: "#7d2a20", len: 1, th: 1.0 } },
  { id: "b-jabari", name: "자바리", tier: 3, min: 40, max: 80, desc: "제주에서 다금바리와 겨루는 바리.", model: "fish/b-jabari.glb", pack: 4, art: { body: "#6e6258", belly: "#d8d0c2", fin: "#574c42", pattern: "spots", pc: "#453b32", len: 1, th: 1.0 } },
  { id: "b-jaetbangeo", name: "잿방어", tier: 3, min: 50, max: 100, desc: "방어와 부시리 사이의 잿빛 사냥꾼.", model: "fish/b-jaetbangeo.glb", pack: 4, art: { body: "#7d8894", belly: "#e4e8ea", fin: "#626c76", len: 1, th: 1.0 } },
  { id: "b-hwangdarangeo", name: "황다랑어", tier: 3, min: 100, max: 200, where: "sea", desc: "노란 지느러미의 다랑어.", model: "fish/b-hwangdarangeo.glb", pack: 4, art: { body: "#4a6d9c", belly: "#eef0e8", fin: "#d8a83a", len: 1, th: 1.0 } },
  { id: "b-nundarangeo", name: "눈다랑어", tier: 3, min: 100, max: 220, where: "sea", desc: "큰 눈의 다랑어. 심해에서 헤엄쳐요.", model: "fish/b-nundarangeo.glb", pack: 4, art: { body: "#42557a", belly: "#e8e8e2", fin: "#33455f", len: 1, th: 1.0 } },
  { id: "b-gadarangeo", name: "가다랑어", tier: 3, min: 40, max: 80, where: "sea", desc: "가쓰오부시의 그 생선. 떼로 다녀요.", model: "fish/b-gadarangeo.glb", pack: 4, art: { body: "#4a6d8c", belly: "#eef0ea", fin: "#385a76", pattern: "stripes", pc: "#2c4a63", len: 1, th: 1.0 } },
  { id: "b-mansaegi", name: "만새기", tier: 3, min: 100, max: 180, where: "sea", desc: "창처럼 긴 부리의 바다 사냥꾼.", model: "fish/b-mansaegi.glb", pack: 4, art: { body: "#3f7d6a", belly: "#dceee4", fin: "#2f6656", len: 1, th: 1.0 } },
  { id: "b-dotsoechi", name: "돛새치", tier: 3, min: 150, max: 250, where: "sea", desc: "돛 같은 등지느러미의 고속 사냥꾼.", model: "fish/b-dotsoechi.glb", pack: 4, art: { body: "#3a5a8c", belly: "#dfe8f2", fin: "#2c4468", len: 1, th: 1.0 } },
  { id: "b-eundaegu", name: "은대구", tier: 3, min: 50, max: 100, where: "sea", desc: "메로로 불리는 심해의 고급어.", model: "fish/b-eundaegu.glb", pack: 4, art: { body: "#5c6658", belly: "#e6e8da", fin: "#49523f", len: 1, th: 1.0 } },
  { id: "b-hwando", name: "환도상어", tier: 3, min: 200, max: 400, where: "sea", desc: "꼬리가 몸만큼 긴 상어.", model: "fish/b-hwando.glb", pack: 4, art: { body: "#6d7f96", belly: "#e8ecef", fin: "#55677c", len: 1, th: 1.0 } },
  { id: "b-chammuneo", name: "참문어", tier: 3, min: 50, max: 120, desc: "가장 흔하고 가장 영리한 큰 문어.", model: "fish/b-chammuneo.glb", pack: 5, art: { shape: "octo", body: "#9c5a44", belly: "#eccfc0", fin: "#84503c", pattern: "spots", pc: "#6e3c2a", len: 1, th: 1.0 } },
  { id: "b-bakhaji", name: "박하지", tier: 3, min: 10, max: 20, desc: "돌 틈의 작은 게. 국물이 시원해요.", model: "fish/b-bakhaji.glb", pack: 5, art: { shape: "crab", body: "#a85a3c", belly: "#f0d8c4", fin: "#8c462c", len: 1, th: 1.0 } },
  { id: "b-cheongge", name: "청게", tier: 3, min: 15, max: 25, desc: "푸른 집게의 게.", model: "fish/b-cheongge.glb", pack: 5, art: { shape: "crab", body: "#4a7d8c", belly: "#dcebe8", fin: "#38626e", len: 1, th: 1.0 } },
  { id: "b-jeonbok", name: "전복", tier: 3, min: 10, max: 20, desc: "바다의 황제. 비싼 데는 이유가 있어요.", model: "fish/b-jeonbok.glb", pack: 5, art: { shape: "clam", body: "#6d6250", belly: "#e8dfc8", fin: "#554c3c", len: 1, th: 1.0 } },
  { id: "b-haesam", name: "해삼", tier: 3, min: 15, max: 30, desc: "바다의 인삼.", model: "fish/b-haesam.glb", pack: 5, art: { body: "#4e4a42", belly: "#77705f", fin: "#423e36", pattern: "spots", pc: "#8a8272", len: 1, th: 1.0 } },
  { id: "b-kijogae", name: "키조개", tier: 3, min: 20, max: 35, desc: "부채처럼 큰 조개. 관자가 일품.", model: "fish/b-kijogae.glb", pack: 5, art: { shape: "clam", body: "#8a7a5c", belly: "#efe6ce", fin: "#6e5f45", len: 1, th: 1.0 } },
  { id: "b-heuksoechi", name: "흑새치", tier: 4, min: 250, max: 450, where: "sea", desc: "검푸른 거구의 새치.", model: "fish/b-heuksoechi.glb", pack: 5, art: { body: "#2e3a55", belly: "#c8d2de", fin: "#232c42", len: 1, th: 1.0 } },
  { id: "b-daewangbari", name: "대왕바리", tier: 4, min: 100, max: 250, desc: "바리 중의 왕. 어른만 해요.", model: "fish/b-daewangbari.glb", pack: 5, art: { body: "#7d7264", belly: "#ddd5c4", fin: "#665c4e", pattern: "spots", pc: "#574e40", len: 1, th: 1.0 } },
  { id: "b-cheongsangari", name: "청상아리", tier: 4, min: 200, max: 400, where: "sea", desc: "가장 빠른 상어.", model: "fish/b-cheongsangari.glb", pack: 5, art: { body: "#4a7d9c", belly: "#eef2f4", fin: "#38657f", len: 1, th: 1.0 } },
  { id: "b-beomsangeo", name: "범상어", tier: 4, min: 300, max: 550, where: "sea", desc: "호랑이 무늬의 바다 맹수.", model: "fish/b-beomsangeo.glb", pack: 5, art: { body: "#8c7a5c", belly: "#efe8d8", fin: "#71603f", pattern: "stripes", pc: "#5c4c2c", len: 1, th: 1.0 } },
  { id: "b-taimen", name: "타이멘", tier: 4, min: 100, max: 200, desc: "민물고기의 왕. 연어의 거인 친척.", model: "fish/b-taimen.glb", pack: 5, art: { body: "#8c6a52", belly: "#efe2d2", fin: "#d8734a", pattern: "spots", pc: "#6e4c34", len: 1, th: 1.0 } },
  { id: "b-jajeongaengi", name: "자전갱이", tier: 4, min: 60, max: 170, where: "sea", desc: "자이언트 트레발리. 방파제를 공포에 떨게 해요.", model: "fish/b-jajeongaengi.glb", pack: 5, art: { body: "#7d94a8", belly: "#e8eef2", fin: "#5c748c", len: 1, th: 1.0 } },
  { id: "b-gaetjangeo", name: "갯장어", tier: 4, min: 100, max: 200, desc: "여름 보양식의 제왕. 이빨이 날카로워요.", model: "fish/b-gaetjangeo.glb", pack: 5, art: { shape: "eel", body: "#8a7a62", belly: "#e6dcc6", fin: "#71634c", len: 1, th: 1.0 } },
  { id: "b-gamulchi", name: "가물치", tier: 4, min: 60, max: 120, desc: "민물의 무법자. 생명력이 질겨요.", model: "fish/b-gamulchi.glb", pack: 5, art: { body: "#5c6650", belly: "#d8dcc8", fin: "#47523c", pattern: "spots", pc: "#39422c", len: 1, th: 1.0 } },
  { id: "b-ssogari", name: "쏘가리", tier: 4, min: 30, max: 60, desc: "민물 횟감의 황제.", model: "fish/b-ssogari.glb", pack: 5, art: { body: "#b8924a", belly: "#f2e6c4", fin: "#9c7834", pattern: "spots", pc: "#7d5c24", len: 1, th: 1.0 } },
  { id: "b-kingyeoneo", name: "킹연어", tier: 4, min: 80, max: 150, where: "dawn", desc: "연어 중의 왕. 강을 거슬러 올라요.", model: "fish/b-kingyeoneo.glb", pack: 5, art: { body: "#9aa8a4", belly: "#f2e8e2", fin: "#78847f", pattern: "spots", pc: "#5c6a64", len: 1, th: 1.0 } },
  { id: "b-gireumchi", name: "기름치", tier: 4, min: 80, max: 180, where: "sea", desc: "버터처럼 기름진 심해어. 많이 먹으면 안 돼요.", model: "fish/b-gireumchi.glb", pack: 5, art: { body: "#7a6f5e", belly: "#e8e2d2", fin: "#655c4c", len: 1, th: 1.0 } },
  { id: "b-manta", name: "만타가오리", tier: 5, min: 300, max: 600, where: "sea", desc: "날개로 날듯 헤엄치는 거대한 가오리.", model: "fish/b-manta.glb", pack: 5, art: { shape: "ray", body: "#4a4a52", belly: "#e8e8e8", fin: "#3a3a42", pattern: "spots", pc: "#d8d8d8", len: 1, th: 1.0 } },
  { id: "b-greenland", name: "그린란드상어", tier: 5, min: 250, max: 500, where: "sea", desc: "수백 년을 산다는 얼음 바다의 상어.", model: "fish/b-greenland.glb", pack: 5, art: { body: "#5e6d5a", belly: "#d8dccf", fin: "#4a5744", len: 1, th: 1.0 } },
  { id: "b-piraruku", name: "피라루쿠", tier: 5, min: 200, max: 300, desc: "아마존의 붉은 거인. 민물 최대급.", model: "fish/b-piraruku.glb", pack: 5, art: { body: "#8c5a44", belly: "#e8d0bc", fin: "#c23c2c", pattern: "spots", pc: "#6e4230", len: 1, th: 1.2 } },
  { id: "b-alligatorgar", name: "앨리게이터가아", tier: 5, min: 150, max: 250, desc: "악어 주둥이의 고대 물고기.", model: "fish/b-alligatorgar.glb", pack: 5, art: { body: "#6d7a56", belly: "#e2e6d2", fin: "#55613f", pattern: "spots", pc: "#454f30", len: 1, th: 1.0 } },
  { id: "b-mekong", name: "메콩메기", tier: 5, min: 200, max: 300, desc: "강의 거인. 어른 셋 무게예요.", model: "fish/b-mekong.glb", pack: 5, art: { body: "#8d9296", belly: "#e8eae6", fin: "#71767a", len: 1, th: 1.15 } },
  { id: "b-colossal", name: "콜로설오징어", tier: 5, min: 400, max: 900, where: "sea", desc: "대왕오징어보다 무거운 남극의 거물.", model: "fish/b-colossal.glb", pack: 5, art: { shape: "squid", body: "#a83c46", belly: "#e8c8c4", fin: "#8c2f38", len: 1, th: 1.0 } },
  { id: "b-kingcrab", name: "킹크랩", tier: 5, min: 100, max: 180, where: "sea", desc: "다리를 펴면 어른 키. 게 중의 왕.", model: "fish/b-kingcrab.glb", pack: 5, art: { shape: "crab", body: "#b84a34", belly: "#f0d0c0", fin: "#9c3a28", len: 1, th: 1.0 } },
  { id: "b-opah", name: "오파", tier: 5, min: 100, max: 200, where: "sea", desc: "온몸이 화려한 심해의 보석.", model: "fish/b-opah.glb", pack: 5, art: { body: "#c25a6e", belly: "#f2d8ce", fin: "#e8e2da", pattern: "spots", pc: "#f2f2f2", len: 1, th: 0.55 } },
  { id: "b-goblin", name: "고블린상어", tier: 6, min: 250, max: 400, where: "night", desc: "이마의 검이 튀어나오는 분홍 상어.", model: "fish/b-goblin.glb", pack: 5, art: { body: "#c98a94", belly: "#f2dde0", fin: "#a86a74", len: 1, th: 1.0 } },
  { id: "b-jureum", name: "주름상어", tier: 6, min: 150, max: 200, where: "night", desc: "뱀처럼 긴 고대 상어.", model: "fish/b-jureum.glb", pack: 5, art: { shape: "eel", body: "#5e5248", belly: "#8a7c6c", fin: "#4a4038", len: 1, th: 1.0 } },
  { id: "b-chorongagwi", name: "초롱아귀", tier: 6, min: 20, max: 120, where: "night", desc: "빛나는 미끼로 사냥하는 심해 아귀.", model: "fish/b-chorongagwi.glb", pack: 5, art: { body: "#4a4258", belly: "#6e6480", fin: "#38324a", len: 1, th: 1.0 } },
  { id: "b-yuryeongsangeo", name: "유령상어", tier: 6, min: 100, max: 150, where: "night", desc: "투명한 눈의 키메라.", model: "fish/b-yuryeongsangeo.glb", pack: 5, art: { body: "#9aa8b8", belly: "#e2e8ee", fin: "#7d8a99", len: 1, th: 1.0 } },
  { id: "b-megamouth", name: "메가마우스상어", tier: 6, min: 400, max: 550, where: "night", desc: "거대한 입의 수수께끼 상어. 목격담이 드물어요.", model: "fish/b-megamouth.glb", pack: 5, art: { body: "#6e6258", belly: "#d8d0c2", fin: "#574c40", len: 1, th: 1.0 } },
  { id: "b-puliphaeryong", name: "풀잎해룡", tier: 6, min: 25, max: 40, where: "night", desc: "해초로 위장한 바다의 용.", model: "fish/b-puliphaeryong.glb", pack: 5, art: { shape: "dragon", body: "#7da86d", belly: "#dcecc9", fin: "#5f8a54", len: 1, th: 1.0 } },
  { id: "b-tuguge", name: "투구게", tier: 6, min: 40, max: 70, where: "night", desc: "4억 년을 살아남은 살아있는 화석.", model: "fish/b-tuguge.glb", pack: 5, art: { shape: "crab", body: "#7d6a4e", belly: "#d8ccb0", fin: "#655538", len: 1, th: 1.0 } },
  { id: "b-daewangdeunggak", name: "대왕등각류", tier: 6, min: 30, max: 50, where: "night", desc: "심해의 거대한 쥐며느리.", model: "fish/b-daewangdeunggak.glb", pack: 5, art: { shape: "crab", body: "#9a938a", belly: "#d8d4cc", fin: "#7d766e", len: 1, th: 1.0 } },
  { id: "b-goldbungeo", name: "황금 붕어", tier: 7, min: 15, max: 35, desc: "온몸이 황금으로 빛나는 붕어. 행운의 상징.", model: "fish/b-goldbungeo.glb", pack: 5, art: { body: "#e8b83a", belly: "#fbeec2", fin: "#d8a82a", len: 1, th: 1.0 } },
  { id: "b-dalbit", name: "달빛 해파리", tier: 7, min: 30, max: 80, where: "night", desc: "달빛을 머금고 빛나는 해파리.", model: "fish/b-dalbit.glb", pack: 5, art: { body: "#cfd8f2", belly: "#f2f4ff", fin: "#aebadd", len: 1, th: 1.0 } },
  { id: "b-hongryong", name: "홍룡 아로와나", tier: 7, min: 60, max: 90, desc: "붉은 용의 비늘을 가진 관상의 왕.", model: "fish/b-hongryong.glb", pack: 5, art: { body: "#c23c2e", belly: "#f2c8b8", fin: "#a82f24", len: 1, th: 0.9 } },
  { id: "b-baekgeum", name: "백금 잉어", tier: 7, min: 40, max: 80, where: "dawn", desc: "백금으로 빚은 듯한 잉어.", model: "fish/b-baekgeum.glb", pack: 5, art: { body: "#e8e6df", belly: "#fbfaf6", fin: "#d8d4c8", len: 1, th: 1.0 } },
  { id: "b-unicorn", name: "유니콘 상어", tier: 7, min: 200, max: 350, where: "night", desc: "이마에 뿔이 돋은 전설의 상어.", model: "fish/b-unicorn.glb", pack: 5, art: { body: "#8f7fb8", belly: "#e6e0f2", fin: "#726096", len: 1, th: 1.0 } },
  { id: "b-nalgaehaema", name: "날개 해마", tier: 7, min: 10, max: 25, where: "night", desc: "하늘을 나는 날개가 달린 해마.", model: "fish/b-nalgaehaema.glb", pack: 5, art: { shape: "dragon", body: "#d8a83a", belly: "#fbeec2", fin: "#e8c13a", len: 1, th: 1.0 } },
  { id: "b-kraken", name: "심연의 크라켄", tier: 8, min: 800, max: 2000, where: "night", desc: "심연에서 배를 끌어당기는 전설의 괴수.", model: "fish/b-kraken.glb", pack: 6, art: { shape: "octo", body: "#5e2f4a", belly: "#8a5570", fin: "#472238", len: 1, th: 1.0 } },
  { id: "b-yongingeo", name: "용이 된 잉어", tier: 8, min: 300, max: 700, where: "dawn", desc: "천 년을 수행해 용이 된 잉어.", model: "fish/b-yongingeo.glb", pack: 6, art: { shape: "dragon", body: "#d8b13a", belly: "#f8ecc2", fin: "#c23c2e", len: 1, th: 1.0 } },
  { id: "b-siganjangeo", name: "시간을 삼킨 장어", tier: 8, min: 200, max: 500, where: "night", desc: "나이를 먹지 않는 장어. 눈이 시계처럼 돌아요.", model: "fish/b-siganjangeo.glb", pack: 6, art: { shape: "eel", body: "#4a4460", belly: "#7a7294", fin: "#38334a", len: 1, th: 1.0 } },
  { id: "b-jormungandr", name: "요르문간드", tier: 8, min: 1000, max: 3000, where: "sea", desc: "세계를 한 바퀴 감는다는 바다뱀.", model: "fish/b-jormungandr.glb", pack: 6, art: { shape: "eel", body: "#3f6d5a", belly: "#a8ccb4", fin: "#2f5747", len: 1, th: 1.3 } },
  { id: "b-leviathan", name: "공허 리바이어던", tier: 8, min: 900, max: 2500, where: "night", desc: "빛조차 닿지 않는 곳의 군주.", model: "fish/b-leviathan.glb", pack: 6, art: { body: "#2e2a3e", belly: "#55506e", fin: "#232030", len: 1, th: 1.2 } },
  { id: "b-chawon", name: "차원의 상어", tier: 8, min: 300, max: 600, where: "sea", desc: "물결이 갈라질 때만 보이는 상어.", model: "fish/b-chawon.glb", pack: 6, art: { body: "#6d5a9c", belly: "#d8cff0", fin: "#54467c", len: 1, th: 1.0 } },
  { id: "b-jungnyeok", name: "중력을 거스르는 고래", tier: 8, min: 800, max: 1800, where: "sea", desc: "하늘과 바다의 경계에서 헤엄치는 고래.", model: "fish/b-jungnyeok.glb", pack: 6, art: { body: "#5a7d9c", belly: "#dcebf4", fin: "#47687e", len: 1, th: 1.5 } },
  { id: "b-coelacanth", name: "태초의 실러캔스", tier: 9, min: 150, max: 200, where: "night", desc: "4억 년 전 바다에서 그대로 온 물고기.", model: "fish/b-coelacanth.glb", pack: 6, art: { body: "#4a5a78", belly: "#9aa8bc", fin: "#3a4a63", pattern: "spots", pc: "#c8d2de", len: 1, th: 1.0 } },
  { id: "b-ammonite", name: "태초의 암모나이트", tier: 9, min: 60, max: 150, where: "sea", desc: "소용돌이 껍데기의 고대 두족류.", model: "fish/b-ammonite.glb", pack: 6, art: { shape: "clam", body: "#b08d57", belly: "#e8dcc0", fin: "#8f713f", len: 1, th: 1.0 } },
  { id: "b-megalodon", name: "태초의 메갈로돈", tier: 9, min: 1200, max: 1800, where: "sea", desc: "고대 바다의 절대 포식자.", model: "fish/b-megalodon.glb", pack: 6, art: { body: "#7d8894", belly: "#eef0f2", fin: "#626c76", len: 1, th: 1.0 } }
);

// v1.73 (이재헌님 지시): 오프라인 제작 모델은 v1.72에서 새로 등록한 어종에만 적용. 기존 어종은 원래 표시(에셋 팩 모델·절차 생성)로 되돌림 — 이 지정 블록을 되살리지 말 것.

  /* ---- 어촌생활 2549~2549줄: 가방 크기 등 ---- */
const SEATS = 10, BAG_MAX = 40, ROYALTY = 0.10, REPORT_HIDE = 3;
  /* ---- 어촌생활 2553~2565줄: 작은 도구 · 돈 표시 ---- */
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = (n) => Math.round(n).toLocaleString("ko-KR");
/* 돈: 안쪽 단위 1 = 100원. 화면에는 원으로 보여요 (만원 단위로 딱 떨어지면 「만원」) */
const WON = 100;
function won(n) {
  const v = Math.round(n) * WON, a = Math.abs(v), sg = v < 0 ? "-" : "";
  if (a >= 1e8) { const e = Math.floor(a / 1e8), m = Math.round((a % 1e8) / 1e4); return sg + e.toLocaleString("ko-KR") + "억" + (m ? " " + m.toLocaleString("ko-KR") + "만" : "") + "원"; }
  if (a >= 1e5 && a % 1e4 === 0) return sg + (a / 1e4).toLocaleString("ko-KR") + "만원";
  return sg + a.toLocaleString("ko-KR") + "원";
}
const fmtSize = (cm) => cm >= 100 ? (cm / 100).toFixed(2) + "m" : cm.toFixed(1) + "cm";
  /* ---- 어촌생활 2584~2588줄: 작은 도구 ---- */
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
function weighted(p) { let r = Math.random() * p.reduce((a, b) => a + b, 0); for (let i = 0; i < p.length; i++) { if ((r -= p[i]) < 0) return i; } return 0; }
const safeImg = (s) => typeof s === "string" && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s) ? s : null;
const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
  /* ---- 어촌생활 2590~2719줄: 물고기 그림 (2D) ---- */
/* ===================== 물고기 그림 (기본 물고기는 코드로 생성) ===================== */
/* 몸 모양이 다른 물고기들: 납작이(광어·도다리) · 가오리 · 장어/갈치 · 오징어 · 문어 · 해룡 */
function fishOutline(ctx, w) { ctx.strokeStyle = "rgba(20,25,30,.5)"; ctx.lineWidth = Math.max(1, w / 110); ctx.lineJoin = "round"; ctx.lineCap = "round"; }
function fishEye(ctx, x, y, r) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x - r * .15, y, r * .55, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .3, r * .2, 0, 7); ctx.fill(); }
function fishSpots(ctx, cx, cy, L, T, col, n, rr, seed) { ctx.fillStyle = col; let s = seed || 7; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const a = s / 233280; s = (s * 9301 + 49297) % 233280; const b = s / 233280; ctx.beginPath(); ctx.arc(cx + (a * 2 - 1) * L * .85, cy + (b * 2 - 1) * T * .75, rr * (.6 + a * .6), 0, 7); ctx.fill(); } }
function drawShapeFish(ctx, a, w, h) {
  const cx = w * .5, cy = h * .52; fishOutline(ctx, w);
  if (a.glow) { const gg = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * .55); gg.addColorStop(0, a.glow); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(0, 0, w, h); }
  if (a.shape === "flat" || a.shape === "ray") {
    const L = w * .32 * (a.len || 1), T = h * .3 * (a.th || 1);
    if (a.shape === "ray") {   // 가오리: 마름모 날개 + 긴 꼬리
      ctx.fillStyle = a.fin; ctx.beginPath(); ctx.moveTo(cx + L * .5, cy); ctx.quadraticCurveTo(cx + L * 1.3, cy + T * .1, cx + L * 1.75, cy + T * .05); ctx.lineWidth = Math.max(2, w / 70); ctx.strokeStyle = a.fin; ctx.stroke(); fishOutline(ctx, w);
      ctx.beginPath(); ctx.moveTo(cx - L, cy); ctx.quadraticCurveTo(cx - L * .2, cy - T * 1.55, cx + L * .55, cy); ctx.quadraticCurveTo(cx - L * .2, cy + T * 1.55, cx - L, cy); ctx.closePath();
      const g = ctx.createRadialGradient(cx - L * .3, cy - T * .2, 2, cx - L * .2, cy, L); g.addColorStop(0, a.belly); g.addColorStop(1, a.body); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); if (a.pattern === "spots") fishSpots(ctx, cx - L * .2, cy, L * .8, T * 1.2, a.pc, a.dense ? 34 : 14, T * .09, 11); ctx.restore();
      fishEye(ctx, cx - L * .62, cy - T * .22, T * .12); fishEye(ctx, cx - L * .62, cy + T * .22, T * .12);
      return;
    }
    // 납작이: 위에서 본 타원 몸 + 테두리 지느러미, 눈 두 개가 한쪽에
    ctx.fillStyle = a.fin; ctx.beginPath(); ctx.moveTo(cx + L * .85, cy); ctx.lineTo(cx + L * 1.3, cy - T * .55); ctx.quadraticCurveTo(cx + L * 1.15, cy, cx + L * 1.3, cy + T * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, L * 1.02, T * 1.12, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (let k = -8; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(cx + k * L * .1, cy - T * .98); ctx.lineTo(cx + k * L * .11, cy - T * 1.1); ctx.moveTo(cx + k * L * .1, cy + T * .98); ctx.lineTo(cx + k * L * .11, cy + T * 1.1); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(cx, cy, L * .9, T * .95, 0, 0, 7); const g = ctx.createLinearGradient(0, cy - T, 0, cy + T); g.addColorStop(0, a.body); g.addColorStop(1, a.belly); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); if (a.pattern === "spots") fishSpots(ctx, cx, cy, L * .9, T * .9, a.pc, a.dense ? 30 : 16, T * .1, 5); ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx - L * .55, cy + T * .05); ctx.quadraticCurveTo(cx + L * .2, cy + T * .15, cx + L * .8, cy); ctx.stroke();
    fishEye(ctx, cx - L * .62, cy - T * .38, T * .14); fishEye(ctx, cx - L * .45, cy - T * .52, T * .14);
    ctx.beginPath(); ctx.moveTo(cx - L * .88, cy - T * .05); ctx.quadraticCurveTo(cx - L * .8, cy + T * .15, cx - L * .7, cy + T * .1); ctx.stroke();
    return;
  }
  if (a.shape === "eel" || a.shape === "dragon") {   // 장어 · 갈치 · 해룡: 물결치는 긴 몸
    const L = w * .42, T = h * .1 * (a.th || 1), seg = 40, pts = [];
    for (let i = 0; i <= seg; i++) { const u = i / seg, x = cx - L + u * L * 2, y = cy + Math.sin(u * Math.PI * 2.2) * h * .12 * (a.shape === "dragon" ? 1.2 : .8); pts.push([x, y, T * (u < .12 ? .7 + u * 2.5 : 1 - (u - .12) * (a.taper ? .95 : .7))]); }
    if (a.crest || a.shape === "dragon") { ctx.fillStyle = a.fin; ctx.beginPath(); ctx.moveTo(pts[3][0], pts[3][1] - pts[3][2]); for (let i = 3; i <= seg; i++) ctx.lineTo(pts[i][0], pts[i][1] - pts[i][2] * (1.7 + (i % 3 === 0 ? .6 : 0))); for (let i = seg; i >= 3; i--) ctx.lineTo(pts[i][0], pts[i][1] - pts[i][2] * .9); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const [x, y, t] of pts) ctx.lineTo(x, y - t); for (let i = seg; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + pts[i][2]); ctx.closePath();
    const g = ctx.createLinearGradient(0, cy - h * .2, 0, cy + h * .2); g.addColorStop(0, a.body); g.addColorStop(.6, a.body); g.addColorStop(1, a.belly); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    if (a.shine) { ctx.save(); ctx.clip(); ctx.globalAlpha = .45; ctx.fillStyle = "#ffffff"; for (let i = 2; i < seg; i += 2) ctx.fillRect(pts[i][0], pts[i][1] - pts[i][2] * .6, L / seg, pts[i][2] * .35); ctx.restore(); }
    if (a.shape === "dragon") { ctx.fillStyle = a.pc; for (let i = 6; i < seg; i += 4) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], pts[i][2] * .35, 0, 7); ctx.fill(); }
      ctx.strokeStyle = a.pc; ctx.lineWidth = Math.max(1.5, w / 120); ctx.beginPath(); ctx.moveTo(pts[1][0], pts[1][1] - T * .2); ctx.quadraticCurveTo(pts[0][0] - L * .12, pts[0][1] - T * 2.2, pts[0][0] - L * .2, pts[0][1] - T * 1.6); ctx.moveTo(pts[1][0], pts[1][1] + T * .2); ctx.quadraticCurveTo(pts[0][0] - L * .12, pts[0][1] + T * 2.4, pts[0][0] - L * .22, pts[0][1] + T * 1.9); ctx.stroke(); fishOutline(ctx, w); }
    fishEye(ctx, pts[2][0], pts[2][1] - T * .2, T * (a.shape === "dragon" ? .5 : .42));
    return;
  }
  if (a.shape === "squid" || a.shape === "octo") {
    const big = a.shape === "octo", R0 = h * (big ? .26 : .2), hx = big ? cx - w * .12 : cx - w * .18;
    ctx.strokeStyle = "rgba(20,25,30,.5)";
    // 다리
    const n = big ? 8 : 10;
    for (let k = 0; k < n; k++) { const off = (k / (n - 1) - .5) * h * (big ? .62 : .42), len = big ? w * .42 : w * (k < 2 ? .5 : .32);
      ctx.fillStyle = a.fin; ctx.beginPath(); const x0 = hx + R0 * .7, y0 = cy + off * .35; ctx.moveTo(x0, y0 - 3); ctx.bezierCurveTo(x0 + len * .4, y0 + off * .9 - 6, x0 + len * .7, y0 + off * 1.2 + Math.sin(k) * 8, x0 + len, y0 + off * 1.1 + Math.sin(k * 2) * 6); ctx.bezierCurveTo(x0 + len * .7, y0 + off * 1.2 + 6, x0 + len * .4, y0 + off * .9 + 6, x0, y0 + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (big) { ctx.fillStyle = a.belly; for (let q = 1; q < 6; q++) { ctx.beginPath(); ctx.arc(x0 + len * q / 7, y0 + off * (q / 6) + 3, 1.6, 0, 7); ctx.fill(); } } }
    // 머리 (몸통)
    ctx.beginPath(); if (big) ctx.ellipse(hx - R0 * .2, cy - R0 * .2, R0 * 1.2, R0, 0, 0, 7); else { ctx.moveTo(hx + R0 * .8, cy - R0 * .7); ctx.lineTo(hx - R0 * 2.4, cy - R0 * .2); ctx.lineTo(hx - R0 * 2.6, cy); ctx.lineTo(hx - R0 * 2.4, cy + R0 * .2); ctx.lineTo(hx + R0 * .8, cy + R0 * .7); ctx.closePath(); }
    const g = ctx.createLinearGradient(0, cy - R0, 0, cy + R0); g.addColorStop(0, a.body); g.addColorStop(1, a.belly); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    if (!big) { ctx.fillStyle = a.fin; ctx.beginPath(); ctx.moveTo(hx - R0 * 2.5, cy); ctx.lineTo(hx - R0 * 1.4, cy - R0 * .95); ctx.lineTo(hx - R0 * .6, cy - R0 * .5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hx - R0 * 2.5, cy); ctx.lineTo(hx - R0 * 1.4, cy + R0 * .95); ctx.lineTo(hx - R0 * .6, cy + R0 * .5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); if (big) ctx.ellipse(hx - R0 * .2, cy - R0 * .2, R0 * 1.2, R0, 0, 0, 7); else ctx.rect(hx - R0 * 2.5, cy - R0, R0 * 3.3, R0 * 2); ctx.clip(); if (a.pattern === "spots") fishSpots(ctx, hx - R0 * (big ? .2 : .9), cy, R0 * (big ? 1.1 : 1.6), R0 * .8, a.pc, 18, R0 * .1, 3); if (a.pattern === "waves") { ctx.strokeStyle = a.pc; ctx.globalAlpha = .6; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(hx - R0 * .8, cy, R0 * (.3 + i * .25), -1, 1); ctx.stroke(); } } ctx.restore();
    fishOutline(ctx, w); fishEye(ctx, hx + R0 * (big ? .55 : .45), cy - R0 * (big ? .05 : .15), R0 * .2);
    return;
  }
}
function drawProcFish(ctx, a, w, h) {
  if (a.shape) { ctx.save(); drawShapeFish(ctx, a, w, h); ctx.restore(); return; }
  if (a.glow) { const gg = ctx.createRadialGradient(w * .47, h * .52, 4, w * .47, h * .52, w * .55); gg.addColorStop(0, a.glow); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(0, 0, w, h); }
  const cx = w * 0.47, cy = h * 0.52, L = w * 0.33 * (a.len || 1), T = h * 0.27 * (a.th || 1);
  const lw = Math.max(1, w / 110);
  ctx.save();
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(20,25,30,.45)"; ctx.lineWidth = lw;
  // 꼬리
  ctx.fillStyle = a.fin;
  ctx.beginPath(); ctx.moveTo(cx + L * 0.82, cy);
  ctx.lineTo(cx + L * 1.38, cy - T * 1.05); ctx.quadraticCurveTo(cx + L * 1.18, cy, cx + L * 1.38, cy + T * 1.05);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // 등지느러미
  ctx.beginPath();
  if (a.sail) { ctx.moveTo(cx - L * 0.55, cy - T * 0.8); ctx.quadraticCurveTo(cx - L * 0.1, cy - T * 2.6, cx + L * 0.5, cy - T * 0.75); }
  else if (a.crest) { ctx.moveTo(cx - L * 0.95, cy - T * 0.6); ctx.lineTo(cx - L * 1.05, cy - T * 2.6); ctx.lineTo(cx - L * 0.7, cy - T * 1.0); ctx.lineTo(cx + L * 0.9, cy - T * 0.8); }
  else { ctx.moveTo(cx - L * 0.25, cy - T * 0.92); ctx.quadraticCurveTo(cx + L * 0.05, cy - T * 1.65, cx + L * 0.45, cy - T * 0.72); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // 배지느러미
  ctx.beginPath(); ctx.moveTo(cx + L * 0.1, cy + T * 0.9); ctx.quadraticCurveTo(cx + L * 0.25, cy + T * 1.45, cx + L * 0.45, cy + T * 0.75); ctx.closePath(); ctx.fill(); ctx.stroke();
  // 주둥이(청새치)
  if (a.bill) { ctx.fillStyle = a.body; ctx.beginPath(); ctx.moveTo(cx - L * 0.9, cy - T * 0.12); ctx.lineTo(cx - L * 1.45, cy + T * 0.02); ctx.lineTo(cx - L * 0.9, cy + T * 0.16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // 몸통
  ctx.beginPath(); ctx.ellipse(cx, cy, L, T, 0, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, cy - T, 0, cy + T); g.addColorStop(0, a.body); g.addColorStop(.55, a.body); g.addColorStop(1, a.belly);
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = a.pc || a.fin; ctx.strokeStyle = a.pc || a.fin;
  if (a.pattern === "stripes") { ctx.globalAlpha = .55; for (let i = -2; i <= 3; i++) { ctx.fillRect(cx + i * L * 0.32 - L * 0.06, cy - T, L * 0.1, T * 1.4); } }
  if (a.pattern === "spots") { ctx.globalAlpha = .8; const n = a.dense ? 40 : 14; let s = 7; for (let i = 0; i < n; i++) { s = (s * 9301 + 49297) % 233280; const r1 = s / 233280; s = (s * 9301 + 49297) % 233280; const r2 = s / 233280; ctx.beginPath(); ctx.arc(cx - L + r1 * L * 2, cy - T + r2 * T * 1.3, Math.max(1, T * (a.dense ? .07 : .09)), 0, 7); ctx.fill(); } }
  if (a.pattern === "waves") { ctx.globalAlpha = .7; ctx.lineWidth = T * .08; for (let i = 0; i < 6; i++) { ctx.beginPath(); for (let x = -L; x <= L; x += L / 10) { const y = cy - T * .75 + i * T * .13 + Math.sin(x / L * 9 + i) * T * .06; x === -L ? ctx.moveTo(cx + x, y) : ctx.lineTo(cx + x, y); } ctx.stroke(); } }
  if (a.pattern === "finlets") { ctx.globalAlpha = .9; ctx.fillRect(cx - L, cy - T * .08, L * 2, T * .14); }
  ctx.restore();
  ctx.strokeStyle = "rgba(20,25,30,.45)"; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.ellipse(cx, cy, L, T, 0, 0, Math.PI * 2); ctx.stroke();
  // 아가미, 가슴지느러미
  ctx.beginPath(); ctx.arc(cx - L * 0.45, cy, T * 0.62, -1.0, 1.0); ctx.stroke();
  ctx.fillStyle = a.fin; ctx.globalAlpha = .9;
  ctx.beginPath(); ctx.moveTo(cx - L * 0.3, cy + T * 0.15); ctx.quadraticCurveTo(cx - L * 0.05, cy + T * 0.55, cx - L * 0.02, cy + T * 0.2); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  if (a.hump) { ctx.fillStyle = a.body; ctx.beginPath(); ctx.ellipse(cx - L * .62, cy - T * .72, L * .26, T * .42, -.3, 0, 7); ctx.fill(); ctx.stroke(); }
  if (a.shimmer) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, L, T, 0, 0, 7); ctx.clip(); ctx.globalAlpha = .5; const sg = ctx.createLinearGradient(cx - L, cy - T, cx + L, cy + T); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.45, "rgba(255,255,255,.9)"); sg.addColorStop(.55, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(cx - L, cy - T, L * 2, T * 2); ctx.restore(); }
  // 눈
  const er = T * 0.17 * (a.eye || 1);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - L * 0.68, cy - T * 0.18, er, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(cx - L * 0.7, cy - T * 0.18, er * 0.55, 0, 7); ctx.fill();
  // 입
  ctx.beginPath(); ctx.moveTo(cx - L * 0.98, cy + T * 0.12); ctx.lineTo(cx - L * 0.82, cy + T * 0.2); ctx.stroke();
  ctx.restore();
}
const artCache = new Map();
function fishArt(f) {        // => { src: dataURL, el: Image|Canvas }
  if (artCache.has(f.id)) return artCache.get(f.id);
  let entry;
  if (f.user) {
    const src = safeImg(f.img);
    const img = new Image(); if (src) img.src = src;
    entry = { src: src || "", el: img };
  } else if (f.shell) {
    const c = document.createElement("canvas"); c.width = 240; c.height = 120;
    drawShellArt(c.getContext("2d"), f.id, 240, 120);
    entry = { src: c.toDataURL(), el: c };
  } else {
    const c = document.createElement("canvas"); c.width = 240; c.height = 120;
    drawProcFish(c.getContext("2d"), f.art, 240, 120);
    entry = { src: c.toDataURL(), el: c };
  }
  artCache.set(f.id, entry);
  return entry;
}

  /* ---- 어촌생활 2804~2879줄: 낚싯대 · 릴 · 줄 · 채비 · 도구 ---- */
const RODS = [
  { id: "bamboo", name: "대나무 낚싯대", price: 0, lv: 1, tens: 1.0, slots: 0, color: 0xc9a25a, desc: "처음 받은 낚싯대예요. 채비는 달 수 없어요." },
  { id: "fiber", name: "유리섬유 낚싯대", price: 1800, lv: 3, tens: 1.1, slots: 1, color: 0x2f8f5b, desc: "무난한 입문 낚싯대예요. 채비 1칸을 달 수 있어요." },
  { id: "carbon", name: "카본 낚싯대", price: 4200, lv: 7, tens: 1.18, slots: 1, color: 0x23356e, desc: "가볍고 질긴 낚싯대예요. 오래 들고 있어도 편해요." },
  { id: "iridium", name: "이리듐 낚싯대", price: 9000, lv: 12, tens: 1.27, slots: 2, color: 0x8448cc, desc: "대물을 위한 낚싯대예요. 채비 2칸을 달 수 있어요." },
  { id: "legend", name: "전설의 낚싯대", price: 30000, lv: 25, tens: 1.38, slots: 3, color: 0xf2c230, desc: "바다의 왕을 노리는 낚싯대예요. 채비 3칸." },
  // v1.23 새 낚싯대 (레벨 구간 사이 · 최상위)
  { id: "lure", name: "초보 루어대", price: 600, lv: 2, tens: 1.04, slots: 0, color: 0xe2522c, desc: "가볍게 휘두르는 연습용이에요. 대나무보다 조금 더 버텨요." },
  { id: "rock", name: "갯바위 낚싯대", price: 3000, lv: 5, tens: 1.14, slots: 1, color: 0x6a5a4a, desc: "거친 바위틈의 대물을 버티는 낚싯대예요." },
  { id: "surf", name: "원투 낚싯대", price: 6000, lv: 9, tens: 1.21, slots: 1, color: 0x178a8a, desc: "멀리 던지는 긴 낚싯대예요." },
  { id: "boat", name: "선상 낚싯대", price: 7500, lv: 11, tens: 1.24, slots: 2, color: 0x2a78bb, desc: "배 위에서 쓰는 짧고 굵은 낚싯대예요. 채비 2칸." },
  { id: "titan", name: "티타늄 지깅대", price: 14000, lv: 15, tens: 1.3, slots: 2, color: 0xa7adb3, desc: "깊은 바다 지깅용이에요. 무거운 대물에 강해요." },
  { id: "obsidian", name: "흑요석 낚싯대", price: 20000, lv: 19, tens: 1.34, slots: 2, color: 0x1b1b1f, desc: "검게 빛나는 단단한 낚싯대예요. 채비 2칸." },
  { id: "abyss", name: "심해의 낚싯대", price: 50000, lv: 32, tens: 1.42, slots: 3, color: 0x23356e, desc: "심해의 거물과 겨루는 낚싯대예요. 채비 3칸." },
  { id: "palace", name: "용궁 낚싯대", price: 90000, lv: 40, tens: 1.46, slots: 3, color: 0x3fd6cc, desc: "용궁에서 내려왔다는 옥빛 낚싯대예요. 채비 3칸." },
  { id: "myth", name: "신화의 낚싯대", price: 150000, lv: 48, tens: 1.5, slots: 3, color: 0xe57aa8, desc: "신화 속 물고기도 버텨 내는 마지막 낚싯대예요. 채비 3칸." },
  { id: "primal", name: "태초의 낚싯대", price: 400000, lv: 65, tens: 1.6, slots: 3, color: 0x2a1d5c, desc: "바다가 처음 생길 때 떨어진 별 조각으로 깎았다는 종결 낚싯대예요. 태초급과 끝까지 겨뤄요. 채비 3칸." },
  { id: "merchant", name: "장사꾼의 낚싯대", price: 30000, lv: 24, tens: 1.32, slots: 2, color: 0x0d4042, desc: "포차 사장님들의 비장의 낚싯대예요. 등급 하나와 원하는 물고기 세 종을 골라 두면, 그 등급이 뜰 땐 골라 둔 물고기만 노려요. 태초급 같은 큰 욕심은 안 부려요 — 장사는 확실한 것만 잡는 거예요." },
].sort((a, b) => a.lv - b.lv);
/* 낚싯대 특성 (v1.27): 비쌀수록 확실히 좋아져요
   jump = 점프할 때 감고 있으면 바늘이 빠질 확률 배율(1 = 40%) · calm = 몸부림 때 줄에 걸리는 장력 줄이기(충격 흡수) · tire = 물고기가 지치는 속도 */
const ROD_PERK = {
  bamboo: [1, 0, 1], lure: [.85, 0, 1.03], fiber: [.8, .04, 1.05], rock: [.7, .07, 1.07], carbon: [.65, .08, 1.1], surf: [.6, .1, 1.12], boat: [.55, .12, 1.14],
  iridium: [.5, .14, 1.16], titan: [.45, .16, 1.19], obsidian: [.4, .18, 1.22], legend: [.32, .21, 1.26], abyss: [.26, .24, 1.3], palace: [.2, .27, 1.34], myth: [.12, .3, 1.4], primal: [.05, .34, 1.5], merchant: [.42, .17, 1.21],
};
for (const r of RODS) { const [jump, calm, tire] = ROD_PERK[r.id] || [1, 0, 1]; Object.assign(r, { jump, calm, tire }); }
/* v1.126 낚싯대 개성: lift = 바위 숨기를 끌어내는 힘 · sense = 감도(역주 · 속임수를 빨리 알아채요) · twist = 비틀기에 줄이 덜 꼬여요
   비싼 낚싯대일수록 전반적으로 좋지만, 낚싯대마다 잘하는 게 달라요 (갯바위 · 지깅 = 들어 올리기, 루어 · 원투 = 감도, 이리듐 · 흑요석 = 균형) */
const ROD_PERK2 = {
  bamboo: [0, 0, 0], lure: [0, .22, .05], fiber: [.08, .08, .08], rock: [.38, .02, .06], carbon: [.12, .25, .12], surf: [.06, .38, .08], boat: [.34, .12, .14],
  iridium: [.24, .24, .24], titan: [.5, .1, .18], obsidian: [.3, .32, .3], merchant: [.26, .26, .26], legend: [.36, .38, .3], abyss: [.58, .26, .32], palace: [.38, .52, .42], myth: [.48, .48, .5], primal: [.62, .62, .6],
};
for (const r of RODS) { const [lift, sense, twist] = ROD_PERK2[r.id] || [0, 0, 0]; Object.assign(r, { lift, sense, twist }); }
/* v1.122 낚싯대 강화 +1~+5: 단계마다 낚싯대 강도 +3% (드랙도 같이 세져요) · 비용 = 낚싯대 값 × 비율 (대나무는 최소 500원 기준) */
const ROD_UP_MAX = 5, ROD_UP_COST = [.25, .35, .5, .7, 1];
const rodUpLv = (id) => (P && P.rodUp && P.rodUp[id]) | 0;
const rodUpCost = (r, n) => Math.round(Math.max(50, r.price) * ROD_UP_COST[n] / 10) * 10;
const rodPerkText = (r) => r.id === "bamboo" ? "특별한 효과 없음" : "점프 때 바늘 빠짐 -" + Math.round((1 - r.jump) * 100) + "% · 몸부림 충격 -" + Math.round(r.calm * 100) + "% · 물고기가 " + Math.round((r.tire - 1) * 100) + "% 빨리 지쳐요 · 🪨 들어 올리기 " + Math.round(r.lift * 100) + " · 📡 감도 " + Math.round(r.sense * 100) + " · 🌀 꼬임 방지 " + Math.round(r.twist * 100);
const REELS = [
  { id: "basic", name: "기본 릴", price: 0, lv: 1, heat: 1, cool: .12, speed: 2.2, len: 60, color: 0x8a8f96, desc: "처음 받은 릴이에요. 무난하지만 큰 물고기와는 오래 싸우기 버거워요" },
  { id: "spin", name: "스피닝 릴", price: 1500, lv: 3, heat: .86, cool: .15, speed: 2.45, len: 70, color: 0x2a78bb, desc: "과열이 천천히 쌓이고 조금 빨리 감겨요" },
  { id: "bait", name: "베이트 릴", price: 6000, lv: 10, heat: .72, cool: .19, speed: 2.7, len: 85, color: 0xe2522c, desc: "과열에 강하고 잘 식어요. 큰 물고기와 오래 싸울 때 좋아요" },
  { id: "power", name: "전동 릴", price: 18000, lv: 20, heat: .62, cool: .23, speed: 3.3, len: 100, color: 0xf2c230, desc: "모터가 감아 줘요. 빠르고 잘 식는 고급 릴이에요" },
  // v1.122 최상위 릴: 줄이 길수록(len) 물고기가 멀리 도망가도 버텨요
  { id: "abyss", name: "심해 릴", price: 45000, lv: 35, heat: .55, cool: .27, speed: 3.6, len: 115, color: 0x23356e, desc: "심해 지깅용 대형 전동 릴이에요. 줄 115m · 신화급과 오래 싸워도 잘 버텨요" },
  { id: "palace", name: "용궁 릴", price: 100000, lv: 50, heat: .48, cool: .31, speed: 4.0, len: 125, color: 0x3fd6cc, desc: "용궁 장인이 만든 옥빛 릴이에요. 줄 125m · 빠르고 잘 식어요" },
  { id: "primal", name: "태초 릴", price: 250000, lv: 60, heat: .42, cool: .35, speed: 4.4, len: 140, color: 0x6a4cff, desc: "별빛으로 돌아가는 종결 릴이에요. 줄 140m · 가장 빠르고, 거의 뜨거워지지 않아요" },
];
const LINES = [
  { id: "nylon", name: "나일론 줄", price: 0, lv: 1, add: 0, color: "#e9e4d8", desc: "처음 받은 기본 낚싯줄이에요" },
  { id: "carbon", name: "카본 줄", price: 1200, lv: 4, add: .08, color: "#7fd6e0", desc: "끊어지기 전까지 8% 더 버텨요. 가성비가 좋아요" },
  { id: "fluoro", name: "플로로카본 줄", price: 2800, lv: 9, add: .12, color: "#b9e6ff", desc: "물속에서 잘 안 보이는 단단한 줄이에요. 12% 더 버텨요" },
  { id: "pe", name: "합사", price: 5000, lv: 14, add: .16, color: "#ff8a3c", desc: "여러 가닥을 꼰 질긴 줄이에요. 16% 더 버텨요" },
  { id: "dragon", name: "용궁 합사", price: 30000, lv: 40, add: .24, color: "#3fd6cc", desc: "용의 수염을 꼬았다는 옥빛 합사예요. 24% 더 버텨요" },
  { id: "silk", name: "태초 천잠사", price: 80000, lv: 55, add: .3, color: "#c9b8ff", desc: "하늘 누에가 뽑은 별빛 실이에요. 30% 더 버텨요 · 가장 질긴 종결 줄" },
];
const TACKLES = [
  { id: "spinner", name: "스피너", price: 500, desc: "입질이 15% 빨리 와요. 기다리는 시간이 줄어요" },
  { id: "trap", name: "트랩 찌", price: 500, desc: "물고기가 줄을 끌고 나갈 때 과열이 20% 덜 쌓여요" },
  { id: "cork", name: "코르크 찌", price: 750, desc: "물고기 체력이 15% 줄어요. 싸움이 그만큼 짧아져요" },
  { id: "lead", name: "납 찌", price: 750, desc: "물고기가 잠수할 때 당기는 힘이 20% 줄고, 바위 숨기를 끌어내는 힘(들어 올리기)이 +20 올라요" },
  { id: "barbed", name: "미늘 바늘", price: 1000, lv: 5, desc: "점프할 때 감고 있어도 바늘이 절대 안 빠져요 (점프가 어렵다면 이것!) · 역주 때 줄이 느슨해져도 절반만 빠져요" },
  { id: "lamp", name: "집어등", price: 900, lv: 8, desc: "밤에만 켜져요. 밤 입질이 30% 빨리 와요" },
  { id: "swivel", name: "회전 도래", price: 1200, lv: 6, desc: "몸부림 때 줄에 걸리는 충격 -25% · 물고기가 몸을 비틀 때 줄이 덜 꼬여요(꼬임 방지 +40)" },
  { id: "shock", name: "쇼크 리더", price: 1500, lv: 10, desc: "줄이 끊기기 전까지 버티는 힘 +8%. 질긴 목줄이에요" },
  { id: "circle", name: "대물 서클훅", price: 3000, lv: 18, desc: "둥근 대물 바늘이에요. 물고기 체력 -10% · 점프 때 바늘 빠짐 -50% · 역주 때 느슨해져도 덜 빠져요" },
  { id: "wire", name: "와이어 목줄", price: 4000, lv: 22, desc: "이빨 센 대물용 쇠줄 목줄이에요. 줄 강도 +12% (드랙도 함께 세져요)" },
];
const TOOLS = [
  { id: "net", name: "뜰채", price: 2500, lv: 5, desc: "물고기를 거의 다 당겼을 때, 남은 거리 3m부터 바로 건져 올려요. 파이팅을 짧게 끝내요" },
  { id: "boots", name: "갯벌 장화", price: 800, lv: 1, desc: "썰물 때 갯벌에 들어갈 수 있어요" },
  { id: "hoe", name: "호미", price: 600, lv: 1, desc: "갯벌 숨구멍을 파요 · 바지락 · 백합 · 낙지 (맛소금 · 큰 바구니는 갯벌 체험장)" },
 { id: "license", name: "장사자격증", price: 20000, lv: 1, desc: "낭만포차에서 가게를 열 자격 · 한 번만 사면 평생 써요" },
];

const hashStr = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  /* ---- 어촌생활 3372~3400줄: 시세 · 오늘의 생선 · 파는 값 ---- */
function sellValue(price) { return Math.round(price * (1 + buffVal("gold") / 100) * evMul("sell")); }
/* ---------- 물고기 시세 (v1.26) ----------
   주식처럼 종마다 날마다(한국 시각 자정) 바뀌는 시세 배율. 등급별 기본값(TIERS.base)은 그대로고 그 위에 ×0.7~×1.35가 붙어요.
   날짜와 물고기로만 계산해서 같은 날엔 모두 같은 값이고, 어제 값과 이어지게 섞어서 너무 튀지 않아요.
   「오늘의 생선」 1종(부두에서 잡히는 일반~희귀)은 시세 대신 ×1.5 */
const TODAY_FISH_MUL = 1.5;
const mktDay = (t) => Math.floor(((t || Date.now()) + 9 * 3600e3) / 864e5);
const mixHash = (s) => { let x = hashStr(s); x ^= x >>> 16; x = Math.imul(x, 0x45d9f3b) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return (x ^ (x >>> 16)) >>> 0; };
function todayFish(d) {
  d = d == null ? mktDay() : d;
  const pool = BUILTIN.filter(f => f.tier <= 2 && f.where !== "sea"), pickAt = (x) => mixHash("today|" + x) % pool.length;
  let i = pickAt(d);
  for (let k = 1; k <= 3; k++) if (i === pickAt(d - k)) i = (i + 7) % pool.length;   // 최근 3일과 겹치지 않게
  return pool[i].id;
}
function rawFishMul(id, d) {
  const r = (x) => (mixHash(x + "|" + id) % 10000) / 5000 - 1;
  return clamp(1 + .2 * (.65 * r(d) + .35 * r(d - 1)) + .08 * r("w" + Math.floor(d / 7)), .7, 1.35);
}
function fishMul(id, d) { d = d == null ? mktDay() : d; return id === todayFish(d) ? TODAY_FISH_MUL : rawFishMul(id, d); }
function fishTrend(id) { const d = mktDay(), now = fishMul(id, d), prev = rawFishMul(id, d - 1); return now > prev + .01 ? 1 : now < prev - .01 ? -1 : 0; }
// 예전에 잡아 둔 물고기도 지금 값(v1.31 인상)으로 쳐 줘요
function curPrice(it) { const f = findFish(it.fishId), k = clamp(Number(it.k) || 1, .1, 100); return !f ? it.price : f.shell ? Math.max(it.price, Math.round(f.price * Math.pow(Math.min(k, 3), 1.2))) : Math.max(it.price, priceFor(f, k)); }
const fishSell = (it) => { const v = sellValue(Math.round(curPrice(it) * fishMul(it.fishId))); return it.paid ? Math.min(v, Math.round(it.paid * .85)) : v; };   // 시장에서 산 물고기는 산 값의 85%까지만 (v1.53)
function mulTag(id) {   // 「×1.12 ▲」 · 오늘의 생선은 「오늘의 생선 ×1.5」
  if (id === todayFish()) return "⭐ 오늘의 생선 ×" + TODAY_FISH_MUL;
  const m = fishMul(id), tr = fishTrend(id);
  return "시세 ×" + m.toFixed(2) + (tr > 0 ? " ▲" : tr < 0 ? " ▼" : "");
}
  /* ---- 어촌생활 3411~3426줄: 장비 장착 · 채비 닳기 ---- */
const TACKLE_USES = 20;
const curRod = () => RODS.find(r => r.id === P.rod) || RODS[0];
const curReel = () => REELS.find(r => r.id === P.reel) || REELS[0];
const curLine = () => LINES.find(r => r.id === P.line) || LINES[0];
function equipped() { const slots = curRod().slots; return P.equip.slice(0, slots).map(u => P.gear.find(g => g.uid === u)).filter(Boolean); }
const hasTackle = (id) => equipped().some(g => g.id === id);
function wearGear() {
  let broke = [];
  for (const g of equipped()) { g.left--; if (g.left <= 0) broke.push(g); }
  if (broke.length) {
    P.gear = P.gear.filter(g => g.left > 0); P.equip = P.equip.filter(u => P.gear.some(g => g.uid === u));
    toast(broke.map(g => TACKLES.find(t => t.id === g.id).name).join(", ") + "가 닳아서 없어졌어요");
  }
  markDirty();
}

  /* ---- 어촌생활 3429~3429줄: 기록 ---- */
const stat = (k, n) => { P.stats[k] = (P.stats[k] || 0) + (n == null ? 1 : n); };
  /* ---- 어촌생활 4101~4114줄: 레벨 곡선 ---- */
const LV_MAX = 100;
/* 레벨 곡선 (v1.63): 50까지는 예전 공식 그대로라 누구 레벨도 내려가지 않아요 · 51부터는 한 칸 오를 때마다
   필요한 경험치가 불어나요 (v1.122 표는 아래 xpTables 주석) */
/* v1.122: Lv.25부터 더 가파르게 (+200 × (레벨-25)^1.9) · 51부터는 칸마다 4.5%씩 — 마지막 낚싯대(Lv.48)까지 약 25~30시간.
   이미 오른 레벨은 내려가지 않아요: 처음 불러올 때 예전 표 기준 레벨을 지키도록 경험치를 채워 줘요 (normProfile · xpv 2) */
function xpTables() {
  const MAX = 100, base = (lv) => Math.round(40 * Math.pow(Math.max(0, lv - 1), 1.55)), old = [], cur = [];
  for (let l = 0; l <= MAX; l++) { old[l] = base(l); cur[l] = base(l) + (l > 25 ? Math.round(200 * Math.pow(l - 25, 1.9)) : 0); }
  let so = old[50] - old[49], sc = cur[50] - cur[49];
  for (let l = 51; l <= MAX; l++) { so = Math.round(so * 1.09); old[l] = old[l - 1] + so; sc = Math.round(sc * 1.045); cur[l] = cur[l - 1] + sc; }
  return { old, cur };
}
const XP_TABLE = xpTables().cur;
const xpNeed = (lv) => XP_TABLE[clamp(Math.floor(lv) || 0, 0, LV_MAX)];
  /* ---- 어촌생활 4134~4139줄: 레벨 · 경험치 ---- */
function levelOf(xp) { let lv = 1; while (lv < LV_MAX && xp >= xpNeed(lv + 1)) lv++; return lv; }
const myLv = () => levelOf(P.xp || 0);
function xpFor(r, perfect, auto) {
  const f = r.f, base = [6, 14, 35, 60, 90, 220, 380, 600, 1000, 1800][f.tier] || 6;
  return base * (.7 + .3 * Math.min(3, r.k || 1)) * (perfect ? 1.2 : 1) * (r.coop ? 1.5 : 1) * (r.manual ? 1.15 : 1) * (auto ? .6 : 1) * (atSea() ? 1.2 : 1);
}
  /* ---- 어촌생활 4227~4227줄: 깊은 바다 물고기 ---- */
const DEEP = new Set(["b-angler", "b-sangalchi", "b-manta", "b-goraesangeo", "b-whiteshark", "b-mola", "b-hammerhead", "b-swordfish", "b-darangeo", "b-cheongsaechi"]);
  /* ---- 어촌생활 4288~4315줄: 입질 시간 · 물고기 움직임 ---- */
const WAIT_MIN = 3000;   // 버프를 아무리 겹쳐도 입질까지 최소 3초
const waitMs = () => Math.max(WAIT_MIN, (1.12 - .25 * (S.castPow || .6)) * (S.castPerfect ? .85 : 1) * (S.speed === "test" ? rnd(7000, 18000) : rnd(25000, 60000)) * (1 - buffVal("bite") / 100) * (hasTackle("spinner") ? 0.85 : 1) * (hasTackle("lamp") && isNight() ? .7 : 1) * (atSea() ? 0.75 : 1) * evMul("bite") * wxBite() * (S.isOwner && LAB.fastBite ? .03 : 1) * (S.isOwner && LAB.instant ? .03 : 1));
const BITE_MS = 2200, CAST_MS = 900, CATCH_MS = 2600, MISS_MS = 1400;
const AUTO_RATE = [0.9, 0.7, 0.45, 0.25, 0.12, 0.04];
/* 스타듀밸리 BobberBar 규칙 그대로: 트랙 568, 물고기 위치 0~532, 1초에 60번 계산 */
const TRACK = 568;
const BAR_PX = { worm: 112, shrimp: 124, paste: 136, lure: 152, legend: 168 };   // 스타듀 초록 막대 96+레벨×8 → 미끼가 레벨 역할
const MOTION_KO = { mixed: "변덕스러움", dart: "튀어 오름", smooth: "부드러움", sinker: "가라앉음", floater: "떠오름" };
// 종별 난이도·움직임 (스타듀 물고기 값 참고)
const FISH_BEHAVIOR = {
  "b-jeongaeng": [22, "dart"], "b-hakkkong": [18, "smooth"], "b-bokseom": [16, "floater"], "b-noraemi": [24, "sinker"], "b-sungeo": [30, "floater"],
  "b-jwichi": [40, "mixed"], "b-galchi": [48, "dart"], "b-jukkumi": [35, "sinker"], "b-gwangeo": [46, "sinker"], "b-dodari": [40, "sinker"],
  "b-gamseongdom": [66, "smooth"], "b-doldom": [72, "mixed"], "b-bengedom": [62, "dart"], "b-bangeo": [72, "dart"], "b-munui": [60, "floater"], "b-samchi": [68, "dart"], "b-butjangeo": [62, "sinker"],
  "b-busiri": [95, "dart"], "b-hokdom": [86, "sinker"], "b-daewangmuneo": [96, "sinker"], "b-neungseong": [84, "sinker"],
  "b-dotdom": [116, "sinker"], "b-dageumbari": [108, "smooth"], "b-geumdom": [122, "mixed"], "b-byeolgaori": [128, "floater"], "b-haeryong": [126, "mixed"],
  "b-pirami": [20, "dart"], "b-bungeo": [15, "mixed"], "b-mangdung": [28, "mixed"], "b-clown": [25, "smooth"], "b-goldfish": [18, "floater"], "b-betta": [35, "dart"],
  "b-ureok": [40, "sinker"], "b-godeungeo": [45, "dart"], "b-bollak": [38, "smooth"], "b-bluetang": [50, "mixed"], "b-angelfish": [45, "smooth"],
  "b-puffer": [80, "floater"], "b-moray": [60, "sinker"], "b-lionfish": [55, "dart"],
  "b-chamdom": [65, "mixed"], "b-nongeo": [60, "dart"], "b-salmon": [50, "mixed"], "b-koi": [55, "smooth"], "b-catfish": [75, "mixed"], "b-barracuda": [70, "dart"],
  "b-darangeo": [70, "smooth"], "b-cheongsaechi": [85, "dart"], "b-manta": [75, "floater"], "b-angler": [85, "sinker"], "b-swordfish": [90, "dart"],
  "b-goraesangeo": [95, "smooth"], "b-sangalchi": [100, "sinker"], "b-whiteshark": [105, "mixed"], "b-mola": [90, "floater"], "b-hammerhead": [110, "mixed"], "b-arowana": [100, "dart"],
};
function behaviorOf(f) {
  const b = FISH_BEHAVIOR[f.id];
  if (b) return { diff: b[0], type: b[1] };
  return { diff: [25, 45, 65, 85, 105, 125, 145, 168, 195, 225][Math.min(f.tier, 9)], type: ["mixed", "dart", "smooth", "sinker", "floater"][hashStr(f.id) % 5] };
}
const randInt = (a, b) => Math.floor(a + Math.random() * (b - a));
  /* ---- 어촌생활 4424~4428줄: 잡동사니 · 보물 ---- */
const JUNK = [
  { id: "boot", w: 55, name: "낡은 장화", ico: "🥾", line: "앗, 누가 버린 장화예요. 쓰레기는 치웠어요!", gold: 0, xp: 2 },
  { id: "bottle", w: 35, name: "병 편지", ico: "🍾", gold: [5, 30], xp: 4, notes: ["「이 편지를 읽는 어부에게 행운이 깃들기를!」", "「참돔은 새벽에 잘 문대요. — 옛날 어부」", "「배 위에서는 큰 물고기가 잘 잡혀요.」", "「갈치는 밤에만 나와요. 불빛을 좋아하거든요.」", "「몸부림칠 때는 꼭 손을 떼세요!」"] },
  { id: "chest", w: 10, name: "작은 보물 상자", ico: "🧰", gold: [100, 600], xp: 20, bait: true },
];
  /* ---- 어촌생활 4445~4506줄: 행운 · 크기 · 값 · 사는 곳 · 물고기 고르기 ---- */
function luckProbs(p, extra) {
  const L = buffVal("luck") + (extra || 0) + (P.tools && P.tools.charm && !offed("charm") ? 1 : 0); if (!L) return p;
  const q = p.slice(); let lo = q.findIndex(v => v > 0);
  if (lo < 0 || lo >= q.length - 1) return q;
  // v1.122: 가장 낮은 등급에서 덜어 낸 몫을 위의 모든 등급(초월까지)에 비율대로 나눠요 — 예전엔 영웅까지만 올라서 배 · 축제가 신화에 효과가 없었어요
  const take = Math.min(L, q[lo]); q[lo] -= take;
  const rest = q.slice(lo + 1).reduce((a, b) => a + b, 0);
  for (let i = lo + 1; i < q.length; i++) q[i] += rest ? take * q[i] / rest : (i === lo + 1 ? take : 0);
  return q;
}
/* 개체 고유 크기: 종마다 기준 크기가 있고, 개체마다 배율이 자유분방하게 달라짐 (등급과 무관). 클수록 값이 많이 오름 */
const baseSize = (f) => Math.sqrt(f.min * f.max);
// 화면에 보이는 크기 배율 (v1.44): 보통 ×1 = 1, 클수록 크게 — ×10이면 약 4배, ×100이면 건물만 해요(최대 22)
// v1.59.1: 수치 그대로 — 표시된 길이 1m = 게임 안 1m(1칸). 6m 고래는 6m, 큰 개체는 적힌 길이만큼
const FISH_VIS = 2.4;   // 물고기 그래픽 기본 배율 (v1.65 · 모두에게 적용 — 실험실에서 ×2.4가 딱 좋다고 확정)
const fishVisLen = (f, sizeCm) => clamp((Number(sizeCm) || 0) / 100 * FISH_VIS * (S.isOwner ? LAB.fish : 1), .05, 600);   // 실험실 슬라이더는 기본 배율 위에 추가로 곱해져요
const fishVisK = (f, sizeCm) => { const k = f && sizeCm ? sizeCm / baseSize(f) : 1; return k <= 1 ? Math.max(.6, k) : Math.pow(k, .6); };
function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
/* v1.43: 크기는 극단적으로 — 보통이 ×1(100%)일 때 아주 드물게 ×100(10,000%)까지. 클수록 훨씬 드물어요(꼬리가 긴 분포)
   대략: ×2 이상 6% · ×5 이상 1% · ×10 이상 0.3% · ×30 이상 0.04% · ×100 근처 2만 마리에 1마리 */
const SIZE_MAX = 100;
function rollSizeK() {
  let k = Math.exp(gauss() * 0.26);
  if (Math.random() < 0.08) k = 1.6 * Math.pow(Math.random() || 1e-9, -1 / 1.8);   // 큰 개체: 파레토 꼬리
  else if (Math.random() < 0.03) k *= rnd(0.45, 0.7);                           // 가끔 꼬마
  return clamp(k, 0.3, SIZE_MAX);
}
function sizeLabel(k) { return k < .6 ? "꼬마" : k < .85 ? "작은" : k < 1.2 ? "보통" : k < 1.6 ? "큰" : k < 2.2 ? "왕" : k < 5 ? "괴물급" : k < 15 ? "초거대" : k < 40 ? "말도 안 되는" : "전설 속 거대"; }
// 값: ×1.5까지는 예전처럼(크기의 1.7제곱), 그 위로는 천천히만 올라요 — ×2 ≈2.5배 · ×10 ≈5.4배 · ×100 ≈9.5배
const sizePriceMul = (k) => k <= 1.5 ? Math.pow(k, 1.7) : Math.pow(1.5, 1.7) * (1 + 0.9 * Math.log(k / 1.5));
function priceFor(f, k) { return Math.max(1, Math.round(TIERS[f.tier].base * sizePriceMul(k))); }
/* 사는 곳 · 시간: night 밤에만 · sea 배 위 깊은 바다에서만 · dawn 새벽·노을에 3배 (다른 때도 가끔) */
const isDawnDusk = () => { const hh = gameHour(); return (hh >= 4.8 && hh < 7.2) || (hh >= 17.2 && hh < 19.8); };
function habitatW(f) {
  if (f.where === "night") return isNight() ? 1.6 : 0;
  if (f.where === "sea") return atSea() ? 1.5 : 0;
  if (f.where === "dawn") return isDawnDusk() ? 3 : .35;
  return 1;
}
const WHERE_KO = { night: "🌙 밤에만", sea: "⛵ 배 위에서만", dawn: "🌅 새벽·노을에 잘 물어요" };
function rollFish(baitId, opts) {
  opts = opts || {};
  const deep = atSea();
  const bait = BAITS.find(b => b.id === baitId) || BAITS[0];
  if (S.isOwner && LAB.fishId) { const want = allFish().find(f => f.id === LAB.fishId); if (want) { let kk = rollSizeK() * (1 + buffVal("size") / 100) * (deep ? 1.15 : 1); if (opts.coop) kk = 1.5 * Math.max(1, kk); return { f: want, k: Math.min(kk, SIZE_MAX), bait: baitId }; } }   // 실험실: 물고기 지정 (서식지·등급 무시, 끄기 전까지 계속)
  let tier = weighted(luckProbs(bait.p, (deep ? 30 : 0) + (S.castPow || 0) * 6 + (S.castPerfect ? 8 : 0) + (eventOn("rare") ? 15 : 0) + wxLuck()));
  { const mc = (APEX_CHANCE[baitId] || 0) * (deep ? 2 : 1) * (isNight() ? 1.5 : 1) * (eventOn("rare") ? 2 : 1); if (P.rod !== "merchant" && Math.random() < mc) tier = 9; }   // 태초 롤 · 장사꾼의 낚싯대는 태초를 노리지 않아요 (v1.103)
  if (S.isOwner && LAB.tier >= 0) { tier = LAB.tier; labSet("tier", -1); }   // 실험실: 등급 고정 (한 번 쓰면 꺼져요)
  const pool = allFish().filter(f => habitatW(f) > 0);
  let cands = pool.filter(f => f.tier === tier);
  while (!cands.length && tier > 0) { tier--; cands = pool.filter(f => f.tier === tier); }
  if (!cands.length) cands = BUILTIN;
  let mrodHit = false;
  if (P.rod === "merchant" && P.mrod && !offed("mrod") && tier === P.mrod.tier && P.mrod.list && P.mrod.list.length) { const wish = cands.filter(f => P.mrod.list.includes(f.id)); if (wish.length) { cands = wish; mrodHit = true; } }   // 장사꾼의 지정 (v1.103): 등급 확률은 그대로, 종만 지정
  // 깊은 바다 물고기는 배 위에서 3배 잘 나오고, 부두에서는 절반
  const cupF = cupOn(), w = cands.map(f => (DEEP.has(f.id) ? (deep ? 3 : 0.5) : 1) * habitatW(f) * (cupF && cupF.fish.id === f.id ? 4 : 1));   // v1.135 대회 어종은 4배 잘 물어요
  let rr = Math.random() * w.reduce((a, b) => a + b, 0), f = cands[0];
  for (let i = 0; i < cands.length; i++) { if ((rr -= w[i]) < 0) { f = cands[i]; break; } }
  let k = rollSizeK() * (1 + buffVal("size") / 100) * (deep ? 1.15 : 1) * wxSize();
  if (opts.coop) k = 1.5 * Math.max(1, k);   // 함께 낚시: 기준 크기의 1.5배 이상부터
  return { f, k: Math.min(k, SIZE_MAX), bait: baitId, mrod: mrodHit };
}
  /* ---- 어촌생활 4558~4721줄: 손맛 싸움 (장력 · 과열 · 드랙 · 변수 행동 · 버팀) ---- */
const REEL = { on: false };
/* v1.122 드랙: 5칸의 비율 × 장비의 최대 드랙(줄 강도의 90%, 최소 0.95) — 좋은 낚싯대 · 줄일수록 대물을 버텨요 (예전엔 최고 장비도 0.95에서 막혔어요) */
const DRAG = [.37, .53, .68, .84, 1];
const dragLim = (g, d) => (g.dragMax || .95) * DRAG[clamp(d, 1, 5) - 1];
/* v1.122: 영웅 이상 힘(p)을 올렸어요 — 드랙이 장비를 따라 세진 만큼, 장비 단계마다 잡히는 등급이 자연스럽게 올라가요
   등급별 손맛: 높을수록 힘 · 체력 · 거리 · 돌진이 크게 늘고, 영웅 이상은 「몸부림」(약한 장비로는 버티기 어려운 순간 힘)이 와요 */
const TIER_FIGHT = [
  { p: .27, s: 4, dist: 8, run: .6, boost: .03, regen: .01, rage: 0, rageF: 0 },
  { p: .48, s: 9, dist: 12, run: .95, boost: .14, regen: .02, rage: 0, rageF: 0 },
  { p: .64, s: 16, dist: 16, run: 1.2, boost: .24, regen: .035, rage: .05, rageF: .98 },
  { p: .8, s: 26, dist: 20, run: 1.35, boost: .32, regen: .05, rage: .11, rageF: 1.17 },
  { p: 1.65, s: 38, dist: 24, run: 1.5, boost: .38, regen: .065, rage: .2, rageF: 1.36 },
  { p: 1.95, s: 40, dist: 26, run: 1.5, boost: .4, regen: .07, rage: .22, rageF: 1.46 },
  { p: 2.25, s: 48, dist: 30, run: 1.6, boost: .44, regen: .08, rage: .28, rageF: 1.55 },
  { p: 3.4, s: 58, dist: 34, run: 1.72, boost: .48, regen: .09, rage: .35, rageF: 1.66 },
  { p: 4.0, s: 72, dist: 39, run: 1.85, boost: .53, regen: .105, rage: .43, rageF: 1.78 },
  { p: 3.5, s: 90, dist: 45, run: 2.0, boost: .58, regen: .12, rage: .52, rageF: 1.92 },
];
/* v1.126 변수 행동: 물고기 유형 · 등급마다 나오는 행동이 달라요 (등급이 높을수록 자주)
   spin 🌀 비틀기 — 감으면 줄이 꼬여요(꼬임 게이지) · 손을 떼요 / charge 💨 역주 — 이쪽으로 달려와 줄이 느슨해져요 · 꾹 감아요
   feint 🎭 속임수 — 지친 척하다 갑자기 돌진 · 감도가 높으면 일찍 알아채요 / snag 🪨 바위 숨기 — 잠수 중 손을 떼고 있으면 바위에 줄이 쓸려요 · 감아서 끌어내요
   multi 💦 연속 점프 — 점프를 2~3번 이어서 해요 */
const SPECIAL_P = {
  spin: { min: 3, smooth: .14, mixed: .09, dart: .06, floater: .05, sinker: .04 },
  charge: { min: 2, dart: .16, mixed: .09, floater: .07, smooth: .06, sinker: .03 },
  feint: { min: 6, dart: .1, mixed: .12, floater: .1, smooth: .1, sinker: .1 },
};
const SPECIAL_KO = { spin: "🌀 비틀기", charge: "💨 역주", feint: "🎭 속임수", snag: "🪨 바위 숨기", multi: "💦 연속 점프" };
function fishSpecials(tier, type) {
  const sp = {};
  for (const [k, t] of Object.entries(SPECIAL_P)) if (tier >= t.min && t[type]) sp[k] = t[type] * Math.min(2, 1 + .15 * (tier - t.min));
  if (tier >= 2 && (type === "sinker" || (type === "mixed" && tier >= 4))) sp.snag = .2 + .03 * tier;
  if (tier >= 4 && (type === "floater" || (type === "mixed" && tier >= 5))) sp.multi = .35 + .05 * (tier - 4);
  return sp;
}
const FIGHT_MSG = { rage: "몸부림! 지금은 무조건 손을 떼요", cruise: "천천히 감아요", run: "돌진! 무리하게 감지 마세요", jump: "점프! 손을 떼요", dive: "잠수하며 버티는 중", tired: "지쳤어요 · 지금 감아요!" };
const STATE_W = { dart: { run: .45, jump: .25, dive: .05, cruise: .25 }, smooth: { run: .35, jump: .05, dive: .1, cruise: .5 }, sinker: { run: .25, jump: .02, dive: .45, cruise: .28 }, floater: { run: .2, jump: .38, dive: .02, cruise: .4 }, mixed: { run: .33, jump: .15, dive: .15, cruise: .37 } };
S.autoDrag = lsGet("mn.autodrag", true); S.drag = lsGet("mn.drag", 3);
/* 장비 → 손맛 수치. ov 를 주면 「그 장비로 바꿨다면」을 계산해요(상점 예상 성공률)
   낚싯대 특성(v1.27): jump = 점프 때 바늘 빠질 확률 배율 · calm = 몸부림 충격 흡수(장력) · tire = 물고기가 지치는 속도 */
function gearStats(ov) {
  ov = ov || {};
  const rod = (ov.rod && RODS.find(r => r.id === ov.rod)) || curRod(), reel = (ov.reel && REELS.find(r => r.id === ov.reel)) || curReel(), line = (ov.line && LINES.find(r => r.id === ov.line)) || curLine();
  const tk = (id) => ov.tackles ? ov.tackles.includes(id) : hasTackle(id);
  const up = 1 + .03 * rodUpLv(rod.id), lineMax = (rod.tens * up + line.add + (tk("shock") ? .08 : 0) + (tk("wire") ? .12 : 0));
  return { lineMax, dragMax: Math.max(.95, lineMax * .9), far: reel.len || 60, heatMul: reel.heat * (tk("trap") ? .8 : 1), cool: reel.cool, speed: reel.speed,
    lead: tk("lead"), barbed: tk("barbed"), stamMul: (tk("cork") ? .85 : 1) * (tk("circle") ? .9 : 1), landAt: P.tools.net && !offed("net") ? 3 : 1.2,
    lift: Math.min(.85, (rod.lift || 0) + (tk("lead") ? .2 : 0)), sense: Math.min(.85, rod.sense || 0), twistRes: Math.min(.85, (rod.twist || 0) + (tk("swivel") ? .4 : 0)), slackMul: (tk("barbed") ? .5 : 1) * (tk("circle") ? .7 : 1),
    jump: (rod.jump == null ? 1 : rod.jump) * (tk("circle") ? .5 : 1), calm: Math.min(.45, (rod.calm || 0) + (tk("swivel") ? .25 : 0)), tire: rod.tire || 1 };
}
/* 손맛 싸움 시작 상태 (화면과 따로 · 시뮬레이션도 같이 씀) */
function reelInit(r, opts, g) {
  const coop = !!(opts && opts.coop), { diff, type } = behaviorOf(r.f);
  const tf = TIER_FIGHT[r.f.tier] || TIER_FIGHT[0], dn = clamp(diff / 130, 0, 1);
  const P0 = tf.p * (.9 + dn * .2) * (coop ? 1.08 : 1);
  const S0 = tf.s * (.85 + dn * .3) * (coop ? 1.2 : 1) * g.stamMul;
  if (coop) { g.lineMax *= .96; g.dragMax *= .96; }
  const dist = tf.dist + Math.random() * 4;
  return { on: true, r, coop, g, type, tf, sp: fishSpecials(r.f.tier, type), twist: 0, snag: 0, slack: 0, twistRaw: 0, snagRaw: 0, slackRaw: 0, saved: {}, jumpsLeft: 0, burst: false, rage: 0, P: P0, S0, dist, dist0: dist, stam: 1, heat: 0, maxHeat: 0, tension: .3, F: .3,
    st: "run", stT: 1.1, runBoost: .1, jumpChecked: false, hold: false, drag: S.autoDrag ? 3 : S.drag, lineOut: 0, overT: 0, shook: false,
    manual: !S.autoDrag, time: 0, perfect: false };
}
function startReel(r, opts) {
  const now = performance.now(), hold = REEL.hold || false;
  Object.assign(REEL, reelInit(r, opts, gearStats()), { hold, t0: now, last: now, acc: 0, fx: null, fz: null, sim: false });
  r.manual = REEL.manual; const type = REEL.type;
  // v1.86: 첫 손맛 싸움은 실습 (물고기 힘 · 체력이 약해요) · Lv.5까지 초보 보호
  REEL.practice = !REEL.coop && !(P.stats.fights > 0); if (REEL.practice) { REEL.P *= .55; REEL.S0 *= .6; }
  REEL.guard = !REEL.coop && myLv() <= 5; REEL.guardT = 0; REEL.guards = 0; stat("fights");
  $("fightGuard").hidden = !REEL.guard; $("fight").classList.remove("guarding"); $("reelBtn").classList.toggle("teach", !!REEL.practice);
  showFightPerks(REEL.g);
  setPhase("reel", 125000);
  const spk = Object.keys(REEL.sp || {}).map(k => SPECIAL_KO[k]).filter(Boolean);
  const nm = $("fightName"); nm.textContent = "??? · " + MOTION_KO[type] + (spk.length ? " · " + spk.join(" ") : ""); nm.style.background = "";   // v1.83: 잡기 전에는 등급을 미리 보여 주지 않아요
  $("fightCoop").hidden = !REEL.coop;
  $("fight").hidden = false; document.body.classList.add("fighting");
  $("fight").classList.remove("boss"); $("fight").removeAttribute("data-tier");   // v1.83: 등급별 글로우도 잡기 전엔 숨겨요
  if (r.f.tier >= 3) { toast([h("b", { text: "⚠ 대물 입질!" }), h("div", { class: "muted", style: "font-size:12px", text: "몸부림칠 땐 꼭 손을 떼요 · 약한 낚싯대와 줄로는 버티기 어려워요" })], "lvup", 4000); sfx("jingle-rare", .3); }
  coach("fight");
  if (REEL.coop) coach("coop");   // v1.85: 함께 낚시 첫 판 안내
  drawFight(); requestAnimationFrame(reelFrame);
}
function nextFishState(R) {
  const sp = R.sp || {};
  if (R.st === "feint") { R.st = "run"; R.stT = 1.1 + Math.random() * .5; R.runBoost = R.tf.boost + .35; R.burst = true; if (!R.sim) sfx("splash", .4); return; }   // 🎭 속임수: 지친 척 → 돌진
  R.burst = false;
  if (R.st === "jump" && R.jumpsLeft > 0) { R.jumpsLeft--; R.st = "jump"; R.stT = .9; R.jumpChecked = false; if (!R.sim) { sfx("splash", .35); fightJumpFx(); } return; }   // 💦 연속 점프
  if (R.st === "tired") { if (R.stam > .32) { R.st = "cruise"; R.stT = 1.4; } else R.stT = 1.2; return; }
  if (R.st !== "spin" && R.st !== "charge") {
    if (sp.charge && R.dist > 8 && Math.random() < sp.charge) { R.st = "charge"; R.stT = .9 + Math.random() * .5; return; }
    if (sp.spin && Math.random() < sp.spin) { R.st = "spin"; R.stT = 1.2 + Math.random() * .8; return; }
    if (sp.feint && R.stam < .7 && Math.random() < sp.feint) { R.st = "feint"; R.stT = R.feintLen = .9 + Math.random() * .6; return; }
  }
  if (R.tf.rage && Math.random() < R.tf.rage && R.stam > .3) { R.st = "rage"; R.stT = 1.1 + Math.random() * .6; R.jumpChecked = false; if (!R.sim) { sfx("splash", .45); fightJumpFx(); } return; }
  const w0 = STATE_W[R.type] || STATE_W.mixed, w = { ...w0, run: w0.run * R.tf.run }, prev = R.st, wt = (k) => (k === prev && k !== "cruise") ? w[k] * .4 : w[k];
  let tot = 0; for (const k in w) tot += wt(k);
  let x = Math.random() * tot, pick = "cruise";
  for (const k in w) { if ((x -= wt(k)) < 0) { pick = k; break; } }
  R.st = pick; R.jumpChecked = false;
  R.stT = pick === "run" ? .9 + Math.random() * 1.4 : pick === "jump" ? 1.1 : pick === "dive" ? 1.4 + Math.random() : 1.2 + Math.random() * 1.6;
  if (pick === "run") R.runBoost = Math.random() * R.tf.boost;
  if (pick === "jump") R.jumpsLeft = sp.multi && Math.random() < sp.multi ? (R.tf === TIER_FIGHT[9] || R.tf === TIER_FIGHT[8] || Math.random() < .3 ? 2 : 1) : 0;
  if (pick === "jump" && !R.sim) { sfx("splash", .35); fightJumpFx(); }
}
function fightStep(dt, R) {
  R = R || REEL; const g = R.g;
  R.stT -= dt;
  if (R.st !== "tired" && R.stam < .18) { R.st = "tired"; R.stT = 2.5; }
  if (R.stT <= 0) nextFishState(R);
  const st = R.st, P0 = R.P * (.45 + .55 * R.stam);
  const F = st === "rage" ? R.tf.rageF * (.8 + .2 * R.stam) : st === "run" ? P0 * (1 + R.runBoost) : st === "dive" ? P0 * .82 * (g.lead ? .8 : 1) : st === "jump" ? P0 * .5 : (st === "tired" || st === "feint") ? P0 * .25 : st === "spin" ? P0 * .55 : st === "charge" ? P0 * .12 : P0 * .38;
  R.F += (F - R.F) * Math.min(1, dt * 6);
  // 자동 드랙: 감는 힘까지 버티는 가장 약한 칸 (v1.27: 예전엔 살짝 모자란 칸을 골라 지친 물고기를 감아도 줄이 조금씩 풀려 제자리걸음을 했어요)
  if (R.sim || S.autoDrag) { const need = R.F + (R.hold ? .3 : 0); let d = 1; while (d < 5 && dragLim(g, d) < need + .01) d++; R.drag = d; }
  const lim = dragLim(g, R.drag), raw = R.F + (R.hold ? .3 : 0);
  let out = 0;
  if (raw > lim) {
    out = (raw - lim) * 6;
    R.tension = lim + (raw - lim) * .12;   // v1.122: .25 → .12 · 힘이 드랙을 넘으면 줄이 풀려 나가며 충격을 흡수해요 (시작하자마자 끊기던 문제)
    R.heat += (out * .045 + (R.hold ? .25 : 0)) * g.heatMul * (st === "rage" ? 1 - g.calm : 1) * (S.isOwner && LAB.noHeat ? 0 : 1) * dt;   // 실험실: 과열 없음   // 몸부림 충격 흡수는 그때 쌓이는 과열도 줄여요
    R.dist += out * dt;
  } else {
    R.tension = raw;
    R.heat = Math.max(0, R.heat - (R.hold ? g.cool : g.cool * 1.6) * dt);
    if (R.hold) R.dist -= g.speed * (1 - Math.min(.85, R.F * .6)) * dt;
    else { R.dist += R.F * .7 * dt; if (st === "cruise" || st === "tired") R.stam = Math.min(1, R.stam + R.tf.regen * dt); }   // v1.122: 쉬는 동안(유영 · 지침)만 회복 — 드랙이 세져서 줄이 덜 풀려도 버티기만 하면 지쳐요
  }
  if (st === "rage" && g.calm) { const pre = R.tension; R.tension *= 1 - g.calm; if (!R.sim && R.hold && pre > g.lineMax && R.tension <= g.lineMax) fightSave("calm"); }
  if (!R.hold && R.tension > g.lineMax * .97) R.tension = g.lineMax * .97;   // v1.122: 손을 떼고 있으면 줄이 풀려 나가서 끊기진 않아요 — 대신 줄이 다 풀리면(릴 줄 길이) 도망가요   // 몸부림 충격 흡수: 물고기 힘(지치는 속도)은 그대로, 줄에 걸리는 장력만 줄어요
  R.lineOut = out;
  // v1.126 변수 행동 게이지 (0 → 1 이면 놓쳐요)
  const tier = R.r && R.r.f ? R.r.f.tier : 0;
  // 바르게 대응해도 등급이 높을수록 게이지가 조금씩은 차요 → 그 능력이 좋은 낚싯대 · 채비가 대물에서 차이를 만들어요
  const hi = .1 + .03 * tier;
  // *Raw = 장비 능력이 없었다면 찼을 양 → 그건 넘었는데 실제론 안 넘었으면 「버팀!」 (v1.133)
  if (st === "spin") { const inc = dt * ((R.hold ? .75 : 0) + hi); R.twist += inc * (1 - g.twistRes); R.twistRaw = (R.twistRaw || 0) + inc; } else { R.twist = Math.max(0, R.twist - dt * .25); R.twistRaw = Math.max(0, (R.twistRaw || 0) - dt * .25); }
  if (st === "dive" && R.sp && R.sp.snag) { const inc = dt * R.sp.snag * (R.hold ? hi * 2 : 1); R.snag += inc * (1 - g.lift); R.snagRaw = (R.snagRaw || 0) + inc; } else { R.snag = Math.max(0, R.snag - dt * .2); R.snagRaw = Math.max(0, (R.snagRaw || 0) - dt * .2); }
  if (st === "charge") { R.dist -= (1 + tier * .12) * dt; const inc = dt * (R.hold ? hi * 2.5 : 1.05); R.slack += inc * g.slackMul * (1 - .6 * g.sense); R.slackRaw = (R.slackRaw || 0) + inc; } else { R.slack = Math.max(0, R.slack - dt * .6); R.slackRaw = Math.max(0, (R.slackRaw || 0) - dt * .6); }
  if (!R.sim) { if (R.twistRaw >= 1 && R.twist < 1) fightSave("twist"); if (R.snagRaw >= 1 && R.snag < 1) fightSave("snag"); if (R.slackRaw >= 1 && R.slack < 1) fightSave("slack"); if (R.dist > 60 && g.far > 60) fightSave("far"); }
  if (R.burst && R.hold) R.heat += .35 * g.heatMul * dt;   // 속임수 돌진 때 감고 있으면 릴이 확 뜨거워져요
  if (R.twist >= 1) return "twist";
  if (R.snag >= 1) return "snag";
  if (R.slack >= 1) return "slack";
  R.stam = Math.max(0, R.stam - (R.F * (st === "run" || st === "rage" ? 1.4 : 1) + out * .05) / R.S0 * g.tire * dt);
  R.maxHeat = Math.max(R.maxHeat, R.heat);
  if (st === "jump" && R.hold && !R.jumpChecked && R.stT < .6) { R.jumpChecked = true; const jr = Math.random(); if (!g.barbed && R.tension > .55 && jr < .4 * g.jump) { R.shook = true; return "shake"; } if (!R.sim && R.tension > .55 && jr < .4) fightSave("jump"); }
  if (!(S.isOwner && LAB.noBreak) && R.tension > g.lineMax) return "snap";   // 실험실: 줄 안 끊김
  if (R.heat >= 1) { R.heat = 1; R.overT += dt; if (R.overT > .8) return "heat"; } else R.overT = 0;
  if (R.dist <= g.landAt) return "land";
  if (R.dist > g.far) return "far";   // v1.122: 도망 한계 = 릴에 감긴 줄 길이
  return null;
}
/* v1.133 「버팀!」: 실수해서 놓칠 뻔했는데 장비 능력 덕분에 버틴 순간 (싸움마다 종류별로 한 번) */
const SAVE_KO = { twist: ["🌀", "꼬임 방지 덕분에 줄이 안 끊겼어요"], snag: ["🪨", "들어 올리기 덕분에 바위에서 빼냈어요"], slack: ["💨", "감도 · 바늘 덕분에 안 빠졌어요"],
  jump: ["🪝", "점프했는데 바늘이 안 빠졌어요"], calm: ["💥", "충격 흡수 덕분에 줄이 버텼어요"], far: ["📏", "긴 릴 줄 덕분에 안 놓쳤어요 (60m 넘음)"] };
function fightSave(kind) {
  const R = REEL; if (!R.on || R.sim) return; R.saved = R.saved || {}; if (R.saved[kind]) return; R.saved[kind] = 1;
  const [ico, txt] = SAVE_KO[kind] || ["🛡️", "장비 덕분에 버텼어요"];
  stat("saves"); try { navigator.vibrate && navigator.vibrate([20, 40, 60]); } catch {} sfx("jingle-rare", .35);
  on.saved(kind, ico, txt); return;
  const el = h("div", { class: "fsave" }, h("span", { class: "fsave-i", text: ico }), h("b", { text: "버팀!" }), h("small", { text: txt }));
  for (let i = 0; i < 10; i++) { const sp = h("i", { class: "fsave-s" }); sp.style.setProperty("--a", (i * 36) + "deg"); el.append(sp); }
  box.append(el); setTimeout(() => el.remove(), 2200);
}
  /* ---- 어촌생활 4835~4864줄: 예상 성공률 (시뮬레이션) ---- */
const SIM_CACHE = new Map(), SIM_N = 120, SIM_LAG = 18;
function simRate(g, tier) {
  // 장비끼리 공정하게 비교하려고 늘 같은 난수(같은 물고기 움직임)로 돌려요 → 차이는 장비 때문에만 생겨요
  const rnd0 = Math.random; let seed = 12345 + tier * 7919;
  Math.random = () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
  try { return simRun(g, tier); } finally { Math.random = rnd0; }
}
function simRun(g, tier) {
  const pool = BUILTIN.filter(f => f.tier === tier); let win = 0;
  for (let i = 0; i < SIM_N; i++) {
    const R = reelInit({ f: pool[(i * 7) % pool.length], k: 1 }, null, { ...g }); R.sim = true;
    const seen = []; let o = null;
    while (!o && R.time < 120) {
      const vis = R.st === "feint" && (R.feintLen - R.stT) < R.feintLen * (1 - R.g.sense) * .95 ? "tired" : R.st;   // 사람도 속임수를 알아채기 전엔 「지침」으로 봐요
      seen.push(vis); const st = seen.length > SIM_LAG ? seen.shift() : "run";
      R.hold = (st === "cruise" || st === "tired" || st === "dive" || st === "charge") && R.heat < .55 && R.tension / R.g.lineMax < .85;
      R.time += 1 / 60; o = fightStep(1 / 60, R);
    }
    if (o === "land") win++;
  }
  return win / SIM_N;
}
const curGear = () => ({ rod: P.rod, reel: P.reel, line: P.line, tackles: equipped().map(x => x.id) });
const gearKey = (ov) => [ov.rod, ov.reel, ov.line, ov.tackles.slice().sort().join("+"), P.tools.net && !offed("net") ? 1 : 0, rodUpLv(ov.rod)].join("|");
function simRates(ov, cb) {
  const key = gearKey(ov); if (SIM_CACHE.has(key)) { cb(SIM_CACHE.get(key)); return; }
  const g = gearStats(ov), out = {}; let t = 2;
  const step = () => { out[t] = simRate(g, t); if (++t <= 9) setTimeout(step, 0); else { SIM_CACHE.set(key, out); cb(out); } };
  setTimeout(step, 0);
}
  /* ---- 어촌생활 8665~8677줄: 툰 명암 ---- */
let TOON_GRAD = null, EDGE_MAT = null, OUTLINE_MAT = null;
function toonGrad() {
  if (TOON_GRAD) return TOON_GRAD;
  const d = new Uint8Array([132, 128, 134, 255, 190, 186, 184, 255, 232, 229, 224, 255]);
  TOON_GRAD = new T3.DataTexture(d, 3, 1, T3.RGBAFormat);
  TOON_GRAD.minFilter = TOON_GRAD.magFilter = T3.NearestFilter; TOON_GRAD.generateMipmaps = false; TOON_GRAD.needsUpdate = true;
  return TOON_GRAD;
}
function phong(color, extra) {
  const e = Object.assign({}, extra || {}); delete e.shininess; delete e.specular; delete e.flatShading;
  return new T3.MeshToonMaterial(Object.assign({ color, gradientMap: toonGrad() }, e));
}
const lam = phong;
  /* ---- 어촌생활 9817~10440줄: 3D 물고기 (직접 만든 모델) · 낚싯대 · 릴 3D ---- */
const SWIM_T = { value: 0 };
const FISH3D = new Map();   // 물고기 id → { geo, mat }
function swimMat(map) {
  const m = new T3.MeshToonMaterial({ map, gradientMap: toonGrad(), side: T3.DoubleSide });
  // 에셋 팩의 헤엄 셰이더를 옮긴 것: 머리(+z) 쪽은 고정, 꼬리 쪽일수록 좌우로 흔들림
  m.onBeforeCompile = (sh) => {
    sh.uniforms.swimT = SWIM_T;
    sh.vertexShader = "uniform float swimT;\n" + sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n  float swM = clamp(0.3 - position.z, 0.0, 1.2);\n  transformed.x += sin(swimT * 7.5 + position.z * 6.4) * 0.09 * swM;");
  };
  return m;
}
/* ---------- 직접 만든 3D 물고기 (v1.34) ----------
   그림(2D)으로만 있던 물고기 50종 + 갯벌 생물 3종을 코드로 깎은 3D 모델로 바꿔요.
   몸통은 단면 고리를 이어 붙인 관(머리 +z), 지느러미는 얇은 판, 무늬는 물고기마다 그린 텍스처 한 장(몸통 · 지느러미 · 눈 색이 한 장에 다 있음).
   에셋 모델과 똑같이 길이 1로 맞춰서 FISH3D에 넣으면 손에 들기 · 대물 연출 · 도감 사진 · 수족관이 모두 3D가 돼요 */
const SHELL_ART = {
  "s-bajirak": { shape: "clam", body: "#b8a58a", belly: "#efe4d0", fin: "#8a7a62", pattern: "waves", pc: "#6a5a46" },
  "s-matjogae": { shape: "razor", body: "#d8b878", belly: "#f4e8cc", fin: "#a88a52", pattern: "stripes", pc: "#9a7a46" },
  "s-kkotge": { shape: "crab", body: "#c25a3a", belly: "#f2dccc", fin: "#a8402a", pattern: "spots", pc: "#e8a080" },
};
const PF_UV = { white: [.9, .012], black: [.65, .012], fin: (u, k) => [.02 + .96 * clamp(u, 0, 1), .04 + .16 * clamp(k, 0, 1)] };
function pfShade(hex, k) { const c = new T3.Color(hex); if (k < 0) c.lerp(new T3.Color(0x000000), -k); else c.lerp(new T3.Color(0xffffff), k); return "#" + c.getHexString(); }
function pfTexture(a, seed) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  // 몸통 (위 3/4): 등 → 배 그라데이션, 머리는 오른쪽
  const gr = g.createLinearGradient(0, 0, 0, 192);
  gr.addColorStop(0, pfShade(a.body, -.18)); gr.addColorStop(.36, a.body); gr.addColorStop(.62, pfShade(a.body, .12)); gr.addColorStop(.78, a.belly); gr.addColorStop(1, a.belly);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 196);
  let s = seed || 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pc = a.pc || pfShade(a.body, -.35);
  g.save(); g.fillStyle = pc; g.strokeStyle = pc;
  if (a.pattern === "stripes") { g.globalAlpha = .62; const n = 6; for (let i = 0; i < n; i++) { const x = 30 + i * 34; g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x + 8, 0); g.lineTo(x + 4 + 3, 128); g.lineTo(x - 9, 128); g.closePath(); g.fill(); } }
  if (a.pattern === "spots") { g.globalAlpha = .85; const n = a.dense ? 90 : 26; for (let i = 0; i < n; i++) { const r = a.dense ? 2 + rnd() * 3 : 4 + rnd() * 6; g.beginPath(); g.arc(14 + rnd() * 228, 6 + rnd() * (a.dense ? 170 : 120), r, 0, 7); g.fill(); } }
  if (a.pattern === "waves") { g.globalAlpha = .75; g.lineWidth = 3.5; for (let i = 0; i < 7; i++) { g.beginPath(); for (let x = 0; x <= 236; x += 6) { const y = 8 + i * 11 + Math.sin(x / 13 + i * 1.7) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
  if (a.pattern === "finlets") { g.globalAlpha = .95; g.fillRect(0, 84, 240, 12); }
  g.restore();
  // 옆줄 · 아가미 · 입
  g.save(); g.globalAlpha = .22; g.strokeStyle = "#ffffff"; g.lineWidth = 2; g.beginPath(); g.moveTo(10, 78); g.quadraticCurveTo(128, 70, 214, 64); g.stroke();
  g.globalAlpha = .38; g.strokeStyle = pfShade(a.body, -.5); g.lineWidth = 3; g.beginPath(); g.arc(240, 96, 44, Math.PI * .62, Math.PI * 1.38); g.stroke();
  g.globalAlpha = .6; g.lineWidth = 2.5; g.beginPath(); g.moveTo(256, 118); g.lineTo(242, 122); g.stroke(); g.restore();
  if (a.shine) { g.save(); const mg = g.createLinearGradient(0, 0, 0, 192); mg.addColorStop(0, "#6f8496"); mg.addColorStop(.35, "#b9c6d0"); mg.addColorStop(.55, "#eef3f6"); mg.addColorStop(.7, "#c3ced6"); mg.addColorStop(1, "#e8eef2"); g.fillStyle = mg; g.fillRect(0, 0, 256, 196);
    g.globalAlpha = .35; g.strokeStyle = "#ffffff"; g.lineWidth = 2; for (let x = 6; x < 250; x += 10) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 6, 150); g.stroke(); } g.restore(); }
  if (a.shimmer) { g.save(); const sg = g.createLinearGradient(0, 0, 256, 192); sg.addColorStop(.2, "rgba(255,255,255,0)"); sg.addColorStop(.5, "rgba(255,255,255,.45)"); sg.addColorStop(.8, "rgba(255,255,255,0)"); g.fillStyle = sg; g.fillRect(0, 0, 256, 192); g.restore(); }
  // 지느러미 띠 (아래): 지느러미 색 + 살 무늬, 끝으로 갈수록 밝게
  const fg = g.createLinearGradient(0, 246, 0, 200); fg.addColorStop(0, pfShade(a.fin, -.12)); fg.addColorStop(1, pfShade(a.fin, .28));
  g.fillStyle = fg; g.fillRect(0, 196, 256, 54);
  g.save(); g.globalAlpha = .28; g.strokeStyle = pfShade(a.fin, -.45); g.lineWidth = 1.5; for (let x = 4; x < 256; x += 9) { g.beginPath(); g.moveTo(x, 248); g.lineTo(x + 3, 198); g.stroke(); } g.restore();
  // 눈 색 칸
  g.fillStyle = "#151515"; g.fillRect(140, 250, 56, 6); g.fillStyle = "#ffffff"; g.fillRect(200, 250, 56, 6);
  const tex = ycTex(c); tex.anisotropy = 4; return tex;
}
// 기하 도우미: 점 · uv · 삼각형을 모아서 마지막에 한 덩어리로
function pfB() { return { p: [], uv: [], ix: [] }; }
function pfV(b, x, y, z, u, v) { b.p.push(x, y, z); b.uv.push(u, v); return b.p.length / 3 - 1; }
// 3D 경로를 따라 단면 타원(rx 옆 · ry 위아래, ryB 아래쪽)을 이어 붙인 관
function pfTube(b, pts, rx, ry, o) {
  o = o || {}; const N = o.N || 18, up = new T3.Vector3(0, 1, 0), n = new T3.Vector3(), bn = new T3.Vector3(), t = new T3.Vector3(), start = b.p.length / 3;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; t.subVectors(c, a).normalize();
    n.crossVectors(t, Math.abs(t.y) > .9 ? new T3.Vector3(1, 0, 0) : up).normalize(); bn.crossVectors(n, t).normalize();   // bn ≈ 위쪽
    const u = pts.length > 1 ? i / (pts.length - 1) : 0;
    for (let k = 0; k <= N; k++) {
      const th = k / N * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), yv = cs;
      const rY = yv >= 0 ? ry[i] : (o.ryB ? o.ryB[i] : ry[i]);
      const P = pts[i].clone().addScaledVector(n, rx[i] * sn).addScaledVector(bn, rY * yv);
      const uv = o.uv ? o.uv(u, (yv + 1) / 2, sn) : [o.u0 + (o.u1 - o.u0) * u, .25 + .75 * (yv + 1) / 2];
      pfV(b, P.x, P.y, P.z, uv[0], uv[1]);
    }
  }
  const R = N + 1;
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N; k++) { const a = start + i * R + k, c = a + R; b.ix.push(a, c, a + 1, a + 1, c, c + 1); }
  const cap = (i, uvp) => { if (rx[i] < 1e-4 && ry[i] < 1e-4) return; const ce = pfV(b, pts[i].x, pts[i].y, pts[i].z, uvp[0], uvp[1]); for (let k = 0; k < N; k++) b.ix.push(ce, start + i * R + k, start + i * R + k + 1); };
  if (o.capA) cap(0, o.capA); if (o.capB) cap(pts.length - 1, o.capB);
}
// 지느러미: 밑변 점들과 끝 점들을 잇는 띠
function pfFin(b, base, tip) {
  const s = b.p.length / 3, n = base.length;
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, A = PF_UV.fin(u, 0), B = PF_UV.fin(u, 1); pfV(b, base[i].x, base[i].y, base[i].z, A[0], A[1]); pfV(b, tip[i].x, tip[i].y, tip[i].z, B[0], B[1]); }
  for (let i = 0; i < n - 1; i++) { const a = s + i * 2; b.ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
}
// 부채꼴 (꼬리 · 가슴지느러미): 중심점 + 바깥 테두리
function pfFan(b, ce, rim) {
  const s = pfV(b, ce.x, ce.y, ce.z, ...PF_UV.fin(.5, 0));
  rim.forEach((p, i) => pfV(b, p.x, p.y, p.z, ...PF_UV.fin(i / Math.max(1, rim.length - 1), 1)));
  for (let i = 0; i < rim.length - 1; i++) b.ix.push(s, s + 1 + i, s + 2 + i);
}
function pfBall(b, c, r, uv, sy) {
  const s = b.p.length / 3, W = 10, H = 7;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const th = j / H * Math.PI, ph = i / W * Math.PI * 2; pfV(b, c.x + r * Math.sin(th) * Math.cos(ph), c.y + r * (sy || 1) * Math.cos(th), c.z + r * Math.sin(th) * Math.sin(ph), uv[0], uv[1]); }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = s + j * (W + 1) + i, c2 = a + W + 1; b.ix.push(a, c2, a + 1, a + 1, c2, c2 + 1); }
}
function pfEye(b, x, y, z, r, side) { pfBall(b, new T3.Vector3(x, y, z), r, PF_UV.white); pfBall(b, new T3.Vector3(x + side * r * .5, y + r * .05, z + r * .18), r * .62, PF_UV.black); }
const V3 = (x, y, z) => new T3.Vector3(x, y, z);
const pfLine = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
// ── 보통 물고기 ──
function pfFish(b, a) {
  const len = a.len || 1, th = a.th || 1, puffer = th >= 1.4 && len < .85, H = .118 * th / len;
  const wr = puffer ? .86 : th >= 1.4 ? .32 : a.eel ? .9 : .44;
  const z0 = -.36, z1 = .5, M = 30;
  const f = (u) => Math.pow(u, .6) * Math.pow(1 - u, .38), up = .6 / .98, fmax = f(up);
  const hp = (u) => u < up ? .17 + .83 * f(u) / fmax : Math.max(.0, f(u) / fmax);
  const hump = (u) => a.hump ? .55 * Math.exp(-Math.pow((u - .8) / .07, 2)) : 0;
  const pts = [], rx = [], ry = [], ryB = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = z0 + (z1 - z0) * u, h = H * hp(u); pts.push(V3(0, -H * .06 * Math.sin(Math.PI * u), z)); ry.push(h * (1 + hump(u) * (u > .7 ? 1 : 0)) + (a.hump ? H * hump(u) : 0)); ryB.push(h * .92); rx.push(h * wr * (.55 + .45 * Math.min(1, u * 2.4))); }
  pfTube(b, pts, rx, ry, { ryB, u0: .02, u1: .98, capA: PF_UV.fin(0, 0) });
  const topAt = (u) => { const i = Math.round(u * (M - 1)); return { z: pts[i].z, y: pts[i].y + ry[i] * .96 }; }, botAt = (u) => { const i = Math.round(u * (M - 1)); return { z: pts[i].z, y: pts[i].y - ryB[i] * .96 }; };
  // 꼬리지느러미 (갈래)
  const T = H * (puffer ? .8 : 1.15), yb = H * .15, fork = a.round ? -.56 : -.5;
  pfFan(b, V3(0, 0, z0 + .01), [V3(0, yb, z0), V3(0, T * .7, z0 - .12), V3(0, T, z0 - .22), V3(0, T * .3, fork + .02), V3(0, 0, fork), V3(0, -T * .3, fork + .02), V3(0, -T, z0 - .22), V3(0, -T * .7, z0 - .12), V3(0, -yb, z0)]);
  // 등지느러미
  const dor = a.sail ? [.22, .86, H * 2.1] : a.crest ? [.08, .92, H * .5] : [.36, .74, H * .62];
  { const base = [], tip = []; for (let i = 0; i < 14; i++) { const t2 = i / 13, u = dor[0] + (dor[1] - dor[0]) * t2, p = topAt(u), pr = a.crest ? (.7 + .3 * Math.sin(Math.PI * t2)) : Math.pow(Math.sin(Math.PI * t2), .7) * (.55 + .7 * t2); base.push(V3(0, p.y - .004, p.z)); tip.push(V3(0, p.y + dor[2] * pr, p.z - dor[2] * pr * .35)); } pfFin(b, base, tip); }
  // 뒷지느러미
  { const base = [], tip = []; for (let i = 0; i < 8; i++) { const t2 = i / 7, u = .16 + .22 * t2, p = botAt(u), pr = Math.sin(Math.PI * t2) * (.6 + .5 * t2); base.push(V3(0, p.y + .004, p.z)); tip.push(V3(0, p.y - H * .5 * pr, p.z - H * .2 * pr)); } pfFin(b, base, tip); }
  // 토막지느러미(방어 · 고등어류)
  if (a.pattern === "finlets") for (let k = 0; k < 4; k++) { const u = .03 + k * .05; for (const s of [1, -1]) { const p = s > 0 ? topAt(u) : botAt(u); pfFan(b, V3(0, p.y, p.z + .012), [V3(0, p.y, p.z + .012), V3(0, p.y + s * H * .16, p.z - .01), V3(0, p.y, p.z - .02)]); } }
  // 가슴 · 배지느러미 (양쪽)
  for (const s of [1, -1]) {
    const i = Math.round(.76 * (M - 1)), p = pts[i], x = rx[i] * s * .92, y = p.y - ry[i] * .28, L2 = H * (puffer ? .6 : .85);
    pfFan(b, V3(x, y, p.z), [V3(x, y + .012, p.z + .01), V3(x + s * L2 * .5, y + L2 * .15, p.z - L2 * .7), V3(x + s * L2 * .55, y - L2 * .2, p.z - L2 * .9), V3(x + s * L2 * .2, y - L2 * .3, p.z - L2 * .5), V3(x, y - .012, p.z)]);
    const j = Math.round(.58 * (M - 1)), q = pts[j], yq = q.y - ryB[j] * .85, xq = rx[j] * s * .5;
    pfFan(b, V3(xq, yq, q.z), [V3(xq, yq, q.z + .01), V3(xq + s * H * .2, yq - H * .45, q.z - H * .35), V3(xq, yq, q.z - .03)]);
  }
  // 주둥이(청새치 · 학꽁치 · 꽁치)
  if (a.bill) { const bl = a.len > 1.2 ? .16 : .26, bp = pfLine(6, (t2) => V3(0, -H * .02, z1 - .01 + bl * t2)), r = pfLine(6, (t2) => H * .1 * (1 - t2) + .001); pfTube(b, bp, r, r, { N: 8, uv: () => [.97, .5] }); }
  // 눈
  { const i = Math.round(.87 * (M - 1)), p = pts[i], r = H * .15 * (a.eye || 1) * (puffer ? 1.2 : 1); for (const s of [1, -1]) pfEye(b, s * rx[i] * .9, p.y + ry[i] * .26, p.z, r, s); }
}
// ── 장어형 (갈치 · 붕장어) ──
function pfEel(b, a) {
  const H = .048 * (a.th || 1), M = 46, wr = a.taper ? .26 : .9, pts = [], rx = [], ry = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = -.5 + u, prof = Math.min(1, Math.pow(u / .35, .8)) * Math.pow(1 - Math.pow(u, 6), .5); pts.push(V3(0, 0, z)); ry.push(H * Math.max(a.taper ? .03 : .2, prof)); rx.push(H * wr * Math.max(a.taper ? .1 : .2, prof)); }
  pfTube(b, pts, rx, ry, { u0: .02, u1: .98, capA: PF_UV.fin(0, 0) });
  const base = [], tip = [], base2 = [], tip2 = [];
  for (let i = 2; i < M - 6; i++) { const p = pts[i]; base.push(V3(0, p.y + ry[i] * .9, p.z)); tip.push(V3(0, p.y + ry[i] + H * (a.taper ? .7 : .6), p.z - .01)); if (!a.taper && i < M * .55) { base2.push(V3(0, p.y - ry[i] * .9, p.z)); tip2.push(V3(0, p.y - ry[i] - H * .5, p.z - .01)); } }
  pfFin(b, base, tip); if (base2.length) pfFin(b, base2, tip2);
  for (const s of [1, -1]) { const i = M - 9, p = pts[i]; pfFan(b, V3(s * rx[i], p.y - ry[i] * .2, p.z), [V3(s * rx[i], p.y, p.z + .01), V3(s * (rx[i] + H * .6), p.y - H * .2, p.z - H * .6), V3(s * rx[i], p.y - ry[i] * .5, p.z - .01)]); }
  if (a.bill || a.taper) { const bp = pfLine(5, (t2) => V3(0, -H * .1, .49 + .04 * t2)), r = pfLine(5, (t2) => H * .35 * (1 - t2) + .001); pfTube(b, bp, r, r, { N: 8, uv: () => [.97, .6] }); }
  const i = M - 4, p = pts[i]; for (const s of [1, -1]) pfEye(b, s * rx[i] * .85, p.y + ry[i] * .3, p.z, H * (a.taper ? .42 : .3), s);
}
// ── 넙치형 (광어 · 도다리): 납작하게 누워 헤엄, 눈은 위쪽 ──
function pfFlat(b, a) {
  const M = 26, pts = [], rx = [], ry = [], W = .27 * (a.th || 1);
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = -.32 + .82 * u, prof = Math.pow(Math.sin(Math.PI * Math.min(1, .08 + u * .92)), .55); pts.push(V3(0, 0, z)); rx.push(W * Math.max(.12, prof)); ry.push(.035 * Math.max(.3, prof)); }
  pfTube(b, pts, rx, ry, { ryB: ry.map(v => v * .6), u0: .02, u1: .98, capA: PF_UV.fin(0, 0), uv: (u, yv, sn) => [.02 + .96 * (.5 + .5 * sn * .9) * 0 + .02 + .94 * u, yv > .5 ? .25 + .75 * (.35 + .65 * (.5 + .5 * Math.abs(sn))) : .27] });
  for (const s of [1, -1]) { const base = [], tip = []; for (let i = 1; i < M - 3; i++) { const p = pts[i], wv = Math.sin(i * .9) * .006; base.push(V3(s * rx[i] * .96, p.y, p.z)); tip.push(V3(s * (rx[i] + .045 + wv), p.y + wv, p.z - .01)); } pfFin(b, base, tip); }
  pfFan(b, V3(0, 0, -.31), [V3(.03, 0, -.32), V3(.1, 0, -.45), V3(0, 0, -.5), V3(-.1, 0, -.45), V3(-.03, 0, -.32)]);
  const i = M - 5, p = pts[i]; for (const s of [1, -1]) pfEye(b, s * .028, p.y + ry[i] + .012, p.z + s * .015, .022, s * .3);
}
// ── 가오리 ──
function pfRay(b, a) {
  const M = 24, pts = [], rx = [], ry = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = -.16 + .66 * u, w = u < .5 ? Math.pow(u / .5, .8) : Math.pow((1 - u) / .5, .9); pts.push(V3(0, .01 * Math.sin(Math.PI * u), z)); rx.push(.035 + .47 * w); ry.push(.03 + .025 * Math.sin(Math.PI * u)); }
  pfTube(b, pts, rx, ry, { ryB: ry.map(v => v * .5), u0: .02, u1: .98, capA: PF_UV.fin(0, 0), capB: [.98, .9] });
  const tp = pfLine(12, (t2) => V3(0, .005, -.16 - .62 * t2)), tr = pfLine(12, (t2) => .016 * (1 - t2) + .002);
  pfTube(b, tp, tr, tr, { N: 8, uv: () => PF_UV.fin(.3, .3) });
  pfFin(b, [V3(0, .02, -.3), V3(0, .02, -.36)], [V3(0, .06, -.33), V3(0, .05, -.38)]);
  const i = M - 6, p = pts[i]; for (const s of [1, -1]) pfEye(b, s * .05, p.y + ry[i] + .005, p.z, .018, s * .4);
}
// ── 문어 · 주꾸미 ──
function pfOcto(b, a, big) {
  const M = 16, pts = [], rx = [], ry = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = .02 + .48 * u, prof = Math.pow(Math.sin(Math.PI * (.12 + .88 * u)), .55); pts.push(V3(0, .05 * u, z)); rx.push(.15 * prof); ry.push(.16 * prof); }
  pfTube(b, pts, rx, ry, { u0: .1, u1: .98, capA: PF_UV.fin(.5, .2) });
  for (let k = 0; k < 8; k++) {
    const ph = k / 8 * Math.PI * 2 + .2, cx = Math.cos(ph), cy = Math.sin(ph), L = big ? 1 : .8, curl = (k % 2 ? 1 : -1);
    const curve = new T3.CatmullRomCurve3([V3(cx * .07, cy * .07 - .02, .06), V3(cx * .16, cy * .12 - .05, -.06), V3(cx * .2, cy * .14 - .06, -.25 * L), V3(cx * .17 + curl * .05, cy * .1 - .04, -.45 * L), V3(cx * .1 + curl * .1, cy * .06, -.55 * L)]);
    const cp = curve.getPoints(18), r = cp.map((_, i) => .036 * (1 - i / cp.length) + .004);
    pfTube(b, cp, r, r, { N: 8, uv: (u, yv) => [.05 + .3 * u, .3 + .45 * yv] });
  }
  for (const s of [1, -1]) pfEye(b, s * .1, .07, .1, .035, s);
}
// ── 오징어 (무늬오징어) ──
function pfSquid(b, a) {
  const M = 22, pts = [], rx = [], ry = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = -.02 + .52 * u, prof = Math.pow(Math.sin(Math.PI * (.06 + .94 * (1 - u) * .5 + .0)), .6) * (u > .8 ? Math.pow((1 - u) / .2, .6) : 1); pts.push(V3(0, 0, z)); rx.push(.09 * prof + .004); ry.push(.08 * prof + .004); }
  pfTube(b, pts, rx, ry, { u0: .1, u1: .98, capA: PF_UV.fin(.5, .2) });
  for (const s of [1, -1]) { const base = [], tip = []; for (let i = 2; i < M - 1; i++) { const u = i / (M - 1), w = Math.sin(Math.PI * (u - .08) / .92) * .09; base.push(V3(s * rx[i] * .9, 0, pts[i].z)); tip.push(V3(s * (rx[i] + Math.max(.004, w)), .004, pts[i].z)); } pfFin(b, base, tip); }
  const hp = pfLine(5, (t2) => V3(0, 0, -.02 - .08 * t2)), hr = pfLine(5, (t2) => .07 - .02 * t2); pfTube(b, hp, hr, hr, { N: 14, u0: .05, u1: .1 });
  for (let k = 0; k < 10; k++) {
    const ph = k / 10 * Math.PI * 2, cx = Math.cos(ph), cy = Math.sin(ph), L = k === 0 || k === 5 ? .52 : .3;
    const curve = new T3.CatmullRomCurve3([V3(cx * .04, cy * .04, -.1), V3(cx * .07, cy * .06, -.1 - L * .4), V3(cx * .05 + Math.sin(k) * .03, cy * .05, -.1 - L)]);
    const cp = curve.getPoints(10), r = cp.map((_, i) => .016 * (1 - i / cp.length) + .003); pfTube(b, cp, r, r, { N: 6, uv: (u, yv) => [.05 + .2 * u, .4 + .4 * yv] });
  }
  for (const s of [1, -1]) pfEye(b, s * .065, .02, -.06, .03, s);
}
// ── 바다의 용 ──
function pfDragon(b, a) {
  const M = 56, pts = [], rx = [], ry = [];
  for (let i = 0; i < M; i++) { const u = i / (M - 1), z = -.5 + u * .86, wob = Math.sin(u * Math.PI * 3.2) * .07 * (1 - u * .6); pts.push(V3(wob, Math.sin(u * Math.PI * 2.2) * .03, z)); const r = .026 + .05 * Math.pow(Math.sin(Math.PI * Math.min(1, .15 + u * .9)), .7); rx.push(r); ry.push(r * 1.05); }
  pfTube(b, pts, rx, ry, { u0: .02, u1: .8, capA: PF_UV.fin(0, 0) });
  // 머리
  const hp = pfLine(10, (t2) => V3(pts[M - 1].x, pts[M - 1].y + .01, .36 + .15 * t2)), hr = pfLine(10, (t2) => .085 * Math.pow(Math.sin(Math.PI * (.25 + .75 * t2)), .5) + .004), hry = hr.map((v, i) => v * (i > 6 ? .7 : 1));
  pfTube(b, hp, hr, hry, { u0: .8, u1: .98, capA: [.85, .6] });
  // 갈기 (등을 따라 금빛 가시)
  for (let i = 4; i < M - 1; i += 4) { const p = pts[i], h2 = ry[i] * .9 + .012; pfFan(b, V3(p.x, p.y + ry[i] * .9, p.z), [V3(p.x, p.y + ry[i] * .9, p.z + .014), V3(p.x, p.y + ry[i] + h2, p.z - .02), V3(p.x, p.y + ry[i] * .9, p.z - .022)]); }
  // 뿔 · 수염 · 꼬리 지느러미
  for (const s of [1, -1]) {
    const hc = new T3.CatmullRomCurve3([V3(s * .03, .05, .42), V3(s * .05, .1, .37), V3(s * .06, .12, .3)]).getPoints(8), r = hc.map((_, i) => .014 * (1 - i / hc.length) + .002);
    pfTube(b, hc, r, r, { N: 6, uv: () => PF_UV.fin(.7, .9) });
    const wc = new T3.CatmullRomCurve3([V3(s * .03, -.01, .5), V3(s * .1, -.03, .45), V3(s * .14, -.06, .33), V3(s * .12, -.1, .22)]).getPoints(12), wr2 = wc.map(() => .004);
    pfTube(b, wc, wr2, wr2, { N: 5, uv: () => PF_UV.fin(.6, .8) });
    pfEye(b, s * .05, .035, .45, .018, s);
    const lp = pts[Math.round(M * .7)]; pfFan(b, V3(lp.x + s * .03, lp.y - .03, lp.z), [V3(lp.x + s * .03, lp.y - .03, lp.z + .01), V3(lp.x + s * .09, lp.y - .09, lp.z - .02), V3(lp.x + s * .05, lp.y - .1, lp.z - .05), V3(lp.x + s * .03, lp.y - .03, lp.z - .02)]);
  }
  const tp = pts[0]; pfFan(b, V3(tp.x, tp.y, tp.z + .01), [V3(tp.x, tp.y + .01, tp.z), V3(tp.x, tp.y + .09, tp.z - .07), V3(tp.x, tp.y, tp.z - .04), V3(tp.x, tp.y - .09, tp.z - .07), V3(tp.x, tp.y - .01, tp.z)]);
}
// ── 갯벌 생물 ──
function pfClam(b, a) {
  for (const s of [1, -1]) { const M = 14, pts = [], rx = [], ry = []; for (let i = 0; i < M; i++) { const u = i / (M - 1), prof = Math.pow(Math.sin(Math.PI * u), .6); pts.push(V3(0, s * .02, -.45 + .9 * u)); rx.push(.38 * prof * (1 - .25 * u)); ry.push(.14 * prof); }
    pfTube(b, pts, rx, ry, { ryB: ry.map(() => .002), u0: .02, u1: .98 }); }
}
function pfRazor(b, a) {
  const pts = pfLine(16, (t2) => V3(0, 0, -.5 + t2)), r = pts.map((_, i) => (i === 0 || i === 15) ? .03 : .075), ry = r.map(v => v * .7);
  pfTube(b, pts, r, ry, { u0: .02, u1: .98, capA: PF_UV.fin(.2, .3), capB: PF_UV.fin(.8, .3) });
  const fp = pfLine(5, (t2) => V3(0, -.01, .5 + .1 * t2)), fr = pfLine(5, (t2) => .04 * (1 - t2 * .6)); pfTube(b, fp, fr, fr, { N: 10, uv: () => [.5, .27], capB: [.5, .27] });
}
function pfCrab(b, a) {
  const pts = pfLine(14, (t2) => V3(0, .02 * Math.sin(Math.PI * t2), -.22 + .44 * t2)), rx = pts.map((_, i) => .32 * Math.pow(Math.sin(Math.PI * (.08 + .84 * i / 13)), .5)), ry = rx.map(v => v * .3);
  pfTube(b, pts, rx, ry, { ryB: ry.map(v => v * .4), u0: .02, u1: .98 });
  for (const s of [1, -1]) {
    for (let k = 0; k < 4; k++) { const z = -.12 + k * .08, lc = new T3.CatmullRomCurve3([V3(s * .25, 0, z), V3(s * .38, .06, z - .03), V3(s * .48, -.04, z - .06), V3(s * .52, -.12, z - .08)]).getPoints(10), r = lc.map((_, i) => .022 * (1 - i / 12)); pfTube(b, lc, r, r, { N: 6, uv: () => PF_UV.fin(.4, .5) }); }
    const ac = new T3.CatmullRomCurve3([V3(s * .2, 0, .15), V3(s * .3, .05, .26), V3(s * .24, .06, .38)]).getPoints(8), ar = ac.map(() => .03); pfTube(b, ac, ar, ar, { N: 8, uv: () => [.5, .7] });
    pfBall(b, V3(s * .2, .06, .44), .075, [.5, .75], .8);
    const pc = [V3(s * .18, .06, .5), V3(s * .14, .05, .58)], pr = [.03, .006]; pfTube(b, pc, pr, pr, { N: 6, uv: () => PF_UV.fin(.9, .9) });
    const st = [V3(s * .06, .04, .2), V3(s * .07, .1, .23)], sr = [.012, .012]; pfTube(b, st, sr, sr, { N: 6, uv: () => [.5, .7] }); pfBall(b, V3(s * .07, .11, .23), .022, PF_UV.black);
  }
}
const PF_SHAPES = { eel: pfEel, flat: pfFlat, ray: pfRay, octo: pfOcto, squid: pfSquid, dragon: pfDragon, clam: pfClam, razor: pfRazor, crab: pfCrab };
function buildProcFish() {
  if (!T3) return;
  const todo = BUILTIN.filter(f => !f.model && f.art).map(f => [f.id, f.art]).concat(Object.entries(SHELL_ART));
  for (const [id, a] of todo) {
    if (FISH3D.has(id)) continue;
    try {
      const b = pfB(); (PF_SHAPES[a.shape] || pfFish)(b, a, id === "b-daewangmuneo");
      const geo = new T3.BufferGeometry();
      geo.setAttribute("position", new T3.Float32BufferAttribute(b.p, 3)); geo.setAttribute("uv", new T3.Float32BufferAttribute(b.uv, 2)); geo.setIndex(b.ix);
      geo.computeBoundingBox(); const bb = geo.boundingBox, c = new T3.Vector3(); bb.getCenter(c); geo.translate(-c.x, -c.y, -c.z);
      const len = Math.max(bb.max.z - bb.min.z, bb.max.x - bb.min.x, .01); geo.scale(1 / len, 1 / len, 1 / len);
      geo.computeVertexNormals(); geo.computeBoundingBox();
      const mat = swimMat(pfTexture(a, hashStr(id) % 233280));
      if (a.glow) { mat.emissive = new T3.Color(a.shape === "ray" ? 0x5a6aff : 0xffd84d); mat.emissiveIntensity = .22; }
      FISH3D.set(id, { geo, mat, proc: true, top: ["flat", "ray", "crab", "clam"].includes(a.shape) });
    } catch (e) { console.warn("procfish", id, e); }
  }
}
/* ---------- 낚싯대 3D 모델 14종 (v1.38): a/rods.json — 손에 든 낚싯대 · 상점/가방 그림 ----------
   tools/rods_pack.py가 OBJ 팩을 줄여 담은 묶음. 오기 전에는 예전처럼 막대 낚싯대 · 그린 그림으로 보여요 */
const ROD3D = new Map();   // 낚싯대 id → { geo, parts, top, reel }
const ROD_PIC = new Map(); // 낚싯대 id → 그림(캔버스)
const ROD_HOLD = 1.45;     // 손에 들 때 배율 (모델 1 = 약 1m, 막대 낚싯대 2.6과 비슷하게)
let rodPackP = null;
function loadRodModels() {
  if (!T3 || rodPackP) return;
  const dec = (b, Arr) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Arr(u.buffer); };
  rodPackP = fetch(YC_ASSET + "rods.json?v=" + GAME_VER).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((pack) => {
    for (const [id, m] of Object.entries(pack)) {
      const q = dec(m.v, Int16Array), pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) { const k = i % 3; pos[i] = m.lo[k] + (q[i] + 32767) * m.sc[k]; }
      const idx = [], geo = new T3.BufferGeometry();
      m.g.forEach((g, k) => { const a = dec(g.i, Uint16Array); geo.addGroup(idx.length, a.length, k); for (let i = 0; i < a.length; i++) idx.push(a[i]); });
      geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      ROD3D.set(id, { geo, parts: m.g, top: m.lo[1] + m.len, reel: m.reel || null });
    }
    try { const mr = buildMerchantRod(); ROD3D.set("merchant", mr); rodMatCache.delete("merchant"); rodMatCache.delete("merchant|n"); ROD_AXIS.clear(); } catch (e) { console.warn("merchant rod", e); }
    try { ROD3D.set("primal", buildPrimalRod()); rodMatCache.delete("primal"); rodMatCache.delete("primal|n"); ROD_AXIS.clear(); } catch (e) { console.warn("primal rod", e); }   // v1.124 종결 낚싯대
    makeRodPics();
    for (const k of [...iconCache.keys()]) if (k.startsWith("rod|")) iconCache.delete(k);
    refreshSheet();
  }).catch((e) => console.warn("rods.json", e));
}
// 재질: 부품마다 색 · 빛(발광) · 투명. noReel이면 모델의 릴은 숨겨요(내가 고른 릴을 대신 달아요)
const rodMatCache = new Map();
function rodMats(id, noReel) {
  const key = id + (noReel ? "|n" : ""); if (rodMatCache.has(key)) return rodMatCache.get(key);
  const m = ROD3D.get(id), arr = m.parts.map(p => {
    const mt = phong(new T3.Color(p.c).getHex(), { side: T3.DoubleSide });
    if (p.e) { mt.emissive = new T3.Color(p.e); mt.emissiveIntensity = 1.3; }
    if (p.o) { mt.transparent = true; mt.opacity = p.o; }
    if (p.s) mt.color.offsetHSL(0, 0, .06);   // 금속 · 유리는 조금 밝게
    if (noReel && p.reel) mt.visible = false;
    return mt;
  });
  rodMatCache.set(key, arr); return arr;
}
function buildMerchantRod() {   // v1.107.1 장사꾼의 낚싯대 (y가 위 · 릴은 +z 쪽)
  const parts = [
    { c: "#3b2114", list: [] },            // 0 나무 끝마개
    { c: "#5c4021", list: [] },            // 1 가죽 손잡이
    { c: "#c9973f", s: 1, list: [] },      // 2 놋쇠 띠 · 가이드 · 엽전
    { c: "#0d4042", s: 1, list: [] },      // 3 어두운 청록 대
    { c: "#eb4c1a", e: "#611a04", list: [] },  // 4 포차 등롱
    { c: "#1a120d", list: [] },            // 5 등롱 끝 · 끈
    { c: "#c9973f", s: 1, reel: 1, list: [] },  // 6 기본 릴 (다른 릴을 달면 숨겨요)
    { c: "#0d4042", s: 1, reel: 1, list: [] },  // 7 기본 릴 몸통
  ];
  const add = (pi, geo, x, y, z, rx, rz) => { if (rx) geo.rotateX(rx); if (rz) geo.rotateZ(rz); geo.translate(x || 0, y || 0, z || 0); parts[pi].list.push(geo); };
  const cyl = (r0, r1, hh, seg) => new T3.CylinderGeometry(r0, r1, hh, seg || 14);
  const TOP = 2.06;
  add(0, cyl(.03, .032, .07), 0, -.035, 0); add(0, new T3.SphereGeometry(.03, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, -.07, 0);
  add(1, cyl(.027, .03, .36), 0, .18, 0);
  for (let k = 0; k < 7; k++) add(2, new T3.TorusGeometry(.03, .004, 6, 18), 0, .03 + k * .05, 0, Math.PI / 2);   // 가죽 감은 자국 · 놋쇠 실
  add(2, cyl(.024, .024, .09), 0, .405, 0);   // 릴 시트
  add(2, new T3.TorusGeometry(.026, .006, 8, 20), 0, .36, 0, Math.PI / 2); add(2, new T3.TorusGeometry(.026, .006, 8, 20), 0, .45, 0, Math.PI / 2);
  add(1, cyl(.021, .025, .16), 0, .53, 0);   // 앞 손잡이
  add(2, new T3.TorusGeometry(.022, .005, 8, 18), 0, .61, 0, Math.PI / 2);
  add(3, cyl(.0045, .018, TOP - .6, 16), 0, .6 + (TOP - .6) / 2, 0);   // 대 (끝으로 가늘게)
  const rAt = (y) => .018 + (.0045 - .018) * (y - .6) / (TOP - .6);
  for (const [y, rr] of [[.86, .021], [1.12, .018], [1.37, .015], [1.6, .012], [1.82, .01], [2.0, .008]]) {   // 가이드: 대에 붙은 다리 + 고리
    const rb = rAt(y), ring = rr, zc = rb + ring + .012;
    add(2, cyl(.0025, .0025, zc - rb, 6), 0, y, rb + (zc - rb) / 2, Math.PI / 2);
    add(2, new T3.TorusGeometry(ring, .0028, 6, 16), 0, y, zc, Math.PI / 2);
  }
  add(2, new T3.TorusGeometry(.006, .0025, 6, 12), 0, TOP + .004, 0);   // 끝 고리
  for (const y of [.72, .98]) add(2, new T3.TorusGeometry(rAt(y) + .002, .003, 6, 16), 0, y, 0, Math.PI / 2);   // 대의 놋쇠 띠
  // 손잡이 끝 장식: 끈 → 엽전 → 포차 등롱
  add(5, cyl(.0025, .0025, .1, 5), 0, -.12, 0);
  add(2, cyl(.024, .024, .005, 18), 0, -.165, 0, Math.PI / 2);   // 엽전
  add(5, new T3.BoxGeometry(.012, .012, .008), 0, -.165, 0);       // 엽전 네모 구멍처럼
  add(5, cyl(.0025, .0025, .05, 5), 0, -.2, 0);
  { const lan = new T3.SphereGeometry(.034, 14, 10); lan.scale(1, 1.35, 1); add(4, lan, 0, -.27, 0); }
  add(5, cyl(.02, .022, .012), 0, -.227, 0); add(5, cyl(.022, .02, .012), 0, -.313, 0);
  // 기본 릴 (+z 쪽)
  add(7, cyl(.04, .04, .03, 20), 0, .405, .075, 0, Math.PI / 2); add(6, cyl(.012, .012, .06, 8), 0, .405, .045, Math.PI / 2); add(6, new T3.TorusGeometry(.04, .005, 6, 20), .016, .405, .075, 0, Math.PI / 2);
  // 합치기 (부품마다 그룹 하나)
  const pos = [], nor = [], groups = []; let start = 0;
  parts.forEach((pt, gi) => { let n = 0; for (const g0 of pt.list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); const a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(b[i]); } n += a.length / 3; } groups.push([start, n, gi]); start += n; });
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T3.Float32BufferAttribute(nor, 3));
  for (const [st, n, gi] of groups) geo.addGroup(st, n, gi);
  geo.computeBoundingBox();
  return { geo, parts: parts.map(({ list, ...rest }) => rest), top: TOP, reel: [0, .405, .075] };
}
function mergeRodParts(parts, TOP, reel) {
  const pos = [], nor = [], groups = []; let start = 0;
  parts.forEach((pt, gi) => { let n = 0; for (const g0 of pt.list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); const a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(b[i]); } n += a.length / 3; } groups.push([start, n, gi]); start += n; });
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T3.Float32BufferAttribute(nor, 3));
  for (const [st, n, gi] of groups) geo.addGroup(st, n, gi);
  geo.computeBoundingBox();
  return { geo, parts: parts.map(({ list, ...rest }) => rest), top: TOP, reel };
}
function buildPrimalRod() {   // v1.124 태초의 낚싯대 — 컨셉: 바다가 처음 생길 때 떨어진 별. 흑요 손잡이에 금실 나선, 심해 남색 → 보라 → 별빛으로 밝아지는 대, 대를 감아 오르는 쌍나선 별띠, 수정 가이드, 손잡이 끝 별 수정
  const parts = [
    { c: "#0d0a1c", list: [] },                       // 0 흑요 손잡이
    { c: "#d9a63a", s: 1, list: [] },                 // 1 금 (띠 · 가이드 다리 · 장식)
    { c: "#1b1340", s: 1, list: [] },                 // 2 대 1단 심해 남색
    { c: "#7a52ff", e: "#3a1aa8", s: 1, list: [] },   // 3 대 2단 보라
    { c: "#efe8ff", e: "#9a80ff", list: [] },         // 4 대 3단 별빛
    { c: "#eef4ff", e: "#a08cff", o: .85, list: [] }, // 5 수정 (가이드 링 · 손잡이 끝 · 별의 관)
    { c: "#fff6d0", e: "#f0c050", list: [] },         // 6 별 조각 · 쌍나선 금빛 띠
    { c: "#c8f0ff", e: "#4a9aff", list: [] },         // 7 쌍나선 푸른 띠
    { c: "#d9a63a", s: 1, reel: 1, list: [] },        // 8 기본 릴
    { c: "#1b1340", s: 1, reel: 1, list: [] },        // 9 기본 릴 몸통
  ];
  const add = (pi, geo, x, y, z, rx, rz) => { if (rx) geo.rotateX(rx); if (rz) geo.rotateZ(rz); geo.translate(x || 0, y || 0, z || 0); parts[pi].list.push(geo); };
  const cyl = (r0, r1, hh, seg) => new T3.CylinderGeometry(r0, r1, hh, seg || 18);
  const TOP = 2.3, B0 = .66, S1 = 1.2, S2 = 1.75;
  const rAt = (y) => .02 + (.0042 - .02) * (y - B0) / (TOP - B0);
  const helix = (pi, y0, y1, turns, ph, rr, off) => { const pts = []; for (let i = 0; i <= 90; i++) { const t = i / 90, y = y0 + (y1 - y0) * t, a = ph + t * turns * Math.PI * 2, r = (off ? off(y) : rAt(y)) + rr; pts.push(new T3.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); } add(pi, new T3.TubeGeometry(new T3.CatmullRomCurve3(pts), 160, rr * .55, 5, false)); };
  // 손잡이: 흑요 + 금실 나선 + 금 띠
  add(0, cyl(.033, .036, .08), 0, -.04, 0);
  add(0, cyl(.029, .033, .4), 0, .2, 0);
  helix(1, .02, .38, 3, 0, .0035, () => .031); helix(4, .02, .38, 3, Math.PI, .0028, () => .031);   // 금실 + 별빛 실 엇갈림
  for (const y of [.0, .4]) add(1, new T3.TorusGeometry(.033, .005, 8, 24), 0, y, 0, Math.PI / 2);
  add(1, cyl(.026, .026, .1), 0, .45, 0);   // 릴 시트
  for (const y of [.4, .5]) add(1, new T3.TorusGeometry(.028, .006, 8, 22), 0, y, 0, Math.PI / 2);
  add(0, cyl(.022, .027, .14), 0, .57, 0);  // 앞 손잡이
  add(5, new T3.TorusGeometry(.025, .006, 8, 22), 0, .5, 0, Math.PI / 2);
  add(1, new T3.TorusGeometry(.023, .005, 8, 22), 0, .645, 0, Math.PI / 2);
  // 대: 3단 그러데이션 (이음새에 금 띠 + 수정 링)
  add(2, cyl(rAt(S1), .02, S1 - B0), 0, B0 + (S1 - B0) / 2, 0);
  add(3, cyl(rAt(S2), rAt(S1), S2 - S1), 0, S1 + (S2 - S1) / 2, 0);
  add(4, cyl(.0042, rAt(S2), TOP - S2), 0, S2 + (TOP - S2) / 2, 0);
  for (const y of [S1, S2]) { add(1, new T3.TorusGeometry(rAt(y) + .003, .0042, 6, 20), 0, y - .012, 0, Math.PI / 2); add(5, new T3.TorusGeometry(rAt(y) + .003, .003, 6, 20), 0, y + .004, 0, Math.PI / 2); add(1, new T3.TorusGeometry(rAt(y) + .003, .0042, 6, 20), 0, y + .02, 0, Math.PI / 2); }
  // 쌍나선 별띠 (금 · 푸른 빛) — 대를 감아 오르며 위로 갈수록 촘촘
  helix(6, .7, 2.05, 4.5, 0, .0042); helix(7, .7, 2.05, 4.5, Math.PI, .0042);
  // 별의 관 (앞 손잡이 위): 금 날개 8 + 수정 날개 8을 두 겹으로 엇갈려 펼쳐요 — 위로 솟는 별빛 폭발
  const blade = (pi, len, w, a, up, y, r0) => { const g = new T3.OctahedronGeometry(1, 0); g.scale(w * .5, len * .5, w * .18); g.translate(0, len * .5, 0); g.rotateZ(-(Math.PI / 2 - up)); g.rotateY(-a); add(pi, g, Math.cos(a) * r0, y, Math.sin(a) * r0); };
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; blade(1, k % 2 ? .18 : .28, .055, a, .75, .67, .022); blade(5, k % 2 ? .14 : .21, .036, a + Math.PI / 8, 1.05, .7, .02); }
  add(1, new T3.TorusGeometry(.04, .006, 8, 32), 0, .675, 0, Math.PI / 2);
  add(5, new T3.TorusGeometry(.03, .008, 8, 28), 0, .69, 0, Math.PI / 2);
  { const g0 = new T3.OctahedronGeometry(.018); g0.scale(1, 1.4, 1); add(6, g0, 0, .71, .024); }   // 관 앞 보석
  // 대 위쪽의 작은 별 날개 (2단 이음새)
  for (let k = 0; k < 4; k++) blade(6, .05, .016, k * Math.PI / 2 + Math.PI / 4, .75, S2 + .02, rAt(S2));
  // 가이드: 금 다리 2개 + 수정 링 + 금 테
  for (const [y, rr] of [[.92, .024], [1.2, .02], [1.47, .017], [1.72, .014], [1.94, .012], [2.13, .01]]) {
    const rb = rAt(y), zc = rb + rr + .014;
    for (const dy of [-.009, .009]) add(1, cyl(.0024, .0024, zc - rb, 6), 0, y + dy, rb + (zc - rb) / 2, Math.PI / 2);
    add(1, new T3.TorusGeometry(rr + .002, .0028, 6, 18), 0, y, zc, Math.PI / 2);
    add(5, new T3.TorusGeometry(rr - .0015, .0022, 6, 18), 0, y, zc, Math.PI / 2);
  }
  // 끝: 4갈래 별 + 고리
  add(1, new T3.TorusGeometry(.006, .0025, 6, 12), 0, TOP + .006, 0);
  { const st = new T3.OctahedronGeometry(.016); st.scale(.35, 1.4, .35); add(6, st, 0, TOP + .03, 0); const s2 = new T3.OctahedronGeometry(.016); s2.scale(1.4, .35, .35); add(6, s2, 0, TOP + .03, 0); }
  // 대에 박힌 별 조각 (아래 단)
  for (let k = 0; k < 16; k++) { const y = .8 + k * .026, a = k * 2.4; add(k % 3 ? 6 : 5, new T3.OctahedronGeometry(k % 3 ? .005 : .007), Math.cos(a) * (rAt(y) + .001), y, Math.sin(a) * (rAt(y) + .001)); }
  // 손잡이 끝: 금 왕관 받침(꽃잎 6) → 큰 별 수정 → 금 고리 2 (기울여 교차)
  add(1, cyl(.036, .028, .03), 0, -.095, 0);
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, pt = new T3.ConeGeometry(.012, .05, 6); pt.rotateZ(Math.PI); pt.rotateX(-.5); pt.rotateY(-a + Math.PI / 2); add(1, pt, Math.cos(a) * .026, -.13, Math.sin(a) * .026); }
  { const cr = new T3.OctahedronGeometry(.055, 0); cr.scale(1, 1.8, 1); add(5, cr, 0, -.21, 0); const core = new T3.OctahedronGeometry(.024, 0); core.scale(1, 1.6, 1); add(6, core, 0, -.21, 0);
    for (let k = 0; k < 4; k++) { const sp = new T3.OctahedronGeometry(1, 0); sp.scale(.012, .06, .012); sp.rotateZ(Math.PI / 2); sp.rotateY(k * Math.PI / 2 + Math.PI / 4); add(6, sp, 0, -.21, 0); } }   // 8갈래 별 수정
  { const r1 = new T3.TorusGeometry(.068, .0035, 8, 32); r1.rotateX(Math.PI / 2 + .45); add(1, r1, 0, -.2, 0); const r2 = new T3.TorusGeometry(.068, .0035, 8, 32); r2.rotateX(Math.PI / 2 - .45); r2.rotateY(Math.PI / 2); add(1, r2, 0, -.2, 0); }
  add(6, new T3.OctahedronGeometry(.009), 0, -.305, 0);
  // 기본 릴 (+z 쪽 · 다른 릴을 달면 숨겨요)
  add(8, cyl(.042, .042, .03, 20), 0, .45, .077, 0, Math.PI / 2); add(8, cyl(.012, .012, .06, 8), 0, .45, .047, Math.PI / 2); add(9, new T3.TorusGeometry(.042, .006, 6, 20), .016, .45, .077, 0, Math.PI / 2);
  return mergeRodParts(parts, TOP, [0, .45, .077]);
}
/* v1.124 태초 릴 — 컨셉: 별이 도는 천구의(天球儀). 남보라 스풀 안에 별빛 고리가 돌고, 금 옆판에 8갈래 별 무늬, 수정 손잡이 2개, 8각 별 드랙, 스풀을 비스듬히 감싸는 천구 고리.
   크기 · 방향은 기존 릴과 같아요 (스풀 축 = x, 대는 -z 쪽, 가운데가 원점) */
function buildPrimalReel() {
  const parts = [
    { c: "#1b1340", s: 1, list: [] },                 // 0 스풀 · 몸통
    { c: "#d9a63a", s: 1, list: [] },                 // 1 금 옆판 · 프레임
    { c: "#c9b8ff", e: "#5a3cff", list: [] },         // 2 별빛 띠
    { c: "#eaf2ff", e: "#8a7aff", o: .82, list: [] }, // 3 수정
    { c: "#fff6d0", e: "#e0b040", list: [] },         // 4 별 장식
    { c: "#b8862a", s: 1, list: [] },                 // 5 진한 금 (손잡이 팔 · 축)
  ];
  const add = (pi, geo, x, y, z, rx, ry, rz) => { if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); if (rz) geo.rotateZ(rz); geo.translate(x || 0, y || 0, z || 0); parts[pi].list.push(geo); };
  const X = (r0, r1, len, seg) => { const g = new T3.CylinderGeometry(r0, r1, len, seg || 24); g.rotateZ(Math.PI / 2); return g; };   // x축 원통
  const Z0 = .012;   // 스풀 중심 (대에서 살짝 떨어져요)
  add(0, X(.03, .03, .056), 0, 0, Z0);
  for (const dx of [-.016, 0, .016]) add(2, new T3.TorusGeometry(.0305, .0025, 6, 28), dx, 0, Z0, 0, Math.PI / 2);   // 감긴 별빛 줄
  for (const sx of [-1, 1]) {
    const x = sx * .034;
    add(1, X(.046, .046, .008, 32), x, 0, Z0);
    add(1, new T3.TorusGeometry(.046, .004, 8, 32), x + sx * .004, 0, Z0, 0, Math.PI / 2);
    add(0, X(.038, .038, .002, 32), x + sx * .0045, 0, Z0);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, L = k % 2 ? .022 : .034, bx = new T3.BoxGeometry(.003, L, k % 2 ? .006 : .009); bx.translate(0, L / 2, 0); bx.rotateX(a); add(4, bx, x + sx * .006, 0, Z0); }   // 8갈래 별 무늬
    { const hub = new T3.OctahedronGeometry(.011); add(3, hub, x + sx * .008, 0, Z0); }
  }
  // 프레임: 옆판을 잇는 금 아치 (대 쪽 · 바깥쪽)
  for (const [y, z] of [[.036, -.03], [-.036, -.03], [0, -.046]]) add(1, X(.006, .006, .076, 10), 0, y, z);
  { const hs = new T3.CylinderGeometry(.043, .043, .062, 28, 1, false, Math.PI * .5, Math.PI); hs.rotateZ(Math.PI / 2); add(0, hs, 0, 0, Z0); }   // 손바닥 쪽 덮개 (대 쪽 반원통)
  for (const dx of [-.026, .026]) { const tr = new T3.TorusGeometry(.0435, .003, 6, 28, Math.PI); tr.rotateY(Math.PI / 2); tr.rotateX(Math.PI / 2); add(1, tr, dx, 0, Z0); }   // 덮개 금테
  { const gem = new T3.OctahedronGeometry(.012); gem.scale(1.6, 1, 1); add(3, gem, 0, .0, Z0 - .046); }   // 덮개 위 수정
  for (const dx of [-.012, .012]) add(4, new T3.OctahedronGeometry(.005), dx, 0, Z0 - .045);
  add(5, new T3.BoxGeometry(.05, .016, .03), 0, 0, -.052);   // 대에 붙는 발
  // 줄 고르개 (앞쪽 금 막대 + 수정 구슬)
  add(1, X(.0035, .0035, .07, 8), 0, -.03, .05); add(3, new T3.SphereGeometry(.007, 10, 8), .008, -.03, .05);
  // 천구 고리: 스풀을 비스듬히 감싸요 (두 개 교차)
  { const r = new T3.TorusGeometry(.058, .0028, 8, 40); r.rotateY(Math.PI / 2); r.rotateZ(.5); r.translate(0, 0, Z0); parts[2].list.push(r); }
  { const r = new T3.TorusGeometry(.058, .0028, 8, 40); r.rotateY(Math.PI / 2); r.rotateZ(-.5); r.translate(0, 0, Z0); parts[1].list.push(r); }
  // 손잡이 (+x 쪽): 흑요 팔 + 수정 손잡이 2개 + 8각 별 드랙
  add(5, X(.006, .006, .02, 10), .047, 0, Z0);
  add(5, new T3.BoxGeometry(.006, .075, .012), .058, 0, Z0);
  for (const sy of [-1, 1]) { const kb = new T3.OctahedronGeometry(.016); kb.scale(1.3, 1, 1); add(3, kb, .068, sy * .036, Z0); add(1, X(.004, .004, .012, 8), .063, sy * .036, Z0); }
  for (const rr of [0, Math.PI / 4]) add(4, new T3.BoxGeometry(.004, .026, .026), .052, 0, Z0, rr, 0, 0);   // 8각 별 드랙
  add(4, new T3.OctahedronGeometry(.006), .056, 0, Z0);
  const m = mergeRodParts(parts, 0, null); m.geo.computeBoundingBox(); const bb = m.geo.boundingBox;
  return { geo: m.geo, parts: m.parts, size: Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) };
}
/* v1.107.1 전설급 이상 낚싯대의 오라: 대를 타고 빙글빙글 올라가는 빛 알갱이 + 은은한 빛 껍질 (손에 든 것 · 상점 미리보기 모두) */
const ROD_AURA = { primal: [0x9a7bff, 0xfff4c2], legend: [0xffcf4a, 0xfff2b0], merchant: [0x3fe0c8, 0xffd27a], abyss: [0x40ebd9, 0x6a8cff], palace: [0x2ed199, 0xffe08a], myth: [0xff9ad8, 0xfff0ff] };
const ROD_AXIS = new Map();
function rodAxis(id) {   // 대 아래(25~40%) · 위(75~92%) 높이의 실제 중심 → 오라를 대의 기울기까지 맞춰요
  if (ROD_AXIS.has(id)) return ROD_AXIS.get(id);
  const m = ROD3D.get(id), band = (a0, a1) => { let sx = 0, sz = 0, n = 0; if (!m) return null; const a = m.geo.attributes.position.array, lo = m.top * a0, hi = m.top * a1; for (let i = 0; i < a.length; i += 3) if (a[i + 1] > lo && a[i + 1] < hi) { sx += a[i]; sz += a[i + 2]; n++; } return n ? [sx / n, sz / n, (lo + hi) / 2] : null; };
  const b = band(.25, .4), t = band(.75, .92);
  let r = { x: 0, z: 0, rx: 0, rz: 0 };
  if (b && t) { const dy = t[2] - b[2], sx = (t[0] - b[0]) / dy, sz = (t[1] - b[1]) / dy; r = { x: b[0] - sx * b[2], z: b[1] - sz * b[2], rx: Math.atan(sz), rz: -Math.atan(sx) }; }
  ROD_AXIS.set(id, r); return r;
}
function rodAura(id, top) {
  const cols = ROD_AURA[id]; if (!cols) return null;
  const g = new T3.Group(), ax = rodAxis(id); g.position.set(ax.x, 0, ax.z); g.rotation.set(ax.rx, 0, ax.rz); const N = id === "primal" ? 64 : id === "myth" ? 46 : id === "palace" ? 40 : 32;
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c1 = new T3.Color(cols[0]), c2 = new T3.Color(cols[1]);
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("color", new T3.BufferAttribute(col, 3));
  const pts = new T3.Points(geo, new T3.PointsMaterial({ size: .13, map: sparkTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending }));
  pts.frustumCulled = false;
  pts.onBeforeRender = () => {
    const t = performance.now() / 1000;
    for (let i = 0; i < N; i++) {
      const ph = (t * .32 + i / N) % 1, y = .1 + ph * (top - .1), a = i * 2.39 + t * 2.2, rad = .045 * (1 - ph * .6) + .012 * Math.sin(t * 3 + i);
      pos[i * 3] = Math.cos(a) * rad; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * rad;
      const fade = Math.sin(ph * Math.PI), c = (i % 3 === 0 ? c2 : c1);
      col[i * 3] = c.r * fade; col[i * 3 + 1] = c.g * fade; col[i * 3 + 2] = c.b * fade;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  };
  g.add(pts);
  const shellM = new T3.MeshBasicMaterial({ color: cols[0], transparent: true, opacity: .14, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide });
  const shell = new T3.Mesh(new T3.CylinderGeometry(.012, .05, top * .9, 14, 1, true), shellM); shell.position.y = top * .5;
  shell.onBeforeRender = () => { shellM.opacity = .1 + Math.sin(performance.now() / 380) * .05; };
  g.add(shell);
  if (id === "primal") {   // v1.124 태초의 낚싯대: 손잡이 끝 별 수정을 도는 천구 고리 2개 + 끝 별의 맥박 빛
    for (const [tilt, sp, c] of [[.6, .9, 0xfff2c0], [-.6, -1.2, 0x9a7bff]]) {
      const rm = new T3.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false, blending: T3.AdditiveBlending });
      const ring = new T3.Mesh(new T3.TorusGeometry(.09, .0025, 6, 48), rm); ring.position.y = -.2; ring.rotation.x = Math.PI / 2 + tilt;
      ring.onBeforeRender = () => { ring.rotation.z = performance.now() / 1000 * sp; }; g.add(ring);
    }
    try { primalShards(g); } catch {}
    for (const [y, k, c] of [[top + .03, .2, 0xfff2c0], [-.21, .26, 0x9a7bff], [.69, .22, 0xfff2c0]]) {
      const sm = new T3.SpriteMaterial({ map: sparkTex(), color: c, transparent: true, depthWrite: false, blending: T3.AdditiveBlending });
      const sp = new T3.Sprite(sm); sp.position.y = y; sp.scale.setScalar(k); sp.onBeforeRender = () => { sm.opacity = .5 + .35 * Math.sin(performance.now() / 260 + y); }; g.add(sp);
    }
  }
  return g;
}
function rodMesh(id, noReel) { const m = ROD3D.get(id); if (!m) return null; const mesh = new T3.Mesh(m.geo, rodMats(id, noReel)); const au = rodAura(id, m.top); if (au) mesh.add(au); return mesh; }
// 상점 · 가방 그림: 낚싯대를 비스듬히 눕혀 한 장씩 찍어요 (가는 낚싯대가 잘 보이게 굵기는 2.4배)
function makeRodPics() {
  try {
    const W = 192, tr = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    tr.setPixelRatio(1); tr.setSize(W, W, false);
    const sc = new T3.Scene(); sc.add(new T3.HemisphereLight(0xffffff, 0x8a7a6a, 1.05));
    const dl = new T3.DirectionalLight(0xffffff, .55); dl.position.set(2, 3, 4); sc.add(dl);
    const cam = new T3.OrthographicCamera(-.5, .5, .5, -.5, .1, 10); cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0);
    for (const [id, m] of ROD3D) {
      const mesh = rodMesh(id, false), k = 1.08 / m.top;
      mesh.scale.set(k * 2.4, k, k * 2.4); mesh.position.y = -m.top * k / 2; mesh.rotation.y = -.5;
      const holder = new T3.Group(); holder.add(mesh); holder.rotation.z = -Math.PI / 4; sc.add(holder);
      tr.render(sc, cam); sc.remove(holder);
      const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").drawImage(tr.domElement, 0, 0);
      ROD_PIC.set(id, c);
    }
    tr.dispose(); if (tr.forceContextLoss) tr.forceContextLoss();
  } catch (e) { console.warn("rod pics", e); }
}
// 캐릭터 손의 낚싯대를 그 낚싯대 모델로 (모델이 없으면 막대 낚싯대 그대로)
function fitHeldRod(F, rd) {
  const m = ROD3D.get(rd.id), rod = F.tip.parent;
  if (F.rodModel) { rod.remove(F.rodModel); F.rodModel = null; }
  F.rodMat.visible = !m; if (F.grip) F.grip.visible = !m;
  if (!m) { F.tip.position.set(0, 2.6, 0); F.reelM.position.set(.07, .42, 0); return; }
  const mesh = rodMesh(rd.id, true); mesh.scale.setScalar(ROD_HOLD); mesh.castShadow = true;
  rod.add(mesh); F.rodModel = mesh;
  F.tip.position.set(0, m.top * ROD_HOLD, 0);
  if (m.reel) F.reelM.position.set(m.reel[0] * ROD_HOLD, m.reel[1] * ROD_HOLD, m.reel[2] * ROD_HOLD + .02);
  else F.reelM.position.set(.07, .42, 0);
}
/* ---------- 릴 3D 모델 4종 (v1.87): a/reels.json — 손에 든 릴 · 상점/가방 그림 ----------
   tools/reels_pack.py가 OBJ 팩을 줄여 담은 묶음. 오기 전에는 예전처럼 원통 릴 · 그린 그림으로 보여요 */
const REEL3D = new Map();   // 릴 id → { geo, parts, size }
const REEL_PIC = new Map(); // 릴 id → 그림(캔버스)
let reelPackP = null;
function loadReelModels() {
  if (!T3 || reelPackP) return;
  const dec = (b, Arr) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Arr(u.buffer); };
  reelPackP = fetch(YC_ASSET + "reels.json?v=" + GAME_VER).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((pack) => {
    for (const [id, m] of Object.entries(pack)) {
      const q = dec(m.v, Int16Array), pos = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) { const k = i % 3; pos[i] = m.lo[k] + (q[i] + 32767) * m.sc[k]; }
      const idx = [], geo = new T3.BufferGeometry();
      m.g.forEach((g, k) => { const a = dec(g.i, Uint16Array); geo.addGroup(idx.length, a.length, k); for (let i = 0; i < a.length; i++) idx.push(a[i]); });
      geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); geo.computeBoundingBox();
      const bb = geo.boundingBox, size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z, .01);
      REEL3D.set(id, { geo, parts: m.g, size });
    }
    // v1.122 새 릴(심해 · 용궁): 전동 릴 모델에 각자 빛깔을 입혀요
    const base = REEL3D.get("power");
    if (base) try { REEL3D.set("primal", buildPrimalReel()); reelMatCache.delete("primal"); } catch (e) { console.warn("primal reel", e); }   // v1.124 종결 릴: 전용 모델
    for (const [id, glow] of [["abyss", 0], ["palace", 1]]) { const it = REELS.find(r => r.id === id); if (!it || REEL3D.has(id)) continue; const tint = new T3.Color(it.color);
      REEL3D.set(id, { geo: base.geo, size: base.size, parts: base.parts.map((p, k) => { const c = new T3.Color(p.c).lerp(tint, .6); return { ...p, c: "#" + c.getHexString(), ...(glow && k === 0 ? { e: "#" + tint.clone().multiplyScalar(.25).getHexString() } : {}) }; }) }); }
    makeReelPics();
    for (const k of [...iconCache.keys()]) if (k.startsWith("reel|")) iconCache.delete(k);
    refreshSheet();
  }).catch((e) => console.warn("reels.json", e));
}
const reelMatCache = new Map();
function reelMats(id) {
  if (reelMatCache.has(id)) return reelMatCache.get(id);
  const m = REEL3D.get(id), arr = m.parts.map(p => {
    const mt = phong(new T3.Color(p.c).getHex(), { side: T3.DoubleSide });
    if (p.e) { mt.emissive = new T3.Color(p.e); mt.emissiveIntensity = 1.3; }
    if (p.o) { mt.transparent = true; mt.opacity = p.o; }
    if (p.s) mt.color.offsetHSL(0, 0, .06);
    return mt;
  });
  reelMatCache.set(id, arr); return arr;
}
function reelMesh(id) { const m = REEL3D.get(id); if (!m) return null; const mesh = new T3.Mesh(m.geo, reelMats(id)); if (id === "primal") try { mesh.add(primalReelFx()); } catch {} return mesh; }
function primalReelFx() {   // v1.124 태초 릴: 스풀 둘레 두 궤도를 도는 별 알갱이 + 숨 쉬는 중심 빛
  const g = new T3.Group(), N = 28, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), c1 = new T3.Color(0xb9a6ff), c2 = new T3.Color(0xfff2c0);
  const geo = new T3.BufferGeometry(); geo.setAttribute("position", new T3.BufferAttribute(pos, 3)); geo.setAttribute("color", new T3.BufferAttribute(col, 3));
  const pts = new T3.Points(geo, new T3.PointsMaterial({ size: .022, map: sparkTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T3.AdditiveBlending })); pts.frustumCulled = false;
  pts.onBeforeRender = () => { const t = performance.now() / 1000;
    for (let i = 0; i < N; i++) { const o = i % 2, a = t * (o ? 1.3 : -1.0) + i * 2 * Math.PI / N * 2, tilt = o ? .5 : -.5, r = .062, y0 = Math.cos(a) * r, z0 = Math.sin(a) * r;
      pos[i * 3] = Math.sin(tilt) * y0 * .3; pos[i * 3 + 1] = y0 * Math.cos(tilt); pos[i * 3 + 2] = .012 + z0;
      const c = o ? c2 : c1, f = .55 + .45 * Math.sin(t * 4 + i); col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; };
  g.add(pts);
  const glowM = new T3.SpriteMaterial({ map: sparkTex(), color: 0x9a7bff, transparent: true, depthWrite: false, blending: T3.AdditiveBlending });
  const glow = new T3.Sprite(glowM); glow.scale.setScalar(.09); glow.position.set(0, 0, .012); glow.onBeforeRender = () => { glowM.opacity = .45 + .25 * Math.sin(performance.now() / 300); };
  g.add(glow); return g;
}
function primalShards(g) {   // v1.124 태초의 낚싯대: 대 둘레를 천천히 도는 수정 조각 6개
  const mat = phong(0xeef4ff, { transparent: true, opacity: .85 }); mat.emissive = new T3.Color(0x8a70ff); mat.emissiveIntensity = 1;
  const geo = new T3.OctahedronGeometry(.016); geo.scale(1, 1.8, 1);
  for (let i = 0; i < 6; i++) { const sh = new T3.Mesh(geo, mat), y0 = .95 + i * .12, ph = i * 1.05;
    sh.onBeforeRender = () => { const t = performance.now() / 1000, a = ph + t * .7, r = .075 + .01 * Math.sin(t * 1.3 + i); sh.position.set(Math.cos(a) * r, y0 + .03 * Math.sin(t * 1.7 + i), Math.sin(a) * r); sh.rotation.y = t * 2 + i; };
    sh.frustumCulled = false; g.add(sh); }
}
// 상점 · 가방 그림: 릴을 살짝 비틀어 한 장씩 찍어요
function makeReelPics() {
  try {
    const W = 192, tr = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    tr.setPixelRatio(1); tr.setSize(W, W, false);
    const sc = new T3.Scene(); sc.add(new T3.HemisphereLight(0xffffff, 0x8a7a6a, 1.05));
    const dl = new T3.DirectionalLight(0xffffff, .55); dl.position.set(2, 3, 4); sc.add(dl);
    const cam = new T3.OrthographicCamera(-.5, .5, .5, -.5, .1, 10); cam.position.set(0, 0, 3); cam.lookAt(0, 0, 0);
    for (const [id, m] of REEL3D) {
      const mesh = reelMesh(id); if (!mesh) continue;
      const holder = new T3.Group(), k = 1.04 / m.size;
      mesh.scale.setScalar(k); holder.add(mesh); holder.rotation.set(.5, -.6, 0); sc.add(holder);
      tr.render(sc, cam); sc.remove(holder);
      const c = document.createElement("canvas"); c.width = c.height = W; c.getContext("2d").drawImage(tr.domElement, 0, 0);
      REEL_PIC.set(id, c);
    }
    tr.dispose(); if (tr.forceContextLoss) tr.forceContextLoss();
  } catch (e) { console.warn("reel pics", e); }
}
// 캐릭터 손의 원통 릴을 그 릴 모델로 (모델이 없으면 원통 그대로)
function fitHeldReel(F, reelId) {
  const rod = F.reelM && F.reelM.parent; if (!rod) return;
  if (F.reelModel) { rod.remove(F.reelModel); F.reelModel = null; }
  const m = REEL3D.get(reelId || "basic");
  F.reelM.visible = !m;
  if (!m) return;
  const mesh = reelMesh(reelId || "basic"); if (!mesh) { F.reelM.visible = true; return; }
  mesh.castShadow = true; mesh.position.copy(F.reelM.position);
  rod.add(mesh); F.reelModel = mesh;
}
  /* ---- 어촌생활 10501~10683줄: 3D 물고기 꺼내기 · 등급 오라 ---- */
function fishMesh(id) { const m = FISH3D.get(id); if (!m) return null; const mesh = new T3.Mesh(m.geo, m.mat); const f = findFish(id); if (f && f.tier >= 5) { const au = makeFishAura(f.tier, f.id); if (au) mesh.add(au); } return mesh; }
/* v1.72 등급 오라 — 전설(5)부터 상시 파티클, 등급이 오를수록 반짝이·링이 늘어요 */
/* 어종별 오러 색 (등급 기본값에서 벗어나는 애들만): 솟구치는 기류 색 + 마법진 색 */
const FISH_AURA = {
  "b-kraken": { rise: "#54f0dc" }, "b-yongingeo": { rise: "#ffd76a" }, "b-siganjangeo": { rise: "#c9c2e8" },
  "b-jormungandr": { rise: "#54f0a8" }, "b-leviathan": { rise: "#8a6cff" }, "b-chawon": { rise: "#ff8ae0" },
  "b-jungnyeok": { rise: "#a8dcff" }, "b-haeryong": { rise: "#54f0dc", disc: ["#ffd76a", "#7ef0d4"] },
  "b-coelacanth": { rise: "#a8c8e8" }, "b-ammonite": { rise: "#ffd76a" }, "b-megalodon": { rise: "#cfe4ff" } };
const AURA_SPEC = {
  5: { n: 26, col: "#ffd76a", size: 3.2, r: .68, rings: [] },
  6: { n: 40, col: "#54f0dc", size: 3.6, r: .74, rings: [["#54f0dc", .84, .5]] },
  7: { n: 55, col: "#ff8ae0", size: 4.0, r: .8, rainbow: 1, rings: [["#ff8ae0", .92, -.65]] },
  8: { n: 90, col: "#b07aff", size: 4.4, r: .86, rings: [["#b07aff", .97, .8], ["#7a4ae0", 1.08, -.55]], rise: { n: 36, col: "#c9a2ff", spd: .15 }, disc: [["#b07aff", .3]] },
  9: { n: 120, col: "#fff2b0", size: 4.8, r: .92, rings: [["#ffd76a", 1.04, .9], ["#ffffff", 1.16, -.7]], rise: { n: 52, col: "#ffe9a8", spd: .11 }, disc: [["#ffd76a", .38], ["#ffffff", -.26]] } };
let _discTex = null;
function auraDiscTex() {   // 오러 마법진 문양 (한 번만 그려요)
  if (_discTex) return _discTex;
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const x = cv.getContext("2d"); x.translate(128, 128);
  const grd = x.createRadialGradient(0, 0, 0, 0, 0, 120); grd.addColorStop(0, "rgba(255,255,255,.20)"); grd.addColorStop(.7, "rgba(255,255,255,.05)"); grd.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = grd; x.beginPath(); x.arc(0, 0, 120, 0, Math.PI * 2); x.fill();
  const ring = (r, dash, w) => { x.beginPath(); x.setLineDash(dash); x.lineWidth = w; x.strokeStyle = "rgba(255,255,255,.9)"; x.arc(0, 0, r, 0, Math.PI * 2); x.stroke(); };
  ring(118, [26, 14], 5); ring(96, [4, 10], 4); ring(70, [40, 20], 3);
  x.setLineDash([]); x.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * 84, Math.sin(a) * 84, 3.4, 0, Math.PI * 2); x.fill(); }
  _discTex = ycTex(cv); return _discTex;
}
/* v1.124.0 초월·태초 상시 오러 (통합 팩 이식): 마법진 대시 링 + 빛기둥 + 상승 입자, 종별 모드 */
const TIER89_TIERCFG = {
  8: { baseColor: "#b07aff", subColor: "#d8b4fe", ringCount: 2, particleCount: 95, dualReverse: false },
  9: { baseColor: "#ffe9a8", subColor: "#ffffff", ringCount: 3, particleCount: 135, dualReverse: true } };
const TIER89_PRESETS = {
  "b-kraken": { tier: 8, color: "#b07aff", sub: "#00f5d4", mode: "abyss_cyan" },
  "b-yongingeo": { tier: 8, color: "#ffbe3b", sub: "#ff4d2e", mode: "ascension_gold" },
  "b-siganjangeo": { tier: 8, color: "#c4b5fd", sub: "#e2e8f0", mode: "clockwork" },
  "b-jormungandr": { tier: 8, color: "#38b2ac", sub: "#80ffdb", mode: "rune_teal" },
  "b-leviathan": { tier: 8, color: "#9333ea", sub: "#e9d5ff", mode: "void_dense" },
  "b-chawon": { tier: 8, color: "#d946ef", sub: "#a855f7", mode: "phase_blink" },
  "b-jungnyeok": { tier: 8, color: "#60a5fa", sub: "#ffffff", mode: "anti_gravity_bubbles" },
  "b-haeryong": { tier: 9, color: "#3fd6cc", sub: "#ffd166", mode: "primordial_jade_gold" },
  "b-coelacanth": { tier: 9, color: "#60a5fa", sub: "#e2e8f0", mode: "primordial_fossil" },
  "b-ammonite": { tier: 9, color: "#f59e0b", sub: "#fef08a", mode: "primordial_brass" },
  "b-megalodon": { tier: 9, color: "#ffe9a8", sub: "#94a3b8", mode: "primordial_apex" } };
const TIER89_AURAS = new Set();
function tier89Alive(g) { let o = g; while (o) { if (o.isScene) return true; o = o.parent; } return false; }
function updateTier89Auras(dt, t) {
  if (!TIER89_AURAS.size) return;
  for (const g of [...TIER89_AURAS]) {
    if (!g.parent || (!tier89Alive(g) && performance.now() - (g.userData.born || 0) > 2000)) { TIER89_AURAS.delete(g); continue; }
    if (g.userData.update) g.userData.update(dt, t);
  }
}
function attachTier89Aura(fishId) {
  const preset = TIER89_PRESETS[fishId]; if (!preset || !T3) return null;
  const tierCfg = TIER89_TIERCFG[preset.tier] || TIER89_TIERCFG[8];
  const colMain = new T3.Color(preset.color), colSub = new T3.Color(preset.sub);
  const auraGroup = new T3.Group(); auraGroup.name = "permanentAura_" + fishId;
  const discGroup = new T3.Group(); discGroup.position.y = -0.32; auraGroup.add(discGroup);
  const rings = [];
  const radii = preset.tier === 9 ? [0.42, 0.58, 0.72] : [0.44, 0.62];
  radii.forEach((r, idx) => {
    const segs = 48, pts = [];
    for (let i = 0; i < segs; i++) {
      if (i % 2 === 1 && idx > 0) continue;
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 0.65) / segs) * Math.PI * 2;
      pts.push(new T3.Vector3(Math.cos(a0) * r, 0, Math.sin(a0) * r));
      pts.push(new T3.Vector3(Math.cos(a1) * r, 0, Math.sin(a1) * r));
    }
    const geo = new T3.BufferGeometry().setFromPoints(pts);
    const mat = new T3.LineBasicMaterial({ color: idx % 2 === 0 ? colMain : colSub, transparent: true, opacity: 0.82, blending: T3.AdditiveBlending });
    const line = new T3.LineSegments(geo, mat);
    line.userData = { speed: (idx % 2 === 0 ? 1 : -1) * (0.65 + idx * 0.25) };
    discGroup.add(line); rings.push(line);
  });
  const pillarGeo = new T3.CylinderGeometry(0.46, 0.56, 1.15, 28, 1, true);
  const posAttr = pillarGeo.attributes.position;
  const pillarCols = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i), normY = (y + 0.575) / 1.15;
    const fade = Math.sin(normY * Math.PI) * (1.0 - normY * 0.45);
    pillarCols[i * 3] = colMain.r * fade; pillarCols[i * 3 + 1] = colMain.g * fade; pillarCols[i * 3 + 2] = colMain.b * fade;
  }
  pillarGeo.setAttribute("color", new T3.BufferAttribute(pillarCols, 3));
  const pillarMat = new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.26, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending });
  const pillarMesh = new T3.Mesh(pillarGeo, pillarMat); pillarMesh.position.y = 0.12; auraGroup.add(pillarMesh);
  const pCount = preset.mode === "void_dense" ? 160 : tierCfg.particleCount;
  const pGeo = new T3.BufferGeometry();
  const pPos = new Float32Array(pCount * 3), pCol = new Float32Array(pCount * 3), pMeta = [];
  for (let i = 0; i < pCount; i++) {
    const angle = Math.random() * Math.PI * 2, radius = 0.12 + Math.random() * 0.52, y = -0.35 + Math.random() * 1.1;
    pPos[i * 3] = Math.cos(angle) * radius; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = Math.sin(angle) * radius;
    const c = i % 3 === 0 ? colSub : colMain;
    pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
    pMeta.push({ angle, radius, speedY: 0.35 + Math.random() * 0.55, spin: (Math.random() - 0.5) * 1.5, phase: Math.random() * Math.PI * 2 });
  }
  pGeo.setAttribute("position", new T3.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new T3.BufferAttribute(pCol, 3));
  const pMat = new T3.PointsMaterial({ size: preset.mode === "anti_gravity_bubbles" ? 0.042 : 0.032, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: T3.AdditiveBlending });
  const particles = new T3.Points(pGeo, pMat); auraGroup.add(particles);
  auraGroup.userData.born = performance.now();
  auraGroup.userData.update = function (dt, elapsedTime) {
    rings.forEach(r => {
      if (preset.mode === "clockwork") r.rotation.y = Math.floor(elapsedTime * 4) * (Math.PI / 12) * Math.sign(r.userData.speed);
      else r.rotation.y += dt * r.userData.speed;
    });
    pillarMesh.rotation.y -= dt * 0.35;
    pillarMat.opacity = 0.20 + 0.08 * Math.sin(elapsedTime * 3.0);
    const arr = pGeo.attributes.position.array;
    for (let i = 0; i < pCount; i++) {
      const m = pMeta[i];
      let y = arr[i * 3 + 1] + dt * m.speedY;
      if (y > 0.75) y = -0.35;
      m.angle += dt * m.spin;
      arr[i * 3] = Math.cos(m.angle) * m.radius; arr[i * 3 + 1] = y; arr[i * 3 + 2] = Math.sin(m.angle) * m.radius;
    }
    pGeo.attributes.position.needsUpdate = true;
    if (preset.mode === "phase_blink") pMat.opacity = 0.45 + 0.5 * Math.abs(Math.sin(elapsedTime * 7.0));
  };
  TIER89_AURAS.add(auraGroup);
  return auraGroup;
}
function makeFishAura(tier, id) {
  if (tier >= 8 && id && TIER89_PRESETS[id]) { const pa = attachTier89Aura(id); if (pa) return pa; }
  const baseS = AURA_SPEC[tier]; if (!baseS || !T3) return null;
  const S = { ...baseS }; const ov = id && FISH_AURA[id];
  if (ov) { if (S.rise && ov.rise) S.rise = { ...S.rise, col: ov.rise }; if (S.disc && ov.disc) S.disc = S.disc.map((d, i) => [ov.disc[i] || d[0], d[1]]); }
  const g = new T3.Group();
  const pos = new Float32Array(S.n * 3), ph = new Float32Array(S.n), ps = new Float32Array(S.n);
  for (let i = 0; i < S.n; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), rr = S.r * (0.72 + Math.random() * 0.38);
    pos[i * 3] = rr * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = rr * Math.cos(b) * 0.8; pos[i * 3 + 2] = rr * Math.sin(b) * Math.sin(a);
    ph[i] = Math.random(); ps[i] = 0.6 + Math.random() * 0.8;
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute("position", new T3.BufferAttribute(pos, 3));
  geo.setAttribute("phase", new T3.BufferAttribute(ph, 1));
  geo.setAttribute("ps", new T3.BufferAttribute(ps, 1));
  const mat = new T3.ShaderMaterial({
    uniforms: { uT: SWIM_T, uCol: { value: new T3.Color(S.col) }, uSize: { value: S.size }, uRain: { value: S.rainbow ? 1 : 0 } },
    vertexShader: "attribute float phase; attribute float ps; uniform float uT; uniform float uSize; uniform float uRain; uniform vec3 uCol; varying float vA; varying vec3 vC;" +
      "vec3 hsv2(vec3 c){ vec3 rgb = clamp(abs(mod(c.x*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); return c.z*mix(vec3(1.0),rgb,c.y); }" +
      "void main(){ vec3 p = position; p.x += sin(uT*0.9+phase*6.283)*0.045; p.y += sin(uT*1.25+phase*12.0)*0.055; p.z += cos(uT*0.7+phase*9.0)*0.045;" +
      " vec4 mv = modelViewMatrix*vec4(p,1.0); vA = 0.5+0.5*sin(uT*2.3+phase*40.0); vC = uRain>0.5 ? hsv2(vec3(fract(phase+uT*0.045),0.5,1.0)) : uCol;" +
      " gl_PointSize = uSize*ps*(14.0/max(0.1,-mv.z)); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.04,d)*(0.3+0.7*vA); gl_FragColor = vec4(vC, a*0.85); }",
    transparent: true, depthWrite: false, blending: T3.AdditiveBlending });
  const pts = new T3.Points(geo, mat); pts.frustumCulled = false; g.add(pts);
  for (const [rc, rr, spd] of S.rings) {
    const rgeo = new T3.RingGeometry(rr, rr + 0.016, 64); rgeo.rotateX(-Math.PI / 2);
    const rmat = new T3.MeshBasicMaterial({ color: new T3.Color(rc), transparent: true, opacity: .45, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending });
    rmat.onBeforeCompile = (sh) => { sh.uniforms.swimT = SWIM_T; sh.uniforms.uSpd = { value: spd };
      sh.vertexShader = "uniform float swimT;\nuniform float uSpd;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ra_ = swimT * uSpd; float rc_ = cos(ra_), rs_ = sin(ra_); transformed.xz = mat2(rc_, -rs_, rs_, rc_) * transformed.xz;"); };
    const ring = new T3.Mesh(rgeo, rmat); ring.frustumCulled = false; g.add(ring);
  }
  if (S.rise) {   // 초월·태초 전용: 아래에서 위로 솟구치는 빛기둥
    const R = S.rise, rn = R.n, rp = new Float32Array(rn * 3), rph = new Float32Array(rn), rps = new Float32Array(rn), rang = new Float32Array(rn), rrad = new Float32Array(rn);
    for (let i = 0; i < rn; i++) { rph[i] = Math.random(); rps[i] = 0.7 + Math.random() * 0.7; rang[i] = Math.random() * Math.PI * 2; rrad[i] = 0.18 + Math.random() * 0.5; }
    const rgeo = new T3.BufferGeometry();
    rgeo.setAttribute("position", new T3.BufferAttribute(rp, 3));
    rgeo.setAttribute("phase", new T3.BufferAttribute(rph, 1));
    rgeo.setAttribute("ps", new T3.BufferAttribute(rps, 1));
    rgeo.setAttribute("ang", new T3.BufferAttribute(rang, 1));
    rgeo.setAttribute("rad", new T3.BufferAttribute(rrad, 1));
    const rmat = new T3.ShaderMaterial({
      uniforms: { uT: SWIM_T, uCol: { value: new T3.Color(R.col) }, uSpd: { value: R.spd } },
      vertexShader: "attribute float phase; attribute float ps; attribute float ang; attribute float rad; uniform float uT; uniform float uSpd; varying float vA;" +
        "void main(){ float cyc = fract(phase + uT * uSpd * ps); float a = ang + cyc * 1.4 + uT * 0.12; float rr = rad * (1.0 - 0.38 * cyc);" +
        " vec3 p = vec3(cos(a) * rr, mix(-0.66, 0.98, cyc), sin(a) * rr);" +
        " vec4 mv = modelViewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 0.16, cyc) * (1.0 - smoothstep(0.55, 1.0, cyc));" +
        " gl_PointSize = (3.4 + 2.2 * ps) * (0.55 + 0.45 * (1.0 - cyc)) * (14.0 / max(0.1, -mv.z)); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 uCol; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float al = smoothstep(0.5, 0.05, d) * vA; gl_FragColor = vec4(uCol, al * 0.9); }",
      transparent: true, depthWrite: false, blending: T3.AdditiveBlending });
    const rpts = new T3.Points(rgeo, rmat); rpts.frustumCulled = false; g.add(rpts);
  }
  if (S.disc) for (const [dc, dspd] of S.disc) {   // 초월·태초 전용: 발밑에서 도는 마법진
    const dgeo = new T3.PlaneGeometry(2.5, 2.5); dgeo.rotateX(-Math.PI / 2);
    const dmat = new T3.MeshBasicMaterial({ map: auraDiscTex(), color: new T3.Color(dc), transparent: true, opacity: .5, side: T3.DoubleSide, depthWrite: false, blending: T3.AdditiveBlending });
    dmat.onBeforeCompile = (sh) => { sh.uniforms.swimT = SWIM_T; sh.uniforms.uSpd = { value: dspd };
      sh.vertexShader = "uniform float swimT;\nuniform float uSpd;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float da_ = swimT * uSpd; float dc_ = cos(da_), ds_ = sin(da_); transformed.xz = mat2(dc_, -ds_, ds_, dc_) * transformed.xz;"); };
    const disc = new T3.Mesh(dgeo, dmat); disc.position.y = -0.68; disc.frustumCulled = false; g.add(disc);
  }
  return g;
}
  /* ---- 3D 물고기 묶음 불러오기 (어촌생활 10441~10474줄 loadFishModels를 귀농생활2에 맞춘 것) ---- */
  let modelsAsked = false;
  function loadFishModels(onReady) {
    if (modelsAsked) return; modelsAsked = true;
    loadRodModels(); loadReelModels(); buildProcFish();
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const loadPack = (file, list) => fetch(YC_ASSET + file + "?v=" + GAME_VER).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((pack) => Promise.all(list.map((f) => new Promise((done) => {
      const b64 = pack[f.model.split("/").pop()];
      if (!b64) { done(); return; }
      const bin = atob(b64), buf = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
      loader.parse(buf.buffer, "", (g) => {
        let mesh = null; g.scene.traverse(o => { if (!mesh && o.isMesh) mesh = o; });
        if (mesh) {
          const geo = mesh.geometry.clone(); if (!geo.attributes.normal) geo.computeVertexNormals(); geo.computeBoundingBox();
          const bb = geo.boundingBox, c = new T3.Vector3(); bb.getCenter(c); geo.translate(-c.x, -c.y, -c.z);
          const len = Math.max(bb.max.z - bb.min.z, bb.max.x - bb.min.x, .01); geo.scale(1 / len, 1 / len, 1 / len);
          geo.computeBoundingBox();
          const map = mesh.material && mesh.material.map || null;
          if (map) { map.colorSpace = T3.SRGBColorSpace; map.needsUpdate = true; }
          const mat = swimMat(map); if (geo.attributes.color) mat.vertexColors = true;
          FISH3D.set(f.id, { geo, mat });
        }
        done();
      }, (e) => { console.warn("model", f.model, e); done(); });
    })))).catch((e) => console.warn(file, e));
    const withModel = BUILTIN.filter(f => f.model);
    let chain = Promise.resolve();
    for (let n = 1; n <= 6; n++) chain = chain.then(() => loadPack(n === 1 ? "models.json" : "models" + n + ".json", withModel.filter(f => (f.pack || 1) === n))).then(() => onReady && onReady(n));
    return chain;
  }

  return { setProfile: (p) => { P = p; }, S, on, TIERS, BAITS, APEX_CHANCE, BUILTIN, BAG_MAX, WON, won, fmt, fmtSize, clamp, rnd, weighted, hashStr, fishArt, artCache, RODS, ROD_PERK, ROD_UP_MAX, rodUpLv, rodUpCost, rodPerkText, REELS, LINES, TACKLES, TOOLS, TACKLE_USES, curRod, curReel, curLine, equipped, hasTackle, wearGear, TODAY_FISH_MUL, mktDay, mixHash, todayFish, fishMul, fishTrend, curPrice, fishSell, mulTag, LV_MAX, xpNeed, levelOf, xpFor, DEEP, waitMs, BITE_MS, CAST_MS, CATCH_MS, MISS_MS, behaviorOf, MOTION_KO, JUNK, luckProbs, baseSize, FISH_VIS, fishVisLen, fishVisK, rollSizeK, sizeLabel, sizePriceMul, priceFor, isDawnDusk, habitatW, WHERE_KO, rollFish, REEL, DRAG, dragLim, TIER_FIGHT, SPECIAL_P, SPECIAL_KO, fishSpecials, FIGHT_MSG, gearStats, reelInit, nextFishState, fightStep, SAVE_KO, simRates, gearKey, toonGrad, FISH3D, SWIM_T, swimMat, buildProcFish, ROD3D, loadRodModels, loadReelModels, rodMesh, reelMesh, fishMesh, updateTier89Auras, stat, loadFishModels, myLv, XP_TABLE, SIZE_MAX, FISH_BEHAVIOR };
})();
