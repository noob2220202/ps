// 화면 녹화: 화면을 받아서(getDisplayMedia) 폰 부분만 잘라 MediaRecorder로 녹화 → 파일 다운로드.
// 폰 아래 [● 녹화] 버튼으로 시작 → 녹화가 시작되면 앱을 처음(검은 화면 → 시작화면)부터 다시 띄워서 앱이 켜지는 모습까지 찍힘.
//
// 폰 부분만 자르는 방법:
//  1) PC 크롬/엣지 + "이 탭" 공유: Region Capture (CropTarget.fromElement(폰) → track.cropTo()). 가장 선명
//  2) 그 밖 (안드로이드 크롬은 탭이 아니라 '폰 화면 전체'가 들어옴): 화면 영상을 <video>로 받아
//     매 프레임 <canvas>에 폰 영역만 그려서 canvas 를 녹화. 안드로이드는 전체화면으로 바꿔서 화면 = 페이지가 되게 함
//     (주소창·상태바가 없어야 폰 위치를 정확히 계산할 수 있음)
// 코덱: 안드로이드 크롬의 mp4(H.264 하드웨어 인코더)는 프레임이 깨진 파일이 나와서 webm(VP9/VP8)으로 저장
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { isCapture, setCapture } from "./capture";
import { isElectron, saveWithIntro } from "./electronBridge";
import { isIntroOn as isIntroVideoOn } from "./introVideo";
import { BLINK_MS, INTRO_OS, isIntroOn, syncBlink } from "./intro";
import { OS } from "./platform";
import kbankIntroMp4 from "../assets/intro/kbank-open-intro.mp4";
import kbankIntroWebm from "../assets/intro/kbank-open-intro.webm";
import ibkIntroMp4 from "../assets/intro/ibk-open-intro.mp4";
import kakaoIntroMp4 from "../assets/intro/kakao-open-intro.mp4";
import kakaoIntroWebm from "../assets/intro/kakao-open-intro.webm";
import { ALLONE, APP, KAKAO2 } from "../profile/session";
import { prefetch } from "../api/useApi";
import { paths } from "../api/endpoints";
import { holdLaunch, LAUNCH, setLaunchAt } from "../kakao2/launch";
import { setK2Indicator } from "../kakao2/chrome";
import { prepareK2Launch } from "../kakao2/Launch";
import { AO_INTRO_BLINK_ON_MS, prepareAlloneIntro, runAlloneIntro, showAlloneIntro } from "../allone/intro";

// ===== ibk2 인트로 (i-ONE Bank) =====
// 시계 · 배터리(오른쪽 아이콘 묶음)는 영상에서 지워 두고(scripts/ibk-intro-erase.py) 영상이 도는 동안 우리 상태바를 영상 위로 올려
// 그림 (PhoneFrame.css [data-intro-play]) → 녹화에 지금 시각과 정해 둔 배터리 값이 찍힘
// 영상 속 상태바 글자가 앱 쪽 색으로 바뀌는 장면 (30fps 장면 번호): 79 · 80 흐려짐, 81 반쯤 어두움, 82~ 진한 글자 → PhoneFrame.css 단계별 색
const ibkClockStep = (t: number) => {
  const n = Math.floor(t * 30 + 0.01);
  return n >= 82 ? "dark" : n >= 79 ? `f${n}` : "on";
};
// 영상이 끝나는 순간(2.80초) 상태바 캠코더 표시는 2.55초에 켜져서 0.25초째 켜져 있는 중
const IBK_INTRO_BLINK_ON_MS = 250;

