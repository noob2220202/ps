// 이체결과 조회 흐름 — 금융>은행 아래 하위 화면들 (탭바 없음). card/cert 는 상세 위 오버레이(자식 라우트).
import type { RouteObject } from 'react-router-dom'
import { SolTransferCardPage, SolTransferCertPage, SolTransferDetailPage, SolTransferFilterPage } from './SolTransferLookup.tsx'

export const solPageRoutes: RouteObject[] = [
  { path: '/finance/bank/transfer-lookup', Component: SolTransferFilterPage },
  {
    path: '/finance/bank/transfer-lookup/detail',
    Component: SolTransferDetailPage,
    children: [
      { path: 'card', Component: SolTransferCardPage },
      { path: 'cert', Component: SolTransferCertPage },
    ],
  },
]
