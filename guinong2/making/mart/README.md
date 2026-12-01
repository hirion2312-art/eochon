# 제작 과정 자료 · 건물 ⑤ 섬마을마트 (Tripo 협찬 릴스용)

> 귀농생활2는 Tripo 협찬으로 만들어요. 이 폴더는 릴스(짧은 영상)에 쓸 제작 과정 자료예요.
> 흐름: **① 코드로 가게를 짓고 빈자리는 상자로 표시(before)** → **② Tripo에 글로 소품을 주문** → **③ Tripo가 만든 3D 모델(미리보기)** → **④ 게임에 넣고 같은 카메라로 다시 찍기(after)**

## 파일

| 파일 | 내용 |
|---|---|
| `before/m-before-*.png` | Tripo 모델을 넣기 **전**: 소품 자리가 단순한 상자 · 공 모양이에요 |
| `after/m-after-*.png` | Tripo 모델을 넣은 **후**: 같은 카메라 · 같은 시각(오전 11시, 밤은 저녁 8시 반) |
| `tripo-<이름>.webp` | Tripo가 만든 모델 미리보기(Tripo Studio 렌더) |

같은 이름끼리 짝이에요. 예: `before/m-before-freezer.png` ↔ `after/m-after-freezer.png` ↔ `tripo-mart-freezer.webp`

## Tripo로 만든 소품

설정(모두 같음): Tripo Studio · **Text to 3D** · HD 모델 v3.1 · 2K 질감 · 면 수 제한 6,000~10,000.
프롬프트 끝에는 늘 같은 꼬리말을 붙여 섬 분위기를 맞춰요: `cute low-poly game prop, soft pastel colors, simple rounded shapes, Korean countryside, no text, no logo`
빼기(negative) 프롬프트: `text, letters, logo, brand, realistic photo, clutter`

| 소품 | 게임 속 자리 | 프롬프트(앞부분) | 걸린 시간 | 모델 ID |
|---|---|---|---|---|
| `mart-cart` 쇼핑카트 | 가게 앞 카트 보관대 ×3 | small metal shopping cart with a red plastic handle and four little wheels, wire basket | 약 1분 30초 | `01a23151-1a93-7b8d-bfef-9e2d0a50fca5` |
| `mart-register` 금전등록기 | 계산대 위 | vintage cream colored cash register with big round buttons, a small cash drawer and a little receipt printer on top | 약 1분 40초 | `01a23158-7931-71c5-9374-1fe03dd82e19` |
| `mart-freezer` 아이스크림 냉동고 | 가게 앞 오른쪽 | white chest freezer for ice cream with a sliding glass lid on top, colorful ice cream bars visible inside, short legs | 약 1분 30초 | `01a2315b-446a-7d83-a530-52ff05818fd9` |
| `mart-seedrack` 씨앗 회전 진열대 | 가게 안 씨앗 코너 | rotating wire display rack full of colorful seed packets with pictures of vegetables and flowers, round base, tall pole | 약 1분 | `01a2315c-6a90-72e7-87fa-23997f878e80` |
| `mart-basket` 장바구니 더미 | 가게 안 입구 옆 · 토끼 손님 발밑 | stack of red plastic shopping baskets with handles, three baskets nested on top of each other | 약 2분 10초 | `01a2315e-bece-7510-804d-113ad2b7c1d9` |
| `mart-crates` 채소 · 과일 상자 | 가게 앞 매대 · 안 채소 코너 | set of four wooden market crates filled with fresh vegetables and fruit: green cabbages, white radishes, red apples and orange tangerines, arranged in a row | 약 1분 10초 | `01a23161-1fe9-7ed4-86af-3d0a89d57b59` |
| `mart-sacks` 쌀 · 비료 포대 | 가게 앞 왼쪽 팔레트 | wooden pallet stacked with plump cloth sacks of rice and paper bags of fertilizer, a few sacks tied with string | 약 2분 10초 | `01a23165-0ede-7793-a4ce-7b4ec858ddaf` |
| `mart-scooter` 배달 스쿠터 | 앞마당 동쪽 · 비닐하우스 앞 | small mint green delivery scooter with a white delivery box on the back rack, round headlight, little side mirrors | 약 1분 | `01a23166-222e-70db-96b1-7a05a108aacc` |

## 릴스용 카드 (`reel/`)

- `reel/cover.png` — 표지: 「글 한 줄로 마트 소품 8개」, Tripo 모델 8개 모음 (1080×1920 세로)
- `reel/card-<이름>.png` — 소품마다 한 장: Tripo에 쓴 프롬프트 → Tripo가 만든 모델 → 게임에 넣기 전 · 후

추천 흐름(15~30초): 표지 → 카드 2~3장(카트 · 스쿠터 · 씨앗 진열대가 눈에 잘 띄어요) → `before/m-before-q.png` ↔ `after/m-after-q.png` 전체 모습 → `after/m-after-night.png` 밤 간판.
게임 화면을 직접 녹화하려면 서버판(https://guinong.140-238-11-169.sslip.io)에서 「걸어 다니기」로 들섬 마트까지 걸어가면 돼요. 서버판에는 모델이 모두 들어 있어요.

## 다시 만들기

```
node tools/check/mart.js making/mart/after          # TAG=after · 같은 카메라로 다시 찍기 (로컬 서버 8790)
node tools/check/reel_cards.js making/mart           # 카드 다시 만들기 (README 표 · shots.json을 읽어요)
```
「전」 사진은 `dist/models/`에서 `mart-*.glb`를 잠시 빼고 `TAG=before`로 찍어요.
