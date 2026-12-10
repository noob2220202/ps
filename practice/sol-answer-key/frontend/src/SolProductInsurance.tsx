// SolProductInsurance — 모든상품 메가메뉴 > 보험 탭 루트 ('/product/insurance', 탭바 있음). v2 공용 크롬·섹션 + 영상 크롭 그림.
//   데이터: megamenu_data/pension_insurance.json '보험' 파트 원문(영상 191.4~200.07초; 200.135초부터 혜택 화면).
//   영상 글과 다른 곳은 영상 글을 따르고 그 자리에 근거를 적었다.
//   그림: 일반 아이콘 = 영상 크롭(SolArt 'product-insurance.*', spec/product-insurance.assets.json). 캐러셀 그림(프로모) · 띠 그림(서류 위
//   브랜드 표식) · '노후대비' 아이콘(사람 얼굴) = 중립 대체(SolProductInsuranceNeutral.tsx, 스펙 kind 'neutral' · mask — 비교에서 뺀다).
//
//   구조(위→아래, 공용 컴포넌트 머리 주석의 권장 배치 그대로):
//     SolProductTitleBar(비-sticky) → SolProductSubTabs sticky(v2 남색 진행도 + 상태바) → SolProductChipRow sticky(칩 2, more 없음 —
//     흐름 공간 0, 진행도 1 에서 나타남) → SolProductChipRow segmented('신한은행 | 신한라이프') → SolProductTileGrid(타일 2) →
//     InsuranceCarousel(SolProductCarousel 3장 + 자동 넘김 박자) → 섹션 2개(look='list', 화살표 목록):
//       보장 7(afterBanner · CTA 박스 2행 · 7행 · 리스트 뒤 띠 '서비스 안내')
//       저축 투자 3(띠 뒤 · 같은 CTA 박스 2행 · 3행)
//     세로 간격 일부와 크롭 자리는 보험 영상에서 다시 재어 탭 CSS 에서 덮어쓴다(SolProductInsurance.css — 공용 파일은 그대로).
//     → 규제 고지 풋터(띠 #0f1727).
//
//   동작 — 영상에서 실제로 일어난 것만:
//     - 캐러셀: 손가락 끌기(192.85~193.4초 1→2)와 3초 자동 넘김(2→3 시작 #3908 194.399초 ~ #3909 194.448초 = 첫 렌더 #3852 191.378초
//       + 3.02~3.07초). 자동 넘김 박자는 탭이 공용 캐러셀의 autoplayMs 로 맞춘다(InsuranceCarousel 주석):
//         · 손가락을 대고 있던 시간(#3888 192.947초 첫 움직임 ~ 193.06~193.10초 뗌, 약 0.15초)은 박자를 늦추지 않는다 — 공용 타이머는
//           누르는 동안 멈추므로 뗀 뒤 그만큼 당긴다.
//         · 캐러셀이 sticky 줄(서브탭 + 칩 줄, 화면 146.5) 밑으로 가려진 동안은 넘기지 않고, 다시 보이면 처음부터 3000 을 센다.
//           영상: 196.4초쯤(내용 스크롤 387 넘음 — 패널 문서 밑변 533.55 − 146.5) 가려졌다가 198.95~199.1초 맨 위로 돌아온 뒤
//           #4035–#4041(199.669~200.069초)까지 3/3 그대로(첫 렌더부터 셌다면 197.378초에 3→1). 다시 보인 뒤 규칙은 저축 탭
//           (SolProductSavings.tsx 머리 — 100.48초 가려짐 → 112.42초 다시 보임 → 113.62초까지 넘김 없음)과 같다.
//     - 세로 스크롤에 묶인 서브탭 남색·상태바·sticky 칩 줄 등장(196.066→196.099초) — SolProductSubTabs/ChipRow 자동.
//     - 활성 칩 = 스크롤 위치(스크롤 스파이, 규칙은 activeGroup 주석): 197.884초 끝까지 플링하며 '저축 투자', 198.918초 맨 위로
//       플링하며 '보장'. 두 번 다 손가락 플링(끝/맨 위에서 늘어남이 생겼다 풀림)이고 칩을 누른 프레임이 없다.
//     - 칩·타일·토글·⌄·제목 ⌄·장바구니·행·CTA·띠 링크·풋터 링크는 영상에서 눌리지 않았다 → 보이되 비활성(같은 밝기, 클릭 무시).
//       토글은 '신한은행' 이 내내 켜져 있고 '신한라이프' 는 한 번도 눌리지 않았다(JSON importantCaveat — 그 내용을 지어내지 않음).
//       두 칸 모두 aria-disabled(켜진 '신한은행' 도 눌린 적이 없다 — 공용 ChipRow 는 aria-disabled 칸에서 cursor 만 바꾼다).
import './SolProductInsurance.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel, { type SolProductCarouselSlide } from './SolProductCarousel.tsx'
import SolProductSection, { type SolProductCtaBlock, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'
import { InsuranceBandGuideNeutral, InsuranceItemRetireNeutral, InsurancePromoArtNeutral } from './SolProductInsuranceNeutral.tsx'

type GroupKey = 'cover' | 'saving'

/** 타일 2 · 칩 2 · 섹션 2 가 같은 순서·같은 글(191.6초 타일, 196.5초 칩 줄, 섹션 제목) */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'cover', label: '보장' },
  { key: 'saving', label: '저축 투자' },
]

