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
import { useSolMainAccount, useSolMainAccountTxs } from './SolBackend.ts'
import type { TxItem } from './SolApi.ts'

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

export function SolFinanceBankAccountPage() {
  const navigate = useNavigate()
  const back = useSolBack()
  const [showBalance, setShowBalance] = useState(true)
  const account = useSolMainAccount()
  const txs = useSolBankTxs()
  const accountBalance = won(account.balance)
  const dateLabel = txs.length ? dateHeader(txs[0].datetime) : ''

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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.8 L4.3 9.6 L4.3 20 L10 20 L10 13.5 L14 13.5 L14 20 L19.7 20 L19.7 9.6 Z" />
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

            {dateLabel && <h2 className="sol-fin-acct__date">{dateLabel}</h2>}
            <ul className="sol-fin-acct__list">
              {txs.map((tx) => {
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
  return (
    <svg className="sol-fin-acct__people" viewBox="0 0 52 48" aria-hidden="true">
      <path d="M5 44C5 36.5 9 32.6 16 32.6C23 32.6 27 36.5 27 44Z" fill="#f68009" />
      <path d="M25.6 44C25.6 36.5 29.6 32.6 38.2 32.6C46.7 32.6 50.7 36.5 50.7 44Z" fill="#ffb76d" />
      <circle cx="27.4" cy="10.4" r="7.6" fill="#fee2d9" stroke="#0a0f1c" strokeWidth="1.4" />
      <circle cx="17.1" cy="25.4" r="7.8" fill="#fee2d9" stroke="#0a0f1c" strokeWidth="1.4" />
      <circle cx="37.9" cy="25.4" r="7.8" fill="#fee2d9" stroke="#0a0f1c" strokeWidth="1.4" />
    </svg>
  )
}

/** 계좌 로고 — 원 안 세로로 선 굵은 흰 S(가운데가 굵고 양 끝이 가늘어지는 채운 곡선) + 오른쪽 위 톱니 난
 *  화살촉 머리 + 왼쪽 아래 톱니 난 꼬리. 실제 로고를 그대로 베끼지 않는 추상 엠블럼이되 영상의 실루엣에 맞춘다.
 *  round2: 이전 판은 S가 옆으로 누운 물결이었다 — 326초 프레임 6배 확대(z_logo.png)에서 각 꼭짓점을 직접 재서
 *  viewBox 32 좌표로 옮겼다. 원 색도 원본 실측 (1,68,253) 으로, 밝은 림은 원본에 없어 뺐다. */
function BankLogo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#0144fd" />
      <path
        d="M11.6 3.4L11.9 3.9C10.4 5.4 9.6 6.6 9.6 8C9.7 10 11 11.3 12.6 12.4C14.4 13.6 17.6 14.9 20.6 17.1C23.2 19 25.4 21.3 25 24C24.8 25.5 24 26.6 23 27.4C22.4 25.9 22.2 24.6 21.6 23.4C20.4 21.4 17.6 20.1 14.6 18.6C11.4 17 8.2 15.2 7.2 12.4C6.6 10.4 7 8.2 8.4 6.3C9.2 5.2 10.2 4.2 11.6 3.4Z"
        fill="#fff"
      />
      <path d="M17 3.6L21.5 4.8L24.6 6.2L24.2 8.6L25.8 10.8L23 10.6L21.6 9.4L20.6 12.9L18.6 12.7L17.5 9.2L17.6 6.2Z" fill="#fff" />
      <path d="M5.3 21L8 24L9.4 21.2L11.2 25L14.4 22.6L13.6 25.6L16 28.4L13.5 29.3L10 27.5L7.5 25.5Z" fill="#fff" />
    </svg>
  )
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
