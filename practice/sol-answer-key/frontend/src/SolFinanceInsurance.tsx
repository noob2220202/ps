// SolFinanceInsurance — 금융 탭 > 보험 하위 탭 루트 ('/finance/insurance', 탭바 있음).
//   recon: 영상 약 62-71초(금융>보험 서브탭, 로딩 스켈레톤 이후 실제로 탭되어 내용이 끝까지 나옴 — 추측이
//   아니라 직접 재생 확인한 실제 화면이다). 프레임 재추출(62~71초 1초 간격 + 65.3~68.7초 세분화) +
//   t_62~t_71.png 직접 재생 확인으로 스크롤 전체(위→아래 끝 푸터까지) 콘텐츠·순서 확정.
//   레이아웃은 구조가 가장 비슷한 이미 구현된 SolFinanceCard.tsx 를 참고(머리+sticky 서브탭 래퍼+카드 스택+
//   푸터 패턴 동일) — 색·수치는 이 화면 자체 프레임에서 PIL로 다시 실측(아래 SolFinanceInsurance.css 머리
//   주석 참고), Card 쪽 값을 그대로 베끼지 않았다.
//   실제 상호작용이 영상으로 확인된 건 서브탭 전환(공용 컴포넌트 담당)뿐 — 이 화면 안의 버튼·링크·검색창·
//   그리드 12개 항목은 전부 대상 화면이 이번 배치 범위 밖이라 장식용(onClick 없음, SolHome/SolFinanceCard 의
//   '조용히 무시' 관례와 동일). 검색창도 실제 입력칸이 아니라 정적 플레이스홀더 표시일 뿐(절대 규칙 1 —
//   이 프로젝트엔 입력받는 칸이 어디에도 없다, SolData.ts 머리 주석 참고).
//   개인정보: 이번달 보험료 0원 등 전부 빈 상태·고정 플레이스홀더 금액이라 실제 개인 보유계약·청구내역
//   수치가 전혀 없음(added_by_finance_batch_10 의 securities_and_insurance_subtabs_ARE_shown 참고) —
//   privacy banlist 에 새로 추가할 값 없음.
import type { ReactNode } from 'react'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'
import './SolFinanceInsurance.css'

