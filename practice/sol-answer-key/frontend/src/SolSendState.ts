/*
 * SolSendState — 송금 흐름('/send/...') 단계 사이 상태 전달 규칙. 다음 화면 담당은 이 주석대로만 하면 된다.
 *
 * ■ 경로 (SolSendRoutes.ts, 탭바 없는 전체 높이 하위 화면, 전부 SolSendLayout 의 자식)
 *     '/send'          SolSendWho      누구에게 보낼까요? (최근/내계좌/자주 탭 + '계좌번호 직접 입력' 칸)   ← 진입점
 *     '/send/amount'   SolSendAmount   얼마를 보낼까요 (키패드, +1만/+5만/+10만/전액)
 *     '/send/confirm'  SolSendConfirm  …보낼까요? (보내는/받는 계좌, 받는분 메모·내통장 메모(고정, 연필은 장식), 보내기)
 *     '/send/done'     SolSendDone     …보냈어요. (추가이체/상세보기, 공유/확인)
 *   진입: navigate('/send')  (금융>은행·계좌 상세의 [이체] 버튼이 이렇게 연다)
 *
 * ■ 상태는 어디에: SolSendLayout(.tsx) 이 useReducer 로 들고 SolSendContext 로 내려준다. 레이아웃은 '/send' 하위를
 *   오가는 동안 계속 마운트돼 있으니 단계 사이에 상태가 유지되고, '/send' 밖으로 나가면(홈·금융 등) 언마운트되어
 *   흐름 상태(받는 계좌·금액·결과)는 처음으로 돌아간다. URL 쿼리·location.state·localStorage 로 넘기지 않는다.
 *   예외 하나 — 출금 계좌 잔액: 실제 돈이 나간 결과라 흐름 밖(홈 자산 카드 등)도 같은 값을 봐야 하고, 흐름을
 *   다시 열어도 1원으로 되살아나면 안 된다. 그래서 잔액만 이 모듈의 작은 장부(srcBalance)에 한 벌만 둔다:
 *   처음 SOL_SEND_BALANCE(=1), completeSend 성공 때만 줄어들고 절대 늘지 않는다. 흐름 안에서는 useSolSend().balance,
 *   흐름 밖에서는 useSolSrcBalance() 로 같은 값을 읽는다 (앱 새로고침 때만 처음 값으로 돌아간다 — 다른 상태와 같음).
 *
 * ■ 화면에서 쓰는 법 — 오직 useSolSend() 하나:
 *     const { state, balance, selectRecipient, setAmount, completeSend, restart } = useSolSend()
 *     state.recipient : SolSendEntry | null    고른 받는 계좌 (SolSendDirectory 의 고정 표 항목만 들어올 수 있다)
 *     state.amount    : number | null          입력 중인 금액 (검증 전 값일 수 있다 — 화면은 validateSendAmount(amount, balance) 로 오류문구 표시)
 *     state.result    : SolSendResult | null   보낸 뒤 완료 정보 (완료 화면은 이것만 읽는다)
 *     balance         : number                 현재 출금가능금액 (처음 SOL_SEND_BALANCE=1, 보낸 뒤 0)
 *
 *   1) 받는 사람 화면: 최근 행 탭 → selectRecipient(e.bankCode, e.accountDigits)
 *                      직접 입력 → selectRecipient(null, 입력문자열)
 *      둘 다 SolSendLookup 을 돌려준다. found 면 상태가 바뀌고 바로 navigate('/send/amount') 하면 된다.
 *      found:false 면 상태는 그대로, lookup.message 를 화면에 보여준다. (키 입력마다 미리보기가 필요하면
 *      SolSendDirectory.findDirectoryEntry 를 직접 불러도 된다 — 상태는 안 바뀐다.)
 *   2) 금액 화면: 키패드 → setAmount(applySendAmountKey(state.amount, key)), 칩 → setAmount(addSendAmount(state.amount, 10000)),
 *      전액 → setAmount(balance). [다음] → validateSendAmount(state.amount, balance) 가 ok 일 때만 navigate('/send/confirm').
 *      단, state.recipient.closedAccount(해약 계좌)면 이동 대신 SOL_SEND_CLOSED_ACCOUNT_ERROR 대화상자.
 *   3) 확인 화면: [보내기] → (영상의 6~7초 검은 화면 = 보안 오버레이 자리에 짧은 로딩 스피너를 로컬 상태로 띄운 뒤)
 *      const r = completeSend()  — 여기서 받는 계좌·금액·잔액을 다시 검사하고, 통과하면 결과 저장 + 잔액 차감 +
 *      '/send/done' 으로 replace 이동까지 한 번에 한다 (화면이 navigate 를 따로 부르지 않는다).
 *      r.ok === false 면 r.message 를 보여준다 (예: 이미 보내서 잔액 0원 → '출금가능금액이 부족합니다').
 *   4) 완료 화면: state.result 로 문구 구성. [추가이체] → restart() ('/send' 로 replace, 잔액은 유지 = 0원이라 더는 못 보냄).
 *      [상세보기] → result.canon 이면 navigate('/finance/bank/transfer-lookup/detail') (이미 만든 같은 이체 상세).
 *      [확인]·닫기 → 영상은 홈 + 연말 이벤트 팝업. 팝업이 필요하면 '/send/done' 의 자식 오버레이 라우트
 *      (예: 'event', <SolOverlay>)로 SolSendRoutes.ts 에 더하고, 팝업 닫기에서 navigate('/home', { replace: true }).
 *   뒤로/닫기(X) 버튼은 전부 useSolBack() (SolNav.ts) — 여기 상태와 무관.
 *
 * ■ 단계 가드 (SolSendLayout 이 대신 한다 — 화면은 신경 쓰지 않아도 됨): 새로고침·딥링크·완료 후 뒤로로
 *   전제 없이 들어오면 replace 로 돌려보낸다. amount/confirm 은 recipient 필요 + 아직 안 보냄(result null),
 *   confirm 은 amount 도 필요(없으면 amount 로), done 은 result 필요. 아니면 '/send'.
 */
