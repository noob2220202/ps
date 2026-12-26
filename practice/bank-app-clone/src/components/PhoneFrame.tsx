import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useStatusBarStyle } from "../hooks/useStatusBar";
import { setBattery, setClock, syncClock, useDeviceStatus, useNow } from "../platform/deviceStatus";
import { DEVICE_LOCK, FRAME_OS, IBK2, OS } from "../platform/platform";
import { canRecord, recordPhone, useRecorder } from "../platform/recorder";
import { THEME, THEME_LOCK } from "../platform/theme";
import { ALLONE, APP, HAS_INTRO, KAKAO2, TOSS } from "../profile/session";
import { BLINK_MS, INTRO_OS, setIntro, useBlinkEpoch, useIntro } from "../platform/intro";
import { useKbankSent } from "../kbank/notice";
import { K2HomeIndicator, K2Island, K2StatusBar } from "../kakao2/StatusBar";
import { K2LoadingDim } from "../kakao2/LoadingDim";
import { K2LaunchIcon } from "../kakao2/Launch";
import { TossStatusBar } from "../toss/StatusBar";
import { AlloneStatusBar } from "../allone/StatusBar";
import { AlloneHomeIndicator } from "../allone/HomeIndicator";
import "./PhoneFrame.css";

function useClock() {
  const now = useNow();
  return `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
}

function AndroidIcons() {
  const { battery } = useDeviceStatus();
  return (
    <span className="statusbar__right">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M3 9.5a14 14 0 0 1 18 0l-2 2.3a11 11 0 0 0-14 0Zm4 4.6a8 8 0 0 1 10 0l-2 2.3a5 5 0 0 0-6 0ZM12 20l-2.3-2.6a3.5 3.5 0 0 1 4.6 0Z" />
      </svg>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M3 20h3v-4H3Zm5 0h3v-8H8Zm5 0h3V8h-3Zm5 0h3V4h-3Z" />
      </svg>
      <span>{battery}%</span>
      <span className="statusbar__battery" style={{ ["--lv" as string]: `${battery}%` }} />
    </span>
  );
}

// iOS 상태바: 셀룰러 4칸 + 와이파이 부채꼴 + 둥근 배터리(옅은 테두리, 잔량만큼 채움)
function IosIcons() {
  const { battery } = useDeviceStatus();
  return (
    <span className="statusbar__right statusbar__right--ios">
      <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
        <rect x="0" y="8" width="3" height="4" rx="1" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="3" width="3" height="9" rx="1" />
        <rect x="15" y="0" width="3" height="12" rx="1" />
      </svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
        <path d="M8 2.4c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.6 10.6 0 0 0 8 .6 10.6 10.6 0 0 0 .5 3.6l1.2 1.3A9 9 0 0 1 8 2.4Zm0 3.5c1.5 0 2.9.6 4 1.6l1.2-1.3A7.4 7.4 0 0 0 8 4.1a7.4 7.4 0 0 0-5.2 2.1L4 7.5a5.7 5.7 0 0 1 4-1.6ZM8 12l2.6-2.8a3.7 3.7 0 0 0-5.2 0Z" />
      </svg>
      <span className="ios-battery">
        <span className={`ios-battery__level${battery <= 20 ? " ios-battery__level--low" : ""}`} style={{ width: `${battery}%` }} />
      </span>
    </span>
  );
}

// i-ONE Bank 녹화 기기 상태바 오른쪽 (spec/home.md 2-1, 클론 x): "LTE⁺"(아래 옅은 ↑↓) 288.7~306.8 · 신호 막대 4개 310.3~319.8
// · "38%" 325.6~350.0 · 세로 배터리 352.6~359.9 (위 꼭지, 위쪽 #bebebe · 아래 잔량만큼 #454545). 막대·글자 기준선 녹화 y 20.2
// ibk2 상태바 왼쪽 알림 아이콘: 인트로 영상(같은 기기 홈 화면) 아이콘을 프레임 70여 장 평균으로 재서 벡터로 다시 그림 (영상 좌표 그대로,
// 잘라 붙인 그림은 영상 화질 그대로라 뭉개져 보였음). 화면 녹화 중(모서리 괄호 안 캠코더) 2개 · 메일(오른쪽 아래 배지) · 점.
// 첫 캠코더는 괄호만 여기, 안쪽 캠코더는 영상에서도 깜빡여서 IbkRecIcon
function IbkNotifIcons() {
  return (
    <svg className="ibk-sb-left" width="384" height="29.4" viewBox="0 0 384 29.4" fill="currentColor" aria-hidden>
      {/* 메일 테두리는 배지 둘레만큼 비움 */}
      <mask id="ibk-sb-mailcut">
        <rect width="384" height="30" fill="#fff" />
        <circle cx="109.83" cy="18.91" r="3.47" fill="#000" />
      </mask>
      <path d="M66.36 9.8h2.1v1.05h-1.05v1.05h-1.05ZM77.23 9.8h-2.1v1.05h1.05v1.05h1.05ZM66.36 20.45h2.1v-1.05h-1.05v-1.05h-1.05ZM77.23 20.45h-2.1v-1.05h1.05v-1.05h1.05ZM83.28 9.8h2.1v1.05h-1.05v1.05h-1.05ZM94.15 9.8h-2.1v1.05h1.05v1.05h1.05ZM83.28 20.45h2.1v-1.05h-1.05v-1.05h-1.05ZM94.15 20.45h-2.1v-1.05h1.05v-1.05h1.05Z" />
      <rect x="85.91" y="13.19" width="4.1" height="3.87" rx="0.35" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M90.1 14.67L91.75 12.88V17.38L90.1 15.59Z" />
      <g mask="url(#ibk-sb-mailcut)">
        <rect x="101.15" y="12.01" width="9.31" height="6.9" rx="0" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M101.4 12.25L105.81 15.27L110.22 12.25" fill="none" stroke="currentColor" strokeWidth="0.8" strokeLinejoin="round" />
      </g>
      <circle cx="109.83" cy="18.91" r="1.41" />
      <circle cx="122.75" cy="15.06" r="1.93" />
    </svg>
  );
}

// 첫 캠코더 안쪽 = 깜빡이는 화면 녹화 중 표시. 늘 1초 주기로 깜빡이고, 인트로가 끝나는 순간 영상과 같은 위상으로 다시 맞춤
// (intro.ts syncBlink). 위상이 바뀔 때만 새로 그려서 애니메이션 처음부터
function IbkRecIcon() {
  const epoch = useBlinkEpoch();
  return <IbkRecImg key={epoch} epoch={epoch} />;
}
function IbkRecImg({ epoch }: { epoch: number }) {
  const [delay] = useState(() => -((performance.now() - epoch) % BLINK_MS));
  return (
    <svg
      className="ibk-sb-left ibk-sb-rec"
      width="384"
      height="29.4"
      viewBox="0 0 384 29.4"
      fill="currentColor"
      aria-hidden
      style={{ animationDelay: `${delay}ms` }}
    >
      <rect x="68.99" y="13.19" width="4.1" height="3.87" rx="0.35" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M73.18 14.67L74.83 12.88V17.38L73.18 15.59Z" />
    </svg>
  );
}

// ibk2: 오른쪽 아이콘을 인트로 영상(같은 기기) 상태바와 겹쳐 맞춤 — 원래 IBK 녹화 좌표보다 LTE +7.25 · 신호 +8 · 배터리 +8.75, 아래로 0.5
function IbkIcons() {
  const { battery } = useDeviceStatus();
  const fill = Math.min(10.5, (battery / 100) * 10.5 + 0.5);
  const shift = (String(battery).length - 2) * 7.86; // "100%" 처럼 글자가 길면 LTE·신호를 그만큼 왼쪽으로
  return (
    <span className="statusbar__right statusbar__right--ibk">
      {IBK2 && <IbkNotifIcons />}
      {IBK2 && <IbkRecIcon />}
      <svg className="ibk-sb-icons" width="384" height="29.4" viewBox="0 0 384 29.4" aria-hidden>
        <g transform={IBK2 ? `translate(${7.25 - shift} 0.5)` : `translate(${-shift} 0)`}>
          <path
            d="M290.55 9.7v5.35h3M293.18 10.25h4.49M295.72 10.25v5.4M302.36 10.25h-3.04v4.85h3.04M299.32 12.95h2.9M305.59 9.25v3.1M304.02 10.8h3.12"
            fill="none"
            stroke="#4d4d4d"
            strokeWidth="1.35"
          />
          <path d="M294.45 21.1v-3.9m-1 1 1-1 1 1M298.36 17.2v3.9m-1-1 1 1 1-1" fill="none" stroke="#c9c9c9" strokeWidth="0.9" />
        </g>
        <g transform={IBK2 ? `translate(${8 - shift} 0.5)` : `translate(${-shift} 0)`} fill="#454545">
          <rect x="310.4" y="17.6" width="1.27" height="2.7" />
          <rect x="312.82" y="15.2" width="1.27" height="5.1" />
          <rect x="315.7" y="12.3" width="1.27" height="8" />
          <rect x="318.6" y="9.3" width="1.27" height="11" />
        </g>
        <g transform={IBK2 ? "translate(361.45 8.8)" : "translate(352.7 8.3)"}>
          <rect x="1.76" width="3.42" height="2" rx="0.4" fill="#bcbcbc" />
          <rect y="1.7" width="7.3" height="10.5" rx="0.9" fill="#c4c4c4" />
          <path d={`M0 ${12.2 - fill}h7.3v${fill - 0.9}a.9.9 0 0 1-.9.9H.9a.9.9 0 0 1-.9-.9Z`} fill="#4a4a4a" />
        </g>
      </svg>
      <span className="ibk-sb-pct">{battery}%</span>
    </span>
  );
}

// 이음새 그림자 색: 바탕이 그라데이션이면 마지막 색(위→아래 그라데이션의 아래끝). 그대로 넣으면 box-shadow 값이 틀려 통째로
// 무시되고, 반 픽셀 이음새로 폰 바탕(검정)이 비쳐 상태바 아래 어두운 1px 줄이 생김 (IBK 전체메뉴: 안드로이드 y 29, iOS y 54)
function seamColor(bg: string) {
  if (!bg.includes("gradient(")) return bg;
  const args = bg.slice(bg.indexOf("(") + 1, bg.lastIndexOf(")")).split(/,(?![^(]*\))/); // 괄호 밖 쉼표로만 나눔
  return args[args.length - 1].trim().replace(/(\s+-?[\d.]+(%|px)?)+$/, ""); // 정지점 위치 떼기
}

function StatusBar() {
  const { bg, fg } = useStatusBarStyle();
  const time = useClock();
  const intro = useIntro();
  const seam = seamColor(bg);
  // 그라데이션 밑 바탕색도 그 색으로: 아이폰은 바탕색이 200ms 전환이라, 비워 두면(투명) 단색 화면으로 돌아갈 때 검정에서 밝아짐
  const background = seam === bg ? bg : `${bg} ${seam}`;
  return (
    // 콕뱅크: 28px 상태바가 기기 52.5px 에서 끝나 반 픽셀에 어두운 이음새가 생김 → 같은 색 그림자 1px 로 덮음
    <div className={`statusbar statusbar--${fg} statusbar--${OS}`} style={{ background, ...(APP !== "kakao" && { boxShadow: `0 1px 0 ${seam}` }) }}>
      <span className="statusbar__time">{time}</span>
      {OS === "android" && APP === "kbank" && <span className="statusbar__carrier">SKT</span>}
      {/* 화면녹화 표시는 인트로를 켠 kbank2 만 (인트로를 끄면 kbank 와 같은 상태바) */}
      {OS === "android" && APP === "kbank" && <KbankLeft time={time} rec={HAS_INTRO && intro} />}
      {OS === "ios" ? <IosIcons /> : APP === "ibk" ? <IbkIcons /> : APP === "kbank" ? <KbankIcons /> : <AndroidIcons />}
    </div>
  );
}

// i-ONE Bank 녹화 기기의 3버튼 내비게이션 바 (Ⅲ 최근 앱 · ▢ 홈 · < 뒤로, 흰 바탕 44dp, 아이콘 #8a8a8a). spec/home.md 2-2 를
// 녹화 정지 프레임에서 다시 잼 (클론 x, 바 위 기준 y): Ⅲ 막대 가운데 77.50 / 83.19 / 88.83, 15.4~29.05, 두께 1.8 (끝 각짐)
// ▢ 선 중심 184.33~197.37 × 15.6~28.75, r 4.4, 1.62 / < 꼭짓점 (295.66, 22.17), 끝 (301.55, 16.1 · 28.2), 1.75 끝 둥글게.
// PC 에서 < 는 앱 안 뒤로가기 (화면이 쌓아 둔 기록 칸 — 시트·이체 단계 — 이 있으면 그것부터)
function NavKeys() {
  const back = () => {
    const st = window.history.state as { idx?: number; ibkBack?: number } | null;
    if ((st?.idx ?? 0) > 0 || (st?.ibkBack ?? 0) > 0) window.history.back();
  };
  return (
    <div className="phone__navbar phone__navbar--keys">
      <svg className="navkeys" width="384" height="44" viewBox="0 0 384 44" fill="none" stroke="currentColor" aria-hidden>
        <path d="M77.5 15.4v13.65M83.19 15.4v13.65M88.83 15.4v13.65" strokeWidth="1.9" />
        <rect x="184.33" y="15.6" width="13.04" height="13.15" rx="4.4" strokeWidth="1.8" />
        <path d="M301.55 16.1 295.66 22.17l5.89 6.03" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <button className="navkey navkey--back" onClick={back} aria-label="뒤로" />
    </div>
  );
}

// 케이뱅크 녹화 기기(갤럭시 One UI) 상태바 오른쪽 (아이콘 #494949). 녹화 원본 9.8~14.9초 흰 상태바 141장 평균을 590px 그대로 두고
// 반값 경계로 잰 dp (kbank-review frame/sbm·edges): ⊖ 300.84~312.18 × 12.25~23.39 (흰 막대 302.96~310.02 × 16.99~18.3)
// · 5G 상자 317.04~328.03 × 11.19~18.19, 아래 ↓(320.6) ↑(324.6) 18.6~23.2 · 신호 막대 4개 왼끝 332.66 / 335.85 / 339.03 / 342.17,
// 폭 1.58, 위끝 20.44 / 17.56 / 14.78 / 11.76, 아래끝 23.47 · 배터리 알약 348.9~371.6 × 11.3~24.35 (바탕 #bab8b9, 잔량만큼 왼쪽 #494949, 가운데 흰 숫자).
// 가운데줄은 모두 y 17.8. 방해금지 ⊖도 녹화 기기 그대로 (kbank2 인트로 영상과 이어지게). 화면녹화 표시는 kbank2 만 (KbankRecLeft)
function KbankIcons() {
  const { battery } = useDeviceStatus();
  const lv = 348.9 + (22.7 * Math.max(0, Math.min(100, battery))) / 100;
  return (
    <span className="statusbar__right statusbar__right--kbank">
      <svg className="kb-sb-icons" width="384" height="33.2" viewBox="0 0 384 33.2" aria-hidden>
        <circle cx="306.5" cy="17.82" r="5.62" fill="#494949" />
        <rect x="302.97" y="17" width="7.05" height="1.3" rx="0.4" fill="#fff" />
        <rect x="317.04" y="11.19" width="11" height="7" rx="1.3" fill="#494949" />
        <text x="322.45" y="17.15" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fontFamily="Roboto, sans-serif">
          5G
        </text>
        <path
          d="M320.6 18.6v4.4m-1.75-1.75 1.75 1.75 1.75-1.75M324.6 23.2v-4.4m-1.75 1.75 1.75-1.75 1.75 1.75"
          stroke="#494949"
          strokeWidth="0.95"
          fill="none"
        />
        <g fill="#494949">
          <rect x="332.66" y="20.44" width="1.58" height="3.03" rx="0.45" />
          <rect x="335.85" y="17.56" width="1.58" height="5.91" rx="0.45" />
          <rect x="339.03" y="14.78" width="1.58" height="8.69" rx="0.45" />
          <rect x="342.17" y="11.76" width="1.58" height="11.71" rx="0.45" />
        </g>
        {/* 배터리만 묶음: kbank2 녹화 인트로 동안엔 이것만 영상 위에 그림 (PhoneFrame.css [data-intro-play]) */}
        <g className="kb-sb-batt">
          <clipPath id="kb-batt">
            <rect x="348.9" y="11.3" width="22.7" height="13.05" rx="6.52" />
          </clipPath>
          <g clipPath="url(#kb-batt)">
            <rect className="kb-sb-batt__empty" x="348.9" y="11.3" width="22.7" height="13.05" fill="#bab8b9" />
            <rect x="348.9" y="11.3" width={lv - 348.9} height="13.05" fill="#494949" />
          </g>
          <text className="kb-sb-batt__num" x="361.2" y="21.5" textAnchor="middle" fontSize="9.6" fontWeight="500" fill="#eeeeee" fontFamily="Roboto, sans-serif">
            {battery}
          </text>
        </g>
      </svg>
    </span>
  );
}

// 케이뱅크 상태바 왼쪽 (시각 뒤): kbank2 화면녹화 표시 + 이체 알림 아이콘 (src/kbank/notice.ts).
// 알림 아이콘 (녹화 F1150~1330 평균, 잉크 0.3 경계): 칸 하나 16.6 — 케이뱅크 'K' 는 어두운 둥근 네모(14 × 13.6, y 11.1~24.7)에 흰 K,
// 카카오뱅크 'B' 는 같은 칸 가운데에 굵은 B(9.1 × 12.4, y 11.7~24.1, 왼쪽 세로 틈). 새 알림이 앞(왼쪽)에 붙고 캠코더 괄호는 칸만큼 오른쪽으로.
// 첫 칸 왼끝: 녹화 표시가 있으면 괄호 자리(107.4), 없으면 알약 자리(68.8)
const NOTIF_W = 16.6;
function KbankLeft({ time, rec }: { time: string; rec: boolean }) {
  const sent = useKbankSent();
  const icons = [...(sent.kakao ? ["B"] : []), ...(sent.count ? ["K"] : [])];
  const dx = useTimeShift(time);
  const x0 = rec ? 107.4 : 68.8;
  return (
    <>
      {icons.length > 0 && (
        <svg className="kb-sb-left kb-sb-notif" width="384" height="33.2" viewBox="0 0 384 33.2" aria-hidden>
          <g transform={dx ? `translate(${dx} 0)` : undefined}>
            {icons.map((k, i) => {
              const x = x0 + i * NOTIF_W;
              return k === "K" ? (
                <g key={k} transform={`translate(${x} 11.1)`}>
                  <rect width="14" height="13.6" rx="4.6" fill="#494949" />
                  <path d="M5 3.5v6.6M9.6 3.5 5.3 7.2M6.6 6.1l3.2 4" fill="none" stroke="#fff" strokeWidth="1.55" />
                </g>
              ) : (
                <g key={k} transform={`translate(${x + 2.45} 11.7)`}>
                  <path d="M0 0h5.6a2.95 2.95 0 0 1 2.3 4.8L7.4 5.9l.6.6A3.1 3.1 0 0 1 5.9 12.4H0Z" fill="#494949" />
                  <rect x="3.8" y="3" width="1.2" height="6.4" rx="0.5" fill="#fff" />
                </g>
              );
            })}
          </g>
        </svg>
      )}
      {rec && <KbankRecLeft time={time} shift={icons.length * NOTIF_W} />}
    </>
  );
}

// kbank2(녹화 인트로) 상태바 왼쪽: 인트로 영상 속 기기처럼 늘 화면녹화 중 표시 (위와 같은 평균 프레임에서 잼) —
// 빨간 알약 68.8~102.26 × 8.49~27.15 (가운데 85.53, 17.82: 흰 점 r 2.6 + 대각선 네 곳이 끊긴 흰 고리 r 4.78 · 두께 1.15)
// + 둥근 모서리 괄호(바깥 108.04~120.24 × 11.78~24.11, 두께 1.15, 팔 길이 2.8) 안에서 0.986초 주기로 깜빡이는 캠코더
// (몸통 110.5~116 × 15.6~20.2, 렌즈 끝 117.9). 영상이 끝날 때 위상을 영상과 맞춤 (intro.ts syncBlink)
// 괄호·캠코더(.kb-sb-dim)는 영상이 끝난 직후 다른 상태바 글자와 같이 서서히 나타남 (빨간 알약은 그대로)
// 시각이 '6:11' 보다 길면(예: 12:34) 그만큼 오른쪽으로 (실제 기기처럼 시각 뒤에 3.7dp 띄워 이어 붙음)
function KbankRecLeft({ time, shift = 0 }: { time: string; shift?: number }) {
  const epoch = useBlinkEpoch();
  const dx = useTimeShift(time);
  // 고리: 둘레 2π·4.78 = 30.03 을 네 토막(6.11) + 틈(1.4)으로, 첫 토막 가운데가 3시 방향 → 틈이 대각선
  return (
    <svg className="kb-sb-left" width="384" height="33.2" viewBox="0 0 384 33.2" aria-hidden>
      <g transform={dx ? `translate(${dx} 0)` : undefined}>
        <rect x="68.8" y="8.49" width="33.46" height="18.66" rx="9.33" fill="#c42223" />
        <circle cx="85.53" cy="17.82" r="2.6" fill="#fff" />
        <circle cx="85.53" cy="17.82" r="4.78" fill="none" stroke="#fff" strokeWidth="1.15" strokeDasharray="6.11 1.4" strokeDashoffset="3.055" />
        <g className="kb-sb-dim" transform={shift ? `translate(${shift} 0)` : undefined}>
          <path
            d="M108.6 15.3v-1.74a1.2 1.2 0 0 1 1.2-1.2h1.6M116.9 12.36h1.56a1.2 1.2 0 0 1 1.2 1.2v1.74M119.66 20.8v1.53a1.2 1.2 0 0 1-1.2 1.2h-1.56M111.4 23.53h-1.6a1.2 1.2 0 0 1-1.2-1.2V20.8"
            fill="none"
            stroke="#494949"
            strokeWidth="1.15"
          />
          <KbankRecCam key={epoch} epoch={epoch} />
        </g>
      </g>
    </svg>
  );
}
// 상태바 시각 글자 폭 − '6:11' 폭 (PhoneFrame.css 케이뱅크 시각과 같은 글꼴). 글꼴을 다 받으면 다시 잼
let timeCtx: CanvasRenderingContext2D | null = null;
function timeTextWidth(text: string) {
  timeCtx ??= document.createElement("canvas").getContext("2d");
  if (!timeCtx) return 0;
  timeCtx.font = "700 13.2px Roboto, sans-serif";
  return timeCtx.measureText(text).width;
}
function useTimeShift(time: string) {
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);
  // fontsReady: 글꼴을 받은 뒤 다시 재려고 의존성에 둠
  return useMemo(() => Math.max(0, timeTextWidth(time) - timeTextWidth("6:11")), [time, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps
}
function KbankRecCam({ epoch }: { epoch: number }) {
  const [delay] = useState(() => -((performance.now() - epoch) % BLINK_MS));
  return (
    <g className="kb-sb-rec" fill="#494949" style={{ animationDelay: `${delay}ms`, animationDuration: `${BLINK_MS}ms` }}>
      <rect x="110.5" y="15.6" width="5.5" height="4.6" rx="0.6" />
      <path d="M115.8 17.35 117.9 15.95v4l-2.1-1.4Z" />
    </g>
  );
}

// overlay: 상태바까지 폰 전체를 덮는 것 (콕뱅크 로딩 막)
export function PhoneFrame({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  const { fg } = useStatusBarStyle();
  // 콕뱅크·하나원큐(갤럭시): 실제 화면처럼 아래 15dp 검은 제스처바 + 회색 손잡이를 따로 둠
  // 토스는 틀만 아이폰으로 고를 수 있음 (FRAME_OS — 앱 안은 갤럭시 그대로): 아이폰이면 다이내믹 아일랜드 · 아이폰 상태바 · 홈 막대
  const navbar = APP !== "kakao" && FRAME_OS === "android";
  const recording = useRecorder().status === "recording";
  return (
    <div className={`phone phone--${FRAME_OS}`}>
      {/* 녹화 중엔 진짜 아이폰처럼 다이나믹 아일랜드 왼쪽에 빨간 녹화 표시 (영상에도 찍힘). kakao2 는 녹화 아이폰의 넓어진 아일랜드 + 깜빡이는 점 */}
      {/* allone(NH올원뱅크)도 같은 녹화 아이폰 → kakao2 아일랜드를 그대로 (모양은 src/allone/allone.css) */}
      {FRAME_OS === "ios" &&
        (KAKAO2 || ALLONE ? (
          <K2Island recording={recording} />
        ) : (
          <div className={`dynamic-island${recording ? " dynamic-island--rec" : ""}`}>
            <i />
          </div>
        ))}
      {/* kakao2: 화면 위에 겹친 투명한 상태바 (src/kakao2/StatusBar.tsx). 토스도 겹친 상태바 (12시간 시계 · 녹화 중 표시, src/toss/StatusBar.tsx) */}
      {/* allone: 겹친 상태바 + 흰 띠 위 0–59 · 아래 818–852 (웹뷰는 그 사이, src/allone/allone.css) */}
      {KAKAO2 ? <K2StatusBar /> : TOSS ? <TossStatusBar iosIcons={FRAME_OS === "ios" ? <IosIcons /> : undefined} /> : ALLONE ? <AlloneStatusBar /> : <StatusBar />}
      {ALLONE && <div className="ao-band ao-band--top" />}
      {ALLONE && <div className="ao-band ao-band--bottom" />}
      <div className="phone__viewport">
        {children}
        {/* kakao2 로딩 막: 화면 하나가 켜고 다른 화면이 끔 (src/kakao2/dim.ts) */}
        {KAKAO2 && <K2LoadingDim />}
      </div>
      {/* kakao2 녹화 인트로가 끝난 순간 앱 창 위에 잠깐 겹치는 노란 B 아이콘 (src/kakao2/Launch.tsx) */}
      {KAKAO2 && <K2LaunchIcon />}
      {navbar && APP === "ibk" ? (
        <NavKeys />
      ) : navbar && APP === "kbank" ? (
        // 케이뱅크 녹화 기기: 제스처 내비게이션인데 검은 띠 없이 앱 위에 손잡이만 (124.8~259.2 × 824.1~828.0, #b2b2b2)
        <div className="phone__gesture" aria-hidden>
          <i />
        </div>
      ) : navbar ? (
        // 토스: 같은 띠를 화면 위에 겹친 층으로 + 모드 4가지 (src/toss/toss.css · band.ts)
        <div className="phone__navbar">
          <i />
        </div>
      ) : KAKAO2 ? (
        // kakao2: 앱이 켜진 직후에만 잠깐 (src/kakao2/launch.ts)
        <K2HomeIndicator />
      ) : ALLONE ? (
        // allone: 앱이 켜진 직후에만 잠깐 (src/allone/launch.ts)
        <AlloneHomeIndicator />
      ) : TOSS ? (
        // 토스 아이폰 틀: 화면 위에 겹친 홈 막대 (다크 = 밝은 막대, 라이트 = 어두운 막대)
        <div className={`phone__home-indicator phone__home-indicator--${THEME === "dark" ? "light" : "dark"}`} />
      ) : (
        <div className={`phone__home-indicator phone__home-indicator--${fg}`} />
      )}
      {overlay}
    </div>
  );
}

// PC에서만 보이는 기기/테마 전환 스위치 (선택은 localStorage에 기억됨)
export function OsSwitch() {
  return (
    <div className="switches">
      {/* ibk2 · kakao2 는 인트로 기기(갤럭시 · 아이폰)로 고정 */}
      {/* 토스: 앱 안은 갤럭시 고정, 틀(상태바 · 아래 바)만 고름 */}
      {(!DEVICE_LOCK || TOSS) && (
      <nav className="os-switch">
        <a href="/?os=android" className={FRAME_OS === "android" ? "on" : ""}>
          Galaxy
        </a>
        <a href="/?os=ios" className={FRAME_OS === "ios" ? "on" : ""}>
          iPhone
        </a>
      </nav>
      )}
      {/* kakao2 는 녹화처럼 라이트 고정 (홈만 늘 어둡게) (theme.ts THEME_LOCK) */}
      {!THEME_LOCK && (
      <nav className="os-switch">
        <a href="/?theme=light" className={THEME === "light" ? "on" : ""}>
          라이트
        </a>
        <a href="/?theme=dark" className={THEME === "dark" ? "on" : ""}>
          다크
        </a>
      </nav>
      )}
      {HAS_INTRO && OS === INTRO_OS && <IntroToggle />}
      <DeviceStatusControls />
      {/* 녹화: 누르면 앱을 처음(시작화면)부터 다시 띄우며 폰 화면만 녹화 */}
      {canRecord() && (
        <button className="os-switch os-switch--rec" onClick={recordPhone}>
          <i />
          녹화
        </button>
      )}
    </div>
  );
}

// 녹화 인트로 켜기/끄기 (kbank2 · ibk2 는 갤럭시, kakao2 는 아이폰 모드만 — 영상을 찍은 기기): 켜면 녹화 시작 때 실제 기기 영상(홈 화면 → 금융 폴더 → 앱 아이콘 탭)을 앞에 이어 붙여 녹화
function IntroToggle() {
  const on = useIntro();
  return (
    <nav className="os-switch" title="녹화 인트로 (기기 홈 화면에서 앱을 찾아 켜는 영상을 녹화 앞에 이어 붙임)">
      <a href="#" className={on ? "on" : ""} onClick={(e) => (e.preventDefault(), setIntro(true))}>
        인트로 켜기
      </a>
      <a href="#" className={!on ? "on" : ""} onClick={(e) => (e.preventDefault(), setIntro(false))}>
        인트로 끄기
      </a>
    </nav>
  );
}

// 배터리 잔량 · 시계(정한 시각부터 흐름) · 실제 시각으로
function DeviceStatusControls() {
  const { battery, offset } = useDeviceStatus();
  const now = useNow();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const [draft, setDraft] = useState<string | null>(null); // 시각 입력 중인 값
  return (
    <div className="os-switch os-switch--status">
      <label title="배터리 잔량">
        <span aria-hidden>🔋</span>
        <input type="number" min={0} max={100} value={battery} onChange={(e) => e.target.value !== "" && setBattery(Number(e.target.value))} />%
      </label>
      <label title="상태바 시각 (정한 시각부터 흘러감)">
        <span aria-hidden>🕐</span>
        <input
          type="time"
          value={draft ?? hhmm}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft) setClock(draft);
            setDraft(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          }}
        />
      </label>
      <button className={offset === null ? "on" : ""} onClick={syncClock} title="실제 시각으로 맞추기">
        실제 시간
      </button>
    </div>
  );
}