/** SolArt 그림 <img> (제 크기 — 슬롯이 자리를 정한다) */
function art(k: SolArtKey) {
  return <img {...solArtImg(k)} />
}

/* ───────────────────────── 데이터 (pension_insurance.json '보험' 원문) ───────────────────────── */

/** 공급자 토글 — 영상 내내 '신한은행' 켜짐, 두 칸 다 눌린 적 없음(JSON providerToggle.selectedThroughoutVideo) → 둘 다 비활성 */
const PROVIDERS: SolProductChip[] = [
  { key: 'bank', label: '신한은행', disabled: true },
  { key: 'life', label: '신한라이프', disabled: true },
]

/** 캐러셀 그림 — 3장 모두 같은 그림(JSON 'identical … graphic', 스펙 promo-art notes 같은 자리 평균차 0.75–1.08). 프로모 그림이라
 *  중립 대체. 그림 칸(패널 기준 x 224–360 · y 0–186.8) 안 자리 = 스펙 cssBox (237.5, 351.5) − 패널 (224, 253.4) = (13.5, 98.1) */
const PROMO_ART = <InsurancePromoArtNeutral style={{ position: 'absolute', left: 237.5 - 224, top: 98.1 }} />

/**
 * SOLmate 추천상품 3장 — JSON topPromoCarousel 은 3장 모두 badge 'SOLmate 추천상품' 이지만 영상은 1장째에만 라벨이 있다
 * (191.4~192.8초 1/3 라벨 줄 있음 · 193.5~194.2초 2/3 · 195.2~195.9초 3/3 첫 줄이 바로 제목 — 패널 윗변 → 제목 첫 줄 잉크가 라벨 없는
 * 자리). 줄바꿈·글자도 영상 그대로:
 *   1/3 제목 3줄 '가입 후 5년 유지 시,' / '최저계약자적립액 보장' / '(1종 보증형限)' (191.6초), 부제 '삼성' / '플래티넘행복연금보험(B2601)' /
 *       '(거치형, 무배당)' — 셋째 줄은 글 칸 아래 끝에서 잘린다(SolProductCarousel 머리 주석 191.8초; JSON '(거치형 무배당)' 은 쉼표 유실).
 *   2/3 '필드 위 걱정없이 실력발휘 준비!' 는 '…실력발휘' / '준비!' 로 저절로 줄바꿈(194.0초), 둘째 줄 '스윙도 보험료도 가볍게'.
 *   3/3 '안전한 여행을 위한' / '출국 전 필수품 !' — 영상은 '필수품' 과 '!' 사이에 띄어쓰기가 있다(195.5초, JSON 은 붙여 씀).
 */
