// 이체결과 조회 흐름(SolFilter → SolDetail → 메시지카드/이체확인증 오버레이)을 라우터에 잇는 래퍼. 화면 컴포넌트 자체는 그대로 쓴다.
import { Outlet, useNavigate } from 'react-router-dom'
import SolFilter from './SolFilter.tsx'
import SolDetail from './SolDetail.tsx'
import SolMessageCard from './SolMessageCard.tsx'
import SolCert from './SolCert.tsx'
import SolOverlay from './SolOverlay.tsx'
import { useSolBack } from './SolNav.ts'

export function SolTransferFilterPage() {
  const navigate = useNavigate()
  return (
    <div className="sol-screen sol-page">
      <SolFilter onSelectResult={() => void navigate('/finance/bank/transfer-lookup/detail')} />
    </div>
  )
}

export function SolTransferDetailPage() {
  const navigate = useNavigate()
  const back = useSolBack()
  return (
    <>
      <div className="sol-screen sol-page">
        <SolDetail onBack={back} onMessageCard={() => void navigate('card')} onCert={() => void navigate('cert')} />
      </div>
      <Outlet />
    </>
  )
}

export function SolTransferCardPage() {
  const back = useSolBack()
  return (
    <SolOverlay>
      <SolMessageCard onClose={back} />
    </SolOverlay>
  )
}

export function SolTransferCertPage() {
  const back = useSolBack()
  return (
    <SolOverlay>
      <SolCert onClose={back} />
    </SolOverlay>
  )
}
