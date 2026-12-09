// SolProductDiscover — 모든상품(상품 탭) 메가메뉴 > 발견 탭 루트. '/product'(기본 랜딩)와 '/product/discover'
//   둘 다 이 컴포넌트로 등록(SolProductDiscoverRoutes.ts).
//   데이터 출처: megamenu_data/discover.json (영상 72.0-79.8s, post-input seek 전수 추출, 20개 항목/6개 섹션) —
//   이미 끝난 전수 추출을 다시 하지 않고 그 JSON을 그대로 읽어 렌더한다. 이 화면을 만들 때는 그 영상 파일
//   자체가 이 빌드 세션 환경에 없어 프레임을 다시 열어보지 못했다 — 아이콘 색감 등 순수 시각 디테일은
//   JSON의 icon_description 텍스트 + 이미 완성된 SolProductSection의 18종 카테고리 아이콘(공유, 수정 금지)에
//   근거했다(아래 CATEGORY_HINT 주석). 타이틀 바(모든상품 ⌄ + 장바구니/반짝임/검색) 수치는 공유 프리미티브
//   3개 파일의 머리 주석에 이미 기록된 72.0s 실측값(SolFinanceCard 머리와 동일 높이/패딩, 아이콘 한 개 추가)을
//   그대로 재사용했다.
//
//   섹션 6개(JSON 순서 그대로):
//     1. search_box — 리스트 없음(검색 입력창 장식, 백엔드 없어 비인터랙티브). count 없음.
//     2. 특화 ZONE(3) — SolProductSection 그대로 사용.
//     3. 요즘 내 관심사는?(5, 관심사 칩 5개 — '여행'만 영상에서 탭 확인) — 칩 로우가 있어 SolProductSection의
//        고정 모양(헤더→CTA→items)으로는 표현 불가 → 카드는 직접 만들고, 칩 아래 두 하위그룹(여행 준비
//        필수템 모음/함께하면 좋은 상품)은 각각 SolProductSection(title=하위그룹명, items)으로 중첩 렌더해
//        공유 아이콘 팩토리를 그대로 활용한다(아이콘을 이 파일이 다시 그리지 않음).
//     4. 내 또래 인기상품(5, 인기 칩 4+더보기 — '입출금'만 확인) — 영상에서 아이콘 타일 없이 "파란 순위숫자 +
//        이름 + 부제"만 보임(icon_description 전원 "no icon tile") → SolProductSection 은 icon 생략 시에도
//        'bank' 기본 아이콘을 그려 이 모양을 못 내므로, 이 섹션만 순위 전용 행을 이 파일에서 직접 그린다.
//     5. 한번에 끝내는 통합 금융(4) — SolProductSection 그대로. '계좌신규서비스'의 'NEW' 리본은 아이콘
//        아트워크에 그려진 그래픽이라 명시(별도 배지 UI 아님) — 공유 아이콘셋엔 리본 변형이 없어 badge prop도
//        쓰지 않음(badge pill 로 잘못 재현하는 것보다 생략이 더 정확하다고 판단).
//     6. 상품 비교하기(3) — SolProductSection 그대로.
//   6개 섹션 모두 헤더에 숫자 카운트가 화면에 없었다(count prop 생략) · CTA 강조 카드도 이 탭엔 없었다(cta
//   prop 미사용) · badge 도 전원 null(미사용).
//
//   인터랙션: 두 칩 로우 모두 확인된 칩(여행/입출금)만 선택 가능, 나머지는 disabled(밝기 동일, 디밍 금지 —
//   SolProductChipRow 자체가 그 규칙을 구현). 리스트 행은 전부 비내비게이션(영상에 상세 페이지가 한 번도
//   안 나와 onClick 없음) — '내 또래 인기상품' 순위 행도 동일(장식용 화살표만 유지, 다른 화면들의 "조용히
//   무시" 관례).
import { useState } from 'react'
import './SolProductDiscover.css'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection, { type SolProductItem } from './SolProductSection.tsx'

