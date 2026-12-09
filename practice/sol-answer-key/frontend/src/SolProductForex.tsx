// SolProductForex — 모든상품 메가메뉴 > 외환 탭 루트 ('/product/forex', 하단 탭바 있음).
//   데이터 소스: megamenu_data/forex.json (영상 158.5-170.3s, 전수 추출 완료본 — post-input-seek 교차검증까지
//   끝난 상태) — 이 파일은 그 JSON을 "읽어서" 화면만 만든다(재추출 없음). 총 13개 실 항목(입출금4+예금3+
//   적금3+환전송금3타일) + CTA성 "XX 찾기" 카드 3개(입출금/예금/적금 각 1개, 섹션 헤더 숫자에서 제외,
//   패턴#1) + 탭 전용 3슬라이드 프로모 캐러셀 1개(JSON tabLevelPromoCarousel 그대로).
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(다른 8개 탭 build 에이전트와 동일한 중복 구현 — 과제 지시 그대로, 공유 프리미티브 머리 주석에
//        이미 기록된 72.0s 실측값 재사용). 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0, 배경 #0f1727(과제가 알려준
//        "입출금 탭은 9탭줄 #0f1727" 고정색 재사용 — 이 탭도 같은 "플랫, 칩 없음" 계열이라 동일 톤).
//     3. 탭 전용 프로모 캐러셀(3슬라이드, JSON tabLevelPromoCarousel) — '<'/'>' 화살표 + 'N/3' 인덱스 +
//        재생/일시정지 버튼 전부 실제 동작(3슬라이드 모두 영상에서 확인된 전체 분기, 패턴#3 기준 완전 동작
//        처리). 배너 자체는 비내비게이션(패턴#2 — JSON의 linksTo는 "어떤 상품을 홍보하는지" 설명일 뿐, 탭해서
//        그 상품으로 이동하는 기능은 영상에서 확인되지 않아 만들지 않음).
//     4. 3개 섹션(SolProductSection, 공용) — 입출금4 → 예금3 → 적금3, JSON 순서 그대로 플랫 스크롤(이 탭은
//        과제 지시대로 칩/필터 로우 없음 — 아래 '칩 없음' 참고).
//     5. 환전·송금(헤더 숫자 없음, CTA 없음) — 3개 액션 타일이 그 자체로 리스트. JSON이 명시한 "한 카드(어두운
//        둥근 배경) 안에 3개 행이 구분선으로 나뉘어 들어있는 형태"를 SolProductSection 호출 결과를 감싸는
//        래퍼 div + 이 화면 전용 CSS(.sol-product-section__list/__item 자손 선택자)로 재현 — 공유 파일은
//        전혀 건드리지 않고(읽기만) 이 화면 쪽에서만 바깥 틀을 입힌다(SolProductSection.tsx 머리 주석이 이미
//        위임한 "바깥 카드 틀은 소비 화면 몫" 원칙 그대로).
//
//   칩 없음(이 탭 전용 build 지시 "특이사항: 없음 — 플랫 스크롤, 칩 없음" 그대로): JSON의 filterChipRowNote는
//   영상에 실제 "입출금/예금/적금/환전·송금" 4개 필터 칩 + 미확인 'v' 쉐브론이 있었다고 기록하지만, 이 화면의
//   빌드 지시가 명시적으로 칩을 생략하라고 해 SolProductChipRow를 쓰지 않았다(스펙과 다르게 간 점 — 아래
//   보고에도 요약. SolProductSavings가 같은 이유로 칩을 생략한 전례와 동일 처리).
//
//   섹션별 세부:
//     - 입출금 4: CTA "외화 입출금 찾기" + 4개 항목. rateOrTerm(JSON)이 4개 항목 전부 "가입기간 제한없음 /
//       가입금액 없음"으로 동일해 정보값이 없어 subtitle에 덧붙이지 않았다(스펙과 다르게 간 점).
//     - 예금 3 / 적금 3: 각 CTA + 3개 항목. rateOrTerm이 항목마다 달라(가입기간·최소금액) 실제로 상품을
//       구분하는 정보라 SolProductSavings가 금리를 subtitle에 합친 것과 같은 원칙으로 "{부제} · {rateOrTerm}"
//       형태로 합쳐 넣었다(계약 위반 아님 — subtitle은 자유 문자열 필드).
//     - 신한 Value-up 글로벌주식 외화예금: subtitle이 name과 완전히 같은 문구 — JSON이 "화면 그대로임,
//       오탈자 아님"이라고 명시해 그대로 유지(지어내지 않음).
//   badge: JSON이 이 탭 13개 항목 + CTA 3개 전체에서 배지 전혀 발견 안 됨이라고 명시 — 어떤 item에도 badge를
//   넣지 않았다.
//   아이콘: items[].icon은 SolProductSection 내부 18개 카테고리 키 중 하나(새 아이콘 추가 없음, import해서
//   참조만). 정확히 일치하는 범주가 없는 항목(여행가방·해외송금류)은 'forex'(해외/글로벌 느낌, SolProductLoan
//   의 'SOL 글로벌론' → forex 매핑과 같은 원칙), 캔들/바차트류는 'invest', 계단형 동전더미는 'point'로
//   매핑(매핑 사유는 각 배열 옆 줄 주석).
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·캐러셀·환전송금 타일 전부 onClick 없음.
//   프라이버시: JSON privacyCheck가 이미 "특정 개인 귀속 데이터 없음(상품명/은행명/공개 조건만)"으로
//   재확인 — 치환 대상 없음.
import './SolProductForex.css'
import { useEffect, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

/* ───────────────────────── 탭 전용 프로모 캐러셀 (JSON tabLevelPromoCarousel 그대로, 3슬라이드) ───────────────────────── */
interface ForexPromoSlide {
  headline: string
  product: string
  visual: 'suitcase' | 'calendar' | 'globe'
}

const PROMO_SLIDES: readonly ForexPromoSlide[] = [
  { headline: '환율은 100% 우대\n결제수수료는 면제', product: 'SOL트래블 외화예금', visual: 'suitcase' },
  { headline: '언젠가 떠날 여행을 위해\n1달러부터 차곡차곡', product: 'Someday(썸데이) 외화적금', visual: 'calendar' },
  { headline: '자유로운 입출금부터\n해외주식계좌 연계까지', product: '외화 체인지업 예금', visual: 'globe' },
]

/* ───────────────────────── 입출금 4 ───────────────────────── */
const DEPOSIT_CTA: SolProductCta = {
  title: '외화 입출금 찾기',
  rows: [{ label: '자유롭게 입금, 출금할 외화 통장' }],
}

const DEPOSIT_ITEMS: SolProductItem[] = [
  { icon: 'forex', name: 'SOL트래블 외화예금', subtitle: '100% 환율우대, 해외 이용수수료 면제' }, // 청록색 캐리어 — 해외/여행 느낌 'forex'
  { icon: 'bank', name: '외화 체인지업 예금', subtitle: '자유입출금식 기본 외화입출금 통장' }, // 파란 사각형+'S'(패스북 느낌) — 일반 계좌 'bank'
  { icon: 'invest', name: '신한 Value-up 글로벌주식 외화예금', subtitle: '신한 Value-up 글로벌주식 외화예금' }, // 빨강/파랑 캔들스틱 — subtitle이 name과 동일(JSON 확인, 오탈자 아님)
  { icon: 'business', name: '신한 Value-up 수출입 외화예금', subtitle: '수출입 특화, 송금수수료 면제' }, // 수출입(사업) 테마 'business'
]

/* ───────────────────────── 예금 3 ───────────────────────── */
const SAVING_DEPOSIT_CTA: SolProductCta = {
  title: '외화 예금 찾기',
  rows: [{ label: '내가 여윳돈 굴리기 좋은 상품은?' }],
}

const SAVING_DEPOSIT_ITEMS: SolProductItem[] = [
  {
    icon: 'invest',
    name: '신한 Value-up 외화 회전정기예금',
    subtitle: '1,3,6개월 금리변동으로 외화 복리투자 · 가입기간 최대 12개월 / 가입금액 최소 미화 1,000불 상당액 이상',
  }, // 파란 상승 바차트
  {
    icon: 'bank',
    name: '외화정기예금',
    subtitle: '가입은 1일 단위 가능 만기는 자유로운 외화예금 · 가입기간 최대 12개월 / 가입금액 최소 USD 100',
  }, // 파란 달력+체크 — 일반 정기예금 'bank'
  {
    icon: 'savings',
    name: 'Multiple 외화정기예금',
    subtitle: '계좌 1개 안에 여러개의 예금이! · 가입기간 최대 60개월 / 가입금액 건당 USD 100 이상',
  }, // 초록 지폐 — 저축형 'savings'
]

/* ───────────────────────── 적금 3 ───────────────────────── */
const INSTALLMENT_CTA: SolProductCta = {
  title: '외화 적금 찾기',
  rows: [{ label: '차곡차곡 모아보기 좋은 상품' }],
}

const INSTALLMENT_ITEMS: SolProductItem[] = [
  {
    icon: 'forex',
    name: 'Someday(썸데이) 외화적금',
    subtitle: '여행을 위해 1달러부터 차곡차곡 · 가입기간 최대 12개월 / 가입금액 최소 USD 1',
  }, // 청록 캐리어 — 입출금#1과 같은 매핑 원칙
  {
    icon: 'forex',
    name: '달러 More 환테크 적립예금',
    subtitle: '자유적립식 미국 달러 적금 · 가입기간 최대 12개월 / 가입금액 최소 미화 10불 상당액 이상',
  }, // 보라 비행기 — 해외/여행 느낌
  {
    icon: 'point',
    name: '신한 Value-up 외화적립예금',
    subtitle: '10개 통화를 자유롭게 적립하는 외화예금 · 가입기간 최대 12개월 / 가입금액 최소 미화 10불 상당액 이상',
  }, // 노란 계단형 동전더미 — 'point' 아이콘(쌓인 동전 글리프)과 시각적으로 가장 근접
]

/* ───────────────────────── 환전·송금 (헤더 숫자 없음, CTA 없음 — 3개 액션 타일 자체가 리스트) ───────────────────────── */
const EXCHANGE_ITEMS: SolProductItem[] = [
  { icon: 'percent', name: '환율조회', subtitle: '45개 통화' }, // 파란 하락/빨간 상승 화살표 — 환율 변동(rate) 느낌
  { icon: 'forex', name: '환전', subtitle: '최대 90% 환율 우대' }, // 청록 순환화살표+동전 — SolProductSection의 forex 아이콘과 형태가 거의 동일
  { icon: 'savings', name: '해외송금', subtitle: '해외송금 바로 보내기' }, // 초록 지폐 다발
]

export default function SolProductForex() {
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)

  // 자동 전환(4초) — 3슬라이드 모두 영상에서 확인된 전체 분기라 패턴#3 기준 완전 동작(일시정지 버튼으로 멈출
  // 수 있음, SolProductSavings의 2슬라이드 캐러셀과 동일 기법 재사용)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setSlide((s) => (s + 1) % PROMO_SLIDES.length), 4000)
    return () => clearInterval(id)
  }, [paused])

  const goPrev = () => setSlide((s) => (s - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
  const goNext = () => setSlide((s) => (s + 1) % PROMO_SLIDES.length)

  return (
    <div className="sol-screen sol-product-page sol-product-forex">
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-forex__header">
        <h1 className="sol-product-forex__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-forex__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-forex__subtabs-sticky">
        <SolProductSubTabs active="forex" />
      </div>

      <div className="sol-product-forex__body">
        {/* ───────── 탭 전용 프로모 캐러셀(3슬라이드, 비내비게이션 — 컨트롤만 동작) ───────── */}
        <div className="sol-product-forex__carousel" role="group" aria-label="외환 탭 프로모션">
          <div
            className="sol-product-forex__carousel-track"
            style={{ transform: `translateX(-${slide * (100 / PROMO_SLIDES.length)}%)` }}
          >
            {PROMO_SLIDES.map((s, i) => (
              <div className="sol-product-forex__slide" key={s.product} aria-hidden={i !== slide}>
                <div className="sol-product-forex__slide-text">
                  <span className="sol-product-forex__slide-headline">{s.headline}</span>
                  <span className="sol-product-forex__slide-product">{s.product}</span>
                </div>
                <span className="sol-product-forex__slide-visual" aria-hidden="true">
                  {s.visual === 'suitcase' ? <SuitcaseIllust /> : s.visual === 'calendar' ? <CalendarIllust /> : <GlobeChartIllust />}
                </span>
              </div>
            ))}
          </div>

          <div className="sol-product-forex__carousel-controls">
            <button type="button" className="sol-product-forex__carousel-btn" aria-label="이전 슬라이드" onClick={goPrev}>
              <Chevron direction="left" />
            </button>
            <span className="sol-product-forex__carousel-index" aria-live="polite">
              {slide + 1}/{PROMO_SLIDES.length}
            </span>
            <button type="button" className="sol-product-forex__carousel-btn" aria-label="다음 슬라이드" onClick={goNext}>
              <Chevron direction="right" />
            </button>
            <button
              type="button"
              className="sol-product-forex__carousel-btn sol-product-forex__carousel-pause"
              aria-label={paused ? '자동재생 켜기' : '자동재생 끄기'}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>

        <div className="sol-product-forex__groups">
          {/* ───────── 입출금 4 ───────── */}
          <div className="sol-product-forex__group">
            <SolProductSection title="입출금" count={4} cta={DEPOSIT_CTA} items={DEPOSIT_ITEMS} />
          </div>

          {/* ───────── 예금 3 ───────── */}
          <div className="sol-product-forex__group">
            <SolProductSection title="예금" count={3} cta={SAVING_DEPOSIT_CTA} items={SAVING_DEPOSIT_ITEMS} />
          </div>

          {/* ───────── 적금 3 ───────── */}
          <div className="sol-product-forex__group">
            <SolProductSection title="적금" count={3} cta={INSTALLMENT_CTA} items={INSTALLMENT_ITEMS} />
          </div>

          {/* ───────── 환전·송금 (헤더 숫자 없음, CTA 없음 — 3개 타일이 하나의 카드 안에 구분선으로 나뉨) ───────── */}
          <div className="sol-product-forex__group sol-product-forex__exchange-wrap">
            <SolProductSection title="환전·송금" items={EXCHANGE_ITEMS} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolProductDeposit/Savings의 Chevron({direction})과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'left' | 'right' | 'up' | 'down' }) {
  const rotate =
    direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : direction === 'left' ? 'rotate(180deg)' : undefined
  return (
    <svg
      className="sol-product-forex__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: rotate }}
      aria-hidden="true"
    >
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 6.5h2.2l1 11a1.8 1.8 0 0 0 1.8 1.6h8.6a1.8 1.8 0 0 0 1.78-1.52l1.12-7.08H7.1" />
      <circle cx="9.3" cy="20.3" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="16.6" cy="20.3" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  )
}

function SparkleIcon() {
  // SolFinanceBank/Card의 "반짝임(AI)" 아이콘과 동일 계열 도형 — 공유 export 없어 로컬 재정의
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
    </svg>
  )
}

