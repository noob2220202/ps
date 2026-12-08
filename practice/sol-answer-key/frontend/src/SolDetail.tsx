// SolDetail — "이체결과 조회" 상세 화면.
//   헤더(SolHeader, title="이체결과 조회") 아래 3개 그룹(각 그룹 안은 구분선 없이, 그룹 사이만 구분선) +
//   하단 고정 버튼 바(메시지카드 · 다시 이체하기). 모든 값은 SolData.ts 의 고정 상수에서만 온다 — 편집 가능한
//   칸은 어디에도 없다(절대 규칙 1). "다시 이체하기"는 눌러도 아무 동작이 없다: onClick 자체를 달지 않아
//   새 송금 화면으로 연결될 길이 없다 (조용히 무시 — woori-answer-key 의 토스트 없는 관례와 같다).
import type { ReactNode } from 'react'
import SolHeader from './SolHeader.tsx'
import { SOL_AMOUNT, SOL_DATETIME, SOL_DST_ACCOUNT, SOL_DST_BANK, SOL_FEE, SOL_MEMO, SOL_NAME, SOL_SRC_ACCOUNT, SOL_SRC_BANK } from './SolData.ts'
import './SolDetail.css'

export default function SolDetail({
  onBack,
  onMessageCard,
  onCert,
}: {
  onBack: () => void
  onMessageCard: () => void
  onCert: () => void
}) {
  const copyDstAccount = () => {
    // 장식이 기본 목적인 복사 아이콘 — 클립보드 API 가 없거나 막혀 있어도 조용히 무시(토스트 없음)
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard.writeText(`${SOL_DST_BANK} ${SOL_DST_ACCOUNT}`).catch(() => {})
  }

  return (
    <div className="sol-detail">
      <SolHeader title="이체결과 조회" onBack={onBack} />
      <div className="sol-detail__body">
        <div className="sol-detail__divider sol-detail__divider--first" />

        <div className="sol-detail__group">
          <Row label="거래구분" value="즉시" />
          <Row label="거래일시" value={SOL_DATETIME} />
          <Row label="이체결과" value="이체완료" valueClassName="sol-detail__value--accent" />
        </div>

        <div className="sol-detail__divider" />

        <div className="sol-detail__group">
          <div className="sol-detail__row sol-detail__row--tall">
            <span className="sol-detail__label">받는분</span>
            <div className="sol-detail__value-stack">
              <span className="sol-detail__value sol-detail__value--name">{SOL_NAME}</span>
              <span className="sol-detail__value sol-detail__value--sub">
                {SOL_DST_BANK} {SOL_DST_ACCOUNT}
                <button type="button" className="sol-detail__copy" aria-label="받는 계좌번호 복사" onClick={copyDstAccount}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="11" height="11" rx="2" />
                    <path d="M5 15V5a2 2 0 0 1 2-2h10" />
                  </svg>
                </button>
              </span>
            </div>
          </div>
          <Row label="이체금액" value={SOL_AMOUNT} valueClassName="sol-detail__value--accent sol-detail__value--amount" />
          <Row label="수수료" value={SOL_FEE} />
          <Row label="출금계좌" value={`${SOL_SRC_BANK} ${SOL_SRC_ACCOUNT}`} />
        </div>

        <div className="sol-detail__divider" />

        <div className="sol-detail__group">
          <Row label="받는통장 메모" value={SOL_MEMO} />
          <Row label="내통장 메모" value={SOL_MEMO} />
          <Row label="CMS 코드" value="-" />
          <button type="button" className="sol-detail__cert-link" onClick={onCert}>
            이체확인증 보기
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 5 16 12 9 19" />
            </svg>
          </button>
        </div>
      </div>

      <div className="sol-detail__footer">
        <button type="button" className="sol-detail__btn sol-detail__btn--outline" onClick={onMessageCard}>
          메시지카드
        </button>
        {/* 다시 이체하기 — onClick 없음 = 탭해도 아무 동작 없음(절대 규칙 1, 새 송금 화면 연결 금지) */}
        <button type="button" className="sol-detail__btn sol-btn-primary sol-detail__btn--fill">
          다시 이체하기
        </button>
      </div>
    </div>
  )
}

function Row({ label, value, valueClassName }: { label: string; value: ReactNode; valueClassName?: string }) {
  return (
    <div className="sol-detail__row">
      <span className="sol-detail__label">{label}</span>
      <span className={valueClassName ? `sol-detail__value ${valueClassName}` : 'sol-detail__value'}>{value}</span>
    </div>
  )
}
