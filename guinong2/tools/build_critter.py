"""캐릭터 몸 데이터 만들기: ref/critter/parts.json → src/js/78_critter_mesh.js
   parts.json은 Tripo로 만든 몸에서 머리(귀 없음) · 귀 한 짝 · 몸 · 꼬리를 나눈 거예요(character-studio의 tools/build_parts.py).
   makeCritter()는 기다리지 않고 바로 캐릭터를 만들어야 해서, 파일로 불러오지 않고 코드에 넣어요.
   점 자리는 16비트 정수(1/50000 단위), 면 번호는 16비트 정수로 줄이고 base64로 적어요.
   사용법 (저장소 폴더에서): python3 guinong2/tools/build_critter.py"""
import array, base64, json, pathlib, sys

Q = 50000
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / "ref" / "critter" / "parts.json").read_text(encoding="utf8"))


def pack(kind, values):
    a = array.array(kind, values)
    assert a.itemsize == 2
    if sys.byteorder == "big":
        a.byteswap()
    return base64.b64encode(a.tobytes()).decode()


lines = []
for name, part in data["parts"].items():
    pos = [round(v * Q) for v in part["position"]]
    assert max(map(abs, pos)) < 32768 and max(part["index"]) < 65536, name
    lines.append(f'  {name}: {{ p: "{pack("h", pos)}", i: "{pack("H", part["index"])}" }},')
head = {k: [round(v, 5) for v in data[k]] for k in ("earPivot", "earTip", "tailPivot")}
out = root / "src" / "js" / "78_critter_mesh.js"
out.write_text(
    "/* 캐릭터 몸 데이터 (자동으로 만든 파일이에요. 손으로 고치지 말고 tools/build_critter.py를 다시 돌려요) */\n"
    f"const CRIT_MESH = {{ q: {Q}, " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in head.items()) + ", parts: {\n"
    + "\n".join(lines) + "\n} };\n", encoding="utf8", newline="\n")
print(f"{out.name}: {out.stat().st_size // 1024}KB")
