// SolProductDiscover — 모든상품(상품 탭) 메가메뉴 > 발견 탭 루트(v2). '/product'(기본 랜딩)와 '/product/discover' 둘 다
//   이 컴포넌트(SolProductDiscoverRoutes.ts).
//
//   ■ 구성(공용 v2 컴포넌트 — API 는 각 파일 머리 주석)
//     <SolProductTitleBar/>                       비-sticky 56.25 (24 → 80.25)
//     <SolProductSubTabs active="discover" sticky/>  54.5 (80.25 → 134.75), 붙어도 발견은 검정(stuckTone 기본 'black' — 영상
//                                                 74.5·79.95초 서브탭·상태바 (0,0,0)). 발견엔 타일 그리드·sticky 칩 줄이 없다.
//     서브탭 밑 푸른 띠(이 화면 몫)               sticky · 흐름 공간 0 · 내용 뒤 — 서브탭 밑변에 매달려 같이 붙는다(스크롤 0 에서
//                                                 134.75~331, 붙은 뒤 78.5~274.75 — B~G 화면 양옆 열이 같은 띠)
//     검색 줄(이 화면 몫)                         '✦ 어떤 상품을 찾으세요?' + 그라데이션 테두리 검색창(누른 적 없음 → 비활성 버튼)
//     <SolProductSection look="discover"/> × 5    특화 ZONE · 요즘 내 관심사는?(wrap 칩 + 판 그룹 + 맨 아이콘 그룹) ·
//                                                 내 또래 인기상품(more 칩 줄 + 순위 행) · 한번에 끝내는 통합 금융 · 상품 비교하기
//   치수 근거(영상 초 + 실측)는 CSS 주석. 기준 프레임 = 정지 구간 채널별 중앙값(tools/sol_video.py ref):
//     A #1259–#1268(72.21–72.76초, 맨 위) · B #1308–#1312(74.36초) · C #1328–#1333(75.26초) · D #1349–#1352(76.48초) ·
//     E #1374–#1376(77.85초) · F #1394–#1395(78.88초) · G #1417–#1418(79.95초, 맨 아래) · H #1438–#1441(80.69초, 맨 위로 되돌아옴).
//
//   ■ 데이터: megamenu_data/discover.json 원문(20개 항목, 6개 블록) 그대로. 영상과 다른 곳 없음(이름·부제·순서 모두 74.5·75.5·
//     76.8·78.0·79.0·79.95초 프레임 글과 같다). 줄바꿈은 섹션 v2 가 글 칸 폭으로 정한다(72.0초 'SOL LINK' 부제 '…은행·증권 /
//     통합계좌', '신한라이프 / 신한슈퍼SOL라이프스위칭저축 / 보험(무배당)', 75.5초 '…신한SOL처음해외여 / 행보험' = wrap 'char').
//
//   ■ 그림(spec/product-discover.assets.json — 영상 정지 구간 크롭 · 중립 대체)
//     크롭(SolArt 키 <img {...solArtImg(key)} />): 검색 반짝임·돋보기, 특화 ZONE 타일 2, 행 '>', 관심사 칩 아이콘 4, 판 타일 3,
//     맨 아이콘(EZ) 1, 통합 금융 타일 4, 상품 비교 타일 2.
//     중립(mask — 비교에서 뺀다): zone-welcome(은행 로고 동전) · cmp-card(카드 위 은행 로고) · chip-retire(사람 얼굴) · with-airone
//     (카드 앞면). SolProductDiscoverNeutral.tsx 의 <DiscoverNeutralArt name/>(React SVG, 크기는 인라인 — 섹션 타일 칸의 `> svg` 30x30
//     규칙을 타지 않는다)를 쓴다. public/sol/product-discover/<이름>.svg 는 같은 데이터의 정적 사본(SolArt 레지스트리·대조표용, 화소 같음).
//     with-airone 띠는 검증 1라운드 뒤 이 썸네일(75.26–75.90초)의 열 프로파일로 다시 잡았다(NeutralData 주석).
//     또래 칩 줄 '⌄' 는 ChipRow v2 가 공용 크롭 'product-shared.chip-more' 로 그린다(그림 prop 없음 — 발견 자리에서도 그 크롭과
//     구간 중앙값 차 1.01–1.45, ChipRow 머리 주석). 탭 크롭 'product-discover.peer-more' 는 그 prop 이 생기면 넣는다.
//
//   ■ 동작(영상 72–82초에 실제로 일어난 것만)
//     - 세로 스크롤·플링: 타이틀 바가 밀려 나가고 서브탭(과 밑의 푸른 띠)이 붙는다. 80.05–80.69초 맨 위로 되돌아간 것도 손가락
//       플링이다(81.0초 기준 템플릿 맞춤: 80.3초 어긋남 0, 80.7초부터 0, 80.8초 화면 = 72.5초 화면 평균 차 0.78) — 보통 스크롤로
//       재현된다. 그 사이 80.4–80.5초 맨 위 가장자리 안드로이드 늘어남(아래로 갈수록 더 내려감, 80.4초: 검색 제목 +1.25 · 특화 ZONE
//       제목 +5.0 · 1행 +6.25 · 3행 +9.4)과 79.55–79.68초 맨 아래 늘어남만 웹 스크롤에서 재현할 수 없다.
//     - 81.25초 서브탭 '입출금' 탭(81.3초 밑줄 → 81.4초 뼈대) → /product/deposit(SolProductSubTabs 가 이동).
//     - 칩: 72–82초에 칩을 누른 프레임이 없다(74.0–77.5초 '여행' · '입출금' 은 같은 흰 알약 그대로) → 선택된 칩까지 모두 비활성
//       (aria-disabled · onClick 없음 · 누르는 동안 흐려짐 없음). 선택 표시(active)는 그대로다.
//     - 검색창·타이틀 바 아이콘·'⌄' 는 누른 적 없음 → 비활성 버튼(공용 컴포넌트가 aria-disabled). 행은 비내비게이션.
//     - 만들지 않은 것: 71.24–71.84초 로딩 뼈대 · 71.76초 그림 늦게 뜨는 프레임(전환 중 화면). 73.1–73.4초 스크롤 중 타이틀 바가
//       내용의 절반 속도로 올라가고 서브탭이 그 위를 덮는 시차(73.2초 타이틀 −18 · 내용 −36, 73.3초 −35 · −70 frame px — 입출금 탭
//       82.8초도 같음)는 공용 SolProductTitleBar/레이아웃 몫이라 sharedComponentRequests 로 넘겼다(정지 화면 8개에는 영향 없음).
import './SolProductDiscover.css'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection, { type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'
import { DiscoverNeutralArt } from './SolProductDiscoverNeutral.tsx'

/** 크롭 그림(SolArt 키) — 슬롯(타일 48 · 맨 24 · 칩 20 · 행 '>' 24)이 자리를 정한다. 중립 칸은 <DiscoverNeutralArt/> */
function art(k: SolArtKey) {
  return <img {...solArtImg(k)} />
}

/** 화면 루트(.sol-product-discover, position:relative)의 화면 원점 — 스크롤 0 에서 상태바 밑 (0, 24). 검색 줄 크롭 두 개는
 *  기준 프레임의 화면 절대 상자라 이 원점 기준으로 놓는다(루트 윗변 = 24 − 정수 scrollTop 이라 늘 정수 → 소수 자리는 transform). */
const ROOT_ORIGIN = { x: 0, y: 24 } as const

/* ───────────────────────── 데이터 (megamenu_data/discover.json 원문) ───────────────────────── */

/** 특화 ZONE(3) — 72.0초 */
const SPECIAL_ZONE: SolProductItem[] = [
  { icon: art('product-discover.zone-sollink'), name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은 은행·증권 통합계좌' },
  { icon: <DiscoverNeutralArt name="zone-welcome" />, name: '슈퍼SOL 웰컴 정기예금', subtitle: '2천만원까지, 슈퍼SOL 회원은 모두 우대' },
  {
    icon: art('product-discover.zone-switch'),
    name: '신한라이프 신한슈퍼SOL라이프스위칭저축보험(무배당)',
    subtitle: '내 삶의 변화에 맞춰,보장도 바꾸세요',
  },
]

/** 요즘 내 관심사는? 칩 — '여행' 이 선택된 채로 보였고(74.0–77.5초 같은 흰 알약) 72–82초에 칩을 누른 프레임이 없다 → 선택된
 *  '여행' 까지 다섯 개 모두 비활성(aria-disabled · onClick 없음 — 누르는 동안 흐려짐 0.85 도 없다). '여행' 은 active 라 흰 알약 그대로 */
const INTEREST_CHIPS: SolProductChip[] = [
  { key: 'travel', label: '여행', icon: art('product-discover.chip-travel'), disabled: true },
  { key: 'health', label: '건강', icon: art('product-discover.chip-health'), disabled: true },
  { key: 'wealth', label: '재테크', icon: art('product-discover.chip-wealth'), disabled: true },
  { key: 'realestate', label: '부동산', icon: art('product-discover.chip-realestate'), disabled: true },
  { key: 'retire', label: '은퇴', icon: <DiscoverNeutralArt name="chip-retire" />, disabled: true },
]

/** '여행' 하위그룹 1 — 여행 준비 필수템 모음(3), 밝은 안쪽 판(74.5·75.5초) */
const TRAVEL_PREP: SolProductItem[] = [
  { icon: art('product-discover.panel-soltravel'), name: 'SOL트래블', subtitle: '여행 상품/서비스 한 번에 챙기기' },
  { icon: art('product-discover.panel-travelstock'), name: '여행 테마 주식', subtitle: '여행 관련 주식 정보부터 관련 종목까지 추천' },
  { icon: art('product-discover.panel-golf'), name: '해외 골프 예약하기', subtitle: '해외 골프장 검색 및 실시간 예약을 간편하게' },
]

/** '여행' 하위그룹 2 — 함께하면 좋은 상품(2), 맨 아이콘 24 + 파란 회사명 접두어(75.5초) */
const TRAVEL_WITH: SolProductItem[] = [
  {
    icon: <DiscoverNeutralArt name="with-airone" />,
    name: '신한카드 Air One 신한카드',
    nameAccent: '신한카드',
    subtitle: '쓸때마다 항공사 마일리지 적립되는',
  },
  {
    icon: art('product-discover.with-eztravel'),
    name: '신한EZ손해보험 신한SOL처음해외여행보험',
    nameAccent: '신한EZ손해보험',
    wrap: 'char',
    subtitle: '신한카드 결제시 총 보험료 10% 할인',
  },
]

/** 내 또래 인기상품 칩 — '입출금' 이 선택된 채로 보였고(76.48초) 누른 칩이 없다 → 선택된 '입출금' 까지 모두 비활성.
 *  오른쪽 '⌄' 는 ChipRow more(비활성) */
const PEER_CHIPS: SolProductChip[] = [
  { key: 'deposit', label: '입출금', disabled: true },
  { key: 'savings', label: '저축', disabled: true },
  { key: 'card', label: '카드', disabled: true },
  { key: 'loan', label: '대출', disabled: true },
]

/** '입출금' 순위(5) — 76.0–77.5초. 4·5위 부제가 같은 것은 앱 글 그대로(77.5·78.0·79.6초 세 프레임 확인, JSON notes) */
const PEER_DEPOSIT: SolProductItem[] = [
  { rank: 1, name: '신한 주거래 우대통장(저축예금)', subtitle: '급여도 생활거래도 우대받는 주거래통장' },
  { rank: 2, name: '쏠편한 입출금통장', subtitle: '조건없는 수수료 면제' },
  { rank: 3, name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은 은행·증권 통합계좌' },
  { rank: 4, name: '신한 땡겨요페이 통장', subtitle: '하루만 맡겨도 두둑한 이자' },
  { rank: 5, name: '한달愛(애)저금통', subtitle: '하루만 맡겨도 두둑한 이자' },
]

/** 한번에 끝내는 통합 금융(4) — 77.5–78.5초 */
const INTEGRATED_FINANCE: SolProductItem[] = [
  { icon: art('product-discover.integ-oneclick'), name: '원클릭투자추천', subtitle: '신한금융그룹 투자전문가의 투자상품 추천' },
  { icon: art('product-discover.integ-newacct'), name: '계좌신규서비스', subtitle: '입출금통장, 카드, 증권계좌를 한번에 같이' },
  { icon: art('product-discover.integ-stock'), name: '주식 정기투자 자문서비스', subtitle: '손쉬운 투자 추천 챌린지' },
  { icon: art('product-discover.integ-eats'), name: 'Eats More 포인트 재테크', subtitle: '포인트 적립, 혜택 더모아' },
]

/** 상품 비교하기(3) — 79.0–79.95초 */
const COMPARE_PRODUCTS: SolProductItem[] = [
  { icon: art('product-discover.cmp-savings'), name: '예적금', subtitle: '내게 맞는 예적금 비교' },
  { icon: art('product-discover.cmp-loan'), name: '대출', subtitle: '내게 맞는 대출 비교' },
  { icon: <DiscoverNeutralArt name="cmp-card" />, name: '카드', subtitle: '내게 맞는 카드 비교' },
]

/** 세 화살표 섹션 공용 '>' — 72.0초 특화 ZONE 2행 크롭(product-discover.row-chev, 다른 두 섹션 79.0·79.95초에서도 같은 자리) */
const ROW_CHEV = art('product-discover.row-chev')

/** 칩이 모두 비활성이라 선택은 바뀌지 않는다 — ChipRow 는 disabled 칩에 onClick 을 달지 않으므로 이 함수는 불리지 않는다 */
function ignoreChip() {}

export default function SolProductDiscover() {
  return (
    <div className="sol-screen sol-product-page sol-product-discover">
      <SolProductTitleBar />
      <SolProductSubTabs active="discover" sticky />
      {/* 서브탭 밑에 매달린 푸른 띠(흐름 공간 0, 내용 뒤) — CSS 주석 */}
      <div className="sol-product-discover__glow" aria-hidden="true" />

      {/* ───────── 검색 줄 (누른 적 없음 — 입력·검색 없는 표시용 비활성 버튼) ───────── */}
      <div className="sol-product-discover__search">
        <h2 className="sol-product-discover__search-title">
          <img {...solArtImg('product-discover.search-sparkle', { origin: ROOT_ORIGIN })} />
          어떤 상품을 찾으세요?
        </h2>
        <button type="button" className="sol-product-discover__search-box" aria-disabled="true" aria-label="상품 검색">
          <span className="sol-product-discover__search-placeholder">올리브영 혜택 통장은?</span>
          <img {...solArtImg('product-discover.search-magnifier', { origin: ROOT_ORIGIN })} />
        </button>
      </div>

      {/* ───────── 발견 카드 5개 ───────── */}
      <div className="sol-product-discover__cards">
        <SolProductSection look="discover" title="특화 ZONE" chevronIcon={ROW_CHEV} items={SPECIAL_ZONE} />

        <SolProductSection
          look="discover"
          title="요즘 내 관심사는?"
          chevron={false}
          chips={
            <SolProductChipRow
              variant="wrap"
              chips={INTEREST_CHIPS}
              active="travel"
              onSelect={ignoreChip}
              ariaLabel="관심사"
            />
          }
          groups={[
            { label: '여행 준비 필수템 모음', variant: 'panel', items: TRAVEL_PREP },
            { label: '함께하면 좋은 상품', iconVariant: 'bare', items: TRAVEL_WITH },
          ]}
        />

        <SolProductSection
          look="discover"
          title="내 또래 인기상품"
          chevron={false}
          chips={<SolProductChipRow more chips={PEER_CHIPS} active="deposit" onSelect={ignoreChip} ariaLabel="또래 인기상품 종류" />}
          items={PEER_DEPOSIT}
        />

        <SolProductSection look="discover" title="한번에 끝내는 통합 금융" chevronIcon={ROW_CHEV} items={INTEGRATED_FINANCE} />

        <SolProductSection look="discover" title="상품 비교하기" chevronIcon={ROW_CHEV} items={COMPARE_PRODUCTS} />
      </div>
    </div>
  )
}
