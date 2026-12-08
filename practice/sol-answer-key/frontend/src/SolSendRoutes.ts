// 송금 흐름 — 탭에 속하지 않는 공용 기능이라 자기 접두사 '/send' 를 쓴다. 탭바 없는 전체 높이 하위 화면.
//   전부 SolSendLayout(상태 Provider + 단계 가드)의 자식이라 '/send' 안을 오가는 동안 상태가 유지된다.
//   상태 전달 규칙·각 화면이 할 일: SolSendState.ts 머리 주석.
//   'done' 의 두 자식은 오버레이(SolRouter.tsx 의 "오버레이는 부모 라우트의 children으로" 관례, SolOverlay
//   로 감싸 셸 높이로 포털): 'detail' = 상세보기(고정 시나리오가 아닌 수신자용, SolSendDone.tsx 머리 주석),
//   'event' = 완료 [확인] 직후의 연말 이벤트 팝업.
import type { RouteObject } from 'react-router-dom'
import SolSendLayout from './SolSendLayout.tsx'
import SolSendWho from './SolSendWho.tsx'
import SolSendAmount from './SolSendAmount.tsx'
import SolSendConfirm from './SolSendConfirm.tsx'
import SolSendDone from './SolSendDone.tsx'
import SolSendResultDetail from './SolSendResultDetail.tsx'
import SolSendEventPopup from './SolSendEventPopup.tsx'

export const solPageRoutes: RouteObject[] = [
  {
    path: '/send',
    Component: SolSendLayout,
    children: [
      { index: true, Component: SolSendWho },
      { path: 'amount', Component: SolSendAmount },
      { path: 'confirm', Component: SolSendConfirm },
      {
        path: 'done',
        Component: SolSendDone,
        children: [
          { path: 'detail', Component: SolSendResultDetail },
          { path: 'event', Component: SolSendEventPopup },
        ],
      },
    ],
  },
]
