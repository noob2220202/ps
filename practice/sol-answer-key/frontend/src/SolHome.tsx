// SolHome — 홈 탭 루트 (t_30.png 기준 픽셀 충실 재현).
//   이 화면 전용 머리(SolHeader/SolModalHeader와 다른 신규 레이아웃, position:sticky로 스크롤 중에도 상단 고정 —
//   영상에서 6초~34초 내내 같은 위치에 떠 있던 것과 동일) + 세로로 쌓인 카드 11개(아래 섹션 주석 참고).
//   모든 수치는 영상 그대로(금액·날짜·포인트 등은 개인 식별 정보가 아님), 단 사람 이름과 "12월 소비"의
//   실제 개인 교통비 지출 금액만 더미로 치환했다(아래 HOME_CONSUMPTION_AMOUNT 주석 참고, privacy banlist
//   resolved_by_home_batch_9 참고 — SolData.ts 는 "이체결과 조회" 시나리오 전용이라 건드리지 않는다).
//   실제 상호작용이 영상으로 확인된 건 셋뿐: 프로모션 배너 "오늘 그만보기 ✕"(숨김, 세션 동안만),
//   추천서비스 "더보기/접기" 아코디언, 그 외 모든 버튼·아이콘·핀·링크는 장식용(onClick 없음 —
//   SolNavBar/SolHeader의 '조용히 무시' 관례와 같다, 대상 화면이 이번 배치 범위 밖).
import { useState } from 'react'
import type { ReactNode } from 'react'
import { SOL_AMOUNT, SOL_NAME } from './SolData.ts'
import './SolHome.css'

/** "12월 소비" 교통카드 사용금액 — 실제 영상은 특정일 개인 교통비 지출 금액, privacy banlist 의 더미값으로 치환 */
const HOME_CONSUMPTION_AMOUNT = '17,800원'

