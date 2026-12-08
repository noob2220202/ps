// SolNavBar — 하단 내비바 (공용 컴포넌트). 3버튼(☰ ○ <), 장식용 — 탭해도 아무 동작도 하지 않는다
// (<button> 이 아니라 클릭 핸들러가 없는 div 라 '조용히 무시' 가 저절로 지켜진다).
import './SolNavBar.css'

export default function SolNavBar() {
  return (
    <div className="sol-navbar" aria-hidden="true">
      <div className="sol-navbar__btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="3" />
        </svg>
      </div>
      <div className="sol-navbar__btn">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="7" />
        </svg>
      </div>
      <div className="sol-navbar__btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 5 8 12 15 19" />
        </svg>
      </div>
    </div>
  )
}
