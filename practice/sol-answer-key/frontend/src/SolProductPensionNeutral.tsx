// SolProductPensionNeutral — 모든상품 > 퇴직연금 탭에서 예전에 납작한 도형으로 대신 그리던 칸.
//     PensionNeutralPerson    어르신 그림 — 타일 28 · 섹션 헤더 26 · 칩 20 (SolArt tile-irp · lead-irp · chip-irp)
//     PensionNeutralBannerArt 탭 맨 위 배너 그림 128x116 (SolArt banner-art)
//     PensionNeutralBandArt   띠 '퇴직연금 운용상품몰' 그림 64x64 (SolArt band-mall)
//   이제 영상에서 잘라낸 그림(kind 'crop')을 같은 칸 크기로 그린다.
import type { SolArtKey } from './SolArt.ts'
import { SolCropArt } from './SolCropArt.tsx'
import { PENSION_NEUTRAL_BAND, PENSION_NEUTRAL_BANNER, PERSON_PLACEMENT, type PensionPersonSlot } from './SolProductPensionNeutralData.ts'

/** 어르신 그림 — slot 크기(28/26/20)의 정사각 칸을 채운다 */
export function PensionNeutralPerson({ slot }: { slot: PensionPersonSlot }) {
  const size = PERSON_PLACEMENT[slot].size
  return <SolCropArt k={`product-pension.${slot}-irp` as SolArtKey} w={size} h={size} />
}

/** 탭 맨 위 배너 그림 128x116 — 캐러셀 그림 칸 안에 절대 배치해서 쓴다 */
export function PensionNeutralBannerArt() {
  return <SolCropArt k="product-pension.banner-art" w={PENSION_NEUTRAL_BANNER.w} h={PENSION_NEUTRAL_BANNER.h} />
}

/** 띠 그림 칸 64x64 */
export function PensionNeutralBandArt() {
  return <SolCropArt k="product-pension.band-mall" w={PENSION_NEUTRAL_BAND.w} h={PENSION_NEUTRAL_BAND.h} />
}
