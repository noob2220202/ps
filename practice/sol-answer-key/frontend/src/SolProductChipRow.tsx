// SolProductChipRow — 상품(모든상품 메가메뉴) 탭 공용 칩 로우: v1 필 칩 줄 / v2 가로 스크롤 필 칩 · 줄바꿈 칩 · 분할 토글.
//
//   ■ v1 과 v2 — 어느 쪽이 그려지나
//     v2 전용 prop(variant · sticky · more · revealed) 중 하나라도 넘기면 v2, 하나도 없으면 v1 이다.
//       v1  <SolProductChipRow chips active onSelect />  — v1 파일의 DOM·CSS 그대로(칩 26 · 줄 46 · 패딩 10/20 · 간격 10 · 15px/600).
//           기존 9개 탭 소비 화면(래퍼 top:61.6px · scroll-margin-top:112px 하드코딩)이 그대로 맞는다. 배경 투명. chip.icon 은 그리지 않는다.
//       v2  위 prop 중 하나를 넘긴다. 다른 옵션 없이 v2 한 줄 스크롤 칩만 원하면 variant="scroll" 을 명시한다.
//     ariaLabel · className 은 둘 다에서 쓰인다(기본 '상품 필터').
//
//   ■ API
//     export interface SolProductChip {
//       key: string
//       label: string        // v2 에서 '(' ')' 는 SolProductFont 괄호 보조 칸으로('증권계좌(신한)' 칩 폭, 아래 근거), 라틴 글자 묶음(A-Z a-z)은
//                            //   .sol-product-chiprow__latin 칸으로 자동 감싼다(활성 칩 라틴 자간, CSS 주석)
//       disabled?: boolean   // 영상에서 탭되지 않은 분기 — 같은 밝기로 보이되 누를 수 없음(aria-disabled, onClick 없음)
//       icon?: ReactNode     // v2 전용: 라벨 왼쪽 20×20 아이콘 칸 — 아무 ReactNode(영상 프레임 크롭 <img> 등, 칸을 꽉 채움). 있으면 왼쪽 여백이 줄어든다.
//     }
//     <SolProductChipRow
//       chips={SolProductChip[]}
//       active={string}                         // 선택된 chip.key — v2 'scroll' 은 바뀌면 그 칩이 왼쪽 19.75 에 오도록 가로로 굴러간다(아래)
//       onSelect={(key: string) => void}        // disabled 가 아닌 칩을 누를 때
//       variant?: 'scroll' | 'wrap' | 'segmented'   (v2)
//           'scroll'    한 줄 가로 스크롤 필 칩. 상하 16 · 왼쪽 19.75 여백 → 높이 68(sticky 칩 로우 실측 그대로).
//           'wrap'      여러 줄로 줄바꿈되는 같은 필 칩(발견 '요즘 내 관심사는?'). 좌우 19.75 여백만, 상하 여백 없음.
//           'segmented' 2분할 토글(보험 '신한은행 | 신한라이프'). 좌우 19.75 · 상하 12 여백, 높이 48 상자.
//                       줄 전체(72) 바탕을 이 컴포넌트가 순검정(var(--sol-bg))으로 칠한다 — 191.8·200.0초 토글 띠 (0,0,0).
//           v2 인데 variant 를 안 넘기면(sticky/more 만) 'scroll'.
//       more?: boolean                          // (v2) 'scroll' 전용: 오른쪽 끝 '⌄' 둥근 버튼(영상 크롭 그림) + 왼쪽 페이드(보이지만 비활성)
//       sticky?: boolean                        // (v2) true 면 서브탭 밑 고정 칩 로우: position sticky(top: var(--sol-product-subtabs-h)),
//                                               //   배경 칠함. 'scroll'(기본)이면 흐름 공간 0(margin-bottom −68 — 영상에서 칩 로우가
//                                               //   나타나도 본문이 안 밀린다). 'wrap'·'segmented' 와 함께 쓰면 자기 높이만큼 흐름 공간을
//                                               //   차지한다(영상에 없는 조합이라 음수 여백을 주지 않음).
//       revealed?: boolean                      // (v2) 생략(권장): sticky 면 자동 — SolProductSubTabs(v2) 의 진행도가 1 이 되는 순간
//                                               //   (스크롤 컨테이너의 data-sol-product-revealed) 한 번에 나타나고 되돌아가면 한 번에 사라진다.
//                                               //   sticky 가 아니면 늘 보임. true/false 를 넘기면 그 값이 자동 판정을 덮어쓴다.
//                                               //   숨은 동안은 visibility:hidden(안 그려지고·안 눌리고·포커스·보조기기에서도 빠짐).
//       ariaLabel?: string                      // 기본 '상품 필터'
//       className?: string
//     />
//     CSS 변수 --sol-product-chiprow-bg (v2, 기본 #0a0f1c): sticky 배경과 '⌄' 페이드가 녹아드는 색. 발견 카드 바탕도 실측 (10,15,28)
//     이라 기본값 그대로 맞는다. '⌄' 버튼 그림은 바탕 #0a0f1c 가 구워진 불투명 크롭이라(원판 밖 네 모서리) 이 변수를 다른 색으로
//     바꾸는 바탕에서는 모서리가 맞지 않는다 — 영상의 more 칩 줄(sticky 5탭 · 발견 또래 카드)은 모두 #0a0f1c 라 그런 경우가 없다.
//     v2 글꼴: var(--sol-product-font)(SolProductFont.css) + 괄호 보조 칸. 비활성 칩 400 은 그 파일의 400 구간(라틴 350 · 97%)을 타고,
//     활성 칩 550 은 그 파일에선 '그대로' 구간이라 CSS 의 칩 전용 면 'SolProductChip Latin'(라틴 wght 460 · 100%)과 라틴 묶음
//     자간 −0.6 으로 맞춘다(CSS 주석).
//
//   ■ sticky 칩 로우 배치(v2, 중요): 화면 루트 안에서 <SolProductSubTabs sticky/> 바로 다음 형제로 둔다(토글·타일 그리드보다 앞).
//     그러면 서브탭과 같은 순간에 붙어 서브탭 바로 밑(화면 y 78.5)에 머물고, 흐름 공간이 0(sticky 'scroll' 로우는 이 컴포넌트가
//     margin-bottom −68 을 스스로 갖는다)이라 아래 토글·그리드·캐러셀 자리는 칩 로우가 없을 때와 같다 — 소비 화면은 음수 여백을 따로 주지 않는다.
//     보이는 시점은 위 revealed 자동 판정(SubTabs 가 타일 그리드 data-reveal-height 로 계산)이라 소비 화면은 아무 계산도 하지 않는다.
//     (영상: 투자 177.163초 — 그리드 둘째 줄 라벨이 아직 서브탭 밑 ~18px 에 남아 있는데 칩 로우는 이미 제자리 78.5-146.5 에
//     통째로 나타남 → 그리드 뒤가 아니라 서브탭 바로 밑에 붙어 있는 줄이다.)
//     칩을 눌러 섹션으로 점프하는 화면은 섹션 scroll-margin-top 을 붙은 서브탭 54.5 + 칩 로우 68 = 122.5 로 잡는다(v1 기하의 112 아님).
//
//   ■ 사용 예
//     // v1(기존 탭 그대로)
//     <SolProductChipRow chips={chips} active={group} onSelect={scrollToGroup} />
//     // v2 입출금 탭(아이콘 + ⌄ 버튼, 서브탭 바로 다음)
//     <SolProductSubTabs active="deposit" sticky />
//     <SolProductChipRow sticky more chips={[{ key: 'dep', label: '입출금', icon: <DepositIcon /> }, …]}
//       active={group} onSelect={scrollToGroup} />
//     <SolProductTileGrid tiles={…} onSelect={scrollToGroup} />
//     // v2 발견 '요즘 내 관심사는?'
//     <SolProductChipRow variant="wrap" chips={INTEREST_CHIPS} active={interest} onSelect={setInterest} />
//     // v2 발견 '내 또래 인기상품'(아이콘 없음 + ⌄) — v1 의 { key:'more', label:'⌄' } 가짜 칩 대신 more 를 쓴다
//     <SolProductChipRow more chips={PEER_CHIPS} active={peer} onSelect={setPeer} />
//     // v2 보험 공급자 토글
//     <SolProductChipRow variant="segmented" chips={[{ key: 'bank', label: '신한은행' }, { key: 'life', label: '신한라이프', disabled: true }]}
//       active="bank" onSelect={() => {}} />
//
//   ■ 활성 칩 가로 자동 스크롤(v2 'scroll'): active(또는 칩 목록의 key·label)가 바뀌면 그 칩 왼쪽 끝이 x19.75(첫 칩 자리)에 오도록,
//     [0, 최대] 로 잘라 300ms 동안 안드로이드 Scroller 기본 곡선(viscous fluid)으로 굴러간다. 처음 마운트 때는 즉시(웹폰트가 아직이면
//     다 들어온 뒤 칩 폭이 바뀌므로 한 번 더 즉시 맞춘다 — 손으로 굴렸으면 그대로 둠). 손으로 만지면 멈춘다.
//     실측 6회(입출금 89.511·대출 136.998/139.568/141.655·투자 179.683·저축 106.462초에 활성 칩이 바뀐 뒤 33ms 간격 프레임의
//     활성 칩 왼쪽 끝): 진행률 0.13 · 0.575 · 0.83 · 0.94 · 0.98 · 0.993 · 0.996 · 1 — 이동 거리 87-113 과 무관하게 같은 비율
//     (= 고정 시간) → viscous fluid 300ms 맞춤 rms 0.007(최대 0.018), quintic·cubic·ease-out 류는 rms 0.018-0.035.
//     끝 위치 19.71-19.75(6회 모두), 마지막 칩은 최대 스크롤에서 멈춤(입출금 91.3초 '사업자' 214.15, 대출 148.0초 '특화대출' 100.94).
//     하네스(입출금 4칩·아이콘): '증권계좌(신한)' 선택 → 왼끝 19.73(89.8초 19.75), '사업자' 선택 → 최대 스크롤 201 에서 213.73-305.72
//     (91.5초 214.07-306.2, 정수 scrollLeft 차), '⌄' 크롭 상자 308.355-344.355(원판 309.31-343.41).
//
//   ■ 실측 근거(v2; mm10 프레임 576x1280 물리 = 논리 360x800 의 1.6배, 좌표 논리 px, 가장자리는 박스 모델 서브픽셀 맞춤):
//     칩(sticky 로우 83.5·100.0·116.0·136.0·166.0·178.0·197.0초, 발견 74.6·76.8초 — 전부 같은 칩):
//       - 높이 36.0(94.65-130.67), 완전 둥근 필. 칩 사이 8.0, 줄바꿈 줄 사이 8.0(74.6초 340.66-376.66 → 384.69).
//       - 폭: 아이콘+2글자 79.13 · 3글자 92.07 · 4글자 105.18 → 글자당 13.03 = Pretendard 15px 한글 폭(0.8644em).
//         괄호: 89.8초 활성 '증권계좌(신한)' 아이콘 칩 19.75-159.96 ⇔ 하네스 괄호 보조 칸 19.73-159.70(칸 없이는 오른끝 +1.66).
//         라틴 칩(굵기·칩 전용 면 적용 뒤, 칩 테두리 반값 교차): 178.0초 비활성 'ISA' 오른끝 263.13 ⇔ 263.65 · 184.0초 'RP / 발행어음'
//         폭 +0.45 · 184.5초 최대 스크롤 활성 'ELS/DLS' 왼끝 202.41 ⇔ 203.03(이전 198.41) · 그 앞 칩 −0.4 ~ −1.3(이전 −4.4 ~ −6.3) ·
//         180.5초 활성 'ISA' 칩 오른끝 −0.58 · 188.6·189.6초 '개인형 IRP' / 'DC' 칩 오른끝 −1.21 / −1.12. 활성 'ELS/DLS' 글자 7개
//         잉크 시작/끝이 모두 0.44 안, 대문자 키 10.66-10.77(영상 11.49).
//         아이콘 없는 칩(76.8초) 2글자 59.07 · 3글자 72.13 → 좌우 각 16.6(테두리 1 + 15.6).
//         아이콘 칩: 아이콘 잉크 중심이 칩 왼쪽 끝 +22.3, 라벨 상자 시작 +36.5, 오른쪽 16.7 → 테두리1+11.3 / 20칸 / 4.2.
//       - 활성: 채움 #eff3f9 (239,243,249), 테두리 없음, 라벨 #111622 (17,22,34) 굵기 ≈550(잉크 면적 115.2/117.5 ⇔
//         15px w550 115.8/114.0). 비활성: 채움 #171c29 (23,28,41) + 1px 테두리 ≈(54,62,79) #363e4f,
//         라벨 #e4e5f0 (228,229,240) 굵기 400 — 잉크 양 비(영상 해상도·크로마 흉내 하네스 / 영상) 450 이면 1.08-1.21 로 무겁고
//         400 에서 0.95-1.11 평균 1.04(같은 방법 서브탭 비활성 대조군 0.99-1.01, CSS 주석).
//       - 라벨 잉크가 칩 세로 중앙보다 아래(무게중심 83.5초 '입출금' 113.56 · 136.0초 '갈아타기' 112.84, 칩 94.65-130.67) —
//         위 패딩 0.7 + 그리기 이동 0.46(CSS 주석). 89.8초 활성 '증권계좌(신한)' 라벨 잉크 무게중심 y112.98 ⇔ 하네스 113.10.
//       - sticky 로우 안 칩 상자 위 16.15 · 아래 15.85(83.5초 로우 78.5 → 94.65), '⌄' 원 중심도 칩 중앙(112.66).
//       - 로우: 첫 칩 왼쪽 19.74-19.75(6개 sticky 프레임 반값 교차, 발견 카드 왼변 ≈12.0 → 31.78), sticky 로우 높이 68
//         (서브탭 아래 78.5 ~ 146.5), 배경 #0a0f1c (10,15,28). 나타날 때 페이드 없음: 한 프레임(33ms) 사이에 없음 → 완전 불투명
//         (입출금 82.954→82.987 · 저축 99.238→99.271 · 대출 135.663→135.713 · 투자 177.129→177.163 · 퇴직연금 188.558→188.592 ·
//         보험 196.066→196.099 · 외환 165.116→165.149초, 첫 프레임부터 활성 칩 채움 (241,242,249)).
//     '⌄' 버튼(83.5·100.0·136.0·166.0·178.0초, 76.8초): 그림은 영상 크롭 SolArt 'product-shared.chip-more'(36x36 — 원판·고리·⌄ 와
//       바탕 #0a0f1c 까지 한 장, 입출금 sticky 두 정지 구간 #1611–#1633 + #1646–#1656 중앙값; 대출·저축 sticky · 발견 또래 카드
//       자리에서도 1:1 판 대 그 구간 중앙값 차 1.01–1.45 — spec/product-shared.assets.json notes). 크롭 상자 = 원 중심
//       (326.355, 112.661)에 36x36 → (308.355, 94.66). 아래는 그 그림의 실측(예전 CSS 원·SVG 를 맞추던 값, 버튼 자리의 근거):
//       원판 지름 34.1 + 바깥 옅은 고리 1.15(채움색 33%). 채움 #333e53 (51,62,83).
//       루마 반경 프로파일(가장자리 정규화) r16.5:0.95 · 17.0:0.68 · 17.5:0.41 · 17.75:0.34 · 18.0:0.26 · 18.25:0.15 · 18.5:0.06 —
//       17.5-18.0 의 어깨(고리)는 같은 영상의 캐러셀 ❚❚ 원(9.5:0.78 · 9.75:0.52 · 10.0:0.25 · 10.25:0.09, 고리 없음)에는 없어 실제 모양.
//       원판 17.05 + 고리 18.2·0.33 + 흐림 0.4 가 프로파일을 0.03 안으로 맞추고 면적 지름 34.88(영상 34.86-34.93).
//       원 중심 (326.30, 112.66)(100.0·166.0초) = 로우 오른끝 − 33.65(발견 카드 76.8초: 카드 오른변 347.85 − 중심 314.26 = 33.59),
//       칩과 세로 중앙 일치. ⌄ 획 ≈1.2, 반폭 5.06 · 높이 5.1, 색 ≈(235,240,250), 잉크 무게중심 = 원 중심 + (0.0, +0.04).
//       페이드: x267.7(투명) → 313.9(로우 배경) 선형 46.2 폭, 그 오른쪽은 배경색(버튼 밑) — 최대 스크롤에서 흰 칩 '사업자' 위
//       글자 없는 줄(y100.5·124.8)의 배경 비율 270:0.05 · 280:0.26 · 290:0.48 · 300:0.70(91.5·92.0·111.0·111.5초, 네 프레임 ±0.01).
//       끝 여백: 최대 스크롤에서 마지막 칩 오른끝 306.2(입출금 91.5·92.0초 '사업자' 214.15-306.2, 저축 111.0·111.5초 306.14-306.17,
//       대출 152.0초 306.17) → 360 − 306.2 = 53.8.
//       카드 3칩·퇴직연금 2칩·보험 2칩 로우에는 버튼이 없다(소비 화면이 more 를 안 넘김).
//     분할 토글(보험 191.8초): 상자 x19.72-340.25 · y146.65-194.65 → 320.5×48, 반경 10, 채움 #191919 (25,25,25).
//       선택 칸 안쪽 여백 4(x23.72-179.99 · y150.65-190.65), 반경 8, 채움 #333e53. 라벨 15px, 두 칸 같은 굵기 ≈580
//       (191.8초 잉크 양 '신한은행' 266.0 · '신한라이프' 292.9 ⇔ 하네스 w570 256.8/279.9 · w600 267.5/294.0, 칩 라벨로 잰
//       흐림 보정 −3%) — 선택 #f9f9ff / 비선택 #d5d5dc 는 색만 다름. 잉크가 상자 중앙보다 0.6 아래.
//       서브탭 아래 11.9 · 타일 그리드까지 12 → 로우 여백 12. 상자 x19.75-340.25 · 선택 칸 x23.72-179.99(가장자리 반값 교차).
//
//   ■ v1 근거(v1 파일 그대로, 82-90초 입출금 칩 — 기존 9개 탭과 기준 스크린샷이 이 값으로 맞춰져 있다): 칩 41물리 ≈ 26 논리,
//     활성 #eef2f8 + #141a29 글자, 비활성 #171c29 + var(--sol-text), 칩 사이 10, 로우 왼쪽 20. 배경은 소비 화면 sticky 래퍼가 칠한다.
import './SolProductChipRow.css'
import './SolProductFont.css'
import { useEffect, useRef, type ReactNode } from 'react'
import { solArtImg } from './SolArt.ts'

