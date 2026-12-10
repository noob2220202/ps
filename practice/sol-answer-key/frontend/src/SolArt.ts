// ⚠️ 자동 생성 파일 — 직접 고치지 말고 spec/*.assets.json 을 고친 뒤 `node tools/gen-from-spec.cjs` 를 다시 실행한다.
//
// SolArt — 그림 에셋 표 (키 '<group>.<name>' → 파일·상자). 규칙·명령은 spec/README.md.
//   kind 'crop'    영상 정지 구간 채널별 중앙값에서 자른 일반 아이콘·UI 그림 (tools/sol_crop.py).
//                  src = frame px 1:1 PNG, hq = CSS × 4 기기 px PNG (초해상 + 역투영 — DPR 2·3 에서 선명).
//   kind 'neutral' 로고·카드 앞면·배너/프로모·캐릭터 자리의 손으로 만든 중립 대체 — mask: true (비교에서 뺀다).
//   kind 'svg'     손으로 그린 SVG.
//   css = 기준 프레임에서 그 그림이 놓인 화면 절대 상자 (CSS px, 360x800 = frame px / 1.6). 그리는 크기는 css.w × css.h.
//   비교 하네스(Playwright 360x800 DSF 2)에서 <img> 의 left/top/width/height 는 정수 CSS px 로 반올림되어 그려진다(실측) —
//   소수 상자는 solArtImg(exact, 기본)로 놓는다: 정수 상자 + transform(translate·scale) 보정.
// 원본 표: spec/product-card.assets.json, spec/product-deposit.assets.json, spec/product-discover.assets.json, spec/product-forex.assets.json, spec/product-pension.assets.json, spec/product-savings.assets.json, spec/product-shared.assets.json
import type { CSSProperties, ImgHTMLAttributes } from 'react'

export type SolArtKind = 'crop' | 'neutral' | 'svg'

