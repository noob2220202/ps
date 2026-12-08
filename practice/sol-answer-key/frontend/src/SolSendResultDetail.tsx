// SolSendResultDetail — '/send/done' 의 자식 오버레이 라우트 '/send/done/detail'.
//   고정 시나리오 수신자(result.canon)가 아닌 다른 수신자로 보냈을 때만 SolSendDone 이 여기로 보낸다 —
//   SolData 고정값만 그리는 기존 이체결과 조회 상세('/finance/bank/transfer-lookup/detail')는 그 수신자의
//   이체를 보여줄 수 없기 때문. 이 화면은 그 대신 이번 송금에서 실제로 만든 SolSendResult 값을 SolDetail 과
//   같은 라벨-값 행 구성으로 읽기 전용 표시한다 — 편집 칸 없음.
import SolModalHeader from './SolModalHeader.tsx'
import SolOverlay from './SolOverlay.tsx'
import { useSolBack } from './SolNav.ts'
import { useSolSend } from './SolSendState.ts'
import './SolSendResultDetail.css'

export default function SolSendResultDetail() {
  const back = useSolBack()
  const { state } = useSolSend()
  const res = state.result
  // 레이아웃 단계 가드가 이미 보장하지만(결과 없으면 '/send' 로 돌려보냄), 타입상 null 이라 방어적으로만 처리
  if (!res) return null

  const rows: readonly [string, string][] = [
    ['받는분', res.recipient.holderName],
    ['받는 계좌', `${res.recipient.bankName} ${res.recipient.accountDigits}`],
    ['이체금액', res.amountText],
    ['수수료', res.fee],
    ['보내는 계좌', `${res.srcBank} ${res.srcAccount}`],
    ['거래일시', res.datetime],
    ['입금방법', res.depositChannel],
    ['받는분 메모', res.memoToRecipient],
    ['내통장 메모', res.memoMine],
    ['처리번호', res.processNo],
  ]

  return (
    <SolOverlay>
      <div className="sol-send-result-detail">
        <SolModalHeader title="이체 상세" onClose={back} />
        <div className="sol-send-result-detail__body">
          {rows.map(([label, value]) => (
            <div className="sol-send-result-detail__row" key={label}>
              <span className="sol-send-result-detail__label">{label}</span>
              <span className="sol-send-result-detail__value">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </SolOverlay>
  )
}
