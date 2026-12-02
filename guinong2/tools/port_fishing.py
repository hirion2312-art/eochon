"""어촌생활 낚시 옮기기: 저장소 맨 위 index.html(어촌생활)에서 낚시 코드를 그대로 잘라 src/js/81_yc_fishing.js를 만들어요.
   사용자 결정(2026-12-02): 낚시 규칙 · 확률 · 수치는 어촌생활 그대로. 화면은 귀농생활2에서 새로 만들어요(82_fishing.js).
   - 잘라 오는 범위(RANGES)는 어촌생활 v1.144.0 · 커밋 fb3c57d 기준 줄 번호예요. 어촌생활이 바뀌면 범위를 다시 맞추고 이 파일을 다시 돌려요.
   - 잘라 온 코드는 YC 안에 넣어서 귀농생활2 이름과 겹치지 않아요. 어촌생활에만 있는 것(버프 · 날씨 · 대회 · 배 · 실험실 · 서버)은
     SHIMS에서 「효과 없음」으로 이어 줘요 → 수치가 그대로예요.
   - 손대는 곳은 FIXES뿐이에요(three.js r128 → r160 차이 · 귀농생활2 경로).
   사용법 (저장소 폴더에서): python guinong2/tools/port_fishing.py [--check]"""
import hashlib, pathlib, re, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
src = (root.parent / "index.html").read_text(encoding="utf8").split("\n")
SOURCE_VER = "1.144.0"
assert f'const GAME_VER = "{SOURCE_VER}"' in "\n".join(src[2285:2295]), "어촌생활 버전이 바뀌었어요. RANGES를 다시 맞춰 주세요"

RANGES = [   # (처음 줄, 끝 줄, 무엇)
    (2292, 2307, "등급 · 미끼 · 태초 확률"),
    (2317, 2543, "기본 물고기 목록 (BUILTIN)"),
    (2549, 2549, "가방 크기 등"),
    (2553, 2565, "작은 도구 · 돈 표시"),
    (2584, 2588, "작은 도구"),
    (2590, 2719, "물고기 그림 (2D)"),
    (2804, 2879, "낚싯대 · 릴 · 줄 · 채비 · 도구"),
    (3372, 3400, "시세 · 오늘의 생선 · 파는 값"),
    (3411, 3426, "장비 장착 · 채비 닳기"),
    (3429, 3429, "기록"),
    (4101, 4114, "레벨 곡선"),
    (4134, 4139, "레벨 · 경험치"),
    (4227, 4227, "깊은 바다 물고기"),
    (4288, 4315, "입질 시간 · 물고기 움직임"),
    (4424, 4428, "잡동사니 · 보물"),
    (4445, 4506, "행운 · 크기 · 값 · 사는 곳 · 물고기 고르기"),
    (4558, 4721, "손맛 싸움 (장력 · 과열 · 드랙 · 변수 행동 · 버팀)"),
    (4835, 4864, "예상 성공률 (시뮬레이션)"),
    (8665, 8677, "툰 명암"),
    (9817, 10440, "3D 물고기 (직접 만든 모델) · 낚싯대 · 릴 3D"),
    (10501, 10683, "3D 물고기 꺼내기 · 등급 오라"),
]

SHIMS = r'''
  const T3 = THREE, GAME_VER = "1.144.0";
  let P = null;                                  // 내 낚시 기록 (82_fishing.js의 YCP를 setProfile로 넣어요)
  const S = { isOwner: false, speed: "test", castPow: .6, castPerfect: false, userFish: [], records: null, online: false, sound: true };
  const LAB = { fish: 1 };
  // 어촌생활에만 있는 것: 효과 없음 (회 버프 · 이벤트 · 날씨 · 대회 · 배 · 꺼 둔 장비)
  const buffVal = () => 0, evMul = () => 1, wxBite = () => 1, wxLuck = () => 0, wxSize = () => 1, eventOn = () => false, cupOn = () => null;
  const offed = (id) => !!(P && P.off && P.off[id]), atSea = () => false;
  const gameHour = () => (HOUR === null ? kstHour() : HOUR), isNight = () => { const hh = gameHour(); return hh >= 19.5 || hh < 5; };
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
'''

FIXES = [   # (찾을 글, 바꿀 글, 몇 번)
    ('fetch("a/rods.json?v=" + GAME_VER)', 'fetch(YC_ASSET + "rods.json?v=" + GAME_VER)', 1),
    ('fetch("a/reels.json?v=" + GAME_VER)', 'fetch(YC_ASSET + "reels.json?v=" + GAME_VER)', 1),
    ('new T3.CanvasTexture(', 'ycTex(', 2),
    # 「버팀!」은 82_fishing.js가 그려요 (원래는 #fight .fbox에 붙였어요)
    ('const box = document.querySelector("#fight .fbox"); if (!box) return;', 'on.saved(kind, ico, txt); return;', 1),
]

