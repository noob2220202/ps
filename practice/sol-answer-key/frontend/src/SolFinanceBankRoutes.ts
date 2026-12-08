// 금융 > 은행 — 탭 루트 1개 + 탭바 없는 하위 화면(계좌 상세, 그 위 거래내역 상세 바텀시트).
//   거래내역 상세 시트의 "이체결과 조회 >" 는 기존 이체결과 조회 흐름('/finance/bank/transfer-lookup',
//   SolTransferLookupRoutes.ts 소관)으로 간다 — 그 화면들은 여기서 다시 만들지 않는다.
import type { RouteObject } from 'react-router-dom'
import SolFinanceBank from './SolFinanceBank.tsx'
import { SolFinanceBankAccountPage, SolFinanceBankTxRedirect, SolFinanceBankTxSheetPage } from './SolFinanceBankAccount.tsx'

export const solTabRoutes: RouteObject[] = [{ path: '/finance/bank', Component: SolFinanceBank }]

export const solPageRoutes: RouteObject[] = [
  {
    path: '/finance/bank/account',
    Component: SolFinanceBankAccountPage,
    children: [
      { path: 'tx/:txId', Component: SolFinanceBankTxSheetPage },
      { path: 'tx', Component: SolFinanceBankTxRedirect },
    ],
  },
]
