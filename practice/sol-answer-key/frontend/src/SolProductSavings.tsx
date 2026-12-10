// SolProductSavings — 모든상품(상품 탭) 메가메뉴 > 저축 탭 루트 ('/product/savings', 탭바 있음). 크롬 v2 + 섹션 v2(look='list') 로 그린다.
//   영상 94.0~113.6초(저축 탭이 뜬 뒤 '카드' 서브탭을 누를 때까지). 치수·색은 공용 컴포넌트가 갖고, 이 파일은 내용·순서·탭 고유 동작만.
//
//   순서: 제목줄 → 서브탭(sticky) → 칩 로우(sticky·more, 타일이 가려지면 나타남 — 99.62초 #1765–1767) → 타일 5칸 → 캐러셀 2장 →
//   적금 15(afterBanner · CTA 박스 2줄 · '추천순 ⌄' · 6줄 접힘) → 예금 3(CTA 박스 2줄) → 지수연동예금 5(CTA 박스 1줄) → 청약 2 → 사업자 2 → 끝 띠.
//   내용: handoff megamenu_data/savings.json. 영상과 다른 곳은 영상대로 — 운동화 적금 부제는 여는 따옴표 없이
//   "20+뛰어요' 또는 '50+ 걸어요' 가입하면 우대금리"(99.62·100.87초 #1765–1767 · #1780–1781). 금리 줄의 최고 금리만 굵게(공용 '**' 문법),
//   지수연동예금의 '가입기간 …' 줄은 굵은 데가 없다(108.18~109.73초 #1934–1967).
//
//   동작(영상에서 본 것만):
//   - 스크롤에 따라 칩 활성이 바뀐다(정지 화면: 예금 107.45초 #1918 · 지수연동예금 108.18초 #1934 · 청약 110.22초 #1982 · 맨 아래
//     사업자 111.05초 #2003). 판정: 섹션 '내용 윗변'(둘째부터 separator 띠 10 아래)이 스크롤 컨테이너 윗변 + 115.5(화면 139.5) 이하인
//     마지막 섹션 — 전환 앞뒤 프레임 쌍을 맞춰 잰 허용 구간 [138.0, 140.8) 의 안쪽 값. 맨 아래에서는 사업자 머리가 그 선에 못 미쳐도
//     사업자가 켜진다 → 남은 스크롤 ≤ 46 이면 마지막 섹션(허용 구간 [26.25, 65.75)).
//   - 적금 '더보기 ⌄' 를 누르면 15줄이 다 펼쳐진다(102.56초 #1809–1812 → 103.19초 #1819–1829). 펼친 뒤 '접기 ⌃' 는 안 눌렸다 → 보이되 막음.
//   - 캐러셀: 97.57초에 1/2→2/2 자동 넘김(그 전 94.95~97.57초 1/2 정지 #1710–1721). 100.48~100.50초에 칩 로우 밑으로 가려졌고(다음
//     넘김 예정 100.54~100.57초), 112.42초 #2040 다시 보인 뒤 113.62초 #2058 '카드' 를 누를 때까지 2/2 그대로. 계속 돌았다면 112.57초,
//     가려진 동안 멈췄다 남은 시간을 이어 셌다면 다시 보이자마자 1/2 로 넘어갔어야 한다 → 가려진 동안 멈추고, 다시 보이면 처음부터
//     3000 을 센다(useCarouselAutoplay).
//   - 그 밖(칩 누르기·칩 로우 ⌄·타일·'추천순 ⌄'·CTA·행·캐러셀 화살표/멈춤)은 영상에서 안 눌렸다 → 보이되 누를 수 없음(공용 disabled 규칙).
//   그림: 일반 아이콘은 영상 크롭(SolArt 'product-savings.*'). 중립 대체(mask) = 행 아이콘 8(청년미래·다둥이·청년처음·S드림·예금 3·
//   청년 주택드림) + 프로모 그림 2(spec/product-savings.assets.json). 배지 없음.
import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react'
import './SolProductFont.css'
import './SolProductSavings.css'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel, { type SolProductCarouselSlide } from './SolProductCarousel.tsx'
import SolProductSection, { SolProductSortLabel, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'

type GroupKey = 'inst' | 'dep' | 'index' | 'sub' | 'biz'

const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'inst', label: '적금' },
  { key: 'dep', label: '예금' },
  { key: 'index', label: '지수연동예금' },
  { key: 'sub', label: '청약' },
  { key: 'biz', label: '사업자' },
]

