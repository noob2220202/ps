// SolProductPensionNeutralData — 모든상품 > 퇴직연금 탭의 중립 대체 그림 데이터(도형 목록·자리·실측 색 면적).
//   영상 그림 중 캐릭터(어르신 그림)와 배너·프로모 3D 일러스트(전구+책, 장바구니+동전)는 잘라 쓰지 않는다 → 같은 자리·같은 크기·
//   주요 색·색 면적 비율만 맞춘 납작한 도형(원·둥근 사각)으로 바꾼다. 원본의 윤곽·얼굴·안경·지팡이 고리·글자·세부는 옮기지 않는다.
//   이 데이터 하나로 SolProductPensionNeutral.tsx(React SVG)와 public/sol/product-pension/{tile-irp,lead-irp,chip-irp,banner-art,band-mall}.svg
//   (spec/product-pension.assets.json 의 kind:'neutral' 파일, SolArt 'product-pension.*')를 함께 만든다 — 둘은 같은 그림이다.
//   근거(색 군집·면적): 정지 구간 중앙값(A #3776–#3778 + #3842–#3843, C #3808–#3810)에서 바탕(하네스의 같은 자리 무그림 렌더 또는
//   띠 단색 (15,23,39))과 채널 최대차 > 40 인 화소를 k-means 6군집으로 나눈 넓이(CSS px²). 우리 넓이는 8배 래스터로 잰 값.

export type PensionNeutralShape =
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; r?: number; fill: string }

export interface PensionNeutralArt {
  /** 도형 좌표계 크기(viewBox) */
  w: number
  h: number
  shapes: readonly PensionNeutralShape[]
}

/** 어르신 그림 자리(타일·헤더·칩 공용) — 잉크 bbox 를 24x24 단위로 둔 도형. 슬롯마다 PERSON_PLACEMENT 로 옮기고 줄인다.
 *  색 면적(타일 28 자리, CSS px²): 살구 프레임 115.6(46%) ⇔ 118.7(44%) · 보라(몸·지팡이) 103.5(41%) ⇔ 114.4(43%) ·
 *  연보라 32.4(13%) ⇔ 35.4(13%). 회색(안경·가장자리 섞임 6.8%)은 얼굴 부품이라 넣지 않았다. */
export const PENSION_NEUTRAL_PERSON: PensionNeutralArt = {
  w: 24,
  h: 24,
  shapes: [
    { t: 'rect', x: 0.4, y: 12.4, w: 11.6, h: 11.3, r: 4.4, fill: '#6666f2' },
    { t: 'rect', x: 0.4, y: 18, w: 11.6, h: 5.7, fill: '#6666f2' },
    { t: 'rect', x: 8.4, y: 12.4, w: 3, h: 11.3, fill: '#a09efd' },
    { t: 'rect', x: 18.2, y: 16, w: 2.2, h: 7.8, r: 1.1, fill: '#6666f2' },
    { t: 'rect', x: 18.2, y: 16, w: 4.6, h: 2.2, r: 1.1, fill: '#6666f2' },
    { t: 'circle', cx: 11.9, cy: 6.5, r: 6.1, fill: '#f6dfda' },
  ],
}

export type PensionPersonSlot = 'tile' | 'lead' | 'chip'

/** 슬롯(칸) 크기와 그 안 그림 자리 — 영상 잉크 bbox(칸 기준 CSS px)에 맞춘 이동·배율.
 *    tile 28: 187.9~188.5초 잉크 x 33.75–57.50 · y 165.00–188.75 (칸 31.33, 162.70) → (2.42, 2.30) ×0.9896
 *    lead 26: 같은 구간 잉크 x 20.00–43.75 · y 493.12–517.50 (칸 19.19, 491.59) → (0.81, 1.84) ×0.9896 — 세로 잉크 24.38 > 23.75 라 세로 가운데(13.72) 맞춤
 *    chip 20: 188.9~189.2초 활성 칩 잉크 x 34.38–49.38 · y 106.25–120.00, 189.6초 비활성 x 34.38–50.00 · y 105.00–120.00
 *             (칸 32.05, 102.67) → (2.33, 2.46) ×0.64 (세로는 두 상태 잉크 가운데 평균 10.14) */