const SLIDES: SolProductCarouselSlide[] = [
  {
    key: 'pension-annuity',
    label: 'SOLmate 추천상품',
    headline: '가입 후 5년 유지 시,\n최저계약자적립액 보장\n(1종 보증형限)',
    subtitle: '삼성\n플래티넘행복연금보험(B2601)\n(거치형, 무배당)',
    image: PROMO_ART,
  },
  {
    key: 'mini-golf',
    headline: '필드 위 걱정없이 실력발휘 준비!\n스윙도 보험료도 가볍게',
    subtitle: '신한 쏠편한 미니골프보험',
    image: PROMO_ART,
  },
  {
    key: 'travel',
    headline: '안전한 여행을 위한\n출국 전 필수품 !',
    subtitle: '신한 쏠편한 해외여행보험',
    image: PROMO_ART,
  },
]

/** 두 섹션 앞에 똑같이 반복되는 CTA 박스 2행(JSON leadingCTAs — 헤더 숫자에 안 들어감). 두 박스 바탕이 같아(#1a1f33) 같은 크롭 */
const QUICK_LINKS: SolProductCtaBlock[] = [
  {
    rows: [
      { icon: art('product-insurance.cta-tax'), title: '비과세 한도 알아보기', subtitle: '보험관련 세금혜택 확인하기' },
      { icon: art('product-insurance.cta-scale'), title: '나에게 맞는 보험 찾기', subtitle: '보험사별, 유형별 보험 상품 검색' },
    ],
  },
]

/** 보장 7 — 7행 모두 부제 없음(JSON notes 'ONLY an icon + name + chevron') */
const COVER_ITEMS: SolProductItem[] = [
  { icon: art('product-insurance.item-injury'), name: '상해' },
  { icon: art('product-insurance.item-cancer'), name: '암.건강' },
  { icon: art('product-insurance.item-dementia'), name: '치매' },
  { icon: art('product-insurance.item-tooth'), name: '치아' },
  { icon: art('product-insurance.item-travel'), name: '여행자' },
  { icon: art('product-insurance.item-loan-repay'), name: '대출상환' },
  { icon: art('product-insurance.item-golf'), name: '골프' },
]

/** 보장 리스트 뒤 띠 — JSON trailingCTA '보험, 가입절차와 이용안내 확인하기' 는 영상에서 '…이용안내' / '확인하기' 두 줄(197.0초) */
const COVER_AFTER: SolProductCtaBlock[] = [
  { variant: 'band', title: '보험, 가입절차와 이용안내\n확인하기', link: '서비스 안내', art: <InsuranceBandGuideNeutral /> },
]

/** 저축 투자 3 — '변액' 만 부제(JSON notes) */
const SAVING_ITEMS: SolProductItem[] = [
  { icon: art('product-insurance.item-variable'), name: '변액', subtitle: '1일 1회 적합성 진단 후, 상품 확인가능해요' },
  { icon: <InsuranceItemRetireNeutral />, name: '노후대비' },
  { icon: art('product-insurance.item-tax-deduct'), name: '세액공제' },
]

/* ───────────────────────── 칩 · 타일 그림 ───────────────────────── */

/** 칩 아이콘 — 켜짐(흰 알약)/꺼짐(어두운 알약) 바탕이 구워진 크롭 두 벌 */
const CHIP_ART: Readonly<Record<GroupKey, { on: SolArtKey; off: SolArtKey }>> = {
  cover: { on: 'product-insurance.chip-cover-on', off: 'product-insurance.chip-cover-off' },
  saving: { on: 'product-insurance.chip-saving-on', off: 'product-insurance.chip-saving-off' },
}

