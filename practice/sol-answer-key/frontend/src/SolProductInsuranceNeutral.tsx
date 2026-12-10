// SolProductInsuranceNeutral — 모든상품 > 보험 탭의 중립 대체 그림(로고·배너/프로모·캐릭터 자리) 컴포넌트.
//   영상에서 잘라 쓰지 않는 칸 3개만 있다(나머지 일반 아이콘 20개는 영상 크롭 — SolArt 'product-insurance.*' kind 'crop').
//     <InsurancePromoArtNeutral />   SOLmate 추천상품 캐러셀 3장 공용 그림(배너·프로모 그림 → promo) 107×73
//     <InsuranceBandGuideNeutral />  보장 섹션 띠 CTA '서비스 안내' 그림(서류 위 'S' 브랜드 표식 → brand-other) 64×64
//     <InsuranceItemRetireNeutral /> 저축 투자 '노후대비' 항목 아이콘(안경 쓴 인물 = 사람 얼굴 → character) 24×24
//   도형 데이터는 SolProductInsuranceNeutralData.ts (같은 데이터로 public/sol/product-insurance/<name>.svg 도 만든다 — SolArt 의
//   artSrc/solArtImg 로 <img> 로 써도 같은 그림). 근거(정지 구간·색 군집·상자 실측)는 spec/product-insurance.assets.json notes.
//   비교 하네스가 이 칸을 빼도록 data-sol-art(키) · data-sol-art-mask="true" 를 단다(solArtImg 와 같은 약속).
//   크기: 기본은 상자 크기(CSS px) 그대로. 슬롯이 크기를 정하면 className/style 로 덮는다(viewBox 비율 유지).
//   배치 예:
//     캐러셀 image 칸(패널 기준 x 224–360 · y 0–186.8, 칸 안 절대배치는 그림 몫):
//       image: <InsurancePromoArtNeutral style={{ position: 'absolute', left: 237.5 - 224, top: 98.1 }} />
//       (스펙 cssBox 는 195.149–195.901초 화면 기준 [237.5, 351.5, 107, 73], 그때 패널 윗변 253.4)
//     띠 CTA: ctasAfter={[{ variant: 'band', …, art: <InsuranceBandGuideNeutral /> }]}
//     항목: { icon: <InsuranceItemRetireNeutral />, name: '노후대비' }
import type { CSSProperties } from 'react'
import {
  INSURANCE_NEUTRAL_BAND_GUIDE,
  INSURANCE_NEUTRAL_ITEM_RETIRE,
  INSURANCE_NEUTRAL_PROMO_ART,
  type InsuranceNeutralArt,
} from './SolProductInsuranceNeutralData.ts'

export interface InsuranceNeutralProps {
  className?: string
  style?: CSSProperties
}

function NeutralArt({ art, className, style }: InsuranceNeutralProps & { art: InsuranceNeutralArt }) {
  const { w, h } = art.css
  return (
    <svg
      className={className}
      style={style}
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      focusable="false"
      data-sol-art={art.key}
      data-sol-art-mask="true"
    >
      {art.shapes.map((s, i) =>
        s.type === 'circle' ? (
          <ellipse key={i} cx={s.x + s.w / 2} cy={s.y + s.h / 2} rx={s.w / 2} ry={s.h / 2} fill={s.fill} />
        ) : (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} fill={s.fill} />
        ),
      )}
    </svg>
  )
}

/** 캐러셀 3장 공용 그림 자리 — 배너·프로모 그림(3D 지폐·하트·₩ 코인)의 중립 대체, 107×73 */
export function InsurancePromoArtNeutral(props: InsuranceNeutralProps) {
  return <NeutralArt art={INSURANCE_NEUTRAL_PROMO_ART} {...props} />
}

/** '보험, 가입절차와 이용안내 확인하기' 띠 그림 칸 — 서류 위 브랜드 표식이 있어 중립 대체, 64×64 */
export function InsuranceBandGuideNeutral(props: InsuranceNeutralProps) {
  return <NeutralArt art={INSURANCE_NEUTRAL_BAND_GUIDE} {...props} />
}

/** '노후대비' 항목 아이콘 칸 — 사람 얼굴(안경)이 있는 그림이라 중립 대체, 24×24 */
export function InsuranceItemRetireNeutral(props: InsuranceNeutralProps) {
  return <NeutralArt art={INSURANCE_NEUTRAL_ITEM_RETIRE} {...props} />
}
