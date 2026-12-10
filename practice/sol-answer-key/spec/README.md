# 그림 에셋 스펙 (`spec/*.assets.json`) — 영상 크롭 · 중립 대체 · SVG

woori-answer-key 의 에셋 방식(정지 구간 채널별 중앙값 → 크롭 → EDSR → 역투영)을 sol 용으로 옮겼다 (코드 공유 없이 복사해서 고침).

```
spec/<group>.assets.json ──(tools/sol_crop.py)──▶ frontend/public/sol/<group>/<name>.png      frame px 1:1
                         │                         frontend/public/sol/<group>/<name>.hq.png   CSS × 4 기기 px
                         └─(tools/gen-from-spec.cjs)▶ frontend/src/SolArt.ts                 키 '<group>.<name>' → { src, hq, css, mask, kind }
tools/sol_video.py  = 영상 유틸 (pts·프레임 번호·정지 구간 찾기·중앙값 기준 프레임·상자 단위 변환)

spec/product-<tab>.states.json ──(tools/sol_tab_shots.cjs, Playwright)──▶ <out>/<state>.png  360x800 @2x 스크린샷
                               └─(tools/sol_tab_cmp.py)──▶ <out>/<state>.json · _side/_blend/_heat.png · summary.json  영상 기준 프레임 대조 (8절)
```

## 1. 단위

| | 크기 | 쓰는 곳 |
|---|---|---|
| **frame px** | 영상 576 x 1280 (화면 절대, 상태바 포함, 맨 위 = 0) | `frameBox`, 영상·기준 프레임, `holds --box` |
| **CSS px** | 논리 화면 360 x 800 | `cssBox`, 앱 코드, `SolArt.ts` 의 `css` |

- **CSS = frame / 1.6, frame = CSS × 1.6** — 가로·세로 같은 배율, 원점 같음 (상태바까지 포함한 화면 맨 위가 0).
- 화소 i 는 `[i, i+1)` 를 덮는다(가장자리 좌표). 소수 상자는 그대로 정밀 리샘플된다.
- 예: CSS `[225, 154.6, 44, 44]` = frame `[360, 247.36, 70.4, 70.4]`. 변환기: `python -I tools/sol_video.py box --css 225,154.6,44,44` (반대는 `--frame`).
- 비교 스크린샷(360x800 @ DSF 2 = 720x1600)에서는 1 CSS px = 2 기기 px, `overlay_diff.py --exclude-css` 는 CSS px.

## 2. 스펙 형식

파일 = `spec/<group>.assets.json`, 최상위는 객체. `group` = 파일 이름 (kebab-case, 보통 탭 키: `discover deposit savings card loan forex invest pension insurance`).

```json
{
  "group": "deposit",
  "video": "full_video.mp4",
  "assets": [
    {
      "name": "tile-biz",
      "kind": "crop",
      "cssBox": [232.16, 161.6, 30, 30],
      "ref": { "i0": 1458, "i1": 1463 },
      "usedIn": ["SolProductDeposit.tsx 점프 타일 '사업자' 아이콘 칸 30x30"],
      "notes": "가게 차양 그림(일반 개념 아이콘). 정지 #1458–#1463 (81.987–82.771초, 프레임별 중앙값 대비 최대차 3–5). 잉크 bbox(타일 채움 (16,15,18) 과 채널 최대차 > 30) x 376–415 · y 264–301 frame px → 중심 CSS (247.19, 176.56) = TileGrid 타일 중심 (247.16, 176.6) 과 0.04 차 → 타일 안 30x30 칸을 타일 중심에."
    },
    {
      "name": "cta-kids",
      "kind": "neutral",
      "category": "character",
      "mask": true,
      "cssBox": [38.62, 593.94, 44, 44],
      "file": "sol/deposit/cta-kids.svg",
      "usedIn": ["SolProductDeposit.tsx CTA '우리아이 통장 만들기' 아이콘 칸 44x44"],
      "notes": "파란 통장 + 아이 얼굴 캐릭터 → 캐릭터라 중립 대체(같은 자리·크기, 주요 색 파랑·살구, 색 면적 비는 기준 그림에서 재서 적는다). 근거 #1458–#1463 중앙값: 잉크 bbox(카드 바탕 (26,31,51) 과 차 > 30) x 62–132 · y 958–1013 frame px → 중심 CSS (60.62, 615.94) 에 44x44."
    }
  ]
}
```
(값은 이 PC 의 기준 그림에서 잰 것이지만 형식 예시다 — 탭 담당이 자기 슬롯에 맞춰 다시 재고 근거와 함께 적는다. 위 상자는 82초 맨 위 상태 화면 좌표.)

