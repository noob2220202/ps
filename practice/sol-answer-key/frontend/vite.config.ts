import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// 포트는 5290 으로 고정한다 (strictPort) — 다른 연습용 프로젝트(예: woori-answer-key 5273)의 vite 서버와 겹치지 않게.
// 🔔 관리 패널(SolDevPanel)이 쓰는 백엔드(Express): /api → SOL_API_PORT (기본 4190) 로 프록시. backend/README.md 참고.
const apiPort = Number(process.env.SOL_API_PORT) || 4190
const proxy = { '/api': { target: `http://localhost:${apiPort}`, changeOrigin: true } }

// 로컬 빌드 (VITE_SOL_LOCAL=1 — 서버 없는 APK, tools/build-apk.sh · src/SolLocal.ts):
//   'sol-backend/…' = ../backend 의 순수 로직 모듈 (CommonJS 그대로 번들), 그 안의 require('express'|'cors') 는 브라우저용 작은 껍데기로.
//   index.html 의 viewport-fit=cover 를 뺀다 → Capacitor SystemBars(insetsHandling 'native')가 웹뷰를 진짜 상태바·내비 바 사이에 둔다.
//   웹/개발 빌드(플래그 없음)는 별칭 'sol-backend' 하나만 (src/SolLocal.ts 를 타입·의존성 검사기가 따라가도 풀리게) — 실제 번들엔 SolLocal 이 안 들어간다.
const LOCAL = process.env.VITE_SOL_LOCAL === '1'
const BACKEND_DIR = fileURLToPath(new URL('../backend', import.meta.url))
// rolldown 이 쓰는 모듈 id 는 '/' 로 정규화돼 있어, Windows 의 역슬래시 경로(BACKEND_DIR)와 바로 비교하면 어긋난다.
const BACKEND_DIR_POSIX = BACKEND_DIR.replace(/\\/g, '/')
const localAliases = LOCAL
  ? [
      { find: /^express$/, replacement: fileURLToPath(new URL('./src/SolLocalExpress.cjs', import.meta.url)) },
      { find: /^cors$/, replacement: fileURLToPath(new URL('./src/SolLocalCors.cjs', import.meta.url)) },
    ]
  : []

export default defineConfig({
  plugins: [
    react(),
    LOCAL && {
      name: 'sol-local',
      enforce: 'pre' as const,
      transformIndexHtml: (html: string) => html.replace(/,\s*viewport-fit=cover/, ''),
      // backend/seed.js 끝의 CLI(`node seed.js …`, require.main 일 때만)가 부르는 ./db(node:sqlite)는 브라우저에서 돌지 않는다 → 빈 자리
      resolveId: (source: string, importer?: string) =>
        source === './db' && importer?.replace(/\\/g, '/').startsWith(BACKEND_DIR_POSIX) ? '\0sol-local-no-db' : null,
      load: (id: string) => (id === '\0sol-local-no-db' ? "export function openDb() { throw new Error('로컬 모드에는 node:sqlite 가 없다') }" : null),
    },
  ],
  resolve: {
    alias: [{ find: /^sol-backend\//, replacement: `${BACKEND_DIR}/` }, ...localAliases],
  },
  build: LOCAL ? { outDir: 'dist-apk', emptyOutDir: true } : undefined,
  server: {
    port: 5290,
    strictPort: true,
    host: true,
    proxy,
  },
  preview: {
    port: 5290,
    strictPort: true,
    host: true,
    proxy,
  },
})
