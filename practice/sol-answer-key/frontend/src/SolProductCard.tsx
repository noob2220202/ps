// SolProductCard — 모든상품(상품 탭) 메가메뉴 > 카드 탭 루트 ('/product/card', 탭바 있음). 크롬 v2 + 섹션 v2(look='list') 로 그린다.
//
//   영상: full_video.mp4 113.854초(#2065, 저축 → 카드 탭 전환 프레임)부터 134.0초(대출 탭으로 넘어감)까지. 그 사이 손가락 조작은
//   (1) 아래로 짧게 끌기 여러 번(115.0 ~ 131.3초 — 프레임마다 내용 세로 이동량을 위상상관으로 잰 값: scratch/tab-card/scan.txt),
//   (2) 신용 '더보기' 누름(116.92 ~ 117.0초, 스크롤 그대로 행이 늘어남), (3) 체크 '더보기' 누름(125.15 ~ 125.2초),
//   (4) 맨 아래(131.3 ~ 131.83초, 끝 늘어남 효과)에서 맨 위로 빠르게 되돌림(131.86 ~ 133.2초) 뿐이다.
//   칩·타일·접기·필터·띠 링크·푸터 링크는 한 번도 눌리지 않았다 → 보이되 비활성(같은 밝기, 클릭 무시).
//
//   구조(위 → 아래, 스크롤 컨테이너 .sol-tab-layout__body 안):
//     SolProductTitleBar(비-sticky) → SolProductSubTabs sticky(v2 남색 진행도 + 상태바) → SolProductChipRow sticky(흐름 공간 0, 진행도 1 에서
//     나타남) → SolProductTileGrid(타일 3, 비활성) → SolProductCarousel(1장 배너, 그림 = 중립 대체 + mask) →
//     신용 34 섹션(afterBanner, 6개 + 더보기, 끝에 띠 CTA '내게 제일 유리한 카드는?') → 체크 32 섹션(6개 + 더보기) →
//     프리미엄 5 섹션(separator, 더보기 없음) → 탭 끝 공시 푸터.
//
//   활성 칩(스크롤 위치 표시 — 영상에서 칩은 눌리지 않았고 스크롤만으로 바뀜): '그 섹션의 내용 윗변(separator 띠 아래)이 칩 로우 밑변
//   (스크롤 컨테이너 위 + 서브탭 54.5 + 칩 로우 68 = 화면 y 146.5) 이하로 올라온 마지막 섹션'.
//     근거: 체크 — #2301(123.682초) 체크 제목 잉크 가운데 y 212(섹션 윗변 ≈ 160) 신용 활성 → #2302(123.715초) 170(≈ 118) 체크 활성.
//           프리미엄 — #2490(130.841초) 제목 가운데 204(separator 아래 윗변 ≈ 152) 체크 활성 → #2491(130.874초) 174(≈ 122) 프리미엄 활성.
//           되돌아 올라갈 때도 같은 규칙(#2523 131.958초 체크, #2538 132.476초 신용). 두 경계 모두 (122, 152) 안 = 146.5 와 모순 없음.
//   더보기: 신용·체크 모두 접힌 6개에서 시작(116.1초 신용 6번째 '스타벅스 신한카드' 뒤 '더보기 ⌄', 124.65초 체크 6번째 뒤 '더보기 ⌄') →
//   누르면 전부(섹션 v2 collapsedCount). 펼친 행은 서서히 나타난다(CSS __more-rows 페이드 — 근거는 그 CSS 주석).
//   펼친 뒤의 '접기 ⌃' 는 영상에서 눌리지 않았다 → 누름을 막고 aria-disabled(아래 useLessGuard).
//   칩 글리프는 on/off 두 크롭을 겹쳐 그려 두고 보이기만 바꾼다(ChipGlyph — 첫 전환 때 빈 프레임 없음).
//
//   데이터: megamenu_data/card_a.json(신용 34) · card_b.json(체크 32 · 프리미엄 5)의 name/subtitle 원문 그대로. badge 는 세 섹션 모두
//   'None'(JSON badgesObservedInSection) — 뱃지 없음. 영상 글과 다른 곳은 영상 글을 쓰고 그 줄에 근거를 적었다
//   (신용 6 부제 '가맹 점' · 신용 23 부제 '공항 혜택' · 체크 5 이름 '…SOL트립앤샵 체크' · 푸터 '㈜').
//   카드 앞면 = 중립 대체 판(SolArt 'product-card.plate-<섹션>-<번호>', kind neutral · mask) — 체크 13 '신한카드 처음 체크 (마이멜로디)' 만
//   영상 끝까지 그림이 안 떠서 빈 칸(SolProductCardNeutralData.ts 머리). 판 · 배너 그림 SVG(public/sol/product-card/*.svg)는
//   SolProductCardNeutral.tsx(+Data.ts)를 정적 마크업으로 뽑은 파일이다 — 이 화면은 SolArt 로 그 SVG 를 놓고, Neutral 모듈은 그
//   원본으로 둔다(입출금 SolProductDepositNeutral 과 같은 방식). 일반 아이콘(타일·헤더 글리프·필터·칩 글리프·띠 저울·꺾쇠·푸터 >)은
//   영상 크롭(spec/product-card.assets.json kind 'crop').
//   개인정보: 상품명·마케팅 문구·공시 문구뿐(card_a/card_b privacyCheck realPersonalDataFound:false). 이름·계좌번호·개인 거래 금액 없음.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import './SolProductFont.css'
import './SolProductCard.css'
import SolProductTitleBar from './SolProductTitleBar.tsx'
import SolProductSubTabs from './SolProductSubTabs.tsx'
import SolProductChipRow, { type SolProductChip } from './SolProductChipRow.tsx'
import SolProductTileGrid, { type SolProductTile } from './SolProductTileGrid.tsx'
import SolProductCarousel from './SolProductCarousel.tsx'
import SolProductSection, { SolProductFilterIcon, type SolProductItem } from './SolProductSection.tsx'
import { hasSolArt, solArtImg, type SolArtKey } from './SolArt.ts'