const TILE_ART: Readonly<Record<GroupKey, SolArtKey>> = {
  cover: 'product-insurance.tile-cover',
  saving: 'product-insurance.tile-saving',
}

const LEAD_ART: Readonly<Record<GroupKey, SolArtKey>> = {
  cover: 'product-insurance.lead-cover',
  saving: 'product-insurance.lead-saving',
}

/* ───────────────────────── 스크롤 스파이 ───────────────────────── */

/** 칩 줄 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 줄 68 = 122.5, 화면 y 146.5) */
const CHIP_ROW_BOTTOM = 54.5 + 68

/**
 * 활성 칩 규칙 — 섹션 '시작'(그 섹션 상자 윗변)이 칩 줄 밑변 선(122.5)에 닿거나 위로 올라가면 그 섹션, 아니면 앞 섹션.
 * 영상(프레임별 내용 위치 → 이 화면 scrollTop 으로 환산, 근거는 SolProductInsurance.css 머리 '스크롤 스파이'):
 *   아래로: #3981(197.834초) 보장 · #3982(197.884초) 저축 투자. 위로: #4012(198.885초) 저축 투자 · #4013(198.918초) 보장.
 */
function activeGroup(root: HTMLElement, scroller: HTMLElement): GroupKey {
  const line = scroller.getBoundingClientRect().top + CHIP_ROW_BOTTOM
  let current: GroupKey = GROUPS[0].key
  for (const g of GROUPS) {
    const el = root.querySelector<HTMLElement>(`[data-insurance-group="${g.key}"]`)
    if (el && el.getBoundingClientRect().top <= line + 0.01) current = g.key
  }
  return current
}

export default function SolProductInsurance() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('cover')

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
    <div className="sol-screen sol-product-page sol-product-insurance" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="insurance" sticky />
      <SolProductChipRow sticky chips={chips} active={active} onSelect={() => {}} ariaLabel="보험 상품 종류" />
      <SolProductChipRow variant="segmented" chips={PROVIDERS} active="bank" onSelect={() => {}} ariaLabel="보험 판매 회사" />
      <SolProductTileGrid tiles={tiles} ariaLabel="보험 상품 종류" />
      <InsuranceCarousel />

      <div data-insurance-group="cover">
        <SolProductSection
          look="list"
          afterBanner
          title="보장"
          count={7}
          leading={art(LEAD_ART.cover)}
          chevron
          ctas={QUICK_LINKS}
          items={COVER_ITEMS}
          ctasAfter={COVER_AFTER}
        />
      </div>
      <div data-insurance-group="saving">
        <SolProductSection look="list" title="저축 투자" count={3} leading={art(LEAD_ART.saving)} chevron ctas={QUICK_LINKS} items={SAVING_ITEMS} />
      </div>

      {/* 규제 고지 풋터 — 공개 법정 고지(회사 단위 등록번호, JSON privacyNote). 링크는 눌린 적 없음 → 보이되 비활성 */}
      <footer className="sol-product-insurance__footer">
        <button type="button" className="sol-product-insurance__footer-link" aria-disabled="true">
          보험대리점 등록증
          <span className="sol-product-insurance__footer-chev" aria-hidden="true">
            {art('product-insurance.footer-chev')}
          </span>
        </button>
        <p className="sol-product-insurance__footer-line">판매회사 신한은행</p>
        <p className="sol-product-insurance__footer-line">보험대리점 등록번호 2003098011</p>
      </footer>
    </div>
  )
}

/* ───────────────────────── 캐러셀 자동 넘김 박자 ───────────────────────── */

