// App — 앱 셸: 상태바 / 라우트 화면(SolRouter) / 장식용 시스템 내비바. 화면 구성·이동 규칙은 SolRouter.tsx 맨 위 주석.
//   폰 뒤로가기(@capacitor/app backButton): 화면 안 뒤로 버튼과 같은 solBack(SolNav.ts) — 기록 pop → 홈이면 앱 종료 → 탭 루트면 홈 → 아니면 부모 경로.
//   화면 맞춤: 논리 360x800 캔버스(.sol-shell)를 실제 창 크기에 맞춰 --sol-scale 로 확대·축소 (index.css).
//   APK(Capacitor.isNativePlatform()): 웹뷰가 진짜 상태바·내비 바 밑까지 그린다(SystemBars insetsHandling 'css').
//     SolStatusBar·SolNavBar 는 아이콘 없이 '바 뒤를 칠하는 띠'로만 남고(높이 = 진짜 바 높이), 색은 화면 맨 위·맨 아래 색을
//     읽어 자동으로 맞춘다. 화면은 폭에 맞춰 확대하고 세로는 폰 높이만큼 늘린다 — SolNativeChrome.ts 머리 주석.
//     웹 화면은 그대로 360x800 + 가짜 바.
//   로그인(SolLogin): APK 를 켤 때마다 '신한인증서 비밀번호' 화면이 라우트 화면 위를 덮는다. 아무 6자리면 풀린다.
//     웹은 그대로 바로 홈 — 주소에 ?login 을 붙이면 미리 볼 수 있다. 잠긴 동안 상태바 아이콘은 어둡게(흰 화면용).
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType, type PluginListenerHandle } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import SolStatusBar from './SolStatusBar.tsx'
import SolNavBar from './SolNavBar.tsx'
import SolRouter from './SolRouter.tsx'
import SolLogin from './SolLogin.tsx'
import { SolShellContext } from './SolShell.ts'
import { solBack } from './SolNav.ts'
import { useSolBackendBalanceSync } from './SolBackend.ts'
import { useSolNativeBarColors, useSolNativeFit } from './SolNativeChrome.ts'

/** APK 안인지 (앱 실행 중 바뀌지 않는 값) */
const NATIVE = Capacitor.isNativePlatform()
const LOGICAL_W = 360
const LOGICAL_H = 800

/** 화면 맞춤: 논리 360x800 캔버스를 실제 창 폭·높이에 맞춰(비율 유지) 꽉 채우는 배율을 구해 --sol-scale 에 적는다 */
function useSolFit(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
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
  }, [enabled])
}

export default function App() {
  const [shell, setShell] = useState<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const backRef = useRef<() => void>(() => {})
  const [locked, setLocked] = useState(() => NATIVE || new URLSearchParams(window.location.search).has('login'))

  // 흰 로그인 화면 동안은 바 아이콘을 어둡게, 풀리면 원래(밝은 아이콘, capacitor.config 'DARK')로
  useEffect(() => {
    if (!NATIVE) return
    // 로그인 화면: 위는 흰 바탕 → 상태바 아이콘 어둡게, 아래는 파란 띠 → 내비 바 아이콘은 밝게 그대로
    void SystemBars.setStyle({ style: locked ? SystemBarsStyle.Light : SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {})
  }, [locked])

  useSolFit(!NATIVE)
  useSolNativeFit(NATIVE)
  useSolNativeBarColors(NATIVE, shell, pathname)
  // 풀 라이브: 백엔드 잔액을 송금 흐름 장부(srcBalance)로 흘려 보낸다 (🔔 관리 패널의 잔액 수정·앱 송금이 홈 자산카드에 반영되게)
  useSolBackendBalanceSync()

  // 리스너는 한 번만 달고, 매 렌더의 navigate·pathname 으로 부르게 ref 만 바꾼다
  useEffect(() => {
    backRef.current = locked ? () => void CapacitorApp.exitApp() : () => solBack(navigate, pathname)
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
      <div className={NATIVE ? 'sol-shell sol-shell--native' : 'sol-shell'} ref={setShell}>
        <SolShellContext.Provider value={shell}>
          <SolStatusBar />
          <div className="sol-shell__content">
            <SolRouter />
            {locked && <SolLogin onDone={() => setLocked(false)} />}
          </div>
          <SolNavBar />
        </SolShellContext.Provider>
      </div>
    </div>
  )
}
