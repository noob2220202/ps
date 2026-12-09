// SolProductSavings — 모든상품 메가메뉴 > 저축 탭 루트 ('/product/savings', 하단 탭바 있음).
//   데이터 소스: megamenu_data/savings.json (영상 약 93.8-113.3초, 전수 추출 완료본) — 이 파일은 그 JSON을
//   "읽어서" 화면만 만든다(재추출 없음). 총 27개 실 항목(적금15+예금3+지수연동예금5+청약2+사업자2) + CTA성
//   유틸리티 카드 5개(섹션 헤더 숫자에서 제외, 패턴#1) + 탭 맨 위 2슬라이드 프로모 캐러셀 1개.
//   이 영상 파일 자체가 이 빌드 세션 환경에 없어 프레임을 다시 열어보지 못했다(ffmpeg 로 찾아봤으나 경로에
//   없음) — 아이콘 색감 등 순수 시각 디테일은 JSON 의 icon/visual 설명 텍스트 + 이미 완성된 SolProductSection
//   의 18종 카테고리 아이콘(공유, 수정 금지)에 근거했다. 타이틀 바(모든상품 ⌄ + 장바구니/반짝임/검색) 수치는
//   공유 프리미티브 3개 파일의 머리 주석에 이미 기록된 72.0s 실측값을 그대로 재사용(SolProductDiscover/
//   Deposit 와 동일한 중복 구현 — 과제 지시대로 이 타이틀 바는 공유 계약 밖이라 9탭 화면이 각자 둔다).
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0.
//     3. 탭 전용 2슬라이드 프로모 캐러셀('한 달부터 적금' / '슈퍼SOL 웰컴 정기예금', JSON 의
//        tabLevelPromoCarousel 그대로) — '<' '>' 화살표 + 'N/2' 인덱스 + 재생/일시정지 버튼 전부 실제 동작(두
//        슬라이드 모두 영상에서 확인된 전체 분기라 패턴#3 기준 완전 동작 처리). 배너 자체는 비내비게이션
//        (패턴#2 — 탭해도 특정 상품 상세로 가지 않음, 캐러셀 자체 컨트롤만 동작).
//     4. 5개 섹션(SolProductSection, 공용) — 적금15 → 예금3 → 지수연동예금5 → 청약2 → 사업자2, JSON 순서 그대로
//        플랫 스크롤(이 탭은 과제 지시대로 칩/필터 로우 없음 — 아래 '칩 없음' 참고).
//
//   칩 없음(과제 지시 그대로): JSON 에 filterChips(적금/예금/지수연동예금/청약/사업자 + 오른쪽 끝 미확인
//   chevron-down)가 기록돼 있지만, 이 탭의 빌드 지시가 명시적으로 "특이사항 없음 — 플랫 스크롤 리스트, 칩
//   없음"이라 SolProductChipRow 를 쓰지 않고 5개 섹션을 그냥 순서대로 쌓았다(아래 '스펙과 다르게 간 점' 참고).
//
//   섹션별 세부:
//     - 적금 15: CTA 2개("적금 찾기" + "금융사별 적금 비교")를 SolProductSection.tsx 자체 머리 주석이 이미
//       정한 규칙대로 하나의 cta(title=첫 카드 명, rows=나머지 텍스트들)로 합쳤다(대출 탭 예시와 같은 원칙).
//       영상에서 기본 6개만 보이고 '더보기' 탭 시 15개 전체로 펼쳐짐(SolProductDeposit 의 더보기/접기 토글과
//       동일 기법 재사용 — SolProductSection 에 그런 토글 슬롯이 없어 섹션 바로 밑에 별도 버튼).
//       '추천순 ⌄' 정렬 컨트롤(CTA와 item #1 사이)은 생략 — SolProductSection 이 헤더→cta→items 를 한 번에
//       렌더해 그 중간에 뭘 끼울 슬롯이 없고(수정 금지), 다른 분기가 전혀 확인되지 않은 아주 작은 장식용
//       디테일이라 무리하게 흉내내지 않았다(아래 '스펙과 다르게 간 점' 참고).
//     - 예금 3: CTA 2개("내게 맞는 예금 찾기" + "금융사별 예금 비교") 같은 방식으로 병합. 3개뿐이라 더보기 없음.
//     - 지수연동예금 5: CTA 1개("예상 이자율 보기"). 토글/칩 없음(재검증 결과 실제로는 없음, JSON 의
//       '6개월/1년 토글'은 러프 패스의 착오였고 그냥 5개 평행 행이라고 JSON 자체가 정정해둠).
//     - 청약 2 / 사업자 2: CTA 없음, 단순 섹션.
//   rate(금리/가입기간) 표시: SolProductSection 의 item 타입엔 rate 필드가 없어(계약 고정) subtitle 한 줄에
//   "{원래 부제} · {금리/가입기간}" 로 합쳐 넣었다(저축 상품은 금리가 핵심 정보라 생략하지 않음, 다른 탭의
//   subtitle 규칙과 같은 문자열 필드를 그대로 쓰는 것뿐이라 계약 위반 아님).
//   badge: JSON 이 "이 탭 27개 항목 전체에 아이템 레벨 뱃지 없음"이라고 명시(캐러셀 2번째 슬라이드의 '추천'은
//   배너 전용) — 그래서 어떤 item 에도 badge 를 넣지 않았다.
//   아이콘: items[].icon 은 SolProductSection 내부 18개 카테고리 키 중 하나(새 아이콘 추가 없음, import 해서
//   참조만). 매핑 사유는 각 배열 옆 줄 주석. 상세 페이지 없음(패턴#2): 모든 항목 onClick 없음.
import './SolProductSavings.css'
import { useEffect, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

/* ───────────────────────── 탭 전용 프로모 캐러셀 (JSON tabLevelPromoCarousel 그대로, 2슬라이드) ───────────────────────── */
interface SavingsPromoSlide {
  headline: string
  subtext: string
  rateText: string
  badge?: string
  visual: 'coin' | 'heart'
}

const PROMO_SLIDES: readonly SavingsPromoSlide[] = [
  {
    headline: '꼬박꼬박 입금만하면 우대금리',
    subtext: '한 달부터 적금',
    rateText: '12개월 기준, 연 1.80% ~ 3.80%',
    visual: 'coin',
  },
  {
    headline: '첫 급여이체 하고 우대금리까지',
    subtext: '슈퍼SOL 웰컴 정기예금',
    rateText: '12개월 기준, 연 3.60% ~ 4.00%',
    badge: '👍 추천',
    visual: 'heart',
  },
]

/* ───────────────────────── 적금 15 (preview 6 + 더보기/접기) ───────────────────────── */
const SAVINGS_INSTALLMENT_CTA: SolProductCta = {
  title: '적금 찾기',
  rows: [{ label: '3개의 질문으로 나에게 맞는 상품 찾기' }, { label: '금융사별 적금 비교' }, { label: '지금 제일 유리한 적금은?' }],
}

const SAVINGS_INSTALLMENT_ITEMS: SolProductItem[] = [
  { icon: 'savings', name: '신한 청년미래적금', subtitle: '청년 자산형성을 위한 정부기여금과 비과세 혜택! · 36개월 기준, 연 5.00% ~ 8.00%' }, // 사람+돋보기 실루엣 — 전용 아이콘 없어 적금 기본값
  { icon: 'health', name: '신한 운동화 적금', subtitle: "'20+뛰어요' 또는 '50+ 걸어요' 가입하면 우대금리 · 12개월 기준, 연 3.00% ~ 8.00%" }, // 운동/걷기 테마
  { icon: 'family', name: 'SOL모임적금', subtitle: '친구, 연인, 가족과 함께 저축하기 · 12개월 기준, 연 2.60% ~ 4.10%' }, // 2인 그룹 실루엣
  { icon: 'family', name: '신한 다둥이 상생 적금', subtitle: '출산·난임·다자녀 모두 우대받는 적금 · 12개월 기준, 연 2.50% ~ 8.00%' }, // 보호자+아이
  { icon: 'savings', name: '청년 처음적금', subtitle: '만 18~39세 청년을 위한 적금 · 12개월 기준, 연 3.25% ~ 6.25%' },
  { icon: 'percent', name: '신한 땡겨요 적금', subtitle: '"땡겨요" 쓰면 쌓이는 우대이자 · 6개월 기준, 연 2.20% ~ 3.70%' }, // 이자 강조(SolProductDeposit 의 땡겨요페이 통장과 동일 매핑 원칙)
  { icon: 'bank', name: '신한 알.쏠 적금', subtitle: '이체부터 오픈뱅킹까지! 다양한 우대 · 12개월 기준, 연 2.90% ~ 4.20%' }, // 오픈뱅킹/이체 테마
  { icon: 'gift', name: '신한 안녕, 반가워 적금', subtitle: '첫 급여, 첫 적금, 첫 신한카드 우대 · 12개월 기준, 연 2.05% ~ 5.05%' }, // 웰컴 혜택 테마
  { icon: 'savings', name: '한 달부터 적금', subtitle: '매일? 매주? 저축주기도 내맘대로 · 12개월 기준, 연 1.80% ~ 3.80%' }, // 캐러셀 1번 슬라이드와 동일 상품
  { icon: 'savings', name: '신한 스마트 적금', subtitle: '복잡한 우대조건 없이 간편하게 · 12개월 기준, 연 3.15% ~ 3.15%' },
  { icon: 'gift', name: '쏠편한 선물하는 적금', subtitle: '6개월 적금으로 마음 표현하기 · 6개월 기준, 연 3.55% ~ 3.55%' }, // 선물상자 아이콘
  { icon: 'security', name: '신한 장병내일준비 적금', subtitle: '국군장병을 위한 비과세 적금 · 15개월 기준, 연 5.00% ~ 10.60%' }, // 군복+체크(SolProductDeposit 의 나라사랑 통장과 동일 매핑 원칙)
  { icon: 'bank', name: '신한 S드림(DREAM)적금', subtitle: '다양한 기간설정 가능한 적금 · 12개월 기준, 연 2.50% ~ 2.90%' }, // 'S' 브랜드 배지
  { icon: 'security', name: '신한 장기간부 도약적금', subtitle: '장기복무 군간부 고객의 목돈마련을 위하여 · 36개월 기준, 연 5.50% ~ 5.70%' }, // 군간부 테마
  { icon: 'home', name: '신한 SOL패밀리 적금', subtitle: '가족구성원 수만큼 더해지는 금리 우대 · 12개월 기준, 연 2.50% ~ 6.00%' }, // 실측 아이콘이 집 모양
]
const SAVINGS_INSTALLMENT_PREVIEW_COUNT = 6

/* ───────────────────────── 예금 3 ───────────────────────── */
const SAVINGS_DEPOSIT_CTA: SolProductCta = {
  title: '내게 맞는 예금 찾기',
  rows: [{ label: '딱! 질문 1개로 찾는 맞춤상품' }, { label: '금융사별 예금 비교' }, { label: '지금 제일 유리한 예금은?' }],
}

const SAVINGS_DEPOSIT_ITEMS: SolProductItem[] = [
  { icon: 'bank', name: '슈퍼SOL 웰컴 정기예금', subtitle: '2천만원까지, 슈퍼SOL 회원은 모두 우대 · 12개월 기준, 연 3.60% ~ 4.00%' }, // 캐러셀 2번 슬라이드와 동일 상품
  { icon: 'bank', name: '신한 My플러스 정기예금', subtitle: '최대 1억까지, 원하는 기간 선택 · 12개월 기준, 연 3.10% ~ 3.30%' },
  { icon: 'bank', name: '쏠편한 정기예금', subtitle: '금액 제한없이, 기간도 유연하게 · 12개월 기준, 연 3.60% ~ 3.60%' },
]

/* ───────────────────────── 지수연동예금 5 (토글/칩 없음 — JSON 이 명시적으로 재검증 확정) ───────────────────────── */
const SAVINGS_INDEXED_CTA: SolProductCta = {
  title: '예상 이자율 보기',
  rows: [{ label: '기간별, 금액별 이자율은?' }],
}

const INDEXED_SUBTITLE = '원금은 보장, 수익은 지수변동에 따라 더! · 가입기간 2026.12.03 ~ 2026.12.15'
const SAVINGS_INDEXED_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(3개월)', subtitle: INDEXED_SUBTITLE },
  { icon: 'invest', name: '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(6개월)', subtitle: INDEXED_SUBTITLE },
  { icon: 'invest', name: '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(1년)', subtitle: INDEXED_SUBTITLE },
  { icon: 'invest', name: '세이프지수연동예금 삼성전자 보장강화 안정형 26-24호(1년)', subtitle: INDEXED_SUBTITLE },
  { icon: 'invest', name: '세이프지수연동예금 KOSPI200 보장강화 상승형 26-24호(1년)', subtitle: INDEXED_SUBTITLE },
]

