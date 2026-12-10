// SolProductDeposit — 모든상품 메가메뉴 > 입출금 탭 루트 ('/product/deposit', 탭바 있음). v2 공용 크롬·섹션 + 영상 크롭 그림.
//   데이터: megamenu_data/deposit.json 원문(영상 81.5~94초). 영상 글과 다른 곳은 영상 글을 따르고 그 자리에 근거를 적었다.
//   그림: 일반 아이콘 = 영상 크롭(SolArt 'product-deposit.*', spec/product-deposit.assets.json), 로고·캐릭터·브랜드 표식 칸 =
//   중립 대체(같은 스펙 kind 'neutral' · mask — SolProductDepositNeutral.tsx 를 정적 SVG 로 뽑은 파일). 프로모 배너는 판
//   그라데이션 + 글자뿐(82.3초 — 그림 칸이 비어 있음)이라 image 를 넘기지 않는다.
//
//   구조(위→아래, 공용 컴포넌트 머리 주석의 권장 배치 그대로):
//     SolProductTitleBar(비-sticky) → SolProductSubTabs sticky(v2 남색 진행도 + 상태바) → SolProductChipRow sticky more(흐름 공간 0,
//     진행도 1 에서 나타남) → SolProductTileGrid(타일 4) → SolProductCarousel(1장 배너) → 섹션 4개(look='list'):
//       입출금 14(afterBanner · CTA '우리아이 통장 만들기' · 6개 미리보기 + 더보기/접기)
//       증권계좌(신한) 3(separator · CTA '자녀를 위한 주식 계좌 만들기' · 그룹 '신한은행' 2 / '신한투자증권' 1)
//       증권계좌(기타) 1(separator · 그룹 '신한은행' 1)
//       사업자 3(separator)
//
//   동작 — 영상에서 실제로 일어난 것만(82.8~92.8초 손가락 끌기·플링만 있고, 타일·칩·⌄·배너·행을 누른 프레임이 없다):
//     - 세로 스크롤에 묶인 서브탭 남색·상태바·sticky 칩 줄 등장(82.84~82.99초) — SolProductSubTabs/ChipRow 자동.
//     - 활성 칩 = 스크롤 위치(스크롤 스파이). 켜진 칩은 ChipRow 가 가로로 굴려 왼쪽 19.75 에 맞춘다. 규칙은 activeGroup 주석.
//     - '더보기'(86.44~86.64초) → 14개 펼침. 펼친 뒤 '접기'는 눌린 적이 없다 → 보이되 누를 수 없게(useLessGuard).
//     - 타일·칩·⌄·제목 ⌄·장바구니 등은 보이되 비활성(TileGrid onSelect 없음, 칩 disabled — 같은 밝기).
import './SolProductDeposit.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel from './SolProductCarousel.tsx'
import SolProductSection, { type SolProductCtaBlock, type SolProductGroup, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'

type GroupKey = 'deposit' | 'sec-shinhan' | 'sec-other' | 'biz'

/** 타일 4 · 칩 4 · 섹션 4 가 같은 순서·같은 글(82.3초 타일, 83.5초 칩 줄, 섹션 제목) */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'deposit', label: '입출금' },
  { key: 'sec-shinhan', label: '증권계좌(신한)' },
  { key: 'sec-other', label: '증권계좌(기타)' },
  { key: 'biz', label: '사업자' },
]

/** SolArt 그림 <img> (제 크기 — 슬롯이 자리를 정한다) */
function art(k: SolArtKey) {
  return <img {...solArtImg(k)} />
}

/* ───────────────────────── 데이터 (deposit.json 원문) ───────────────────────── */

const BANNER = [
  {
    key: 'sol-link',
    // 82.3초: 3줄 제목 + 부제 한 줄, 그림 없음(deposit.json globalNotes '단일 배너, 1/N 없음')
    headline: '입출금통장으로\n주식거래까지\n낮은 거래 수수료',
    subtitle: '신한 SOL LINK',
  },
]

const DEPOSIT_CTAS: SolProductCtaBlock[] = [
  {
    rows: [
      {
        icon: art('product-deposit.cta-kids'),
        title: '우리아이 통장 만들기',
        subtitle: '영업점에 가지 않고도 간편하게 만드는 우리아이 통장',
      },
    ],
  },
]

