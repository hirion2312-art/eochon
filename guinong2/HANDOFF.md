# 귀농생활2 인수인계 (다음 세션용)

> 마지막 정리: 2026-12-02 · v0.14.1 · 브랜치 `claude/nifty-shannon-92mwt3`
> 새 세션은 이 문서 → [`WORK.md`](WORK.md)(누가 무엇을 하는 중인지) → [`README.md`](README.md) → [`CHANGELOG.md`](CHANGELOG.md) 순서로 읽고 시작해요.
> 이 세션에서 쓰던 임시 폴더는 사라져요. 필요한 것은 모두 이 저장소에 옮겨 뒀어요.

## 0. 두 Claude 계정이 함께 일하는 법 (2026-12-01부터)

같은 PC에서 계정 둘이 **각자 자기 폴더(같은 저장소 · 같은 브랜치의 사본)** 에서 일하고, GitHub 브랜치로 주고받아요. 한 폴더를 둘이 동시에 열지 않아요.

| 계정 | 작업 폴더 | 비고 |
|---|---|---|
| 계정 A (처음부터 만든 쪽) | `C:\Users\leejaeheon\eochon` | |
| 계정 B (새로 합류) | `C:\Users\leejaeheon\Desktop\게임제작\귀농생활2` | 2026-12-01에 만든 사본 |

- 저장소 https://github.com/hirion2312-art/eochon · **브랜치 `claude/nifty-shannon-92mwt3`** (귀농생활2는 `main`에 올리지 않아요 — main은 어촌생활 웹사이트로 자동 배포돼요)
- **일하는 순서**
  1. `git pull --rebase origin claude/nifty-shannon-92mwt3`
  2. [`WORK.md`](WORK.md) 「지금 하는 일」에 누가 · 무엇 · 건드리는 파일 · 날짜를 한 줄 쓰고 **바로 커밋 · push** (찜)
  3. 일하기. 다른 쪽이 찜한 파일은 건드리지 않아요
  4. 끝나면: VER · CHANGELOG(맨 위) · 필요하면 HANDOFF/README → 빌드 · 점검 → `git pull --rebase` → 커밋 · push → WORK.md를 「최근 끝낸 일」로
  5. **서버에 올리기(`bash guinong2/tools/deploy.sh`)는 업데이트할 때마다 해요**(사용자 결정 2026-12-05). 최신을 pull 한 뒤에, 다른 계정이 하는 중인 일이 없을 때. 올린 뒤 `/api/health`의 version과 화면을 확인해요
  6. 아티팩트는 **Tripo로 만든 모델을 보여 주는 데에만** 써요(사용자 결정 2026-12-05). 게임 전체(섬 화면 · 공방)는 아티팩트에 다시 올리지 않아요 — 게임은 서버 주소에서 봐요
- **충돌 막기**: 건물 하나 = 파일 하나(`src/js/8x_이름.js`)라 건물끼리는 안 겹쳐요. 같이 건드리기 쉬운 곳은 `10_data.js` · `84_build_kit.js` · `90_main.js` · `style.css` · `CHANGELOG.md` · `VER` — 여기는 고친 줄만 작게, push 직전에 꼭 rebase. 옛 파일을 통째로 복사해 덮지 않아요.
  - VER가 겹치면 나중에 올리는 쪽이 하나 더 올려요(예: 둘 다 0.9.0이면 뒤쪽이 0.10.0).
- **같이 쓰는 것 (이 PC 하나)**
  - Oracle SSH 키: `~/.ssh/oracle_village.key` (원본 바탕화면 `게임제작/eochon/ssh-key-2026-11-22 (4).key`). 저장소에 넣지 않아요(`.gitignore`에 `*.key`).
  - Tripo: 같은 Tripo 계정을 MCP로 붙여 써요(계정 B의 Claude Code에서도 7장의 `claude mcp add … tripo …` 뒤 `claude mcp login tripo`). **크레딧이 드는 작업은 꼭 먼저 비용을 말하고 사용자에게 물어요.** 모델 이름은 겹치지 않게 건물 접두어(`office-` · `island-` · `realty-` …).
  - 아티팩트 두 주소(1장)는 계정 A 쪽에서 만든 것이라, 계정 B에서는 같은 주소에 못 올릴 수 있어요 → 그때는 서버(5-1)로 확인하거나 사용자에게 부탁해요.
- **점검 도구 준비** (각 PC/세션에서 한 번): [`tools/check/README.md`](tools/check/README.md) 맨 위.

## 1. 이게 뭐예요

어촌생활(같은 저장소 루트의 `index.html`)을 토대로 새로 만드는 **힐링 시뮬레이션 멀티플레이 게임**이에요. `guinong2/` 폴더 하나에 따로 있어요.

- **게임은 서버에서: https://guinong.140-238-11-169.sslip.io** (5-1장). 업데이트마다 여기에 올려요. 완성된 건물은 마을에 바로 세워져 있어요(`BUILDINGS`에 등록 → 자기 터에 자동으로 서요)
- 아래 게임 아티팩트는 v0.14.2에서 멈췄어요(이제 안 올려요). 아티팩트는 모델 보여 주기용으로만 써요
- 섬(본 화면): https://claude.ai/artifact/XQGqU5tDjnvp9S1kbWMN5F ← `guinong2/dist/index.html` (계정 B, v0.14.2부터 · `--embed-models --embed-skip=`동사무소 · 마트 모델 → 14MB)
- 캐릭터 공방: https://claude.ai/artifact/TLgP8RdUHGafNfZjVeXreQ ← `guinong2/dist/studio.html` (계정 B, v0.14.2부터)
- 예전 주소(계정 A, v0.13 이하에서 멈춤): 섬 https://claude.ai/artifact/B7SFtPAtCKbW867r5aYJc9 · 공방 https://claude.ai/artifact/KwdKb8ETH71NbhBwhzthRi
- 아티팩트판 한도: 모델을 다 넣으면 40MB라 16MB를 넘어요. 지금은 섬 소품 8 · 복덕방 6만 넣고 동사무소 · 마트 모델은 코드 모델로 보여요. 낚시 물고기 3D(`yc/`)도 안 들어가서 그림 물고기로 보여요. 전부 보려면 서버판
- 맵 기획 지도(2차안): https://claude.ai/artifact/DtJoFh7LYty2mou4CDNNdC · 시안 5개: https://claude.ai/artifact/BJTx3rVUigFb5XtzYC8dLH
- 준비 노트(어촌생활에서 배운 것): 저장소 루트 [`../GUINONG2.md`](../GUINONG2.md)