/** 그림 슬롯용 크롭/중립 <img> (SolArt 키, 제 크기) */
function art(key: SolArtKey): ReactElement {
  return <img {...solArtImg(key)} />
}

type Row = readonly [icon: SolArtKey, name: string, subtitle: string, rate: string]

function rows(list: readonly Row[]): SolProductItem[] {
  return list.map(([icon, name, subtitle, rate]) => ({ icon: art(icon), name, subtitle, rate }))
}

/* ───────── 탭 맨 위 캐러셀 2장 — savings.json tabLevelPromoCarousel ───────── */
const SLIDES: SolProductCarouselSlide[] = [
  {
    key: 'month',
    headline: '꼬박꼬박 입금만하면\n우대금리',
    subtitle: '한 달부터 적금',
    rate: (
      <>
        12개월 기준, 연 1.80% ~ <b>3.80%</b>
      </>
    ),
    image: <img {...solArtImg('product-savings.promo-1', { origin: { x: 224, y: 237.38 } })} />,
  },
  {
    key: 'welcome',
    label: '추천',
    headline: '첫 급여이체 하고\n우대금리까지',
    subtitle: '슈퍼SOL 웰컴 정기예금',
    rate: (
      <>
        12개월 기준, 연 3.60% ~ <b>4.00%</b>
      </>
    ),
    image: <img {...solArtImg('product-savings.promo-2', { origin: { x: 224, y: 237.38 } })} />,
  },
]

/* ───────── 적금 15 — savings.json sections[0] ───────── */
const INST_ROWS: readonly Row[] = [
  ['product-savings.item-youth-future', '신한 청년미래적금', '청년 자산형성을 위한 정부기여금과 비과세 혜택!', '36개월 기준, 연 5.00% ~ **8.00%**'],
  ['product-savings.item-sneaker', '신한 운동화 적금', "20+뛰어요' 또는 '50+ 걸어요' 가입하면 우대금리", '12개월 기준, 연 3.00% ~ **8.00%**'],
  ['product-savings.item-group', 'SOL모임적금', '친구, 연인, 가족과 함께 저축하기', '12개월 기준, 연 2.60% ~ **4.10%**'],
  ['product-savings.item-multichild', '신한 다둥이 상생 적금', '출산·난임·다자녀 모두 우대받는 적금', '12개월 기준, 연 2.50% ~ **8.00%**'],
  ['product-savings.item-youth-first', '청년 처음적금', '만 18~39세 청년을 위한 적금', '12개월 기준, 연 3.25% ~ **6.25%**'],
  ['product-savings.item-delivery', '신한 땡겨요 적금', '"땡겨요" 쓰면 쌓이는 우대이자', '6개월 기준, 연 2.20% ~ **3.70%**'],
  ['product-savings.item-bulb', '신한 알.쏠 적금', '이체부터 오픈뱅킹까지! 다양한 우대', '12개월 기준, 연 2.90% ~ **4.20%**'],
  ['product-savings.item-hello', '신한 안녕, 반가워 적금', '첫 급여, 첫 적금, 첫 신한카드 우대', '12개월 기준, 연 2.05% ~ **5.05%**'],
  ['product-savings.item-month', '한 달부터 적금', '매일? 매주? 저축주기도 내맘대로', '12개월 기준, 연 1.80% ~ **3.80%**'],
  ['product-savings.item-smart', '신한 스마트 적금', '복잡한 우대조건 없이 간편하게', '12개월 기준, 연 3.15% ~ **3.15%**'],
  ['product-savings.item-gift', '쏠편한 선물하는 적금', '6개월 적금으로 마음 표현하기', '6개월 기준, 연 3.55% ~ **3.55%**'],
  ['product-savings.item-soldier', '신한 장병내일준비 적금', '국군장병을 위한 비과세 적금', '15개월 기준, 연 5.00% ~ **10.60%**'],
  ['product-savings.item-sdream', '신한 S드림(DREAM)적금', '다양한 기간설정 가능한 적금', '12개월 기준, 연 2.50% ~ **2.90%**'],
  ['product-savings.item-officer', '신한 장기간부 도약적금', '장기복무 군간부 고객의 목돈마련을 위하여', '36개월 기준, 연 5.50% ~ **5.70%**'],
  ['product-savings.item-family', '신한 SOL패밀리 적금', '가족구성원 수만큼 더해지는 금리 우대', '12개월 기준, 연 2.50% ~ **6.00%**'],
]

