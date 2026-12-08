// App — 상태 기계 전체 (화면 4개뿐이라 로컬 state 로 충분, 라우터 없음).
//   screen: 'filter' | 'detail' (기본 'filter') — 가운데 영역에 SolFilter 또는 SolDetail.
//   overlay: 'none' | 'card' | 'cert' (기본 'none') — 있으면 그 위에 전체화면으로 SolMessageCard/SolCert.
//   폰 뒤로가기(@capacitor/app backButton): 오버레이 있으면 닫기 → 없고 screen 'detail' 이면 'filter' → 아니면 네이티브면 앱 종료.
//   화면 맞춤: 논리 360x800 캔버스(.sol-shell)를 실제 창 크기에 맞춰 --sol-scale 로 확대·축소 (index.css).
import { useEffect, useState } from 'react'
import { Capacitor, type PluginListenerHandle } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import SolStatusBar from './SolStatusBar.tsx'
import SolNavBar from './SolNavBar.tsx'
import SolFilter from './SolFilter.tsx'
import SolDetail from './SolDetail.tsx'
import SolMessageCard from './SolMessageCard.tsx'
import SolCert from './SolCert.tsx'

type SolScreen = 'filter' | 'detail'
type SolOverlay = 'none' | 'card' | 'cert'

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
  const [screen, setScreen] = useState<SolScreen>('filter')
  const [overlay, setOverlay] = useState<SolOverlay>('none')

  useSolFit()

  // 폰 하드웨어 뒤로가기 — 오버레이 > 화면 순서로 하나만 처리, 둘 다 없으면 네이티브에서 앱 종료
  useEffect(() => {
    let handle: PluginListenerHandle | undefined
    let cancelled = false
    void CapacitorApp.addListener('backButton', () => {
      if (overlay !== 'none') {
        setOverlay('none')
      } else if (screen === 'detail') {
        setScreen('filter')
      } else if (Capacitor.isNativePlatform()) {
        void CapacitorApp.exitApp()
      }
    }).then((h) => {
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
  }, [screen, overlay])

  return (
    <div className="sol-viewport">
      <div className="sol-shell">
        <SolStatusBar />
        <div className="sol-shell__content">
          {screen === 'filter' ? (
            <SolFilter onSelectResult={() => setScreen('detail')} />
          ) : (
            <SolDetail onBack={() => setScreen('filter')} onMessageCard={() => setOverlay('card')} onCert={() => setOverlay('cert')} />
          )}
        </div>
        <SolNavBar />
        {overlay !== 'none' && (
          <div className="sol-overlay">
            {overlay === 'card' ? <SolMessageCard onClose={() => setOverlay('none')} /> : <SolCert onClose={() => setOverlay('none')} />}
          </div>
        )}
      </div>
    </div>
  )
}
