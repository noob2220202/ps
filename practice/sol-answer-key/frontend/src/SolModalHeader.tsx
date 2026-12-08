// SolModalHeader — 전체화면 오버레이용 머리. MessageCard·Cert 화면이 같이 쓴다.
//   왼쪽 제목(title, 굵게) · 오른쪽 "X" 닫기(onClose).
import './SolModalHeader.css'

export default function SolModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <header className="sol-modal-header">
      <h1 className="sol-modal-header__title">{title}</h1>
      <button type="button" className="sol-modal-header__close" aria-label="닫기" onClick={onClose}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <line x1="5" y1="5" x2="19" y2="19" />
          <line x1="19" y1="5" x2="5" y2="19" />
        </svg>
      </button>
    </header>
  )
}
