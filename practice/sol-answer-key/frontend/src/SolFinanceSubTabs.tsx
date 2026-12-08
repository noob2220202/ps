// SolFinanceSubTabs — 금융 탭 공용 서브탭(은행/카드/증권/보험) 세그먼트 컨트롤.
//   금융 하위 화면 4개(SolFinanceBank/Card/Securities/Insurance, 각자 다른 배치가 만든다)가 모두
//   자기 화면 맨 위 "금융" 페이지 제목 바로 아래에 이 컴포넌트를 <SolFinanceSubTabs active="bank"/> 식으로
//   렌더한다. 탭을 누르면 그 하위 탭 루트로 이동 — SolTabBar 와 같은 정책: 기록을 쌓지 않고(replace)
//   늘 그 탭의 루트 기본 상태로 간다(SolRouter.tsx 주석 "탭을 바꾸면 늘 그 탭의 루트 기본 상태로 간다").
//   색은 t_46.png(카드 탭 활성 프레임, 576x1280 = 논리 360x800 의 1.6배)을 PIL 로 직접 샘플링해서 정함
//   — 자세한 수치 근거는 SolFinanceSubTabs.css 머리 주석 참고.
import './SolFinanceSubTabs.css'
import { useNavigate } from 'react-router-dom'

export type SolFinanceSubTabKey = 'bank' | 'card' | 'securities' | 'insurance'

interface SolFinanceSubTabDef {
  key: SolFinanceSubTabKey
  label: string
  /** 탭 루트 경로 — SolNav.ts 의 SOL_TAB_ROOTS 에 이미 있는 값과 동일(그 파일은 읽기 전용, 여기선 리터럴로 둔다) */
  path: string
}

const SOL_FINANCE_SUB_TABS: readonly SolFinanceSubTabDef[] = [
  { key: 'bank', label: '은행', path: '/finance/bank' },
  { key: 'card', label: '카드', path: '/finance/card' },
  { key: 'securities', label: '증권', path: '/finance/securities' },
  { key: 'insurance', label: '보험', path: '/finance/insurance' },
]

export default function SolFinanceSubTabs({ active }: { active: SolFinanceSubTabKey }) {
  const navigate = useNavigate()

  return (
    <nav className="sol-finance-subtabs" aria-label="금융 하위 탭">
      {SOL_FINANCE_SUB_TABS.map((tab) => {
        const isActive = tab.key === active
        return (
          <button
            key={tab.key}
            type="button"
            className={isActive ? 'sol-finance-subtabs__tab sol-finance-subtabs__tab--active' : 'sol-finance-subtabs__tab'}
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