// 케이뱅크 인트로 영상 = 녹화 cb67e5eb 3.03~5.60초 (30fps 로 고른 프레임 92~168, 77장 2.567초): 기기 홈 화면 → 금융 폴더 → K 탭 →
// 시작화면이 반쯤 밝아진 데까지. 같은 장면을 mp4(H.264 High 3.1)와 webm(VP9) 두 가지로 — H.264 를 못 트는 브라우저(오픈소스 Chromium 등)는 webm.
// 둘 다 녹화 원본에서 바로: ffmpeg -i 녹화.mp4 -vf "fps=30,trim=start_frame=91:end_frame=168,setpts=PTS-STARTPTS" -an -pix_fmt yuv420p
//   -colorspace bt709 -color_primaries bt709 -color_trc bt709 에 mp4 는 -c:v libx264 -profile:v high -level 3.1 -bf 0 -crf 20 -movflags +faststart,
//   webm 은 -c:v libvpx-vp9 -crf 24 -b:v 0 -row-mt 1. mp4 는 B 프레임 없이(-bf 0) — 있으면 첫 장면이 0.233초에서 시작해(편집 목록)
//   브라우저 시간·길이가 webm 과 달라짐. 프레임 평균 오차(녹화 30fps 프레임 대비) mp4 0.70 · webm 0.77 / 255
// 앱마다 인트로 영상: 형식들 · 초당 장면 수(마지막 장면 · 한 장면 길이) · 길이(초, duration 을 못 읽을 때) · 영상이 끝날 때 상태바 녹화 표시 위상(blinkOnMs) ·
// 앱을 띄우는 때(mount: "start" = 마지막 장면에서 시작화면부터, "resume" = 녹화 전에 홈을 영상 밑에 다 그려 두고 끝나는 순간 열리는 모습) · 첫 화면 뿌리(ready)
type IntroCfg = {
  sources: { src: string; type: string }[];
  fps: number;
  len: number;
  blinkOnMs: number;
  mount: "start" | "resume";
  ready: string;
};
const KBANK_INTRO: IntroCfg = {
  sources: [
    { src: kbankIntroMp4, type: 'video/mp4; codecs="avc1.64001F"' },
    { src: kbankIntroWebm, type: 'video/webm; codecs="vp9"' },
  ],
  // 시각 · 배터리는 영상에서 지워 둠 (영상 속 시계 · 빨간 녹화 알약 · 캠코더 자리 delogo=x=57:y=11:w=135:h=34, 배터리 delogo=x=531:y=13:w=46:h=29)
  // → 영상이 도는 동안에도 우리 상태바의 시각 · 알약 · 캠코더 · 배터리를 영상 위에 올려 그려서(PhoneFrame.css [data-intro-play])
  // 녹화에 지금 시각과 정해 둔 배터리 값이 찍힘. 만드는 명령은 위와 같고 -vf 끝에 그 두 delogo 를 붙임
  // 영상 끝(녹화 5.60초)에 캠코더 표시가 켜진 지: 영상 속 켜짐 2.200초(77장 중 67번째) → 끝 2.567초 = 0.37초째. 꺼짐은 녹화 5.713~5.738초 사이
  blinkOnMs: 370,
  fps: 30,
  len: 2.567,
  mount: "start",
  ready: ".kb-splash",
};

// kakao2 인트로 영상 = 녹화 IMG_5438 0.000~0.400초 (60fps 25장, 0.4167초): 앱 보관함 → 금융 폴더 B 아이콘을 눌렀다 뗌. 그 뒤 장면(커지는 앱 창)엔
// 실제 이름 · 잔액이 보여서 넣지 않고 앱이 직접 그림 (src/kakao2/Launch.tsx) — 녹화도 시작화면 없이 바로 홈이 열림.
// python3 scripts/kakao-intro-erase.py 녹화.MP4 src/assets/intro/kakao-open-intro: 시계 + 달 · 배터리를 지우고 2배(786 × 1704) bt709 tv 범위로,
// mp4 는 H.264 High 4.2 (-bf 0 -crf 18 +faststart), webm 은 VP9 (-crf 24). 상태바 시계 · 달 · 배터리는 영상이 도는 동안 우리가 영상 위에 그림
// (chrome.css [data-intro-play]). 아일랜드 녹화 점(1.5초 주기)은 영상 끝(0.4167초)에 k2-rec 1173ms 째 (launch.ts LAUNCH.recDotPhase)
const KAKAO_INTRO: IntroCfg = {
  sources: [
    { src: kakaoIntroMp4, type: 'video/mp4; codecs="avc1.64002A"' },
    { src: kakaoIntroWebm, type: 'video/webm; codecs="vp9"' },
  ],
  blinkOnMs: LAUNCH.recDotPhase,
  fps: 60,
  len: 0.4167,
  mount: "resume",
  ready: ".k2-home",
};

type State = { status: "idle" } | { status: "arming" } | { status: "recording"; startedAt: number; fullscreen: boolean; fakeCursor: boolean };

let state: State = { status: "idle" };
const listeners = new Set<() => void>();
const set = (s: State) => {
  state = s;
  const d = document.documentElement.dataset;
  if (s.status === "recording") d.recording = "on";
  else delete d.recording;
  if (s.status === "recording" && s.fakeCursor) d.fakeCursor = "on";
  else delete d.fakeCursor;
  listeners.forEach((fn) => fn());
};
export const useRecorder = () =>
  useSyncExternalStore(
    (fn) => (listeners.add(fn), () => void listeners.delete(fn)),
    () => state,
  );

export const canRecord = () => typeof navigator.mediaDevices?.getDisplayMedia === "function" && typeof MediaRecorder !== "undefined";
const MOBILE = /Android|iPhone|iPad/i.test(navigator.userAgent);

let stopCurrent: (() => void) | null = null;
export const stopRecording = () => stopCurrent?.();
// 모바일: 화면 공유를 허락한 뒤 한 번 더 누르면(전체화면은 버튼 누름 안에서만 켤 수 있어서) 시작
let armed: (() => void) | null = null;
export const beginArmed = () => armed?.();