/** 자동 넘김 간격 — 공용 캐러셀 기본값과 같다(영상 2→3 = 첫 렌더 + 3.02~3.07초) */
const AUTOPLAY_MS = 3000
/** 공용 캐러셀이 받는 가장 짧은 간격(SolProductCarousel: Math.max(autoplayMs, SLIDE_MS 750 + 100)) */
const MIN_INTERVAL_MS = 850
/** 계획한 넘김 뒤 다시 계획하기까지 기다리는 시간 — 공용 타이머가 먼저 넘기게 */
const AFTER_FIRE_MS = 60
/** 같은 박자로 보는 허용 오차(ms) */
const BEAT_TOL_MS = 8

/**
 * 공용 캐러셀 자동 넘김 타이머의 거울(SolProductCarousel 의 자동 넘김 useEffect 와 같은 규칙):
 * 켜짐(autoplayMs > 0 이고 손가락을 안 대고 있음) 동안만 남은 시간이 줄고, 0 이 되면 넘기고 간격(interval)부터 다시 센다.
 * 꺼질 때 남은 시간을 rest 에 남기고, 다시 켜지면 min(rest, interval) 뒤에 넘긴다.
 */
interface SharedAutoplayTimer {
  running: boolean
  interval: number
  started: number
  duration: number
  rest: number
}

function timerRest(t: SharedAutoplayTimer, now: number): number {
  if (!t.running) return t.rest
  const e = now - t.started
  return e < t.duration ? t.duration - e : t.interval - ((e - t.duration) % t.interval)
}

function timerSet(t: SharedAutoplayTimer, run: boolean, interval: number, now: number) {
  if (t.running && run && t.interval === interval) return
  if (t.running) {
    t.rest = timerRest(t, now)
    t.running = false
  }
  if (run) {
    t.duration = Math.min(Math.max(0, t.rest), interval)
    t.started = now
    t.interval = interval
    t.running = true
  }
}

/**
 * SOLmate 추천상품 캐러셀 + 자동 넘김 박자(머리 주석 '동작' 근거). 영상의 박자 = 보이는 동안 3000 마다(첫 렌더 또는 다시 보인
 * 때부터), 손가락을 대고 있어도 박자는 그대로, sticky 줄 밑으로 가려지면 멈춤. 공용 캐러셀은 누르는 동안 타이머를 멈추고 가려져도
 * 계속 돌므로, 탭이 위 거울로 공용 타이머의 남은 시간을 따라가며 autoplayMs 를 바꿔 다음 넘김을 영상 박자(due)에 맞춘다:
 *   남은 시간 = due 까지  → 그대로(평소 — 3000 켜 둔 채 아무것도 안 함)
 *   남은 시간 < due 까지  → 끄고, due − 남은 시간 에 3000 으로 켠다(가려졌다 다시 보일 때)
 *   남은 시간 > due 까지  → 간격을 due 까지로 줄여 켜고(최소 850), 넘긴 뒤 위 둘째 줄로 3000 박자에 돌아온다(손가락을 뗀 뒤)
 * 손가락을 대고 있는 동안 박자가 돌아오면(영상에 없는 경우) 그 넘김은 건너뛰고 다음 박자에 넘긴다.
 * 가려짐 = 캐러셀 상자가 스크롤 컨테이너 윗변 + 122.5(sticky 칩 줄 밑변, 화면 146.5) 아래에 한 줄도 안 보임 — 저축 탭과 같은 선.
 * 실측(Playwright, 영상 시간표 그대로 재현 — 56 끌기 T+0.53~1.49 · 쓸기 T+1.55~1.88 · 382/719/1074/끝 T+4.62/5.25/5.88/6.47 · 맨 위 T+7.34):
 *   2→3 움직임 시작 T+2.99~3.006(영상 #3908~#3909 = T+3.021~3.070; 공용 그대로면 T+3.28), 그 뒤 T+10 까지 넘김 없음 → T+8.29 · 8.69
 *   (영상 #4035 · #4041) 3/3. 손가락 1초 누름(T+1.0~2.0): 2→3 T+3.003. 가렸다(T+1.5) 다시 보임(T+4.0): 다음 넘김 T+7.06.
 */
