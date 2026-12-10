// SolProductCardNeutralData — 모든상품 > 카드 탭의 '중립 대체' 그림 데이터(카드 앞면 판 70장 + 빈 칸 1 · 프로모 배너 그림 1).
//   왜 중립인가: 카드 앞면(상품 카드 실물 디자인)·은행 로고·캐릭터가 든 배너 그림은 영상에서 잘라 쓰지 않는다(에셋 규칙) →
//   같은 자리·같은 크기·주요 색·색 면적 비율만 맞춘 독창 그림. 로고·글자·캐릭터 얼굴·카드 무늬는 옮기지 않는다.
//   일반 아이콘(점프 타일·헤더·칩 글리프·띠 저울·꺾쇠)은 여기 없다 — 영상 크롭(spec/product-card.assets.json kind 'crop', SolArt.ts).
//
//   출처: icons-work/card 초안(SolProductCardIconData.ts · mapping.json)의 판 데이터를 키만 SolArt 이름('plate-<섹션>-<번호>')으로 바꿔 옮김.
//     판 측정(초안): 판 자리(CSS x 19.75~71.75, 52x82)를 잘라 Lab k-means(k=3) 대표색으로 선형 그라데이션(각도 0=위→아래,
//     90=왼→오른, 180=아래→위, 270=오른→왼)의 정지점을 맞추고, 필요하면 큰 색면 도형 1개(사각·원·타원·다각형·테두리)만 더함.
//     줄 끝 주석 = 섹션·번호 · 기준 자리 y(이 작업에서 다시 잰 판 윗변, 스펙 cssBox) · 초안 근거 프레임(초)·프레임 대조 평균색 ΔE2000.
//   앞으로 스크롤(117.5~129초)에선 썸네일이 늦게 떠 빈 자리로 지나간 14장 중 13장은 되돌아 스크롤(131.3~134초) 프레임에서 그림이 보여
//   그 프레임으로 쟀다. 끝까지 안 뜬 1장('신한카드 처음 체크 (마이멜로디)', 체크 13)은 CARD_PLATE_BLANK(빈 칸, 그림 파일 없음).
//   같은 데이터로 만든 SVG 파일: public/sol/product-card/plate-*.svg · banner-art.svg (SolArt 키 'product-card.plate-…' — kind 'neutral', mask).
//   이 표와 SVG 는 같은 값이다(scratch 생성기 gen_neutral_svg.mts 가 이 파일을 읽어 SVG 를 쓴다).

/** 그라데이션 정지점: [오프셋 0..1, 색] */
export type CardPlateStop = readonly [offset: number, color: string]

/** 바탕: 단색 문자열 또는 선형 그라데이션(angle 0 = 위→아래, 90 = 왼→오른; 판 대각까지 꽉 차게) */
export type CardPlateFill = string | { readonly kind: 'linear'; readonly angle: number; readonly stops: readonly CardPlateStop[] }

/** 선택적 큰 색면 도형 1개 (판 좌표계 52x82). rim = 판 가장자리 테두리(폭 width), ellipse 는 외곽선 선택 */
export type CardPlateShape =
  | { readonly kind: 'rect'; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rx?: number; readonly color: string }
  | { readonly kind: 'circle'; readonly cx: number; readonly cy: number; readonly r: number; readonly color: string }
  | {
      readonly kind: 'ellipse'
      readonly cx: number
      readonly cy: number
      readonly rx: number
      readonly ry: number
      readonly color: string
      readonly stroke?: string
      readonly strokeWidth?: number
    }
  | { readonly kind: 'polygon'; readonly points: string; readonly color: string }
  | { readonly kind: 'rim'; readonly width: number; readonly color: string }

export interface CardPlateSpec {
  readonly orientation: 'portrait'
  readonly fill: CardPlateFill
  readonly shape?: CardPlateShape
  /** 영상에서 카드 그림이 끝내 안 보인 빈 칸 — 아무것도 그리지 않는다(자리만) */
  readonly blank?: true
}

export type CardPlateSection = 'credit' | 'check' | 'premium'

export interface CardPlateRow {
  /** SolArt 이름(키 'product-card.<art>') — 빈 칸이면 null */
  readonly art: string | null
  /** megamenu_data card_a/card_b JSON 의 name 그대로 */
  readonly card: string
  readonly section: CardPlateSection
  /** 섹션 안 순번(1부터, JSON n) */
  readonly n: number
  readonly spec: CardPlateSpec
}