// 녹화가 실제로 시작될 때 앱을 처음부터 다시 띄우라는 신호 (App 이 받음)
export const RESTART_EVENT = "bank:restart";

function pickFormat() {
  const mp4 = ["video/mp4;codecs=avc1", "video/mp4"];
  const webm = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  // PC: mp4 가 되면 mp4 (휴대폰·카톡에서 바로 재생). 모바일: webm (mp4 는 깨짐)
  const types = MOBILE ? [...webm, ...mp4] : [...mp4, ...webm];
  const type = types.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
  return { type, ext: type.startsWith("video/mp4") ? "mp4" : "webm" };
}

const pad = (n: number) => String(n).padStart(2, "0");
function fileName(ext: string) {
  const d = new Date();
  return `bank-clone_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.${ext}`;
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 버튼 클릭 안에서 바로 불러야 함(사용자 동작 필요). onStop: 끝나면 (저장 후)
export async function startRecording(target: HTMLElement, onStop?: () => void) {
  if (state.status !== "idle") return;
  const dpr = window.devicePixelRatio || 1;
  let display: MediaStream;
  try {
    display = await navigator.mediaDevices.getDisplayMedia({
      // 크기를 안 정하면 브라우저가 720p 정도로 낮춰서 줌 → 화면 원래 해상도까지 받도록 크게 요청
      video: MOBILE
        ? { frameRate: 60, width: { ideal: Math.round(screen.width * dpr) }, height: { ideal: Math.round(screen.height * dpr) } }
        : ({ frameRate: 60, width: { ideal: 3840 }, height: { ideal: 2160 }, cursor: "never" } as MediaTrackConstraints),
      audio: false,
      // 크롬: 지금 탭을 먼저 보여 주고, 다른 탭/창 대신 이 탭을 고르기 쉽게
      preferCurrentTab: true,
      selfBrowserSurface: "include",
    } as DisplayMediaStreamOptions);
  } catch {
    onStop?.(); // 사용자가 공유 창에서 취소
    return;
  }

  const [track] = display.getVideoTracks();
  const surface = track.getSettings().displaySurface;
  const isThisTab = surface === "browser";
  // Element Capture (크롬 132+): 폰 요소와 그 안쪽만 녹화 — 폰 위에 겹친 다른 요소(가짜 포인터)는 안 찍힘
  const elementCapture = isThisTab && "RestrictionTarget" in window && "restrictTo" in track;
  const regionCapture = !elementCapture && isThisTab && "CropTarget" in window && "cropTo" in track;
  const wholeScreen = surface === "monitor" || (MOBILE && !isThisTab);

  // 모바일(화면 전체): 한 번 더 눌러 전체화면으로 → 그다음 시작
  let fullscreen = false;
  if (wholeScreen && MOBILE && document.documentElement.requestFullscreen) {
    set({ status: "arming" });
    const go = await new Promise<boolean>((resolve) => {
      armed = () => resolve(true);
      track.addEventListener("ended", () => resolve(false), { once: true });
    });
    armed = null;
    if (!go) {
      set({ status: "idle" });
      onStop?.();
      return;
    }
    try {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      fullscreen = true;
      await sleep(350); // 전체화면으로 바뀐 뒤 화면 배치가 끝날 때까지
    } catch {
      // 전체화면이 안 되면 그냥 (위치가 조금 어긋날 수 있음)
    }
  }

  let recordStream: MediaStream = display;
  let cleanupCanvas = () => {};
  let fakeCursor = false;
  // 녹화하는 동안만 폰을 가까운 기기 픽셀로 옮겨 둠 (모든 앱):
  //  - 폰 위 · 왼끝이 픽셀 사이(예: 캡쳐모드 위 여백 = (창 높이 − 폰 높이) / 2 = 41.5px, toss 는 23.000125px)에 걸리면 Element Capture 가
  //    프레임을 하나도 안 내보내 0바이트 파일이 됐음 (크롬 158 시험: 위 23.000125 → 0장, 10 → 45장). 창 크기에 따라 어느 앱이든 걸림
  //  - kakao2 · allone: 폰 폭이 홀수(393)라 가운데에 두면 왼쪽 끝이 0.5px 에 걸려 영상 폭이 392 ↔ 394 로 오락가락함 (mp4 avc1 'codec description' 오류)
  // allone: DPR 3 에서는 크롬이 자리를 1/64px 단위로 내려 저장해(63.6667 → 63.65625) 0.01 검사에 걸려 되돌려졌음 → 1/64px 까지 봐줌
  // toss: 앱이 페이지를 23.67px 쯤 굴려 둬서 폰 위끝이 0.000125px 에 걸렸음 → 녹화하는 동안은 페이지를 맨 위에 고정하고 굴리지 못하게
  const unlockScroll = elementCapture || regionCapture ? lockPageScroll() : () => {};
  // 폰에 transform · translate 가 걸려 있으면 Element Capture 가 프레임을 안 내보냄(0바이트) → 앱이 거는 것(toss 화소 맞춤)은 녹화 동안 끄라는 신호
  // (toss/phoneSnap.ts 가 보고 translate 를 뺌). 그다음 여백으로 기기 화소에 맞춤
  if (elementCapture || regionCapture) {
    document.documentElement.dataset.recSnap = "on";
    target.style.translate = "";
  }
  const unsnap = elementCapture || regionCapture ? snapToDevicePixels(target, ALLONE ? 1 / 64 + 0.001 : undefined) : () => {};
  if (elementCapture) {
    // 0) Element Capture: 진짜 포인터는 폰 위에서 숨기고(녹화에 찍히므로), 폰 바깥 요소로 그린 가짜 포인터를 보여 줌
    const W = window as unknown as { RestrictionTarget: { fromElement(el: Element): Promise<unknown> } };
    try {
      const restrictionTarget = await W.RestrictionTarget.fromElement(target);
      await (track as unknown as { restrictTo(t: unknown): Promise<void> }).restrictTo(restrictionTarget);
      fakeCursor = true;
    } catch {
      const W2 = window as unknown as { CropTarget?: { fromElement(el: Element): Promise<unknown> } };
      if (W2.CropTarget && "cropTo" in track) await (track as unknown as { cropTo(t: unknown): Promise<void> }).cropTo(await W2.CropTarget.fromElement(target));
    }
  } else if (regionCapture) {
    // 1) Region Capture
    const W = window as unknown as { CropTarget: { fromElement(el: Element): Promise<unknown> } };
    const cropTarget = await W.CropTarget.fromElement(target);
    await (track as unknown as { cropTo(t: unknown): Promise<void> }).cropTo(cropTarget);
  } else if (isThisTab || wholeScreen) {
    // 2) canvas 로 직접 자르기. 화면 영상 px ÷ 페이지 CSS px = k
    const video = document.createElement("video");
    video.srcObject = display;
    video.muted = true;
    video.playsInline = true;
    await video.play();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    let frame = 0;
    const draw = () => {
      const r = target.getBoundingClientRect();
      const vv = window.visualViewport;
      const vw = vv?.width ?? window.innerWidth;
      const k = video.videoWidth / (isThisTab ? window.innerWidth : vw * (vv?.scale ?? 1));
      const scale = isThisTab ? 1 : (vv?.scale ?? 1);
      const ox = isThisTab ? 0 : (vv?.offsetLeft ?? 0);
      const oy = isThisTab ? 0 : (vv?.offsetTop ?? 0);
      const w = Math.round(r.width * scale * k);
      const h = Math.round(r.height * scale * k);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.drawImage(video, (r.left - ox) * scale * k, (r.top - oy) * scale * k, w, h, 0, 0, w, h);
      frame = requestAnimationFrame(draw);
    };
    draw();
    recordStream = canvas.captureStream(60);
    cleanupCanvas = () => {
      cancelAnimationFrame(frame);
      video.srcObject = null;
    };
  }
  // 다른 탭/창을 골랐으면 자르지 않고 고른 화면 그대로 녹화

  const { type, ext } = pickFormat();
  const recorder = new MediaRecorder(recordStream, { ...(type && { mimeType: type }), videoBitsPerSecond: 16_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const onFsChange = () => !document.fullscreenElement && stopCurrent?.();
  recorder.onstop = async () => {
    cleanupCanvas();
    unsnap();
    unlockScroll();
    delete document.documentElement.dataset.recSnap;
    display.getTracks().forEach((t) => t.stop());
    document.removeEventListener("fullscreenchange", onFsChange);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    const blob = new Blob(chunks, { type: type || "video/webm" });
    stopCurrent = null;
    set({ status: "idle" });
    // 프로그램판(.exe)이고 인트로 영상 설정이 켜져 있으면: 메인 프로세스가 ffmpeg로 앞에 붙여서 저장(다른 자리 선택창)
    if (isElectron && isIntroVideoOn()) {
      const result = await saveWithIntro(blob, ext);
      if (result.ok || result.canceled) {
        onStop?.();
        return;
      }
      // 실패하면(ffmpeg 오류 등) 평소처럼 그냥 다운로드
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName(ext);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    onStop?.();
  };
  stopCurrent = () => recorder.state !== "inactive" && recorder.stop();
  // 브라우저·폰의 "공유 중지"나 전체화면 나가기(뒤로가기)로 멈춰도 저장되게
  track.addEventListener("ended", () => stopCurrent?.());
  if (fullscreen) document.addEventListener("fullscreenchange", onFsChange);

  // 인트로(kbank2 · kakao2): 실제 기기 영상(홈 화면 → 금융 폴더 → K 탭 / 앱 보관함 → B 탭)을 폰 위에 덮어 첫 장면까지 받아 둔 뒤 녹화 시작
  // → 녹화 첫 프레임이 영상 첫 장면 (받는 동안의 검은 화면이 녹화 앞에 붙지 않게)
  // 영상을 찍은 기기 모드에서만 (kbank2 = 갤럭시, ?os=ios 면 틀지 않음 · kakao2 = 아이폰)
  const ibk = APP === "ibk";
  const cfg = KAKAO2 ? KAKAO_INTRO : APP === "kbank" ? KBANK_INTRO : null;
  const intro = cfg && isIntroOn() && OS === INTRO_OS ? await loadIntro(target, cfg) : null;
  // allone(NH올원뱅크): 영상 대신 그린 아이폰 홈 화면 장면 (src/allone/intro.ts → launch/intro.ts). 글꼴 · 워드마크를 먼저 다 받아 둠
  const alloneIntro = ALLONE && isIntroOn() && OS === INTRO_OS;
  if (alloneIntro) await prepareAlloneIntro();
  // 앱을 검은 화면으로 돌려 놓고, 그 모습이 한 프레임 그려진 뒤 녹화 시작 → 시작화면부터
  window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "off" }));
  // allone 인트로: 장면이 폰 전체를 덮은 프레임이 녹화 첫 프레임 (검은 화면 없이)
  if (alloneIntro) showAlloneIntro();
  await nextFrame();
  // kakao2: 시작화면 없이 이미 켜져 있던 앱이 열림 → 녹화 전에 홈을 영상 밑에 다 그려 두고 열리는 모습의 첫 모습까지 깔아 둠
  const launch = cfg && intro && cfg.mount === "resume" ? await resumeUnder(target, intro, cfg) : null;
  const started = new Promise((r) => recorder.addEventListener("start", r, { once: true }));
  // 녹화 내내 매 프레임 찍히게 (모든 앱, 탭 · 요소 녹화): 화면이 가만히 있으면 크롬이 새 프레임을 안 내보내서 영상이 마지막으로 바뀐 데서
  // 끝나 버리거나(kakao2 시험: 8초 녹화 → 3.4초 파일) 장면 시각이 겹쳐 깨졌음 (keepCapturing). canvas 로 자르는 길은 매 프레임 그려서 필요 없음
  if (elementCapture || regionCapture) {
    const stopKeep = keepCapturing(target);
    recorder.addEventListener("stop", stopKeep, { once: true });
  }
  recorder.start();
  set({ status: "recording", startedAt: Date.now(), fullscreen, fakeCursor });
  if (ibk && isIntroOn()) {
    // ibk2: 녹화 시작 뒤 영상을 틀고, 끝나자마자 시작화면 (영상이 폰 프레임과 같은 기기·해상도라 상태바·3버튼 내비바가 안 끊김)
    await playIbkIntro(target);
    window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "start" }));
  } else if (cfg && intro) {
    // 녹화기가 첫 프레임을 받기 시작한 뒤에 틀어야 영상 첫 장면부터 찍힘 (바로 틀면 앞 5장쯤이 빠졌음, 시험 녹화 rec1)
    await started;
    await nextFrame();
    // 영상을 틀고, 끝나면 바로 시작화면 (영상과 폰 틀이 같은 기기·같은 비율이라 상태바·손잡이가 안 끊기고 한 번의 녹화로 이어짐)
    // 시각 · 배터리는 지금 값 그대로 (영상 속 시계 · 배터리는 지워 둠). 매 프레임 찍기(keepCapturing)는 녹화 시작 때 이미 켬
    await playIntro(intro, target, cfg, launch);
  } else if (alloneIntro) {
    // allone: 녹화기가 첫 프레임을 받은 뒤 장면을 돌림 (kakao2 와 같은 이유). 장면이 가만히 있는 동안에도 매 프레임 찍히게 keepCapturing,
    // 아일랜드 녹화 점 위상은 녹화 0.62초에 가장 어둡게. 앱이 열리는 순간(D) 인트로가 RESTART "start" → AlloneSplash 가 흰 화면으로 밑에
    await started;
    await nextFrame();
    syncBlink(AO_INTRO_BLINK_ON_MS);
    await runAlloneIntro(() => window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "start" })));
  } else {
    await sleep(600);
    window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "start" }));
  }
}


