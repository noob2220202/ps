// SolProductDiscoverNeutral — 모든상품 > 발견 탭에서 예전에 납작한 도형으로 대신 그리던 칸 4개(zone-welcome · cmp-card · chip-retire · with-airone).
//   이제 다른 아이콘처럼 영상에서 잘라낸 그림(SolArt 'product-discover.<이름>', kind 'crop')을 같은 칸 크기로 그린다.
//   크기는 인라인 style 로 준다 — 섹션 타일 칸의 `> svg { 30x30 }` 규칙과 상관없이 48 그림이 그대로 나오게.
import type { SolArtKey } from './SolArt.ts'
import { SolCropArt } from './SolCropArt.tsx'
import { DISCOVER_NEUTRAL, type DiscoverNeutralName } from './SolProductDiscoverNeutralData.ts'

/** 칸(48 타일 · 24 맨 아이콘 · 20 칩) 크기 그대로 채운다 */
export function DiscoverNeutralArt({ name }: { name: DiscoverNeutralName }) {
  const art = DISCOVER_NEUTRAL[name]
  return <SolCropArt k={`product-discover.${name}` as SolArtKey} w={art.w} h={art.h} />
}
