// SolProductInvest — 모든상품 메가메뉴 > 투자 탭 루트 ('/product/invest', 하단 탭바 있음).
//   데이터 소스: megamenu_data/invest.json (영상 ~170.3-186.5초, 전수 추출 완료본 — post-input seek +
//   0.1~0.2s 밀도 fps 추출로 교차검증됨, status: performed_exhaustive) — 이 파일은 그 JSON을 "읽어서"
//   화면만 만든다(재추출 없음). 총 25개 실 항목(펀드3+신탁4+ISA4+연금저축2+골드실버4+채권3+RP/발행어음4+
//   ELS/DLS1) + CTA성 강조 카드 8개(섹션 헤더 숫자에서 제외, 패턴#1 — 5개 섹션에 있고 채권/RP·발행어음/
//   ELS·DLS 3개 섹션은 CTA 없음, JSON 의 leadCard:null 그대로) + 탭 전용 3슬라이드 프로모 캐러셀 1개.
//
//   구조(위→아래, JSON topOfTabLayout 순서 그대로):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(과제 지시: SolFinanceBank/Card 가 "금융" 제목을 각자 중복 구현한 것과 같은 패턴, 9탭 build
//        에이전트 전원이 동일하게 중복 구현). 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0.
//     3. 8개 투자 카테고리 아이콘 그리드(JSON filterChipIconGrid: 5열 2행, 2행은 3개뿐이라 끝 2칸 자연히
//        빈칸 — grid-template-columns:repeat(5,1fr) 에 8개만 채우면 그대로 재현됨) — 아래 8개 섹션과 1:1
//        대응하는 인페이지 바로가기(점프), SolProductDeposit 의 4개 타일과 같은 역할/구현 원칙, sticky 아님.
//     4. 3슬라이드 자동전환 프로모 캐러셀(JSON promoBannerCarousel.slides 그대로: 적립식 투자 마라톤 /
//        SOL메이트 자산관리 라운지 / 국내외 시장 동향·주요뉴스) — '<' '>' 화살표 + 'N/3' 인덱스 + 재생/일시정지
//        버튼 전부 실제 동작(3슬라이드 모두 영상에서 확인된 전체 분기라 패턴#3 기준 완전 동작 처리,
//        SolProductSavings 의 2슬라이드 캐러셀과 동일 기법). 배너 자체는 비내비게이션(패턴#2 — 탭해도 특정
//        상품 상세로 가지 않음, 캐러셀 자체 컨트롤만 동작).
//     5. 같은 8개 카테고리의 필 모양 칩 로우(SolProductChipRow, 공용) — sticky(서브탭 바로 밑), 스크롤-스파이로
//        현재 보이는 섹션의 칩이 active 로 바뀐다(JSON: "a single continuous vertical scroll ... the small
//        pill-style chip strip above the list auto-highlights whichever section is currently in view" — 8개
//        분기 전부 영상에서 스크롤/탭 모두 확인됐으므로 전부 활성 칩, disabled 없음, 패턴#3·이 탭 전용 지시
//        그대로). SolProductDeposit 과 동일 원칙(필터로 리스트를 바꾸는 게 아니라 "점프 + 스크롤-스파이" —
//        대출 탭처럼 칩마다 다른 리스트를 보여주는 게 아니라 전부 한 화면에 이어붙여 스크롤).
//     6. 8개 섹션(SolProductSection, 공용), JSON 순서 그대로 펀드→신탁→ISA→연금저축→골드실버→채권→
//        RP/발행어음→ELS/DLS:
//        - 펀드 3 / 신탁 4: CTA 있음(각 1개 카드), 서브헤딩 없음(JSON providerSubheaders: "none") — 단일 호출.
//        - ISA 4 / 연금저축 2 / 골드실버 4: CTA 있음 + '신한은행'/'신한투자증권' 서브헤딩 — SolProductSection
//          에 서브그룹 슬롯이 없어(계약 그대로) SolProductDeposit/Loan 이 이미 쓴 기법대로 섹션을 여러 번
//          호출해 서브헤딩을 각 호출의 title 로 표현(첫 호출=헤더+CTA, items 비움 → 이어서 신한은행/
//          신한투자증권 호출).
//        - 채권 3 / RP·발행어음 4 / ELS·DLS 1: CTA 없음(JSON leadCard:null), 그러나 '신한투자증권' 서브헤딩은
//          단일 그룹이어도 실제로 화면에 표시됨(JSON providerSubheaders 가 "none"이 아니라 "신한투자증권
//          only"로 명시) — SolProductDeposit 의 "증권계�좌(기타) 1" 이 서브헤딩 1개뿐이어도 원본 구조 그대로
//          같은 기법을 적용한 것과 같은 원칙(일관성, 지어내지 않음 — JSON 이 실측한 그대로).
//   CTA 카드가 내부에 여러 행(이름+부제)을 가진 경우(펀드 2행, 골드실버 3행) SolProductSection.tsx 자체 머리
//   주석이 이미 정한 규칙대로 title=첫 행의 이름, rows=나머지 전부(첫 행의 부제 → 다음 행의 이름 → 그 부제 …
//   순서로 평문 나열, SolProductLoan 의 HOUSING_CTA/BIZ_CTA 가 "카드 여러 장 병합" 때 쓴 것과 동일 기법)로
//   병합했다(지어낸 문구 없음 — JSON 의 leadCard.rows 텍스트만 순서대로 옮김).
//   아이콘: items[].icon 은 SolProductSection 내부에 이미 구현된 18개 카테고리 키 중 하나를 참조(새 아이콘
//   추가 없음, 이 화면은 import 해서 쓰기만 한다). 투자 상품 전용 category(펀드/신탁 등 개별상품)에 정확히
//   맞는 키가 없어(목록에 '증권/펀드' 세부구분 없음, 'fund'=펀드·신탁 묶음, 'invest'=주식형/거래형 투자 상품
//   전반) 각 항목의 가장 가까운 카테고리로 매핑(사유는 각 배열 옆 줄 주석) — 249개 고유 비트맵 대신 재사용
//   아이콘을 쓰는 과제 지시#4 그대로. 뱃지: JSON 이 "badgesObserved: None"으로 명시해 어떤 item 에도 badge를
//   넣지 않았다(추측 생성 없음).
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목 전부 onClick 없음(화살표는 장식용, 다른
//   화면들의 "조용히 무시" 관례와 동일). 상단 아이콘 그리드·sticky 칩의 onSelect/onClick 은 "그 섹션으로
//   스크롤"일 뿐 다른 화면으로의 네비게이션이 아니다(SolProductDeposit 과 동일 원칙).
//
//   스펙과 다르게 간 점(의도적 생략/단순화, 아래 보고에도 요약):
//     - 프로모 캐러셀 시각(JSON visual 텍스트: "흰 북극곰이 빨간 말을 탄 일러스트", "주황 계란이 놓인 파란
//       안락의자", "파란 NEWS 신문+돋보기")은 249개 아이콘과 같은 "단순 플랫 SVG 재현" 수준으로 단순화했다
//       (글자잉크/간단 도형 조합일 뿐, 곰·말을 문자 그대로 그리지 않음) — SolProductSavings 의 캐러셀
//       일러스트(동전+퍼센트, 지폐+하트)가 이미 같은 수준으로 단순화한 선례와 동일 원칙.
//     - 상단 8개 아이콘 그리드는 과제/JSON 모두 "장식용 그리드"인지 "점프 버튼"인지 명시하지 않았으나,
//       SolProductDeposit 의 분석한 4개 타일(동일한 "섹션별 아이콘+라벨 그리드, 그 아래 섹션과 1:1 대응")이
//       전부 점프 버튼이었던 선례를 따라 동일하게 클릭 시 해당 섹션으로 스크롤하는 점프 버튼으로 구현했다
//       (아래쪽 sticky 칩 로우와 완전히 같은 8개 타깃을 가리키는 중복 네비게이션 — 지어낸 기능 아님, 이미
//       확인된 "그 섹션으로 이동"이라는 유일하게 합리적인 동작을 두 군데에 제공하는 것뿐).
//   "지어내지 않은 것": 25개 항목 전부 invest.json 에 실측 근거가 있는 이름/부제만 사용했고(추측 생성 없음,
//   rate/배지 등 JSON 에 없는 필드는 추가하지 않음), 상세 페이지·칩별 고유 상세 화면은 만들지 않았으며
//   (패턴#2), JSON 자체가 "실제 개인 귀속 데이터 없음, 전부 상품 카탈로그/마케팅 문구"로 재확인했다(상품명·
//   운용사명만 — 프로젝트 프라이버시 규칙상 치환 대상 아님).
import './SolProductInvest.css'
import { useEffect, useRef, useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

type GroupKey = 'fund' | 'trust' | 'isa' | 'pension' | 'gold' | 'bond' | 'rp' | 'els'

interface GroupDef {
  key: GroupKey
  label: string
}

/** 상단 8개 아이콘 그리드 + sticky 칩 로우가 공유하는 카테고리 목록(JSON filterChipIconGrid 순서 그대로) —
 *  아래 8개 섹션과 1:1 대응(점프 타깃이자 스크롤-스파이 대상). 'RP / 발행어음' 라벨은 JSON headerTextVerbatim
 *  그대로(과제 지시문의 'RP발행어음' 축약 표기 대신 영상 실측 문구 사용). */
const GROUPS: readonly GroupDef[] = [
  { key: 'fund', label: '펀드' },
  { key: 'trust', label: '신탁' },
  { key: 'isa', label: 'ISA' },
  { key: 'pension', label: '연금저축' },
  { key: 'gold', label: '골드실버' },
  { key: 'bond', label: '채권' },
  { key: 'rp', label: 'RP / 발행어음' },
  { key: 'els', label: 'ELS/DLS' },
]

/* ───────────────────────── 탭 전용 프로모 캐러셀 (JSON promoBannerCarousel.slides 그대로, 3슬라이드) ───────────────────────── */
interface InvestPromoSlide {
  headline: string
  body: string
  visual: 'marathon' | 'lounge' | 'news'
}

const PROMO_SLIDES: readonly InvestPromoSlide[] = [
  {
    headline: '적립식 투자 마라톤',
    body: '성공적인 투자는 시장을 예측하는 것이 아니라 시장에 머무는 시간에서 만들어집니다.',
    visual: 'marathon',
  },
  {
    headline: '신한은행 고객님을 위한 특별한 자산관리를 만나보세요',
    body: 'SOL메이트 자산관리 라운지',
    visual: 'lounge',
  },
  {
    headline: '투자에 꼭 필요한 정보만 엄선해 전해드립니다',
    body: '국내외 시장 동향 및 주요뉴스',
    visual: 'news',
  },
]

/* ───────────────────────── 펀드 3 (CTA 2행 병합, 서브헤딩 없음) ───────────────────────── */
const FUND_CTA: SolProductCta = {
  title: '내게 맞는 펀드 찾기',
  rows: [{ label: '전문가 추천과 관심사 검색으로 빠르게' }, { label: '적립식 투자 마라톤' }, { label: '적립식 투자로 똑똑하게 불려요' }],
}

const FUND_ITEMS: SolProductItem[] = [
  { icon: 'fund', name: '수익률 상위', subtitle: '최근 3개월 수익률 높은 펀드' },
  { icon: 'fund', name: '판매량 상위', subtitle: '최근 3개월간 많이 팔린 펀드' },
  { icon: 'fund', name: '전문가 추천 이달의 펀드', subtitle: '매월 전문가가 선정한 펀드' },
]

/* ───────────────────────── 신탁 4 (CTA 1행, 서브헤딩 없음) ───────────────────────── */
const TRUST_CTA: SolProductCta = {
  title: '유언대용신탁',
  rows: [{ label: '내 자산관리부터 맞춤형 상속까지' }],
}

const TRUST_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: 'ETF', subtitle: '증권거래소에 상장되어 주식처럼 쉽게 매매하는 상품' }, // 주식처럼 거래 — 'invest'
  { icon: 'invest', name: 'ELT', subtitle: '기대수익도, 위험도 높은 고난도 투자' },
  { icon: 'invest', name: 'ELB', subtitle: '주가지수에 따른 수익, 원금은 그대로!' }, // 주가지수 연계
  { icon: 'percent', name: '채권형신탁', subtitle: '꼬박꼬박 받는 이자, 든든한 채권' }, // '이자' 명시 — 금리 강조
]

