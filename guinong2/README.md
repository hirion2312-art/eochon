# 귀농생활2

어촌생활을 토대로 새로 만드는 **힐링 시뮬레이션 멀티플레이 게임**이에요. 지금은 맵의 「터」를 잡는 단계예요.

- 맵 기획: 징검다리 군도(시안 D 2차안). 기획 지도는 https://claude.ai/artifact/DtJoFh7LYty2mou4CDNNdC
- 지금 화면(아티팩트): 섬 https://claude.ai/artifact/B7SFtPAtCKbW867r5aYJc9 · 캐릭터 공방 https://claude.ai/artifact/KwdKb8ETH71NbhBwhzthRi — 고친 뒤 `dist/`의 html을 같은 주소에 다시 게시해요
- **다음 세션은 먼저 [`HANDOFF.md`](HANDOFF.md)를 읽어요** (일하는 법 · 정한 것 · 코드 지도 · 점검 · 다음 할 일 · Tripo로 이어 가기)
- 준비 노트: [`../GUINONG2.md`](../GUINONG2.md)
- 바뀐 것: [`CHANGELOG.md`](CHANGELOG.md)

## 폴더

| 경로 | 하는 일 |
|---|---|
| `src/index.html` | 화면 틀. `/*@@CSS@@*/` · `/*@@JS@@*/` 자리에 빌드가 끼워 넣어요 |
| `src/style.css` | 화면(HUD) 모양 |
| `src/js/*.js` | 게임 코드. **이름 순서대로 이어 붙여** 모듈 스크립트 하나가 돼요. 파일끼리 맨 위 이름을 그대로 같이 써요 |
| `tools/build.py` | `dist/index.html` 한 장으로 합치기 (결과물은 커밋하지 않아요) |
| `tools/shot.js` | Playwright로 섬마다 · 위에서 · 정면 · 들어오는 길 스크린샷 |
| `tools/check/` | 화면 점검 스크립트 모음(판자집 · 역 · 동사무소 · 복덕방 · 섬 점검 · 캐릭터 · 3D 모델 통로) |
| `assets/models/` | 밖에서 만든 3D 모델(.glb · Tripo 등). 빌드가 `dist/models/`로 복사해요. 지금 20개(동사무소 6 · 섬 소품 8 · 복덕방 6) |
| `src/studio.html` · `src/studio/` | 캐릭터 공방 화면 (빌드하면 `dist/studio.html`). 공용 js는 `00_core` · `78_critter_mesh` · `79_critter_rig` · `80_character`만 써요 |
| `ref/` | 캐릭터 원본 그림 (공방의 「처음 그림」) |

### js 파일 순서

| 파일 | 내용 |
|---|---|
| `00_core.js` | three.js 불러오기, 단위(`U` = 지도 1칸 1.5m), 노이즈 · 곡선 · 거리장 도구 |
| `10_data.js` | 기획 지도 데이터 그대로: 섬 · 산 · 길 · 철길 · 건물 터 35곳(`B`) · 집터 |
| `20_terrain.js` | 해안 거리장(`SD`) → 기본 높이(`HB`) → 터 다지기 스탬프(`FW` · `FT`) → 최종 높이(`HF`) → 재질 섞기 셰이더 · 지형 메시 |
| `30_water_sky.js` | 바다 셰이더(깊이 · 물거품 띠 · 반사), 하늘 · 별 · 구름, 시간대 색(`TOD`, 실제 한국 시각) |
| `40_paths.js` | 길 · 다리(상판 · 난간 · 교각 저절로) · 바다열차 순환선(고가) · 부두 · 방파제 |
| `50_plots.js` | 건물 터: 다진 흙 + 말뚝 · 줄 · 깃발 + 번호 팻말(가까운 길을 바라봄), 광장, 연못, 집터 12칸 |
| `60_nature.js` | 나무 5종 · 풀 · 꽃 · 바위 (InstancedMesh, 바람 셰이더) |
| `70_view.js` | 궤도 카메라 · 조작 · 섬 단추 · 「들어오는 길」(기사님 트럭 자리 장면) |
| `84_build_kit.js` | 건물 공용 도구: 판자 · 함석 · 블록 · 흙 질감(UV = 미터), `uvBox` · `wallShape` · `corrugated` · `softBox` · `jarGeo`, 건물 등록 `BUILDINGS`, 섬에서 누르기 → 건물 카드 → 「들어가기」 → 안 화면(벽 잘라 보기 카메라 · 전용 UI 자리) |
| `85_home.js` | 건물 ① **내 판자집**: 바깥 · 마당 · 안 · 전용 UI 「집 수첩」 |
| `87_office.js` | 건물 ③ **본섬 동사무소**: 붉은 벽돌 2층 · 마당(깃대 · 은행나무 · 알림판 · 자전거) · 민원실 · 전용 UI 「민원 창구」(번호표 · 전입 신고 → 섬 주민 카드 · 마을 방송 · 이웃 게시판). 소품 6가지는 Tripo 모델 |
| `88_realty.js` | 건물 ④ **윗마을 복덕방**: 기와지붕 한옥 · 돌담 마당(소나무 · 평상 바둑) · 사무실(지적도 · 사장님 책상 · 진열장) · 사장님 토선생 · 전용 UI 「복덕방 장부」(집터 지도 · 집 늘리기 · 매물 쪽지) |
| `86_station.js` | 건물 ② **어촌역** (+ 역전 광장 · 기사님 트럭): 역사 · 승강장 · 바다열차 · 대합실 · 전용 UI 「매표소 창구」(승차권 · 시간표 · 역 스탬프), 열차 타기(선로를 따라 달림) |
| `78_critter_mesh.js` | 캐릭터 몸 데이터(자동으로 만든 파일). `ref/critter/parts.json` → `tools/build_critter.py` |
| `79_critter_rig.js` | 캐릭터 관절 18개 · 귀 10종 · 꼬리 9종 (`CRIT_RIG`) |
| `80_character.js` | 캐릭터 `makeCritter(critParams(종류, 바꿀 값))`: 얼굴 · 무늬 · 색 · 움직임. 예전 코드 몸은 `legacy/`에(빌드에 안 들어가요) |
| `89_walk.js` | 걸어 다니기: 이동 · 따라가는 카메라 · 설 수 있는 자리 · 문 앞에서 들어가기 (`WALK`) |
| `90_main.js` | 렌더러 · 시간 적용 · 이름표 · 시작 순서 |