export interface SolProductChip {
  key: string
  label: string
  /** true 면 영상에서 실제로 탭되어 캡처되지 않은 분기 — 화면엔 똑같이 밝게 보이되 클릭은 무시한다 */
  disabled?: boolean
  /** (v2) 라벨 왼쪽 20×20 아이콘 칸 */
  icon?: ReactNode
}

export interface SolProductChipRowProps {
  chips: SolProductChip[]
  active: string
  onSelect: (key: string) => void
  /** (v2) 넘기면 v2. 'scroll' 한 줄 스크롤 · 'wrap' 줄바꿈 · 'segmented' 2분할 토글 */
  variant?: 'scroll' | 'wrap' | 'segmented'
  /** (v2) 넘기면 v2. 'scroll' 의 오른쪽 '⌄' 버튼(비활성) + 페이드 */
  more?: boolean
  /** (v2) 넘기면 v2. 서브탭 밑 sticky 칩 로우(흐름 공간 0) */
  sticky?: boolean
  /** (v2) 넘기면 v2. sticky 로우의 보임 여부를 직접 정한다(생략하면 SolProductSubTabs 진행도로 자동) */
  revealed?: boolean
  ariaLabel?: string
  className?: string
}

/** 활성 칩 왼쪽 끝이 올 자리 = 로우 왼쪽 여백(첫 칩 19.74-19.75) */
const ACTIVE_LEFT = 19.75
/** 활성 칩 가로 스크롤 시간(ms) — 머리 주석 6회 실측 */
const SCROLL_MS = 300

