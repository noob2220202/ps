// SolFinanceSecurities — 금융 탭 > 증권 하위 탭 루트 ('/finance/securities', 탭바 있음).
//   영상 약 58~61.3초(카드 탭 푸터가 끝나는 57초 직후부터, 세그먼트가 보험으로 바뀌는 61.6초 직전까지 —
//   최초의 거친 2초 간격 프레임만으로는 스크롤 위치를 오판하기 쉬워, 그 구간을 0.5~1초 단위로 다시
//   추출해 재생 순서 그대로 확인함: 58s→59s→59.5s→60s→60.5s→61s→61.3s) 기준 픽셀 충실 재현.
//   이 데모 계정은 증권계좌가 없어 화면 전체가 온보딩/교차판매뿐이고(공모주 신청 유도 CTA, 연금ETF 홍보,
//   추천서비스 그리드, 제공사 푸터), 보유 종목·평가금액 같은 개인 자산 수치는 전혀 없음 — 이 화면은
//   privacy banlist 에 새로 추가할 항목이 없다(회사명·상품명·일반 홍보문구만).
//   실제 상호작용이 영상으로 확인된 건 세그먼트 서브탭 전환(공용 컴포넌트 담당)뿐 — 그 외 모든 버튼·링크는
//   장식용(onClick 없음, SolFinanceBank/Card 와 같은 "조용히 무시" 관례, 대상 화면 전부 이번 배치 범위 밖).
//   색은 영상 프레임(59/59.5/60초, 576x1280 = 논리 360x800 의 1.6배)을 PIL 로 직접 샘플링 — 자세한 근거는
//   SolFinanceSecurities.css 머리 주석 참고.
import './SolFinanceSecurities.css'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'

type SecKind = 'order' | 'coupon' | 'search' | 'rank' | 'exchange' | 'ipo'

/** 증권 추천서비스 — 영상 순서 그대로 6개(짝수라 은행/카드 그리드와 달리 마지막 줄도 2열 꽉 참) */
const SEC_RECOMMEND: readonly { label: string; kind: SecKind }[] = [
  { label: '주문내역', kind: 'order' },
  { label: '투자쿠폰함', kind: 'coupon' },
  { label: '주식검색', kind: 'search' },
  { label: '주식순위', kind: 'rank' },
  { label: '환전신청', kind: 'exchange' },
  { label: '공모주일정', kind: 'ipo' },
]

