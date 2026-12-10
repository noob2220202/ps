// SolProductLoan — 모든상품(상품 탭) 메가메뉴 > 대출 탭 루트 ('/product/loan', 탭바 있음). 크롬 v2 + 섹션 v2(look='list').
//
//   영상: full_video.mp4 134.6초(대출 탭 진입, #2590)부터 158.6초(외환 탭을 누름)까지. 그 사이 손가락 조작은
//     (1) 아래로 끌기 여러 번 — 한 번에 약 315–345 px 를 0.3초 안에(프레임마다 내용 세로 이동량: 136.998초 82.5·83.1·65·51·32·16·7.5·2.5,
//         139.518초 12.5·107.5·46.9·63.1·…, 147.678초 73.8·88.8·69.4·…, 151.249초 72.5·83.8·69.4·… — 고르지 않은 첫 걸음과 끝의 되밀림(−3.1·
//         −1.2)이 손가락 끌기(프로그램 스크롤이면 고른 곡선) — scratch/tab-loan/v2/motion.py),
//     (2) 자동차 '더보기'(143.2초) · 특화대출 '더보기'(149.28초) 누름 — 스크롤 그대로 행이 늘어남,
//     (3) 맨 아래(154.6–154.9초)에서 맨 위로 빠르게 되돌림(155.0–156.8초 — 지나가는 섹션마다 칩이 따라 바뀜),
//     (4) 맨 위에서 서브탭 줄을 왼쪽 끝까지 밂(157.47–157.82초), 158.6초 '외환' 누름(서브탭 공용 동작) 뿐이다.
//   칩·타일·CTA·행·링크·'접기'는 한 번도 눌리지 않았다 → 보이되 비활성(같은 밝기, 클릭 무시). 칩 활성은 스크롤 위치로만 바뀐다(아래).
//
//   구조(위 → 아래, 스크롤 컨테이너 .sol-tab-layout__body 안):
//     SolProductTitleBar(비-sticky) → SolProductSubTabs sticky(남색 진행도 + 상태바) → SolProductChipRow sticky more(흐름 공간 0, 진행도 1 에서
//     나타남 — 135.663→135.713초) → SolProductTileGrid(타일 8 = 2줄 5+3, 비활성) → SolProductCarousel(1장 배너 '사업자 대출 비교서비스', 그림 =
//     중립 대체 + mask) → 갈아타기(afterBanner, 카운트 없음, CTA 박스 3행뿐) → 신용 9 → 주택자금 5 → 자동차 8(6 + 더보기) → 자산담보 3 →
//     서민금융 3 → 특화대출 9(6 + 더보기) → 사업자 11 → 탭 끝 바닥 띠.
//     '사업자 대출 비교서비스'는 탭 전체 배너(loan_b tabLevelCTA)이고 사업자 섹션 CTA('금융사별 사업자대출 비교')와 다른 요소다.
//
//   활성 칩(스크롤 위치 표시): '그 섹션의 내용 윗변(separator 띠 아래)이 칩 로우 밑변(스크롤 컨테이너 위 + 서브탭 54.5 + 칩 로우 68 =
//   화면 y 146.5) 이하로 올라온 마지막 섹션', 없으면 첫 칩 '갈아타기'.
//     근거(정지 화면에서 다음 섹션 띠 윗변 y 와 그때 활성 칩): 136.56초 신용 띠 191.9 → 갈아타기 · 147.41초 특화대출 띠 157.5 → 서민금융 ·
//     150.92초 사업자 띠 161.2 → 특화대출 · 146.04초 서민금융 띠 221.2 → 자산담보 (모두 띠 아래 내용 윗변 > 146.5) — 바로 다음 끌기 첫
//     프레임(띠가 82.5·73.8·72.5 올라가 내용 윗변 119.4·93.7·98.7)에서 칩이 바뀜(136.998·147.678·151.249초). 칩 가로 자동 스크롤은 ChipRow 몫.
//   더보기: 자동차·특화대출 모두 접힌 6개에서 시작(142.7초 자동차 6번째 뒤 '더보기 ⌄', 148.7초 특화대출 6번째 뒤) → 누르면 전부
//   (섹션 v2 collapsedCount). 펼친 뒤의 '접기 ⌃'는 영상에서 눌리지 않았다 → 누름을 막고 aria-disabled(useLessGuard).
//   영상의 펼침은 약 0.45초 감속하며 늘어나지만(143.17→143.64초 자산담보 띠 368.8→589.4, 새 행이 서서히 뜨고 ⌄→⌃ 회전) 섹션(공용)은
//   한 번에 펼친다 — 공용 동작이라 탭에서 흉내 내지 않았다(입출금 탭도 같음).
//
//   데이터: megamenu_data/loan_a.json(신용 9 · 주택자금 5 · 자동차 8 + CTA) · loan_b.json(갈아타기 3 · 자산담보 3 · 서민금융 3 · 특화대출 9 ·
//   사업자 11 + CTA · tabLevelCTA)의 name/subtitle/rate/badge 원문. 영상 글과 다른 곳은 영상 글을 쓰고 그 줄에 근거를 적었다.
//   금리 줄 굵게(**) 구간은 영상의 굵은 글자 그대로(숫자 금액·금리, '보증보험 증권 발급 금액 범위내').
//   그림: 일반 아이콘(타일 · 칩 글리프 on/off · 헤더 글리프 · CTA · 행)은 영상 크롭 SolArt 'product-loan.*'(kind crop), 로고·카드 앞면·
//   캐릭터·표식·배너 그림은 중립 대체(kind neutral · mask — SolProductLoanNeutral.tsx 의 데이터로 만든 SVG 파일, spec/product-loan.assets.json).
//   섹션·타일 안 크롭 <img> 는 칸의 소수 자리 그대로 그린다(useArtSubpixel — 브라우저의 정수 px 반올림 보정). 크롭 상자는 그 전제로 잰
//   '영상에서 칸이 놓인 자리'다(spec notes 2라운드 재측정).
//   개인정보: 상품명·마케팅 문구·공시 금리뿐(loan_a/loan_b privacyCheck realPersonalDataFound:false). 이름·계좌번호·개인 거래 금액 없음.
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react'
import './SolProductFont.css'
import './SolProductLoan.css'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel from './SolProductCarousel.tsx'
import SolProductSection, { type SolProductCtaBoxRow, type SolProductItem } from './SolProductSection.tsx'
import { solArtImg, type SolArtKey } from './SolArt.ts'

