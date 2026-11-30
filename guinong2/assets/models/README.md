# 3D 모델 폴더

밖에서 만든 3D 모델(.glb)을 두는 곳이에요. 예: Tripo로 만든 가구 · 소품 · 탈것.

- 파일 이름 = 게임 안 이름: `assets/models/radio.glb` → `placeModel(부모, "radio", { height: .25 })`
- 빌드(`python3 guinong2/tools/build.py`)가 `dist/models/`로 복사해요.
- 아티팩트는 .glb를 `files`로 못 올려요. 아티팩트용은 `python3 guinong2/tools/build.py --embed-models`로 빌드해 모델을 페이지 안에 넣어요(페이지 전체 16MB 이하).
- 파일이 없거나 못 읽어도 게임은 돌아가요. `fallback`으로 코드 모델을 대신 그려요.
- 이름은 영어 소문자 · 숫자 · `-`만 써요. 무엇을 어디에 썼는지는 `../../HANDOFF.md`의 모델 표에 적어요.
