// SolProductLoan — 모든상품(상품 탭) 메가메뉴 > 대출 탭 루트 ('/product/loan', 하단 탭바 있음).
//   데이터 소스: megamenu_data/loan_a.json(신용9·주택자금5·자동차8, 영상 ~136.0-144.0s) +
//   megamenu_data/loan_b.json(갈아타기3·자산담보3·서민금융3·특화대출9·사업자11, 영상 ~134.8-154.0s) — 두
//   파일 모두 "읽어서" 화면만 만든다(재추출 없음). 총 51개 실 항목(9+5+8+3+3+3+9+11) + CTA성 카드 12개(섹션
//   헤더 숫자에서 제외, 패턴#1) + 탭 전체 공용 CTA 1개(사업자 대출 비교서비스, 어느 칩에도 속하지 않음).
//   이 영상 파일 자체가 이 빌드 세션 환경에 없어 프레임을 다시 열어보지 못했다 — 아이콘 색감 등 순수 시각
//   디테일은 두 JSON의 icon 설명 텍스트 + 이미 완성된 SolProductSection 의 18종 카테고리 아이콘(공유, 수정
//   금지)에 근거했다(매핑 사유는 각 배열 옆 줄 주석). 타이틀 바(모든상품 ⌄ + 장바구니/반짝임/검색) 수치는
//   공유 프리미티브 3개 파일의 머리 주석에 이미 기록된 72.0s 실측값을 그대로 재사용(SolProductDiscover/
//   Deposit/Savings 와 동일한 중복 구현 — 과제 지시대로 이 타이틀 바는 공유 계약 밖이라 9탭 화면이 각자 둔다).
//
//   중요 수정사항(loan_b 가 직접 재확인): 과제 지시·스카우팅 카탈로그가 가정한 "9개 칩(…+보증)"은 틀렸다.
//   실제 칩은 8개(갈아타기/신용/주택자금/자동차/자산담보/서민금융/특화대출/사업자)뿐이고, '보증'이 들어간
//   항목들은 사실 '사업자' 섹션 내부의 '담보' 서브그룹이다(사업자 11 = 신용 6 + 담보 5, 헤더 숫자와 정확히
//   일치). 이 파일은 loan_b 의 재확인된 8개를 그대로 쓴다 — 과제가 말한 "8개 필터칩" 숫자와도 일치.
//   (참고: 두 JSON 모두 frames_2s/ 파일명 산술에 유의미한 드리프트가 있어 못 믿을 근거라고 명시적으로
//   플래그했고, 전부 자체 ffmpeg -ss(post-input) 추출 + 교차검증으로 타임스탬프를 다시 잡았다 — 과제가 미리
//   경고한 것과 같은 이슈, 이미 두 추출 에이전트가 처리 완료.)
//
//   칩 8개 전부 영상에서 실제로 탭되어 각자의 리스트가 전수 확인됐다(과제 특이사항 지시 그대로) → disabled
//   칩 없이 SolProductChipRow 를 완전히 동작하는 필터로 쓴다: 칩 선택 = 그 칩의 섹션만 표시(다른 화면들의
//   "같은 리스트를 스크롤-스파이로 하이라이트"와 다름 — 대출 탭은 칩마다 완전히 다른 상품 리스트라 과제
//   지시가 명시한 "해당 칩의 섹션만 표시" 방식). 기본 선택 칩은 '갈아타기'(영상에서 탭 진입시 기본 선택).
//
//   구조(위→아래):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 스크롤하면 같이 사라짐(sticky 아님).
//     2. SolProductSubTabs(공용, 수정 금지) — 9개 카테고리 탭, sticky top:0.
//     3. SolProductChipRow(공용, 수정 금지) — 8개 대출 종류 필터 칩, 서브탭 바로 밑 sticky(top:61.6px, 서브탭
//        자연 높이 — SolProductDeposit 머리 주석의 같은 계산 재사용). disabled 없음, 8개 전부 동작.
//     4. 탭 전체 공용 CTA "사업자 대출 비교서비스"(loan_b.tabLevelCTA) — 어느 칩을 선택해도 항상 보인다(영상
//        에서 칩 목록 최상단에 고정으로 있던 요소, 특정 칩 섹션 소속이 아님). 공유 SolProductSection 의 cta
//        prop 은 "그 섹션 전용"이라 이 탭 전체용 카드는 이 화면이 직접 작은 카드로 그린다(섹션 카드와 같은
//        시각 언어: --sol-panel-bg, 44px 아이콘 타일, 트레일링 화살표 — 다른 화면 CTA 톤과 통일, 비내비게이션).
//     5. 선택된 칩의 섹션(SolProductSection, 공용) — 칩마다 완전히 다른 리스트로 교체.
//
//   섹션별 세부(괄호는 헤더 숫자, 전부 실측과 정확히 일치):
//     - 갈아타기(헤더에 숫자 없음, 영상 유일): CTA 없음(원본에도 없음), 3개 항목(전세대출/주택담보대출/
//       신용대출로 갈아타기 — 전부 금리/기간 줄 없이 2줄 카드).
//     - 신용(9): CTA 2개 병합(제목=1번째, rows=나머지) · 9개 항목은 원본이 '신한은행'(6)/'신한카드'(3)
//       두 공급자 서브헤딩으로 나뉘어 있으나 SolProductSection 에 서브그룹 슬롯이 없어(계약 그대로)
//       SolProductDeposit 이 이미 쓴 기법대로 섹션을 여러 번 호출해 서브헤딩을 각 호출의 title 로 표현
//       (첫 호출=헤더+CTA, items 비움 → 이어서 신한은행/신한카드 호출). 항목 1·2 만 배지(인기/NEW), 나머지는
//       없음(원본 그대로). 항목 1의 원본 부가 링크 2줄("직장인…15개 상품"/"한도조회")은 SolProductItem 에
//       그런 링크 줄 슬롯이 없어 생략(핵심 이름/부제만 유지, 지어내지 않음).
//     - 주택자금(5): CTA 3개 병합(원본이 같은 카드에 묶어 보여준 3장: 청년전세+일반전세+HUG전세보증보험 —
//       loan_a 가 'HUG전세보증보험' 타일을 "카드 묶음 패턴이 동일해 CTA로 판단, 확신은 플래그"라고 적어둔
//       그대로 CTA 로 반영) · 5개 항목은 '주택담보'(1)/'전세자금'(4) 서브헤딩, 신용 섹션과 같은 다회 호출 기법.
//     - 자동차(8): CTA 1개 · 영상에서 기본 6개만 보이고 '더보기' 탭 시 7-8번(전환대출 2종)까지 펼쳐짐 —
//       그 더보기/접기 토글을 로컬 상태로 재현(다른 화면들과 같은 기법, SolProductSection 에 토글 슬롯 없어
//       섹션 바로 밑에 별도 버튼).
//     - 자산담보(3): CTA 2개 병합 · 3개 항목은 '신한은행'(2)/'신한라이프'(1) 서브헤딩, 같은 다회 호출 기법.
//     - 서민금융(3): CTA 1개 · 3개 항목, 서브헤딩 없음(원본도 평문 리스트).
//     - 특화대출(9): CTA 없음(원본에도 없음) · 영상에서 기본 6개만 보이고 '더보기' 탭 시 7-9번(3개, loan_b가
//       최초엔 2개로 오인했다가 0.15s 단위 재검증으로 7번째 항목을 추가 발견해 9로 정정한 바로 그 3개)까지
//       펼쳐짐 — 자동차와 같은 더보기/접기 토글.
//     - 사업자(11): CTA 3개 병합 · 11개 항목은 '신용'(6)/'담보'(5) 서브헤딩(원본 자체의 내부 분류명, 대출
//       탭의 '신용' 칩과는 다른 스코프의 동명 레이블일 뿐 — 신용 섹션과 같은 다회 호출 기법.
//   아이콘: items[].icon 은 SolProductSection 내부 18개 카테고리 키 중 하나(새 아이콘 추가 없음, import 해서
//   참조만). 정확히 일치하는 범주가 없는 항목(예: 중금리/정부지원성 상품)은 금리 강조면 'percent', 일반
//   대출이면 'loan', 보증서/보안 심사형이면 'security' 로 가장 가까운 의미 범주에 매핑(매핑 사유는 각 배열
//   옆 줄 주석) — 249개 고유 비트맵 대신 재사용 아이콘을 쓰는 과제 지시#4 그대로.
//   상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·탭 전체 CTA 전부 onClick 없음(배지/
//   화살표는 장식용, 다른 화면들의 "조용히 무시" 관례와 동일).
//
//   스펙과 다르게 간 점(의도적 생략, 아래 보고에도 요약):
//     - 대출 탭 진입시 잠깐 보이는 "8칩 2행 아이콘 그리드 → 가로 스크롤 필 로우로 접힘" 1회성 입장 애니메이션
//       (loan_a/b 공통 관찰)은 공유 프리미티브(SolProductChipRow)가 그런 그리드 모드를 지원하지 않고, 다른
//       8개 탭 build 에이전트 중 이런 전환 애니메이션을 구현한 사례가 없어(SolProductDiscover/Deposit/Savings
//       전부 칩을 처음부터 가로 스크롤 필 로우로만 렌더) 이 파일도 동일하게 생략 — 칩은 항상 가로 스크롤 필
//       로우 상태로만 렌더한다(기능은 100% 동일, 1회성 장식 전환만 생략).
//   "지어내지 않은 것": 51개 항목 전부 두 JSON 에 실측 근거가 있는 이름/부제/금리/배지만 사용했고(추측 생성
//   없음), 상세 페이지·칩별 고유 상세 화면은 만들지 않았으며(패턴#2), 두 JSON 모두 "실제 개인 귀속 데이터
//   없음"으로 재확인했다(상품명/금리/제휴사명만 — 프로젝트 프라이버시 규칙상 치환 대상 아님).
import './SolProductLoan.css'
import { useState } from 'react'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductCta, SolProductItem } from './SolProductSection.tsx'