type GroupKey = 'switch' | 'credit' | 'housing' | 'car' | 'asset' | 'welfare' | 'special' | 'biz'

/** 칩·타일·섹션 순서 = 영상 타일 그리드(134.65초) · 칩 줄 순서 = 섹션 순서 */
const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'switch', label: '갈아타기' },
  { key: 'credit', label: '신용' },
  { key: 'housing', label: '주택자금' },
  { key: 'car', label: '자동차' },
  { key: 'asset', label: '자산담보' },
  { key: 'welfare', label: '서민금융' },
  { key: 'special', label: '특화대출' },
  { key: 'biz', label: '사업자' },
]

/** 그림 슬롯용 크롭/중립 <img> (SolArt — 제 크기, neutral 은 data-sol-art-mask) */
function art(key: SolArtKey): ReactElement {
  return <img {...solArtImg(key)} />
}

/** 행 하나: [그림 키, 이름, 부제, 금리 줄?, 뱃지?] */
type Row = readonly [icon: SolArtKey, name: string, subtitle: string, rate?: string, badge?: string]

function items(rows: readonly Row[]): SolProductItem[] {
  return rows.map(([icon, name, subtitle, rate, badge]) => ({ icon: art(icon), name, subtitle, rate, badge }))
}

function cta(rows: readonly (readonly [icon: SolArtKey, title: string, subtitle: string])[]): SolProductCtaBoxRow[] {
  return rows.map(([icon, title, subtitle]) => ({ icon: art(icon), title, subtitle }))
}

/* ───────── 갈아타기 (loan_b — 헤더 카운트 없음, 3행이 CTA 박스 하나: 이름 + 부제, 금리 줄 없음) ─────────
   그림은 같은 그림을 쓰는 다른 CTA 크롭(136.0–136.2초 움직이는 프레임뿐이라 정지 구간 없음 — 에셋 report.md 1절) */
const SWITCH_CTA = cta([
  ['product-loan.cta-housing-find', '전세대출', '더 나은 조건으로 전세대출 갈아타기'],
  ['product-loan.cta-housing-hug', '주택담보대출', '더 나은 조건으로 주택담보대출 갈아타기'],
  ['product-loan.cta-credit-find', '신용대출', '더 나은 조건으로 신용대출 갈아타기'],
])

