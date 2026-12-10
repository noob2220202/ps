// SolProductForexNeutralData — 모든상품 > 외환 탭 중립 대체 그림의 도형 데이터(CSS px, 각 그림 상자 왼쪽 위 = 0,0).
//   스펙 spec/product-forex.assets.json 의 kind 'neutral' 4칸(banner-travel · banner-someday · banner-changeup · item-changeup)과 1:1.
//   이 데이터에서 public/sol/product-forex/<name>.svg 도 만든다(같은 도형) — 하나만 고치지 말 것.
//   중립 대체 = 같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 둥근 사각/원. 영상 그림의 윤곽·글자·스티커·표식은 옮기지 않는다.
//   맞춘 방법: 기준 정지 구간 중앙값의 그림 상자 안 잉크 화소를 k-means 로 색 군집 → 군집마다 큰 연결 성분(군집 면적 12% 이상, 최대 3)에
//   도형 하나씩(성분 bbox 가로세로 비)을 군집 평균색으로 칠하고, 큰 것부터 뒤에 쌓아 앞 도형에 가려진 뒤 '보이는' 면적·무게중심이
//   성분 값과 같아지도록 크기·자리를 되풀이로 맞췄다(군집 면적은 성분 면적 비로 나눔 → 군집별 보이는 면적 합 = 군집 면적).
//   도형 구성(판 · 띠 · 작은 원)은 예전 초안 icons-work/forex/src/SolProductForexIcons.tsx 의 ForexIconPromo* · ForexIconPassbookS 를
//   가져와 정리한 것(초안의 '1$' 글자·기운 판·비행기 꼬리 같은 윤곽은 뺌). 군집 값과 맞춘 결과는 각 항목 머리 주석, 근거 구간은 스펙 notes.

