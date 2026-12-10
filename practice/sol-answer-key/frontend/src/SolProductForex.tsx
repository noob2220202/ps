// SolProductForex — 모든상품 메가메뉴 > 외환 탭 루트 ('/product/forex', 탭바 있음). v2 공용 크롬·섹션 + 영상 크롭 그림.
//   데이터: megamenu_data/forex.json 원문(영상 159.2~170.1초). 영상 글과 다른 곳은 영상 글을 따르고 그 자리에 근거를 적었다.
//   그림: 일반 아이콘 = 영상 크롭(SolArt 'product-forex.*', spec/product-forex.assets.json), 캐러셀 그림 3장(배너·프로모)과
//   '외화 체인지업 예금' 항목 그림(통장 위 'S' — 브랜드 표식일 수 있음) = 중립 대체(같은 스펙 kind 'neutral' · mask —
//   SolProductForexNeutral.tsx 와 같은 데이터로 만든 정적 SVG 를 solArtImg 로 넣는다).
//
//   구조(위→아래, 공용 컴포넌트 머리 주석의 권장 배치 그대로):
//     SolProductTitleBar(비-sticky) → SolProductSubTabs sticky(v2 남색 진행도 + 상태바) → SolProductChipRow sticky more(흐름 공간 0,
//     진행도 1 에서 나타남 — 165.116→165.149초) → SolProductTileGrid(타일 4) → SolProductCarousel(3장) → 섹션 4개(look='list'):
//       입출금 4(afterBanner · CTA '외화 입출금 찾기') → 예금 3(separator · CTA) → 적금 3(separator · CTA) →
//       환전 · 송금(separator · 숫자 없음 · 행 대신 CTA 박스 하나에 3행 — 환율조회/환전/해외송금) → 탭 끝 띠(#0f1727).
//
//   동작 — 영상에서 실제로 일어난 것만(159.2~170.1초: 위에서 살짝 끌었다 놓기 · 캐러셀 자동 넘김 · 손가락 넘김 · 아래로 끌기/플링 ·
//   맨 위로 되돌아감. 타일·칩·⌄·배너·행·CTA 를 누른 프레임은 없다 — 멈춘 자리마다 섹션 머리가 칩 줄 밑에 맞춰져 있지 않다(칩으로
//   점프한 스크롤이 아님)):
//     - 세로 스크롤에 묶인 서브탭 남색·상태바·sticky 칩 줄 등장 — SolProductSubTabs/ChipRow 자동.
//     - 활성 칩 = 스크롤 위치(스크롤 스파이, 규칙은 activeGroup 주석). 켜진 칩은 ChipRow 가 가로로 굴려 왼쪽 19.75 에 맞춘다
//       (167.134→167.368초 예금 칩 100.07 이동, 168.319→168.353초 적금 칩은 최대 가로 스크롤에서 멈춤).
//     - 캐러셀 자동 넘김(162.2초 1→2 · 165.2초 3→1)·손가락 넘김(163.9~164.5초 2→3) — SolProductCarousel.
//       캐러셀이 스크롤 영역 밖에 있는 동안은 자동 넘김을 멈추고, 돌아오면 남은 시간을 이어서 센다(carouselOnScreen 주석).
//     - 타일·칩·⌄·제목 ⌄·장바구니 등은 보이되 비활성(TileGrid onSelect 없음, 칩 disabled — 같은 밝기).
import './SolProductForex.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel, { type SolProductCarouselSlide } from './SolProductCarousel.tsx'
import SolProductSection, { type SolProductCtaBlock, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'

type GroupKey = 'deposit' | 'time' | 'installment' | 'exchange'

/** 타일 4 · 칩 4 · 섹션 4 가 같은 순서·같은 글. '환전 · 송금' 은 가운뎃점 앞뒤에 띄어쓰기가 있다(160.0초 타일 라벨 · 169.9초 칩 ·
 *  섹션 제목 — forex.json 의 '환전·송금' 은 띄어쓰기 유실; 글 폭 근거는 CSS 머리 주석) */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'deposit', label: '입출금' },
  { key: 'time', label: '예금' },
  { key: 'installment', label: '적금' },
  { key: 'exchange', label: '환전 · 송금' },
]

/** SolArt 그림 <img> (제 크기 — 슬롯이 자리를 정한다) */
function art(k: SolArtKey) {
  return <img {...solArtImg(k)} />
}

/* ───────────────────────── 캐러셀 (forex.json tabLevelPromoCarousel 원문, 3장) ───────────────────────── */

