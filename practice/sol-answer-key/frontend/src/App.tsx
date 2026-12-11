// App — 앱 셸: 상태바 / 라우트 화면(SolRouter) / 장식용 시스템 내비바. 화면 구성·이동 규칙은 SolRouter.tsx 맨 위 주석.
//   폰 뒤로가기(@capacitor/app backButton): 화면 안 뒤로 버튼과 같은 solBack(SolNav.ts) — 기록 pop → 홈이면 앱 종료 → 탭 루트면 홈 → 아니면 부모 경로.
//   화면 맞춤: 논리 360x800 캔버스(.sol-shell)를 실제 창 크기에 맞춰 --sol-scale 로 확대·축소 (index.css).
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { PluginListenerHandle } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import SolStatusBar from './SolStatusBar.tsx'
import SolNavBar from './SolNavBar.tsx'
import SolRouter from './SolRouter.tsx'
import { SolShellContext } from './SolShell.ts'
import { solBack } from './SolNav.ts'
import { useSolBackendBalanceSync } from './SolBackend.ts'

const LOGICAL_W = 360
const LOGICAL_H = 800

/** 화면 맞춤: 논리 360x800 캔버스를 실제 창 폭·높이에 맞춰(비율 유지) 꽉 채우는 배율을 구해 --sol-scale 에 적는다 */
function useSolFit() {
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      if (!w || !h) return
      const scale = Math.min(w / LOGICAL_W, h / LOGICAL_H)
      root.style.setProperty('--sol-scale', String(scale))
    }
    apply()
    window.addEventListener('resize', apply)
    window.visualViewport?.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('resize', apply)
      window.visualViewport?.removeEventListener('resize', apply)
    }
  }, [])
}

export default function App() {
  const [shell, setShell] = useState<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const backRef = useRef<() => void>(() => {})

  useSolFit()
  // 풀 라이브: 백엔드 잔액을 송금 흐름 장부(srcBalance)로 흘려 보낸다 (🔔 관리 패널의 잔액 수정·앱 송금이 홈 자산카드에 반영되게)
  useSolBackendBalanceSync()

  // 리스너는 한 번만 달고, 매 렌더의 navigate·pathname 으로 부르게 ref 만 바꾼다
  useEffect(() => {
    backRef.current = () => solBack(navigate, pathname)
  })

  useEffect(() => {
    let handle: PluginListenerHandle | undefined
    let cancelled = false
    void CapacitorApp.addListener('backButton', () => backRef.current()).then((h) => {
      if (cancelled) {
        void h.remove()
      } else {
        handle = h
      }
    })
    return () => {
      cancelled = true
      void handle?.remove()
    }
  }, [])

  return (
    <div className="sol-viewport">
      <div className="sol-shell" ref={setShell}>
        <SolShellContext.Provider value={shell}>
          <SolStatusBar />
          <div className="sol-shell__content">
            <SolRouter />
          </div>
          <SolNavBar />
        </SolShellContext.Provider>
      </div>
    </div>
  )
}