function playIbkIntro(target: HTMLElement) {
  return new Promise<void>((resolve) => {
    const video = document.createElement("video");
    video.src = ibkIntroMp4;
    video.muted = true;
    video.playsInline = true;
    video.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:999;";
    const d = document.documentElement.dataset;
    const done = () => {
      syncBlink(IBK_INTRO_BLINK_ON_MS); // 영상 속 캠코더 표시 깜빡임을 우리 상태바가 같은 위상으로 이어 받음
      delete d.introPlay;
      video.remove();
      resolve();
    };
    video.addEventListener("ended", done, { once: true });
    video.addEventListener("error", done, { once: true });
    // 영상이 덮는 동안 우리 상태바 시각을 영상 위에 (흰색 → 영상 끝 무렵 영상 글자처럼 흐려졌다가 진한 글자)
    d.introPlay = "on";
    const step = (t: number) => (d.introPlay = ibkClockStep(t));
    const onFrame = (_now: number, meta: { mediaTime: number }) => {
      if (!d.introPlay) return;
      step(meta.mediaTime);
      video.requestVideoFrameCallback(onFrame);
    };
    if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(onFrame);
    else (video as HTMLVideoElement).addEventListener("timeupdate", () => d.introPlay && step((video as HTMLVideoElement).currentTime));
    target.appendChild(video);
    video.play().catch(done);
  });
}

