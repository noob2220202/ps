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
//   (같은 밝기) 보이되 클릭은 무시한다(aria-disabled, onClick 없음). 아이콘은 전부 이 파일의 자체 SVG(일반 UI 기호).
//
//   실측 근거(9개 탭 진입 안정 프레임 72.0·82.0·94.0·114.0·135.0·160.0·171.0·187.5·191.2초, mm10 프레임,
//   576x1280 물리 = 논리 360x800 의 1.6배, 아래 좌표는 전부 논리 px):
//     - 9개 탭 모두 바 배경 순검정(0,0,0), 글자/아이콘 위치·크기 픽셀 단위로 동일 → 탭별 변형 prop 없음.
//     - 바 높이 56.25(상태바 아래 24→80.25; 스크롤 후 서브탭 라벨 잉크가 물리 162-186 → 72-96 으로 정확히 90물리=56.25 올라감).
//     - "모든상품" 잉크 x20.0-101.9 · y45.0-66.2(화면 기준) → 24px, 굵기 ≈683(잉크 면적 739.4 논리px² — 같은 글자를
//       Pretendard 24px w600=669.6 / w700=753.9 로 그려 잰 값 사이 보간), 색 ≈(249.5,249.5,251.5).
//     - 제목 옆 ⌄: 물리 좌표 팔 끝(181.7,82.3)·(201.0,82.5) → 꼭짓점(191.3,92.0), 획 ≈1.2.
//     - 아이콘 3개: 잉크 중심 x248.1 / 288.1 / 329.1, y54.7 → 24px 상자(간격 16·17), 오른쪽 여백 ≈18.9.
import './SolProductTitleBar.css'
import './SolProductFont.css'

export interface SolProductTitleBarProps {
  /** 제목 글자 — 기본 '모든상품'(9개 탭 공통) */
  title?: string
  /** 바깥 header 에 덧붙일 클래스 */
  className?: string
}

export default function SolProductTitleBar({ title = '모든상품', className }: SolProductTitleBarProps) {
  return (
    <header className={className ? `sol-product-titlebar ${className}` : 'sol-product-titlebar'}>
      {/* 제목 ⌄ — 메뉴 펼침은 영상에 없음(탭 안 됨) → 비활성 */}
      <button type="button" className="sol-product-titlebar__title" aria-disabled="true" aria-label={`${title} 메뉴`}>
        {title}
        <TitleChevron />
      </button>
      <div className="sol-product-titlebar__actions">
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="장바구니">
          <CartIcon />
        </button>
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="AI 추천">
          <SparkleIcon />
        </button>
        <button type="button" className="sol-product-titlebar__icon" aria-disabled="true" aria-label="검색 및 메뉴">
          <SearchMenuIcon />
        </button>
      </div>
    </header>
  )
}

/* 제목 옆 ⌄ — 72.0초 물리 팔 끝 (181.7,82.3)/(201.0,82.5), 꼭짓점 (191.3,92.0) → 논리 폭 12.0·높이 6.1.
   72.0·97.0초 잉크 무게중심 (119.09,54.45) · 표준편차 (3.75,1.93) · 면적 24.9 에 맞춰 획 1.39, 그림을 viewBox 로 0.45 위로 */
function TitleChevron() {
  return (
    <svg className="sol-product-titlebar__chevron" viewBox="0 0.45 14 8" fill="none" aria-hidden="true">
      <path d="M0.85 1.03 L7 7.06 L13.15 1.1" stroke="currentColor" strokeWidth="1.39" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* 장바구니 — 72.0초 물리 궤적을 24px 상자(좌상단 = 화면 236.1, 42.7)로 옮긴 뒤 97.0초 하네스 대조로 보정:
   가로/세로 잉크 분포(열·행 가중 프로파일) 피크가 손잡이 y46.8 · 바구니 윗변 49.3 · 밑변 59.3 · 왼변 242.9 · 오른변 256.9(화면)
   → 상자 기준 손잡이 y3.7 · 윗변 6.4 · 밑변 16.1, 전체 x +0.4. 바퀴 = 잉크 무게중심 (245.03,62.06)/(254.34,62.14),
   면적 환산 반지름 1.43 → 채운 원 r1.35(렌더 번짐 포함 1.43). 획 2.2물리 = 1.375 */
function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.74 3.7 H6.18 L7.43 16.1 H20.02 L22.02 6.4 H6.35"
        stroke="currentColor"
        strokeWidth="1.375"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.8" cy="19.02" r="1.35" fill="currentColor" />
      <circle cx="18.48" cy="19.05" r="1.35" fill="currentColor" />
    </svg>
  )
}

/* 반짝임(AI) — 네 변이 바운딩 박스 꼭짓점을 중심으로 한 반지름 R 오목 호인 4각 별, 획 1.375.
   97.0초 잉크 무게중심 (288.18,54.43) · 분포 표준편차 (4.26,4.21) · 면적 68.9 에 맞춤(72.0초도 같은 값)
   → 상자 기준 중심 (12.08,11.73), R 9.18 */
function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12.08 2.55 A9.18 9.18 0 0 0 21.26 11.73 A9.18 9.18 0 0 0 12.08 20.91 A9.18 9.18 0 0 0 2.9 11.73 A9.18 9.18 0 0 0 12.08 2.55 Z"
        stroke="currentColor"
        strokeWidth="1.375"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* 검색·메뉴 — 72.0초 물리: 윗줄 y75.0 x512.5-539.5 · 가운데줄 y87 x512.5-522 · 아랫줄 y99.3 x512.5-520.5 ·
   돋보기 원 중심 (530.2,88.6) r8.2 · 손잡이 (536,95)→(540.5,100) → 24px 상자(좌상단 = 화면 317.1, 42.7) 기준 */
function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.375" strokeLinecap="round" aria-hidden="true">
      <path d="M3.21 4.18 H20.09 M3.21 11.68 H9.15 M3.21 19.36 H8.21" />
      <circle cx="14.28" cy="12.68" r="5.13" />
      <path d="M17.9 16.68 L20.71 19.8" />
    </svg>
  )
}