type LoanChipKey = 'switch' | 'credit' | 'housing' | 'car' | 'asset' | 'welfare' | 'special' | 'biz'

/** 8개 필터 칩 — loan_b 가 재확인한 순서(영상의 2행 아이콘 그리드/가로 스크롤 필 로우 순서와 동일),
 *  전부 영상에서 탭되어 리스트가 확인됐으므로 disabled 없음(과제 이 탭 전용 특이사항 지시 그대로) */
const LOAN_CHIPS: SolProductChip[] = [
  { key: 'switch', label: '갈아타기' },
  { key: 'credit', label: '신용' },
  { key: 'housing', label: '주택자금' },
  { key: 'car', label: '자동차' },
  { key: 'asset', label: '자산담보' },
  { key: 'welfare', label: '서민금융' },
  { key: 'special', label: '특화대출' },
  { key: 'biz', label: '사업자' },
]

/* ───────────────────────── 갈아타기 3 (헤더 숫자 없음·CTA 없음, 원본 그대로) ───────────────────────── */
const SWITCH_ITEMS: SolProductItem[] = [
  { icon: 'home', name: '전세대출', subtitle: '더 나은 조건으로 전세대출 갈아타기' },
  { icon: 'home', name: '주택담보대출', subtitle: '더 나은 조건으로 주택담보대출 갈아타기' }, // 원본 아이콘은 금고/볼트 일러스트(범주 없음) — 주택 담보 대출이라 'home'
  { icon: 'loan', name: '신용대출', subtitle: '더 나은 조건으로 신용대출 갈아타기' }, // 신용 칩의 게이지/체크 아이콘과 같은 계열 — 범주엔 없어 일반 'loan'
]

