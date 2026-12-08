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
        // 원 안에 굵은 "W" 모양 구멍(음각) — 획 굵은 지그재그 한 줄, 신한 W마크처럼 가운데가 더 뾰족하게 솟는다
        <>
          <circle cx="12" cy="12" r="11" />
          <path
            d="M7 9 L9 16 L12 6 L15 16 L17 9"
            fill="none"
            stroke="var(--sol-bg)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {tab === 'product' && (
        // 위가 좁고 아래가 넓은 쇼핑백(사다리꼴) + 위쪽 가운데 큰 미소 모양 손잡이 구멍(음각)
        <>
          <path d="M8.30 2.00 L15.70 2.00 Q18.00 2.00 18.22 4.29 L19.78 20.71 Q20.00 23.00 17.70 23.00 L6.30 23.00 Q4.00 23.00 4.22 20.71 L5.78 4.29 Q6.00 2.00 8.30 2.00 Z" />
          <path d="M7.4 6.8a4.6 4.6 0 0 0 9.2 0" fill="none" stroke="var(--sol-bg)" strokeWidth="2.8" strokeLinecap="round" />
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
