// ESLint 9 flat config — TypeScript + React Hooks(React Compiler 규칙 포함) + Vite Fast Refresh (woori-answer-key 와 같은 구성)
//   npm run lint       검사
//   npm run lint:fix   자동 수정 가능한 것 고치기
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  // android = Capacitor 네이티브 프로젝트 (tools/build-apk.sh 가 만든다)
  globalIgnores(['dist', 'android']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    rules: {
      // 사용하지 않는 인자는 _ 로 시작하면 허용 (콜백 시그니처를 맞출 때)
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['vite.config.ts', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
])