export default function SolHome() {
  const [bannersHidden, setBannersHidden] = useState(false)
  const [recommendOpen, setRecommendOpen] = useState(false)

  return (
    <div className="sol-screen sol-home">
      <header className="sol-home__header">
        <MBadge />
        <span className="sol-home__greeting">{SOL_NAME}님</span>
        <div className="sol-home__header-icons" aria-hidden="true">
          <IconButton><SparkleIcon /></IconButton>
          <IconButton><WalletIcon /></IconButton>
          <IconButton>
            <BellIcon />
            <span className="sol-home__badge-dot" />
          </IconButton>
          <IconButton><SearchMenuIcon /></IconButton>
        </div>
      </header>

      <div className="sol-home__body">
        {!bannersHidden && (
          <section className="sol-home__promos">
            <button type="button" className="sol-home__promos-hide" onClick={() => setBannersHidden(true)}>
              오늘 그만보기
              <CloseIcon />
            </button>
            <PromoBanner
              eyebrow="갖고 싶은 러닝템 도전해볼까요?"
              headline="10P 받고, 추첨에도 도전하기"
              cta="시작"
            />
            <PromoBanner
              eyebrow="신한은행 · 신한카드 · 신한투자증권"
              headline="포인트 자동투자, 특별 혜택 받기!"
              cta="참여"
            />
          </section>
        )}

        {/* ───────────────────────── 자산 (SOL모임통장, SolData.ts 의 SOL_AMOUNT 재사용) ───────────────────────── */}
        <section className="sol-home__card sol-home__asset">
          <div className="sol-home__card-head">
            <h2 className="sol-home__card-title">자산</h2>
            <span className="sol-home__see-all">
              전체보기 <Chevron />
            </span>
          </div>
          <div className="sol-home__asset-row">
            <AccountLogo />
            <div className="sol-home__asset-info">
              <span className="sol-home__asset-name">[금융거래한도계좌1]SOL모임통장</span>
              <span className="sol-home__asset-amount">{SOL_AMOUNT}</span>
            </div>
            <button type="button" className="sol-home__btn-fill sol-home__asset-transfer">
              이체
            </button>
          </div>
          <div className="sol-home__nested-banner">절세혜택과 안정적인 노후, IRP로 준비하세요</div>
        </section>

        {/* ───────────────────────── 국민내일배움 FANtastic S 체크 ───────────────────────── */}
        <section className="sol-home__card sol-home__kbcard">
          <div className="sol-home__kbcard-head">
            <CheckCardIcon />
            <div className="sol-home__kbcard-info">
              <span className="sol-home__kbcard-title">국민내일배움 FANtastic S 체크</span>
              <span className="sol-home__kbcard-sub">12월 이용금액 0원</span>
            </div>
          </div>
          <button type="button" className="sol-home__btn-wide sol-home__btn-wide--accent">
            <PlusIcon /> 앱카드 등록 후 결제하기
          </button>
          <button type="button" className="sol-home__btn-wide sol-home__btn-wide--neutral">
            슈퍼SOL결제 12월 혜택 확인하기
          </button>
        </section>

        {/* ───────────────────────── 땡겨요 이벤트 ───────────────────────── */}
        <section className="sol-home__card sol-home__ddygeyo">
          <div className="sol-home__card-head">
            <h2 className="sol-home__card-title">땡겨요</h2>
            <Chevron />
          </div>
          <div className="sol-home__ddygeyo-row">
            <SantaCakeIcon />
            <div className="sol-home__ddygeyo-text">
              <span className="sol-home__ddygeyo-label">X-MAS 케이크 사전예약</span>
              <span className="sol-home__ddygeyo-headline">핫딜</span>
              <span className="sol-home__ddygeyo-body">[100% 당첨] 48,000원 쿠폰팩</span>
            </div>
            <button type="button" className="sol-home__btn-fill sol-home__ddygeyo-cta">
              쿠폰 바로받기
            </button>
          </div>
          <div className="sol-home__divider" />
          <div className="sol-home__link-row">
            <span>이벤트</span>
            <span>쿠폰</span>
            <span>포인트</span>
          </div>
        </section>

        {/* ───────────────────────── 12월 소비 ───────────────────────── */}
        <section className="sol-home__card sol-home__consume">
          <div className="sol-home__card-head">
            <h2 className="sol-home__card-title">12월 소비</h2>
            <RefreshIcon className="sol-home__refresh" />
            <Chevron />
          </div>
          <div className="sol-home__consume-today">
            <CalendarIcon />
            <div className="sol-home__consume-today-text">
              <span className="sol-home__label">오늘 쓴 돈</span>
              <span className="sol-home__consume-today-amount">0원</span>
            </div>
          </div>
          <div className="sol-home__nested-box sol-home__consume-item">
            <TripCardIcon />
            <div className="sol-home__consume-item-text">
              <span className="sol-home__label">KB국민 트래블러스 체크카드(캐릭터형)_교통</span>
              <span className="sol-home__consume-item-amount">{HOME_CONSUMPTION_AMOUNT}</span>
            </div>
          </div>
        </section>

        {/* ───────────────────────── 대출비교/갈아타기 (카드 배경 없음) ───────────────────────── */}
        <section className="sol-home__loan">
          <div className="sol-home__loan-text">
            <span className="sol-home__loan-line">대출 비교하고 포인트 받고 이자</span>
            <span className="sol-home__loan-line">지원금까지 받기</span>
            <span className="sol-home__loan-cta">
              지금 한도 조회하러 가기 <Chevron />
            </span>
          </div>
          <LoanCharacters />
        </section>

        {/* ───────────────────────── 보험 ───────────────────────── */}
        <section className="sol-home__card sol-home__insurance">
          <div className="sol-home__card-head">
            <h2 className="sol-home__card-title">보험</h2>
            <Chevron />
          </div>
          <span className="sol-home__label sol-home__insurance-sub">월 보험료 0원</span>

          <div className="sol-home__insurance-row">
            <HeartPulseIcon />
            <div className="sol-home__insurance-text">
              <span className="sol-home__insurance-title">내 건강 분석하기</span>
              <span className="sol-home__label">내 건강 적신호 미리 확인하기</span>
            </div>
            <button type="button" className="sol-home__btn-outline">
              분석
            </button>
          </div>
          <div className="sol-home__insurance-row">
            <PillIcon />
            <div className="sol-home__insurance-text">
              <span className="sol-home__insurance-title">AI 영양 분석하기</span>
              <span className="sol-home__label">내몸에 필요한 영양소 확인하기</span>
            </div>
            <button type="button" className="sol-home__btn-outline">
              분석
            </button>
          </div>

          <div className="sol-home__nested-banner">빠르고 간편하게 보험금 청구해보세요.</div>
          <div className="sol-home__link-row">
            <span>건강사전</span>
            <span>보장에너지</span>
          </div>
        </section>

        {/* ───────────────────────── 마이신한포인트 (대각선 그라데이션 카드) ───────────────────────── */}
        <section className="sol-home__card sol-home__point">
          <PointBadge />
          <div className="sol-home__point-info">
            <span className="sol-home__point-label">마이신한포인트</span>
            <span className="sol-home__point-amount">0P</span>
          </div>
          <button type="button" className="sol-home__btn-point">
            모으기
          </button>
        </section>

        {/* ───────────────────────── 추천서비스 (더보기/접기 — 실제 토글, 유일한 실제 상호작용) ───────────────────────── */}
        <section className="sol-home__card sol-home__recommend">
          <div className="sol-home__card-head">
            <h2 className="sol-home__card-title">추천서비스</h2>
            <Chevron />
          </div>
          {RECOMMEND_ITEMS.slice(0, recommendOpen ? 4 : 3).map((item) => (
            <div className="sol-home__recommend-row" key={item.title}>
              <div className="sol-home__icon-tile">{item.icon}</div>
              <div className="sol-home__recommend-text">
                <span className="sol-home__recommend-title">{item.title}</span>
                <span className="sol-home__label">{item.subtitle}</span>
              </div>
              <PinIcon filled={item.pinned} />
            </div>
          ))}
          <div className="sol-home__divider" />
          <button type="button" className="sol-home__toggle" onClick={() => setRecommendOpen((v) => !v)}>
            {recommendOpen ? '접기' : '더보기'}
            <Chevron direction={recommendOpen ? 'up' : 'down'} />
          </button>
        </section>

        {/* ───────────────────────── 쉬운홈 | 홈화면 설정 | 금액 숨기기 ───────────────────────── */}
        <div className="sol-home__link-row sol-home__bottom-links">
          <span>쉬운홈</span>
          <span>홈화면 설정</span>
          <span>금액 숨기기</span>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 추천서비스 데이터 ───────────────────────── */

interface RecommendItem {
  title: string
  subtitle: string
  pinned: boolean
  icon: ReactNode
}

const RECOMMEND_ITEMS: RecommendItem[] = [
  { title: '급여클럽+', subtitle: '급여이체 우대 혜택', pinned: false, icon: <EnvelopeIcon /> },
  { title: 'SOL야구', subtitle: '야구팬 즐길거리 모음', pinned: true, icon: <BaseballIcon /> },
  { title: '컵 반환', subtitle: '컵보증금 간편 반환', pinned: true, icon: <CupIcon /> },
  { title: '슈퍼SOL 사용팁', subtitle: '앱 기능 쉽게 익히기', pinned: true, icon: <BulbIcon /> },
]

/* ───────────────────────── 작은 부품 ───────────────────────── */

function PromoBanner({ eyebrow, headline, cta }: { eyebrow: string; headline: string; cta: string }) {
  return (
    <div className="sol-home__promo">
      <div className="sol-home__promo-text">
        <span className="sol-home__label">{eyebrow}</span>
        <span className="sol-home__promo-headline">{headline}</span>
      </div>
      <button type="button" className="sol-home__btn-fill">
        {cta}
      </button>
    </div>
  )
}

function IconButton({ children }: { children: ReactNode }) {
  return <span className="sol-home__header-icon">{children}</span>
}

function Chevron({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' }) {
  const rotate = direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg className="sol-home__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: rotate }} aria-hidden="true">
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
    </svg>
  )
}

/** 'M' 멤버십 배지 — 둥근 모서리 육각형(금 그라데이션), t_30.png 실측 기준 기존보다 작고 둥글게 */
function MBadge() {
  return (
    <svg className="sol-home__badge" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="solMBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f0d896" />
          <stop offset="100%" stopColor="#ac8536" />
        </linearGradient>
      </defs>
      <path
        d="M 9.40 0.50 L 14.60 0.50 Q 18.00 0.50 19.47 3.57 L 22.03 8.93 Q 23.50 12.00 22.03 15.07 L 19.47 20.43 Q 18.00 23.50 14.60 23.50 L 9.40 23.50 Q 6.00 23.50 4.53 20.43 L 1.97 15.07 Q 0.50 12.00 1.97 8.93 L 4.53 3.57 Q 6.00 0.50 9.40 0.50 Z"
        fill="url(#solMBadgeGrad)"
      />
      <text x="12" y="15.8" textAnchor="middle" fontSize="11" fontWeight="800" fill="#241c09">
        M
      </text>
    </svg>
  )
}

function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="3" />
      <path d="M3 9 L14 9" />
      <path d="M17.5 14 h2.5" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 10a6 6 0 1 1 12 0c0 4.4 1.6 6 2 6.5H4c0.4-0.5 2-2.1 2-6.5Z" />
      <path d="M10.3 20a1.9 1.9 0 0 0 3.4 0" />
    </svg>
  )
}

