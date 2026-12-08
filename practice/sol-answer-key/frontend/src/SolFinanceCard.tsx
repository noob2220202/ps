// SolFinanceCard — 금융 탭 > 카드 하위 탭 루트 (t_46/t_48/t_52.png + 46~57초 구간 프레임 기준 픽셀 충실 재현).
//   이 화면 전용 머리("금융" + ✦반짝임·⌕검색 아이콘, SolHeader·금융-하위 계좌상세 머리와 다른 4번째 스타일) +
//   SolFinanceSubTabs(공용, 수정 금지)를 sticky 래퍼로 감싼 서브탭 + 세로 스크롤 본문(카드 7개 + 푸터).
//   머리는 영상에서 스크롤하면 같이 스크롤되어 사라지고, 서브탭 줄만 상단에 고정된 채 남는다(t_48 → t_52/53/54/56
//   프레임 비교로 확인) — SolHome 의 자체 sticky 머리와 같은 패턴을, 공용 서브탭을 감싸는 래퍼에 적용한다.
//   카드 배경은 #0f1727(실측 --sol-home-card 와 동일 값이지만 그 변수는 .sol-home 스코프 전용이라 여기선
//   안 먹는다 — 지역 변수 --sol-finance-card-panel 로 새로 둠, 자세한 경위는 SolFinanceCard.css 머리 주석)
//   /--sol-divider 그대로 재사용.
//   실제 상호작용이 영상으로 확인된 건 서브탭 전환(공용 컴포넌트 담당)뿐 — 그 외 모든 버튼·토글·아이콘·링크는
//   장식용(onClick 없음, SolHome/SolHeader 의 "조용히 무시" 관례와 동일, 대상 화면 전부 이번 배치 범위 밖).
import type { ReactNode } from 'react'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'
import './SolFinanceCard.css'

/** '12월 결제금액' — 실제 영상은 특정 개인의 이번달 카드 청구 합계 금액이라 privacy banlist
    (added_by_finance_batch_10 · amount_fin_card_tab_payment) 권고대로 더미값으로 치환 (SolHome.tsx 의
    HOME_CONSUMPTION_AMOUNT 와 같은 원칙 — 실제 숫자는 여기도, 주석에도 남기지 않는다) */
const CARD_PAYMENT_AMOUNT = '6,420원'

