// 금융 > 보험 — 탭 루트 1개뿐 (영상에 이 하위 탭 안에서의 추가 네비게이션은 없다. '보험금청구' 등
// 그리드 항목은 전부 대상 화면이 이번 배치 범위 밖이라 장식용).
import type { RouteObject } from 'react-router-dom'
import SolFinanceInsurance from './SolFinanceInsurance.tsx'

export const solTabRoutes: RouteObject[] = [{ path: '/finance/insurance', Component: SolFinanceInsurance }]
