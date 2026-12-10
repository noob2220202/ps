// SolProductPension — 모든상품 메가메뉴 > 퇴직연금 탭 루트 ('/product/pension', 하단 탭바 있음). v2 공용 컴포넌트 + 영상 크롭 그림.
//
//   데이터: megamenu_data/pension_insurance.json 의 '퇴직연금' 두 섹션(개인형 IRP 2 · DC 1)을 그대로 옮겼다. JSON 과 영상이 다른 곳은
//   영상 글을 쓴다(아래 '영상과 JSON 이 다른 곳'). 영상 범위 187.2~190.9초(186.9~187.1초는 앞 탭에서 넘어오는 로딩 뼈대, 190.9초부터 보험).
//
//   구조(위 → 아래, 전부 스크롤 컨테이너 .sol-tab-layout__body 안 흐름):
//     SolProductTitleBar                         비-sticky 56.25 (스크롤하면 위로 사라짐)
//     SolProductSubTabs active="pension" sticky  v2 — 남색 진행도·상태바 남색·sticky 칩 로우 등장 계산은 이 컴포넌트 몫
//     SolProductChipRow sticky                   v2 'scroll' 2칩(아이콘) — 흐름 공간 0, 서브탭 진행도 1 에서 한 번에 나타남(188.592초)
//     SolProductTileGrid                         2타일(개인형 IRP · DC) — 둘 다 비활성(영상에서 안 눌림)
//     SolProductCarousel                         1장짜리 배너(컨트롤·자동 넘김 없음) — 그림은 중립 대체
//     SolProductSection look='list' 개인형 IRP 2 afterBanner · 헤더 그림 · CTA 박스 1행(아이콘 왼쪽 희미한 세로선 — CSS) · 그룹 신한은행('>' 있음) / 신한투자증권('>' 없음)
//                                                · 띠 CTA 'IRP · DC 계좌로\n매수 가능한 모든 상품' / '퇴직연금 운용상품몰 >'(190.0초 강제 줄바꿈)
//     SolProductSection look='list' DC 1         띠 뒤(위 여백 기본 37) · 헤더 그림 · '>' 있는 1행
//     끝 띠                                      #0f1727 — 탭 끝 남색 바탕(189.6~190.3초 최대 스크롤, CSS)
//
//   그림(spec/product-pension.assets.json → SolArt 'product-pension.*'): 일반 아이콘(건물·은행·촛대 차트·계기판·IRP 문서+돋보기·'>' 꺾쇠)
//   은 영상 프레임 크롭(solArtImg), 어르신 캐릭터(타일·헤더·칩)와 배너·띠 3D 프로모 그림은 중립 대체(SolProductPensionNeutral —
//   data-sol-art-mask 로 비교에서 빠짐). DC 칩 아이콘은 칩 바탕이 구워진 크롭이라 활성/비활성 두 장(chip-dc-on / chip-dc-off).
//
//   동작 — 영상(186~192초)에서 실제로 일어난 것만:
//     - 188.49~188.76초: 맨 위에서 '개인형 IRP' 목록까지 손가락 끌기 스크롤(타일은 눌리지 않음). 근거: 그 동안 CTA 행 내용(그림·글)만
//       행 가운데를 축으로 약 0.96배로 줄었다가(#3780 188.525초 그림 +2.2 → #3784 +7.4 → #3790 +0.2 frame px, 제목 왼쪽 +2.8 ·
//       오른쪽 −4.0) 돌아온다 — 같은 프레임의 머리·라벨·은행/증권 행·배너·CTA 박스 테두리는 0.0±0.1. 손가락이 CTA 행을 누른 채
//       끈 흔적이고, 189.71~190.06초 DC 행을 누른 채 끈 구간(#3811–#3821)에도 같은 눌림이 보인다. 타일 칸(#3776→#3778)은 변화가
//       없고(mad 0.3~0.4), 움직임은 #3779(188.492초) 1.9 CSS 의 작은 이동으로 시작한다(손가락 끌기 시작 모양 — 프로그램 감속
//       곡선은 시작 속도가 최대). 마지막 이동 5 · 1 frame px 로 멈춘 뒤 뗐으니 플링도 없다 → 타일 2개는 비활성(onSelect 없음).
//       눌림 표시(행 내용 scale)는 행이 공용 SolProductSection 몫이라 여기서 만들지 않는다(공용 요청).
//       칩 로우는 이 스크롤 도중(188.592초, 스크롤 230 — 서브탭 진행도 1) 서브탭 밑에 나타난다(SubTabs/ChipRow 몫).
//     - 189.11~189.23초: 끝까지 플링 → 활성 칩 DC. 190.26초 위로 끌 때 다시 IRP. 스크롤 스파이 규칙은 activeGroup 주석.
//       칩이 2개라 칩 줄은 가로로 넘치지 않는다(자동 가로 스크롤 이동 0).
//     - 190.3~190.9초 맨 위로 돌아간 뒤 서브탭 '보험'(191초부터 보험 탭) — 서브탭 이동은 SolProductSubTabs 몫.
//     안 눌린 컨트롤은 보이되 비활성(같은 밝기, aria-disabled): 타일 2개, 칩 2개(영상에서 한 번도 안 눌림 — 칩 활성은 스크롤로만
//     바뀜), 행·CTA·띠 링크(섹션 몫), 타이틀 바 아이콘(타이틀 바 몫).
//   셸 아래쪽: 탭바 스크림 끝색 · 시스템 내비바 바탕을 #0a0f1c 로(useShellBottomTone — 입출금·저축 탭과 같은 방식, 근거는 CSS 주석).
//
//   영상과 JSON 이 다른 곳(영상이 근거):
//     - DC 행 부제: JSON '회사가 넣어주고, 내가 굴리는 퇴직연금' ⇔ 영상 '회사가 넣어주고, 내가 굴리는 퇴직금'(189.6~190.3초 #3808–#3810).
//     - 행 '>' : JSON 은 IRP 두 행 모두 '>' · DC 행 없음 ⇔ 영상은 신한은행 행·DC 행에 '>' , 신한투자증권 행엔 없음(188.9·189.6초).
//     - DC 행 아이콘: JSON 'grey institution building' ⇔ 영상 분홍→파랑 계기판 고리 + 체크(item-dc 크롭).
//     - 배너 제목 줄바꿈 '똑똑하게 알아보고' / '노후를 준비해보세요'(187.9~188.5초) — JSON 은 한 줄 문자열.
//     - 띠 제목 'IRP · DC 계좌로' / '매수 가능한 모든 상품'(190.0초, 가운데 점 양옆 띄어쓰기) — JSON 'IRP·DC 계좌로 매수 가능한 모든 상품'.
//   개인정보: 상품명·회사명뿐(JSON privacyCheck) — 바꿀 것 없음.
import './SolProductPension.css'
import { useEffect, useRef, useState, type RefObject } from 'react'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel, { type SolProductCarouselSlide } from './SolProductCarousel.tsx'
import SolProductSection, { type SolProductCtaBlock, type SolProductGroup, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'
import { PensionNeutralBandArt, PensionNeutralBannerArt, PensionNeutralPerson } from './SolProductPensionNeutral.tsx'

type GroupKey = 'irp' | 'dc'
const GROUP_KEYS: readonly GroupKey[] = ['irp', 'dc']

/** 크롭 그림(흐름 배치 — 슬롯이 자리를 정한다) */
function Art({ k }: { k: SolArtKey }) {
  return <img {...solArtImg(k)} />
}

/* ───────────────────────── 데이터 (pension_insurance.json '퇴직연금') ───────────────────────── */

/** 타일 — 187.9~188.5초 '개인형 IRP' · 'DC'. 둘 다 영상에서 안 눌림(머리 주석 '동작') → TileGrid 에 onSelect 를 주지 않아 비활성 */
const TILES: SolProductTile[] = [
  { key: 'irp', label: '개인형 IRP', icon: <PensionNeutralPerson slot="tile" /> },
  { key: 'dc', label: 'DC', icon: <Art k="product-pension.tile-dc" /> },
]

/** 탭 맨 위 1장 배너(JSON carousel:false) — 그림은 중립 대체를 그림 칸(패널 x224) 안 (6, 52.37) 에(CSS) */
const BANNER: SolProductCarouselSlide[] = [
  {
    key: 'pension-guide',
    headline: '똑똑하게 알아보고\n노후를 준비해보세요',
    subtitle: '지식을 더하면 든든한 퇴직연금',
    image: (
      <span className="sol-product-pension__banner-art">
        <PensionNeutralBannerArt />
      </span>
    ),
  },
]

const IRP_CTAS: SolProductCtaBlock[] = [
  { rows: [{ icon: <Art k="product-pension.cta-irp" />, title: '퇴직연금 개인형 IRP 알아보기', subtitle: '장·단점과 운영방식 알아보기' }] },
]

const IRP_GROUPS: SolProductGroup[] = [
  {
    label: '신한은행',
    chevron: true,
    items: [{ icon: <Art k="product-pension.item-bank" />, name: '퇴직연금 개인형 IRP', subtitle: '세액공제로 절세와 노후 준비를 한번에' }],
  },
  {
    label: '신한투자증권',
    chevron: false,
    items: [{ icon: <Art k="product-pension.item-candle" />, name: '퇴직연금 개인형 IRP', subtitle: '세액공제 받으며 퇴직연금 운용하기' }],
  },
]

const IRP_BAND: SolProductCtaBlock[] = [
  {
    variant: 'band',
    title: 'IRP · DC 계좌로\n매수 가능한 모든 상품',
    link: '퇴직연금 운용상품몰',
    linkIcon: <Art k="product-pension.link-chev" />,
    art: <PensionNeutralBandArt />,
  },
]

const DC_ITEMS: SolProductItem[] = [
  { icon: <Art k="product-pension.item-dc" />, name: '퇴직연금 DC', subtitle: '회사가 넣어주고, 내가 굴리는 퇴직금' },
]

const ROW_CHEV = <Art k="product-pension.row-chev" />


/* ───────────────────────── 스크롤 스파이 ───────────────────────── */

/** 칩 줄 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 줄 68 = 122.5, 화면 y 146.5) */
const SPY_LINE_Y = 54.5 + 68
/** 맨 아래까지 남은 스크롤이 이 값 이하면 마지막 그룹(DC) — activeGroup 주석 */
const BOTTOM_SLACK = 33

/**
 * 활성 칩 규칙(영상 프레임별 실측 — 스크롤 위치는 최대 스크롤 정지 화면 #3808–#3810(= 590)을 기준으로 띠 8개를 맞춘 내용 정합):
 *   1) 그룹 윗변이 칩 줄 밑변 선(122.5)에 닿거나 위로 올라간 마지막 그룹, 없으면 첫 그룹. 이 탭은 최대 스크롤 590 에서도 DC 윗변이
 *      화면 468.7 이라 1) 로는 DC 가 켜지지 않는다.
 *   2) 맨 아래까지 남은 스크롤(max − scrollTop)이 BOTTOM_SLACK(33) 이하면 마지막 그룹 DC:
 *      - 퇴직연금: 내려갈 때 #3796(189.193초) 스크롤 526.9(남은 63.1) IRP → #3797(189.226초) 끝 DC,
 *        올라갈 때 #3827(190.261초) 584.4(남은 5.6 — 8개 띠 모두 −9 frame px) DC → #3828 387 IRP. 한 프레임 늦게 그린다고 보면
 *        내려갈 때(#3797 이 526.9 상태)와 올라갈 때(#3828 이 584.4 상태)가 동시에 맞지 않으므로 지연 없는 한 문턱 → 남은 [5.6, 63.1).
 *      - 같은 앱의 다른 탭 실측과 겹치는 범위: 저축(SolProductSavings.tsx 머리 — 허용 [26.25, 65.75)) · 입출금(SolProductDeposit.tsx
 *        activeGroup — #1653 끝에서 40 올라간 프레임에 마지막이 아닌 '기타' → 40 미만) → 세 탭 공통 [26.25, 40) 의 가운데 33
 *        (이 탭의 문턱 scrollTop 557 — 위 범위 안).
 *   (예전 '맨 끝(≥ max − 1)일 때만 DC' 는 #3827(584.4)에서 IRP 를 켜서 틀렸다.)
 */
function activeGroup(root: HTMLElement, scroller: HTMLElement): GroupKey {
  const max = scroller.scrollHeight - scroller.clientHeight
  if (scroller.scrollTop > 0 && max - scroller.scrollTop <= BOTTOM_SLACK) return GROUP_KEYS[GROUP_KEYS.length - 1]
  const sRect = scroller.getBoundingClientRect()
  const scale = scroller.offsetHeight > 0 ? sRect.height / scroller.offsetHeight : 1
  let current: GroupKey = GROUP_KEYS[0]
  for (const k of GROUP_KEYS) {
    const el = root.querySelector<HTMLElement>(`[data-pension-group="${k}"]`)
    if (el && (el.getBoundingClientRect().top - sRect.top) / scale <= SPY_LINE_Y + 0.5) current = k
  }
  return current
}

export default function SolProductPension() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('irp')
  useShellBottomTone(rootRef)

  // 스크롤 스파이(activeGroup) — 스크롤 컨테이너는 탭 틀의 .sol-tab-layout__body
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    const update = () => setActive(activeGroup(root, scroller))
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      scroller.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // 칩 — 영상에서 안 눌림(활성은 스크롤 스파이로만 바뀜) → 둘 다 비활성. DC 아이콘은 칩 바탕이 구워진 크롭이라 상태별 그림
  const chips: SolProductChip[] = [
    { key: 'irp', label: '개인형 IRP', icon: <PensionNeutralPerson slot="chip" />, disabled: true },
    { key: 'dc', label: 'DC', icon: <Art k={active === 'dc' ? 'product-pension.chip-dc-on' : 'product-pension.chip-dc-off'} />, disabled: true },
  ]

  return (
    <div className="sol-screen sol-product-page sol-product-pension" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="pension" sticky />
      <SolProductChipRow sticky chips={chips} active={active} onSelect={() => {}} ariaLabel="퇴직연금 종류" />
      <SolProductTileGrid tiles={TILES} ariaLabel="퇴직연금 종류" />
      <SolProductCarousel slides={BANNER} ariaLabel="퇴직연금 안내" />

      <div className="sol-product-pension__group" data-pension-group="irp">
        <SolProductSection
          look="list"
          afterBanner
          title="개인형 IRP"
          count={2}
          leading={<PensionNeutralPerson slot="lead" />}
          ctas={IRP_CTAS}
          groups={IRP_GROUPS}
          chevronIcon={ROW_CHEV}
          ctasAfter={IRP_BAND}
        />
      </div>

      <div className="sol-product-pension__group" data-pension-group="dc">
        <SolProductSection
          look="list"
          title="DC"
          count={1}
          leading={<Art k="product-pension.lead-dc" />}
          chevron
          chevronIcon={ROW_CHEV}
          items={DC_ITEMS}
        />
      </div>

      <div className="sol-product-pension__end" aria-hidden="true" />
    </div>
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-pension-bottom 을 단다(언마운트 때 지움 — 입출금·저축 탭과 같은 방식). 근거는 SolProductPension.css 주석.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-pension-bottom', '')
    return () => shell.removeAttribute('data-sol-product-pension-bottom')
  }, [rootRef])
}
