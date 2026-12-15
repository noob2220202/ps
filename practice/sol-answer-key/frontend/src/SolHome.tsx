// SolHome — 홈 탭 루트 (t_30.png 기준 픽셀 충실 재현).
//   이 화면 전용 머리(SolHeader/SolModalHeader와 다른 신규 레이아웃, position:sticky로 스크롤 중에도 상단 고정 —
//   영상에서 6초~34초 내내 같은 위치에 떠 있던 것과 동일) + 세로로 쌓인 카드 11개(아래 섹션 주석 참고).
//   모든 수치는 영상 그대로(금액·날짜·포인트 등은 개인 식별 정보가 아님), 단 사람 이름과 "12월 소비"의
//   실제 개인 교통비 지출 금액만 더미로 치환했다(아래 HOME_CONSUMPTION_AMOUNT 주석 참고, privacy banlist
//   resolved_by_home_batch_9 참고 — SolData.ts 는 "이체결과 조회" 시나리오 전용이라 건드리지 않는다).
//   실제 상호작용이 영상으로 확인된 것: 프로모션 배너 "오늘 그만보기 ✕"(9~10초, 숨김, 세션 동안만),
//   추천서비스 "더보기/접기" 아코디언(26초), 홈 진입 시 뜨는 신한은행 이벤트 바텀시트(4.0~5.5초, 짧게 떴다가
//   스스로 닫힌다 — X/다시 보지 않기로도 닫힌다), 자산 카드 [이체] → 송금 '/send'(268.4초·275.0초 두 번 —
//   버튼이 눌림 색(42,69,127)으로 밝아진 다음 프레임이 '누구에게 보낼까요?').
//   홈이 보이는 구간(0~34·252~275·316~325초)에서 홈을 벗어나는 장면은 위 넷과 '전체보기'(257초, 자산 전체 화면)·
//   계좌 줄(325.4초, 계좌 상세)·하단 탭뿐이다 — 전체보기·계좌 줄은 버튼이 아니어서 이번엔 손대지 않고 장식 그대로. 그래서 한 번도 눌리지 않은 버튼(배너 시작·참여, 앱카드 등록,
//   슈퍼SOL결제 혜택, 쿠폰 바로받기, 분석 2개, 모으기)은 disabled — 눌러도 아무 일 없다는 걸 분명히 하되
//   모양은 영상 그대로(흐리게 하지 않는다, SolHome.css 의 :disabled 규칙). 그 밖의 아이콘·핀·링크는 장식(onClick 없음).
import { useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { formatWon } from './SolSendDirectory.ts'
import { useSolSrcBalance } from './SolSendState.ts'
import { useSolMainAccount, useSolProfileName } from './SolBackend.ts'
import { SolShellContext } from './SolShell.ts'
import { SolDevPanel } from './SolDevPanel.tsx'
import './SolHome.css'

/** "12월 소비" 교통카드 사용금액 — 실제 영상은 특정일 개인 교통비 지출 금액, privacy banlist 의 더미값으로 치환 */
const HOME_CONSUMPTION_AMOUNT = '17,800원'

export default function SolHome() {
  const [bannersHidden, setBannersHidden] = useState(false)
  const [recommendOpen, setRecommendOpen] = useState(false)
  // 홈 진입 이벤트 바텀시트 — 영상 4.0~5.5초: 열려서 잠깐 보이다가 6초 전에 스스로 닫힌다(세션당 1회만)
  const [eventSheetOpen, setEventSheetOpen] = useState(true)
  // 🔔 관리 패널 (SolDevPanel) — 헤더 알림(벨) 아이콘으로 연다. woori-answer-key 의 🔔 패턴과 같다
  const [panelOpen, setPanelOpen] = useState(false)
  const shell = useContext(SolShellContext)
  const navigate = useNavigate()
  // 풀 라이브: 이름·계좌명은 백엔드(🔔 관리 패널)에서 읽는다. 기본값은 영상 상수라 첫 화면은 그대로 보인다.
  const userName = useSolProfileName()
  const mainAccount = useSolMainAccount()
  // 자산 카드 잔액 = 송금 흐름이 실제로 차감하는 그 출금 계좌 잔액 장부(SolSendState, 백엔드 잔액을 따라간다) — 처음 1원(f_0003), 보낸 뒤 0원(f_0159)
  const srcBalance = useSolSrcBalance()

  useEffect(() => {
    if (!eventSheetOpen) return
    const timer = window.setTimeout(() => setEventSheetOpen(false), 1500)
    return () => window.clearTimeout(timer)
  }, [eventSheetOpen])

  return (
    <div className={bannersHidden ? 'sol-screen sol-home' : 'sol-screen sol-home sol-home--promos'}>
      {eventSheetOpen && <HomeEventSheet onClose={() => setEventSheetOpen(false)} />}
      {shell && createPortal(<SolDevPanel open={panelOpen} onClose={() => setPanelOpen(false)} />, shell)}

      <header className="sol-home__header">
        <MBadge />
        <span className="sol-home__greeting">{userName}님</span>
        <div className="sol-home__header-icons">
          <IconButton decorative><SparkleIcon /></IconButton>
          <IconButton decorative><WalletIcon /></IconButton>
          <IconButton onClick={() => setPanelOpen(true)} label="알림 (관리 패널)">
            <BellIcon />
            <span className="sol-home__badge-dot" />
          </IconButton>
          <IconButton decorative><SearchMenuIcon /></IconButton>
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

        {/* ───────────────────────── 자산 (SOL모임통장, 잔액은 SolSendState 의 출금 계좌 장부) ───────────────────────── */}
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
              <span className="sol-home__asset-name">{mainAccount.product}</span>
              <span className="sol-home__asset-amount">{formatWon(srcBalance)}</span>
            </div>
            <button
              type="button"
              className="sol-home__btn-fill sol-home__asset-transfer"
              onClick={() => void navigate('/send')}
            >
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
          <button type="button" className="sol-home__btn-wide sol-home__btn-wide--accent" disabled>
            <PlusIcon /> 앱카드 등록 후 결제하기
          </button>
          <button type="button" className="sol-home__btn-wide sol-home__btn-wide--neutral" disabled>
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
            <button type="button" className="sol-home__btn-fill sol-home__ddygeyo-cta" disabled>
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
            <span className="sol-home__consume-title-row">
              <h2 className="sol-home__card-title">12월 소비</h2>
              <RefreshIcon className="sol-home__refresh" />
            </span>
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
            <button type="button" className="sol-home__btn-outline" disabled>
              분석
            </button>
          </div>
          <div className="sol-home__insurance-row">
            <PillIcon />
            <div className="sol-home__insurance-text">
              <span className="sol-home__insurance-title">AI 영양 분석하기</span>
              <span className="sol-home__label">내몸에 필요한 영양소 확인하기</span>
            </div>
            <button type="button" className="sol-home__btn-outline" disabled>
              분석
            </button>
          </div>

          <div className="sol-home__nested-banner">빠르고 간편하게 보험금 청구해보세요.</div>
          <div className="sol-home__link-row sol-home__insurance-links">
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
          <button type="button" className="sol-home__btn-point" disabled>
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

/** 홈 진입 이벤트 바텀시트 — 영상 4.0~5.5초, 화면 하단 약 55%를 덮는 짙은 남색 라운드 시트.
    '신한은행' 이거빈(eyebrow) + X 닫기, 정장 입은 곰 마스코트가 휴대폰을 들고 있는 일러스트,
    굵은 제목 'SOL트래블 체크카드로 응모하기', 부제 '연말선물 2,026개 추첨해요', 우측 하단 밑줄
    '다시 보지 않기'. 뒤는 반투명 검정으로 홈 화면이 어둡게 깔린다.
    .sol-shell 로 포털한다(SolOverlay 와 같은 이유 — SolHome 의 .sol-screen fade-in transform 이
    position:fixed/absolute 를 가둬서, 화면 뷰포트가 아니라 '스크롤 가능한 콘텐츠 전체 높이'만큼 커져
    맨 아래로 떠내려가 버린다. .sol-shell 에 직접 포털하면 이 문제를 피한다) */
function HomeEventSheet({ onClose }: { onClose: () => void }) {
  const shell = useContext(SolShellContext)
  if (!shell) return null
  return createPortal(
    <div className="sol-home__sheet-backdrop" role="presentation" onClick={onClose}>
      <div className="sol-home__sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sol-home__sheet-head">
          <span className="sol-home__sheet-eyebrow">신한은행</span>
          <button type="button" className="sol-home__sheet-close" onClick={onClose} aria-label="닫기">
            <CloseIcon />
          </button>
        </div>
        <EventBearMascot className="sol-home__sheet-mascot" />
        <h2 className="sol-home__sheet-title">SOL트래블 체크카드로 응모하기</h2>
        <p className="sol-home__sheet-sub">연말선물 2,026개 추첨해요</p>
        <button type="button" className="sol-home__sheet-skip" onClick={onClose}>
          다시 보지 않기
        </button>
      </div>
    </div>,
    shell,
  )
}

/** 이벤트 시트용 곰 마스코트 — 정장(네이비 재킷+파랑 보타이)을 입고 휴대폰을 들어보이는 자세.
    SolMessageCard 의 BearMascot 과 같은 원칙(원·타원 조합 단순화, 실제 캐릭터를 그대로 베끼지 않는다)으로
    이 화면 전용으로 새로 그린다 */
function EventBearMascot({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      {/* 다리 */}
      <ellipse cx="48" cy="113" rx="10" ry="6" fill="#fff" />
      <ellipse cx="74" cy="114" rx="10" ry="6" fill="#fff" />
      {/* 재킷(몸통) */}
      <path d="M38 70 Q60 60 84 71 L90 112 Q62 122 32 112 Z" fill="#141a2e" />
      <path d="M53 71 L60 82 L67 71 L63 100 L60 112 L57 100 Z" fill="#1f6bff" />
      {/* 왼팔(내린 자세) */}
      <ellipse cx="33" cy="90" rx="9" ry="16" fill="#141a2e" transform="rotate(10 33 90)" />
      {/* 오른팔(휴대폰 든 자세) */}
      <ellipse cx="85" cy="72" rx="10" ry="17" fill="#141a2e" transform="rotate(-36 85 72)" />
      <rect x="86" y="46" width="18" height="30" rx="4" fill="#1b2334" stroke="#3a4668" strokeWidth="1.4" transform="rotate(-18 95 61)" />
      <circle cx="93" cy="58" r="3.4" fill="#f6c42e" transform="rotate(-18 95 61)" />
      {/* 귀 */}
      <circle cx="35" cy="21" r="11" fill="#fff" />
      <circle cx="73" cy="22" r="12" fill="#fff" />
      <circle cx="35" cy="21" r="3" fill="#cfe3ff" />
      <circle cx="73" cy="22" r="3.2" fill="#cfe3ff" />
      {/* 머리 */}
      <circle cx="54" cy="46" r="30" fill="#fff" />
      {/* 눈(한쪽 곡선, 한쪽 점) + 코 */}
      <path d="M42 44 q4 4 8 0" stroke="#263349" strokeWidth="2.3" strokeLinecap="round" fill="none" />
      <ellipse cx="66" cy="44.5" rx="1.9" ry="2.5" fill="#263349" />
      <ellipse cx="54" cy="52" rx="3.4" ry="2.4" fill="#263349" />
      <ellipse cx="40" cy="52" rx="6" ry="4" fill="#cfe3ff" opacity="0.7" />
    </svg>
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
      <button type="button" className="sol-home__btn-fill" disabled>
        {cta}
      </button>
    </div>
  )
}

function IconButton({ children, onClick, label, decorative }: { children: ReactNode; onClick?: () => void; label?: string; decorative?: boolean }) {
  if (onClick) {
    return (
      <button
        type="button"
        className="sol-home__header-icon"
        aria-label={label}
        onClick={onClick}
        style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer', color: 'inherit', font: 'inherit' }}
      >
        {children}
      </button>
    )
  }
  return (
    <span className="sol-home__header-icon" aria-hidden={decorative}>
      {children}
    </span>
  )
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

/** 반짝임 — 원본 확대(round 2): 변이 안쪽으로 오목하게 휜 4갈래 별, 가는 선 */
function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.4 Q12.9 11.1 21.6 12 Q12.9 12.9 12 21.6 Q11.1 12.9 2.4 12 Q11.1 11.1 12 2.4 Z" />
    </svg>
  )
}

/** 'M' 멤버십 배지 — 둥근 모서리 육각형(금 그라데이션), t8 프레임 실측: 기존보다 훨씬 밝고 쨍한 금색
    (스캔 rgb 약 230~250,180~216,60~105), 글자는 어두운 색이 아니라 흰색 */
function MBadge() {
  return (
    <svg className="sol-home__badge" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="solMBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fbe59a" />
          <stop offset="100%" stopColor="#e6ab3c" />
        </linearGradient>
      </defs>
      <path
        d="M 9.40 0.50 L 14.60 0.50 Q 18.00 0.50 19.47 3.57 L 22.03 8.93 Q 23.50 12.00 22.03 15.07 L 19.47 20.43 Q 18.00 23.50 14.60 23.50 L 9.40 23.50 Q 6.00 23.50 4.53 20.43 L 1.97 15.07 Q 0.50 12.00 1.97 8.93 L 4.53 3.57 Q 6.00 0.50 9.40 0.50 Z"
        fill="url(#solMBadgeGrad)"
      />
      <text x="12" y="15.8" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
        M
      </text>
    </svg>
  )
}

/** 지갑 — 원본 확대(round 2): 기존(납작하고 넓은 모양)보다 키가 큰 거의 정사각 몸통, 위쪽에 덮개 접힘선
    (왼쪽 위 둥근 모서리에서 오른쪽으로 가다 꺾여 올라가는 선), 오른쪽 변 가운데에 안쪽으로 파인 U 자 걸쇠 */
function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.6 7.4 V5.6 Q3.6 3.6 5.6 3.6 H16 Q17.6 3.6 17.6 5.2 V7.4" />
      <path d="M3.6 7.4 H20.4 V10.6 M20.4 15.6 V20.4 H5.6 Q3.6 20.4 3.6 18.4 V7.4" />
      <path d="M20.4 10.6 H16.6 Q14.6 10.6 14.6 12.6 V13.6 Q14.6 15.6 16.6 15.6 H20.4" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 17.4 V10.8 a6 6 0 0 1 12 0 V17.4" />
      <path d="M4.2 17.4 H19.8" />
      <path d="M9.8 19.6 a2.2 2.2 0 0 0 4.4 0" />
    </svg>
  )
}

