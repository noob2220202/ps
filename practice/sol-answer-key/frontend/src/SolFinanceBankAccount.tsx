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
//   모임가기·검색·필터는 대상 화면이 이 배치 범위 밖이라 장식용. 잔액 토글만 실제로 거래 후 잔액 표시를 켜고 끈다.
//   개인정보: 이름·계좌번호는 SolData.ts 더미값, 금액은 이 데모 시나리오의 1원/0원 고정값뿐.
import './SolFinanceBankAccount.css'
import { useContext, useState } from 'react'
import { createPortal } from 'react-dom'
import { Navigate, Outlet, useNavigate, useParams } from 'react-router-dom'
import { SolShellContext } from './SolShell.ts'
import { useSolBack } from './SolNav.ts'
import { BankLogo, CopyIcon } from './SolFinanceBank.tsx'
import { SOL_DATETIME, SOL_DATE_TO, SOL_NAME, SOL_SRC_ACCOUNT } from './SolData.ts'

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

/** 최종 잔액 — 마지막 거래(1원 출금) 후 */
const ACCOUNT_BALANCE = '0원'

/** 12월 8일 거래 2건, 최신순. 출금 건은 기존 이체결과 조회(SolData)의 그 이체와 같은 일시 */
const BANK_TXS: readonly BankTx[] = [
  {
    id: '1',
    name: SOL_NAME,
    amount: '-1원',
    incoming: false,
    time: SOL_DATETIME.slice(11),
    channel: '모바일',
    balance: '0원',
    datetime: SOL_DATETIME,
    lookup: true,
  },
  {
    id: '2',
    name: SOL_NAME,
    amount: '+1원',
    incoming: true,
    time: '21:03:56',
    channel: '타행인터넷뱅킹',
    balance: '1원',
    datetime: `${SOL_DATE_TO} 21:03:56`,
    lookup: false,
  },
]

const ACCOUNT_PATH = '/finance/bank/account'

export function SolFinanceBankAccountPage() {
  const navigate = useNavigate()
  const back = useSolBack()
  const [showBalance, setShowBalance] = useState(true)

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
          <span className="sol-fin-acct__home" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11.5 L12 4 L21 11.5" />
              <path d="M5 10 V20 H19 V10" />
              <path d="M10 20 V15 H14 V20" />
            </svg>
          </span>
        </header>

        <div className="sol-fin-acct__scroll">
          <section className="sol-fin-acct__summary">
            <div className="sol-fin-acct__badge-row">
              <span className="sol-fin-acct__badge">한도계좌</span>
              <ScanIcon />
            </div>
            <div className="sol-fin-acct__name-row">
              <BankLogo className="sol-fin-acct__logo" />
              <div className="sol-fin-acct__name-col">
                <span className="sol-fin-acct__name">[금융거래한도계좌1]SOL모임통장</span>
                <span className="sol-fin-acct__no">
                  {SOL_SRC_ACCOUNT}(모임계좌)
                  <CopyIcon />
                </span>
              </div>
            </div>
            <span className="sol-fin-acct__group-link">
              모임계좌 보기 <Chevron />
            </span>

            <span className="sol-fin-acct__balance">{ACCOUNT_BALANCE}</span>
            <span className="sol-fin-acct__available">출금가능금액 {ACCOUNT_BALANCE}</span>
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
              <span className="sol-fin-acct__filter">
                3개월 · 전체 · 최신순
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

            <h2 className="sol-fin-acct__date">12월 8일</h2>
            <ul className="sol-fin-acct__list">
              {BANK_TXS.map((tx) => (
                <li key={tx.id}>
                  <button type="button" className="sol-fin-acct__tx" onClick={() => void navigate(`${ACCOUNT_PATH}/tx/${tx.id}`)}>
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
                  </button>
                </li>
              ))}
            </ul>
            <div className="sol-fin-acct__list-end" />
          </section>
        </div>
      </div>
      <Outlet />
    </>
  )
}

/** 거래내역 상세 바텀시트 — 계좌 상세의 자식 라우트. 셸로 포털해 상태바 밑을 어둡게 덮고 아래에서 올라온다 */
export function SolFinanceBankTxSheetPage() {
  const { txId } = useParams()
  const navigate = useNavigate()
  const back = useSolBack()
  const shell = useContext(SolShellContext)
  const tx = BANK_TXS.find((t) => t.id === txId)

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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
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

function PeopleIcon() {
  return (
    <svg className="sol-fin-acct__people" viewBox="0 0 28 24" aria-hidden="true">
      <circle cx="14" cy="6" r="3.6" fill="#f7c6a8" />
      <circle cx="7.5" cy="11" r="3.2" fill="#f7c6a8" />
      <circle cx="20.5" cy="11" r="3.2" fill="#f7c6a8" />
      <path d="M1.5 23 a6 6 0 0 1 12 0z M14.5 23 a6 6 0 0 1 12 0z" fill="#f08a3a" />
    </svg>
  )
}
