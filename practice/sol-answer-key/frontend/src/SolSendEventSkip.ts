// SolSendEventSkip — 연말 이벤트 팝업(SolSendEventPopup.tsx)의 "오늘 하루 보지 않기" 상태만 다루는 순수 TS.
//   React 컴포넌트를 전혀 export 하지 않는 별도 파일인 이유: SolSendEventPopup.tsx(컴포넌트) 안에 이 로직을
//   같이 두면 react-refresh/only-export-components 에 걸린다(SolSendDirectory.ts 가 React 없는 순수 로직을
//   따로 두는 것과 같은 이유) — SolSendDone.tsx(완료 화면)도 팝업을 열지 말지 미리 알아야 해서 양쪽이 같이
//   import 한다.
const SKIP_KEY = 'sol-send-event-popup-skip-date'

function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** SolSendDone 이 '확인' 을 처리할 때 먼저 묻는다 — true 면 팝업을 건너뛰고 바로 '/home' 으로 보낸다 */
export function eventPopupSkippedToday(): boolean {
  try {
    return window.localStorage.getItem(SKIP_KEY) === todayKey()
  } catch {
    return false
  }
}

/** '오늘 하루 보지 않기'가 실제로 남기는 흔적 — 순수 로컬(localStorage), 서버·SolData·다른 배치 파일과 무관 */
export function skipEventPopupToday(): void {
  try {
    window.localStorage.setItem(SKIP_KEY, todayKey())
  } catch {
    // 저장 불가(프라이빗 모드 등)여도 조용히 무시 — 이번 한 번은 이미 닫는다
  }
}
