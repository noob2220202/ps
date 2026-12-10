// SolProductLoanNeutralData — 모든상품 > 대출 탭의 '중립 대체' 그림 데이터(도형 목록).
//   대상: 로고(기관·은행·간편결제·제휴 앱 마크), 카드 앞면, 배너/프로모 그림, 캐릭터·인물 — 영상 그림을 잘라 쓰거나 따라 그리지 않고,
//   같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 독창 추상 도형으로 바꾼다(글자·마크·얼굴 없음).
//   좌표 = 각 에셋 상자(spec/product-loan.assets.json 의 cssBox, CSS px)의 왼쪽 위가 (0,0) 인 viewBox.
//   색·면적의 근거 = 정지 구간 중앙값에서 상자 안 잉크(바탕과 채널차 > 30) 화소를 4색 k-means 로 묶은 값(notes 의 'k' 줄),
//   잉크 상자(ink) 는 같은 중앙값의 잉크 bbox(상자 기준 CSS px). 근거 스크립트: scratch/crop-loan/neutral_stats.py.
//   public/sol/product-loan/<name>.svg 는 이 데이터로 만든 파일(loanNeutralSvg) — 데이터를 고치면 파일도 다시 만든다.

export type LoanNeutralShape =
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string; opacity?: number }
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number; fill: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number; fill: string; rotate?: number }
  | { t: 'path'; d: string; fill?: string; stroke?: string; sw?: number }

export interface LoanNeutralArtData {
  /** 상자 크기(CSS px) — viewBox 0 0 w h */
  w: number
  h: number
  shapes: LoanNeutralShape[]
}

export const LOAN_NEUTRAL_NAMES = [
  'banner-scale',
  'cta-housing-youth',
  'item-housing-hf',
  'item-housing-hug',
  'item-housing-sgi',
  'item-car-new-card',
  'item-car-green-card',
  'item-special-myplus',
  'item-special-sgi',
  'item-special-soldier',
  'item-special-swap',
  'item-biz-ddangyo',
  'item-biz-naverpay',
  'item-biz-toss',
  'item-biz-kakaopay',
] as const

export type LoanNeutralName = (typeof LOAN_NEUTRAL_NAMES)[number]

/** 흰 원판 + 가로 막대(기관 로고 원판 3종 공통 바탕) */
const plate = (cy: number, fill: string): LoanNeutralShape => ({ t: 'circle', cx: 11.87, cy, r: 11.25, fill })

/** 원판 가장자리 띠(원판 둘레 음영 색 면적 몫) — 원 둘레 획 */
const ring = (cy: number, r: number, sw: number, stroke: string): LoanNeutralShape => ({
  t: 'path',
  d: `M${11.87 - r} ${cy} A${r} ${r} 0 1 0 ${11.87 + r} ${cy} A${r} ${r} 0 1 0 ${11.87 - r} ${cy}`,
  stroke,
  sw,
})

/** 세로 카드 판(카드 앞면 2종) — 앞면 + 아래 중간색 띠 + 오른쪽 두께면(폭 edgeW 중 앞면 밖으로 edgeW−0.6 보임) + 밝은 작은 사각·막대 2(마크·글자 대신) */
function cardPlate(h: number, face: string, mid: string, midH: number, edge: string, edgeW: number, light: string): LoanNeutralShape[] {
  return [
    { t: 'rect', x: 18.75 - edgeW, y: 3.0, w: edgeW, h: h - 1.0, rx: 0.6, fill: edge },
    { t: 'rect', x: 5.0, y: 2.5, w: 14.35 - edgeW, h, rx: 1.2, fill: face },
    { t: 'rect', x: 5.0, y: 2.5 + h - midH, w: 14.35 - edgeW, h: midH, rx: 1.2, fill: mid },
    { t: 'rect', x: 9.95, y: 5.0, w: 3.0, h: 3.0, rx: 0.9, fill: light },
    { t: 'rect', x: 7.1, y: 11.6, w: 8.9, h: 2.5, rx: 1.25, fill: light },
    { t: 'rect', x: 7.1, y: 15.2, w: 6.4, h: 2.5, rx: 1.25, fill: light },
  ]
}

