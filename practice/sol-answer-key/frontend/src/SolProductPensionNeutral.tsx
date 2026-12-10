// SolProductPensionNeutral — 모든상품 > 퇴직연금 탭의 중립 대체 그림(React SVG). 일반 아이콘은 여기 없다 — 영상 크롭(SolArt
//   'product-pension.*', kind 'crop')을 쓴다. 여기 있는 것은 잘라 쓰지 않는 자리뿐이다:
//     PensionNeutralPerson    어르신 그림(캐릭터) 자리 — 타일 28 · 섹션 헤더 26 · 칩 20 (SolArt tile-irp · lead-irp · chip-irp 와 같은 그림)
//     PensionNeutralBannerArt 탭 맨 위 배너 3D 일러스트(프로모) 자리 128x116 (SolArt banner-art)
//     PensionNeutralBandArt   띠 '퇴직연금 운용상품몰' 3D 일러스트(프로모) 자리 64x64 (SolArt band-mall)
//   같은 자리·크기·주요 색·색 면적비만 맞춘 납작한 원·둥근 사각(데이터와 근거: SolProductPensionNeutralData.ts). 투명 바탕이라
//   칩 활성/비활성처럼 바탕이 바뀌어도 한 그림을 쓴다. 비교 하네스에서는 이 칸을 마스크한다(spec mask:true · data-sol-art-mask).
//   <img src={artSrc('product-pension.tile-irp')}/> 로 같은 그림(SVG 파일)을 쓸 수도 있다 — 파일은 이 데이터에서 만든 것.
import type { ReactNode } from 'react'
import {
  PENSION_NEUTRAL_BAND,
  PENSION_NEUTRAL_BANNER,
  PENSION_NEUTRAL_PERSON,
  PERSON_PLACEMENT,
  personTransform,
  type PensionNeutralArt,
  type PensionPersonSlot,
} from './SolProductPensionNeutralData.ts'

function Shapes({ art }: { art: PensionNeutralArt }) {
  return (
    <>
      {art.shapes.map((s, i) =>
        s.t === 'circle' ? (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
        ) : (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={s.fill} />
        ),
      )}
    </>
  )
}

function Frame({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      focusable="false"
      data-sol-art-mask="true"
      style={{ display: 'block', overflow: 'hidden' }}
    >
      {children}
    </svg>
  )
}

/** 어르신 그림 자리 — slot 크기(28/26/20)의 정사각 칸을 채운다 */
export function PensionNeutralPerson({ slot }: { slot: PensionPersonSlot }) {
  const size = PERSON_PLACEMENT[slot].size
  return (
    <Frame w={size} h={size}>
      <g transform={personTransform(slot)}>
        <Shapes art={PENSION_NEUTRAL_PERSON} />
      </g>
    </Frame>
  )
}

/** 탭 맨 위 배너 그림 자리 128x116 — 캐러셀 그림 칸(136x186.8) 안 (6, 52.37) 에 절대 배치해서 쓴다 */
export function PensionNeutralBannerArt() {
  return (
    <Frame w={PENSION_NEUTRAL_BANNER.w} h={PENSION_NEUTRAL_BANNER.h}>
      <Shapes art={PENSION_NEUTRAL_BANNER} />
    </Frame>
  )
}

/** 띠 그림 칸 64x64 */
export function PensionNeutralBandArt() {
  return (
    <Frame w={PENSION_NEUTRAL_BAND.w} h={PENSION_NEUTRAL_BAND.h}>
      <Shapes art={PENSION_NEUTRAL_BAND} />
    </Frame>
  )
}
