// 진입점: 전역 CSS 불러오고 React 19 createRoot 로 렌더. 라우터는 BrowserRouter (Capacitor 로컬 서버가 index.html 로 되돌려 준다).
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
