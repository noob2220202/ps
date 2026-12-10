// SolProductSubTabs — 상품(모든상품 메가메뉴) 9탭 공용 카테고리 서브탭 줄
//   (발견/입출금/저축/카드/대출/외환/투자/퇴직연금/보험) — 가로 스크롤 + 활성 탭 자동 스크롤(+ v2: 스크롤에 묶인 남색 배경).
//
//   ■ v1 과 v2 — 어느 쪽이 그려지나
//     v2 전용 prop(sticky · stuckTone) 중 하나라도 넘기면 v2, 없으면 v1 이다.
//       v1  <SolProductSubTabs active="deposit" />  — v1 파일의 DOM·CSS·동작 그대로: 자연 높이 61.6(패딩 14 + 탭 2+21.6+16 + 패딩 8),
//           라벨 17.5px/500 · 활성 700, 간격 26, 배경 투명(소비 화면 sticky 래퍼가 칠함), 활성 탭 scrollIntoView(inline center).
//           기존 9개 탭 소비 화면(칩 래퍼 top:61.6px · scroll-margin-top:112px 하드코딩)이 그대로 맞는다. 남색·상태바는 건드리지 않는다.
//       v2  <SolProductSubTabs active="deposit" sticky />                    // 권장: 이 줄 자체가 position:sticky; top:0
//           <SolProductSubTabs active="deposit" sticky={false} />            // v2 모양을 바깥 sticky 래퍼 안에서(진행도 계산은 그대로 동작)
//           <SolProductSubTabs active="discover" sticky stuckTone="black" />
//
//   ■ API
//       active:     SolProductSubTabKey — 활성 탭. 누르면 그 탭 고정 경로로 navigate(path, { replace: true }). (v1·v2)
//       sticky?:    boolean — (v2) 넘기면 v2. true 면 nav 자체가 sticky(top 0, z-index 5), false 면 소비 화면이 sticky 래퍼로 감싼다.
//       stuckTone?: 'navy' | 'black' — (v2) 진행도 1 에서의 배경. 기본값은 active 로 정해진다: 발견('discover')만 'black'
//                   (남색 없음, 상태바도 안 건드림), 나머지 8탭은 'navy'(#0f1727) — 영상 실측 그대로라 보통 안 넘긴다.
//       className?: string — nav 에 덧붙일 클래스. (v1·v2)
//     CSS 변수 --sol-product-subtabs-h (54.5px, :root 에 정의) — v2 줄의 높이(v2 sticky 칩 로우의 top 으로 쓰인다). v1 줄은 61.6.
//
//   ■ 권장 배치(v2) — 같은 스크롤 컨테이너(.sol-tab-layout__body) 안, 화면 루트 바로 밑에 흐름대로:
//     <SolProductTitleBar />                                   // 비-sticky, 56.25
//     <SolProductSubTabs active="deposit" sticky />
//     <SolProductChipRow sticky more chips={…} active={…} onSelect={…} />   // 흐름 공간 0, 진행도 1 에서 나타남(ChipRow 주석)
//     {보험만: <SolProductChipRow variant="segmented" … />}
//     <SolProductTileGrid tiles={…} />                         // data-reveal-height 를 이 컴포넌트가 읽는다
//     <SolProductCarousel slides={…} />
//     …섹션들
//     칩으로 섹션에 점프하는 화면은 섹션 scroll-margin-top 을 v2 기하(서브탭 54.5 + 칩 로우 68 = 122.5)로 잡는다(v1 의 112 아님).
//
//   ■ 상태바 남색 계약(v2) — 상태바(.sol-shell > .sol-statusbar, 스크롤 영역 밖 24px)도 서브탭과 같은 진행도로 남색이 된다.
//     이 컴포넌트가 남색 톤일 때 .sol-shell 에 data-sol-product-navy 속성과 --sol-product-statusbar-navy(0..1) 를 적고,
//     이 파일 CSS 의 '.sol-shell[data-sol-product-navy] > .sol-statusbar' 규칙이 칠한다(:has() 를 쓰지 않아 Chromium 105 미만
//     WebView 에서도 동작). 언마운트하거나 톤이 검정으로 바뀌면 둘 다 지운다. 셸·상태바 쪽은 아무것도 할 필요 없다.
//
//   ■ 남색 진행도 p (0..1, v2) — 영상에서 서브탭 배경은 '붙는 순간'이 아니라 스크롤 양에 묶여 검정 → 남색으로 서서히 바뀌고,
//   p 가 1 이 되는 바로 그 프레임에 sticky 칩 로우가 한 번에(페이드 없이) 나타난다. 상태바(24px)도 같은 p 로 같이 바뀐다.
//     p = 0                                  서브탭이 아직 안 붙었을 때
//     p = 1 − gap / span                     붙은 뒤: gap = (타일 그리드 윗변 + data-reveal-height) − 서브탭 아랫변,
//                                            span = 안 붙었을 때의 gap(= 서브탭과 그리드 사이 요소 높이 + reveal 높이)
//     등장(revealed) = 붙음 && gap ≤ 0.25     → 스크롤 컨테이너에 data-sol-product-revealed 속성(ChipRow 자동 모드가 읽음)
//   타일 그리드가 없으면(v1 소비 화면) p = 붙음 ? 1 : 0. 리렌더 없이 rAF 한 번에 DOM 만 바꾼다:
//     nav 의 --sol-product-subtabs-navy, .sol-shell 의 --sol-product-statusbar-navy · data-sol-product-navy(위 계약),
//     스크롤 컨테이너의 data-sol-product-revealed. 언마운트하면 전부 지운다.
//   마운트할 때 스크롤 컨테이너를 맨 위(scrollTop 0)로 돌린다 — 탭 틀(SolTabLayout)의 스크롤 영역은 탭끼리 공유되는데,
//   영상의 9탭 진입 프레임은 전부 맨 위(타이틀 바 보임)이고 라우터 규칙도 '탭을 바꾸면 루트 기본 상태'라서.
//
//   ■ 실측 근거(v2; mm10 프레임 = 576x1280 물리, 논리 360x800 의 1.6배; 좌표는 논리 px, 가장자리는 반값 교차 서브픽셀):
//     - 높이 54.5: 72.0초 줄 윗변 80.25(타이틀 바 밑) ~ 구분선 아래끝 134.75, 83.5초 붙은 상태 24 ~ 78.6.
//     - 구분선: 줄 맨 아래 1px 가로 전체, 색 ≈(24,30,46)=#181e2e (82.0초 물리 213-215행 가중합, 83.5초도 동일).
//     - 밑줄(= 라벨 상자 + 좌우 0.48): 두께 2, 줄 맨 아래(구분선과 겹침), 색 ≈(105,110,129)=#696e81.
//       스크롤 0 에서 발견 19.70-50.79 · 입출금 70.80-116.95 · 저축 136.95-167.99(72.0·82.0·97.0초)
//       → 왼쪽 여백 19.7, 밑줄 사이 20.01·20.00 → 간격 20, 2·3·4글자 밑줄 폭 31.07/46.15/61.16.
//     - 라벨: 17.43px — 글자당 15.05(밑줄 폭 3글자−2글자 15.08 · 4글자−3글자 15.01) = 17.43 × 0.8635(하네스 Pretendard 한글 폭;
//       17.4 는 15.02 라 9탭 누적 −0.72 → 최대 스크롤 163, 끝 탭 밑줄 +0.48~+0.71 이었음).
//       활성 굵기 ≈580(잉크 면적이 w550/w600 사이) 색 ≈(250,250,252), 비활성 굵기 400 색 (130,138,160)=#828aa0.
//       잉크 세로 y100.9-117.1(97.0초 화면) → 상자 위 여백 18.1(하네스 대조), 줄 높이 21.6.
//     - 자동 스크롤: 카드·대출·외환 활성 프레임(114.5·157.0·160.0초) 밑줄이 모두 174.65-205.75 → 활성 라벨 중심을 x190.2 에.
//       양 끝은 0 / 최대값에서 잘림: 투자 177.01-208.05 · 퇴직연금 228.05-289.21 · 보험 309.20-340.30(172.5·188.0·200.0초)
//       = 최대 스크롤 164.2(브라우저는 scrollWidth 를 정수로 잘라 164 — 끝 탭 밑줄 차 0.10~0.14).
//       하네스 9탭 활성 밑줄(이 PC Chromium): 발견 19.69-50.77 · 입출금 70.77-116.91 · 저축 136.91-167.98 · 카드/대출/외환 174.98-206.22
//       (영상 174.65-205.75, +0.33~+0.49) · 투자 177.22 · 퇴직연금 228.30 · 보험 309.50-340.58(영상 +0.2~+0.3).
//       웹폰트가 늦게 오면 라벨 폭이 바뀌므로 활성 탭 크기 변화(ResizeObserver)마다 다시 맞춘다.
//     - 배경: 붙기 전 순검정(9탭 공통). 진행도 1 에서 #0f1727=(15,23,39)(입출금·저축·카드·대출·외환·투자·퇴직연금·보험),
//       발견만 검정 유지. 중간값은 검정과 남색의 선형 혼합(82.920초 (9,12,23) = 0.57 배).
//       진행도 실측(프레임마다 내용 스크롤 양 = 그 프레임 본문을 맨 위 프레임과 세로 정합, 남색 비율 = B 채널/39):
//         대출(그리드 2행 183.4) scroll 102.5 → 0.21 · 122.5 → 0.36 · 140.6 → 0.46 · 158.1 → 0.51 · 176.3 → 0.64 · 198.8 → 0.77
//           (식: 0.25 · 0.36 · 0.46 · 0.55 · 0.65 · 0.78), 274.4 에서 칩 로우와 함께 1(135.33-135.71초, 느린 스크롤 0.38초)
//         입출금 76.9 → 0.2 · 117.5 → 0.57 · 155.0 → 0.95, 189.4 에서 1 + 칩 로우(식 0.20 · 0.60 · 0.96, 82.84-82.99초)
//         카드 86.3 → 0.25 · 139.4 → 0.78(식 0.29 · 0.81) · 저축 81.9 → 0.25 · 114.4 → 0.55(0.25 · 0.57) ·
//         외환 104.4 → 0.42(0.47) · 퇴직연금 154.4 → 0.95(0.96) · 투자 147.5 → 0.49 · 213.75 → 0.90(0.50 · 0.86) ·
//         보험(토글 72 + 그리드 102.63) scroll 137.9 → 0.42 · 214.7 → 0.85(0.47 · 0.91), 247.9 에서 1 + 칩 로우.
//         재확인(보험 방패 타일 아이콘 윗변으로 잰 스크롤): 192.4-195.7초 scroll 55.6 검정(아직 안 붙음, 하네스 0) · 192.1초 70.6 → 0.10
//         (하네스 0.08) · 196.0초 138.1 → 0.46(하네스 0.47 = (7,11,18)), 196.1초 칩 로우와 함께 1 — 상태바도 같은 값(하네스 동일).
//       위로 되돌아가면 같은 식으로 검정으로 돌아간다(입출금 92.765→92.798초 맨 위로 튀어 오른 프레임에서 바로 검정).
//     - 상태바: 진행도와 같은 색(83.5·100.0·166.0·197.0초 (15,23,39), 붙었지만 칩 로우 전인 194.0초는 검정).
import './SolProductSubTabs.css'
import './SolProductFont.css'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

