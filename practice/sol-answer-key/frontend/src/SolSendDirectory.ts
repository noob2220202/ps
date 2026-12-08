/*
 * SolSendDirectory — 송금 흐름('/send/...')의 안전 경계. React 없음, 네트워크 없음, 순수 함수만.
 *
 * woori-answer-key/backend 의 안전 패턴을 클라이언트 TS 로 옮겼다 (sol-answer-key 엔 백엔드가 없다):
 *   parseBankAccount  → parseSendAccount   숫자·공백·'-' 만, 숫자만 남겨 6~16자리 (아니면 형식 오류)
 *   findDirectoryEntry → findDirectoryEntry 작은 고정 표(SOL_SEND_DIRECTORY)에서 '정확히 일치'만 찾는다. 없으면 found:false
 *   parseAmount + checkLimits → validateSendAmount  양의 정수 && 잔액 이하
 *
 * ■ 절대 보장 (이 파일을 고칠 때도 지킬 것)
 *   - 어떤 문자열을 입력해도 SOL_SEND_DIRECTORY 밖의 계좌가 found:true 가 되는 경로는 없다 (부분일치·접두일치·자동완성 없음).
 *   - 잔액은 SOL_SEND_BALANCE(= SolData.SOL_AMOUNT 의 숫자값 1) 고정. 그보다 큰 금액은 절대 ok:true 가 안 된다.
 *   - 어떤 함수도 throw 하지 않는다 (unknown 을 받아도) — 화면 코드는 키 입력마다 try/catch 없이 바로 불러도 된다.
 *
 * ■ 개인정보: 이름·계좌번호는 전부 더미 (privacy banlist 의 dummy_mapping 값 그대로). 은행명·은행코드는 공개 사실.
 *   SOL_SEND_DIRECTORY 의 9건 = 영상 '누구에게 보낼까요 > 최근 > 최근 보낸 계좌' 9행을 같은 순서로 더미화한 것.
 *   1행(이도윤 / 국민 SOL_DST_ACCOUNT)이 이 앱의 고정 시나리오(SolData.ts) 받는 계좌 = 본인 계좌 간 이체 대상.
 *   10행 이상은 영상에서 판독 불가라 지어내지 않는다.
 */
import {
  SOL_AMOUNT,
  SOL_DATETIME,
  SOL_DEPOSIT_CHANNEL,
  SOL_DST_ACCOUNT,
  SOL_DST_BANK,
  SOL_FEE,
  SOL_MEMO,
  SOL_NAME,
  SOL_PROCESS_NO,
  SOL_SRC_ACCOUNT,
  SOL_SRC_BANK,
} from './SolData.ts'

// ─── 은행 ──────────────────────────────────────────────────────────────────────

/** 금융결제원 표준 은행코드 (공개 정보). 이 흐름에 필요한 것만. */
export const SOL_SEND_BANKS = {
  '004': '국민',
  '020': '우리',
  '023': 'SC',
  '088': '신한',
  '089': '케이뱅크',
  '090': '카카오뱅크',
} as const

export type SolSendBankCode = keyof typeof SOL_SEND_BANKS

function isBankCode(v: unknown): v is SolSendBankCode {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(SOL_SEND_BANKS, v)
}

// ─── 고정 디렉터리 ────────────────────────────────────────────────────────────

