// 모든상품(상품 탭) 메가메뉴 > 발견 — 탭 루트 2개(같은 컴포넌트): '/product'(메가메뉴 진입 기본 랜딩)와
//   '/product/discover'(9탭 서브탭에서 '발견' 선택).
import type { RouteObject } from 'react-router-dom'
import SolProductDiscover from './SolProductDiscover.tsx'

export const solTabRoutes: RouteObject[] = [
  { path: '/product', Component: SolProductDiscover },
  { path: '/product/discover', Component: SolProductDiscover },
]
