// SolSendEventPopup — '/send/done/event', '/send/done' 의 자식 오버레이. 영상 s_312.5 이후(완료 화면 [확인]
//   직후 홈 위로 뜨는 연말 이벤트 팝업, recon)를 재현한다. 홈 화면 자체는 이 배치 범위 밖이라 직접 띄울 수
//   없어, 완료 → [확인] → (스킵 안 됐으면) 이 오버레이 → 닫으면 '/home' 교체 이동, 순서로 같은 효과를 낸다
//   (SolSendDone.tsx 머리 주석). recon 은 "이 완료 흐름 때문에 뜬 것인지, 홈이 늘 띄우는 팝업인지 한 번 관찰로는
//   못 가른다"고 정직하게 남겼지만, 홈을 건드릴 수 없는 이 배치 범위 안에서 과제가 요구한 "완료 후 한 번
//   뜨고 닫을 수 있는" 팝업을 만드는 방법은 이 경로뿐이다.
//
//   '보러가기' 의 실제 목적지(혜택/이벤트 탭으로 추정)는 이 배치 범위 밖이라 장식(onClick 없음 — 이 앱 전체의
//   "실연 안 된·범위 밖 조작은 장식" 관례). '닫기'·'오늘 하루 보지 않기' 는 영상에서 둘 다 눌리지 않아 실제
//   동작은 확인되지 않았지만, 과제가 "닫을 수 있어야 한다"고 명시했고 이름이 다른 뜻을 가진 두 버튼을 나란히
//   죽은 채로 둘 수는 없어 — 이름 그대로 구현한다: 둘 다 닫지만 '오늘 하루 보지 않기'만 로컬(localStorage,
//   날짜 키)에 "오늘은 스킵" 표시를 남겨 그 날 안에는 이 팝업이 다시 뜨지 않게 한다. 서버·SolData·다른 배치
//   파일은 전혀 건드리지 않는 순수 클라이언트 로컬 상태다.
import { useNavigate } from 'react-router-dom'
import SolOverlay from './SolOverlay.tsx'
import { skipEventPopupToday } from './SolSendEventSkip.ts'
import './SolSendEventPopup.css'
import { SolCropSlot } from './SolCropArt.tsx'

export default function SolSendEventPopup() {
  const navigate = useNavigate()

  function close() {
    void navigate('/home', { replace: true })
  }

  function closeAndSkipToday() {
    skipEventPopupToday()
    close()
  }

  return (
    <SolOverlay>
      <div className="sol-send-event">
        <div className="sol-send-event__scroll">
          <div className="sol-send-event__art">
            <BearIllust />
          </div>
          <p className="sol-send-event__kicker">올해 마지막 모임, 회비는 우리가 낼게요</p>
          <h1 className="sol-send-event__headline">
            2026년 송년회비{' '}
            <br />
            1억 쏜다!
          </h1>
          {/* 보러가기 — 실제 목적지가 이 배치 범위 밖(혜택/이벤트 탭으로 추정)이라 장식. onClick 없음 */}
          <button type="button" className="sol-send-event__cta">
            보러가기
          </button>
        </div>
        <div className="sol-send-event__footer">
          <button type="button" className="sol-send-event__close" onClick={close}>
            닫기
          </button>
          <button type="button" className="sol-send-event__skip" onClick={closeAndSkipToday}>
            오늘 하루 보지 않기
          </button>
        </div>
      </div>
    </SolOverlay>
  )
}

/** 산타모자 쓴 흰 곰 마스코트 + 현금 부채 + 금화 — 실제 일러스트를 그대로 베끼지 않은 단순 도형(recon 묘사만 참고) */
function BearIllust() {
  return <SolCropSlot k="send.event-bear" slot={[236, 212]} at={[-1.188, -1.125]} className="sol-send-event__bear" />
}