**지금 상황 한눈에 (2026-12-02 · v0.14.1)**
- **바다 낚시(v0.14.0)**: 어촌생활 낚시 규칙 그대로 + 돈(1 = 100원). 바닷가에서 낚고 상점가 낚시 상점에서 팔고 사요. 아래 4장 「낚시」. 서버에는 v0.14.2로 올렸어요(2026-12-03). 아티팩트는 새 주소(계정 B)로 v0.14.2를 올렸어요(1장)
- 지은 건물 7: ① 내 판자집 ② 어촌역 + 역전 광장 · 기사님 트럭 ③ 본섬 동사무소 ④ 윗마을 복덕방 ⑤ 들섬 섬마을마트 ⑥-1 상점가 낚시 상점 ⑥-2 상점가 치어 방류소(v0.15.0 — 내 물고기 그리기 화면은 시안 검수 중: `making/release/mockup.html`)
- **건물 안은 체험형(v0.13.0, 사용자 결정 2026-12-02)**: 오른쪽 수첩 UI는 없어요. 안에서 걷고, 고르면 흰 테두리 + 옆 정보 상자, 종이는 1인칭으로 직접 써요(시안 https://claude.ai/artifact/XJv5p1w3V54Lk5DtV2XxnG). 새 건물도 `ui: null`로 두고 `thing()` · `ixPaper()`로 만들어요 — 4장 `84i_interact.js`
- **Tripo 협찬 릴스**(2026-12-01 사용자): 제작 과정을 릴스로 올려요. Tripo로 소품을 만들 때마다 `making/<건물>/`에 프롬프트 · 미리보기(`tripo-*.webp`) · 넣기 전 · 후 화면(같은 카메라)을 남기고 `tools/check/reel_cards.js`로 세로 카드를 만들어요. **「전」 화면은 모델을 받기 전에 찍어요**(받은 뒤라면 `dist/models/`에서 그 건물 모델만 지우고 찍기). 본보기: `making/mart/`
- 캐릭터: Tripo 몸 1개(관절 18개) 위에 시작 동물 6 · 부품 · 표정(v0.10.0) · 섬을 직접 걷기(v0.11.0). 서버 · 아티팩트 둘 다 v0.11.0으로 올렸어요(2026-12-01)
- 걸어 다니기(v0.11.0): 다섯 섬과 건물 4곳 · 트럭까지 걸어가요. 해돋이섬 · 별빛섬은 열차로, 등대섬은 아직 못 가요. 서버 · 아티팩트에 올렸어요(2026-12-01)
- 섬: 징검다리 군도 8섬 · 건물 터 35 · 순환선 4역. 길 · 터 정리 끝(`tools/check/survey.js`로 확인)
- Tripo 모델 40개(동사무소 6 · 섬 소품 8 · 복덕방 6 · 마트 8 · 마트 물건 12). 남은 것: 마트 씨앗 6 · 낚시 상점 6(승인 받음, 아직 안 만듦 — Tripo가 이제 면 수 20000 이상만 받아요) — 7장 표. 아티팩트는 16MB 한도라 **가장 새 건물 모델부터 약 11MB만** 넣어요(v0.13.0: 마트 물건 12 · 마트 소품 일부). 나머지는 `--embed-skip=`으로 빼서 코드 모양으로 보여요 — 서버판엔 다 있어요. v0.13.0 목록: `island-fan,island-mailbox,island-onggi,island-pyeongsang,island-radio,island-stove,island-truck,island-vending,mart-freezer,mart-register,mart-sacks,mart-scooter,mart-seedrack,office-amp,office-bicycle,office-cabinet,office-plant,office-ticket,office-water,realty-baduk,realty-chair,realty-clock,realty-diorama,realty-phone,realty-safe` 질감은 줄이지 않아요(정식은 서버로)
- 서버: https://guinong.140-238-11-169.sslip.io (Oracle · 5-1장) · 배포 `bash guinong2/tools/deploy.sh`
- 아직: 멀티플레이 API · 실제 집 공사(복덕방 계약 다음) · 상점가부터 남은 건물 · 마트 씨앗을 심는 밭 가꾸기 — [`WORK.md`](WORK.md)

다른 세션에서 아티팩트를 고칠 땐 Artifact 게시에 위 **주소를 `url`로 넘겨요**. 같은 주소에 다시 올리려면 먼저 `action: "read"`로 읽어야 해요. 주소 없이 올리면 새 주소가 생겨요.

## 2. 사용자와 일하는 법 (꼭 지켜요)

- **한국어**, 친근한 존댓말. 결과는 짧게, 스크린샷과 함께 보여 드려요.
- **퀄리티 최우선**. 건물이든 캐릭터든 대충 만든 맨 색 상자는 올리지 않아요. 벽 · 창 · 지붕에 질감을 꼭 넣어요(`84_build_kit.js` 질감들).
- 건물은 **하나씩, 정성껏**. 건물마다 **바깥 · 안 · 전용 UI** 세 가지를 다 만들어요. 전용 UI는 가게마다 생김새와 쓰임이 모두 달라야 해요(비슷한 목록 화면 금지).
- **건물 만들 때 꼭 할 것 (사용자 결정 2026-12-05)** — 다섯 가지를 다 갖춰야 「완성」이에요
  1. **게임 인터페이스**: 그 건물만의 화면(종이 · 장부 · 차림표 · 버튼 등)
  2. **실내**: 걸어 다닐 수 있는 안 장면(`89w_inside_walk.js`) · 가구 · 사람
  3. **외관**: 섬 터에 서는 바깥 모습 · 마당 · 밤 불빛
  4. **오브젝트마다 상호작용**: 안팎의 물건 · 사람 · 장치를 하나하나 고르고 쓸 수 있게(`thing()` · `ixPaper()`, `84i_interact.js`). 장식만 하는 물건은 두지 않아요
  5. **상호작용 애니메이션**: 고르면 캐릭터가 다가가 몸짓을 하고(줍기 · 건네기 · 누르기 · 앉기 등, 낚시 몸짓처럼 용수철 자세 · 팔 늘이기 `sy`), 물건도 움직여요(문 열림 · 서랍 · 흔들림 · 김 · 불빛)
- **순서**: 외관 · 실내 · 오브젝트 상호작용 · 애니메이션은 **바로 만들어요**. **인터페이스만 먼저 시안을 만들어 사용자 검수**를 받은 뒤 구현해요(시안 2~3가지 · 휴대폰 화면 포함). 시안은 검수용 페이지로 보여 드려요(게임 전체를 아티팩트에 올리는 것과는 달라요)
- 완성되면 `BUILDINGS`에 등록해 서버 마을에 세우고, 바로 서버에 올려요(0장 5번)
- 만들고 나면 **위에서 · 정면 · 비스듬히 · 밤 · 안 · 휴대폰 화면**을 직접 찍어 보고 고친 뒤 올려요(`tools/check/`).
- 캐릭터는 사용자가 그린 그림을 기준으로, **눈대중이 아니라 픽셀로 재서** 맞춰요. 그림 속 손그림의 우연한 비대칭(팔 길이 등)은 따르지 않아요. 애매한 비대칭은 물어봐요.
- 업데이트할 때마다: `src/js/00_core.js`의 `VER` 올리기 → `CHANGELOG.md` 맨 위에 사용자 눈높이로 적기 → 필요하면 `README.md` 고치기 → 빌드 · 점검 → 커밋 → 아티팩트 두 개 다시 게시.
  - 새 기능은 가운데 자리(0.7.0 → 0.8.0), 고치기만이면 끝자리.
- **운영(2026-12-05 사용자)**: 서버는 업데이트마다 계속 올리고, 완성된 건물은 서버 마을에 반영해요. 아티팩트는 Tripo 모델을 보여 줄 때만(제작 과정 · 모델 미리 보기).
- 커밋은 세션 브랜치에만 올려요. `main`에 올리면 어촌생활 웹사이트가 자동 배포되므로, 귀농생활2 작업은 `main`에 올리지 않아요(사용자가 따로 말하기 전까지).
- 특정 기존 게임(이름 · 캐릭터 · 그림 · 상표)을 베끼지 않아요. 트럭 · 열차 · 간판도 상표 없는 고유 디자인으로.

## 3. 지금까지 정한 것

**게임**
- 멀티플레이 예정. 서버 연결은 어촌생활처럼 `window.claude.use("db" | "user" | "room")`. 아직 연결 전이라 저장은 브라우저(localStorage)예요.
- 시작 흐름: 역에 내림 → 기사님 트럭으로 섬 구경(「들어오는 길」) → 주택가 판자집 → 집을 천천히 늘림.
- 맵: 「징검다리 군도」 섬 7 + 1. 건물 터 35곳(`10_data.js`의 `B`), 바다열차 순환선이 군도 바깥을 돌아요.
- 실패 없음 · 서두르지 않음 · 하루 리듬 · 꾸미기 · 이웃의 정. 시간은 **실제 한국 시각**을 따라요.

**캐릭터** (`src/js/80_character.js`, 공방은 `src/studio/`)
- 사용자 그림: `ref/sketch-2026-11-29.jpg` (조각: `ref/crops/`).
- **2026-12-01 사용자 결정: 시작 동물 6종 모두 새 캐릭터를 써요.** 사용자의 다람쥐 그림으로 만든 Tripo 몸(모델 `01a22ae5-003b-7ccb-b24d-353572ba3b59`, 이미지로 1번 생성)이 기본형(`CRIT_BASE`)이에요. 예전의 「둥근 콩 몸」 요청 대신 **네모난 몸**이라는 점을 말씀드렸고, 6종 모두 적용하기로 하셨어요.
- 시작 동물(`CRIT_PRESETS`)은 그 위에 부품 · 무늬 · 색만 다른 묶음이에요. 머리는 `flat`(다람쥐 그림)과 `dome`(강아지 그림의 둥근 머리) 두 가지예요.
- **체형 조절은 넣지 않아요**(사용자 결정). 귀 · 꼬리 크기는 체형이 아니라서 남겨 뒀어요.
- 머리 아래 물결과 가운데 V가 **입**이에요. 모든 동물이 같이 쓰는 특징이라 바꾸지 않아요. 몸이 뒷면 먹선을 가려서 턱선은 따로 그려요(`79_critter_rig.js`의 `chinGeo`).
- 부품 `CRIT_PARTS`: 귀 10 · 꼬리 9 · 눈 6 · 눈썹 6 · 코 4 · 입 6 · 꾸밈 4 · 무늬 9 · 귀 무늬 6 · 꼬리 무늬 6(귀 · 꼬리 · 눈썹은 「없음」 포함). 표정 `CRIT_EXPRS` 9가지. 부품 이름은 건물과 저장된 공방 설정(`g2.studio.v7`)에서 쓰니 바꾸지 않아요.
- 렌더: 뒷면 부풀림 먹선(`inkMaterial`, 관절 있는 몸도 돼요) + 거의 평평한 색. 얼굴 · 몸 무늬는 캔버스에 그려 앞뒤에서 비춰요(UV 없음, 옆면은 늘어나 보일 수 있어요). 귀 · 꼬리 무늬는 셰이더예요.
- **좌표**: 부품 좌표는 머리 반폭 = 1, 턱 끝 = 0이에요. 모자 · 안경은 `c.head`, 가슴에 붙는 물건은 `c.chest`에 넣으면 관절을 따라 움직여요. 크기를 m로 만든 물건은 `scale.setScalar(1 / c.params.unit)`로 맞춰요(`86` · `87`의 모자). 조끼는 `vest: "색"`으로 몸에 그려요.
- **움직임**: `animate(시간, { speed: 0~1, phase })`는 그대로예요. `pose({ armL: { rz: 52 } })`로 자세를 정하고 `pose(null)`이면 다시 움직여요. 단위는 도이고, 좌우 관절에 같은 값을 넣으면 대칭이에요. 관절 이름과 값은 사용자 PC의 `character-studio` 애니메이션 도구와 같아요(그 도구의 애니메이션 파일을 재생하는 기능은 아직 없어요).
- **같이 쓰기**: 모양은 모든 캐릭터가, 그림은 생김새가 같은 캐릭터가 같이 써요(`critShare`). 모양은 `dispose()`에서 지우지 않아요. 얼굴 그림은 1024, 공방만 2048(`tex`)이에요. 뼈의 역행렬은 화면 위치를 안 쓰니, 섬에 세워 둔 뒤에 만들어도 어긋나지 않아요.
- 머리가 커서 팔을 옆으로 많이 들면 볼에 가려요. 인사는 왼팔(화면 왼쪽)을 50도쯤 들고 고개를 반대로 기울이면 잘 보여요.
- 몸 데이터를 바꾸려면 `ref/critter/parts.json`을 바꾸고 `python guinong2/tools/build_critter.py`를 돌려요. 되돌릴 땐 `legacy/80_character_v0.9.0.js`와 git 기록을 봐요(모자 · 안경 · 조끼 줄도 같이 되돌려야 해요).

**아직 답을 못 받은 질문** (사용자에게 다시 물어볼 것)
1. (새 얼굴은 좌우를 맞췄어요) 강아지 그림의 비대칭(오른쪽 눈이 조금 높고 입이 살짝 오른쪽)을 살리고 싶으신지.
2. ✅ 다람쥐 머리: 그림처럼 납작한 머리(`flat`)를 써요(v0.10.0).
3. 배포처(어촌생활과 같은 웹사이트 · 별도 Firebase 등)와 어촌생활과 같은 세계인지.
4. Tripo로 만든 모델을 게임에 넣어 공개해도 되는지(요금제의 상업적 이용 조건) 확인했는지.

## 4. 코드 지도

`src/js/*.js`를 **이름 순서대로 이어 붙여** 모듈 하나가 돼요(`tools/build.py`). 파일끼리 맨 위 이름을 같이 써요.

| 파일 | 내용 · 핵심 이름 |
|---|---|
| `00_core.js` | three 불러오기(+ `GLTFLoader`), `VER`, 단위 `U`(지도 1칸 = 1.5m), `W2`(지도 → 세계 좌표), 노이즈 · 곡선 · `canvasTex` |
| `10_data.js` | 기획 지도 데이터: `ISLES` · `B`(건물 터 35) · `PLAN`(섬 · 산 · 길 · 철길 · 집터 · 역) |
| `20_terrain.js` · `30_water_sky.js` | 땅 높이 · 터 다지기(`stampRect` · `settlePad` 등. 길 · 철길 다지기는 칸마다 가장 가까운 길 점 높이를 따라요. 갈림길은 `40_paths.js`의 `joinEnds`가 끝 높이를 맞추고 큰길을 마지막에 다져요. 그리기는 `planJunctions`가 가지길을 자르고 이음매 판 · 막다른 길 회차 판을 깔아요) · 지형, 바다 · 하늘 · 시간대 색(`todAt`, `kstHour`) |
| `40_paths.js` | 길 · 다리 · 철길(`ROADS`, `RAILS`, `slab`, `frame`), 재질 `PMAT`, `instanced`, `BOX`/`CYL`, `ROCKGEO` |
| `50_plots.js` | 건물 터(`PADS`) · 광장(`PLAZAS`) · 연못 · 집터(`LOTS`) · 팻말(`SIGNS`). **건물을 지은 터는 말뚝 · 팻말을 건너뛰어요**(건물 등록의 `plots`) |
| `60_nature.js` · `70_view.js` | 나무 · 풀 · 꽃 / 카메라(`CAM`, `goTo`, `PRESETS`), 「들어오는 길」(`startDrive`, `CAM.drive`: `speed` · `eye` · `onEnd`로 열차 타기에도 써요) |
| `78_critter_mesh.js` · `79_critter_rig.js` | 캐릭터 몸 데이터(자동으로 만든 파일) / 관절 · 귀 · 꼬리 · 턱선(`CRIT_RIG`) |
| `80_character.js` | 캐릭터 `makeCritter(critParams(종류, 바꿀 값))` → `{ root, model, head, chest, params, height, animate, setLight, pose, dispose }` `pose(자세)`는 0.2초에 걸쳐 섞여요(`snap`이면 바로) · 두 자세 섞기 `critMixPose` · 관절 값에 길이 `sy` · 굵기 `s`(79) |
| `84_build_kit.js` | **건물 공용 도구**: 질감(판자 · 함석 · 블록 · 흙 · 회벽 · 판벽 · 기와 · 보도블록 · 타일 · 징두리 · 붉은 벽돌 `brickTex` · 데코타일 `vinylTex` · 코르크 `corkTex` · 돌 석축 `rubbleTex`), 모양(`uvBox` · `wallShape` · `corrugated` · `softBox` · `jarGeo` · `windowUnit`), 건물 등록 `BUILDINGS`, 누르기 → 카드(`#bcard`) → 「들어가기」(또는 `action`), 안 화면(`enterBuilding` · `insideUpdate` · 벽 잘라 보기 · `insideFit`), **3D 모델 통로 `placeModel`** |
| `85_home.js` | 건물 ① 내 판자집 (`HOME`, 전용 UI 「집 수첩」) |
| `86_station.js` | 건물 ② 어촌역 + 역전 광장 · 기사님 트럭 (`STN`, 「매표소 창구」, `rideTrain`) |
| `87_office.js` | 건물 ③ 본섬 동사무소 (`OFC`, 「민원 창구」: 번호표 · 전입 신고 → 섬 주민 카드 · 마을 방송 `castScript` · 이웃 게시판). 기록 `g2.office.v1`. Tripo 소품 6가지를 `placeModel`로 |
| `88_realty.js` | 건물 ④ 윗마을 복덕방 (`RLT`, 「복덕방 장부」: 집터 지도 · 찜 · 집 늘리기 조건 → 건축 계약서 `RLT.st.contract` · 매물 쪽지 → 현장 보기). 기와지붕 `giwaRoof` · 질감 `giwaTex` · `hanjiTex` · `stoneSlabTex` · 지적도 `drawCadastral`. 기록 `g2.realty.v1` |
| `84i_interact.js` | **건물 안 체험 공통 틀**: `thing(I, 물체, { label, info: () => ({ cat, color, title, desc, price, meta, actions: [{ label, run, primary }] }) })`로 고를 것 등록 → 흰 테두리(스텐실, 렌더러 `stencil: true`) · 옆 정보 상자(`#itemCard`) · `ixCard()` 다시 그리기. `ixPaper(I, { focus, dist, pitch, yaw, wide, build(sheet, P), onClose })` 1인칭 종이: `P.title · P.row · P.text · P.hand · P.handArea · P.circles · P.sign · P.stamp(글자, 할 일) · P.done(글, 할 일) · P.fly · P.close`. Esc는 종이 → 고른 것 → 나가기 순 |
| `89w_inside_walk.js` | 건물 안 걷기(`IW`): 안 장면을 20cm 칸으로 나눠 막기 · 사람은 동그라미. `I.walkStart`가 문 안쪽. E는 가까운 고를 것, 문 앞이면 나가기 |
| `88r_release.js` | 건물 ⑥-2 상점가 치어 방류소 (`REL`, 터 12). 치어 수조 3 · 대기 수조 · 수문 레버 · 물길 · 바다 창 수조 · 산소 · 기록판 · 이젤. 할 일마다 캐릭터가 서는 자리로 걸어가(`relGo`) 몸짓(`relGest`: 초 단위 자세 열쇠 + 고리)을 해요. 뜰채 · 먹이 · 레버는 `c.hand`로 손에 맞춰요. 기록 `g2.rel.v1`. 이젤(내 물고기 그리기)은 시안 검수 뒤 |
| `88f_fishing.js` | 건물 ⑥-1 상점가 낚시 상점 (`FISH`, 물때 `fishTide()`). v0.14.0부터 사장님 · 벽 · 계산대가 낚시(`82`)의 사기 · 팔기 · 도감 종이를 열어요. 기록 `g2.fish.v1` |
| `81_yc_fishing.js` · `82_fishing.js` | 바다 낚시: 어촌생활에서 옮긴 규칙(`YC`, 자동으로 만든 파일) / 화면 · 손맛 싸움 · 가방 (`FSH`). 아래 「낚시」 |
| `88m_mart.js` | 건물 ⑤ 들섬 섬마을마트 (`MART`, 「장보기 수첩」: 장보기 `MART_ITEMS` 18가지 · 씨앗 달력 `MART_SEEDCAL` · 계산대 → 영수증 · 적립 도장 10칸 → 선물 `MART_GIFTS` · 살림 바구니 `MART.st.bag`). 가게 앞이 북쪽 큰길을 보게 터 안에 한 번 더 돌린 그룹(`MART.frame.G`). 돈은 아직 없음. 기록 `g2.mart.v1` |
| `89_walk.js` | 걸어 다니기(`WALK`): 이동 · 카메라 · 설 수 있는 자리(`standAt`) · 문 앞 단추 · 조이스틱. 아래 「걷기」를 봐요 |
| `90_main.js` | 렌더러 · 시간 적용(`applyTime`에서 건물마다 `…ExteriorUpdate`) · 시작 순서(`boot`) · 콘솔용 `window.G2` |

**건물 하나 짓는 틀** (`85_home.js` · `86_station.js`를 본보기로)
```js
BUILDINGS.push({ id, name, isle, plots: [터 번호], settle: true /* 길이 옆 터를 깎으면 터를 다시 평평하게 */, desc,
  exterior(parent) { /* 섬에 짓고 */ return { group, door, doorYaw }; },
  interior() { /* 자기 장면 */ return { scene, title, uiClass, target, yaw0, pitch0, dist0, limits, walls: [{ full, stub, n }], update(dt, hr, t), dispose() }; },
  ui(box, I) { /* 전용 UI를 box에 그려요. CSS는 src/style.css에 .uiClass 아래로 */ } });
```
- 안 화면의 벽은 `walls`에 넣으면 카메라 쪽 벽이 아랫단만 남아요. 벽에 붙은 물건(창 · 선반 · 액자)은 그 벽 그룹에 넣어야 같이 숨어요.
- 밤 불빛: 바깥 창은 `glassMat()`을 쓰고 `…ExteriorUpdate`에서 `emissiveIntensity`를 시간에 맞춰요. 따로 켜고 끄려면 재질을 `clone()`해요(판자집이 그래요).

**걷기** (`89_walk.js`)
- **설 수 있는 자리**는 모두 `standAt(x, z, 지금 발 높이)`가 정해요. 새 발 높이를 돌려주고, 못 가면 `null`이에요. 이동은 `walkMove`가 9cm씩 나눠서 하고, 막히면 벽을 따라 미끄러져요.
- 건물 · 빈터 말뚝 · 다리 난간은 처음 걸을 때 한 번 20cm 칸으로 나눠요(`prepareWalk`, 이 PC에서 0.5~1.4초). **새 건물은 `exterior`로 지으면 저절로 들어가요.** 발보다 0.5m까지는 딛고, 1.15m보다 높은 곳은 아래로 지나가요. 걷는 중에 움직이거나 나중에 생긴 물건은 들어가지 않아요(나중에 불러온 Tripo 모델 포함).
- 길 · 다리는 선과 폭으로 계산해요(`stripsAt`). 같은 길에서는 **가장 가까운 조각만** 써요. 모든 조각을 쓰면 비탈길의 앞쪽 조각을 머리 위 다리로 잘못 봐서 막혀요.
- 빈터의 줄과 깃발은 일부러 막지 않아요. 막으면 모래톱역에 내렸을 때 빈터 안에 갇혀요. 바다 위 철길에는 설 수 없어요.
- **들어가는 자리**: 건물의 `ext.door`는 카메라가 보는 자리라 문에서 멀어요. 그래서 `WALK_BACK`만큼 문 쪽으로 당겨요. 새 건물은 `exterior`에서 문 바로 앞 자리를 `walkDoor`(세계 좌표)로 돌려주는 게 좋아요. 둘 다 없으면 7.4m를 당겨요.
- 트럭 · 열차: 출발할 때 `walkDepart()`, 내릴 때 `walkArrive(x, z)`를 불러요. 섬 단추(`goTo`)를 누르면 걷기가 끝나요.
- 키는 `e.code`로 읽어요. `e.key`로 바꾸면 한글 입력 상태에서 걷지 못해요.
- 한계: 점프와 헤엄은 없어요. 등대섬으로 가는 길도 없어요. 건물 안에서는 걷지 않아요. 카메라는 나뭇잎을 피하지 않아요. 마당의 두 친구 말고 다른 캐릭터는 막지 않아요.
- 점검: `tools/check/walk.js`(숫자 + 사진). 콘솔에서는 `G2.WALK` · `G2.standAt(x, z, y)` · `G2.walkDoor(건물)`.

**낚시** (`81_yc_fishing.js` · `82_fishing.js`, v0.14.0)
- **규칙 · 데이터는 어촌생활(저장소 맨 위 `index.html`, v1.144.0)에서 줄 범위를 그대로 복사해** `81_yc_fishing.js`를 만들어요: `python tools/port_fishing.py`(`--check`는 모르는 이름 목록. 남는 건 GLSL · 지역 변수라 괜찮아요). 이 파일은 손으로 고치지 말고 스크립트의 줄 범위 · 바꿔치기(FIXES) · 끝부분(TAIL)을 고쳐요. 어촌생활 `index.html`이 바뀌면 줄 범위부터 다시 맞춰요.
- 어촌에만 있는 것(버프 · 날씨 · 대회 · 바다 종류)은 맨 앞 shim에서 「효과 없음」으로 둬요. 시각은 `HOUR`가 없으면 한국 시각이에요.
- `82_fishing.js`가 화면이에요: 물 판단 `fshWater` · 자리 `fshSpotNear`(앞 0.7~2.6m, 높이 7m 이하) · 단계 `FSH.phase`(ready → charge → cast → wait → bite → reel → catch/miss → breach) · 싸움 `fshFightFrame`(60Hz 고정 · 120초 제한). 손 자리는 `makeCritter`의 `anchor("foreR")`.
- 기록은 `g2.yc.v1`(돈 · 가방 · 도감 · 장비 · 경험치). 돈 단위는 100원(`YC.won`).
- **몸짓(v0.14.1)**: `fshAnimTarget(now)`가 단계 · 지난 시간(`FSH.pt0`) · 장력으로 목표 자세를 만들고, `fshAnim`이 관절 값마다 용수철(`FA`, 감쇠 0.72)로 따라가 매 프레임 `WALK.c.pose(자세)`를 불러요. 기본 자세 `FA_HOLD` · `FA_WIND` · `FA_THROW` · `FA_CHEER` · `FA_SAD`, 흔들기는 `faAdd`로 더해요.
- **손에 쥐기(v0.14.2)**: 낚싯대는 `WALK.c.hand("R" | "L")`(앞발 살 끝 14점의 실제 위치, 세계 좌표)에 놓아요. 뼈 자리 `anchor`는 팔을 늘이면 살과 어긋나니 손에 쥐는 물건엔 쓰지 않아요. 양손 앞으로: 팔 `{ rx: -72, rz: -45, sy: 3.4, s: 1.15 }`면 두 손이 가운데(x≈0) · 머리 앞(z≈0.42)에서 만나요.
- **팔이 머리에 가려요**: 어깨(y −0.125)가 턱 높이이고 머리 반폭(0.40)이 어깨(0.26)보다 넓어요. 팔을 위나 앞으로 들면 손이 머리 뒤로 숨으니, 팔은 턱 아래 앞쪽이나 머리 옆 바깥(옆으로 수평 가까이)에서 쓰고 길이 `sy`를 1.6~2.4로 늘여요. 위로 드는 만세는 안 보여요 → 옆으로 활짝. 값을 바꿀 땐 앞 · 뒤 카메라 둘 다로 확인해요.
- 상점(`88f_fishing.js`)은 `fshShopPaper` · `fshSellPaper` · `fshDexPaper`로 같은 화면을 써요. 가방 · 도감 · 장비 보기도 `fshBagView` · `fshDexView` · `fshGearView` 하나로 같이 써요.
- 물고기 · 낚싯대 3D는 `tools/build.py`가 맨 위 `fish/models*.json` · `a/rods.json` · `a/reels.json`을 `dist/yc/`(15MB)로 복사해요. 아티팩트에는 너무 커서 안 넣어요 → 아티팩트에선 그림 물고기 · 코드 낚싯대로 보여요.
- 점검: `node tools/check/fishrules.js`(장비별 이길 확률 · 미끼 등급 · 팔기 값). 콘솔: `G2.FSH` · `G2.YC` · `G2.YCP` · `G2.fshStart()`.
- 한계: 배 · 업적 · 같이 낚시 · 대회 · 소리 없음. 상인 낚싯대 · 그물 말고 다른 도구는 빼 뒀어요. 등급 0~1 확률은 원본처럼 계산하지 않아요(거의 100%).

## 5. 빌드 · 점검

```bash
python3 guinong2/tools/build.py
```
- 배포용(three 0.160.0을 CDN에서). 결과 `guinong2/dist/`는 커밋하지 않아요.

인터넷이 막힌 곳에서 점검할 땐 three 패키지를 받아 `--local`로 빌드해요.

```bash
mkdir -p /tmp/three && cd /tmp/three && npm pack three@0.160.0 && tar xzf three-0.160.0.tgz
```

```bash
python3 guinong2/tools/build.py --local /tmp/three/package
```

```bash
cd guinong2/dist && python3 -m http.server 8790
```

- 점검 스크립트는 [`tools/check/`](tools/check/README.md)에 있어요(판자집 · 역 · 동사무소 · 캐릭터 · 모델 통로).
- 길 · 터를 고치면 `survey.js`로 섬 전체를 다시 재요(묻힌 길 · 터 높이 차이 · 길이 터를 지나는 곳). 남은 것: 미래 역 터(해돋이 · 별빛 · 모래톱)는 비탈이라 땅이 터보다 낮아요 — 그 역을 지을 때 `settle: true`와 석축으로 다져요.
- Windows에서 Playwright 브라우저를 받기 어려우면 설치된 Edge로 돌려요: `CH=msedge node office.js <폴더>`. `python3`이 없으면 `python`으로 빌드해요.
- Playwright는 swiftshader로 돌아서 느려요. 장면이 무거우면 기다리는 시간을 넉넉히 줘요.
- 콘솔: `G2.setHour(20.5)`, `G2.enter("home" | "station" | "office")`, `G2.exit()`, `G2.ride("sand")`, `G2.placeModel(G2.scene(), "이름", { pos, height })`.

## 5-1. 서버 (정식 출시용 · 2026-12-01)

- **주소: https://guinong.140-238-11-169.sslip.io** (Let's Encrypt 인증서 자동). 도메인을 사면 서버의 `/etc/caddy/sites/guinong2.caddy` 첫 줄 주소만 바꾸고 `sudo systemctl reload caddy`.
- 기계: 치이카와 마을용으로 만든 **Oracle Cloud 무료 ARM**(Ampere 4코어 · 24GB · Ubuntu, IP 140.238.11.169, 사용자 `ubuntu`). 치이카와 쪽 설정(`/opt/village` · `village` 서비스 · Caddyfile 첫 블록)은 그대로 두고 **따로** 얹었어요:
  - `/opt/guinong2/app`(서버 코드) · `/opt/guinong2/www`(빌드한 화면 · 모델) · `/opt/guinong2/data`(나중 저장소), 설정 `/etc/guinong2.env`
  - systemd 서비스 `guinong2` → Node 24 `server.js`, 127.0.0.1:8091. Caddy가 HTTPS를 맡아 넘겨줘요(`/etc/caddy/Caddyfile` 끝의 `import /etc/caddy/sites/*.caddy`)
- 코드: [`server/server.js`](server/server.js)(정적 파일 · `/api/health`, 모델은 `model/gltf-binary`로 · 질감 그대로), [`server/setup.sh`](server/setup.sh)(처음 한 번 설치, 이미 끝남)
- **배포: `bash guinong2/tools/deploy.sh`** — 빌드(`--embed-models` 없이, 모델은 파일로) → 묶어 보내 www를 바꿔 끼움 → 서비스 다시 켬 → health 확인. SSH 키는 `~/.ssh/oracle_village.key`(원본: 바탕화면 `게임제작/eochon/ssh-key-2026-11-22 (4).key`). **키는 저장소에 넣지 않아요.**
- 확인: `curl https://guinong.140-238-11-169.sslip.io/api/health` → `{ok, game, version, uptime}`
- 다음: 멀티플레이 API(`db` · `user` · `room`)를 `server.js`의 `/api/` 아래에 붙이고, 게임의 `window.claude.use`를 서버판에서 이 API로 잇기. 저장은 `/opt/guinong2/data`(SQLite 등).
- 주의: 이 기계에서 **치이카와 `village` 서비스는 꺼져 있었어요**(데이터는 `/opt/village/data`에 그대로). Caddy를 켜면서 치이카와 주소(140-238-11-169.sslip.io)는 서버가 꺼져 있어 502를 돌려줘요. 치이카와를 다시 켤 땐 `sudo systemctl start village`.

## 6. 다음 할 일

**건물 짓는 순서** (README에도 있어요)
1. ✅ 내 판자집 · 2. ✅ 어촌역 + 역전 광장 · 3. ✅ 본섬 동사무소 (v0.8.0) · 4. ✅ 윗마을 복덕방 (v0.9.0)
5. ✅ 들섬 섬마을마트 (v0.12.0)
- 마트 씨앗(`MART.st.bag`의 seed 갈래)을 들섬 밭 · 비닐하우스에 심는 밭 가꾸기 — 다음 큰 놀이감이에요.
- 복덕방 계약(`RLT.st.contract.stage`)을 받아 판자집을 실제로 늘리는 공사 — `HOME.st.stage`를 올리고 `85_home.js` 바깥 · 안을 단계별로 바꿔요. 지금은 예약만 돼요.
6. 상점가: ✅ 낚시 상점(11) · ✅ 방류소(12, 그리기 화면은 시안 검수 중) · 다음은 → 얼굴 공방(13) → 회 센터(14) → 옷가게(15) → 행운 복권방(16) → 낭만 은행(17) → 포구섬(3~10번) → 들섬 → 모래톱섬 → 작은 섬들(역마다 스탬프가 하나씩 열려요)

**낚시 다음** (v0.14.0에서 뺀 것, 사용자에게 순서 묻기)
- 배 · 업적 · 같이 낚시(멀티플레이 뒤) · 낚시 대회 · 소리. 방류소(12)는 `YCP.bag`의 물고기를 놓아주는 곳으로 이어지면 좋아요.

**그 밖에**
- 순환선의 다른 역(모래톱 · 해돋이 · 별빛)은 아직 빈 터예요. 열차를 타고 내리면 빈 터가 보여요.
- 서버 연결(멀티플레이)은 아직이에요. 걷기는 v0.11.0에 넣었어요. 멀티플레이를 붙일 땐 `WALK`의 `who` · `x` · `y` · `z` · `face` · `gait`를 보내고, 받은 값으로 `makeCritter`를 움직이면 돼요.
- 서버가 생기면 동사무소 이웃 게시판 쪽지(`OFC.st.notes`)와 전입 신고(`OFC.st.reg`)를 공유 컬렉션으로 옮겨요. 마을 방송 원고(`castScript`)에 서버 소식(새 이웃 · 쪽지)을 이어 붙이면 돼요.

## 7. Tripo(3D 모델 만들기)로 이어 가기

사용자가 Tripo MCP를 붙여 작업하고 싶어 해요.

**Skill (설치됨)**: 저장소에 `.claude/skills/tripo-studio-mcp/`로 들어 있어요(2026-11-30, `npx skills add Tripo-Developer/Tripo-Studio-MCP --skill tripo-studio-mcp -a claude-code`, 버전 기록 `skills-lock.json`). 이 저장소로 여는 세션은 자동으로 이 Skill을 써요. Tripo 도구를 부르기 전에 이 Skill의 `references/`(크레딧 · 생성 · 내보내기 · 복구)를 먼저 읽어요. 크레딧이 드는 작업은 사용자에게 먼저 비용을 말하고 물어봐요.

**연결 (MCP · 됨, 2026-11-30)** — 이 컴퓨터의 Claude Code에 붙였어요. 다른 곳에서 새로 붙일 때:
- 클라우드 세션: https://claude.ai/customize/connectors 에서 Tripo 커넥터를 추가한 뒤 **새 세션**을 시작해요. 커넥터는 세션이 시작될 때 읽혀요.
- 내 컴퓨터의 Claude Code:

```bash
claude mcp add --transport http --scope user --client-id studio-claude-code --callback-port 3000 tripo https://msapi.tripo3d.ai/mcp
```

**모델 넣는 길** (이미 깔아 뒀어요, v0.7.1)
1. Tripo로 만든 모델을 `.glb`로 받아 `guinong2/assets/models/<이름>.glb`에 둬요(영어 소문자 · 숫자 · `-`).
2. 코드에서 `placeModel(부모, "이름", { pos: [x, y, z], rotY, height: 미터, ink: true, fallback: (g) => { /* 코드 모델 */ } })`.
   - `height`로 크기를 맞추고 바닥을 원점에 붙여요. `ink: true`는 캐릭터 같은 먹선을 둘러요.
   - 파일이 없거나 못 읽으면 `fallback`이 대신 그려서, 모델이 없어도 게임은 돌아가요.
3. 빌드하면 `dist/models/`로 복사돼요(웹사이트판).
   - **아티팩트는 .glb 파일을 `files`로 못 올려요**(서빙 안 되는 형식). 그래서 아티팩트에 올릴 섬 화면은 `python guinong2/tools/build.py --embed-models`로 빌드해 모델을 페이지 안에 base64로 넣어요(`window.__G2_MODELS` → `loadModel`이 먼저 봐요). 페이지 전체 16MB 이하를 지켜요. **v0.8.1에서 14.4MB(모델 16개)**.
   - **모델 질감은 줄이지 않아요(사용자 결정, 2026-12-01).** 정식 출시는 따로 서버에 올려요. 서버판은 `--embed-models` 없이 빌드해 `dist/models/*.glb`를 파일로 같이 올리면 돼요(크기 제한 없음).
   - 아티팩트는 미리 보기용이에요. 16MB를 넘기 시작하면 아티팩트판에서만 일부 모델을 빼고(코드 모델로 보임) 올려요.
4. `tools/check/glbchk.js`로 불러와지는지 확인해요.

**Tripo에 맞는 일 · 주의할 것**
- 잘 맞는 것: 가구 · 살림 · 소품(라디오 · 난로 · 자판기 · 화분 · 옹기), 탈것(트럭 · 열차 · 배), 가게 진열품처럼 복잡한 작은 물건.
- 건물 뼈대(벽 · 지붕 · 창)는 지금처럼 코드로 지어요. 크기 맞추기 · 밤 불빛 · 벽 잘라 보기를 쓰기 때문이에요.
- **캐릭터는 사용자 그림으로 만든 Tripo 몸을 써요(2026-12-01 사용자 결정).** 몸을 다시 만들거나 바꾸려면 먼저 물어요.
- 화풍 맞추기: 부드러운 파스텔 · 단순한 모양 · 낮은 폴리곤. 프롬프트에 "cute low-poly, soft pastel, simple shapes, Korean countryside"처럼 적고, 필요하면 `ink: true`로 먹선을 둘러요.
- 용량: 모델 하나 1~3MB 안쪽을 목표로 해요. 너무 크면 Tripo의 낮은 폴리곤 · 압축 옵션을 써요.
- 사용 조건: Tripo로 만든 모델을 게임에 넣어 공개해도 되는지(상업적 이용 포함) 사용자 계정 요금제의 조건을 먼저 확인해 달라고 해요.
- 쓴 모델은 아래 표에 적어요.

| 이름(.glb) | 어디에 | 높이(m) | 만든 방법 |
|---|---|---|---|
| `office-ticket` (663KB) | 동사무소 민원실 · 문 옆 번호표 발행기 | 1.3 | Tripo text_to_model · HD v3.1 · 2K 질감 · 면 8000 (모델 `01a22cd4-9512-76a5-ba6b-89e11fe66327`) |
| `office-water` (601KB) | 민원실 오른쪽 앞 구석 정수기 | 1.25 | 같은 설정 (`01a22cd6-138d-7590-8d2d-1e57db71aef6`) |
| `office-amp` (773KB) | 직원 쪽 마을 방송 책상 위 앰프 · 마이크 | 0.5 | 같은 설정 (`01a22cd8-49b5-7a70-bfb6-2df973180404`) |
| `office-cabinet` (830KB) | 직원 쪽 뒤벽 서류 캐비닛 ×2 | 1.15 | 같은 설정 · 면 6000 (`01a22cda-51ac-7841-a171-897e208a6dfc`) |
| `office-plant` (655KB) | 민원실 오른쪽 벽 앞 · 문 옆 고무나무 화분 ×2 | 1.55 · 1.25 | 같은 설정 (`01a22cdf-c63e-7de0-8669-0ce7c2443a4d`) |
| `office-bicycle` (1.1MB) | 동사무소 마당 자전거 거치대 | 1.0 | 같은 설정 · 면 10000 (`01a22ce2-2a13-7f42-83f1-cd685cdd1fcf`) |
| `island-truck` (867KB) | 역전 광장 기사님 트럭 (코드 트럭은 숨기고 누르기용으로 남김) | 2.05 | HD v3.1 · 2K · 면 10000 (`01a22d79-e008-7d80-9c17-02e6a2e89c0b`) |
| `island-vending` (781KB) | 어촌역 앞 자판기 (앞이 +x라 rotY −90°) | 1.85 | 면 8000 (`01a22f82-a3c9-7215-8211-501e6d468e51`) |
| `island-mailbox` (575KB) | 어촌역 앞 빨간 우체통 | 1.3 | 면 6000 (`01a22f85-2b97-7bbf-a120-756dec570416`) |
| `island-stove` (610KB) | 판자집 난로(.82) · 대합실 난로(1.05), 연통은 코드 | .82 · 1.05 | 면 7000 (`01a22f86-e096-7aa6-9907-acb7c6480cbf`) |
| `island-radio` (607KB) | 판자집 선반 라디오 | .24 | 면 5000 (`01a22f88-1486-7d2b-8446-a30811c20c0d`) |
| `island-fan` (997KB) | 판자집 선풍기 (날개는 안 돌아요) | .95 | 면 6000 (`01a22f89-d622-7562-ad2e-aa5787b9254e`) |
| `island-onggi` (618KB) | 판자집 장독대 옹기 세트 | .95 | 면 7000 (`01a22f8b-c321-70d6-ba23-a0f639bccb68`) |
| `island-pyeongsang` (539KB) | 판자집 마당 평상 (귤 바구니 포함) · 복덕방 마당 평상 | .9 | 면 7000 (`01a22f8c-fa8c-71b2-9898-f54d35e69361`) |
| `realty-baduk` (740KB) | 복덕방 마당 평상 위 바둑판 · 바둑통 | .42 | 면 8000 (`01a22fb8-a6dd-754b-ad50-3aa7e81d91db`) |
| `realty-safe` (570KB) | 복덕방 안 왼쪽 뒤 구석 초록 무쇠 금고 | .95 | 면 8000 (`01a22fbf-87da-7dd7-86bc-bb42b7f02185`) |
| `realty-chair` (873KB) | 복덕방 손님 자리 등나무 의자 ×2 | .95 | 면 8000 (`01a22fc5-c160-7954-9799-50759c890f5a`) |
| `realty-clock` (619KB) | 복덕방 뒤벽 벽시계 (앞이 +x라 rotY −90°) | .95 | 면 8000 (`01a22fc8-d8e8-720b-b436-53a2ef288dc1`) |
| `realty-diorama` (894KB) | 복덕방 진열장 맨 위 기와집 모형 | .32 | 면 10000 (`01a22fcb-a5cd-7736-9f73-f635b928ff25`) |
| `realty-phone` (660KB) | 복덕방 사장님 책상 위 까만 다이얼 전화 | .16 | 면 6000 (`01a22fcc-ce36-7a35-beb6-7228eac60dac`) |
| `mart-cart` (1224KB) | 마트 앞 카트 보관대 쇼핑카트 ×3 | 1.0 | 면 8000 (`01a23151-1a93-7b8d-bfef-9e2d0a50fca5`) |
| `mart-register` (736KB) | 마트 계산대 금전등록기 (rotY 2.5로 비스듬히) | .42 | 면 7000 (`01a23158-7931-71c5-9374-1fe03dd82e19`) |
| `mart-freezer` (671KB) | 마트 앞 아이스크림 냉동고 | .95 | 면 8000 (`01a2315b-446a-7d83-a530-52ff05818fd9`) |
| `mart-seedrack` (1163KB) | 마트 안 씨앗 회전 진열대 | 1.7 | 면 10000 (`01a2315c-6a90-72e7-87fa-23997f878e80`) |
| `mart-basket` (748KB) | 마트 안 장바구니 더미 · 토끼 손님 바구니 | .55 · .32 | 면 7000 (`01a2315e-bece-7510-804d-113ad2b7c1d9`) |
| `mart-crates` (903KB) | 마트 앞 채소 매대 · 안 채소 코너 상자 묶음 | .55 · .5 | 면 10000 (`01a23161-1fe9-7ed4-86af-3d0a89d57b59`) |
| `mart-sacks` (913KB) | 마트 앞 쌀 · 비료 포대 팔레트 | .95 | 면 8000 (`01a23165-0ede-7793-a4ce-7b4ec858ddaf`) |
| `mart-scooter` (709KB) | 마트 앞마당 배달 스쿠터 | 1.15 | 면 8000 (`01a23166-222e-70db-96b1-7a05a108aacc`) |

- 코드 모델 바꾸기: `placeModel(그룹, 이름, { hide: [...그룹.children] })` — 모델이 오면 코드 조각을 숨기고, 못 오면 그대로 보여요. 숨긴 조각은 눌러서 고르기(건물 카드)에 그대로 쓰여요.
- 프롬프트 끝에 늘 "cute low-poly game prop, soft pastel colors, simple rounded shapes, Korean countryside, no text, no logo", 빼기 프롬프트 "text, letters, logo, brand, realistic photo, clutter"를 붙였어요. 참고 비용은 모델 하나에 약 25크레딧(HD 15 + 2K 질감 10).
- Tripo .glb는 `EXT_meshopt_compression`이라 `GLTFLoader`에 `MeshoptDecoder`를 붙여 뒀어요(`00_core.js` · `84_build_kit.js`). `--local` 빌드는 `libs/meshopt_decoder.module.js`도 복사해요.
- 받기: `tripo_get_model_asset`의 `model_url`(서명 주소)을 그대로 받아요. 이 컴퓨터 Git Bash의 curl은 HTTP/2를 못 써서 node `fetch`로 받았어요.
- 사용 조건(게임에 넣어 공개 · 상업적 이용)은 사용자 요금제 조건을 확인해 달라고 말씀드렸어요. 답은 아직이에요.
