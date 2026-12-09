// SolProductPension — 모든상품 메가메뉴 > 퇴직연금 탭 루트 ('/product/pension', 하단 탭바 있음).
//   데이터 소스: megamenu_data/pension_insurance.json 의 "퇴직연금" 파트(영상 ~187.2-190.2s, 전수 추출
//   완료본, post-input-seek 0.2-0.5s 단위 교차검증까지 끝난 상태) — 이 파일은 그 JSON을 "읽어서" 화면만
//   만든다(재추출 없음). 총 3개 실 항목(개인형 IRP 2 + DC 1) + CTA 1개(개인형 IRP 섹션, 헤더 숫자에서
//   제외, 패턴#1) + 탭 맨 위 단일 배너(캐러셀 아님, JSON 이 명시) + 섹션 사이 인터스티셜 배너 1개.
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(다른 8개 탭 build 에이전트와 동일한 중복 구현 — 과제 지시, 공유 프리미티브 머리 주석에 이미
//        기록된 72.0s 실측값 재사용). 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0, 배경 #0f1727(이 메가메뉴 전체가
//        공유하는 "플랫, 칩 없는 계열" 톤 — SolProductDeposit/Savings/Forex 가 이미 확정한 값 그대로 재사용,
//        JSON 이 이 탭 전용으로 측정한 색은 없어 임의로 새 값을 짓지 않음).
//     3. 탭 맨 위 단일 배너(캐러셀 아님 — JSON "carousel": false 명시): "똑똑하게 알아보고 노후를
//        준비해보세요 / 지식을 더하면 든든한 퇴직연금" + 책+전구 일러스트. 비내비게이션.
//     4. 개인형 IRP / DC 점프 칩(SolProductChipRow, 공용) — 아래 2개 섹션과 1:1 대응, sticky(서브탭 바로 밑,
//        SolProductDeposit 의 "점프" 패턴과 동일 — 섹션 2개뿐이라도 칩 모든 분기가 영상에서 실제로 스크롤되어
//        캡처됐으므로 완전히 동작하는 칩으로 구현, disabled 없음, 패턴#3). 클릭 시 해당 섹션으로
//        scrollIntoView + 스크롤-스파이로 현재 보이는 섹션 자동 하이라이트(SolProductDeposit 의 4그룹 기법을
//        2그룹으로 그대로 재사용).
//     5. 개인형 IRP 2(SolProductSection, 공용) — CTA "퇴직연금 개인형 IRP 알아보기" + '신한은행'(1)/
//        '신한투자증권'(1) 평문 서브헤딩. SolProductSection 에 서브그룹 슬롯이 없어(계약 그대로)
//        SolProductDeposit/Loan 이 이미 쓴 기법대로 섹션을 여러 번 호출해 서브헤딩을 각 호출의 title 로
//        표현(첫 호출=헤더+CTA, items 비움 → 이어서 신한은행/신한투자증권 호출).
//     6. 인터스티셜 배너(섹션 사이, 카운트 없음): "IRP·DC 계좌로 매수 가능한 모든 상품" + "퇴직연금
//        운용상품몰 >" + 파란 장바구니+금동전 일러스트 — SolProductDeposit 의 단일 배너(브랜드 줄 +
//        트레일링 쉐브론)와 같은 시각 언어. 비내비게이션.
//     7. DC 1(SolProductSection, 공용) — CTA 없음(원본에도 없음), 서브헤딩 없음(공급자 구분 없는 단일 카드,
//        JSON 이 재확인).
//
//   아이콘: items[].icon 은 SolProductSection 내부 18개 카테고리 키 중 하나(새 아이콘 추가 없음, import 해서
//   참조만). IRP 신한은행/DC 항목은 JSON 이 둘 다 "회색 기관/건물 픽토그램"으로 같은 모양 계열이라 'bank'로
//   매핑(색상까지 완전히 같진 않지만 가장 가까운 카테고리, 다른 화면들의 "색은 달라도 형태가 가장 가까운
//   카테고리" 원칙과 동일). IRP 신한투자증권 항목은 JSON "빨강/파랑 캔들스틱 차트"가 'invest' 카테고리
//   아이콘(빨강/파랑 캔들바)과 사실상 동일 형태라 'invest'.
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·배너·칩 전부 onClick 없음(칩의
//   onSelect 는 "그 섹션으로 스크롤"일 뿐 다른 화면으로의 네비게이션이 아니다, 화살표는 장식용).
//   프라이버시: JSON privacyCheck 가 이미 "특정 개인 귀속 데이터 없음(상품명·회사명만)"으로 재확인 — 치환
//   대상 없음. 공급자명(신한은행/신한투자증권)·상품명은 과제 지시 5번대로 그대로 둔다(상품 카탈로그).
import './SolProductPension.css'
import { useEffect, useRef, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

type GroupKey = 'irp' | 'dc'

/** 점프 칩 + 아래 섹션 data-group 이 공유하는 2개 카테고리 — SolProductDeposit 의 GROUPS 와 같은 원칙 */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'irp', label: '개인형 IRP' },
  { key: 'dc', label: 'DC' },
]

/* ───────────────────────── 개인형 IRP 2 ('신한은행'1 + '신한투자증권'1 서브헤딩) ───────────────────────── */
const IRP_CTA: SolProductCta = {
  title: '퇴직연금 개인형 IRP 알아보기',
  rows: [{ label: '장·단점과 운영방식 알아보기' }],
}

const IRP_BANK_ITEMS: SolProductItem[] = [
  { icon: 'bank', name: '퇴직연금 개인형 IRP', subtitle: '세액공제로 절세와 노후 준비를 한번에' }, // 회색 은행/기관 건물 픽토그램
]

const IRP_SECURITIES_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '퇴직연금 개인형 IRP', subtitle: '세액공제 받으며 퇴직연금 운용하기' }, // 빨강/파랑 캔들스틱 차트
]