export interface SolSendEntry {
  /** 안정 키 (React key·비교용). 화면에서 보여주지 않는다 */
  readonly id: string
  readonly bankCode: SolSendBankCode
  /** '국민', '케이뱅크' … (SOL_SEND_BANKS[bankCode]) */
  readonly bankName: string
  /** 숫자만. 화면 표시도 이 값 그대로 (영상의 최근 목록이 숫자만 보여준다) */
  readonly accountDigits: string
  /** 예금주 = 확인 화면 '받는분 메모'·'내통장 메모' 기본값, 완료 문구의 '{holderName}님' */
  readonly holderName: string
  /** 최근 목록에 굵게 보이는 이름 (보통 holderName 과 같다. 'GNB 이도윤' 처럼 별칭이 붙은 행만 다르다) */
  readonly label: string
  /**
   * 해약 계좌 — 목록에는 그대로 보이고 고를 수도 있지만, 금액 화면 [다음]에서 SOL_SEND_CLOSED_ACCOUNT_ERROR
   * 대화상자가 뜨고 확인 화면으로 못 간다 (영상 약 282-287초: SC 행 → 1원 → [다음] → '응답코드(EEF90411)').
   * completeSend 도 이 항목은 거절한다.
   */
  readonly closedAccount: boolean
}

function entry(
  id: string,
  bankCode: SolSendBankCode,
  accountDigits: string,
  holderName: string,
  label = holderName,
  closedAccount = false,
): SolSendEntry {
  return Object.freeze({ id, bankCode, bankName: SOL_SEND_BANKS[bankCode], accountDigits, holderName, label, closedAccount })
}

/** 해약 계좌로 [다음]을 눌렀을 때 영상 대화상자 문구 그대로 (f_0143, 약 283.5초) */
export const SOL_SEND_CLOSED_ACCOUNT_ERROR = Object.freeze({
  code: 'EEF90411',
  message: '해당 계좌는 해약 계좌로 거래가 불가합니다.',
})

/** SolData.ts 의 고정 시나리오 받는 계좌(본인 국민 계좌). 이 항목으로 보낸 결과만 SolData 상수와 그대로 맞춘다 */
export const SOL_SEND_CANON_ENTRY: SolSendEntry = entry('self-kb', '004', SOL_DST_ACCOUNT.replace(/\D/g, ''), SOL_NAME)

/**
 * 보낼 수 있는 계좌 전부 (= 영상의 '최근 보낸 계좌' 9행, 같은 순서 — 최근 탭은 이 배열을 그대로 렌더하면 된다).
 * 직접 입력도 이 9건 중 하나와 정확히 같을 때만 통과한다.
 */
export const SOL_SEND_DIRECTORY: readonly SolSendEntry[] = Object.freeze([
  SOL_SEND_CANON_ENTRY, // 1 이도윤 / 국민 12345678901234 (SOL_DST)
  entry('hanbit-kb', '004', '65512345678900', '(주)한빛물산'),
  entry('self-kbank', '089', '100112345678', SOL_NAME),
  entry('self-sc', '023', '60312345678', SOL_NAME, SOL_NAME, true), // 해약 계좌 — 영상에서 이 행만 EEF90411 로 막힌다
  entry('purun-shinhan', '088', '56200012345678', '(주)푸른나래'),
  entry('self-kakao', '090', '3333123456789', SOL_NAME),
  entry('self-shinhan-gnb', '088', '30091234567890', SOL_NAME, `GNB ${SOL_NAME}`),
  entry('limjun-kb', '004', '66041234567890', '임준'),
  entry('self-woori', '020', '1002345678901', SOL_NAME),
])

export function isCanonEntry(e: SolSendEntry): boolean {
  return e.bankCode === SOL_SEND_CANON_ENTRY.bankCode && e.accountDigits === SOL_SEND_CANON_ENTRY.accountDigits
}

// ─── 계좌 조회 ────────────────────────────────────────────────────────────────

export type SolSendLookupError = 'EMPTY' | 'INVALID_BANK' | 'INVALID_CHARS' | 'INVALID_LENGTH' | 'NOT_FOUND' | 'AMBIGUOUS'

export type SolSendLookup =
  | { readonly found: true; readonly entry: SolSendEntry }
  | { readonly found: false; readonly code: SolSendLookupError; readonly message: string }

function miss(code: SolSendLookupError, message: string): SolSendLookup {
  return { found: false, code, message }
}

