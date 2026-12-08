// SolNavBar — 하단 내비바 (공용 컴포넌트). 삼성 One UI 3버튼(최근 실행 막대 3개 · 홈 둥근 네모 · 뒤로 "<"), 장식용 —
// 탭해도 아무 동작도 하지 않는다(<button> 이 아니라 클릭 핸들러가 없는 div 라 '조용히 무시' 가 저절로 지켜진다).
import './SolNavBar.css'

export default function SolNavBar() {
  return (
    <div className="sol-navbar" aria-hidden="true">
      <div className="sol-navbar__btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="9" y1="7" x2="9" y2="17" />
          <line x1="12" y1="7" x2="12" y2="17" />
          <line x1="15" y1="7" x2="15" y2="17" />
        </svg>
      </div>
      <div className="sol-navbar__btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="7" y="6.5" width="10" height="11" rx="4.5" />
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