/** 그림 칸 원점 = 패널 기준 (224, 0)의 화면 좌표(기준 프레임 패널 윗변 237.4 — 1행 타일 그리드 밑, 스펙 notes).
 *  중립 그림 상자(스펙 cssBox, 화면 절대)를 이 원점 기준으로 칸 안에 놓는다(Neutral 모듈 머리 주석의 배치 예와 같은 자리). */
const BANNER_ORIGIN = { x: 224, y: 237.4 } as const

function bannerArt(k: SolArtKey) {
  return <img {...solArtImg(k, { origin: BANNER_ORIGIN })} />
}

const SLIDES: SolProductCarouselSlide[] = [
  // 159.5~160.9초(#3157–#3163) 1/3 장
  { key: 'travel', headline: '환율은 100% 우대\n결제수수료는 면제', subtitle: 'SOL트래블 외화예금', image: bannerArt('product-forex.banner-travel') },
  // 162.9~163.9초(#3218–#3226) 2/3 장
  {
    key: 'someday',
    headline: '언젠가 떠날 여행을 위해\n1달러부터 차곡차곡',
    subtitle: 'Someday(썸데이) 외화적금',
    image: bannerArt('product-forex.banner-someday'),
  },
  // 164.5~165.1초(#3245–#3248) 3/3 장
  {
    key: 'changeup',
    headline: '자유로운 입출금부터\n해외주식계좌 연계까지',
    subtitle: '외화 체인지업 예금',
    image: bannerArt('product-forex.banner-changeup'),
  },
]

/* ───────────────────────── 섹션 데이터 (forex.json sections 원문) ─────────────────────────
   금리·기간 줄(rateOrTerm): forex.json 은 '가입기간 제한없음 / 가입금액 없음' 처럼 '/' 로 잇지만 영상 글에는 '/' 가 없고 값만 굵다
   (165.6·166.9·167.4·168.0·168.6초 확대 — 굵은 구간이 줄마다 다르다: '최소' 가 굵은 줄('최소 USD 100' · '최소 USD 1')과 아닌 줄
   ('최소 미화 1,000불 …' · '최소 미화 10불 …'), '건당 USD 100 이상' 은 '건당' 부터 굵음). 줄바꿈 자리는 섹션이 낱말 단위로 정한다
   (영상: '…최소 미화' / '1,000불 상당액 이상', '…건당 USD 100' / '이상', '…최소 미화 10불' / '상당액 이상'). */

const RATE_OPEN = '가입기간 **제한없음** 가입금액 **없음**'

const DEPOSIT_CTAS: SolProductCtaBlock[] = [
  { rows: [{ icon: art('product-forex.cta-deposit'), title: '외화 입출금 찾기', subtitle: '자유롭게 입금, 출금할 외화 통장' }] },
]

const DEPOSIT_ITEMS: SolProductItem[] = [
  { icon: art('product-forex.item-travel'), name: 'SOL트래블 외화예금', subtitle: '100% 환율우대, 해외 이용수수료 면제', rate: RATE_OPEN },
  { icon: art('product-forex.item-changeup'), name: '외화 체인지업 예금', subtitle: '자유입출금식 기본 외화입출금 통장', rate: RATE_OPEN },
  // 부제가 이름과 같은 글(forex.json '화면 그대로임, 오탈자 아님' · 165.6초 확인)
  {
    icon: art('product-forex.item-global-stock'),
    name: '신한 Value-up 글로벌주식 외화예금',
    subtitle: '신한 Value-up 글로벌주식 외화예금',
    rate: RATE_OPEN,
  },
  { icon: art('product-forex.item-export'), name: '신한 Value-up 수출입 외화예금', subtitle: '수출입 특화, 송금수수료 면제', rate: RATE_OPEN },
]

const TIME_CTAS: SolProductCtaBlock[] = [
  { rows: [{ icon: art('product-forex.cta-time'), title: '외화 예금 찾기', subtitle: '내가 여윳돈 굴리기 좋은 상품은?' }] },
]

const TIME_ITEMS: SolProductItem[] = [
  {
    icon: art('product-forex.item-rotation'),
    name: '신한 Value-up 외화 회전정기예금',
    subtitle: '1,3,6개월 금리변동으로 외화 복리투자',
    rate: '가입기간 최대 **12개월** 가입금액 최소 **미화 1,000불 상당액 이상**',
  },
  {
    icon: art('product-forex.item-time-deposit'),
    name: '외화정기예금',
    subtitle: '가입은 1일 단위 가능 만기는 자유로운 외화예금',
    rate: '가입기간 최대 **12개월** 가입금액 **최소 USD 100**',
  },
  {
    icon: art('product-forex.item-multiple'),
    name: 'Multiple 외화정기예금',
    subtitle: '계좌 1개 안에 여러개의 예금이!',
    rate: '가입기간 최대 **60개월** 가입금액 **건당 USD 100 이상**',
  },
]