export default function SolFinanceInsurance() {
  return (
    <div className="sol-screen sol-fin-ins">
      <header className="sol-fin-ins__header">
        <h1 className="sol-fin-ins__title">금융</h1>
        <div className="sol-fin-ins__header-icons" aria-hidden="true">
          <span className="sol-fin-ins__icon">
            <SparkleIcon />
          </span>
          <span className="sol-fin-ins__icon">
            <SearchMenuIcon />
          </span>
        </div>
      </header>

      <div className="sol-fin-ins__subtabs-sticky">
        <SolFinanceSubTabs active="insurance" />
      </div>

      <div className="sol-fin-ins__body">
        {/* ───────────────────────── 내 보험 ───────────────────────── */}
        <section className="sol-fin-ins__card">
          <div className="sol-fin-ins__card-head">
            <h2 className="sol-fin-ins__card-title">내 보험</h2>
            <span className="sol-fin-ins__see-all">
              전체보기 <Chevron />
            </span>
          </div>

          <span className="sol-fin-ins__label">이번달 보험료</span>
          <span className="sol-fin-ins__amount-big">0원</span>

          <span className="sol-fin-ins__pay-btn">보험료 납입</span>

          <div className="sol-fin-ins__divider" />

          <IconLinkRow tile="green" icon={<WLetterIcon />} label="보험금청구" />
          <IconLinkRow tile="blue" icon={<DialIcon />} label="보험계약대출신청" />
        </section>

        {/* ───────────────────────── 신한라이프 보험 찾기 프로모 (테두리 박스) ───────────────────────── */}
        <div className="sol-fin-ins__promo-box">
          <span className="sol-fin-ins__promo-box-icon">
            <ShieldCrossIcon />
          </span>
          <span className="sol-fin-ins__promo-box-text">신한라이프의 든든한 보험! 나에게 맞는 보험 찾기</span>
        </div>

        {/* ───────────────────────── AI 영양분석 (카드 배경 없음) ───────────────────────── */}
        <div className="sol-fin-ins__nutri">
          <div className="sol-fin-ins__nutri-text">
            <span className="sol-fin-ins__nutri-link">
              가을맞이 영양분석하기 <Chevron />
            </span>
            <span className="sol-fin-ins__nutri-line">AI로 영양분석 해보고 맞춤</span>
            <span className="sol-fin-ins__nutri-line">영양제도 받자!</span>
          </div>
          <BearHeartMascot />
        </div>

        {/* ───────────────────────── 보장에너지 ───────────────────────── */}
        <section className="sol-fin-ins__card sol-fin-ins__feature-card">
          <div className="sol-fin-ins__card-head">
            <h2 className="sol-fin-ins__card-title">보장에너지</h2>
            <Chevron />
          </div>
          <BatteryIllust />
          <p className="sol-fin-ins__feature-caption">
            또래 대비 내 보장은 충분히 준비되었는지
            <br />
            알아볼까요?
          </p>
        </section>

        {/* ───────────────────────── 건강분석 ───────────────────────── */}
        <section className="sol-fin-ins__card sol-fin-ins__feature-card">
          <div className="sol-fin-ins__card-head">
            <h2 className="sol-fin-ins__card-title">건강분석</h2>
            <Chevron />
          </div>
          <BarChartIllust />
          <p className="sol-fin-ins__feature-caption">
            건강검진 결과로
            <br />
            주요 질병 위험 통계를 알아볼까요?
          </p>
        </section>

        {/* ───────────────────────── 건강사전 ───────────────────────── */}
        <section className="sol-fin-ins__card">
          <div className="sol-fin-ins__dict-head">
            <div className="sol-fin-ins__dict-text">
              <h2 className="sol-fin-ins__card-title">건강사전</h2>
              <span className="sol-fin-ins__label">요즘 조심해야할 이 질병!</span>
            </div>
            <OpenBookIcon />
          </div>
          {/* 장식용 플레이스홀더 — 실제 입력칸 아님(절대 규칙 1) */}
          <div className="sol-fin-ins__search" aria-hidden="true">
            <span className="sol-fin-ins__search-placeholder">대장용종</span>
            <SearchIcon />
          </div>
        </section>

        {/* ───────────────────────── 보험 추천서비스 ───────────────────────── */}
        <section className="sol-fin-ins__card">
          <h2 className="sol-fin-ins__card-title">보험 추천서비스</h2>
          <div className="sol-fin-ins__grid">
            {GRID_ITEMS.map((item) => (
              <div className="sol-fin-ins__grid-item" key={item.id}>
                <span className="sol-fin-ins__grid-icon">{item.icon}</span>
                <span className="sol-fin-ins__grid-label">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ───────────────────────── 신한라이프 제공 푸터 ───────────────────────── */}
        <footer className="sol-fin-ins__footer">
          <div className="sol-fin-ins__footer-brand">
            <SwanMarkIcon />
            <span>신한라이프</span>
          </div>
          <span className="sol-fin-ins__footer-caption">신한라이프에서 제공하는 화면입니다.</span>
        </footer>
      </div>
    </div>
  )
}

/* ───────────────────────── 보험 추천서비스 그리드 데이터 (영상 순서 12개, 짝수라 마지막 줄도 2열 꽉 참) ───────────────────────── */

interface GridItem {
  /** React 리스트 key 용 — label 은 ReactNode(줄바꿈 포함)라 key 로 직접 못 써서 따로 둔다 */
  id: string
  label: ReactNode
  icon: ReactNode
}

const GRID_ITEMS: GridItem[] = [
  { id: 'contract-search', label: '보험계약조회', icon: <ContractSearchIcon /> },
  { id: 'ledger', label: '보험거래내역', icon: <LedgerIcon /> },
  { id: 'claim', label: '보험금청구', icon: <PouchWIcon /> },
  { id: 'dictionary', label: '건강사전', icon: <MedicalCrossIcon /> },
  { id: 'energy', label: '보장에너지', icon: <BulbBoltIcon /> },
  { id: 'ai-nutrition', label: 'AI영양분석', icon: <SmallPillIcon /> },
  { id: 'pay-premium', label: '보험료납입', icon: <EnvelopeWIcon /> },
  { id: 'policy-loan', label: '보험계약대출신청', icon: <SmallDialIcon /> },
  { id: 'dividend', label: '배당금신청', icon: <BagWIcon tone="gray" /> },
  {
    id: 'auto-transfer',
    label: (
      <>
        자동이체등록/
        <br />
        변경
      </>
    ),
    icon: <CalendarGearIcon />,
  },
  { id: 'withdrawal', label: '중도인출신청', icon: <CoinCashIcon /> },
  { id: 'partial-claim', label: '분할보험금신청', icon: <BagWIcon tone="yellow" /> },
]

/* ───────────────────────── 작은 부품 ───────────────────────── */

function IconLinkRow({ tile, icon, label }: { tile: 'green' | 'blue'; icon: ReactNode; label: string }) {
  return (
    <div className="sol-fin-ins__icon-row">
      <span className={tile === 'green' ? 'sol-fin-ins__icon-tile sol-fin-ins__icon-tile--green' : 'sol-fin-ins__icon-tile sol-fin-ins__icon-tile--blue'}>{icon}</span>
      <span className="sol-fin-ins__icon-row-label">{label}</span>
      <Chevron />
    </div>
  )
}

function Chevron() {
  return (
    <svg className="sol-fin-ins__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

function SearchIcon() {
  return (
    <svg className="sol-fin-ins__search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.3 15.3 L20 20" />
    </svg>
  )
}

/** 보험금청구 리스트행 — 초록 타일 위 흰 "W" (t_65.png 실측 녹색 타일 그대로) */
function WLetterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <text x="12" y="16.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** 보험계약대출신청 리스트행 — 파란 타일 위 흰 원형 다이얼(아날로그 계기 단순화) */
function DialIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="6.6" />
      <circle cx="12" cy="12" r="1.3" fill="#fff" stroke="none" />
    </svg>
  )
}

/** 신한라이프 보험찾기 배너 — 방패 + 십자(실제 로고를 베끼지 않은 단순 '보장' 심볼) */
function ShieldCrossIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M14 2.6 L24 6.2 V13 c0 6.3 -4.3 10.6 -10 12.2 C8.3 23.6 4 19.3 4 13 V6.2 Z" fill="#3a7af2" />
      <path d="M14 9.4 v9.2 M9.4 14 h9.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

/** 가을맞이 영양분석 마스코트 — 흰곰 얼굴(단순 원 2개) + 파란 하트 'P' 배지(SolHome 의 PointBadge 와 같은 글자, 실제 캐릭터를 베끼지 않은 단순 도형) */
function BearHeartMascot() {
  return (
    <svg className="sol-fin-ins__mascot" viewBox="0 0 96 76" aria-hidden="true">
      <path d="M38 36 c-10 0 -17 8 -17 19 0 10 8 18 19 18 10 0 18-7 19-16 h1 c10 0 17-8 17-18 0-11-9-19-19-19-7 0-13 4-16 10 -1-1-2.6-1.6-4-1.6Z" fill="#eef1f6" />
      <circle cx="28" cy="48" r="5.6" fill="#eef1f6" />
      <circle cx="30.5" cy="47.4" r="1.6" fill="#2a2f3b" />
      <circle cx="45" cy="43" r="1.6" fill="#2a2f3b" />
      <path d="M38 50 q4 3 8 0.4" fill="none" stroke="#2a2f3b" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M22 30 Q33 10 50 24 Q62 12 76 26 Q84 36 70 44 L48 62 L24 42 Q16 36 22 30Z" fill="#4c8dff" />
      <text x="48" y="42" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
        P
      </text>
    </svg>
  )
}

/** 보장에너지 — 배터리(회색 캡 + 파랑 그라데이션 몸통 + 흰 십자), 실제 일러스트를 단순화한 오리지널 도형 */
function BatteryIllust() {
  return (
    <svg className="sol-fin-ins__illust" viewBox="0 0 72 90" aria-hidden="true">
      <defs>
        <linearGradient id="solFinInsBattGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bfe0ff" />
          <stop offset="55%" stopColor="#4d86f7" />
          <stop offset="100%" stopColor="#1f56d8" />
        </linearGradient>
      </defs>
      <rect x="26" y="4" width="20" height="9" rx="3" fill="#d9dde6" />
      <rect x="14" y="15" width="44" height="66" rx="12" fill="#eef0f4" stroke="#aab0bd" strokeWidth="1.6" />
      <rect x="19" y="21" width="34" height="54" rx="8" fill="url(#solFinInsBattGrad)" />
      <path d="M36 30 v16 M28 38 h16" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M19 58 h34" stroke="#2645a8" strokeWidth="1.2" opacity="0.5" />
    </svg>
  )
}

/** 건강분석 — 3단 막대그래프(민트→파랑→진파랑), 실제 일러스트를 단순화한 오리지널 도형 */
function BarChartIllust() {
  return (
    <svg className="sol-fin-ins__illust sol-fin-ins__illust--bars" viewBox="0 0 110 76" aria-hidden="true">
      <rect x="4" y="40" width="24" height="30" rx="3" fill="#7fe6d6" transform="skewX(-10)" />
      <rect x="43" y="24" width="24" height="46" rx="3" fill="#4d86f7" transform="skewX(-10)" />
      <rect x="82" y="4" width="24" height="66" rx="3" fill="#1f56d8" transform="skewX(-10)" />
    </svg>
  )
}

/** 건강사전 — 펼친 책(흰 페이지 + 파란 책등), SolFinanceBank 의 '솔깃' 책 아이콘과 같은 원칙(실제 그림을 베끼지 않음) */
function OpenBookIcon() {
  return (
    <svg className="sol-fin-ins__book" viewBox="0 0 48 38" aria-hidden="true">
      <path d="M24 8 C19 4 10 3 3 5 V30 c7-2 16-1 21 3Z" fill="#f4f5f8" stroke="#3a7af2" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 8 C29 4 38 3 45 5 V30 c-7-2-16-1-21 3Z" fill="#f4f5f8" stroke="#3a7af2" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 8 V33" stroke="#3a7af2" strokeWidth="1.6" />
      <path d="M8 11 h11M8 16 h11M8 21 h9" stroke="#c7cedb" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M29 11 h11M29 16 h11M29 21 h9" stroke="#c7cedb" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/** 푸터 'Ⓢ' 신한라이프 마크 — 원 안 S자 곡선(SolFinanceCard 의 SwanMarkIcon 과 같은 원칙, 실제 로고를 베끼지 않음) */
function SwanMarkIcon() {
  return (
    <svg className="sol-fin-ins__footer-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 8c3-1.6 5 0.6 5 2.4 0 2.6-5 2.6-5 5.2 0 1.8 2 4 5 2.4" strokeLinecap="round" />
    </svg>
  )
}

/* ───────────────────────── 보험 추천서비스 그리드 아이콘 12종 (SolFinanceBank 의 RecIcon 과 같은 원칙 — 색·모양만 참고한 단순 도형, 타일 유무도 영상 그대로) ───────────────────────── */

/** 보험계약조회 — 타일 없음, 회색 테두리 돋보기만 */
function ContractSearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#9aa1b0" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="6.4" />
      <path d="M14.8 14.8 L20 20" />
    </svg>
  )
}

/** 보험거래내역 — 파란 접힌모서리 장부 + 가로줄 */
function LedgerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 2.5h10l4 4V21a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" fill="#5a84e6" />
      <path d="M15 2.5V6.5h4Z" fill="#345fc4" />
      <path d="M6.5 11h8M6.5 14.4h8M6.5 17.8h5.5" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/** 보험금청구 — 초록 복주머니/파우치 + 흰 W (t_65.png 실측 녹색) */
function PouchWIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="6" fill="#65d978" />
      <text x="12" y="16.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** 건강사전(그리드) — 파란 타일 + 흰 의료 십자 */
function MedicalCrossIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="6" fill="#4d86f7" />
      <path d="M12 7.5v9M7.5 12h9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/** 보장에너지(그리드) — 노란 전구 + 번개 (SolFinanceBank 의 BulbIcon 과 같은 계열) */
function BulbBoltIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="10.5" r="7.2" fill="#f6c42e" />
      <rect x="9" y="17" width="6" height="4.2" rx="1.2" fill="#8c8f99" />
      <path d="M13 6.4 L9.6 12.2 h2.8 l-1.4 4.6 4.6-6.6 h-2.6z" fill="#2a2f6b" />
    </svg>
  )
}