/** woori parseBankAccount 와 같은 형식 검사 → 숫자 문자열 또는 오류 */
export function parseSendAccount(rawInput: unknown): { ok: true; digits: string } | { ok: false; code: SolSendLookupError; message: string } {
  if (typeof rawInput !== 'string' && typeof rawInput !== 'number') return { ok: false, code: 'EMPTY', message: '계좌번호를 입력해 주세요' }
  const raw = String(rawInput).trim()
  if (!raw) return { ok: false, code: 'EMPTY', message: '계좌번호를 입력해 주세요' }
  if (!/^[\d\s-]+$/.test(raw)) return { ok: false, code: 'INVALID_CHARS', message: "계좌번호는 숫자와 '-' 만 입력할 수 있습니다" }
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 6 || digits.length > 16) return { ok: false, code: 'INVALID_LENGTH', message: '계좌번호 자릿수가 올바르지 않습니다' }
  return { ok: true, digits }
}

/**
 * 받는 계좌 조회. 형식 검사 → SOL_SEND_DIRECTORY 에서 (은행코드, 숫자) 정확히 일치.
 *   bankCode: '004' 같은 코드. null 이면 '은행 무관' — 영상의 '계좌번호 직접 입력' 칸은 은행 선택이 없어서
 *             숫자만으로 정확히 하나가 맞을 때만 통과 (둘 이상이면 AMBIGUOUS — 지금 표엔 그런 숫자가 없다).
 * 절대 throw 하지 않는다. 최근 목록 행을 눌렀을 때도 이 함수를 거친다 (SolSendState.selectRecipient).
 */
export function findDirectoryEntry(bankCode: string | null, rawInput: unknown): SolSendLookup {
  if (bankCode !== null && !isBankCode(bankCode)) return miss('INVALID_BANK', '금융회사를 선택해 주세요')
  const parsed = parseSendAccount(rawInput)
  if (!parsed.ok) return miss(parsed.code, parsed.message)
  const hits = SOL_SEND_DIRECTORY.filter((e) => e.accountDigits === parsed.digits && (bankCode === null || e.bankCode === bankCode))
  if (hits.length === 1) return { found: true, entry: hits[0] }
  if (hits.length > 1) return miss('AMBIGUOUS', '금융회사를 선택해 주세요')
  return miss('NOT_FOUND', '입력하신 계좌 정보를 확인할 수 없습니다')
}

// ─── 금액 ─────────────────────────────────────────────────────────────────────

/** 출금 계좌(SOL_SRC) 잔액 = SolData.SOL_AMOUNT('1원') 의 숫자값. 고정. */
export const SOL_SEND_BALANCE: number = Number(SOL_AMOUNT.replace(/\D/g, ''))

/** 금액 칸 최대 자릿수 (키패드가 더 못 늘린다). 잔액 검사와 별개로 Number 정밀도 보호용 */
export const SOL_SEND_AMOUNT_MAX_DIGITS = 12

export type SolSendAmountError = 'INVALID_AMOUNT' | 'INSUFFICIENT_BALANCE'

export type SolSendAmountCheck =
  | { readonly ok: true; readonly amount: number }
  | { readonly ok: false; readonly code: SolSendAmountError; readonly message: string }

/** 양의 정수 && balance 이하일 때만 ok. balance 는 SolSendState 의 현재 잔액 (처음 SOL_SEND_BALANCE, 보낸 뒤 0) */
export function validateSendAmount(amount: unknown, balance: number): SolSendAmountCheck {
  if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, code: 'INVALID_AMOUNT', message: '이체 금액은 1원 이상 입력해 주세요' }
  }
  const bal = Number.isSafeInteger(balance) && balance > 0 ? Math.min(balance, SOL_SEND_BALANCE) : 0
  if (amount > bal) return { ok: false, code: 'INSUFFICIENT_BALANCE', message: '출금가능금액이 부족합니다' }
  return { ok: true, amount }
}

