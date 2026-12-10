// SolProductDepositNeutralData — 모든상품 > 입출금 탭에서 영상 그림을 쓰지 않는 칸(로고·캐릭터·브랜드 표식)의 중립 대체 그림 실측값.
//   모든 좌표는 그 칸(spec/product-deposit.assets.json 의 cssBox) 좌상단 기준 CSS px. 영상 576x1280 = CSS x 1.6.
//   값은 각 칸의 정지 구간 중앙값(scratch/crop-deposit/neutral_measure.py · plate_edges.py · junior_prof.py)에서 잰 것이고,
//   그림 모양은 영상을 따라 그리지 않은 단순 도형(원·타원·둥근 판·막대)이다 — 맞춘 것은 자리·크기·주요 색·색 면적뿐.

/** 칸 크기(정사각, CSS px) — 앱 컴포넌트 슬롯과 같다 */
export const DEPOSIT_NEUTRAL_SLOT = {
  /** SolProductTileGrid 타일 안 그림 칸 */
  tile: 30,
  /** SolProductSection look='list' leading 칸 */
  lead: 26,
  /** SolProductChipRow 칩 아이콘 칸 */
  chip: 20,
  /** SolProductSection bare 항목 아이콘 칸 */
  item: 24,
  /** SolProductSection CTA 박스 행 아이콘 칸 */
  cta: 44,
} as const

export type DepositNeutralSecSlot = 'tile' | 'lead' | 'chip'

/**
 * 증권계좌(신한) 글리프 — 캔들스틱 3개(일반 그림, 아래 CANDLE_TRIO 28 단위) + 파란 원 배지.
 * 원본 배지 안은 은행 로고 마크라 그리지 않고, 같은 흰 면적의 흰 고리(배지 반지름 0.62 바깥 · 면적으로 정한 안쪽)로 바꾼다.
 *  - candle: 28 단위 캔들 그림을 칸 안에 놓는 배율·이동. 빨간 캔들 화소(α = (R−G)/166)의 50% 가장자리 bbox 를 28 단위 bbox
 *    (x 2.05–25.42 · y 2.53–18.98)에 맞춤: 가로·세로 배율 평균.
 *  - badge: 배지 테두리를 31개 광선(−40°…200°, 캔들 쪽 위는 뺌)의 50% 교차로 잡아 최소제곱 원 맞춤(fitRms).
 *  - white: 배지 안(r−0.35) 흰 면적 = 휘도 α((Y − 배지 Y)/(255 − 배지 Y)) 합 — 크로마 반해상도 흐림에 덜 민감한 휘도로 잼.
 */
export const DEPOSIT_NEUTRAL_SEC_SHINHAN: Record<
  DepositNeutralSecSlot,
  { candle: { scale: number; x: number; y: number }; badge: { cx: number; cy: number; r: number }; whiteArea: number; evidence: string }
> = {
  tile: {
    candle: { scale: 0.9874, x: 1.568, y: 0.712 },
    badge: { cx: 23.974, cy: 22.515, r: 5.48 },
    whiteArea: 23.83,
    evidence: '#1460–#1464(82.25–82.80초) 중앙값, 칸 (97.53,161.70) 30x30: 빨간 bbox x 3.59–26.35 · y 3.21–19.68, 배지 맞춤 rms 0.27, 흰 면적 25.3%',
  },
  lead: {
    candle: { scale: 1.0096, x: -1.288, y: -1.111 },
    badge: { cx: 21.512, cy: 20.735, r: 5.566 },
    whiteArea: 23.94,
    evidence:
      '#1592–#1596(89.09–89.45초) 중앙값, 칸 (19.2,229.77) 26x26: 빨간 bbox x 0.78–24.58 · y 1.44–17.91, 배지 맞춤 rms 0.17 (배지 오른끝 27.08 · 아래끝 26.30 > 칸 26 — 원본도 칸 밖으로 나감, img 라 잘림), 흰 면적 24.6%. 칸 y 는 수정 1라운드에 230.74 → 229.77 로 정정(spec notes: 같은 제목·캔들의 lead-sec-other 와 맞춤)해 칸 기준 세로 값만 +0.97 옮김 — 영상 자리 그대로',
  },
  chip: {
    candle: { scale: 0.5787, x: 1.694, y: 1.918 },
    badge: { cx: 15.492, cy: 14.672, r: 3.342 },
    whiteArea: 8.59,
    evidence: '#1480–#1597(83.36–89.51초, 비활성 칩 118장) 중앙값, 칸 (132.12,102.66) 20x20: 빨간 bbox x 2.88–16.92 · y 3.38–12.54, 배지 맞춤 rms 0.20, 흰 면적 24.5% — 활성 칩(#1613–#1631)도 같은 그림(투명 바탕)',
  },
}