import { createContext, startTransition, useCallback, useContext, useSyncExternalStore, type Dispatch } from 'react'
import { useNavigate } from 'react-router-dom'
import { notifySolDataChanged, solApi } from './SolApi.ts'
import { SOL_DATETIME } from './SolData.ts'
import {
  buildSendResult,
  findDirectoryEntry,
  SOL_SEND_AMOUNT_MAX_DIGITS,
  SOL_SEND_BALANCE,
  SOL_SEND_CLOSED_ACCOUNT_ERROR,
  validateSendAmount,
  type SolSendAmountCheck,
  type SolSendEntry,
  type SolSendLookup,
  type SolSendResult,
} from './SolSendDirectory.ts'

// ─── 출금 계좌 잔액 장부 (흐름 밖까지 살아 있는 유일한 값 — 머리 주석 '예외 하나') ──────────────────────

let srcBalance: number = SOL_SEND_BALANCE
const srcBalanceListeners = new Set<() => void>()

function subscribeSrcBalance(listener: () => void): () => void {
  srcBalanceListeners.add(listener)
  return () => {
    srcBalanceListeners.delete(listener)
  }
}

function getSrcBalance(): number {
  return srcBalance
}

/** 보낸 금액만큼만 줄인다. 0 아래로 안 가고, 어떤 입력으로도 늘지 않는다. completeSend 만 부른다 */
function debitSrcBalance(amount: number): void {
  if (!Number.isSafeInteger(amount) || amount <= 0) return
  const next = Math.max(0, Math.min(srcBalance, srcBalance - amount))
  if (next === srcBalance) return
  srcBalance = next
  srcBalanceListeners.forEach((l) => l())
}

/**
 * 출금 계좌 잔액을 백엔드 값으로 맞춘다 (woori 처럼 화면이 백엔드를 읽는 '풀 라이브' 모드 — SolBackend.useSolBackendBalanceSync 가 부른다).
 * debitSrcBalance 와 달리 절대값을 그대로 쓴다 (🔔 관리 패널에서 잔액을 올릴 수도 있으니). 백엔드가 이 잔액의 진짜 출처다.
 */
export function setSrcBalanceFromBackend(next: number): void {
  if (!Number.isSafeInteger(next) || next < 0 || next === srcBalance) return
  srcBalance = next
  srcBalanceListeners.forEach((l) => l())
}

/** 출금 계좌(SOL_SRC) 현재 잔액 — 송금 흐름 밖 화면(홈 자산 카드)이 읽는다. 백엔드 잔액을 따라간다 (처음 1, 보낸 뒤 0) */
export function useSolSrcBalance(): number {
  return useSyncExternalStore(subscribeSrcBalance, getSrcBalance, getSrcBalance)
}

export interface SolSendFlowState {
  readonly recipient: SolSendEntry | null
  readonly amount: number | null
  readonly result: SolSendResult | null
}

export const SOL_SEND_INITIAL: SolSendFlowState = { recipient: null, amount: null, result: null }

export type SolSendAction =
  | { type: 'select'; recipient: SolSendEntry }
  | { type: 'amount'; amount: number | null }
  | { type: 'commit'; result: SolSendResult }
  | { type: 'restart' }

export function solSendReducer(s: SolSendFlowState, a: SolSendAction): SolSendFlowState {
  switch (a.type) {
    case 'select':
      return { ...s, recipient: a.recipient, amount: null, result: null }
    case 'amount': {
      const ok = a.amount === null || (Number.isSafeInteger(a.amount) && a.amount >= 0 && String(a.amount).length <= SOL_SEND_AMOUNT_MAX_DIGITS)
      return ok ? { ...s, amount: a.amount === 0 ? null : a.amount } : s
    }
    case 'commit':
      return { ...s, result: a.result }
    case 'restart':
      return { ...s, recipient: null, amount: null, result: null }
  }
}