export interface ForexNeutralShape {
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

export interface ForexNeutralArt {
  /** SolArt 키 '<group>.<name>' */
  readonly key: string
  /** 기준 프레임 화면 절대 상자 (CSS px) = 스펙 cssBox */
  readonly css: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
  /** 뒤 → 앞 순서 */
  readonly shapes: readonly ForexNeutralShape[]
}

/** 캐러셀 1/3 장(SOL트래블 외화예금) 그림 자리 83×104.5 — 회색 판 둘 · 흰 판 둘 · 파란 조각 셋 · 어두운 원 둘 (가방·스티커·바퀴 윤곽 없음).
 *  군집(면적 CSS px² · 무게중심) → 보이는 도형 합:
 *  #c0bdc0: 1880.5 · (56.76, 63.2) → 1881.2 · (61.06, 66.58)
 *  #dcdbdf: 1698.0 · (29.98, 63.93) → 1691.0 · (25.69, 69.6)
 *  #f5f4f7: 1195.3 · (37.25, 34.53) → 1195.5 · (37.61, 32.28)
 *  #598ad9: 442.2 · (47.08, 37.87) → 443.9 · (50.13, 34.72)
 *  #31384a: 312.5 · (40.62, 69.98) → 310.4 · (26.13, 91.21)
 *  도형(= 성분) 9개별 보이는 면적 차 ≤ 1.3% · 무게중심 차 ≤ 2.79 px. 군집 무게중심이 더 어긋난 것은 군집 면적 12% 미만의
 *  흩어진 작은 조각(스티커·윤곽선·반사)을 그리지 않아 그 면적이 큰 성분 자리로 몰렸기 때문(군집 면적 합은 맞춤).
 */
export const FOREX_NEUTRAL_BANNER_TRAVEL: ForexNeutralArt = {
  key: 'product-forex.banner-travel',
  css: { x: 243.5, y: 319.5, w: 83, h: 104.5 },
  shapes: [
    { type: 'rect', fill: '#c0bdc0', x: 26.87, y: 19.45, w: 46.69, h: 82.43, rx: 3.92 },
    { type: 'rect', fill: '#dcdbdf', x: 9.09, y: 35.84, w: 37.8, h: 62.2, rx: 3.85 },
    { type: 'rect', fill: '#f5f4f7', x: 16.5, y: 16.57, w: 43.2, h: 24.89, rx: 2.76 },
    { type: 'rect', fill: '#f5f4f7', x: 32.57, y: 35.59, w: 15.49, h: 17.78, rx: 1.86 },
    { type: 'circle', fill: '#31384a', x: 30.54, y: 88.92, w: 15.58, h: 15.58, rx: 0 },
    { type: 'rect', fill: '#598ad9', x: 56.18, y: 2.58, w: 16.24, h: 10.37, rx: 1.26 },
    { type: 'rect', fill: '#598ad9', x: 25.14, y: 61.52, w: 13.07, h: 13.07, rx: 1.57 },
    { type: 'circle', fill: '#31384a', x: 0, y: 76.02, w: 12.21, h: 12.21, rx: 0 },
    { type: 'rect', fill: '#598ad9', x: 50.19, y: 19.34, w: 15.03, h: 6.48, rx: 0.79 },
  ],
}

/** 캐러셀 2/3 장(Someday(썸데이) 외화적금) 그림 자리 104×86.5 — 연보라 판 넷 · 흰 판 · 파란 띠 · 짙은 회색 판 둘 (달력·'1$' 글자·비행기 윤곽 없음).
 *  군집(면적 CSS px² · 무게중심) → 보이는 도형 합:
 *  #f7f6fa: 1513.3 · (43.55, 54.64) → 1518.8 · (43.29, 55.18)
 *  #dedde9: 1142.6 · (54.77, 43.0) → 1155.7 · (51.89, 38.71)
 *  #2d67ee: 1123.4 · (58.09, 21.7) → 1115.6 · (55.07, 16.83)
 *  #b2b8e0: 1016.0 · (59.7, 63.15) → 1018.3 · (60.55, 68.58)
 *  #434654: 656.2 · (51.21, 46.16) → 648.8 · (46.62, 46.12)
 *  도형(= 성분) 8개별 보이는 면적 차 ≤ 1.2% · 무게중심 차 ≤ 0.13 px. 군집 무게중심이 더 어긋난 것은 군집 면적 12% 미만의
 *  흩어진 작은 조각(스티커·윤곽선·반사)을 그리지 않아 그 면적이 큰 성분 자리로 몰렸기 때문(군집 면적 합은 맞춤).
 */
export const FOREX_NEUTRAL_BANNER_SOMEDAY: ForexNeutralArt = {
  key: 'product-forex.banner-someday',
  css: { x: 237.5, y: 332, w: 104, h: 86.5 },
  shapes: [
    { type: 'rect', fill: '#f7f6fa', x: 8.53, y: 33.27, w: 82.09, h: 35.74, rx: 3.08 },
    { type: 'rect', fill: '#2d67ee', x: 20.4, y: 7.28, w: 65.39, h: 29.55, rx: 2.7 },
    { type: 'rect', fill: '#dedde9', x: 23.79, y: 21.55, w: 53.36, h: 24.59, rx: 2.54 },
    { type: 'rect', fill: '#b2b8e0', x: 23.03, y: 66.75, w: 58.78, h: 16.11, rx: 1.75 },
    { type: 'rect', fill: '#434654', x: 42.19, y: 36.14, w: 18.74, h: 23.77, rx: 2.26 },
    { type: 'rect', fill: '#b2b8e0', x: 79.08, y: 37.97, w: 9.37, h: 25.29, rx: 1.13 },
    { type: 'rect', fill: '#434654', x: 30.35, y: 32.45, w: 10.86, h: 18.8, rx: 1.32 },
    { type: 'rect', fill: '#dedde9', x: 34.27, y: 75.27, w: 27.98, h: 6.05, rx: 0.74 },
  ],
}

/** 캐러셀 3/3 장(외화 체인지업 예금) 그림 자리 112×87.5 — 흰 판 둘 · 파란 조각 셋 · 연보라·회청 판 넷 · 빨간 판 둘 · 청록 원 (책·캔들·지구본 윤곽 없음).
 *  군집(면적 CSS px² · 무게중심) → 보이는 도형 합:
 *  #f7f3f9: 2181.2 · (60.01, 33.25) → 2189.5 · (56.96, 29.27)
 *  #2069f0: 1198.4 · (57.66, 47.86) → 1191.1 · (49.95, 43.44)
 *  #dedaee: 999.2 · (58.44, 51.63) → 996.1 · (59.26, 57.23)
 *  #abb7d6: 660.2 · (52.64, 60.12) → 686.7 · (50.36, 74.35)
 *  #1d7f7a: 591.4 · (64.54, 54.61) → 594.9 · (69.06, 56.98)
 *  #e45060: 526.2 · (49.49, 33.35) → 525.0 · (49.76, 32.85)
 *  도형(= 성분) 12개별 보이는 면적 차 ≤ 4.0% · 무게중심 차 ≤ 7.09 px. 군집 무게중심이 더 어긋난 것은 군집 면적 12% 미만의
 *  흩어진 작은 조각(스티커·윤곽선·반사)을 그리지 않아 그 면적이 큰 성분 자리로 몰렸기 때문(군집 면적 합은 맞춤).
 */
export const FOREX_NEUTRAL_BANNER_CHANGEUP: ForexNeutralArt = {
  key: 'product-forex.banner-changeup',
  css: { x: 232, y: 331, w: 112, h: 87.5 },
  shapes: [
    { type: 'rect', fill: '#f7f3f9', x: 21.69, y: 4.72, w: 79.04, h: 33.42, rx: 2.99 },
    { type: 'rect', fill: '#abb7d6', x: 0, y: 63.02, w: 94.87, h: 18.97, rx: 1.38 },
    { type: 'circle', fill: '#1d7f7a', x: 24.2, y: 21.23, w: 61.11, h: 61.11, rx: 0 },
    { type: 'rect', fill: '#dedaee', x: 76.18, y: 27.16, w: 19.88, h: 24.06, rx: 2.35 },
    { type: 'rect', fill: '#2069f0', x: 43.65, y: 45.37, w: 28.28, h: 28.89, rx: 2.55 },
    { type: 'rect', fill: '#2069f0', x: 22.31, y: 20.46, w: 21.92, h: 53.58, rx: 1.59 },
    { type: 'rect', fill: '#e45060', x: 37.45, y: 14.62, w: 12.33, h: 35.82, rx: 1.43 },
    { type: 'rect', fill: '#dedaee', x: 11.4, y: 63.38, w: 50.52, h: 10.1, rx: 0.96 },
    { type: 'rect', fill: '#2069f0', x: 50.77, y: 21.92, w: 13.88, h: 21.92, rx: 1.67 },
    { type: 'rect', fill: '#dedaee', x: 17.7, y: 74.28, w: 32.5, h: 6.5, rx: 0.79 },
    { type: 'rect', fill: '#f7f3f9', x: 20.32, y: 48.08, w: 33.51, h: 21.25, rx: 2.55 },
    { type: 'rect', fill: '#e45060', x: 67.08, y: 32.8, w: 10.25, h: 10.77, rx: 1.24 },
  ],
}

/** '외화 체인지업 예금' 항목 칸(bare 24×24) — 진한 파랑 판 · 밝은 파랑 판 · 흰 점 (통장 위 'S' 글자 없음).
 *  군집(면적 CSS px² · 무게중심) → 보이는 도형 합:
 *  #6599f8: 198.8 · (11.53, 12.54) → 197.1 · (11.44, 12.46)
 *  #1f50bc: 118.0 · (13.27, 10.8) → 117.8 · (13.31, 10.56)
 *  #c3dbf8: 18.8 · (12.07, 12.94) → 19.2 · (12, 12.81)
 *  도형(= 성분) 3개별 보이는 면적 차 ≤ 2.1% · 무게중심 차 ≤ 0.11 px.
 */
export const FOREX_NEUTRAL_ITEM_CHANGEUP: ForexNeutralArt = {
  key: 'product-forex.item-changeup',
  css: { x: 20, y: 507.44, w: 24, h: 24 },
  shapes: [
    { type: 'rect', fill: '#6599f8', x: 0.23, y: 4.75, w: 23.77, h: 13.99, rx: 1.29 },
    { type: 'rect', fill: '#1f50bc', x: 6.43, y: 5.78, w: 13.28, h: 10.15, rx: 1.14 },
    { type: 'circle', fill: '#c3dbf8', x: 9.62, y: 10.38, w: 4.77, h: 4.77, rx: 0 },
  ],
}

export const FOREX_NEUTRAL_ARTS = {
  'banner-travel': FOREX_NEUTRAL_BANNER_TRAVEL,
  'banner-someday': FOREX_NEUTRAL_BANNER_SOMEDAY,
  'banner-changeup': FOREX_NEUTRAL_BANNER_CHANGEUP,
  'item-changeup': FOREX_NEUTRAL_ITEM_CHANGEUP,
} as const

export type ForexNeutralName = keyof typeof FOREX_NEUTRAL_ARTS
