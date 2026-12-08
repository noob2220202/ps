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
import { SOL_AMOUNT, SOL_NAME, SOL_SRC_ACCOUNT, SOL_SRC_BANK } from './SolData.ts'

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
                <span className="sol-fin-bank__account-name">입출금 [금융거래한도계좌1]SOL모임통장</span>
                <span className="sol-fin-bank__account-no">
                  {SOL_SRC_BANK} {SOL_SRC_ACCOUNT}
                  <CopyIcon />
                </span>
              </span>
              <GearIcon />
            </span>
            <span className="sol-fin-bank__balance">{SOL_AMOUNT}</span>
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
        <section className="sol-fin-bank__card">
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
        <section className="sol-fin-bank__card">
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
              <li key={item.kind} className="sol-fin-bank__grid-item">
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

/** 계좌 로고 — 원 안 추상 곡선(SolHome 의 AccountLogo 와 같은 원칙, 실제 은행 로고를 베끼지 않음) */
export function BankLogo({ className = 'sol-fin-bank__logo' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#1f6bff" />
      <path d="M10 12c2.5-3 7.5-3 10 0 2 2.4 0 4.6-2.5 4.6-3.2 0-5 1-5 3" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12.6" cy="21.2" r="1.3" fill="#fff" />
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
      <circle cx="12" cy="12" r="12" fill="#5f5a4c" />
      <path d="M12 5.5 l1.7 4 4.3.4 -3.3 2.8 1 4.2 -3.7-2.3 -3.7 2.3 1-4.2 -3.3-2.8 4.3-.4z" fill="#e0a92e" />
    </svg>
  )
}

/** 나의 퇴직연금 — 파란 지붕 건물 + 둘러싼 화살표 고리(단순 도형) */
function PensionIllust() {
  return (
    <svg className="sol-fin-bank__pension-illust" viewBox="0 0 84 60" aria-hidden="true">
      <ellipse cx="42" cy="38" rx="38" ry="13" fill="none" stroke="#9fc0ff" strokeWidth="5" opacity="0.55" />
      <rect x="24" y="16" width="36" height="30" rx="2" fill="#e9eef8" />
      <path d="M20 17 L42 6 L64 17 Z" fill="#2f6fff" />
      <rect x="22" y="15" width="40" height="5" rx="1" fill="#1f56d8" />
      <rect x="31" y="27" width="9" height="19" fill="#9fb6dc" />
      <rect x="45" y="26" width="9" height="8" fill="#9fb6dc" />
      <path d="M4 38 a38 13 0 0 0 30 12.6" fill="none" stroke="#5d93ff" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 46 l7 4.5 -6.5 5" fill="#5d93ff" />
    </svg>
  )
}

function JarIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="11" y="4" width="10" height="4" rx="1.5" fill="#6d8cc9" />
      <path d="M9 10 h14 a3 3 0 0 1 3 3 v11 a4 4 0 0 1 -4 4 H10 a4 4 0 0 1 -4-4 V13 a3 3 0 0 1 3-3z" fill="#4c7ae0" />
      <circle cx="22" cy="23" r="5" fill="#dfe6f5" />
      <path d="M20.2 23 h3.6 M22 21.2 v3.6" stroke="#4c7ae0" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function PieIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="#3fb4f2" />
      <path d="M16 16 V5 a11 11 0 0 1 11 11z" fill="#f2c94c" />
      <path d="M16 16 H27 a11 11 0 0 1 -7.6 10.5z" fill="#7ad36b" />
    </svg>
  )
}

