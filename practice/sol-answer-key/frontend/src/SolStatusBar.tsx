// SolStatusBar — 고정 상태바 (공용 컴포넌트, 모든 화면 위에 똑같이 얹는다).
// 시각은 "9:21" 로 고정 표시(실시간 시계 아님 — 영상 장면을 그대로 따라 만든 연습용 고정 화면이라 시각도 고정값).
// 아이콘: 무음 · LTE · 신호 · 배터리(34%, 알약 모양), 전부 밝은(흰색) 아이콘. 높이는 24px 논리 단위 — 실제로는 .sol-shell 의
// transform: scale() 로 함께 반응형 확대된다 (index.css '화면 맞춤').
import './SolStatusBar.css'

export default function SolStatusBar() {
  return (
    <div className="sol-statusbar" aria-hidden="true">
      <span className="sol-statusbar__time">9:21</span>
      <div className="sol-statusbar__icons">
        {/* 무음 (벨 금지) */}
        <svg className="sol-statusbar__icon sol-statusbar__icon--mute" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          <line x1="3" y1="3" x2="21" y2="21" />
        </svg>
        {/* LTE */}
        <span className="sol-statusbar__icon sol-statusbar__icon--lte">LTE</span>
        {/* 신호 (4단 막대, 풀 신호) */}
        <svg className="sol-statusbar__icon sol-statusbar__icon--signal" viewBox="0 0 16 11" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.6" />
          <rect x="4.5" y="5" width="3" height="6" rx="0.6" />
          <rect x="9" y="3" width="3" height="8" rx="0.6" />
          <rect x="13" y="0" width="3" height="11" rx="0.6" />
        </svg>
        {/* 배터리 (34%, 알약 모양) */}
        <svg className="sol-statusbar__icon sol-statusbar__icon--battery" viewBox="0 0 22 11" fill="none">
          <rect x="0.75" y="0.75" width="20.5" height="9.5" rx="4.75" stroke="currentColor" strokeWidth="1.1" opacity="0.9" />
          <rect x="2.4" y="2.4" width="5.9" height="6.2" rx="3.1" fill="currentColor" />
        </svg>
      </div>
    </div>
  )
}