/** 캔들스틱 3개(28 단위): [x, y, w, h, rx, 색] — 예전 초안(icons-work/deposit CandleTrio)의 실측 치수 그대로(일반 차트 그림) */
export const DEPOSIT_NEUTRAL_CANDLE_TRIO: readonly (readonly [number, number, number, number, number, string])[] = [
  [4.21, 8.89, 1.4, 10.09, 0.7, '#f44e4e'],
  [2.05, 10.76, 5.85, 6.63, 0.55, '#f44e4e'],
  [12.95, 11.3, 1.36, 14.54, 0.68, '#659bfd'],
  [10.68, 13.12, 5.93, 10.88, 0.55, '#659bfd'],
  [21.75, 2.53, 1.4, 6, 0.7, '#f44e4e'],
  [19.46, 4.76, 5.96, 14.14, 0.55, '#f44e4e'],
]

/** 배지 파랑 — 타일·머리글 배지 안쪽(흰 α<0.1) 중앙값 (14,91,230)·(17,91,222) 평균 */
export const DEPOSIT_NEUTRAL_BADGE_BLUE = '#105be2'

/**
 * CTA 어린이 캐릭터 자리 — 얼굴(눈·입·귀)을 그리지 않고, 머리+귀 전체 덩어리와 같은 무게중심·면적·2차 모멘트의 타원에
 * 위쪽 머리색 / 아래쪽 피부색 두 색만(면적비 = 머리 화소 비율).
 * 머리 덩어리 = 색 분류(머리·피부·볼·눈·입) 최대 연결 성분 → 닫힘 3회 + 구멍 메움 (dbg_head_*.png 로 확인).
 */
export const DEPOSIT_NEUTRAL_CTA_HEAD = {
  kids: {
    cx: 31.702,
    cy: 30.744,
    rx: 10.984,
    ry: 9.304,
    hairFrac: 0.324,
    hair: '#4d3d37',
    skin: '#f8c49d',
    evidence: '#1460–#1464(82.25–82.80초) 중앙값, 칸 (38.3,593.09) 44x44: 덩어리 면적 318.75 · bbox x 19.20–42.33 · y 20.66–40.66, 머리색 (77,61,55) · 피부색 (248,196,157)',
  },
  kidStock: {
    cx: 29.5,
    cy: 30.331,
    rx: 10.934,
    ry: 9.433,
    hairFrac: 0.342,
    hair: '#4e3d37',
    skin: '#f7c29d',
    evidence: '#1592–#1596(89.09–89.45초) 중앙값, 칸 (38.3,300.67) 44x44: 덩어리 면적 320.70 · bbox x 17.95–41.70 · y 20.58–40.58, 머리색 (78,61,55) · 피부색 (247,194,157)',
  },
} as const

/**
 * CTA 그림의 나머지(통장·캔들)는 예전 초안(48 단위) 도형을 이 칸으로 옮겨 쓴다: 초안 상자 좌상단 → 칸 좌상단 이동량.
 * 초안 상자 = (36.90, 589.62)@82.1–82.7초 · (37.02, 297.10)@89.2–89.4초, 칸 = (38.3, 593.09) · (38.3, 300.67) — 같은 정지 화면.
 */
export const DEPOSIT_NEUTRAL_CTA_ART_SHIFT = {
  kids: { x: -1.4, y: -3.47 },
  kidStock: { x: -1.28, y: -3.57 },
} as const

/**
 * 띠 있는 파란 판(주거래 통장 · FNA 카드) — 판 가장자리는 면적법(가운데 줄·열 색차 α, 완전 안쪽 경계 − Σ부분 덮임).
 * 띠 높이·색은 예전 초안 실측(위 진한 띠 · 아래 진한 띠).
 */
export const DEPOSIT_NEUTRAL_PLATE = {
  mainBank: {
    x: 2.057,
    y: 4.38,
    w: 19.762,
    h: 15.289,
    r: 0.8,
    top: 2.77,
    bottom: 1.65,
    fill: '#659bfd',
    topFill: '#2069ff',
    bottomFill: '#2f6be5',
    evidence: '#1503–#1505(84.44–84.67초) 중앙값, 칸 (20,362.64): 판 x 2.06–21.82 · y 4.38–19.67',
  },
  fna: {
    x: 2.46,
    y: 4.521,
    w: 18.771,
    h: 14.679,
    r: 0.8,
    top: 2.59,
    bottom: 1.27,
    fill: '#659bfd',
    topFill: '#2368f5',
    bottomFill: '#427bed',
    evidence: '#1594–#1596(89.24–89.45초) 중앙값, 칸 (20,530.44): 판 x 2.46–21.23 · y 4.52–19.20',
  },
} as const

/**
 * 주거래 통장 판 위 흰 글자('S' — 은행 머리글자일 수 있어 그리지 않음) 자리: 같은 흰 면적의 가로 알약.
 * 흰 α = (Y−150)/105 (판 휘도 150), 면적 13.68, 무게중심 (11.98, 12.65), 글자 잉크 높이 9.18–16.14 = 6.96 → 알약 폭.
 */
