// SolTabBar — 앱 자체 하단 탭바 (홈/금융/상품/혜택/주식). 맨 아래 장식용 시스템 내비바(SolNavBar)와는 다른 것.
// 탭을 누르면 그 탭 루트로 replace 이동, 이미 활성인 탭은 아무것도 안 함.
import './SolTabBar.css'
import { useLocation, useNavigate } from 'react-router-dom'
import { SOL_TABS, isSolTabActive, type SolTab } from './SolNav.ts'

export default function SolTabBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <nav className="sol-tabbar" aria-label="하단 탭">
      <div className="sol-tabbar__pill">
        {SOL_TABS.map((tab) => {
          const active = isSolTabActive(tab, pathname)
          const classes = ['sol-tabbar__tab']
          if (active) classes.push('sol-tabbar__tab--active')
          if (!tab.ready) classes.push('sol-tabbar__tab--disabled')
          return (
            <button
              key={tab.key}
              type="button"
              className={classes.join(' ')}
              aria-current={active ? 'page' : undefined}
              disabled={!tab.ready}
              onClick={() => {
                if (tab.ready && !active) void navigate(tab.path, { replace: true })
              }}
            >
              <SolTabIcon tab={tab.key} />
              <span className="sol-tabbar__label">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

// 아이콘 모양은 활성/비활성 상태와 무관하게 그대로, color(currentColor)만 바뀐다
// (t_30.png 의 홈, t_46.png 의 금융을 직접 대조 — 활성/비활성 둘 다 같은 모양, 색만 다름).
function SolTabIcon({ tab }: { tab: SolTab['key'] }) {
  return (
    <svg className="sol-tabbar__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {tab === 'home' && <path d="M12 2.6 2.5 10.3V21.4h6.6v-6.2h5.8v6.2h6.6V10.3z" />}
      {tab === 'finance' && (
        // 원 안에 '₩'(원화 기호) 음각 — 원본 확대(round 2): 단순 굵은 W 가 아니라 W 위에 가로 획 두 줄이 지나가는
        // 원화 기호. W 획은 기존보다 가늘다
        <>
          <circle cx="12" cy="12" r="10.6" />
          <path
            d="M7.6 8.2 L9.7 16 L12 9.6 L14.3 16 L16.4 8.2"
            fill="none"
            stroke="var(--sol-bg)"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M7.4 11.3 H16.6 M7.4 13.4 H16.6" fill="none" stroke="var(--sol-bg)" strokeWidth="1" strokeLinecap="round" />
        </>
      )}
      {tab === 'product' && (
        // 원본 확대(round 2): 윗변이 평평한(모서리 홈 없음) 넓은 쇼핑백 — 아래가 아주 조금 더 넓은 사다리꼴.
        // 손잡이 구멍은 윗변에 닿지 않는 U 자 음각(기존은 U 가 윗변을 파고들어 윗모서리에 홈이 생겼다)
        <>
          <path d="M4.4 3.6 H19.6 Q20.7 3.6 20.8 4.7 L21.6 19.2 Q21.7 20.6 20.3 20.6 H3.7 Q2.3 20.6 2.4 19.2 L3.2 4.7 Q3.3 3.6 4.4 3.6 Z" />
          <path d="M8.7 7.4 Q8.7 11.3 12 11.3 Q15.3 11.3 15.3 7.4" fill="none" stroke="var(--sol-bg)" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {tab === 'benefit' && (
        <path d="M4.2 8.3h6.8v12.9H4.2zM12.9 8.3h6.8v12.9h-6.8zM12 7.4C10.2 3 7 3.7 7.3 5.6c.3 1.4 2.6 1.8 4.7 1.8zm0 0c1.8-4.4 5-3.7 4.7-1.8-.3 1.4-2.6 1.8-4.7 1.8z" />
      )}
      {tab === 'stock' && (
        <>
          <path d="M3.5 15.5h3.6v5.7H3.5zM10.2 12.6h3.6v8.6h-3.6zM16.9 9h3.6v12.2h-3.6z" />
          <path d="M3.4 12.4 9.6 6.6l3.3 2.6 6-5.4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}
