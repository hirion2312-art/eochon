# 화면 점검 스크립트 (Playwright)

## 준비 (세션 · PC마다 한 번)

```bash
# 저장소 밖 아무 폴더(예: 스크래치)에서
npm init -y && npm i playwright@1.47.2
npx playwright install chromium   # 막히면 설치된 Edge로: 스크립트 앞에 CH=msedge
mkdir three && cd three && npm pack three@0.160.0 && tar xzf three-0.160.0.tgz   # --local 빌드용
```

- 이 폴더의 스크립트를 그 폴더로 복사해 돌려요(`node_modules`가 있는 곳). Windows에서 `python3`이 없으면 `python`.
- 섬을 고친 뒤에는 `survey.js`로 숫자 점검(묻힌 길 · 터 높이 · 길이 터를 지나는 곳)부터.


모두 `guinong2/dist`를 `http://localhost:8790`으로 띄운 상태에서 써요. 첫 인자는 사진을 저장할 폴더예요.

```bash
python3 guinong2/tools/build.py --local <three 0.160.0 패키지 폴더>
cd guinong2/dist && python3 -m http.server 8790
```

| 파일 | 하는 일 |
|---|---|
| `look2.js` | 섬 어디든 카메라 여러 개로 찍기: `node look2.js 폴더 이름 '[{"tx":-476,"tz":82,"dist":80,"pitch":1.4,"yaw":0,"hr":11}]'` (`EVAL='…'`로 페이지에서 식 계산) |
| `home.js` | 내 판자집: 바깥(정면 · 비스듬히 · 위 · 뒤 · 밤) → 안(낮 · 탭 셋 · 꾸민 뒤 · 밤 · 위) → 나오기. `ONLY=out` / `ONLY=in`, 휴대폰은 `VW=390 VH=844 TAG=m` |
| `stn.js` | 어촌역: 정면 · 비스듬히 · 승강장 · 밤 → 대합실 · 승차권 · 시간표 · 스탬프 · 창구 · 열차 타기 · 도착 |
| `office.js` | 동사무소: 정면 · 비스듬히 · 위 · 마당 · 정문 · 멀리 · 밤 → 민원실 · 번호표 · 신고서 · 주민 카드 · 방송 · 게시판 · 직원 쪽 · 밤 · 위. 설치된 Edge로 돌리려면 `CH=msedge` |
| `survey.js` | 섬 전체 점검(숫자): 길 · 철길이 땅에 묻힌 곳, 터 · 광장 밑 땅 높이 차이, 길이 건물 터를 지나가는 곳, 건물 원점 높이. 고칠 때마다 다시 돌려요 |
| `scan2.js` | 갈림길(길 끝이 다른 길에 닿는 곳) 목록 · `SHOTS=1`이면 하나씩 찍기, 땅에 묻힌 건물 조각 목록 (석축 · 승강장 옆벽 · 인스턴스 덩어리는 원래 땅속이라 걸러 봐요) |
| `walk.js` | 걷기: 길 따라가기 · 다리 가장자리 · 바닷가 · 건물까지 걸어가기 · 열차에서 내린 자리(숫자) + 사진. 정상 값은 파일 맨 위에 있어요. 2026-12-01에는 같은 검사를 앱 브라우저에서 했고, 이 스크립트를 Playwright로 돌려 보지는 않았어요 |
| `tour.js` | 지도 좌표로 카메라를 옮겨 찍기: `node tour.js 폴더 '{"이름":[mx,my,거리,기울기,방향(도)]}'` |
| `closeup.js` · `zoom.js` | 캐릭터 공방: 두 친구 정면 · 비스듬히 · 뒤 / 아래쪽 확대 |
| `compare.js` | 캐릭터 정면을 처음 그림 조각(`ref/crops`)과 나란히 |
| `presets.js` | 시작 동물 6종(`kinds`) · 표정 9종(`expr`) 한 장씩 |
| `mix.js` · `extremes.js` · `tabs.js` | 부품 섞기 · 막대 끝값 · 공방 탭(컴퓨터 · 휴대폰) |
| `glbchk.js` · `make_test_glb.py` | 3D 모델 통로 점검: 시험 상자 .glb를 만들어 `assets/models/`에 넣고 빌드 → 불러와지는지 (`MODEL=이름`) |
| `fishing.js` | 낚시 규칙(숫자만, 브라우저 · playwright 없이): `node tools/check/fishing.js` → 어종 수 · 장비별 이길 확률 · 미끼 등급 · 팔기 값 |
