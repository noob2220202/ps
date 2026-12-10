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
// 원본 표: spec/product-shared.assets.json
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
