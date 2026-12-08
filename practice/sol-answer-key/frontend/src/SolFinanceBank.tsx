// SolFinanceBank — 금융 탭 > 은행 하위 탭 루트 자리표시자.
import './SolFinanceBank.css'
import { useNavigate } from 'react-router-dom'

export default function SolFinanceBank() {
  const navigate = useNavigate()
  return (
    <div className="sol-screen sol-finance-bank">
      <p className="sol-finance-bank__title">금융 · 은행</p>
      {/* 임시 진입점 — 은행 하위 탭 배치가 실제 거래내역 항목 탭(같은 경로로 이동)으로 바꾼다 */}
      <button type="button" className="sol-btn-primary" onClick={() => void navigate('/finance/bank/transfer-lookup')}>
        이체결과 조회
      </button>
    </div>
  )
}