// 녹화가 끊기지 않게: 인트로 영상(2.6초 동안 화면 전체가 30fps 로 바뀜)이 끝나면 크롬 화면 캡처가 '움직이는 영역'을 그 영상으로 잡은 채
// 0.4초 동안 새 프레임을 안 내보내고(시작화면 첫 0.4초·상태바가 바뀌는 모습이 빠짐), 그 뒤로도 0.5~0.75초 간격으로만 찍었음
// (시험 녹화: 영상 끝 → 시작화면 첫 프레임 +0.40초, 언제 영상을 걷든 같음). 폰 전체를 덮는 거의 투명한 흰 막의 투명도를
// 매 프레임 0.001 ↔ 0.002 로 바꿔(색 차이 0.5 단계 미만이라 안 보임) 녹화가 끝날 때까지 매 프레임 찍히게 함. 탭 · 요소 녹화 모두
function keepCapturing(target: HTMLElement) {
  const el = document.createElement("div");
  el.style.cssText = "position:absolute;inset:0;z-index:998;pointer-events:none;background:#fff;opacity:0.001";
  target.appendChild(el);
  const anim = el.animate([{ opacity: 0.001 }, { opacity: 0.002 }], { duration: 1000 / 60, iterations: Infinity, direction: "alternate" });
  return () => {
    anim.cancel();
    el.remove();
  };
}

