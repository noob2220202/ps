// SolProductDiscoverNeutralData — 모든상품 > 발견 탭의 '중립 대체' 그림 데이터(도형 목록·자리·실측 색 면적).
//   왜 중립인가: 은행 로고(동전·카드 위 'S' 마크), 카드 앞면(신한카드 Air One 썸네일), 캐릭터(안경 쓴 어르신 얼굴)는 영상에서
//   잘라 쓰지 않는다(에셋 규칙) → 같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 납작한 도형(사각·원)으로 바꾼다.
//   로고 모양·얼굴·안경·글자·카드 무늬는 옮기지 않는다. 일반 아이콘(타일·칩·화살표·검색 글리프)은 여기 없다 — 영상 크롭
//   (spec/product-discover.assets.json kind 'crop', SolArt 'product-discover.*').
//   출처: 예전 손그림 초안 icons-work/discover/src(DiscoverIconWelcomeDeposit · DiscoverIconChipRetire · DiscoverIconAirOneCard ·
//   DiscoverIconCompareCard)를 출발점으로, 초안이 따라 그렸던 세부(로고 대신 넣은 고리, 안경, 카드 칩·비스듬한 카드)는 빼고
//   아래 실측 면적에 맞춰 다시 잡았다. Air One 판 색 띠는 처음엔 카드 탭 초안(119.0초 큰 판의 열 프로파일)을 빌려 썼으나, 띠 넓이가
//   이 썸네일과 달라 검증 1라운드 뒤 이 썸네일(75.26–75.90초)의 열 프로파일로 다시 잡았다(WITH_AIRONE 주석).
//   근거(색 군집·면적): 정지 구간 중앙값에서 바탕(타일 (23,28,41) · 칩 (23,28,41) · 카드 (10,15,28))과 채널 최대차 > 40 인 화소를
//   k-means(4~5 군집)로 나눈 넓이(CSS px² = frame 화소 수 / 2.56). 좌표는 전부 칸(상자) 기준 CSS px.
//   이 데이터 하나로 SolProductDiscoverNeutral.tsx(React SVG — 화면이 쓰는 것)와 public/sol/product-discover/{zone-welcome,cmp-card,
//   chip-retire,with-airone}.svg(스펙 kind 'neutral' 파일 — SolArt 레지스트리·대조표용 정적 사본)를 함께 만든다 — 둘은 같은 그림이다.
//   투명 바탕(칸의 CSS 타일·칩 바탕이 비친다).

export type DiscoverNeutralStop = readonly [offset: number, color: string]

export type DiscoverNeutralShape =
  | { readonly t: 'rect'; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly r?: number; readonly fill: string }
  | { readonly t: 'circle'; readonly cx: number; readonly cy: number; readonly r: number; readonly fill: string }
  /** 왼→오른 선형 그라데이션 띠로 칠한 둥근 사각(카드 판) */
  | {
      readonly t: 'bands'
      readonly x: number
      readonly y: number
      readonly w: number
      readonly h: number
      readonly r: number
      readonly stops: readonly DiscoverNeutralStop[]
    }

export interface DiscoverNeutralArtSpec {
  /** 칸 크기(viewBox, CSS px) */
  readonly w: number
  readonly h: number
  readonly shapes: readonly DiscoverNeutralShape[]
}

export type DiscoverNeutralName = 'zone-welcome' | 'cmp-card' | 'chip-retire' | 'with-airone'

