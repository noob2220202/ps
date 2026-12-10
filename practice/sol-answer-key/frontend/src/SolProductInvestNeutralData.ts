// SolProductInvestNeutralData — 모든상품 > 투자 탭의 '중립 대체' 그림 데이터(도형 목록).
//   대상: 로고(캠페인 워드마크·거래소 워드마크), 포인트 표식 코인(brand-other), 인물 캐릭터(연금저축 4자리), 캐러셀 프로모 그림 3장 —
//   영상 그림을 잘라 쓰거나 따라 그리지 않고, 같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 독창 추상 도형으로 바꾼다(글자·마크·얼굴 없음).
//   좌표 = 각 에셋 상자(spec/product-invest.assets.json 의 cssBox, CSS px)의 왼쪽 위가 (0,0) 인 viewBox.
//   색·면적 근거 = 정지 구간 중앙값에서 상자 안 잉크(바탕과 채널차 > 30, 프로모는 가로줄 바탕 대비 > 25) 화소를 4색 k-means 로 묶은 값('k' 줄,
//   % = 상자 면적 대비). ink = 같은 중앙값의 잉크 bbox(상자 기준 CSS px). 근거 스크립트: scratch/crop-invest/neutral_stats.py · neutral/design.py.
//   프로모 3장은 Carousel 그림 칸(패널 기준 x224–360 · y0–186.8) 안에 놓는다 — at = 그 칸 기준 왼쪽 위(CSS px).
//   public/sol/product-invest/<name>.svg 는 이 데이터로 만든 파일(investNeutralSvg) — 데이터를 고치면 파일도 다시 만든다.

export type InvestNeutralShape =
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number; fill: string }
  | { t: 'path'; d: string; fill: string }

export interface InvestNeutralArtData {
  /** 상자 크기(CSS px) — viewBox 0 0 w h */
  readonly w: number
  readonly h: number
  /** 프로모만: Carousel 그림 칸(패널 x224 · y0 기준) 안 왼쪽 위 (CSS px) */
  readonly at?: readonly [number, number]
  readonly shapes: readonly InvestNeutralShape[]
}

export const INVEST_NEUTRAL_NAMES = [
  'tile-pension',
  'lead-pension',
  'chip-pension',
  'chip-pension-on',
  'cta-marathon',
  'cta-point-gold',
  'item-krx',
  'promo-marathon',
  'promo-lounge',
  'promo-news',
] as const

export type InvestNeutralName = (typeof INVEST_NEUTRAL_NAMES)[number]

export function isInvestNeutralName(name: string): name is InvestNeutralName {
  return (INVEST_NEUTRAL_NAMES as readonly string[]).includes(name)
}