export interface SolArtBox {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

export interface SolArtEntry {
  /** public/ 아래 경로 (BASE_URL 기준). crop 은 frame px 1:1 PNG */
  readonly src: string
  /** 선명한 판 (CSS × 4 기기 px). 없으면 null */
  readonly hq: string | null
  /** 기준 프레임에서의 화면 절대 상자 (CSS px) */
  readonly css: SolArtBox
  /** true = 비교에서 빼는 칸 (중립 대체) */
  readonly mask: boolean
  readonly kind: SolArtKind
}

export const SOL_ART = {
  'product-card.tile-credit': { src: 'sol/product-card/tile-credit.png', hq: 'sol/product-card/tile-credit.hq.png', css: { x: 31, y: 162, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-card.tile-check': { src: 'sol/product-card/tile-check.png', hq: 'sol/product-card/tile-check.hq.png', css: { x: 98, y: 162, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-card.tile-premium': { src: 'sol/product-card/tile-premium.png', hq: 'sol/product-card/tile-premium.hq.png', css: { x: 165, y: 162, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-card.lead-credit': { src: 'sol/product-card/lead-credit.png', hq: 'sol/product-card/lead-credit.hq.png', css: { x: 19.2, y: 492.08, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-card.head-filter': { src: 'sol/product-card/head-filter.png', hq: 'sol/product-card/head-filter.hq.png', css: { x: 320, y: 493.08, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-card.lead-check': { src: 'sol/product-card/lead-check.png', hq: 'sol/product-card/lead-check.hq.png', css: { x: 19.2, y: 377.72, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-card.lead-premium': { src: 'sol/product-card/lead-premium.png', hq: 'sol/product-card/lead-premium.hq.png', css: { x: 19.2, y: 417.35, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-card.chip-credit-on': { src: 'sol/product-card/chip-credit-on.png', hq: 'sol/product-card/chip-credit-on.hq.png', css: { x: 32, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.chip-credit-off': { src: 'sol/product-card/chip-credit-off.png', hq: 'sol/product-card/chip-credit-off.hq.png', css: { x: 32, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.chip-check-on': { src: 'sol/product-card/chip-check-on.png', hq: 'sol/product-card/chip-check-on.hq.png', css: { x: 119, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.chip-check-off': { src: 'sol/product-card/chip-check-off.png', hq: 'sol/product-card/chip-check-off.hq.png', css: { x: 119, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.chip-premium-on': { src: 'sol/product-card/chip-premium-on.png', hq: 'sol/product-card/chip-premium-on.hq.png', css: { x: 206, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.chip-premium-off': { src: 'sol/product-card/chip-premium-off.png', hq: 'sol/product-card/chip-premium-off.hq.png', css: { x: 206, y: 103, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-card.band-compare': { src: 'sol/product-card/band-compare.png', hq: 'sol/product-card/band-compare.hq.png', css: { x: 261.4, y: 247.42, w: 64, h: 64 }, mask: false, kind: 'crop' },
  'product-card.band-link-chev': { src: 'sol/product-card/band-link-chev.png', hq: 'sol/product-card/band-link-chev.hq.png', css: { x: 125.47, y: 289.16, w: 5, h: 9 }, mask: false, kind: 'crop' },
  'product-card.less-credit-chev': { src: 'sol/product-card/less-credit-chev.png', hq: 'sol/product-card/less-credit-chev.hq.png', css: { x: 188.66, y: 159.64, w: 10, h: 6 }, mask: false, kind: 'crop' },
  'product-card.more-credit-chev': { src: 'sol/product-card/more-credit-chev.png', hq: 'sol/product-card/more-credit-chev.hq.png', css: { x: 195.04, y: 647.03, w: 10, h: 6 }, mask: false, kind: 'crop' },
  'product-card.more-check-chev': { src: 'sol/product-card/more-check-chev.png', hq: 'sol/product-card/more-check-chev.hq.png', css: { x: 195.03, y: 309.35, w: 10, h: 6 }, mask: false, kind: 'crop' },
  'product-card.less-check-chev': { src: 'sol/product-card/less-check-chev.png', hq: 'sol/product-card/less-check-chev.hq.png', css: { x: 188.68, y: 364.97, w: 10, h: 6 }, mask: false, kind: 'crop' },
  'product-card.plate-credit-01': { src: 'sol/product-card/plate-credit-01.svg', hq: null, css: { x: 19.8, y: 265.04, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-02': { src: 'sol/product-card/plate-credit-02.svg', hq: null, css: { x: 19.8, y: 378.67, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-03': { src: 'sol/product-card/plate-credit-03.svg', hq: null, css: { x: 19.8, y: 177.76, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-04': { src: 'sol/product-card/plate-credit-04.svg', hq: null, css: { x: 19.8, y: 292.14, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-05': { src: 'sol/product-card/plate-credit-05.svg', hq: null, css: { x: 19.8, y: 405.88, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-06': { src: 'sol/product-card/plate-credit-06.svg', hq: null, css: { x: 19.8, y: 520.25, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-07': { src: 'sol/product-card/plate-credit-07.svg', hq: null, css: { x: 19.8, y: 287.15, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-08': { src: 'sol/product-card/plate-credit-08.svg', hq: null, css: { x: 19.8, y: 170.7, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-09': { src: 'sol/product-card/plate-credit-09.svg', hq: null, css: { x: 19.8, y: 499.31, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-10': { src: 'sol/product-card/plate-credit-10.svg', hq: null, css: { x: 19.8, y: 381.22, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-11': { src: 'sol/product-card/plate-credit-11.svg', hq: null, css: { x: 19.8, y: 269.52, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-12': { src: 'sol/product-card/plate-credit-12.svg', hq: null, css: { x: 19.8, y: 463.38, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-13': { src: 'sol/product-card/plate-credit-13.svg', hq: null, css: { x: 19.8, y: 227.7, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-14': { src: 'sol/product-card/plate-credit-14.svg', hq: null, css: { x: 19.8, y: 333.65, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-15': { src: 'sol/product-card/plate-credit-15.svg', hq: null, css: { x: 19.8, y: 237.57, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-16': { src: 'sol/product-card/plate-credit-16.svg', hq: null, css: { x: 19.8, y: 545.33, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-17': { src: 'sol/product-card/plate-credit-17.svg', hq: null, css: { x: 19.8, y: 448.38, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-18': { src: 'sol/product-card/plate-credit-18.svg', hq: null, css: { x: 19.8, y: 412.02, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-19': { src: 'sol/product-card/plate-credit-19.svg', hq: null, css: { x: 19.8, y: 160.86, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-20': { src: 'sol/product-card/plate-credit-20.svg', hq: null, css: { x: 19.8, y: 266.5, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-21': { src: 'sol/product-card/plate-credit-21.svg', hq: null, css: { x: 19.8, y: 373.05, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-22': { src: 'sol/product-card/plate-credit-22.svg', hq: null, css: { x: 19.8, y: 478.5, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-23': { src: 'sol/product-card/plate-credit-23.svg', hq: null, css: { x: 19.8, y: 241.5, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-24': { src: 'sol/product-card/plate-credit-24.svg', hq: null, css: { x: 19.8, y: 347.83, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-25': { src: 'sol/product-card/plate-credit-25.svg', hq: null, css: { x: 19.8, y: 453.39, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-26': { src: 'sol/product-card/plate-credit-26.svg', hq: null, css: { x: 19.8, y: 232.75, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-27': { src: 'sol/product-card/plate-credit-27.svg', hq: null, css: { x: 19.8, y: 338.63, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-28': { src: 'sol/product-card/plate-credit-28.svg', hq: null, css: { x: 19.8, y: 444.75, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-29': { src: 'sol/product-card/plate-credit-29.svg', hq: null, css: { x: 19.8, y: 550.87, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-30': { src: 'sol/product-card/plate-credit-30.svg', hq: null, css: { x: 19.8, y: 334.05, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-31': { src: 'sol/product-card/plate-credit-31.svg', hq: null, css: { x: 19.8, y: 440.25, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-32': { src: 'sol/product-card/plate-credit-32.svg', hq: null, css: { x: 19.8, y: 545.92, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-33': { src: 'sol/product-card/plate-credit-33.svg', hq: null, css: { x: 19.8, y: 191.5, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-credit-34': { src: 'sol/product-card/plate-credit-34.svg', hq: null, css: { x: 19.8, y: 297.13, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-01': { src: 'sol/product-card/plate-check-01.svg', hq: null, css: { x: 19.8, y: 434.62, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-02': { src: 'sol/product-card/plate-check-02.svg', hq: null, css: { x: 19.8, y: 184.92, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-03': { src: 'sol/product-card/plate-check-03.svg', hq: null, css: { x: 19.8, y: 152.91, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-04': { src: 'sol/product-card/plate-check-04.svg', hq: null, css: { x: 19.8, y: 267.09, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-05': { src: 'sol/product-card/plate-check-05.svg', hq: null, css: { x: 19.8, y: 381.43, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-06': { src: 'sol/product-card/plate-check-06.svg', hq: null, css: { x: 19.8, y: 182.44, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-07': { src: 'sol/product-card/plate-check-07.svg', hq: null, css: { x: 19.8, y: 296.46, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-08': { src: 'sol/product-card/plate-check-08.svg', hq: null, css: { x: 19.8, y: 389.54, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-09': { src: 'sol/product-card/plate-check-09.svg', hq: null, css: { x: 19.8, y: 256.5, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-10': { src: 'sol/product-card/plate-check-10.svg', hq: null, css: { x: 19.8, y: 362.75, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-11': { src: 'sol/product-card/plate-check-11.svg', hq: null, css: { x: 19.8, y: 468.69, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-12': { src: 'sol/product-card/plate-check-12.svg', hq: null, css: { x: 19.8, y: 574.31, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-14': { src: 'sol/product-card/plate-check-14.svg', hq: null, css: { x: 19.8, y: 519.57, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-15': { src: 'sol/product-card/plate-check-15.svg', hq: null, css: { x: 19.8, y: 501.7, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-16': { src: 'sol/product-card/plate-check-16.svg', hq: null, css: { x: 19.8, y: 419.62, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-17': { src: 'sol/product-card/plate-check-17.svg', hq: null, css: { x: 19.8, y: 207.12, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-18': { src: 'sol/product-card/plate-check-18.svg', hq: null, css: { x: 19.8, y: 357.69, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-19': { src: 'sol/product-card/plate-check-19.svg', hq: null, css: { x: 19.8, y: 217.18, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-20': { src: 'sol/product-card/plate-check-20.svg', hq: null, css: { x: 19.8, y: 323.08, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-21': { src: 'sol/product-card/plate-check-21.svg', hq: null, css: { x: 19.8, y: 429.62, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-22': { src: 'sol/product-card/plate-check-22.svg', hq: null, css: { x: 19.8, y: 436.47, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-23': { src: 'sol/product-card/plate-check-23.svg', hq: null, css: { x: 19.8, y: 208.37, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-24': { src: 'sol/product-card/plate-check-24.svg', hq: null, css: { x: 19.8, y: 314.59, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-25': { src: 'sol/product-card/plate-check-25.svg', hq: null, css: { x: 19.8, y: 357.97, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-26': { src: 'sol/product-card/plate-check-26.svg', hq: null, css: { x: 19.8, y: 203.32, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-27': { src: 'sol/product-card/plate-check-27.svg', hq: null, css: { x: 19.8, y: 304.57, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-28': { src: 'sol/product-card/plate-check-28.svg', hq: null, css: { x: 19.8, y: 410.23, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-29': { src: 'sol/product-card/plate-check-29.svg', hq: null, css: { x: 19.8, y: 516.48, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-30': { src: 'sol/product-card/plate-check-30.svg', hq: null, css: { x: 19.8, y: 538.38, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-31': { src: 'sol/product-card/plate-check-31.svg', hq: null, css: { x: 19.8, y: 185.85, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-check-32': { src: 'sol/product-card/plate-check-32.svg', hq: null, css: { x: 19.8, y: 237.75, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-premium-01': { src: 'sol/product-card/plate-premium-01.svg', hq: null, css: { x: 19.8, y: 530.25, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-premium-02': { src: 'sol/product-card/plate-premium-02.svg', hq: null, css: { x: 19.8, y: 447.75, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-premium-03': { src: 'sol/product-card/plate-premium-03.svg', hq: null, css: { x: 19.8, y: 184, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-premium-04': { src: 'sol/product-card/plate-premium-04.svg', hq: null, css: { x: 19.8, y: 299.59, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.plate-premium-05': { src: 'sol/product-card/plate-premium-05.svg', hq: null, css: { x: 19.8, y: 415.26, w: 52, h: 82 }, mask: true, kind: 'neutral' },
  'product-card.banner-art': { src: 'sol/product-card/banner-art.svg', hq: null, css: { x: 254.5, y: 309, w: 101, h: 93 }, mask: true, kind: 'neutral' },
  'product-card.footer-chev': { src: 'sol/product-card/footer-chev.png', hq: 'sol/product-card/footer-chev.hq.png', css: { x: 200.06, y: 556.19, w: 8, h: 12 }, mask: false, kind: 'crop' },
  'product-deposit.tile-deposit': { src: 'sol/product-deposit/tile-deposit.png', hq: 'sol/product-deposit/tile-deposit.hq.png', css: { x: 30.4, y: 161.7, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-deposit.tile-sec-other': { src: 'sol/product-deposit/tile-sec-other.png', hq: 'sol/product-deposit/tile-sec-other.hq.png', css: { x: 164.67, y: 161.7, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-deposit.tile-biz': { src: 'sol/product-deposit/tile-biz.png', hq: 'sol/product-deposit/tile-biz.hq.png', css: { x: 232.13, y: 161.7, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-deposit.lead-deposit': { src: 'sol/product-deposit/lead-deposit.png', hq: 'sol/product-deposit/lead-deposit.hq.png', css: { x: 19.2, y: 513.01, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-deposit.lead-sec-other': { src: 'sol/product-deposit/lead-sec-other.png', hq: 'sol/product-deposit/lead-sec-other.hq.png', css: { x: 19.2, y: 487.7, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-deposit.lead-biz': { src: 'sol/product-deposit/lead-biz.png', hq: 'sol/product-deposit/lead-biz.hq.png', css: { x: 19.2, y: 327.99, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-deposit.chip-deposit-on': { src: 'sol/product-deposit/chip-deposit-on.png', hq: 'sol/product-deposit/chip-deposit-on.hq.png', css: { x: 32.05, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.chip-deposit-off': { src: 'sol/product-deposit/chip-deposit-off.png', hq: 'sol/product-deposit/chip-deposit-off.hq.png', css: { x: 32.05, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.chip-sec-other-off': { src: 'sol/product-deposit/chip-sec-other-off.png', hq: 'sol/product-deposit/chip-sec-other-off.hq.png', css: { x: 180.26, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.chip-sec-other-on': { src: 'sol/product-deposit/chip-sec-other-on.png', hq: 'sol/product-deposit/chip-sec-other-on.hq.png', css: { x: 78.81, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.chip-biz-on': { src: 'sol/product-deposit/chip-biz-on.png', hq: 'sol/product-deposit/chip-biz-on.hq.png', css: { x: 226.45, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.chip-biz-off': { src: 'sol/product-deposit/chip-biz-off.png', hq: 'sol/product-deposit/chip-biz-off.hq.png', css: { x: 227.08, y: 102.66, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-deposit.item-sol-link': { src: 'sol/product-deposit/item-sol-link.png', hq: 'sol/product-deposit/item-sol-link.hq.png', css: { x: 20, y: 435.08, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-group': { src: 'sol/product-deposit/item-group.png', hq: 'sol/product-deposit/item-group.hq.png', css: { x: 20, y: 542.4, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-point-box': { src: 'sol/product-deposit/item-point-box.png', hq: 'sol/product-deposit/item-point-box.hq.png', css: { x: 20, y: 629.14, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-pension': { src: 'sol/product-deposit/item-pension.png', hq: 'sol/product-deposit/item-pension.hq.png', css: { x: 20, y: 449.28, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-cash': { src: 'sol/product-deposit/item-cash.png', hq: 'sol/product-deposit/item-cash.hq.png', css: { x: 20, y: 216.07, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-pizza': { src: 'sol/product-deposit/item-pizza.png', hq: 'sol/product-deposit/item-pizza.hq.png', css: { x: 20, y: 302.72, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-basket': { src: 'sol/product-deposit/item-basket.png', hq: 'sol/product-deposit/item-basket.hq.png', css: { x: 20, y: 460.02, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-hey-young': { src: 'sol/product-deposit/item-hey-young.png', hq: 'sol/product-deposit/item-hey-young.hq.png', css: { x: 20, y: 538.67, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-piggy': { src: 'sol/product-deposit/item-piggy.png', hq: 'sol/product-deposit/item-piggy.hq.png', css: { x: 20, y: 617.32, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-s-more': { src: 'sol/product-deposit/item-s-more.png', hq: 'sol/product-deposit/item-s-more.hq.png', css: { x: 20, y: 478.51, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-globe': { src: 'sol/product-deposit/item-globe.png', hq: 'sol/product-deposit/item-globe.hq.png', css: { x: 20, y: 283.96, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-s-lite': { src: 'sol/product-deposit/item-s-lite.png', hq: 'sol/product-deposit/item-s-lite.hq.png', css: { x: 20, y: 633.31, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-cma': { src: 'sol/product-deposit/item-cma.png', hq: 'sol/product-deposit/item-cma.hq.png', css: { x: 20, y: 348.47, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-cyber': { src: 'sol/product-deposit/item-cyber.png', hq: 'sol/product-deposit/item-cyber.hq.png', css: { x: 20, y: 597.33, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-soho': { src: 'sol/product-deposit/item-soho.png', hq: 'sol/product-deposit/item-soho.hq.png', css: { x: 20, y: 389.09, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.item-tax-box': { src: 'sol/product-deposit/item-tax-box.png', hq: 'sol/product-deposit/item-tax-box.hq.png', css: { x: 20, y: 475.58, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-deposit.tile-sec-shinhan': { src: 'sol/product-deposit/tile-sec-shinhan.svg', hq: null, css: { x: 97.53, y: 161.7, w: 30, h: 30 }, mask: true, kind: 'neutral' },
  'product-deposit.lead-sec-shinhan': { src: 'sol/product-deposit/lead-sec-shinhan.svg', hq: null, css: { x: 19.2, y: 229.77, w: 26, h: 26 }, mask: true, kind: 'neutral' },
  'product-deposit.chip-sec-shinhan-off': { src: 'sol/product-deposit/chip-sec-shinhan.svg', hq: null, css: { x: 132.12, y: 102.66, w: 20, h: 20 }, mask: true, kind: 'neutral' },
  'product-deposit.chip-sec-shinhan-on': { src: 'sol/product-deposit/chip-sec-shinhan.svg', hq: null, css: { x: 32.05, y: 102.66, w: 20, h: 20 }, mask: true, kind: 'neutral' },
  'product-deposit.cta-kids': { src: 'sol/product-deposit/cta-kids.svg', hq: null, css: { x: 38.3, y: 593.09, w: 44, h: 44 }, mask: true, kind: 'neutral' },
  'product-deposit.cta-kid-stock': { src: 'sol/product-deposit/cta-kid-stock.svg', hq: null, css: { x: 38.3, y: 300.67, w: 44, h: 44 }, mask: true, kind: 'neutral' },
  'product-deposit.item-main-bank': { src: 'sol/product-deposit/item-main-bank.svg', hq: null, css: { x: 20, y: 362.64, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-deposit.item-taegeuk': { src: 'sol/product-deposit/item-taegeuk.svg', hq: null, css: { x: 20, y: 381.41, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-deposit.item-junior': { src: 'sol/product-deposit/item-junior.svg', hq: null, css: { x: 20, y: 399.69, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-deposit.item-fna': { src: 'sol/product-deposit/item-fna.svg', hq: null, css: { x: 20, y: 530.44, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-deposit.item-startup': { src: 'sol/product-deposit/item-startup.svg', hq: null, css: { x: 20, y: 562.33, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-discover.search-sparkle': { src: 'sol/product-discover/search-sparkle.png', hq: 'sol/product-discover/search-sparkle.hq.png', css: { x: 25.06, y: 164.13, w: 18, h: 18 }, mask: false, kind: 'crop' },
  'product-discover.search-magnifier': { src: 'sol/product-discover/search-magnifier.png', hq: 'sol/product-discover/search-magnifier.hq.png', css: { x: 298.13, y: 217.5, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-discover.zone-sollink': { src: 'sol/product-discover/zone-sollink.png', hq: 'sol/product-discover/zone-sollink.hq.png', css: { x: 31.76, y: 364.665, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.zone-welcome': { src: 'sol/product-discover/zone-welcome.svg', hq: null, css: { x: 31.76, y: 461.67, w: 48, h: 48 }, mask: true, kind: 'neutral' },
  'product-discover.zone-switch': { src: 'sol/product-discover/zone-switch.png', hq: 'sol/product-discover/zone-switch.hq.png', css: { x: 31.76, y: 537.987, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.row-chev': { src: 'sol/product-discover/row-chev.png', hq: 'sol/product-discover/row-chev.hq.png', css: { x: 304.17, y: 476.26, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-discover.chip-travel': { src: 'sol/product-discover/chip-travel.png', hq: 'sol/product-discover/chip-travel.hq.png', css: { x: 44.11, y: 348.69, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-discover.chip-health': { src: 'sol/product-discover/chip-health.png', hq: 'sol/product-discover/chip-health.hq.png', css: { x: 131.23, y: 348.69, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-discover.chip-wealth': { src: 'sol/product-discover/chip-wealth.png', hq: 'sol/product-discover/chip-wealth.hq.png', css: { x: 218.47, y: 348.69, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-discover.chip-realestate': { src: 'sol/product-discover/chip-realestate.png', hq: 'sol/product-discover/chip-realestate.hq.png', css: { x: 44.11, y: 392.67, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-discover.chip-retire': { src: 'sol/product-discover/chip-retire.svg', hq: null, css: { x: 144.28, y: 392.67, w: 20, h: 20 }, mask: true, kind: 'neutral' },
  'product-discover.panel-soltravel': { src: 'sol/product-discover/panel-soltravel.png', hq: 'sol/product-discover/panel-soltravel.hq.png', css: { x: 47.77, y: 143.195, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.panel-travelstock': { src: 'sol/product-discover/panel-travelstock.png', hq: 'sol/product-discover/panel-travelstock.hq.png', css: { x: 47.77, y: 219.646, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.panel-golf': { src: 'sol/product-discover/panel-golf.png', hq: 'sol/product-discover/panel-golf.hq.png', css: { x: 47.77, y: 316.552, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.with-eztravel': { src: 'sol/product-discover/with-eztravel.png', hq: 'sol/product-discover/with-eztravel.hq.png', css: { x: 31.76, y: 557.78, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-discover.with-airone': { src: 'sol/product-discover/with-airone.svg', hq: null, css: { x: 31.76, y: 482.81, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-discover.peer-more': { src: 'sol/product-discover/peer-more.png', hq: 'sol/product-discover/peer-more.hq.png', css: { x: 296.34, y: 361.71, w: 36, h: 36 }, mask: false, kind: 'crop' },
  'product-discover.integ-oneclick': { src: 'sol/product-discover/integ-oneclick.png', hq: 'sol/product-discover/integ-oneclick.hq.png', css: { x: 31.76, y: 119.094, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.integ-newacct': { src: 'sol/product-discover/integ-newacct.png', hq: 'sol/product-discover/integ-newacct.hq.png', css: { x: 31.76, y: 195.435, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.integ-stock': { src: 'sol/product-discover/integ-stock.png', hq: 'sol/product-discover/integ-stock.hq.png', css: { x: 31.76, y: 271.736, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.integ-eats': { src: 'sol/product-discover/integ-eats.png', hq: 'sol/product-discover/integ-eats.hq.png', css: { x: 31.76, y: 348.023, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.cmp-savings': { src: 'sol/product-discover/cmp-savings.png', hq: 'sol/product-discover/cmp-savings.hq.png', css: { x: 31.76, y: 521.383, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.cmp-loan': { src: 'sol/product-discover/cmp-loan.png', hq: 'sol/product-discover/cmp-loan.hq.png', css: { x: 31.76, y: 480.293, w: 48, h: 48 }, mask: false, kind: 'crop' },
  'product-discover.cmp-card': { src: 'sol/product-discover/cmp-card.svg', hq: null, css: { x: 31.76, y: 556.505, w: 48, h: 48 }, mask: true, kind: 'neutral' },
  'product-forex.tile-deposit': { src: 'sol/product-forex/tile-deposit.png', hq: 'sol/product-forex/tile-deposit.hq.png', css: { x: 30.376, y: 161.65, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-forex.tile-time': { src: 'sol/product-forex/tile-time.png', hq: 'sol/product-forex/tile-time.hq.png', css: { x: 97.514, y: 161.65, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-forex.tile-installment': { src: 'sol/product-forex/tile-installment.png', hq: 'sol/product-forex/tile-installment.hq.png', css: { x: 164.668, y: 161.65, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-forex.tile-exchange': { src: 'sol/product-forex/tile-exchange.png', hq: 'sol/product-forex/tile-exchange.hq.png', css: { x: 232.163, y: 161.65, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-forex.chip-deposit-on': { src: 'sol/product-forex/chip-deposit-on.png', hq: 'sol/product-forex/chip-deposit-on.hq.png', css: { x: 32.28, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-time-off': { src: 'sol/product-forex/chip-time-off.png', hq: 'sol/product-forex/chip-time-off.hq.png', css: { x: 132.07, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-installment-off': { src: 'sol/product-forex/chip-installment-off.png', hq: 'sol/product-forex/chip-installment-off.hq.png', css: { x: 219.11, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-time-on': { src: 'sol/product-forex/chip-time-on.png', hq: 'sol/product-forex/chip-time-on.hq.png', css: { x: 32.28, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-exchange-off': { src: 'sol/product-forex/chip-exchange-off.png', hq: 'sol/product-forex/chip-exchange-off.hq.png', css: { x: 206.12, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-installment-on': { src: 'sol/product-forex/chip-installment-on.png', hq: 'sol/product-forex/chip-installment-on.hq.png', css: { x: 116.08, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.chip-exchange-on': { src: 'sol/product-forex/chip-exchange-on.png', hq: 'sol/product-forex/chip-exchange-on.hq.png', css: { x: 202.92, y: 102.65, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-forex.lead-deposit': { src: 'sol/product-forex/lead-deposit.png', hq: 'sol/product-forex/lead-deposit.hq.png', css: { x: 19.2, y: 492.438, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-forex.lead-time': { src: 'sol/product-forex/lead-time.png', hq: 'sol/product-forex/lead-time.hq.png', css: { x: 19.2, y: 327.625, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-forex.lead-installment': { src: 'sol/product-forex/lead-installment.png', hq: 'sol/product-forex/lead-installment.hq.png', css: { x: 19.2, y: 299.312, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-forex.lead-exchange': { src: 'sol/product-forex/lead-exchange.png', hq: 'sol/product-forex/lead-exchange.hq.png', css: { x: 19.2, y: 562.812, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-forex.cta-deposit': { src: 'sol/product-forex/cta-deposit.png', hq: 'sol/product-forex/cta-deposit.hq.png', css: { x: 38.3, y: 561.5, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.cta-time': { src: 'sol/product-forex/cta-time.png', hq: 'sol/product-forex/cta-time.hq.png', css: { x: 38.3, y: 397.062, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.cta-installment': { src: 'sol/product-forex/cta-installment.png', hq: 'sol/product-forex/cta-installment.hq.png', css: { x: 38.3, y: 368.375, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.cta-rate': { src: 'sol/product-forex/cta-rate.png', hq: 'sol/product-forex/cta-rate.hq.png', css: { x: 38.3, y: 383.062, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.cta-exchange': { src: 'sol/product-forex/cta-exchange.png', hq: 'sol/product-forex/cta-exchange.hq.png', css: { x: 38.3, y: 464.25, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.cta-remit': { src: 'sol/product-forex/cta-remit.png', hq: 'sol/product-forex/cta-remit.hq.png', css: { x: 38.3, y: 545, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-forex.item-travel': { src: 'sol/product-forex/item-travel.png', hq: 'sol/product-forex/item-travel.hq.png', css: { x: 20, y: 393.125, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-global-stock': { src: 'sol/product-forex/item-global-stock.png', hq: 'sol/product-forex/item-global-stock.hq.png', css: { x: 20, y: 622.312, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-export': { src: 'sol/product-forex/item-export.png', hq: 'sol/product-forex/item-export.hq.png', css: { x: 20, y: 159.875, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-rotation': { src: 'sol/product-forex/item-rotation.png', hq: 'sol/product-forex/item-rotation.hq.png', css: { x: 20, y: 493, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-time-deposit': { src: 'sol/product-forex/item-time-deposit.png', hq: 'sol/product-forex/item-time-deposit.hq.png', css: { x: 20, y: 631.25, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-multiple': { src: 'sol/product-forex/item-multiple.png', hq: 'sol/product-forex/item-multiple.hq.png', css: { x: 20, y: 446.625, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-someday': { src: 'sol/product-forex/item-someday.png', hq: 'sol/product-forex/item-someday.hq.png', css: { x: 20, y: 464.25, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-more-dollar': { src: 'sol/product-forex/item-more-dollar.png', hq: 'sol/product-forex/item-more-dollar.hq.png', css: { x: 20, y: 232.375, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-accum': { src: 'sol/product-forex/item-accum.png', hq: 'sol/product-forex/item-accum.hq.png', css: { x: 20, y: 370.875, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-forex.item-changeup': { src: 'sol/product-forex/item-changeup.svg', hq: null, css: { x: 20, y: 507.438, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-forex.banner-travel': { src: 'sol/product-forex/banner-travel.svg', hq: null, css: { x: 243.5, y: 319.5, w: 83, h: 104.5 }, mask: true, kind: 'neutral' },
  'product-forex.banner-someday': { src: 'sol/product-forex/banner-someday.svg', hq: null, css: { x: 237.5, y: 332, w: 104, h: 86.5 }, mask: true, kind: 'neutral' },
  'product-forex.banner-changeup': { src: 'sol/product-forex/banner-changeup.svg', hq: null, css: { x: 232, y: 331, w: 112, h: 87.5 }, mask: true, kind: 'neutral' },
  'product-pension.tile-dc': { src: 'sol/product-pension/tile-dc.png', hq: 'sol/product-pension/tile-dc.hq.png', css: { x: 98.5, y: 162.7, w: 28, h: 28 }, mask: false, kind: 'crop' },
  'product-pension.tile-irp': { src: 'sol/product-pension/tile-irp.svg', hq: null, css: { x: 31.33, y: 162.7, w: 28, h: 28 }, mask: true, kind: 'neutral' },
  'product-pension.cta-irp': { src: 'sol/product-pension/cta-irp.png', hq: 'sol/product-pension/cta-irp.hq.png', css: { x: 38.42, y: 562.94, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-pension.lead-irp': { src: 'sol/product-pension/lead-irp.svg', hq: null, css: { x: 19.19, y: 491.59, w: 26, h: 26 }, mask: true, kind: 'neutral' },
  'product-pension.banner-art': { src: 'sol/product-pension/banner-art.svg', hq: null, css: { x: 230, y: 290, w: 128, h: 116 }, mask: true, kind: 'neutral' },
  'product-pension.chip-dc-off': { src: 'sol/product-pension/chip-dc-off.png', hq: 'sol/product-pension/chip-dc-off.hq.png', css: { x: 157.5, y: 102.67, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-pension.chip-dc-on': { src: 'sol/product-pension/chip-dc-on.png', hq: 'sol/product-pension/chip-dc-on.hq.png', css: { x: 157.29, y: 102.67, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-pension.chip-irp': { src: 'sol/product-pension/chip-irp.svg', hq: null, css: { x: 32.05, y: 102.67, w: 20, h: 20 }, mask: true, kind: 'neutral' },
  'product-pension.item-bank': { src: 'sol/product-pension/item-bank.png', hq: 'sol/product-pension/item-bank.hq.png', css: { x: 20, y: 401.07, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-pension.item-candle': { src: 'sol/product-pension/item-candle.png', hq: 'sol/product-pension/item-candle.hq.png', css: { x: 20, y: 545.79, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-pension.row-chev': { src: 'sol/product-pension/row-chev.png', hq: 'sol/product-pension/row-chev.hq.png', css: { x: 316, y: 411.26, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-pension.band-mall': { src: 'sol/product-pension/band-mall.svg', hq: null, css: { x: 261.41, y: 377.52, w: 64, h: 64 }, mask: true, kind: 'neutral' },
  'product-pension.lead-dc': { src: 'sol/product-pension/lead-dc.png', hq: 'sol/product-pension/lead-dc.hq.png', css: { x: 19.19, y: 506.52, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-pension.item-dc': { src: 'sol/product-pension/item-dc.png', hq: 'sol/product-pension/item-dc.hq.png', css: { x: 20, y: 566.55, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-pension.link-chev': { src: 'sol/product-pension/link-chev.png', hq: 'sol/product-pension/link-chev.hq.png', css: { x: 133.48, y: 431.79, w: 5, h: 9 }, mask: false, kind: 'crop' },
  'product-savings.tile-inst': { src: 'sol/product-savings/tile-inst.png', hq: 'sol/product-savings/tile-inst.hq.png', css: { x: 30.384, y: 161.68, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-savings.tile-dep': { src: 'sol/product-savings/tile-dep.png', hq: 'sol/product-savings/tile-dep.hq.png', css: { x: 97.526, y: 161.68, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-savings.tile-index': { src: 'sol/product-savings/tile-index.png', hq: 'sol/product-savings/tile-index.hq.png', css: { x: 164.66, y: 161.68, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-savings.tile-sub': { src: 'sol/product-savings/tile-sub.png', hq: 'sol/product-savings/tile-sub.hq.png', css: { x: 232.148, y: 161.68, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-savings.tile-biz': { src: 'sol/product-savings/tile-biz.png', hq: 'sol/product-savings/tile-biz.hq.png', css: { x: 299.607, y: 161.68, w: 30, h: 30 }, mask: false, kind: 'crop' },
  'product-savings.chip-inst-on': { src: 'sol/product-savings/chip-inst-on.png', hq: 'sol/product-savings/chip-inst-on.hq.png', css: { x: 32.066, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-dep-off': { src: 'sol/product-savings/chip-dep-off.png', hq: 'sol/product-savings/chip-dep-off.hq.png', css: { x: 119.163, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-index-off': { src: 'sol/product-savings/chip-index-off.png', hq: 'sol/product-savings/chip-index-off.hq.png', css: { x: 206.367, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-dep-on': { src: 'sol/product-savings/chip-dep-on.png', hq: 'sol/product-savings/chip-dep-on.hq.png', css: { x: 32.071, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-index-on': { src: 'sol/product-savings/chip-index-on.png', hq: 'sol/product-savings/chip-index-on.hq.png', css: { x: 32.063, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-sub-off': { src: 'sol/product-savings/chip-sub-off.png', hq: 'sol/product-savings/chip-sub-off.hq.png', css: { x: 171.25, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-sub-on': { src: 'sol/product-savings/chip-sub-on.png', hq: 'sol/product-savings/chip-sub-on.hq.png', css: { x: 139.211, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-biz-off': { src: 'sol/product-savings/chip-biz-off.png', hq: 'sol/product-savings/chip-biz-off.hq.png', css: { x: 226.504, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-biz-on': { src: 'sol/product-savings/chip-biz-on.png', hq: 'sol/product-savings/chip-biz-on.hq.png', css: { x: 226.415, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.chip-inst-off': { src: 'sol/product-savings/chip-inst-off.png', hq: 'sol/product-savings/chip-inst-off.hq.png', css: { x: 32.066, y: 102.655, w: 20, h: 20 }, mask: false, kind: 'crop' },
  'product-savings.item-sneaker': { src: 'sol/product-savings/item-sneaker.png', hq: 'sol/product-savings/item-sneaker.hq.png', css: { x: 20, y: 615.743, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-group': { src: 'sol/product-savings/item-group.png', hq: 'sol/product-savings/item-group.hq.png', css: { x: 20, y: 158.059, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-delivery': { src: 'sol/product-savings/item-delivery.png', hq: 'sol/product-savings/item-delivery.hq.png', css: { x: 20, y: 362.792, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-bulb': { src: 'sol/product-savings/item-bulb.png', hq: 'sol/product-savings/item-bulb.hq.png', css: { x: 20, y: 477.399, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-hello': { src: 'sol/product-savings/item-hello.png', hq: 'sol/product-savings/item-hello.hq.png', css: { x: 20, y: 583.76, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-month': { src: 'sol/product-savings/item-month.png', hq: 'sol/product-savings/item-month.hq.png', css: { x: 20, y: 370.601, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-smart': { src: 'sol/product-savings/item-smart.png', hq: 'sol/product-savings/item-smart.hq.png', css: { x: 20, y: 159.253, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-gift': { src: 'sol/product-savings/item-gift.png', hq: 'sol/product-savings/item-gift.hq.png', css: { x: 20, y: 265.859, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-soldier': { src: 'sol/product-savings/item-soldier.png', hq: 'sol/product-savings/item-soldier.hq.png', css: { x: 20, y: 372.225, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-officer': { src: 'sol/product-savings/item-officer.png', hq: 'sol/product-savings/item-officer.hq.png', css: { x: 20, y: 248.747, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-family': { src: 'sol/product-savings/item-family.png', hq: 'sol/product-savings/item-family.hq.png', css: { x: 20, y: 355.199, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-index-1': { src: 'sol/product-savings/item-index-1.png', hq: 'sol/product-savings/item-index-1.hq.png', css: { x: 20, y: 286.876, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-index-2': { src: 'sol/product-savings/item-index-2.png', hq: 'sol/product-savings/item-index-2.hq.png', css: { x: 20, y: 425.557, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-index-3': { src: 'sol/product-savings/item-index-3.png', hq: 'sol/product-savings/item-index-3.hq.png', css: { x: 20, y: 564.238, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-index-4': { src: 'sol/product-savings/item-index-4.png', hq: 'sol/product-savings/item-index-4.hq.png', css: { x: 20, y: 395.239, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-index-5': { src: 'sol/product-savings/item-index-5.png', hq: 'sol/product-savings/item-index-5.hq.png', css: { x: 20, y: 260.836, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-myhome': { src: 'sol/product-savings/item-myhome.png', hq: 'sol/product-savings/item-myhome.hq.png', css: { x: 20, y: 334.983, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-biz-fixed': { src: 'sol/product-savings/item-biz-fixed.png', hq: 'sol/product-savings/item-biz-fixed.hq.png', css: { x: 20, y: 563.221, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.item-biz-free': { src: 'sol/product-savings/item-biz-free.png', hq: 'sol/product-savings/item-biz-free.hq.png', css: { x: 20, y: 534.347, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-savings.lead-inst': { src: 'sol/product-savings/lead-inst.png', hq: 'sol/product-savings/lead-inst.hq.png', css: { x: 19.188, y: 491.198, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-savings.lead-dep': { src: 'sol/product-savings/lead-dep.png', hq: 'sol/product-savings/lead-dep.hq.png', css: { x: 19.188, y: 593.456, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-savings.lead-index': { src: 'sol/product-savings/lead-index.png', hq: 'sol/product-savings/lead-index.hq.png', css: { x: 19.188, y: 430.209, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-savings.lead-sub': { src: 'sol/product-savings/lead-sub.png', hq: 'sol/product-savings/lead-sub.hq.png', css: { x: 19.188, y: 157.46, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-savings.lead-biz': { src: 'sol/product-savings/lead-biz.png', hq: 'sol/product-savings/lead-biz.hq.png', css: { x: 19.188, y: 501.299, w: 26, h: 26 }, mask: false, kind: 'crop' },
  'product-savings.cta-inst-find': { src: 'sol/product-savings/cta-inst-find.png', hq: 'sol/product-savings/cta-inst-find.hq.png', css: { x: 38.281, y: 562.396, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-savings.cta-inst-compare': { src: 'sol/product-savings/cta-inst-compare.png', hq: 'sol/product-savings/cta-inst-compare.hq.png', css: { x: 38.281, y: 357.78, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-savings.cta-dep-find': { src: 'sol/product-savings/cta-dep-find.png', hq: 'sol/product-savings/cta-dep-find.hq.png', css: { x: 38.281, y: 429.016, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-savings.cta-dep-compare': { src: 'sol/product-savings/cta-dep-compare.png', hq: 'sol/product-savings/cta-dep-compare.hq.png', css: { x: 38.281, y: 510.075, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-savings.cta-index-rate': { src: 'sol/product-savings/cta-index-rate.png', hq: 'sol/product-savings/cta-index-rate.hq.png', css: { x: 38.281, y: 192.313, w: 44, h: 44 }, mask: false, kind: 'crop' },
  'product-savings.item-youth-future': { src: 'sol/product-savings/item-youth-future.svg', hq: null, css: { x: 20, y: 501.261, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-multichild': { src: 'sol/product-savings/item-multichild.svg', hq: null, css: { x: 20, y: 272.585, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-youth-first': { src: 'sol/product-savings/item-youth-first.svg', hq: null, css: { x: 20, y: 248.386, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-youth-house': { src: 'sol/product-savings/item-youth-house.svg', hq: null, css: { x: 20, y: 220.507, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-sdream': { src: 'sol/product-savings/item-sdream.svg', hq: null, css: { x: 20, y: 478.461, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-welcome': { src: 'sol/product-savings/item-welcome.svg', hq: null, css: { x: 20, y: 604.731, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-myplus': { src: 'sol/product-savings/item-myplus.svg', hq: null, css: { x: 20, y: 148.492, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.item-solpyeon': { src: 'sol/product-savings/item-solpyeon.svg', hq: null, css: { x: 20, y: 263.953, w: 24, h: 24 }, mask: true, kind: 'neutral' },
  'product-savings.promo-1': { src: 'sol/product-savings/promo-1.svg', hq: null, css: { x: 224, y: 237.38, w: 136, h: 186.8 }, mask: true, kind: 'neutral' },
  'product-savings.promo-2': { src: 'sol/product-savings/promo-2.svg', hq: null, css: { x: 224, y: 237.38, w: 136, h: 186.8 }, mask: true, kind: 'neutral' },
  'product-shared.title-chevron': { src: 'sol/product-shared/title-chevron.png', hq: 'sol/product-shared/title-chevron.hq.png', css: { x: 111.06, y: 49.69, w: 16, h: 10 }, mask: false, kind: 'crop' },
  'product-shared.title-cart': { src: 'sol/product-shared/title-cart.png', hq: 'sol/product-shared/title-cart.hq.png', css: { x: 236.1, y: 42.7, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.title-sparkle': { src: 'sol/product-shared/title-sparkle.png', hq: 'sol/product-shared/title-sparkle.hq.png', css: { x: 276.1, y: 42.7, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.title-search': { src: 'sol/product-shared/title-search.png', hq: 'sol/product-shared/title-search.hq.png', css: { x: 317.1, y: 42.7, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.chip-more': { src: 'sol/product-shared/chip-more.png', hq: 'sol/product-shared/chip-more.hq.png', css: { x: 308.355, y: 94.66, w: 36, h: 36 }, mask: false, kind: 'crop' },
  'product-shared.carousel-prev': { src: 'sol/product-shared/carousel-prev.png', hq: 'sol/product-shared/carousel-prev.hq.png', css: { x: 241.31, y: 427.44, w: 8, h: 12 }, mask: false, kind: 'crop' },
  'product-shared.carousel-next': { src: 'sol/product-shared/carousel-next.png', hq: 'sol/product-shared/carousel-next.hq.png', css: { x: 288.19, y: 427.44, w: 8, h: 12 }, mask: false, kind: 'crop' },
  'product-shared.carousel-pause': { src: 'sol/product-shared/carousel-pause.png', hq: 'sol/product-shared/carousel-pause.hq.png', css: { x: 321.772, y: 422.83, w: 21, h: 21 }, mask: false, kind: 'crop' },
  'product-shared.carousel-thumb': { src: 'sol/product-shared/carousel-thumb.png', hq: 'sol/product-shared/carousel-thumb.hq.png', css: { x: 24.375, y: 336.81, w: 13, h: 12 }, mask: false, kind: 'crop' },
  'product-shared.row-chevron': { src: 'sol/product-shared/row-chevron.png', hq: 'sol/product-shared/row-chevron.hq.png', css: { x: 315.875, y: 425.81, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.row-chevron-discover': { src: 'sol/product-shared/row-chevron-discover.png', hq: 'sol/product-shared/row-chevron-discover.hq.png', css: { x: 304.39, y: 389.56, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.more-chevron': { src: 'sol/product-shared/more-chevron.png', hq: 'sol/product-shared/more-chevron.hq.png', css: { x: 194, y: 310.69, w: 12, h: 8 }, mask: false, kind: 'crop' },
  'product-shared.less-chevron': { src: 'sol/product-shared/less-chevron.png', hq: 'sol/product-shared/less-chevron.hq.png', css: { x: 187.75, y: 158.81, w: 12, h: 8 }, mask: false, kind: 'crop' },
  'product-shared.sort-chevron': { src: 'sol/product-shared/sort-chevron.png', hq: 'sol/product-shared/sort-chevron.hq.png', css: { x: 328.125, y: 457.125, w: 10, h: 7 }, mask: false, kind: 'crop' },
  'product-shared.filter': { src: 'sol/product-shared/filter.png', hq: 'sol/product-shared/filter.hq.png', css: { x: 320.5, y: 493.31, w: 24, h: 24 }, mask: false, kind: 'crop' },
  'product-shared.band-link-chevron': { src: 'sol/product-shared/band-link-chevron.png', hq: 'sol/product-shared/band-link-chevron.hq.png', css: { x: 124.125, y: 287.75, w: 8, h: 12 }, mask: false, kind: 'crop' },
} as const satisfies Readonly<Record<string, SolArtEntry>>

export type SolArtKey = keyof typeof SOL_ART

/** mask: true 인 칸 — 비교 도구가 뺄 상자 (기준 프레임 자리, CSS px). exclude 는 overlay_diff.py --exclude-css 값 그대로.
 *  스크롤로 자리가 바뀌는 화면에서는 DOM 의 [data-sol-art-mask] 요소 상자를 쓰는 편이 정확하다 (solArtImg 가 붙인다). */
export const SOL_ART_MASKS: readonly { readonly key: string; readonly css: SolArtBox; readonly exclude: string }[] = [
  { key: 'product-card.plate-credit-01', css: { x: 19.8, y: 265.04, w: 52, h: 82 }, exclude: '19.8,265.04,71.8,347.04' },
  { key: 'product-card.plate-credit-02', css: { x: 19.8, y: 378.67, w: 52, h: 82 }, exclude: '19.8,378.67,71.8,460.67' },
  { key: 'product-card.plate-credit-03', css: { x: 19.8, y: 177.76, w: 52, h: 82 }, exclude: '19.8,177.76,71.8,259.76' },
  { key: 'product-card.plate-credit-04', css: { x: 19.8, y: 292.14, w: 52, h: 82 }, exclude: '19.8,292.14,71.8,374.14' },
  { key: 'product-card.plate-credit-05', css: { x: 19.8, y: 405.88, w: 52, h: 82 }, exclude: '19.8,405.88,71.8,487.88' },
  { key: 'product-card.plate-credit-06', css: { x: 19.8, y: 520.25, w: 52, h: 82 }, exclude: '19.8,520.25,71.8,602.25' },
  { key: 'product-card.plate-credit-07', css: { x: 19.8, y: 287.15, w: 52, h: 82 }, exclude: '19.8,287.15,71.8,369.15' },
  { key: 'product-card.plate-credit-08', css: { x: 19.8, y: 170.7, w: 52, h: 82 }, exclude: '19.8,170.7,71.8,252.7' },
  { key: 'product-card.plate-credit-09', css: { x: 19.8, y: 499.31, w: 52, h: 82 }, exclude: '19.8,499.31,71.8,581.31' },
  { key: 'product-card.plate-credit-10', css: { x: 19.8, y: 381.22, w: 52, h: 82 }, exclude: '19.8,381.22,71.8,463.22' },
  { key: 'product-card.plate-credit-11', css: { x: 19.8, y: 269.52, w: 52, h: 82 }, exclude: '19.8,269.52,71.8,351.52' },
  { key: 'product-card.plate-credit-12', css: { x: 19.8, y: 463.38, w: 52, h: 82 }, exclude: '19.8,463.38,71.8,545.38' },
  { key: 'product-card.plate-credit-13', css: { x: 19.8, y: 227.7, w: 52, h: 82 }, exclude: '19.8,227.7,71.8,309.7' },
  { key: 'product-card.plate-credit-14', css: { x: 19.8, y: 333.65, w: 52, h: 82 }, exclude: '19.8,333.65,71.8,415.65' },
  { key: 'product-card.plate-credit-15', css: { x: 19.8, y: 237.57, w: 52, h: 82 }, exclude: '19.8,237.57,71.8,319.57' },
  { key: 'product-card.plate-credit-16', css: { x: 19.8, y: 545.33, w: 52, h: 82 }, exclude: '19.8,545.33,71.8,627.33' },
  { key: 'product-card.plate-credit-17', css: { x: 19.8, y: 448.38, w: 52, h: 82 }, exclude: '19.8,448.38,71.8,530.38' },
  { key: 'product-card.plate-credit-18', css: { x: 19.8, y: 412.02, w: 52, h: 82 }, exclude: '19.8,412.02,71.8,494.02' },
  { key: 'product-card.plate-credit-19', css: { x: 19.8, y: 160.86, w: 52, h: 82 }, exclude: '19.8,160.86,71.8,242.86' },
  { key: 'product-card.plate-credit-20', css: { x: 19.8, y: 266.5, w: 52, h: 82 }, exclude: '19.8,266.5,71.8,348.5' },
  { key: 'product-card.plate-credit-21', css: { x: 19.8, y: 373.05, w: 52, h: 82 }, exclude: '19.8,373.05,71.8,455.05' },
  { key: 'product-card.plate-credit-22', css: { x: 19.8, y: 478.5, w: 52, h: 82 }, exclude: '19.8,478.5,71.8,560.5' },
  { key: 'product-card.plate-credit-23', css: { x: 19.8, y: 241.5, w: 52, h: 82 }, exclude: '19.8,241.5,71.8,323.5' },
  { key: 'product-card.plate-credit-24', css: { x: 19.8, y: 347.83, w: 52, h: 82 }, exclude: '19.8,347.83,71.8,429.83' },
  { key: 'product-card.plate-credit-25', css: { x: 19.8, y: 453.39, w: 52, h: 82 }, exclude: '19.8,453.39,71.8,535.39' },
  { key: 'product-card.plate-credit-26', css: { x: 19.8, y: 232.75, w: 52, h: 82 }, exclude: '19.8,232.75,71.8,314.75' },
  { key: 'product-card.plate-credit-27', css: { x: 19.8, y: 338.63, w: 52, h: 82 }, exclude: '19.8,338.63,71.8,420.63' },
  { key: 'product-card.plate-credit-28', css: { x: 19.8, y: 444.75, w: 52, h: 82 }, exclude: '19.8,444.75,71.8,526.75' },
  { key: 'product-card.plate-credit-29', css: { x: 19.8, y: 550.87, w: 52, h: 82 }, exclude: '19.8,550.87,71.8,632.87' },
  { key: 'product-card.plate-credit-30', css: { x: 19.8, y: 334.05, w: 52, h: 82 }, exclude: '19.8,334.05,71.8,416.05' },
  { key: 'product-card.plate-credit-31', css: { x: 19.8, y: 440.25, w: 52, h: 82 }, exclude: '19.8,440.25,71.8,522.25' },
  { key: 'product-card.plate-credit-32', css: { x: 19.8, y: 545.92, w: 52, h: 82 }, exclude: '19.8,545.92,71.8,627.92' },
  { key: 'product-card.plate-credit-33', css: { x: 19.8, y: 191.5, w: 52, h: 82 }, exclude: '19.8,191.5,71.8,273.5' },
  { key: 'product-card.plate-credit-34', css: { x: 19.8, y: 297.13, w: 52, h: 82 }, exclude: '19.8,297.13,71.8,379.13' },
  { key: 'product-card.plate-check-01', css: { x: 19.8, y: 434.62, w: 52, h: 82 }, exclude: '19.8,434.62,71.8,516.62' },
  { key: 'product-card.plate-check-02', css: { x: 19.8, y: 184.92, w: 52, h: 82 }, exclude: '19.8,184.92,71.8,266.92' },
  { key: 'product-card.plate-check-03', css: { x: 19.8, y: 152.91, w: 52, h: 82 }, exclude: '19.8,152.91,71.8,234.91' },
  { key: 'product-card.plate-check-04', css: { x: 19.8, y: 267.09, w: 52, h: 82 }, exclude: '19.8,267.09,71.8,349.09' },
  { key: 'product-card.plate-check-05', css: { x: 19.8, y: 381.43, w: 52, h: 82 }, exclude: '19.8,381.43,71.8,463.43' },
  { key: 'product-card.plate-check-06', css: { x: 19.8, y: 182.44, w: 52, h: 82 }, exclude: '19.8,182.44,71.8,264.44' },
  { key: 'product-card.plate-check-07', css: { x: 19.8, y: 296.46, w: 52, h: 82 }, exclude: '19.8,296.46,71.8,378.46' },
  { key: 'product-card.plate-check-08', css: { x: 19.8, y: 389.54, w: 52, h: 82 }, exclude: '19.8,389.54,71.8,471.54' },
  { key: 'product-card.plate-check-09', css: { x: 19.8, y: 256.5, w: 52, h: 82 }, exclude: '19.8,256.5,71.8,338.5' },
  { key: 'product-card.plate-check-10', css: { x: 19.8, y: 362.75, w: 52, h: 82 }, exclude: '19.8,362.75,71.8,444.75' },
  { key: 'product-card.plate-check-11', css: { x: 19.8, y: 468.69, w: 52, h: 82 }, exclude: '19.8,468.69,71.8,550.69' },
  { key: 'product-card.plate-check-12', css: { x: 19.8, y: 574.31, w: 52, h: 82 }, exclude: '19.8,574.31,71.8,656.31' },
  { key: 'product-card.plate-check-14', css: { x: 19.8, y: 519.57, w: 52, h: 82 }, exclude: '19.8,519.57,71.8,601.57' },
  { key: 'product-card.plate-check-15', css: { x: 19.8, y: 501.7, w: 52, h: 82 }, exclude: '19.8,501.7,71.8,583.7' },
  { key: 'product-card.plate-check-16', css: { x: 19.8, y: 419.62, w: 52, h: 82 }, exclude: '19.8,419.62,71.8,501.62' },
  { key: 'product-card.plate-check-17', css: { x: 19.8, y: 207.12, w: 52, h: 82 }, exclude: '19.8,207.12,71.8,289.12' },
  { key: 'product-card.plate-check-18', css: { x: 19.8, y: 357.69, w: 52, h: 82 }, exclude: '19.8,357.69,71.8,439.69' },
  { key: 'product-card.plate-check-19', css: { x: 19.8, y: 217.18, w: 52, h: 82 }, exclude: '19.8,217.18,71.8,299.18' },
  { key: 'product-card.plate-check-20', css: { x: 19.8, y: 323.08, w: 52, h: 82 }, exclude: '19.8,323.08,71.8,405.08' },
  { key: 'product-card.plate-check-21', css: { x: 19.8, y: 429.62, w: 52, h: 82 }, exclude: '19.8,429.62,71.8,511.62' },
  { key: 'product-card.plate-check-22', css: { x: 19.8, y: 436.47, w: 52, h: 82 }, exclude: '19.8,436.47,71.8,518.47' },
  { key: 'product-card.plate-check-23', css: { x: 19.8, y: 208.37, w: 52, h: 82 }, exclude: '19.8,208.37,71.8,290.37' },
  { key: 'product-card.plate-check-24', css: { x: 19.8, y: 314.59, w: 52, h: 82 }, exclude: '19.8,314.59,71.8,396.59' },
  { key: 'product-card.plate-check-25', css: { x: 19.8, y: 357.97, w: 52, h: 82 }, exclude: '19.8,357.97,71.8,439.97' },
  { key: 'product-card.plate-check-26', css: { x: 19.8, y: 203.32, w: 52, h: 82 }, exclude: '19.8,203.32,71.8,285.32' },
  { key: 'product-card.plate-check-27', css: { x: 19.8, y: 304.57, w: 52, h: 82 }, exclude: '19.8,304.57,71.8,386.57' },
  { key: 'product-card.plate-check-28', css: { x: 19.8, y: 410.23, w: 52, h: 82 }, exclude: '19.8,410.23,71.8,492.23' },
  { key: 'product-card.plate-check-29', css: { x: 19.8, y: 516.48, w: 52, h: 82 }, exclude: '19.8,516.48,71.8,598.48' },
  { key: 'product-card.plate-check-30', css: { x: 19.8, y: 538.38, w: 52, h: 82 }, exclude: '19.8,538.38,71.8,620.38' },
  { key: 'product-card.plate-check-31', css: { x: 19.8, y: 185.85, w: 52, h: 82 }, exclude: '19.8,185.85,71.8,267.85' },
  { key: 'product-card.plate-check-32', css: { x: 19.8, y: 237.75, w: 52, h: 82 }, exclude: '19.8,237.75,71.8,319.75' },
  { key: 'product-card.plate-premium-01', css: { x: 19.8, y: 530.25, w: 52, h: 82 }, exclude: '19.8,530.25,71.8,612.25' },
  { key: 'product-card.plate-premium-02', css: { x: 19.8, y: 447.75, w: 52, h: 82 }, exclude: '19.8,447.75,71.8,529.75' },
  { key: 'product-card.plate-premium-03', css: { x: 19.8, y: 184, w: 52, h: 82 }, exclude: '19.8,184,71.8,266' },
  { key: 'product-card.plate-premium-04', css: { x: 19.8, y: 299.59, w: 52, h: 82 }, exclude: '19.8,299.59,71.8,381.59' },
  { key: 'product-card.plate-premium-05', css: { x: 19.8, y: 415.26, w: 52, h: 82 }, exclude: '19.8,415.26,71.8,497.26' },
  { key: 'product-card.banner-art', css: { x: 254.5, y: 309, w: 101, h: 93 }, exclude: '254.5,309,355.5,402' },
  { key: 'product-deposit.tile-sec-shinhan', css: { x: 97.53, y: 161.7, w: 30, h: 30 }, exclude: '97.53,161.7,127.53,191.7' },
  { key: 'product-deposit.lead-sec-shinhan', css: { x: 19.2, y: 229.77, w: 26, h: 26 }, exclude: '19.2,229.77,45.2,255.77' },
  { key: 'product-deposit.chip-sec-shinhan-off', css: { x: 132.12, y: 102.66, w: 20, h: 20 }, exclude: '132.12,102.66,152.12,122.66' },
  { key: 'product-deposit.chip-sec-shinhan-on', css: { x: 32.05, y: 102.66, w: 20, h: 20 }, exclude: '32.05,102.66,52.05,122.66' },
  { key: 'product-deposit.cta-kids', css: { x: 38.3, y: 593.09, w: 44, h: 44 }, exclude: '38.3,593.09,82.3,637.09' },
  { key: 'product-deposit.cta-kid-stock', css: { x: 38.3, y: 300.67, w: 44, h: 44 }, exclude: '38.3,300.67,82.3,344.67' },
  { key: 'product-deposit.item-main-bank', css: { x: 20, y: 362.64, w: 24, h: 24 }, exclude: '20,362.64,44,386.64' },
  { key: 'product-deposit.item-taegeuk', css: { x: 20, y: 381.41, w: 24, h: 24 }, exclude: '20,381.41,44,405.41' },
  { key: 'product-deposit.item-junior', css: { x: 20, y: 399.69, w: 24, h: 24 }, exclude: '20,399.69,44,423.69' },
  { key: 'product-deposit.item-fna', css: { x: 20, y: 530.44, w: 24, h: 24 }, exclude: '20,530.44,44,554.44' },
  { key: 'product-deposit.item-startup', css: { x: 20, y: 562.33, w: 24, h: 24 }, exclude: '20,562.33,44,586.33' },
  { key: 'product-discover.zone-welcome', css: { x: 31.76, y: 461.67, w: 48, h: 48 }, exclude: '31.76,461.67,79.76,509.67' },
  { key: 'product-discover.chip-retire', css: { x: 144.28, y: 392.67, w: 20, h: 20 }, exclude: '144.28,392.67,164.28,412.67' },
  { key: 'product-discover.with-airone', css: { x: 31.76, y: 482.81, w: 24, h: 24 }, exclude: '31.76,482.81,55.76,506.81' },
  { key: 'product-discover.cmp-card', css: { x: 31.76, y: 556.505, w: 48, h: 48 }, exclude: '31.76,556.505,79.76,604.505' },
  { key: 'product-forex.item-changeup', css: { x: 20, y: 507.438, w: 24, h: 24 }, exclude: '20,507.438,44,531.438' },
  { key: 'product-forex.banner-travel', css: { x: 243.5, y: 319.5, w: 83, h: 104.5 }, exclude: '243.5,319.5,326.5,424' },
  { key: 'product-forex.banner-someday', css: { x: 237.5, y: 332, w: 104, h: 86.5 }, exclude: '237.5,332,341.5,418.5' },
  { key: 'product-forex.banner-changeup', css: { x: 232, y: 331, w: 112, h: 87.5 }, exclude: '232,331,344,418.5' },
  { key: 'product-pension.tile-irp', css: { x: 31.33, y: 162.7, w: 28, h: 28 }, exclude: '31.33,162.7,59.33,190.7' },
  { key: 'product-pension.lead-irp', css: { x: 19.19, y: 491.59, w: 26, h: 26 }, exclude: '19.19,491.59,45.19,517.59' },
  { key: 'product-pension.banner-art', css: { x: 230, y: 290, w: 128, h: 116 }, exclude: '230,290,358,406' },
  { key: 'product-pension.chip-irp', css: { x: 32.05, y: 102.67, w: 20, h: 20 }, exclude: '32.05,102.67,52.05,122.67' },
  { key: 'product-pension.band-mall', css: { x: 261.41, y: 377.52, w: 64, h: 64 }, exclude: '261.41,377.52,325.41,441.52' },
  { key: 'product-savings.item-youth-future', css: { x: 20, y: 501.261, w: 24, h: 24 }, exclude: '20,501.261,44,525.261' },
  { key: 'product-savings.item-multichild', css: { x: 20, y: 272.585, w: 24, h: 24 }, exclude: '20,272.585,44,296.585' },
  { key: 'product-savings.item-youth-first', css: { x: 20, y: 248.386, w: 24, h: 24 }, exclude: '20,248.386,44,272.386' },
  { key: 'product-savings.item-youth-house', css: { x: 20, y: 220.507, w: 24, h: 24 }, exclude: '20,220.507,44,244.507' },
  { key: 'product-savings.item-sdream', css: { x: 20, y: 478.461, w: 24, h: 24 }, exclude: '20,478.461,44,502.461' },
  { key: 'product-savings.item-welcome', css: { x: 20, y: 604.731, w: 24, h: 24 }, exclude: '20,604.731,44,628.731' },
  { key: 'product-savings.item-myplus', css: { x: 20, y: 148.492, w: 24, h: 24 }, exclude: '20,148.492,44,172.492' },
  { key: 'product-savings.item-solpyeon', css: { x: 20, y: 263.953, w: 24, h: 24 }, exclude: '20,263.953,44,287.953' },
  { key: 'product-savings.promo-1', css: { x: 224, y: 237.38, w: 136, h: 186.8 }, exclude: '224,237.38,360,424.18' },
  { key: 'product-savings.promo-2', css: { x: 224, y: 237.38, w: 136, h: 186.8 }, exclude: '224,237.38,360,424.18' },
]

/** 키 → 항목 (표가 비어 SolArtKey 가 never 여도 타입이 무너지지 않게 넓힌 보기) */
const ART: Readonly<Record<string, SolArtEntry>> = SOL_ART

export function hasSolArt(key: string): key is SolArtKey {
  return Object.prototype.hasOwnProperty.call(ART, key)
}

export function solArt(key: SolArtKey): SolArtEntry {
  return ART[key]
}

/** 그림 URL. 기본 'hq'(있으면 선명한 판, 없으면 src) · 'src' 는 frame px 1:1 판 (영상과 화소 비교·디버그용). */
export function artSrc(key: SolArtKey, which: 'hq' | 'src' = 'hq'): string {
  const a = ART[key]
  return import.meta.env.BASE_URL + (which === 'hq' && a.hq ? a.hq : a.src)
}

export type SolArtImgProps = ImgHTMLAttributes<HTMLImageElement> & {
  'data-sol-art': string
  'data-sol-art-mask'?: 'true'
}

export interface SolArtImgOptions {
  /** 부모 상자의 화면 절대 CSS 좌표 — 주면 position:absolute 로 css 상자 자리에 놓는다 (부모는 position:relative) */
  readonly origin?: { readonly x: number; readonly y: number }
  /** 'hq'(기본, 선명한 판) | 'src'(frame px 1:1 판) */
  readonly which?: 'hq' | 'src'
  /** 기본 true — 소수 위치·크기를 transform 으로 정확히. false 면 소수 그대로 (Chromium 이 정수 CSS px 로 반올림해 그린다) */
  readonly exact?: boolean
}

/**
 * <img {...solArtImg(key)} /> 용 속성 — src(artSrc) · alt="" · draggable=false · data-sol-art(키) · data-sol-art-mask(mask 칸) · style.
 * Chromium 실측(spec/README.md 자체 시험): 그림의 left/top/width/height 는 정수 CSS px 로 반올림되어 그려진다
 * (Playwright 360x800 DSF 2: y 42.69 → 43, 94.66 → 95, x 308.25 → 308). 그래서 exact(기본)면 크기를 정수 CSS px 로 두고 남는
 * 소수 크기는 scale(), origin 을 주면 left/top 을 정수로 내리고 남는 소수 위치는 translate() 로 준다 (transform 은 반올림되지 않음).
 * origin 이 없으면 흐름 배치(슬롯이 자리를 정함) — 크기만 맞춘다. 부모가 소수 위치면 그 반올림은 부모 몫으로 남는다.
 */
export function solArtImg(key: SolArtKey, opts: SolArtImgOptions = {}): SolArtImgProps {
  const { origin, which = 'hq', exact = true } = opts
  const a = ART[key]
  const r4 = (v: number) => Math.round(v * 1e4) / 1e4
  const w = exact ? Math.max(1, Math.round(a.css.w)) : a.css.w
  const h = exact ? Math.max(1, Math.round(a.css.h)) : a.css.h
  const style: CSSProperties = { width: w, height: h }
  let tx = 0
  let ty = 0
  if (origin) {
    const left = r4(a.css.x - origin.x)
    const top = r4(a.css.y - origin.y)
    style.position = 'absolute'
    style.left = exact ? Math.floor(left) : left
    style.top = exact ? Math.floor(top) : top
    if (exact) {
      tx = r4(left - Math.floor(left))
      ty = r4(top - Math.floor(top))
    }
  }
  const sx = r4(a.css.w / w)
  const sy = r4(a.css.h / h)
  if (tx !== 0 || ty !== 0 || sx !== 1 || sy !== 1) {
    style.transformOrigin = '0 0'
    style.transform = `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`
  }
  const props: SolArtImgProps = { src: artSrc(key, which), alt: '', draggable: false, 'data-sol-art': key, style }
  if (a.mask) props['data-sol-art-mask'] = 'true'
  return props
}
