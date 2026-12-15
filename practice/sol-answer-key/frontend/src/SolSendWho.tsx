// SolSendWho — '/send' 누구에게 보낼까요? (영상 약 269-290초 기준, SolSendState.ts 머리 주석의 1번 화면).
//   두 갈래 모두 같은 곳(selectRecipient → found 면 '/send/amount')으로 모인다:
//     1) 최근 보낸 계좌 — SOL_SEND_DIRECTORY 9행을 영상 순서 그대로 탭.
//     2) 계좌번호 직접 입력 — 실제로 타이핑 가능한 칸. 입력할 때마다 SolSendDirectory.findDirectoryEntry 로
//        미리보기(실제 상태는 아직 안 바꾼다) → 맞으면 "확인" 활성화, 틀리면 이유(형식 오류/계좌 없음)를 바로 보여준다.
//        "확인"(또는 Enter)을 눌러야 selectRecipient 로 실제 선택 + 다음 화면 이동까지 간다 — woori-answer-key
//        backend/repo.js 의 findDirectoryEntry(작은 고정 표 밖은 전부 404) 를 그대로 옮긴 안전 경계 안에서만 동작한다.
//   '내계좌'·'자주' 탭, '다건이체'·'연락처' 링크, 검색·카메라 아이콘, 즐겨찾기 별은 전부 영상에서 내용이
//   나오지 않거나(탭) 한 번도 눌리지 않는(링크·아이콘·별) 장식 — SolFilter 의 월별/기간별 탭과 같은 전례로
//   정적 표시만 하고 핸들러를 달지 않는다.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SolSendWho.css'
import { useSolBack } from './SolNav.ts'
import { useSolSend } from './SolSendState.ts'
import { findDirectoryEntry, SOL_SEND_DIRECTORY, type SolSendBankCode, type SolSendLookup } from './SolSendDirectory.ts'
import type { SolArtKey } from './SolArt.ts'
import { SolCropSlot } from './SolCropArt.tsx'