### 필드

| 필드 | 필수 | 뜻 |
|---|---|---|
| `name` | 예 | kebab-case. 키 = `<group>.<name>` |
| `kind` | 예 | `'crop'` 영상에서 자름 · `'neutral'` 손으로 만든 중립 대체 · `'svg'` 손으로 그린 SVG |
| `frameBox` 또는 `cssBox` | 하나만 | 그림이 화면에 놓일 상자 `[x, y, w, h]` (또는 `{x,y,w,h}`). frameBox = frame px, cssBox = CSS px. 소수 허용 |
| `ref` | crop 은 예 | 정지 구간. `{ "i0": 1458, "i1": 1463 }`(프레임 번호, 둘 다 포함 — 권장) · `{ "t0": 82.0, "t1": 82.7 }`(그 시각에 보이던 프레임) · 둘 이상이면 목록 `[{…}, {…}]` (쓴 프레임 전부의 중앙값 — 같은 자리여야 함) |
| `notes` | 예 | **근거**: 프레임 초/번호, 측정값(가장자리·잉크 bbox·중심), 분류 이유 (10자 이상) |
| `usedIn` | 권장 | 문자열 배열: 쓰는 컴포넌트·자리 |
| `mask` | neutral 은 `true` 필수, crop 은 금지 | true = 비교에서 빼는 칸 → SolArt `SOL_ART_MASKS` · `data-sol-art-mask` |
| `category` | neutral 은 예 | `logo` \| `card` \| `promo` \| `character` \| `brand-other` |
| `file` | 아니오 | 기본 `sol/<group>/<name>.png` (svg 는 `.svg`). neutral 은 `.svg` 또는 `.png` |
| `hq` | 아니오 | crop: 기본 true(`<name>.hq.png` 생성), `false` 면 안 만듦. neutral: 손으로 만든 고해상 판 경로(선택) |
| `matte` | 아니오 (crop) | `"#0a0f1c"` 처럼 균일 바탕색 — 그 색 기준 최소-α color-to-alpha (같은 아이콘을 다른 바탕에 놓을 때만. 바탕이 그라데이션이면 쓰지 않는다) |
| `margin` · `maxFrames` · `bp` | 아니오 (crop) | 초해상 입력 여백 frame px(기본 8) · 구간 표본 최대 장 수(기본 90, 균등) · 역투영 횟수(기본 6) |

최상위 `"selftest": true` 인 스펙(`selftest.assets.json`)은 도구 시험용 — 기본 명령은 건너뛴다(`--selftest` 또는 `--group selftest` 일 때만).

## 3. 크롭 규칙

1. **무엇을 자르나 (분류)**
   - crop: 일반 아이콘·일반 UI 그림 — 은행 건물, 돼지저금통, 우산, 집, 자동차, 차트, 달력, 방패, 돋보기, 꺾쇠, 체크, 코인(₩ 등 일반 통화), 지갑, 장바구니, ⌄ 버튼 등 개념 아이콘과 그 타일.
   - neutral (`mask: true`, `category`): 로고(은행·계열사·제3자 브랜드 마크/워드마크) → `logo`/`brand-other`, 카드 앞면 → `card`, 배너·프로모 그림 → `promo`, 캐릭터·마스코트(사람·동물 얼굴이 있는 그림 포함) → `character`.
     같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 독창 대체 그림. 영상 그림을 따라 그리지 않는다.
   - **애매하면 neutral** 로 두고 notes 에 이유를 적는다 (예: 코인 안 'S' 처럼 브랜드 표식일 수 있는 글자 → `brand-other`).
