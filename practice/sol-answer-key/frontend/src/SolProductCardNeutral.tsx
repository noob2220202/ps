// SolProductCardNeutral — 모든상품 > 카드 탭의 중립 대체 그림 컴포넌트(카드 앞면 판 · 프로모 배너 그림). 데이터는 SolProductCardNeutralData.ts.
//
//   이 파일은 '중립' 칸만 그린다. 일반 아이콘(점프 타일 3 · 헤더 글리프 3 · 헤더 필터 · 칩 글리프 6 · 띠 저울 · 꺾쇠 5)은 손그림이 아니라
//   영상 크롭 PNG 다 — SolArt.ts 의 'product-card.<이름>' (spec/product-card.assets.json kind 'crop').
//
//   두 가지 쓰는 법(결과 그림은 같다):
//     (1) 파일: <img src={artSrc('product-card.plate-credit-01')} alt="" />  — public/sol/product-card/plate-*.svg · banner-art.svg
//         (SolArt kind 'neutral', mask: true → solArtImg 가 data-sol-art-mask 를 단다: 비교 하네스가 이 칸을 뺀다).
//     (2) 인라인: <CardPlateNeutral card="신한카드 SOL Plan+" /> · <PromoArtNeutral />  — 같은 데이터로 바로 SVG 를 그린다
//         (파일 요청 없이; 비교에서 빼려면 감싼 요소에 data-sol-art-mask="true").
//   판 칸: Section v2 iconVariant 'plate' 칸 52x82 를 꽉 채운다(칸이 r2 로 자름). 빈 칸(체크 13)은 아무것도 안 그린다 — 영상처럼 페이지 바탕.
//   배너 그림: 상자 = 스펙 banner-art cssBox(맨 위 상태 화면 CSS 254.5,309 101x93) — 캐러셀 그림 칸(패널 x224~360 · 위 0~186.8) 안에서
//   패널 기준 (30.5, 71.5) 자리. 진입(113.9~115초) 땐 그림이 없었고 되돌아 온 133.812~133.912초에만 보였다 — 넣을지는 화면 쪽이 정한다.
import { useId } from 'react'
import {
  CARD_PLATE_BLANK,
  CARD_PLATE_BOX,
  CARD_PLATE_ROWS,
  PROMO_ART,
  plateGradientEnds,
  type CardPlateFill,
  type CardPlateShape,
} from './SolProductCardNeutralData.ts'

function PlateShape({ shape }: { shape: CardPlateShape }) {
  switch (shape.kind) {
    case 'rect':
      return <rect x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.rx} fill={shape.color} />
    case 'circle':
      return <circle cx={shape.cx} cy={shape.cy} r={shape.r} fill={shape.color} />
    case 'ellipse':
      return <ellipse cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={shape.color} stroke={shape.stroke} strokeWidth={shape.strokeWidth} />
    case 'rim': {
      const { w, h, r } = CARD_PLATE_BOX
      const half = shape.width / 2
      return <rect x={half} y={half} width={w - shape.width} height={h - shape.width} rx={Math.max(r - half, 0)} fill="none" stroke={shape.color} strokeWidth={shape.width} />
    }
    case 'polygon':
      return <polygon points={shape.points} fill={shape.color} />
  }
}

function PlateGradient({ id, fill }: { id: string; fill: Exclude<CardPlateFill, string> }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" {...plateGradientEnds(fill.angle)}>
      {fill.stops.map(([offset, color], i) => (
        <stop key={i} offset={offset} stopColor={color} />
      ))}
    </linearGradient>
  )
}

/**
 * 카드 앞면 중립 판 52x82 — card(JSON name 그대로) 또는 art(SolArt 이름 'plate-credit-01' 등)로 찾는다.
 * 표에 없거나 빈 칸이면 자리만 차지하는 빈 SVG(개발 모드에선 표에 없는 이름을 console.error 로 알린다).
 */
export function CardPlateNeutral({ card, art, width = CARD_PLATE_BOX.w }: { card?: string; art?: string; width?: number }) {
  const uid = `cpn${useId().replace(/[^A-Za-z0-9_-]/g, '')}`
  const row = CARD_PLATE_ROWS.find((r) => (card !== undefined && r.card === card) || (art !== undefined && r.art === art))
  if (import.meta.env.DEV && !row) console.error(`[CardPlateNeutral] 표에 없는 카드: ${card ?? art}`)
  const spec = row ? row.spec : CARD_PLATE_BLANK
  const { w, h, r } = CARD_PLATE_BOX
  const height = (width * h) / w
  if (spec.blank) return <svg width={width} height={height} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false" />
  const fill = spec.fill
  return (
    <svg width={width} height={height} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${uid}c`}>
          <rect width={w} height={h} rx={r} />
        </clipPath>
        {typeof fill === 'string' ? null : <PlateGradient id={`${uid}g`} fill={fill} />}
      </defs>
      <g clipPath={`url(#${uid}c)`}>
        <rect width={w} height={h} fill={typeof fill === 'string' ? fill : `url(#${uid}g)`} />
        {spec.shape ? <PlateShape shape={spec.shape} /> : null}
      </g>
    </svg>
  )
}

/** 프로모 배너 오른쪽 그림 자리의 중립 대체 — 상자 PROMO_ART.box(101x93) 크기, 좌표는 상자 기준 */
export function PromoArtNeutral({ width = PROMO_ART.box.w }: { width?: number }) {
  const uid = `pan${useId().replace(/[^A-Za-z0-9_-]/g, '')}`
  const { box, rear: b, front: f, face } = PROMO_ART
  const ends = plateGradientEnds(f.angle, f.w, f.h)
  const chordHalf = Math.sqrt(face.r * face.r - (face.cy - face.capChordY) ** 2)
  return (
    <svg width={width} height={(width * box.h) / box.w} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}f`} gradientUnits="userSpaceOnUse" {...ends}>
          {f.stops.map(([o, c], i) => (
            <stop key={i} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <g transform={`translate(${b.x} ${b.y}) skewY(${b.skew})`}>
        <rect width={b.w} height={b.h} rx={b.r} fill={b.base} />
        <rect width={b.w} height={5 + b.r} rx={b.r} fill={b.top} />
        <rect y={5} width={b.w} height={12.6} fill={b.band} />
      </g>
      <g transform={`translate(${f.x} ${f.y}) skewY(${f.skew})`}>
        <rect width={f.w} height={f.h} rx={f.r} fill={`url(#${uid}f)`} />
        <rect x={f.chip.x} y={f.chip.y} width={f.chip.w} height={f.chip.h} rx={f.chip.rx} fill={f.chip.color} />
        <circle cx={f.mark.cx} cy={f.mark.cy} r={f.mark.r} fill={f.mark.color} />
      </g>
      <circle cx={face.cx} cy={face.cy} r={face.r} fill={face.color} />
      <path
        d={`M${face.cx - chordHalf} ${face.capChordY}A${face.r} ${face.r} 0 0 1 ${face.cx + chordHalf} ${face.capChordY}Z`}
        fill={face.cap}
      />
    </svg>
  )
}