export const LOAN_NEUTRAL: Record<LoanNeutralName, LoanNeutralArtData> = {
  // 탭 맨 위 배너 '사업자 대출 비교서비스' 그림(3D 저울 + ₩·% 동전) → 은색 받침·막대 + 밝은 접시 둘 + 파란 원 둘(가운데 남색, 글자 없음).
  // k: 은색 (152,152,169) 16.1% · 밝은 은색 (204,198,206) 13.2% · 파랑 (94,159,239) 12.9% · 남색 (33,57,123) 8.5%, 잉크 50.8%. ink 0–103.75 x 0–77.5
  'banner-scale': {
    w: 103.5,
    h: 78,
    shapes: [
      { t: 'path', d: 'M31.5 57.5 H72 L80.5 76.5 Q51.75 79 23 76.5 Z', fill: '#989aa9' },
      { t: 'ellipse', cx: 51.75, cy: 57.5, rx: 18.25, ry: 3.6, fill: '#ccc6ce' },
      { t: 'rect', x: 48.4, y: 33, w: 6.7, h: 25, rx: 2, fill: '#989aa9' },
      { t: 'rect', x: 17, y: 36.2, w: 69.5, h: 4.6, rx: 2.3, fill: '#989aa9', rotate: -5 },
      { t: 'ellipse', cx: 26.5, cy: 42.3, rx: 24.5, ry: 6.8, fill: '#989aa9' },
      { t: 'ellipse', cx: 77, cy: 35.8, rx: 24.5, ry: 6.8, fill: '#989aa9' },
      { t: 'ellipse', cx: 26.5, cy: 39.5, rx: 26, ry: 7.6, fill: '#ccc6ce' },
      { t: 'ellipse', cx: 77, cy: 33, rx: 26, ry: 7.6, fill: '#ccc6ce' },
      { t: 'circle', cx: 26.5, cy: 23, r: 16.3, fill: '#5e9fef' },
      { t: 'circle', cx: 26.5, cy: 23, r: 9.4, fill: '#21397b' },
      { t: 'circle', cx: 77.5, cy: 16.5, r: 16.3, fill: '#3f73e8' },
      { t: 'circle', cx: 77.5, cy: 16.5, r: 9.4, fill: '#21397b' },
    ],
  },
  // 주택자금 CTA '청년 맞춤 전세대출 찾기' — 청년 캐릭터 + 집 → 집(흰 몸체·파란 지붕) + 파란 둥근 판·짙은 막대(인물 대신, 얼굴 없음).
  // k: 파랑 (83,151,231) 15.5% · 흰색 (237,235,239) 12.6% · 연회색 (191,185,195) 9.2% · 짙은 회청 (67,75,92) 6.5%, 잉크 43.7%. ink 3.12–43.12 x 4.38–36.25
  'cta-housing-youth': {
    w: 44,
    h: 44,
    shapes: [
      { t: 'rect', x: 18.5, y: 15, w: 21.5, h: 19, rx: 1, fill: '#edebef' },
      { t: 'rect', x: 35.5, y: 16.5, w: 4.5, h: 17.5, rx: 1, fill: '#bfb9c3' },
      { t: 'rect', x: 25.5, y: 24, w: 4.5, h: 10, rx: 0.8, fill: '#bfb9c3' },
      { t: 'path', d: 'M15.5 17.2 L28.6 4.6 L43 14.2 L41.2 17.6 L28.6 9.4 L17.6 19.6 Z', fill: '#5397e7' },
      { t: 'rect', x: 3.2, y: 25.8, w: 21, h: 10.5, rx: 5.25, fill: '#5397e7' },
      { t: 'rect', x: 6.6, y: 12.6, w: 12, h: 5.4, rx: 2.7, fill: '#434b5c' },
      { t: 'rect', x: 7.6, y: 18.8, w: 10, h: 6.4, rx: 3.2, fill: '#bfb9c3' },
      { t: 'rect', x: 9.6, y: 26.4, w: 6.2, h: 3.0, rx: 1.5, fill: '#edebef' },
    ],
  },
  // 주택금융공사 로고 원판 → 흰 원판 + 회청 가장자리 띠 + 남청 막대·점 + 베이지 막대(글자·지붕 무지개 없음).
  // k: 흰색 (247,250,252) 36.6% · 남청 (46,88,131) 13.6% · 회청 (149,164,173) 11.1% · 베이지 (217,218,206) 7.9%, 잉크 69.2%. ink 0.62–23.12 x 1.25–23.75
  'item-housing-hf': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'circle', cx: 11.87, cy: 12.5, r: 11.1, fill: '#f7fafc' },
      ring(12.5, 10.7, 0.95, '#95a4ad'),
      { t: 'rect', x: 5.4, y: 9.6, w: 13, h: 4.4, rx: 2.2, fill: '#2e5883' },
      { t: 'circle', cx: 11.9, cy: 6.3, r: 2.3, fill: '#2e5883' },
      { t: 'rect', x: 6.4, y: 15.9, w: 11, h: 2.9, rx: 1.45, fill: '#d9dace' },
    ],
  },
  // 주택도시보증공사 로고 원판 → 흰 원판 + 연파랑 가장자리 띠 + 파란 막대 + 짙은 점(글자 없음).
  // k: 흰색 (247,251,253) 47.9% · 파랑 (101,133,161) 10.6% · 연파랑 (172,201,219) 9.4% · 짙은 회색 (67,69,78) 3.7%, 잉크 71.6%. ink 0.62–23.12 x 0.62–23.12
  'item-housing-hug': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'circle', cx: 11.87, cy: 11.87, r: 11.0, fill: '#f7fbfd' },
      ring(11.87, 10.65, 0.75, '#acc9db'),
      { t: 'rect', x: 5.27, y: 9.15, w: 13.2, h: 4.3, rx: 2.15, fill: '#5486b0' },
      { t: 'circle', cx: 11.87, cy: 16.9, r: 1.6, fill: '#43454e' },
    ],
  },
  // 서울보증보험 로고 원판(주택자금) → 흰 원판 + 연보라 가장자리 띠 + 빨강 막대 + 남색 블록(소용돌이 마크 없음).
  // k: 흰색 (247,246,249) 37.8% · 남색 (57,71,116) 14.4% · 연보라 (176,165,179) 11.1% · 빨강 (226,60,56) 5.9%, 잉크 69.3%. ink 0.62–23.12 x 1.25–23.12
  'item-housing-sgi': {
    w: 24,
    h: 24,
    shapes: [
      plate(12.19, '#f7f6f9'),
      ring(12.19, 10.85, 0.8, '#b0a5b3'),
      { t: 'rect', x: 5.9, y: 6.2, w: 10.5, h: 3.4, rx: 1.7, fill: '#e23c38' },
      { t: 'rect', x: 6.6, y: 11.8, w: 11.6, h: 7, rx: 2.6, fill: '#394774' },
    ],
  },
  // 신차(신한카드 결제) 카드 앞면 → 파란 단색 판 + 아래 중간 파랑 띠 + 짙은 두께면 + 밝은 사각·막대(브랜드 마크 없음).
  // k: 파랑 (104,153,248) 25.6% · 밝은 (203,225,251) 7.4% · 중간 파랑 (139,168,223) 7.1% · 짙은 파랑 (49,87,162) 5.7%, 잉크 45.7%. ink 5.0–18.75 x 2.5–21.25
  'item-car-new-card': { w: 24, h: 24, shapes: cardPlate(18.75, '#6899f8', '#8ba8df', 2.2, '#31579f', 2.3, '#cbe1fb') },
  // 그린 MY CAR(신한카드 결제) 카드 앞면 → 초록 단색 판. k: 초록 (49,176,125) 26.0% · 중간 초록 (104,185,153) 8.1% · 밝은 (185,237,213) 6.7% · 짙은 초록 (12,78,49) 4.8%, 잉크 45.7%. ink 5.0–18.75 x 2.5–21.88
  'item-car-green-card': { w: 24, h: 24, shapes: cardPlate(19.38, '#31b07d', '#68b999', 4.0, '#0c4e31', 2.0, '#b9edd5') },
  // 'MY+' 상품 표식 판 → 흰 달력 판(파란 머리띠·고리) + 회색 막대 2 + 짙은 밑줄(글자 없음).
  // k: 흰색 (225,227,242) 29.4% · 파랑 (113,157,243) 9.7% · 회색 (165,168,182) 8.2% · 짙은 남회색 (68,83,122) 6.1%, 잉크 53.4%. ink 2.5–21.25 x 3.12–20.62
  'item-special-myplus': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 2.5, y: 4.6, w: 18.75, h: 16, rx: 1.6, fill: '#e1e3f2' },
      { t: 'rect', x: 2.5, y: 4.6, w: 18.75, h: 3.2, rx: 1.4, fill: '#719df3' },
      { t: 'rect', x: 2.5, y: 6.2, w: 18.75, h: 1.6, fill: '#719df3' },
      { t: 'rect', x: 6.3, y: 3.1, w: 1.3, h: 3, rx: 0.65, fill: '#719df3' },
      { t: 'rect', x: 16.1, y: 3.1, w: 1.3, h: 3, rx: 0.65, fill: '#719df3' },
      { t: 'rect', x: 6, y: 11.4, w: 10, h: 2.0, rx: 1.0, fill: '#a5a8b6' },
      { t: 'rect', x: 6, y: 15.0, w: 6.5, h: 2.0, rx: 1.0, fill: '#a5a8b6' },
      { t: 'rect', x: 2.5, y: 19.6, w: 18.75, h: 1.0, rx: 0.5, fill: '#44537a' },
    ],
  },
  // 서울보증보험 로고 원판(특화대출) → 주택자금 판과 같은 방식.
  // k: 흰색 (247,246,249) 39.1% · 남색 (60,73,115) 16.3% · 연보라 (179,165,179) 10.5% · 빨강 (226,59,57) 5.9%, 잉크 71.7%. ink 0.62–23.12 x 0.62–23.12
  'item-special-sgi': {
    w: 24,
    h: 24,
    shapes: [
      plate(11.87, '#f7f6f9'),
      ring(11.87, 10.95, 0.7, '#b3a5b3'),
      { t: 'rect', x: 5.9, y: 5.9, w: 10.5, h: 3.4, rx: 1.7, fill: '#e23c38' },
      { t: 'rect', x: 6.6, y: 11.4, w: 11.6, h: 7.4, rx: 2.6, fill: '#3c4973' },
    ],
  },
  // 군인 인물(군모·얼굴 면) + 체크 배지 → 초록 둥근 몸판 + 짙은 띠 + 밝은 원(얼굴 없음) + 연초록 띠 + 초록 원 배지(흰 체크).
  // k: 초록 (19,129,40) 20.2% · 연초록 (91,192,101) 8.1% · 밝은 (221,223,212) 6.4% · 짙은 회록 (73,108,92) 6.3%, 잉크 40.9%. ink 3.12–22.5 x 1.88–21.88
  'item-special-soldier': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 3.3, y: 13.4, w: 13.2, h: 8.4, rx: 4.0, fill: '#13812a' },
      { t: 'rect', x: 3.3, y: 16.2, w: 13.2, h: 1.9, fill: '#496c5c' },
      { t: 'circle', cx: 10, cy: 8.9, r: 3.2, fill: '#dddfd4' },
      { t: 'rect', x: 4.8, y: 1.9, w: 10.4, h: 4.4, rx: 2.2, fill: '#5bc065' },
      { t: 'circle', cx: 17.7, cy: 16.9, r: 4.75, fill: '#13812a' },
      { t: 'path', d: 'M15.5 16.9 L17.1 18.5 L20 15.4', stroke: '#ffffff', sw: 1.3 },
    ],
  },
  // 은행 로고 원판 + 순환 화살표 → 회색 고리 둘(밝은 화살촉) + 파란 원판 + 남색 안 원(로고 없음).
  // k: 파랑 (8,54,194) 11.8% · 남색 (21,37,91) 8.0% · 회색 (84,90,106) 7.8% · 밝은 회색 (163,168,181) 4.7%, 잉크 32.2%. ink 2.5–21.25 x 2.5–21.25
  'item-special-swap': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'path', d: 'M3.836 14.794 A8.55 8.55 0 0 1 14.794 3.836', stroke: '#545a6a', sw: 1.3 },
      { t: 'path', d: 'M19.904 8.946 A8.55 8.55 0 0 1 8.946 19.904', stroke: '#545a6a', sw: 1.3 },
      { t: 'path', d: 'M13.4 1.3 L18.9 4.2 L13.6 6.9 Z', fill: '#a3a8b5' },
      { t: 'path', d: 'M10.3 17.0 L5.0 19.8 L10.2 22.6 Z', fill: '#a3a8b5' },
      { t: 'circle', cx: 11.87, cy: 11.87, r: 5.6, fill: '#0836c2' },
      { t: 'circle', cx: 11.87, cy: 11.87, r: 2.9, fill: '#152561' },
    ],
  },
  // '땡겨요' 제휴 앱 로고(피자 조각) → 동심원 넷(갈색 테·주황·올리브·노랑, 조각 모양 없음).
  // k: 노랑 (248,203,100) 14.2% · 주황 (234,111,50) 11.7% · 갈색 (70,48,27) 5.8% · 올리브 (151,132,57) 5.1%, 잉크 36.8%. ink 2.5–21.25 x 1.88–21.88
  'item-biz-ddangyo': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'circle', cx: 11.87, cy: 11.88, r: 8.2, fill: '#46301b' },
      { t: 'circle', cx: 11.87, cy: 11.88, r: 7.53, fill: '#ea6f32' },
      { t: 'circle', cx: 11.87, cy: 11.88, r: 5.94, fill: '#978439' },
      { t: 'circle', cx: 11.87, cy: 11.88, r: 5.11, fill: '#f8cb64' },
    ],
  },
  // 간편결제사 로고(초록 사각 + N) → 초록 둥근 사각 + 중간색 윗줄 + 짙은 밑줄 + 흰 가로 막대 2(글자 없음).
  // k: 초록 (8,196,92) 34.0% · 흰색 (231,252,239) 7.6% · 중간 초록 (136,208,168) 3.9% · 짙은 회색 (76,85,94) 1.9%, 잉크 47.4%. ink 3.12–20.0 x 3.75–20.62
  'item-biz-naverpay': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'rect', x: 3.12, y: 3.75, w: 16.88, h: 16.88, rx: 1.3, fill: '#08c45c' },
      { t: 'rect', x: 3.12, y: 3.75, w: 16.88, h: 0.7, rx: 0.35, fill: '#88d0a8' },
      { t: 'rect', x: 3.12, y: 19.95, w: 16.88, h: 0.67, rx: 0.33, fill: '#4c555e' },
      { t: 'rect', x: 6.75, y: 8.5, w: 9.6, h: 2.9, rx: 1.45, fill: '#e7fcef' },
      { t: 'rect', x: 6.75, y: 12.9, w: 9.6, h: 2.9, rx: 1.45, fill: '#e7fcef' },
    ],
  },
  // 간편결제사 로고 마크 → 겹친 파란 원 둘 + 겹친 곳 남색 + 회청 테(마크 모양 없음).
  // k: 파랑 (64,129,242) 13.1% · 진파랑 (29,74,234) 11.9% · 남색 (12,37,103) 3.8% · 회청 (75,106,160) 2.7%, 잉크 31.5%. ink 3.12–20.0 x 3.75–20.0
  'item-biz-toss': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'circle', cx: 9.0, cy: 9.6, r: 5.9, fill: '#4081f2' },
      { t: 'path', d: 'M3.6 9.6 A5.4 5.4 0 1 0 14.4 9.6 A5.4 5.4 0 1 0 3.6 9.6', stroke: '#4b6aa0', sw: 0.5 },
      { t: 'circle', cx: 14.6, cy: 14.6, r: 5.2, fill: '#1d4aea' },
      { t: 'circle', cx: 12.0, cy: 12.1, r: 1.9, fill: '#0c2567' },
    ],
  },
  // 간편결제사 로고(노란 원 + 말풍선 + 'pay') → 노란 원판 + 연노랑 가장자리 띠 + 짙은 둥근 막대(말풍선·글자 없음).
  // k: 노랑 (250,232,5) 48.0% · 짙은 갈색 (75,64,16) 9.8% · 연노랑 (221,209,112) 6.6% · 황갈 (158,145,32) 5.5%, 잉크 69.9%. ink 0.62–23.12 x 0.62–23.12
  'item-biz-kakaopay': {
    w: 24,
    h: 24,
    shapes: [
      { t: 'circle', cx: 11.87, cy: 11.87, r: 11.0, fill: '#fae805' },
      ring(11.87, 10.65, 0.7, '#ddd170'),
      { t: 'rect', x: 6, y: 9.65, w: 11.8, h: 4.5, rx: 2.25, fill: '#4b4010' },
      { t: 'rect', x: 8.4, y: 15.4, w: 7, h: 1.4, rx: 0.7, fill: '#9e9120' },
    ],
  },
}