/** 검색 메뉴 — 원본 확대(round 2): 맨 위 긴 가로선 하나(폭 전체), 그 아래 왼쪽 짧은 선 두 줄, 오른쪽 아래
    큰 돋보기 */
function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.8 4.4 H21.2" />
      <path d="M2.8 11.2 H7" />
      <path d="M2.8 18.4 H7" />
      <circle cx="14.4" cy="12.8" r="5.4" />
      <path d="M18.4 16.8 L21.2 19.6" />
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

/** 새로고침 — 원본 확대(t15): 시계방향 ↻, 원 위쪽 오른편이 끊겨 있고 그 끝에 화살촉(오른쪽 위) */
function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19.2 8.2 A8 8 0 1 0 20 12" />
      <path d="M19.6 3.6 V8.6 H14.6" />
    </svg>
  )
}

/** 계좌 로고 — 원본 t10.5 확대(30px 원): 바깥쪽이 조금 더 짙은 파랑 테두리 링 + 굵은 흰 S 획, S 의 위 끝은 오른쪽
    위로 뻗은 날개(화살촉) 모양, 아래 끝은 톱니처럼 갈라진 날개 모양으로 퍼진다. 실제 심볼을 그대로 베끼지 않고
    '양 끝이 날개로 퍼지는 굵은 S' 라는 실루엣만 단순 도형으로 다시 그린 오리지널 */