/* ───────── 신용 9 (loan_a — CTA 박스 2행, 소제목 '신한은행' 6 · '신한카드' 3) ───────── */
const CREDIT_CTA = cta([
  ['product-loan.cta-credit-find', '내게 맞는 신용대출 찾기', '신한은행 신용대출 한 번에 조회'],
  ['product-loan.cta-credit-compare', '금융사별 신용대출 비교', '지금 제일 유리한 대출은?'],
])
const CREDIT_BANK: SolProductItem[] = [
  // 통합신용대출: 금리 줄 대신 파란 링크 두 줄(비내비게이션) — 137.35초(#2642–#2646) '직장인, 공무원, 전문직 15개 상품' / '한도조회'
  {
    icon: art('product-loan.item-credit-total'),
    name: '통합신용대출',
    subtitle: '간단하게 조회하는 신용대출',
    badge: '인기',
    links: ['직장인, 공무원, 전문직 15개 상품', '한도조회'],
  },
  ...items([
    // 부제: JSON '중저신용' — 영상(137.35초 #2642–#2646)은 '중·저신용'(가운뎃점), '신청' 뒤에서 줄바꿈('가능' 둘째 줄)
    ['product-loan.item-credit-midrate', '슈퍼SOL중금리대출', '소득증빙이 어려운 중·저신용 청년, 주부도 신청 가능', '최대 **2천만원** 연 **5.5% ~ 6.9%**', 'NEW'],
    ['product-loan.item-credit-global', 'SOL 글로벌론', 'SOL글로벌론', '최대 **5천만원** 연 **11.26% ~ 14.0%**'],
    ['product-loan.item-credit-pension-emergency', '신한 기초연금 비상금대출', '기초연금 수급자라면 쉽고 빠르게', '최대 **50만원** 연 **0.1%**'],
    ['product-loan.item-credit-pension', '신한 연금 대출', '연금수급자라면 쉽고 빠르게', '최대 **1억원** 연 **5.6% ~ 6.85%**'],
    ['product-loan.item-credit-pocket', '쏠편한 포켓론 (소액 새희망 홀씨)', '긴급소액자금 서류없이 빠르게', '최대 **5백만원** 연 **7.37% ~ 8.37%**'],
  ]),
]
const CREDIT_CARD = items([
  ['product-loan.item-card-short', '단기카드대출', '갑자기 현금이 필요할 때 간편하게 이용해보세요'],
  // 그림: '장기카드대출' 은 예금담보대출과 같은 그림(에셋 report.md 1절 — item-asset-deposit 재사용)
  ['product-loan.item-asset-deposit', '장기카드대출', '목돈이 필요할 때, 중도상환수수료 없이 간편하게'],
  ['product-loan.item-card-revolving', '일부결제금액이월약정(리볼빙)', '매달 결제금액을 원하는 만큼 나누어 내세요'],
])

/* ───────── 주택자금 5 (loan_a — CTA 박스 3행, 소제목 '주택담보' 1 · '전세자금' 4) ───────── */
const HOUSING_CTA = cta([
  ['product-loan.cta-housing-youth', '청년 맞춤 전세대출 찾기', '복잡한 전세대출, 청년 맞춤으로'],
  ['product-loan.cta-housing-find', '내게 맞는 전세대출 찾기', '지금 내게 필요한 신한은행 전세대출은?'],
  ['product-loan.cta-housing-hug', 'HUG전세보증보험', '내 전세보증금 지키기'],
])
const HOUSING_MORTGAGE = items([
  ['product-loan.item-housing-mortgage', '주택담보대출', '전국 모든주택, 내집마련의 첫걸음', '최대 **10억원** 연 **4.45% ~ 6.09%**'],
])
const HOUSING_JEONSE = items([
  // 영상 글: 139.90·140.70초 '최대 2.22억 연 …' — '원' 없음(loan_a '2.22억원')
  ['product-loan.item-housing-hf', '쏠편한 전세대출(주택금융공사)', '간편하고 저렴한 전세대출이 필요할 때', '최대 **2.22억** 연 **4.49% ~ 5.93%**'],
  // 영상 글: 140.70초 '최대 4.5 억원 연 …' — 숫자와 '억원' 사이 띄어 씀(loan_a '4.5억원')
  ['product-loan.item-housing-hug', '쏠편한 전세대출(주택도시보증)', '전세반환보증이 필요할 때', '최대 **4.5 억원** 연 **4.48% ~ 5.93%**'],
  ['product-loan.item-housing-sgi', '쏠편한 전세대출(서울보증보험)', '전세대출 한도가 많이 필요할 때', '최대 **5억원** 연 **4.5% ~ 5.74%**'],
  ['product-loan.item-housing-tree', '버팀목 전세대출 일반가구', '주택도시기금, 무주택자, 주거안정', '최대 **2.5억원** 연 **1.0% ~ 3.5%**'],
])