export const PERSON_PLACEMENT: Record<PensionPersonSlot, { size: number; x: number; y: number; s: number }> = {
  tile: { size: 28, x: 2.42, y: 2.3, s: 0.9896 },
  lead: { size: 26, x: 0.81, y: 1.84, s: 0.9896 },
  chip: { size: 20, x: 2.33, y: 2.46, s: 0.64 },
}

/** 탭 맨 위 배너 그림 자리 128x116 (화면 230, 290 — 캐러셀 그림 칸(패널 x224) 안 (6, 52.37)).
 *  색 면적(CSS px²) 프레임 ⇔ 우리: 노랑 1678(26%) ⇔ 1706(26%) · 연노랑 518(8%) ⇔ 520(8%) · 흰 2068(32%) ⇔ 2226(34%) ·
 *  연회색 1101(17%) ⇔ 1073(16%) · 짙은 회색 551(9%) ⇔ 472(7%) · 파랑 524(8%) ⇔ 642(10%).
 *  덩어리 자리(그림 칸 기준): 노랑 x 45–98 · y 3.8–57.5 / 흰·연회색 x 5.6–124.4 · y 23.8–109.4 / 파랑 y 76–112.5 (주로 아래 가장자리). */
export const PENSION_NEUTRAL_BANNER: PensionNeutralArt = {
  w: 128,
  h: 116,
  shapes: [
    { t: 'rect', x: 3, y: 97, w: 122, h: 7, r: 3.5, fill: '#235ad6' },
    { t: 'rect', x: 7, y: 68, w: 114, h: 31, r: 10, fill: '#eee9e5' },
    { t: 'rect', x: 10, y: 86, w: 108, h: 10, r: 5, fill: '#bab9bf' },
    { t: 'rect', x: 58, y: 53.5, w: 26, h: 21, r: 4, fill: '#5d6067' },
    { t: 'circle', cx: 71.5, cy: 30.6, r: 26.6, fill: '#fad571' },
    { t: 'circle', cx: 73, cy: 32, r: 12.8, fill: '#fcf299' },
  ],
}

/** 띠('퇴직연금 운용상품몰') 그림 칸 64x64 (화면 261.41, 377.52).
 *  색 면적(CSS px²) 프레임 ⇔ 우리: 파랑 416(39%) ⇔ 445(42%) · 짙은 파랑 246(23%) ⇔ 258(24%) · 금색 249(24%) ⇔ 241(23%) ·
 *  연회색 147(14%) ⇔ 124(12%). 덩어리 자리(칸 기준): 파랑 x 7.3–51.7 · y 22.5–48.7 / 금색 위 덩어리 x 14.8–41.7 · y 17.5–38.7,
 *  오른쪽 아래 덩어리 x 44.8–54.2 · y 36.2–48.7 / 연회색 x 11.7–51.1 · y 9.4–24 (주로 왼쪽 위). */
export const PENSION_NEUTRAL_BAND: PensionNeutralArt = {
  w: 64,
  h: 64,
  shapes: [
    { t: 'rect', x: 16, y: 10.5, w: 15, h: 12.5, r: 2, fill: '#d7d2d9' },
    { t: 'circle', cx: 30.4, cy: 22.8, r: 8.4, fill: '#e9bc69' },
    { t: 'rect', x: 8, y: 25, w: 41, h: 11, r: 3, fill: '#3163f6' },
    { t: 'rect', x: 10.5, y: 36, w: 36, h: 7.5, r: 3, fill: '#1c40ca' },
    { t: 'circle', cx: 49.4, cy: 42.4, r: 5.4, fill: '#e9bc69' },
  ],
}

/** 도형 목록 → SVG 문자열(파일 생성용과 같은 규칙). transform 은 그 안 그림 자리. */
export function pensionNeutralSvg(art: PensionNeutralArt, box: { w: number; h: number }, transform?: string): string {
  const body = art.shapes
    .map((s) =>
      s.t === 'circle'
        ? `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.fill}"/>`
        : `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"${s.r ? ` rx="${s.r}"` : ''} fill="${s.fill}"/>`,
    )
    .join('')
  const g = transform ? `<g transform="${transform}">${body}</g>` : body
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box.w}" height="${box.h}" viewBox="0 0 ${box.w} ${box.h}">${g}</svg>\n`
}

export function personTransform(slot: PensionPersonSlot): string {
  const p = PERSON_PLACEMENT[slot]
  return `translate(${p.x} ${p.y}) scale(${p.s})`
}