/** 입출금 14 — 6개 미리보기 + 더보기(86.44~86.64초 누름) 로 14개. JSON globalNotes 의 '처음 7개'는 틀림: 85.09~86.44초 정지 화면
 *  (#1518–#1526)에서 '더보기' 바로 위 행이 6번째 '쏠편한 입출금통장'이고, JSON 항목 7 '땡겨요페이'의 note 도 'Revealed after 더보기' */
const DEPOSIT_ITEMS: SolProductItem[] = [
  // 83.5초 부제 2줄 '증권 거래 수수료가 낮은' / '은행·증권 통합계좌' (JSON 은 줄바꿈 유실 — 섹션 머리 주석 예시와 같은 영상 글)
  { icon: art('product-deposit.item-sol-link'), name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은\n은행·증권 통합계좌' },
  { icon: art('product-deposit.item-group'), name: 'SOL모임통장', subtitle: '여럿이 함께 모으고, 같이 보는 통장' },
  { icon: art('product-deposit.item-point-box'), name: 'SOL Plan 포인트박스', subtitle: '최고 연5% 이자에 추가포인트까지' },
  { icon: art('product-deposit.item-main-bank'), name: '신한 주거래 우대통장(저축예금)', subtitle: '급여도 생활거래도 우대받는 주거래통장', badge: '추천' },
  { icon: art('product-deposit.item-pension'), name: '신한 SOL메이트 연금 통장', subtitle: '연금받으면 우대이자가 쌓이는 통장' },
  { icon: art('product-deposit.item-cash'), name: '쏠편한 입출금통장', subtitle: '조건없는 수수료 면제' },
  { icon: art('product-deposit.item-pizza'), name: '신한 땡겨요페이 통장', subtitle: '하루만 맡겨도 두둑한 이자', badge: '인기' },
  { icon: art('product-deposit.item-taegeuk'), name: '신한 나라사랑 통장', subtitle: '군인 특화, 급여·연금·카드거래 우대' },
  { icon: art('product-deposit.item-basket'), name: '신한 생계비계좌', subtitle: '매월 최대 250만원까지 잔액보호 가능', badge: '전용' },
  { icon: art('product-deposit.item-hey-young'), name: 'Hey Young 머니박스', subtitle: '20대 전용 통장', badge: '한정' },
  { icon: art('product-deposit.item-piggy'), name: '한달愛(애)저금통', subtitle: '하루만 맡겨도 두둑한 이자' },
  { icon: art('product-deposit.item-junior'), name: '신한 MY 주니어통장', subtitle: '19세 이하 전용 통장' },
  { icon: art('product-deposit.item-s-more'), name: '신한 S-MORE 포인트통장', subtitle: '포인트를 현금처럼, 포인트에 이자까지' },
  { icon: art('product-deposit.item-globe'), name: 'SOL글로벌 통장 저축예금', subtitle: '외국인 전용 원화통장, 상해보험 서비스' },
]
const DEPOSIT_PREVIEW = 6

const SEC_SHINHAN_CTAS: SolProductCtaBlock[] = [
  {
    rows: [
      {
        icon: art('product-deposit.cta-kid-stock'),
        title: '자녀를 위한 주식 계좌 만들기',
        subtitle: '(신한투자증권) 우리 아이 첫 주식·저축 계좌',
      },
    ],
  },
]

const SEC_SHINHAN_GROUPS: SolProductGroup[] = [
  {
    label: '신한은행',
    items: [
      { icon: art('product-deposit.item-s-lite'), name: '신한투자증권 증권거래예금(S-Lite)', subtitle: '주식거래까지 가능한 신한은행 계좌' },
      { icon: art('product-deposit.item-fna'), name: '신한투자증권 증권거래예금(FNA)', subtitle: '은행·증권·카드 모두 가능한 통합계좌' },
    ],
  },
  {
    label: '신한투자증권',
    items: [{ icon: art('product-deposit.item-cma'), name: 'CMA', subtitle: '정해진 이자를 받는 입출금용 계좌' }],
  },
]

const SEC_OTHER_GROUPS: SolProductGroup[] = [
  {
    label: '신한은행',
    // 90.8초: 앱이 이 행 밑에 빈 줄을 하나 더 그린다(다음 띠까지 +20.3~21.2 — SolProductSection blankLines 머리 주석)
    items: [{ icon: art('product-deposit.item-cyber'), name: '사이버증권거래저축예금', subtitle: '여러 증권사와 은행업무를 동시에', blankLines: 1 }],
  },
]

const BIZ_ITEMS: SolProductItem[] = [
  // 91.88초(#1651–#1652) 영상 글은 '통장' 과 '(' 사이에 띄어쓰기가 있다(JSON 은 붙여 씀) — '우대통장(저축예금)'(84.5초)은 붙어 있음
  { icon: art('product-deposit.item-soho'), name: '신한 주거래 SOHO사업자통장 (저축예금)', subtitle: '사장님 전용 입출금 통장' },
  { icon: art('product-deposit.item-tax-box'), name: '신한 Tax Box', subtitle: '간편한 사업운영과 세금납부 우대' },
  { icon: art('product-deposit.item-startup'), name: '신한 창업진흥원 스타트업 통장', subtitle: '창업진흥원 지원금 전용 통장' },
]

/* ───────────────────────── 칩 · 타일 그림 ───────────────────────── */

/** 칩 아이콘 — 활성(흰 칩)/비활성(어두운 칩) 바탕이 구워진 크롭 두 벌. 신한은 로고 배지라 중립 대체 한 장(투명 바탕, 공용) */
const CHIP_ART: Readonly<Record<GroupKey, { on: SolArtKey; off: SolArtKey }>> = {
  deposit: { on: 'product-deposit.chip-deposit-on', off: 'product-deposit.chip-deposit-off' },
  'sec-shinhan': { on: 'product-deposit.chip-sec-shinhan-on', off: 'product-deposit.chip-sec-shinhan-off' },
  'sec-other': { on: 'product-deposit.chip-sec-other-on', off: 'product-deposit.chip-sec-other-off' },
  biz: { on: 'product-deposit.chip-biz-on', off: 'product-deposit.chip-biz-off' },
}

const TILE_ART: Readonly<Record<GroupKey, SolArtKey>> = {
  deposit: 'product-deposit.tile-deposit',
  'sec-shinhan': 'product-deposit.tile-sec-shinhan',
  'sec-other': 'product-deposit.tile-sec-other',
  biz: 'product-deposit.tile-biz',
}

/* ───────────────────────── 스크롤 스파이 ───────────────────────── */

/** 칩 줄 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 줄 68 = 122.5, 화면 y 146.5) */
const CHIP_ROW_BOTTOM = 54.5 + 68
/** 섹션 '시작' = 맨 위 separator 띠(10, SolProductSection.css __sep) 밑 — 띠는 앞 섹션 끝으로 본다(첫 섹션은 띠 없음, 늘 기본값) */
const GROUP_TOP_INSET: Readonly<Record<GroupKey, number>> = { deposit: 0, 'sec-shinhan': 10, 'sec-other': 10, biz: 10 }

/**
 * 활성 칩 규칙(영상 프레임별 실측 — 칩 줄 띠 + 내용 스크롤 위치, 스크롤은 이 화면 좌표(scrollTop)로 환산):
 *   1) 섹션 시작(띠 밑변)이 칩 줄 밑변 선(122.5)에 닿거나 위로 올라가면 그 섹션 — 아래로 굴릴 때 바뀐 두 번:
 *      신한: #1597(89.478초) 띠 윗변 130.57 → 꺼짐, #1598(89.511초) 68.22 → 켜짐 ·
 *      기타: #1631(91.195초) 119.42 → 꺼짐(#1613–#1631 정지 중에도 신한), #1632(91.246초) 39.24 → 켜짐
 *      → 띠 윗변 기준 문턱은 [68.22, 119.42) 안 = 띠 밑변(+10) 이 122.5 에 닿는 112.5 와 맞는다(칩 줄 밑변 122.5 를 띠 윗변에 쓰면
 *      #1631 에서 이미 켜져 틀림).
 *   2) 맨 아래(더 내려갈 수 없음)면 마지막 섹션 '사업자' — #1633(91.279초) 스크롤이 끝(2525.4, 끝 늘어남 시작)에 닿은 프레임에서
 *      사업자가 켜짐(사업자 띠 윗변은 그때 254.9 로 문턱 한참 아래). 위로 되돌아가면 1) 로: #1653(92.265초) 끝에서 40 올라간
 *      프레임에서 기타(띠 윗변 24.6).
 *   위로 빠르게 플링할 때(#1656, 92.531초) 한 프레임 늦게 바뀐 것은 앱의 그리기 지연으로 보고 따로 흉내 내지 않는다.
 */
function activeGroup(root: HTMLElement, scroller: HTMLElement): GroupKey {
  if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - 0.5 && scroller.scrollTop > 0) return GROUPS[GROUPS.length - 1].key
  const line = scroller.getBoundingClientRect().top + CHIP_ROW_BOTTOM
  let current: GroupKey = GROUPS[0].key
  for (const g of GROUPS) {
    const el = root.querySelector<HTMLElement>(`[data-deposit-group="${g.key}"]`)
    if (el && el.getBoundingClientRect().top + GROUP_TOP_INSET[g.key] <= line + 0.01) current = g.key
  }
  return current
}