function InsuranceCarousel() {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [autoplayMs, setAutoplayMs] = useState(AUTOPLAY_MS)

  useEffect(() => {
    const el = wrapRef.current
    const scroller = el?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!el || !scroller || typeof IntersectionObserver === 'undefined') return
    const start = performance.now()
    // 마운트 때 공용 타이머는 3000 으로 막 시작했다(자식 효과가 먼저 돈다)
    const timer: SharedAutoplayTimer = { running: true, interval: AUTOPLAY_MS, started: start, duration: AUTOPLAY_MS, rest: AUTOPLAY_MS }
    let ms = AUTOPLAY_MS
    let visible = true
    let holdId: number | null = null
    let phase = start
    let wake = 0

    const apply = (next: number, now: number) => {
      if (next === ms) return
      ms = next
      timerSet(timer, ms > 0 && holdId === null, Math.max(ms, MIN_INTERVAL_MS), now)
      setAutoplayMs(next)
    }
    const plan = () => {
      window.clearTimeout(wake)
      const now = performance.now()
      if (!visible) {
        apply(0, now)
        return
      }
      if (holdId !== null) return
      const due = phase + Math.max(1, Math.ceil((now - phase + BEAT_TOL_MS) / AUTOPLAY_MS)) * AUTOPLAY_MS
      const lead = due - now
      const rest = timerRest(timer, now)
      let next: number
      if (Math.abs(rest - lead) <= BEAT_TOL_MS) {
        apply(AUTOPLAY_MS, now)
        if (timer.interval === AUTOPLAY_MS) return
        next = due + AFTER_FIRE_MS
      } else if (rest < lead) {
        apply(0, now)
        next = due - rest
      } else {
        apply(Math.max(lead, MIN_INTERVAL_MS), now)
        next = now + timerRest(timer, now) + AFTER_FIRE_MS
      }
      wake = window.setTimeout(plan, Math.max(0, next - performance.now()))
    }

    // 손가락 — 공용 캐러셀과 같은 조건(패널 안, 버튼 밖에서 누름 → 같은 pointerId 를 떼거나 취소할 때까지)
    const onDown = (e: PointerEvent) => {
      const t = e.target instanceof Element ? e.target : null
      if (!t?.closest('.sol-product-carousel__viewport') || t.closest('button')) return
      holdId = e.pointerId
      window.clearTimeout(wake)
      timerSet(timer, false, timer.interval, performance.now())
    }
    const onUp = (e: PointerEvent) => {
      if (holdId === null || e.pointerId !== holdId) return
      holdId = null
      timerSet(timer, ms > 0, Math.max(ms, MIN_INTERVAL_MS), performance.now())
      plan()
    }
    const io = new IntersectionObserver(
      (entries) => {
        const v = entries[entries.length - 1].isIntersecting
        if (v === visible) return
        visible = v
        if (v) phase = performance.now()
        plan()
      },
      { root: scroller, rootMargin: `-${CHIP_ROW_BOTTOM}px 0px 0px 0px` },
    )
    io.observe(el)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    return () => {
      window.clearTimeout(wake)
      io.disconnect()
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <div ref={wrapRef}>
      <SolProductCarousel slides={SLIDES} autoplayMs={autoplayMs} ariaLabel="SOLmate 추천상품" />
    </div>
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-insurance-bottom 을 단다(언마운트 때 지움; SolProductSubTabs 의 data-sol-product-navy 상태바 계약과 같은 방식, :has() 안 씀).
 * 근거(CSS 주석): 영상 보험 탭 전 구간에서 탭바 알약 밖 · 내비바 칸이 (10,15,28) — 셸 기본(순검정)과 다르다.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-insurance-bottom', '')
    return () => shell.removeAttribute('data-sol-product-insurance-bottom')
  }, [rootRef])
}