/** 특화 ZONE '슈퍼SOL 웰컴 정기예금' 타일 48(72.0초 #1259–#1268) — 파란 통장 판 + 은행 로고 동전 → 로고 없는 판 + 흰 원.
 *  실측: 잉크 bbox 칸 기준 x 9.49–38.24 · y 12.70–35.83 (28.75x23.13, 넓이 660.2).
 *  색 면적: 연파랑 #699cf9 371.1(56%) ⇔ 우리 371.6 · 파랑 #256bf6 147.3 + 가장자리 남색 #253b6d 66.0 = 213.3(32%) ⇔ 216.7 ·
 *  흰 동전 #d1e2f9 75.8(11.5%) ⇔ 75.4 (원 r 4.9). 연파랑 무게중심 y 25.21 · 파랑 20.22 → 연파랑 띠를 가운데(17.4–32.95)에, 파랑은
 *  위 4.7 · 아래 2.85 로 남김. 동전 중심 (24.12, 25.19). 로고 모양('S' 무늬)은 옮기지 않는다. */
const ZONE_WELCOME: DiscoverNeutralArtSpec = {
  w: 48,
  h: 48,
  shapes: [
    { t: 'rect', x: 9.5, y: 12.7, w: 28.75, h: 23.1, r: 0.9, fill: '#256bf6' },
    { t: 'rect', x: 9.5, y: 17.4, w: 28.75, h: 15.55, fill: '#699cf9' },
    { t: 'circle', cx: 24.12, cy: 25.19, r: 4.9, fill: '#d1e2f9' },
  ],
}

/** 상품 비교하기 '카드' 타일 48(79.95초 #1417–#1418) — 뒤 은색 카드 + 앞 파란 카드(은행 로고) → 로고 없는 사각 두 장.
 *  실측: 잉크 bbox x 9.49–36.99 · y 11.00–34.75 (넓이 505.5).
 *  색 면적: 파랑 #487afc 278.1 + 짙은 파랑 #496ac5 70.7 = 348.8(69%) ⇔ 앞 판 21.3x16.2 = 345.1(아래 3.3 띠 짙은 파랑 70.3) ·
 *  뒤 판 = 회흑 #474b61 64.5(12.8%) ⇔ 띠 65.4 + 은회색 #d6ddf2 55.9 · #8e94b0 36.3 = 92.2(18.2%) ⇔ 93.9 (두 색 면적 가중 평균 #bcc3db).
 *  자리: 앞 판 = 파랑 군집 5~95% 범위(x 15.43–36.68 · y 18.18–34.43), 뒤 판 = 회색 군집 범위(x 11.68–33.5 · y 12.56–28.18).
 *  비스듬한 카드 각도·IC 칩·로고는 옮기지 않는다. */
const CMP_CARD: DiscoverNeutralArtSpec = {
  w: 48,
  h: 48,
  shapes: [
    { t: 'rect', x: 11.7, y: 12.6, w: 21.8, h: 15.6, r: 1, fill: '#bcc3db' },
    { t: 'rect', x: 11.7, y: 14.3, w: 21.8, h: 3.0, fill: '#474b61' },
    { t: 'rect', x: 15.4, y: 18.2, w: 21.3, h: 16.2, r: 1, fill: '#487afc' },
    { t: 'rect', x: 15.4, y: 31.1, w: 21.3, h: 3.3, fill: '#496ac5' },
  ],
}

/** 요즘 내 관심사는? '은퇴' 칩 아이콘 20(74.36–74.73초 #1308–#1312, 비활성 칩 (23,28,41) 위) — 안경 쓴 어르신 + 지팡이 →
 *  원(머리) + 둥근 사각(몸) + 막대. 실측: 잉크 bbox x 1.97–16.97 · y 2.33–17.33 (넓이 125.0).
 *  색 면적: 보라 #7877f0 42.2(34%) ⇔ 몸 40.6 · 살구 #ecd8da 38.3(31%) + 안경·가장자리 회보라 #897d87 20.7 의 절반 = 48.6 ⇔ 머리 원 48.5
 *  (r 3.93 — 안경은 얼굴 부품이라 그리지 않고 그 넓이를 머리에 넣음) · 짙은 남보라 #393877 23.8(19%) ⇔ 몸 오른쪽 그늘 12.2 + 지팡이 8.5.
 *  자리: 머리 중심 = 살구 무게중심 (9.50, 6.83), 몸 = 보라 군집 범위(x 3.75–14.56 · y 10.99–15.77 → 밑을 잉크 끝 17.33 까지). */