/** 판 상자(CSS px): 52x82 — Section v2 판 칸(116.8초 x 19.8~71.8). 모서리 2.75 = 초안 실측(119.0초 Air One 가장자리);
 *  Section v2 칸은 r2 로 자르므로 화면에선 둘 중 큰 2.75 가 보인다. */
export const CARD_PLATE_BOX = { w: 52, h: 82, r: 2.75 } as const

/** 빈 칸(체크 13 '신한카드 처음 체크 (마이멜로디)'): 앞으로 126.4~126.9초·되돌아 132.225·132.258초 모두 판 자리가 페이지 바탕(10,15,28)뿐 */
export const CARD_PLATE_BLANK: CardPlateSpec = { orientation: 'portrait', fill: 'none', blank: true }

/** 카드 71장(신용 34 · 체크 32 · 프리미엄 5) 순서 그대로 */
export const CARD_PLATE_ROWS: readonly CardPlateRow[] = [
  { art: 'plate-credit-01', card: '신한카드 SOL Plan+', section: 'credit', n: 1, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 67.5, stops: [[0.1, '#afb0bc'], [0.5, '#07070c']] } } }, // 신용 1 · 기준 자리 y 265.04 · 115.5초 · ΔE 2.8
  { art: 'plate-credit-02', card: 'SOL메이트 신한카드 SOL Plan+', section: 'credit', n: 2, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 22.5, stops: [[0.101, '#3e3d3e'], [0.524, '#191923'], [0.872, '#393a42']] } } }, // 신용 2 · 기준 자리 y 378.67 · 115.5초 · ΔE 0.1
  { art: 'plate-credit-03', card: '신한카드 SOL Plan', section: 'credit', n: 3, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.102, '#b1becd'], [0.507, '#bdd9ff'], [0.636, '#85b0ee'], [0.68, '#002578'], [0.956, '#40495e']] } } }, // 신용 3 · 기준 자리 y 177.76 · 116.2초 · ΔE 0.3
  { art: 'plate-credit-04', card: 'SOL메이트 신한카드 SOL Plan', section: 'credit', n: 4, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#a1cee9'], [1, '#2d7cd6']] }, shape: { kind: 'polygon', points: '52,41.94 28.86,82 17.38,82 52,22.04', color: '#0c1b3f' } } }, // 신용 4 · 기준 자리 y 292.14 · 116.2초 · ΔE 1.6 — 위 하늘색 → 아래 파랑 + 오른쪽 아래로 뻗는 짙은 남색 사선 띠 1개(빛살이 모이는 어두운 면 자리, 방향 120도·폭 10, 띠 위치·폭 격자 탐색)
  { art: 'plate-credit-05', card: '신한카드 Hi-Point Plan+', section: 'credit', n: 5, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0.098, '#b4899d'], [0.491, '#5f1c3e'], [0.956, '#ad8e9d']] } } }, // 신용 5 · 기준 자리 y 405.88 · 116.5초 · ΔE 0.1
  { art: 'plate-credit-06', card: '스타벅스 신한카드', section: 'credit', n: 6, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#35aa9b'], [1, '#279387']] } } }, // 신용 6 · 기준 자리 y 520.25 · 116.2초 · ΔE 1.7
  { art: 'plate-credit-07', card: '신한카드 Simple Plan+', section: 'credit', n: 7, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0.2, '#c4c6cb'], [0.7, '#4d5b6f']] } } }, // 신용 7 · 기준 자리 y 287.15 · 117.8초 · ΔE 3.9
  { art: 'plate-credit-08', card: '신한카드 Discount Plan+', section: 'credit', n: 8, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 315, stops: [[0.157, '#84a4b4'], [0.45, '#05057e'], [0.575, '#190db1'], [0.843, '#788db6']] } } }, // 신용 8 · 기준 자리 y 170.7 · 132.910초(되돌아 스크롤 out_0048) y171.2 · ΔE 0.1
  { art: 'plate-credit-09', card: 'Point Plan+ 신용카드', section: 'credit', n: 9, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#050609'], [0.05, '#050609'], [0.05, '#d6d7d8'], [0.122, '#d6d7d8'], [0.122, '#050609'], [0.168, '#050609'], [0.24, '#0e428a'], [0.313, '#050609'], [0.648, '#050609'], [0.722, '#0e428a'], [0.796, '#050609'], [0.879, '#050609'], [0.879, '#d6d7d8'], [0.933, '#d6d7d8'], [0.933, '#050609'], [1, '#050609']] } } }, // 신용 9 · 기준 자리 y 499.31 · 117.8초 · ΔE 0.7 — 검정 판 + 위·아래 밝은 회색 띠(글자 줄 자리, 줄별 회색 비율 합 = 띠 높이) + 가운데 두 파랑 띠(필기체 자리, 줄별 파랑 비율 무게중심·합에 맞춘 삼각 정점)
  { art: 'plate-credit-10', card: '신한카드 ECO Plan', section: 'credit', n: 10, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 112.5, stops: [[0.15, '#f7936b'], [0.32, '#c1b48b'], [0.49, '#72bdd0'], [0.66, '#b4b296'], [0.84, '#fa9468']] } } }, // 신용 10 · 기준 자리 y 381.22 · 132.910초(되돌아 스크롤 out_0048) y380.0 · ΔE 0.3
  { art: 'plate-credit-11', card: '신한카드 EVerywhere', section: 'credit', n: 11, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 135, stops: [[0, '#683623'], [1, '#002142']] }, shape: { kind: 'rect', x: 3, y: 30, w: 26, h: 44, color: '#aa949a' } } }, // 신용 11 · 기준 자리 y 269.52 · 132.877초(되돌아 스크롤 out_0047) y270.0 · ΔE 1.1 — 어두운 판(왼쪽 아래 붉은 갈색 빛 → 오른쪽 위 남색 빛) + 왼쪽 아래 큰 흰 글자 자리 사각 1개(색 = 그 자리 평균)
  { art: 'plate-credit-12', card: 'Mr.Life 신용카드', section: 'credit', n: 12, spec: { orientation: 'portrait', fill: '#ce1002' } }, // 신용 12 · 기준 자리 y 463.38 · 118.4초 · ΔE 2.4
  { art: 'plate-credit-13', card: '신한카드 Air One', section: 'credit', n: 13, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 90, stops: [[0, '#04c5f7'], [0.62, '#0dc3f1'], [0.626, '#0a43a8'], [0.66, '#013daa'], [0.75, '#013daa'], [0.836, '#013390'], [0.84, '#f4fbfb'], [0.876, '#f4fbfb'], [0.88, '#15181f'], [0.915, '#15181f'], [0.92, '#0c1d3e'], [1, '#08101f']] } } }, // 신용 13 · 기준 자리 y 227.7 · 119.0초 · ΔE 0.2
  { art: 'plate-credit-14', card: '신한카드 Haru (Hoshino Resorts)', section: 'credit', n: 14, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 22.5, stops: [[0.5, '#478296'], [0.7, '#a5cacf']] } } }, // 신용 14 · 기준 자리 y 333.65 · 119.1초 · ΔE 1.8
  { art: 'plate-credit-15', card: '신한카드 처음(ANNIVERSE)', section: 'credit', n: 15, spec: { orientation: 'portrait', fill: '#262422', shape: { kind: 'ellipse', cx: 26, cy: 39, rx: 20, ry: 39, color: '#8d8fa4', stroke: '#a79c83', strokeWidth: 10 } } }, // 신용 15 · 기준 자리 y 237.57 · 132.810초(되돌아 스크롤 out_0045) y238.8 · ΔE 0.9 — 검은 판 + 금색 외곽선 두른 타원(타원 고리·가운데 원판 자리, 고리 폭·안팎 색 = 영역 평균)
  { art: 'plate-credit-16', card: '신한카드 처음', section: 'credit', n: 16, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 45, stops: [[0, '#b2a8ab'], [0.3, '#e24a12'], [1, '#d6420a']] }, shape: { kind: 'rect', x: 47.6, y: 0, w: 4.4, h: 82, color: '#c6c7cf' } } }, // 신용 16 · 기준 자리 y 545.33 · 119.0초 · ΔE 2.2
  { art: 'plate-credit-17', card: 'SOL트래블 신용카드', section: 'credit', n: 17, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 225, stops: [[0.155, '#e59b7c'], [0.226, '#dad9eb'], [0.877, '#dde5e9']] } } }, // 신용 17 · 기준 자리 y 448.38 · 132.810초(되돌아 스크롤 out_0045) y448.1 · ΔE 0.1
  { art: 'plate-credit-18', card: '신한카드 Edu Plan+', section: 'credit', n: 18, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#a6cde6'], [1, '#8fc4e6']] } } }, // 신용 18 · 기준 자리 y 412.02 · 119.5초 · ΔE 1.4
  { art: 'plate-credit-19', card: '신한 모두의카드', section: 'credit', n: 19, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#2fafcf'], [0.138, '#2fafcf'], [0.138, '#2e606e'], [0.313, '#2e606e'], [0.313, '#4b9cb3'], [0.453, '#4b9cb3'], [0.453, '#255866'], [0.64, '#255866'], [0.64, '#98a5ab'], [1, '#98a5ab']] }, shape: { kind: 'rim', width: 2, color: '#cdcbd0' } } }, // 신용 19 · 기준 자리 y 160.86 · 120.0초 · ΔE 0.8
  { art: 'plate-credit-20', card: '국민내일배움 Simple', section: 'credit', n: 20, spec: { orientation: 'portrait', fill: '#f3f3f3' } }, // 신용 20 · 기준 자리 y 266.5 · 120.0초 · ΔE 2.5
  { art: 'plate-credit-21', card: 'Deep Oil 신용카드', section: 'credit', n: 21, spec: { orientation: 'portrait', fill: '#2e2a2c' } }, // 신용 21 · 기준 자리 y 373.05 · 120.0초 · ΔE 0.5
  { art: 'plate-credit-22', card: '신한카드 Point Plan', section: 'credit', n: 22, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#77bdda'], [0.35, '#e9efe0'], [1, '#b2d4db']] } } }, // 신용 22 · 기준 자리 y 478.5 · 120.0초 · ΔE 0.3
  { art: 'plate-credit-23', card: 'Air Platinum# 신용카드', section: 'credit', n: 23, spec: { orientation: 'portrait', fill: '#e1e0e1', shape: { kind: 'rect', x: 6.2, y: 6.5, w: 40, h: 68, color: '#b1bdd1' } } }, // 신용 23 · 기준 자리 y 241.5 · 120.5초 · ΔE 1.0
  { art: 'plate-credit-24', card: '주거래 신용카드', section: 'credit', n: 24, spec: { orientation: 'portrait', fill: '#39487e', shape: { kind: 'rect', x: 3.5, y: 3.2, w: 42.5, h: 74.2, color: '#e1dfdc' } } }, // 신용 24 · 기준 자리 y 347.83 · 120.5초 · ΔE 2.6
  { art: 'plate-credit-25', card: '집 신용카드', section: 'credit', n: 25, spec: { orientation: 'portrait', fill: '#7dae2a' } }, // 신용 25 · 기준 자리 y 453.39 · 120.5초 · ΔE 0.4
  { art: 'plate-credit-26', card: '봄', section: 'credit', n: 26, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 157.5, stops: [[0.15, '#9690c5'], [0.5, '#adb5d8'], [0.85, '#85abda']] } } }, // 신용 26 · 기준 자리 y 232.75 · 121.1초 · ΔE 0.9
  { art: 'plate-credit-27', card: '신한카드 플리', section: 'credit', n: 27, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 225, stops: [[0.5, '#7879c0'], [0.8, '#c0c995']] } } }, // 신용 27 · 기준 자리 y 338.63 · 121.1초 · ΔE 1.5
  { art: 'plate-credit-28', card: 'Deep On Platinum+', section: 'credit', n: 28, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 45, stops: [[0, '#491c45'], [0.6, '#2e062d']] } } }, // 신용 28 · 기준 자리 y 444.75 · 121.1초 · ΔE 1.6
  { art: 'plate-credit-29', card: 'Deep Store 신용카드', section: 'credit', n: 29, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0.15, '#edb3d3'], [0.5, '#e345ba'], [0.7, '#2f162c']] } } }, // 신용 29 · 기준 자리 y 550.87 · 121.1초 · ΔE 3.9
  { art: 'plate-credit-30', card: 'Deep Taking 신용카드', section: 'credit', n: 30, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0.3, '#5ca3d2'], [0.5, '#7749a7'], [1, '#a72268']] } } }, // 신용 30 · 기준 자리 y 334.05 · 121.5초 · ΔE 1.6
  { art: 'plate-credit-31', card: '신한카드 Point Plan (서울시 다둥이 행복카드)', section: 'credit', n: 31, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 90, stops: [[0.073, '#aea3a0'], [0.399, '#fafbfb'], [0.933, '#ece5ea']] }, shape: { kind: 'rim', width: 0.75, color: '#d4607f' } } }, // 신용 31 · 기준 자리 y 440.25 · 121.5초 · ΔE 0.1
  { art: 'plate-credit-32', card: '신한카드 Eats More(이츠모아)', section: 'credit', n: 32, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.2, '#3f383b'], [0.55, '#b0546f'], [0.9, '#5b4249']] } } }, // 신용 32 · 기준 자리 y 545.92 · 121.5초 · ΔE 3.1
  { art: 'plate-credit-33', card: '한화이글스 신한카드', section: 'credit', n: 33, spec: { orientation: 'portrait', fill: '#f1622c' } }, // 신용 33 · 기준 자리 y 191.5 · 122.6초 · ΔE 4.0
  { art: 'plate-credit-34', card: '신한카드 국민행복', section: 'credit', n: 34, spec: { orientation: 'portrait', fill: '#fbf9f7' } }, // 신용 34 · 기준 자리 y 297.13 · 122.6초 · ΔE 3.4
  { art: 'plate-check-01', card: 'SOL LINK 신한카드 Point Plan 체크', section: 'check', n: 1, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 337.5, stops: [[0.1, '#6db6d7'], [0.532, '#bbdadc'], [0.901, '#68b8da']] } } }, // 체크 1 · 기준 자리 y 434.62 · 123.3초 · ΔE 0.1
  { art: 'plate-check-02', card: '신한 나라사랑카드 체크', section: 'check', n: 2, spec: { orientation: 'portrait', fill: '#dedcdc' } }, // 체크 2 · 기준 자리 y 184.92 · 123.8초 · ΔE 0.8
  { art: 'plate-check-03', card: '신한 모두의카드 체크', section: 'check', n: 3, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0, '#2dca2c'], [0.138, '#2dca2c'], [0.138, '#2c622c'], [0.313, '#2c622c'], [0.313, '#49ae49'], [0.453, '#49ae49'], [0.453, '#246323'], [0.64, '#246323'], [0.64, '#97a395'], [1, '#97a395']] }, shape: { kind: 'rim', width: 2, color: '#d0d1d3' } } }, // 체크 3 · 기준 자리 y 152.91 · 124.1초 · ΔE 0.6
  { art: 'plate-check-04', card: '신한카드 SOL트립앤J 체크카드', section: 'check', n: 4, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 135, stops: [[0, '#648dd1'], [1, '#8cafdd']] } } }, // 체크 4 · 기준 자리 y 267.09 · 124.1초 · ΔE 1.3
  { art: 'plate-check-05', card: '신한카드 SOL트립앤샵 체크', section: 'check', n: 5, spec: { orientation: 'portrait', fill: '#0a0b0f', shape: { kind: 'circle', cx: 25.3, cy: 45.6, r: 23.4, color: '#8eaad3' } } }, // 체크 5 · 기준 자리 y 381.43 · 124.1초 · ΔE 1.8 · 이름은 화면 글(JSON '…체크카드', 영상 #2316–#2318 '…체크')
  { art: 'plate-check-06', card: '신한카드 SOL트래블 J 체크', section: 'check', n: 6, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.45, '#f9a0a8'], [0.65, '#f6f3f4']] } } }, // 체크 6 · 기준 자리 y 182.44 · 124.7초 · ΔE 2.9
  { art: 'plate-check-07', card: 'SOL트래블 체크카드', section: 'check', n: 7, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 22.5, stops: [[0.103, '#98b4b4'], [0.518, '#a9c6c7'], [0.932, '#d09663']] } } }, // 체크 7 · 기준 자리 y 296.46 · 125.6초 · ΔE 0.1
  { art: 'plate-check-08', card: 'SOL메이트 신한카드 SOL Plan 체크', section: 'check', n: 8, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.062, '#c2c7ce'], [0.518, '#fafdfc'], [0.97, '#bfc2ca']] } } }, // 체크 8 · 기준 자리 y 389.54 · 132.326초(되돌아 스크롤 out_0031) y391.9 · ΔE 0.1
  { art: 'plate-check-09', card: '스타벅스 신한카드 체크', section: 'check', n: 9, spec: { orientation: 'portrait', fill: '#fdfcfd' } }, // 체크 9 · 기준 자리 y 256.5 · 126.1초 · ΔE 1.3
  { art: 'plate-check-10', card: '신한카드 Point Plan (체크)', section: 'check', n: 10, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 67.5, stops: [[0.108, '#aad4dd'], [0.562, '#74bcdc'], [0.703, '#b5d9df']] } } }, // 체크 10 · 기준 자리 y 362.75 · 126.1초 · ΔE 0.1
  { art: 'plate-check-11', card: '신한카드 Hey Young 체크 (포차코)', section: 'check', n: 11, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 112.5, stops: [[0.087, '#adbac7'], [0.764, '#8daabe'], [0.833, '#d2cc78']] } } }, // 체크 11 · 기준 자리 y 468.69 · 126.1초 · ΔE 0.2
  { art: 'plate-check-12', card: '신한카드 Hey Young 체크 (일반/미니언즈)', section: 'check', n: 12, spec: { orientation: 'portrait', fill: '#0068fe', shape: { kind: 'polygon', points: '0,55.4 12.2,67.6 52,67.6 52,82 0,82', color: '#292d31' } } }, // 체크 12 · 기준 자리 y 574.31 · 126.1초 · ΔE 0.6
  { art: null, card: '신한카드 처음 체크 (마이멜로디)', section: 'check', n: 13, spec: CARD_PLATE_BLANK }, // 체크 13 — — 126.7·132.225·132.258초 모두 빈 자리(카드 그림 미표시)
  { art: 'plate-check-14', card: 'GS ALL 신한카드 체크', section: 'check', n: 14, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 30, stops: [[0.2, '#faebd8'], [1, '#eeb07a']] } } }, // 체크 14 · 기준 자리 y 519.57 · 126.7초 · ΔE 2.9
  { art: 'plate-check-15', card: '신한카드 Pick I 체크카드', section: 'check', n: 15, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 292.5, stops: [[0.137, '#e6e8e8'], [0.918, '#fdfcfa']] } } }, // 체크 15 · 기준 자리 y 501.7 · 132.225초(되돌아 스크롤 out_0028) y500.6 · ΔE 0.1
  { art: 'plate-check-16', card: '신한카드 Pick E 체크카드', section: 'check', n: 16, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.098, '#df0a35'], [0.762, '#d37362'], [0.849, '#e30a31']] } } }, // 체크 16 · 기준 자리 y 419.62 · 127.2초 · ΔE 0.1
  { art: 'plate-check-17', card: '신한카드 Point Plan (체크) SOL', section: 'check', n: 17, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.107, '#7ebad3'], [0.38, '#aca7cc'], [0.885, '#92cde0']] } } }, // 체크 17 · 기준 자리 y 207.12 · 127.8초 · ΔE 0.1
  { art: 'plate-check-18', card: '카카오페이 신한 체크카드', section: 'check', n: 18, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.048, '#e6eff1'], [0.512, '#fceff1'], [0.614, '#f6d216'], [0.976, '#ecc612']] } } }, // 체크 18 · 기준 자리 y 357.69 · 132.159초(되돌아 스크롤 out_0026) y356.2 · ΔE 0.1
  { art: 'plate-check-19', card: '신한카드 처음 체크', section: 'check', n: 19, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 270, stops: [[0.072, '#dbd8dc'], [0.466, '#c7c6c7'], [0.929, '#d9d9d9']] } } }, // 체크 19 · 기준 자리 y 217.18 · 132.125초(되돌아 스크롤 out_0025) y216.9 · ΔE 0.1
  { art: 'plate-check-20', card: 'SOL글로벌 체크카드 (산리오캐릭터즈)', section: 'check', n: 20, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0, '#eaed9f'], [1, '#e491c1']] }, shape: { kind: 'rect', x: 24, y: 0, w: 28, h: 82, color: '#c3c9ce' } } }, // 체크 20 · 기준 자리 y 323.08 · 132.125초(되돌아 스크롤 out_0025) y323.1 · ΔE 0.3 — 왼쪽 세로 칸(위 분홍 → 아래 노랑: 따뜻한 색 타일 줄 자리) + 오른쪽 세로 칸 회청색(차가운 색 타일 줄 자리) 사각 1개
  { art: 'plate-check-21', card: 'SOL글로벌 U 체크카드 (쿠로미)', section: 'check', n: 21, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.06, '#b372f3'], [0.472, '#8a4f72'], [0.952, '#ae84cc']] } } }, // 체크 21 · 기준 자리 y 429.62 · 132.125초(되돌아 스크롤 out_0025) y428.8 · ΔE 0.1
  { art: 'plate-check-22', card: 'SOL글로벌 체크카드', section: 'check', n: 22, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.088, '#121e32'], [0.594, '#001431'], [0.91, '#818ce1']] } } }, // 체크 22 · 기준 자리 y 436.47 · 128.3초 · ΔE 0.1
  { art: 'plate-check-23', card: '신한카드 Point Plan 체크 서울시 다둥이 행복카드', section: 'check', n: 23, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 270, stops: [[0.071, '#e9dfe3'], [0.579, '#fcfefe'], [0.907, '#b0a6a4']] }, shape: { kind: 'rim', width: 0.75, color: '#d4607f' } } }, // 체크 23 · 기준 자리 y 208.37 · 128.8초 · ΔE 0.1
  { art: 'plate-check-24', card: 'SOL글로벌U 체크카드', section: 'check', n: 24, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.3, '#f8a00b'], [0.65, '#c7c9c8'], [0.85, '#9e2f93']] } } }, // 체크 24 · 기준 자리 y 314.59 · 128.8초 · ΔE 3.2
  { art: 'plate-check-25', card: '땡겨요 신한카드 체크', section: 'check', n: 25, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 22.5, stops: [[0.13, '#caa39c'], [0.576, '#e09986'], [0.873, '#d9bfb3']] } } }, // 체크 25 · 기준 자리 y 357.97 · 132.059초(되돌아 스크롤 out_0023) y358.1 · ΔE 0.1
  { art: 'plate-check-26', card: '서울시 청년수당 S20 체크카드', section: 'check', n: 26, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.062, '#b0d2e0'], [0.254, '#3097c5'], [0.941, '#2f9cd1']] } } }, // 체크 26 · 기준 자리 y 203.32 · 132.026초(되돌아 스크롤 out_0022) y202.5 · ΔE 0.1
  { art: 'plate-check-27', card: '중학교학생증(처음 체크)', section: 'check', n: 27, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 180, stops: [[0.3, '#181758'], [0.8, '#283494']] } } }, // 체크 27 · 기준 자리 y 304.57 · 129.3초 · ΔE 1.1
  { art: 'plate-check-28', card: '대학교 학생증체크카드', section: 'check', n: 28, spec: { orientation: 'portrait', fill: '#ecf1f7' } }, // 체크 28 · 기준 자리 y 410.23 · 129.3초 · ΔE 2.7
  { art: 'plate-check-29', card: '신한카드 SOL트래블 체크(ISIC국제학생증)', section: 'check', n: 29, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 0, stops: [[0.101, '#b6c0a9'], [0.489, '#99bacd'], [0.937, '#d5a25d']] } } }, // 체크 29 · 기준 자리 y 516.48 · 129.3초 · ΔE 0.1
  { art: 'plate-check-30', card: '신한 슈퍼 SOL 체크카드', section: 'check', n: 30, spec: { orientation: 'portrait', fill: '#021c75', shape: { kind: 'rect', x: 15, y: 28.5, w: 23.5, h: 23.5, rx: 5, color: '#0444f9' } } }, // 체크 30 · 기준 자리 y 538.38 · 129.5초 · ΔE 1.7
  { art: 'plate-check-31', card: 'CJ ONE 신한카드 체크', section: 'check', n: 31, spec: { orientation: 'portrait', fill: '#9d49f4' } }, // 체크 31 · 기준 자리 y 185.85 · 129.8초 · ΔE 2.2
  { art: 'plate-check-32', card: '체인지업 체크카드', section: 'check', n: 32, spec: { orientation: 'portrait', fill: '#2f4590', shape: { kind: 'polygon', points: '48.3,0 52,0 52,82 31.4,82 44.2,26 48.3,26', color: '#f4f2f2' } } }, // 체크 32 · 기준 자리 y 237.75 · 130.3초 · ΔE 3.6
  { art: 'plate-premium-01', card: 'Marriot Bonvoy The BEST', section: 'premium', n: 1, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 22.5, stops: [[0.133, '#49484a'], [0.54, '#2a292e'], [0.854, '#383739']] }, shape: { kind: 'rim', width: 0.55, color: '#8a8a93' } } }, // 프리미엄 1 · 기준 자리 y 530.25 · 130.3초 · ΔE 0.1
  { art: 'plate-premium-02', card: 'The BEST+', section: 'premium', n: 2, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 292.5, stops: [[0.091, '#4c4b4f'], [0.719, '#858488'], [0.98, '#29282b']] } } }, // 프리미엄 2 · 기준 자리 y 447.75 · 130.7초 · ΔE 0.2
  { art: 'plate-premium-03', card: 'The BEST-XO', section: 'premium', n: 3, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 135, stops: [[0, '#6a696c'], [0.5, '#cac8cb'], [1, '#6a696c']] } } }, // 프리미엄 3 · 기준 자리 y 184.0 · 131.5초 · ΔE 4.2
  { art: 'plate-premium-04', card: 'The CLASSIC Air', section: 'premium', n: 4, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 247.5, stops: [[0.15, '#eac2bc'], [0.5, '#b05a59'], [0.85, '#d38e88']] } } }, // 프리미엄 4 · 기준 자리 y 299.59 · 131.5초 · ΔE 2.8
  { art: 'plate-premium-05', card: 'The CLASSIC NEO', section: 'premium', n: 5, spec: { orientation: 'portrait', fill: { kind: 'linear', angle: 90, stops: [[0.5, '#b25b53'], [0.8, '#e57a6d']] } } }, // 프리미엄 5 · 기준 자리 y 415.26 · 131.5초 · ΔE 1.0
]

