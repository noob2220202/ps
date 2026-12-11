// SolApi — 백엔드(Express :4190, Vite 가 /api 를 SOL_API_PORT 로 프록시) 타입 클라이언트.
// woori-answer-key/frontend/src/WooriApi.ts 를 옮긴 것 — 🔔 관리 패널(SolDevPanel)이 쓰는 엔드포인트가 핵심이다.
// 금액은 원 단위 정수, 시각은 로컬 'YYYY-MM-DDTHH:mm:ss' (Asia/Seoul). 오류는 { error, code, … } → SolApiError.
// 이름·계좌번호는 시드의 더미 값이다.
import { useSyncExternalStore } from 'react'

/* ───────────────────────── 응답 모양 ───────────────────────── */

export interface Account {
  id: number
  bank: string
  bankCode: string
  /** '신한은행' */
  bankName: string
  /** '신한' */
  bankShort: string
  /** 프론트 에셋 이름 (SOL 은 null) */
  logo: string | null
  /** '신한 주거래 통장' */
  product: string
  productNoSpace: string
  /** '110-123-456789' (3-3-6) */
  number: string
  /** '한도제한' 칩 */
  badge: string | null
  ownerName: string
  balance: number
  /** 출금가능금액 (= 잔액) */
  withdrawable: number
  dailyLimit?: number | null
  remainingDailyLimit?: number | null
}

export type TxType = 'in' | 'out'
export type TxTypeFilter = 'all' | TxType
export type TxPeriod = 'thisMonth' | '3m' | '6m' | '1y' | 'custom'
export type TxOrder = 'desc' | 'asc'

export interface TxItem {
  /** 'tx-20261201-091203' */
  id: string
  accountId: number
  occurredAt: string
  displayName: string
  /** 부호 있는 정수 (출금 음수) */
  amount: number
  balanceAfter: number
  type: TxType
  /** 거래구분 = 화면의 채널(모바일·타행인터넷뱅킹 …) */
  code: string
  synthetic: boolean
  display: {
    dateLine: string
    amount: string
    balance: string
    amountColor: 'black' | 'blue'
    month: string
  }
}

export interface TxPage {
  range: { period: TxPeriod; from: string; to: string; fromDate: string; toDate: string; text: string }
  type: TxTypeFilter
  order: TxOrder
  labels: { period: string; type: string; order: string }
  limit: number
  total: number
  items: TxItem[]
  nextCursor: string | null
  summary: { inSum: number; outSum: number; inCount: number; outCount: number; design: true }
}

export interface TxQuery {
  period?: TxPeriod
  from?: string
  to?: string
  type?: TxTypeFilter
  order?: TxOrder
  cursor?: string | null
  limit?: number
}

export interface BankRef {
  name: string
  bankCode: string
  bankName: string
  accountNumber: string
  logo: string | null
}

export interface TxDetailField {
  key: string
  label: string
  value: string
  sub?: string
  placeholder?: string
  link?: string
  button?: string
}

export interface TxDetail {
  id: string
  accountId: number
  kind: 'deposit' | 'withdraw-transfer' | 'withdraw'
  type: TxType
  displayName: string
  amount: number
  occurredAt: string
  balanceAfter: number
  code: string
  requester: string | null
  recipient: BankRef | null
  recipientLabel: string | null
  myLabel: string | null
  receipt: boolean
  chequeAmount: number
  fee: number
  branch: string
  memo: string | null
  synthetic: boolean
  detailSrc: 'video' | 'rule'
  display: {
    pageTitle: string
    title: string
    amount: string
    amountColor: 'black' | 'blue'
    fields: TxDetailField[]
    search: string
    buttons: string[]
  }
}

export interface Recipient {
  id: number
  name: string
  bankCode: string
  bankName: string
  accountNumber: string
  logo: string | null
  date: string
  lastUsedAt: string
  favorite: boolean
}

export type RecipientTab = 'recommend' | 'frequent' | 'mine'

export interface Bank {
  code: string
  name: string
  short: string
  logo: string | null
  order: number
  kftc: string
  inGrid: boolean
  prefix: string
  prefixSrc: string
}

export interface BankChip {
  code: string
  name: string
  logo: string | null
}

export interface LookupResult {
  holderName: string
  bankCode: string
  bankName: string
  accountNumber: string
  logo: string | null
  firstTime: boolean
}

export type TicketState = 'checked' | 'verified' | 'done' | 'locked'