// 틀 수 있는 영상부터 (canPlayType 이 "" 이면 뺌. 다 "" 이면 그래도 차례로 시도)
function introSources(cfg: IntroCfg) {
  const probe = document.createElement("video");
  const ok = cfg.sources.filter((s) => probe.canPlayType(s.type) !== "");
  return ok.length ? ok : cfg.sources;
}

// 인트로 영상을 폰 위에 덮고 끝까지 받아 둠(첫 장면이 보이는 채 멈춤). 이 형식을 못 틀면 다음 형식, 다 안 되거나 5초 안에 못 받으면 null (인트로 없이)
function loadIntro(target: HTMLElement, cfg: IntroCfg) {
  return new Promise<HTMLVideoElement | null>((resolve) => {
    const list = introSources(cfg);
    let i = 0;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:999;";
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      video.removeEventListener("canplaythrough", onReady);
      video.removeEventListener("error", onError);
      if (!ok) video.remove();
      // 영상이 폰을 덮는 순간부터 우리 상태바(시각 · 알약 · 캠코더)를 영상 위로 (영상 속 시계는 지워 둠 — 녹화 첫 프레임부터 지금 시각)
      else document.documentElement.dataset.introPlay = "on";
      resolve(ok ? video : null);
    };
    const onReady = () => finish(true);
    const onError = () => {
      if (++i >= list.length) return finish(false);
      video.src = list[i].src;
      video.load();
    };
    const timer = setTimeout(() => finish(false), 5000);
    video.addEventListener("canplaythrough", onReady);
    video.addEventListener("error", onError);
    video.src = list[0].src;
    target.appendChild(video);
  });
}