/* ───────── 예금 3 ───────── */
const DEP_ROWS: readonly Row[] = [
  ['product-savings.item-welcome', '슈퍼SOL 웰컴 정기예금', '2천만원까지, 슈퍼SOL 회원은 모두 우대', '12개월 기준, 연 3.60% ~ **4.00%**'],
  ['product-savings.item-myplus', '신한 My플러스 정기예금', '최대 1억까지, 원하는 기간 선택', '12개월 기준, 연 3.10% ~ **3.30%**'],
  ['product-savings.item-solpyeon', '쏠편한 정기예금', '금액 제한없이, 기간도 유연하게', '12개월 기준, 연 3.60% ~ **3.60%**'],
]

/* ───────── 지수연동예금 5 ───────── */
const INDEX_SUB = '원금은 보장, 수익은 지수변동에 따라 더!'
const INDEX_RATE = '가입기간 2026.12.03 ~ 2026.12.15'
const INDEX_ROWS: readonly Row[] = [
  ['product-savings.item-index-1', '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(3개월)', INDEX_SUB, INDEX_RATE],
  ['product-savings.item-index-2', '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(6개월)', INDEX_SUB, INDEX_RATE],
  ['product-savings.item-index-3', '세이프지수연동예금 KOSPI200 보장강화 안정형 26-24호(1년)', INDEX_SUB, INDEX_RATE],
  ['product-savings.item-index-4', '세이프지수연동예금 삼성전자 보장강화 안정형 26-24호(1년)', INDEX_SUB, INDEX_RATE],
  ['product-savings.item-index-5', '세이프지수연동예금 KOSPI200 보장강화 상승형 26-24호(1년)', INDEX_SUB, INDEX_RATE],
]

/* ───────── 청약 2 ───────── */
const SUB_ROWS: readonly Row[] = [
  ['product-savings.item-youth-house', '청년 주택드림 청약통장', '청약은 물론 우대금리와 비과세 혜택까지', '24개월 기준, 연 3.10% ~ **4.50%**'],
  ['product-savings.item-myhome', '마이홈플랜 주택청약 종합저축', '내 집 마련의 시작, 만능 청약 통장', '24개월 기준, 연 3.10% ~ **3.10%**'],
]

/* ───────── 사업자 2 ───────── */
const BIZ_ROWS: readonly Row[] = [
  ['product-savings.item-biz-fixed', '신한 사업자 성공기원적금(정기적립식)', '거래내역으로 우대받는 사장님 전용 적금', '12개월 기준, 연 2.85% ~ **3.35%**'],
  ['product-savings.item-biz-free', '신한 사업자 성공기원적금(자유적립식)', '거래내역으로 우대받는 사장님 전용 적금', '12개월 기준, 연 2.85% ~ **3.35%**'],
]

