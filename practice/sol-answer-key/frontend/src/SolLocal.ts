// 로컬 모드 — 서버 없이 폰 혼자 도는 APK 용 (빌드 플래그 VITE_SOL_LOCAL=1 일 때만 main.tsx 가 동적 import 해서 startSolLocal() 을 부른다.
// 웹 빌드에는 들어가지 않는다). woori-answer-key/frontend/src/WooriLocal.ts 를 옮긴 것.
//
// 브라우저(웹뷰) 안에서 backend 와 **같은 코드**를 돌린다:
//   - DB: sql.js(SQLite wasm) 위에 node:sqlite DatabaseSync 모양의 얇은 껍데기(SolLocalDb) → backend/schema.js 의 SCHEMA 그대로
//   - 업무 로직·라우트: backend/app.js createApp → routes/*.js · repo.js · transfer.js · seed.js · banks.js · clock.js · util.js 그대로 import
//     (express·cors 는 vite.config.ts 가 로컬 빌드에서만 SolLocalExpress.cjs · SolLocalCors.cjs 로 바꾼다)
//   - 전송: window.fetch 를 감싸 같은 출처 '/api/…' 요청만 가로채 createApp 에 흘려 보내고, 라우트가 만든 JSON·상태 코드를 그대로 Response 로 돌려준다.
//     SolApi.ts 는 그대로 (fetch 만 부른다).
//   - 저장: 요청이 DB 를 바꾸면(total_changes) DB 바이트 전체를 IndexedDB 에 쓴 뒤에 응답한다 → 앱을 껐다 켜도 잔액·거래내역·받는 분이 남는다.
//     처음 실행(저장본 없음)이면 createApp 의 ensureSeeded 가 start 시나리오(영상 상태)로 채운다. 스키마가 바뀐 저장본은 버리고 새로 채운다.
//     쓰기가 실패하면(기기 저장 공간 부족 등) 메모리 DB 를 마지막으로 저장된 바이트로 되돌리고 507 {code:'STORAGE_FAILED'} (한국어 error).
//   - 시계: backend 와 같다 (덮어쓰기 meta → 실제 시각, Asia/Seoul). 처음 상태로 되돌리려면 앱 데이터를 지운다
//     (안드로이드 설정 → 앱 → 저장공간 → 데이터 삭제) → 다음 실행에 start 로 다시 채운다. /api/dev/* 는 도구용으로 남는다.
//   - 폰 뒤로 버튼: SOL 은 App.tsx 가 @capacitor/app backButton → solBack(SolNav.ts) 하나로 이미 처리한다 (woori 처럼 뒤로 스택을 따로 두지 않는다).
//     그래서 로컬 모드는 뒤로 버튼을 건드리지 않는다.
//   - <html data-sol-local="1">, APK 안이면 data-sol-native="1"
import { Capacitor } from '@capacitor/core'
import initSqlJs, { type SqlJsDatabase, type SqlValue } from 'sql.js'
import sqlWasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import { createApp, type SolBackendDb } from 'sol-backend/app.js'
import { SCHEMA } from 'sol-backend/schema.js'
import { resetMode } from 'sol-backend/seed.js'
import { setStatement } from 'sol-backend/statement.js'
import express from './SolLocalExpress.cjs'

// 거래 명세 기본 데이터 (backend/data/statement.json — .gitignore, 있을 때만 빌드에 들어간다. backend/statement.js)
setStatement(Object.values(import.meta.glob('../../backend/data/statement.json', { eager: true, import: 'default' }))[0] ?? null)

/* ───────────────────────── Node 전역 껍데기 ───────────────────────── */