type GroupKey = 'credit' | 'check' | 'premium'

const GROUPS: readonly { key: GroupKey; label: string }[] = [
  { key: 'credit', label: '신용' },
  { key: 'check', label: '체크' },
  { key: 'premium', label: '프리미엄' },
]

/** 그림 슬롯용 크롭/중립 <img> */
function art(key: SolArtKey): ReactNode {
  return <img {...solArtImg(key)} />
}

type Row = readonly [name: string, subtitle: string]

/** 행 데이터(JSON name/subtitle) → 섹션 항목. 판 그림 = SolArt 'product-card.plate-<섹션>-<번호 2자리>'(표에 없으면 빈 칸) */
function plateItems(section: GroupKey, rows: readonly Row[]): SolProductItem[] {
  return rows.map(([name, subtitle], i) => {
    const key = `product-card.plate-${section}-${String(i + 1).padStart(2, '0')}`
    return { name, subtitle, icon: hasSolArt(key) ? <img {...solArtImg(key)} /> : undefined }
  })
}

/* ───────── 신용 34 — card_a.json sections[0].items (n 1~34 순서) ───────── */
const CREDIT_ROWS: readonly Row[] = [
  ['신한카드 SOL Plan+', '월 최대 7만 5천P 적립에 10% 추가 혜택까지!'],
  ['SOL메이트 신한카드 SOL Plan+', '월 최대 7만 5천P 적립에 10% 추가 혜택까지!'],
  ['신한카드 SOL Plan', '주유 · 쇼핑 · 배달 최대 5% 특별 적립'],
  ['SOL메이트 신한카드 SOL Plan', '주유·쇼핑·배달 최대 5% 특별 적립'],
  ['신한카드 Hi-Point Plan+', '쓰는 만큼 쌓이고, 필요할 땐 채워지고'],
  // 부제: JSON '가맹점' — 영상(#2116–#2119 116.47~116.92초 · #2146 신용 6 부제)은 '가맹 점'(잉크 '가맹' x 168.8–188.8, 5.0 띄고 '점' 193.8–202.5;
  //   같은 줄 '이용' 안 글자 사이는 1.2 미만이라 5.0 은 공백) → 영상 글
  ['스타벅스 신한카드', '스타벅스·국내외 가맹 점 이용 시 별 적립'],
  ['신한카드 Simple Plan+', '실적·한도 없이 국내 1.5%, 해외 2% 할인'],
  ['신한카드 Discount Plan+', '매달, 매일, 매순간 빈틈없는 할인'],
  ['Point Plan+ 신용카드', '일상생활비, 주말외식비, 정기결제 적립'],
  ['신한카드 ECO Plan', '지구와 나를 위한 더 나은 Plan'],
  ['신한카드 EVerywhere', '전기차 충전요금 30~50% 캐시백'],
  ['Mr.Life 신용카드', '생활비 절약 카드, 생활 밀착 실속 혜택'],
  ['신한카드 Air One', '천원당 1마일, 면세·해외 2배 적립'],
  ['신한카드 Haru (Hoshino Resorts)', '일본 추가 적립, 리조트 최대 30% 할인'],
  ['신한카드 처음(ANNIVERSE)', '특별한 365일, 저마다의 우주를 기억해요'],
  ['신한카드 처음', '고민없이 적립받고 소비도 관리하는 나의 첫 신용카드'],
  ['SOL트래블 신용카드', '해외 이용 수수료 빼기, 포인트 적립 더하기'],
  ['신한카드 Edu Plan+', '매월 학원비 최대 10만원 캐시백에 일상 캐시백까지'],
  ['신한 모두의카드', '대중교통 10% 할인에 일상 할인까지'],
  ['국민내일배움 Simple', '고용노동부 훈련기관 훈련비 지원카드'],
  ['Deep Oil 신용카드', '주유소·정비소·주차장 10% 할인'],
  ['신한카드 Point Plan', '큰 소비엔 적립률도 크게, 최대 3% 적립'],
  // 부제: JSON '공항혜택' — 영상(#2220–#2222 120.61~120.74초)은 '공항 혜택'('공항' x 210.0–231.9, 3.7 띄고 '혜택' 235.6–256.2) → 영상 글
  ['Air Platinum# 신용카드', '마일리지 적립, 무료주차, 공항 혜택'],
  ['주거래 신용카드', '적립은 기본! 신한은행 이용혜택은 덤'],
  ['집 신용카드', '임대료와 생활할인, 내가 고르는 혜택'],
  ['봄', '일상에서 더 피어나는 혜택'],
  ['신한카드 플리', '국내 최대 0.9% 할인에 Weekly 할인 쿠폰까지'],
  ['Deep On Platinum+', '간편결제·카페·올리브영 20% 할인'],
  ['Deep Store 신용카드', '생활쇼핑 가맹점 최대 15% 할인'],
  ['Deep Taking 신용카드', '제일 많이 쓰는 곳, 알아서 자동적립'],
  ['신한카드 Point Plan (서울시 다둥이 행복카드)', '다둥이 육아 특화! 소비가 커질수록 적립률도 크게'],
  ['신한카드 Eats More(이츠모아)', '국내외 기본적립, 요식·배달 추가 적립'],
  ['한화이글스 신한카드', '홈경기 야구할인과 일상생활 혜택까지'],
  ['신한카드 국민행복', '국가바우처 지원에 교육10%, 의료5%할인까지'],
]

