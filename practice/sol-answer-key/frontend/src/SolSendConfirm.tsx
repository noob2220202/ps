// SolSendConfirm — '/send/confirm' …보낼까요? (영상 s_301 전체 프레임 PIL 실측, SolSendState.ts 머리 주석의
//   3번 화면). 받는 분 은행의 마크(실측: 회갈색 원 rgb(83,79,69)+주황 네 꼭짓점 별 rgb(247,173,26) — SolSendWho
//   의 국민 아바타(#5f5a4c+#e0a92e)와 같은 배색이라 "고정 신한 마크"가 아니라 "받는 은행 마크"로 확정하고,
//   그 파일의 BANK_AVATAR 매핑을 그대로 복제해 재사용(미공개 함수라 import 대신 복제 — 이 앱의 화면별 아이콘
//   중복 관례와 동일)) + 2줄 헤드라인 + "수수료 무료"(SOL_FEE 는 분기 상관없이 항상 '0원' — SolSendDirectory
//   의 buildSendResult 참고) + 정보 카드(실측 배경 rgb(23,28,41) ≈ --sol-info-bg, 라벨/값 폰트는 SolCert·SolDetail
//   과 동일 수치) + 장식용 더보기 쉐브런(영상에서 한 번도 펼쳐지지 않아 내용 확정 불가 — 이 앱의 "실연 안 된
//   조작은 장식" 관례) + 전체폭 "보내기" 알약.
//
//   메모 편집(과제가 명시적으로 요구하는 단계): recon 이 이미 "받는분 메모"·"내통장 메모" 두 행을 이 화면에서
//   찾았다(연필 아이콘 = 탭해서 고치는 자리, 영상은 둘 다 탭하지 않아 기본값 그대로 보내기까지 감). 그 자리를
//   그대로 실제로 동작하게 만든다: 연필을 누르면 그 행이 20자 이내 텍스트 칸으로 바뀐다(SolFinanceBankAccount.tsx
//   거래내역 상세 시트의 "20글자 이내로 메모"+"N/20자" 표기와 같은 이 앱 장르의 관례를 그대로 재사용). 결과
//   화면(SolSendDone/SolSendResultDetail)은 이 로컬 편집 값을 읽지 않는다 — recon 의 완료 문구 템플릿 자체가
//   메모를 언급하지 않고, buildSendResult 의 결과도 이미 recipient.holderName(고정 시나리오면 SOL_MEMO) 로
//   고정돼 있어 SolData 로 확정된 시나리오를 이 자리의 자유 입력이 어지럽히지 않는다.
//
//   [보내기] → 영상의 6~7초 검은 화면(OS 생체/PIN 보안 오버레이, 화면 녹화로 못 잡음) 자리에 SolSendState.ts
//   가 안내한 대로 짧은 로컬 스피너를 띄운 뒤 completeSend() 를 부른다. 스피너가 떠 있는 동안 뒤로/닫기는
//   멈춘다(이미 보내는 중인 이체를 되돌릴 방법은 실제 앱에도 없다) — 언마운트 시 타이머는 반드시 정리한다
//   (뒤로 나간 사이 타이머가 울려 완료 화면으로 넘어가 버리는 것을 막기 위해).
import { useEffect, useRef, useState } from 'react'
import './SolSendConfirm.css'
import { useSolBack } from './SolNav.ts'
import { useSolSend } from './SolSendState.ts'
import { formatWon, type SolSendBankCode } from './SolSendDirectory.ts'
import { SOL_SRC_ACCOUNT, SOL_SRC_BANK } from './SolData.ts'
import { SolCropSlot } from './SolCropArt.tsx'

const MEMO_MAX = 20
// 영상의 보안 블랙아웃 대역 재현이 아니라 그 "자리를 채우는" 짧은 스탠드인 — 길이를 그대로 베끼지 않는다.
const SENDING_DELAY_MS = 900

type MemoField = 'to' | 'mine'

