// SolPrefs — 🔔 관리 패널에서 켜고 끄는 화면 표시 설정 (이 기기 localStorage 에 저장, 백엔드 데이터와 무관).
//   limitBadge: 금융>계좌 상세의 '한도계좌' 글씨 (기본 켬 = 영상과 같음)
import { useSyncExternalStore } from "react";

const KEY = "sol.prefs.limitBadge";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0";
  } catch {
    return true;
  }
}

let limitBadge = read();

export function setSolLimitBadge(on: boolean): void {
  limitBadge = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* 저장 못 해도 이번 실행 동안은 적용 */
  }
  listeners.forEach((l) => l());
}

export function useSolLimitBadge(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => limitBadge,
  );
}
