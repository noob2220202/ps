// SolProductCarousel — 상품(모든상품 메가메뉴) 탭 타일 그리드 밑 프로모 패널(캐러셀/단일 배너 공용).
//   저축(2) · 외환(3) · 투자(3) · 보험(3) 은 여러 장 캐러셀, 입출금 · 카드 · 퇴직연금은 같은 패널의 1장짜리 배너
//   (슬라이드가 1장이면 하단 컨트롤·자동넘김·스와이프가 없다).
//
//   API
//     export interface SolProductCarouselSlide {
//       key: string
//       label?: string       // 작은 파란 라벨(앞에 엄지 아이콘 자동) — '추천', 'SOLmate 추천상품'. 없으면 그 줄이 없다.
//       headline: string     // 굵은 제목. \n = 강제 줄바꿈. 글 칸 폭 200.4(x23.6-224, 그림 칸 왼변까지)를 넘으면 낱말 단위로
//                            //   저절로 줄바꿈(보험 '필드 위 걱정없이 실력발휘 준비!' → '…실력발휘' / '준비!', 194.0초 그대로).
//       subtitle?: string    // 회색 부제. 줄바꿈 규칙 같음. 글 칸 아래 끝(패널 위 200.25)에서 잘린다(보험 191.8초 셋째 줄처럼).
//                            //   괄호 앞은 브라우저가 끊을 수 있으므로 영상처럼 통째로 넘겨야 하면 \n 을 넣는다
//                            //   ('삼성\n플래티넘행복연금보험(B2601)\n(거치형, 무배당)').
//                            //   label · headline · subtitle 의 '(' ')' 는 이 컴포넌트가 SolProductFont 괄호 보조 칸으로 감싼다(아래 '글꼴').
//       rate?: ReactNode     // 파란 금리 줄 — 글 칸 맨 아래에 붙는다. 굵은 부분은 <b>…</b>.
//       image?: ReactNode    // 오른쪽 그림 칸(패널 오른쪽 위 136×186.8) — 아무 ReactNode(영상 프레임 크롭 <img> 등). 아래 '그림 칸' 참고.
//                            //   주의: 슬라이드가 2장 이상이면 끝없이 돌리려고 목록을 세 벌 그리므로 image 도 DOM 에 세 번 들어간다.
//                            //   그 안에 id 를 쓰는 요소(SVG linearGradient · clipPath · mask 등)가 있으면 고정 문자열 대신 그림 컴포넌트
//                            //   안에서 useId() 로 만든다(세 번 렌더되니 각각 다른 id). 고정 id 면 같은 id 가 셋 생긴다(잘못된 HTML).
//                            //   <img> 는 id 가 없으니 상관없다.
//     }
//     <SolProductCarousel
//       slides={SolProductCarouselSlide[]}
//       autoplayMs?={number}   // 자동 넘김 간격(ms). 기본 3000, 0 이면 끔. 슬라이드 1장이면 무시.
//                              //   'n/N' 의 aria-live 는 자동 넘김 중 'off'(3초마다 읽지 않게, WAI-ARIA APG 캐러셀), 끄면 'polite'.
//       ariaLabel?={string}    // 기본 '프로모션'
//       className?={string}
//     />
//   사용 예
//     <SolProductCarousel slides={[
//       { key: 's1', headline: '꼬박꼬박 입금만하면\n우대금리', subtitle: '한 달부터 적금',
//         rate: <>12개월 기준, 연 1.80% ~ <b>3.80%</b></>, image: <SavingsCoinArt /> },
//       { key: 's2', label: '추천', headline: '첫 급여이체 하고\n우대금리까지', subtitle: '슈퍼SOL 웰컴 정기예금',
//         rate: <>12개월 기준, 연 3.60% ~ <b>4.00%</b></>, image: <SalaryHeartArt /> },
//     ]} />
//     <SolProductCarousel slides={[{ key: 'b', headline: '입출금통장으로\n주식거래까지\n낮은 거래 수수료', subtitle: '신한 SOL LINK' }]} />
//
//   동작: 끝없이 돈다(3→1 은 앞으로 넘어감, 1→3 뒤로도 — 175.5·175.9초 투자 스와이프). 같은 목록 세 벌을 이어 붙여 가운데 벌에서
//   움직이므로 넘김 중에 또 넘겨도 앞뒤 벌로 이어서 받고, 넘김이 끝나면 같은 장의 가운데 벌 자리로 조용히 옮긴다.
//   넘기는 방법은 자동 넘김과 손가락 끌기뿐이다. 하단 ‹ › 와 ❚❚ 는 같은 밝기로 보이되 누를 수 없다(aria-disabled, onClick 없음) —
//   영상의 넘김 9건을 전부 분류하면 자동 4건(저축 94.6→97.6 · 외환 159.2→162.2 · 투자 170.3→173.3 · 보험 191.378→194.25~194.40초,
//   모두 첫 렌더 + 3.0초)과 손가락 끌기 5건(외환 163.9-164.5 · 투자 174.4-175.3 두 번 · 투자 175.7-176.3 뒤로 · 보험 192.85-193.4초 —
//   시작이 가속이거나 들쭉날쭉, 손을 떼는 순간 속도가 꺼짐)이고 화살표를 눌러야만 설명되는 넘김이 없다. ❚❚ 는 컨트롤이 보이는 264개
//   프레임(94.6-99.5 · 112.5-113.5 · 159.2-165.7 · 170.5-171.3 · 171.7-177.7 · 186.1-186.8 · 191.4-196.1 · 199.0-200.0초) 전부 ❚❚ 라
//   ▶(멈춤) 상태가 영상에 없다 — 안 눌러본 분기는 만들지 않는다.
//   손가락으로 끌면 따라오다(174.8·175.9초 끌리는 중간 프레임) 손을 뗀(pointerup) 위치가 패널 폭 15% 를 넘으면 다음/이전 장(이 문턱값은
//   영상으로 잴 수 없는 일반 기본값). pointercancel 은 넘김 판정 없이 끌기만 푼다 — 배너 위에서 시작한 세로 스크롤을 브라우저가
//   가져가면(touch-action: pan-y) Chrome 이 clientX 0 인 pointercancel 을 보내기 때문(하네스 CDP 터치 세로 끌기 8회 모두 장 유지).
//   넘김은 가로 슬라이드 0.75초 ease-out — 외환 162.245→163.0초, 보험 194.35→195.15초(0.1초 간격 프레임 차 21.9·32.5·30.7·20.7·12.9·
//   8.5·5.0·1.5 → 앞이 빠르고 끝이 느림). 'n/N' 숫자는 넘김 중간에 바뀐다.
//   자동 넘김 타이머: 첫 렌더부터 autoplayMs 마다 넘긴다. 손가락이 닿아 있는 동안만 멈추고, 떼면 남은 시간을 이어서 센다(처음부터
//   다시 세지 않는다). 손가락 넘김도 타이머를 되돌리지 않는다 — 보험: 첫 렌더 191.378 → 스와이프 192.85~193.4 → 다음 자동 넘김
//   194.25~194.40초 시작 = 첫 렌더 + 3.0(손을 뗀 뒤부터 다시 셌다면 196.0 이후). 외환(162.2 자동 → 163.9 스와이프)·투자(173.3 자동 →
//   174.4~176.3 스와이프)도 이 모델과 모순 없다. 기본 3000 = 위 자동 넘김 4건의 간격. autoplayMs 가 넘김 시간보다 짧으면 850 으로
//   올린다(넘김이 끝나 가운데 벌로 돌아올 틈).
//   셸이 transform: scale 로 확대·축소되므로 끌기 거리는 화면 좌표를 CSS px 로 되돌려 쓴다(손가락을 정확히 따라옴).
//
//   그림 칸(image) — 패널 기준 x224-360 · y0-186.8 상자에 그대로 놓인다(가운데 정렬 없음, 상자 안 절대배치는 그림 몫).
//   실측 그림 잉크 범위(패널 기준, 논리 px): 저축1 동전·화살표 x247.5-332.5 y87.8-185+ · 저축2 하트·지폐 x237.5-343.8
//   y99.1-170.3 · 외환1 여행가방 x243.8-326.2 y82.8-185+ · 보험1 하트·지폐 x237.5-343.8 y99.1-170.9 ·
//   퇴직연금 전구·책 x231.9-357.5 y55.3-166.6. 넣는 쪽이 이 상자 안 자리·크기를 정한다(영상 프레임 크롭이면 같은 자리 그대로).
//
//   실측 근거(mm10 프레임 576x1280 물리 = 논리 1.6배; 좌표는 패널 윗변 기준 논리 px. 하네스 대조 = 측정용 임시 화면(저장소에
//   남기지 않음)에 같은 자리로 그려 줄·낱말 잉크 범위와 잉크 무게중심을 비교한 값):
//     - 패널: 높이 223.75(물리 358 — 저축/카드/퇴직연금 380-738, 입출금 413-771, 보험 413-772), 화면 가로 전체, 모서리 없음.
//       배경 = 120deg 선형 그라데이션 #111623 → #0a1938 (네 모서리 (17,22,35)·(11,24,49)·(15,23,39)·(10,25,56) 과 일치,
//       8개 패널 전부 같은 값). 슬라이드마다 자기 배경을 갖고 같이 밀려간다(162.3초 넘김 중 이음매).
//     - 글 칸: 왼쪽 23.6(잉크 23.8-24.4), 위 25.87(제목 첫 줄 잉크 무게중심 11개 배너 평균 차 −0.03),
//       오른쪽 x224(그림 칸 왼변; 194.0초 '실력발휘' 잉크 끝 221.9 뒤 '준비!' 줄바꿈 · 191.8초 '삼성' 뒤 줄바꿈),
//       낱말 단위 줄바꿈(keep-all), 아래 끝 200.25 에서 잘림(191.8초 셋째 부제 줄이 +200.0 에서 절단).
//     - 라벨: 11.75px w600 #4e7afa(191.8초 '추천상품' 잉크 폭 40.11 ⇔ 12px 40.94 → 11.75px 40.03 · 99.0초 '추천' 끝 57.34 ⇔
//       11.75px 57.55; 잉크 면적 72.7 ⇔ 12px 75.8), 줄 14.4 + 아래 6.87 = 21.27 만큼 아래 전부를 밀어냄
//       (저축 97.0→99.0초 부제 잉크 윗변 +21.25). 엄지 잉크 무게중심 (31.97, 34.6) · 글자 잉크 38.4부터(99.0·191.8초).
//     - 제목: 19.4px w700(잉크 폭 153.7 ⇔ 19.5px 154.5, 면적 1076 ⇔ w700 1069.7), 줄 간격 28.94(15개 배너 줄 무게중심을
//       하네스의 정수 px 반올림 이동을 빼고 비교 — 둘째 줄 −0.08 · 셋째 줄 +0.10; 28.55 는 −0.47 · −0.68),
//       색 #e7e6ea(231,230,234) — 획 중심색을 영상 해상도·크로마 흉내 하네스와 비교해 8개 배너 모두 (228,229,234~235) ±1(CSS 주석).
//     - 글꼴: 라벨·제목·부제는 var(--sol-product-font)(SolProductFont.css — 라틴·숫자만 가늘고 좁게) + 괄호 보조 칸. 금리 줄과
//       'n/N' 은 Pretendard 폭으로 자간·tabular-nums 를 맞춘 값이라 var(--sol-font) 그대로. 제목의 숫자 묶음은 숫자 칸(고정폭 −1,
//       CSS .sol-product-carousel__num — 앱 제목 숫자는 '1' 이 넓은 고정폭에 가깝다), 한자는 맑은 고딕일 때 90%(CSS 머리).
//       15개 배너 모든 줄(제목·부제·라벨)의 낱말 잉크 시작/끝 차가 −1.32 … +1.19(163.5초 '1달러부터 차곡차곡' 줄 끝 −2.02 → −0.11 ·
//       '차곡차곡' 시작 −2.67 → −0.67, 191.8초 '(1종 보증형限)' 의 '종' −2.27 → −0.32). 남은 최대는 191.8초 부제
//       '플래티넘행복연금보험(B2601)' 끝 −1.32(SolProductFont 400 숫자 보정).
//     - 부제: 15.15px w400(잉크 폭 85.0 · 106.2 · 180.6 이 15px 렌더보다 0.6-1.1% 넓음), 줄 간격 24.1(대출 157.0초 24.16 ·
//       투자 172.5초 23.82/24.24), 제목 상자 밑 3.03(같은 방식으로 부제 첫 줄 15개 배너 평균 −0.01 · 표준편차 0.17),
//       색 ≈(209,212,227).
//     - 금리: 15px w450 #4e7afa, 굵은 부분 w700. 숫자 폭 고정(97.0초 '1.80%' 와 99.0초 '3.60%' 가 같은 x161.2 에서 끝남)
//       → tabular-nums, 자간 −0.28 · 굵은 부분 −1.4(두 슬라이드 단어 경계 12곳 최대 오차 1.5). 줄은 글 칸 맨 아래.
//     - 컨트롤: 알약 x221.4-316.3(97.0초 잉크 221.62-316.00 · 2장/3장 모두 폭 94.9) · 높이 18 · #333e53,
//       원형 버튼 지름 19.25(면적 지름 19.52-19.54 ⇔ 하네스 19.48, 97.0·99.0·160.0초) 중심 (332.27, 195.95),
//       둘 다 세로 중심 195.85-195.95. ‹ › 잉크 5.6×9.4 ≈(125,136,157), 알약 양끝에서 23.9 안쪽 중심(보이되 비활성 — 위 '동작').
//       'n' ≈(209,212,224) w600 · '/N' ≈(128,137,159), 숫자 잉크 '1' 258.8-262.5 · '/' 267.5-270.6 · '2' 273.8-279.4(97.0초).
//       ❚❚ 막대 2.5×8.8 두 개(잉크 328.1-330.6 · 333.8-336.2, 97.0초), 색 ≈(205,213,230).
import './SolProductCarousel.css'
import './SolProductFont.css'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type TransitionEvent as ReactTransitionEvent } from 'react'