/* ───────────────────────── ISA 4 ('신한은행'2 + '신한투자증권'2 서브헤딩) ───────────────────────── */
const ISA_CTA: SolProductCta = {
  title: 'ISA알아보기',
  rows: [{ label: '개인종합자산관리 계좌 활용방법' }],
}

const ISA_SHINHAN_BANK_ITEMS: SolProductItem[] = [
  { icon: 'bank', name: '일임형ISA', subtitle: '전문가가 알아서 굴려주는 똑똑한 투자' },
  { icon: 'fund', name: '신탁형ISA', subtitle: '내 맘대로 골라담는 나만의 투자바구니' }, // '신탁형' 명시 — 'fund'
]

const ISA_SECURITIES_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '중개형ISA', subtitle: '세금 혜택 받으며 목돈 만들기' },
  { icon: 'invest', name: '중개형ISA+CMA', subtitle: '절세형 투자 계좌 ISA와 투자 계좌 CMA를 동시에' },
]

/* ───────────────────────── 연금저축 2 ('신한은행'1 + '신한투자증권'1 서브헤딩) ───────────────────────── */
const PENSION_CTA: SolProductCta = {
  title: '연금저축 알아보기',
  rows: [{ label: '최대 99만원 돌려받는 법' }],
}

const PENSION_BANK_ITEMS: SolProductItem[] = [{ icon: 'pension', name: '연금저축펀드', subtitle: '세금은줄이고, 노후는 키우는 투자' }]