/* ───────────────────────── 신용 9 ('신한은행'6 + '신한카드'3 서브헤딩) ───────────────────────── */
const CREDIT_CTA: SolProductCta = {
  title: '내게 맞는 신용대출 찾기',
  rows: [{ label: '신한은행 신용대출 한 번에 조회' }, { label: '금융사별 신용대출 비교' }, { label: '지금 제일 유리한 대출은?' }],
}

const CREDIT_SHINHAN_BANK_ITEMS: SolProductItem[] = [
  { icon: 'loan', name: '통합신용대출', subtitle: '간단하게 조회하는 신용대출', badge: '인기' }, // 그라디언트 게이지 아이콘, 범주 없어 일반 신용대출 'loan'
  { icon: 'percent', name: '슈퍼SOL중금리대출', subtitle: '소득증빙이 어려운 중저신용 청년, 주부도 신청 가능 · 최대 2천만원 연 5.5% ~ 6.9%', badge: 'NEW' }, // '중금리' 명시 — 금리 강조
  { icon: 'forex', name: 'SOL 글로벌론', subtitle: 'SOL글로벌론 · 최대 5천만원 연 11.26% ~ 14.0%' }, // 지구본 아이콘 — 해외/글로벌 느낌 가장 가까운 'forex'
  { icon: 'pension', name: '신한 기초연금 비상금대출', subtitle: '기초연금 수급자라면 쉽고 빠르게 · 최대 50만원 연 0.1%' }, // 연금 수급자 전용
  { icon: 'pension', name: '신한 연금 대출', subtitle: '연금수급자라면 쉽고 빠르게 · 최대 1억원 연 5.6% ~ 6.85%' },
  { icon: 'card', name: '쏠편한 포켓론 (소액 새희망 홀씨)', subtitle: '긴급소액자금 서류없이 빠르게 · 최대 5백만원 연 7.37% ~ 8.37%' }, // 원본 아이콘이 카드/지갑
]