const INSTALLMENT_CTAS: SolProductCtaBlock[] = [
  { rows: [{ icon: art('product-forex.cta-installment'), title: '외화 적금 찾기', subtitle: '차곡차곡 모아보기 좋은 상품' }] },
]

const RATE_USD10 = '가입기간 최대 **12개월** 가입금액 최소 **미화 10불 상당액 이상**'

const INSTALLMENT_ITEMS: SolProductItem[] = [
  {
    icon: art('product-forex.item-someday'),
    name: 'Someday(썸데이) 외화적금',
    subtitle: '여행을 위해 1달러부터 차곡차곡',
    rate: '가입기간 최대 **12개월** 가입금액 **최소 USD 1**',
  },
  { icon: art('product-forex.item-more-dollar'), name: '달러 More 환테크 적립예금', subtitle: '자유적립식 미국 달러 적금', rate: RATE_USD10 },
  {
    icon: art('product-forex.item-accum'),
    name: '신한 Value-up 외화적립예금',
    subtitle: '10개 통화를 자유롭게 적립하는 외화예금',
    rate: RATE_USD10,
  },
]

/** 환전 · 송금: 헤더 숫자 없음, 상품 행 대신 둥근 박스 하나에 구분선으로 나뉜 3행(169.94~170.07초) — 다른 섹션 CTA 박스와 같은 틀
 *  (아이콘 칸 가운데 x ≈ 60, 글 x ≈ 92, 행 사이 1px 선)이라 CTA 박스 행 3개로 넣는다. 눌린 적 없음 → 표시용(섹션 CTA 는 비내비게이션). */
const EXCHANGE_CTAS: SolProductCtaBlock[] = [
  {
    rows: [
      { icon: art('product-forex.cta-rate'), title: '환율조회', subtitle: '45개 통화' },
      { icon: art('product-forex.cta-exchange'), title: '환전', subtitle: '최대 90% 환율 우대' },
      { icon: art('product-forex.cta-remit'), title: '해외송금', subtitle: '해외송금 바로 보내기' },
    ],
  },
]

/* ───────────────────────── 칩 · 타일 그림 ───────────────────────── */

/** 칩 아이콘 — 활성(흰 칩)/비활성(어두운 칩) 바탕이 구워진 크롭 두 벌. '입출금' 꺼짐 그림은 영상에 없다(165.1초 켜짐으로 나타나고,
 *  167.134초 예금으로 바뀌며 칩 줄이 100.07 굴러 입출금 칩 그림이 화면 밖으로 나간 뒤 다시 들어온 정지 프레임이 없다 — 170.2~170.4초
 *  맨 위로 되돌아갈 때는 칩 줄이 굴러가는 중에 사라짐) → 그 칸은 비워 둔다(칸 자리·크기는 그대로라 칩 폭·가로 스크롤은 같다). */
const CHIP_ART: Readonly<Record<GroupKey, { on: SolArtKey; off: SolArtKey | null }>> = {
  deposit: { on: 'product-forex.chip-deposit-on', off: null },
  time: { on: 'product-forex.chip-time-on', off: 'product-forex.chip-time-off' },
  installment: { on: 'product-forex.chip-installment-on', off: 'product-forex.chip-installment-off' },
  exchange: { on: 'product-forex.chip-exchange-on', off: 'product-forex.chip-exchange-off' },
}

const TILE_ART: Readonly<Record<GroupKey, SolArtKey>> = {
  deposit: 'product-forex.tile-deposit',
  time: 'product-forex.tile-time',
  installment: 'product-forex.tile-installment',
  exchange: 'product-forex.tile-exchange',
}

function chipIcon(g: GroupKey, on: boolean) {
  const k = on ? CHIP_ART[g].on : CHIP_ART[g].off
  return k ? art(k) : <span className="sol-product-forex__chip-blank" />
}

/* ───────────────────────── 스크롤 스파이 ───────────────────────── */

/** 칩 줄 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 줄 68 = 122.5, 화면 y 146.5) */
const CHIP_ROW_BOTTOM = 54.5 + 68
/** 섹션 '시작' = 맨 위 separator 띠(10, SolProductSection.css __sep) 밑 — 띠는 앞 섹션 끝으로 본다(첫 섹션은 띠 없음) */
const GROUP_TOP_INSET: Readonly<Record<GroupKey, number>> = { deposit: 0, time: 10, installment: 10, exchange: 10 }