/* ───────── 자동차 8 (loan_a — CTA 박스 1행, 소제목 없음, 6개 + 더보기) ───────── */
const CAR_CTA = cta([['product-loan.cta-car-find', '내 차 대출 찾기', '어떤 차를 살 예정인가요?']])
const CAR = items([
  ['product-loan.item-car-new-cash', 'MY CAR 신차 대출(현금입금방식)', '신차(현금), 10년 분할상환', '최대 **6천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-new-card', 'MY CAR 신차 대출(신한카드 결제방식)', '신차(카드), 최대 100만원 캐시백', '최대 **6천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-used-cash', 'MY CAR 중고차 대출(현금입금방식)', '중고차(현금), 5년분할상환', '최대 **4천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-credit2', 'MY CAR 신용대출 2.0', '구입, 전환, 10년 분할상환', '최대 **7천만원** 연 **5.91% ~ 6.61%**'],
  ['product-loan.item-car-green-cash', '그린 MY CAR 대출(현금입금방식)', '친환경차, 10년 분할상환', '최대 **6천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-green-card', '그린 MY CAR 대출(신한카드 결제방식)', '친환경차, 최대 100만원 캐시백', '최대 **6천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-new-switch', 'MY CAR 신차 전환대출', '할부 전환, 10년 분할상환', '최대 **6천만원** 연 **5.4% ~ 6.41%**'],
  ['product-loan.item-car-used-switch', 'MY CAR 중고차 전환대출', '할부 전환, 5년 분할상환', '최대 **4천만원** 연 **5.4% ~ 6.41%**'],
])

/* ───────── 자산담보 3 (loan_b — CTA 박스 2행, 소제목 '신한은행' 2 · '신한라이프' 1) ───────── */
const ASSET_CTA = cta([
  ['product-loan.cta-asset-find', '내게 맞는 대출 찾기', '딱! 질문 3개로 찾는 담보대출'],
  ['product-loan.cta-asset-compare', '금융사별 담보대출 비교', '지금 제일 유리한 대출은?'],
])
const ASSET_BANK = items([
  ['product-loan.item-asset-fund', '펀드담보대출', '펀드로 쉽고 간편하게', '최대 **2천만원** 연 **4.91% ~ 4.91%**'],
  ['product-loan.item-asset-deposit', '예금담보대출', '예금/적금/청약/신탁으로 빠르고 간편하게', '최대 **2억원** 예적금 금리 + **1.00%**'],
])
const ASSET_LIFE = items([['product-loan.item-asset-life', '신한라이프 보험계약대출', '보험계약으로 대출 받고, 보장 혜택 유지']])

/* ───────── 서민금융 3 (loan_b — CTA 박스 1행, 소제목 없음) ───────── */
const WELFARE_CTA = cta([['product-loan.cta-welfare-find', '서민금융지원 대출 찾기', '딱! 질문 3개로 찾는 서민금융지원 대출']])
const WELFARE = items([
  ['product-loan.item-welfare-hope', '쏠편한 새희망홀씨 대출', '소득과 신용점수가 낮다면', '최대 **3천5백만원** 연 **5.74% ~ 8.74%**'],
  ['product-loan.item-welfare-saitdol', '쏠편한 사잇돌 중금리 대출', '최대 5년 분할상환, 간편한 신청', '최대 **2천만원** 연 **8.11% ~ 8.71%**'],
  ['product-loan.item-welfare-sunshine', '쏠편한 햇살론 Youth', '취업준비생, 사회초년생 맞춤 대출', '최대 **12백만원** 연 **1.9%** 또는 연 **4.0%**'],
])