export interface Ticket {
  ticket: string
  state: TicketState
  fromAccountId: number
  from: { bankCode: string; bankName: string; bankShort: string; product: string; number: string; logo: string | null }
  to: BankRef
  holderName: string
  amount: number
  fee: number
  recipientLabel: string
  myLabel: string
  displayName: string
  firstTime: boolean
  duplicate: { minutesAgo: number; secondsAgo: number; at: string; transactionId: string; text: string } | null
  withdrawable: number
  checkedAt: string
  transactionId?: string | null
  display: {
    amount: string
    confirmTo: string
    confirmAmount: string
    confirmSub: string
    fee: string
    footnote: string
    duplicateTitle: string | null
    duplicateAgo: string | null
    firstTimeChip: string | null
  }
}

export type TransferCheckRequest =
  | { fromAccountId: number; recipientId: number; amount: number; recipientLabel?: string; myLabel?: string }
  | { fromAccountId: number; bankCode: string; accountNumber: string; amount: number; recipientLabel?: string; myLabel?: string }

export interface Done {
  transactionId: string
  occurredAt: string
  holderName: string
  to: BankRef
  amount: number
  fee: number
  recipientLabel: string
  myLabel: string
  memo: string | null
  receipt: boolean
  balanceAfter: number
  recipientId: number | null
  favorite: boolean
  display: { title: string; account: string; amount: string }
}

export interface TransferResult {
  transaction: TxItem
  balanceAfter: number
  done: Done
}

/** 🔔 관리 패널 */
export interface Profile {
  userName: string
}

/** 받는 분 = 계좌번호 조회 디렉터리 한 줄. id 'KB-12345678901234' */
export interface Payee {
  id: string
  bank: { code: string; name: string; short: string; logo: string | null }
  number: string
  holder: string
  favorite: boolean
  showRecent: boolean
}

/** PATCH /api/transactions/:id — 거래내역 상세에 보이는 값 */
export interface TxPatch {
  merchant?: string
  amount?: number
  at?: string
  code?: string
  branch?: string
  chequeAmount?: number
  requester?: string
  counterBank?: string
  counterNumber?: string
  counterHolder?: string
  recipientLabel?: string
}

export interface HealthResult {
  ok: boolean
  db: 'ok' | 'empty'
  now: string
}

export type DevScenario = 'start'

export interface DevResetResult {
  ok: boolean
  scenario: DevScenario
  balance: number
  transactions: number
  clock: unknown
  now: string
  source: string
}

export interface ClockView {
  now: string
  source: 'override' | 'env' | 'real'
}

/* ───────────────────────── 요청 ───────────────────────── */

export class SolApiError extends Error {
  readonly status: number
  readonly body: unknown
  readonly code: string | undefined
  constructor(status: number, message: string, body: unknown, code?: string) {
    super(message)
    this.name = 'SolApiError'
    this.status = status
    this.body = body
    this.code = code
  }
}

const BASE = '/api'

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  if (!res.ok) {
    const obj = data && typeof data === 'object' ? (data as { error?: unknown; code?: unknown }) : null
    const msg = obj && typeof obj.error === 'string' ? obj.error : `${method} ${path} → ${res.status}`
    const code = obj && typeof obj.code === 'string' ? obj.code : undefined
    throw new SolApiError(res.status, msg, data, code)
  }
  return data as T
}

const enc = encodeURIComponent

function qs(params: Record<string, string | number | null | undefined>): string {
  const entries = Object.entries(params)
    .filter((e): e is [string, string | number] => e[1] !== undefined && e[1] !== null && e[1] !== '')
    .map(([k, v]) => [k, String(v)])
  return entries.length ? '?' + new URLSearchParams(entries).toString() : ''
}

