// SolProductSavingsNeutral — 모든상품 > 저축 탭 중립 대체 그림(로고·캐릭터·프로모 자리) 컴포넌트.
//   데이터·근거는 SolProductSavingsNeutralData.ts. 같은 데이터로 만든 public/sol/product-savings/<이름>.svg 가 SolArt 의 src 이므로
//   보통은 <img src={artSrc('product-savings.item-welcome')} alt="" /> 로 쓰고, 인라인 SVG 가 필요할 때만 이 컴포넌트를 쓴다
//   (캐러셀처럼 같은 그림이 DOM 에 여러 번 들어가도 그라데이션 id 가 겹치지 않게 useId 로 접두어를 붙인다).
//   크기: 기본은 데이터의 상자 크기(CSS px). 비교 하네스는 이 칸을 마스크한다(spec mask: true).
import { useId } from 'react'
import { SAVINGS_NEUTRAL_ART, type NeutralArt, type SavingsNeutralName } from './SolProductSavingsNeutralData.ts'

export interface SavingsNeutralArtProps {
  name: SavingsNeutralName
  /** 그릴 폭(CSS px) — 높이는 비율대로. 기본 = 상자 폭 */
  width?: number
  className?: string
}

export default function SavingsNeutralArt({ name, width, className }: SavingsNeutralArtProps) {
  const uid = 'svn' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const art: NeutralArt = SAVINGS_NEUTRAL_ART[name]
  const w = width ?? art.w
  const fill = (f: string) => (f.startsWith('grad:') ? `url(#${uid}-${f.slice(5)})` : f)
  return (
    <svg
      className={className}
      width={w}
      height={(w * art.h) / art.w}
      viewBox={`0 0 ${art.w} ${art.h}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
      data-sol-neutral={name}
    >
      {art.gradients && (
        <defs>
          {art.gradients.map((g) => (
            <linearGradient key={g.id} id={`${uid}-${g.id}`} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} gradientUnits="userSpaceOnUse">
              {g.stops.map(([o, c]) => (
                <stop key={o} offset={o} stopColor={c} />
              ))}
            </linearGradient>
          ))}
        </defs>
      )}
      {art.shapes.map((s, i) =>
        s.t === 'rect' ? (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={fill(s.fill)} />
        ) : (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={fill(s.fill)} />
        ),
      )}
    </svg>
  )
}