export type SolProductSubTabKey = 'discover' | 'deposit' | 'savings' | 'card' | 'loan' | 'forex' | 'invest' | 'pension' | 'insurance'

interface SolProductSubTabDef {
  key: SolProductSubTabKey
  label: string
  /** 탭 루트 경로 — 공유 프리미티브 계약에 명시된 고정 경로 그대로 */
  path: string
}

const SOL_PRODUCT_SUB_TABS: readonly SolProductSubTabDef[] = [
  { key: 'discover', label: '발견', path: '/product/discover' },
  { key: 'deposit', label: '입출금', path: '/product/deposit' },
  { key: 'savings', label: '저축', path: '/product/savings' },
  { key: 'card', label: '카드', path: '/product/card' },
  { key: 'loan', label: '대출', path: '/product/loan' },
  { key: 'forex', label: '외환', path: '/product/forex' },
  { key: 'invest', label: '투자', path: '/product/invest' },
  { key: 'pension', label: '퇴직연금', path: '/product/pension' },
  { key: 'insurance', label: '보험', path: '/product/insurance' },
]

/** 활성 라벨 중심이 올 화면 x — 카드/대출/외환 활성 프레임의 스크롤량에서 역산한 값(머리 주석) */
const ACTIVE_CENTER_X = 190.2
/** 칩 로우 등장 판정 여유(px) — gap 이 이 값 이하이면 그리드(한 줄 기준)가 서브탭 밑으로 다 지나간 것으로 본다 */
const REVEAL_EPSILON = 0.25

