// SolFinanceInsurance — 금융 탭 > 보험 하위 탭 루트 ('/finance/insurance', 탭바 있음).
//   기준: 영상 62-71초(금융>보험). 62-63초 스켈레톤 로딩 → 64초 실제 내용 → 64.7-69.3초 아래 끝까지 스크롤
//   → 70-71초 다시 위로 → 72초 상품 탭. 정지 프레임 4장(64.5 / 66.2 / 67.6 / 69.2초, 10fps 재추출 후
//   프레임 간 이동량이 0 인 것만 골랐다)을 픽셀 정합으로 이어 붙여(스크롤 오프셋 0 / 645 / 1401 / 2135 물리px,
//   겹치는 구간 평균 오차 0.9~1.9/255) 한 장짜리 전체 페이지 기준 이미지를 만들고, 모든 좌표·크기·색을 그
//   이미지에서 PIL 로 직접 잰 값(물리 576x1280 = 논리 360x800 의 1.6배)으로 옮겼다 — 수치 근거는
//   SolFinanceInsurance.css 머리 주석.
//   아이콘·일러스트(✦/검색메뉴, 보험금청구·대출 타일, 방패, 곰, 배터리, 막대그래프, 책, 돋보기, 그리드 12종,
//   신한라이프 로고, 꺾쇠)는 다시 그리지 않고 그 기준 프레임에서 잘라낸 실제 픽셀(src/assets/ins/*.png,
//   카드색/검정 배경 그대로)을 같은 위치·같은 크기(물리 1:1)로 놓았다.
//   상호작용: 영상에서 확인된 건 서브탭 전환(공용 컴포넌트 담당)뿐이라 이 화면 안의 버튼·링크·검색창·그리드는
//   전부 장식용(onClick 없음). 검색창도 입력칸이 아니라 정적 표시(SolData.ts 머리 주석의 절대 규칙 1).
//   개인정보: "이번달 보험료 0원"(영상 그대로) 외에 개인 보유계약·금액·이름이 화면에 없다 — banlist 추가 없음.
//   로딩 스켈레톤: 영상 62~63초(스크롤 0, 아직 "64초부터 실제 내용" 전)에 회색 바/타일 뼈대가 보였다가 64초에
//   실제 콘텐츠로 바뀐다. f62.png/f63.png 를 PIL 로 직접 실측(물리/1.6, 본문 시작 기준점은 위 카드 좌표들과
//   같은 환산식)해서 고정 시간(700ms) 뒤 실제 콘텐츠로 전환하는 더미 스켈레톤으로 재현 — 실제 카드 내용과
//   1:1 대응하는 모양은 아니고(영상 자체가 일반적인 플레이스홀더 모양이라 내 보험/보장에너지 카드 내용과
//   바 개수가 다르다) 영상에 보이는 그대로: 카드1(바 3개+파란 버튼바), 카드2(바 2개+정사각 타일 4개+라벨바
//   4개), 그 아래 카드 밖 바 2개(검정 배경 위라 더 어두운 회색).
import { useEffect, useState } from 'react'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'
import './SolFinanceInsurance.css'
import imgSparkle from './assets/ins/sparkle.png'
import imgSearchMenu from './assets/ins/searchmenu.png'
import imgChevSeeAll from './assets/ins/chev-seeall.png'
import imgChevRow from './assets/ins/chev-row.png'
import imgChevCard from './assets/ins/chev-card.png'
import imgChevLink from './assets/ins/chev-link.png'
import imgRowClaim from './assets/ins/row-claim.png'
import imgRowLoan from './assets/ins/row-loan.png'
import imgShield from './assets/ins/shield.png'
import imgBear from './assets/ins/bear.png'
import imgBattery from './assets/ins/battery.png'
import imgBars from './assets/ins/bars.png'
import imgBook from './assets/ins/book.png'
import imgSearch from './assets/ins/search.png'
import imgFooterLogo from './assets/ins/footer-logo.png'
import imgG0L from './assets/ins/g0L.png'
import imgG0R from './assets/ins/g0R.png'
import imgG1L from './assets/ins/g1L.png'
import imgG1R from './assets/ins/g1R.png'
import imgG2L from './assets/ins/g2L.png'
import imgG2R from './assets/ins/g2R.png'
import imgG3L from './assets/ins/g3L.png'
import imgG3R from './assets/ins/g3R.png'
import imgG4L from './assets/ins/g4L.png'
import imgG4R from './assets/ins/g4R.png'
import imgG5L from './assets/ins/g5L.png'
import imgG5R from './assets/ins/g5R.png'

