# 화면 점검 스크립트 (Playwright)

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
| `tour.js` | 지도 좌표로 카메라를 옮겨 찍기: `node tour.js 폴더 '{"이름":[mx,my,거리,기울기,방향(도)]}'` |
| `closeup.js` · `zoom.js` | 캐릭터 공방: 두 친구 정면 · 비스듬히 · 뒤 / 아래쪽 확대 |
| `compare.js` | 캐릭터 정면을 처음 그림 조각(`ref/crops`)과 나란히 |
| `presets.js` | 시작 동물 6종(`kinds`) · 표정 9종(`expr`) 한 장씩 |
| `mix.js` · `extremes.js` · `tabs.js` | 부품 섞기 · 막대 끝값 · 공방 탭(컴퓨터 · 휴대폰) |
| `glbchk.js` · `make_test_glb.py` | 3D 모델 통로 점검: 시험 상자 .glb를 만들어 `assets/models/`에 넣고 빌드 → 불러와지는지 (`MODEL=이름`) |