const n = (v: number) => String(Math.round(v * 1000) / 1000)

/** 도형 하나 → SVG 요소 문자열(파일 생성용 — 앱 렌더는 SolProductLoanNeutral.tsx 가 같은 데이터를 React 요소로 그린다) */
function shapeMarkup(s: LoanNeutralShape): string {
  switch (s.t) {
    case 'circle':
      return `<circle cx="${n(s.cx)}" cy="${n(s.cy)}" r="${n(s.r)}" fill="${s.fill}"${s.opacity !== undefined ? ` opacity="${n(s.opacity)}"` : ''}/>`
    case 'ellipse':
      return `<ellipse cx="${n(s.cx)}" cy="${n(s.cy)}" rx="${n(s.rx)}" ry="${n(s.ry)}" fill="${s.fill}"/>`
    case 'rect': {
      const rot = s.rotate ? ` transform="rotate(${n(s.rotate)} ${n(s.x + s.w / 2)} ${n(s.y + s.h / 2)})"` : ''
      return `<rect x="${n(s.x)}" y="${n(s.y)}" width="${n(s.w)}" height="${n(s.h)}"${s.rx ? ` rx="${n(s.rx)}"` : ''} fill="${s.fill}"${rot}/>`
    }
    case 'path':
      return s.stroke
        ? `<path d="${s.d}" fill="none" stroke="${s.stroke}" stroke-width="${n(s.sw ?? 1)}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${s.d}" fill="${s.fill ?? 'none'}"/>`
  }
}

/** public/sol/product-loan/<name>.svg 내용 */
export function loanNeutralSvg(name: LoanNeutralName): string {
  const a = LOAN_NEUTRAL[name]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(a.w)}" height="${n(a.h)}" viewBox="0 0 ${n(a.w)} ${n(a.h)}">${a.shapes.map(shapeMarkup).join('')}</svg>\n`
}
