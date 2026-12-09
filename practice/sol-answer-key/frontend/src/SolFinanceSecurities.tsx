// SolFinanceSecurities — 금융 탭 > 증권 하위 탭 루트 ('/finance/securities', 탭바 있음).
//   영상에서 증권 세그먼트가 활성인 구간은 57.0~61.0초 한 번뿐(57.5초 로딩 스켈레톤, 58.0초부터 실제 콘텐츠).
//   기준 프레임(576x1280 물리 = 논리 360x800 의 1.6배):
//     - 위쪽: 58.5초(58.0~58.5초 프레임 전부 같은 스크롤 위치·같은 픽셀로 확인).
//     - 아래쪽: 60.2초 — 60.5초 프레임은 안드로이드 오버스크롤 '늘어남(stretch)' 효과가 걸린 상태라
//       (카드2 제목→마지막 면책 줄 간격이 60.2/60.8초는 525~527물리인데 60.5초만 535물리) 세로 간격 실측에서 제외.
//   화면 구성(영상 그대로, 위→아래): 금융 머리(제목 + ✦ + 검색메뉴) → 공용 서브탭(증권 활성)
//     → 증권계좌 개설 카드(달력 일러스트 + '증권계좌 만들고/공모주 신청 준비할까요?' + [증권계좌 만들기])
//     → 카드 배경 없는 연금ETF 홍보 줄(제목 2줄 + 파란 링크 + 3D 캔들 일러스트)
//     → '증권 추천서비스' 카드(2열 x 3행) → 신한투자증권 제공 푸터(엠블럼+워드마크, 안내문, 면책문구). 여기가 스크롤 끝.
//   개인정보: 이 화면에는 사람 이름·계좌번호·금액이 하나도 없다(회사명·서비스명·고정 안내문뿐).
//   상호작용: 영상에서 확인된 건 세그먼트 전환(공용 컴포넌트)뿐 — 나머지 버튼·링크는 장식용(onClick 없음).
//   SVG 는 전부 viewBox 를 '영상 물리 픽셀' 단위로 잡고(원점 = 그 그림의 영상 속 왼쪽 위), CSS 폭/높이를
//   물리/1.6 논리 px 로 준다 — 영상 프레임에서 잰 좌표를 그대로 옮겨 적기 위함. 각 좌표 근거는 해당 함수 주석.
import './SolFinanceSecurities.css'
import SolFinanceSubTabs from './SolFinanceSubTabs.tsx'
// 영상 프레임에서 직접 벡터화(색 군집 → 윤곽선 추적)한 그림들. 각 SVG 는 1단위 = 영상 물리 1px, 원점 = 아래 표기한
// 영상 좌표 상자의 왼쪽 위 — 손으로 다시 그린 도형보다 겹쳐보기 오차가 확실히 작았던 것만 이 방식으로 바꿨다
// (주식검색·주식순위 두 아이콘은 손그림 쪽이 겹쳐보기 오차가 더 작아 아래 SecGridIcon 에 그대로 둠).
import secBrand from './assets/sec/brand.svg'
import secCalendar from './assets/sec/calendar.svg'
import secCandles from './assets/sec/candles.svg'
import secCoupon from './assets/sec/coupon.svg'
import secExchange from './assets/sec/exchange.svg'
import secIpo from './assets/sec/ipo.svg'
import secOrder from './assets/sec/order.svg'
import secSearchMenu from './assets/sec/searchmenu.svg'
import secSparkle from './assets/sec/sparkle.svg'

type SecKind = 'order' | 'coupon' | 'search' | 'rank' | 'exchange' | 'ipo'