2. **개인정보 글자 금지**: 상자 안에 이름·계좌번호·개인 거래 금액 같은 글자가 들어가면 안 된다 — 그림 영역만. `handoff/sol-handoff/private/` 는 열지 않는다.
3. **정지 구간 고르기** (`sol_video.py holds`):
   - 그 상자가 움직이지 않는 구간. **빠른 스크롤·전환 직후 0.3–0.4초**(코덱이 화질을 끌어올리는 프레임)는 뺀다 — 이건 도구가 아니라 구간을 고르는 사람 책임. `holds` 가 큰 변화 뒤 구간에 `권장 t0 = 시작 + 0.35` 를 보여 준다.
   - `ref` 는 `holds` 가 준 `#i0–#i1` 을 그대로 `{ "i0", "i1" }` 로 적는 것을 권장(초로 적으면 VFR 이라 경계 프레임이 한 장 어긋나기 쉽다 — `t1` 에 다음 구간 시작 시각 `tEnd` 를 넣으면 다음 그림이 섞인다).
   - 프레임 3장 미만이면 경고. 같은 화면이 두 번 멈췄으면 `ref` 목록으로 합친다(예: sticky 줄은 여러 정지 구간에서 같은 자리).
   - sol_crop 은 상자(+2px) 안에서 구간 프레임이 중앙값과 24 넘게 다른 화소가 0.3% 넘으면 경고한다 → 구간을 다시 고른다.
4. **상자 = 화면에 놓일 상자 그대로**: 그림이 들어갈 컴포넌트 슬롯 상자를 자른다 (예: TileGrid 타일 안 아이콘 칸, Section bare 24x24 · tile 30x30 · CTA 44x44 · leading 26x26 — 슬롯 크기는 각 컴포넌트 머리 주석).
   슬롯이 CSS 로 그리는 것(타일 바탕·둥근 모서리·테두리)은 상자 밖에 둔다 — PNG 는 불투명이라 상자 안 바탕색이 구워진다(같은 바탕 위에서만 맞음).
   둥근 모서리를 가로지르는 상자는 피한다. 바탕이 다른 여러 자리에 같은 아이콘을 쓰면 자리마다 따로 자르거나 `matte`.
5. **상자 재기**: 기준 그림(`sol_video.py ref`)에서 가장자리(면적법/50% 교차)·잉크 bbox·원 중심을 재서 notes 에 남긴다. 컴포넌트 CSS 의 실측값(머리 주석)과 맞춘다.
   그림 크기(w, h)는 가능하면 정수 CSS px(슬롯 크기). 위치는 소수 그대로 둬도 된다 — `solArtImg` 가 transform 으로 정확히 놓는다(아래 5절).

## 4. 명령