function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 6 H13" />
      <path d="M11 10 H19" />
      <circle cx="10.5" cy="16.5" r="4" />
      <path d="M13.6 19.6 L16.5 22.5" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12a8 8 0 0 1 13.6-5.7L20 8" />
      <path d="M20 4v4h-4" />
      <path d="M20 12a8 8 0 0 1-13.6 5.7L4 16" />
      <path d="M4 20v-4h4" />
    </svg>
  )
}

/** 계좌 로고 — 실제 은행 로고를 그대로 베끼지 않은, 원 안 추상 곡선 2개짜리 단순화한 오리지널 심볼
    (SolMessageCard 의 BearMascot 과 같은 원칙) */
function AccountLogo() {
  return (
    <svg className="sol-home__account-logo" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#1f6bff" />
      <path d="M10 12c2.5-3 7.5-3 10 0 2 2.4 0 4.6-2.5 4.6-3.2 0-5 1-5 3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12.6" cy="21.2" r="1.3" fill="#fff" />
    </svg>
  )
}

/** 체크카드 아이콘 — 자주색 세로형 카드 + 모서리 라벨 패치(단순 사각형 2개) */
function CheckCardIcon() {
  return (
    <svg className="sol-home__check-card-icon" viewBox="0 0 40 56" aria-hidden="true">
      <rect x="1" y="1" width="38" height="54" rx="8" fill="#6b4a93" />
      <rect x="9" y="9" width="14" height="10" rx="2" fill="#8a69b2" />
      <rect x="9" y="37" width="22" height="4" rx="2" fill="#8a69b2" />
    </svg>
  )
}