/* ───────────────────────── 청약 2 (CTA 없음) ───────────────────────── */
const SAVINGS_SUBSCRIPTION_ITEMS: SolProductItem[] = [
  { icon: 'home', name: '청년 주택드림 청약통장', subtitle: '청약은 물론 우대금리와 비과세 혜택까지 · 24개월 기준, 연 3.10% ~ 4.50%' },
  { icon: 'home', name: '마이홈플랜 주택청약 종합저축', subtitle: '내 집 마련의 시작, 만능 청약 통장 · 24개월 기준, 연 3.10% ~ 3.10%' },
]

/* ───────────────────────── 사업자 2 (CTA 없음) ───────────────────────── */
const SAVINGS_BIZ_ITEMS: SolProductItem[] = [
  { icon: 'business', name: '신한 사업자 성공기원적금(정기적립식)', subtitle: '거래내역으로 우대받는 사장님 전용 적금 · 12개월 기준, 연 2.85% ~ 3.35%' },
  { icon: 'invest', name: '신한 사업자 성공기원적금(자유적립식)', subtitle: '거래내역으로 우대받는 사장님 전용 적금 · 12개월 기준, 연 2.85% ~ 3.35%' }, // 계단형 상승 막대 아이콘
]

export default function SolProductSavings() {
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const [showAllInstallment, setShowAllInstallment] = useState(false)

  // 자동 전환(4초) — 두 슬라이드 모두 영상에서 확인된 전체 분기라 패턴#3 기준 완전 동작(일시정지 버튼으로 멈출 수 있음)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setSlide((s) => (s + 1) % PROMO_SLIDES.length), 4000)
    return () => clearInterval(id)
  }, [paused])

  const goPrev = () => setSlide((s) => (s - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
  const goNext = () => setSlide((s) => (s + 1) % PROMO_SLIDES.length)

  return (
    <div className="sol-screen sol-product-page sol-product-savings">
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-savings__header">
        <h1 className="sol-product-savings__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-savings__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-savings__subtabs-sticky">
        <SolProductSubTabs active="savings" />
      </div>

      <div className="sol-product-savings__body">
        {/* ───────── 탭 전용 프로모 캐러셀(2슬라이드, 비내비게이션 — 컨트롤만 동작) ───────── */}
        <div className="sol-product-savings__carousel" role="group" aria-label="저축 탭 프로모션">
          <div className="sol-product-savings__carousel-track" style={{ transform: `translateX(-${slide * 50}%)` }}>
            {PROMO_SLIDES.map((s, i) => (
              <div className="sol-product-savings__slide" key={s.headline} aria-hidden={i !== slide}>
                <div className="sol-product-savings__slide-text">
                  <span className="sol-product-savings__slide-headline">{s.headline}</span>
                  <span className="sol-product-savings__slide-sub">
                    {s.subtext}
                    {s.badge && <span className="sol-product-savings__slide-badge">{s.badge}</span>}
                  </span>
                  <span className="sol-product-savings__slide-rate">{s.rateText}</span>
                </div>
                <span className="sol-product-savings__slide-visual" aria-hidden="true">
                  {s.visual === 'coin' ? <CoinPercentIllust /> : <HeartNoteIllust />}
                </span>
              </div>
            ))}
          </div>

          <div className="sol-product-savings__carousel-controls">
            <button type="button" className="sol-product-savings__carousel-btn" aria-label="이전 슬라이드" onClick={goPrev}>
              <Chevron direction="left" />
            </button>
            <span className="sol-product-savings__carousel-index" aria-live="polite">
              {slide + 1}/{PROMO_SLIDES.length}
            </span>
            <button type="button" className="sol-product-savings__carousel-btn" aria-label="다음 슬라이드" onClick={goNext}>
              <Chevron direction="right" />
            </button>
            <button
              type="button"
              className="sol-product-savings__carousel-btn sol-product-savings__carousel-pause"
              aria-label={paused ? '자동재생 켜기' : '자동재생 끄기'}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>

        <div className="sol-product-savings__groups">
          {/* ───────── 적금 15 ───────── */}
          <div className="sol-product-savings__group">
            <SolProductSection
              title="적금"
              count={15}
              cta={SAVINGS_INSTALLMENT_CTA}
              items={showAllInstallment ? SAVINGS_INSTALLMENT_ITEMS : SAVINGS_INSTALLMENT_ITEMS.slice(0, SAVINGS_INSTALLMENT_PREVIEW_COUNT)}
            />
            <button
              type="button"
              className="sol-product-savings__more"
              aria-expanded={showAllInstallment}
              onClick={() => setShowAllInstallment((v) => !v)}
            >
              {showAllInstallment ? '접기' : '더보기'}
              <Chevron direction={showAllInstallment ? 'up' : 'down'} />
            </button>
          </div>

          {/* ───────── 예금 3 ───────── */}
          <div className="sol-product-savings__group">
            <SolProductSection title="예금" count={3} cta={SAVINGS_DEPOSIT_CTA} items={SAVINGS_DEPOSIT_ITEMS} />
          </div>

          {/* ───────── 지수연동예금 5 ───────── */}
          <div className="sol-product-savings__group">
            <SolProductSection title="지수연동예금" count={5} cta={SAVINGS_INDEXED_CTA} items={SAVINGS_INDEXED_ITEMS} />
          </div>

          {/* ───────── 청약 2 ───────── */}
          <div className="sol-product-savings__group">
            <SolProductSection title="청약" count={2} items={SAVINGS_SUBSCRIPTION_ITEMS} />
          </div>

          {/* ───────── 사업자 2 ───────── */}
          <div className="sol-product-savings__group">
            <SolProductSection title="사업자" count={2} items={SAVINGS_BIZ_ITEMS} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolProductDeposit 의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate), left 만 추가(캐러셀 이전 화살표) */
function Chevron({ direction = 'right' }: { direction?: 'left' | 'right' | 'up' | 'down' }) {
  const rotate =
    direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : direction === 'left' ? 'rotate(180deg)' : undefined
  return (
    <svg
      className="sol-product-savings__chevron"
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
  // SolFinanceBank/Card 의 "반짝임(AI)" 아이콘과 동일 계열 도형 — 공유 export 없어 로컬 재정의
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

/** 일시정지 — 캐러셀 재생/정지 토글(눌리지 않은 기본 상태: 재생 중이므로 pause 글리프 표시) */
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

/** 캐러셀 1번 슬라이드 장식(실버 동전 + 빨간 상승화살표 + 파란 퍼센트 뱃지) — JSON visual 설명 기반 단순 플랫 SVG,
 *  공유 18종 카테고리 아이콘과 별개(화면 전용 배너 일러스트라 그 팩토리에 추가하지 않음) */
function CoinPercentIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="27" cy="35" r="19.5" fill="#c7cdd9" />
      <circle cx="27" cy="35" r="14.6" fill="none" stroke="#9aa2b4" strokeWidth="1.6" />
      <path d="M23 43 L33 26" stroke="#9aa2b4" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M37 14.5 L43.5 24 M43.5 24 L34.2 23.2 M43.5 24 L39 32.4" fill="none" stroke="#e2453c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="46" cy="42" r="10.6" fill="#2f6ff0" />
      <path d="M50.2 37.8 L41.8 46.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="42.8" cy="38.6" r="1.6" fill="#fff" />
      <circle cx="49.2" cy="45" r="1.6" fill="#fff" />
    </svg>
  )
}

/** 캐러셀 2번 슬라이드 장식(지폐 + 분홍 하트) — JSON visual 설명 기반 단순 플랫 SVG */
function HeartNoteIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="21" width="46" height="27" rx="4" fill="#3fae6a" />
      <rect x="6.8" y="21.8" width="44.4" height="25.4" rx="3.3" fill="none" stroke="#2c8a51" strokeWidth="1.4" />
      <circle cx="28" cy="34.5" r="8" fill="none" stroke="#cdeedb" strokeWidth="1.6" />
      <path d="M44 48c4-3 8.2-7.2 8.2-12.2a6 6 0 0 0-11-3.3A6 6 0 0 0 30 35.8c0 5 4 9.2 8 12.2z" fill="#f06ea0" />
    </svg>
  )
}