/** 보험 추천서비스 그리드 — 영상 순서 그대로 6행 x 2열 */
const GRID: readonly { key: string; img: string; label: string | readonly [string, string] }[] = [
  { key: 'g0L', img: imgG0L, label: '보험계약조회' },
  { key: 'g0R', img: imgG0R, label: '보험거래내역' },
  { key: 'g1L', img: imgG1L, label: '보험금청구' },
  { key: 'g1R', img: imgG1R, label: '건강사전' },
  { key: 'g2L', img: imgG2L, label: '보장에너지' },
  { key: 'g2R', img: imgG2R, label: 'AI영양분석' },
  { key: 'g3L', img: imgG3L, label: '보험료납입' },
  { key: 'g3R', img: imgG3R, label: '보험계약대출신청' },
  { key: 'g4L', img: imgG4L, label: '배당금신청' },
  { key: 'g4R', img: imgG4R, label: ['자동이체등록/', '변경'] },
  { key: 'g5L', img: imgG5L, label: '중도인출신청' },
  { key: 'g5R', img: imgG5R, label: '분할보험금신청' },
]

function Img({ k, src }: { k: string; src: string }) {
  return <img className={`sol-fin-ins__i sol-fin-ins__i--${k}`} src={src} alt="" aria-hidden="true" draggable={false} />
}

function T({ k, children, as: Tag = 'span' }: { k: string; children: string; as?: 'span' | 'h1' | 'h2' | 'p' }) {
  return <Tag className={`sol-fin-ins__t sol-fin-ins__t--${k}`}>{children}</Tag>
}

/** 로딩 스켈레톤(영상 62~63초) — f63 실측. 카드 안 도형은 해당 카드(.sk-card) 원점 기준 left/top (논리px) */
function SolFinInsSkeleton() {
  return (
    <div className="sol-fin-ins__skeleton" aria-hidden="true">
      <div className="sol-fin-ins__sk-card sol-fin-ins__sk-card--1">
        <span className="sol-fin-ins__sk-bar" style={{ left: 19, top: 17.5, width: 137.25, height: 29.375 }} />
        <span className="sol-fin-ins__sk-bar" style={{ left: 19, top: 64.375, width: 120, height: 24.375 }} />
        <span className="sol-fin-ins__sk-bar" style={{ left: 19, top: 90.5, width: 186.875, height: 33.125 }} />
        <span className="sol-fin-ins__sk-btn" style={{ left: 19, top: 143.375, width: 296.5, height: 41.25 }} />
      </div>
      <div className="sol-fin-ins__sk-card sol-fin-ins__sk-card--2">
        <span className="sol-fin-ins__sk-bar" style={{ left: 19, top: 20.125, width: 138.125, height: 29.375 }} />
        <span className="sol-fin-ins__sk-bar" style={{ left: 19, top: 53.125, width: 201.875, height: 20 }} />
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="sol-fin-ins__sk-tile"
            style={{ left: 19 + i * 77.125, top: 93.125, width: 65.625, height: 80 }}
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="sol-fin-ins__sk-bar"
            style={{ left: 19 + i * 77.125, top: 181.25, width: 65.625, height: 20 }}
          />
        ))}
      </div>
      <span className="sol-fin-ins__sk-bar sol-fin-ins__sk-bar--dark" style={{ left: 27.5, top: 476.875, width: 107.5, height: 21.25 }} />
      <span className="sol-fin-ins__sk-bar sol-fin-ins__sk-bar--dark" style={{ left: 27.5, top: 503.125, width: 155, height: 26.875 }} />
      {/* 세 번째 줄 — 영상에선 떠 있는 탭바 뒤로 위 끝(y666.4)만 보인다 */}
      <span className="sol-fin-ins__sk-bar sol-fin-ins__sk-bar--dark" style={{ left: 27.5, top: 531.875, width: 155, height: 26.875 }} />
    </div>
  )
}