/* ───────── 체크 32 — card_b.json sections[0].items ───────── */
const CHECK_ROWS: readonly Row[] = [
  ['SOL LINK 신한카드 Point Plan 체크', '은행·증권·결제까지 SOL LINK 하나로'],
  ['신한 나라사랑카드 체크', '여러분의 헌신이 대한민국을 꿈꾸게 합니다'],
  ['신한 모두의카드 체크', '대중교통부터 생활 할인까지 카드 한장으로!'],
  ['신한카드 SOL트립앤J 체크카드', '일본 특화 버전의 SOL트래블 계열 체크카드 (JCB)'],
  // 이름: JSON '…SOL트립앤샵 체크카드' — 영상(#2316–#2318 124.18~124.25초, 끌기가 느려지는 세 장 — 프레임당 4.4 · 3.4 · 0.65 CSS px; 상태 check-trip)은 '…SOL트립앤샵 체크'로 끝난다(바로 위 행은
  //   '체크카드'까지 보여 잘린 것이 아님) → 영상 글
  ['신한카드 SOL트립앤샵 체크', '해외 온라인 거래 최대 2.5% 적립'],
  ['신한카드 SOL트래블 J 체크', '일본 돈키호테·스타벅스 50% 할인'],
  ['SOL트래블 체크카드', '해외여행 단 한 장으로 끝'],
  ['SOL메이트 신한카드 SOL Plan 체크', '쓸수록 담을수록 쏠쏠한 체크'],
  ['스타벅스 신한카드 체크', '스타벅스 별 리워드 월 최대 25개'],
  ['신한카드 Point Plan (체크)', '일상생활비 0.2~1% 적립'],
  ['신한카드 Hey Young 체크 (포차코)', '간편결제·편의점·해외이용 캐시백'],
  ['신한카드 Hey Young 체크 (일반/미니언즈)', '간편결제·편의점·해외이용 캐시백'],
  ['신한카드 처음 체크 (마이멜로디)', '마이멜로디 한정판, 카페·편의점·푸드 5~7% 적립'],
  ['GS ALL 신한카드 체크', 'GS리테일 결제 시 최대 10% 적립'],
  ['신한카드 Pick I 체크카드', 'I를 위한 구독·쇼핑몰 10% 적립'],
  ['신한카드 Pick E 체크카드', 'E를 위한 액티비티·맛집 10% 적립'],
  ['신한카드 Point Plan (체크) SOL', '일상생활비 0.2~1% 적립'],
  ['카카오페이 신한 체크카드', '카카오페이 결제 시 2% 적립'],
  ['신한카드 처음 체크', '카페 · 편의점 · 푸드 5~7% 적립'],
  ['SOL글로벌 체크카드 (산리오캐릭터즈)', '외국인용, 식당·병원 10% 캐시백'],
  ['SOL글로벌 U 체크카드 (쿠로미)', '외국인용, 편의점·배달 10% 캐시백'],
  ['SOL글로벌 체크카드', '외국인용, 식당·병원 10% 캐시백'],
  ['신한카드 Point Plan 체크 서울시 다둥이 행복카드', '다둥이 육아 특화! 소비가 커질수록 적립률도 크게'],
  ['SOL글로벌U 체크카드', '외국인용, 편의점·배달 10% 캐시백'],
  ['땡겨요 신한카드 체크', '땡겨요 앱 이용금액 포인트 10% 적립'],
  ['서울시 청년수당 S20 체크카드', '청년드림통장 연계, 내일의 꿈을 응원합니다'],
  ['중학교학생증(처음 체크)', '카페·편의점·푸드 5~7% 적립'],
  ['대학교 학생증체크카드', '대학생 맞춤 혜택과 학생증을 하나로!'],
  ['신한카드 SOL트래블 체크(ISIC국제학생증)', '항공·투어·박물관 입장 할인'],
  ['신한 슈퍼 SOL 체크카드', '모든 가맹점 0.3%적립과 추가포인트'],
  ['CJ ONE 신한카드 체크', 'CJ ONE 멤버십 기능에 특별한 혜택까지'],
  ['체인지업 체크카드', '체인지업 체크카드'],
]

