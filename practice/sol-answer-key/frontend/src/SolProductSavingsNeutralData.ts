// SolProductSavingsNeutralData — 모든상품 > 저축 탭의 중립 대체 그림 데이터(로고·캐릭터·프로모 자리, spec 의 kind 'neutral' · mask: true).
//   규칙(spec/README.md 3절): 영상 그림을 따라 그리지 않는다. 같은 자리·같은 크기 상자 안에서 영상 잉크 bbox · 주요 색(k-means 4) ·
//   색 면적 비율만 맞춘 독창 추상 도형(둥근 사각·원·막대)이다. 사람 모양·얼굴·글자·심볼은 넣지 않는다.
//   근거 수치(각 항목 위 주석): spec/product-savings.assets.json 의 notes 와 같은 측정 — 정지 구간 채널별 중앙값, 상자 테두리 중앙값 바탕과
//   채널 최대차 > 30 인 화소 = 잉크, 면적은 CSS px²(= frame 화소 / 2.56). 좌표는 상자 왼쪽 위 기준 CSS px(viewBox 단위).
//   같은 데이터로 public/sol/product-savings/<이름>.svg 를 만든다(SolArt 의 src) — 화면에서는 <img src={artSrc(…)}> 또는
//   <SavingsNeutralArt name=… />(SolProductSavingsNeutral.tsx, 그라데이션 id 를 useId 로 인스턴스마다 다르게) 둘 다 같은 그림.

export type NeutralShape =
  | { readonly t: 'rect'; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly r?: number; readonly fill: string }
  | { readonly t: 'circle'; readonly cx: number; readonly cy: number; readonly r: number; readonly fill: string }

/** 선형 그라데이션 — fill 에 'grad:<id>' 로 참조 (id 는 그림 안에서만 유일, 렌더 때 접두어가 붙는다) */
export interface NeutralGradient {
  readonly id: string
  readonly x1: number
  readonly y1: number
  readonly x2: number
  readonly y2: number
  readonly stops: readonly (readonly [offset: number, color: string])[]
}

export interface NeutralArt {
  /** viewBox 폭·높이 = 상자 CSS 크기 */
  readonly w: number
  readonly h: number
  readonly gradients?: readonly NeutralGradient[]
  readonly shapes: readonly NeutralShape[]
}

