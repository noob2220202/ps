import { ALLONE, APP, HAS_INTRO, KAKAO2 } from "../profile/session";

export type Os = "android" | "ios";

const isOs = (v: string | null): v is Os => v === "android" || v === "ios";

function read(): string | null {
  try {
    return localStorage.getItem("os");
  } catch {
    return null;
  }
}

// 우선순위: 주소의 ?os= → 지난번 선택 → 실제 기기(UA). 화면 이동하면 쿼리가 사라지므로 저장해 둔다.
const param = new URLSearchParams(location.search).get("os");
const stored = read();

// ibk2(녹화 인트로를 켠 i-ONE Bank)는 인트로 영상과 같은 갤럭시 기기 화면만 (상태바 · 3버튼 내비바를 그 기기에 맞춰 만듦) → 아이폰으로 바꾸지 않음
export const IBK2 = APP === "ibk" && HAS_INTRO;
// 녹화 기기로 고정: ibk2 = 갤럭시, kakao2 = 아이폰, toss = 갤럭시, allone = 아이폰 (영상 기기와 같은 틀 · 상태바). null 이면 기기 스위치로 고름
// (allone 은 data-kakao2 를 켜지 않음 — kakao2 화면 전환 · 인트로 CSS 가 걸리므로. allone 틀은 html[data-app="allone"] 로)
export const DEVICE_LOCK: Os | null = IBK2 ? "android" : KAKAO2 ? "ios" : APP === "toss" ? "android" : ALLONE ? "ios" : null;
export const OS: Os = DEVICE_LOCK
  ? DEVICE_LOCK
  : isOs(param)
  ? param
  : isOs(stored)
    ? stored
    : /iPhone|iPad|iPod/.test(navigator.userAgent)
      ? "ios"
      : "android";

try {
  localStorage.setItem("os", OS);
} catch {
  // 사파리 사생활 보호 모드 등에서는 저장 실패 → 이번 세션만 적용
}

// 토스: 앱 안(화면 전환 · 키보드 · 스피너)은 녹화 기기(갤럭시) 그대로 두고, 폰 틀의 상태바 · 아래 바만 갤럭시 / 아이폰으로 고름
// (?os= · 🔔 기기 · PC 스위치). OS 는 늘 android 라 "os" 저장값과 따로 "toss-frame" 에 기억
function readFrame(): string | null {
  try {
    return localStorage.getItem("toss-frame");
  } catch {
    return null;
  }
}
const storedFrame = APP === "toss" ? readFrame() : null;
export const FRAME_OS: Os =
  APP !== "toss"
    ? OS
    : isOs(param)
      ? param
      : isOs(storedFrame)
        ? storedFrame
        : /iPhone|iPad|iPod/.test(navigator.userAgent)
          ? "ios"
          : "android";
if (APP === "toss") {
  try {
    localStorage.setItem("toss-frame", FRAME_OS);
  } catch {
    // 저장 실패 → 이번 세션만
  }
  document.documentElement.dataset.tossFrame = FRAME_OS;
}

// CSS에서 [data-os="ios"] 로 플랫폼별 스타일을 나눈다
document.documentElement.dataset.os = OS;
// ibk2: 인트로 영상 기기에 맞춘 상태바 · 진짜 폰에서도 프레임 그대로 (PhoneFrame.css · global.css 의 [data-ibk2])
if (IBK2) document.documentElement.dataset.ibk2 = "on";
// kakao2: 녹화 기기(393 x 852) 틀 · 글꼴 · 새 화면 스타일 (global.css 등의 html[data-kakao2])
if (KAKAO2) document.documentElement.dataset.kakao2 = "on";
