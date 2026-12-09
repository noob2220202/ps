// SolProductSection — 상품 탭(모든상품 메가메뉴) 9개 화면이 전부 재사용하는 "섹션" 블록.
//   헤더(제목 + 있으면 카운트) → 있으면 강조 CTA 카드(리스트 앞, 카운트 제외) → items 행 리스트.
//   249개 항목 전수 추출 JSON(megamenu_data/*.json)을 "읽어서" 각 탭 화면이 이 컴포넌트에 데이터만 넘긴다
//   — 이 파일 자체는 어느 탭의 실제 상품 데이터도 갖지 않는다(그건 각 탭 build 에이전트 몫).
//
//   스코프 결정(중요, 뒤따르는 8개 탭 build 에이전트 참고):
//     - 이 컴포넌트는 "카드처럼 보이는 바깥 테두리/배경/마진"을 스스로 칠하지 않는다. 영상에서 섹션의 바깥
//       틀이 탭마다 다르게 나타난다(발견 탭 72.0초: "특화 ZONE" 등 각 섹션이 좌우 12px 마진 + 둥근 모서리의
//       독립 카드, 카드 밖은 순검정(--sol-bg); 반면 입출금 탭 82-90초: 화면 전체가 처음부터 끝까지 여백 없는
//       네이비(#0a0f1c)이고 섹션은 그 위에 그냥 얹힌다, 개별 카드 테두리 없음). 즉 "섹션을 카드로 감쌀지"는
//       화면마다 다른 선택이라, SolFinanceBank/Card 의 `__card` 클래스처럼 각 탭 화면이 자기 CSS로 바깥 틀을
//       입힌다 — 이 컴포넌트는 그 안의 제목/카운트/CTA/행 서식만 담당.
//     - CTA 카드(cta prop)는 계약대로 title + 선택적 rows(짧은 줄들)만 받는다 — 영상엔 아이콘이 있는 CTA도
//       있었지만(예: 우리아이 통장 만들기 — 통장+아이 일러스트) 계약에 아이콘 필드가 없어 텍스트 전용으로
//       렌더한다. "1~3줄" 패턴은 rows 로 표현: 긴 부제 한 줄 = rows 1개, 로 2줄형 CTA(예: 대출 탭 "내게 맞는
//       대출 찾기" + "금융사별 OO대출 비교") = rows 2개.
//     - 헤더의 카운트는 영상에서(82.3초, "입출금 14") 배지/알약이 아니라 제목 뒤에 색만 다른 일반 텍스트로
//       나온다(추측 금지 — 실측 프레임 확인, 아래 CSS 머리 주석 근거) — pill 모양을 만들지 않고 강조색 텍스트로
//       렌더한다.
//     - items 행은 비내비게이션(패턴#2: 영상에 상세 페이지가 한 번도 안 나옴) — onClick 을 두지 않는다.
//       화살표(>)는 계약 문구("아이콘칩+이름+부제+뱃지+화살표")대로 항상 그린다(장식용, 다른 화면의 "조용히
//       무시" 관례와 동일 — 눌러도 반응 없음을 안다 해도 시각적 정합성을 위해 유지).
//
//   아이콘: 249개 각각 고유 비트맵 대신 ~18개 재사용 카테고리 아이콘(items[].icon 이 이 키 문자열)을 여기
//   내부에 둔다(과제 5번 지시). 영상에서 관찰되는 색감/형태 기반 단순 플랫 SVG — 키 목록:
//     bank(은행/입출금) · savings(저축/적금) · percent(금리 강조) · card(카드) · loan(대출) · home(주택담보)
//     · car(자동차담보) · business(사업자) · forex(외환) · invest(투자/주식) · fund(펀드/신탁)
//     · pension(퇴직연금) · insurance(보험/우산) · health(건강/의료보험) · family(어린이/가족 상품)
//     · gift(혜택/이벤트/쿠폰) · point(포인트/캐시백) · security(인증/보안)
//   목록에 없는 키나 icon 누락 시 'bank' 아이콘으로 안전하게 대체한다(기본값, 크래시 방지).
import './SolProductSection.css'

export interface SolProductCtaRow {
  label: string
}

export interface SolProductCta {
  title: string
  rows?: SolProductCtaRow[]
}

export interface SolProductItem {
  icon?: string
  name: string
  subtitle?: string
  badge?: string
}