// backend/routes/accounts.js 의 거래내역 커서가 Buffer.from(…).toString('base64url') 을 쓴다 — 그 두 가지만 (웹뷰에는 Buffer 가 없다).
// process.env 는 빌드가 {} 로 바꾼다 (SOL_* 환경 변수 없음 = backend 기본값: 시나리오 start, 비밀번호 1234, 실제 시계).
function base64UrlEncode(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlDecode(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

const solBuffer = {
  from(input: string, encoding?: string) {
    const bytes = encoding === 'base64url' ? base64UrlDecode(String(input)) : new TextEncoder().encode(String(input))
    return {
      toString: (enc?: string) => (enc === 'base64url' ? base64UrlEncode(bytes) : new TextDecoder().decode(bytes)),
    }
  },
}
const g = globalThis as { Buffer?: unknown }
g.Buffer ??= solBuffer

/* ───────────────────────── node:sqlite 모양의 sql.js 껍데기 ───────────────────────── */

type Row = Record<string, SqlValue>

/**
 * backend 가 쓰는 DatabaseSync 의 부분: exec(sql) · prepare(sql) → run/get/all(...params).
 * 문장은 부를 때마다 컴파일하고 바로 free 한다 (sql.js 문장은 GC 되지 않는다 — 요청마다 prepare 하는 backend 코드에서 새지 않게).
 * run() → {changes, lastInsertRowid} (node:sqlite 와 같은 키), get() → 행 또는 undefined, all() → 행 배열.
 */
export class SolLocalDb implements SolBackendDb {
  raw: SqlJsDatabase
  constructor(raw: SqlJsDatabase) {
    this.raw = raw
  }

  exec(sql: string): void {
    this.raw.exec(sql)
  }

  prepare(sql: string) {
    const step = <T>(params: unknown[], fn: (s: ReturnType<SqlJsDatabase['prepare']>) => T): T => {
      const s = this.raw.prepare(sql)
      try {
        s.bind(params)
        return fn(s)
      } finally {
        s.free()
      }
    }
    return {
      run: (...params: unknown[]) =>
        step(params, (s) => {
          while (s.step()) {
            /* 끝까지 */
          }
          const changes = this.raw.getRowsModified()
          return { changes, lastInsertRowid: this.scalar('SELECT last_insert_rowid()') }
        }),
      get: (...params: unknown[]) => step(params, (s) => (s.step() ? (s.getAsObject() as Row) : undefined)),
      all: (...params: unknown[]) =>
        step(params, (s) => {
          const rows: Row[] = []
          while (s.step()) rows.push(s.getAsObject() as Row)
          return rows
        }),
    }
  }

  scalar(sql: string): number {
    const r = this.raw.exec(sql)
    return Number(r[0]?.values[0]?.[0] ?? 0)
  }

  /** 이 연결에서 바뀐 행 수 누계 (요청 전후로 비교해 저장할지 정한다) */
  totalChanges(): number {
    return this.scalar('SELECT total_changes()')
  }

  /** DB 바이트. sql.js export() 는 연결을 닫았다 다시 열므로 db.js openDb 와 같은 PRAGMA 를 다시 건다 */
  exportBytes(): Uint8Array {
    const bytes = this.raw.export()
    this.raw.exec('PRAGMA foreign_keys = ON;')
    return bytes
  }
}

/* ───────────────────────── IndexedDB 저장 ───────────────────────── */

const IDB_NAME = 'sol-answer-key'
const IDB_STORE = 'local-db'
const IDB_KEY = 'sol.db'

interface SavedDb {
  /** SCHEMA 해시 — 다르면 저장본을 버린다 (앱을 새 스키마로 바꿨을 때) */
  schemaKey: string
  bytes: Uint8Array
  savedAt: string
}

function idbOpen(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open 실패'))
  })
}

async function idbGet(idb: IDBDatabase): Promise<SavedDb | undefined> {
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_STORE, 'readonly')
    const req = tx.objectStore(IDB_STORE).get(IDB_KEY)
    req.onsuccess = () => resolve(req.result as SavedDb | undefined)
    req.onerror = () => reject(req.error ?? new Error('IndexedDB get 실패'))
  })
}