export interface SolSendContextValue {
  state: SolSendFlowState
  dispatch: Dispatch<SolSendAction>
}

export const SolSendContext = createContext<SolSendContextValue | null>(null)

export type SolSendComplete = { ok: true; result: SolSendResult } | { ok: false; message: string }

export function useSolSend() {
  const ctx = useContext(SolSendContext)
  if (!ctx) throw new Error('useSolSend 는 /send 라우트(SolSendLayout) 안에서만 쓴다')
  const { state, dispatch } = ctx
  const navigate = useNavigate()
  const balance = useSolSrcBalance()

  const selectRecipient = useCallback(
    (bankCode: string | null, rawInput: unknown): SolSendLookup => {
      const lookup = findDirectoryEntry(bankCode, rawInput)
      if (lookup.found) dispatch({ type: 'select', recipient: lookup.entry })
      return lookup
    },
    [dispatch],
  )

  const setAmount = useCallback((amount: number | null) => dispatch({ type: 'amount', amount }), [dispatch])

  const completeSend = useCallback((): SolSendComplete => {
    if (state.result) return { ok: false, message: '이미 처리된 이체입니다' }
    const r = state.recipient
    // 받는 계좌를 고정 표에서 다시 찾는다 — 상태에 표 밖 객체가 들어올 길이 없지만 마지막 관문에서 한 번 더
    const lookup = r ? findDirectoryEntry(r.bankCode, r.accountDigits) : null
    if (!lookup || !lookup.found) return { ok: false, message: '입력하신 계좌 정보를 확인할 수 없습니다' }
    // 해약 계좌는 금액 화면에서 이미 막지만(대화상자), 마지막 관문에서도 거절
    if (lookup.entry.closedAccount) return { ok: false, message: SOL_SEND_CLOSED_ACCOUNT_ERROR.message }
    const check: SolSendAmountCheck = validateSendAmount(state.amount, getSrcBalance())
    if (!check.ok) return { ok: false, message: check.message }
    const result = buildSendResult(lookup.entry, check.amount)
    debitSrcBalance(check.amount)
    // 풀 라이브: 이 출금을 백엔드에도 기록한다 (woori 처럼 화면이 백엔드를 읽으니, 홈 자산카드·금융>계좌 거래내역이 '보낸 후'로 함께 바뀐다).
    // 로컬 장부(srcBalance)는 이미 즉시 줄었고, 백엔드 기록이 끝나면 notify → useSolBackendBalanceSync 가 잔액을 다시 맞춘다.
    // 시각은 영상 그대로(SOL_DATETIME). 실패해도 흐름은 그대로 진행한다 (화면 로컬 잔액은 이미 반영됨).
    void solApi
      .createTransaction(1, { merchant: lookup.entry.holderName, amount: -check.amount, code: '모바일', at: SOL_DATETIME.replace(/\./g, '-').replace(' ', 'T') })
      .then(() => notifySolDataChanged())
      .catch((e: unknown) => console.error('[sol] 송금 백엔드 기록 실패 (화면 로컬 잔액은 반영됨)', e))
    // 결과 저장과 이동을 한 transition 에 묶는다 — 사이 렌더에서 단계 가드가 '/send/confirm' 을 튕기지 않게
    startTransition(() => {
      dispatch({ type: 'commit', result })
      void navigate('/send/done', { replace: true })
    })
    return { ok: true, result }
  }, [state, dispatch, navigate])

  const restart = useCallback(() => {
    startTransition(() => {
      dispatch({ type: 'restart' })
      void navigate('/send', { replace: true })
    })
  }, [dispatch, navigate])

  return { state, balance, selectRecipient, setAmount, completeSend, restart }
}

/** 단계 가드 — 지금 pathname 에 있을 수 없으면 보낼 경로, 괜찮으면 null. SolSendLayout 이 쓴다 */
export function solSendRedirect(pathname: string, s: SolSendFlowState): string | null {
  const p = pathname.replace(/\/+$/, '')
  if (p === '/send/amount') return s.recipient && !s.result ? null : '/send'
  if (p === '/send/confirm') {
    if (!s.recipient || s.result) return '/send'
    // 해약 계좌(SC)는 금액 화면의 대화상자에서 막히므로 확인 화면에 직접 들어와도 금액 화면으로 돌려보낸다
    // (completeSend 도 따로 거절하지만, 확인 화면 자체를 그리지 않게 한 겹 더)
    return s.amount === null || s.recipient.closedAccount ? '/send/amount' : null
  }
  if (p === '/send/done' || p.startsWith('/send/done/')) return s.result ? null : '/send'
  return null
}
