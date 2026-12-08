// SolCert — "이체확인증" 전체화면 오버레이. SolDetail 의 "이체확인증 보기"에서 연다.
//   머리(SolModalHeader, title="이체확인증") 아래: 정보 박스(입금일시·입금점) + 구분선 +
//   평범한 행 9개(라벨 왼쪽 회색 · 값 오른쪽, 받는분만 이름 아래 계좌를 두 줄로 쌓음) + 구분선 + 안내 문구 + "공유하기" 버튼.
//   모든 값은 SolData.ts 의 고정 상수에서만 온다 — 편집 가능한 칸은 어디에도 없다(절대 규칙 1).
//   "공유하기"는 onClick 자체를 달지 않는다: 탭해도 실제 공유/네트워크 호출이 없고(절대 규칙 1),
//   가짜 "공유됨" 메시지도 띄우지 않는다 — 눌림 시각 효과는 .sol-btn-primary:active(CSS)만으로 충분하다.
import type { ReactNode } from 'react'
import SolModalHeader from './SolModalHeader.tsx'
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
import './SolCert.css'

/** "AAA-BBB-CCCCCC" 형식 계좌번호의 가운데 그룹을 통째로, 마지막 그룹은 첫 글자만 ● 로 마스킹한다
 *  (예: "110-123-456789" → "110-●●●-●56789"). 그 외 형식이면 원본을 그대로 돌려준다. */
function maskAccountMiddle(account: string): string {
  const parts = account.split('-')
  if (parts.length !== 3) return account
  const [first, middle, last] = parts
  return `${first}-${'●'.repeat(middle.length)}-●${last.slice(1)}`
}

export default function SolCert({ onClose }: { onClose: () => void }) {
  const maskedSrcAccount = maskAccountMiddle(SOL_SRC_ACCOUNT)

  const copyDstAccount = () => {
    // 장식이 기본 목적인 복사 아이콘 — 클립보드 API 가 없거나 막혀 있어도 조용히 무시(토스트 없음)
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard.writeText(`${SOL_DST_BANK} ${SOL_DST_ACCOUNT}`).catch(() => {})
  }

  return (
    <div className="sol-cert">
      <SolModalHeader title="이체확인증" onClose={onClose} />
      <div className="sol-cert__body">
        <div className="sol-cert__info-box">
          <div className="sol-cert__info-row">
            <span className="sol-cert__label">입금일시</span>
            <span className="sol-cert__value">{SOL_DATETIME}</span>
          </div>
          <div className="sol-cert__info-row">
            <span className="sol-cert__label">입금점</span>
            <span className="sol-cert__value">{SOL_DEPOSIT_CHANNEL}</span>
          </div>
        </div>

        <div className="sol-cert__divider" />

        <div className="sol-cert__group">
          <Row label="보내는분" value={SOL_NAME} />
          <Row label="출금계좌" value={`${SOL_SRC_BANK} ${maskedSrcAccount}`} valueClassName="sol-cert__value--muted" />

          {/* 받는분 — 원본은 '받는계좌' 행을 따로 두지 않는다: 이름 아래 은행+계좌(복사 아이콘)를 두 줄로 쌓는다(SolDetail 의 받는분 행과 같은 구조) */}
          <div className="sol-cert__row sol-cert__row--tall">
            <span className="sol-cert__label">받는분</span>
            <div className="sol-cert__value-stack">
              <span className="sol-cert__value">{SOL_NAME}</span>
              <span className="sol-cert__value sol-cert__value--with-icon">
                {SOL_DST_BANK} {SOL_DST_ACCOUNT}
                <button type="button" className="sol-cert__copy" aria-label="받는 계좌번호 복사" onClick={copyDstAccount}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                  </svg>
                </button>
              </span>
            </div>
          </div>

          <Row label="이체금액" value={SOL_AMOUNT} valueClassName="sol-cert__value--accent" />
          <Row label="수수료" value={SOL_FEE} />
          <Row label="받는통장 메모" value={SOL_MEMO} />
          <Row label="내통장 메모" value={SOL_MEMO} />
          <Row label="CMS 코드" value="-" />
          <Row label="다른은행 처리번호" value={SOL_PROCESS_NO} />
        </div>

        <div className="sol-cert__divider" />

        <p className="sol-cert__notice">· 이 확인증은 법적 효력이 없으니, 참고용으로만 사용해주세요.</p>

        {/* 공유하기 — onClick 없음: 탭해도 실제 공유·네트워크 호출이 없다(Web Share API 호출 금지).
            눌림 시각 효과는 .sol-btn-primary:active 로 충분하며, 가짜 "공유됨" 메시지도 띄우지 않는다. */}
        <button type="button" className="sol-btn-primary sol-cert__share-btn">
          공유하기
        </button>
      </div>
    </div>
  )
}

function Row({ label, value, valueClassName }: { label: string; value: ReactNode; valueClassName?: string }) {
  return (
    <div className="sol-cert__row">
      <span className="sol-cert__label">{label}</span>
      <span className={valueClassName ? `sol-cert__value ${valueClassName}` : 'sol-cert__value'}>{value}</span>
    </div>
  )
}
