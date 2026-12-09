// SolProductInsurance — 모든상품 메가메뉴 > 보험 탭 루트 ('/product/insurance', 하단 탭바 있음).
//   데이터 소스: megamenu_data/pension_insurance.json 의 "보험" 파트(영상 ~191.5-200.0s, 전수 추출 완료본,
//   post-input-seek 0.2-0.5s 단위 교차검증까지 끝난 상태) — 이 파일은 그 JSON을 "읽어서" 화면만 만든다
//   (재추출 없음). 총 10개 실 항목(보장7 + 저축투자3) + CTA성 카드 2개(보장/저축투자 섹션 앞에 똑같이 반복,
//   헤더 숫자에서 제외, 패턴#1) + 트레일링 CTA 1개(보장 섹션 뒤) + 탭 전용 3슬라이드 프로모 캐러셀 1개 +
//   공급자 토글 1개 + 규제 고지 풋터 1개.
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(다른 8개 탭 build 에이전트와 동일한 중복 구현). 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0.
//     3. 공급자 토글 "신한은행 | 신한라이프"(SolProductChipRow 재사용, sticky 아님·일반 흐름) — JSON
//        importantCaveat_신한라이프_not_shown 이 명시: 영상 전체(1s 단위 + 0.2s 단위 재확인)에서 신한은행 쪽
//        만 선택돼 있었고 신한라이프는 한 번도 탭되지 않음·내용도 전혀 안 보임. 그래서 신한은행을 고정
//        기본값(상수, 토글 가능한 상태 자체가 없음)으로 두고, 신한라이프 칩은 보이되 disabled(과제 지시대로
//        밝기 동일, 디밍 금지, 클릭 무시) — 신한라이프 콘텐츠는 지어내지 않았다. 새 토글 컴포넌트를 만들지
//        않고 공유 SolProductChipRow 를 그대로 재사용(계약상 chips[].disabled 가 정확히 이 "보이지만 비활성,
//        디밍 금지" 규칙을 이미 구현하고 있어 가장 적합 — 최대한 재사용 원칙).
//     4. 보장 / 저축 투자 점프 칩(SolProductChipRow, 공용) — 아래 2개 섹션과 1:1 대응, sticky(서브탭 바로 밑,
//        SolProductDeposit/SolProductPension 과 동일한 "점프" 패턴 — 둘 다 영상에서 실제로 전부 스크롤되어
//        캡처됐으므로 완전히 동작하는 칩, disabled 없음, 패턴#3).
//     5. 탭 전용 프로모 캐러셀(3슬라이드, JSON topPromoCarousel_SOLmate추천상품 그대로) — '<'/'>' 화살표 +
//        'N/3' 인덱스 + 재생/일시정지 버튼 전부 실제 동작(3슬라이드 모두 영상에서 확인된 전체 분기, 패턴#3
//        기준 완전 동작). 3슬라이드 모두 "identical cash+heart+coins graphic"(JSON 명시) — 슬라이드별로 다른
//        그림을 지어내지 않고 하나의 일러스트 컴포넌트를 공유 재사용. 배너 자체는 비내비게이션(패턴#2).
//     6. 보장 7(SolProductSection, 공용) — CTA(2개 퀵링크 타일을 하나의 cta 로 병합, 아래 설명) + 7개 항목
//        (전부 부제 없음, 원본 그대로·지어내지 않음) + 트레일링 CTA "보험, 가입절차와 이용안내 확인하기"(리스트
//        뒤, SolProductSection 의 cta 슬롯은 리스트 "앞"에만 렌더되는 계약이라 이 화면이 섹션 바로 밑에 별도
//        카드로 직접 그린다 — Loan 탭의 탭 전체 CTA 카드와 같은 기법).
//     7. 저축 투자 3(SolProductSection, 공용) — 같은 CTA 가 똑같이 반복(JSON
//        leadingCTAs_repeatedFromBojangSection_notCounted) + 3개 항목.
//     8. 규제 고지 풋터(보험대리점 등록증 링크 + 판매회사/등록번호) — 비내비게이션, 공개 법정 고지라 프라이버시
//        치환 대상 아님(JSON privacyNote 명시).
//
//   CTA 병합 설명: JSON 의 leadingCTAs_notCountedInHeaderNumber_groupedInOneCard 는 "비과세 한도 알아보기"
//   "나에게 맞는 보험 찾기" 2개 타일(각자 아이콘+이름+부제)이 한 카드에 구분선으로 나뉘어 있다고 기록하지만,
//   SolProductSection.tsx 자체 계약(cta: {title, rows?}) 은 아이콘·다중 타일 슬롯이 없다(그 파일 머리 주석이
//   이미 "CTA는 텍스트 전용" 이라고 명시). 그래서 Deposit/Loan/Savings 가 이미 쓴 "제목=1번째 카드명, rows=
//   나머지 텍스트"로 합치는 기법을 그대로 적용: title="비과세 한도 알아보기", rows=[그 부제, 2번째 카드명,
//   2번째 부제]. 새 컴포넌트를 만들지 않고 계약 안에서 재사용(최대한 재사용 원칙).
//
//   아이콘: items[].icon 은 SolProductSection 내부 18개 카테고리 키 중 하나(새 아이콘 추가 없음). 보장 7개
//   항목 전부 "밴드/뇌/치아/캐리어/동전+사람/골프깃발"처럼 18종에 없는 모양이라 가장 가까운 테마로 매핑(매핑
//   사유는 각 배열 옆 줄 주석) — 249개 고유 비트맵 대신 재사용 아이콘을 쓰는 과제 지시#4 그대로.
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·캐러셀·토글·점프칩 전부 onClick 없거나
//   "스크롤/비활성 무시"뿐 — 다른 화면으로의 네비게이션을 만들지 않았다.
//   프라이버시: JSON privacyCheck/footer.privacyNote 가 재확인 — 보험대리점 등록번호(2003098011)는 신한은행이
//   영업점마다 공개하는 회사 단위 규제 등록번호(개인정보 아님), 그 외 전부 상품명/회사명/카피 문구뿐이라
//   치환 대상 없음(과제 지시 5번 그대로).
import './SolProductInsurance.css'
import { useEffect, useRef, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

type GroupKey = 'coverage' | 'savingsInvest'

/** 점프 칩 + 아래 섹션 data-group 이 공유하는 2개 카테고리 — SolProductPension 의 GROUPS 와 같은 원칙 */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'coverage', label: '보장' },
  { key: 'savingsInvest', label: '저축 투자' },
]