export interface SolProductSubTabsProps {
  active: SolProductSubTabKey
  /** (v2) 넘기면 v2. true 면 nav 자체가 position: sticky; top: 0 */
  sticky?: boolean
  /** (v2) 넘기면 v2. 진행도 1 에서의 배경 — 기본: 발견만 'black', 나머지 'navy' */
  stuckTone?: 'navy' | 'black'
  className?: string
}

export default function SolProductSubTabs(props: SolProductSubTabsProps) {
  const isV2 = props.sticky !== undefined || props.stuckTone !== undefined
  return isV2 ? <SubTabsV2 {...props} /> : <SubTabsV1 {...props} />
}

function SubTabButtons({ active, navigate }: { active: SolProductSubTabKey; navigate: ReturnType<typeof useNavigate> }) {
  return SOL_PRODUCT_SUB_TABS.map((tab) => {
    const isActive = tab.key === active
    return (
      <button
        key={tab.key}
        type="button"
        data-key={tab.key}
        className={isActive ? 'sol-product-subtabs__tab sol-product-subtabs__tab--active' : 'sol-product-subtabs__tab'}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => {
          if (!isActive) void navigate(tab.path, { replace: true })
        }}
      >
        {tab.label}
      </button>
    )
  })
}

/** v1 — v1 파일의 DOM·동작 그대로. CSS 는 .sol-product-subtabs:not(.sol-product-subtabs--v2) 로 v1 값 그대로 */
function SubTabsV1({ active, className }: SolProductSubTabsProps) {
  const navigate = useNavigate()
  const scrollerRef = useRef<HTMLElement | null>(null)

  // 활성 탭이 화면 밖(가려진 위치)이면 보이는 위치로 자동 스크롤 — v1 실측(140-162초 구간, 대출/외환 활성 프레임)
  // "앞쪽 탭이 스크롤되어 가려지고 활성 탭은 중간쯤 보이는" 동작을 scrollIntoView(inline:'center') 로 재현.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const activeEl = scroller.querySelector<HTMLElement>(`[data-key="${active}"]`)
    activeEl?.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' })
  }, [active])

  return (
    <nav className={className ? `sol-product-subtabs ${className}` : 'sol-product-subtabs'} aria-label="상품 카테고리 탭" ref={scrollerRef}>
      <SubTabButtons active={active} navigate={navigate} />
    </nav>
  )
}