TAIL = r'''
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
'''
EXPORTS = """TIERS BAITS APEX_CHANCE BUILTIN BAG_MAX WON won fmt fmtSize clamp rnd weighted hashStr fishArt artCache RODS ROD_PERK ROD_UP_MAX rodUpLv rodUpCost rodPerkText
REELS LINES TACKLES TOOLS TACKLE_USES curRod curReel curLine equipped hasTackle wearGear TODAY_FISH_MUL mktDay mixHash todayFish fishMul fishTrend curPrice fishSell mulTag
LV_MAX xpNeed levelOf xpFor DEEP waitMs BITE_MS CAST_MS CATCH_MS MISS_MS behaviorOf MOTION_KO JUNK luckProbs baseSize FISH_VIS fishVisLen fishVisK rollSizeK sizeLabel
sizePriceMul priceFor isDawnDusk habitatW WHERE_KO rollFish REEL DRAG dragLim TIER_FIGHT SPECIAL_P SPECIAL_KO fishSpecials FIGHT_MSG gearStats reelInit nextFishState
fightStep SAVE_KO simRates gearKey toonGrad FISH3D SWIM_T swimMat buildProcFish ROD3D loadRodModels loadReelModels rodMesh reelMesh fishMesh updateTier89Auras stat loadFishModels myLv XP_TABLE SIZE_MAX FISH_BEHAVIOR""".split()

out = ['/* ===================== 어촌생활 낚시 (자동으로 옮긴 파일 · 손으로 고치지 마세요) =====================',
       f'   tools/port_fishing.py가 저장소 맨 위 index.html(어촌생활 v{SOURCE_VER})에서 잘라 왔어요. 규칙 · 확률 · 수치를 고치려면 어촌생활 쪽 기준을 보고',
       '   이 도구의 RANGES · SHIMS · FIXES를 고친 뒤 다시 돌려요. 화면 · 낚시 자리 · 상점 연결은 82_fishing.js예요. */',
       'const YC_ASSET = "yc/";   // 낚싯대 · 릴 · 물고기 3D 묶음 (빌드가 dist/yc/로 복사해요)',
       'const YC = (() => {', SHIMS.rstrip()]
for a, b, what in RANGES:
    out.append(f'  /* ---- 어촌생활 {a}~{b}줄: {what} ---- */')
    out.extend(src[a - 1:b])
body = "\n".join(out)
for old, new, n in FIXES:
    assert body.count(old) == n, (old, body.count(old))
    body = body.replace(old, new)
body += TAIL
body += "\n  return { setProfile: (p) => { P = p; }, S, on, " + ", ".join(EXPORTS) + " };\n})();\n"
dst = root / "src" / "js" / "81_yc_fishing.js"
dst.write_text(body, encoding="utf8", newline="\n")
print(f"{dst.name}: {body.count(chr(10))}줄 · {len(body.encode()) // 1024}KB · sha1 {hashlib.sha1(body.encode()).hexdigest()[:10]}")

if "--check" in sys.argv:   # 정의 안 된 이름 찾기 (대략): 호출하는 이름 중 이 파일 · 귀농생활2 공용 이름 · 브라우저 기본에 없는 것
    names = set(re.findall(r"\b(?:function|const|let|var)\s+([A-Za-z_$][\w$]*)", body)) | set(re.findall(r"\b(?:const|let|var)\s*\{([^}]*)\}", body) and [])
    for m in re.finditer(r"\b(?:const|let|var)\s+([^=;]+?)=", body):
        for part in re.split(r"[,\s]+", m.group(1)):
            if re.fullmatch(r"[A-Za-z_$][\w$]*", part): names.add(part)
    core = set()
    for f in (root / "src" / "js").glob("0*.js"):
        core |= set(re.findall(r"^(?:function|const|let)\s+([A-Za-z_$][\w$]*)", f.read_text(encoding="utf8"), re.M))
    called = set(re.findall(r"(?<![\w$.])([A-Za-z_$][\w$]*)\s*\(", body))
    known = names | core | {"Math", "Object", "Array", "Number", "String", "Map", "Set", "Promise", "Image", "JSON", "Date", "setTimeout", "requestAnimationFrame",
           "fetch", "atob", "parseInt", "isFinite", "Boolean", "if", "for", "while", "switch", "return", "catch", "function", "typeof", "new", "Uint8Array", "Int16Array",
           "Uint16Array", "Float32Array", "kstHour", "THREE", "encodeURIComponent", "Error", "decodeURIComponent", "RegExp", "Symbol", "clearTimeout", "getComputedStyle"}
    print("모르는 이름:", sorted(called - known) or "없음")