/* ───────── 특화대출 9 (loan_b — CTA 없음, 소제목 없음, 6개 + 더보기) ─────────
   금리 줄 강제 줄바꿈: 147.4초 '신한 My플러스 대출' 1줄째 '증권' 뒤, 148.1초 '서울보증보험증권 담보대출' 1줄째 '발급' 뒤(섹션 머리 주석 예) */
const SPECIAL = items([
  ['product-loan.item-special-appliance', '신한 쏠가전 대출', '가전제품 구매할 목돈이 필요할 때', '최대 **500만원** 연 **7.19% ~ 9.2%**'],
  ['product-loan.item-special-myplus', '신한 My플러스 대출', '보증보험 협약회사 직원, 비대면 전용', '최대 **보증보험 증권**\n**발급 금액 범위내** 연 **5.29% ~ 6.6%**'],
  ['product-loan.item-special-taxi', 'MY TAXI 행복대출', '개인택시, 생활안정자금, 보증서담보', '최대 **6천만원** 연 **6.01% ~ 6.61%**'],
  ['product-loan.item-special-green-remodel', '그린리모델링 이차보전대출', '에너지 성능개선 공사비 대출 이자지원', '최대 **30백만원** 연 **5.86% ~ 6.56%**'],
  ['product-loan.item-special-sgi', '서울보증보험증권 담보대출', '보증보험 협약회사 직원 전용', '최대 **보증보험 증권 발급**\n**금액 범위내** 연 **4.41% ~ 6.5%**'],
  ['product-loan.item-special-soldier', '군인생활안정자금대출', '국군재정관리단 대출추천서가 있다면 마이너스 통장 가능', '최대 **8천만원** 연 **5.26% ~ 6.3%**'],
  ['product-loan.item-special-swap', '신한 상생 대환대출', '신한저축은행에서 신한은행으로 갈아타기', '최대 **5천만원** 연 **8.99% ~ 9.2%**'],
  ['product-loan.item-special-bank-swap', '신한 상생대환대출2', '저축은행 신용대출 대환 전용', '최대 **1억원** 연 **9.02% ~ 9.22%**'],
  ['product-loan.item-special-emergency', '쏠편한 비상금 대출', '재직, 소득서류 제출 필요 없는 마이너스통장', '최대 **3백만원** 연 **6.17% ~ 7.17%**'],
])

/* ───────── 사업자 11 (loan_b — CTA 박스 3행, 소제목 '신용' 6 · '담보' 5) ───────── */
const BIZ_CTA = cta([
  ['product-loan.cta-biz-switch', '신한은행 사업자대출로 갈아타기', '더 나은 조건으로 신한은행 사업자대출 갈아타기'],
  ['product-loan.cta-biz-find', '내게 맞는 대출 찾기', '딱! 질문 3개로 찾는 사업자대출'],
  // 셋째 행 밑 빈 줄 하나(20.6): 150.92–151.02초(#2966–#2969) 박스 아랫변이 둘째 행까지의 같은 행 높이로 셈한 자리보다 20.6 아래이고, 저울 그림
  // 잉크 가운데(491.8)도 제목 줄이 아니라 '제목 + 부제 + 빈 줄' 가운데 — 다른 탭·신용·자산담보의 같은 문구 행(빈 줄 없음)과 다르다.
  // 섹션(공용)은 CTA 부제 '\n' 을 줄바꿈으로 그리고(pre-line) NBSP 는 접히지 않으므로 '\n\u00a0' 이 빈 줄 하나가 된다.
  ['product-loan.cta-biz-compare', '금융사별 사업자대출 비교', '지금 제일 유리한 대출은?\n\u00a0'],
])
const BIZ_CREDIT = items([
  ['product-loan.item-biz-sol', '신한 사업자대출 IN SOL', '1년이상 된 사장님을 위한 대출', '최대 **5천만원** 연 **6.47% ~ 10.11%**'],
  ['product-loan.item-biz-pro', '신속한 전문직 사업자대출', '1년이상 된 전문직 사업자 대출', '최대 **5천만원** 연 **6.27% ~ 10.11%**'],
  ['product-loan.item-biz-ddangyo', '땡겨요 사업자 대출', "개업 6개월 이상, '땡겨요' 사장님", '최대 **3천만원** 연 **5.54% ~ 8.64%**'],
  ['product-loan.item-biz-naverpay', '신한 사업자대출 IN 네이버페이', '네이버페이로 대출 비교하고 신청하기', '최대 **5천만원** 연 **6.47% ~ 10.11%**'],
  ['product-loan.item-biz-toss', '신한 사업자대출 IN 토스', '토스로 대출 비교하고 신청하기', '최대 **5천만원** 연 **6.47% ~ 10.11%**'],
  ['product-loan.item-biz-kakaopay', '신한 사업자대출 IN 카카오페이', '카카오페이 사업자대출비교를 통해 신청', '최대 **5천만원** 연 **6.47% ~ 10.11%**'],
])
const BIZ_COLLATERAL = items([
  ['product-loan.item-biz-regional', '지역신용보증서 비대면 담보대출', '보증한도 조회부터 신청까지 간편하게', '최대 **7천만원** 연 **4.57% ~ 5.35%**'],
  ['product-loan.item-biz-sme', '개인사업자 기업대출', '제공 가능한 담보만 있으면 영업점 직원상담', '최대 **5억원** 연 **5.57% ~ 9.01%**'],
  ['product-loan.item-biz-ontact', '신한 온택트 보증서대출', '방문없이, 오늘 신청하고 오늘 받기', '최대 **3천만원** 연 **4.68%**'],
  ['product-loan.item-biz-easyone', '신한 Easy-One 보증대출', '1년이상 사장님, 보증서 담보대출', '최대 **1억원** 연 **5.09%**'],
  ['product-loan.item-biz-growth', '신한 소상공인 성장촉진 보증대출', '지역신용재단보증서 담보 기업대출', '최대 **5천만원** 연 **5.76% ~ 6.79%**'],
])

