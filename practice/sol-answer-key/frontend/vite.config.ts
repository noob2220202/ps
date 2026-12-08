import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 포트는 5290 으로 고정한다 (strictPort) — 다른 연습용 프로젝트(예: woori-answer-key 5273)의 vite 서버와 겹치지 않게.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5290,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 5290,
    strictPort: true,
    host: true,
  },
})
