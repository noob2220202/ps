// SolProductLoanNeutral — 모든상품 > 대출 탭의 중립 대체 그림(React SVG). 일반 아이콘은 여기 없다 — 영상 크롭(SolArt
//   'product-loan.*', kind 'crop')을 쓴다. 여기 있는 것은 잘라 쓰지 않는 자리뿐이다(spec/product-loan.assets.json 의 kind 'neutral' 15개):
//     로고 9  item-housing-hf · item-housing-hug · item-housing-sgi · item-special-sgi · item-special-swap ·
//             item-biz-ddangyo · item-biz-naverpay · item-biz-toss · item-biz-kakaopay        (bare 24 칸)
//     카드 2  item-car-new-card · item-car-green-card                                          (bare 24 칸)
//     표식 1  item-special-myplus                                                              (bare 24 칸, brand-other)
//     캐릭터 2 item-special-soldier (bare 24 칸) · cta-housing-youth (CTA 44 칸)
//     프로모 1 banner-scale — 탭 맨 위 배너 그림 103.5x78, 캐러셀 그림 칸(패널 x 224–360) 안 (12.5, 95.44)
//   같은 자리·크기·주요 색·색 면적비만 맞춘 납작한 도형(데이터와 근거: SolProductLoanNeutralData.ts). 글자·마크·얼굴은 없다.
//   비교 하네스에서는 이 칸을 마스크한다(spec mask:true · data-sol-art-mask).
//   <img src={artSrc('product-loan.item-biz-toss')}/> 로 같은 그림(SVG 파일)을 쓸 수도 있다 — 파일은 이 데이터에서 만든 것(loanNeutralSvg).
import { LOAN_NEUTRAL, type LoanNeutralName, type LoanNeutralShape } from './SolProductLoanNeutralData.ts'

function Shape({ s }: { s: LoanNeutralShape }) {
  switch (s.t) {
    case 'circle':
      return <circle cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} opacity={s.opacity} />
    case 'ellipse':
      return <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={s.fill} />
    case 'rect':
      return (
        <rect
          x={s.x}
          y={s.y}
          width={s.w}
          height={s.h}
          rx={s.rx}
          fill={s.fill}
          transform={s.rotate ? `rotate(${s.rotate} ${s.x + s.w / 2} ${s.y + s.h / 2})` : undefined}
        />
      )
    case 'path':
      return s.stroke ? (
        <path d={s.d} fill="none" stroke={s.stroke} strokeWidth={s.sw ?? 1} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d={s.d} fill={s.fill ?? 'none'} />
      )
  }
}

/** 중립 대체 그림 하나 — 에셋 상자 크기(w x h CSS px) 그대로. 자리는 부르는 쪽 슬롯(bare 24 · CTA 44 · 배너 그림 칸 안 절대 배치)이 정한다. */
export function LoanNeutralArt({ name }: { name: LoanNeutralName }) {
  const a = LOAN_NEUTRAL[name]
  return (
    <svg
      width={a.w}
      height={a.h}
      viewBox={`0 0 ${a.w} ${a.h}`}
      aria-hidden="true"
      focusable="false"
      data-sol-art-mask="true"
      data-sol-neutral={`product-loan.${name}`}
      style={{ display: 'block', overflow: 'hidden' }}
    >
      {a.shapes.map((s, i) => (
        <Shape key={i} s={s} />
      ))}
    </svg>
  )
}
