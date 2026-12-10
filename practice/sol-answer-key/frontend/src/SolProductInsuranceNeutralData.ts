// SolProductInsuranceNeutralData — 모든상품 > 보험 탭 중립 대체 그림의 도형 데이터(CSS px, 각 그림 상자 왼쪽 위 = 0,0).
//   스펙 spec/product-insurance.assets.json 의 kind 'neutral' 3칸(promo-art · band-guide · item-retire)과 1:1. 이 데이터에서
//   public/sol/product-insurance/<name>.svg 도 만든다(같은 도형) — 하나만 고치지 말 것.
//   중립 대체 = 같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 둥근 사각/원. 영상 그림의 윤곽·글자·표식은 옮기지 않는다.
//   맞춘 방법(2단계):
//     1) 기준 정지 구간 중앙값의 그림 상자 안 잉크 화소(바탕과 채널 최대차 > 30)를 k-means 로 색 군집 → 군집마다 도형 하나를
//        군집 평균색으로 칠하고, 앞 도형에 가려진 뒤 '보이는' 면적·무게중심이 군집 값과 같아지도록 크기·자리를 되풀이로 맞췄다.
//     2) 바깥 크기: 1) 은 영상 그림보다 작았다(영상 그림은 bbox 안이 성겨서 — 잉크가 bbox 의 59~61%). 도형 전체를 축마다 한 배율로
//        늘려(아핀, 회전 없음) 도형 합집합 상자 = 영상 잉크 bbox(바탕과 차 > 30, 중앙값 프레임에서 frame px → CSS)로 맞췄다.
//        모든 도형이 같은 배율이라 색 면적 '비율'과 서로의 배치는 그대로, 절대 면적은 영상 잉크의 1.38~1.78 배(성긴 윤곽을 따라
//        그리지 않는 한 바깥 크기와 면적을 둘 다 맞출 수 없다 — 바깥 크기를 고름). 원은 타원이 된다.
//   군집 값 · 1) 결과 · 2) 배율과 결과(보이는 면적 CSS px², 무게중심 — 20 배 래스터로 잼)는 각 항목 머리 주석. 근거 구간은 스펙 notes.

export interface InsuranceNeutralShape {
  readonly type: 'rect' | 'circle'
  readonly fill: string
  /** 왼쪽 위 (원은 외접 사각형) */
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
  /** 둥근 모서리 반지름 (rect 만) */
  readonly rx: number
}

export interface InsuranceNeutralArt {
  /** SolArt 키 '<group>.<name>' */
  readonly key: string
  /** 기준 프레임 화면 절대 상자 (CSS px) = 스펙 cssBox */
  readonly css: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
  /** 뒤 → 앞 순서 */
  readonly shapes: readonly InsuranceNeutralShape[]
}

/** 캐러셀 3장 공용 그림 자리(107×73, 패널 기준 x 237.5 · y 98.1) — 흰 판 · 남색 띠 · 민트 판 두 톤 · 분홍 원.
 *  #ecebf2: 군집 면적 1375 · 중심 (46.34, 26.74) → 1) 보이는 면적 1407.2 · 중심 (46.6, 27.55)
 *  #244a89: 군집 면적 512 · 중심 (62.49, 49.74) → 1) 보이는 면적 503.5 · 중심 (63.11, 49.74)
 *  #bedde4: 군집 면적 1001 · 중심 (46.46, 47.78) → 1) 보이는 면적 997.4 · 중심 (46.37, 47.76)
 *  #7cafb5: 군집 면적 554 · 중심 (45.5, 48.32) → 1) 보이는 면적 550.0 · 중심 (45.47, 48.34)
 *  #f199bb: 군집 면적 1119 · 중심 (65.22, 29.52) → 1) 보이는 면적 1125.8 · 중심 (65.19, 29.56)
 *  2) 영상 잉크 bbox(#3930–#3935, 상자 기준) x 0.62–106.25 · y 0.38–72.25 ← 1) 도형 x 5.74–102.39 · y 9.21–63.36: 배율 x 1.0929 · y 1.3272.
 *  결과 보이는 면적 · 무게중심: #ecebf2 2043.8 (45.3, 24.51) · #244a89 733.9 (63.14, 54.1) · #bedde4 1449.2 (45.03, 51.46) · #7cafb5 796.7
 *  (43.99, 52.21) · #f199bb 1617.6 (65.6, 27.4) — 비율 30.8 · 11.1 · 21.8 · 12.0 · 24.4 %, 1) 과 같음. 전체 잉크 무게중심 (52.0, 37.69) / 영상 (52.71, 37.24).
 */
export const INSURANCE_NEUTRAL_PROMO_ART: InsuranceNeutralArt = {
  key: 'product-insurance.promo-art',
  css: { x: 237.5, y: 351.5, w: 107, h: 73 },
  shapes: [
    { type: 'rect', fill: '#ecebf2', x: 8.06, y: 0.38, w: 85.82, h: 71.87, rx: 6.56 },
    { type: 'rect', fill: '#244a89', x: 0.62, y: 41.18, w: 105.63, h: 25.66, rx: 2.73 },
    { type: 'rect', fill: '#bedde4', x: 11.34, y: 29.06, w: 76.98, h: 38.95, rx: 4.37 },
    { type: 'rect', fill: '#7cafb5', x: 22.97, y: 40.42, w: 50.65, h: 20.51, rx: 3.28 },
    { type: 'circle', fill: '#f199bb', x: 45.01, y: 2.4, w: 41.15, h: 49.97, rx: 0 },
  ],
}

