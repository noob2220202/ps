// SolProductCard — 모든상품(상품 탭) 메가메뉴 > 카드 탭 루트 ('/product/card', 탭바 있음).
//   데이터 출처: megamenu_data/card_a.json(신용 34) + megamenu_data/card_b.json(체크 32 + 프리미엄 5) —
//   두 분담 파일을 합쳐 이 한 화면으로 만든다(총 71개). 이미 끝난 전수 추출을 다시 하지 않고 그 JSON을
//   그대로 읽어 렌더하며, 시각 스타일(아이콘 색감/칩·타이틀 바 모양)만 영상 프레임을 가볍게 재확인했다
//   (linkvid/full_video.mp4, post-input seek — frames_fine/card_a, card_b, card_b_accurate 재사용 +
//   112.0/114.0/116.5/120.0/122.0/126.0초 소수 프레임 추가 확인, 전수 재추출은 아님).
//
//   구조(위→아래, 실측 112.0-131.6초 프레임 기준):
//     1. "모든상품 ⌄" 타이틀 바(+ 장바구니/반짝임/검색 3아이콘) — 공유 프리미티브 계약 밖이라 이 화면이 직접
//        구현(SolProductDiscover/Deposit 와 동일한 중복 구현 패턴, 과제 지시대로). 스크롤하면 같이 사라짐.
//     2. SolProductSubTabs(공용, 수정 금지) — sticky top:0.
//     3. 3개 대형 아이콘 타일(신용/체크/프리미엄) — 아래 3개 그룹과 1:1 대응하는 인페이지 바로가기(점프),
//        sticky 아님(실측 t112_005.png: 어두운 라운드 사각 타일 배경 위에 각각 다른 색 글리프 — 신용=컬러
//        다이얼/체크마크, 체크=파란 카드+체크마크, 프리미엄=금색 트로피. 공유 아이콘 18종엔 없는 전용
//        장식 글리프라 이 파일에 로컬로 새로 그림, 과제 지시#4 범위 밖의 "탭 바로가기 타일" 전용 그래픽).
//     4. 프로모 배너(단일, 캐러셀 아님): "매달 교통비 돌려받는 신한 모두의 카드 체크" + "지금 신청하러가기"
//        — 신용/체크/프리미엄 어느 칩을 선택해도 그대로 유지(실측: "persists across filter-chip taps") →
//        점프 대상이 아닌 화면 상단 고정 콘텐츠로 배치(SolProductDeposit 의 프로모 배너와 동일 원칙).
//     5. 같은 3개 카테고리의 필 모양 칩 로우(SolProductChipRow, 공용) — sticky(서브탭 바로 밑), 스크롤-스파이로
//        현재 보이는 그룹의 칩이 active 로 바뀐다. 영상에서 신용→체크→프리미엄 전체가 끊김없이 스크롤되어
//        캡처됐으므로(card_b entryPoint: "칩은 스크롤 위치 표시자일 뿐, 별도 필터 뷰 아님") 3개 칩 전부
//        활성(disabled 없음, 패턴#3) — 탭하면 해당 그룹으로 scrollIntoView(필터 아님, 점프).
//     6. 3개 그룹:
//        - 신용 34(SolProductSection): 기본 6개 미리보기 + '더보기 ∨' → 전체 34개 + '접기 ^'. 최초 스카우팅
//          메모는 "신용은 이미 펼쳐진 상태만 확인"이라 적었으나, 이 화면을 만들며 같은 0.5초 프레임 세트를
//          직접 재확인한 결과 t112_010.png(아이템 3~6 + '더보기 ∨')→t112_013.png(아이템 9~13, 경계 없이
//          연속)로 이어지는 실제 접기→펼침 전환이 뚜렷이 보여 체크와 동일한 더보기/접기 토글로 구현한다
//          (스카우팅 메모의 사소한 누락을 이 화면 제작 중 직접 프레임을 다시 봐서 바로잡음 — 재추출이
//          아니라 이미 존재하는 프레임의 재해석).
//        - [그룹 사이] CTA "내게 제일 유리한 카드는?" / "카드사별 카드 비교 >"(f_0062.png 실측: 신용의
//          '접기 ^' 바로 아래, '체크 32' 헤더 바로 위 — 즉 체크 섹션의 헤더보다 앞에 옴). SolProductSection
//          의 cta 슬롯은 항상 '헤더→cta→items' 순서라 이 경계 CTA를 체크쪽 cta prop 에 넣으면 순서가
//          뒤집힌다(헤더가 먼저 보임) → 계약을 어기지 않기 위해 cta 슬롯을 쓰지 않고 두 그룹 사이에 독립
//          엘리먼트로 배치해 실제 순서를 그대로 재현한다(카운트 제외, 패턴#1). 실측 서브카피 색상은 파란
//          강조색(var(--sol-accent), f_0062.png 피셀 샘플 RGB~(85,120,240)대 확인) + 우측 화살표.
//        - 체크 32(SolProductSection): 기본 6개 미리보기 + '더보기 ∨' → 전체 32개 + '접기 ^'(card_b 가 직접
//          확인한 동작, fade-in 125.3-125.6초).
//        - 프리미엄 5(SolProductSection): 콜랩스 컨트롤 없이 5개 항목 그대로(실측: 짧아서 더보기 없음).
//     아이콘: 71개 항목 전부 icon:'card'(공유 카테고리 18종 중 '카드' 류 — 과제 "특이사항"이 명시한 두 선택지
//     중 하나. 이 구간은 영상에서 매우 빠르게 스크롤돼 실제 카드 아트를 세밀히 복제하는 건 비현실적이라,
//     카드 아트 대신 공유 아이콘을 그대로 재사용해 71개 모두 동일 카테고리로 표현 — 상품 자체가 전부
//     신용/체크/프리미엄 "카드"이므로 이 단일 매핑이 가장 정확하다). badge 는 전부 생략 — 두 JSON의
//     badgesObservedInSection 이 세 섹션 모두 "None"이라 명시(배지 지어내지 않음).
//     섹션 헤더의 좌측 작은 글리프(신용=컬러다이얼, 체크=파란체크, 프리미엄=금트로피)와 우측 정렬/필터
//     아이콘은 실측상 분명히 존재하지만(t112_007.png, f_0062.png) SolProductSection 이 title+count 텍스트만
//     렌더하고 아이콘 슬롯이 없다(수정 금지 파일) — 이 제약은 이미 만들어진 발견/입출금 탭도 동일하게 안고
//     있는 공유 한계라 이 화면만 임의로 우회하지 않는다(일관성 우선, 아래 보고에도 명시).
//     상세 페이지 없음(패턴#2, 영상에 한 번도 안 나옴): 리스트 항목·CTA·배너·타일 전부 onClick 없음(타일/칩의
//     onSelect 는 "그 그룹으로 스크롤"일 뿐 다른 화면으로의 네비게이션이 아니다).
//     배경: 112-131.6초 내내 카드 테두리 없는 단일 네이비(10,15,28)=#0a0f1c(SolProductSection.tsx 머리
//     주석·SolProductDeposit 과 동일 톤, 직접 피셀 샘플로 재확인). sticky 서브탭/경계 CTA 패널은 둘 다
//     (15,23,39)=#0f1727(과제가 알려준 입출금 탭 수치와 동일 값, 직접 샘플로 재확인) — 칩 sticky 줄은
//     페이지와 같은 #0a0f1c(이음새 없음, SolProductDeposit 과 같은 원칙).
//     프라이버시: 71개 항목 전부 상품명/마케팅 문구/제휴사명(GS·CJ ONE·카카오페이·스타벅스·서울시·Marriott
//     등)과 혜택 요약뿐, 실명·계좌번호·개인 거래/잔액 수치 없음 — card_a/card_b 의 privacyCheck(둘 다
//     reviewed:true, realPersonalDataFound:false)와 일치, 이 화면 작성 중 직접 재확인해도 동일한 결론.
import { useEffect, useRef, useState } from 'react'
import './SolProductCard.css'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow from './SolProductChipRow.tsx'
import type { SolProductChip } from './SolProductChipRow.tsx'
import SolProductSection from './SolProductSection.tsx'
import type { SolProductItem } from './SolProductSection.tsx'

