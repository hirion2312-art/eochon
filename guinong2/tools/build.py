"""귀농생활2 빌드: HTML 틀에 CSS · JS를 이어 붙여 한 장짜리 페이지를 만들어요.
   - dist/index.html  : 섬 화면 (src/index.html + src/style.css + src/js/*.js 이름 순서)
   - dist/studio.html : 캐릭터 공방 (src/studio.html + src/studio/studio.css + 00_core · 78 · 79 · 80(캐릭터) + src/studio/studio.js)
   사용법 (저장소 폴더에서)
     python3 guinong2/tools/build.py                       → CDN의 three.js를 쓰는 배포용
     python3 guinong2/tools/build.py --local <three 폴더>  → 그 폴더(npm 패키지 three)를 dist/vendor로 복사해 쓰는 시험용
     python3 guinong2/tools/build.py --embed-models        → 아티팩트용: 모델(.glb)을 페이지 안에 base64로 넣어요 (아티팩트는 .glb 파일을 따로 못 올려요). 16MB가 넘으면 --embed-skip=이름,이름 으로 몇 개 빼요
   결과물 dist/는 커밋하지 않아요(.gitignore). 아티팩트 게시는 dist/의 html로 해요."""
import base64, pathlib, shutil, sys

THREE_VER = "0.160.0"
root = pathlib.Path(__file__).resolve().parent.parent
src, dist = root / "src", root / "dist"
js_dir = src / "js"
ENTRIES = {
    "index.html": (src / "index.html", src / "style.css", sorted(js_dir.glob("*.js"))),
    "studio.html": (src / "studio.html", src / "studio" / "studio.css", [js_dir / "00_core.js", js_dir / "78_critter_mesh.js", js_dir / "79_critter_rig.js", js_dir / "80_character.js", src / "studio" / "studio.js"]),
}

local = "--local" in sys.argv
if local:
    pkg = pathlib.Path(sys.argv[sys.argv.index("--local") + 1]).resolve()
    vend = dist / "vendor"
    if vend.exists(): shutil.rmtree(vend)
    (vend / "jsm" / "utils").mkdir(parents=True); (vend / "jsm" / "loaders").mkdir(parents=True); (vend / "jsm" / "libs").mkdir(parents=True)
    shutil.copy(pkg / "build" / "three.module.js", vend / "three.module.js")
    shutil.copy(pkg / "examples" / "jsm" / "utils" / "BufferGeometryUtils.js", vend / "jsm" / "utils" / "BufferGeometryUtils.js")
    shutil.copy(pkg / "examples" / "jsm" / "loaders" / "GLTFLoader.js", vend / "jsm" / "loaders" / "GLTFLoader.js")
    shutil.copy(pkg / "examples" / "jsm" / "libs" / "meshopt_decoder.module.js", vend / "jsm" / "libs" / "meshopt_decoder.module.js")
    three, addons = "./vendor/three.module.js", "./vendor/jsm/"
else:
    three = f"https://cdn.jsdelivr.net/npm/three@{THREE_VER}/build/three.module.js"
    addons = f"https://cdn.jsdelivr.net/npm/three@{THREE_VER}/examples/jsm/"

ref = root / "ref" / "sketch-2026-11-29.jpg"
ref_uri = "data:image/jpeg;base64," + base64.b64encode(ref.read_bytes()).decode() if ref.exists() else ""
dist.mkdir(exist_ok=True)
# 3D 모델: assets/models/*.glb → dist/models/ (아티팩트에 올릴 땐 Artifact의 files로 함께 올려요: {"models/이름.glb": "guinong2/dist/models/이름.glb"})
models_src, models_out = root / "assets" / "models", dist / "models"
if models_out.exists(): shutil.rmtree(models_out)
glbs = sorted(models_src.glob("*.glb")) if models_src.exists() else []
if glbs:
    models_out.mkdir()
    for m in glbs: shutil.copy(m, models_out / m.name)
    print(f"모델 {len(glbs)}개 → dist/models/: " + ", ".join(m.name for m in glbs))
# 낚시 3D 묶음(어촌생활과 같은 파일): 저장소 맨 위 fish/models*.json · a/rods.json · a/reels.json → dist/yc/
# 서버에만 올려요(약 16MB). 아티팩트에는 못 넣어서, 거기서는 물고기를 그림(2D)과 직접 만든 3D로만 보여요
yc_out = dist / "yc"
if yc_out.exists(): shutil.rmtree(yc_out)
yc_files = [f for f in sorted((root.parent / "fish").glob("models*.json")) + [root.parent / "a" / "rods.json", root.parent / "a" / "reels.json"] if f.exists()]
if yc_files:
    yc_out.mkdir()
    for f in yc_files: shutil.copy(f, yc_out / f.name)
    print(f"낚시 3D 묶음 {len(yc_files)}개 → dist/yc/ ({sum(f.stat().st_size for f in yc_files) // 1048576}MB)")
for name, (html_p, css_p, parts) in ENTRIES.items():
    html = html_p.read_text(encoding="utf8")
    css = css_p.read_text(encoding="utf8")
    js = "\n".join(f"/* ---- {p.name} ---- */\n" + p.read_text(encoding="utf8") for p in parts)
    for k in ["/*@@CSS@@*/", "/*@@JS@@*/", "@@THREE@@", "@@ADDONS@@"]:
        assert html.count(k) == 1, f"{name}: {k} 자리를 찾지 못했어요"
    if name == "index.html" and "--embed-models" in sys.argv and glbs:
        skip = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--embed-skip=")), [])   # 아티팩트 16MB 한도 때문에 뺄 모델 (질감은 줄이지 않아요 · 서버판엔 다 있어요)
        blob = ",".join(f'"{m.stem}":"{base64.b64encode(m.read_bytes()).decode()}"' for m in glbs if m.stem not in skip)
        html = html.replace('<script type="importmap">', "<script>window.__G2_MODELS={" + blob + "};</script>\n<script type=\"importmap\">", 1)
    out = html.replace("/*@@CSS@@*/", css).replace("@@THREE@@", three).replace("@@ADDONS@@", addons).replace("@@REF@@", ref_uri).replace("/*@@JS@@*/", js)
    if local:   # 시험용은 브라우저가 표준 모드로 읽게 껍데기를 씌워요 (아티팩트는 게시할 때 씌워 줘요)
        out = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + out + "</body></html>"
    (dist / name).write_text(out, encoding="utf8")
    print(f"dist/{name} 완성: js {len(parts)}개 · {len(out) // 1024}KB · three {'로컬' if local else 'CDN ' + THREE_VER}")