const PENSION_SECURITIES_ITEMS: SolProductItem[] = [{ icon: 'pension', name: '연금저축', subtitle: '세액공제 받으며 노후자금 준비하기' }]

/* ───────────────────────── 골드실버 4 (CTA 3행 병합, '신한은행'3 + '신한투자증권'1 서브헤딩) ───────────────────────── */
const GOLD_CTA: SolProductCta = {
  title: '금 투자 알아보기',
  rows: [
    { label: '내게 유리한 투자방법은?' },
    { label: '포인트로 골드바 구매하기' },
    { label: '골드바를 선물할 수도 있어요' },
    { label: '국제 금가격 전망' },
    { label: '월별 금 시장 현황 보기' },
  ],
}

const GOLD_BANK_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '골드', subtitle: '0.01g부터 투자하는 금통장! 은행권 1위 골드뱅킹' }, // 금 투자 상품 — 'invest'
  { icon: 'invest', name: '실버', subtitle: '실물없이 소수점으로 투자하는 은행권 최초 은통장' },
  { icon: 'invest', name: '골드바', subtitle: '런던금시장협회 인증, 국내은행 최초 은행브랜드 골드바' },
]

const GOLD_SECURITIES_ITEMS: SolProductItem[] = [{ icon: 'invest', name: 'KRX 금', subtitle: '실물 인도 없이 금 거래하기' }]