/** AI영양분석(그리드) — 흰 알약병 + 빨간 십자 (SolHome 의 PillIcon 과 같은 원칙, 축소판) */
function SmallPillIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="2.6" width="16" height="4" rx="1.6" fill="#6b7182" />
      <rect x="5.5" y="8" width="13" height="13.4" rx="2.4" fill="#fff" />
      <rect x="10.4" y="10.6" width="3.2" height="8.2" rx="0.8" fill="#e4374a" />
      <rect x="7.9" y="13.1" width="8.2" height="3.2" rx="0.8" fill="#e4374a" />
    </svg>
  )
}

/** 보험료납입 — 초록 편지봉투 + 흰 W (SolHome 의 EnvelopeIcon 과 같은 원칙) */
function EnvelopeWIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="5.5" width="19" height="13.5" rx="2.6" fill="#3fae5c" />
      <path d="M2.5 7 L12 13.4 L21.5 7" fill="none" stroke="#1f7a3a" strokeWidth="1.4" />
      <text x="12" y="17" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
        W
      </text>
    </svg>
  )
}

/** 보험계약대출신청(그리드) — 파란 타일 + 흰 원형 다이얼 (리스트행과 같은 모양의 축소판) */
function SmallDialIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="6" fill="#65ccef" />
      <circle cx="12" cy="12" r="5.6" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="1.2" fill="#fff" />
    </svg>
  )
}