const CHIP_RETIRE: DiscoverNeutralArtSpec = {
  w: 20,
  h: 20,
  shapes: [
    { t: 'rect', x: 3.6, y: 10.9, w: 9.0, h: 6.4, r: 2.6, fill: '#7877f0' },
    { t: 'rect', x: 10.7, y: 10.9, w: 1.9, h: 6.4, fill: '#393877' },
    { t: 'rect', x: 14.9, y: 11.3, w: 1.4, h: 6.05, r: 0.7, fill: '#393877' },
    { t: 'circle', cx: 9.5, cy: 6.83, r: 3.93, fill: '#ecd8da' },
  ],
}

/** 함께하면 좋은 상품 '신한카드 Air One 신한카드' 맨 아이콘 24(75.26–75.90초 #1328–#1333) — 세로 카드 썸네일(카드 앞면) →
 *  같은 자리·같은 색 띠 넓이의 납작한 둥근 사각(판 글자·로고·IC 칩·무늬는 없다).
 *  실측(검증 1라운드 뒤 다시 잼 — 이 썸네일 자체의 열 프로파일, 정지 구간 채널별 중앙값, 카드 가운데 줄 y 486–504 평균, CSS px):
 *    왼변 반값 35.95 · 하늘색 #09c5f6(37.5–45, 왼끝 0.6 칸은 조금 옅은 #29bce5) → 남색 경계 45.6 · 남색 #033ca3(46.2–48.4, 위 #0b2c93 →
 *    아래 #0353ac 로 조금 밝아짐) → 연보라 경계 48.75 · 연보라 #8aa3d5(48.75–49.4) → 49.6 부터 바탕에 가까운 짙은 남색 가장자리
 *    #0c152a(49.7–50.6) · 끝 50.6. 세로: 윗변 반값 482.92 · 밑변 506.81(23.9).
 *  칸 기준(영상 칸 왼변 31.76, 하네스 칸 왼변 31.80 — 같은 칸): x 4.15–18.8(14.65), 띠 경계 0.659(하늘→남) · 0.874(남→연보라) ·
 *  0.932(연보라→가장자리). 세로는 칸 0–24(영상 카드가 칸 위로 0.3 넘침 — 칸 안으로 자름).
 *  예전 값(카드 탭 큰 판 plate-credit-13 의 열 프로파일, x 3.86–18.86 · 흰 띠 0.84–0.876 · 회흑 띠 0.88–1)은 이 썸네일과 띠 넓이가 달라
 *  보이는 잉크가 오른쪽에서 0.6–1.0 좁았다(검증 1라운드 #1328–#1333: 앱 잉크 x 36.0–49.0 ⇔ 영상 36.25–50.62). */
const WITH_AIRONE: DiscoverNeutralArtSpec = {
  w: 24,
  h: 24,
  shapes: [
    {
      t: 'bands',
      x: 4.15,
      y: 0,
      w: 14.45,
      h: 24,
      r: 0.8,
      stops: [
        [0, '#29bce5'],
        [0.04, '#29bce5'],
        [0.045, '#09c5f6'],
        [0.657, '#09c5f6'],
        [0.676, '#033ca3'],
        [0.868, '#033ca3'],
        [0.876, '#8aa3d5'],
        [0.917, '#8aa3d5'],
        [0.925, '#0c152a'],
        [1, '#0c152a'],
      ],
    },
  ],
}

export const DISCOVER_NEUTRAL: Readonly<Record<DiscoverNeutralName, DiscoverNeutralArtSpec>> = {
  'zone-welcome': ZONE_WELCOME,
  'cmp-card': CMP_CARD,
  'chip-retire': CHIP_RETIRE,
  'with-airone': WITH_AIRONE,
}
