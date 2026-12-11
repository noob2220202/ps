// SolFinanceBank — 금융 탭 > 은행 하위 탭 루트 ('/finance/bank', 탭바 있음).
//   영상 약 35-44초(금융 탭 첫 화면, 프레임 정밀 탐색으로 위→아래 끝까지 확인) 기준:
//     금융 머리(제목 + ✦ + 검색메뉴) → 공용 서브탭(SolFinanceSubTabs, 스크롤해도 위에 붙음) → 금액 토글/편집
//     → 계좌 카드(입출금 SOL모임통장 · 잔액 · [이체] · 최근 이체 바로가기 3개) → 페이지 표시 점
//     → 나의 퇴직연금 현황 → 자산관리 → SOL메이트 → 은행 추천 서비스(15개, 2열) — 여기가 스크롤 끝.
//   실제 상호작용: 계좌 카드의 계좌 줄(이름·번호·잔액)을 누르면 계좌 상세(거래내역)로 푸시 — '/finance/bank/account'
//   (SolFinanceBankAccount.tsx). 그 밖의 버튼·링크는 대상 화면이 이 배치 범위 밖이라 장식용(onClick 없음,
//   SolHome/SolHeader 의 '조용히 무시' 관례와 같다). [이체] 는 송금 흐름(#8 배치) 몫.
//   색은 영상 프레임(35.5초, 576x1280 = 논리 360x800 의 1.6배)을 PIL 로 직접 샘플링 — SolFinanceBank.css 머리 주석 참고.
//   개인정보: 사람 이름·계좌번호는 SolData.ts 의 더미값, 최근 이체 바로가기의 금액 3개는 실제 개인 이체 금액이라
//   privacy banlist 의 권장 더미값으로 치환(아래 BANK_RECENT 주석).
import './SolFinanceBank.css'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'
import { SOL_NAME, SOL_SRC_BANK } from './SolData.ts'
import { formatWon } from './SolSendDirectory.ts'
import { useSolSrcBalance } from './SolSendState.ts'
import { useSolMainAccount } from './SolBackend.ts'

/** 최근 이체 바로가기 캐러셀 — 이름은 더미(본인=SOL_NAME, 법인=더미 상호), 금액도 실제 개인 이체 금액이라 더미로 치환 */
const BANK_RECENT: readonly { name: string; amount: string; bank: 'kb' | 'k' }[] = [
  { name: SOL_NAME, amount: '18,500', bank: 'kb' },
  { name: '(주)한빛물산', amount: '148,350', bank: 'kb' },
  { name: SOL_NAME, amount: '650', bank: 'k' },
]

type RecKind =
  | 'pizza'
  | 'book'
  | 'baseball'
  | 'loan'
  | 'bulb'
  | 'plane'
  | 'shield'
  | 'shoe'
  | 'people'
  | 'exchange'
  | 'otp'
  | 'coupon'
  | 'envelope'
  | 'calendar'
  | 'phone'

/** 은행 추천 서비스 — 영상 순서 그대로 15개(홀수라 마지막 하나가 혼자 왼쪽 열) */
const BANK_RECOMMEND: readonly { label: ReactNode; kind: RecKind }[] = [
  { label: '땡겨요', kind: 'pizza' },
  { label: '솔깃', kind: 'book' },
  { label: 'SOL야구', kind: 'baseball' },
  {
    label: (
      <>
        대출비교/
        <br />
        갈아타기
      </>
    ),
    kind: 'loan',
  },
  { label: '슈퍼SOL 사용팁', kind: 'bulb' },
  { label: 'SOL트래블', kind: 'plane' },
  { label: '신한인증서', kind: 'shield' },
  { label: '50+ 걸어요', kind: 'shoe' },
  { label: 'SOL모임통장', kind: 'people' },
  { label: '환전', kind: 'exchange' },
  { label: '모바일OTP', kind: 'otp' },
  { label: '내 쿠폰함', kind: 'coupon' },
  { label: '급여클럽+', kind: 'envelope' },
  { label: '자동이체', kind: 'calendar' },
  { label: '간편앱출금', kind: 'phone' },
]

