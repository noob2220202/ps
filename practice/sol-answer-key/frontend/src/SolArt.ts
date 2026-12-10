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
// 원본 표: spec/product-deposit.assets.json, spec/product-savings.assets.json, spec/product-shared.assets.json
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