async function idbPut(idb: IDBDatabase, value: SavedDb): Promise<void> {
  return new Promise((resolve, reject) => {
    // strict: 디스크에 쓴 뒤 complete (이체 응답 직후 앱이 죽어도 남게)
    const tx = idb.transaction(IDB_STORE, 'readwrite', { durability: 'strict' })
    tx.objectStore(IDB_STORE).put(value, IDB_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB put 실패'))
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB put 중단'))
  })
}

/** FNV-1a 32bit (스키마 바뀜 감지용) */
function hash(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

const SCHEMA_KEY = `schema-${hash(SCHEMA)}`

/* ───────────────────────── 런타임 ───────────────────────── */

interface LocalRuntime {
  db: SolLocalDb
  app: unknown
  /** 지금 DB 를 저장한다 (순서대로, 쓰기가 끝나면 resolve). 실패하면 메모리 DB 를 마지막 저장본으로 되돌리고 reject */
  persist: () => Promise<void>
  /** 저장본에서 열었는지, 새로 채웠는지 */
  origin: 'saved' | 'seeded'
}

/** 저장 실패 응답 (SolApi 가 SolApiError(507) 로 받아 error 를 그대로 보인다) */
const STORAGE_FAILED = {
  error: '기기에 저장하지 못해 처리하지 않았습니다. 저장 공간을 확인한 뒤 다시 시도해 주세요',
  code: 'STORAGE_FAILED',
} as const

let runtimePromise: Promise<LocalRuntime> | null = null

async function startRuntime(): Promise<LocalRuntime> {
  const SQL = await initSqlJs({ locateFile: () => sqlWasmUrl })
  let idb: IDBDatabase | null = null
  try {
    idb = await idbOpen()
  } catch (err) {
    console.error('[sol-local] IndexedDB 를 열 수 없어 저장 없이 돈다', err)
  }
  let saved: SavedDb | undefined
  if (idb) {
    try {
      saved = await idbGet(idb)
    } catch (err) {
      console.error('[sol-local] 저장본 읽기 실패 — 새로 채운다', err)
    }
  }

  // db.js openDb(':memory:') 와 같은 순서: foreign_keys → SCHEMA. 저장본이 깨졌으면 빈 DB 로
  let raw: SqlJsDatabase | null = null
  let origin: LocalRuntime['origin'] = 'seeded'
  if (saved && saved.schemaKey === SCHEMA_KEY && saved.bytes?.length) {
    try {
      raw = new SQL.Database(saved.bytes)
      raw.exec('PRAGMA foreign_keys = ON;')
      raw.exec(SCHEMA)
      raw.exec('SELECT COUNT(*) FROM accounts')
      origin = 'saved'
    } catch (err) {
      console.error('[sol-local] 저장본이 깨져 새로 채운다', err)
      raw?.close()
      raw = null
    }
  }
  if (!raw) {
    raw = new SQL.Database()
    raw.exec('PRAGMA foreign_keys = ON;')
    raw.exec(SCHEMA)
  }
  const db = new SolLocalDb(raw)
  // createApp 이 ensureSeeded 를 부른다 → 빈 DB 면 start (SOL_SCENARIO 기본값)
  const before = db.totalChanges()
  const app = createApp({ db, hooks: {}, enableDev: true })
  if (origin === 'saved' && db.totalChanges() !== before) origin = 'seeded'
  // 빈 APK (VITE_SOL_EMPTY=1): 처음 켠 앱이 예시 대신 통장 0원 · 거래내역 없음으로 시작 — 데이터는 🔔 관리 패널에서 붙여넣는다
  if (origin === 'seeded' && import.meta.env.VITE_SOL_EMPTY === '1') resetMode(db, 'empty')

  // 마지막으로 저장된 바이트 = 앱을 다시 켜면 보일 상태 (새로 채운 DB 는 처음 저장이 실패해도 다시 켜면 똑같이 채워진다)
  let lastSaved: Uint8Array = origin === 'saved' && saved ? saved.bytes : db.exportBytes()
  /** 되돌린 횟수 — 되돌리기 전에 떠 둔 바이트(되돌린 변경이 들어 있다)는 쓰지 않는다 */
  let rollbacks = 0
  const rollback = () => {
    const next = new SQL.Database(lastSaved)
    next.exec('PRAGMA foreign_keys = ON;')
    db.raw.close()
    db.raw = next
    rollbacks++
  }
  let chain: Promise<void> = Promise.resolve()
  const persist = (): Promise<void> => {
    const bytes = db.exportBytes() // 지금 상태를 바로 떠 둔다 (다음 요청이 바꾸기 전에)
    if (!idb) return chain
    const target = idb
    const at = rollbacks
    chain = chain
      .catch(() => undefined)
      .then(async () => {
        // 앞 요청의 저장이 실패해 이 요청의 변경도 함께 되돌렸다 → 쓰지 않고 실패
        if (at !== rollbacks) throw new Error('앞 저장 실패로 되돌림')
        try {
          await idbPut(target, { schemaKey: SCHEMA_KEY, bytes, savedAt: new Date().toISOString() })
          lastSaved = bytes
        } catch (err) {
          rollback()
          throw err
        }
      })
    return chain
  }
  if (origin === 'seeded') {
    // 처음 저장이 안 돼도 앱은 띄운다 (IndexedDB 를 못 열 때처럼) — 다음 쓰기에서 다시 저장해 본다
    await persist().catch((err: unknown) => console.error('[sol-local] 처음 저장 실패 — 저장 없이 시작한다', err))
  }
  try {
    void navigator.storage?.persist?.()
  } catch {
    /* 없어도 된다 */
  }
  return { db, app, persist, origin }
}

/** 런타임 (처음 부를 때 sql.js·저장본을 읽어 띄운다) */
export function solLocalRuntime(): Promise<LocalRuntime> {
  runtimePromise ??= startRuntime().catch((err) => {
    runtimePromise = null
    throw err
  })
  return runtimePromise
}

function abortError(signal: AbortSignal): unknown {
  return signal.reason ?? new DOMException('The operation was aborted.', 'AbortError')
}

/** '/api/…' 요청 하나를 backend 라우트로 처리한다 */
export async function solLocalRequest(method: string, url: string, headers: Record<string, string>, body: string | undefined): Promise<Response> {
  const rt = await solLocalRuntime()
  const before = rt.db.totalChanges()
  const out = express.dispatch(rt.app, { method, url, headers, body })
  if (rt.db.totalChanges() !== before) {
    try {
      await rt.persist()
    } catch (err) {
      // persist 가 이미 메모리 DB 를 마지막 저장본으로 되돌렸다 (이 요청의 변경은 없던 일)
      console.error('[sol-local] 저장 실패 — 이 요청의 변경을 되돌렸다', err)
      return new Response(JSON.stringify(STORAGE_FAILED), { status: 507, headers: { 'Content-Type': 'application/json; charset=utf-8' } })
    }
  }
  return new Response(out.body, {
    status: out.status,
    headers: { 'Content-Type': out.headers['content-type'] ?? 'application/json; charset=utf-8' },
  })
}

function isApiUrl(u: URL): boolean {
  return u.origin === window.location.origin && (u.pathname === '/api' || u.pathname.startsWith('/api/'))
}

/** window.fetch 를 감싼다: 같은 출처 '/api/…' 만 로컬 처리, 나머지(글꼴·에셋 등)는 원래 fetch */
export function installSolLocalFetch(): void {
  const w = window as Window & { __solLocalFetch?: true }
  if (w.__solLocalFetch) return
  w.__solLocalFetch = true
  const nativeFetch = window.fetch.bind(window)
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const u = new URL(href, window.location.href)
    if (!isApiUrl(u)) return nativeFetch(input, init)
    const req = input instanceof Request ? input : null
    const signal = init?.signal ?? req?.signal ?? null
    if (signal?.aborted) throw abortError(signal)
    const method = (init?.method ?? req?.method ?? 'GET').toUpperCase()
    const headers: Record<string, string> = {}
    new Headers(init?.headers ?? req?.headers ?? undefined).forEach((v, k) => {
      headers[k] = v
    })
    let body: string | undefined
    if (init?.body !== undefined && init.body !== null) body = typeof init.body === 'string' ? init.body : await new Response(init.body).text()
    else if (req && method !== 'GET' && method !== 'HEAD') body = await req.clone().text()
    const res = await solLocalRequest(method, u.pathname + u.search, headers, body)
    if (signal?.aborted) throw abortError(signal)
    return res
  }
}

let started = false

/** 로컬 모드 시작: fetch 가로채기 → (sql.js·저장본 미리 띄우기). main.tsx 가 App 을 그리기 전에 부른다 */
export function startSolLocal(): void {
  if (started) return
  started = true
  const html = document.documentElement
  html.dataset.solLocal = '1'
  if (Capacitor.isNativePlatform()) html.dataset.solNative = '1'
  installSolLocalFetch()
  void solLocalRuntime().catch((err: unknown) => console.error('[sol-local] 시작 실패', err))
}