/** 증권 추천서비스 — 영상 순서 그대로 6개(왼→오, 위→아래) */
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
          {/* ✦ 58.5초 x443~479 · 검색메뉴 x509~547, y69~105 물리 */}
          <img className="sol-fin-sec__hicon sol-fin-sec__hicon--sparkle" src={secSparkle} alt="" />
          <img className="sol-fin-sec__hicon sol-fin-sec__hicon--search" src={secSearchMenu} alt="" />
        </div>
      </header>

      <div className="sol-fin-sec__subtabs">
        <SolFinanceSubTabs active="securities" />
      </div>

      <div className="sol-fin-sec__body">
        {/* ───────────── 증권계좌 개설 카드 ───────────── */}
        <section className="sol-fin-sec__card sol-fin-sec__onboard">
          {/* 58.5초 x220~358, y306~420 물리 */}
          <img className="sol-fin-sec__illust" src={secCalendar} alt="" />
          <h2 className="sol-fin-sec__onboard-title">
            증권계좌 만들고
            <br />
            공모주 신청 준비할까요?
          </h2>
          <span className="sol-fin-sec__cta" aria-hidden="true">
            증권계좌 만들기
          </span>
        </section>

        {/* ───────────── 연금ETF 홍보 (카드 배경 없음) ───────────── */}
        <section className="sol-fin-sec__etf">
          <div className="sol-fin-sec__etf-text">
            <span className="sol-fin-sec__etf-title">
              연금계좌에서도 ETF
              <br />
              투자할 수 있어요!
            </span>
            <span className="sol-fin-sec__etf-link">
              연금ETF 투자하기
              <Chevron />
            </span>
          </div>
          {/* 58.5초 x398~524, y752~876 물리 */}
          <img className="sol-fin-sec__candles" src={secCandles} alt="" />
        </section>

        {/* ───────────── 증권 추천서비스 ───────────── */}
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
          {/* 엠블럼 + 워드마크 한 덩어리 — 60.2초 x28~228, y836~878 물리 */}
          <img className="sol-fin-sec__footer-brand" src={secBrand} alt="신한투자증권" />
          {/* 줄바꿈 위치는 영상 그대로 고정(60.2초: 안내문 1줄 + 면책문구 3줄) */}
          <p className="sol-fin-sec__footer-text">
            신한투자증권에서 제공하는 화면입니다.
            <br />
            신한투자증권에서 제공하는 투자정보는 고객의 투자판단을 위한
            <br />
            단순 참고용일 뿐, 제안 및 권유 종목 추천을 위해 작성된 것은
            <br />
            아닙니다.
          </p>
        </footer>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 ───────────────────────── */

/** 링크 '>' — 58.5초 x195~202, y852~864 물리, 2물리 획 */
function Chevron() {
  return (
    <svg className="sol-fin-sec__chevron" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="2.5 2 8 8 2.5 14" />
    </svg>
  )
}

/** 영상에서 벡터화한 그리드 아이콘(44x44 물리 상자: 왼쪽 열 x46, 오른쪽 열 x300, 위 = 행 중심 - 22, 60.2초 기준) */
const SEC_TRACED: Partial<Record<SecKind, string>> = {
  order: secOrder,
  coupon: secCoupon,
  exchange: secExchange,
  ipo: secIpo,
}

/** 증권 추천서비스 아이콘 — 같은 44x44 물리 상자. 주식검색·주식순위는 60.2초 프레임을 픽셀 단위로 따라 그린 손그림
    (벡터화본보다 겹쳐보기 오차가 작았음: 주식검색 6.2 vs 8.0, 주식순위 5.2 vs 5.3 평균 절대차). 색 실측:
    주식검색 바탕 (230,230,244) 클립·은행 (74,82,96) · 주식순위 띠 (31,105,255) 몸통 (101,155,253) 아래테 (56,103,202).
    2차 겹쳐보기 감사로 두 군데 보정: 주식검색 클립은 기준 프레임보다 살짝 크고 진했어서 폭/높이를 줄이고
    옅게 했다. 주식순위는 기준 프레임이 아래 모서리가 둥글고 아래쪽이 하드엣지 띠가 아니라 부드러운 그림자라,
    아래 두 모서리만 둥글게 하고(패스로 분리) 하드엣지 띠 대신 투명도 그라데이션 그림자로 바꿨다. */
function SecGridIcon({ kind }: { kind: SecKind }) {
  const traced = SEC_TRACED[kind]
  if (traced) return <img className="sol-fin-sec__grid-icon" src={traced} alt="" />
  return (
    <svg className="sol-fin-sec__grid-icon" viewBox="0 0 44 44" aria-hidden="true">
      {kind === 'search' ? (
        <>
          <rect x="6" y="6.5" width="28.5" height="35" rx="1" fill="#e6e6f4" />
          <rect x="14.6" y="4.8" width="12.2" height="4.8" rx="0.8" fill="#575f70" />
          <polygon points="20 15.8 27.6 20.6 12.4 20.6" fill="#4a5260" />
          <rect x="15.2" y="20.6" width="2.2" height="7" fill="#4a5260" />
          <rect x="19.2" y="20.6" width="2.2" height="7" fill="#4a5260" />
          <rect x="23.2" y="20.6" width="2.2" height="7" fill="#4a5260" />
          <rect x="13.6" y="27.5" width="13.6" height="2.4" fill="#4a5260" />
        </>
      ) : (
        <>
          <defs>
            <linearGradient id="secRankShadow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1b3f8a" stopOpacity="0" />
              <stop offset="100%" stopColor="#15316e" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            d="M4.5 9 H41 V32.5 Q41 36.5 37 36.5 H8.5 Q4.5 36.5 4.5 32.5 Z"
            fill="#659bfd"
          />
          <path d="M4.5 10.2 Q4.5 9 5.7 9 H39.8 Q41 9 41 10.2 V14 H4.5 Z" fill="#1f69ff" />
          <path
            d="M4.5 27 H41 V32.5 Q41 36.5 37 36.5 H8.5 Q4.5 36.5 4.5 32.5 Z"
            fill="url(#secRankShadow)"
          />
        </>
      )}
    </svg>
  )
}