/** 공급자 토글(신한은행만 실제 콘텐츠 확인됨) — SolProductChipRow 재사용, 신한라이프는 항상 disabled */
const PROVIDER_CHIPS: SolProductChip[] = [
  { key: 'shinhanbank', label: '신한은행' },
  { key: 'shinhanlife', label: '신한라이프', disabled: true }, // 영상에 한 번도 선택/콘텐츠가 안 나옴(importantCaveat) — 지어내지 않음
]
const PROVIDER_ACTIVE = 'shinhanbank'

/* ───────────────────────── 탭 전용 프로모 캐러셀 (JSON topPromoCarousel_SOLmate추천상품 그대로, 3슬라이드) ───────────────────────── */
interface InsurancePromoSlide {
  tag: string
  headline: string
  productLines: string[]
}

const PROMO_SLIDES: readonly InsurancePromoSlide[] = [
  {
    tag: 'SOLmate 추천상품',
    headline: '가입 후 5년 유지 시,\n최저계약자적립액 보장 (1종 보증형限)',
    productLines: ['삼성', '플래티넘행복연금보험(B2601)', '(거치형 무배당)'],
  },
  {
    tag: 'SOLmate 추천상품',
    headline: '필드 위 걱정없이 실력발휘 준비!\n스윙도 보험료도 가볍게',
    productLines: ['신한 쏠편한 미니골프보험'],
  },
  {
    tag: 'SOLmate 추천상품',
    headline: '안전한 여행을 위한 출국 전 필수품!',
    productLines: ['신한 쏠편한 해외여행보험'],
  },
]

