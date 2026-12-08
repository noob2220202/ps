// 금융 > 카드 — 탭 루트 1개뿐 (영상에 이 하위 탭 안에서의 추가 네비게이션은 없다).
import type { RouteObject } from 'react-router-dom'
import SolFinanceCard from './SolFinanceCard.tsx'

export const solTabRoutes: RouteObject[] = [{ path: '/finance/card', Component: SolFinanceCard }]