const CREDIT_SHINHAN_CARD_ITEMS: SolProductItem[] = [
  { icon: 'card', name: '단기카드대출', subtitle: '갑자기 현금이 필요할 때 간편하게 이용해보세요' }, // 현금서비스, rate 줄 없음(원본 확인)
  { icon: 'card', name: '장기카드대출', subtitle: '목돈이 필요할 때, 중도상환수수료 없이 간편하게' }, // 카드론, rate 줄 없음(원본 확인)
  { icon: 'card', name: '일부결제금액이월약정(리볼빙)', subtitle: '매달 결제금액을 원하는 만큼 나누어 내세요' }, // 리볼빙, rate 줄 없음(원본 확인)
]

/* ───────────────────────── 주택자금 5 ('주택담보'1 + '전세자금'4 서브헤딩) ───────────────────────── */
const HOUSING_CTA: SolProductCta = {
  title: '청년 맞춤 전세대출 찾기',
  rows: [
    { label: '복잡한 전세대출, 청년 맞춤으로' },
    { label: '내게 맞는 전세대출 찾기' },
    { label: '지금 내게 필요한 신한은행 전세대출은?' },
    { label: 'HUG전세보증보험' },
    { label: '내 전세보증금 지키기' },
  ],
}

const HOUSING_MORTGAGE_ITEMS: SolProductItem[] = [{ icon: 'home', name: '주택담보대출', subtitle: '전국 모든주택, 내집마련의 첫걸음 · 최대 10억원 연 4.45% ~ 6.09%' }]

const HOUSING_JEONSE_ITEMS: SolProductItem[] = [
  { icon: 'home', name: '쏠편한 전세대출(주택금융공사)', subtitle: '간편하고 저렴한 전세대출이 필요할 때 · 최대 2.22억원 연 4.49% ~ 5.93%' },
  { icon: 'home', name: '쏠편한 전세대출(주택도시보증)', subtitle: '전세반환보증이 필요할 때 · 최대 4.5억원 연 4.48% ~ 5.93%' },
  { icon: 'home', name: '쏠편한 전세대출(서울보증보험)', subtitle: '전세대출 한도가 많이 필요할 때 · 최대 5억원 연 4.5% ~ 5.74%' },
  { icon: 'home', name: '버팀목 전세대출 일반가구', subtitle: '주택도시기금, 무주택자, 주거안정 · 최대 2.5억원 연 1.0% ~ 3.5%' }, // 원본 아이콘은 나무/새싹, 범주 없어 주택자금이라 'home'
]

/* ───────────────────────── 자동차 8 (preview 6 + 더보기 → 7-8번 공개, 서브헤딩 없음) ───────────────────────── */
const CAR_CTA: SolProductCta = {
  title: '내 차 대출 찾기',
  rows: [{ label: '어떤 차를 살 예정인가요?' }],
}

