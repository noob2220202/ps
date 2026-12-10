// SolProductDiscoverNeutral — 모든상품 > 발견 탭의 중립 대체 그림(React SVG). 일반 아이콘은 여기 없다 — 영상 크롭(SolArt
//   'product-discover.*', kind 'crop')을 쓴다. 여기 있는 것은 잘라 쓰지 않는 자리뿐이다(spec/product-discover.assets.json kind 'neutral'):
//     zone-welcome  특화 ZONE '슈퍼SOL 웰컴 정기예금' 타일 48 — 은행 로고 동전(logo)
//     cmp-card      상품 비교하기 '카드' 타일 48 — 카드 위 은행 로고(logo)
//     chip-retire   요즘 내 관심사는? '은퇴' 칩 아이콘 20 — 얼굴 있는 사람 그림(character)
//     with-airone   함께하면 좋은 상품 '신한카드 Air One 신한카드' 맨 아이콘 24 — 카드 앞면(card)
//   같은 자리·크기·주요 색·색 면적비만 맞춘 납작한 사각·원(데이터와 근거: SolProductDiscoverNeutralData.ts). 투명 바탕이라 칸의 CSS 바탕
//   (타일 #171c29 · 비활성 칩 #171c29)이 비친다. 비교 하네스에서는 이 칸을 마스크한다(spec mask:true · data-sol-art-mask).
//   화면(SolProductDiscover.tsx)은 이 컴포넌트를 쓴다. public/sol/product-discover/<이름>.svg 는 같은 데이터로 만든 정적 사본(스펙
//   kind 'neutral' 파일 — SolArt 레지스트리·대조표용)이고 화소까지 같다.
//   크기는 인라인 style 로 준다 — 섹션 타일 칸의 `> svg { 30x30 }`(v1 그림용) 규칙이 48 그림을 줄이지 않게(인라인이 선택자보다 앞선다).
//   data-sol-art 에 SolArt 키를 달아 크롭 <img>(solArtImg) 와 같은 방법으로 찾을 수 있게 한다.
import { useId } from 'react'
import { DISCOVER_NEUTRAL, type DiscoverNeutralName, type DiscoverNeutralShape } from './SolProductDiscoverNeutralData.ts'

function Shape({ s, gid }: { s: DiscoverNeutralShape; gid: string }) {
  if (s.t === 'circle') return <circle cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
  if (s.t === 'rect') return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={s.fill} />
  return (
    <>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={s.x} y1={0} x2={s.x + s.w} y2={0}>
          {s.stops.map(([o, c]) => (
            <stop key={`${o}-${c}`} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill={`url(#${gid})`} />
    </>
  )
}

/** 중립 대체 그림 하나 — 칸(48 타일 · 24 맨 아이콘 · 20 칩) 크기 그대로 채운다 */
export function DiscoverNeutralArt({ name }: { name: DiscoverNeutralName }) {
  const art = DISCOVER_NEUTRAL[name]
  const id = 'dn' + useId().replace(/[^A-Za-z0-9_-]/g, '')
  return (
    <svg
      width={art.w}
      height={art.h}
      viewBox={`0 0 ${art.w} ${art.h}`}
      aria-hidden="true"
      focusable="false"
      data-sol-art={`product-discover.${name}`}
      data-sol-art-mask="true"
      style={{ display: 'block', width: art.w, height: art.h, overflow: 'hidden' }}
    >
      {art.shapes.map((s, i) => (
        <Shape key={i} s={s} gid={`${id}g${i}`} />
      ))}
    </svg>
  )
}