/* ───────────────────────── 보장 / 저축투자 공용 퀵링크 CTA (양쪽 섹션에 동일하게 반복) ───────────────────────── */
const QUICK_LINKS_CTA: SolProductCta = {
  title: '비과세 한도 알아보기',
  rows: [
    { label: '보험관련 세금혜택 확인하기' },
    { label: '나에게 맞는 보험 찾기' },
    { label: '보험사별, 유형별 보험 상품 검색' },
  ],
}

/* ───────────────────────── 보장 7 (전부 부제 없음, 원본 그대로) ───────────────────────── */
const COVERAGE_ITEMS: SolProductItem[] = [
  { icon: 'insurance', name: '상해' }, // 주황/탄색 밴드(반창고) 아이콘 — 전용 범주 없어 일반 보장/보험 테마 'insurance'(우산형 방패)로 매핑
  { icon: 'health', name: '암.건강' }, // 빨간 심장+ECG 라인 — 'health' 아이콘(심장+맥박선)과 형태 거의 동일
  { icon: 'health', name: '치매' }, // 뇌 실루엣 — 전용 범주 없어 의료/건강 테마 'health' 재사용
  { icon: 'health', name: '치아' }, // 치아 아이콘 — 전용 범주 없어 의료/건강 테마 'health' 재사용
  { icon: 'forex', name: '여행자' }, // 파란 캐리어/여행가방 — SolProductForex 가 이미 쓴 "여행가방류 → forex" 매핑 원칙과 동일
  { icon: 'loan', name: '대출상환' }, // 금동전+사람 실루엣 — 대출 상환 테마라 'loan'
  { icon: 'gift', name: '골프' }, // 골프 깃발 — 전용 범주 없어 다른 화면들의 "니치 라이프스타일 상품 → gift" 원칙과 동일하게 매핑
]

/* ───────────────────────── 저축 투자 3 ───────────────────────── */
const SAVINGS_INVEST_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '변액', subtitle: '1일 1회 적합성 진단 후, 상품 확인가능해요' }, // 빨강/파랑 상승 바차트 — 'invest' 아이콘과 형태 일치
  { icon: 'pension', name: '노후대비' }, // 복숭아톤 고령자 실루엣 — 'pension' 아이콘(사람+시계, 금/복숭아 톤)과 색감·형태가 가장 근접
  { icon: 'bank', name: '세액공제' }, // 흰 은행/법원 건물(기둥+지붕) 아이콘 — 'bank' 건물 픽토그램과 형태 일치
]