/* ───────────────────────── DC 1 (서브헤딩 없음, CTA 없음) ───────────────────────── */
const DC_ITEMS: SolProductItem[] = [
  { icon: 'bank', name: '퇴직연금 DC', subtitle: '회사가 넣어주고, 내가 굴리는 퇴직연금' }, // 회색 기관/건물 픽토그램(IRP 신한은행 항목과 같은 모양 계열)
]

export default function SolProductPension() {
  // SolProductDeposit 과 같은 관례(ref + data-group 속성 + 이펙트/핸들러 안에서 querySelector) — 렌더 중
  // 클로저를 새로 만들지 않는다.
  const rootRef = useRef<HTMLDivElement | null>(null)
  const chipStickyRef = useRef<HTMLDivElement | null>(null)

  const [activeGroup, setActiveGroup] = useState<GroupKey>('irp')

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

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label }))

  return (
    <div className="sol-screen sol-product-page sol-product-pension" ref={rootRef}>
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-pension__header">
        <h1 className="sol-product-pension__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-pension__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-pension__subtabs-sticky">
        <SolProductSubTabs active="pension" />
      </div>

      <div className="sol-product-pension__body">
        {/* ───────── 탭 맨 위 단일 배너(캐러셀 아님, 비내비게이션) ───────── */}
        <div className="sol-product-pension__banner">
          <span className="sol-product-pension__banner-visual" aria-hidden="true">
            <BookBulbIllust />
          </span>
          <span className="sol-product-pension__banner-text">
            <span>똑똑하게 알아보고 노후를 준비해보세요</span>
            <span>지식을 더하면 든든한 퇴직연금</span>
          </span>
        </div>

        {/* ───────── 개인형 IRP / DC 점프 칩 (공용, 서브탭 바로 밑 sticky — 2개 전부 동작, disabled 없음) ───────── */}
        <div className="sol-product-pension__chips-sticky" ref={chipStickyRef}>
          <SolProductChipRow chips={chips} active={activeGroup} onSelect={(key) => scrollToGroup(key as GroupKey)} />
        </div>

        <div className="sol-product-pension__groups">
          {/* ───────── 개인형 IRP 2 ───────── */}
          <div className="sol-product-pension__group" data-group="irp">
            <SolProductSection title="개인형 IRP" count={2} cta={IRP_CTA} items={[]} />
            <div className="sol-product-pension__subgroups">
              <SolProductSection title="신한은행" items={IRP_BANK_ITEMS} />
              <SolProductSection title="신한투자증권" items={IRP_SECURITIES_ITEMS} />
            </div>
          </div>

          {/* ───────── 인터스티셜 배너(섹션 사이, 카운트 없음, 비내비게이션) ───────── */}
          <div className="sol-product-pension__interstitial">
            <span className="sol-product-pension__interstitial-visual" aria-hidden="true">
              <BasketCoinIllust />
            </span>
            <span className="sol-product-pension__interstitial-text">
              <span className="sol-product-pension__interstitial-line">IRP·DC 계좌로 매수 가능한 모든 상품</span>
              <span className="sol-product-pension__interstitial-link">
                퇴직연금 운용상품몰
                <Chevron />
              </span>
            </span>
          </div>

          {/* ───────── DC 1 ───────── */}
          <div className="sol-product-pension__group" data-group="dc">
            <SolProductSection title="DC" count={1} items={DC_ITEMS} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358,
   SolFinanceBank.tsx:206 과 동일, CartIcon/SparkleIcon/SearchMenuIcon 도형은 SolProductDiscover/Deposit/Savings/
   Forex/Loan 과 같은 "모든상품" 타이틀 바 중복 구현) ───────────────────────── */