export default function SolProductDeposit() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('deposit')

  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      setActive(activeGroup(root, scroller))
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

  // 칩: 눌린 적 없음 → disabled(같은 밝기, 클릭 무시). 활성 표시는 스크롤 스파이
  const chips: SolProductChip[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    disabled: true,
    icon: art(g.key === active ? CHIP_ART[g.key].on : CHIP_ART[g.key].off),
  }))
  // 타일: 눌린 적 없음 → onSelect 없이(전부 비활성)
  const tiles: SolProductTile[] = GROUPS.map((g) => ({ key: g.key, label: g.label, icon: art(TILE_ART[g.key]) }))

  return (
    <div className="sol-screen sol-product-page sol-product-deposit" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="deposit" sticky />
      <SolProductChipRow sticky more chips={chips} active={active} onSelect={() => {}} ariaLabel="입출금 상품 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="입출금 상품 종류" />
      <SolProductCarousel slides={BANNER} />

      <div data-deposit-group="deposit">
        <SolProductSection
          look="list"
          afterBanner
          title="입출금"
          count={14}
          leading={art('product-deposit.lead-deposit')}
          ctas={DEPOSIT_CTAS}
          items={DEPOSIT_ITEMS}
          collapsedCount={DEPOSIT_PREVIEW}
        />
      </div>
      <div data-deposit-group="sec-shinhan">
        <SolProductSection
          look="list"
          separator
          title="증권계좌(신한)"
          count={3}
          leading={art('product-deposit.lead-sec-shinhan')}
          ctas={SEC_SHINHAN_CTAS}
          groups={SEC_SHINHAN_GROUPS}
        />
      </div>
      <div data-deposit-group="sec-other">
        <SolProductSection
          look="list"
          separator
          title="증권계좌(기타)"
          count={1}
          leading={art('product-deposit.lead-sec-other')}
          groups={SEC_OTHER_GROUPS}
        />
      </div>
      <div data-deposit-group="biz">
        <SolProductSection look="list" separator title="사업자" count={3} leading={art('product-deposit.lead-biz')} items={BIZ_ITEMS} />
      </div>
      {/* 탭 끝 띠(#0f1727) — 맨 아래 정지 화면에 글 없이 띠만 보인다(CSS 머리 주석) */}
      <div className="sol-product-deposit__footer" aria-hidden="true" />
    </div>
  )
}

/**
 * 펼친 뒤의 '접기 ⌃' 는 영상에서 눌리지 않았다(deposit.json: 펼친 뒤 다시 접지 않음) → 보이되(같은 밝기) 누를 수 없게: 섹션(공용,
 * 수정 금지)의 토글 버튼 중 aria-expanded="true" 인 것만 클릭을 캡처 단계에서 막고 aria-disabled 를 단다('더보기'는 그대로 동작).
 */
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

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-deposit-bottom 을 단다(언마운트 때 지움; SolProductSubTabs 의 data-sol-product-navy 상태바 계약과 같은 방식, :has() 안 씀).
 * 근거(CSS 주석): 영상 입출금 탭 전 구간에서 탭바 알약 밖 · 내비바 칸이 (10,15,28) — 셸 기본(순검정)과 다르다.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-deposit-bottom', '')
    return () => shell.removeAttribute('data-sol-product-deposit-bottom')
  }, [rootRef])
}