/**
 * 활성 칩 규칙(영상 프레임별 실측 — 칩 줄 띠(x 0~360 · y 100 의 흰 칩 채움)로 켜진 칩을, 그 프레임 본문을 이 화면 렌더에 맞춰 scrollTop 을 쟀다):
 *   1) 마지막 섹션('환전 · 송금')의 박스(마지막 내용)가 탭바 위로 다 보이면 마지막 섹션 — #3340(168.937초) 박스 밑 화면 y 720.5 → 적금,
 *      #3341(168.970초) 641.2 → 환전 · 송금(그때 스크롤은 끝 2076 보다 30 위 2046.5 — '맨 아래 닿음' 이 아니다). 문턱 [641.2, 720.5) 안의
 *      탭바 윗변(스크롤 영역 아래 − 탭바 75 = 화면 677)을 쓴다 → 이 화면 문턱 scrollTop 2010.7.
 *   2) 아니면 섹션 시작(띠 밑변)이 칩 줄 밑변 선(122.5)에 닿거나 위로 올라간 마지막 섹션 — 예금: #3301(167.084초) scrollTop 962.7 꺼짐 ·
 *      #3302(167.134초) 1050.8 켜짐 (이 화면 문턱 983.4) · 적금: #3325(168.286초) 1510.5 꺼짐 · #3326(168.319초) 1628.1 켜짐 (문턱 1593.1).
 *      맨 위로 되돌아갈 때(170.07~170.45초)도 같은 문턱으로 적금 → 예금 → 입출금(빠른 플링에서 한 프레임 늦은 것 — #3378 874.1 에서 아직
 *      예금 — 은 앱 그리기 지연으로 보고 따라 하지 않는다). 같은 플링의 #3381(170.423초, 스크롤 115.5)에서 칩 줄과 남색 상태바가 아직
 *      보이는 것(이 화면은 드러남 문턱 158.9 아래라 숨김 — SolProductSubTabs/ChipRow 공용 진행도)도 바로 앞 프레임 상태가 한 장 남은
 *      것(속도 약 4800~7800 px/s, 다음 #3382 에서 둘 다 사라짐)이라 따라 하지 않는다.
 */
function activeGroup(root: HTMLElement, scroller: HTMLElement): GroupKey {
  const sr = scroller.getBoundingClientRect()
  const visibleBottom = sr.bottom - (parseFloat(getComputedStyle(scroller).paddingBottom) || 0)
  const lastKey = GROUPS[GROUPS.length - 1].key
  const lastBoxes = root.querySelectorAll<HTMLElement>(`[data-forex-group="${lastKey}"] .sol-product-section__ctabox`)
  const lastBox = lastBoxes[lastBoxes.length - 1]
  if (lastBox && lastBox.getBoundingClientRect().bottom <= visibleBottom + 0.01) return lastKey
  const line = sr.top + CHIP_ROW_BOTTOM
  let current: GroupKey = GROUPS[0].key
  for (const g of GROUPS) {
    const el = root.querySelector<HTMLElement>(`[data-forex-group="${g.key}"]`)
    if (el && el.getBoundingClientRect().top + GROUP_TOP_INSET[g.key] <= line + 0.01) current = g.key
  }
  return current
}

/** 캐러셀 자동 넘김 간격 — 공용 기본값과 같은 3000(첫 렌더 159.225 → 162.246초 자동 넘김 시작 = +3.02초) */
const CAROUSEL_AUTOPLAY_MS = 3000