```bash
# 한 번 (셸마다): 영상·ffmpeg·모델 위치
export SOL_VIDEO=C:/Users/Admin/sol-work/handoff/sol-handoff/video/full_video.mp4
export SOL_FFMPEG=C:/Users/Admin/AppData/Local/Microsoft/WinGet/Links/ffmpeg.exe
export SOL_FFPROBE=C:/Users/Admin/AppData/Local/Microsoft/WinGet/Links/ffprobe.exe
export SOL_SR_MODELS=C:/Users/Admin/sol-work/sol-assets/practice/sol-answer-key/tools/models   # 이미 받아 둠 (EDSR x4/x3, ESPCN x4, FSRCNN x4)
T=C:/Users/Admin/sol-work/sol-assets/practice/sol-answer-key      # 도구·스펙 루트 (통합 뒤에는 레포의 practice/sol-answer-key)

# 1) 정지 구간 찾기 (상자를 주면 그 상자만 봄)
python -I $T/tools/sol_video.py holds --t0 81.5 --t1 95 [--css-box 225,154.6,44,44 | --box x,y,w,h]
python -I $T/tools/sol_video.py at --t 82.5                         # 그 시각에 보이던 프레임 번호
# 2) 기준 그림(중앙값)을 만들어 보고 상자 재기 — 개인 작업 폴더에
python -I $T/tools/sol_video.py ref --i0 '#1458' --i1 '#1463' --out C:/Users/Admin/sol-work/scratch/<내폴더>/ref_top.png   # + .json 메타, .dev.png 안정성 지도(R=최대차, G=24 넘은 프레임 수)
python -I $T/tools/sol_video.py box --css 225,154.6,44,44           # 단위 변환
# 3) spec/<group>.assets.json 작성 후 크롭 → 내 작업 복사본으로 출력
python -I $T/tools/sol_crop.py --group deposit --frontend C:/Users/Admin/sol-work/wt/<내복사본>            # [--only tile-biz] (여러 번 가능)
# 4) SolArt.ts 생성 (내 그룹만 넣으려면 --group)
node $T/tools/gen-from-spec.cjs --group deposit --frontend C:/Users/Admin/sol-work/wt/<내복사본>
# 5) 검사 (둘 다 0 이어야 함)
python -I $T/tools/sol_crop.py --group deposit --frontend C:/Users/Admin/sol-work/wt/<내복사본> --check   # 영상 없이: 크기·tEXt 입력 해시 = 지금 스펙
node $T/tools/gen-from-spec.cjs --group deposit --frontend C:/Users/Admin/sol-work/wt/<내복사본> --check  # 스펙 규칙·파일·크기·남는 파일·SolArt.ts 최신
```
- `--frontend` 를 빼면 `<root>/frontend` (레포 안에서 돌릴 때). `SOL_FRONTEND` 환경변수도 된다. `--root DIR` = spec/ 가 있는 다른 루트, `--spec FILE` = 스펙 파일 직접.
- 통합 때는 통합 담당이 모든 스펙으로 `node tools/gen-from-spec.cjs` (그룹 지정 없이) 를 다시 돌려 SolArt.ts 를 한 번에 만든다 — 각자 만든 SolArt.ts 를 손으로 합치지 않는다.
- sol_crop 출력 한 줄(JSON): `intervals`(쓴 프레임) · `frames` · `stability.unstablePct`(0.3 넘으면 경고) · `bpResidual`(역투영 뒤 면적 축소 vs 크롭, 0.0x–0.2) · `hqVs1x`(hq 를 1:1 로 줄인 것 vs 1:1, 가는 흰 선 아이콘은 2–3.4, 나머지 0.5–1).
- 기준 중앙값 캐시: `tools/ref/cache/` (영상 이름·크기·시각 + 구간 + maxFrames 키, 원자적으로 씀 — 여러 사람이 같이 써도 됨).

### 출력 파일
- `public/sol/<group>/<name>.png` — frame px 1:1, 크기 `(round(frame w), round(frame h))`. 정수 상자면 화소 그대로, 소수 상자면 Lanczos 정밀 리샘플.
- `public/sol/<group>/<name>.hq.png` — 크기 `(ceil(css w × 4), ceil(css h × 4))` 기기 px (DPR 2·3 에서 선명).
  방식: 중앙값 크롭(+여백 8 frame px) → **EDSR x4** (cv2.dnn_superres, 큰 그림은 96px 타일 + 12px 겹침) → **역투영 6회**(4x4 면적 평균이 원래 크롭과 같아지도록 오차를 bicubic 으로 되돌려 더함) → 상자를 hq 격자로 Lanczos 재표본(소수 상자 정확히).
- 두 PNG 의 tEXt `sol-crop` = 만든 입력(키·구간·상자·업스케일러·입력 해시·역투영 잔차). `--check` 가 영상 없이 스펙과 대조한다.

### 업스케일러와 모델
`--upscaler auto`(기본: edsr4 > edsr3 > espcn4 > fsrcnn4 > lanczos) · 지정도 가능. **opencv-contrib-python(-headless) 4.x 필요** — 5.x(5.1.0 확인)는 TF `.pb` 를 ONNX 로 읽으려다 실패한다:
`pip install "opencv-contrib-python-headless<5"` (지금 PC: 4.14.0). 모델은 `tools/models/` (git 무시, `SOL_SR_MODELS` 로 바꿈), `python -I tools/sol_crop.py --fetch-models` 가 받고 sha256 을 확인한다:

| 이름 | 파일 | 출처 | sha256 |
|---|---|---|---|
| edsr4 | EDSR_x4.pb | https://github.com/Saafke/EDSR_Tensorflow/raw/master/models/EDSR_x4.pb | dd35ce3c…04347f |
| edsr3 | EDSR_x3.pb | https://github.com/Saafke/EDSR_Tensorflow/raw/master/models/EDSR_x3.pb | 3baa3740…068e9a |
| espcn4 | ESPCN_x4.pb | https://github.com/fannymonori/TF-ESPCN/raw/master/export/ESPCN_x4.pb | e403f063…fef47 |
| fsrcnn4 | FSRCNN_x4.pb | https://github.com/Saafke/FSRCNN_Tensorflow/raw/master/models/FSRCNN_x4.pb | 5c68d18d…a21bf |

(전체 해시는 `tools/sol_crop.py` 의 `MODELS`.) 모델·cv2 가 없으면 **Lanczos + 약한 언샤프(σ1.2, 0.35)** 로 대체하고 경고하며 PNG tEXt `upscaler: "lanczos"` 로 남긴다 (`--check` 경고).

## 5. 앱에서 쓰기 (`src/SolArt.ts`, 자동 생성 — 손으로 고치지 않는다)

```ts
import { artSrc, solArtImg, solArt, SOL_ART_MASKS } from './SolArt.ts'
<img src={artSrc('deposit.tile-biz')} alt="" />                        // 슬롯이 크기를 정할 때 (hq 우선 URL)
<img {...solArtImg('deposit.tile-biz')} />                             // 흐름 배치: width/height = css 크기 (소수 크기는 scale)
<img {...solArtImg('deposit.tile-biz', { origin: { x: parentX, y: parentY } })} />  // 부모(position:relative)의 화면 절대 CSS 좌표를 주면 css 상자 자리에 absolute
solArt('deposit.tile-biz').css   // { x, y, w, h } 기준 프레임 화면 절대 CSS 상자
```
- `artSrc(key, 'src')` = 1:1 판. 기본은 hq (없으면 src). URL 은 `import.meta.env.BASE_URL` + `sol/<group>/…`.
- `solArtImg` 는 `data-sol-art="<key>"` 를 달고, mask 칸엔 `data-sol-art-mask="true"` — 비교 하네스는 스크린샷 때 이 요소들의 상자를 마스크로 쓰면 스크롤 위치와 상관없이 정확하다. `SOL_ART_MASKS` 는 기준 프레임 자리(`exclude` = `overlay_diff.py --exclude-css` 값).
- **배치 실측 (자체 시험, Playwright 360x800 DSF 2)**: `<img>` 의 left/top/width/height 는 **정수 CSS px 로 반올림되어** 그려진다
  (y 42.69 → 43, 94.66 → 95, 42.5 → 43, x 308.25 → 308, 크기 23.75 → 24). 그대로 두면 0.36 CSS px 까지 어긋났다.
  그래서 `solArtImg` 는 기본(`exact: true`)으로 크기를 정수 CSS px 로 두고 소수 크기는 `scale()`, origin 을 주면 left/top 은 내림한 정수 + 남는 소수는 `translate()` 로 준다
  (transform 은 반올림되지 않는다 — 실측 그린 자리 오차 ≤ 0.06 기기 px). 부모 상자 자체가 소수 위치면 그 반올림은 부모 몫이다.

## 6. 자체 시험 (spec/selftest.assets.json, 2026-12-10)

입출금 탭 일반 아이콘 4개를 잘라 작업 복사본(`wt/tool-selftest`, 포트 5345)의 시험 페이지에 `solArtImg(key, { origin: {x:0,y:0} })` 로 놓고 360x800@2x 로 찍어,
같은 영역의 영상 기준 중앙값(Lanczos 로 720x1600)과 비교했다. 정렬 = 렌더 안쪽 영역에서 영상 그림을 소수 기기 px 로 옮겨 가며 제곱오차 최소(0.01 단계).