/* ───────────────────────── 채권 3 (CTA 없음, '신한투자증권' 단일 서브헤딩 — JSON 실측 그대로) ───────────────────────── */
const BOND_ITEMS: SolProductItem[] = [
  { icon: 'percent', name: '장외채권', subtitle: '일정 기간동안 자금을 빌려주고 이자받기' }, // '이자받기' — 금리 강조
  { icon: 'invest', name: '단기사채', subtitle: '만기가 1년 미만인 채권에 투자하기' },
  { icon: 'forex', name: '해외채권', subtitle: '외화로 표시된 채권에 투자해 이자받기' }, // '외화' 명시 — forex
]

/* ───────────────────────── RP / 발행어음 4 (CTA 없음, '신한투자증권' 단일 서브헤딩) ───────────────────────── */
const RP_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '발행어음', subtitle: '단기자금을 효율적으로 관리하기' },
  { icon: 'invest', name: 'CMA RP', subtitle: 'CMA 예수금을 RP로 운용하기' },
  { icon: 'percent', name: '원화 RP', subtitle: '약속한 수익률을 보장하는 단기원화상품' }, // '약속한 수익률' — 금리 강조
  { icon: 'forex', name: '달러 RP', subtitle: '약속한 수익률을 보장하는 단기달러상품' }, // '달러' 명시 — forex
]

