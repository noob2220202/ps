// SolProductInvestNeutral — 모든상품 > 투자 탭의 중립 대체 그림(React SVG). 일반 아이콘은 여기 없다 — 영상 크롭(SolArt
//   'product-invest.*', kind 'crop')을 쓴다. 여기 있는 것은 잘라 쓰지 않는 자리뿐이다(spec/product-invest.assets.json 의 kind 'neutral' 10개):
//     캐릭터 4    tile-pension(타일 30) · lead-pension(섹션 머리 28) · chip-pension · chip-pension-on(칩 20)   — 안경 쓴 인물 그림
//     로고 2      cta-marathon(CTA 44, 캠페인 워드마크) · item-krx(bare 24, 거래소 워드마크)
//     표식 1      cta-point-gold(CTA 44, 'P' 코인 — brand-other)
//     프로모 3    promo-marathon · promo-lounge · promo-news — Carousel 그림 칸(패널 x224–360 · y0–186.8) 안, 자리 = 데이터의 at
//   같은 자리·크기·주요 색·색 면적비만 맞춘 납작한 도형(데이터와 근거: SolProductInvestNeutralData.ts). 글자·마크·얼굴은 없다.
//   비교 하네스에서는 이 칸을 마스크한다(spec mask:true · data-sol-art-mask).
//   <img src={artSrc('product-invest.item-krx')}/> 로 같은 그림(SVG 파일)을 쓸 수도 있다 — 파일은 이 데이터에서 만든 것(investNeutralSvg).
import type { CSSProperties } from 'react'
import { INVEST_NEUTRAL, type InvestNeutralName, type InvestNeutralShape } from './SolProductInvestNeutralData.ts'

function Shape({ s }: { s: InvestNeutralShape }) {
  switch (s.t) {
    case 'circle':
      return <circle cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
    case 'rect':
      return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={s.fill} />
    case 'path':
      return <path d={s.d} fill={s.fill} />
  }
}

export interface InvestNeutralArtProps {
  name: InvestNeutralName
  /** 프로모(at 있음)만: true 면 Carousel 그림 칸 기준 at 자리에 position:absolute 로 놓는다 */
  place?: boolean
}

/** 중립 대체 그림 하나 — 에셋 상자 크기(w x h CSS px) 그대로. 자리는 부르는 쪽 슬롯(타일 30 · 칩 20 · 머리 28 · bare 24 · CTA 44)이, 프로모는 at 이 정한다. */
export function InvestNeutralArt({ name, place = false }: InvestNeutralArtProps) {
  const a = INVEST_NEUTRAL[name]
  const style: CSSProperties = { display: 'block', flex: 'none', overflow: 'hidden' }
  if (place && a.at) {
    style.position = 'absolute'
    style.left = a.at[0]
    style.top = a.at[1]
  }
  return (
    <svg
      width={a.w}
      height={a.h}
      viewBox={`0 0 ${a.w} ${a.h}`}
      aria-hidden="true"
      focusable="false"
      data-sol-art-mask="true"
      data-sol-neutral={`product-invest.${name}`}
      style={style}
    >
      {a.shapes.map((s, i) => (
        <Shape key={i} s={s} />
      ))}
    </svg>
  )
}