export const DEPOSIT_NEUTRAL_MAIN_BANK_MARK = { cx: 11.979, cy: 12.65, width: 6.96, area: 13.68, fill: '#ffffff' } as const

/**
 * FNA 카드 가운데 흰 동전(원본 동전 안은 은행 로고) — 동전은 같은 자리·크기의 흰 원, 로고는 같은 면적·무게중심의 파란 점.
 * 동전 = 휘도 α (판 150 → 동전 231) 50% bbox x 7.95–15.68 · y 8.86–16.51, 로고 면적 = 동전 안 (231−Y)/100.5 합 7.82 @ (11.66, 12.67).
 */
export const DEPOSIT_NEUTRAL_FNA_COIN = {
  cx: 11.814,
  cy: 12.684,
  r: 3.845,
  fill: '#dbe9ff',
  dot: { cx: 11.662, cy: 12.668, area: 7.82, fill: '#4f86f7' },
} as const

/**
 * 나라사랑 통장 태극 원 — 국가 상징이라 S자 경계를 그리지 않고 곧은 현으로 나눈 빨강·파랑 두 면.
 * 원 = 바탕 색차 α(/220) 면적·무게중심 (12.01, 11.89) r 9.82, 빨강 비율 0.4516 (α_red = (R−B+18)/174),
 * 빨강 무게중심 방향 −94.4°(거의 위) → 현은 그 방향에 수직, 빨강 쪽 면적이 0.4516 이 되는 거리.
 * #1542–#1544(86.94–87.04초) 중앙값, 칸 (20,381.41). 빨강 (249,96,93) · 파랑 (31,105,255) = 각 면 안쪽 중앙값.
 */
export const DEPOSIT_NEUTRAL_TAEGEUK = { cx: 12.013, cy: 11.894, r: 9.823, redFrac: 0.4516, redNormalDeg: -94.4, red: '#f9605d', blue: '#1f69ff' } as const

/**
 * 스타트업 통장 — 흰 원판 위 제3자 로고('StP')는 그리지 않고, 로고 4색 덩어리의 무게중심·면적 자리에 같은 면적의 원 4개(예전 초안 실측,
 * 초안 원판 중심 (10.92, 11.5) r 10.88 기준 상대 위치 → 이 원판에 맞춰 배율 r/10.88).
 * 원판 = 바탕 색차 α(/235) 면적·무게중심 (11.68, 12.01) r 10.65 — #1651–#1652(91.88–91.91초) 중앙값, 칸 (20,562.33).
 */
export const DEPOSIT_NEUTRAL_STARTUP = {
  cx: 11.679,
  cy: 12.014,
  r: 10.653,
  fill: '#ffffff',
  dots: [
    { dx: -4.32, dy: 1.3, r: 2.55, fill: '#d0283a' },
    { dx: 0.38, dy: -2.05, r: 1.7, fill: '#e08a2c' },
    { dx: 2.83, dy: 2.25, r: 1.75, fill: '#4cbfd6' },
    { dx: 5.73, dy: -2.65, r: 1.8, fill: '#3a68a8' },
  ],
  draftR: 10.88,
} as const

/**
 * MY 주니어통장 어린이 그림 — 눈·입·가르마 없이 단순 도형(머리 반타원 · 얼굴 타원 · 두 톤 몸 판 · 초록 타원)만.
 * 치수 = 칸 (20,399.69) #1558–#1560(87.48–87.78초) 중앙값의 색차 지도(junior_prof.py): 머리 x 6.6–16.9 · 위 3.4 · 아래 8.1,
 * 얼굴 x 6.4–17.5 · 아래 12.8 (중심 11.95), 몸 x 3.4–12.4 · y 12.6–19.7 (밝은 쪽 x 9.0–12.4), 사탕 중심 (17.2, 16.3).
 * 색 = 예전 초안 실측(머리 #4c5160 · 얼굴 #f8dfdc · 진초록 #0fa618 · 연초록 #5fdb6e · 사탕 #0fa61c).
 */
export const DEPOSIT_NEUTRAL_JUNIOR = {
  hair: { cx: 11.75, cy: 8.1, rx: 5.2, ry: 4.7, fill: '#4c5160' },
  face: { cx: 11.95, cy: 9.25, rx: 5.55, ry: 3.55, fill: '#f8dfdc' },
  body: { x0: 3.3, x1: 12.4, y0: 12.6, y1: 19.7, shoulder: 4, fill: '#0fa618' },
  bodyLight: { x0: 9.0, fill: '#5fdb6e' },
  candy: { cx: 17.21, cy: 16.26, rx: 3.3, ry: 2.17, rotate: -44.1, fill: '#0fa61c' },
} as const
