// 탭 정의 + 뒤로가기 정책. 화면 안 뒤로/닫기 버튼과 폰 하드웨어 뒤로가 모두 solBack 하나를 쓴다.
import { useCallback } from 'react'
import { useLocation, useNavigate, type NavigateFunction } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'

export interface SolTab {
  key: 'home' | 'finance' | 'product' | 'benefit' | 'stock'
  label: string
  /** 탭을 누르면 가는 곳 (그 탭의 루트) */
  path: string
  /** pathname 이 이것과 같거나 이것 + '/' 로 시작하면 활성 */
  match: string
  /** false 면 아직 실제 내용이 없는 탭 — 눌러도 아무 반응 없음(자리표시자 화면으로 보내지 않는다) */
  ready: boolean
}

export const SOL_TABS: readonly SolTab[] = [
  { key: 'home', label: '홈', path: '/home', match: '/home', ready: true },
  { key: 'finance', label: '금융', path: '/finance/bank', match: '/finance', ready: true },
  { key: 'product', label: '상품', path: '/product', match: '/product', ready: false },
  { key: 'benefit', label: '혜택', path: '/benefit', match: '/benefit', ready: false },
  { key: 'stock', label: '주식', path: '/stock', match: '/stock', ready: false },
]

/** 탭 루트 화면 전부 — 금융 하위 탭 4개 포함. '/stock'(주식 탭)은 '/finance/securities'(금융>증권)와 별개 */
export const SOL_TAB_ROOTS: readonly string[] = [
  '/home',
  '/finance/bank',
  '/finance/card',
  '/finance/securities',
  '/finance/insurance',
  '/product',
  '/benefit',
  '/stock',
]

export function isSolTabRoot(pathname: string): boolean {
  return SOL_TAB_ROOTS.includes(pathname)
}

export function isSolTabActive(tab: SolTab, pathname: string): boolean {
  return pathname === tab.match || pathname.startsWith(tab.match + '/')
}

/** 마지막 경로 조각을 뗀 부모 경로 ('/a/b/c' → '/a/b', '/a' → '/') */
export function solParentPath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '')
  const i = trimmed.lastIndexOf('/')
  return i <= 0 ? '/' : trimmed.slice(0, i)
}

/**
 * 뒤로가기 정책 (순서대로 하나만):
 * 1. 쌓인 기록이 있으면(history.state.idx > 0) 한 칸 뒤로 — 푸시한 하위 화면·오버레이를 닫는다.
 * 2. '/home' 이면 네이티브에선 앱 종료, 웹에선 아무것도 안 함.
 * 3. 다른 탭 루트(금융 하위 탭 포함)면 '/home' 으로 (replace).
 * 4. 기록 없이 하위 화면에 바로 들어온 경우(딥링크·새로고침) 부모 경로로 (replace). 모르는 부모는 '*' 라우트가 '/home' 으로 보낸다.
 */
export function solBack(navigate: NavigateFunction, pathname: string): void {
  const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
  if (idx > 0) {
    void navigate(-1)
  } else if (pathname === '/home') {
    if (Capacitor.isNativePlatform()) void CapacitorApp.exitApp()
  } else if (isSolTabRoot(pathname)) {
    void navigate('/home', { replace: true })
  } else {
    void navigate(solParentPath(pathname), { replace: true })
  }
}

/** 화면 안 뒤로/닫기 버튼용 — navigate(-1) 을 직접 부르지 말고 이걸 쓴다 */
export function useSolBack(): () => void {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return useCallback(() => solBack(navigate, pathname), [navigate, pathname])
}