## 빌드 · 확인

배포용(three.js를 CDN에서):

```bash
python3 guinong2/tools/build.py
```

네트워크가 막힌 곳에서 시험(npm의 three 패키지 폴더를 넘겨요):

```bash
python3 guinong2/tools/build.py --local <three 패키지 폴더>
```

```bash
cd guinong2/dist && python3 -m http.server 8790
```

```bash
node guinong2/tools/shot.js <출력 폴더> 10.5
```

- **서버(정식): https://guinong.140-238-11-169.sslip.io** — 올리기는 `bash guinong2/tools/deploy.sh` (자세히: HANDOFF 5-1)
- 아티팩트에 올릴 섬 화면은 `--embed-models`를 붙여 빌드해요(3D 모델을 페이지 안에 넣어요).
- 브라우저 콘솔의 `G2`로 카메라 · 시각을 바꿀 수 있어요: `G2.setHour(18.5)`, `G2.goTo(G2.PRESETS[1])`, `G2.startDrive()`.

## 건물 짓는 순서

건물은 하나씩, 바깥 · 안 · 전용 UI를 모두 갖춰 지어요. 플레이어가 지나가는 순서를 따라가요.

1. ✅ 내 판자집 (`85_home.js`, v0.6.0) — 게임이 시작되고 가장 오래 머무는 곳
2. ✅ 어촌역 역사 · 매표소 + 역전 광장 · 트럭 승강장 (`86_station.js`, v0.7.0)
3. ✅ 본섬 동사무소 — 전입 신고 · 마을 방송 · 이웃 게시판 (`87_office.js`, v0.8.0)
4. ✅ 윗마을 복덕방 — 집터 지도 · 집 늘리기 계약 · 매물 쪽지 (`88_realty.js`, v0.9.0)
5. 섬마을마트 — 살림 · 씨앗
6. 그 뒤로 상점가(낚시 상점 · 옷가게 · 얼굴 공방 …) → 포구섬 → 들섬 → 모래톱섬 → 작은 섬들

## 정한 것

- 멀티플레이로 만들어요(서버 연결은 어촌생활의 `window.claude.use("db" | "user" | "room")` 방식을 이어 쓸 예정).
- 시작 흐름: 역에 내림 → 기사님 트럭으로 섬 전경 → 주택가 판자집 → 집을 점점 늘림.
- 건물은 하나씩 따로 지어요. 지금은 터(평평한 흙바닥 · 말뚝 · 팻말)만 있어요.
- 캐릭터는 이재헌님 그림대로예요. **2026-12-01부터 시작 동물 6종이 모두 다람쥐 그림으로 만든 Tripo 몸(`CRIT_BASE`)을 써요.** 동물은 그 위에 부품(`CRIT_PARTS`)과 색만 다른 묶음(`CRIT_PRESETS`)이고, 강아지만 그림처럼 머리 위가 둥글어요(`head: "dome"`). 표정은 `CRIT_EXPRS`. 머리 아래 물결과 가운데 V(입)는 모두 같이 쓰고 바꾸지 않아요. 체형 조절은 넣지 않아요. 모양을 고칠 땐 그림과 나란히 정면 사진을 찍어 대조해요(눈대중 금지).
- three.js는 `0.160.0`(ES 모듈 + importmap).