/* ───────── 프리미엄 5 — card_b.json sections[1].items ───────── */
const PREMIUM_ROWS: readonly Row[] = [
  ['Marriot Bonvoy The BEST', '메리어트 무료숙박권, 포인트 적립'],
  ['The BEST+', '숙박·스파 이용권, 특별한 서비스'],
  ['The BEST-XO', '많이 쓴 만큼 크게 돌려받는 프리미엄 카드'],
  ['The CLASSIC Air', '항공 마일리지와 마이신한포인트를 동시에'],
  ['The CLASSIC NEO', '점심식사 5% 할인, 공항라운지 동반자 무료 까지'],
]

const CREDIT_ITEMS = plateItems('credit', CREDIT_ROWS)
const CHECK_ITEMS = plateItems('check', CHECK_ROWS)
const PREMIUM_ITEMS = plateItems('premium', PREMIUM_ROWS)

/** 칩 로우 밑변 — 스크롤 컨테이너 윗변 기준(붙은 서브탭 54.5 + sticky 칩 로우 68, SolProductChipRow 머리 주석) */
const CHIP_ROW_BOTTOM = 54.5 + 68
/** 섹션 '내용 윗변' 보정 — 프리미엄은 맨 위 separator 띠(10, SolProductSection.css __sep) 아래부터 */
const GROUP_TOP_INSET: Readonly<Record<GroupKey, number>> = { credit: 0, check: 0, premium: 10 }