// 영상을 끝까지 틀고 바로 시작화면으로. 마지막 장면(2.533초)이 나오는 순간 시작화면을 영상 밑에 미리 띄워 두고, 그 장면이 1/30초
// 보인 뒤 곧바로 영상을 걷음 → 녹화 원본처럼 마지막 장면(5.566초, 반쯤 밝아진 회색) 다음 장면이 흰 시작화면 (사이에 검은 화면·같은 장면 반복 없이).
// 'ended' 는 마지막 장면이 나오고 38ms 뒤에야 와서(시험 녹화) 기다리면 회색 장면이 한 장 더 찍힘 → 장면 시각으로 맞추고 'ended' 는 대비로만
// kakao2 (60fps): 마지막 장면(0.400초)이 1/60초 보인 뒤 = 녹화 0.4167초(H)부터 앱이 열리는 모습 (영상은 그 뒤 그림이 됨, src/kakao2/Launch.tsx)
const oneFrame = () => new Promise((r) => requestAnimationFrame(r));
function playIntro(video: HTMLVideoElement, target: HTMLElement, cfg: IntroCfg, launch: K2Launch | null) {
  return new Promise<void>((resolve) => {
    let mounted = cfg.mount !== "start"; // resume: 홈은 녹화 전에 이미 밑에 그려 둠 (resumeUnder)
    const mount = () => {
      if (mounted) return;
      mounted = true;
      window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "start" }));
    };
    const lastFrame = video.duration - 1.5 / cfg.fps;
    // kakao2: 끝나기 6장(0.1초) 전에 앱이 켜질 때(H = 마지막 장면이 1/60초 보인 뒤)를 정해 홈 · 상태바 · 홈 인디케이터 켜짐 연출과 녹화 점 위상,
    // 열리는 모습(영상 숨기기 · 앱 창 움직임 · B 아이콘)을 그때 시작하도록 영상 밑에 걸어 둠 (H 에 하면 무거워서 마지막 장면이 3~4장 더 찍혔음,
    // src/kakao2/Launch.tsx). 앱이 켜진 때는 애니메이션 시계(프레임 시작 시각)로: 이 장면을 고른 프레임(presentationTime) + 남은 길이.
    // 그 프레임은 1/60초 뒤에 화면에 나오고(expectedDisplayTime), 같은 프레임에서 시작한 애니메이션도 같이 나옴. 반올림에 걸리지 않게 4ms 앞당김
    const armFrom = video.duration - 6.5 / cfg.fps;
    let launchAt = 0;
    const arm = (meta: { mediaTime: number; presentationTime: number }) => {
      launchAt = meta.presentationTime + (video.duration - meta.mediaTime) * 1000 - 4;
      flushSync(() => {
        setLaunchAt(launchAt);
        syncBlink(cfg.blinkOnMs - (launchAt - performance.now()));
      });
      launch?.arm(launchAt);
    };
    const onFrame = (_now: number, meta: { mediaTime: number; expectedDisplayTime: number; presentationTime: number }) => {
      if (cfg.mount === "resume" && !launchAt && meta.mediaTime >= armFrom) arm(meta);
      if (meta.mediaTime < lastFrame) return video.requestVideoFrameCallback(onFrame);
      mount();
      // 마지막 장면이 화면에 나온 때 + 한 장면 − 반 프레임(8ms): 그다음 그리는 프레임부터 시작화면
      setTimeout(done, Math.max(0, meta.expectedDisplayTime + 1000 / cfg.fps - 8 - performance.now()));
    };
    if ("requestVideoFrameCallback" in video) video.requestVideoFrameCallback(onFrame);

    let ended = false;
    const done = async () => {
      if (ended) return;
      ended = true;
      const endAt = performance.now();
      clearTimeout(guard);
      const d = document.documentElement.dataset;
      if (cfg.mount === "resume") {
        // kakao2: 앱이 켜진 때(H). 장면 시각을 못 받았으면(requestVideoFrameCallback 없음 · 영상 멈춤) 지금으로 켜짐 연출을 그림
        // → 영상은 뒤 그림이 되고 앱 창이 커짐, 416ms 뒤 걷음 (src/kakao2/Launch.tsx)
        if (!launchAt) arm({ mediaTime: video.duration, presentationTime: endAt });
        delete d.introPlay;
        if (launch) launch.start();
        else video.remove();
        resolve();
        return;
      }
      // 상태바가 영상 속 흰 글자(어두운 기기 홈 화면 테마)에서 #494949 로 서서히 바뀜 (PhoneFrame.css [data-intro-end]). 영상이 끝난 때부터
      d.introEnd = "on";
      setTimeout(() => delete d.introEnd, 600); // 가장 긴 손잡이 410ms 가 끝난 뒤
      mount();
      // 시작화면이 그려질 때까지 (대개 이미 그려져 있음. 로그인·프로필 고르기 중이면 그냥 넘어감)
      for (let i = 0; i < 6 && !target.querySelector(cfg.ready); i++) await oneFrame();
      // 영상 속 캠코더 깜빡임을 우리 상태바가 같은 위상으로 이어 받음 (영상이 끝난 때 기준 — 기다린 만큼 더함)
      syncBlink(cfg.blinkOnMs + (performance.now() - endAt));
      delete d.introPlay;
      video.remove();
      resolve();
    };
    // 영상이 멈춰 버려도(디코딩·네트워크) 녹화가 영상에 갇히지 않게
    const guard = setTimeout(done, (Number.isFinite(video.duration) ? video.duration * 1000 : 3000) + 3000);
    video.addEventListener("ended", done, { once: true });
    video.addEventListener("error", done, { once: true });
    // 캠코더 깜빡임은 영상 끝에 켜진 지 blinkOnMs 가 되도록 첫 장면 위상으로 맞춤 (상태바는 loadIntro 때부터 영상 위)
    const lenMs = (Number.isFinite(video.duration) ? video.duration : cfg.len) * 1000;
    syncBlink((((cfg.blinkOnMs - lenMs) % BLINK_MS) + BLINK_MS) % BLINK_MS);
    // kakao2: 영상이 도는 동안 상태바 달이 흐렸다가 또렷해짐 (chrome.css [data-intro-play="play"])
    if (KAKAO2) document.documentElement.dataset.introPlay = "play";
    video.play().catch(done);
  });
}

