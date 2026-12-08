// SolFilter — 자리표시(stub). 다음 단계 에이전트가 실제 필터 화면으로 통째로 다시 쓴다.
// 지금은 빌드 통과용 최소 동작만: 가운데 "필터 화면 자리" 텍스트 + 탭하면 onSelectResult() 호출하는 버튼.
import './SolFilter.css'

export default function SolFilter({ onSelectResult }: { onSelectResult: () => void }) {
  return (
    <div className="sol-filter">
      <p className="sol-filter__label">필터 화면 자리</p>
      <button type="button" className="sol-btn-primary" onClick={onSelectResult}>
        결과 선택 (자리표시)
      </button>
    </div>
  )
}