function AccountLogo() {
  return (
    <svg className="sol-home__account-logo" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#0026a4" />
      <circle cx="16" cy="16" r="15.3" fill="#0144fd" />
      <g transform="translate(16 16) scale(1.38) translate(-16.4 -15.6)">
      {/* 굵은 S 몸통 — 위쪽 가는 시작 → 가운데 굵게 → 아래 끝 */}
      <path
        d="M14.6 6.6 C10.4 8.2 10 12.4 13.6 14.6 L17.6 17.2 C19.6 18.6 19.4 21.4 17 23.2 L15.4 24.4 C19.8 24.2 23 21.4 22.4 18 C22 15.8 20.4 14.8 18.4 13.6 L15.6 11.9 C13.6 10.6 13.4 8.4 14.6 6.6 Z"
        fill="#fff"
      />
      {/* 위 끝 날개 — 오른쪽 위로 뾰족 */}
      <path d="M17.2 11.6 L17.6 7.2 L19.4 8.6 L21.6 6.6 L21.8 9.4 L23.8 10.2 L21.2 11.6 L20.2 13.4 Z" fill="#fff" />
      {/* 아래 끝 날개 — 톱니로 갈라짐 */}
      <path d="M15.8 24.6 L11.6 24 L9.4 20.6 L11.4 21.4 L11.8 19.6 L13 21.6 L14.4 20.8 L14.6 22.6 Z" fill="#fff" />
      </g>
    </svg>
  )
}