const CAR_ITEMS: SolProductItem[] = [
  { icon: 'car', name: 'MY CAR 신차 대출(현금입금방식)', subtitle: '신차(현금), 10년 분할상환 · 최대 6천만원 연 5.4% ~ 6.41%' },
  { icon: 'car', name: 'MY CAR 신차 대출(신한카드 결제방식)', subtitle: '신차(카드), 최대 100만원 캐시백 · 최대 6천만원 연 5.4% ~ 6.41%' },
  { icon: 'car', name: 'MY CAR 중고차 대출(현금입금방식)', subtitle: '중고차(현금), 5년분할상환 · 최대 4천만원 연 5.4% ~ 6.41%' },
  { icon: 'car', name: 'MY CAR 신용대출 2.0', subtitle: '구입, 전환, 10년 분할상환 · 최대 7천만원 연 5.91% ~ 6.61%' },
  { icon: 'car', name: '그린 MY CAR 대출(현금입금방식)', subtitle: '친환경차, 10년 분할상환 · 최대 6천만원 연 5.4% ~ 6.41%' },
  { icon: 'car', name: '그린 MY CAR 대출(신한카드 결제방식)', subtitle: '친환경차, 최대 100만원 캐시백 · 최대 6천만원 연 5.4% ~ 6.41%' },
  { icon: 'car', name: 'MY CAR 신차 전환대출', subtitle: '할부 전환, 10년 분할상환 · 최대 6천만원 연 5.4% ~ 6.41%' }, // '더보기' 공개분
  { icon: 'car', name: 'MY CAR 중고차 전환대출', subtitle: '할부 전환, 5년 분할상환 · 최대 4천만원 연 5.4% ~ 6.41%' }, // '더보기' 공개분
]
const CAR_PREVIEW_COUNT = 6

/* ───────────────────────── 자산담보 3 ('신한은행'2 + '신한라이프'1 서브헤딩) ───────────────────────── */
const ASSET_CTA: SolProductCta = {
  title: '내게 맞는 대출 찾기',
  rows: [{ label: '딱! 질문 3개로 찾는 담보대출' }, { label: '금융사별 담보대출 비교' }, { label: '지금 제일 유리한 대출은?' }],
}

const ASSET_BANK_ITEMS: SolProductItem[] = [
  { icon: 'invest', name: '펀드담보대출', subtitle: '펀드로 쉽고 간편하게 · 최대 2천만원 연 4.91% ~ 4.91%' }, // 원본 아이콘이 캔들차트
  { icon: 'savings', name: '예금담보대출', subtitle: '예금/적금/청약/신탁으로 빠르고 간편하게 · 최대 2억원 예적금 금리 + 1.00%' },
]

const ASSET_LIFE_ITEMS: SolProductItem[] = [
  { icon: 'insurance', name: '신한라이프 보험계약대출', subtitle: '보험계약으로 대출 받고, 보장 혜택 유지' }, // rate 줄 없음(원본 4개 프레임에서 재확인)
]

/* ───────────────────────── 서민금융 3 (서브헤딩 없음) ───────────────────────── */
const WELFARE_CTA: SolProductCta = {
  title: '서민금융지원 대출 찾기',
  rows: [{ label: '딱! 질문 3개로 찾는 서민금융지원 대출' }],
}

const WELFARE_ITEMS: SolProductItem[] = [
  { icon: 'loan', name: '쏠편한 새희망홀씨 대출', subtitle: '소득과 신용점수가 낮다면 · 최대 3천5백만원 연 5.74% ~ 8.74%' }, // 원본 아이콘이 꽃, 범주 없어 일반 'loan'
  { icon: 'percent', name: '쏠편한 사잇돌 중금리 대출', subtitle: '최대 5년 분할상환, 간편한 신청 · 최대 2천만원 연 8.11% ~ 8.71%' }, // '중금리' 명시 — 금리 강조
  { icon: 'loan', name: '쏠편한 햇살론 Youth', subtitle: '취업준비생, 사회초년생 맞춤 대출 · 최대 12백만원 연 1.9% 또는 연 4.0%' }, // 원본 아이콘이 해, 범주 없어 일반 'loan'
]