function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 4.5 H20.5" />
      <path d="M3.5 11 H8" />
      <path d="M3.5 16.5 H7" />
      <circle cx="14.5" cy="13" r="4.5" />
      <path d="M18 16.5 L20.5 19" />
    </svg>
  )
}

/** 일시정지 — 캐러셀 재생/정지 토글(기본 상태: 재생 중이므로 pause 글리프 표시) */
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4.2" height="14" rx="1.2" />
      <rect x="13.8" y="5" width="4.2" height="14" rx="1.2" />
    </svg>
  )
}

/** 재생 — 일시정지 상태일 때 표시 */
function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7.2 4.8 L19.2 12 L7.2 19.2 Z" />
    </svg>
  )
}

/** 캐러셀 1번 슬라이드 장식(흰 캐리어 + 파란 비행기 스티커 + 별 스티커 + 파란 바퀴/손잡이) — JSON visual 설명
 *  기반 단순 플랫 SVG, 공유 18종 카테고리 아이콘과 별개(화면 전용 배너 일러스트라 그 팩토리에 추가하지 않음) */
function SuitcaseIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="10" y="14" width="10" height="6" rx="2" fill="#dfe3ec" />
      <rect x="8" y="18" width="42" height="34" rx="7" fill="#f5f6f9" />
      <rect x="8" y="18" width="42" height="34" rx="7" fill="none" stroke="#c7ccd9" strokeWidth="1.4" />
      <rect x="8" y="30" width="42" height="7" fill="#e3e6ee" />
      <path d="M24 21 L40 24 L24 28 L28 24 Z" fill="#2f6ff0" />
      <path d="M41 39 L42.1 42.9 L46 44 L42.1 45.1 L41 49 L39.9 45.1 L36 44 L39.9 42.9 Z" fill="#f2c14e" />
      <circle cx="16" cy="48.5" r="3" fill="#2f6ff0" />
      <circle cx="42" cy="48.5" r="3" fill="#2f6ff0" />
    </svg>
  )
}