export default function SolProductCard() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState<GroupKey>('credit')

  // 활성 칩 = 스크롤 위치(머리 주석 규칙). 스크롤 컨테이너는 탭 틀의 .sol-tab-layout__body.
  useEffect(() => {
    const root = rootRef.current
    const scroller = root?.closest<HTMLElement>('.sol-tab-layout__body')
    if (!root || !scroller) return
    let raf = 0
    const update = () => {
      raf = 0
      // 셸은 논리 360x800 캔버스를 transform: scale(--sol-scale) 로 창에 맞춘다(index.css) — getBoundingClientRect 는 배율이 곱해진
      // 화면 px 라서 레이아웃 높이(offsetHeight, 배율 전)와의 비로 나눠 논리 CSS px 로 비교한다(360 폭이 아닌 창에서도 같은 경계).
      const box = scroller.getBoundingClientRect()
      const scale = scroller.offsetHeight > 0 ? box.height / scroller.offsetHeight : 1
      let current: GroupKey = 'credit'
      for (const g of GROUPS) {
        const el = root.querySelector<HTMLElement>(`[data-card-group="${g.key}"]`)
        if (el && (el.getBoundingClientRect().top - box.top) / scale + GROUP_TOP_INSET[g.key] <= CHIP_ROW_BOTTOM + 0.01) current = g.key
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

  // 칩: 눌린 적 없음 → disabled(같은 밝기). 글리프는 활성(흰 칩)/비활성(어두운 칩) 바탕이 구워진 크롭 두 벌(ChipGlyph)
  const chips: SolProductChip[] = GROUPS.map((g) => ({
    key: g.key,
    label: g.label,
    disabled: true,
    icon: <ChipGlyph group={g.key} on={g.key === active} />,
  }))
  // 타일: 눌린 적 없음 → onSelect 없이(전부 비활성)
  const tiles: SolProductTile[] = GROUPS.map((g) => ({ key: g.key, label: g.label, icon: art(`product-card.tile-${g.key}`) }))

  return (
    <div className="sol-screen sol-product-page sol-product-card" ref={rootRef}>
      <SolProductTitleBar />
      <SolProductSubTabs active="card" sticky />
      <SolProductChipRow sticky chips={chips} active={active} onSelect={() => {}} ariaLabel="카드 종류" />
      <SolProductTileGrid tiles={tiles} ariaLabel="카드 종류 바로가기" />
      <SolProductCarousel
        slides={[
          {
            key: 'all-card-check',
            headline: '매달 교통비 돌려받는\n신한 모두의 카드 체크',
            subtitle: '지금 신청하러가기',
            // 그림 칸(패널 x224~360 · 위 0~186.8) 안 절대 자리: 스펙 banner-art 상자(맨 위 상태 화면 254.5,309) − 칸 원점(224, 패널 윗변 237.5)
            image: <img {...solArtImg('product-card.banner-art', { origin: { x: 224, y: 237.5 } })} />,
          },
        ]}
        ariaLabel="카드 프로모션"
      />

      <div data-card-group="credit">
        <SolProductSection
          look="list"
          afterBanner
          title="신용"
          count={34}
          leading={art('product-card.lead-credit')}
          trailing={<SolProductFilterIcon icon={art('product-card.head-filter')} />}
          iconVariant="plate"
          items={CREDIT_ITEMS}
          collapsedCount={6}
          moreIcon={art('product-card.more-credit-chev')}
          lessIcon={art('product-card.less-credit-chev')}
          ctasAfter={[
            {
              variant: 'band',
              title: '내게 제일 유리한 카드는?',
              link: '카드사별 카드 비교',
              linkIcon: art('product-card.band-link-chev'),
              art: art('product-card.band-compare'),
            },
          ]}
        />
      </div>

      <div data-card-group="check">
        <SolProductSection
          look="list"
          title="체크"
          count={32}
          leading={art('product-card.lead-check')}
          trailing={<SolProductFilterIcon icon={art('product-card.head-filter')} />}
          iconVariant="plate"
          items={CHECK_ITEMS}
          collapsedCount={6}
          moreIcon={art('product-card.more-check-chev')}
          lessIcon={art('product-card.less-check-chev')}
        />
      </div>

      <div data-card-group="premium">
        <SolProductSection
          look="list"
          separator
          title="프리미엄"
          count={5}
          leading={art('product-card.lead-premium')}
          iconVariant="plate"
          items={PREMIUM_ITEMS}
        />
      </div>

      {/* 탭 끝 공시 푸터 — card_b.json sharedChromeNotExcludedFromCount 'Tab-end compliance footer'(131.6초). 링크는 눌린 적 없음 */}
      <footer className="sol-product-card__footer">
        <button type="button" className="sol-product-card__footer-link" aria-disabled="true">
          금융상품 판매대리 · 중개업자 증서
          <span className="sol-product-card__footer-chev" aria-hidden="true">
            {art('product-card.footer-chev')}
          </span>
        </button>
        {/* JSON 은 '(주)신한은행' — 영상(131.6초)은 한 글자 '㈜'(U+3231)이고 '신한은행' 뒤에서 줄이 바뀐다 */}
        <p className="sol-product-card__footer-text">
          금융상품 판매대리 · 중개업자 증서 판매회사 <span className="sol-product-card__ju">㈜</span>
          신한은행
          <br />
          {wideOnes('증서번호 2016CT01012S00023V11 PR1201S0001P01')}
        </p>
      </footer>
    </div>
  )
}

/**
 * 칩 글리프 20x20 — on/off 두 크롭을 처음부터 둘 다 그려 두고(겹쳐서) 보이기만 바꾼다. 한 <img> 의 src 를 갈아 끼우면 활성 칩이
 * 처음 바뀔 때 아직 받지 않은 크롭(chip-credit-off · chip-check-on …)을 그때 불러 글리프가 한 프레임 이상 빈다(검증 1라운드: 로컬
 * 29ms 1장). 영상 #2302(123.715초)는 칩이 바뀌는 바로 그 프레임에 새 글리프가 다 보인다(스펙 chip-* notes '칩 전환은 애니메이션 없이 한 장에').
 */
function ChipGlyph({ group, on }: { group: GroupKey; on: boolean }) {
  return (
    <span className="sol-product-card__chip-glyph">
      <img {...solArtImg(`product-card.chip-${group}-on`)} data-shown={on ? '' : undefined} />
      <img {...solArtImg(`product-card.chip-${group}-off`)} data-shown={on ? undefined : ''} />
    </span>
  )
}

/** 숫자 '1' 을 좌우 여백 칸(CSS __one)으로 — 앱 '1' 은 Pretendard 보다 옆 여백이 넓다(SolProductSection 부제 '1' 과 같은 원리, 수치는 CSS) */
function wideOnes(text: string): ReactNode {
  return text.split(/(1)/).map((part, i) =>
    part === '1' ? (
      <span className="sol-product-card__one" key={i}>
        1
      </span>
    ) : (
      part
    ),
  )
}

/**
 * 셸 아래쪽(탭바 스크림 · 시스템 내비바) 바탕을 페이지 바탕(#0a0f1c)으로 — 이 탭이 마운트돼 있는 동안만 .sol-shell 에
 * data-sol-product-card-bottom 을 단다(언마운트 때 지움; SolProductSubTabs 의 data-sol-product-navy 상태바 계약과 같은 방식, :has() 안 씀).
 * 근거(CSS 주석): 영상 카드 탭 전 구간에서 탭바 알약 밖 · 내비바 칸이 (10,15,28) — 셸 기본(순검정)과 다르다.
 */
function useShellBottomTone(rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const shell = rootRef.current?.closest<HTMLElement>('.sol-shell')
    if (!shell) return
    shell.setAttribute('data-sol-product-card-bottom', '')
    return () => shell.removeAttribute('data-sol-product-card-bottom')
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
      const b = (e.target as Element | null)?.closest(BTN)
      if (b && b.getAttribute('aria-expanded') === 'true') {
        e.stopPropagation()
        e.preventDefault()
      }
    }
    mark()
    const mo = new MutationObserver(mark)
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'], childList: true })
    root.addEventListener('click', block, true)
    return () => {
      mo.disconnect()
      root.removeEventListener('click', block, true)
    }
  }, [rootRef])
}