export default function SolFinanceBank() {
  const navigate = useNavigate()
  // 풀 라이브: 계좌 이름·번호·잔액은 백엔드(🔔 관리 패널)에서 읽는다. 기본값은 영상 상수라 첫 화면은 그대로.
  const account = useSolMainAccount()
  const balance = useSolSrcBalance()
  // 계좌 상세(거래내역) — SolFinanceBankRoutes.ts 의 solPageRoutes 경로와 같은 값
  const openAccount = () => void navigate('/finance/bank/account')

  return (
    <div className="sol-screen sol-fin-bank">
      <header className="sol-fin-bank__header">
        <h1 className="sol-fin-bank__title">금융</h1>
        <div className="sol-fin-bank__header-icons" aria-hidden="true">
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      <div className="sol-fin-bank__subtabs">
        <SolFinanceSubTabs active="bank" />
      </div>

      <div className="sol-fin-bank__body">
        <div className="sol-fin-bank__amount-row">
          <span className="sol-fin-bank__amount-label">
            금액
            <span className="sol-fin-bank__switch" aria-hidden="true">
              <span className="sol-fin-bank__switch-knob">W</span>
            </span>
          </span>
          <span className="sol-fin-bank__edit">
            편집 <Chevron />
          </span>
        </div>

        {/* ───────────── 계좌 ───────────── */}
        <section className="sol-fin-bank__card sol-fin-bank__account">
          <div className="sol-fin-bank__card-head">
            <h2 className="sol-fin-bank__card-title">계좌</h2>
            <span className="sol-fin-bank__see-all">
              전체계좌 <Chevron />
            </span>
          </div>
          <div className="sol-fin-bank__divider" />

          <button type="button" className="sol-fin-bank__account-main" onClick={openAccount}>
            <span className="sol-fin-bank__account-row">
              <BankLogo />
              <span className="sol-fin-bank__account-info">
                <span className="sol-fin-bank__account-name">입출금 {account.product}</span>
                <span className="sol-fin-bank__account-no">
                  {SOL_SRC_BANK} {account.number}
                  <CopyIcon />
                </span>
              </span>
              <GearIcon />
            </span>
            <span className="sol-fin-bank__balance">{formatWon(balance)}</span>
          </button>

          <span className="sol-fin-bank__transfer" role="button" onClick={() => void navigate('/send')}>
            이체
          </span>

          <div className="sol-fin-bank__recent" aria-label="최근 이체">
            {BANK_RECENT.map((r) => (
              <span key={r.name + r.amount} className="sol-fin-bank__recent-chip">
                <RecentBankIcon bank={r.bank} />
                <span className="sol-fin-bank__recent-text">
                  <span className="sol-fin-bank__recent-name">{r.name}</span>
                  <span className="sol-fin-bank__recent-amount">{r.amount}</span>
                </span>
              </span>
            ))}
          </div>
        </section>
        <span className="sol-fin-bank__pager" aria-hidden="true" />

        {/* ───────────── 나의 퇴직연금 (카드 배경 없음) ───────────── */}
        <section className="sol-fin-bank__pension">
          <div className="sol-fin-bank__pension-text">
            <span className="sol-fin-bank__pension-title">나의 퇴직연금 현황 확인하기</span>
            <span className="sol-fin-bank__pension-link">
              나의 퇴직연금 <Chevron />
            </span>
          </div>
          <PensionIllust />
        </section>

        {/* ───────────── 자산관리 ───────────── */}
        <section className="sol-fin-bank__card sol-fin-bank__feature-card">
          <h2 className="sol-fin-bank__card-title">자산관리</h2>
          <div className="sol-fin-bank__feature">
            <span className="sol-fin-bank__feature-tile">
              <JarIcon />
            </span>
            <span className="sol-fin-bank__feature-text">
              <span className="sol-fin-bank__feature-sub">금융자산, 부동산, 자동차까지</span>
              <span className="sol-fin-bank__feature-main">내 모든 자산 통합 관리</span>
            </span>
          </div>
        </section>

        {/* ───────────── SOL메이트 ───────────── */}
        <section className="sol-fin-bank__card sol-fin-bank__solmate sol-fin-bank__feature-card">
          <h2 className="sol-fin-bank__card-title">SOL메이트</h2>
          <div className="sol-fin-bank__feature">
            <span className="sol-fin-bank__feature-tile">
              <PieIcon />
            </span>
            <span className="sol-fin-bank__feature-text">
              <span className="sol-fin-bank__feature-sub">나의 포트폴리오를 한 눈에</span>
              <span className="sol-fin-bank__feature-main">나의 포트</span>
            </span>
          </div>
        </section>

        {/* ───────────── 은행 추천 서비스 (스크롤 끝) ───────────── */}
        <section className="sol-fin-bank__card sol-fin-bank__recommend">
          <h2 className="sol-fin-bank__card-title">은행 추천 서비스</h2>
          <ul className="sol-fin-bank__grid">
            {BANK_RECOMMEND.map((item) => (
              <li
                key={item.kind}
                className={item.kind === 'loan' ? 'sol-fin-bank__grid-item sol-fin-bank__grid-item--tall' : 'sol-fin-bank__grid-item'}
              >
                <RecIcon kind={item.kind} />
                <span className="sol-fin-bank__grid-label">{item.label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 (단순 도형 — 실제 로고·일러스트를 그대로 베끼지 않는다) ───────────────────────── */

function Chevron() {
  return (
    <svg className="sol-fin-bank__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

/** 계좌 로고 — 원 안 추상 S자 소용돌이(SolHome 의 AccountLogo 와 같은 원칙, 실제 은행 로고를 베끼지 않음) */
export function BankLogo({ className = 'sol-fin-bank__logo' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#1f6bff" />
      <path d="M21 9.3c3 1.5 3 5.9-0.4 7.6-3.9 1.9-8.5 0.2-9.1-3.2" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M11 22.7c-3-1.5-3-5.9 0.4-7.6 3.9-1.9 8.5-0.2 9.1 3.2" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}

export function CopyIcon() {
  return (
    <svg className="sol-fin-bank__copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="1.5" />
      <path d="M5 15 V5 a1 1 0 0 1 1-1 H15" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg className="sol-fin-bank__gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.3 3h3.4l.5 2.4 1.8 1 2.3-.8 1.7 2.9-1.8 1.6v2l1.8 1.6-1.7 2.9-2.3-.8-1.8 1-.5 2.4h-3.4l-.5-2.4-1.8-1-2.3.8-1.7-2.9 1.8-1.6v-2L3.9 9.5l1.7-2.9 2.3.8 1.8-1z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  )
}

/** 최근 이체 바로가기의 은행 표시 — 금색 원(국민은행 자리) / 남색 원 + K(케이뱅크 자리), 로고 대신 단순 도형 */
function RecentBankIcon({ bank }: { bank: 'kb' | 'k' }) {
  if (bank === 'k') {
    return (
      <svg className="sol-fin-bank__recent-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#1c2fa8" />
        <text x="12" y="16.4" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
          K
        </text>
      </svg>
    )
  }
  return (
    <svg className="sol-fin-bank__recent-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#6b5e4c" />
      <path
        d="M12 5.3 V18.7 M6.2 8.3 L17.8 15.7 M17.8 8.3 L6.2 15.7"
        stroke="#e7b531"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** 나의 퇴직연금 — 파란 지붕 3D 은행 점포(흰 벽·유리문·옆 단말기) + 점포를 휘감는 반투명 흰 화살표 띠(단순 도형).
 *  2차 겹쳐보기(37.0s) 실측: 원본 일러스트 외곽 720 스케일 x 480-656, y 1194-1310 → viewBox 한 칸 = 720 스케일 1px.
 *  지붕 간판은 실제 로고 대신 흰 원 + 흰 막대로만 둔다. */
function PensionIllust() {
  const band = 'url(#sol-fin-bank-pen-band)'
  return (
    <svg className="sol-fin-bank__pension-illust" viewBox="0 0 176 116" aria-hidden="true">
      <defs>
        <linearGradient id="sol-fin-bank-pen-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f7ff" />
          <stop offset="1" stopColor="#b8cbf6" />
        </linearGradient>
        <linearGradient id="sol-fin-bank-pen-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb2ff" />
          <stop offset="1" stopColor="#4f82f2" />
        </linearGradient>
      </defs>
      {/* 화살표 띠(세로로 선 원통 벽 모양 리본) — 뒤쪽 반: 안쪽 면이 보이며 건물 뒤로 지나감 */}
      <path d="M2 60 A86 26 0 0 1 174 60 L174 78 A86 26 0 0 0 2 78 Z" fill="#c3d2f2" opacity="0.92" />
      {/* 받침 */}
      <path d="M33 86 L92 108 L147 88 L140 83 L92 101 L40 82 Z" fill="#e9eef8" />
      {/* 벽: 왼쪽(정면) 흰 벽 / 오른쪽 옆벽 */}
      <path d="M40 37 L91 48 L91 102 L40 86 Z" fill="#eef2fa" />
      <path d="M91 48 L139 36 L140 86 L91 102 Z" fill="#d7e0f0" />
      {/* 정면 유리문 / 옆벽 큰 유리창 / 옆 단말기 */}
      <path d="M52 47 L75 52 L75 86 L52 80 Z" fill="#b9d0ff" />
      <path d="M63 49.5 V83" stroke="#8fb0f0" strokeWidth="1.2" />
      <path d="M93 51 L120 45 L120 88 L93 96 Z" fill="url(#sol-fin-bank-pen-glass)" />
      <path d="M126 50 L138 47 L138 82 L126 85 Z" fill="#9aa1ae" />
      <path d="M128 53 L136 51 L136 57 L128 59 Z" fill="#cdd3dc" />
      {/* 지붕 슬래브: 윗면 / 정면 / 옆면 */}
      <path d="M37 16 L85 2 Q88 1 91 2 L139 11 Q142 12 139 14 L94 26 Q92 27 89 26 L39 18 Q35 17 37 16 Z" fill="#4a73f0" />
      <path d="M37 17 L91 27 L91 47 L38 34 Z" fill="#2d5be3" />
      <path d="M91 27 L140 13 L140 35 L91 47 Z" fill="#2350d2" />
      <circle cx="46" cy="25" r="4.2" fill="#fff" opacity="0.95" />
      <path d="M53 25.5 L74 29.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
      {/* 화살표 띠 — 앞쪽 반: 왼쪽은 화살촉으로 끝나고, 오른쪽은 비스듬히 잘린다 */}
      <path d="M2 60 A86 26 0 0 0 56 84 L56 102 A86 26 0 0 1 2 78 Z" fill={band} />
      <path d="M55 70 L86 93 L55 115 Z" fill="#d3e0fb" />
      <path d="M174 60 A86 26 0 0 1 150 78 L150 96 A86 26 0 0 0 174 78 Z" fill={band} />
    </svg>
  )
}

/** 자산관리 — 끈으로 묶은 돈주머니(파우치) + 톱니바퀴(설정) 배지 */
function JarIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M13.3 5.2 q-2.3 0 -2.3 2.3 q0 1.7 1.6 2.3 h3.4 q1.6 -0.6 1.6 -2.3 q0 -2.3 -2.3 -2.3z" fill="#6d8cc9" />
      <path
        d="M8.5 10.8 q7.5 -2.6 15 0 q3 1.4 3 5.6 v5.2 a7.4 7.4 0 0 1 -7.4 7.4 h-6.2 a7.4 7.4 0 0 1 -7.4-7.4 v-5.2 q0 -4.2 3-5.6z"
        fill="#4c7ae0"
      />
      <circle cx="23" cy="23.5" r="6.4" fill="#c9d6f1" />
      <circle cx="23" cy="23.5" r="2.3" fill="none" stroke="#3f69c9" strokeWidth="1.3" />
      <path
        d="M23 19.3v1.3M23 26.4v1.3M18.8 23.5h1.3M25.9 23.5h1.3M19.9 20.4l.9.9M25.2 25.7l.9.9M19.9 26.6l.9-.9M25.2 21.3l.9-.9"
        stroke="#3f69c9"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** SOL메이트 포트폴리오 파이 — 노랑(우상단) / 파랑(우하단~하단, 최대) / 초록(좌측) 세 영역이 고르게 나뉜 원그래프 */
function PieIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 16 L16 5 A11 11 0 0 1 26.63 18.85 Z" fill="#f2c94c" />
      <path d="M16 16 L26.63 18.85 A11 11 0 0 1 6.47 21.5 Z" fill="#3fb4f2" />
      <path d="M16 16 L6.47 21.5 A11 11 0 0 1 16 5 Z" fill="#7ad36b" />
    </svg>
  )
}

/** 은행 추천 서비스 아이콘 15종 — 영상 아이콘 색·모양만 참고한 단순 도형.
 *  2차 겹쳐보기(42.8s) 실측: 원본 아이콘 잉크는 약 21-23 논리 크기 → 24 칸 viewBox 를 거의 꽉 채워(1-23) 그린다. */
function RecIcon({ kind }: { kind: RecKind }) {
  const body = (() => {
    switch (kind) {
      case 'pizza':
        return (
          <>
            {/* 비스듬한 조각: 끝이 왼쪽 아래, 크러스트가 오른쪽 위 호 */}
            <path d="M1.5 22.5 L8.8 1.6 Q18.8 3.6 23.2 15.2 Z" fill="#f7c84a" />
            <path d="M8.8 1.6 Q18.8 3.6 23.2 15.2 L20.4 16.1 Q16.6 6.8 9.7 4.4 Z" fill="#e8772e" />
            <circle cx="14" cy="10.2" r="2.6" fill="#e2453c" />
            <circle cx="8.6" cy="8.6" r="2" fill="#f2a0a0" />
            <circle cx="11.4" cy="15.6" r="2.3" fill="#e2453c" />
            <circle cx="17.2" cy="14.2" r="1.4" fill="#e2453c" />
            <circle cx="5.6" cy="15.6" r="1.5" fill="none" stroke="#3aa64b" strokeWidth="1.2" />
          </>
        )
      case 'book':
        return (
          <>
            <path d="M1.8 3.5 H10 Q12 3.5 12 5.5 V21 Q12 19.2 10 19.2 H1.8 Z" fill="#5b8ff5" />
            <path d="M22.4 3.5 H14 Q12 3.5 12 5.5 V21 Q12 19.2 14 19.2 H22.4 Z" fill="#2f6ff0" />
            <path d="M12 8 L13.2 11 L16.2 12.2 L13.2 13.4 L12 16.4 L10.8 13.4 L7.8 12.2 L10.8 11 Z" fill="#fff" />
          </>
        )
      case 'baseball':
        return (
          <>
            <circle cx="12" cy="12" r="11.4" fill="#e6e6ec" />
            <path d="M5.6 3 c3 4.6 3 13.4 0 18 M18.4 3 c-3 4.6 -3 13.4 0 18" fill="none" stroke="#e2453c" strokeWidth="1.3" strokeDasharray="1.8 1.3" />
          </>
        )
      case 'loan':
        return (
          <>
            <path d="M6.4 2 H15.8 L13.8 7.4 H8.4 Z" fill="#7aa2ee" />
            <path d="M7 7.4 H15.2 C19 10.8 19.5 15 19.5 18.6 A5 5 0 0 1 14.5 23.6 H7.5 A5 5 0 0 1 2.5 18.6 C2.5 15 3.2 10.8 7 7.4 Z" fill="#5b8def" />
            <text x="10.6" y="18.6" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">
              W
            </text>
            <path d="M18 19.6 L21.4 23" stroke="#8c8f99" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16.2" cy="17.8" r="3.5" fill="#f4f5f8" stroke="#8c8f99" strokeWidth="1.2" />
          </>
        )
      case 'bulb':
        return (
          <>
            <circle cx="12.2" cy="8.9" r="8.4" fill="#f6d448" />
            <rect x="7.6" y="14.6" width="9.2" height="7" rx="0.8" fill="#5b5f68" />
            <rect x="7.6" y="14.6" width="9.2" height="2.4" fill="#7c808a" />
            <path d="M13.4 4.4 L9.8 10 H13 L11 14" fill="none" stroke="#f29a2e" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
          </>
        )
      case 'plane':
        return (
          <>
            <path d="M10.5 9.5 L2 14.6 V16.6 L10.5 14.2 Z M13.5 9.5 L22 14.6 V16.6 L13.5 14.2 Z" fill="#6c62ee" />
            <path d="M10.4 3.2 Q12 0.6 13.6 3.2 V19.4 L16.2 21.4 V23.2 L12 22 L7.8 23.2 V21.4 L10.4 19.4 Z" fill="#a59ef7" />
          </>
        )
      case 'shield':
        return (
          <>
            <path d="M12 1.4 L22 4.5 V11.6 C22 17.6 17.8 21.5 12 23.3 C6.2 21.5 2 17.6 2 11.6 V4.5 Z" fill="#4f8ef5" />
            <path d="M12 1.4 L22 4.5 V11.6 C22 17.6 17.8 21.5 12 23.3 Z" fill="#2f6fe8" />
            <text x="12" y="16.4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
              S
            </text>
          </>
        )
      case 'shoe':
        return (
          <>
            {/* 비스듬히 앞으로 기운 운동화 + 흰 밑창 줄 + 뒤쪽 속도선 */}
            <path d="M1.2 16.8 C1.2 14 2.8 12.6 5.4 12 L8.6 11.2 L14.6 4.4 Q16.2 3 17.8 4.2 L20.4 6.8 Q21.6 8.4 20.1 10 L12.4 18.4 Q11.4 19.6 9.6 19.6 H2.8 Q1.2 19.6 1.2 18 Z" fill="#4d86f7" />
            <path d="M1.2 18.2 H10.2 L19.6 9 L20.8 10.2 L11.4 20.6 H2.8 Q1.2 20.6 1.2 19.2 Z" fill="#2c5fd6" />
            <path d="M1.6 18.6 H10.4 L19.8 9.4" fill="none" stroke="#e9eefb" strokeWidth="0.9" />
            <path d="M9.4 11.6 L11.6 12.4 M11 9.8 L13.2 10.6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M15.6 18.6 H22.6 M13.8 21.2 H19.2" stroke="#6b7280" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )
      case 'people':
        return (
          <>
            <circle cx="12.2" cy="5.1" r="3.8" fill="#f9d2c0" />
            <path d="M11 23 Q11 15.6 17 15.6 Q23 15.6 23 23 Z" fill="#f4a54f" />
            <path d="M1 23 Q1 15.6 7 15.6 Q13 15.6 13 23 Z" fill="#ef8a2c" />
            <circle cx="7" cy="13.2" r="3.6" fill="#f9d2c0" />
            <circle cx="17" cy="13.2" r="3.6" fill="#f9d2c0" />
          </>
        )
      case 'exchange':
        return (
          <>
            <path d="M12 0.9 A11.1 11.1 0 0 0 3.6 19.3" fill="none" stroke="#4fb9f0" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M1.6 16.6 L3.6 19.6 L6.6 17.8" fill="none" stroke="#4fb9f0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 23.1 A11.1 11.1 0 0 0 20.4 4.7" fill="none" stroke="#2f6ff0" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M22.4 7.4 L20.4 4.4 L17.4 6.2" fill="none" stroke="#2f6ff0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="12" cy="12" r="6.3" fill="#4a4f5c" />
            <text x="12" y="15.4" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">
              $
            </text>
          </>
        )
      case 'otp':
        return (
          <>
            <rect x="5.1" y="0.8" width="14.4" height="22.4" rx="1.6" fill="#8e929b" />
            <rect x="5.1" y="2.6" width="14.4" height="18.8" fill="#c4c7ce" />
            <circle cx="9" cy="12" r="1.2" fill="#fff" />
            <circle cx="12.3" cy="12" r="1.2" fill="#fff" />
            <circle cx="15.6" cy="12" r="1.2" fill="#fff" />
          </>
        )
      case 'coupon':
        return (
          <>
            <path d="M0.5 5.1 H16.3 V18.9 H0.5 Z" fill="#5b8ff5" />
            <path d="M17.9 5.1 H23.5 V18.9 H17.9 V14 A2 2 0 0 0 17.9 10 Z" fill="#2f6ff0" />
            <path d="M8 8.2 L9.2 10.7 L11.9 11 L9.9 12.8 L10.4 15.5 L8 14.2 L5.6 15.5 L6.1 12.8 L4.1 11 L6.8 10.7 Z" fill="#fff" />
          </>
        )
      case 'envelope':
        return (
          <>
            <path d="M2 8.2 L12 1 L22 8.2 V21.4 H2 Z" fill="#5a5f6b" />
            <rect x="5.4" y="4.2" width="13.2" height="10.4" fill="#4cc464" />
            <text x="12" y="12.2" textAnchor="middle" fontSize="7" fontWeight="800" fill="#2b6b3a">
              W
            </text>
            <path d="M2 9.6 L12 15.6 L22 9.6 V21.4 H2 Z" fill="#e6e8ef" />
          </>
        )
      case 'calendar':
        return (
          <>
            <rect x="1.6" y="2.6" width="19.8" height="19.2" rx="0.8" fill="#e4e6ee" />
            <rect x="1.6" y="2.6" width="19.8" height="3.6" fill="#5b8ff5" />
            <path d="M5.4 1 V3.4 M17.6 1 V3.4" stroke="#5b8ff5" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="18.6" cy="17.8" r="4.6" fill="#2f6ff0" />
            <path d="M16.2 17.8 h4.6 m-1.9-1.9 L20.8 17.8 l-1.9 1.9" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )
      case 'phone':
        return (
          <>
            <rect x="5.1" y="0.4" width="14.4" height="22.6" rx="1.6" fill="#8e929b" />
            <rect x="5.1" y="2.2" width="14.4" height="19" fill="#c4c7ce" />
            <text x="12.3" y="15.2" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">
              W
            </text>
            <circle cx="18.9" cy="18.4" r="4.6" fill="#2f6ff0" />
            <path d="M16.5 18.4 h4.6 m-1.9-1.9 L21.1 18.4 l-1.9 1.9" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )
    }
  })()
  return (
    <svg className="sol-fin-bank__grid-icon" viewBox="0 0 24 24" aria-hidden="true">
      {body}
    </svg>
  )
}
