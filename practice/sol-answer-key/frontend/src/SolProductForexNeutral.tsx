// SolProductForexNeutral — 모든상품 > 외환 탭의 중립 대체 그림(배너/프로모·브랜드 표식 자리) 컴포넌트.
//   영상에서 잘라 쓰지 않는 칸 4개만 있다(나머지 일반 아이콘 30개는 영상 크롭 — SolArt 'product-forex.*' kind 'crop').
//     <ForexBannerTravelNeutral />    캐러셀 1/3 장 '환율은 100% 우대 / 결제수수료는 면제' 그림(3D 여행가방 + 스티커 → promo) 83×104.5
//     <ForexBannerSomedayNeutral />   캐러셀 2/3 장 '언젠가 떠날 여행을 위해 / 1달러부터 차곡차곡' 그림(3D 달력 '1$' + 여객기 → promo) 104×86.5
//     <ForexBannerChangeupNeutral />  캐러셀 3/3 장 '자유로운 입출금부터 / 해외주식계좌 연계까지' 그림(3D 책 + 캔들 + 지구본 → promo) 112×87.5
//     <ForexItemChangeupNeutral />    '외화 체인지업 예금' 항목 아이콘(파란 통장 위 'S' — 브랜드 표식일 수 있는 글자 → brand-other) 24×24
//   도형 데이터는 SolProductForexNeutralData.ts (같은 데이터로 public/sol/product-forex/<name>.svg 도 만든다 — SolArt 의
//   artSrc/solArtImg 로 <img> 로 써도 같은 그림). 근거(정지 구간·색 군집·상자 실측)는 spec/product-forex.assets.json notes.
//   비교 하네스가 이 칸을 빼도록 data-sol-art(키) · data-sol-art-mask="true" 를 단다(solArtImg 와 같은 약속).
//   SVG 안에 id 를 쓰지 않으므로(그라데이션·clipPath 없음) 캐러셀이 image 를 세 벌 그려도 id 충돌이 없다.
//   크기: 기본은 상자 크기(CSS px) 그대로. 슬롯이 크기를 정하면 className/style 로 덮는다(viewBox 비율 유지).
//   배치 예:
//     캐러셀 image 칸(패널 기준 x 224–360 · y 0–186.8, 칸 안 절대배치는 그림 몫; 패널 윗변 = 화면 237.4):
//       { key: 's1', …, image: <ForexBannerTravelNeutral style={{ position: 'absolute', left: 243.5 - 224, top: 319.5 - 237.4 }} /> }
//       { key: 's2', …, image: <ForexBannerSomedayNeutral style={{ position: 'absolute', left: 237.5 - 224, top: 332 - 237.4 }} /> }
//       { key: 's3', …, image: <ForexBannerChangeupNeutral style={{ position: 'absolute', left: 232 - 224, top: 331 - 237.4 }} /> }
//     항목: { icon: <ForexItemChangeupNeutral />, name: '외화 체인지업 예금', … }
import type { CSSProperties } from 'react'
import {
  FOREX_NEUTRAL_BANNER_CHANGEUP,
  FOREX_NEUTRAL_BANNER_SOMEDAY,
  FOREX_NEUTRAL_BANNER_TRAVEL,
  FOREX_NEUTRAL_ITEM_CHANGEUP,
  type ForexNeutralArt,
} from './SolProductForexNeutralData.ts'

export interface ForexNeutralProps {
  className?: string
  style?: CSSProperties
}

function NeutralArt({ art, className, style }: ForexNeutralProps & { art: ForexNeutralArt }) {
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

/** 캐러셀 1/3 장 그림 자리 — 배너·프로모 그림(3D 여행가방·스티커)의 중립 대체, 83×104.5 */
export function ForexBannerTravelNeutral(props: ForexNeutralProps) {
  return <NeutralArt art={FOREX_NEUTRAL_BANNER_TRAVEL} {...props} />
}

/** 캐러셀 2/3 장 그림 자리 — 배너·프로모 그림(3D 달력 '1$'·여객기)의 중립 대체, 104×86.5 */
export function ForexBannerSomedayNeutral(props: ForexNeutralProps) {
  return <NeutralArt art={FOREX_NEUTRAL_BANNER_SOMEDAY} {...props} />
}

/** 캐러셀 3/3 장 그림 자리 — 배너·프로모 그림(3D 책·캔들·지구본)의 중립 대체, 112×87.5 */
export function ForexBannerChangeupNeutral(props: ForexNeutralProps) {
  return <NeutralArt art={FOREX_NEUTRAL_BANNER_CHANGEUP} {...props} />
}

/** '외화 체인지업 예금' 항목 아이콘 칸 — 통장 위 'S'(브랜드 표식일 수 있는 글자)가 있어 중립 대체, 24×24 */
export function ForexItemChangeupNeutral(props: ForexNeutralProps) {
  return <NeutralArt art={FOREX_NEUTRAL_ITEM_CHANGEUP} {...props} />
}
