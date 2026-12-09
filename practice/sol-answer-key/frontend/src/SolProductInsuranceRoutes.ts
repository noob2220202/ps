// 모든상품 메가메뉴 > 보험 — 탭 루트 1개뿐(하단 탭바 있음, SolFinanceBank/Card·SolProductDeposit/Savings/
//   Forex/Pension 과 같은 "하위 탭 루트" 패턴). 영상에 상세 페이지 전환이 한 번도 없어(패턴#2) 이 탭 안쪽으로
//   더 들어가는 push 화면이 없다.
import type { RouteObject } from 'react-router-dom'
import SolProductInsurance from './SolProductInsurance.tsx'

export const solTabRoutes: RouteObject[] = [{ path: '/product/insurance', Component: SolProductInsurance }]
