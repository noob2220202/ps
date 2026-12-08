// 전체화면 오버레이 — .sol-shell 로 포털한다. 화면 루트의 fade-in transform 이 position:absolute 를 가두기 때문.
import type { ReactNode } from 'react'
import { useContext } from 'react'
import { createPortal } from 'react-dom'
import { SolShellContext } from './SolShell.ts'

export default function SolOverlay({ children }: { children: ReactNode }) {
  const shell = useContext(SolShellContext)
  if (!shell) return null
  return createPortal(<div className="sol-overlay">{children}</div>, shell)
}