export type SolSendKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '00' | 'back'

/** 키패드 한 번 → 새 금액 (null = 비어 있음). 자릿수 상한을 넘는 입력은 무시. 검증은 validateSendAmount 가 따로 한다 */
export function applySendAmountKey(current: number | null, key: SolSendKey): number | null {
  const s = current === null ? '' : String(current)
  if (key === 'back') {
    const next = s.slice(0, -1)
    return next ? Number(next) : null
  }
  if (!/^(\d|00)$/.test(key)) return current
  const next = (s + key).replace(/^0+/, '')
  if (!next) return null
  if (next.length > SOL_SEND_AMOUNT_MAX_DIGITS) return current
  return Number(next)
}

/** '+1만'·'+5만'·'+10만' 칩. 자릿수 상한에서 멈춘다. '전액' 은 현재 잔액을 그대로 setAmount 하면 된다 */
export function addSendAmount(current: number | null, delta: number): number | null {
  const next = (current ?? 0) + delta
  if (!Number.isSafeInteger(next) || next <= 0) return current
  return String(next).length > SOL_SEND_AMOUNT_MAX_DIGITS ? current : next
}

/** 1 → '1원', 10000 → '10,000원' */
export function formatWon(n: number): string {
  return `${n.toLocaleString('ko-KR')}원`
}

// ─── 완료 결과 ────────────────────────────────────────────────────────────────

export interface SolSendResult {
  readonly recipient: SolSendEntry
  readonly amount: number
  /** '1원' — 고정 시나리오 수신 계좌면 SolData.SOL_AMOUNT 그대로 */
  readonly amountText: string
  readonly fee: string
  readonly datetime: string
  readonly processNo: string
  readonly depositChannel: string
  readonly srcBank: string
  readonly srcAccount: string
  readonly memoToRecipient: string
  readonly memoMine: string
  /** true = SolData.ts 의 고정 시나리오 이체 그 자체 → 상세보기는 기존 이체결과 조회('/finance/bank/transfer-lookup/detail')와 같은 건 */
  readonly canon: boolean
}

/**
 * 검증이 끝난 (recipient, amount) → 완료 화면 정보. SolSendState.completeSend 만 부른다.
 * 고정 시나리오 수신 계좌(1행)면 전부 SolData 상수 — 이체결과 조회·계좌 거래내역이 이미 보여주는 그 이체와 한 글자도 안 다르다.
 * 다른 계좌면 그 계좌의 더미 정보 + 같은 데모 시각, 처리번호만 다른 더미.
 */
export function buildSendResult(recipient: SolSendEntry, amount: number): SolSendResult {
  const canon = isCanonEntry(recipient) && amount === SOL_SEND_BALANCE
  return Object.freeze({
    recipient,
    amount,
    amountText: canon ? SOL_AMOUNT : formatWon(amount),
    fee: SOL_FEE,
    datetime: SOL_DATETIME,
    processNo: canon ? SOL_PROCESS_NO : '088N000000002',
    depositChannel: SOL_DEPOSIT_CHANNEL,
    srcBank: SOL_SRC_BANK,
    srcAccount: SOL_SRC_ACCOUNT,
    memoToRecipient: canon ? SOL_MEMO : recipient.holderName,
    memoMine: canon ? SOL_MEMO : recipient.holderName,
    canon,
  })
}

// DEV 자가 점검 — 고정 시나리오가 SolData 와 어긋나면 바로 보이게
if (import.meta.env.DEV) {
  if (SOL_SEND_BALANCE !== 1) console.error('[SolSendDirectory] SOL_SEND_BALANCE 가 1 이 아니다', SOL_SEND_BALANCE)
  if (SOL_SEND_CANON_ENTRY.bankName !== SOL_DST_BANK) console.error('[SolSendDirectory] 고정 수신 은행이 SOL_DST_BANK 와 다르다')
}