/**
 * 캐러셀이 스크롤 영역(.sol-tab-layout__body 상자)과 한 줄이라도 겹치는지 — 겹치지 않는 동안은 autoplayMs 0 으로 자동 넘김을 멈춘다.
 * SolProductCarousel 은 autoplayMs 가 바뀌면 타이머 effect 정리 때 남은 시간(remainingRef)을 남기고, 다시 켜지면
 * min(남은 시간, 간격)으로 이어서 센다 → '화면 밖에서는 멈추고, 돌아오면 남은 시간부터'.
 * 영상 근거(첫 렌더 #3150 159.225초 기준, 내용 스크롤은 프레임마다 이 화면 렌더에 맞춰 잰 값):
 *   - 자동 넘김 +3.02초(#3197 162.145 정지 → #3198 162.246 이동 시작) · 손가락 넘김 +4.7초 · 자동 넘김 +6.03초(3→1, ≈165.254초 —
 *     세로로 끄는 중이지만 캐러셀은 보임: #3254 165.265초 스크롤 262.2, 캐러셀은 내용 y 213.4~437.15).
 *   - 그 뒤 캐러셀이 스크롤 영역 위로 나간다(#3273 165.900초 432.2 → #3274 165.933초 472.6).
 *   - 맨 위로 돌아오는 플링에서 다시 들어오고(#3380 170.372초 359.6), #3382(170.455초)부터 이 탭의 마지막 정지 #3393–#3397
 *     (170.822~171.373초, 캐러셀 칸 프레임 차 ≤ 0.2)까지 1/3 그대로 — 쉬지 않고 돌았다면 +9.0초(168.2)에 2/3, +12.0초(171.2)에
 *     3/3 으로 넘어갔어야 한다. 이어서 세면 다음 넘김은 170.372 + (168.25 − 165.92) ≈ 172.7초로 이 탭 장면이 끝난(171.4초) 뒤라
 *     영상과 모순 없다.
 * 문턱(얼마나 보여야 '보임'인지)은 영상으로 가를 수 없다(나갈 때 165.900~165.933초 사이, 돌아온 뒤 1/3 이 계속 보임) → 스크롤 영역과
 * 겹치는지(IntersectionObserver 기본 문턱 0 과 같은 뜻)로 둔다.
 */
function carouselOnScreen(root: HTMLElement, scroller: HTMLElement): boolean {
  const el = root.querySelector<HTMLElement>('.sol-product-carousel')
  if (!el) return true
  const sr = scroller.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return r.bottom > sr.top && r.top < sr.bottom
}

export default function SolProductForex() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('deposit')
  const [carouselLive, setCarouselLive] = useState(true)

  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      setActive(activeGroup(root, scroller))
      setCarouselLive(carouselOnScreen(root, scroller))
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

  useShellBottomTone(rootRef)

  // 칩: 눌린 적 없음 → disabled(같은 밝기, 클릭 무시). 활성 표시는 스크롤 스파이
  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label, disabled: true, icon: chipIcon(g.key, g.key === active) }))
  // 타일: 눌린 적 없음 → onSelect 없이(전부 비활성)
  const tiles: SolProductTile[] = GROUPS.map((g) => ({ key: g.key, label: g.label, icon: art(TILE_ART[g.key]) }))

  return (
    <div className="sol-screen sol-product-page sol-product-forex" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="forex" sticky />
      <SolProductChipRow sticky more chips={chips} active={active} onSelect={() => {}} ariaLabel="외환 상품 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="외환 상품 종류" />
      <SolProductCarousel slides={SLIDES} autoplayMs={carouselLive ? CAROUSEL_AUTOPLAY_MS : 0} ariaLabel="외환 탭 프로모션" />

      <div data-forex-group="deposit">
        <SolProductSection
          look="list"
          afterBanner
          title="입출금"
          count={4}
          leading={art('product-forex.lead-deposit')}
          ctas={DEPOSIT_CTAS}
          items={DEPOSIT_ITEMS}
        />
      </div>
      <div data-forex-group="time">
        <SolProductSection look="list" separator title="예금" count={3} leading={art('product-forex.lead-time')} ctas={TIME_CTAS} items={TIME_ITEMS} />
      </div>
      <div data-forex-group="installment">
        <SolProductSection
          look="list"
          separator
          title="적금"
          count={3}
          leading={art('product-forex.lead-installment')}
          ctas={INSTALLMENT_CTAS}
          items={INSTALLMENT_ITEMS}
        />
      </div>
      <div data-forex-group="exchange">
        <SolProductSection look="list" separator title="환전 · 송금" leading={art('product-forex.lead-exchange')} ctas={EXCHANGE_CTAS} />
      </div>
      {/* 탭 끝 띠(#0f1727) — 맨 아래 정지 화면에 글 없이 띠만 보인다(CSS 머리 주석) */}
      <div className="sol-product-forex__footer" aria-hidden="true" />
    </div>
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-forex-bottom 을 단다(언마운트 때 지움; SolProductSubTabs 의 data-sol-product-navy 상태바 계약과 같은 방식, :has() 안 씀).
 * 근거(CSS 주석): 영상 외환 탭 전 구간(160.4·165.7·168.7·170.0초)에서 탭바 알약 밖 · 내비바 칸이 #0a0f1c — 셸 기본(순검정)과 다르다.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-forex-bottom', '')
    return () => shell.removeAttribute('data-sol-product-forex-bottom')
  }, [rootRef])
}