/* ───────────────────────── 특화대출 9 (preview 6 + 더보기 → 7-9번 공개, CTA 없음·서브헤딩 없음) ───────────────────────── */
const SPECIAL_ITEMS: SolProductItem[] = [
  { icon: 'gift', name: '신한 쏠가전 대출', subtitle: '가전제품 구매할 목돈이 필요할 때 · 최대 500만원 연 7.19% ~ 9.2%' }, // 가전제품 구매 — 소비성 혜택 테마 'gift'
  { icon: 'loan', name: '신한 My플러스 대출', subtitle: '보증보험 협약회사 직원, 비대면 전용 · 최대 보증보험 증권 발급 금액 범위내 연 5.29% ~ 6.6%' },
  { icon: 'car', name: 'MY TAXI 행복대출', subtitle: '개인택시, 생활안정자금, 보증서담보 · 최대 6천만원 연 6.01% ~ 6.61%' }, // 택시(차량) 담보
  { icon: 'home', name: '그린리모델링 이차보전대출', subtitle: '에너지 성능개선 공사비 대출 이자지원 · 최대 30백만원 연 5.86% ~ 6.56%' }, // 원본 아이콘이 집
  { icon: 'security', name: '서울보증보험증권 담보대출', subtitle: '보증보험 협약회사 직원 전용 · 최대 보증보험 증권 발급 금액 범위내 연 4.41% ~ 6.5%' }, // 보증보험 증권 — 'security'
  { icon: 'security', name: '군인생활안정자금대출', subtitle: '국군재정관리단 대출추천서가 있다면 마이너스 통장 가능 · 최대 8천만원 연 5.26% ~ 6.3%' }, // 원본 아이콘이 체크마크 군인 실루엣
  { icon: 'loan', name: '신한 상생 대환대출', subtitle: '신한저축은행에서 신한은행으로 갈아타기 · 최대 5천만원 연 8.99% ~ 9.2%' }, // '더보기' 공개분
  { icon: 'bank', name: '신한 상생대환대출2', subtitle: '저축은행 신용대출 대환 전용 · 최대 1억원 연 9.02% ~ 9.22%' }, // '더보기' 공개분, 원본 아이콘이 은행건물+환전화살표
  { icon: 'loan', name: '쏠편한 비상금 대출', subtitle: '재직, 소득서류 제출 필요 없는 마이너스통장 · 최대 3백만원 연 6.17% ~ 7.17%' }, // '더보기' 공개분
]
const SPECIAL_PREVIEW_COUNT = 6

/* ───────────────────────── 사업자 11 ('신용'6 + '담보'5 서브헤딩 — 원본 자체 내부 분류명) ───────────────────────── */
const BIZ_CTA: SolProductCta = {
  title: '신한은행 사업자대출로 갈아타기',
  rows: [
    { label: '더 나은 조건으로 신한은행 사업자대출 갈아타기' },
    { label: '내게 맞는 대출 찾기' },
    { label: '딱! 질문 3개로 찾는 사업자대출' },
    { label: '금융사별 사업자대출 비교' },
    { label: '지금 제일 유리한 대출은?' },
  ],
}

const BIZ_CREDIT_ITEMS: SolProductItem[] = [
  { icon: 'business', name: '신한 사업자대출 IN SOL', subtitle: '1년이상 된 사장님을 위한 대출 · 최대 5천만원 연 6.47% ~ 10.11%' },
  { icon: 'business', name: '신속한 전문직 사업자대출', subtitle: '1년이상 된 전문직 사업자 대출 · 최대 5천만원 연 6.27% ~ 10.11%' },
  { icon: 'business', name: '땡겨요 사업자 대출', subtitle: "개업 6개월 이상, '땡겨요' 사장님 · 최대 3천만원 연 5.54% ~ 8.64%" },
  { icon: 'business', name: '신한 사업자대출 IN 네이버페이', subtitle: '네이버페이로 대출 비교하고 신청하기 · 최대 5천만원 연 6.47% ~ 10.11%' },
  { icon: 'business', name: '신한 사업자대출 IN 토스', subtitle: '토스로 대출 비교하고 신청하기 · 최대 5천만원 연 6.47% ~ 10.11%' },
  { icon: 'business', name: '신한 사업자대출 IN 카카오페이', subtitle: '카카오페이 사업자대출비교를 통해 신청 · 최대 5천만원 연 6.47% ~ 10.11%' },
]