| 에셋 | 상자 (CSS) | 구간 | 정렬 오차 (CSS px) hq / src | 평균차 0–255 hq / src | >30 화소 hq |
|---|---|---|---|---|---|
| tile-biz 점프 타일 '사업자' (타일 통째, 시험용) | 225.1, 154.9, 44, 44 | #1458–#1463 | (0.01, 0.03) / (0.03, 0.025) | 1.29 / 1.32 | 0.0% |
| title-cart 타이틀 바 장바구니 | 236.1, 42.7, 24, 24 | 81.987–82.8초 | (0.015, 0.015) / (0.02, 0.025) | 3.16 / 5.34 | 0.0% |
| chip-more 칩 줄 ⌄ 버튼 | 308.25, 94.66, 36, 36 | #1522–#1526 + #1533–#1544 | (0.0, 0.02) / (0.02, 0.025) | 0.79 / 0.83 | 0.0% |
| item-cash 항목 아이콘(정수 frame 상자) | 20, 216.25, 23.75, 23.75 | #1522–#1526 | (0.025, −0.01) / (0.025, 0.02) | 1.66 / 1.85 | 0.0% |

- 같은 정지 화면의 두 구간 중앙값끼리 차(코덱 잡음 기준선): 0.24–0.67. 남는 차이는 차이 지도에서 1 기기 px 두께의 가장자리 윤곽뿐(양쪽 대칭 — 밀림 아님):
  hq 는 초해상이라 영상(1.6x 를 2x 로 늘린 것)보다 가장자리가 선명하다. 가는 흰 선 아이콘(장바구니)이 가장 크다. hq 가 1:1 판보다 영상에 더 가깝다.
- transform 보정 없이(소수 좌표 그대로) 놓으면 정렬 오차 최대 (−0.25, +0.355) CSS px, 장바구니 평균차 13.3 — 5절의 반올림 때문.
- 크롭 PNG 자체(브라우저 없이)는 상자와 ±0.12 frame px 안 (1:1 판은 0).
- 근거 그림: `C:/Users/Admin/sol-work/scratch/tool-selftest/` (evidence_hq_exact_*.png = 렌더|영상|차이 지도|반반 섞기, od/, analyze_*.json, run1_offgrid/).
- `python -I tools/sol_video.py selftest`: 프레임 읽기가 '입력 뒤 seek'(느리지만 정확) 결과와 화소까지 같음(3곳), frame_at 규칙, 중앙값 반올림, 단위 왕복.

## 7. .gitignore

`tools/.gitignore` 내용 (그 폴더 기준 경로):
```
ref/            # 영상(tools/ref/video/full_video.mp4 기본 자리)·중앙값 캐시(tools/ref/cache/)
models/         # 초해상 모델 (.pb, 출처는 4절)
__pycache__/
```
레포 루트 .gitignore 로 옮긴다면 `practice/sol-answer-key/tools/ref/` 처럼 앱 루트 접두를 붙인다.
`frontend/public/sol/` 의 PNG 는 커밋한다 (앱이 쓰는 산출물). 시험 그룹 `public/sol/selftest/` 는 만들지 않거나 지운다.
`sol_tab_shots.cjs --out` 폴더(스크린샷·대조 그림)는 레포 밖(개인 작업 폴더)에 둔다.

## 8. 화면 상태 대조 (`spec/product-<tab>.states.json` → `tools/sol_tab_shots.cjs`)

탭을 영상의 한 화면 상태(스크롤 위치·펼침·칩·캐러셀 장 …)로 만들어 360x800 @ DSF 2 로 찍고, 같은 시각의 영상 기준 프레임과 겹쳐 본다.