/** 체크카드 아이콘 — 원본 확대: 좁고 긴 세로 카드(23x37.4), 모서리 반경 작음, 위→아래 보라 그라데이션,
    위쪽 가운데에 작은 은색 칩 */
function CheckCardIcon() {
  return (
    <svg className="sol-home__check-card-icon" viewBox="0 0 23 37.5" aria-hidden="true">
      <defs>
        <linearGradient id="solCheckCardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8a64b8" />
          <stop offset="100%" stopColor="#5d3c8c" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="22" height="36.5" rx="3" fill="url(#solCheckCardGrad)" />
      <rect x="12" y="5" width="5" height="6.5" rx="1" fill="#d9d4e6" opacity="0.9" />
    </svg>
  )
}

/** 땡겨요 산타 케이크 — 원본 확대(t15, 약 32x34): 1단 딸기 생크림 케이크(크림색 시트 옆면 + 흰 크림 윗면,
    가운데를 두르는 빨간 리본 띠와 앞쪽 나비 리본), 윗면에 빨간 딸기 3개, 왼쪽 위에 산타(빨간 모자·흰 폼폼·
    흰 수염), 오른쪽 위에 노란 별을 단 초록 트리. 단순 도형으로 다시 그린 오리지널 일러스트 */
function SantaCakeIcon() {
  return (
    <svg className="sol-home__santa-icon" viewBox="0 0 40 40" aria-hidden="true">
      {/* 케이크 시트(옆면) */}
      <path d="M4.5 22 H35.5 V34.5 Q35.5 37.5 32 37.5 H8 Q4.5 37.5 4.5 34.5 Z" fill="#f7deb0" />
      <path d="M4.5 33 H35.5" stroke="#e9c48a" strokeWidth="0.9" />
      {/* 리본 띠 + 나비 리본 */}
      <rect x="4.5" y="27.2" width="31" height="3.6" fill="#e3263a" />
      <path d="M20 29 L13.6 25.4 L13.4 32.8 Z M20 29 L26.4 25.4 L26.6 32.8 Z" fill="#ef3346" stroke="#b5162a" strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M19.2 29.6 L16.4 36.4 L18.4 35.6 L19.6 37 Z M20.8 29.6 L23.6 36.4 L21.6 35.6 L20.4 37 Z" fill="#e3263a" />
      <circle cx="20" cy="29" r="1.7" fill="#c81c30" />
      {/* 생크림 윗면 + 흘러내린 크림 */}
      <ellipse cx="20" cy="21.6" rx="15.8" ry="4.6" fill="#ffffff" />
      <path d="M4.4 22 Q4.6 25.4 7 25 Q8.6 24.6 9.6 25.6 Q11.4 26.6 12.6 25.2 Q14.6 24 16.4 25.4 Q18.4 26.6 20.2 25.2 Q22.2 24 24 25.4 Q26 26.6 27.8 25.2 Q29.6 24 31.4 25.4 Q33.4 26.4 35.6 22 Z" fill="#ffffff" />
      {/* 트리 */}
      <path d="M29.6 4.2 L34.6 13 H24.6 Z" fill="#2f9e52" />
      <path d="M29.6 8 L35.6 18.6 H23.6 Z" fill="#2a8d48" />
      <circle cx="27.6" cy="15.4" r="0.9" fill="#f6c42e" />
      <circle cx="31.4" cy="12.6" r="0.9" fill="#e3263a" />
      <path d="M29.6 1.2 L30.4 3 L32.3 3.1 L30.8 4.3 L31.3 6.1 L29.6 5.1 L27.9 6.1 L28.4 4.3 L26.9 3.1 L28.8 3 Z" fill="#f6c42e" />
      {/* 산타 */}
      <path d="M8.6 20.6 Q9 14.4 14.6 14.2 Q20.2 14.4 20.6 20.6 Z" fill="#e3263a" />
      <circle cx="14.6" cy="11.2" r="4.2" fill="#f8d4bd" />
      <path d="M10 11 Q10.4 4.6 16 5.2 Q19.4 5.8 19.8 9.6 Z" fill="#e3263a" />
      <path d="M9.6 10.6 Q14.6 8.8 19.8 10.2 L19.6 11.6 Q14.6 10.4 9.8 12 Z" fill="#ffffff" />
      <circle cx="19.6" cy="5.4" r="1.7" fill="#ffffff" />
      <path d="M10.8 12.6 Q11 18.4 14.6 18.6 Q18.2 18.4 18.4 12.6 Q16.6 14.6 14.6 14.4 Q12.6 14.6 10.8 12.6 Z" fill="#ffffff" />
      <circle cx="13.2" cy="11.8" r="0.6" fill="#3a2a2a" />
      <circle cx="16" cy="11.8" r="0.6" fill="#3a2a2a" />
      {/* 딸기 3개 */}
      <g fill="#e3263a" stroke="#a8121f" strokeWidth="0.5">
        <path d="M9.6 18.4 Q12.6 17.6 13.4 20.4 Q12.8 23.4 10.4 23.6 Q8 22.4 9.6 18.4 Z" />
        <path d="M18 19 Q21.4 18 22.4 21 Q21.8 24.2 19.2 24.4 Q16.6 23.2 18 19 Z" />
        <path d="M27.4 18.2 Q30.6 17.4 31.4 20.2 Q30.8 23.2 28.4 23.4 Q26 22.2 27.4 18.2 Z" />
      </g>
      <g fill="#fff">
        <circle cx="11" cy="20.4" r="0.45" />
        <circle cx="19.6" cy="21" r="0.45" />
        <circle cx="29" cy="20.2" r="0.45" />
      </g>
    </svg>
  )
}

