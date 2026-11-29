"""귀농생활2 빌드: src/의 HTML · CSS · JS(이름 순서)를 이어 붙여 dist/index.html 한 장을 만들어요.
   사용법 (저장소 폴더에서)
     python3 guinong2/tools/build.py                       → CDN의 three.js를 쓰는 배포용
     python3 guinong2/tools/build.py --local <three 폴더>  → 그 폴더(npm 패키지 three)를 dist/vendor로 복사해 쓰는 시험용
                                                              (네트워크가 막힌 곳에서 Playwright로 볼 때)
   결과물 dist/는 커밋하지 않아요(.gitignore). 아티팩트 게시는 dist/index.html로 해요."""
import pathlib, shutil, sys

THREE_VER = "0.160.0"
root = pathlib.Path(__file__).resolve().parent.parent
src, dist = root / "src", root / "dist"
html = (src / "index.html").read_text(encoding="utf8")
css = (src / "style.css").read_text(encoding="utf8")
parts = sorted((src / "js").glob("*.js"))
js = "\n".join(f"/* ---- {p.name} ---- */\n" + p.read_text(encoding="utf8") for p in parts)

local = "--local" in sys.argv
if local:
    pkg = pathlib.Path(sys.argv[sys.argv.index("--local") + 1]).resolve()
    vend = dist / "vendor"
    if vend.exists(): shutil.rmtree(vend)
    (vend / "jsm" / "utils").mkdir(parents=True)
    shutil.copy(pkg / "build" / "three.module.js", vend / "three.module.js")
    shutil.copy(pkg / "examples" / "jsm" / "utils" / "BufferGeometryUtils.js", vend / "jsm" / "utils" / "BufferGeometryUtils.js")
    three, addons = "./vendor/three.module.js", "./vendor/jsm/"
else:
    three = f"https://cdn.jsdelivr.net/npm/three@{THREE_VER}/build/three.module.js"
    addons = f"https://cdn.jsdelivr.net/npm/three@{THREE_VER}/examples/jsm/"

for k in ["/*@@CSS@@*/", "/*@@JS@@*/", "@@THREE@@", "@@ADDONS@@"]:
    assert html.count(k) == 1, k + " 자리를 찾지 못했어요"
out = html.replace("/*@@CSS@@*/", css).replace("@@THREE@@", three).replace("@@ADDONS@@", addons).replace("/*@@JS@@*/", js)
if local:   # 시험용은 브라우저가 표준 모드로 읽게 껍데기를 씌워요 (아티팩트는 게시할 때 씌워 줘요)
    out = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + out + "</body></html>"
dist.mkdir(exist_ok=True)
(dist / "index.html").write_text(out, encoding="utf8")
print(f"dist/index.html 완성: js {len(parts)}개 · {len(out) // 1024}KB · three {'로컬' if local else 'CDN ' + THREE_VER}")
