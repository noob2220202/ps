// SolMessageCard — "메시지카드 보내기" 오버레이 화면.
//   SolModalHeader(title="메시지카드 보내기") 아래: 카테고리 탭 줄 → 템플릿 썸네일 가로 스크롤 →
//   카드 미리보기(그라데이션 카드 + 메시지 박스) → 보낸사람 줄 → "카카오톡으로 보내기" 버튼.
//   탭·템플릿은 "전체"/곰 템플릿만 선택 표시가 있고 나머지는 눌러도 선택이 바뀌지 않는다 — 전부 고정이라
//   로컬 state 가 필요 없다(중요하지 않은 디테일). 곰 마스코트는 원 캐릭터를 베끼지 않은, 원·타원으로 그린
//   단순화한 오리지널 일러스트(BearMascot, 인라인 SVG).
//   "카카오톡으로 보내기"는 onClick 을 달지 않는다 — 탭해도 아무 데도 전송되지 않는다(카카오톡 SDK·네트워크
//   호출 금지, 절대 규칙 1·2 와 같은 '조용히 무시' 관례 — SolDetail 의 "다시 이체하기"와 동일).
import SolModalHeader from './SolModalHeader.tsx'
import { SOL_NAME } from './SolData.ts'
import './SolMessageCard.css'

export default function SolMessageCard({ onClose }: { onClose: () => void }) {
  return (
    <div className="sol-message-card">
      <SolModalHeader title="메시지카드 보내기" onClose={onClose} />

      <div className="sol-message-card__body">
        {/* 카테고리 탭 줄 — "전체"만 선택됨(흰 알약), 나머지는 눌러도 선택이 바뀌지 않는다 */}
        <div className="sol-message-card__tabs">
          <button type="button" className="sol-message-card__tab sol-message-card__tab--active">
            전체
          </button>
          <button type="button" className="sol-message-card__tab">
            경조사
          </button>
          <button type="button" className="sol-message-card__tab">
            재미
          </button>
          <button type="button" className="sol-message-card__tab">
            축하
          </button>
          <span className="sol-message-card__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </div>

        {/* 템플릿 썸네일 가로 스크롤 — 곰 템플릿만 선택 표시(체크 배지), 나머지는 눌러도 카드 내용이 안 바뀐다 */}
        <div className="sol-message-card__templates">
          <button type="button" className="sol-message-card__thumb sol-message-card__thumb--selected" aria-label="super SOL 곰 템플릿, 선택됨">
            <span className="sol-message-card__thumb-word">
              <span>super</span>
              <span className="sol-message-card__thumb-word-bottom">SOL</span>
            </span>
            <BearMascot className="sol-message-card__thumb-bear" />
            <span className="sol-message-card__thumb-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="#0A0F1C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="5 12.5 10 17 19 7" />
              </svg>
            </span>
          </button>
          <button type="button" className="sol-message-card__thumb sol-message-card__thumb--pink" aria-label="축하합니다 템플릿">
            <span className="sol-message-card__thumb-label">축하합니다!</span>
          </button>
          <button type="button" className="sol-message-card__thumb sol-message-card__thumb--green" aria-label="캐릭터 템플릿" />
          <button type="button" className="sol-message-card__thumb sol-message-card__thumb--more" aria-label="템플릿 더보기">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="2" />
              <rect x="13" y="3" width="8" height="8" rx="2" />
              <rect x="3" y="13" width="8" height="8" rx="2" />
              <rect x="13" y="13" width="8" height="8" rx="2" />
            </svg>
            <span className="sol-message-card__thumb-more-label">더보기</span>
          </button>
        </div>

        {/* 카드 미리보기 — 대각선 그라데이션 카드(워드마크+곰) + 메시지 텍스트 박스(수정 불가, 고정 문구) */}
        <div className="sol-message-card__preview">
          <div className="sol-message-card__card">
            <span className="sol-message-card__wordmark">
              <span className="sol-message-card__wordmark-top">super</span>
              <span className="sol-message-card__wordmark-bottom">SOL</span>
            </span>
            <BearMascot className="sol-message-card__bear" />
          </div>
          <div className="sol-message-card__message-box">
            <p className="sol-message-card__message-text">이체를 완료했습니다.</p>
            <span className="sol-message-card__counter" aria-hidden="true">
              <span className="sol-message-card__counter-num">11</span>/100자
            </span>
          </div>
        </div>

        <div className="sol-message-card__sender">
          <span className="sol-message-card__sender-label">보낸사람</span>
          <span className="sol-message-card__sender-value">{SOL_NAME}</span>
        </div>

        {/* 카카오톡으로 보내기 — onClick 없음 = 탭해도 전송되지 않는다(카카오톡 SDK·네트워크 호출 금지) */}
        <button type="button" className="sol-btn-primary sol-message-card__send">
          카카오톡으로 보내기
        </button>
      </div>
    </div>
  )
}

/** 단순화한 오리지널 곰 마스코트 — 원·타원 조합 + 간단한 획 몇 개(원래 캐릭터를 그대로 베끼지 않는다) */
function BearMascot({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 110" aria-hidden="true">
      {/* 다리 */}
      <ellipse cx="37" cy="101" rx="9" ry="7" fill="#fff" />
      <ellipse cx="61" cy="102" rx="9" ry="7" fill="#fff" />
      {/* 몸통 */}
      <ellipse cx="48" cy="80" rx="23" ry="20" fill="#fff" />
      {/* 왼팔(내린 자세) */}
      <ellipse cx="27" cy="83" rx="8" ry="13" fill="#fff" transform="rotate(12 27 83)" />
      {/* 오른팔(든 자세 — 인사) + 손 */}
      <ellipse cx="73" cy="56" rx="9" ry="15" fill="#fff" transform="rotate(-30 73 56)" />
      <circle cx="80" cy="40" r="7.5" fill="#fff" />
      {/* 귀 */}
      <circle cx="33" cy="15" r="10" fill="#fff" />
      <circle cx="69" cy="17" r="11" fill="#fff" />
      {/* 머리 */}
      <circle cx="50" cy="39" r="27" fill="#fff" />
      {/* 목도리 */}
      <path d="M38 60 Q50 68 62 60 L64 67 Q50 76 36 67 Z" fill="#025CF9" />
      {/* 볼터치 */}
      <ellipse cx="36" cy="45" rx="6" ry="4.2" fill="#BFE0FF" />
      <ellipse cx="64" cy="45" rx="6" ry="4.2" fill="#BFE0FF" />
      {/* 눈 (한쪽은 웃는 곡선, 한쪽은 점) + 코 */}
      <path d="M39 36 q4 4 8 0" stroke="#263349" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <ellipse cx="61" cy="36.5" rx="1.8" ry="2.4" fill="#263349" />
      <ellipse cx="50" cy="45" rx="3.2" ry="2.3" fill="#263349" />
      {/* 귀 옆 반짝임 장식 */}
      <path d="M80 6 L83 2 M85 9 L90 7 M81 12 L86 14" stroke="#CFE3FF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