/** 안드로이드 Scroller 기본 보간(ViscousFluidInterpolator) — 가속 구간 뒤 지수 감쇠, 0→1 */
function viscousRaw(x: number): number {
  x *= 8
  if (x < 1) return x - (1 - Math.exp(-x))
  const start = Math.exp(-1)
  return start + (1 - Math.exp(1 - x)) * (1 - start)
}
const VISCOUS_NORMALIZE = 1 / viscousRaw(1)
function viscous(t: number): number {
  return t >= 1 ? 1 : VISCOUS_NORMALIZE * viscousRaw(t)
}

/** (v2) 라벨의 '(' ')' 를 SolProductFont 괄호 보조 칸으로, 라틴 글자 묶음을 .sol-product-chiprow__latin 칸으로 감싼다 */
function wrapLabel(text: string): ReactNode {
  if (!/[()A-Za-z]/.test(text)) return text
  return text.split(/([()]|[A-Za-z]+)/).map((part, i) =>
    /^[A-Za-z]+$/.test(part) ? (
      <span key={i} className="sol-product-chiprow__latin">
        {part}
      </span>
    ) : part === '(' ? (
      <span key={i} className="sol-product-font__po">
        (
      </span>
    ) : part === ')' ? (
      <span key={i} className="sol-product-font__pc">
        )
      </span>
    ) : (
      part
    ),
  )
}