```bash
npx vite --port <포트> --strictPort        # 작업 복사본 frontend 에서 (백그라운드)
export SOL_VIDEO=… SOL_FFMPEG=… SOL_FFPROBE=…   # 4절과 같다 ('t' 기준이 프레임 폴더에 없을 때·캐시 없는 구간에만 영상을 읽는다)
export SOL_FRAMES=C:/Users/Admin/sol-work/frames/mm10   # 선택: 't' 기준 프레임 폴더 (t_XXX.X.png, 0.1초 격자)
BASE=http://localhost:<포트> NODE_PATH="$(npm root -g)" node tools/sol_tab_shots.cjs --spec spec/product-deposit.states.json --out <폴더>
#   --only <상태>(여러 번) · --no-compare(찍기만) · --frames-dir <폴더> · --python <명령>(기본 python)
python -I tools/sol_tab_cmp.py --shot s.png --ref '{"i0":1674,"i1":1749}' --out <폴더> --mask 0,0,360,24 --region bar:0,24,360,80   # 스크린샷 하나만
```
Playwright 는 브라우저 하나를 띄워 상태마다 새 페이지(360x800, DSF 2)로 찍고 끝나면 닫는다. 콘솔 에러·상태 실패가 있으면 종료 코드 1.

### 형식

```jsonc
{
  "tab": "deposit",
  "route": "/product/deposit",       // 상태 route 기본값 (BASE 뒤에 붙는다)
  "thresh": 30,                      // 선택: '임계 초과 %' 의 채널 최대차 기준 (기본 30)
  "maxShift": 2,                     // 선택: 정렬 탐색 범위 ±CSS px (기본 2)
  "states": [
    {
      "name": "top",                 // kebab-case, 파일 이름이 된다
      "notes": "82.3초 입출금 맨 위 정지 화면 — 칩 '입출금' 활성",   // 필수: 영상 초·화면 상태 근거 (10자 이상)
      "ref": { "i0": 1458, "i1": 1463 },   // 필수 — 아래 '기준 프레임'
      "route": "/product/deposit",   // 선택 (최상위 route 대신)
      "scrollTop": 0,                // 선택: 먼저 .sol-tab-layout__body 를 이 값으로
      "clock": false,                // 선택: true 면 Playwright 가짜 시계 설치(자동 넘김 등 타이머를 tick 으로만 진행 — CSS 전환은 실시간)
      "loadWait": 300,               // 선택: 첫 로드(글꼴 준비) 뒤 대기 ms
      "actions": [ … ],              // 선택: 차례대로 (아래)
      "settle": 400,                 // 선택: 동작 뒤 찍기 전 대기 ms
      "statusBar": true,             // 선택: false 면 상태바(0–24) 마스크를 끈다
      "mask": [[0, 700, 360, 800]],  // 선택: 비교에서 뺄 상자들, 화면 CSS [x0, y0, x1, y1]
      "maskSelectors": [".sol-tab-bar"],   // 선택: 이 선택자 요소들의 찍을 때 화면 상자도 뺀다
      "artMasks": false,             // 선택: true 면 SolArt.ts 의 SOL_ART_MASKS(기준 프레임 자리)도 뺀다 — 스크롤이 기준과 같을 때만
      "regions": { "chips": [0, 78.5, 360, 146.5] }   // 선택: 이름 붙인 영역마다 지표를 따로 ('screen' = 화면 전체는 늘 있다)
    }
  ]
}
```

**동작** (객체 하나에 동작 키 하나, `nth` = 선택자에 맞은 n 번째 · 기본 0):