export const solApi = {
  health: (signal?: AbortSignal) => request<HealthResult>('GET', '/health', undefined, signal),

  getAccounts: (signal?: AbortSignal) => request<Account[]>('GET', '/accounts', undefined, signal),
  getAccount: (id: number, signal?: AbortSignal) => request<Account>('GET', `/accounts/${enc(String(id))}`, undefined, signal),

  getTransactions: (accountId: number, q: TxQuery = {}, signal?: AbortSignal) =>
    request<TxPage>(
      'GET',
      `/accounts/${enc(String(accountId))}/transactions${qs({ period: q.period, from: q.from, to: q.to, type: q.type, order: q.order, cursor: q.cursor, limit: q.limit })}`,
      undefined,
      signal,
    ),
  getTransaction: (id: string, signal?: AbortSignal) => request<TxDetail>('GET', `/transactions/${enc(id)}`, undefined, signal),

  getRecipients: (tab: RecipientTab = 'recommend', signal?: AbortSignal) =>
    request<Recipient[]>('GET', `/recipients${qs({ tab })}`, undefined, signal),
  setRecipientFavorite: (id: number, favorite?: boolean) =>
    request<Recipient>('POST', `/recipients/${enc(String(id))}/favorite`, favorite === undefined ? {} : { favorite }),
  deleteRecipient: (id: number) => request<{ ok: true }>('DELETE', `/recipients/${enc(String(id))}`),

  getBanks: (type: 'bank' | 'securities' = 'bank', signal?: AbortSignal) => request<Bank[]>('GET', `/banks${qs({ type })}`, undefined, signal),
  suggestBanks: (digits: number, signal?: AbortSignal) => request<BankChip[]>('GET', `/banks/suggest${qs({ digits, seq: 'v2' })}`, undefined, signal),

  lookup: (bankCode: string, accountNumber: string) => request<LookupResult>('POST', '/lookup', { bankCode, accountNumber }),

  checkTransfer: (req: TransferCheckRequest) => request<Ticket>('POST', '/transfers/check', req),
  getTicket: (ticket: string, signal?: AbortSignal) => request<Ticket>('GET', `/transfers/check/${enc(ticket)}`, undefined, signal),
  verifyPassword: (ticket: string, pin: string) => request<{ ok: true; ticket: string; state: 'verified' }>('POST', '/transfers/password', { ticket, pin }),
  executeTransfer: (ticket: string, labels: { recipientLabel?: string; myLabel?: string } = {}) =>
    request<TransferResult>('POST', '/transfers', { ticket, ...labels }),
  getDone: (txId: string, signal?: AbortSignal) => request<Done>('GET', `/transfers/${enc(txId)}`, undefined, signal),

  devReset: (scenario: DevScenario, now?: string) => request<DevResetResult>('POST', '/dev/reset', now ? { scenario, now } : { scenario }),
  devClock: (now?: string | null) => (now === undefined ? request<ClockView>('GET', '/dev/clock') : request<ClockView>('POST', '/dev/clock', { now })),

  /* 🔔 관리 패널 (SolDevPanel) */
  getProfile: () => request<Profile>('GET', '/profile'),
  updateProfile: (body: { userName: string }) => request<Profile>('PATCH', '/profile', body),
  reset: (mode: 'empty' | 'example') => request<{ ok: true }>('POST', '/reset', { mode }),
  /** 거래내역 붙여넣기 (SolStatementPaste): DB 를 붙여넣은 명세로 통째로 바꾼다 */
  resetStatement: (statement: PastedStatement) => request<{ ok: true }>('POST', '/reset', { mode: 'statement', statement }),
  getAllBanks: () => request<Bank[]>('GET', '/banks?all=1'),
  addAccount: (body: { name?: string; number: string; balance: number }) => request<Account>('POST', '/accounts', body),
  updateAccount: (id: number, body: { balance?: number; name?: string; number?: string }) => request<Account>('PATCH', `/accounts/${enc(String(id))}`, body),
  deleteAccount: (id: number) => request<{ ok: true }>('DELETE', `/accounts/${enc(String(id))}`),
  createTransaction: (accountId: number, body: { merchant: string; amount: number; code?: string; at?: string }) =>
    request<TxItem>('POST', `/accounts/${enc(String(accountId))}/transactions`, body),
  updateTransaction: (id: string, body: TxPatch) => request<TxDetail>('PATCH', `/transactions/${enc(id)}`, body),
  deleteTransaction: (id: string) => request<{ ok: true }>('DELETE', `/transactions/${enc(id)}`),
  getPayees: () => request<Payee[]>('GET', '/payees'),
  addPayee: (body: { bankCode: string; number: string; holder: string; showRecent?: boolean }) => request<Payee>('POST', '/payees', body),
  updatePayee: (id: string, body: { holder?: string; number?: string; showRecent?: boolean; favorite?: boolean }) =>
    request<Payee>('PATCH', `/payees/${enc(id)}`, body),
  deletePayee: (id: string) => request<{ ok: true }>('DELETE', `/payees/${enc(id)}`),
}

/* ───────────────────────── 🔔 관리 패널 데이터 버전 ───────────────────────── */
// 패널이 데이터를 바꾸면 버전을 올리고, 열려 있는 화면이 다시 받는다.

let dataVersion = 0
const dataSubs = new Set<() => void>()

export function notifySolDataChanged(): void {
  dataVersion++
  for (const f of dataSubs) f()
}

export function useSolDataVersion(): number {
  return useSyncExternalStore(
    (f) => {
      dataSubs.add(f)
      return () => dataSubs.delete(f)
    },
    () => dataVersion,
    () => 0,
  )
}

export type SolApi = typeof solApi

/** 붙여넣은 거래내역 명세 (backend/panel.js reset 이 받는 모양 · 최신 → 과거) */
export type PastedStatement = {
  account: { ownerName: string; digits: string; product: string }
  balance: number
  rows: { date: string; time: string | null; kind: string; text: string; out: number; in: number; bal: number }[]
}