export default function SolProductChipRow(props: SolProductChipRowProps) {
  const isV2 = props.variant !== undefined || props.sticky !== undefined || props.more !== undefined || props.revealed !== undefined
  return isV2 ? <ChipRowV2 {...props} /> : <ChipRowV1 {...props} />
}

/** v1 — v1 파일의 DOM 그대로(클래스·역할·라벨). CSS 는 .sol-product-chiprow:not(.sol-product-chiprow--v2) 로 v1 값 그대로 */
function ChipRowV1({ chips, active, onSelect, ariaLabel = '상품 필터', className }: SolProductChipRowProps) {
  return (
    <div className={className ? `sol-product-chiprow ${className}` : 'sol-product-chiprow'} role="tablist" aria-label={ariaLabel}>
      {chips.map((chip) => {
        const isActive = chip.key === active
        return (
          <button
            key={chip.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-disabled={chip.disabled ? 'true' : undefined}
            className={isActive ? 'sol-product-chiprow__chip sol-product-chiprow__chip--active' : 'sol-product-chiprow__chip'}
            onClick={chip.disabled ? undefined : () => onSelect(chip.key)}
          >
            {chip.label}
          </button>
        )
      })}
    </div>
  )
}

function ChipRowV2({
  chips,
  active,
  onSelect,
  variant = 'scroll',
  more = false,
  sticky = false,
  revealed,
  ariaLabel = '상품 필터',
  className,
}: SolProductChipRowProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null)
  const mountedRef = useRef(false)
  const showMore = more && variant === 'scroll'
  const auto = sticky && revealed === undefined
  const cls = [
    'sol-product-chiprow',
    'sol-product-chiprow--v2',
    `sol-product-chiprow--${variant}`,
    showMore ? 'sol-product-chiprow--more' : '',
    sticky ? 'sol-product-chiprow--sticky' : '',
    auto ? 'sol-product-chiprow--auto' : '',
    revealed === false ? 'sol-product-chiprow--hidden' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const itemClass = variant === 'segmented' ? 'sol-product-chiprow__segment' : 'sol-product-chiprow__chip'
  // 칩 목록이 바뀌면(세그먼트 전환 등으로 칩 교체) 활성 칩 위치를 다시 맞춘다 — 배열 참조가 아니라 내용(key·label)으로 비교해
  // 소비 화면이 렌더마다 새 배열을 넘겨도 손으로 굴린 위치를 되돌리지 않는다
  const chipsSig = chips.map((c) => `${c.key}\u0001${c.label}`).join('\u0002')

  /** 활성 칩 왼쪽 끝이 ACTIVE_LEFT 에 오는 scrollLeft([0, 최대] 로 자름) — 활성 칩이 없으면 null */
  const activeTarget = (sc: HTMLElement): number | null => {
    const chip = Array.from(sc.children).find((el): el is HTMLElement => el instanceof HTMLElement && el.dataset.key === active)
    if (!chip) return null
    // 셸이 transform: scale 로 확대·축소되므로 화면 좌표 차를 CSS px 로 되돌린다
    const scale = sc.getBoundingClientRect().width / sc.offsetWidth || 1
    const left = (chip.getBoundingClientRect().left - sc.getBoundingClientRect().left) / scale + sc.scrollLeft
    return Math.max(0, Math.min(sc.scrollWidth - sc.clientWidth, left - ACTIVE_LEFT))
  }
  const activeTargetRef = useRef(activeTarget)
  useEffect(() => {
    activeTargetRef.current = activeTarget
  })

  // 활성 칩 가로 자동 스크롤 — 첫 마운트는 즉시, 그 뒤 active·칩 목록이 바뀔 때마다 300ms viscous fluid(머리 주석)
  useEffect(() => {
    const sc = scrollerRef.current
    if (!sc || variant !== 'scroll') return
    const target = activeTargetRef.current(sc)
    if (target == null) return
    const from = sc.scrollLeft
    if (!mountedRef.current || Math.abs(target - from) < 0.5) {
      mountedRef.current = true
      sc.scrollLeft = target
      return
    }
    let raf = 0
    let t0 = -1
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    const step = (now: number) => {
      if (t0 < 0) t0 = now
      const u = Math.min(1, (now - t0) / SCROLL_MS)
      sc.scrollLeft = from + (target - from) * viscous(u)
      raf = u < 1 ? requestAnimationFrame(step) : 0
    }
    raf = requestAnimationFrame(step)
    // 손으로 끌거나 휠을 굴리면 그 자리에서 멈춘다
    sc.addEventListener('pointerdown', stop, { passive: true })
    sc.addEventListener('wheel', stop, { passive: true })
    return () => {
      stop()
      sc.removeEventListener('pointerdown', stop)
      sc.removeEventListener('wheel', stop)
    }
  }, [active, variant, chipsSig])

  // 첫 마운트 때 웹폰트가 아직이면 들어온 뒤 칩 폭이 바뀌므로 활성 칩 자리를 한 번 더 즉시 맞춘다(그 사이 손으로 굴렸으면 그대로)
  useEffect(() => {
    const sc = scrollerRef.current
    if (!sc || variant !== 'scroll' || document.fonts.status === 'loaded') return
    let live = true
    let touched = false
    const touch = () => {
      touched = true
    }
    sc.addEventListener('pointerdown', touch, { passive: true })
    sc.addEventListener('wheel', touch, { passive: true })
    void document.fonts.ready.then(() => {
      if (!live || touched) return
      const t = activeTargetRef.current(sc)
      if (t != null) sc.scrollLeft = t
    })
    return () => {
      live = false
      sc.removeEventListener('pointerdown', touch)
      sc.removeEventListener('wheel', touch)
    }
  }, [variant])

  return (
    <div className={cls}>
      <div className="sol-product-chiprow__scroller" role="tablist" aria-label={ariaLabel} ref={scrollerRef}>
        {chips.map((chip) => {
          const isActive = chip.key === active
          const hasIcon = chip.icon != null && variant !== 'segmented'
          return (
            <button
              key={chip.key}
              type="button"
              role="tab"
              data-key={chip.key}
              aria-selected={isActive}
              aria-disabled={chip.disabled ? 'true' : undefined}
              className={[itemClass, isActive ? `${itemClass}--active` : '', hasIcon ? `${itemClass}--icon` : ''].filter(Boolean).join(' ')}
              onClick={chip.disabled ? undefined : () => onSelect(chip.key)}
            >
              {hasIcon && (
                <span className="sol-product-chiprow__icon" aria-hidden="true">
                  {chip.icon}
                </span>
              )}
              <span className="sol-product-chiprow__label">{wrapLabel(chip.label)}</span>
            </button>
          )
        })}
      </div>
      {showMore && (
        <>
          <span className="sol-product-chiprow__fade" aria-hidden="true" />
          {/* 전체 카테고리 펼침 — 영상에서 눌리지 않음 → 보이되 비활성 */}
          <button type="button" className="sol-product-chiprow__more" aria-disabled="true" aria-label="전체 카테고리 보기">
            {/* 원판·고리·⌄ 가 한 장인 영상 크롭(36x36, 바탕 #0a0f1c 구움) — 머리 주석 '⌄ 버튼' */}
            <img {...solArtImg('product-shared.chip-more')} />
          </button>
        </>
      )}
    </div>
  )
}
