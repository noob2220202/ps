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
import { artSrc, solArt, type SolArtKey } from './SolArt.ts'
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

/** 이벤트 시트 곰 — 영상에서 잘라낸 그림(home.event-bear, #74–#84 시트 정지 중앙값). 슬롯 116x116 그대로 */
function EventBearMascot({ className }: { className?: string }) {
  return <HomeArt k="home.event-bear" className={className} slot={[116, 116]} at={[-1.5, -1.5]} />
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

/* ───────────────────────── 영상에서 잘라낸 그림 (spec/home.assets.json → public/sol/home, SolArt.ts) ─────────────────────────
   예전 손그림 SVG 15개(M 배지·계좌 로고·체크카드·산타 케이크·달력·교통카드·대출 캐릭터·하트·약병·P 배지·추천 아이콘 4개·이벤트 시트 곰)를
   영상 정지 구간 중앙값에서 자른 그림으로 바꿨다(EDSR x4 + 역투영 hq 판). 자리는 그대로: 슬롯(예전 SVG 상자, slot = 폭·높이)이
   레이아웃을 차지하고, 그림은 슬롯보다 조금 크게(실물이 슬롯 밖으로 1~3px 나오는 것까지 + 여백) 잘라 at = 슬롯 왼쪽 위 기준 위치로
   겹친다(transform 은 정수로 반올림되지 않는다 — spec/README 5절). 바탕(카드색)까지 구워진 불투명 그림이라 같은 자리에서만 맞는다.
   꺾쇠·X·+·새로고침·핀·헤더 선 아이콘은 단색 벡터가 더 선명해서 손그림 그대로 둔다. */
function HomeArt({ k, slot, at, className }: { k: SolArtKey; slot: [number, number]; at: [number, number]; className?: string }) {
  const { w, h } = solArt(k).css
  return (
    <span className={className} aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: slot[0], height: slot[1] }}>
      <img
        src={artSrc(k)}
        alt=""
        draggable={false}
        style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, maxWidth: 'none', transform: `translate(${at[0]}px, ${at[1]}px)` }}
      />
    </span>
  )
}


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

function MBadge() {
  return <HomeArt k="home.m-badge" className="sol-home__badge" slot={[21, 21]} at={[-2.375, -1.438]} />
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

function AccountLogo() {
  return <HomeArt k="home.account-logo" className="sol-home__account-logo" slot={[30, 30]} at={[-2.438, -1.438]} />
}

function CheckCardIcon() {
  return <HomeArt k="home.check-card" className="sol-home__check-card-icon" slot={[23, 37.5]} at={[-1.5, -1.906]} />
}

function SantaCakeIcon() {
  return <HomeArt k="home.santa-cake" className="sol-home__santa-icon" slot={[36, 36]} at={[-1.5, -2.613]} />
}

function CalendarIcon() {
  return <HomeArt k="home.calendar" className="sol-home__calendar-icon" slot={[34, 34]} at={[-1.5, -1.5]} />
}

function TripCardIcon() {
  return <HomeArt k="home.trip-card" className="sol-home__trip-card-icon" slot={[18, 30]} at={[-2, -1.5]} />
}

function HeartPulseIcon() {
  return <HomeArt k="home.heart" className="sol-home__heart-icon" slot={[30, 30]} at={[-1.5, -1.5]} />
}

function PillIcon() {
  return <HomeArt k="home.pill" className="sol-home__pill-icon" slot={[28, 28]} at={[-1.5, -1.606]} />
}

function LoanCharacters() {
  return <HomeArt k="home.loan-chars" className="sol-home__loan-chars" slot={[114, 91]} at={[-1.5, -1.325]} />
}

function PointBadge() {
  return <HomeArt k="home.point-badge" slot={[34, 34]} at={[-2.688, -2.3]} />
}

function EnvelopeIcon() {
  return <HomeArt k="home.rec-salary" slot={[28, 28]} at={[-1.5, -1.5]} />
}

function BaseballIcon() {
  return <HomeArt k="home.rec-baseball" slot={[28, 28]} at={[-2.625, -1.4]} />
}

function CupIcon() {
  return <HomeArt k="home.rec-cup" slot={[28, 28]} at={[-1.5, -1.712]} />
}

function BulbIcon() {
  return <HomeArt k="home.rec-tip" slot={[28, 28]} at={[-1.5, -1.472]} />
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