/** 12월소비 '오늘 쓴 돈' — 원본 확대(t15): 흰/옅은 회색 달력 몸통 + 얇은 파란 윗띠 + 작은 파란 고리 두 개,
    오른쪽 아래 짙은 회색 원 배지에 '₩' */
function CalendarIcon() {
  return (
    <svg className="sol-home__calendar-icon" viewBox="0 0 36 36" aria-hidden="true">
      <rect x="2" y="5" width="28" height="25" rx="3.5" fill="#eceef4" />
      <path d="M2 8.5 Q2 5 5.5 5 H26.5 Q30 5 30 8.5 V10.5 H2 Z" fill="#3b78f5" />
      <rect x="8.4" y="2.4" width="2.6" height="5.6" rx="1.3" fill="#3b78f5" />
      <rect x="21" y="2.4" width="2.6" height="5.6" rx="1.3" fill="#3b78f5" />
      <circle cx="26.5" cy="27.5" r="6.8" fill="#3d4250" stroke="#15192a" strokeWidth="1" />
      <text x="26.5" y="30.6" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
        ₩
      </text>
    </svg>
  )
}

/** 12월소비 거래내역(교통카드) — 원본 확대(t15): 좁은 세로 카드 두 장 겹침 — 뒤(왼쪽 위)는 옅은 파랑,
    앞(오른쪽 아래)은 짙은 올리브-갈색에 주황 로고 마크 */
