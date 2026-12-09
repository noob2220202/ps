// SolProductSubTabs — 상품(모든상품 메가메뉴) 탭 공용 9개 카테고리 서브탭
//   (발견/입출금/저축/카드/대출/외환/투자/퇴직연금/보험) 가로 스크롤 스트립.
//   9탭 build 에이전트 전원이 자기 화면(SolProductDiscover/Deposit/... 등) 맨 위에
//   <SolProductSubTabs active="discover"/> 식으로 렌더한다. 탭을 누르면 그 탭의 고정 루트 경로로
//   이동 — SolTabBar/SolFinanceSubTabs 와 같은 정책: 기록을 쌓지 않고(replace) 그 탭의 기본 상태로 간다.
//
//   실측 근거(영상 72.0초, "모든상품" 메가메뉴가 처음 완전히 렌더되는 첫 안정 프레임, post-input seek
//   "ffmpeg -i video -ss 72.0", 576x1280 물리 = 논리 360x800 의 1.6배):
//     - "모든상품 ⌄" + 장바구니/반짝임/검색 3아이콘 타이틀 바가 서브탭 위에 별도로 존재하지만, 그 타이틀 바는
//       스크롤하면 같이 사라지고(SolFinanceCard/"금융" 제목과 동일 패턴) 이 서브탭만 화면에 남는다 — 그 타이틀
//       바는 탭마다 문구 없이 반복되는 화면 전용 머리라 이 공유 컴포넌트 범위 밖(각 탭 화면이 SolFinanceBank
//       처럼 자기 파일에 직접 둔다). 이 컴포넌트는 그 밑의 9탭 줄만 담당.
//     - 9개 라벨이 360 논리 폭에 한 번에 다 안 들어간다(실측 프레임에서 "투자"부터 잘려 보임) → 가로 스크롤
//       필수, active 탭은 마운트/전환 시 보이는 위치로 자동 스크롤(실측: 대출(5번째) 활성 시 앞의 발견·입출금은
//       스크롤되어 가려지고 대출이 중간쯤 보임 → scrollIntoView(inline:'center') 로 재현).
//     - 라벨 글자잉크 세로범위 y163-186(물리, 23px≈14.4 논리) — SolFinanceSubTabs 가 자기 라벨(은행/카드/증권/
//       보험)에 이미 쓰는 17.5px/ink-15논리 측정치와 사실상 같은 스케일이라, 같은 종류의 UI(탭 루트 화면 맨 위
//       세그먼트 탭)라 보고 그 font-size(17.5px)를 그대로 재사용.
//     - 라벨 사이 간격: 발견(x34 시작)~투자(x551 시작, 프레임 오른쪽 끝에서 잘림) 각 라벨의 글자잉크 x범위를
//       열 단위로 스캔해 측정 — 단어 끝→다음 단어 시작 간격이 40-43px 물리(≈25.6-26.9 논리)로 일정 → gap 26px.
//     - 왼쪽 여백: "발견" 잉크 시작 x34 물리 ≈ 21 논리 — 이 화면의 "모든상품" 제목 좌측 시작과 같은 줄이라,
//       다른 화면들이 공유하는 20px 거터와 사실상 같다(1px 차는 측정 오차) → padding-left 20px.
//     - 글자색: 활성(발견) 거의 흰색(측정 (249,249,249) 근방) → var(--sol-text) 재사용. 비활성(입출금 외)
//       평균 약 (130,138,158)=#828a9e → 기존 토큰과 몇 단위씩 달라 이 컴포넌트 지역 변수로 새로 둠(기존
//       SolFinanceSubTabs 가 --sol-finance-subtabs-inactive 를 따로 둔 것과 같은 원칙).
//     - 밑줄: 활성 탭 글자 바로 아래 짧은 바(SolFinanceSubTabs 와 같은 자리). 라벨 길이가 2~4글자로 들쭉날쭉
//       (발견~퇴직연금) 해서 SolFinanceSubTabs 처럼 고정 폭 대신 버튼 콘텐츠 폭 전체(품 패딩 거의 없음)에
//       맞춰 라벨 폭을 그대로 따라가게 한다.
//     - 탭 줄 아래 별도 구분선 없음(다음 콘텐츠까지 배경 그대로) — SolFinanceSubTabs 와 동일한 관례.
//     - 배경: 이 컴포넌트 자체는 배경을 칠하지 않는다(투명). 실측상 스크롤 전(최초 위치)엔 페이지 순검정
//       위에 그대로 보이고, 스크롤로 다른 화면 전용 sticky 래퍼에 감싸이면 그 래퍼가 자기 색(화면마다 다름,
//       예: 입출금 탭은 #0f1727)을 칠한다 — SolFinanceSubTabs 가 스스로 var(--sol-bg) 를 칠하는 것과 달리,
//       여기서는 9탭 줄 바로 아래에 화면별 칩 로우(SolProductChipRow)가 같은 sticky 블록으로 이어 붙는
//       경우가 있어 배경색을 소비 화면(래퍼 div)에 맡긴다. 각 상품 탭 화면은 SolFinanceBank 의
//       `.sol-fin-bank__subtabs { position: sticky; top: 0; background: ...; }` 패턴처럼 이 컴포넌트를
//       자기 sticky 래퍍로 감싸고 배경을 직접 칠해야 한다.
import './SolProductSubTabs.css'
import { useEffect, useRef } from 'react'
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

export default function SolProductSubTabs({ active }: { active: SolProductSubTabKey }) {
  const navigate = useNavigate()
  const scrollerRef = useRef<HTMLElement | null>(null)

  // 활성 탭이 화면 밖(가려진 위치)이면 보이는 위치로 자동 스크롤 — 실측(140-162초 구간, 대출/외환 활성 프레임)
  // 에서 확인된 "앞쪽 탭이 스크롤되어 가려지고 활성 탭은 중간쯤 보이는" 동작 재현.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const activeEl = scroller.querySelector<HTMLElement>(`[data-key="${active}"]`)
    activeEl?.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' })
  }, [active])

  return (
    <nav className="sol-product-subtabs" aria-label="상품 카테고리 탭" ref={scrollerRef}>
      {SOL_PRODUCT_SUB_TABS.map((tab) => {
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
      })}
    </nav>
  )
}