export default function SolSendConfirm() {
  const back = useSolBack()
  const { state, completeSend } = useSolSend()
  const [memoToRecipient, setMemoToRecipient] = useState(() => state.recipient?.holderName ?? '')
  const [memoMine, setMemoMine] = useState(() => state.recipient?.holderName ?? '')
  const [editing, setEditing] = useState<MemoField | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  const r = state.recipient
  const amount = state.amount
  // 레이아웃 단계 가드가 이미 보장하지만(수신자·금액 없으면 돌려보냄), 타입상 null 이라 방어적으로만 처리
  if (!r || amount === null) return null

  // 화살표 함수로 둔다(function 선언은 호이스팅 때문에 TS 가 위 가드의 좁힌 타입을 못 물려받는다) — r 은 이미
  // 위에서 null 아님이 확정된 뒤 이 시점에 만들어지는 값이라 안전하다
  const commitMemo = (field: MemoField) => {
    if (field === 'to' && memoToRecipient.trim() === '') setMemoToRecipient(r.holderName)
    if (field === 'mine' && memoMine.trim() === '') setMemoMine(r.holderName)
    setEditing(null)
  }

  function handleBack() {
    if (sending) return
    back()
  }

  function handleSend() {
    if (sending) return
    setError(null)
    setSending(true)
    timerRef.current = window.setTimeout(() => {
      const res = completeSend()
      if (!res.ok) {
        setSending(false)
        setError(res.message)
      }
      // 성공이면 completeSend 가 이미 '/send/done' 으로 replace 이동했으니 이 컴포넌트는 곧 언마운트된다
    }, SENDING_DELAY_MS)
  }

  return (
    <div className="sol-screen sol-page sol-send-confirm">
      <header className="sol-send-confirm__topbar">
        <button type="button" className="sol-send-confirm__icon-btn" aria-label="뒤로" disabled={sending} onClick={handleBack}>
          <ChevronLeftIcon />
        </button>
        <button type="button" className="sol-send-confirm__icon-btn" aria-label="닫기" disabled={sending} onClick={handleBack}>
          <CloseIcon />
        </button>
      </header>

      <div className="sol-send-confirm__scroll">
        <BankMarkIcon bankCode={r.bankCode} />

        <h1 className="sol-send-confirm__headline">
          {r.holderName}님 계좌로{' '}
          <br />
          {formatWon(amount)} 보낼까요?
        </h1>
        <p className="sol-send-confirm__fee">수수료 무료</p>

        <section className="sol-send-confirm__card">
          <Row label="보내는 계좌" value={`${SOL_SRC_BANK} ${SOL_SRC_ACCOUNT}`} />
          <Row label="받는 계좌" value={`${r.bankName} ${r.accountDigits}`} />
          <MemoRow
            label="받는분 메모"
            value={memoToRecipient}
            editing={editing === 'to'}
            disabled={sending}
            onStartEdit={() => setEditing('to')}
            onChange={setMemoToRecipient}
            onCommit={() => commitMemo('to')}
          />
          <MemoRow
            label="내통장 메모"
            value={memoMine}
            editing={editing === 'mine'}
            disabled={sending}
            onStartEdit={() => setEditing('mine')}
            onChange={setMemoMine}
            onCommit={() => commitMemo('mine')}
          />
        </section>

        {/* 더보기(처리번호/일시/입금방법로 추정) — 영상에서 한 번도 펼쳐지지 않아 내용을 지어내지 않는다.
            이 앱 전체의 "실연 안 된 조작은 장식" 관례(SolSendWho 의 탭·링크·즐겨찾기 별과 동일) */}
        <span className="sol-send-confirm__more" aria-hidden="true">
          <ChevronDownIcon />
        </span>

        {error && <p className="sol-send-confirm__error">{error}</p>}
      </div>

      <div className="sol-send-confirm__footer">
        <button type="button" className="sol-send-confirm__send" disabled={sending} onClick={handleSend}>
          보내기
        </button>
      </div>

      {sending && (
        <div className="sol-send-confirm__loading" role="status" aria-live="polite">
          <span className="sol-send-confirm__spinner" aria-hidden="true" />
          <p>처리 중입니다</p>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="sol-send-confirm__row">
      <span className="sol-send-confirm__label">{label}</span>
      <span className="sol-send-confirm__value">{value}</span>
    </div>
  )
}

function MemoRow({
  label,
  value,
  editing,
  disabled,
  onStartEdit,
  onChange,
  onCommit,
}: {
  label: string
  value: string
  editing: boolean
  disabled: boolean
  onStartEdit: () => void
  onChange: (v: string) => void
  onCommit: () => void
}) {
  return (
    <div className="sol-send-confirm__row sol-send-confirm__row--memo">
      <span className="sol-send-confirm__label">{label}</span>
      {editing ? (
        <span className="sol-send-confirm__memo-edit">
          <input
            className="sol-send-confirm__memo-input"
            type="text"
            value={value}
            maxLength={MEMO_MAX}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                onCommit()
              }
            }}
            onBlur={onCommit}
          />
          <span className="sol-send-confirm__memo-count">
            {value.length}/{MEMO_MAX}자
          </span>
        </span>
      ) : (
        <button type="button" className="sol-send-confirm__memo-value" disabled={disabled} onClick={onStartEdit}>
          <span className="sol-send-confirm__memo-text">{value}</span>
          <PencilIcon />
        </button>
      )}
    </div>
  )
}

