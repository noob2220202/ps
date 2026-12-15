// SolProductInvestNeutral — 모든상품 > 투자 탭에서 예전에 납작한 도형으로 대신 그리던 칸 10개(캐릭터 4 · 로고 2 · 표식 1 · 프로모 3).
//   이제 다른 아이콘처럼 영상에서 잘라낸 그림(SolArt 'product-invest.<이름>', kind 'crop')을 같은 칸 크기로 그린다.
//   자리는 부르는 쪽 슬롯(타일 30 · 칩 20 · 머리 28 · bare 24 · CTA 44)이, 프로모는 데이터의 at 이 정한다.
import type { CSSProperties } from 'react'
import type { SolArtKey } from './SolArt.ts'
import { SolCropArt } from './SolCropArt.tsx'
import { INVEST_NEUTRAL, type InvestNeutralName } from './SolProductInvestNeutralData.ts'

export interface InvestNeutralArtProps {
  name: InvestNeutralName
  /** 프로모(at 있음)만: true 면 Carousel 그림 칸 기준 at 자리에 position:absolute 로 놓는다 */
  place?: boolean
}

export function InvestNeutralArt({ name, place = false }: InvestNeutralArtProps) {
  const a = INVEST_NEUTRAL[name]
  const style: CSSProperties = {}
  if (place && a.at) {
    style.position = 'absolute'
    style.left = a.at[0]
    style.top = a.at[1]
  }
  return <SolCropArt k={`product-invest.${name}` as SolArtKey} w={a.w} h={a.h} style={style} />
}