/** 은행 추천 서비스 아이콘 15종 — 영상 아이콘 색·모양만 참고한 단순 도형 */
function RecIcon({ kind }: { kind: RecKind }) {
  const body = (() => {
    switch (kind) {
      case 'pizza':
        return (
          <>
            <path d="M4 7 L20 4 L9 21 Z" fill="#f6a43a" />
            <path d="M4 7 L20 4 L19 6.5 L5 9.2 Z" fill="#e2702b" />
            <circle cx="10" cy="11" r="1.4" fill="#e2453c" />
            <circle cx="13" cy="9" r="1.2" fill="#e2453c" />
            <circle cx="10.5" cy="15" r="1.1" fill="#e2453c" />
          </>
        )
      case 'book':
        return (
          <>
            <path d="M3 5 h7 a2 2 0 0 1 2 2 v13 a2 2 0 0 0 -2-2 H3z" fill="#4d86f7" />
            <path d="M21 5 h-7 a2 2 0 0 0 -2 2 v13 a2 2 0 0 1 2-2 h7z" fill="#3a72e8" />
            <path d="M12 8.5 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1-2.6 -2.6-1 2.6-1z" fill="#fff" />
          </>
        )
      case 'baseball':
        return (
          <>
            <circle cx="12" cy="12" r="9" fill="#f3f3f5" />
            <path d="M7 5.5 c2.5 3.5 2.5 9.5 0 13 M17 5.5 c-2.5 3.5 -2.5 9.5 0 13" fill="none" stroke="#e2453c" strokeWidth="1.3" strokeDasharray="1.6 1.2" />
          </>
        )
      case 'loan':
        return (
          <>
            <path d="M9 4 h6 l-1.5 3 h-3z" fill="#7aa2ee" />
            <path d="M8 8 h8 c3 3 4 6 4 9 a3 3 0 0 1 -3 3 H7 a3 3 0 0 1 -3-3 c0-3 1-6 4-9z" fill="#4d86f7" />
            <text x="11" y="17" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
              W
            </text>
            <circle cx="18" cy="18" r="3" fill="#fff" stroke="#4d86f7" strokeWidth="1.2" />
          </>
        )
      case 'bulb':
        return (
          <>
            <circle cx="12" cy="10" r="7" fill="#f6c843" />
            <rect x="9" y="16" width="6" height="5" rx="1" fill="#8c8f99" />
            <path d="M12.8 6 L10 11 h3 l-1.6 4" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
          </>
        )
      case 'plane':
        return <path d="M11 2.5 h2 l.6 7 7.4 4.2 v2 l-7.4-2 -.4 5 2.3 1.8 v1.5 L12 21 8.5 22 v-1.5 l2.3-1.8 -.4-5 -7.4 2 v-2 l7.4-4.2z" fill="#7b8cf5" />
      case 'shield':
        return (
          <>
            <path d="M12 2.5 l8 3 v6 c0 5 -3.5 8.6 -8 10 c-4.5-1.4 -8-5 -8-10 v-6z" fill="#3a7af2" />
            <text x="12" y="15.8" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
              S
            </text>
          </>
        )
      case 'shoe':
        return (
          <>
            <path d="M3 15 c3 0 5-2 6.5-6 l3 1 c0 2 2 3.5 5 4 c2 .3 3.5 1.5 3.5 3.5 V19 H3z" fill="#4d86f7" />
            <path d="M14 21 h6" stroke="#8c8f99" strokeWidth="1.4" strokeLinecap="round" />
          </>
        )
      case 'people':
        return (
          <>
            <circle cx="12" cy="6.5" r="3.2" fill="#f7c6a8" />
            <circle cx="6.5" cy="11" r="3" fill="#f7c6a8" />
            <circle cx="17.5" cy="11" r="3" fill="#f7c6a8" />
            <path d="M1.5 21 a5 5 0 0 1 10 0z M12.5 21 a5 5 0 0 1 10 0z" fill="#f08a3a" />
            <path d="M7 19 a5 5 0 0 1 10 0z" fill="#f5a052" />
          </>
        )
      case 'exchange':
        return (
          <>
            <path d="M4.5 12 a7.5 7.5 0 0 1 13 -5" fill="none" stroke="#4d86f7" strokeWidth="2" strokeLinecap="round" />
            <path d="M19.5 12 a7.5 7.5 0 0 1 -13 5" fill="none" stroke="#4d86f7" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="5.5" fill="#3d4352" />
            <text x="12" y="15" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">
              $
            </text>
          </>
        )
      case 'otp':
        return (
          <>
            <rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="#8c8f99" />
            <circle cx="9.5" cy="12" r="1" fill="#fff" />
            <circle cx="12" cy="12" r="1" fill="#fff" />
            <circle cx="14.5" cy="12" r="1" fill="#fff" />
          </>
        )
      case 'coupon':
        return (
          <>
            <path d="M2.5 6 h19 v4 a2 2 0 0 0 0 4 v4 h-19z" fill="#4d86f7" />
            <path d="M12 8.5 l1 2.1 2.3.3 -1.7 1.6 .4 2.3 -2-1.1 -2 1.1 .4-2.3 -1.7-1.6 2.3-.3z" fill="#fff" />
          </>
        )
      case 'envelope':
        return (
          <>
            <rect x="3" y="7" width="18" height="13" rx="1.5" fill="#f0f1f4" />
            <path d="M3 8 L12 3 L21 8 L12 14z" fill="#2fa45a" />
            <text x="12" y="11.5" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#fff">
              W
            </text>
          </>
        )
      case 'calendar':
        return (
          <>
            <rect x="3" y="4" width="17" height="16" rx="2" fill="#f0f1f4" />
            <rect x="3" y="4" width="17" height="4.5" rx="2" fill="#4d86f7" />
            <circle cx="18" cy="18" r="4" fill="#2f6fff" />
            <path d="M16 18 h4 m-1.6-1.6 L20 18 l-1.6 1.6" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )
      case 'phone':
        return (
          <>
            <rect x="5" y="2.5" width="12" height="19" rx="2.5" fill="#8c8f99" />
            <text x="11" y="14" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
              W
            </text>
            <circle cx="18" cy="18" r="4" fill="#2f6fff" />
            <path d="M16 18 h4 m-1.6-1.6 L20 18 l-1.6 1.6" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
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