/** '서비스 안내' 띠 그림 칸(64×64) — 회색 판 · 흰 판 · 짙은 회남색 조각 · 파란 원.
 *  #b3b5c7: 군집 면적 529 · 중심 (34.09, 37.4) → 1) 보이는 면적 526.2 · 중심 (33.78, 37.39)
 *  #f3f3f5: 군집 면적 727 · 중심 (28.63, 24.57) → 1) 보이는 면적 727.9 · 중심 (28.64, 24.65)
 *  #4d5579: 군집 면적 102 · 중심 (36.08, 33.42) → 1) 보이는 면적 100.3 · 중심 (36.08, 33.44)
 *  #2f5dea: 군집 면적 243 · 중심 (45.54, 40.45) → 1) 보이는 면적 243.7 · 중심 (45.56, 40.44)
 *  2) 영상 잉크 bbox(#3964–#3966, 상자 기준) x 4.22–59.22 · y 4.28–55.52 ← 1) 도형 x 7.76–60.78 · y 10.73–49.21: 배율 x 1.0373 · y 1.3316.
 *  결과: #b3b5c7 724.2 (31.16, 39.71) · #f3f3f5 1002.9 (25.87, 22.72) · #4d5579 139.2 (33.59, 34.49) · #2f5dea 334.4 (43.4, 43.85) — 비율 32.9 ·
 *  45.6 · 6.3 · 15.2 %. 전체 잉크 무게중심 (30.76, 32.26) / 영상 (33.47, 31.78) — 영상 bbox 가 왼쪽(서류 끝)으로 더 넓어서 x 가 2.7 왼쪽.
 */
export const INSURANCE_NEUTRAL_BAND_GUIDE: InsuranceNeutralArt = {
  key: 'product-insurance.band-guide',
  css: { x: 261.4, y: 527.6, w: 64, h: 64 },
  shapes: [
    { type: 'rect', fill: '#b3b5c7', x: 4.22, y: 23.64, w: 55, h: 29.42, rx: 2.07 },
    { type: 'rect', fill: '#f3f3f5', x: 12.89, y: 4.28, w: 29.38, h: 41.91, rx: 3.11 },
    { type: 'rect', fill: '#4d5579', x: 27.65, y: 29.11, w: 16.41, h: 13.17, rx: 1.56 },
    { type: 'circle', fill: '#2f5dea', x: 34.32, y: 32.19, w: 18.17, h: 23.33, rx: 0 },
  ],
}

/** '노후대비' 항목 칸(bare 24×24) — 짙은 남보라 판 · 보라 판 · 연보라 띠 · 살구 원 (얼굴·윤곽 없음).
 *  #424069: 군집 면적 51.2 · 중심 (12.52, 13.76) → 1) 보이는 면적 48.8 · 중심 (12.78, 13.49)
 *  #6868eb: 군집 면적 48.4 · 중심 (9.7, 15.97) → 1) 보이는 면적 48.6 · 중심 (9.62, 15.99)
 *  #a59dd1: 군집 면적 30.9 · 중심 (11.2, 11.84) → 1) 보이는 면적 31.8 · 중심 (11.17, 11.8)
 *  #f3dedc: 군집 면적 51.6 · 중심 (11.64, 8.1) → 1) 보이는 면적 50.2 · 중심 (11.62, 8.12)
 *  2) 영상 잉크 bbox(#3977–#3980, 상자 기준) x 2.5–21.25 · y 2.875–21.625 ← 1) 도형 x 4.67–17.28 · y 4.12–19.77: 배율 x 1.4869 · y 1.1981.
 *  결과: #424069 87.3 (14.43, 14.21) · #6868eb 85.8 (9.84, 17.0) · #a59dd1 56.1 (12.11, 12.03) · #f3dedc 88.8 (12.88, 7.62) — 비율 27.5 · 27.0 ·
 *  17.6 · 27.9 %. 전체 잉크 무게중심 (12.35, 12.74) / 영상 (11.3, 12.42).
 */
export const INSURANCE_NEUTRAL_ITEM_RETIRE: InsuranceNeutralArt = {
  key: 'product-insurance.item-retire',
  css: { x: 20, y: 625.875, w: 24, h: 24 },
  shapes: [
    { type: 'rect', fill: '#424069', x: 3.73, y: 3.98, w: 17.52, h: 17.65, rx: 2.4 },
    { type: 'rect', fill: '#6868eb', x: 2.5, y: 12.45, w: 15.06, h: 7.58, rx: 3 },
    { type: 'rect', fill: '#a59dd1', x: 4.89, y: 7.55, w: 15.08, h: 6.75, rx: 1.2 },
    { type: 'circle', fill: '#f3dedc', x: 6.96, y: 2.88, w: 11.82, h: 9.52, rx: 0 },
  ],
}

export const INSURANCE_NEUTRAL_ARTS = {
  'promo-art': INSURANCE_NEUTRAL_PROMO_ART,
  'band-guide': INSURANCE_NEUTRAL_BAND_GUIDE,
  'item-retire': INSURANCE_NEUTRAL_ITEM_RETIRE,
} as const

export type InsuranceNeutralName = keyof typeof INSURANCE_NEUTRAL_ARTS