function TripCardIcon() {
  return (
    <svg className="sol-home__trip-card-icon" viewBox="0 0 18 30" aria-hidden="true">
      <rect x="0" y="0" width="13.5" height="25" rx="2" fill="#80a6f0" />
      <rect x="4" y="4" width="14" height="26" rx="2" fill="#4d4636" />
      <path d="M8.2 13.4 L11.2 16.4 M11.2 13.4 L8.2 16.4 M9.7 12.8 V17" stroke="#f0962e" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12.4 14.2 Q15 14 14.8 15.8 Q14.4 17.4 12.4 16.8 Z" fill="none" stroke="#f0962e" strokeWidth="1.1" />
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

/** 대출배너 일러스트 — 원본 확대(t17, 약 108x85, x237~345): 뒤쪽 왼편에 회색 조끼 정장을 입고 둥근 안경을 쓴
    키 큰 보라색 캐릭터(한 손을 위로 든 자세, 정수리에 짙은 보라 모자), 앞쪽 오른편에 그와 겹쳐 선 흰곰 탐정
    (갈색 체크 사냥모자, 갈색 코트, 돋보기를 든 손). 실제 마스코트를 베끼지 않은 단순 도형 오리지널 */
function LoanCharacters() {
  return (
    <svg className="sol-home__loan-chars" viewBox="0 0 108 86" aria-hidden="true">
      <defs>
        <linearGradient id="solLoanPurple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9c8f6" />
          <stop offset="100%" stopColor="#9a7fd6" />
        </linearGradient>
      </defs>
      {/* 보라 캐릭터 — 몸통 */}
      <path d="M14 30 Q14 6 38 6 Q60 6 60 32 V72 Q60 84 46 84 H28 Q14 84 14 72 Z" fill="url(#solLoanPurple)" />
      {/* 정수리 모자 */}
      <path d="M26 9 Q38 -2 52 8 Q44 5 38 6 Q31 6 26 9 Z" fill="#5a4a9a" />
      <ellipse cx="42" cy="5.5" rx="7" ry="3.6" fill="#4b3d8a" />
      {/* 정장 조끼 + 셔츠 + 넥타이 */}
      <path d="M16 46 Q38 40 59 46 V74 Q59 84 46 84 H28 Q16 84 16 74 Z" fill="#8f929c" />
      <path d="M31 44 L38 60 L45 44 Z" fill="#f4f4f6" />
      <path d="M37 47 L39 47 L40 58 L38 61 L36 58 Z" fill="#3b3f52" />
      <circle cx="30" cy="66" r="1.2" fill="#5d606a" />
      <circle cx="30" cy="74" r="1.2" fill="#5d606a" />
      {/* 안경 */}
      <circle cx="28" cy="27" r="6.2" fill="#e9e1fb" stroke="#3a3f6b" strokeWidth="1.8" />
      <circle cx="43" cy="27" r="6.2" fill="#e9e1fb" stroke="#3a3f6b" strokeWidth="1.8" />
      <path d="M34.2 27 H36.8" stroke="#3a3f6b" strokeWidth="1.8" />
      <circle cx="29" cy="28" r="1.6" fill="#2a2f55" />
      <circle cx="42" cy="28" r="1.6" fill="#2a2f55" />
      {/* 위로 든 팔 + 손 */}
      <path d="M16 40 Q8 30 8 16 L14 15 Q15 28 20 36 Z" fill="#b9a3ec" />
      <circle cx="10.6" cy="13" r="4.6" fill="#c7b4f2" />

      {/* 흰곰 탐정 — 코트 몸통 */}
      <path d="M56 58 Q76 52 96 58 L100 80 Q78 88 54 80 Z" fill="#9a6a44" />
      <path d="M70 56 L76 70 L82 56 Z" fill="#f2efe9" />
      <path d="M56 62 L64 70 L58 78 Z M96 62 L88 70 L94 78 Z" fill="#7d5434" />
      {/* 다리 */}
      <rect x="64" y="78" width="7" height="8" rx="3" fill="#f3f4f8" />
      <rect x="81" y="78" width="7" height="8" rx="3" fill="#f3f4f8" />
      {/* 머리 + 귀 */}
      <circle cx="64" cy="24" r="5.2" fill="#f3f4f8" />
      <circle cx="94" cy="24" r="5.2" fill="#f3f4f8" />
      <ellipse cx="78" cy="38" rx="22" ry="20" fill="#f6f7fa" />
      {/* 사냥모자(앞뒤 챙 + 체크 무늬 + 꼭지) */}
      <path d="M58 26 Q78 6 98 26 L96 30 Q78 20 60 30 Z" fill="#a8703f" />
      <path d="M62 22 Q78 10 94 22" fill="none" stroke="#7d5130" strokeWidth="1" />
      <path d="M70 13 V26 M78 10 V24 M86 13 V26" stroke="#7d5130" strokeWidth="0.9" />
      <path d="M54 30 L61 27 L60 32 Z M102 30 L95 27 L96 32 Z" fill="#8c5c34" />
      <circle cx="78" cy="9.4" r="2.2" fill="#8c5c34" />
      {/* 얼굴 */}
      <path d="M69 39 q3 -2.4 6 0" stroke="#2a2f55" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <circle cx="86" cy="39" r="1.8" fill="#2a2f55" />
      <ellipse cx="78" cy="45" rx="2.8" ry="2" fill="#2a2f55" />
      {/* 돋보기 든 손 */}
      <circle cx="97" cy="56" r="7.4" fill="#dfe8f5" fillOpacity="0.55" stroke="#c99b62" strokeWidth="2.2" />
      <path d="M92 61.6 L86 68" stroke="#7d5130" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="86" cy="68" r="3.6" fill="#f3f4f8" />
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

/** 추천서비스 아이콘 — 급여클럽+ (열린 흰 편지봉투 + 봉투 위로 튀어나온 초록 W 태그. t20 확대 실측:
    기존의 '닫힌 회색 봉투 + 아래쪽 W'가 아니라, 흰 봉투의 열린 뚜껑 사이로 초록 태그가 위쪽에 삐져나와
    있다) */
/** 급여클럽+ — 실측(t20 확대): 덮개가 흰색이 아니라 짙은 회색 삼각 플랩이고, 그 뒤로 초록 카드가
    봉투 틈 사이로 삐져나온 모양(이전 버전은 흰 덮개 위에 별개의 초록 배지가 얹힌 모양이라 달랐다).
    z-order: 짙은 플랩(뒤) → 초록 카드(중간, 플랩과 겹침) → 흰 봉투 몸통(앞, 카드 아랫부분을 가림). */
function EnvelopeIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M4 12.5 L14 3.5 L24 12.5 Z" fill="#474c5a" />
      <rect x="10" y="4.5" width="8" height="11.5" rx="1.4" fill="#2fa84f" />
      <text x="14" y="11.6" textAnchor="middle" fontSize="6" fontWeight="700" fill="#17331d">
        W
      </text>
      <rect x="3" y="12.5" width="22" height="12.5" rx="2.6" fill="#fff" />
      <path d="M3.6 13 L14 20.4 L24.4 13" fill="none" stroke="#c7cad3" strokeWidth="1.5" strokeLinejoin="round" />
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

/** 컵 반환 — 보라 뚜껑 + 라벤더 슬리브가 컵 높이의 대부분을 채우는 키 큰 재사용컵(t20 확대 실측: 기존의
    얇은 띠 하나가 아니라 중간~하단 대부분을 라벤더가 덮는다) */
/** 컵 반환 — 재사용 테이크아웃 컵. 실측(t20 확대): 몸통보다 넓게 튀어나온 뚜껑(플랜지) +
    위 흰 슬리브 / 가운데 보라 띠 / 아래 흰색 순서(이전 버전은 뚜껑이 몸통과 거의 같은 폭이라 유리잔처럼
    보였고, 보라 띠가 맨 위라 순서도 반대였다). */
function CupIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      {/* 뚜껑 — 몸통(위쪽 끝 폭 14)보다 넓은 18폭 플랜지, 아래쪽 어두운 경계선으로 몸통과 분리 */}
      <rect x="5" y="3.4" width="18" height="3.2" rx="1.4" fill="#f2f1fb" />
      <rect x="5" y="6.3" width="18" height="1" fill="#4a4a57" />
      {/* 몸통 — 위 14폭 → 아래 8폭으로 테이퍼, 흰 슬리브 / 보라 띠 / 흰 바닥 순서 */}
      <path d="M7 7.8 H21 L20 13.4 H8 Z" fill="#fff" />
      <path d="M8 13.4 H20 L19 19 H9 Z" fill="#8f86ee" />
      <path d="M9 19 H19 L18.3 24.6 a1.8 1.8 0 0 1 -1.8 1.6 h-4.6 a1.8 1.8 0 0 1 -1.8 -1.6 Z" fill="#fff" />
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

/** 압정(push-pin) — 원본 확대(t22): 머리가 오른쪽 위로 45° 기운 전형적인 압정 아이콘. 납작한 머리(캡) →
    좁은 몸통 → 넓은 가로대 → 왼쪽 아래로 뻗은 바늘. 핀 안 된 항목은 밝은 회백색 윤곽선, 핀 된 항목은 파랑
    채움(바늘 포함). 보이는 크기 약 15px */
function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg className={filled ? 'sol-home__pin sol-home__pin--filled' : 'sol-home__pin'} viewBox="0 0 24 24" aria-hidden="true">
      <g transform="rotate(45 12 12)" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path d="M8.6 3.2 H15.4 L14.4 9.6 L18 13.6 H6 L9.6 9.6 Z" fill={filled ? 'currentColor' : 'none'} strokeWidth={filled ? 1 : 1.7} />
        <path d="M12 13.6 V21.4" fill="none" strokeWidth={filled ? 1.9 : 1.7} />
      </g>
    </svg>
  )
}