| 동작 | 뜻 |
|---|---|
| `{ "click": "<선택자>", "nth"? }` | 요소 클릭 (force — 겹친 요소 무시) |
| `{ "clickText": "더보기", "nth"? }` | 글자가 정확히 같은 요소 클릭 |
| `{ "scrollTop": 812 }` · `{ "scrollBy": 120 }` | 스크롤 컨테이너(.sol-tab-layout__body) 절대/상대 |
| `{ "align": "<선택자>", "y": 300.5, "at"?: "top"\|"center"\|"bottom", "nth"? }` | 그 요소 윗변(가운데·아랫변)이 화면 CSS y 에 오도록 정수 scrollTop 으로 굴림 (남는 차 ≤0.5 — 로그에 실제 자리) |
| `{ "wait": 500 }` | ms 대기 |
| `{ "tick": 3000 }` | 가짜 시계 진행 (`clock: true` 상태에서만) |
| `{ "swipe": "<선택자>", "dx"?: -150, "nth"? }` | 마우스 끌기(포인터 이벤트) — 기본 왼쪽 150 |
| `{ "carousel": 3, "selector"? }` | 캐러셀 n 번째 장으로: 왼쪽 끌기 n−1 번, 넘김마다 0.9초 (화살표는 비활성이라 안 누른다) |
| `{ "waitFor": "<선택자>", "state"?, "timeout"? }` | 요소가 나타날 때까지 |
| `{ "eval": "<JS 식>" }` | 측정용 임시 — 쓰면 notes 에 이유를 적는다. 결과는 로그에 |

**기준 프레임** (`ref`):

| 형식 | 쓰는 그림 |
|---|---|
| `{ "i0": 1458, "i1": 1463 }` · `{ "t0": 82.3, "t1": 82.6 }` | 정지 구간 → `sol_video.ref_cached` 채널별 중앙값 (tools/ref/cache 캐시) — **정지 화면은 이것** |
| `[{ "i0": …, "i1": … }, …]` | 같은 화면이 여러 번 멈췄을 때 — 쓴 프레임 전부의 중앙값 (캐시 없음) |
| `{ "t": 99.0 }` | 움직이는 화면의 한 시각 → 프레임 폴더(`--frames-dir`/`SOL_FRAMES`)의 `t_099.0.png`, 없으면 영상에서 `frame_at(t)` 한 장 |
| `{ "i": 1458 }` · `{ "png": "C:/…/x.png" }` | 프레임 번호 한 장 · 그림 파일 그대로 (576x1280 또는 720x1600) |

**마스크** (비교에서 빼는 화소): 상태바 0–24 · 화면 안 `[data-sol-art-mask]` 요소 상자(neutral 그림 — 스크롤 자리 그대로라 정확) ·
`mask` · `maskSelectors` · (`artMasks: true` 면) `SOL_ART_MASKS`. heat 그림에 회청 줄무늬로 보인다.

### 출력과 지표 (`<out>/`)

- `<state>.png` 스크린샷 · `<state>_ref.png` 기준 그림(원래 크기) · `<state>_side.png` 앱 | 영상 · `<state>_blend.png` 반반 ·
  `<state>_heat.png` |차| x4 (마스크 줄무늬, regions 노란 테) · `<state>.json` · `job.json`(찍은 결과: DOM scrollTop·scrollHeight·마스크·동작 로그·콘솔 에러) · `summary.json`.
- 지표(영역마다, 마스크 밖 화소만, 기준은 Lanczos 로 720x1600):
  `meanAbs` 채널 평균 절대차 0–255 · `pctOver` 채널 최대차 > thresh 화소 % · `shift` 정렬 오차 추정 = 기준을 옮겨 가며(정수 2x 화소 → 0.05 CSS 다듬기)
  회색 평균 절대차가 가장 작은 이동 (CSS px, +x = 앱이 영상보다 오른쪽, +y = 아래) · `meanAbsGrayAtShift` 그 이동 뒤 남는 차 ·
  `texture` / `shiftReliable` (무늬 없는 영역·범위 끝에 붙은 이동은 불확실).
- 숫자는 측정이지 판정이 아니다 — 글꼴 차(라틴·숫자)가 있는 줄은 글자 영역 meanAbs 가 크게 나온다. heat·blend 를 직접 보고,
  그림·글 위치는 작은 `regions` 를 잡아 `shift` 로 본다. 앱은 상자를 정수 CSS px 로 반올림해 그리므로(5절) 같은 상태라도
  레이아웃 소수부에 따라 ±0.5 가 생긴다 — 근거로 쓸 값은 소수부를 바꾼 여러 벌(예: 앞 여백 0 · .25 · .5 · .75)의 평균.