export default function SolFinanceSecurities() {
  return (
    <div className="sol-screen sol-fin-sec">
      <header className="sol-fin-sec__header">
        <h1 className="sol-fin-sec__title">금융</h1>
        <div className="sol-fin-sec__header-icons" aria-hidden="true">
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      <div className="sol-fin-sec__subtabs">
        <SolFinanceSubTabs active="securities" />
      </div>

      <div className="sol-fin-sec__body">
        {/* ───────────── 증권계좌 온보딩 (이 데모 계정은 증권계좌 미보유) ───────────── */}
        <section className="sol-fin-sec__card sol-fin-sec__onboard">
          <NotebookIcon />
          <h2 className="sol-fin-sec__onboard-title">
            증권계좌 만들고
            <br />
            공모주 신청 준비할까요?
          </h2>
          <span className="sol-fin-sec__cta" aria-hidden="true">
            증권계좌 만들기
          </span>
        </section>

        {/* ───────────── 연금ETF 홍보 (카드 배경 없음, 은행 탭 '나의 퇴직연금' 과 같은 레이아웃) ───────────── */}
        <section className="sol-fin-sec__etf">
          <div className="sol-fin-sec__etf-text">
            <span className="sol-fin-sec__etf-title">
              연금계좌에서도 ETF
              <br />
              투자할 수 있어요!
            </span>
            <span className="sol-fin-sec__etf-link">
              연금ETF 투자하기 <Chevron />
            </span>
          </div>
          <CandlestickIcon />
        </section>

        {/* ───────────── 증권 추천 서비스 (스크롤 끝 직전) ───────────── */}
        <section className="sol-fin-sec__card sol-fin-sec__recommend">
          <h2 className="sol-fin-sec__card-title">증권 추천서비스</h2>
          <ul className="sol-fin-sec__grid">
            {SEC_RECOMMEND.map((item) => (
              <li key={item.kind} className="sol-fin-sec__grid-item">
                <SecGridIcon kind={item.kind} />
                <span className="sol-fin-sec__grid-label">{item.label}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── 신한투자증권 제공 푸터 (스크롤 끝) ───────────── */}
        <footer className="sol-fin-sec__footer">
          <div className="sol-fin-sec__footer-brand">
            <SwanMarkIcon />
            <span>신한투자증권</span>
          </div>
          <p className="sol-fin-sec__footer-caption">신한투자증권에서 제공하는 화면입니다.</p>
          <p className="sol-fin-sec__footer-disclaimer">
            신한투자증권에서 제공하는 투자정보는 고객의 투자판단을 위한 단순 참고용일 뿐, 제안 및 권유 종목 추천을 위해 작성된 것은 아닙니다.
          </p>
        </footer>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 (단순 도형 — 실제 로고·일러스트를 그대로 베끼지 않는다) ───────────────────────── */

function Chevron() {
  return (
    <svg className="sol-fin-sec__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

/** 온보딩 카드 일러스트 — 파란 표지 수첩(넘어간 페이지 2장 + 표지의 작은 'S' 백조 마크), 영상 속
    공모주 안내 아이콘을 베끼지 않은 단순화 버전. 표지 파랑은 실측 (1,98,253)≈#0162fd → var(--sol-blue)
    와 사실상 동일해 재사용. */
function NotebookIcon() {
  return (
    <svg className="sol-fin-sec__notebook" viewBox="0 0 100 96" aria-hidden="true">
      <rect x="21" y="31" width="58" height="56" rx="7" fill="#dde4f3" transform="rotate(-7 50 59)" />
      <rect x="24" y="28" width="55" height="56" rx="7" fill="#eef2fb" transform="rotate(-2.5 51 56)" />
      <rect x="21" y="17" width="57" height="61" rx="9" fill="var(--sol-blue)" />
      <circle cx="49.5" cy="40" r="11" fill="rgba(255,255,255,0.16)" />
      <path d="M45 35.3c3.7-2 6.2.9 6.2 3 0 3.2-6.2 3.2-6.2 6.4 0 2.1 2.5 4.9 6.2 3" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  )
}

/** 연금ETF 캔들차트 — 적/청 4개 몸통 + 위아래 꼬리선. 색은 실측: 청 rgb(20,126,253)≈#147efd,
    적 rgb(243,83,84)≈#f35354 (t_59.5.png 캔들 영역 직접 샘플링, 둘 다 수십~수백 픽셀 단위로 반복 확인). */
function CandlestickIcon() {
  const bars: readonly { x: number; top: number; h: number; wickTop: number; wickBot: number; color: string }[] = [
    { x: 4, top: 20, h: 28, wickTop: 10, wickBot: 54, color: '#147efd' },
    { x: 24, top: 6, h: 40, wickTop: 0, wickBot: 52, color: '#f35354' },
    { x: 44, top: 22, h: 24, wickTop: 12, wickBot: 50, color: '#147efd' },
    { x: 61, top: 32, h: 16, wickTop: 24, wickBot: 54, color: '#f35354' },
  ]
  return (
    <svg className="sol-fin-sec__candles" viewBox="0 0 80 64" aria-hidden="true">
      {bars.map((b) => (
        <g key={b.x}>
          <line x1={b.x + 6} y1={b.wickTop} x2={b.x + 6} y2={b.wickBot} stroke={b.color} strokeWidth="2" strokeLinecap="round" />
          <rect x={b.x} y={b.top} width="12" height={b.h} rx="2.6" fill={b.color} />
        </g>
      ))}
    </svg>
  )
}

/** 증권 추천서비스 아이콘 6종 — t_60.png 의 2x3 그리드를 각 아이콘 타일 단위로 확대 샘플링해서 정한 색
    (SolFinanceSecurities.css 머리 주석 참고), 모양은 실제 아이콘을 참고한 단순 도형. */
function SecGridIcon({ kind }: { kind: SecKind }) {
  const body = (() => {
    switch (kind) {
      case 'order':
        return (
          <>
            <rect x="4" y="5" width="16" height="15" rx="2.4" fill="#e9eef8" />
            <rect x="4.2" y="5" width="15.6" height="4" fill="var(--sol-accent)" />
            <path d="M8 2.6v3.2M16 2.6v3.2" stroke="var(--sol-accent)" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M8.2 13.4l2.4 2.3 5.2-5.3" fill="none" stroke="#4b4f5c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )
      case 'coupon':
        return (
          <>
            <rect x="3" y="5" width="14.5" height="14" rx="3" fill="#6b9bfb" />
            <rect x="15.5" y="5" width="5.5" height="14" rx="2" fill="#2461f8" />
            <line x1="7.6" y1="15" x2="13.2" y2="9" stroke="#eef2fb" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="8.3" cy="9.6" r="1.3" fill="#eef2fb" />
            <circle cx="12.6" cy="14.3" r="1.3" fill="#eef2fb" />
          </>
        )
      case 'search':
        return (
          <>
            <rect x="4" y="3.6" width="16" height="17" rx="2.4" fill="#e9eef8" />
            <rect x="9" y="2" width="6" height="3" rx="1.3" fill="#3d4352" />
            <path d="M12 7.6 L17 10.4 V11.4 H7 V10.4 Z" fill="#4b4f5c" />
            <rect x="7.6" y="11.6" width="1.5" height="5.2" fill="#4b4f5c" />
            <rect x="11.2" y="11.6" width="1.5" height="5.2" fill="#4b4f5c" />
            <rect x="14.8" y="11.6" width="1.5" height="5.2" fill="#4b4f5c" />
            <rect x="7" y="16.9" width="10" height="1.4" fill="#4b4f5c" />
          </>
        )
      case 'rank':
        return (
          <>
            <rect x="3" y="7" width="18" height="12" rx="3" fill="#6b9bfb" />
            <rect x="3" y="7" width="18" height="3.6" rx="2" fill="#2461f8" />
          </>
        )
      case 'exchange':
        return (
          <>
            <path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3" fill="none" stroke="#5bd0e8" strokeWidth="2" strokeLinecap="round" />
            <path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3" fill="none" stroke="#2f6fff" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="5.3" fill="#3d4352" />
            <text x="12" y="15" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff">
              $
            </text>
          </>
        )
      case 'ipo':
        return (
          <>
            <path d="M6 4.5h9.2V21H6z" fill="#5bd0e8" />
            <path d="M15.2 7.6 19.5 10V21h-4.3z" fill="#2461f8" />
            <rect x="8" y="7.4" width="2" height="2" fill="#eef2fb" />
            <rect x="11.6" y="7.4" width="2" height="2" fill="#eef2fb" />
            <rect x="8" y="10.9" width="2" height="2" fill="#eef2fb" />
            <rect x="11.6" y="10.9" width="2" height="2" fill="#eef2fb" />
            <rect x="8" y="14.4" width="2" height="2" fill="#eef2fb" />
            <rect x="11.6" y="14.4" width="2" height="2" fill="#eef2fb" />
            <circle cx="17" cy="13.4" r="0.9" fill="#ffd45e" />
          </>
        )
    }
  })()
  return (
    <svg className="sol-fin-sec__grid-icon" viewBox="0 0 24 24" aria-hidden="true">
      {body}
    </svg>
  )
}

/** 푸터 'Ⓢ' 신한 그룹 공용 백조 마크 — 실제 로고를 베끼지 않은 원 안 S자 곡선(SolFinanceCard 의
    SwanMarkIcon 과 같은 모양 — 같은 그룹 계열사 제공 화면이라 같은 추상 마크를 공유하는 게 자연스럽다). */
function SwanMarkIcon() {
  return (
    <svg className="sol-fin-sec__footer-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 8c3-1.6 5 0.6 5 2.4 0 2.6-5 2.6-5 5.2 0 1.8 2 4 5 2.4" strokeLinecap="round" />
    </svg>
  )
}
