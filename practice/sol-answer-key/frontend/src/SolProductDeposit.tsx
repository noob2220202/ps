// SolProductDeposit — 모든상품 메가메뉴 > 입출금 탭 루트 ('/product/deposit', 탭바 있음).
//   데이터 소스: megamenu_data/deposit.json (영상 81-94초, 전수 추출 완료본) — 이 파일은 그 JSON을 "읽어서"
//   화면만 만든다(재추출 없음). 총 21개 실 항목(14+3+1+3) + CTA 카드 2개(헤더 카운트에서 제외, 패턴#1).
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(과제 지시: SolFinanceBank/Card 가 "금융" 제목을 각자 중복 구현한 것과 같은 패턴). 스크롤하면
//        같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0.
//     3. 4개 대형 아이콘 타일(입출금/증권계좌(신한)/증권계좌(기타)/사업자) — 아래 4개 섹션과 1:1 대응하는
//        인페이지 바로가기(점프), sticky 아님, 일반 흐름.
//     4. 프로모 배너(단일, 캐러셀 아님 — 영상에 '1/N' 표시 없음 확인): "입출금통장으로 주식거래까지 낮은
//        거래 수수료 / 신한 SOL LINK".
//     5. 같은 4개 카테고리의 필 모양 칩 로우(SolProductChipRow, 공용) — sticky(서브탭 바로 밑), 스크롤-스파이로
//        현재 보이는 섹션의 칩이 active 로 바뀐다. 탭/타일 둘 다 onSelect/onClick 에서 해당 섹션으로
//        scrollIntoView (필터로 다른 리스트를 보여주는 게 아니라 "점프" 용도 — 영상에서 4개 분기 전부
//        스크롤되어 캡처됐으므로 전부 활성 칩, disabled 없음, 패턴#3).
//     6. 4개 섹션(SolProductSection, 공용):
//        - 입출금 14: CTA "우리아이 통장 만들기" + 14개 항목. 영상에서 기본 7개만 보이고 '더보기' 탭 시
//          14개 전체로 펼쳐진 뒤 다시 접히지 않음 — 그 더보기/접기 토글을 로컬 상태로 재현(SolProductSection
//          에 그런 토글 슬롯이 없어 섹션 바로 밑에 별도 버튼으로 둔다).
//        - 증권계좌(신한) 3: CTA "자녀를 위한 주식 계좌 만들기" + '신한은행'(2)/'신한투자증권'(1) 평문
//          서브헤딩 그룹. SolProductSection 에 서브그룹 슬롯이 없어(계약 그대로) 과제 지시대로 섹션당
//          SolProductSection을 여러 번 호출해 서브헤딩을 각 호출의 title 로 표현한다(첫 호출=헤더+CTA,
//          items 는 비워 둠 → 이어서 신한은행/신한투자증권 호출이 각자 자기 몫의 items 를 가진 작은
//          "하위 타이틀"처럼 보인다).
//        - 증권계좌(기타) 1: CTA 없음. 데이터상 '신한은행' 서브헤딩 1개뿐이라도 원본 구조 그대로 같은
//          기법을 적용(일관성).
//        - 사업자 3: CTA 없음, 서브그룹 없음 — 단일 호출.
//   아이콘: items[].icon 은 SolProductSection 내부에 이미 구현된 18개 카테고리 키 중 하나를 참조(새 아이콘
//   추가 없음, 이 화면은 import 해서 쓰기만 한다). 각 항목의 가장 가까운 카테고리로 매핑(상세 사유는 각
//   배열 옆 주석) — 249개 고유 비트맵 대신 재사용 아이콘을 쓰는 과제 지시#4 그대로.
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·배너·타일 전부 onClick 없음(타일/칩의
//   onSelect 는 "그 섹션으로 스크롤"일 뿐 다른 화면으로의 네비게이션이 아니다).
//   배경: 영상 81-94초 내내 화면 전체가 카드 테두리 없는 단일 네비게이션(#0a0f1c) — SolProductSection.tsx
//   머리 주석에 이미 실측 근거가 있다. 서브탭 sticky 줄은 과제가 알려준 실측대로 고정색 #0f1727, 그 바로
//   밑에 붙는 칩 sticky 줄은 페이지와 같은 #0a0f1c(이음새 없음).
import './SolProductDeposit.css'
import { useEffect, useRef, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

type GroupKey = 'deposit-main' | 'sec-shinhan' | 'sec-other' | 'biz'

interface GroupDef {
  key: GroupKey
  label: string
}

/** 상단 4개 타일 + sticky 칩 로우가 공유하는 카테고리 목록 — 아래 4개 섹션과 1:1 대응(점프 타깃) */
const GROUPS: readonly GroupDef[] = [
  { key: 'deposit-main', label: '입출금' },
  { key: 'sec-shinhan', label: '증권계좌(신한)' },
  { key: 'sec-other', label: '증권계좌(기타)' },
  { key: 'biz', label: '사업자' },
]

/* ───────────────────────── 데이터 (megamenu_data/deposit.json 그대로) ───────────────────────── */

const DEPOSIT_CTA: SolProductCta = {
  title: '우리아이 통장 만들기',
  rows: [{ label: '영업점에 가지 않고도 간편하게 만드는 우리아이 통장' }],
}

/** 입출금 14 — 기본 7개만 보이고 '더보기'로 전체 펼침(DEPOSIT_PREVIEW_COUNT). 아이콘 매핑 사유는 각 줄 주석 */
const DEPOSIT_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은 은행·증권 통합계좌' }, // 증권 연계 강조
  { icon: 'family', name: 'SOL모임통장', subtitle: '여럿이 함께 모으고, 같이 보는 통장' }, // 여럿이 함께(그룹)
  { icon: 'point', name: 'SOL Plan 포인트박스', subtitle: '최고 연5% 이자에 추가포인트까지' }, // 포인트
  { icon: 'bank', name: '신한 주거래 우대통장(저축예금)', subtitle: '급여도 생활거래도 우대받는 주거래통장', badge: '추천' },
  { icon: 'pension', name: '신한 SOL메이트 연금 통장', subtitle: '연금받으면 우대이자가 쌓이는 통장' }, // 연금 연계
  { icon: 'bank', name: '쏠편한 입출금통장', subtitle: '조건없는 수수료 면제' },
  { icon: 'percent', name: '신한 땡겨요페이 통장', subtitle: '하루만 맡겨도 두둑한 이자', badge: '인기' }, // 이자 강조
  { icon: 'security', name: '신한 나라사랑 통장', subtitle: '군인 특화, 급여·연금·카드거래 우대' }, // 특수 신분 전용
  { icon: 'bank', name: '신한 생계비계좌', subtitle: '매월 최대 250만원까지 잔액보호 가능', badge: '전용' },
  { icon: 'gift', name: 'Hey Young 머니박스', subtitle: '20대 전용 통장', badge: '한정' }, // 아이콘 설명이 상자/선물형
  { icon: 'savings', name: '한달愛(애)저금통', subtitle: '하루만 맡겨도 두둑한 이자' }, // 저금통(돼지저금통) 글리프
  { icon: 'family', name: '신한 MY 주니어통장', subtitle: '19세 이하 전용 통장' }, // 어린이 전용
  { icon: 'point', name: '신한 S-MORE 포인트통장', subtitle: '포인트를 현금처럼, 포인트에 이자까지' },
  { icon: 'forex', name: 'SOL글로벌 통장 저축예금', subtitle: '외국인 전용 원화통장, 상해보험 서비스' }, // 글로브 글리프
]
const DEPOSIT_PREVIEW_COUNT = 7

const SEC_SHINHAN_CTA: SolProductCta = {
  title: '자녀를 위한 주식 계좌 만들기',
  rows: [{ label: '(신한투자증권) 우리 아이 첫 주식·저축 계좌' }],
}

/** 증권계좌(신한) 3 — '신한은행' 서브그룹(2) */
const SEC_SHINHAN_BANK_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '신한투자증권 증권거래예금(S-Lite)', subtitle: '주식거래까지 가능한 신한은행 계좌' },
  { icon: 'invest', name: '신한투자증권 증권거래예금(FNA)', subtitle: '은행·증권·카드 모두 가능한 통합계좌' },
]