/* ───────────────────────── ELS/DLS 1 (CTA 없음, '신한투자증권' 단일 서브헤딩) ───────────────────────── */
const ELS_ITEMS: SolProductItem[] = [{ icon: 'invest', name: 'ELS/DLS', subtitle: '기초자산 가격변화에 따라 손익 받기' }]

export default function SolProductInvest() {
  // 여러 섹션 중 어디로 스크롤할지는 SolProductSubTabs.tsx·SolProductDeposit 과 같은 관례(data-* 속성 +
  // 이펙트/핸들러 안에서 querySelector)로 찾는다(렌더 중 ref 콜백을 새로 만드는 방식은 react-hooks 규칙 위반).
  const rootRef = useRef<HTMLDivElement | null>(null)
  const chipStickyRef = useRef<HTMLDivElement | null>(null)

  const [activeGroup, setActiveGroup] = useState<GroupKey>('fund')
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)

  const scrollToGroup = (key: GroupKey) => {
    // 클릭 즉시 active 를 반영(스크롤-스파이 임계값에 몇 px 못 미쳐 한 박자 늦게 바뀌는 것을 방지) —
    // 이후 사용자가 수동으로 스크롤하면 아래 이펙트가 다시 정확한 값으로 갱신한다.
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

  // 배너 자동전환(4초, SolProductSavings 와 동일 간격) — 3슬라이드 모두 영상에서 확인된 전체 분기(패턴#3),
  // 일시정지 버튼으로 멈출 수 있음.
  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setSlide((s) => (s + 1) % PROMO_SLIDES.length), 4000)
    return () => clearInterval(id)
  }, [paused])

  const goPrev = () => setSlide((s) => (s - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)
  const goNext = () => setSlide((s) => (s + 1) % PROMO_SLIDES.length)

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label }))

  return (
    <div className="sol-screen sol-product-page sol-product-invest" ref={rootRef}>
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-invest__header">
        <h1 className="sol-product-invest__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-invest__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-invest__subtabs-sticky">
        <SolProductSubTabs active="invest" />
      </div>

      <div className="sol-product-invest__body">
        {/* ───────── 8개 카테고리 아이콘 그리드 (점프, sticky 아님 — 5열 2행, 2행은 3개뿐이라 끝 2칸 자연히 빈칸) ───────── */}
        <div className="sol-product-invest__tiles" role="group" aria-label="투자 카테고리 바로가기">
          {GROUPS.map((g) => (
            <button key={g.key} type="button" className="sol-product-invest__tile" onClick={() => scrollToGroup(g.key)}>
              <span className="sol-product-invest__tile-icon">
                <TileIcon kind={g.key} />
              </span>
              <span className="sol-product-invest__tile-label">{g.label}</span>
            </button>
          ))}
        </div>

        {/* ───────── 프로모 배너 캐러셀 (3슬라이드, 자동전환 — 비내비게이션, 컨트롤만 동작) ───────── */}
        <div className="sol-product-invest__carousel" role="group" aria-label="투자 탭 프로모션">
          <div
            className="sol-product-invest__carousel-track"
            style={{ transform: `translateX(-${slide * (100 / PROMO_SLIDES.length)}%)` }}
          >
            {PROMO_SLIDES.map((s, i) => (
              <div className="sol-product-invest__slide" key={s.headline} aria-hidden={i !== slide}>
                <span className="sol-product-invest__slide-visual" aria-hidden="true">
                  <SlideIllust kind={s.visual} />
                </span>
                <div className="sol-product-invest__slide-text">
                  <span className="sol-product-invest__slide-headline">{s.headline}</span>
                  <span className="sol-product-invest__slide-body">{s.body}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="sol-product-invest__carousel-controls">
            <button type="button" className="sol-product-invest__carousel-btn" aria-label="이전 슬라이드" onClick={goPrev}>
              <Chevron direction="left" />
            </button>
            <span className="sol-product-invest__carousel-index" aria-live="polite">
              {slide + 1}/{PROMO_SLIDES.length}
            </span>
            <button type="button" className="sol-product-invest__carousel-btn" aria-label="다음 슬라이드" onClick={goNext}>
              <Chevron direction="right" />
            </button>
            <button
              type="button"
              className="sol-product-invest__carousel-btn sol-product-invest__carousel-pause"
              aria-label={paused ? '자동재생 켜기' : '자동재생 끄기'}
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>

        {/* ───────── 같은 8개 카테고리 — sticky 필 칩 로우(스크롤-스파이, 전부 활성) ───────── */}
        <div className="sol-product-invest__chips-sticky" ref={chipStickyRef}>
          <SolProductChipRow chips={chips} active={activeGroup} onSelect={(key) => scrollToGroup(key as GroupKey)} />
        </div>

        <div className="sol-product-invest__groups">
          {/* ───────── 펀드 3 ───────── */}
          <div className="sol-product-invest__group" data-group="fund">
            <SolProductSection title="펀드" count={3} cta={FUND_CTA} items={FUND_ITEMS} />
          </div>

          {/* ───────── 신탁 4 ───────── */}
          <div className="sol-product-invest__group" data-group="trust">
            <SolProductSection title="신탁" count={4} cta={TRUST_CTA} items={TRUST_ITEMS} />
          </div>

          {/* ───────── ISA 4 — '신한은행'/'신한투자증권' 서브헤딩(SolProductSection 다회 호출) ───────── */}
          <div className="sol-product-invest__group" data-group="isa">
            <SolProductSection title="ISA" count={4} cta={ISA_CTA} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한은행" items={ISA_SHINHAN_BANK_ITEMS} />
              <SolProductSection title="신한투자증권" items={ISA_SECURITIES_ITEMS} />
            </div>
          </div>

          {/* ───────── 연금저축 2 — '신한은행'/'신한투자증권' 서브헤딩 ───────── */}
          <div className="sol-product-invest__group" data-group="pension">
            <SolProductSection title="연금저축" count={2} cta={PENSION_CTA} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한은행" items={PENSION_BANK_ITEMS} />
              <SolProductSection title="신한투자증권" items={PENSION_SECURITIES_ITEMS} />
            </div>
          </div>

          {/* ───────── 골드실버 4 — '신한은행'/'신한투자증권' 서브헤딩 ───────── */}
          <div className="sol-product-invest__group" data-group="gold">
            <SolProductSection title="골드실버" count={4} cta={GOLD_CTA} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한은행" items={GOLD_BANK_ITEMS} />
              <SolProductSection title="신한투자증권" items={GOLD_SECURITIES_ITEMS} />
            </div>
          </div>

          {/* ───────── 채권 3 — CTA 없음, '신한투자증권' 단일 서브헤딩(원본 그대로, 일관성 — Deposit '증권계좌(기타)'와 동일 원칙) ───────── */}
          <div className="sol-product-invest__group" data-group="bond">
            <SolProductSection title="채권" count={3} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한투자증권" items={BOND_ITEMS} />
            </div>
          </div>

          {/* ───────── RP / 발행어음 4 — CTA 없음, '신한투자증권' 단일 서브헤딩 ───────── */}
          <div className="sol-product-invest__group" data-group="rp">
            <SolProductSection title="RP / 발행어음" count={4} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한투자증권" items={RP_ITEMS} />
            </div>
          </div>

          {/* ───────── ELS/DLS 1 — CTA 없음, '신한투자증권' 단일 서브헤딩 ───────── */}
          <div className="sol-product-invest__group" data-group="els">
            <SolProductSection title="ELS/DLS" count={1} items={[]} />
            <div className="sol-product-invest__subgroups">
              <SolProductSection title="신한투자증권" items={ELS_ITEMS} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206,
   CartIcon/SparkleIcon/SearchMenuIcon/Pause/Play 도형은 SolProductDeposit/Savings/Loan 과 같은 "모든상품" 타이틀 바·
   캐러셀 컨트롤 중복 구현) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolProductSavings 의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate, left 포함) */
function Chevron({ direction = 'right' }: { direction?: 'left' | 'right' | 'up' | 'down' }) {
  const rotate =
    direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : direction === 'left' ? 'rotate(180deg)' : undefined
  return (
    <svg
      className="sol-product-invest__chevron"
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

/** 일시정지 — 캐러셀 재생/정지 토글(눌리지 않은 기본 상태: 재생 중이므로 pause 글리프 표시, SolProductSavings 와 동일 도형) */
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

/** 상단 8개 바로가기 타일 아이콘 — JSON filterChipIconGrid 의 색감/형태 설명 기반 단순 플랫 SVG(SolProductDeposit
 *  의 TileIcon과 같은 원칙: 원형 배경 + 단순 글리프). 공유 18종 카테고리 아이콘과 별개(이 화면 전용 그룹 네비게이션
 *  타일이라 그 팩토리에 추가하지 않음, SolProductLoan 의 ScaleIcon 과 같은 원칙). */
function TileIcon({ kind }: { kind: GroupKey }) {
  switch (kind) {
    case 'fund': // "red/blue candlestick bar-chart glyph"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <rect x="9" y="17" width="3" height="7" fill="#e2453c" />
          <rect x="14.5" y="12" width="3" height="12" fill="#4f7bfc" />
          <rect x="20" y="15" width="3" height="9" fill="#e2453c" />
        </svg>
      )
    case 'trust': // "brown clipboard/ledger glyph"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#6b4a2f" />
          <rect x="10.5" y="8" width="11" height="17" rx="1.6" fill="#f3e4d2" />
          <rect x="13" y="6.4" width="6" height="3" rx="1" fill="#8a6141" />
          <rect x="12.6" y="13" width="6.8" height="1.6" rx="0.6" fill="#8a6141" />
          <rect x="12.6" y="16.6" width="6.8" height="1.6" rx="0.6" fill="#8a6141" />
          <rect x="12.6" y="20.2" width="4.6" height="1.6" rx="0.6" fill="#8a6141" />
        </svg>
      )
    case 'isa': // "orange ISA tag/ticket glyph"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <path d="M8 13.5a2 2 0 0 1 2-2h10.6l4 4.6-4 4.6H10a2 2 0 0 1-2-2z" fill="#f2a53f" />
          <circle cx="11.2" cy="16" r="1.3" fill="#1b2437" />
          <text x="16.8" y="18.3" textAnchor="middle" fontSize="6.4" fontWeight="800" fill="#1b2437">
            ISA
          </text>
        </svg>
      )
    case 'pension': // "grey round-headed person silhouette (pension figure)"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <circle cx="16" cy="12.4" r="4.2" fill="#aab2c4" />
          <path d="M8 25 Q8 17.8 16 17.8 Q24 17.8 24 25Z" fill="#8a93a8" />
        </svg>
      )
    case 'gold': // "stacked gold bars"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <rect x="8.5" y="18" width="15" height="5.4" rx="1" fill="#e0ab3c" />
          <rect x="9.6" y="13.2" width="12.8" height="5.4" rx="1" fill="#f2c05a" />
          <rect x="10.8" y="8.4" width="10.4" height="5.4" rx="1" fill="#f7d989" />
        </svg>
      )
    case 'bond': // "blue device/monitor glyph with a waveform"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <rect x="9" y="10" width="14" height="10.4" rx="1.6" fill="#2f6ff0" />
          <path d="M11 17.4 L13.6 14.4 L16 16.6 L19.4 12.6 L21 14.4" fill="none" stroke="#bfd3ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="13" y="21.6" width="6" height="1.6" rx="0.6" fill="#4f7bfc" />
        </svg>
      )
    case 'rp': // "teal bidirectional exchange arrows" (SolProductDeposit 의 입출금 교환화살표와 같은 모티프, 틸 색)
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#135653" />
          <path d="M10 13.5h9.5l-2.6-2.6" fill="none" stroke="#5fd9c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 18.5h-9.5l2.6 2.6" fill="none" stroke="#5fd9c7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'els': // "red rising line-chart glyph"
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#1b2437" />
          <path d="M9 20.5 L13.2 14.8 L17 18 L23 9.6" fill="none" stroke="#e2453c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.4 9.6 H23 V14.2" fill="none" stroke="#e2453c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

