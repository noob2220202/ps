// 진입점: 전역 CSS 불러오고 React 19 createRoot 로 렌더. 라우터는 BrowserRouter (Capacitor 로컬 서버가 index.html 로 되돌려 준다).
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'

function render() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  )
}

// 로컬 빌드(VITE_SOL_LOCAL=1, 서버 없는 APK — tools/build-apk.sh): '/api' 를 앱 안 backend(sql.js)로 가로채고 그린다.
// 웹/개발 빌드에선 조건이 false 로 접혀 이 import 가 번들에서 빠지고, 바로 그린다 (개발 서버는 vite.config 의 /api 프록시로 backend 에 붙는다).
if (import.meta.env.VITE_SOL_LOCAL === '1') {
  void import('./SolLocal.ts').then(
    (m) => {
      m.startSolLocal()
      render()
    },
    (err: unknown) => {
      console.error('[sol-local] 로컬 모드를 불러오지 못했다', err)
      render()
    },
  )
} else {
  render()
}