export default function SolProductInsurance() {
  // SolProductPension/Deposit 과 같은 관례(ref + data-group 속성 + 이펙트/핸들러 안에서 querySelector)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const chipStickyRef = useRef<HTMLDivElement | null>(null)

  const [activeGroup, setActiveGroup] = useState<GroupKey>('coverage')
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)

  const scrollToGroup = (key: GroupKey) => {
    setActiveGroup(key)
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-group="${key}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 스크롤-스파이: 실제 스크롤 컨테이너는 SolTabLayout 의 `.sol-tab-layout__body`(이 화면 자신이 아니다).
  useEffect(() => {
    const root = rootRef.current
    const scrollEl = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scrollEl) return

    const update = () => {
      const chipBottom = chipStickyRef.current?.getBoundingClientRect().bottom ?? 0
      let current: GroupKey = GROUPS[0].key
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-group="${g.key}"]`)
        if (el && el.getBoundingClientRect().top <= chipBottom + 1) {
          current = g.key
        }
      }
      setActiveGroup(current)
    }

    update()
    scrollEl.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      scrollEl.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // 캐러셀 자동 전환(4초) — 3슬라이드 모두 영상에서 확인된 전체 분기라 패턴#3 기준 완전 동작(일시정지 버튼으로
  // 멈출 수 있음, SolProductForex/Savings 와 동일 기법 재사용)
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setSlide((s) => (s + 1) % PROMO_SLIDES.length), 4000)
    return () => clearInterval(id)
  }, [paused])

  const goPrev = () => setSlide((s) => (s - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
  const goNext = () => setSlide((s) => (s + 1) % PROMO_SLIDES.length)

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label }))

  return (
    <div className="sol-screen sol-product-page sol-product-insurance" ref={rootRef}>
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-insurance__header">
        <h1 className="sol-product-insurance__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-insurance__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-insurance__subtabs-sticky">
        <SolProductSubTabs active="insurance" />
      </div>

      <div className="sol-product-insurance__body">
        {/* ───────── 공급자 토글 "신한은행 | 신한라이프" (공용 ChipRow 재사용, sticky 아님·일반 흐름) ───────── */}
        <div className="sol-product-insurance__provider">
          <SolProductChipRow chips={PROVIDER_CHIPS} active={PROVIDER_ACTIVE} onSelect={() => {}} />
        </div>

        {/* ───────── 보장 / 저축투자 점프 칩 (공용, 서브탭 바로 밑 sticky — 2개 전부 동작, disabled 없음) ───────── */}
        <div className="sol-product-insurance__chips-sticky" ref={chipStickyRef}>
          <SolProductChipRow chips={chips} active={activeGroup} onSelect={(key) => scrollToGroup(key as GroupKey)} />
        </div>

        {/* ───────── 탭 전용 프로모 캐러셀(3슬라이드, 비내비게이션 — 컨트롤만 동작) ───────── */}
        <div className="sol-product-insurance__carousel" role="group" aria-label="보험 탭 프로모션">
          <div
            className="sol-product-insurance__carousel-track"
            style={{ transform: `translateX(-${slide * (100 / PROMO_SLIDES.length)}%)` }}
          >
            {PROMO_SLIDES.map((s, i) => (
              <div className="sol-product-insurance__slide" key={s.productLines[0] + i} aria-hidden={i !== slide}>
                <div className="sol-product-insurance__slide-text">
                  <span className="sol-product-insurance__slide-tag">{s.tag}</span>
                  <span className="sol-product-insurance__slide-headline">{s.headline}</span>
                  <span className="sol-product-insurance__slide-product">
                    {s.productLines.map((line, li) => (
                      <span key={li}>{line}</span>
                    ))}
                  </span>
                </div>
                <span className="sol-product-insurance__slide-visual" aria-hidden="true">
                  <CashHeartCoinsIllust />
                </span>
              </div>
            ))}
          </div>

          <div className="sol-product-insurance__carousel-controls">
            <button type="button" className="sol-product-insurance__carousel-btn" aria-label="이전 슬라이드" onClick={goPrev}>
              <Chevron direction="left" />
            </button>
            <span className="sol-product-insurance__carousel-index" aria-live="polite">
              {slide + 1}/{PROMO_SLIDES.length}
            </span>
            <button type="button" className="sol-product-insurance__carousel-btn" aria-label="다음 슬라이드" onClick={goNext}>
              <Chevron direction="right" />
            </button>
            <button
              type="button"
              className="sol-product-insurance__carousel-btn sol-product-insurance__carousel-pause"
              aria-label={paused ? '자동재생 켜기' : '자동재생 끄기'}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>

        <div className="sol-product-insurance__groups">
          {/* ───────── 보장 7 ───────── */}
          <div className="sol-product-insurance__group" data-group="coverage">
            <SolProductSection title="보장" count={7} cta={QUICK_LINKS_CTA} items={COVERAGE_ITEMS} />
            {/* 트레일링 CTA(리스트 뒤) — SolProductSection 의 cta 슬롯은 리스트 "앞"에만 렌더되는 계약이라
                이 화면이 섹션 바로 밑에 별도 카드로 직접 그린다(Loan 탭의 탭 전체 CTA 카드와 같은 기법) */}
            <div className="sol-product-insurance__trailing-cta">
              <span className="sol-product-insurance__trailing-cta-icon" aria-hidden="true">
                <DocsMegaphoneIcon />
              </span>
              <span className="sol-product-insurance__trailing-cta-text">보험, 가입절차와 이용안내 확인하기</span>
              <span className="sol-product-insurance__trailing-cta-link">
                서비스 안내
                <Chevron />
              </span>
            </div>
          </div>

          {/* ───────── 저축 투자 3 ───────── */}
          <div className="sol-product-insurance__group" data-group="savingsInvest">
            <SolProductSection title="저축 투자" count={3} cta={QUICK_LINKS_CTA} items={SAVINGS_INVEST_ITEMS} />
          </div>
        </div>

        {/* ───────── 규제 고지 풋터(비내비게이션, 공개 법정 고지) ───────── */}
        <footer className="sol-product-insurance__footer">
          <span className="sol-product-insurance__footer-link">
            보험대리점 등록증
            <Chevron />
          </span>
          <span className="sol-product-insurance__footer-line">판매회사 신한은행</span>
          <span className="sol-product-insurance__footer-line">보험대리점 등록번호 2003098011</span>
        </footer>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358,
   SolFinanceBank.tsx:206 과 동일, CartIcon/SparkleIcon/SearchMenuIcon 도형은 SolProductDiscover/Deposit/Savings/
   Forex/Loan/Pension 과 같은 "모든상품" 타이틀 바 중복 구현) ───────────────────────── */

/** 방향별 회전 쉐브론 — 다른 상품 화면들의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'left' | 'right' | 'up' | 'down' }) {
  const rotate =
    direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : direction === 'left' ? 'rotate(180deg)' : undefined
  return (
    <svg
      className="sol-product-insurance__chevron"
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

/** 캐러셀 공용 일러스트(지폐 다발 + 분홍 하트 + 금동전 2개) — JSON "3D stack of cash bills with a pink heart
 *  and two ₩-coin tokens overlapping it" 설명 기반 단순 플랫 SVG. JSON 이 3슬라이드 모두 "identical ... graphic
 *  (shared component, not golf/travel-specific art)"이라고 명시해 슬라이드별로 다른 그림을 지어내지 않고 이
 *  하나만 공유 재사용한다. 공유 18종 카테고리 아이콘과 별개(화면 전용 배너 일러스트). */
function CashHeartCoinsIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="7" y="24" width="42" height="26" rx="4" fill="#3fae6a" />
      <rect x="7.8" y="24.8" width="40.4" height="24.4" rx="3.3" fill="none" stroke="#2c8a51" strokeWidth="1.4" />
      <circle cx="28" cy="37" r="7.5" fill="none" stroke="#cdeedb" strokeWidth="1.5" />
      <circle cx="45" cy="48" r="7.4" fill="#f5c94a" />
      <circle cx="45" cy="48" r="3.8" fill="none" stroke="#d9a62a" strokeWidth="1.1" />
      <circle cx="54" cy="42" r="6.4" fill="#f2b84c" />
      <circle cx="54" cy="42" r="3.2" fill="none" stroke="#d9a62a" strokeWidth="1" />
      <path d="M38 24c3-3 7-5.6 7-10.2a5 5 0 0 0-9-3A5 5 0 0 0 27 13.8c0 4.6 4 7.2 7 10.2z" fill="#f06ea0" />
    </svg>
  )
}

/** 트레일링 CTA 전용 아이콘(종이 문서 더미 + 파란 메가폰) — JSON "stack of white papers/documents with a blue
 *  megaphone/speaker" 설명 기반 단순 플랫 SVG. 공유 18종 카테고리 아이콘과 별개(이 화면 전용 장식, 다른
 *  화면들의 탭 전체 CTA 전용 아이콘과 같은 원칙 — 예: SolProductLoan 의 ScaleIcon). */
function DocsMegaphoneIcon() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <rect x="8" y="8" width="20" height="26" rx="2" fill="#dfe3ec" />
      <rect x="11" y="5" width="20" height="26" rx="2" fill="#f5f6f9" stroke="#c7ccd9" strokeWidth="1.2" />
      <rect x="14.5" y="10.5" width="13" height="2" rx="1" fill="#aab2c4" />
      <rect x="14.5" y="15" width="13" height="2" rx="1" fill="#aab2c4" />
      <rect x="14.5" y="19.5" width="8" height="2" rx="1" fill="#aab2c4" />
      <path d="M26 27 L36 23 V33 L26 30Z" fill="#2f6ff0" />
      <path d="M26 27 V30 L23.5 30 Q22 30 22 28.3 Q22 27 23.5 27 Z" fill="#1f4fa8" />
      <path d="M38 24.5 Q40 26.5 38 31" fill="none" stroke="#2f6ff0" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