/** 캐러셀 2번 슬라이드 장식(탁상달력, 윗장 '1$' + 종이비행기) — JSON visual 설명 기반 단순 플랫 SVG */
function CalendarIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="9" y="16" width="38" height="33" rx="4" fill="#f5f6f9" />
      <path d="M9 24 L47 24 L45 18.5 Q44.2 16 41.5 16 L14.5 16 Q11.8 16 11 18.5 Z" fill="#2f6ff0" />
      <text x="28" y="21.5" textAnchor="middle" fontSize="7" fontWeight="800" fill="#ffffff">
        1$
      </text>
      <line x1="9" y1="33" x2="47" y2="33" stroke="#d7dbe6" strokeWidth="1.2" />
      <line x1="9" y1="41" x2="47" y2="41" stroke="#d7dbe6" strokeWidth="1.2" />
      <path d="M42 44 L55 38 L50 51 L47 45.5 Z" fill="#9fb8ff" />
    </svg>
  )
}

/** 캐러셀 3번 슬라이드 장식(펼쳐진 책 위 지구본 + 빨강/파랑 캔들 바차트) — JSON visual 설명 기반 단순 플랫 SVG */
function GlobeChartIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M6 46 Q20 41 30 46 L30 50 Q20 45 6 50 Z" fill="#c7ccd9" />
      <path d="M30 46 Q40 41 54 46 L54 50 Q40 45 30 50 Z" fill="#9aa2b4" />
      <circle cx="26" cy="30" r="15" fill="#2f6ff0" />
      <path
        d="M11 30 H41 M26 15 Q33 22 33 30 Q33 38 26 45 Q19 38 19 30 Q19 22 26 15"
        fill="none"
        stroke="#9fb8ff"
        strokeWidth="1.3"
      />
      <rect x="40" y="26" width="4" height="14" fill="#e2453c" />
      <rect x="46" y="18" width="4" height="22" fill="#2f6ff0" />
      <rect x="52" y="22" width="4" height="18" fill="#e2453c" />
    </svg>
  )
}