export default function SolProductSection({
  title,
  count,
  cta,
  items,
}: {
  title: string
  count?: number
  cta?: SolProductCta
  items: SolProductItem[]
}) {
  return (
    <section className="sol-product-section">
      <header className="sol-product-section__head">
        <h2 className="sol-product-section__title">
          {title}
          {typeof count === 'number' && <span className="sol-product-section__count"> {count}</span>}
        </h2>
      </header>

      {cta && (
        <div className="sol-product-section__cta">
          <p className="sol-product-section__cta-title">{cta.title}</p>
          {cta.rows?.map((row, i) => (
            <p className="sol-product-section__cta-row" key={`${i}-${row.label}`}>
              {row.label}
            </p>
          ))}
        </div>
      )}

      <div className="sol-product-section__list">
        {items.map((item, i) => (
          <div className="sol-product-section__item" key={`${i}-${item.name}`}>
            <span className="sol-product-section__icon" aria-hidden="true">
              <CategoryIcon kind={item.icon} />
            </span>
            <span className="sol-product-section__body">
              <span className="sol-product-section__name-row">
                <span className="sol-product-section__name">{item.name}</span>
                {item.badge && <span className="sol-product-section__badge">{item.badge}</span>}
              </span>
              {item.subtitle && <span className="sol-product-section__subtitle">{item.subtitle}</span>}
            </span>
            <Chevron />
          </div>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── 화살표(>) — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358,
   SolFinanceBank.tsx:206 과 동일한 도형) ───────────────────────── */
function Chevron() {
  return (
    <svg
      className="sol-product-section__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

/* ───────────────────────── 카테고리 아이콘 (18종, 단순 플랫 SVG) ───────────────────────── */

function CategoryIcon({ kind }: { kind?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {categoryIconBody(kind)}
    </svg>
  )
}

function categoryIconBody(kind?: string) {
  switch (kind) {
    case 'savings':
      return (
        <>
          <path d="M12 7.3q-2-3-4.6-1.8q1 1.5 0.9 3" fill="#f06ea0" />
          <ellipse cx="12" cy="14" rx="9" ry="6.6" fill="#f06ea0" />
          <rect x="9.3" y="7.4" width="4.8" height="1.4" rx="0.6" fill="#c4487a" />
          <circle cx="17.3" cy="12.4" r="1" fill="#7a2e4a" />
          <rect x="5.5" y="19.2" width="2.1" height="2.6" rx="0.6" fill="#d85d93" />
          <rect x="15.4" y="19.2" width="2.1" height="2.6" rx="0.6" fill="#d85d93" />
        </>
      )
    case 'percent':
      return (
        <>
          <circle cx="12" cy="12" r="10" fill="#19a893" />
          <path d="M16 8 L8 16" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8.8" cy="9" r="1.9" fill="#fff" />
          <circle cx="15.2" cy="15" r="1.9" fill="#fff" />
        </>
      )
    case 'card':
      return (
        <>
          <rect x="2.3" y="4.2" width="19.4" height="14" rx="2.2" fill="#6a63f0" />
          <rect x="2.3" y="8.3" width="19.4" height="3" fill="#342f99" />
          <rect x="5.3" y="13" width="5" height="2" rx="0.6" fill="#c7c3ff" />
        </>
      )
    case 'loan':
      return (
        <>
          <circle cx="9.3" cy="14.2" r="7" fill="#f5b942" />
          <text x="9.3" y="17.3" textAnchor="middle" fontSize="7.2" fontWeight="800" fill="#7a5305">
            W
          </text>
          <path d="M13.8 11 L19.6 5.2 M19.6 5.2 H15.1 M19.6 5.2 V9.7" fill="none" stroke="#4f7bfc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'home':
      return (
        <>
          <path d="M12 3 L22 11 L20.4 12.9 L12 6 L3.6 12.9 L2 11 Z" fill="#c96f24" />
          <path d="M4.2 11.6 L12 5.4 L19.8 11.6 V21 H4.2 Z" fill="#f3903f" />
          <rect x="9.6" y="14" width="4.8" height="7" fill="#7a4a18" />
        </>
      )
    case 'car':
      return (
        <>
          <path d="M3 15.8 L4.9 10.8 Q5.6 9.2 7.3 9.2 H16.7 Q18.4 9.2 19.1 10.8 L21 15.8 Z" fill="#e2453c" />
          <rect x="1.8" y="15.4" width="20.4" height="3.2" rx="1.4" fill="#b8352e" />
          <path d="M7 10.4 H17 L18 13.6 H6Z" fill="#f4a6a0" />
          <circle cx="6.9" cy="18.8" r="2" fill="#26262a" />
          <circle cx="17.1" cy="18.8" r="2" fill="#26262a" />
        </>
      )
    case 'business':
      return (
        <>
          <path d="M2 9 L12 3 L22 9 Z" fill="#166b61" />
          <rect x="3" y="9" width="18" height="12" fill="#1f8f82" />
          <rect x="10" y="14" width="4" height="7" fill="#0c4a43" />
          <rect x="5.4" y="11.4" width="3.4" height="3.4" fill="#bdeee8" />
          <rect x="15.2" y="11.4" width="3.4" height="3.4" fill="#bdeee8" />
        </>
      )
    case 'forex':
      return (
        <>
          <path d="M12 2.5 A9.5 9.5 0 0 0 3 15" fill="none" stroke="#4fd1c5" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M1.6 12.3 L3 15.4 L6 13.7" fill="none" stroke="#4fd1c5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 21.5 A9.5 9.5 0 0 0 21 9" fill="none" stroke="#2f8ff0" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22.4 11.7 L21 8.6 L18 10.3" fill="none" stroke="#2f8ff0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="5.4" fill="#343c54" />
          <text x="12" y="15.2" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#fff">
            $
          </text>
        </>
      )
    case 'invest':
      return (
        <>
          <rect x="3" y="10" width="2.6" height="9" fill="#e2453c" />
          <path d="M4.3 6.2 V10 M4.3 19 V21" stroke="#e2453c" strokeWidth="1.3" />
          <rect x="9" y="5" width="2.6" height="13" fill="#2f6ff0" />
          <path d="M10.3 2.6 V5 M10.3 18 V21.4" stroke="#2f6ff0" strokeWidth="1.3" />
          <rect x="15" y="12" width="2.6" height="6" fill="#e2453c" />
          <path d="M16.3 9.2 V12 M16.3 18 V20.4" stroke="#e2453c" strokeWidth="1.3" />
        </>
      )
    case 'fund':
      return (
        <>
          <path d="M12 12 L12 2.5 A9.5 9.5 0 0 1 20.7 17.2 Z" fill="#f2c94c" />
          <path d="M12 12 L20.7 17.2 A9.5 9.5 0 0 1 4.3 17.2 Z" fill="#3fb4f2" />
          <path d="M12 12 L4.3 17.2 A9.5 9.5 0 0 1 12 2.5 Z" fill="#7ad36b" />
        </>
      )
    case 'pension':
      return (
        <>
          <circle cx="10.6" cy="6.6" r="3.8" fill="#f2b84c" />
          <path d="M3 21 Q3 13.2 10.6 13.2 Q18.2 13.2 18.2 21 Z" fill="#d99a2e" />
          <circle cx="18.6" cy="17.6" r="4.9" fill="#2b2f3d" stroke="#0f1727" strokeWidth="1" />
          <path d="M18.6 14.8 V17.8 L20.6 19" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )
    case 'insurance':
      return (
        <>
          <path d="M12 2.2 C6.7 2.2 2.5 6.3 2 11.3 H22 C21.5 6.3 17.3 2.2 12 2.2Z" fill="#2f8ff0" />
          <rect x="11.1" y="11" width="1.8" height="9.6" rx="0.9" fill="#1f4fa8" />
          <path d="M12.9 20.6 q0 2 -2.6 1.8" stroke="#1f4fa8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )
    case 'health':
      return (
        <>
          <path d="M12 20 C4 15 2 10.4 2 7.4 A4.6 4.6 0 0 1 12 6 A4.6 4.6 0 0 1 22 7.4 C22 10.4 20 15 12 20Z" fill="#f0566a" />
          <rect x="10.6" y="7.6" width="2.8" height="8" fill="#fff" />
          <rect x="7.6" y="10.6" width="8.8" height="2.8" fill="#fff" />
        </>
      )
    case 'family':
      return (
        <>
          <circle cx="8.6" cy="6.3" r="3.1" fill="#f9d2c0" />
          <path d="M2 21 Q2 13.6 8.6 13.6 Q15.2 13.6 15.2 21Z" fill="#4fa6e8" />
          <circle cx="17.4" cy="10.4" r="2.2" fill="#f9d2c0" />
          <path d="M13 21 Q13 15.6 17.4 15.6 Q21.8 15.6 21.8 21Z" fill="#2f7fd6" />
        </>
      )
    case 'gift':
      return (
        <>
          <path d="M11.2 6.4c-1.3-2.9-3.4-2.9-2.9-0.2z" fill="#8d8cf0" />
          <path d="M12.8 6.4c1.3-2.9 3.4-2.9 2.9-0.2z" fill="#8d8cf0" />
          <rect x="2.4" y="6.4" width="19.2" height="4" fill="#6364ff" />
          <rect x="2.4" y="10.4" width="19.2" height="11" fill="#9f9dfd" />
          <rect x="10.6" y="6.4" width="2.8" height="15" fill="#fdfdfd" />
        </>
      )
    case 'point':
      return (
        <>
          <ellipse cx="12" cy="18.4" rx="8" ry="2.6" fill="#d9a62a" />
          <ellipse cx="12" cy="15.5" rx="8" ry="2.6" fill="#f5c94a" />
          <ellipse cx="12" cy="12.6" rx="8" ry="2.6" fill="#ffdb6b" />
          <ellipse cx="12" cy="9.4" rx="8" ry="2.9" fill="#fff0c2" />
          <text x="12" y="11.3" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#8a5a12">
            P
          </text>
        </>
      )
    case 'security':
      return (
        <>
          <path d="M12 2 L21 5.4 V11.4 C21 16.8 17.2 20.3 12 22 C6.8 20.3 3 16.8 3 11.4 V5.4 Z" fill="#3a5bd9" />
          <path d="M12 2 L21 5.4 V11.4 C21 16.8 17.2 20.3 12 22 Z" fill="#2843b0" />
          <polyline points="7.6 12 10.4 14.8 16.4 8.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'bank':
    default:
      return (
        <>
          <path d="M12 2 L22 8 H2 Z" fill="#4f7bfc" />
          <rect x="3" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="8" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="13.3" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="18.6" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="2" y="20" width="20" height="2" rx="0.5" fill="#2f5bd6" />
        </>
      )
  }
}