export default function SolFinanceCard() {
  return (
    <div className="sol-screen sol-finance-card">
      <header className="sol-finance-card__header">
        <h1 className="sol-finance-card__title">금융</h1>
        <div className="sol-finance-card__header-icons" aria-hidden="true">
          <span className="sol-finance-card__icon">
            <SparkleIcon />
          </span>
          <span className="sol-finance-card__icon">
            <SearchMenuIcon />
          </span>
        </div>
      </header>

      <div className="sol-finance-card__subtabs-sticky">
        <SolFinanceSubTabs active="card" />
      </div>

      <div className="sol-finance-card__body">
        {/* ───────────────────────── 금액 표시 토글 (장식용, 늘 켜짐) ───────────────────────── */}
        <div className="sol-finance-card__amount-row">
          <span className="sol-finance-card__amount-label">금액</span>
          <AmountToggle />
        </div>

        {/* ───────────────────────── 12월 결제금액 + 체크 소액신용서비스/대표계좌 ───────────────────────── */}
        <section className="sol-finance-card__card">
          <span className="sol-finance-card__label">12월 결제금액</span>
          <div className="sol-finance-card__amount-line">
            <span className="sol-finance-card__amount-big">{CARD_PAYMENT_AMOUNT}</span>
            <Chevron />
          </div>
          <div className="sol-finance-card__divider" />
          <IconLinkRow icon={<BottleIcon />} label="체크 소액신용서비스" />
          <IconLinkRow icon={<CheckTileIcon />} label="체크카드 대표계좌" />
        </section>

        {/* ───────────────────────── 내 카드 ───────────────────────── */}
        <section className="sol-finance-card__card">
          <div className="sol-finance-card__card-head">
            <h2 className="sol-finance-card__card-title">내 카드</h2>
            <span className="sol-finance-card__see-all">
              카드 관리 <Chevron />
            </span>
          </div>
          <MyCardRow icon={<FantasticCardIcon />} name="국민내일배움 FANtastic S" sub="체크신한은행" dateRange="26.12.01 ~ 26.12.08" amount="0원" />
          <div className="sol-finance-card__divider" />
          <MyCardRow icon={<TravelCardIcon />} name="SOL트래블(체크)(즉발용)" dateRange="26.12.01 ~ 26.12.08" amount="0원" />
        </section>

        {/* ───────────────────────── 포인트자동투자 프로모 (카드 배경 없음) ───────────────────────── */}
        <div className="sol-finance-card__promo">
          <div className="sol-finance-card__promo-text">
            <span className="sol-finance-card__promo-line">포인트가 스스로 일하게</span>
            <span className="sol-finance-card__promo-line">만드세요</span>
            <span className="sol-finance-card__promo-cta">
              포인트자동투자 <Chevron />
            </span>
          </div>
          <CoinMascotIcon />
        </div>

        {/* ───────────────────────── 빈 상태 카드 3개 ───────────────────────── */}
        <EmptyStateCard title="최근이용내역" message="아직 결제내역이 없어요" linkLabel="카드 혜택 확인하기" />
        <EmptyStateCard title="나의 서비스 이용현황" message="깜빡하기 쉬운 정기결제 자동납부하세요" linkLabel="정기결제 알아보기" />
        <EmptyStateCard title="나의 금융 이용현황" message="대출을 이용한 내역이 없어요" linkLabel="금융서비스 알아보기" />

        {/* ───────────────────────── 카드 추천서비스 ───────────────────────── */}
        <section className="sol-finance-card__card">
          <h2 className="sol-finance-card__card-title">카드 추천서비스</h2>
          <div className="sol-finance-card__grid">
            {GRID_ITEMS.map((item) => (
              <div className="sol-finance-card__grid-item" key={item.label}>
                <span className="sol-finance-card__grid-icon">{item.icon}</span>
                <span className="sol-finance-card__grid-label">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────────────────── 신한카드 제공 푸터 ───────────────────────── */}
        <footer className="sol-finance-card__footer">
          <div className="sol-finance-card__footer-brand">
            <SwanMarkIcon />
            <span>신한카드</span>
          </div>
          <span className="sol-finance-card__footer-caption">신한카드에서 제공하는 화면입니다.</span>
        </footer>
      </div>
    </div>
  )
}

/* ───────────────────────── 추천서비스 그리드 데이터 ───────────────────────── */

interface GridItem {
  label: string
  icon: ReactNode
}

const GRID_ITEMS: GridItem[] = [
  { label: '내 카드 관리', icon: <CardManageIcon /> },
  { label: '이용한도관리', icon: <LimitDialIcon /> },
  { label: '내 카드실적·혜택', icon: <CardBenefitIcon /> },
  { label: '카드 분실신고', icon: <CardLostIcon /> },
  { label: '교통카드 이용내역', icon: <BusCardIcon /> },
  { label: '받은 혜택', icon: <GiftIcon /> },
  { label: '카드 재발급', icon: <CardReissueIcon /> },
]

/* ───────────────────────── 작은 부품 ───────────────────────── */

function IconLinkRow({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <div className="sol-finance-card__icon-row">
      <span className="sol-finance-card__icon-tile">{icon}</span>
      <span className="sol-finance-card__icon-row-label">{label}</span>
      <Chevron />
    </div>
  )
}

/** 리뷰 반영: 카드명(+있으면 은행명)은 굵기 하나로 두 줄(이름 줄바꿈이 아니라 "있으면 sub 가 늘 제 줄"
    — 폰트가 실제로 로드되면(Pretendard 확인됨) 258px 폭에 "국민내일배움 FANtastic S 체크신한은행"이
    한 줄에 다 들어가 자연 줄바꿈에 기댈 수 없었다, 그래서 sub 를 항상 별도 줄로 명시 렌더), 날짜는 그
    밑에 같은 들여쓰기로, 금액은 그 행 전체 밑에 혼자 오른쪽 정렬 — t_48.png 실측과 일치시킨다. */
function MyCardRow({ icon, name, sub, dateRange, amount }: { icon: ReactNode; name: string; sub?: string; dateRange: string; amount: string }) {
  return (
    <div className="sol-finance-card__mycard">
      <div className="sol-finance-card__mycard-row">
        <span className="sol-finance-card__mycard-thumb">{icon}</span>
        <div className="sol-finance-card__mycard-info">
          <span className="sol-finance-card__mycard-name">{name}</span>
          {sub && <span className="sol-finance-card__mycard-name">{sub}</span>}
          <span className="sol-finance-card__mycard-date">{dateRange}</span>
        </div>
      </div>
      <span className="sol-finance-card__mycard-amount">{amount}</span>
    </div>
  )
}

function EmptyStateCard({ title, message, linkLabel }: { title: string; message: string; linkLabel: string }) {
  return (
    <section className="sol-finance-card__card sol-finance-card__empty">
      <div className="sol-finance-card__card-head">
        <h2 className="sol-finance-card__card-title">{title}</h2>
        <Chevron />
      </div>
      <DocEmptyIcon />
      <span className="sol-finance-card__empty-message">{message}</span>
      <span className="sol-finance-card__empty-link">
        {linkLabel} <Chevron />
      </span>
    </section>
  )
}

function Chevron() {
  return (
    <svg className="sol-finance-card__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 5 16 12 9 19" />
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

function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6 H13" />
      <path d="M4 11 H8" />
      <path d="M4 16 H7" />
      <circle cx="15" cy="13" r="4.5" />
      <path d="M18.4 16.4 L21 19" />
    </svg>
  )
}

/** 금액 표시 토글 — 파란 알약 + 흰 원 안 작은 파란 "W" (항상 켜진 모습으로만 영상에 등장, 장식용) */
function AmountToggle() {
  return (
    <span className="sol-finance-card__toggle" aria-hidden="true">
      <span className="sol-finance-card__toggle-thumb">W</span>
    </span>
  )
}

/** 체크 소액신용서비스 — 리뷰 반영: t_48.png 실측(x58-82,y515-544 영역, 큰 파란 타일 없이 파란 복주머니
    모양 자체가 약 20px 폭으로 작게 들어감, 위는 좁은 매듭·아래는 둥근 몸통, fill rgb(101,155,253)≈#659bfd
    = 기존 --sol-finance-card-icon-blue 재사용, 안에 흰 W). 타일 배경 없이 아이콘 자체를 작게 그린다. */
function BottleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9.6 3.4h4.8l-1.1 2.9c2.3.9 3.9 2.9 3.9 5.3v6.9a2.5 2.5 0 0 1-2.5 2.5h-5a2.5 2.5 0 0 1-2.5-2.5v-6.9c0-2.4 1.6-4.4 3.9-5.3z" fill="#659bfd" />
      <text x="12" y="17" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** 체크카드 대표계좌 — 리뷰 반영: 같은 영역 실측으로 확인한 '파란 체크박스/카드 모양' 작은 아이콘(큰 타일
    없음), fill 은 BottleIcon 과 같은 #659bfd. */
function CheckTileIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="3.6" fill="#659bfd" />
      <polyline points="7 12.3 10.4 15.6 17.2 8.3" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 국민내일배움 FANtastic S 체크카드 — 리뷰 반영: t_48.png 카드 썸네일을 직접 확대 실측(바탕 rgb(104,72,146)
    ≈#684892, 기존 #6b4a93 계열과 사실상 동일), 둥근모서리가 과한 '뭉툭한 사각 아이콘'처럼 안 보이게 반경을
    줄이고(28폭에 rx 6→4), 챕(EMV 칩) 패치를 좌상단에 작게 추가해 '카드'로 읽히게 한다. 실제 카드 그래픽을
    그대로 베끼지는 않는다(단순 도형 원칙, SolHome 등과 동일). */
function FantasticCardIcon() {
  return (
    <svg viewBox="0 0 30 42" aria-hidden="true">
      <defs>
        <linearGradient id="solFinCardPurpleGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#8a6bb5" />
          <stop offset="60%" stopColor="#6b4a93" />
          <stop offset="100%" stopColor="#573a7d" />
        </linearGradient>
      </defs>
      <rect x="0.8" y="0.8" width="28.4" height="40.4" rx="4" fill="url(#solFinCardPurpleGrad)" />
      <rect x="5.4" y="6.2" width="7.6" height="5.8" rx="1.2" fill="#e3ddc4" />
      <path d="M6.8 8.1h5M6.8 9.7h5" stroke="#b6ac8c" strokeWidth="0.5" />
    </svg>
  )
}

/** SOL트래블(체크)(즉발용) — 리뷰 반영: 기존 버전이 '밋밋한 하늘색+해+구름'이라 참고 카드(연하늘 바탕 +
    금색 대각선 + 알록달록 콜라주 패턴)와 형태·색 모두 안 맞는다는 지적 → 실제 카드 그래픽을 그대로 베끼지
    않으면서(단순 도형 원칙) 그 구성 요소(연하늘 그라데이션, 모서리 금색 대각선, 옅은 대각선 줄, 작은
    색점 몇 개, 해, 흰 구름)만 단순화해 '알록달록한 여행 카드' 느낌을 재현한다. FantasticCardIcon 과 같은
    카드 비율·모서리 반경을 공유. */
function TravelCardIcon() {
  return (
    <svg viewBox="0 0 30 42" aria-hidden="true">
      <defs>
        <linearGradient id="solFinCardTravelGrad" x1="10%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#c3e9ff" />
          <stop offset="100%" stopColor="#4fa8e0" />
        </linearGradient>
        <clipPath id="solFinCardTravelClip">
          <rect x="0.8" y="0.8" width="28.4" height="40.4" rx="4" />
        </clipPath>
      </defs>
      <rect x="0.8" y="0.8" width="28.4" height="40.4" rx="4" fill="url(#solFinCardTravelGrad)" />
      <g clipPath="url(#solFinCardTravelClip)">
        <path d="M-2 30 L14 44 L-2 44Z" fill="#ffcf4d" />
        <path d="M1 6 L27 36" stroke="#3a6bb0" strokeWidth="2.4" opacity="0.45" />
        <circle cx="21.5" cy="9" r="4" fill="#ffd861" />
        <circle cx="9" cy="18" r="2" fill="#ef5b63" />
        <circle cx="17" cy="25" r="1.6" fill="#6b4a93" />
        <ellipse cx="12" cy="31.5" rx="8" ry="2.8" fill="#fff" opacity="0.85" />
      </g>
    </svg>
  )
}

/** 포인트자동투자 마스코트 — 리뷰 반영: 기존 버전이 '눈+웃는입만 있는 동글 블롭'이라 참고 영상의 '돼지
    마스코트'로 안 읽힌다는 지적 → recon_card/t_53.png 를 직접 확대 실측(몸통색 rgb≈(225,178,216)=#e1b2d8,
    기존 #e3b6da 와 사실상 동일해 색은 그대로 두고, 귀·주둥이·팔·다리로 돼지 실루엣만 보강). 실제 3D
    캐릭터를 그대로 베끼지 않고 단순 평면 도형으로만 재현한다(파일 전체의 "단순 도형" 원칙 그대로). */
function CoinMascotIcon() {
  return (
    <svg className="sol-finance-card__mascot" viewBox="0 0 90 76" aria-hidden="true">
      {/* 귀 (몸통보다 먼저 그려서 둥근 몸통 위로 끝만 보이게) */}
      <path d="M46 30c3-12 11-15 10-6-0.6 5-5 9-10 9z" fill="#d9a2cd" />
      {/* 몸통 */}
      <ellipse cx="34" cy="48" rx="24" ry="22" fill="#e3b6da" />
      {/* 동전을 던지는 팔 */}
      <path d="M14 58q-8-7-3-20" fill="none" stroke="#e3b6da" strokeWidth="7" strokeLinecap="round" />
      {/* 다리 */}
      <rect x="27" y="66" width="9" height="8" rx="3.6" fill="#c99bc0" />
      {/* 눈 */}
      <circle cx="27" cy="41" r="2.3" fill="#3a2a45" />
      <circle cx="36" cy="39.5" r="2.3" fill="#3a2a45" />
      {/* 주둥이 + 콧구멍 */}
      <ellipse cx="43" cy="50" rx="8" ry="6" fill="#d9a2cd" />
      <circle cx="40.5" cy="50" r="1.2" fill="#6e4a63" />
      <circle cx="46" cy="50.5" r="1.2" fill="#6e4a63" />
      {/* 던져진 동전 2개(팔 쪽 + 위쪽) */}
      <ellipse cx="14" cy="34" rx="5" ry="4.2" fill="#f6c42e" transform="rotate(20 14 34)" />
      <ellipse cx="56" cy="22" rx="6.2" ry="5.2" fill="#f6c42e" transform="rotate(-18 56 22)" />
      <ellipse cx="68" cy="14" rx="5.4" ry="4.6" fill="#f6c42e" transform="rotate(-10 68 14)" />
      {/* 쌓인 동전 */}
      <ellipse cx="70" cy="58" rx="9" ry="3.8" fill="#dba526" />
      <ellipse cx="70" cy="53" rx="9" ry="3.8" fill="#f6c42e" />
      <ellipse cx="70" cy="48" rx="9" ry="3.8" fill="#ffd451" />
    </svg>
  )
}

/** 빈 상태 카드 공용 아이콘 — 접힌 모서리 메모지(연한 라벤더그레이), 세 카드가 그대로 재사용 */
function DocEmptyIcon() {
  return (
    <svg className="sol-finance-card__doc-icon" viewBox="0 0 40 46" aria-hidden="true">
      <path d="M2 2h26l10 10v32a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#dedee9" />
      <path d="M28 2v10h10Z" fill="#c7c9d4" />
    </svg>
  )
}

/* ───────────────────────── 카드 추천서비스 아이콘 (7개) ───────────────────────── */

function CardManageIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#659bfd" />
      <rect x="11" y="9" width="12" height="18" rx="2.4" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="17" cy="24.5" r="1.4" fill="#fff" />
      <circle cx="24.5" cy="24" r="4.2" fill="#1b2030" stroke="#fff" strokeWidth="1.3" />
      <path d="M24.5 22.2v1.8l1.2 1.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  )
}

function LimitDialIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="14" fill="none" stroke="#e4374a" strokeWidth="4" strokeDasharray="22 70" strokeLinecap="round" transform="rotate(-90 18 18)" />
      <circle cx="18" cy="18" r="14" fill="none" stroke="#2fa84f" strokeWidth="4" strokeDasharray="22 70" strokeDashoffset="-22" strokeLinecap="round" transform="rotate(-90 18 18)" />
      <circle cx="18" cy="18" r="14" fill="none" stroke="#4c8dff" strokeWidth="4" strokeDasharray="22 70" strokeDashoffset="-44" strokeLinecap="round" transform="rotate(-90 18 18)" />
      <circle cx="18" cy="18" r="14" fill="none" stroke="#f6c42e" strokeWidth="4" strokeDasharray="22 70" strokeDashoffset="-66" strokeLinecap="round" transform="rotate(-90 18 18)" />
      <circle cx="18" cy="18" r="5.4" fill="#454d5c" />
      <path d="M18 18 L23 13" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function CardBenefitIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#659bfd" />
      <path d="M3 27 Q13 19 21 25 L19 32 H5 Q3 32 3 29Z" fill="#e8935c" />
      <rect x="12" y="9" width="16" height="11" rx="2" fill="#fff" />
      <rect x="12" y="13" width="16" height="2.2" fill="#659bfd" />
    </svg>
  )
}

function CardLostIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#659bfd" />
      <rect x="11" y="9" width="14" height="18" rx="2.4" fill="none" stroke="#fff" strokeWidth="1.8" />
      <path d="M14 14h8M14 18h8M14 22h5" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="26.5" cy="9.5" r="5" fill="#ef4a5a" stroke="#0f1727" strokeWidth="1.4" />
      <path d="M26.5 7v2.8" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="26.5" cy="11.6" r="0.6" fill="#fff" />
    </svg>
  )
}

function BusCardIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#659bfd" />
      <text x="18" y="22" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
        BUS
      </text>
    </svg>
  )
}

function GiftIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#6a5cff" />
      <rect x="9" y="15" width="18" height="12" rx="1.6" fill="#fff" />
      <rect x="9" y="15" width="18" height="4" fill="#d8d3ff" />
      <rect x="16.5" y="15" width="3" height="12" fill="#6a5cff" />
      <path d="M18 15c-3-5-9-3-6 0zM18 15c3-5 9-3 6 0z" fill="#d8d3ff" />
    </svg>
  )
}

function CardReissueIcon() {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <rect x="3" y="3" width="30" height="30" rx="9" fill="#8b93a8" />
      <rect x="11" y="9" width="14" height="18" rx="2.4" fill="none" stroke="#fff" strokeWidth="1.8" />
      <path d="M14 19a4 4 0 0 1 6.8-2.8M22 19a4 4 0 0 1-6.8 2.8" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M20.6 15.6 20.8 17 22.2 16.9M15.4 22.4 15.2 21 13.8 21.1" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 푸터 'Ⓢ' 신한카드 마크 — 실제 로고를 베끼지 않은, 원 안 S자 곡선 단순 심볼(SolHome AccountLogo 와 같은 원칙) */
function SwanMarkIcon() {
  return (
    <svg className="sol-finance-card__footer-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 8c3-1.6 5 0.6 5 2.4 0 2.6-5 2.6-5 5.2 0 1.8 2 4 5 2.4" strokeLinecap="round" />
    </svg>
  )
}
