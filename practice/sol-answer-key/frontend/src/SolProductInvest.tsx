// SolProductInvest — 모든상품(상품 탭) 메가메뉴 > 투자 탭 루트 ('/product/invest', 탭바 있음). 크롬 v2 + 섹션 v2(look='list') 로 그린다.
//
// 근거: 영상 168~186초(투자 탭). 정지 화면 — 맨 위 캐러셀 1/3 · 2/3 · 3/3 (#3414–#3421 · #3440–#3444 · #3497–#3501), 아래로 끌며 멈춘
//   177.6 · 178.1 · 178.8 · 179.4 · 180.0 · 180.5 · 181.2 · 181.7 · 182.4 · 183.0 · 184.3초, 맨 아래 184.9초(#3709–#3713),
//   맨 위로 되돌아온 186.4초(#3753–#3756) — 상태 목록 spec/product-invest.states.json.
// 글자: 탭 데이터 JSON 그대로, 영상과 다른 곳만 영상 글자('ISA알아보기' 부제 '개인종합 자산관리 계좌 활용방법' — 179.4·180.0초 띄어쓰기).
// 그림: 일반 아이콘은 영상 프레임 크롭(SolArt 'product-invest.*'), 캐릭터(연금저축 글리프 · 칩 · 바로가기) · 로고(KRX) · 표식(적투마 ·
//   포인트) · 프로모 3장은 중립 대체(SolProductInvestNeutral, data-sol-art-mask).
// 동작(영상에 나온 것만): 세로 스크롤 · 캐러셀 자동 넘김/끌기(공용) · 칩 줄 스크롤 연동(아래 SPY_LINE · END_SLACK). 영상에서 눌리지 않은 것 —
//   칩 · 칩 줄 더보기 · 바로가기 타일 · 헤더 알약('자주하는 질문' · '시작가이드') · CTA 행 · 상품 행 · 캐러셀 화살표/정지 — 은 보이되(같은 밝기)
//   누를 수 없다.
// 재현하지 않는 것: 탭 진입 때의 스켈레톤(로딩) 화면 — 투자 서브탭이 켜진 #3397 (171.373초, 내용은 아직 외환) 다음 #3398–#3405
//   (171.441–171.690초) 회색 블록, 이어 #3406–#3412 (171.723–171.923초)에 타일 아이콘·캐러셀 그림이 차례로 채워진다(#3411 171.89초에도
//   '채권' 타일 빈칸, 캐러셀 그림은 #3412). 177~178초(첫 끌기 앞뒤)에는 스켈레톤이 없다. 다른 상품 탭도 스켈레톤을 만들지 않아 시리즈 전체
//   결정으로 남긴다 — 이 화면은 처음부터 다 그려진 상태로 뜬다.
import { useEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react'
import './SolProductFont.css'
import './SolProductInvest.css'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel, { type SolProductCarouselSlide } from './SolProductCarousel.tsx'
import SolProductSection, {
  SolProductHeaderPill,
  type SolProductCtaBlock,
  type SolProductGroup,
  type SolProductItem,
} from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'
import { InvestNeutralArt } from './SolProductInvestNeutral.tsx'
import type { InvestNeutralName } from './SolProductInvestNeutralData.ts'

type GroupKey = 'fund' | 'trust' | 'isa' | 'pension' | 'gold' | 'bond' | 'rp' | 'els'

const GROUPS: readonly { key: GroupKey; label: string; tileLabel: string }[] = [
  { key: 'fund', label: '펀드', tileLabel: '펀드' },
  { key: 'trust', label: '신탁', tileLabel: '신탁' },
  { key: 'isa', label: 'ISA', tileLabel: 'ISA' },
  { key: 'pension', label: '연금저축', tileLabel: '연금저축' },
  { key: 'gold', label: '골드실버', tileLabel: '골드실버' },
  { key: 'bond', label: '채권', tileLabel: '채권' },
  { key: 'rp', label: 'RP / 발행어음', tileLabel: 'RP /\n발행어음' },
  { key: 'els', label: 'ELS/DLS', tileLabel: 'ELS/DLS' },
]

/** 크롭 그림(SolArt 'product-invest.*') */
function art(key: SolArtKey): ReactElement {
  return <img {...solArtImg(key)} />
}

/** 중립 대체 그림(로고 · 캐릭터 · 표식 · 프로모) */
function neutral(name: InvestNeutralName): ReactElement {
  return <InvestNeutralArt name={name} />
}

const BANK = '신한은행'
const SEC = '신한투자증권'

/* ───────── 캐러셀 3장 ───────── */
const SLIDES: SolProductCarouselSlide[] = [
  {
    key: 'marathon',
    headline: '적립식 투자 마라톤',
    subtitle: '성공적인 투자는 시장을 예측하는 것이 아니라 시장에 머무는 시간에서 만들어집니다.',
    image: <InvestNeutralArt name="promo-marathon" place />,
  },
  {
    key: 'lounge',
    headline: '신한은행 고객님을 위한 특별한 자산관리를 만나보세요',
    subtitle: 'SOL메이트 자산관리 라운지',
    image: <InvestNeutralArt name="promo-lounge" place />,
  },
  {
    key: 'news',
    headline: '투자에 꼭 필요한 정보만 엄선해 전해드립니다',
    subtitle: '국내외 시장 동향 및 주요뉴스',
    image: <InvestNeutralArt name="promo-news" place />,
  },
]

/* ───────── 섹션 데이터 ───────── */
interface SectionDef {
  key: GroupKey
  title: string
  count: number
  leading: ReactNode
  pills?: readonly string[]
  ctas?: readonly SolProductCtaBlock[]
  items?: readonly SolProductItem[]
  groups?: readonly SolProductGroup[]
}

const SECTIONS: readonly SectionDef[] = [
  {
    key: 'fund',
    title: '펀드',
    count: 3,
    leading: art('product-invest.lead-fund'),
    pills: ['자주하는 질문', '시작가이드'],
    ctas: [
      {
        rows: [
          { icon: art('product-invest.cta-find-fund'), title: '내게 맞는 펀드 찾기', subtitle: '전문가 추천과 관심사 검색으로 빠르게' },
          { icon: neutral('cta-marathon'), title: '적립식 투자 마라톤', subtitle: '적립식 투자로 똑똑하게 불려요' },
        ],
      },
    ],
    items: [
      { icon: art('product-invest.item-top-return'), name: '수익률 상위', subtitle: '최근 3개월 수익률 높은 펀드' },
      { icon: art('product-invest.item-top-sales'), name: '판매량 상위', subtitle: '최근 3개월간 많이 팔린 펀드' },
      { icon: art('product-invest.item-expert-pick'), name: '전문가 추천 이달의 펀드', subtitle: '매월 전문가가 선정한 펀드', blankLines: 1 },
    ],
  },
  {
    key: 'trust',
    title: '신탁',
    count: 4,
    leading: art('product-invest.lead-trust'),
    pills: ['시작가이드'],
    ctas: [{ rows: [{ icon: art('product-invest.cta-will-trust'), title: '유언대용신탁', subtitle: '내 자산관리부터 맞춤형 상속까지' }] }],
    items: [
      { icon: art('product-invest.item-etf'), name: 'ETF', subtitle: '증권거래소에 상장되어 주식처럼 쉽게 매매하는 상품' },
      { icon: art('product-invest.item-elt'), name: 'ELT', subtitle: '기대수익도, 위험도 높은 고난도 투자' },
      { icon: art('product-invest.item-elb'), name: 'ELB', subtitle: '주가지수에 따른 수익, 원금은 그대로!' },
      { icon: art('product-invest.item-bond-trust'), name: '채권형신탁', subtitle: '꼬박꼬박 받는 이자, 든든한 채권' },
    ],
  },
  {
    key: 'isa',
    title: 'ISA',
    count: 4,
    leading: art('product-invest.lead-isa'),
    pills: ['시작가이드'],
    ctas: [{ rows: [{ icon: art('product-invest.cta-isa-guide'), title: 'ISA알아보기', subtitle: '개인종합 자산관리 계좌 활용방법' }] }],
    groups: [
      {
        label: BANK,
        items: [
          { icon: art('product-invest.item-isa-discretionary'), name: '일임형ISA', subtitle: '전문가가 알아서 굴려주는 똑똑한 투자' },
          { icon: art('product-invest.item-isa-trust'), name: '신탁형ISA', subtitle: '내 맘대로 골라담는 나만의 투자바구니' },
        ],
      },
      {
        label: SEC,
        chevron: false,
        items: [
          { icon: art('product-invest.item-isa-brokerage'), name: '중개형ISA', subtitle: '세금 혜택 받으며 목돈 만들기' },
          { icon: art('product-invest.item-isa-cma'), name: '중개형ISA+CMA', subtitle: '절세형 투자 계좌 ISA와 투자 계좌 CMA를 동시에' },
        ],
      },
    ],
  },
  {
    key: 'pension',
    title: '연금저축',
    count: 2,
    leading: neutral('lead-pension'),
    ctas: [{ rows: [{ icon: art('product-invest.cta-pension-guide'), title: '연금저축 알아보기', subtitle: '최대 99만원 돌려받는 법' }] }],
    groups: [
      { label: BANK, items: [{ icon: art('product-invest.item-pension-fund'), name: '연금저축펀드', subtitle: '세금은줄이고, 노후는 키우는 투자', blankLines: 1 }] },
      { label: SEC, chevron: false, items: [{ icon: art('product-invest.item-pension-sec'), name: '연금저축', subtitle: '세액공제 받으며 노후자금 준비하기' }] },
    ],
  },
  {
    key: 'gold',
    title: '골드실버',
    count: 4,
    leading: art('product-invest.lead-gold'),
    ctas: [
      {
        rows: [
          { icon: art('product-invest.cta-gold-guide'), title: '금 투자 알아보기', subtitle: '내게 유리한 투자방법은?' },
          { icon: neutral('cta-point-gold'), title: '포인트로 골드바 구매하기', subtitle: '골드바를 선물할 수도 있어요' },
          { icon: art('product-invest.cta-gold-outlook'), title: '국제 금가격 전망', subtitle: '월별 금 시장 현황 보기' },
        ],
      },
    ],
    groups: [
      {
        label: BANK,
        items: [
          { icon: art('product-invest.item-gold'), name: '골드', subtitle: '0.01g부터 투자하는 금통장! 은행권 1위 골드뱅킹' },
          { icon: art('product-invest.item-silver'), name: '실버', subtitle: '실물없이 소수점으로 투자하는 은행권 최초 은통장' },
          { icon: art('product-invest.item-gold-bar'), name: '골드바', subtitle: '런던금시장협회 인증, 국내은행 최초 은행브랜드 골드바' },
        ],
      },
      { label: SEC, chevron: false, items: [{ icon: neutral('item-krx'), name: 'KRX 금', subtitle: '실물 인도 없이 금 거래하기', blankLines: 1 }] },
    ],
  },
  {
    key: 'bond',
    title: '채권',
    count: 3,
    leading: art('product-invest.lead-bond'),
    groups: [
      {
        label: SEC,
        chevron: false,
        items: [
          { icon: art('product-invest.item-otc-bond'), name: '장외채권', subtitle: '일정 기간동안 자금을 빌려주고 이자받기' },
          { icon: art('product-invest.item-short-bond'), name: '단기사채', subtitle: '만기가 1년 미만인 채권에 투자하기' },
          { icon: art('product-invest.item-overseas-bond'), name: '해외채권', subtitle: '외화로 표시된 채권에 투자해 이자받기' },
        ],
      },
    ],
  },
  {
    key: 'rp',
    title: 'RP / 발행어음',
    count: 4,
    leading: art('product-invest.lead-rp'),
    groups: [
      {
        label: SEC,
        chevron: false,
        items: [
          { icon: art('product-invest.item-note'), name: '발행어음', subtitle: '단기자금을 효율적으로 관리하기' },
          { icon: art('product-invest.item-cma-rp'), name: 'CMA RP', subtitle: 'CMA 예수금을 RP로 운용하기' },
          { icon: art('product-invest.item-krw-rp'), name: '원화 RP', subtitle: '약속한 수익률을 보장하는 단기원화상품' },
          { icon: art('product-invest.item-usd-rp'), name: '달러 RP', subtitle: '약속한 수익률을 보장하는 단기달러상품' },
        ],
      },
    ],
  },
  {
    key: 'els',
    title: 'ELS/DLS',
    count: 1,
    leading: art('product-invest.lead-els'),
    groups: [{ label: SEC, chevron: false, items: [{ icon: art('product-invest.item-els'), name: 'ELS/DLS', subtitle: '기초자산 가격변화에 따라 손익 받기' }] }],
  },
]

/** 칩 아이콘: 활성(흰 칩) · 비활성(어두운 칩) 바탕이 구워진 그림 두 벌 */
function chipIcon(key: GroupKey, on: boolean): ReactElement {
  if (key === 'pension') return neutral(on ? 'chip-pension-on' : 'chip-pension')
  return art(`product-invest.chip-${key}${on ? '-on' : ''}` as SolArtKey)
}

/**
 * 활성 칩 판정선: 섹션 띠 밑변(펀드는 섹션 윗변)이 스크롤 컨테이너 위 + 이 값(= 칩 줄 밑, 화면 y 146.5) 이하로 올라온 마지막 섹션.
 * 맨 아래까지 굴렸으면 마지막 섹션(ELS/DLS — 184.505초 #3698 바닥 도달 프레임에 켜짐, 185.339초 #3723 위로 튕기자 RP).
 * 영상 칩 바뀜(프레임 → 그 섹션 띠 밑변 화면 y, 이 PC 배치에 프레임을 맞춰 잰 값): 신탁 #3547 227.3 → #3548 99.4 · ISA #3567 140.7 →
 * #3568 131.3 · 연금저축 #3597 145.0 → #3598 133.7, 되감기 #3601 143.0(연금저축) → #3602 150.0(ISA), 다시 #3610 159.7 → #3611 51.0 ·
 * 골드실버 #3626 149.5 → #3627 105.1 · 채권 #3673 203.1 → #3674 105.7 · RP #3694 182.0 → #3695 114.0. 칩 갱신이 스크롤보다 0~1 프레임
 * 늦는 것을 감안하면 146.5 가 모든 바뀜과 맞는다(공용 섹션 scroll-margin 54.5 + 68 과 같은 선).
 */
const SPY_LINE = 122.5

/**
 * 바닥 판정 여유(px): 스크롤이 최대 − 이 값 이상이면 마지막 칩(ELS/DLS). 영상 프레임을 이 PC 배치에 맞춘 스크롤 자리(최대 = #3709–#3713
 * 정지 화면)로 보면 #3697 (184.47초) 최대 − 51 은 'RP / 발행어음', #3698 (184.505초) 최대 − 2.9 는 이미 ELS/DLS, 위로 튕긴 #3723
 * (185.339초) 최대 − 73 은 다시 RP → 문턱은 2.9 초과 51 이하. 프레임당 약 48 px 로 내려가던 구간이라 이 범위 안 값은 영상에서 구별되지
 * 않는다 — 2.9 근처의 측정 오차(정렬 잔차 ±1.4)를 넉넉히 넘는 6 으로 둔다(예전 0.5 는 #3698 에서 아직 RP 라 한 프레임 늦었다).
 */
const END_SLACK = 6

export default function SolProductInvest() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('fund')
  useShellBottomTone(rootRef)

  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      const line = scroller.getBoundingClientRect().top + SPY_LINE
      let current: GroupKey = GROUPS[0].key
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-invest-group="${g.key}"]`)
        if (!el) continue
        const inset = g.key === 'fund' ? 0 : 10
        if (el.getBoundingClientRect().top + inset <= line + 0.01) current = g.key
      }
      if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - END_SLACK) current = GROUPS[GROUPS.length - 1].key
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

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label, disabled: true, icon: chipIcon(g.key, g.key === active) }))
  const tiles: SolProductTile[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.tileLabel,
    icon: g.key === 'pension' ? neutral('tile-pension') : art(`product-invest.tile-${g.key}` as SolArtKey),
  }))

  return (
    <div className="sol-screen sol-product-page sol-product-invest" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="invest" sticky />
      <SolProductChipRow sticky more chips={chips} active={active} onSelect={() => {}} ariaLabel="투자 상품 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="투자 상품 종류 바로가기" />
      <SolProductCarousel slides={SLIDES} ariaLabel="투자 프로모션" />

      {SECTIONS.map((s, i) => (
        <div data-invest-group={s.key} key={s.key}>
          <SolProductSection
            look="list"
            afterBanner={i === 0}
            separator={i > 0}
            title={s.title}
            count={s.count}
            leading={s.leading}
            trailing={s.pills ? s.pills.map((p) => <SolProductHeaderPill key={p}>{p}</SolProductHeaderPill>) : undefined}
            chevron
            ctas={s.ctas}
            items={s.items}
            groups={s.groups}
          />
        </div>
      ))}

      {/* 탭 끝 판(글 없음) — 맨 아래 정지 화면에서 ELS/DLS 행 밑에 보이는 (15,23,39) 바탕 */}
      <div className="sol-product-invest__foot" aria-hidden="true" />
    </div>
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-invest-bottom 을 단다(언마운트 때 지움; 카드 탭 useShellBottomTone 과 같은 방식, :has() 안 씀).
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-invest-bottom', '')
    return () => shell.removeAttribute('data-sol-product-invest-bottom')
  }, [rootRef])
}
