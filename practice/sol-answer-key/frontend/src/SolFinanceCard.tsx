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
  // 영상 확대(f_48 x265-345,y40-70): 맨 위 긴 가로선이 아이콘 전체 폭, 그 아래 왼쪽 짧은 선 2개 + 오른쪽 돋보기.
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 4.5 H20.5" />
      <path d="M3.5 11 H6.5" />
      <path d="M3.5 18.5 H7" />
      <circle cx="14" cy="12.5" r="5" />
      <path d="M17.8 16.3 L21 19.5" />
    </svg>
  )
}

/** 금액 표시 토글 — 파란 알약 + 흰 원 안 작은 파란 "₩" (항상 켜진 모습으로만 영상에 등장, 장식용).
    48초 프레임 2x 실측: 흰 원 지름 16(트랙 위아래 가운데, 오른쪽 여백 4), 원 안 ₩ 는 폭 ~8.5 x 높이 ~6.5,
    가운데를 가로지르는 가로줄 1개. 폰트마다 ₩ 모양이 달라서 SVG 선으로 직접 그린다. */
function AmountToggle() {
  return (
    <span className="sol-finance-card__toggle" aria-hidden="true">
      <span className="sol-finance-card__toggle-thumb">
        <svg viewBox="0 0 16 16">
          <polyline points="4.6 5.5 6.3 11 8 6.1 9.7 11 11.4 5.5" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M4 7.9H12" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      </span>
    </span>
  )
}

function BottleIcon() {
  // f_48 확대: 폭 ~15.2 x 높이 ~18.8, 위가 살짝 벌어진 매듭 + 둥근 몸통, 안에 흰 ₩.
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M6.4 0.6h7.2l-1.3 2.4c3 0.9 5 3.6 5 6.9v7.2a2.4 2.4 0 0 1-2.4 2.4H4.1a2.4 2.4 0 0 1-2.4-2.4V9.9c0-3.3 2-6 5-6.9z" fill="#659bfd" />
      <text x="10" y="15.4" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#fff">
        ₩
      </text>
    </svg>
  )
}

