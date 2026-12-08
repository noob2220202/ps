// SolSendDone — '/send/done' …보냈어요. (영상 s_310.5-312 PIL 실측, SolSendState.ts 머리 주석의 4번 화면).
//   아이콘: 시각 리뷰(f_0156 프레임 대조) 반영 — 회색 원 + 흰 '₩' 기호(지름 ≈56, 중심 y≈161).
//   headline 은 이름+금액만(은행·계좌·수수료는 다시 안 보여줌). '추가이체'/'상세보기' 는 작고 테두리만 있는
//   알약(실측: 폭 전체가 아니라 내용폭만큼), 아래 '공유'(짙은 남색 채움+--sol-accent 글자 = index.css 가 이미
//   정의한 "보조 버튼" 토큰 쌍, SolDetail 의 '메시지카드' 버튼과 같은 조합을 재사용 — 공유하기는 SolCert 전례
//   그대로 onClick 없음, 눌러도 실제 공유 호출 없음)와 '확인'(전체폭 파랑 알약)을 나란히 둔다.
//
//   상세보기: 고정 시나리오 수신자(result.canon)면 이미 만들어진 이체결과 조회 상세('/finance/bank/
//   transfer-lookup/detail', SolData 고정값만 그려서 그 화면 자체가 정확함)로 보낸다 — SolSendState.ts 머리
//   주석이 명시한 그대로. 그 외 수신자는 그 화면이 보여줄 수 없는(그 화면은 SolData 만 읽는다) 다른 이체라서,
//   이번 송금에서 실제로 만든 SolSendResult 값을 그대로 보여주는 '/send/done/detail'(이 배치가 새로 만든
//   SolSendResultDetail, 아래 children) 로 대신 보낸다.
//
//   확인: 영상은 확인 직후 홈 위로 연말 이벤트 팝업이 뜬다(recon). 홈 화면은 이 배치 범위 밖이라 직접 띄울
//   수 없어, 이 완료 화면의 자식 오버레이 라우트('/send/done/event')를 거쳐 갔다가 그 팝업을 닫을 때 '/home'
//   으로 교체 이동한다 — 결과적으로 영상과 같은 순서(완료 확인 → 팝업 → 홈)가 된다. '오늘 하루 보지 않기'로
//   이미 스킵된 날이면 팝업 없이 바로 홈으로 보낸다(SolSendEventSkip.eventPopupSkippedToday 참고).
import { Outlet, useNavigate } from 'react-router-dom'
import './SolSendDone.css'
import { useSolSend } from './SolSendState.ts'
import { eventPopupSkippedToday } from './SolSendEventSkip.ts'

export default function SolSendDone() {
  const navigate = useNavigate()
  const { state, restart } = useSolSend()
  const res = state.result
  // 레이아웃 단계 가드가 이미 보장하지만(결과 없으면 '/send' 로 돌려보냄), 타입상 null 이라 방어적으로만 처리
  if (!res) return null

  // 화살표 함수로 둔다(function 선언은 호이스팅 때문에 TS 가 위 가드의 좁힌 타입을 못 물려받는다)
  const openDetail = () => {
    void navigate(res.canon ? '/finance/bank/transfer-lookup/detail' : '/send/done/detail')
  }

  function handleConfirm() {
    void navigate(eventPopupSkippedToday() ? '/home' : '/send/done/event', { replace: true })
  }

  return (
    <>
      <div className="sol-screen sol-page sol-send-done">
        <div className="sol-send-done__scroll">
          {/* 아이콘 2단계(영상 310.6~311.7 0.05s 간격 프레임 실측): 마운트 직후 회색 원 + '₩' → 마운트 ~0.45s 뒤
              위쪽 파란 그라데이션이 0.2s 동안 깔리면서 아이콘이 ≈5.5px 내려갔다가, ~0.7s 부터 0.2s 동안 제자리로
              올라오며 파란 원(rgb 2,92,249) + 흰 체크로 교차 페이드(₩ 위에 체크 레이어가 덮이는 방식 — 311.4s
              중간 프레임에 ₩ 잔상 위로 반투명 체크가 겹쳐 보임). 전부 CSS 애니메이션(SolSendDone.css). */}
          <span className="sol-send-done__icon">
            <WonIcon />
            <CheckIcon />
          </span>
          <h1 className="sol-send-done__headline">
            {res.recipient.holderName}님 계좌로{' '}
            <br />
            {res.amountText} 보냈어요.
          </h1>

          <div className="sol-send-done__actions">
            <button type="button" className="sol-send-done__outline" onClick={restart}>
              추가이체
            </button>
            <button type="button" className="sol-send-done__outline" onClick={openDetail}>
              상세보기
            </button>
          </div>
        </div>

        <div className="sol-send-done__footer">
          {/* 공유 — SolCert 의 "공유하기" 전례 그대로 onClick 없음: 탭해도 실제 공유 호출이 없다 */}
          <button type="button" className="sol-send-done__share">
            공유
          </button>
          <button type="button" className="sol-send-done__confirm" onClick={handleConfirm}>
            확인
          </button>
        </div>
      </div>
      <Outlet />
    </>
  )
}

// 리뷰 재실측(f_0156 PIL 픽셀 단위 대조, viewBox 56 기준으로 역산): 이전 패스는 'W' 지그재그 + 전체폭 가로줄
// 두 개(= '₩'을 "두 스트로크"로 오해한 모양)였지만, 실제 프레임을 픽셀 단위로 뜯어보면 가로줄이 전체 폭을
// 가로지르지 않는다 — 바깥쪽 두 획(왼쪽선·오른쪽선)에만 바깥으로 짧게 튀어나온 돌기가 한 번씩 있고, 가운데
// 봉우리는 그대로 지나간다(실측: 세 봉우리 전부 꼭짓점이 같은 높이 y≈16.7에서 시작, 골 두 개는 y≈40 에서
// 만난다 — 중심(28,28) 기준 좌우 대칭: 바깥 봉우리 x=28∓12.65, 골 x=28∓6.6, 돌기는 높이 y≈27 부근에서
// 바깥쪽으로만 폭 strokeWidth 만큼 더 튀어나옴). 원 배경색도 실측 rgb(129,140,160)으로 보정.
function WonIcon() {
  return (
    <svg className="sol-send-done__won" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="28" style={{ fill: '#818ca0' }} />
      <path
        d="M15.35 16.7 L21.4 40 L28 16.7 L34.6 40 L40.65 16.7 M18 27 H13.6 M38 27 H42.4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// 정착 상태(영상 311.6~311.7s, PIL 실측): 원 x 244~333 / y 214~303(물리 90px = 논리 56), 채움 rgb(2,92,249).
// 흰 체크는 t_311.7 프레임에 대해 '양팔 45° + 끝 직각(butt) + 꼭짓점 miter' 다각형을 4배 슈퍼샘플로 그려
// 흰 정도(0~1) 제곱오차 최소화로 맞춘 값(scratchpad v6/fit.py): 꼭짓점 물리 (283.1, 271.3), 왼팔 21.5px,
// 오른팔 35.5px, 획 8.56px → viewBox 56 환산(÷1.607). 영상의 체크 끝은 둥글지 않고 직각으로 잘려 있다.
function CheckIcon() {
  return (
    <svg className="sol-send-done__check" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="28" style={{ fill: '#025cf9' }} />
      <path
        d="M15.2 26.47 L24.66 35.93 L40.27 20.31"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5.33"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </svg>
  )
}