/** 땡겨요 산타 케이크 — 단순 도형 조합(2단 흰 케이크 + 딸기 + 산타모자 삼각형) */
function SantaCakeIcon() {
  return (
    <svg className="sol-home__santa-icon" viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="20" cy="33" rx="16" ry="4" fill="#dfe1ea" />
      <rect x="4" y="22" width="32" height="12" rx="3" fill="#fff" />
      <rect x="8" y="14" width="24" height="10" rx="3" fill="#fff" />
      <circle cx="13" cy="28" r="2.2" fill="#e4374a" />
      <circle cx="20" cy="28" r="2.2" fill="#e4374a" />
      <circle cx="27" cy="28" r="2.2" fill="#e4374a" />
      <circle cx="16" cy="19" r="1.8" fill="#e4374a" />
      <circle cx="24" cy="19" r="1.8" fill="#e4374a" />
      <path d="M22 14 l-5 -10 a5.2 5.2 0 0 1 10.4 0 Z" fill="#e4374a" />
      <rect x="15.4" y="12.6" width="13.2" height="3.2" rx="1.6" fill="#fff" />
      <circle cx="27.2" cy="3.4" r="2.4" fill="#fff" />
    </svg>
  )
}

/** 12월소비 '오늘 쓴 돈' — 파란 탭 달력 + 모서리 W 배지 */
function CalendarIcon() {
  return (
    <svg className="sol-home__calendar-icon" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="2" y="6" width="28" height="24" rx="4" fill="#eef1fb" />
      <rect x="2" y="6" width="28" height="8" rx="4" fill="#2f6fff" />
      <rect x="9" y="2" width="3" height="7" rx="1.4" fill="#2f6fff" />
      <rect x="21" y="2" width="3" height="7" rx="1.4" fill="#2f6fff" />
      <circle cx="26" cy="27" r="7" fill="#1b2030" />
      <text x="26" y="30.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** 12월소비 거래내역 — 짙은 남색 교통카드 + 모서리 반짝임 */
function TripCardIcon() {
  return (
    <svg className="sol-home__trip-card-icon" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="4" width="22" height="28" rx="4" fill="#232c42" stroke="#4c8dff" strokeWidth="1.6" />
      <path d="M11 24 l2.4 -6.4 l2 4.2 l2.4 -7.4" fill="none" stroke="#ff9a3c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 7 l1.4 -2.6 M29.4 8.4 l2.8 -1 M27.6 11 l2.8 0.8" stroke="#cfe3ff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/** 보험 — 심전도 하트(단색 아이콘, 배경 원 없음) */
function HeartPulseIcon() {
  return (
    <svg className="sol-home__heart-icon" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 24 C4 17 1 11.5 4.6 7.6 7.4 4.6 12 5 14 9 16 5 20.6 4.6 23.4 7.6 27 11.5 24 17 14 24Z" fill="#ef4a5a" />
      <path d="M6 14 h4 l1.6 -3.4 2 6 1.6 -2.6 h5.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

/** AI 영양 분석 — 흰 알약병 + 빨간 십자, 뚜껑은 중립 회색 */
function PillIcon() {
  return (
    <svg className="sol-home__pill-icon" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="4" y="3" width="20" height="5" rx="2" fill="#6b7182" />
      <path d="M8 3 h2 v5 h-2 Z M13 3 h2 v5 h-2 Z M18 3 h2 v5 h-2 Z" fill="#454d5c" />
      <rect x="5" y="8" width="18" height="17" rx="3" fill="#fff" />
      <rect x="11.6" y="12" width="4.8" height="11" rx="1" fill="#e4374a" />
      <rect x="8.5" y="15.4" width="11" height="4.8" rx="1" fill="#e4374a" />
    </svg>
  )
}

/** 대출배너 일러스트 — 실제 마스코트를 베끼지 않은, 원·타원 조합 단순 오리지널 캐릭터 2개
    (BearMascot 과 같은 원칙: 보라 안경 캐릭터 + 흰곰 탐정 캐릭터) */
function LoanCharacters() {
  return (
    <svg className="sol-home__loan-chars" viewBox="0 0 120 92" aria-hidden="true">
      {/* 보라 캐릭터 */}
      <ellipse cx="44" cy="58" rx="26" ry="30" fill="#a98ee6" />
      <rect x="29" y="54" width="30" height="20" rx="6" fill="#fff" />
      <rect x="29" y="58" width="30" height="16" rx="5" fill="#8d8f9c" />
      <circle cx="44" cy="36" r="3.6" fill="#2a2f6b" />
      <circle cx="34" cy="43" r="5.4" fill="none" stroke="#2a2f6b" strokeWidth="1.6" />
      <circle cx="46" cy="44" r="5.4" fill="none" stroke="#2a2f6b" strokeWidth="1.6" />
      <circle cx="21" cy="44" r="5" fill="#fff" />
      {/* 흰곰 탐정 캐릭터 */}
      <circle cx="90" cy="48" r="7" fill="#f4f5f8" />
      <circle cx="110" cy="48" r="7" fill="#f4f5f8" />
      <ellipse cx="100" cy="64" rx="22" ry="24" fill="#f4f5f8" />
      <path d="M82 56 q18 -14 36 0 l-2 8 q-16 -10 -32 0 Z" fill="#8a6a46" />
      <rect x="90" y="70" width="20" height="14" rx="4" fill="#8a6a46" />
      <circle cx="88" cy="63" r="2.4" fill="#2a2f6b" />
      <circle cx="101" cy="63" r="2.4" fill="#2a2f6b" />
      <circle cx="109" cy="78" r="5" fill="none" stroke="#cfd3da" strokeWidth="2" />
    </svg>
  )
}

/** 마이신한포인트 'P' 뱃지 — 카드보다 밝은 파랑 원 + 옅은 테두리 */
function PointBadge() {
  return (
    <div className="sol-home__point-badge" aria-hidden="true">
      P
    </div>
  )
}

/** 추천서비스 아이콘 — 급여클럽+ (편지봉투 + 초록 W 태그) */
function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <rect x="3" y="6" width="22" height="16" rx="3" fill="#454d5c" />
      <path d="M3 8 L14 16 L25 8" fill="none" stroke="#1b2030" strokeWidth="1.6" />
      <rect x="9" y="15" width="12" height="8" rx="2" fill="#2fa84f" />
      <text x="15" y="21" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** SOL야구 — 흰 공 + 빨간 실밥 */
function BaseballIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="12" fill="#eef0f5" />
      <path d="M8 4 Q14 14 8 24" fill="none" stroke="#e4374a" strokeWidth="1.3" strokeDasharray="2 1.6" />
      <path d="M20 4 Q14 14 20 24" fill="none" stroke="#e4374a" strokeWidth="1.3" strokeDasharray="2 1.6" />
    </svg>
  )
}

/** 컵 반환 — 보라 뚜껑 + 라벤더 슬리브 재사용컵 */
function CupIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M8 6 h12 l-1 3 h-10 Z" fill="#8a7cf2" />
      <path d="M8.3 9 h11.4 l-1.6 15.4 a2 2 0 0 1 -2 1.8 h-4.2 a2 2 0 0 1 -2 -1.8 Z" fill="#fff" />
      <rect x="7.6" y="14" width="12.8" height="6" fill="#c9c8f0" />
    </svg>
  )
}

/** 슈퍼SOL 사용팁 — 노란 전구 + 번개 */
function BulbIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="12" r="9" fill="#f6c42e" />
      <rect x="10.5" y="20" width="7" height="4" rx="1.3" fill="#5b6272" />
      <path d="M15.5 6 L10.5 13.5 H14 L12.5 19 L18 11 H14.5 Z" fill="#2a2f6b" />
    </svg>
  )
}

function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg className={filled ? 'sol-home__pin sol-home__pin--filled' : 'sol-home__pin'} viewBox="0 0 24 24" aria-hidden="true">
      <g transform="rotate(45 12 12)">
        {filled ? (
          <path d="M12 3 a3.2 3.2 0 0 1 3.2 3.2 c0 1.6 -1 2.4 -1 3.6 v3.2 h3 v2 h-4.2 v6 l-1 1 -1 -1 v-6 H7 v-2 h3 v-3.2 c0 -1.2 -1 -2 -1 -3.6 A3.2 3.2 0 0 1 12 3Z" fill="currentColor" />
        ) : (
          <path d="M12 3 a3.2 3.2 0 0 1 3.2 3.2 c0 1.6 -1 2.4 -1 3.6 v3.2 h3 v2 h-4.2 v6 l-1 1 -1 -1 v-6 H7 v-2 h3 v-3.2 c0 -1.2 -1 -2 -1 -3.6 A3.2 3.2 0 0 1 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        )}
      </g>
    </svg>
  )
}
