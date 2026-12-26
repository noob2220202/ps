// 토스 라이트 모드 색 바꾸기 (다크 색 → 라이트 색). scripts/toss-light.mjs (CSS 생성) 와 화면 코드(theme.ts ink · surf)가 같이 씀.
// 순서: ① 색 표(EXACT, 라이트 녹화 2026-12-26 에서 잰 짝) → ② 반투명 흰/검정 → ③ 색 있는 것 → ④ 밝기 공식(INK · SURF)
// 다른 import 없음 (node 가 그대로 읽음)
export type ColorKind = "ink" | "surface" | "border" | "shadow" | "press";
interface Rgba { r: number; g: number; b: number; a: number }

export const COLOR_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
function parse(c: string): Rgba | null {
  c = c.trim();
  if (c[0] === "#") {
    let h = c.slice(1);
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
  }
  const m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
}
const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const hex = ({ r, g, b }: Rgba) => "#" + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("");
function fmt(c: Rgba) {
  if (c.a >= 1) return hex(c);
  return `rgba(${clamp(c.r)}, ${clamp(c.g)}, ${clamp(c.b)}, ${+c.a.toFixed(3)})`;
}
const lum = ({ r, g, b }: Rgba) => (r * 0.299 + g * 0.587 + b * 0.114) / 255;
function hsl({ r, g, b }: Rgba) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return { h: 0, s: 0, l };
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
}
function fromHsl(h: number, s: number, l: number): Rgba {
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a: 1 };
}
const chroma = (c: Rgba) => (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)) / 255;
const interp = (pts: number[][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  return pts[pts.length - 1][1];
};
const grey = (g: number, tint = 0): Rgba => ({ r: g, g: g - tint * 0.3, b: g + tint, a: 1 });

// 글자 · 아이콘 잉크: 어두운 화면의 밝은 회색 → 토스 라이트 회색 단계 (녹화 짝: #fbfbfc→#1b1f26, #e4e3e8→#343b47, #c4c3c6→#505156, #8c8b8e→#86888f, #575659→#d8dadd)
const INK: [number, string][] = [[40, "#eef0f3"], [60, "#e5e8eb"], [85, "#d1d6db"], [110, "#b0b8c1"], [135, "#8b95a1"], [165, "#6b7684"], [195, "#4e5968"], [228, "#333d4b"], [252, "#191f28"]];
// 바탕: #100f12 → #f2f3f6 (홈 바탕), #171619 · #19181b → #fff, #201f22 → #f6f5f8, #292a2f → #f4f3f6, #303136 → #ecebee
const SURF = [[16, 242], [21, 255], [26, 255], [32, 246], [42, 243], [49, 236], [60, 229], [80, 214], [120, 190]];

// 색 표: 자주 쓰는 색은 손으로 (key = 다크 색, 소문자 6자리)
const EXACT: Partial<Record<ColorKind, Record<string, string>>> = {
  surface: {
    "#100f12": "#f2f3f6", "#101013": "#f2f3f6", "#171619": "#ffffff", "#19181b": "#fcfbfe", "#201f22": "#f6f5f8",
    "#1f1e21": "#f6f5f8", "#2c2c35": "#f2f3f6", "#2a2a34": "#f2f3f6", "#292a2f": "#f2f3f6", "#2a2b30": "#f4f3f6",
    "#3b3c41": "#e5e6ea", "#2a2a2f": "#f2f3f6", "#232228": "#f2f3f6", "#1d1c1f": "#f2f3f6",
    "#3182f6": "#3182f6", "#2b72de": "#2272eb", "#1f2942": "#e8f3ff", "#18294a": "#e8f3ff", "#1e355b": "#c9e2ff",
    "#f04452": "#f04452", "#000000": "#000000", "#090909": "#e6e6e6",
  },
  ink: {
    "#3182f6": "#3182f6", "#4593fc": "#3182f6", "#5399f8": "#3182f6", "#4690f6": "#3182f6", "#4d5e7c": "#ffffff",
    "#317ceb": "#3182f6", "#2e7ff4": "#3182f6", "#f04452": "#f04452", "#e5484d": "#e5484d", "#ffc342": "#ffc342",
  },
};

function mapColor(c: Rgba, kind: ColorKind): Rgba {
  const key = hex(c);
  const ex = EXACT[kind]?.[key];
  if (ex) return { ...(parse(ex) as Rgba), a: c.a };
  // 흰 · 검정 반투명 덧칠 (누름 · 테두리): 흰 → 검정 70% 세기
  if (chroma(c) < 0.03 && c.a < 1) {
    if (lum(c) > 0.9) return { r: 0, g: 0, b: 0, a: Math.min(1, c.a * 0.7) };
    if (lum(c) < 0.1) return { r: 0, g: 0, b: 0, a: c.a * (kind === "shadow" ? 0.45 : 0.5) };
  }
  // 누름 덧칠 (TossPressable color): 흰 바탕 위 옅은 회색 (녹화: 송금 줄 누름 #f6f5f8)
  if (kind === "press" && chroma(c) < 0.06 && lum(c) < 0.4) {
    const v = Math.round((c.r + c.g + c.b) / 3);
    return { ...grey(255 - Math.max(0, v - 20) * 0.55, 2), a: c.a };
  }
  if (kind === "press" && c.a < 1 && lum(c) > 0.9) return { r: 0, g: 0, b: 0, a: c.a * 0.5 };
  const L = lum(c), C = chroma(c), H = hsl(c);
  // 색이 진한 것 (파랑 · 브랜드 · 빨강): 그대로. 어둡고 색 있는 바탕(파랑 옅은 칠 등)은 같은 색의 아주 밝은 칠로
  if (C > 0.12 && L > 0.3) return c;
  if (C > 0.05 && L <= 0.3) {
    if (kind === "ink" || kind === "press") return c;
    const o = fromHsl(H.h, Math.min(1, H.s * 1.5 + 0.1), 0.93);
    return { ...o, a: c.a };
  }
  if (kind === "ink") {
    const v = Math.round((c.r + c.g + c.b) / 3);
    let i = 1;
    while (i < INK.length - 1 && v > INK[i][0]) i++;
    const [x0, h0] = INK[i - 1], [x1, h1] = INK[i];
    const t = Math.max(0, Math.min(1, (v - x0) / (x1 - x0)));
    const p0 = parse(h0) as Rgba, p1 = parse(h1) as Rgba;
    return { r: p0.r + (p1.r - p0.r) * t, g: p0.g + (p1.g - p0.g) * t, b: p0.b + (p1.b - p0.b) * t, a: c.a };
  }
  if (kind === "surface" || kind === "border") {
    const v = Math.round((c.r + c.g + c.b) / 3);
    if (v > 150) return c; // 다크 화면에서도 밝은 칠 (흰 종이 · 손잡이 · 흰 알약): 그대로
    let g = interp(SURF, v);
    if (kind === "border") g -= 8;
    return { ...grey(g, v < 21 ? 3 : 2), a: c.a };
  }
  if (kind === "shadow") return c;
  return c;
}

export const KIND: Record<string, ColorKind> = {
  color: "ink", fill: "ink", stroke: "ink", "caret-color": "ink", "outline-color": "ink", "text-decoration-color": "ink",
  background: "surface", "background-color": "surface", "background-image": "surface",
  border: "border", "border-color": "border", "border-top": "border", "border-bottom": "border", "border-left": "border", "border-right": "border",
  "border-top-color": "border", "border-bottom-color": "border", "border-left-color": "border", "border-right-color": "border", outline: "border",
  "box-shadow": "shadow",
};
// 변수 이름으로 종류 정하기
export function kindOfVar(prop: string): ColorKind {
  if (/(^--toss-t\d|text|title|sub|ink)/.test(prop) && !/bg|btn|tab-bg/.test(prop)) return "ink";
  if (/line|divider/.test(prop)) return "border";
  return "surface";
}


// 글 안의 색을 모두 바꿈 ("#fff", "rgba(…)", "linear-gradient(#a, #b)" …)
export function lightColor(value: string, kind: ColorKind): string {
  return value.replace(COLOR_RE, (m) => {
    const c = parse(m);
    return c ? fmt(mapColor(c, kind)) : m;
  });
}

// 흰색에 가까운 글자색 하나 ("#fff", "#fafafc" …)
export function isWhite(value: string): boolean {
  const m = value.match(COLOR_RE);
  if (!m || m.length !== 1) return false;
  const c = parse(m[0]);
  return !!c && lum(c) > 0.93 && chroma(c) < 0.05;
}
// 진한 색(파랑 · 빨강 · 브랜드)이 들어 있는지 (그라데이션 포함)
export function saturated(value: string): boolean {
  return (value.match(COLOR_RE) ?? []).some((m) => {
    const c = parse(m);
    return !!c && c.a > 0.5 && chroma(c) > 0.3 && lum(c) > 0.25;
  });
}