export default function SolFinanceInsurance() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), 700)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className="sol-screen sol-fin-ins">
      <header className="sol-fin-ins__header">
        <T k="title" as="h1">
          금융
        </T>
        <Img k="sparkle" src={imgSparkle} />
        <Img k="searchmenu" src={imgSearchMenu} />
      </header>

      <div className="sol-fin-ins__subtabs-sticky">
        <SolFinanceSubTabs active="insurance" />
      </div>

      {loading ? (
        <SolFinInsSkeleton />
      ) : (
        <div className="sol-fin-ins__body">
          {/* 내 보험 */}
          <section className="sol-fin-ins__s sol-fin-ins__s--c1">
            <T k="c1-title" as="h2">
              내 보험
            </T>
            <T k="c1-seeall">전체보기</T>
            <Img k="chev-seeall" src={imgChevSeeAll} />
            <T k="c1-label">이번달 보험료</T>
            <T k="c1-amount">0원</T>
            <span className="sol-fin-ins__btn" />
            <T k="c1-btntext">보험료 납입</T>
            <span className="sol-fin-ins__divider" />
            <Img k="row-claim" src={imgRowClaim} />
            <T k="row1-text">보험금청구</T>
            <Img k="chev-row" src={imgChevRow} />
            <Img k="row-loan" src={imgRowLoan} />
            <T k="row2-text">보험계약대출신청</T>
            <Img k="chev-row2" src={imgChevRow} />
          </section>

          {/* 신한라이프 보험 찾기 — 전체 폭 세로 그라데이션 띠 위의 테두리 박스 */}
          <div className="sol-fin-ins__s sol-fin-ins__s--band">
            <div className="sol-fin-ins__s sol-fin-ins__s--promo">
              <Img k="shield" src={imgShield} />
              <T k="promo-l1">신한라이프의 든든한 보험! 나에게 맞는</T>
              <T k="promo-l2">보험 찾기</T>
            </div>
          </div>

          {/* AI 영양분석 (카드 배경 없음) */}
          <T k="nutri-link">가을맞이 영양분석하기</T>
          <Img k="chev-link" src={imgChevLink} />
          <T k="nutri-l1">AI로 영양분석 해보고 맞춤</T>
          <T k="nutri-l2">영양제도 받자!</T>
          <Img k="bear" src={imgBear} />

          {/* 보장에너지 */}
          <section className="sol-fin-ins__s sol-fin-ins__s--c2">
            <T k="c2-title" as="h2">
              보장에너지
            </T>
            <Img k="chev-card" src={imgChevCard} />
            <Img k="battery" src={imgBattery} />
            <T k="c2-l1">또래 대비 내 보장은 충분히 준비되었는지</T>
            <T k="c2-l2">알아볼까요?</T>
          </section>

          {/* 건강분석 */}
          <section className="sol-fin-ins__s sol-fin-ins__s--c3">
            <T k="c3-title" as="h2">
              건강분석
            </T>
            <Img k="chev-card3" src={imgChevCard} />
            <Img k="bars" src={imgBars} />
            <T k="c3-l1">건강검진 결과로</T>
            <T k="c3-l2">주요 질병 위험 통계를 알아볼까요?</T>
          </section>

          {/* 건강사전 — 검색창은 정적 표시(입력칸 아님) */}
          <section className="sol-fin-ins__s sol-fin-ins__s--c4">
            <T k="c4-title" as="h2">
              건강사전
            </T>
            <T k="c4-sub">요즘 조심해야할 이 질병!</T>
            <Img k="book" src={imgBook} />
            <span className="sol-fin-ins__searchbox" />
            <T k="search-text">대장용종</T>
            <Img k="search" src={imgSearch} />
          </section>

          {/* 보험 추천서비스 */}
          <section className="sol-fin-ins__s sol-fin-ins__s--c5">
            <T k="c5-title" as="h2">
              보험 추천서비스
            </T>
            {GRID.map((item) => (
              <div key={item.key}>
                <Img k={item.key} src={item.img} />
                {typeof item.label === 'string' ? (
                  <T k={`${item.key}-t`}>{item.label}</T>
                ) : (
                  <>
                    <T k={`${item.key}-t1`}>{item.label[0]}</T>
                    <T k={`${item.key}-t2`}>{item.label[1]}</T>
                  </>
                )}
              </div>
            ))}
          </section>

          {/* 신한라이프 제공 푸터 — 로고(심볼+워드마크)는 영상 픽셀 그대로 */}
          <Img k="footer-logo" src={imgFooterLogo} />
          <T k="footer-cap">신한라이프에서 제공하는 화면입니다.</T>
        </div>
      )}
    </div>
  )
}
