// SolFinanceBankAccount — 금융 > 은행 > 계좌 상세(거래내역) + 거래내역 상세 바텀시트.
//   경로(SolFinanceBankRoutes.ts, 탭바 없는 하위 화면):
//     '/finance/bank/account'            계좌 상세 — 잔액 0원(이체 후 최종 상태) · [이체] · 모임가기 · 거래내역 2건
//     '/finance/bank/account/tx/:txId'   거래내역 상세 바텀시트 (계좌 상세 위에 겹치는 자식 라우트, 뒤로가 시트만 닫는다)
//   영상 약 324-330초·380-398초(같은 화면이 두 번 나온다) 기준. 거래내역 행을 누르면 시트가 열리고,
//   시트 안 "이체결과 조회 >" 만 기존(수정 금지) 이체결과 조회 흐름 '/finance/bank/transfer-lookup'(SolFilter)으로 간다.
//   이때 시트 기록을 replace 로 바꿔 넣는다 — 영상에서도 조회 화면에서 뒤로 오면 시트가 닫힌 계좌 상세로 돌아온다(386초).
//   SolFilter 는 늘 '조회 전' 상태로 열린다(그 컴포넌트에 미리 조회된 상태로 여는 props 가 없고 수정 금지라서) —
//   영상에선 이미 조회된 결과가 보이지만, 사용자가 [조회]를 한 번 눌러야 하는 작은 차이가 남는다.
//   입력 칸 없음(절대 규칙 1): 시트의 메모 칸은 자리표시 글자만 있는 정적 상자다. 공유·계좌관리·홈·[이체]·
//   모임가기·검색은 대상 화면이 이 배치 범위 밖이라 장식용. 잔액 토글은 거래 후 잔액 표시를 켜고 끈다.
//   '3개월 · 전체 · 최신순' 필터는 누르면 조회 조건 시트(기간 · 거래유형 · 정렬)가 열리고 [확인] 으로 목록에 적용한다 —
//   영상에선 이 필터를 누르지 않아 시트 모양은 이 화면의 거래내역 상세 시트와 같은 틀로 만들었다(영상 근거 없음).
//   개인정보: 이름·계좌번호는 SolData.ts 더미값, 금액은 이 데모 시나리오의 1원/0원 고정값뿐.
import './SolFinanceBankAccount.css'
import { Fragment, useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { SolShellContext } from './SolShell.ts'
import { useSolBack } from './SolNav.ts'
import { useSolMainAccount, useSolMainAccountTxs } from './SolBackend.ts'
import type { TxItem } from './SolApi.ts'
import { SolCropSlot } from './SolCropArt.tsx'
import { useSolLimitBadge } from './SolPrefs.ts'

interface BankTx {
  id: string
  name: string
  /** 부호 붙은 거래금액 */
  amount: string
  incoming: boolean
  time: string
  channel: string
  /** 거래 후 잔액 */
  balance: string
  datetime: string
  /** 이체결과 조회로 이어지는 출금 이체인지 (기존 이체결과 조회 흐름이 이 거래를 보여준다) */
  lookup: boolean
}

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
/** '2026-12-08T21:03:56' → '2026.12.08 21:03:56' */
const fmtDateTime = (iso: string) => `${iso.slice(0, 10).replace(/-/g, '.')} ${iso.slice(11, 19)}`
/** '2026.12.08 21:03:56' → '12월 8일' */
function dateHeader(datetime: string): string {
  const [, mm, dd] = datetime.slice(0, 10).split('.')
  return `${Number(mm)}월 ${Number(dd)}일`
}

/** 백엔드 거래 → 화면 행 (최신순). 채널 = 거래구분(code), 출금(type 'out')이면 이체결과 조회로 이어진다 */
function toBankTx(tx: TxItem): BankTx {
  return {
    id: tx.id,
    name: tx.displayName,
    amount: tx.display.amount,
    incoming: tx.type === 'in',
    time: tx.occurredAt.slice(11, 19),
    channel: tx.code,
    balance: won(tx.balanceAfter),
    datetime: fmtDateTime(tx.occurredAt),
    lookup: tx.type === 'out',
  }
}

/** 금융>계좌 거래내역 — 백엔드(🔔 관리 패널)에서 읽는다. 처음(보내기 전)엔 입금 1건, 앱에서 송금하면 2건(영상) */
function useSolBankTxs(): BankTx[] {
  return useSolMainAccountTxs().map(toBankTx)
}

const ACCOUNT_PATH = '/finance/bank/account'

const FILTER_PERIODS = ['1주일', '1개월', '3개월', '6개월'] as const
const FILTER_KINDS = ['전체', '입금', '출금'] as const
const FILTER_ORDERS = ['최신순', '과거순'] as const
interface TxFilter {
  period: (typeof FILTER_PERIODS)[number]
  kind: (typeof FILTER_KINDS)[number]
  order: (typeof FILTER_ORDERS)[number]
}
const DEFAULT_FILTER: TxFilter = { period: '3개월', kind: '전체', order: '최신순' }

/** 기간 시작 'YYYY.MM.DD' — 기준일(가장 최근 거래일, 없으면 오늘)에서 기간만큼 앞 */
function periodStart(ref: string, period: TxFilter['period']): string {
  const [y, m, d] = ref.split('.').map(Number)
  const date = new Date(y, m - 1, d)
  if (period === '1주일') date.setDate(date.getDate() - 7)
  else date.setMonth(date.getMonth() - (period === '1개월' ? 1 : period === '3개월' ? 3 : 6))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}.${p(date.getMonth() + 1)}.${p(date.getDate())}`
}

/** 조회 조건을 목록에 적용 — 기간(날짜 문자열 비교) · 입금/출금 · 정렬(백엔드 목록은 최신순) */
function applyTxFilter(txs: BankTx[], f: TxFilter): BankTx[] {
  const today = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const ref = txs.length ? txs[0].datetime.slice(0, 10) : `${today.getFullYear()}.${p(today.getMonth() + 1)}.${p(today.getDate())}`
  const from = periodStart(ref, f.period)
  const out = txs.filter((t) => t.datetime.slice(0, 10) >= from && (f.kind === '전체' || (f.kind === '입금') === t.incoming))
  return f.order === '최신순' ? out : [...out].reverse()
}

export function SolFinanceBankAccountPage() {
  const navigate = useNavigate()
  const back = useSolBack()
  const [showBalance, setShowBalance] = useState(true)
  const [filter, setFilter] = useState<TxFilter>(DEFAULT_FILTER)
  const [filterOpen, setFilterOpen] = useState(false)
  const shell = useContext(SolShellContext)
  const account = useSolMainAccount()
  const limitBadge = useSolLimitBadge()
  const txs = applyTxFilter(useSolBankTxs(), filter)
  const accountBalance = won(account.balance)
  // 날짜별로 묶는다 — 날짜가 바뀔 때마다 구분선 + '12월 8일' 머리글 (영상은 거래가 모두 같은 날이라 머리글 하나뿐)
  const groups: { label: string; txs: BankTx[] }[] = []
  for (const tx of txs) {
    const label = dateHeader(tx.datetime)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.txs.push(tx)
    else groups.push({ label, txs: [tx] })
  }

  return (
    <>
      <div className="sol-screen sol-page sol-fin-acct">
        <header className="sol-fin-acct__header">
          <button type="button" className="sol-fin-acct__back" aria-label="뒤로" onClick={back}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 5 8 12 15 19" />
            </svg>
          </button>
          <span className="sol-fin-acct__manage">계좌관리</span>
          <span className="sol-fin-acct__home" role="button" aria-label="홈" onClick={() => void navigate('/home')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.8 L4.3 9.6 L4.3 20 L10 20 L10 13.5 L14 13.5 L14 20 L19.7 20 L19.7 9.6 Z" />
            </svg>
          </span>
        </header>

        <div className="sol-fin-acct__scroll">
          <section className="sol-fin-acct__summary">
            <div className="sol-fin-acct__badge-row">
              <span className="sol-fin-acct__badge" style={limitBadge ? undefined : { visibility: 'hidden' }}>
                한도계좌
              </span>
              <ScanIcon />
            </div>
            <div className="sol-fin-acct__name-row">
              <BankLogo className="sol-fin-acct__logo" />
              <div className="sol-fin-acct__name-col">
                <span className="sol-fin-acct__name">{account.product}</span>
                <span className="sol-fin-acct__no">
                  {account.number}(모임계좌)
                  <CopyIcon />
                </span>
              </div>
            </div>
            <span className="sol-fin-acct__group-link">
              모임계좌 보기 <Chevron />
            </span>

            <span className="sol-fin-acct__balance">{accountBalance}</span>
            <span className="sol-fin-acct__available">출금가능금액 {accountBalance}</span>
            <span className="sol-fin-acct__transfer" role="button" onClick={() => void navigate('/send')}>
              이체
            </span>
          </section>

          <div className="sol-fin-acct__group-row">
            <PeopleIcon />
            <span className="sol-fin-acct__group-label">모임가기</span>
            <Chevron />
          </div>

          <div className="sol-fin-acct__gap" />

          <section className="sol-fin-acct__history">
            <div className="sol-fin-acct__tools">
              <SearchIcon />
              <span className="sol-fin-acct__filter" role="button" onClick={() => setFilterOpen(true)}>
                {filter.period} · {filter.kind} · {filter.order}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </div>
            <div className="sol-fin-acct__toggle-row">
              <button
                type="button"
                className={showBalance ? 'sol-fin-acct__toggle sol-fin-acct__toggle--on' : 'sol-fin-acct__toggle'}
                aria-pressed={showBalance}
                onClick={() => setShowBalance((v) => !v)}
              >
                <span className="sol-fin-acct__toggle-label">잔액</span>
                <span className="sol-fin-acct__toggle-knob" />
              </button>
            </div>

            {groups.map((group, gi) => (
              <Fragment key={`${gi}-${group.label}`}>
                {gi > 0 && <div className="sol-fin-acct__day-sep" />}
                <h2 className="sol-fin-acct__date">{group.label}</h2>
    <ul className="sol-fin-acct__list">
                  {group.txs.map((tx) => {
                    const rowBody = (
                      <>
                        <span className="sol-fin-acct__tx-line">
                          <span className="sol-fin-acct__tx-name">{tx.name}</span>
                          <span className={tx.incoming ? 'sol-fin-acct__tx-amount sol-fin-acct__tx-amount--in' : 'sol-fin-acct__tx-amount'}>{tx.amount}</span>
                        </span>
                        <span className="sol-fin-acct__tx-line sol-fin-acct__tx-sub">
                          <span>
                            {tx.time} · {tx.channel}
                          </span>
                          {showBalance && <span>{tx.balance}</span>}
                        </span>
                      </>
                    )
                    /* tx1(-1원)의 상세 시트는 326·330초 프레임으로 확인됐지만, tx2(+1원)의 상세 시트는
                       318-400초 어느 프레임에도 없다(contact.png) — 내용을 추측해 보여주는 대신 행 자체를
                       누를 수 없게 둔다(이 데이터는 BANK_TXS 전용 상세 라우트 컴포넌트에 여전히 남아 있지만
                       일반 사용자 동선에서는 닿지 않는다). */
                    /* 출금(이체) 행만 상세 시트로 들어간다 — 입금 행 상세는 영상에 없어 누를 수 없게 둔다(원래 규칙과 같다). */
                    return (
                      <li key={tx.id}>
                        {tx.lookup ? (
                          <button type="button" className="sol-fin-acct__tx" onClick={() => void navigate(`${ACCOUNT_PATH}/tx/${encodeURIComponent(tx.id)}`)}>
                            {rowBody}
                          </button>
                        ) : (
                          <div className="sol-fin-acct__tx">{rowBody}</div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </Fragment>
            ))}
            <div className="sol-fin-acct__list-end" />
          </section>
        </div>
      </div>
      <Outlet />
      {filterOpen &&
        shell &&
        createPortal(
          <TxFilterSheet
            value={filter}
            onClose={() => setFilterOpen(false)}
            onApply={(f) => {
              setFilter(f)
              setFilterOpen(false)
            }}
          />,
          shell,
        )}
    </>
  )
}

/** 거래내역 상세 바텀시트 — 계좌 상세의 자식 라우트. 셸로 포털해 상태바 밑을 어둡게 덮고 아래에서 올라온다 */
export function SolFinanceBankTxSheetPage() {
  const { txId } = useParams()
  const navigate = useNavigate()
  const back = useSolBack()
  const shell = useContext(SolShellContext)
  const txs = useSolBankTxs()
  const tx = txs.find((t) => t.id === txId)

  // 거래내역이 아직 안 읽혔으면(새로고침·딥링크) 잠깐 기다린다 — 없다고 바로 튕기면 상세가 안 열린다
  if (!txs.length) return null
  if (!tx) return <Navigate to={ACCOUNT_PATH} replace />
  if (!shell) return null

  const rows: readonly [string, string][] = [
    ['거래일', tx.datetime],
    ['거래구분', tx.channel],
    ['거래금액', tx.amount],
    ['거래 후 잔액', tx.balance],
  ]

  return createPortal(
    <div className="sol-fin-sheet">
      <button type="button" className="sol-fin-sheet__dim" aria-label="닫기" onClick={back} />
      <section className="sol-fin-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sol-fin-sheet-title">
        <header className="sol-fin-sheet__head">
          <h1 id="sol-fin-sheet-title" className="sol-fin-sheet__title">
            거래내역 상세
          </h1>
          <button type="button" className="sol-fin-sheet__close" aria-label="닫기" onClick={back}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </header>

        <p className="sol-fin-sheet__name">{tx.name}</p>
        <div className="sol-fin-sheet__memo" aria-hidden="true">
          20글자 이내로 메모
        </div>
        <p className="sol-fin-sheet__count">
          <span className="sol-fin-sheet__count-now">0</span>/20자
        </p>

        <table className="sol-fin-sheet__table">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {tx.lookup && (
          <button type="button" className="sol-fin-sheet__lookup" onClick={() => void navigate('/finance/bank/transfer-lookup', { replace: true })}>
            이체결과 조회 <Chevron />
          </button>
        )}

        <div className="sol-fin-sheet__footer">
          <span className="sol-fin-sheet__share" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <circle cx="17.5" cy="5.5" r="2.6" />
              <circle cx="6.5" cy="12" r="2.6" />
              <circle cx="17.5" cy="18.5" r="2.6" />
              <path d="M8.8 10.7 L15.2 6.8 M8.8 13.3 L15.2 17.2" />
            </svg>
          </span>
          <button type="button" className="sol-fin-sheet__confirm" onClick={back}>
            확인
          </button>
        </div>
      </section>
    </div>,
    shell,
  )
}

/** 조회 조건 시트 — 거래내역 상세 시트와 같은 틀(어둡게 덮고 아래에서 올라온다). 고른 값은 [확인] 을 눌러야 적용된다 */
function TxFilterSheet({ value, onClose, onApply }: { value: TxFilter; onClose: () => void; onApply: (f: TxFilter) => void }) {
  const [draft, setDraft] = useState<TxFilter>(value)
  const group = <K extends keyof TxFilter>(key: K, label: string, options: readonly TxFilter[K][]) => (
    <div className="sol-fin-filter__group">
      <p className="sol-fin-filter__label">{label}</p>
      <div className="sol-fin-filter__options">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={draft[key] === o}
            className={draft[key] === o ? 'sol-fin-filter__option sol-fin-filter__option--on' : 'sol-fin-filter__option'}
            onClick={() => setDraft({ ...draft, [key]: o })}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  )
  return (
    <div className="sol-fin-sheet">
      <button type="button" className="sol-fin-sheet__dim" aria-label="닫기" onClick={onClose} />
      <section className="sol-fin-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sol-fin-filter-title">
        <header className="sol-fin-sheet__head">
          <h1 id="sol-fin-filter-title" className="sol-fin-sheet__title">
            조회 조건
          </h1>
          <button type="button" className="sol-fin-sheet__close" aria-label="닫기" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <line x1="5" y1="5" x2="19" y2="19" />
              <line x1="19" y1="5" x2="5" y2="19" />
            </svg>
          </button>
        </header>
        {group('period', '조회기간', FILTER_PERIODS)}
        {group('kind', '거래유형', FILTER_KINDS)}
        {group('order', '정렬', FILTER_ORDERS)}
        <div className="sol-fin-sheet__footer">
          <button type="button" className="sol-fin-sheet__confirm" onClick={() => onApply(draft)}>
            확인
          </button>
        </div>
      </section>
    </div>
  )
}

/** '/finance/bank/account/tx' — 시트 딥링크에서 기록 없이 뒤로 갈 때(solBack 이 부모 경로로 보냄) 계좌 상세로 되돌린다 */
export function SolFinanceBankTxRedirect() {
  return <Navigate to={ACCOUNT_PATH} replace />
}

function Chevron() {
  return (
    <svg className="sol-fin-acct__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

function ScanIcon() {
  return (
    <svg className="sol-fin-acct__scan" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M4 8 V4 H8 M16 4 H20 V8 M20 16 V20 H16 M8 20 H4 V16" />
      <path d="M12 8.5 V15.5 M8.5 12 H15.5" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg className="sol-fin-acct__search" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5 L20.5 20.5" />
    </svg>
  )
}

/** 모임가기 아이콘 — 같은 크기의 연분홍 머리 셋(위 하나 + 아래 둘, 서로 겨우 닿음, 어두운 외곽선으로 분리)
 *  + 아래 두 몸통(왼쪽 진한 주황, 오른쪽 연한 주황). round2: 326초 프레임 7배 확대(z_people.png)를 2x px 그대로
 *  viewBox 52x48 좌표로 옮김 — 색은 원본 실측 머리 (254,226,217), 왼 몸통 (246,128,9), 오른 몸통 (255,183,109). */
function PeopleIcon() {
  return <SolCropSlot k="fin-bank.acct-people" slot={[26, 24]} at={[-1, -1]} className="sol-fin-acct__people" />
}

/** 계좌 로고 — 원 안 세로로 선 굵은 흰 S(가운데가 굵고 양 끝이 가늘어지는 채운 곡선) + 오른쪽 위 톱니 난
 *  화살촉 머리 + 왼쪽 아래 톱니 난 꼬리. 실제 로고를 그대로 베끼지 않는 추상 엠블럼이되 영상의 실루엣에 맞춘다.
 *  round2: 이전 판은 S가 옆으로 누운 물결이었다 — 326초 프레임 6배 확대(z_logo.png)에서 각 꼭짓점을 직접 재서
 *  viewBox 32 좌표로 옮겼다. 원 색도 원본 실측 (1,68,253) 으로, 밝은 림은 원본에 없어 뺐다. */
function BankLogo({ className }: { className?: string }) {
  return <SolCropSlot k="fin-bank.bank-logo" slot={[32, 32]} at={[-1.375, -1.625]} className={className} />
}

/** 계좌번호 복사 아이콘 — 겹친 사각형 두 개(앞 사각형 왼쪽 아래, 뒤 사각형 오른쪽 위로 비켜 남; round2 실측 11px), 계좌번호 글자와 같은 밝기(currentColor 상속)로
 *  이 화면 전용 로컬 정의(기존엔 SolFinanceBank 의 13px 고정 클래스를 그대로 썼었다). */
function CopyIcon() {
  return (
    <svg className="sol-fin-acct__copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      <rect x="1.5" y="6.5" width="15.5" height="16" rx="1.5" />
      <path d="M6.5 6.5V2.2H22V18H17" />
    </svg>
  )
}