type GroupKey = 'credit' | 'check' | 'premium'

interface GroupDef {
  key: GroupKey
  label: string
}

/** 상단 3개 타일 + sticky 칩 로우가 공유하는 카테고리 — 아래 3개 그룹과 1:1 대응(점프 타깃).
 *  실측(t112_005.png 등): 신용→체크→프리미엄 전 구간이 끊김없이 스크롤로 이어져 전부 활성 칩(disabled 없음) */
const GROUPS: readonly GroupDef[] = [
  { key: 'credit', label: '신용' },
  { key: 'check', label: '체크' },
  { key: 'premium', label: '프리미엄' },
]

const CREDIT_PREVIEW_COUNT = 6
const CHECK_PREVIEW_COUNT = 6

/* ───────────────────────── 데이터 (megamenu_data/card_a.json "신용" 섹션 그대로, 34개) ───────────────────────── */
const CREDIT_ITEMS: SolProductItem[] = [
  { icon: 'card', name: '신한카드 SOL Plan+', subtitle: '월 최대 7만 5천P 적립에 10% 추가 혜택까지!' },
  { icon: 'card', name: 'SOL메이트 신한카드 SOL Plan+', subtitle: '월 최대 7만 5천P 적립에 10% 추가 혜택까지!' },
  { icon: 'card', name: '신한카드 SOL Plan', subtitle: '주유 · 쇼핑 · 배달 최대 5% 특별 적립' },
  { icon: 'card', name: 'SOL메이트 신한카드 SOL Plan', subtitle: '주유·쇼핑·배달 최대 5% 특별 적립' },
  { icon: 'card', name: '신한카드 Hi-Point Plan+', subtitle: '쓰는 만큼 쌓이고, 필요할 땐 채워지고' },
  { icon: 'card', name: '스타벅스 신한카드', subtitle: '스타벅스·국내외 가맹점 이용 시 별 적립' },
  { icon: 'card', name: '신한카드 Simple Plan+', subtitle: '실적·한도 없이 국내 1.5%, 해외 2% 할인' },
  { icon: 'card', name: '신한카드 Discount Plan+', subtitle: '매달, 매일, 매순간 빈틈없는 할인' },
  { icon: 'card', name: 'Point Plan+ 신용카드', subtitle: '일상생활비, 주말외식비, 정기결제 적립' },
  { icon: 'card', name: '신한카드 ECO Plan', subtitle: '지구와 나를 위한 더 나은 Plan' },
  { icon: 'card', name: '신한카드 EVerywhere', subtitle: '전기차 충전요금 30~50% 캐시백' },
  { icon: 'card', name: 'Mr.Life 신용카드', subtitle: '생활비 절약 카드, 생활 밀착 실속 혜택' },
  { icon: 'card', name: '신한카드 Air One', subtitle: '천원당 1마일, 면세·해외 2배 적립' },
  { icon: 'card', name: '신한카드 Haru (Hoshino Resorts)', subtitle: '일본 추가 적립, 리조트 최대 30% 할인' },
  { icon: 'card', name: '신한카드 처음(ANNIVERSE)', subtitle: '특별한 365일, 저마다의 우주를 기억해요' },
  { icon: 'card', name: '신한카드 처음', subtitle: '고민없이 적립받고 소비도 관리하는 나의 첫 신용카드' },
  { icon: 'card', name: 'SOL트래블 신용카드', subtitle: '해외 이용 수수료 빼기, 포인트 적립 더하기' },
  { icon: 'card', name: '신한카드 Edu Plan+', subtitle: '매월 학원비 최대 10만원 캐시백에 일상 캐시백까지' },
  { icon: 'card', name: '신한 모두의카드', subtitle: '대중교통 10% 할인에 일상 할인까지' },
  { icon: 'card', name: '국민내일배움 Simple', subtitle: '고용노동부 훈련기관 훈련비 지원카드' },
  { icon: 'card', name: 'Deep Oil 신용카드', subtitle: '주유소·정비소·주차장 10% 할인' },
  { icon: 'card', name: '신한카드 Point Plan', subtitle: '큰 소비엔 적립률도 크게, 최대 3% 적립' },
  { icon: 'card', name: 'Air Platinum# 신용카드', subtitle: '마일리지 적립, 무료주차, 공항혜택' },
  { icon: 'card', name: '주거래 신용카드', subtitle: '적립은 기본! 신한은행 이용혜택은 덤' },
  { icon: 'card', name: '집 신용카드', subtitle: '임대료와 생활할인, 내가 고르는 혜택' },
  { icon: 'card', name: '봄', subtitle: '일상에서 더 피어나는 혜택' },
  { icon: 'card', name: '신한카드 플리', subtitle: '국내 최대 0.9% 할인에 Weekly 할인 쿠폰까지' },
  { icon: 'card', name: 'Deep On Platinum+', subtitle: '간편결제·카페·올리브영 20% 할인' },
  { icon: 'card', name: 'Deep Store 신용카드', subtitle: '생활쇼핑 가맹점 최대 15% 할인' },
  { icon: 'card', name: 'Deep Taking 신용카드', subtitle: '제일 많이 쓰는 곳, 알아서 자동적립' },
  { icon: 'card', name: '신한카드 Point Plan (서울시 다둥이 행복카드)', subtitle: '다둥이 육아 특화! 소비가 커질수록 적립률도 크게' },
  { icon: 'card', name: '신한카드 Eats More(이츠모아)', subtitle: '국내외 기본적립, 요식·배달 추가 적립' },
  { icon: 'card', name: '한화이글스 신한카드', subtitle: '홈경기 야구할인과 일상생활 혜택까지' },
  { icon: 'card', name: '신한카드 국민행복', subtitle: '국가바우처 지원에 교육10%, 의료5%할인까지' },
]