/** 칩 로우 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 로우 68, SolProductChipRow 머리 주석) */
const CHIP_ROW_BOTTOM = 54.5 + 68
/** separator 띠(10, SolProductSection.css) — 둘째 섹션부터 내용 윗변은 띠 아래 */
const SEPARATOR_H = 10

export default function SolProductLoan() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('switch')

  // 활성 칩 = 스크롤 위치(머리 주석 규칙). 스크롤 컨테이너는 탭 틀의 .sol-tab-layout__body.
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      const line = scroller.getBoundingClientRect().top + CHIP_ROW_BOTTOM
      let current: GroupKey = 'switch'
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-loan-group="${g.key}"]`)
        const inset = g.key === 'switch' ? 0 : SEPARATOR_H
        if (el && el.getBoundingClientRect().top + inset <= line + 0.01) current = g.key
      }
      setActive(current)
    }
    const schedule = () => {
      if (raf === 0) raf = requestAnimationFrame(update)
    }
    update()
    scroller.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      scroller.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  useLessGuard(rootRef)
  useShellBottomTone(rootRef)
  useArtSubpixel(rootRef)

  // 칩: 눌린 적 없음 → disabled(같은 밝기). 글리프는 활성(흰 칩)/비활성(어두운 칩) 바탕이 구워진 크롭 두 벌
  const chips: SolProductChip[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    disabled: true,
    icon: art(`product-loan.chip-${g.key}-${g.key === active ? 'on' : 'off'}`),
  }))
  // 타일: 눌린 적 없음 → onSelect 없이(전부 비활성)
  const tiles: SolProductTile[] = GROUPS.map((g) => ({ key: g.key, label: g.label, icon: art(`product-loan.tile-${g.key}`) }))

  return (
    <div className="sol-screen sol-product-page sol-product-loan" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="loan" sticky />
      <SolProductChipRow sticky more chips={chips} active={active} onSelect={() => {}} ariaLabel="대출 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="대출 종류 바로가기" />
      <SolProductCarousel
        slides={[
          {
            key: 'biz-compare',
            headline: '사업자 대출 비교서비스',
            subtitle: '조회 한 번에 7개 금융사 대출 비교',
            // 그림 칸(패널 x224~360 · 위 0~186.8) 안 절대 자리: 스펙 banner-scale 상자(맨 위 상태 화면 236.5, 413.5) − 칸 원점(224, 패널 윗변 318.06)
            image: <img {...solArtImg('product-loan.banner-scale', { origin: { x: 224, y: 318.06 } })} />,
          },
        ]}
        ariaLabel="대출 프로모션"
      />

      <div data-loan-group="switch">
        <SolProductSection look="list" afterBanner title="갈아타기" leading={art('product-loan.lead-switch')} ctas={[{ rows: SWITCH_CTA }]} />
      </div>
      <div data-loan-group="credit">
        <SolProductSection
          look="list"
          separator
          title="신용"
          count={9}
          leading={art('product-loan.lead-credit')}
          ctas={[{ rows: CREDIT_CTA }]}
          groups={[
            { label: '신한은행', items: CREDIT_BANK },
            { label: '신한카드', items: CREDIT_CARD },
          ]}
        />
      </div>
      <div data-loan-group="housing">
        <SolProductSection
          look="list"
          separator
          title="주택자금"
          count={5}
          leading={art('product-loan.lead-housing')}
          ctas={[{ rows: HOUSING_CTA }]}
          groups={[
            { label: '주택담보', items: HOUSING_MORTGAGE },
            { label: '전세자금', items: HOUSING_JEONSE },
          ]}
        />
      </div>
      <div data-loan-group="car">
        <SolProductSection
          look="list"
          separator
          title="자동차"
          count={8}
          leading={art('product-loan.lead-car')}
          ctas={[{ rows: CAR_CTA }]}
          items={CAR}
          collapsedCount={6}
        />
      </div>
      <div data-loan-group="asset">
        <SolProductSection
          look="list"
          separator
          title="자산담보"
          count={3}
          leading={art('product-loan.lead-asset')}
          ctas={[{ rows: ASSET_CTA }]}
          groups={[
            { label: '신한은행', items: ASSET_BANK },
            { label: '신한라이프', items: ASSET_LIFE },
          ]}
        />
      </div>
      <div data-loan-group="welfare">
        <SolProductSection
          look="list"
          separator
          title="서민금융"
          count={3}
          leading={art('product-loan.lead-welfare')}
          ctas={[{ rows: WELFARE_CTA }]}
          items={WELFARE}
        />
      </div>
      <div data-loan-group="special">
        <SolProductSection look="list" separator title="특화대출" count={9} leading={art('product-loan.lead-special')} items={SPECIAL} collapsedCount={6} />
      </div>
      <div data-loan-group="biz">
        <SolProductSection
          look="list"
          separator
          title="사업자"
          count={11}
          leading={art('product-loan.lead-biz')}
          ctas={[{ rows: BIZ_CTA }]}
          groups={[
            { label: '신용', items: BIZ_CREDIT },
            { label: '담보', items: BIZ_COLLATERAL },
          ]}
        />
      </div>

      {/* 탭 끝 바닥 띠 — 154.57–154.86초 맨 아래 정지(#3048–#3051) 화면 y 645 부터 #0f1727, 글 없음(CSS) */}
      <div className="sol-product-loan__end" aria-hidden="true" />
    </div>
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-loan-bottom 을 단다(언마운트 때 지움; SolProductSubTabs 의 data-sol-product-navy 상태바 계약과 같은 방식, :has() 안 씀).
 * 근거(CSS 주석): 영상 대출 탭 전 구간에서 탭바 알약 밖 · 내비바 칸이 (10,15,28) — 셸 기본(순검정)과 다르다.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-loan-bottom', '')
    return () => shell.removeAttribute('data-sol-product-loan-bottom')
  }, [rootRef])
}

/**
 * 그림 칸 소수 자리 보정 — 섹션(leading · 행 아이콘 · CTA 아이콘)과 타일 그리드 안의 이 탭 크롭 <img>(흐름 배치)는 브라우저가 그린 자리를
 * 반올림한다. 실측(Playwright Chromium 360x800 DSF 2 — scratch/tab-loan-fix-r1/snap, 자산담보 leading 칸): 칸 윗변을 417.516 → 418.266 으로
 * 0.25 씩 옮겨도 잉크 자리 그대로(430.573), 418.516 에서 1 뛴다(431.549) = 정수 CSS px 반올림. translateY 는 0.25 마다 0.24 씩 그대로 옮겨진다.
 * 그대로 두면 칸 소수부만큼(±0.5) 어긋나고(1라운드 실측: 타일 x −0.58~+0.57 · 1행 y +0.36 · 2행 y −0.36 = 반올림 몫 그대로, leading x −0.2 ·
 * CTA x −0.3), 더보기로 아래 섹션의 소수부가 바뀌면 같은 그림이 상태마다 1 가까이 다르게 놓인다(자산담보 leading 접힘 .52 ⇔ 펼침 .08).
 * → 그 <img> 마다 칸 자리의 소수(f = 자리 − 반올림 자리)를 relative 로 빼서(레이아웃 자리를 정수로 — 반올림 단위가 CSS px 이든 기기 px 이든
 * 그대로 그려짐) translate 로 다시 더한다(반올림되지 않음). 결과: 그린 자리 = 칸 자리(실측 차 ≤0.09, draw1). SolArt solArtImg 의 origin 배치가
 * floor + translate 로 하는 것과 같은 보정이고 흐름 배치에는 그 보정이 없다. 크롭 상자(spec cssBox)는 이 보정을 전제로 '영상 칸 자리'로 잰다.
 * 레이아웃이 바뀔 때(첫 그림 · 글꼴 · 더보기 · 크기) 다시 잰다. 대상은 'product-loan.*' 크롭뿐 — 공용 크롭(더보기 ⌄ 등)은 공용 CSS 가 translate 로
 * 보정하고, 칩 줄(sticky · 가로 스크롤) 그림은 대상이 아니다.
 */
function useArtSubpixel(rootRef: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const SEL = ['.sol-product-section', '.sol-product-tilegrid'].map((p) => `${p} img[data-sol-art^="product-loan."]`).join(', ')
    const applied = new WeakMap<HTMLElement, string>()
    const r4 = (v: number) => Math.round(v * 1e4) / 1e4
    let alive = true
    const fix = () => {
      if (!alive) return
      const imgs = Array.from(root.querySelectorAll<HTMLImageElement>(SEL))
      // 읽기 먼저(레이아웃 한 번), 쓰기는 뒤에. 자리는 탭 루트 기준 — 루트(.sol-screen)는 등장 애니메이션(index.css sol-fade-in,
      // translateY 6 → 0, fill both)으로 변환 공간이 되어 반올림이 루트 안 좌표로 일어나고, 애니메이션 중에 재도 루트와 함께 움직여 차는 그대로다
      // (스크롤 컨테이너 기준으로 재면 애니메이션 중 소수 이동이 섞인다 — 1차 시도에서 0.53 어긋남). relative(−f) + translate(+f) 라 rect = 원래 칸 자리
      const box = root.getBoundingClientRect()
      const rects = imgs.map((el) => el.getBoundingClientRect())
      imgs.forEach((el, i) => {
        const x = rects[i].left - box.left
        const y = rects[i].top - box.top
        const fx = r4(x - Math.round(x))
        const fy = r4(y - Math.round(y))
        const k = `${fx},${fy}`
        if (applied.get(el) === k) return
        applied.set(el, k)
        el.style.position = 'relative'
        el.style.left = `${-fx}px`
        el.style.top = `${-fy}px`
        el.style.translate = `${fx}px ${fy}px`
      })
    }
    fix()
    const ro = new ResizeObserver(fix)
    ro.observe(root)
    void document.fonts.ready.then(fix)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [rootRef])
}

/**
 * 펼친 뒤의 '접기 ⌃' 는 영상에서 눌리지 않았다 → 보이되(같은 밝기) 누를 수 없게: 섹션(공용, 수정 금지)의 토글 버튼 중
 * aria-expanded="true" 인 것만 클릭을 캡처 단계에서 막고 aria-disabled 를 단다('더보기'는 그대로 동작).
 */
function useLessGuard(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const BTN = '.sol-product-section__more'
    const mark = () => {
      root.querySelectorAll<HTMLButtonElement>(BTN).forEach((b) => {
        if (b.getAttribute('aria-expanded') === 'true') b.setAttribute('aria-disabled', 'true')
        else b.removeAttribute('aria-disabled')
      })
    }
    const block = (e: MouseEvent) => {
      const btn = (e.target as Element | null)?.closest?.(BTN)
      if (btn && root.contains(btn) && btn.getAttribute('aria-expanded') === 'true') {
        e.preventDefault()
        e.stopPropagation()
      }
    }
    mark()
    const mo = new MutationObserver(mark)
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] })
    root.addEventListener('click', block, true)
    return () => {
      mo.disconnect()
      root.removeEventListener('click', block, true)
    }
  }, [rootRef])
}