/** 특화 ZONE(3) — 2순위: 'SOL LINK'는 은행·증권 통합계좌라 'bank', 정기예금은 'savings', 저축보험은 'insurance' */
const SPECIAL_ZONE: SolProductItem[] = [
  { icon: 'bank', name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은 은행·증권 통합계좌' },
  { icon: 'savings', name: '슈퍼SOL 웰컴 정기예금', subtitle: '2천만원까지, 슈퍼SOL 회원은 모두 우대' },
  { icon: 'insurance', name: '신한라이프 신한슈퍼SOL라이프스위칭저축보험(무배당)', subtitle: '내 삶의 변화에 맞춰,보장도 바꾸세요' },
]

/** '여행' 관심사 하위그룹 1 — 여행 준비 필수템 모음(3). 카테고리 키에 '여행'이 없어 서비스성 상품은 'gift', 주식은 'invest' */
const TRAVEL_PREP: SolProductItem[] = [
  { icon: 'gift', name: 'SOL트래블', subtitle: '여행 상품/서비스 한 번에 챙기기' },
  { icon: 'invest', name: '여행 테마 주식', subtitle: '여행 관련 주식 정보부터 관련 종목까지 추천' },
  { icon: 'gift', name: '해외 골프 예약하기', subtitle: '해외 골프장 검색 및 실시간 예약을 간편하게' },
]

/** '여행' 관심사 하위그룹 2 — 함께하면 좋은 상품(2) */
const TRAVEL_WITH: SolProductItem[] = [
  { icon: 'card', name: '신한카드 Air One 신한카드', subtitle: '쓸때마다 항공사 마일리지 적립되는' },
  { icon: 'insurance', name: '신한EZ손해보험 신한SOL처음해외여행보험', subtitle: '신한카드 결제시 총 보험료 10% 할인' },
]

/** '내 또래 인기상품' > '입출금' 칩의 순위 리스트(5) — 아이콘 타일 없음, 파란 순위숫자만(아래 렌더 참고) */
interface SolProductRankedItem {
  name: string
  subtitle: string
}
const PEER_POPULAR_DEPOSIT: SolProductRankedItem[] = [
  { name: '신한 주거래 우대통장(저축예금)', subtitle: '급여도 생활거래도 우대받는 주거래통장' },
  { name: '쏠편한 입출금통장', subtitle: '조건없는 수수료 면제' },
  { name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은 은행·증권 통합계좌' },
  { name: '신한 땡겨요페이 통장', subtitle: '하루만 맡겨도 두둑한 이자' },
  { name: '한달愛(애)저금통', subtitle: '하루만 맡겨도 두둑한 이자' },
]

/** 한번에 끝내는 통합 금융(4) */
const INTEGRATED_FINANCE: SolProductItem[] = [
  { icon: 'invest', name: '원클릭투자추천', subtitle: '신한금융그룹 투자전문가의 투자상품 추천' },
  { icon: 'bank', name: '계좌신규서비스', subtitle: '입출금통장, 카드, 증권계좌를 한번에 같이' },
  { icon: 'invest', name: '주식 정기투자 자문서비스', subtitle: '손쉬운 투자 추천 챌린지' },
  { icon: 'point', name: 'Eats More 포인트 재테크', subtitle: '포인트 적립, 혜택 더모아' },
]

/** 상품 비교하기(3) */
const COMPARE_PRODUCTS: SolProductItem[] = [
  { icon: 'savings', name: '예적금', subtitle: '내게 맞는 예적금 비교' },
  { icon: 'loan', name: '대출', subtitle: '내게 맞는 대출 비교' },
  { icon: 'card', name: '카드', subtitle: '내게 맞는 카드 비교' },
]

/** 요즘 내 관심사는? 칩 — '여행'만 영상에서 탭되어 콘텐츠 확인됨, 나머지 4개는 보이되 비활성(디밍 금지) */
const INTEREST_CHIPS: SolProductChip[] = [
  { key: 'travel', label: '여행' },
  { key: 'health', label: '건강', disabled: true },
  { key: 'wealth', label: '재테크', disabled: true },
  { key: 'realestate', label: '부동산', disabled: true },
  { key: 'retire', label: '은퇴', disabled: true },
]

/** 내 또래 인기상품 칩 — '입출금'만 확인됨. 영상의 5번째 '⌄'(더보기 드롭다운)는 숨은 카테고리를 여는
 *  아이콘형 토글로 보이고 그 내용은 영상에서 전혀 열리지 않아, 글자를 지어내는 대신 그 캐럿 글리프 자체를
 *  라벨로 둔 채 비활성 칩으로 둔다 */
const PEER_CHIPS: SolProductChip[] = [
  { key: 'deposit', label: '입출금' },
  { key: 'savings', label: '저축', disabled: true },
  { key: 'card', label: '카드', disabled: true },
  { key: 'loan', label: '대출', disabled: true },
  { key: 'more', label: '⌄', disabled: true },
]

export default function SolProductDiscover() {
  const [interestChip, setInterestChip] = useState('travel')
  const [peerChip, setPeerChip] = useState('deposit')

  return (
    <div className="sol-screen sol-product-page sol-product-discover">
      {/* ───────────────────────── 타이틀 바 (스크롤하면 같이 사라짐 — 공유 프리미티브 범위 밖, 9탭 build
          에이전트 전원이 자기 화면에 동일하게 중복 구현하기로 확정된 패턴) ───────────────────────── */}
      <header className="sol-product-discover__titlebar">
        <span className="sol-product-discover__title-group">
          <h1 className="sol-product-discover__title">모든상품</h1>
          <Chevron direction="down" className="sol-product-discover__chevron--title" />
        </span>
        <div className="sol-product-discover__title-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────────────────────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────────────────────── */}
      <div className="sol-product-discover__sticky">
        <SolProductSubTabs active="discover" />
      </div>

      <div className="sol-product-discover__body">
        {/* ───────────────────────── 검색창 (장식용 — 백엔드 없어 입력/검색 불가) ───────────────────────── */}
        <div className="sol-product-discover__search">
          <div className="sol-product-discover__search-head">
            <SparkleIcon />
            <span>어떤 상품을 찾으세요?</span>
          </div>
          <div className="sol-product-discover__search-box">
            <div className="sol-product-discover__search-inner">
              <span className="sol-product-discover__search-placeholder">올리브영 혜택 통장은?</span>
              <MagnifierIcon />
            </div>
          </div>
        </div>

        {/* ───────────────────────── 특화 ZONE ───────────────────────── */}
        <section className="sol-product-discover__card">
          <SolProductSection title="특화 ZONE" items={SPECIAL_ZONE} />
        </section>

        {/* ───────────────────────── 요즘 내 관심사는? ───────────────────────── */}
        <section className="sol-product-discover__card">
          <h2 className="sol-product-discover__card-title">요즘 내 관심사는?</h2>
          <div className="sol-product-discover__chips">
            <SolProductChipRow chips={INTEREST_CHIPS} active={interestChip} onSelect={setInterestChip} />
          </div>
          {interestChip === 'travel' && (
            <div className="sol-product-discover__subsection-stack">
              <SolProductSection title="여행 준비 필수템 모음" items={TRAVEL_PREP} />
              <SolProductSection title="함께하면 좋은 상품" items={TRAVEL_WITH} />
            </div>
          )}
        </section>

        {/* ───────────────────────── 내 또래 인기상품 ───────────────────────── */}
        <section className="sol-product-discover__card">
          <h2 className="sol-product-discover__card-title">내 또래 인기상품</h2>
          <div className="sol-product-discover__chips">
            <SolProductChipRow chips={PEER_CHIPS} active={peerChip} onSelect={setPeerChip} />
          </div>
          {peerChip === 'deposit' && (
            <div className="sol-product-discover__ranked">
              {PEER_POPULAR_DEPOSIT.map((item, i) => (
                <div className="sol-product-discover__ranked-row" key={`${i}-${item.name}`}>
                  <span className="sol-product-discover__rank">{i + 1}</span>
                  <span className="sol-product-discover__ranked-body">
                    <span className="sol-product-discover__ranked-name">{item.name}</span>
                    <span className="sol-product-discover__ranked-sub">{item.subtitle}</span>
                  </span>
                  <Chevron />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ───────────────────────── 한번에 끝내는 통합 금융 ───────────────────────── */}
        <section className="sol-product-discover__card">
          <SolProductSection title="한번에 끝내는 통합 금융" items={INTEGRATED_FINANCE} />
        </section>

        {/* ───────────────────────── 상품 비교하기 ───────────────────────── */}
        <section className="sol-product-discover__card">
          <SolProductSection title="상품 비교하기" items={COMPARE_PRODUCTS} />
        </section>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 로컬 재정의 관례(SolHome.tsx:358,
   SolFinanceBank.tsx:206 과 동일) ───────────────────────── */

/** 화살표(>) / 드롭다운(⌄) — SolHome.tsx:358 과 동일한 회전 트릭(기본 도형은 우측 화살표 하나뿐) */
function Chevron({ direction = 'right', className = '' }: { direction?: 'right' | 'down'; className?: string }) {
  const rotate = direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg
      className={`sol-product-discover__chevron ${className}`.trim()}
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

/** 반짝임(AI) — SolFinanceBank/Card 의 SparkleIcon 과 같은 도형(로컬 재정의 관례) */
function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
    </svg>
  )
}

/** 검색메뉴 — SolFinanceBank/Card 의 SearchMenuIcon 과 같은 도형(로컬 재정의 관례) */
function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6 H13" />
      <path d="M4 11 H8" />
      <path d="M4 16 H7" />
      <circle cx="15" cy="13" r="4.5" />
      <path d="M18.4 16.4 L21 19" />
    </svg>
  )
}

/** 장바구니 — 이 타이틀 바에만 추가되는 3번째 아이콘(쇼핑백 단순 도형, 기존 2아이콘과 같은 선 굵기/스타일) */
function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.3 8 H17.7 L16.9 19.4 A2 2 0 0 1 14.9 21.2 H9.1 A2 2 0 0 1 7.1 19.4 Z" />
      <path d="M9 8 V6.2 A3 3 0 0 1 15 6.2 V8" />
    </svg>
  )
}

/** 검색창 안 돋보기 — 타이틀 바의 SearchMenuIcon(메뉴+돋보기 복합)과 다른, 돋보기 단독 글리프 */
function MagnifierIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="10.3" cy="10.3" r="6.3" />
      <path d="M15.2 15.2 L20 20" />
    </svg>
  )
}