export const INVEST_NEUTRAL: Readonly<Record<InvestNeutralName, InvestNeutralArtData>> = {
  // [character] 연금저축 타일 그림 = 안경 쓴 노인 인물(얼굴)과 지팡이 → 캐릭터라 중립: 살구 원 + 남보라·연보라 세로 막대 + 짙은 밑 막대(얼굴·지팡이 없음).
  // k(정지 #3414–#3501): (245,221,218) 11.2% · (100,101,235) 9.9% · (61,58,93) 8.8% · (162,156,220) 5.5%, 잉크 35.4%. ink 3.12–28.12 x 3.12–26.88
  'tile-pension': {
    w: 30,
    h: 30,
    shapes: [
      { t: 'rect', x: 3.12, y: 24.91, w: 25, h: 1.97, rx: 0.99, fill: '#3d3a5d' },
      { t: 'rect', x: 3.12, y: 11.8, w: 7.5, h: 12.11, rx: 1.35, fill: '#6465eb' },
      { t: 'rect', x: 12.62, y: 13.35, w: 5.5, h: 10.56, rx: 0.99, fill: '#a29cdc' },
      { t: 'circle', cx: 22.46, cy: 8.78, r: 5.66, fill: '#f5ddda' },
    ],
  },
  // [character] 연금저축 섹션 머리 그림(타일과 같은 인물 그림) → 중립: 살구 원 + 세로 막대 2 + 밑 막대.
  // k(정지 #3589–#3592): (247,223,220) 12.0% · (100,100,238) 10.6% · (66,63,101) 8.4% · (163,156,217) 7.9%, 잉크 38.9%. ink 1.88–25.62 x 2.52–26.89
  'lead-pension': {
    w: 28,
    h: 28,
    shapes: [
      { t: 'rect', x: 1.88, y: 24.75, w: 23.74, h: 2.14, rx: 1.07, fill: '#423f65' },
      { t: 'rect', x: 1.88, y: 8.54, w: 7.12, h: 15.25, rx: 1.28, fill: '#6464ee' },
      { t: 'rect', x: 10.9, y: 8.88, w: 5.22, h: 14.91, rx: 0.94, fill: '#a39cd9' },
      { t: 'circle', cx: 19.6, cy: 8.54, r: 6.02, fill: '#f7dfdc' },
    ],
  },
  // [character] 연금저축 칩(비활성) 아이콘(같은 인물 그림, 칩 바탕 (23,28,41)) → 중립: 살구 원 + 세로 막대 2 + 밑 막대.
  // k(정지 #3560–#3567): (232,212,213) 10.4% · (120,120,242) 10.1% · (108,102,138) 6.5% · (46,46,93) 6.2%, 잉크 33.2%. ink 1.88–18.12 x 2.5–17.5
  'chip-pension': {
    w: 20,
    h: 20,
    shapes: [
      { t: 'rect', x: 1.88, y: 16.42, w: 16.24, h: 1.08, rx: 0.54, fill: '#2e2e5d' },
      { t: 'rect', x: 1.88, y: 6.94, w: 4.87, h: 8.83, rx: 0.88, fill: '#7878f2' },
      { t: 'rect', x: 8.05, y: 9.29, w: 3.57, h: 6.48, rx: 0.64, fill: '#6c668a' },
      { t: 'circle', cx: 14.38, cy: 6.24, r: 3.74, fill: '#e8d4d5' },
    ],
  },
  // [character] 연금저축 칩(활성, 밝은 바탕 (239,243,249)) 아이콘 — 같은 인물 그림이 옅게 보임(살구는 바탕과 차가 작아 잉크로 안 잡힘) → 중립: 연보라 원 + 남보라·청보라 세로 막대 + 회갈 밑 막대.
  // k(정지 #3619–#3626): (186,180,232) 10.3% · (104,104,250) 4.5% · (134,124,132) 3.2% · (119,120,207) 2.8%, 잉크 20.8%. ink 2.5–17.5 x 4.38–17.5
  'chip-pension-on': {
    w: 20,
    h: 20,
    shapes: [
      { t: 'rect', x: 2.5, y: 16.37, w: 15, h: 1.13, rx: 0.57, fill: '#867c84' },
      { t: 'rect', x: 2.5, y: 11.13, w: 4.5, h: 4.64, rx: 0.81, fill: '#6868fa' },
      { t: 'rect', x: 8.2, y: 10.87, w: 3.3, h: 4.9, rx: 0.59, fill: '#7778cf' },
      { t: 'circle', cx: 14.6, cy: 7.28, r: 2.9, fill: '#bab4e8' },
    ],
  },
  // [logo] '적립식 투자 마라톤' 캠페인 워드마크(파란 깃발 모양 + 흰 한글 글자) → 로고라 중립: 남색 평행사변형 띠 + 흰 둥근 가로 막대 3 + 중간 청색 아래 왼쪽 꼬리 + 연청 위 막대(글자 없음).
  //   세로 범위는 잉크 bbox 그대로 5.77–36.4(예전 판은 32.19 에서 끝나 영상 로고 밑변보다 약 4 위 — 검증 1라운드: 영상 잉크 밑 510.62 ⇔ 이 PC 506.5).
  // k(정지 #3519–#3520): (24,67,138) 24.7% · (245,250,253) 15.1% · (93,122,173) 6.0% · (166,186,221) 4.8%, 잉크 50.6%. ink 0.0–44.38 x 5.77–36.4
  'cta-marathon': {
    w: 44,
    h: 44,
    shapes: [
      { t: 'rect', x: 5.5, y: 5.77, w: 26, h: 4, rx: 2, fill: '#a6badd' },
      { t: 'path', d: 'M3.8 10.8 L44.38 10.8 L41.38 29.4 L0.8 29.4 Z', fill: '#18438a' },
      { t: 'path', d: 'M0 29.4 L15 29.4 L13.6 36.4 L0 36.4 Z', fill: '#5d7aad' },
      { t: 'rect', x: 9.3, y: 13.8, w: 27, h: 3.9, rx: 1.95, fill: '#f5fafd' },
      { t: 'rect', x: 9.3, y: 18.95, w: 27, h: 3.9, rx: 1.95, fill: '#f5fafd' },
      { t: 'rect', x: 9.3, y: 24.1, w: 27, h: 3.9, rx: 1.95, fill: '#f5fafd' },
    ],
  },
  // [brand-other] 'P' 글자 코인 + 골드바 + 쇼핑백 — 코인 안 'P' 는 포인트 서비스 표식일 수 있어 애매 → README 규칙대로 brand-other 중립: 파란 원판(글자 없음) + 황갈 둥근 사각 + 크림 막대 + 짙은 그림자 막대.
  // k(정지 #3620–#3624): (67,127,246) 22.5% · (195,160,136) 11.7% · (235,231,212) 6.3% · (73,74,96) 3.5%, 잉크 44.1%. ink 5.0–38.12 x 2.97–39.22
  'cta-point-gold': {
    w: 44,
    h: 44,
    shapes: [
      { t: 'rect', x: 17.67, y: 37.22, w: 20.45, h: 2, rx: 1, fill: '#494a60' },
      { t: 'rect', x: 24.12, y: 21.16, w: 14, h: 16.06, rx: 2.4, fill: '#c3a088' },
      { t: 'rect', x: 6, y: 28.17, w: 15, h: 9.05, rx: 1.6, fill: '#ebe7d4' },
      { t: 'circle', cx: 16.94, cy: 14.91, r: 11.94, fill: '#437ff6' },
    ],
  },
  // [logo] 'KRX' 거래소 워드마크(청록 글자) → 제3자 기관 로고라 중립: 청록 계열 둥근 막대 3 + 짙은 밑줄(글자 없음).
  // k(정지 #3658): (11,53,72) 6.0% · (64,150,173) 5.6% · (24,97,118) 4.3% · (12,165,194) 3.3%, 잉크 19.2%. ink 0.0–23.12 x 6.5–15.88
  'item-krx': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 0, y: 14.51, w: 23.12, h: 1.37, rx: 0.68, fill: '#0b3548' },
      { t: 'rect', x: 0, y: 7.61, w: 7.36, h: 4.6, rx: 1.2, fill: '#186176' },
      { t: 'rect', x: 9.43, y: 7.61, w: 6.89, h: 4.6, rx: 1.2, fill: '#4096ad' },
      { t: 'rect', x: 18.39, y: 7.61, w: 4.73, h: 4.6, rx: 1.2, fill: '#0ca5c2' },
    ],
  },
  // [promo] 캐러셀 1장 그림(곰·말 캐릭터 + '적투마' 워드마크) → 프로모 그림이라 중립: 흰 원 + 빨간 원 + 남색 평행사변형 띠 + 회청 아래 띠.
  // k(정지 #3415–#3421): (23,68,143) 12.8% · (241,243,247) 12.2% · (197,50,48) 5.3% · (140,158,196) 2.8%, 잉크 33.1%. ink 17.5–126.25 x 53.12–170.62
  'promo-marathon': {
    w: 108.75,
    h: 117.75,
    at: [17.5, 53],
    shapes: [
      { t: 'circle', cx: 33.41, cy: 31.41, r: 31.41, fill: '#f1f3f7' },
      { t: 'circle', cx: 84.05, cy: 35.41, r: 20.7, fill: '#c53230' },
      { t: 'path', d: 'M19.01 65.48 L99.74 65.48 L89.74 105.48 L9.01 105.48 Z', fill: '#17448f' },
      { t: 'path', d: 'M11.01 108.48 L87.74 108.48 L87.74 117.75 L11.01 117.75 Z', fill: '#8c9ec4' },
    ],
  },
  // [promo] 캐러셀 2장 그림(₩ 달걀 + 파란 안락의자 3D) → 프로모 그림이라 중립: 주황 원 + 연청 세로 판 2 + 파란 밑판 + 짙은 밑줄.
  // k(정지 #3438–#3444): (72,142,232) 10.4% · (226,154,112) 8.8% · (127,175,241) 6.9% · (64,64,119) 1.9%, 잉크 28.0%. ink 20.62–110.0 x 85.0–181.25
  'promo-lounge': {
    w: 89.5,
    h: 96.25,
    at: [20.5, 85],
    shapes: [
      { t: 'circle', cx: 26.95, cy: 26.95, r: 26.95, fill: '#e29a70' },
      { t: 'rect', x: 56.9, y: 0, w: 32.6, h: 56, rx: 6, fill: '#7faff1' },
      { t: 'rect', x: 0, y: 56.95, w: 89.5, h: 30.3, rx: 7, fill: '#488ee8' },
      { t: 'rect', x: 17.68, y: 90.25, w: 54.15, h: 6, rx: 3, fill: '#404077' },
    ],
  },
  // [promo] 캐러셀 3장 그림(NEWS 문서 + 돋보기 3D) → 프로모 그림이라 중립: 흰 판 + 회청 뒤판 + 짙은 가로 막대 3 + 연청 둥근 사각(글자·돋보기 없음).
  // k(정지 #3497–#3501): (237,238,247) 13.0% · (104,132,202) 5.2% · (176,195,226) 4.3% · (59,81,134) 2.7%, 잉크 25.2%. ink 18.75–115.0 x 86.88–177.5
  'promo-news': {
    w: 96.25,
    h: 90.75,
    at: [18.75, 86.75],
    shapes: [
      { t: 'rect', x: 64.25, y: 0, w: 30, h: 43.04, rx: 8, fill: '#b0c3e2' },
      { t: 'rect', x: 16.99, y: 21.16, w: 54, h: 61.59, rx: 5, fill: '#6884ca' },
      { t: 'rect', x: 4, y: 8.17, w: 54, h: 61.59, rx: 5, fill: '#edeef7' },
      { t: 'rect', x: -138.09, y: 85.75, w: 230.34, h: 5, rx: 2.5, fill: '#3b5186' },
    ],
  },
}

const num = (v: number) => String(Math.round(v * 1000) / 1000)

/** 도형 하나 → SVG 요소 문자열(파일 생성용 — 앱 렌더는 SolProductInvestNeutral.tsx 가 같은 데이터를 React 요소로 그린다) */
function shapeMarkup(s: InvestNeutralShape): string {
  switch (s.t) {
    case 'circle':
      return `<circle cx="${num(s.cx)}" cy="${num(s.cy)}" r="${num(s.r)}" fill="${s.fill}"/>`
    case 'rect':
      return `<rect x="${num(s.x)}" y="${num(s.y)}" width="${num(s.w)}" height="${num(s.h)}"${s.rx ? ` rx="${num(s.rx)}"` : ''} fill="${s.fill}"/>`
    case 'path':
      return `<path d="${s.d}" fill="${s.fill}"/>`
  }
}

/** public/sol/product-invest/<name>.svg 내용 (같은 데이터) */
export function investNeutralSvg(name: InvestNeutralName): string {
  const a = INVEST_NEUTRAL[name]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${num(a.w)}" height="${num(a.h)}" viewBox="0 0 ${num(a.w)} ${num(a.h)}">${a.shapes.map(shapeMarkup).join('')}</svg>\n`
}
