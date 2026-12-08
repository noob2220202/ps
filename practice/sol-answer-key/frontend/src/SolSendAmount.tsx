// SolSendAmount — '/send/amount' 얼마를 보낼까요 (영상 약 287-300초, SolSendState.ts 머리 주석의 2번 화면).
//   프레임 재추출(s_299, 국민/고정 시나리오 수신자 분기) PIL 실측 기준 — 상단바 48px, 좌우 여백 20px,
//   중앙 큰 금액 글자 밑에 라벨 없는 작은 회색 숫자 한 줄, 칩 4개, 3x4 키패드, 전체폭 파랑 알약(pill, 높이
//   ≈54px·반경=높이/2) "다음" 버튼까지 전부 실측값. 배경은 #0a0f1c — SolSendWho.css 머리 주석과 같은 이유로
//   이 흐름 전체가 공유하는 지역 오버라이드(아래 모든 /send 화면에 동일 적용).
//
//   center 아래 두 번째(작은 회색) 숫자: recon 은 "출금가능금액 readout 인지 입력값 메아리인지 애매하다"고
//   정직하게 남겼다 — 실측 프레임(국민 분기, 금액=잔액=1원)은 라벨 없이 숫자만 보여줘서 그 자체로는
//   구분이 안 된다. 라벨을 지어내지 않고 화면 그대로 "라벨 없는 작은 숫자"를 재현하되, 값은 잔액(balance)에
//   묶었다 — 숫자만 다른 상황(잔액이 바뀐 뒤 재진입 등)에서도 실제로 의미가 있는 쪽을 택한 것뿐, 영상에 없던
//   글자(label)를 새로 넣지는 않는다.
//
//   키패드·칩은 SolSendDirectory 의 순수 함수(applySendAmountKey/addSendAmount)만 거친다 — 12자리 상한 밖
//   입력은 그 함수들이 조용히 무시한다. "다음"은 validateSendAmount(state.amount, balance) 가 ok 일 때만
//   눌려서 '/send/confirm' 으로 간다: 잔액을 넘는 금액을 입력하면(과제 요구사항) 조용히 자르거나 그냥
//   보내지는 게 아니라 '출금가능금액이 부족합니다' 오류 문구가 바로 뜨고 버튼이 비활성화된다.
//
//   [다음] 직후: 영상 두 분기 모두 키패드 위 칩 줄 가운데에 회색 원호 스피너가 잠깐(≈0.7초) 돈다(SC f_0142 /
//   국민 약 299초). 그 뒤 —
//     - 보통 계좌 → '/send/confirm'.
//     - 해약 계좌(SolSendEntry.closedAccount, SC 행) → 화면을 어둡게 덮고 가운데 대화상자 '응답코드(EEF90411)' /
//       '해당 계좌는 해약 계좌로 거래가 불가합니다.' / [확인] (f_0143). [확인]은 대화상자만 닫고 이 금액 화면(1원
//       그대로)에 남는다 — 영상 약 286-287초 프레임이 정확히 그렇다. 그 다음 받는 사람 화면으로 가는 건
//       영상에서도 사용자가 따로 누른 '뒤로'(약 287.5초, 내비바 뒤로 강조)이고, 이 화면 왼쪽 위 뒤로 버튼이 같은 일을 한다.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SolSendAmount.css'
import SolOverlay from './SolOverlay.tsx'
import { useSolBack } from './SolNav.ts'
import { useSolSend } from './SolSendState.ts'
import {
  addSendAmount,
  applySendAmountKey,
  formatWon,
  SOL_SEND_CLOSED_ACCOUNT_ERROR,
  validateSendAmount,
  type SolSendKey,
} from './SolSendDirectory.ts'

/** [다음] 뒤 스피너가 보이는 시간 — 영상 SC 분기 다음 탭(≈282.6초) → 대화상자(≈283.5초) 사이 */
const NEXT_PENDING_MS = 700

const QUICK_CHIPS: readonly { label: string; delta: number }[] = [
  { label: '+1만', delta: 10_000 },
  { label: '+5만', delta: 50_000 },
  { label: '+10만', delta: 100_000 },
]

const KEYPAD_KEYS: readonly SolSendKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back']

