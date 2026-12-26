// 아이폰 한글 자판 (두벌식) — 토스를 아이폰 틀(FRAME_OS — 🔔 기기 iPhone)로 볼 때 메모 화면에서 삼성 자판 대신 (KoreanKeyboard 가 고름).
// 토스 아이폰 녹화는 없어서 iOS 기본 자판 모양 그대로 (384 폭에 맞춤): 키 줄 4개(높이 42, 줄 간격 12, 위 8), 글자 키 32.4 · 간격 6,
// 3째 줄 ⇧ · ⌫ 42, 아래 줄 123 · 😊 · 스페이스 · 완료(파랑). 그 밑 41 줄에 🌐 · 🎤, 그 아래 홈 막대 자리(안전 영역)도 자판 바탕.
// 글자를 누르면 위로 키 말풍선. 색은 ios-kb.css (라이트 · 다크)
import { useState, type CSSProperties, type PointerEvent } from "react";
import type { KoKey } from "./KoreanKeyboard";

const R1 = ["ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ"];
const R1S = ["ㅃ", "ㅉ", "ㄸ", "ㄲ", "ㅆ", "ㅛ", "ㅕ", "ㅑ", "ㅒ", "ㅖ"];
const R2 = ["ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ"];
const R3 = ["ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ"];

const W = 32.4; // 글자 키 폭 ((384 − 3·2 − 6·9) / 10)
const P = W + 6; // 키 간격 포함
const H = 42;
const ROW_Y = [8, 62, 116, 170];

type K = { id: string; x: number; w: number; label: string; fn?: boolean; key: KoKey | null; cls?: string };
const row = (x0: number, keys: string[]): K[] => keys.map((v, i) => ({ id: v + i, x: x0 + i * P, w: W, label: v, key: { t: "char", v } }));

export function IosKoreanKeyboard({ open, onKey }: { open: boolean; onKey: (k: KoKey) => void }) {
  const [shift, setShift] = useState(false);
  const [pop, setPop] = useState<{ id: string; label: string; x: number; y: number } | null>(null);
  const rows: K[][] = [
    row(3, shift ? R1S : R1),
    row(3 + P / 2, R2),
    [
      { id: "shift", x: 3, w: 42, label: "", fn: true, key: null, cls: "shift" },
      ...row((384 - (7 * P - 6)) / 2, R3),
      { id: "back", x: 339, w: 42, label: "", fn: true, key: { t: "back" }, cls: "back" },
    ],
    [
      { id: "num", x: 3, w: 42, label: "123", fn: true, key: null, cls: "num" },
      { id: "emoji", x: 51, w: 42, label: "", fn: true, key: null, cls: "emoji" },
      { id: "space", x: 99, w: 188, label: "스페이스", key: { t: "char", v: " " }, cls: "space" },
      { id: "done", x: 293, w: 88, label: "완료", key: { t: "done" }, cls: "done" },
    ],
  ];
  const down = (k: K, y: number, e: PointerEvent) => {
    e.preventDefault();
    if (k.key?.t === "char" && k.key.v !== " ") setPop({ id: k.id, label: k.label, x: k.x + k.w / 2, y });
  };
  const up = (k: K) => {
    setPop(null);
    if (k.id === "shift") return setShift((s) => !s);
    if (!k.key) return;
    onKey(k.key);
    if (shift && k.key.t === "char") setShift(false);
  };
  return (
    <div className={`toss-ios-kk${open ? " toss-ios-kk--open" : ""}`} aria-hidden={!open} onMouseDown={(e) => e.preventDefault()}>
      {rows.map((r, ri) =>
        r.map((k) => (
          <button
            key={k.id}
            type="button"
            className={`toss-ios-kk__key${k.fn ? " toss-ios-kk__key--fn" : ""}${k.cls ? ` toss-ios-kk__key--${k.cls}` : ""}${k.id === "shift" && shift ? " on" : ""}${pop?.id === k.id ? " down" : ""}`}
            style={{ left: k.x, top: ROW_Y[ri], width: k.w, height: H } as CSSProperties}
            onPointerDown={(e) => down(k, ROW_Y[ri], e)}
            onPointerUp={() => up(k)}
            onPointerLeave={() => pop?.id === k.id && setPop(null)}
            aria-label={k.cls === "back" ? "지우기" : k.cls === "shift" ? "쉬프트" : k.cls === "emoji" ? "이모지" : k.label}
          >
            {k.cls === "back" ? <BackKey /> : k.cls === "shift" ? <ShiftKey on={shift} /> : k.cls === "emoji" ? <EmojiKey /> : k.label}
          </button>
        )),
      )}
      {pop && (
        <span className="toss-ios-kk__pop" style={{ left: pop.x - 26, top: pop.y - 58 }} aria-hidden>
          {pop.label}
        </span>
      )}
      <span className="toss-ios-kk__globe" aria-hidden>
        <GlobeIcon />
      </span>
      <span className="toss-ios-kk__mic" aria-hidden>
        <MicIcon />
      </span>
    </div>
  );
}

function BackKey() {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M7.4 1.2h13.6a1.8 1.8 0 0 1 1.8 1.8v12a1.8 1.8 0 0 1-1.8 1.8H7.4L1.2 9Z" />
      <path d="m10.6 5.4 7 7.2m0-7.2-7 7.2" strokeLinecap="round" />
    </svg>
  );
}
function ShiftKey({ on }: { on: boolean }) {
  return (
    <svg width="20" height="19" viewBox="0 0 20 19" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
      <path d="M10 1.6 1.8 10h4.6v7.2h7.2V10h4.6Z" />
    </svg>
  );
}
function EmojiKey() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="11" cy="11" r="9" />
      <path d="M6.8 12.6c1 1.6 2.4 2.4 4.2 2.4s3.2-.8 4.2-2.4" strokeLinecap="round" />
      <circle cx="8" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg width="25" height="25" viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="12.5" cy="12.5" r="10.5" />
      <ellipse cx="12.5" cy="12.5" rx="4.6" ry="10.5" />
      <path d="M2 12.5h21M4.2 6.6h16.6M4.2 18.4h16.6" />
    </svg>
  );
}
function MicIcon() {
  return (
    <svg width="18" height="26" viewBox="0 0 18 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <rect x="5.2" y="1.5" width="7.6" height="14.5" rx="3.8" fill="currentColor" stroke="none" />
      <path d="M1.8 11.6a7.2 7.2 0 0 0 14.4 0M9 19v5" />
    </svg>
  );
}