const BIZ_COLLATERAL_ITEMS: SolProductItem[] = [
  { icon: 'security', name: '지역신용보증서 비대면 담보대출', subtitle: '보증한도 조회부터 신청까지 간편하게 · 최대 7천만원 연 4.57% ~ 5.35%' }, // 보증서 — 'security'
  { icon: 'business', name: '개인사업자 기업대출', subtitle: '제공 가능한 담보만 있으면 영업점 직원상담 · 최대 5억원 연 5.57% ~ 9.01%' },
  { icon: 'security', name: '신한 온택트 보증서대출', subtitle: '방문없이, 오늘 신청하고 오늘 받기 · 최대 3천만원 연 4.68%' }, // 보증서 — 'security'
  { icon: 'security', name: '신한 Easy-One 보증대출', subtitle: '1년이상 사장님, 보증서 담보대출 · 최대 1억원 연 5.09%' }, // 보증서 — 'security'
  { icon: 'business', name: '신한 소상공인 성장촉진 보증대출', subtitle: '지역신용재단보증서 담보 기업대출 · 최대 5천만원 연 5.76% ~ 6.79%' },
]

/** 탭 전체 공용 CTA(loan_b.tabLevelCTA) — 특정 칩 소속이 아니라 어느 칩을 봐도 항상 위에 보인다 */
const TAB_CTA_TITLE = '사업자 대출 비교서비스'
const TAB_CTA_SUB = '조회 한 번에 7개 금융사 대출 비교'

export default function SolProductLoan() {
  const [activeChip, setActiveChip] = useState<LoanChipKey>('switch')
  const [showAllCar, setShowAllCar] = useState(false)
  const [showAllSpecial, setShowAllSpecial] = useState(false)

  return (
    <div className="sol-screen sol-product-page sol-product-loan">
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-loan__header">
        <h1 className="sol-product-loan__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-loan__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      {/* ───────── 9탭 서브탭 (공유, sticky 래퍼는 이 화면이 감싼다) ───────── */}
      <div className="sol-product-loan__subtabs-sticky">
        <SolProductSubTabs active="loan" />
      </div>

      {/* ───────── 8개 대출 종류 필터 칩 (공유, 서브탭 바로 밑 sticky — 전부 활성, disabled 없음) ───────── */}
      <div className="sol-product-loan__chips-sticky">
        <SolProductChipRow
          chips={LOAN_CHIPS}
          active={activeChip}
          onSelect={(key) => setActiveChip(key as LoanChipKey)}
        />
      </div>

      <div className="sol-product-loan__body">
        {/* ───────── 탭 전체 공용 CTA (어느 칩이든 항상 보임, 비내비게이션) ───────── */}
        <div className="sol-product-loan__tab-cta">
          <span className="sol-product-loan__tab-cta-icon" aria-hidden="true">
            <ScaleIcon />
          </span>
          <span className="sol-product-loan__tab-cta-text">
            <span className="sol-product-loan__tab-cta-title">{TAB_CTA_TITLE}</span>
            <span className="sol-product-loan__tab-cta-sub">{TAB_CTA_SUB}</span>
          </span>
          <Chevron />
        </div>

        {/* ───────── 갈아타기 3 ───────── */}
        {activeChip === 'switch' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="갈아타기" items={SWITCH_ITEMS} />
          </section>
        )}

        {/* ───────── 신용 9 ───────── */}
        {activeChip === 'credit' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="신용" count={9} cta={CREDIT_CTA} items={[]} />
            <div className="sol-product-loan__subgroups">
              <SolProductSection title="신한은행" items={CREDIT_SHINHAN_BANK_ITEMS} />
              <SolProductSection title="신한카드" items={CREDIT_SHINHAN_CARD_ITEMS} />
            </div>
          </section>
        )}

        {/* ───────── 주택자금 5 ───────── */}
        {activeChip === 'housing' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="주택자금" count={5} cta={HOUSING_CTA} items={[]} />
            <div className="sol-product-loan__subgroups">
              <SolProductSection title="주택담보" items={HOUSING_MORTGAGE_ITEMS} />
              <SolProductSection title="전세자금" items={HOUSING_JEONSE_ITEMS} />
            </div>
          </section>
        )}

        {/* ───────── 자동차 8 (더보기/접기) ───────── */}
        {activeChip === 'car' && (
          <section className="sol-product-loan__card">
            <SolProductSection
              title="자동차"
              count={8}
              cta={CAR_CTA}
              items={showAllCar ? CAR_ITEMS : CAR_ITEMS.slice(0, CAR_PREVIEW_COUNT)}
            />
            <button
              type="button"
              className="sol-product-loan__more"
              aria-expanded={showAllCar}
              onClick={() => setShowAllCar((v) => !v)}
            >
              {showAllCar ? '접기' : '더보기'}
              <Chevron direction={showAllCar ? 'up' : 'down'} />
            </button>
          </section>
        )}

        {/* ───────── 자산담보 3 ───────── */}
        {activeChip === 'asset' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="자산담보" count={3} cta={ASSET_CTA} items={[]} />
            <div className="sol-product-loan__subgroups">
              <SolProductSection title="신한은행" items={ASSET_BANK_ITEMS} />
              <SolProductSection title="신한라이프" items={ASSET_LIFE_ITEMS} />
            </div>
          </section>
        )}

        {/* ───────── 서민금융 3 ───────── */}
        {activeChip === 'welfare' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="서민금융" count={3} cta={WELFARE_CTA} items={WELFARE_ITEMS} />
          </section>
        )}

        {/* ───────── 특화대출 9 (더보기/접기, CTA 없음) ───────── */}
        {activeChip === 'special' && (
          <section className="sol-product-loan__card">
            <SolProductSection
              title="특화대출"
              count={9}
              items={showAllSpecial ? SPECIAL_ITEMS : SPECIAL_ITEMS.slice(0, SPECIAL_PREVIEW_COUNT)}
            />
            <button
              type="button"
              className="sol-product-loan__more"
              aria-expanded={showAllSpecial}
              onClick={() => setShowAllSpecial((v) => !v)}
            >
              {showAllSpecial ? '접기' : '더보기'}
              <Chevron direction={showAllSpecial ? 'up' : 'down'} />
            </button>
          </section>
        )}

        {/* ───────── 사업자 11 ───────── */}
        {activeChip === 'biz' && (
          <section className="sol-product-loan__card">
            <SolProductSection title="사업자" count={11} cta={BIZ_CTA} items={[]} />
            <div className="sol-product-loan__subgroups">
              <SolProductSection title="신용" items={BIZ_CREDIT_ITEMS} />
              <SolProductSection title="담보" items={BIZ_COLLATERAL_ITEMS} />
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358,
   SolFinanceBank.tsx:206 과 동일, CartIcon/SparkleIcon/SearchMenuIcon 도형은 SolProductDiscover/Deposit/Savings
   와 같은 "모든상품" 타이틀 바 중복 구현) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolProductDeposit 의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' }) {
  const rotate = direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg
      className="sol-product-loan__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: rotate }}
      aria-hidden="true"
    >
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 6.5h2.2l1 11a1.8 1.8 0 0 0 1.8 1.6h8.6a1.8 1.8 0 0 0 1.78-1.52l1.12-7.08H7.1" />
      <circle cx="9.3" cy="20.3" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="16.6" cy="20.3" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  )
}

