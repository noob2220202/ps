// SolProductTitleBar — 상품(모든상품 메가메뉴) 9개 탭 공용 맨 위 타이틀 바: "모든상품 ⌄" + 장바구니 / 반짝임(AI) / 검색·메뉴.
//
//   API
//     <SolProductTitleBar />                      // 9개 탭 전부 이것 하나면 된다(제목 '모든상품' 고정)
//     <SolProductTitleBar title="모든상품" className="..." />
//       title?:     string  — 제목 글자. 기본 '모든상품'(9탭 진입 프레임 전부 같은 글자라 탭별 prop 불필요).
//       className?: string  — 바깥 header 에 덧붙일 클래스(여백 조정용). 배경/높이는 이 컴포넌트가 갖는다.
//
//   배치 규칙(소비 화면 몫): sticky 가 아니다 — 스크롤하면 같이 위로 사라지고, 그 밑의 SolProductSubTabs 만
//   화면 꼭대기에 붙는다(영상 82.8→82.9초: 타이틀 바가 스크롤로 밀려 나간 뒤 서브탭 줄이 상태바 바로 밑에 고정).
//   그래서 소비 화면은 이 컴포넌트를 스크롤 컨테이너(.sol-tab-layout__body) 안 맨 위에 그냥 흐름대로 두고,
//   바로 다음 형제로 <SolProductSubTabs sticky .../> 를 둔다.
//
//   탭되지 않은 분기: 제목 ⌄(메뉴 펼침), 장바구니, AI, 검색·메뉴는 영상에서 한 번도 눌리지 않았다 → 화면엔 그대로
//   (같은 밝기) 보이되 클릭은 무시한다(aria-disabled, onClick 없음).
//
//   그림: 제목 ⌄ · 장바구니 · 반짝임 · 검색·메뉴 4개는 영상 크롭(SolArt 'product-shared.title-*', spec/product-shared.assets.json —
//   저축 맨 위 정지 #1674–#1749 중앙값, 9탭 공통 그림, 일반 UI 기호). PNG 는 불투명하고 바탕이 바 색(순검정)으로 구워져 있다.
//   크롭 상자 = 기준 프레임의 화면 절대 CSS 상자라 solArtImg(key, { origin: 바 원점 (0, 24) }) 로 바(header, position:relative)
//   기준 자리에 놓는다 — 바는 늘 스크롤 컨테이너 맨 위(화면 y 24 − 정수 scrollTop)라 원점이 정수이고, solArtImg 가 left/top 을
//   정수로 내리고 남는 소수(236.1 → 0.1, 42.7 → 0.7)를 transform 으로 주므로 Chromium 의 정수 CSS px 반올림(spec/README.md 5절)
//   없이 상자 자리 그대로 그려진다(하네스 실측은 CSS 머리 주석). 버튼·제목 칸은 예전 자리·크기 그대로(누르는 자리·글 위치 불변)이고
//   그림은 그 버튼 안 자식이지만 위치는 바 기준이다(그래서 버튼·actions 는 position 을 갖지 않는다 — CSS).
//   제목 ⌄ 는 '모든상품' 글 끝 + 9.85 자리(영상 그대로)에 고정 상자로 놓는다. title 을 다른 글로 바꾸면 ⌄ 는 글 뒤 흐름 칸
//   (14x8, 예전 SVG 칸) 가운데로 옮겨 그린다(영상에 없는 경우 — 글 폭을 따라가도록).
//
//   실측 근거(9개 탭 진입 안정 프레임 72.0·82.0·94.0·114.0·135.0·160.0·171.0·187.5·191.2초, mm10 프레임,
//   576x1280 물리 = 논리 360x800 의 1.6배, 아래 좌표는 전부 논리 px):
//     - 9개 탭 모두 바 배경 순검정(0,0,0), 글자/아이콘 위치·크기 픽셀 단위로 동일 → 탭별 변형 prop 없음.
//     - 바 높이 56.25(상태바 아래 24→80.25; 스크롤 후 서브탭 라벨 잉크가 물리 162-186 → 72-96 으로 정확히 90물리=56.25 올라감).
//     - "모든상품" 잉크 x20.0-101.9 · y45.0-66.2(화면 기준) → 24px, 굵기 ≈683(잉크 면적 739.4 논리px² — 같은 글자를
//       Pretendard 24px w600=669.6 / w700=753.9 로 그려 잰 값 사이 보간), 색 ≈(249.5,249.5,251.5).
//     - 제목 옆 ⌄: 물리 좌표 팔 끝(181.7,82.3)·(201.0,82.5) → 꼭짓점(191.3,92.0), 획 ≈1.2. 크롭 상자 16x10 @ (111.06, 49.69)
//       = 잉크 bbox(x 111.88–126.25 · y 50.63–58.75) 중심 (119.06, 54.69) 에 흐림 여유 0.8/0.9 — 예전 SVG 칸 14x8 @ (112.31, 51.19) 에서 (−1.25, −1.5).
//     - 아이콘 3개: 잉크 중심 x248.1 / 288.1 / 329.1, y54.7 → 24px 상자(간격 16·17), 오른쪽 여백 ≈18.9. 크롭 상자 = 이 칸 그대로
//       24x24 @ (236.1 / 276.1 / 317.1, 42.7).
import './SolProductTitleBar.css'
import './SolProductFont.css'
import { solArtImg, type SolArtKey } from './SolArt.ts'

export interface SolProductTitleBarProps {
  /** 제목 글자 — 기본 '모든상품'(9개 탭 공통) */
  title?: string
  /** 바깥 header 에 덧붙일 클래스 */
  className?: string
}

/** 9개 탭 공통 제목 — 이 글일 때만 ⌄ 크롭을 영상 상자 그대로(바 기준 고정 자리) 놓는다 */
const DEFAULT_TITLE = '모든상품'
/** 바(header) 왼쪽 위의 화면 좌표(기준 프레임 = 저축 맨 위 93.1–99.1초, 상태바 24 바로 밑) — 크롭 상자를 바 기준으로 옮기는 원점 */
const ORIGIN = { x: 0, y: 24 } as const

/** 크롭 <img> — 바 기준 화면 절대 상자 자리(position:absolute, 정수 left/top + 소수 transform) */
function Art({ k }: { k: SolArtKey }) {
  return <img {...solArtImg(k, { origin: ORIGIN })} />
}

export default function SolProductTitleBar({ title = DEFAULT_TITLE, className }: SolProductTitleBarProps) {
  const fixedChevron = title === DEFAULT_TITLE
  return (
    <header className={className ? `sol-product-titlebar ${className}` : 'sol-product-titlebar'}>
      {/* 제목 ⌄ — 메뉴 펼침은 영상에 없음(탭 안 됨) → 비활성 */}
      <button type="button" className="sol-product-titlebar__title" aria-disabled="true" aria-label={`${title} 메뉴`}>
        {title}
        <span
          className={fixedChevron ? 'sol-product-titlebar__chevron' : 'sol-product-titlebar__chevron sol-product-titlebar__chevron--flow'}
          aria-hidden="true"
        >
          {fixedChevron ? <Art k="product-shared.title-chevron" /> : <img {...solArtImg('product-shared.title-chevron')} />}
        </span>
      </button>
      <div className="sol-product-titlebar__actions">
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="장바구니">
          <Art k="product-shared.title-cart" />
        </button>
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="AI 추천">
          <Art k="product-shared.title-sparkle" />
        </button>
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="검색 및 메뉴">
          <Art k="product-shared.title-search" />
        </button>
      </div>
    </header>
  )
}
