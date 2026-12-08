// SolCert — 자리표시(stub). 다음 단계 에이전트가 실제 이체확인증 화면으로 통째로 다시 쓴다.
// 지금은 빌드 통과용 최소 동작만: 가운데 "이체확인증 화면 자리" 텍스트 + onClose 를 호출하는 버튼.
import './SolCert.css'

export default function SolCert({ onClose }: { onClose: () => void }) {
  return (
    <div className="sol-cert">
      <p className="sol-cert__label">이체확인증 화면 자리</p>
      <button type="button" className="sol-btn-primary" onClick={onClose}>
        닫기 (자리표시)
      </button>
    </div>
  )
}