function SparkleIcon() {
  // SolFinanceBank/Card 의 "반짝임(AI)" 아이콘과 동일 계열 도형 — 공유 export 없어 로컬 재정의
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" />
    </svg>
  )
}

function SearchMenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 4.5 H20.5" />
      <path d="M3.5 11 H8" />
      <path d="M3.5 16.5 H7" />
      <circle cx="14.5" cy="13" r="4.5" />
      <path d="M18 16.5 L20.5 19" />
    </svg>
  )
}

/** 저울(대출 비교) — 탭 전체 공용 CTA 전용 아이콘("silver balance scale, W-coin/%-coin 양쪽 접시", loan_b
 *  tabLevelCTA 설명 기반 단순 플랫 SVG). 공유 18종 카테고리 아이콘과 별개(이 화면 전용 장식이라 그 팩토리에
 *  추가하지 않음 — SolProductSavings 의 캐러셀 전용 일러스트들과 같은 원칙) */
function ScaleIcon() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <rect x="20.8" y="8" width="2.4" height="22" rx="1.2" fill="#aab2c4" />
      <rect x="10" y="29" width="24" height="2.6" rx="1.3" fill="#aab2c4" />
      <path d="M9 16 H21 M23 16 H35" stroke="#aab2c4" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="21" r="6.2" fill="#4f7bfc" />
      <text x="9" y="23.6" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
        W
      </text>
      <circle cx="35" cy="21" r="6.2" fill="#19a893" />
      <text x="35" y="23.6" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">
        %
      </text>
    </svg>
  )
}