/** 프로모 캐러셀 3슬라이드 장식 — JSON promoBannerCarousel.slides[].visual 설명을 249개 카테고리 아이콘과 같은
 *  "단순 플랫 SVG" 수준으로 재현(곰·말 등 일러스트를 문자 그대로 그리지 않음, SolProductSavings 의 캐러셀
 *  일러스트와 동일 단순화 원칙). 공유 18종 카테고리 아이콘과 별개(화면 전용 배너 장식이라 그 팩토리에 추가하지 않음). */
function SlideIllust({ kind }: { kind: 'marathon' | 'lounge' | 'news' }) {
  switch (kind) {
    case 'marathon': // "white polar bear riding a red horse" + 네이비 '적립식 투자 마라톤/적투마' 로고 배너
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#12182b" />
          <circle cx="32" cy="32" r="17" fill="#1a2140" />
          <text x="32" y="29.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#eef2f8">
            적투마
          </text>
          <text x="32" y="40" textAnchor="middle" fontSize="5.6" fontWeight="600" fill="#8b93a8">
            적립식 투자 마라톤
          </text>
        </svg>
      )
    case 'lounge': // "blue armchair with an orange egg (stylized W mark on it)"
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="12" y="30" width="30" height="20" rx="4" fill="#2f6ff0" />
          <rect x="12" y="22" width="30" height="12" rx="5" fill="#4f84ff" />
          <rect x="8" y="30" width="6" height="18" rx="3" fill="#2457c7" />
          <rect x="40" y="30" width="6" height="18" rx="3" fill="#2457c7" />
          <circle cx="47" cy="38" r="9" fill="#f2a53f" />
          <text x="47" y="41.4" textAnchor="middle" fontSize="8.4" fontWeight="800" fill="#1b2437">
            W
          </text>
        </svg>
      )
    case 'news': // "blue NEWS newspaper graphic with a magnifying glass over a small bar chart"
      return (
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <rect x="7" y="12" width="38" height="30" rx="2" fill="#2f6ff0" />
          <text x="12" y="24" fontSize="8" fontWeight="800" fill="#ffffff">
            NEWS
          </text>
          <rect x="12" y="29" width="6" height="8" fill="#bfd3ff" />
          <rect x="20" y="25" width="6" height="12" fill="#bfd3ff" />
          <rect x="28" y="32" width="6" height="5" fill="#bfd3ff" />
          <circle cx="45" cy="41" r="9" fill="none" stroke="#eef2f8" strokeWidth="3" />
          <line x1="51.4" y1="47.4" x2="58" y2="54" stroke="#eef2f8" strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      )
  }
}