/** 배당금신청/분할보험금신청 공용 — 쇼핑백 모양 + 흰 W, tone 으로 회색/노랑 구분 */
function BagWIcon({ tone }: { tone: 'gray' | 'yellow' }) {
  const fill = tone === 'gray' ? '#9aa1b0' : '#f6c42e'
  const textFill = tone === 'gray' ? '#1b2030' : '#2a2f6b'
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 8h11l1.3 12.2a1.6 1.6 0 0 1-1.6 1.8H6.8a1.6 1.6 0 0 1-1.6-1.8Z" fill={fill} />
      <path d="M9 8V6.4a3 3 0 0 1 6 0V8" fill="none" stroke={fill} strokeWidth="1.6" />
      <text x="12" y="17.5" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={textFill}>
        W
      </text>
    </svg>
  )
}

/** 자동이체등록/변경 — 파란 달력 + 작은 톱니(설정) */
function CalendarGearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="15" height="15.5" rx="2.4" fill="#4d86f7" />
      <rect x="3" y="4" width="15" height="4.4" rx="2.4" fill="#2f6fff" />
      <path d="M6.5 2.6v3M14.5 2.6v3" stroke="#bcd0ff" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="18.2" cy="17.5" r="4" fill="#1b2030" stroke="#fff" strokeWidth="1.1" />
      <path d="M18.2 15.6v1.9l1.3 1.3" stroke="#fff" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

/** 중도인출신청 — 초록 동전/현금(SolFinanceBank 의 PieIcon 계열과 어울리는 색) */
function CoinCashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="9" width="14" height="10" rx="2" fill="#1f8f49" />
      <circle cx="17.5" cy="7.5" r="4.2" fill="#6fd98a" stroke="#1f8f49" strokeWidth="1.1" />
      <text x="17.5" y="10" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#1f8f49">
        W
      </text>
      <path d="M6 14h7" stroke="#bdf0cc" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}