function CheckTileIcon() {
  // f_48 확대: 18.75 x 14.4 의 거의 각진 사각형, 위쪽 ~2px 진한 파랑 띠, 가운데 작은 흰 체크.
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="0.6" y="2.8" width="18.8" height="14.4" rx="1" fill="#659bfd" />
      <path d="M0.6 4.8v-1a1 1 0 0 1 1-1h16.8a1 1 0 0 1 1 1v1z" fill="#2469f6" />
      <polyline points="7.3 10.8 9.2 12.6 12.9 9" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function FantasticCardIcon() {
  // f_48 확대: 카드 25x40(30폭 박스 가운데), 바탕 #684892 계열, 칩은 가운데-오른쪽 위(카드 x12~17,y4.4~10),
  // 오른쪽 가장자리에 아주 작은 세로 글자 띠(옅은 선으로 단순화).
  return (
    <svg viewBox="0 0 30 40" aria-hidden="true">
      <defs>
        <linearGradient id="solFinCardPurpleGrad" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#7d5fa8" />
          <stop offset="60%" stopColor="#684892" />
          <stop offset="100%" stopColor="#5a3d82" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="0" width="25" height="40" rx="1.6" fill="url(#solFinCardPurpleGrad)" />
      <rect x="14.5" y="4.4" width="5" height="5.6" rx="0.8" fill="#d9d4cf" />
      <path d="M25.2 2.5v8M25.2 29v6" stroke="#cfc6e0" strokeWidth="0.6" opacity="0.7" />
    </svg>
  )
}

function TravelCardIcon() {
  // f_52.5 확대: 카드 25x40, 연하늘 바탕 + 왼쪽 금색 대각 띠 + 알록달록 작은 색점들(단순화).
  return (
    <svg viewBox="0 0 30 40" aria-hidden="true">
      <defs>
        <clipPath id="solFinCardTravelClip">
          <rect x="2.5" y="0" width="25" height="40" rx="1.6" />
        </clipPath>
      </defs>
      <rect x="2.5" y="0" width="25" height="40" rx="1.6" fill="#a9d8f5" />
      <g clipPath="url(#solFinCardTravelClip)">
        <path d="M2.5 0h6L4 40H2.5z" fill="#f2c94c" />
        <path d="M9 2 L5.5 38" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="18" cy="6" r="1.8" fill="#c9c9c9" />
        <circle cx="12" cy="13" r="1.5" fill="#e84a5f" />
        <circle cx="21" cy="17" r="2" fill="#2d6fd1" />
        <circle cx="15" cy="23" r="1.6" fill="#f2c94c" />
        <circle cx="22" cy="28" r="1.4" fill="#6b4a93" />
        <circle cx="13" cy="33" r="1.7" fill="#e84a5f" />
        <circle cx="22" cy="35" r="1.5" fill="#f2c94c" />
      </g>
    </svg>
  )
}

/** 포인트자동투자 마스코트 — 53.5초 프레임(스크롤 570과 일치) 2x 실측으로 다시 그림. 영상 속 마스코트는
    '납작한 분홍 돼지'가 아니라 세로로 긴 연보라 달걀형 몸통에 두 팔을 위로 든 캐릭터, 머리 위 남색 모자,
    왼쪽 위로 날아가는 동전 2개, 오른쪽에 빨강/파랑 작은 막대(캔들) 반짝이, 오른쪽 아래 금색 동전 더미.
    viewBox 단위 = 화면 2x 픽셀(박스 원점 = 2x (496,452)), 3D 캐릭터는 단순 평면 도형 + 그라데이션으로만 재현. */
function CoinMascotIcon() {
  return (
    <svg className="sol-finance-card__mascot" viewBox="0 0 128 130" aria-hidden="true">
      <defs>
        <radialGradient id="solFinCardMascotBody" cx="38%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#e6bcdf" />
          <stop offset="55%" stopColor="#d4a6d2" />
          <stop offset="100%" stopColor="#b083b8" />
        </radialGradient>
      </defs>
      {/* 동전 더미 (몸통 뒤) */}
      <ellipse cx="111" cy="115" rx="11" ry="3.4" fill="#e2a91f" />
      <ellipse cx="111" cy="110" rx="11" ry="3.4" fill="#ffd34d" />
      <ellipse cx="111" cy="105" rx="11" ry="3.4" fill="#e9b326" />
      <ellipse cx="111" cy="100" rx="11" ry="3.4" fill="#ffd34d" />
      <ellipse cx="112" cy="92" rx="10" ry="3.4" fill="#e9b326" />
      <ellipse cx="114" cy="83" rx="7" ry="10" fill="#f6c42e" transform="rotate(28 114 83)" />
      <ellipse cx="114" cy="83" rx="4.4" ry="6.6" fill="#ffdb5c" transform="rotate(28 114 83)" />
      {/* 빨강/파랑 캔들 반짝이 */}
      <path d="M99 46v16M110 50v12M121 50v12" stroke="#f0464f" strokeWidth="0.9" />
      <path d="M105 48v12M116 48v12" stroke="#3d6cf0" strokeWidth="0.9" />
      <rect x="97" y="49" width="4" height="10" fill="#f0464f" />
      <rect x="103" y="52" width="4" height="6" fill="#3d6cf0" />
      <rect x="108" y="53" width="4" height="7" fill="#f0464f" />
      <rect x="114" y="51" width="4" height="6" fill="#3d6cf0" />
      <rect x="119" y="53" width="4" height="7" fill="#f0464f" />
      {/* 위로 든 두 팔 */}
      <path d="M11 47L22 62" stroke="#d9abd5" strokeWidth="9" strokeLinecap="round" />
      <path d="M87 33L86 52" stroke="#d6a8d3" strokeWidth="10" strokeLinecap="round" />
      {/* 발 + 그림자 */}
      <ellipse cx="64" cy="123" rx="15" ry="2.6" fill="#2c2830" />
      <ellipse cx="47" cy="121" rx="6.5" ry="4.5" fill="#c99bc8" />
      {/* 몸통 */}
      <path d="M60 30C42 30 30 40 26 54C22 66 21 82 22 94C24 108 38 120 58 120C80 120 98 112 103 98C108 84 105 68 98 55C93 40 78 30 60 30Z" fill="url(#solFinCardMascotBody)" />
      {/* 옆구리 손 */}
      <ellipse cx="100" cy="82" rx="7" ry="9" fill="#bf8fc3" />
      {/* 얼굴: 흰 주둥이 + 위를 보는 눈 */}
      <ellipse cx="47.5" cy="50" rx="4.6" ry="3" fill="#f4e7f1" />
      <circle cx="47" cy="45" r="1.6" fill="#3a2a45" />
      <circle cx="54" cy="43" r="1.6" fill="#3a2a45" />
      {/* 남색 모자 */}
      <ellipse cx="64" cy="22" rx="9" ry="5.5" fill="#32266e" />
      <ellipse cx="66" cy="26.5" rx="7" ry="1.8" fill="#271d58" />
      {/* 날아가는 동전 2개 */}
      <ellipse cx="36" cy="8" rx="9.5" ry="6.5" fill="#f6c42e" transform="rotate(15 36 8)" />
      <ellipse cx="36" cy="8" rx="6" ry="4" fill="#ffdb5c" transform="rotate(15 36 8)" />
      <ellipse cx="6.5" cy="24.5" rx="6.5" ry="3.6" fill="#f6c42e" transform="rotate(-38 6.5 24.5)" />
    </svg>
  )
}

function DocEmptyIcon() {
  // f_54 확대: 30 x 37.5 연한 회보라 종이, 접힌 모서리는 '오른쪽 아래'.
  return (
    <svg className="sol-finance-card__doc-icon" viewBox="0 0 30 37.5" aria-hidden="true">
      <path d="M0 0h30v30.5l-7 7H0z" fill="#dcdde8" />
      <path d="M30 30.5h-7v7z" fill="#b9bcc8" />
    </svg>
  )
}

/* ───────────────────────── 카드 추천서비스 아이콘 (7개) ─────────────────────────
   fidelity 감사 반영: 영상(55~56초 프레임, f_56 확대 실측)에는 아이콘 뒤 둥근 사각 타일 배경이 없다 —
   파란 세로 카드 글리프 자체(+회색 원 배지/사이렌/손 등)만 있다. 각 아이콘은 영상 크롭 좌표계(논리 28x28,
   왼쪽 위 = 아이콘 박스 원점)에 그대로 그린다. 색은 프레임 직접 샘플링: 카드 몸통 #669cfe, 아래 띠 #206aff,
   칩 #fbfcff, 배지 회색 #4b5263, 사이렌 #f84b61, 선물 몸통 #9f9dfd / 뚜껑 #6364ff. */

function GlyphCard({ x, y, w, h, strip = true }: { x: number; y: number; w: number; h: number; strip?: boolean }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="1.2" fill="#669cfe" />
      {strip && <path d={`M${x} ${y + h - 2.6}h${w}v1.4a1.2 1.2 0 0 1-1.2 1.2h${-(w - 2.4)}a1.2 1.2 0 0 1-1.2-1.2z`} fill="#206aff" />}
      <rect x={x + w / 2 - 1.7} y={y + 3.2} width="3.3" height="3.3" rx="0.4" fill="#fbfcff" />
    </>
  )
}