/* ───────────────────────── 데이터 (megamenu_data/card_b.json "체크" 섹션 그대로, 32개) ───────────────────────── */
const CHECK_ITEMS: SolProductItem[] = [
  { icon: 'card', name: 'SOL LINK 신한카드 Point Plan 체크', subtitle: '은행·증권·결제까지 SOL LINK 하나로' },
  { icon: 'card', name: '신한 나라사랑카드 체크', subtitle: '여러분의 헌신이 대한민국을 꿈꾸게 합니다' },
  { icon: 'card', name: '신한 모두의카드 체크', subtitle: '대중교통부터 생활 할인까지 카드 한장으로!' },
  { icon: 'card', name: '신한카드 SOL트립앤J 체크카드', subtitle: '일본 특화 버전의 SOL트래블 계열 체크카드 (JCB)' },
  { icon: 'card', name: '신한카드 SOL트립앤샵 체크카드', subtitle: '해외 온라인 거래 최대 2.5% 적립' },
  { icon: 'card', name: '신한카드 SOL트래블 J 체크', subtitle: '일본 돈키호테·스타벅스 50% 할인' },
  { icon: 'card', name: 'SOL트래블 체크카드', subtitle: '해외여행 단 한 장으로 끝' },
  { icon: 'card', name: 'SOL메이트 신한카드 SOL Plan 체크', subtitle: '쓸수록 담을수록 쏠쏠한 체크' },
  { icon: 'card', name: '스타벅스 신한카드 체크', subtitle: '스타벅스 별 리워드 월 최대 25개' },
  { icon: 'card', name: '신한카드 Point Plan (체크)', subtitle: '일상생활비 0.2~1% 적립' },
  { icon: 'card', name: '신한카드 Hey Young 체크 (포차코)', subtitle: '간편결제·편의점·해외이용 캐시백' },
  { icon: 'card', name: '신한카드 Hey Young 체크 (일반/미니언즈)', subtitle: '간편결제·편의점·해외이용 캐시백' },
  { icon: 'card', name: '신한카드 처음 체크 (마이멜로디)', subtitle: '마이멜로디 한정판, 카페·편의점·푸드 5~7% 적립' },
  { icon: 'card', name: 'GS ALL 신한카드 체크', subtitle: 'GS리테일 결제 시 최대 10% 적립' },
  { icon: 'card', name: '신한카드 Pick I 체크카드', subtitle: 'I를 위한 구독·쇼핑몰 10% 적립' },
  { icon: 'card', name: '신한카드 Pick E 체크카드', subtitle: 'E를 위한 액티비티·맛집 10% 적립' },
  { icon: 'card', name: '신한카드 Point Plan (체크) SOL', subtitle: '일상생활비 0.2~1% 적립' },
  { icon: 'card', name: '카카오페이 신한 체크카드', subtitle: '카카오페이 결제 시 2% 적립' },
  { icon: 'card', name: '신한카드 처음 체크', subtitle: '카페 · 편의점 · 푸드 5~7% 적립' },
  { icon: 'card', name: 'SOL글로벌 체크카드 (산리오캐릭터즈)', subtitle: '외국인용, 식당·병원 10% 캐시백' },
  { icon: 'card', name: 'SOL글로벌 U 체크카드 (쿠로미)', subtitle: '외국인용, 편의점·배달 10% 캐시백' },
  { icon: 'card', name: 'SOL글로벌 체크카드', subtitle: '외국인용, 식당·병원 10% 캐시백' },
  { icon: 'card', name: '신한카드 Point Plan 체크 서울시 다둥이 행복카드', subtitle: '다둥이 육아 특화! 소비가 커질수록 적립률도 크게' },
  { icon: 'card', name: 'SOL글로벌U 체크카드', subtitle: '외국인용, 편의점·배달 10% 캐시백' },
  { icon: 'card', name: '땡겨요 신한카드 체크', subtitle: '땡겨요 앱 이용금액 포인트 10% 적립' },
  { icon: 'card', name: '서울시 청년수당 S20 체크카드', subtitle: '청년드림통장 연계, 내일의 꿈을 응원합니다' },
  { icon: 'card', name: '중학교학생증(처음 체크)', subtitle: '카페·편의점·푸드 5~7% 적립' },
  { icon: 'card', name: '대학교 학생증체크카드', subtitle: '대학생 맞춤 혜택과 학생증을 하나로!' },
  { icon: 'card', name: '신한카드 SOL트래블 체크(ISIC국제학생증)', subtitle: '항공·투어·박물관 입장 할인' },
  { icon: 'card', name: '신한 슈퍼 SOL 체크카드', subtitle: '모든 가맹점 0.3%적립과 추가포인트' },
  { icon: 'card', name: 'CJ ONE 신한카드 체크', subtitle: 'CJ ONE 멤버십 기능에 특별한 혜택까지' },
  { icon: 'card', name: '체인지업 체크카드', subtitle: '체인지업 체크카드' },
]