export interface SolProductCarouselSlide {
  key: string
  label?: string
  headline: string
  subtitle?: string
  rate?: ReactNode
  image?: ReactNode
}

export interface SolProductCarouselProps {
  slides: SolProductCarouselSlide[]
  autoplayMs?: number
  ariaLabel?: string
  className?: string
}

/** 넘김 시간(ms) — 외환 162.245→163.0초 */
const SLIDE_MS = 750
/** 이만큼(패널 폭 비율) 넘게 끌면 다음/이전 장 */
const SWIPE_RATIO = 0.15

export default function SolProductCarousel({ slides, autoplayMs = 3000, ariaLabel = '프로모션', className }: SolProductCarouselProps) {
  const n = slides.length
  const loop = n > 1
  // 끝없이 돌리기: 같은 목록을 세 벌 이어 붙이고 가운데 벌에서 움직인다. 넘김 중에 또 넘겨도(마지막 장에서 스와이프 연속 · 스와이프
  // 직후 자동 넘김 등) 앞뒤 벌로 이어서 받아 주고, 넘김이 끝나면 같은 장의 가운데 벌 자리로 애니메이션 없이 옮긴다(보이는 그림은 같다).
  const track = loop ? [...slides, ...slides, ...slides] : slides
  const [pos, setPos] = useState(loop ? n : 0)
  const [animate, setAnimate] = useState(true)
  /** 손가락이 패널에 닿아 있는 동안 true — 자동넘김 타이머를 멈춘다 */
  const [holding, setHolding] = useState(false)
  /** 자동 넘김까지 남은 시간(ms) — 손가락이 닿으면 여기에 남겨 두고, 떼면 이어서 센다 */
  const remainingRef = useRef(Number.POSITIVE_INFINITY)
  const [drag, setDrag] = useState(0)
  const [shown, setShown] = useState(0)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const dragStart = useRef<{ x: number; id: number; scale: number } | null>(null)

  const realIndex = loop ? pos % n : 0
  const dragging = drag !== 0
  /** 자동 넘김 간격 — 넘김(0.75초)이 끝나 가운데 벌로 돌아올 틈을 남긴다(3000 기본값에는 영향 없음) */
  const interval = autoplayMs > 0 ? Math.max(autoplayMs, SLIDE_MS + 100) : 0

  // 자동 넘김 — 첫 렌더부터 interval 마다. 손가락이 닿아 있는 동안(holding)만 멈추고 남은 시간을 remainingRef 에 남겼다가 떼면 이어서
  // 센다. 손가락 넘김·가운데 벌로 옮기는 조용한 점프는 타이머를 건드리지 않는다(pos 를 의존성에 두지 않음 — 머리 주석 보험 191.378초).
  useEffect(() => {
    if (!loop || holding || interval <= 0) return
    let id = 0
    let started = performance.now()
    let duration = Math.min(Math.max(0, remainingRef.current), interval)
    const fire = () => {
      setAnimate(true)
      setPos((p) => Math.min(3 * n - 1, p + 1))
      started = performance.now()
      duration = interval
      id = window.setTimeout(fire, duration)
    }
    id = window.setTimeout(fire, duration)
    return () => {
      window.clearTimeout(id)
      remainingRef.current = duration - (performance.now() - started)
    }
  }, [loop, holding, interval, n])

  // 'n/N' 숫자는 넘김 중간에 바뀐다
  useEffect(() => {
    const id = window.setTimeout(() => setShown(realIndex), animate ? SLIDE_MS / 2 : 0)
    return () => window.clearTimeout(id)
  }, [realIndex, animate])

  // 가운데 벌로 옮긴 뒤 다음 프레임에 애니메이션 복구
  useEffect(() => {
    if (animate) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)))
    return () => cancelAnimationFrame(id)
  }, [animate])

  const outside = loop && (pos < n || pos >= 2 * n)
  const recenter = () => {
    setAnimate(false)
    setPos((p) => (p % n) + n)
  }
  // transitionend 가 안 오는 경우(넘김 중 화면이 가려짐 등)의 예비: 마지막 위치 변경 + 넘김 시간 뒤에도 바깥 벌이면 옮긴다
  useEffect(() => {
    if (!outside || dragging || !animate) return
    const id = window.setTimeout(() => {
      setAnimate(false)
      setPos((p) => (p % n) + n)
    }, SLIDE_MS + 100)
    return () => window.clearTimeout(id)
  }, [outside, dragging, animate, pos, n])

  const onTransitionEnd = (e: ReactTransitionEvent<HTMLDivElement>) => {
    // 슬라이드 안(그림 칸 등)에서 올라온 transitionend 는 무시 — 트랙 자신의 transform 넘김만
    if (!loop || e.target !== e.currentTarget || e.propertyName !== 'transform') return
    if (outside && !dragging) recenter()
  }

  // 손가락 넘김(화살표는 비활성). 세 벌 [0, 3n−1] 로 자르므로 2장 캐러셀에서 0.75초 안에 같은 쪽으로 세 번 넘기면 셋째는 버려진다
  // (스와이프만으로는 사실상 불가능)
  const go = (delta: number) => {
    if (!loop) return
    setAnimate(true)
    setPos((p) => Math.max(0, Math.min(3 * n - 1, p + delta)))
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!loop || (e.target as HTMLElement).closest('button')) return
    const el = e.currentTarget
    dragStart.current = { x: e.clientX, id: e.pointerId, scale: el.getBoundingClientRect().width / el.offsetWidth || 1 }
    el.setPointerCapture(e.pointerId)
    setHolding(true)
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragStart.current
    if (!s || s.id !== e.pointerId) return
    setDrag((e.clientX - s.x) / s.scale)
  }
  /** 끌기 상태만 푼다 */
  const releaseDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragStart.current
    if (!s || s.id !== e.pointerId) return null
    dragStart.current = null
    setDrag(0)
    setHolding(false)
    return s
  }
  // 손을 뗐을 때만 넘김 판정 — 끈 거리가 패널 폭 15% 를 넘으면 다음/이전 장
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = releaseDrag(e)
    if (!s) return
    const width = viewportRef.current?.clientWidth ?? 360
    const dx = (e.clientX - s.x) / s.scale
    if (Math.abs(dx) > width * SWIPE_RATIO) go(dx < 0 ? 1 : -1)
  }
  // pointercancel 은 넘김 판정을 하지 않는다: 배너 위에서 시작한 세로 스크롤을 브라우저가 가져가면(touch-action: pan-y)
  // Chrome 은 clientX/clientY = 0 인 pointercancel 을 보내므로 그 좌표로 dx 를 재면 긴 왼쪽 스와이프로 오인한다
  const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    releaseDrag(e)
  }

  const trackStyle = {
    transform: `translateX(calc(${-pos * 100}% + ${drag}px))`,
    transition: animate && !dragging ? undefined : 'none',
  }

  return (
    <section
      className={className ? `sol-product-carousel ${className}` : 'sol-product-carousel'}
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div
        className="sol-product-carousel__viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div className="sol-product-carousel__track" style={trackStyle} onTransitionEnd={onTransitionEnd}>
          {track.map((s, i) => (
            <div
              key={`${i}-${s.key}`}
              className="sol-product-carousel__slide"
              role="group"
              aria-roledescription="slide"
              aria-hidden={i === pos ? undefined : true}
            >
              <div className="sol-product-carousel__text">
                {s.label && (
                  <p className="sol-product-carousel__label">
                    <ThumbIcon />
                    <span className="sol-product-carousel__label-text">{withParens(s.label)}</span>
                  </p>
                )}
                <p className="sol-product-carousel__headline">{withParens(s.headline, true)}</p>
                {s.subtitle && <p className="sol-product-carousel__subtitle">{withParens(s.subtitle)}</p>}
                {s.rate != null && <p className="sol-product-carousel__rate">{s.rate}</p>}
              </div>
              {s.image != null && (
                <div className="sol-product-carousel__image" aria-hidden="true">
                  {s.image}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {loop && (
        <div className="sol-product-carousel__controls">
          <div className="sol-product-carousel__pager">
            {/* ‹ › — 영상에서 한 번도 눌리지 않음(넘김 9건 = 자동 4 + 손가락 5) → 같은 밝기로 보이되 비활성(머리 주석) */}
            <button type="button" className="sol-product-carousel__arrow" aria-label="이전" aria-disabled="true">
              <ArrowIcon dir="prev" />
            </button>
            <span className="sol-product-carousel__count" aria-live={interval > 0 ? 'off' : 'polite'}>
              <span className="sol-product-carousel__count-cur">{shown + 1}</span>
              <span className="sol-product-carousel__count-sep">/</span>
              <span className="sol-product-carousel__count-total">{n}</span>
            </span>
            <button type="button" className="sol-product-carousel__arrow" aria-label="다음" aria-disabled="true">
              <ArrowIcon dir="next" />
            </button>
          </div>
          {/* ❚❚ — 영상에서 한 번도 눌리지 않음 → 같은 밝기로 보이되 비활성(머리 주석) */}
          <button type="button" className="sol-product-carousel__pause" aria-label="자동 넘김 일시정지" aria-disabled="true">
            <PauseIcon />
          </button>
        </div>
      )}
    </section>
  )
}

/** 글의 '(' ')' 를 SolProductFont 괄호 보조 칸으로 감싼다(앱 괄호는 옆 여백이 좁다 — SolProductFont.css).
 *  digits 면 숫자 묶음도 숫자 칸(.sol-product-carousel__num — 제목 전용 고정폭 숫자, CSS 주석)으로 감싼다. */
function withParens(text: string, digits = false): ReactNode {
  const re = digits ? /([()]|[0-9]+)/ : /([()])/
  if (!re.test(text)) return text
  return text.split(re).map((part, i) =>
    part === '(' ? (
      <span key={i} className="sol-product-font__po">
        (
      </span>
    ) : part === ')' ? (
      <span key={i} className="sol-product-font__pc">
        )
      </span>
    ) : digits && /^[0-9]+$/.test(part) ? (
      <span key={i} className="sol-product-carousel__num">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

/* ‹ › — 잉크 5.6×9.4(획 ≈1.1) */
function ArrowIcon({ dir }: { dir: 'prev' | 'next' }) {
  return (
    <svg viewBox="0 0 7 11" fill="none" aria-hidden="true">
      <path
        d={dir === 'prev' ? 'M5.8 0.95 L1.2 5.5 L5.8 10.05' : 'M1.2 0.95 L5.8 5.5 L1.2 10.05'}
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ❚❚ — 막대 2.5×8.8, 막대 중심이 원 중심 기준 x −2.9 / +2.75, y −0.18 (97.0초 잉크 328.1-330.6 · 333.8-336.2, y428.8-437.5) */
function PauseIcon() {
  return (
    <svg viewBox="0 0 19.25 19.25" aria-hidden="true">
      <rect x="5.475" y="5.045" width="2.5" height="8.8" rx="0.6" fill="currentColor" />
      <rect x="11.125" y="5.045" width="2.5" height="8.8" rx="0.6" fill="currentColor" />
    </svg>
  )
}

/* 라벨 앞 엄지 아이콘 — 일반 '추천' UI 기호를 직접 그림(99.0초 잉크 실측, 상자 원점 = 화면 25.0, 패널 위 + 28.57, 그림은 viewBox y0.6 으로 0.6 위):
   소매 x0.25-2.45 · y4.75-10.05 둥근 왼쪽 (74,81,96) · 주먹 x2.95-11.25 · y4.1-10.4 · 엄지 끝 (7.3,0.4) (94,206,244) */
function ThumbIcon() {
  return (
    <svg className="sol-product-carousel__thumb" viewBox="0 0.6 11.5 10.8" aria-hidden="true">
      <path d="M2.45 4.75 H1.5 C0.6 4.75 0.25 6 0.25 7.4 C0.25 8.8 0.6 10.05 1.5 10.05 H2.45 Z" fill="#4a5160" />
      <path
        d="M2.95 10.4 V5.3 L4.8 4.4 L6.3 1.2 C6.6 0.55 7.2 0.35 7.7 0.55 C8.2 0.75 8.3 1.3 8.2 1.9 L7.9 4.1 H10.1 C10.8 4.1 11.25 4.6 11.25 5.3 V9.2 C11.25 9.9 10.75 10.4 10.05 10.4 Z"
        fill="#5ecef4"
      />
    </svg>
  )
}