/** 카드 이름(JSON name) → 판 행. 없으면 undefined */
export function cardPlateRow(card: string): CardPlateRow | undefined {
  return CARD_PLATE_ROWS.find((r) => r.card === card)
}

/** 판 하나를 그릴 SVG 기하: 선형 그라데이션 끝점(userSpaceOnUse, 판 대각까지 꽉 차게) */
export function plateGradientEnds(angle: number, w: number = CARD_PLATE_BOX.w, h: number = CARD_PLATE_BOX.h) {
  const ux = Math.sin((angle * Math.PI) / 180)
  const uy = Math.cos((angle * Math.PI) / 180)
  const half = (Math.abs(w * ux) + Math.abs(h * uy)) / 2
  const r2 = (v: number) => Math.round(v * 100) / 100
  return { x1: r2(w / 2 - ux * half), y1: r2(h / 2 - uy * half), x2: r2(w / 2 + ux * half), y2: r2(h / 2 + uy * half) }
}

/**
 * 프로모 배너 오른쪽 그림(중립 대체) — 상자 = 스펙 banner-art cssBox(화면 CSS px, 맨 위 상태)이고 아래 좌표는 그 상자 기준.
 * 원본(되돌아 스크롤 #2571–#2572, 133.812–133.912초에만 보임): 은행 로고가 찍힌 파란 카드 2장 + 아이 얼굴 캐릭터 3D 그림 →
 * 모양·로고·얼굴은 옮기지 않고 기운 둥근 판 2장 + 원 1개 + 활꼴 1개로 자리·크기·주요 색만 맞춘다(초안 PromoArt 값, 초안 k-means:
 * 파랑 #2d5fdc .49 · 살구 #eab893 .21 · 짙은 갈색 #513d3d .17 · 밝은 #c7cbe7 .13).
 * 초안은 배너 윗변(화면 y 237.3) 기준이었다 → 상자 기준 = 화면 − (BOX.x, BOX.y).
 */
