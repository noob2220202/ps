// 토스 잠금 화면 — 앱을 켜면 시작화면 다음에 '앱을 켜려면 비밀번호를 눌러주세요' (실제 기기 사진 기준).
// 바탕은 라이트 모드 #2a2b30 회색 · 다크 모드 #100f12 (늘 흰 글씨) · 점 6개 · '비밀번호를 몰라요' · 섞인 숫자판(3 × 3 + 아래 가운데 1, 켤 때마다 새로 섞음).
// 어떤 숫자든 6번 누르면 통과 → 홈 (연습용: 비밀번호 검사 없음). ← · '비밀번호를 몰라요' 는 아무 일 없음
import { useEffect, useMemo, useState } from "react";
import { TossPressable } from "../ui/Pressable";
import "./lock.css";

const LEN = 6;
const shuffled = () => {
  const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
};
const noop = () => {};

export function TossLock({ onDone }: { onDone: () => void }) {
  const keys = useMemo(shuffled, []);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n < LEN) return;
    const t = window.setTimeout(onDone, 160); // 마지막 점이 채워진 게 보이고 넘어감
    return () => window.clearTimeout(t);
  }, [n, onDone]);
  const press = () => setN((v) => Math.min(LEN, v + 1));
  return (
    <div className="toss-lock">
      <TossPressable className="toss-lock__back" radius={20} color={"rgba(255,255,255,0.1)"} onPress={noop} ariaLabel="뒤로">
        <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden>
          <path d="M20 12H4.5M11 5l-7 7 7 7" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </TossPressable>
      <p className="toss-lock__title">{"앱을 켜려면\n비밀번호를 눌러주세요"}</p>
      <div className="toss-lock__dots" aria-label={`${n}자리 입력`}>
        {Array.from({ length: LEN }, (_, i) => (
          <span key={i} className={`toss-lock__dot${i < n ? " toss-lock__dot--on" : ""}`} />
        ))}
      </div>
      <TossPressable className="toss-lock__forgot" radius={8} color={"rgba(255,255,255,0.08)"} onPress={noop}>
        비밀번호를 몰라요
      </TossPressable>
      <div className="toss-lock__pad">
        {keys.map((k, i) => (
          <TossPressable key={k} className={`toss-lock__key${i === 9 ? " toss-lock__key--last" : ""}`} radius={14} color={"rgba(255,255,255,0.08)"} onPress={press} ariaLabel={String(k)}>
            {k}
          </TossPressable>
        ))}
      </div>
    </div>
  );
}