/* ───────────────────────── 데이터 (megamenu_data/card_b.json "프리미엄" 섹션 그대로, 5개) ───────────────────────── */
const PREMIUM_ITEMS: SolProductItem[] = [
  { icon: 'card', name: 'Marriot Bonvoy The BEST', subtitle: '메리어트 무료숙박권, 포인트 적립' },
  { icon: 'card', name: 'The BEST+', subtitle: '숙박·스파 이용권, 특별한 서비스' },
  { icon: 'card', name: 'The BEST-XO', subtitle: '많이 쓴 만큼 크게 돌려받는 프리미엄 카드' },
  { icon: 'card', name: 'The CLASSIC Air', subtitle: '항공 마일리지와 마이신한포인트를 동시에' },
  { icon: 'card', name: 'The CLASSIC NEO', subtitle: '점심식사 5% 할인, 공항라운지 동반자 무료 까지' },
]

export default function SolProductCard() {
  // 여러 그룹 중 어디로 스크롤할지는 SolProductDeposit 과 같은 관례(data-* 속성 + 핸들러 안에서 querySelector).
  const rootRef = useRef<HTMLDivElement | null>(null)
  const chipStickyRef = useRef<HTMLDivElement | null>(null)

  const [activeGroup, setActiveGroup] = useState<GroupKey>('credit')
  const [creditExpanded, setCreditExpanded] = useState(false)
  const [checkExpanded, setCheckExpanded] = useState(false)

  const scrollToGroup = (key: GroupKey) => {
    setActiveGroup(key)
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-group="${key}"]`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 스크롤-스파이: 실제 스크롤 컨테이너는 SolTabLayout 의 `.sol-tab-layout__body`(이 화면 자신이 아니다) —
  // 그 조상을 찾아 스크롤을 구독하고, 칩 sticky 줄 바로 밑으로 넘어간 마지막 그룹을 active 로 삼는다.
  useEffect(() => {
    const root = rootRef.current
    const scrollEl = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scrollEl) return

    const update = () => {
      const chipBottom = chipStickyRef.current?.getBoundingClientRect().bottom ?? 0
      let current: GroupKey = GROUPS[0].key
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-group="${g.key}"]`)
        if (el && el.getBoundingClientRect().top <= chipBottom + 1) {
          current = g.key
        }
      }
      setActiveGroup(current)
    }

    update()
    scrollEl.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      scrollEl.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const chips: SolProductChip[] = GROUPS.map((g) => ({ key: g.key, label: g.label }))

  return (
    <div className="sol-screen sol-product-page sol-product-card" ref={rootRef}>
      {/* ───────── "모든상품" 타이틀 바 (공유 프리미티브 계약 밖 — 이 화면이 직접 중복 구현, 스크롤하면 사라짐) ───────── */}
      <header className="sol-product-card__header">
        <h1 className="sol-product-card__title">
          모든상품
          <Chevron direction="down" />
        </h1>
        <div className="sol-product-card__header-icons" aria-hidden="true">
          <CartIcon />
          <SparkleIcon />
          <SearchMenuIcon />
        </div>
      </header>

      <div className="sol-product-card__subtabs-sticky">
        <SolProductSubTabs active="card" />
      </div>

      <div className="sol-product-card__body">
        {/* ───────── 상단 3개 바로가기 타일 (점프, sticky 아님) ───────── */}
        <div className="sol-product-card__tiles" role="group" aria-label="카드 카테고리 바로가기">
          {GROUPS.map((g) => (
            <button key={g.key} type="button" className="sol-product-card__tile" onClick={() => scrollToGroup(g.key)}>
              <span className="sol-product-card__tile-icon">
                <TileIcon kind={g.key} />
              </span>
              <span className="sol-product-card__tile-label">{g.label}</span>
            </button>
          ))}
        </div>

        {/* ───────── 프로모 배너 (단일, 캐러셀 아님 — 칩/그룹과 무관하게 항상 같은 자리, 장식용) ───────── */}
        <div className="sol-product-card__banner">
          <span className="sol-product-card__banner-line">매달 교통비 돌려받는</span>
          <span className="sol-product-card__banner-line">신한 모두의 카드 체크</span>
          <span className="sol-product-card__banner-sub">지금 신청하러가기</span>
        </div>

        {/* ───────── 같은 3개 카테고리 — sticky 필 칩 로우(스크롤-스파이, 전부 활성) ───────── */}
        <div className="sol-product-card__chips-sticky" ref={chipStickyRef}>
          <SolProductChipRow chips={chips} active={activeGroup} onSelect={(key) => scrollToGroup(key as GroupKey)} />
        </div>

        <div className="sol-product-card__groups">
          {/* ───────── 신용 34 ───────── */}
          <div className="sol-product-card__group" data-group="credit">
            <SolProductSection title="신용" count={34} items={creditExpanded ? CREDIT_ITEMS : CREDIT_ITEMS.slice(0, CREDIT_PREVIEW_COUNT)} />
            <button
              type="button"
              className="sol-product-card__more"
              aria-expanded={creditExpanded}
              onClick={() => setCreditExpanded((v) => !v)}
            >
              {creditExpanded ? '접기' : '더보기'}
              <Chevron direction={creditExpanded ? 'up' : 'down'} />
            </button>
          </div>

          {/* ───────── 신용↔체크 경계 CTA (카운트 제외, 패턴#1 — SolProductSection 의 cta 슬롯은 항상
              헤더 뒤에 오므로 실측 순서(신용 '접기' 바로 뒤, '체크 32' 헤더 바로 앞)를 그대로 쓰려면
              독립 엘리먼트로 둬야 한다) ───────── */}
          <div className="sol-product-card__compare">
            <div className="sol-product-card__compare-text">
              <p className="sol-product-card__compare-title">내게 제일 유리한 카드는?</p>
              <p className="sol-product-card__compare-link">
                카드사별 카드 비교
                <Chevron direction="right" />
              </p>
            </div>
            <CompareIcon />
          </div>

          {/* ───────── 체크 32 ───────── */}
          <div className="sol-product-card__group" data-group="check">
            <SolProductSection title="체크" count={32} items={checkExpanded ? CHECK_ITEMS : CHECK_ITEMS.slice(0, CHECK_PREVIEW_COUNT)} />
            <button
              type="button"
              className="sol-product-card__more"
              aria-expanded={checkExpanded}
              onClick={() => setCheckExpanded((v) => !v)}
            >
              {checkExpanded ? '접기' : '더보기'}
              <Chevron direction={checkExpanded ? 'up' : 'down'} />
            </button>
          </div>

          {/* ───────── 프리미엄 5 (콜랩스 없음 — 짧아서 더보기 컨트롤 자체가 없음, 지어내지 않음) ───────── */}
          <div className="sol-product-card__group" data-group="premium">
            <SolProductSection title="프리미엄" count={5} items={PREMIUM_ITEMS} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── 아이콘 — 공유 export 없이 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206) ───────────────────────── */