export const SAVINGS_NEUTRAL_ART = {
  // 신한 청년미래적금(캐릭터 + 상징 배지) — #1765–#1767 잉크 bbox 2.5–21.25 × 2.49–20.62, 216 CSS px²:
  //   #3c78f3 .30 · #444961 .30 · #e6dbe4 .28 · #9d93aa .12 → 슬레이트 막대 65 · 밝은 원 61 · 파랑 판 63 · 회보라 막대 26
  'item-youth-future': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 4.5, y: 2.5, w: 11, h: 5.9, r: 2, fill: '#444961' },
      { t: 'rect', x: 2.5, y: 10.6, w: 9.5, h: 6.6, r: 1.6, fill: '#3c78f3' },
      { t: 'rect', x: 2.5, y: 17.6, w: 8.7, h: 3, r: 1, fill: '#9d93aa' },
      { t: 'circle', cx: 16.85, cy: 16.2, r: 4.4, fill: '#e6dbe4' },
    ],
  },
  // 신한 다둥이 상생 적금(캐릭터) — #1794–#1796 bbox 2.5–20.62 × 4.3–21.17, 175 CSS px²:
  //   #564c4d .36 · #dc7a12 .32 · #e3d1c5 .17 · #fbd963 .15 → 짙은 판 63 · 주황 막대 56 · 밝은 원 30 · 노랑 판 26
  'item-multichild': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 4, y: 4.3, w: 9, h: 7, r: 2.5, fill: '#564c4d' },
      { t: 'rect', x: 2.5, y: 15.57, w: 10, h: 5.6, r: 1.5, fill: '#dc7a12' },
      { t: 'circle', cx: 16.9, cy: 8.6, r: 3.1, fill: '#e3d1c5' },
      { t: 'rect', x: 15.52, y: 16.07, w: 5.1, h: 5.1, r: 1.2, fill: '#fbd963' },
    ],
  },
  // 청년 처음적금(캐릭터) — #1811–#1829 bbox 2.5–21.25 × 2.23–20.36, 202 CSS px²:
  //   #3471ec .42 · #374160 .33 · #ebdcdf .16 · #a19aa6 .10 → 파랑 판 84 · 슬레이트 막대 66 · 밝은 원 32 · 회색 막대 20
  'item-youth-first': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 4.6, y: 2.23, w: 11, h: 6.03, r: 2, fill: '#374160' },
      { t: 'circle', cx: 17.9, cy: 7.6, r: 3.17, fill: '#ebdcdf' },
      { t: 'rect', x: 2.5, y: 13.08, w: 11.5, h: 7.28, r: 1.6, fill: '#3471ec' },
      { t: 'rect', x: 15.3, y: 16.99, w: 5.95, h: 3.37, r: 1, fill: '#a19aa6' },
    ],
  },
  // 청년 주택드림 청약통장(캐릭터) — #1982–#1985 bbox 2.5–21.25 × 2.61–19.49, 208 CSS px²:
  //   #3974ec .39 · #535669 .23 · #d8ccd0 .21 · #142961 .17 → 파랑 판 81 · 슬레이트 막대 47 · 밝은 원 44 · 남색 판 36
  'item-youth-house': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 4.6, y: 2.61, w: 9, h: 5.22, r: 2, fill: '#535669' },
      { t: 'circle', cx: 17.2, cy: 7.4, r: 3.76, fill: '#d8ccd0' },
      { t: 'rect', x: 2.5, y: 12, w: 10.8, h: 7.49, r: 1.6, fill: '#3974ec' },
      { t: 'rect', x: 14.7, y: 14.07, w: 6.55, h: 5.42, r: 1.2, fill: '#142961' },
    ],
  },
  // 신한 S드림(DREAM)적금('S' 표식 → brand-other) — #1856–#1858 bbox 1.25–22.5 × 4.04–20.29, 338 CSS px²:
  //   #6599f8 .58 · #2a65dd .23 · #062678 .13 · #bcd8f8 .06 → 판 + 윗띠 78 · 아랫띠 42 · 글자 자리는 무늬 없는 밝은 막대 20
  'item-sdream': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 1.25, y: 4.04, w: 21.25, h: 16.25, r: 1.2, fill: '#6599f8' },
      { t: 'rect', x: 1.25, y: 4.04, w: 21.25, h: 3.69, r: 1.2, fill: '#2a65dd' },
      { t: 'rect', x: 1.25, y: 18.3, w: 21.25, h: 1.99, r: 0.8, fill: '#062678' },
      { t: 'rect', x: 8.6, y: 11.5, w: 6.6, h: 3.07, r: 1.5, fill: '#bcd8f8' },
    ],
  },
  // 슈퍼SOL 웰컴 정기예금(은행 심볼 → logo) — #1884–#1887 bbox 1.88–21.25 × 4.02–19.02, 288 CSS px²:
  //   #6a9cf9 .55 · #2a65df .31 · #cbe0f7 .12 · (가장자리 #2c354c .03) → 판 + 윗띠 88 · 심볼 자리는 밝은 원 35
  'item-welcome': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 1.88, y: 4.02, w: 19.37, h: 15, r: 0.9, fill: '#6a9cf9' },
      { t: 'rect', x: 1.88, y: 4.02, w: 19.37, h: 4.54, r: 0.9, fill: '#2a65df' },
      { t: 'circle', cx: 11.56, cy: 13.4, r: 3.34, fill: '#cbe0f7' },
    ],
  },
  // 신한 My플러스 정기예금('MY+' 글자 → brand-other) — #1918–#1920 bbox 2.5–21.25 × 2.76–20.89, 312 CSS px²:
  //   #e1e4f2 .53 · #6894eb .17 · #4a546f .15 · #a8adc1 .14 → 밝은 판 170 · 윗띠 54 · 글자 자리는 짙은 막대 48 · 아랫띠 44
  'item-myplus': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 2.5, y: 4, w: 18.75, h: 16.89, r: 0.6, fill: '#e1e4f2' },
      { t: 'rect', x: 2.5, y: 4, w: 18.75, h: 2.88, r: 0.6, fill: '#6894eb' },
      { t: 'rect', x: 5.2, y: 12.5, w: 13.4, h: 3.58, r: 1.2, fill: '#4a546f' },
      { t: 'rect', x: 2.5, y: 18.53, w: 18.75, h: 2.36, r: 0.6, fill: '#a8adc1' },
    ],
  },
  // 쏠편한 정기예금(워드마크 → logo) — #1918–#1920 bbox 1.25–22.5 × 2.3–19.17, 335 CSS px²:
  //   #507bf8 .52 · #0444f8 .22 · #1a2a66 .15 · #adc5f5 .11 → 판 + 윗띠 73 · 아랫띠 51 · 워드마크 자리는 밝은 막대 37
  'item-solpyeon': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 1.25, y: 2.3, w: 21.25, h: 16.87, r: 1, fill: '#507bf8' },
      { t: 'rect', x: 1.25, y: 2.3, w: 21.25, h: 3.44, r: 1, fill: '#0444f8' },
      { t: 'rect', x: 1.25, y: 16.77, w: 21.25, h: 2.4, r: 0.8, fill: '#1a2a66' },
      { t: 'rect', x: 6.4, y: 9.6, w: 10.95, h: 3.33, r: 1.6, fill: '#adc5f5' },
    ],
  },
  // 캐러셀 1/2 '꼬박꼬박 입금만하면 우대금리' 그림 칸 136×186.8(패널 x224 · 위 0) — #1711–#1721 잉크 bbox 23.5–110.4 × 88.2–187,
  //   4768 CSS px²: #999aa5 .43 · #f96073 .29 · #d1c9e0 .17 · #62515c .11 → 예전 초안의 추상 판(120 상자 230.5,313)을 이 칸으로 옮김:
  //   분홍빨강 둥근 판 + 회색 그라데이션 원(약 1680 + 3220 px², 회색:분홍 ≈ .66:.34)
  'promo-1': {
    w: 136,
    h: 186.8,
    gradients: [
      { id: 'r', x1: 65.5, y1: 87.62, x2: 108.5, y2: 130.62, stops: [[0, '#fd8a98'], [1, '#ee4a5f']] },
      {
        id: 'g',
        x1: 32.5,
        y1: 125.62,
        x2: 78.5,
        y2: 177.62,
        stops: [[0, '#d3d2ee'], [0.28, '#bdbccf'], [0.43, '#a3a0a9'], [0.66, '#96939b'], [0.84, '#6f6570'], [1, '#574a55']],
      },
    ],
    shapes: [
      { t: 'rect', x: 65.5, y: 87.62, w: 43, h: 43, r: 14, fill: 'grad:r' },
      { t: 'circle', cx: 55.5, cy: 151.22, r: 32, fill: 'grad:g' },
    ],
  },
  // 캐러셀 2/2 '첫 급여이체 하고 우대금리까지' 그림 칸 136×186.8 — #1743–#1748 + #2052–#2057 잉크 bbox 14.1–119.8 × 98.9–187,
  //   4557 CSS px²: #dee7ee .47 · #f199bb .25 · #89bdc1 .16 · #274e8a .12 → 초안의 옅은 판 + 분홍 원 + 청록 막대 + 남색 막대를 이 칸으로 옮김
  'promo-2': {
    w: 136,
    h: 186.8,
    gradients: [
      { id: 'w', x1: 0, y1: 98.87, x2: 0, y2: 149.62, stops: [[0, '#eef2f8'], [1, '#cfdbe5']] },
      { id: 'p', x1: 84.5, y1: 102.62, x2: 116.5, y2: 136.62, stops: [[0, '#f8b1cc'], [1, '#ea81a8']] },
      { id: 't', x1: 14.1, y1: 0, x2: 62.5, y2: 0, stops: [[0, '#77adab'], [1, '#5a8f90']] },
    ],
    shapes: [
      { t: 'rect', x: 36.5, y: 98.87, w: 66, h: 50.75, r: 12, fill: 'grad:w' },
      { t: 'circle', cx: 100.75, cy: 119.62, r: 19, fill: 'grad:p' },
      { t: 'rect', x: 14.1, y: 146.62, w: 48.4, h: 15, r: 7.5, fill: 'grad:t' },
      { t: 'rect', x: 30.5, y: 164.62, w: 60, h: 5.5, r: 2.75, fill: '#274e8a' },
    ],
  },
} as const satisfies Record<string, NeutralArt>

export type SavingsNeutralName = keyof typeof SAVINGS_NEUTRAL_ART