/** 증권계좌(신한) 3 — '신한투자증권' 서브그룹(1) */
const SEC_SHINHAN_SECURITIES_ITEMS: SolProductItem[] = [
  { icon: 'percent', name: 'CMA', subtitle: '정해진 이자를 받는 입출금용 계좌' }, // 아이콘 설명이 '%' 글리프
]

/** 증권계좌(기타) 1 — '신한은행' 서브그룹(1), CTA 없음 */
const SEC_OTHER_BANK_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '사이버증권거래저축예금', subtitle: '여러 증권사와 은행업무를 동시에' },
]

/** 사업자 3 — 서브그룹/CTA 없음 */
const BIZ_ITEMS: SolProductItem[] = [
  { icon: 'business', name: '신한 주거래 SOHO사업자통장(저축예금)', subtitle: '사장님 전용 입출금 통장' },
  { icon: 'business', name: '신한 Tax Box', subtitle: '간편한 사업운영과 세금납부 우대' },
  { icon: 'business', name: '신한 창업진흥원 스타트업 통장', subtitle: '창업진흥원 지원금 전용 통장' },
]

export default function SolProductDeposit() {
  // 여러 섹션 중 어디로 스크롤할지는 렌더 중에 ref 콜백 클로저를 새로 만드는 방식(react-hooks/refs 가 금지)
  // 대신, SolProductSubTabs.tsx 와 같은 관례(data-* 속성 + 이펙트/핸들러 안에서 querySelector)로 찾는다.
  const rootRef = useRef<HTMLDivElement | null>(null)
  const chipStickyRef = useRef<HTMLDivElement | null>(null)

  const [activeGroup, setActiveGroup] = useState<GroupKey>('deposit-main')
  const [showAllDeposit, setShowAllDeposit] = useState(false)

  const scrollToGroup = (key: GroupKey) => {
    // 클릭 즉시 active 를 반영(스크롤-스파이 임계값에 몇 px 못 미쳐 한 박자 늦게 바뀌는 것을 방지) —
    // 이후 사용자가 수동으로 스크롤하면 위 이펙트가 다시 정확한 값으로 갱신한다.
    setActiveGroup(key)
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-group="${key}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 스크롤-스파이: 이 화면의 실제 스크롤 컨테이너는 SolTabLayout 의 `.sol-tab-layout__body`(이 화면 자신이
  // 아니다) — 그 조상을 찾아 스크롤을 구독하고, 칩 sticky 줄 바로 밑으로 넘어간 마지막 섹션을 active 로 삼는다.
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

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label }))

  return (
    <div className="sol-screen sol-product-page sol-product-deposit" ref={rootRef}>
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-deposit__header">
        <h1 className="sol-product-deposit__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-deposit__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      <div className="sol-product-deposit__subtabs-sticky">
        <SolProductSubTabs active="deposit" />
      </div>

      <div className="sol-product-deposit__body">
        {/* ───────── 상단 4개 바로가기 타일 (점프, sticky 아님) ───────── */}
        <div className="sol-product-deposit__tiles" role="group" aria-label="입출금 카테고리 바로가기">
          {GROUPS.map((g) => (
            <button key={g.key} type="button" className="sol-product-deposit__tile" onClick={() => scrollToGroup(g.key)}>
              <span className="sol-product-deposit__tile-icon">
                <TileIcon kind={g.key} />
              </span>
              <span className="sol-product-deposit__tile-label">{g.label}</span>
            </button>
          ))}
        </div>

        {/* ───────── 프로모 배너 (단일, 캐러셀 아님 — 장식용) ───────── */}
        <div className="sol-product-deposit__banner">
          <span className="sol-product-deposit__banner-line">입출금통장으로 주식거래까지 낮은 거래 수수료</span>
          <span className="sol-product-deposit__banner-brand">
            신한 SOL LINK
            <Chevron direction="right" />
          </span>
        </div>

        {/* ───────── 같은 4개 카테고리 — sticky 필 칩 로우(스크롤-스파이) ───────── */}
        <div className="sol-product-deposit__chips-sticky" ref={chipStickyRef}>
          <SolProductChipRow chips={chips} active={activeGroup} onSelect={(key) => scrollToGroup(key as GroupKey)} />
        </div>

        <div className="sol-product-deposit__groups">
          {/* ───────── 입출금 14 ───────── */}
          <div className="sol-product-deposit__group" data-group="deposit-main">
            <SolProductSection
              title="입출금"
              count={14}
              cta={DEPOSIT_CTA}
              items={showAllDeposit ? DEPOSIT_ITEMS : DEPOSIT_ITEMS.slice(0, DEPOSIT_PREVIEW_COUNT)}
            />
            <button
              type="button"
              className="sol-product-deposit__more"
              aria-expanded={showAllDeposit}
              onClick={() => setShowAllDeposit((v) => !v)}
            >
              {showAllDeposit ? '접기' : '더보기'}
              <Chevron direction={showAllDeposit ? 'up' : 'down'} />
            </button>
          </div>

          {/* ───────── 증권계좌(신한) 3 — '신한은행'/'신한투자증권' 평문 서브헤딩(SolProductSection 다회 호출) ───────── */}
          <div className="sol-product-deposit__group" data-group="sec-shinhan">
            <SolProductSection title="증권계좌(신한)" count={3} cta={SEC_SHINHAN_CTA} items={[]} />
            <div className="sol-product-deposit__subgroups">
              <SolProductSection title="신한은행" items={SEC_SHINHAN_BANK_ITEMS} />
              <SolProductSection title="신한투자증권" items={SEC_SHINHAN_SECURITIES_ITEMS} />
            </div>
          </div>

          {/* ───────── 증권계좌(기타) 1 — '신한은행' 서브헤딩(1개뿐이라도 원본 구조 유지), CTA 없음 ───────── */}
          <div className="sol-product-deposit__group" data-group="sec-other">
            <SolProductSection title="증권계좌(기타)" count={1} items={[]} />
            <div className="sol-product-deposit__subgroups">
              <SolProductSection title="신한은행" items={SEC_OTHER_BANK_ITEMS} />
            </div>
          </div>

          {/* ───────── 사업자 3 — 서브그룹/CTA 없음 ───────── */}
          <div className="sol-product-deposit__group" data-group="biz">
            <SolProductSection title="사업자" count={3} items={BIZ_ITEMS} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolHome.tsx 의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' }) {
  const rotate = direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg
      className="sol-product-deposit__chevron"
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

/** 상단 4개 바로가기 타일 아이콘 — 영상에서 관찰된 색감/형태(헤더 아이콘 설명, deposit.json) 기반 단순화 재현.
 *  입출금=노랑 원+교환화살표, 증권계좌(신한)/증권계좌(기타)=캔들차트(기타는 건물 액센트로 변형), 사업자=매대 차양. */
function TileIcon({ kind }: { kind: GroupKey }) {
  switch (kind) {
    case 'deposit-main':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#f2c14e" />
          <path d="M10 13.5h9.5l-2.6-2.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 18.5h-9.5l2.6 2.6" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'sec-shinhan':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <rect x="9" y="14" width="3" height="10" rx="1" fill="#e2453c" />
          <path d="M10.5 10v4M10.5 24v2" stroke="#e2453c" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="14.5" y="9" width="3" height="15" rx="1" fill="#4f7bfc" />
          <path d="M16 6v3M16 24v2" stroke="#4f7bfc" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="20" y="16" width="3" height="8" rx="1" fill="#e2453c" />
          <path d="M21.5 13v3M21.5 24v1.5" stroke="#e2453c" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      )
    case 'sec-other':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <rect x="8.3" y="15" width="2.6" height="9" rx="1" fill="#4f7bfc" />
          <path d="M9.6 12v3" stroke="#4f7bfc" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="12.6" y="11" width="2.6" height="13" rx="1" fill="#e2453c" />
          <path d="M13.9 8v3" stroke="#e2453c" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M18.3 24v-7.2l4-2.3 4 2.3V24z" fill="#8a93a8" />
          <rect x="20.9" y="19.6" width="2.8" height="4.4" fill="#1b2437" />
        </svg>
      )
    case 'biz':
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#e2453c" />
          <path d="M9 12.5 10 8.5h12l1 4z" fill="#fff" />
          <path d="M9 12.5h14v1.8a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0z" fill="#fff" />
          <rect x="11.5" y="17.6" width="9" height="6.4" fill="#fff5f4" />
          <rect x="14.6" y="18.9" width="3.2" height="5.1" rx="0.4" fill="#e2453c" />
        </svg>
      )
  }
}
