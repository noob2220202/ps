// 토스 APK: 상태바 · 내비 바 띠 색을 지금 화면의 맨 위 · 맨 아래 색에 맞춘다 (apk-toss MainActivity 의 window.TossBars).
// 웹뷰는 기기의 상태바 · 내비 바 높이만큼 안쪽에만 그려지고(겹치지 않음), 그 띠는 네이티브가 이 색으로 칠함.
// 화면 맨 위 / 맨 아래 한 줄의 요소를 찾아 바탕색이 있는 조상까지 올라가 읽음 (반투명은 건너뜀). 바뀔 때만 알림
type Bars = { set(top: string, bottom: string): void };

const hex = (c: string): string | null => {
  const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  if (!m) return null;
  if (m[4] !== undefined && Number(m[4]) < 0.9) return null;
  return "#" + [m[1], m[2], m[3]].map((v) => Math.round(Number(v)).toString(16).padStart(2, "0")).join("");
};

function colorAt(y: number): string | null {
  const x = Math.round(window.innerWidth / 2);
  for (const el of document.elementsFromPoint(x, y)) {
    for (let n: Element | null = el; n; n = n.parentElement) {
      const c = hex(getComputedStyle(n).backgroundColor);
      if (c) return c;
    }
  }
  return hex(getComputedStyle(document.body).backgroundColor);
}

export function startTossBars() {
  const bars = (window as unknown as { TossBars?: Bars }).TossBars;
  if (!bars) return;
  let last = "";
  const tick = () => {
    const top = colorAt(1);
    const bottom = colorAt(window.innerHeight - 2);
    if (top && bottom && top + bottom !== last) {
      last = top + bottom;
      bars.set(top, bottom);
    }
  };
  tick();
  window.setInterval(tick, 250);
}