/* 받는 은행 마크 — 실제 로고를 베끼지 않는다. SolSendWho.tsx 의 BANK_AVATAR 매핑과 완전히 같은 값을 그대로
   복제해서 같은 은행이 앱 전체에서 같은 색으로 보이게 한다(그 파일은 '수정 금지'라 공개 함수를 새로 만드는
   대신 이 화면에서 똑같은 작은 상수를 다시 둔다 — 이 앱의 화면별 아이콘 중복 관례와 동일). */
const KB_STAR_PATH = 'M12 5.5 l1.7 4 4.3.4 -3.3 2.8 1 4.2 -3.7-2.3 -3.7 2.3 1-4.2 -3.3-2.8 4.3-.4z'

const BANK_MARK: Record<SolSendBankCode, { bg: string; fg: string; letter?: string }> = {
  '004': { bg: '#5f5a4c', fg: '#e0a92e' },
  '089': { bg: '#1c2fa8', fg: '#ffffff', letter: 'K' },
  '088': { bg: 'var(--sol-card-to)', fg: '#ffffff', letter: 'S' },
  '023': { bg: '#ffffff', fg: '#12a28c', letter: 'S' },
  '090': { bg: '#f9e000', fg: '#371f1f', letter: 'b' },
  '020': { bg: '#0097d6', fg: '#ffffff', letter: 'W' },
}

function BankMarkIcon({ bankCode }: { bankCode: SolSendBankCode }) {
  // 국민은행 표시는 영상(이체 확인 화면)에서 잘라낸 그림, 나머지 은행은 영상에 없어 아래 SVG 그대로
  if (bankCode === '004') return <SolCropSlot k="send.mark-kb" slot={[48, 48]} at={[-1.5, -1.5]} className="sol-send-confirm__mark" />
  const a = BANK_MARK[bankCode]
  return (
    <svg className="sol-send-confirm__mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" style={{ fill: a.bg }} />
      {a.letter === undefined ? (
        // SolSendWho 의 24x24(원 반지름 12) 좌표를 그대로 2배 확대 — scale(2) 하나만으로 48x48(반지름 24)의
        // 같은 중심(12,12)*2=(24,24)에 같은 비율로 맞아떨어진다
        <path d={KB_STAR_PATH} transform="scale(2)" style={{ fill: a.fg }} />
      ) : (
        <text x="24" y="32.8" textAnchor="middle" fontSize="24" fontWeight="800" style={{ fill: a.fg }}>
          {a.letter}
        </text>
      )}
    </svg>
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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15.2 4.8 L19.2 8.8 L8.4 19.6 L4 20 L4.4 15.6 Z" />
      <path d="M13 7 L17 11" />
    </svg>
  )
}