export default function SolSendWho() {
  const back = useSolBack()
  const navigate = useNavigate()
  const { selectRecipient } = useSolSend()
  const [manualValue, setManualValue] = useState('')

  const manualTyped = manualValue.trim().length > 0
  // 미리보기 전용 — 상태를 바꾸지 않는다. "확인"을 실제로 눌러야 selectRecipient 가 커밋한다.
  const manualLookup: SolSendLookup | null = manualTyped ? findDirectoryEntry(null, manualValue) : null
  const canSubmitManual = manualLookup !== null && manualLookup.found

  function proceedIfFound(lookup: SolSendLookup) {
    if (lookup.found) void navigate('/send/amount')
  }

  function submitManual() {
    if (!canSubmitManual) return
    proceedIfFound(selectRecipient(null, manualValue))
  }

  return (
    <div className="sol-screen sol-page sol-send-who">
      <header className="sol-send-who__topbar">
        <button type="button" className="sol-send-who__icon-btn" aria-label="뒤로" onClick={back}>
          <ChevronLeftIcon />
        </button>
        <div className="sol-send-who__right">
          <span className="sol-send-who__link">다건이체</span>
          <span className="sol-send-who__link">연락처</span>
          <button type="button" className="sol-send-who__icon-btn" aria-label="닫기" onClick={back}>
            <CloseIcon />
          </button>
        </div>
      </header>

      <div className="sol-send-who__scroll">
        <div className="sol-send-who__title-row">
          <h1 className="sol-send-who__title">누구에게 보낼까요?</h1>
          <span className="sol-send-who__search" aria-hidden="true">
            <SearchIcon />
          </span>
        </div>

        <div className="sol-send-who__input-wrap">
          <input
            className="sol-send-who__input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={24}
            placeholder="계좌번호 직접 입력"
            value={manualValue}
            onChange={(e) => setManualValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                submitManual()
              }
            }}
          />
          {manualTyped ? (
            <button type="button" className="sol-send-who__confirm" disabled={!canSubmitManual} onClick={submitManual}>
              확인
            </button>
          ) : (
            <span className="sol-send-who__camera" aria-hidden="true">
              <CameraIcon />
            </span>
          )}
        </div>

        {manualLookup !== null &&
          (manualLookup.found ? (
            <p className="sol-send-who__manual-msg sol-send-who__manual-msg--ok">
              {manualLookup.entry.label} · {manualLookup.entry.bankName} {manualLookup.entry.accountDigits}
            </p>
          ) : (
            <p className="sol-send-who__manual-msg sol-send-who__manual-msg--err">{manualLookup.message}</p>
          ))}

        <div className="sol-send-who__tabs">
          <span className="sol-send-who__tab sol-send-who__tab--active">최근</span>
          <span className="sol-send-who__tab">내계좌</span>
          <span className="sol-send-who__tab">자주</span>
        </div>

        <p className="sol-send-who__section-label">최근 보낸 계좌</p>

        {SOL_SEND_DIRECTORY.map((e) => (
          <button
            key={e.id}
            type="button"
            className="sol-send-who__row"
            onClick={() => proceedIfFound(selectRecipient(e.bankCode, e.accountDigits))}
          >
            <BankAvatar bankCode={e.bankCode} />
            <span className="sol-send-who__row-text">
              <span className="sol-send-who__row-name">{e.label}</span>
              <span className="sol-send-who__row-sub">
                {e.bankName} {e.accountDigits}
              </span>
            </span>
            <StarIcon />
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── 은행 아바타 — 로고를 그대로 베끼지 않는다. SolFinanceBank.tsx 의 RecentBankIcon 전례(로고 대신 단순
//     도형)를 그대로 따른다. 국민·케이뱅크는 그 파일과 완전히 같은 색이라 앱 전체에서 같은 은행이 같은 색으로
//     보인다. 신한은 기존 --sol-card-to(메시지카드와 같은 블루)를 재사용. SC·카카오뱅크·우리는 이 화면에만
//     새로 필요해서 여기서 정한다. ──────────────────────────────────────────────────────────────────
const KB_STAR_PATH = 'M12 5.5 l1.7 4 4.3.4 -3.3 2.8 1 4.2 -3.7-2.3 -3.7 2.3 1-4.2 -3.3-2.8 4.3-.4z'

const BANK_AVATAR: Record<SolSendBankCode, { bg: string; fg: string; letter?: string }> = {
  '004': { bg: '#5f5a4c', fg: '#e0a92e' }, // 국민 — SolFinanceBank.tsx 와 같은 값(별 모양)
  '089': { bg: '#1c2fa8', fg: '#ffffff', letter: 'K' }, // 케이뱅크 — 위와 같음(흰 K)
  '088': { bg: 'var(--sol-card-to)', fg: '#ffffff', letter: 'S' }, // 신한 — 기존 브랜드 블루 토큰 재사용
  '023': { bg: '#ffffff', fg: '#12a28c', letter: 'S' }, // SC — 흰 바탕 + 청록 글자
  '090': { bg: '#f9e000', fg: '#371f1f', letter: 'b' }, // 카카오뱅크 — 노랑 + 짙은 글자
  '020': { bg: '#0097d6', fg: '#ffffff', letter: 'W' }, // 우리 — 하늘색 + 흰 글자
}

/** 영상에서 잘라낸 은행 표시(모든 은행이 영상에 있다 — 아래 SVG 는 표에 없는 은행용 예비) */
const AVATAR_CROP: Partial<Record<SolSendBankCode, [SolArtKey, [number, number]]>> = {
  '004': ['send.avatar-kb', [-1.813, -1.547]],
  '089': ['send.avatar-kbank', [-1.063, -1.859]],
  '023': ['send.avatar-sc', [-1.688, -1.164]],
  '088': ['send.avatar-shinhan', [-1.375, -2.836]],
  '020': ['send.avatar-woori', [-1.688, -1.297]],
  '090': ['send.avatar-kakao', [-1.375, -1.071]],
}

function BankAvatar({ bankCode }: { bankCode: SolSendBankCode }) {
  const crop = AVATAR_CROP[bankCode]
  if (crop) return <SolCropSlot k={crop[0]} slot={[36, 36]} at={crop[1]} className="sol-send-who__avatar" />
  const a = BANK_AVATAR[bankCode]
  return (
    <svg className="sol-send-who__avatar" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" style={{ fill: a.bg }} />
      {a.letter === undefined ? (
        <path d={KB_STAR_PATH} fill={a.fg} />
      ) : (
        <text x="12" y="16.4" textAnchor="middle" fontSize="12" fontWeight="800" fill={a.fg}>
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

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="19" y1="19" x2="15.2" y2="15.2" />
    </svg>
  )
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8.5 H7 L8.2 6.5 H15.8 L17 8.5 H20 a1 1 0 0 1 1 1 V18.5 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 V9.5 a1 1 0 0 1 1 -1 Z" />
      <circle cx="12" cy="13.5" r="3.3" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg className="sol-send-who__star" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5 L14.5 9.3 L21 10 L16.2 14.2 L17.6 20.5 L12 17.1 L6.4 20.5 L7.8 14.2 L3 10 L9.5 9.3 Z" />
    </svg>
  )
}
