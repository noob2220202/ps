/*
 * SolRouter — 라우트를 모으는 유일한 곳 (react-router-dom v7 선언형, main.tsx 의 <BrowserRouter> 안).
 *
 * ■ 새 화면(라우트)을 더하는 법 — 이 파일·App.tsx·SolNav.ts 는 고치지 않는다
 *   1. src/ 에 Sol<기능>Routes.ts 파일을 새로 만든다 (.tsx 아님, JSX 없이). 이름이 Sol*Routes.ts 면 아래 import.meta.glob 이 자동으로 줍는다.
 *      자기 배치가 만든 routes 파일만 고친다. 남의 routes 파일은 건드리지 않는다.
 *   2. 그 파일에서 둘 중 필요한 것을 export 한다 (import type { RouteObject } from 'react-router-dom'):
 *        export const solTabRoutes: RouteObject[]   — 탭 루트 화면. 아래에 하단 탭바(SolTabBar)가 붙는다 (SolTabLayout 의 자식).
 *        export const solPageRoutes: RouteObject[]  — 푸시하는 전체 높이 하위 화면. 탭바 없음 (SolFilter/SolDetail 같은 화면).
 *   3. 항목은 절대 경로 + Component 로 쓴다:  { path: '/finance/card', Component: SolFinanceCard }
 *      element: <X/> 는 쓰지 않는다 (파일이 .ts 로 남고 eslint react-refresh 에 걸리지 않게).
 *      props·콜백이 필요한 화면은 컴포넌트만 export 하는 .tsx 에 작은 래퍼를 두고 거기서 navigate/useSolBack 을 props 로 이어 준다
 *      (예: SolTransferLookup.tsx + SolTransferLookupRoutes.ts).
 *   4. 오버레이(전체화면 모달)는 부모 라우트의 children 으로: { path: '/x/detail', Component: XDetailPage, children: [{ path: 'card', Component: XCardPage }] }
 *      부모는 <Outlet/> 을 렌더하고, 자식은 <SolOverlay> 로 감싼다 (셸 높이로 포털 → 상태바 밑 전체를 덮음). 뒤로가 자식만 닫는다.
 *   5. 경로 이름공간: 자기 기능의 접두사 아래만 쓴다. 탭 루트는 SOL_TAB_ROOTS(SolNav.ts)에 이미 있는 것뿐이다:
 *        '/home'  '/finance/bank' '/finance/card' '/finance/securities' '/finance/insurance'  '/product'  '/benefit'  '/stock'
 *      하위 화면은 '/finance/card/...', '/send/...', '/product/menu/...' 처럼. 개발 모드에선 겹치는 최상위 경로를 console.error 로 알린다.
 *   6. 화면 루트 div 에 className="sol-screen ..." 을 달면 마운트될 때 살짝 떠오르며 나타난다 (index.css). 하위 화면은 'sol-screen sol-page'(전체 높이).
 *
 * ■ 이동 (SolNav.ts)
 *   하위 화면 열기: navigate('/abs/path')   탭·금융 하위 탭 바꾸기: navigate(path, { replace: true })
 *   뒤로/닫기 버튼: const back = useSolBack()  — navigate(-1) 을 직접 부르지 않는다 (폰 뒤로와 같은 규칙: SolNav.ts 의 solBack).
 *   탭을 바꾸면 늘 그 탭의 루트 기본 상태로 간다 (탭별 기록·스크롤은 보존하지 않음).
 *
 * ■ 고정 리다이렉트: '/' → '/home', '/finance' → '/finance/bank', 그 밖의 모르는 경로 → '/home'.
 */
import { Navigate, useRoutes, type RouteObject } from 'react-router-dom'
import SolTabLayout from './SolTabLayout.tsx'

interface SolRoutesModule {
  solTabRoutes?: RouteObject[]
  solPageRoutes?: RouteObject[]
}

const modules = import.meta.glob<SolRoutesModule>('./Sol*Routes.ts', { eager: true })

const tabRoutes: RouteObject[] = []
const pageRoutes: RouteObject[] = []
const owners = new Map<string, string>()

for (const [file, mod] of Object.entries(modules)) {
  const routes = [...(mod.solTabRoutes ?? []), ...(mod.solPageRoutes ?? [])]
  if (import.meta.env.DEV) {
    for (const r of routes) {
      if (!r.path) continue
      const prev = owners.get(r.path)
      if (prev) console.error(`[SolRouter] 경로 '${r.path}' 가 ${prev} 와 ${file} 에 겹친다`)
      else owners.set(r.path, file)
    }
  }
  tabRoutes.push(...(mod.solTabRoutes ?? []))
  pageRoutes.push(...(mod.solPageRoutes ?? []))
}

const routes: RouteObject[] = [
  { element: <SolTabLayout />, children: tabRoutes },
  ...pageRoutes,
  { path: '/', element: <Navigate to="/home" replace /> },
  { path: '/finance', element: <Navigate to="/finance/bank" replace /> },
  { path: '*', element: <Navigate to="/home" replace /> },
]

export default function SolRouter() {
  return useRoutes(routes)
}