function GearBadge({ cx, cy }: { cx: number; cy: number }) {
  const teeth = [0, 45, 90, 135]
  return (
    <>
      <circle cx={cx} cy={cy} r="5" fill="#4b5263" stroke="#0f1727" strokeWidth="0.8" />
      {teeth.map((a) => (
        <rect key={a} x={cx - 0.6} y={cy - 2.9} width="1.2" height="5.8" rx="0.3" fill="#fff" transform={`rotate(${a} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r="2.1" fill="#fff" />
      <circle cx={cx} cy={cy} r="0.9" fill="#4b5263" />
    </>
  )
}

function CardManageIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <GlyphCard x={4.2} y={3.6} w={15.7} h={21.6} />
      <GearBadge cx={18.8} cy={21.7} />
    </svg>
  )
}

function LimitDialIcon() {
  // 아래가 트인 원호(약 270°) — 왼쪽 아래 분홍 → 주황 → 노랑 → 초록 → 오른쪽 파랑(보라빛), 안에 회색 체크.
  const cx = 14.4
  const cy = 15.2
  const r = 9.5
  const pt = (deg: number) => {
    const rad = (deg * Math.PI) / 180
    return `${(cx + r * Math.cos(rad)).toFixed(2)} ${(cy + r * Math.sin(rad)).toFixed(2)}`
  }
  const seg = (a0: number, a1: number, color: string) => (
    <path d={`M${pt(a0)} A${r} ${r} 0 0 1 ${pt(a1)}`} fill="none" stroke={color} strokeWidth="2.7" />
  )
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      {seg(130, 168, '#ff8bb4')}
      {seg(168, 215, '#f88008')}
      {seg(215, 268, '#f5c518')}
      {seg(268, 318, '#1ca12a')}
      {seg(318, 400, '#799fff')}
      <polyline points="9.8 16.4 13.1 18.6 18.6 12.6" fill="none" stroke="#414959" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <GearBadge cx={21} cy={21.7} />
    </svg>
  )
}

function CardBenefitIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <rect x="10.1" y="5.3" width="13.4" height="10" rx="1.2" fill="#669cfe" />
      <rect x="11.8" y="9.2" width="1.8" height="1.8" rx="0.3" fill="#fbfcff" />
      <path d="M8.8 18.6h7.6l1.2-0.4 6.4 1.6-0.2 1.1-6.6 3.1h-8.4z" fill="#f8b870" />
      <rect x="4.4" y="17.6" width="4.4" height="6.2" rx="0.5" fill="#5a6274" />
    </svg>
  )
}

function CardLostIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <GlyphCard x={7.1} y={3.6} w={15.3} h={22} />
      <path d="M17.5 25.2v-3.4a3.55 3.55 0 0 1 7.1 0v3.4z" fill="#f84b61" />
      <rect x="16.8" y="24.8" width="8.5" height="1.2" rx="0.4" fill="#5a6274" />
    </svg>
  )
}

function BusCardIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <rect x="4.2" y="4.6" width="15.5" height="21.4" rx="1.2" fill="#6b9aff" />
      <rect x="10.4" y="7.7" width="3.3" height="3.3" rx="0.4" fill="#fbfcff" />
      <text x="12" y="20.8" textAnchor="middle" fontSize="5.6" fontWeight="800" fill="#eef5ff">
        BUS
      </text>
    </svg>
  )
}

function GiftIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M14.5 7.4c-1.6-3.6-4.2-3.6-3.6-0.2zM14.5 7.4c1.6-3.6 4.2-3.6 3.6-0.2z" fill="#8d8cf0" />
      <rect x="4.4" y="7.4" width="20.4" height="4.6" fill="#6364ff" />
      <rect x="4.4" y="12" width="20.4" height="13.4" fill="#9f9dfd" />
      <rect x="13.1" y="12" width="2.8" height="13.4" fill="#fdfdfd" />
    </svg>
  )
}

function CardReissueIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <GlyphCard x={4.4} y={4.4} w={15.3} h={21.3} />
      <circle cx="19.1" cy="22.4" r="5" fill="#4b5263" stroke="#0f1727" strokeWidth="0.8" />
      <path d="M17 21.2a2.4 2.4 0 0 1 4.2-0.6M21.2 23.6a2.4 2.4 0 0 1-4.2 0.6" fill="none" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M20.6 19.6l0.7 1.1-1.2 0.4M17.6 25.2l-0.7-1.1 1.2-0.4" fill="none" stroke="#fff" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SwanMarkIcon() {
  // f_56 확대: 회색으로 채운 원(지름 ~21) 안에 바탕색으로 뚫린 S자 — 실제 로고를 베끼지 않은 단순 심볼.
  return (
    <svg className="sol-finance-card__footer-mark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11.5" fill="currentColor" />
      <path d="M15.5 6.6c-2.8-1.7-7-0.6-7 2.6 0 3.6 7 2.4 7 5.8 0 3.2-4.4 4.2-7.2 2.4" fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}