/** 방향별 회전 쉐브론 — SolHome.tsx 의 Chevron({direction}) 과 같은 원칙(기본 도형 하나 + rotate) */
function Chevron({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' }) {
  const rotate = direction === 'up' ? 'rotate(-90deg)' : direction === 'down' ? 'rotate(90deg)' : undefined
  return (
    <svg
      className="sol-product-card__chevron"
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

/** 상단 3개 바로가기 타일 전용 글리프 — 실측(t112_005.png): 어두운 라운드사각 타일 위에 신용=컬러
 *  다이얼+체크, 체크=파란 카드+흰 체크마크, 프리미엄=금색 트로피. 공유 18종 카테고리엔 없는 전용 장식이라
 *  로컬로 새로 그림(이 3개 타일에만 쓰는 1회성 글리프, 재사용 카테고리 세트를 늘리는 것이 아님). */
function TileIcon({ kind }: { kind: GroupKey }) {
  switch (kind) {
    case 'credit':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 12 L12 2 A10 10 0 0 1 22 12 Z" fill="#ef4b4b" />
          <path d="M12 12 L22 12 A10 10 0 0 1 12 22 Z" fill="#f5c94a" />
          <path d="M12 12 L12 22 A10 10 0 0 1 2 12 Z" fill="#2fae6a" />
          <path d="M12 12 L2 12 A10 10 0 0 1 12 2 Z" fill="#4f7bfc" />
          <circle cx="12" cy="12" r="6.6" fill="#13151b" />
          <path d="M8.8 12.3 L10.9 14.6 L15.4 9.6" fill="none" stroke="#f1f3f8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'check':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4.5" y="2.6" width="15" height="18.8" rx="3" fill="#4f8dfc" />
          <path d="M8.3 12.2 L10.6 14.6 L15.6 8.8" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'premium':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3.6h10v5.2a5 5 0 0 1-10 0z" fill="#f5c94a" />
          <path d="M7 4.6a3 3 0 0 0-3 3c0 2.1 1.9 3.2 3.4 3.4" fill="none" stroke="#f5c94a" strokeWidth="1.5" />
          <path d="M17 4.6a3 3 0 0 1 3 3c0 2.1-1.9 3.2-3.4 3.4" fill="none" stroke="#f5c94a" strokeWidth="1.5" />
          <rect x="10.6" y="13.6" width="2.8" height="4" fill="#f5c94a" />
          <rect x="7.6" y="18.2" width="8.8" height="2.1" rx="1" fill="#d9a62a" />
        </svg>
      )
  }
}

/** 신용↔체크 경계 CTA 삽화 — 실측(f_0062.png): 카드리더/받침대 실루엣 2개가 나란히(하나는 무채색, 하나는
 *  파란색) — 1:1 복제가 아닌 단순화된 형태로 재현(이 CTA 1곳에만 쓰는 1회성 장식). */
function CompareIcon() {
  return (
    <svg viewBox="0 0 64 56" width="52" height="46" aria-hidden="true">
      <ellipse cx="21" cy="48.5" rx="11" ry="3" fill="#232a40" />
      <rect x="12.5" y="15" width="17" height="25" rx="3.4" fill="#aab0c4" transform="rotate(-7 21 27.5)" />
      <rect x="15.6" y="19" width="10.8" height="6.4" rx="1.2" fill="#6b7186" transform="rotate(-7 21 27.5)" />
      <ellipse cx="44.5" cy="51.5" rx="11" ry="3" fill="#152042" />
      <rect x="36" y="18" width="17" height="25" rx="3.4" fill="#4f7bfc" transform="rotate(6 44.5 30.5)" />
      <rect x="39.1" y="22" width="10.8" height="6.4" rx="1.2" fill="#9db4ff" transform="rotate(6 44.5 30.5)" />
    </svg>
  )
}
