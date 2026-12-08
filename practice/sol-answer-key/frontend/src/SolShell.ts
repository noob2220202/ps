// .sol-shell 요소 — 오버레이(SolOverlay)가 화면 전환 애니메이션(transform)에 갇히지 않게 셸 높이로 포털할 대상.
import { createContext } from 'react'

export const SolShellContext = createContext<HTMLElement | null>(null)