/** 방향별 회전 쉐브론 — 다른 상품 화면들의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' }) {
  const rotate = direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg
      className="sol-product-pension__chevron"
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

/** 탭 맨 위 단일 배너 일러스트(펼쳐진 책 + 떠오르는 노란 전구) — JSON "open book with a glowing yellow
 *  lightbulb rising from its pages" 설명 기반 단순 플랫 SVG. 공유 18종 카테고리 아이콘과 별개(화면 전용
 *  배너 장식이라 그 팩토리에 추가하지 않음, 다른 화면들의 캐러셀 전용 일러스트와 같은 원칙) */
function BookBulbIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M6 46 Q19 41 29 46 L29 51 Q19 46 6 51 Z" fill="#dfe3ec" />
      <path d="M29 46 Q39 41 52 46 L52 51 Q39 46 29 51 Z" fill="#c7ccd9" />
      <path d="M6 46 L6 20 Q19 16 29 20 L29 46" fill="none" stroke="#dfe3ec" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M52 46 L52 20 Q39 16 29 20 L29 46" fill="none" stroke="#c7ccd9" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="29" cy="18" r="9.5" fill="#f5c94a" />
      <rect x="25.6" y="25.4" width="6.8" height="3.4" rx="1.4" fill="#d9a62a" />
      <path d="M22 7 L19.4 4.6 M36 7 L38.6 4.6 M29 4.5 V1" stroke="#f5c94a" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** 인터스티셜 배너 일러스트(파란 장바구니 + 금동전/타원) — JSON "3D blue shopping basket containing gold
 *  coin/egg shapes" 설명 기반 단순 플랫 SVG */
function BasketCoinIllust() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M12 28 H52 L47 54 Q46.3 57 43 57 H21 Q17.7 57 17 54 Z" fill="#2f6ff0" />
      <path d="M12 28 H52 L50 36 H14 Z" fill="#1f4fa8" />
      <path d="M20 28 Q20 14 32 14 Q44 14 44 28" fill="none" stroke="#1f4fa8" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="26.5" cy="43" rx="6" ry="7.5" fill="#f5c94a" />
      <ellipse cx="38" cy="46" rx="7" ry="8.6" fill="#f2b84c" />
      <ellipse cx="38" cy="46" rx="3.6" ry="4.6" fill="none" stroke="#d9a62a" strokeWidth="1.3" />
    </svg>
  )
}