function findScrollParent(el: HTMLElement): HTMLElement | null {
  const layoutBody = el.closest<HTMLElement>('.sol-tab-layout__body')
  if (layoutBody) return layoutBody
  let p = el.parentElement
  while (p) {
    const oy = getComputedStyle(p).overflowY
    if (oy === 'auto' || oy === 'scroll') return p
    p = p.parentElement
  }
  return null
}

/** 같은 스크롤 컨테이너 안에서 nav 뒤(문서 순서)에 오는 첫 타일 그리드 */
function findTileGrid(nav: HTMLElement, scroller: HTMLElement): HTMLElement | null {
  for (const g of scroller.querySelectorAll<HTMLElement>('.sol-product-tilegrid[data-reveal-height]')) {
    if (nav.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING) return g
  }
  return null
}

function SubTabsV2({ active, sticky = false, stuckTone, className }: SolProductSubTabsProps) {
  const navigate = useNavigate()
  const navRef = useRef<HTMLElement | null>(null)
  const tone = stuckTone ?? (active === 'discover' ? 'black' : 'navy')

  // 탭 화면은 늘 맨 위에서 시작한다(공유 스크롤 영역이 앞 탭의 위치를 들고 있을 수 있음) — 첫 페인트 전에
  useLayoutEffect(() => {
    const nav = navRef.current
    const scroller = nav && findScrollParent(nav)
    if (scroller && scroller.scrollTop !== 0) scroller.scrollTop = 0
  }, [])

  // 활성 탭 자동 스크롤 — 활성 라벨 중심을 x≈190.2 에 두고 [0, 최대] 로 자른다(즉시, 애니메이션 없음).
  // 웹폰트가 늦게 들어오면 라벨 폭이 바뀌어 위치가 어긋나므로, 활성 라벨 크기가 바뀔 때마다 다시 맞춘다.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const activeEl = nav.querySelector<HTMLElement>(`[data-key="${active}"]`)
    if (!activeEl) return
    const center = () => {
      const max = nav.scrollWidth - nav.clientWidth
      const r = activeEl.getBoundingClientRect()
      const nr = nav.getBoundingClientRect()
      // 셸이 transform: scale 로 확대·축소되므로 화면 좌표 차를 CSS px 로 되돌린다
      const scale = nr.width / nav.offsetWidth || 1
      const left = (r.left - nr.left) / scale + nav.scrollLeft
      nav.scrollLeft = Math.max(0, Math.min(max, left + r.width / scale / 2 - ACTIVE_CENTER_X))
    }
    center()
    const ro = new ResizeObserver(center)
    ro.observe(activeEl)
    return () => ro.disconnect()
  }, [active])

  // 남색 진행도·칩 로우 등장·상태바 — 스크롤마다 rAF 한 번(상태 없이 DOM 만 바꿔 리렌더를 피한다). 식은 머리 주석.
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const scroller = findScrollParent(nav)
    if (!scroller) return
    const shell = tone === 'navy' ? nav.closest<HTMLElement>('.sol-shell') : null
    shell?.setAttribute('data-sol-product-navy', '')
    let span: number | null = null
    let grid: HTMLElement | null = null
    let raf = 0
    let lastP = -1
    let lastRevealed: boolean | null = null
    const update = () => {
      raf = 0
      const sTop = scroller.getBoundingClientRect().top
      const nRect = nav.getBoundingClientRect()
      const stuck = nRect.top <= sTop + 0.5 && scroller.scrollTop > 0
      if (!grid?.isConnected) {
        grid = findTileGrid(nav, scroller)
        span = null
      }
      let p: number
      let revealed: boolean
      if (grid) {
        const gap = grid.getBoundingClientRect().top + parseFloat(grid.dataset.revealHeight ?? '0') - nRect.bottom
        if (!stuck) span = gap
        const s = span ?? gap
        p = !stuck ? 0 : s > 0 ? Math.min(1, Math.max(0, 1 - gap / s)) : 1
        revealed = stuck && gap <= REVEAL_EPSILON
        if (revealed) p = 1
      } else {
        p = stuck ? 1 : 0
        revealed = stuck
      }
      if (tone !== 'navy') p = 0
      if (p !== lastP) {
        lastP = p
        nav.style.setProperty('--sol-product-subtabs-navy', p.toFixed(4))
        shell?.style.setProperty('--sol-product-statusbar-navy', p.toFixed(4))
      }
      if (revealed !== lastRevealed) {
        lastRevealed = revealed
        scroller.toggleAttribute('data-sol-product-revealed', revealed)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      scroller.removeAttribute('data-sol-product-revealed')
      shell?.removeAttribute('data-sol-product-navy')
      shell?.style.removeProperty('--sol-product-statusbar-navy')
    }
  }, [tone])

  const cls = ['sol-product-subtabs', 'sol-product-subtabs--v2', sticky ? 'sol-product-subtabs--sticky' : '', className ?? ''].filter(Boolean).join(' ')

  return (
    <nav className={cls} aria-label="상품 카테고리 탭" ref={navRef} data-tone={tone}>
      <SubTabButtons active={active} navigate={navigate} />
    </nav>
  )
}
