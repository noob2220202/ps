// SolSendLayout — '/send' 하위 전체를 감싸는 레이아웃 라우트: 송금 상태 Provider + 단계 가드 + <Outlet/>.
//   규칙·사용법은 SolSendState.ts 머리 주석. 화면 컴포넌트는 여기 손대지 않고 useSolSend() 만 쓴다.
import { useMemo, useReducer } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { SOL_SEND_INITIAL, SolSendContext, solSendReducer, solSendRedirect } from './SolSendState.ts'

export default function SolSendLayout() {
  const [state, dispatch] = useReducer(solSendReducer, SOL_SEND_INITIAL)
  const { pathname } = useLocation()
  const value = useMemo(() => ({ state, dispatch }), [state])
  const redirect = solSendRedirect(pathname, state)
  return <SolSendContext value={value}>{redirect ? <Navigate to={redirect} replace /> : <Outlet />}</SolSendContext>
}
