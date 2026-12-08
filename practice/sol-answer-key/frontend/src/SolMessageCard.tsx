// SolMessageCard — 자리표시(stub). 다음 단계 에이전트가 실제 메시지카드 화면으로 통째로 다시 쓴다.
// 지금은 빌드 통과용 최소 동작만: 가운데 "메시지카드 화면 자리" 텍스트 + onClose 를 호출하는 버튼.
import './SolMessageCard.css'

export default function SolMessageCard({ onClose }: { onClose: () => void }) {
  return (
    <div className="sol-message-card">
      <p className="sol-message-card__label">메시지카드 화면 자리</p>
      <button type="button" className="sol-btn-primary" onClick={onClose}>
        닫기 (자리표시)
      </button>
    </div>
  )
}