export default function SolSendAmount() {
  const back = useSolBack()
  const navigate = useNavigate()
  const { state, balance, setAmount } = useSolSend()
  const [pending, setPending] = useState(false)
  const [closedAlert, setClosedAlert] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    [],
  )
  const r = state.recipient
  // 레이아웃 단계 가드가 이미 보장하지만(수신자 없으면 '/send' 로 돌려보냄), 타입상 null 이라 방어적으로만 처리
  if (!r) return null

  const check = validateSendAmount(state.amount, balance)
  const showError = state.amount !== null && !check.ok
  const closed = r.closedAccount

  function next() {
    if (!check.ok || pending) return
    setPending(true)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setPending(false)
      if (closed) setClosedAlert(true)
      else void navigate('/send/confirm')
    }, NEXT_PENDING_MS)
  }

  return (
    <div className="sol-screen sol-page sol-send-amount">
      <header className="sol-send-amount__topbar">
        <button type="button" className="sol-send-amount__icon-btn" aria-label="뒤로" onClick={back}>
          <ChevronLeftIcon />
        </button>
        <button type="button" className="sol-send-amount__icon-btn" aria-label="닫기" onClick={back}>
          <CloseIcon />
        </button>
      </header>

      <div className="sol-send-amount__scroll">
        <div className="sol-send-amount__src-row">
          <span className="sol-send-amount__src-name">[금융거래한도계좌1]SOL모임통장</span>
          {/* 드롭다운(출금계좌 바꾸기) — 영상에서 한 번도 눌리지 않음. 장식(onClick 없음) */}
          <span className="sol-send-amount__src-chip" aria-hidden="true">
            계좌에서 <ChevronDownIcon />
          </span>
        </div>

        <p className="sol-send-amount__to-line">{r.holderName}님 계좌로</p>
        <p className="sol-send-amount__to-sub">
          {r.bankName} {r.accountDigits}
        </p>

        {/* 빈 상태(f_0141): 회색 안내문 '얼마를 보낼까요?' + '출금가능금액 <밑줄>잔액</밑줄>'.
            입력 후(f_0144): 큰 금액 + 그 아래 라벨 없는 작은 회색 숫자 */}
        <div className="sol-send-amount__center">
          {state.amount === null ? (
            <>
              <span className="sol-send-amount__value sol-send-amount__value--empty">얼마를 보낼까요?</span>
              <span className="sol-send-amount__balance">
                출금가능금액 <span className="sol-send-amount__balance-amt">{formatWon(balance)}</span>
              </span>
            </>
          ) : (
            <>
              <span className="sol-send-amount__value">{formatWon(state.amount)}</span>
              <span className="sol-send-amount__balance">{formatWon(balance)}</span>
            </>
          )}
        </div>

        <p className="sol-send-amount__error" aria-live="polite">
          {showError ? check.message : ' '}
        </p>

        <div className="sol-send-amount__chips">
          {pending && <span className="sol-send-amount__spinner" role="progressbar" aria-label="처리 중" />}
          {QUICK_CHIPS.map((c) => (
            <button
              key={c.label}
              type="button"
              className="sol-send-amount__chip"
              onClick={() => setAmount(addSendAmount(state.amount, c.delta))}
            >
              {c.label}
            </button>
          ))}
          <button type="button" className="sol-send-amount__chip" onClick={() => setAmount(balance)}>
            전액
          </button>
        </div>

        <div className="sol-send-amount__keypad">
          {KEYPAD_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className="sol-send-amount__key"
              aria-label={k === 'back' ? '지우기' : k}
              onClick={() => setAmount(applySendAmountKey(state.amount, k))}
            >
              {k === 'back' ? <BackspaceIcon /> : k}
            </button>
          ))}
        </div>
      </div>

      <div className="sol-send-amount__footer">
        <button
          type="button"
          className="sol-send-amount__next"
          disabled={!check.ok}
          onClick={next}
        >
          다음
        </button>
      </div>

      {closedAlert && (
        <SolOverlay>
          <div className="sol-send-alert">
            <div className="sol-send-alert__box" role="alertdialog" aria-modal="true" aria-labelledby="sol-send-alert-code">
              <p id="sol-send-alert-code" className="sol-send-alert__code">
                응답코드({SOL_SEND_CLOSED_ACCOUNT_ERROR.code})
              </p>
              <p className="sol-send-alert__msg">{SOL_SEND_CLOSED_ACCOUNT_ERROR.message}</p>
              <button type="button" className="sol-send-alert__ok" autoFocus onClick={() => setClosedAlert(false)}>
                확인
              </button>
            </div>
          </div>
        </SolOverlay>
      )}
    </div>
  )
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 5 8 12 15 19" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <line x1="5" y1="5" x2="19" y2="19" />
      <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function BackspaceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6 L3.5 12 L9 18 H19.5 a1.2 1.2 0 0 0 1.2-1.2 V7.2 A1.2 1.2 0 0 0 19.5 6 Z" />
      <path d="M12.3 9.5 L17 14.5 M17 9.5 L12.3 14.5" />
    </svg>
  )
}