const INST_ITEMS = rows(INST_ROWS)
const DEP_ITEMS = rows(DEP_ROWS)
const INDEX_ITEMS = rows(INDEX_ROWS)
const SUB_ITEMS = rows(SUB_ROWS)
const BIZ_ITEMS = rows(BIZ_ROWS)

/** 칩 로우 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 로우 68) */
const CHIP_ROW_BOTTOM = 54.5 + 68
/** 활성 칩 판정 선 — 스크롤 컨테이너 윗변 기준(칩 로우 밑변 − 7) */
const SPY_LINE = CHIP_ROW_BOTTOM - 7
/** 섹션 '내용 윗변' 보정 — 둘째 섹션부터 맨 위 separator 띠(10) 아래부터 */
const GROUP_TOP_INSET: Readonly<Record<GroupKey, number>> = { inst: 0, dep: 10, index: 10, sub: 10, biz: 10 }
/** 맨 아래까지 남은 스크롤이 이 값 이하면 마지막 섹션(사업자) 활성 */
const BOTTOM_SLACK = 46

export default function SolProductSavings() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('inst')
  const autoplayMs = useCarouselAutoplay(carouselRef)

  // 활성 칩 = 스크롤 위치
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      const line = scroller.getBoundingClientRect().top + SPY_LINE
      let current: GroupKey = 'inst'
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-savings-group="${g.key}"]`)
        if (el && el.getBoundingClientRect().top + GROUP_TOP_INSET[g.key] <= line + 0.01) current = g.key
      }
      if (scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= BOTTOM_SLACK) current = GROUPS[GROUPS.length - 1].key
      setActive(current)
    }
    const schedule = () => {
      if (raf === 0) raf = requestAnimationFrame(update)
    }
    update()
    scroller.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      scroller.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  useLessGuard(rootRef)
  useShellBottomTone(rootRef)

  const chips: SolProductChip[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    disabled: true,
    icon: art(`product-savings.chip-${g.key}-${g.key === active ? 'on' : 'off'}` as SolArtKey),
  }))
  const tiles: SolProductTile[] = GROUPS.map((g) => ({ key: g.key, label: g.label, icon: art(`product-savings.tile-${g.key}` as SolArtKey) }))

  return (
    <div className="sol-screen sol-product-page sol-product-savings" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="savings" sticky />
      <SolProductChipRow sticky more chips={chips} active={active} onSelect={() => {}} ariaLabel="저축 상품 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="저축 상품 종류 바로가기" />
      <div ref={carouselRef}>
        <SolProductCarousel slides={SLIDES} autoplayMs={autoplayMs} ariaLabel="저축 프로모션" />
      </div>

      <div data-savings-group="inst">
        <SolProductSection
          look="list"
          afterBanner
          title="적금"
          count={15}
          leading={art('product-savings.lead-inst')}
          ctas={[
            {
              rows: [
                { icon: art('product-savings.cta-inst-find'), title: '적금 찾기', subtitle: '3개의 질문으로 나에게 맞는 상품 찾기' },
                { icon: art('product-savings.cta-inst-compare'), title: '금융사별 적금 비교', subtitle: '지금 제일 유리한 적금은?' },
              ],
            },
          ]}
          toolbar={<SolProductSortLabel label="추천순" />}
          items={INST_ITEMS}
          collapsedCount={6}
        />
      </div>
      <div data-savings-group="dep">
        <SolProductSection
          look="list"
          separator
          title="예금"
          count={3}
          leading={art('product-savings.lead-dep')}
          ctas={[
            {
              rows: [
                { icon: art('product-savings.cta-dep-find'), title: '내게 맞는 예금 찾기', subtitle: '딱! 질문 1개로 찾는 맞춤상품' },
                { icon: art('product-savings.cta-dep-compare'), title: '금융사별 예금 비교', subtitle: '지금 제일 유리한 예금은?' },
              ],
            },
          ]}
          items={DEP_ITEMS}
        />
      </div>
      <div data-savings-group="index">
        <SolProductSection
          look="list"
          separator
          title="지수연동예금"
          count={5}
          leading={art('product-savings.lead-index')}
          ctas={[{ rows: [{ icon: art('product-savings.cta-index-rate'), title: '예상 이자율 보기', subtitle: '기간별, 금액별 이자율은?' }] }]}
          items={INDEX_ITEMS}
        />
      </div>
      <div data-savings-group="sub">
        <SolProductSection look="list" separator title="청약" count={2} leading={art('product-savings.lead-sub')} items={SUB_ITEMS} />
      </div>
      <div data-savings-group="biz">
        <SolProductSection look="list" separator title="사업자" count={2} leading={art('product-savings.lead-biz')} items={BIZ_ITEMS} />
      </div>
      <div className="sol-product-savings__end" aria-hidden="true" />
    </div>
  )
}

/** 자동 넘김 간격 — 공용 캐러셀 기본값과 같다 */
const AUTOPLAY_MS = 3000

/**
 * 캐러셀 자동 넘김: 캐러셀이 sticky 줄(서브탭 + 칩 로우) 밑 보이는 자리에 있을 때만 켜고, 다시 보이면 그때부터 한 간격(3000) 뒤에 넘긴다.
 * 공용 캐러셀은 autoplayMs 를 0 으로 껐다 켜면 남은 시간을 이어 센다(= 켜 둔 누적 시간이 3000 의 배수일 때 넘김). 그래서 다시 보일 때
 * '누적 % 3000' 만큼 늦게 켜면 남은 시간과 합쳐 꼭 3000 뒤가 된다. (손가락으로 누르고 있던 시간은 셈에 없다 — 이 탭 영상에 스와이프 없음)
 */
function useCarouselAutoplay(carouselRef: RefObject<HTMLDivElement | null>): number {
  const [on, setOn] = useState(true)
  useEffect(() => {
    const el = carouselRef.current
    const scroller = el?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!el || !scroller || typeof IntersectionObserver === 'undefined') return
    let activeMs = 0
    let since = performance.now()
    let timer = 0
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[entries.length - 1].isIntersecting
        window.clearTimeout(timer)
        if (!visible) {
          if (!Number.isNaN(since)) activeMs += performance.now() - since
          since = Number.NaN
          setOn(false)
          return
        }
        if (!Number.isNaN(since)) return
        timer = window.setTimeout(() => {
          since = performance.now()
          setOn(true)
        }, activeMs % AUTOPLAY_MS)
      },
      { root: scroller, rootMargin: `-${CHIP_ROW_BOTTOM}px 0px 0px 0px` },
    )
    io.observe(el)
    return () => {
      window.clearTimeout(timer)
      io.disconnect()
    }
  }, [carouselRef])
  return on ? AUTOPLAY_MS : 0
}

/** 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕 — 이 탭이 마운트된 동안만 .sol-shell 에 data-sol-product-savings-bottom */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-savings-bottom', '')
    return () => shell.removeAttribute('data-sol-product-savings-bottom')
  }, [rootRef])
}

/** 펼친 뒤의 '접기 ⌃' 는 영상에서 눌리지 않았다 → 보이되 누를 수 없게(캡처 단계에서 막고 aria-disabled) */
function useLessGuard(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const BTN = '.sol-product-section__more'
    const mark = () => {
      root.querySelectorAll<HTMLButtonElement>(BTN).forEach((b) => {
        if (b.getAttribute('aria-expanded') === 'true') b.setAttribute('aria-disabled', 'true')
        else b.removeAttribute('aria-disabled')
      })
    }
    const block = (e: MouseEvent) => {
      const b = (e.target as Element | null)?.closest(BTN)
      if (b && b.getAttribute('aria-expanded') === 'true') {
        e.stopPropagation()
        e.preventDefault()
      }
    }
    mark()
    const mo = new MutationObserver(mark)
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'], childList: true })
    root.addEventListener('click', block, true)
    return () => {
      mo.disconnect()
      root.removeEventListener('click', block, true)
    }
  }, [rootRef])
}