// kakao2: 녹화를 시작하기 전에 영상(맨 위) 밑에서 앱을 켜 홈까지 다 그려 둠 — 홈 데이터 · 글꼴 · 그림까지 (영상이 끝나는 순간 그대로 열리게).
// 켜짐 연출(launch.ts)은 영상이 끝날 때까지 잡아 두고, 상태바 시각 옆은 앱 보관함처럼 달(집중 모드). 끝으로 열리는 모습의 첫 모습을 깔고
// 그것까지 다 그려질 때까지 기다림 (src/kakao2/Launch.tsx)
type K2Launch = ReturnType<typeof prepareK2Launch>;
async function resumeUnder(target: HTMLElement, video: HTMLVideoElement, cfg: IntroCfg) {
  holdLaunch();
  setK2Indicator("moon");
  await prefetch(paths.home);
  window.dispatchEvent(new CustomEvent(RESTART_EVENT, { detail: "resume" }));
  // 로그인 · 프로필 고르기 중이면 홈이 안 뜨므로 4초까지만
  const until = performance.now() + 4000;
  while (!target.querySelector(cfg.ready) && performance.now() < until) await oneFrame();
  await nextFrame(); // 홈이 그린 글자의 글꼴 조각 받기가 시작되도록
  const imgs = [...target.querySelectorAll<HTMLImageElement>(".phone__viewport img")];
  await Promise.race([Promise.all([document.fonts.ready, ...imgs.map((img) => img.decode().catch(() => {}))]), sleep(3000)]);
  await nextFrame();
  const launch = prepareK2Launch(target, video);
  for (let i = 0; i < 3; i++) await nextFrame();
  return launch;
}

// 페이지를 맨 위로 굴리고 녹화 동안 굴리지 못하게 (html overflow hidden). 되돌리는 함수를 줌
function lockPageScroll() {
  const root = document.documentElement;
  const { overflow } = root.style;
  root.style.overflow = "hidden";
  window.scrollTo(0, 0);
  const keep = () => (window.scrollX || window.scrollY) && window.scrollTo(0, 0);
  window.addEventListener("scroll", keep);
  return () => {
    window.removeEventListener("scroll", keep);
    root.style.overflow = overflow;
  };
}

// 요소의 왼쪽 · 위끝을 가장 가까운 기기 픽셀로: 여백을 조금 바꿈 (transform 을 주면 Element Capture 가 프레임을 안 내보냈음).
// 왼쪽 여백은 auto(가운데)라 계산값을 믿지 않고 부모 왼끝에서 잼. 바꿔도 정수 픽셀이 안 되면(tol CSS px 넘게 어긋나면) 그대로 둠. 되돌리는 함수를 줌
function snapToDevicePixels(el: HTMLElement, tol = 0.01) {
  const dpr = window.devicePixelRatio || 1;
  const off = (v: number) => (Math.round(v * dpr) - v * dpr) / dpr;
  const r = el.getBoundingClientRect();
  const parent = el.parentElement;
  if (!parent || (!off(r.left) && !off(r.top))) return () => {};
  const { marginLeft, marginTop } = el.style;
  const undo = () => {
    el.style.marginLeft = marginLeft;
    el.style.marginTop = marginTop;
  };
  el.style.marginLeft = `${r.left - parent.getBoundingClientRect().left + off(r.left)}px`;
  el.style.marginTop = `${parseFloat(getComputedStyle(el).marginTop) + off(r.top)}px`;
  const after = el.getBoundingClientRect();
  if (Math.abs(off(after.left)) > tol || Math.abs(off(after.top)) > tol || Math.abs(after.left - r.left) > 1 || Math.abs(after.top - r.top) > 1) undo();
  return undo;
}

// 폰 화면 녹화 (폰 아래 [● 녹화] / 🔔 패널): 녹화하는 동안은 캡쳐모드로 테두리를 숨겼다가 끝나면 원래대로
export function recordPhone() {
  const phone = document.querySelector<HTMLElement>(".phone");
  if (!phone) return;
  const wasCapture = isCapture();
  setCapture(true);
  startRecording(phone, () => setCapture(wasCapture));
}
