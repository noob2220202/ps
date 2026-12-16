// SolHeader — 일반 화면 머리 ("이체결과 조회" 류). Filter·Detail 화면이 같이 쓴다.
//   왼쪽 "<" 뒤로가기(onBack) · 가운데-왼쪽(= 뒤로 버튼 옆, 가운데 정렬이 아닌 좌측 정렬) 제목(title)
//   · 오른쪽 ✦(반짝임) 장식 · ⌂(집) 홈 버튼 → /home.
import { useNavigate } from 'react-router-dom'
import './SolHeader.css'

export default function SolHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const navigate = useNavigate()
  return (
    <header className="sol-header">
      <button type="button" className="sol-header__back" aria-label="뒤로" onClick={onBack}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 5 8 12 15 19" />
        </svg>
      </button>
      <h1 className="sol-header__title">{title}</h1>
      <div className="sol-header__right">
        <span className="sol-header__icon sol-header__icon--sparkle" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
          </svg>
        </span>
        <span className="sol-header__icon sol-header__icon--home" role="button" aria-label="홈" onClick={() => void navigate('/home')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11.5 L12 4 L21 11.5" />
            <path d="M5 10 V20 H19 V10" />
          </svg>
        </span>
      </div>
    </header>
  )
}