export const PROMO_ART = {
  box: { x: 254.5, y: 309, w: 101, h: 93 },
  /** 뒤 판(화면 왼쪽 위 262.3, 309.6): 폭 74.3, 높이 56.7, skewY 5.03도, 띠 = 연보라 판 → 위 흰 띠(0~5) → 남색 띠(5~17.6) */
  rear: { x: 262.3 - 254.5, y: 237.3 + 72.3 - 309, skew: 5.03, w: 74.3, h: 56.7, r: 2.5, base: '#c6c8f4', top: '#f4f3fc', band: '#0f2f7a' },
  /** 앞 판(화면 254.9, 314.7): 위 짙음 → 아래 밝음 그라데이션(352.5도), 칩 자리 밝은 회색 사각, 로고 자리 중립 원(그 원 안 평균색) */
  front: {
    x: 254.9 - 254.5,
    y: 237.3 + 77.4 - 309,
    skew: 4.8,
    w: 74.3,
    h: 56.7,
    r: 3,
    angle: 352.5,
    stops: [
      [0, '#203681'],
      [0.35, '#2762ed'],
      [1, '#3a75fe'],
    ] as const,
    chip: { x: 9.9, y: 21.65, w: 12.3, h: 8.3, rx: 1.2, color: '#b8bbd1' },
    mark: { cx: 58.5, cy: 16.3, r: 8.6, color: '#8a9ed9' },
  },
  /** 얼굴 자리: 원(화면 중심 322.8, 375.7, r 26.2 — 귀 뺀 윤곽 최소제곱) 살구색 + 위쪽 활꼴(현 y 368) 짙은 갈색 */
  face: { cx: 322.8 - 254.5, cy: 237.3 + 138.4 - 309, r: 26.2, color: '#ecba95', capChordY: 237.3 + 130.7 - 309, cap: '#513934' },
} as const
