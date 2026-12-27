// 통장 화면 '추천' · 상품 · 아래 메뉴의 작은 아이콘 67개 (toss-acct-m-*.png, 128 × 128) — 녹화에서 잘라 흐리고 가장자리가 깨지고,
// 다크 바탕용 반투명 흰색이 많아 라이트에서 사라지던 것을 SVG 로 다시 그림. 원래 그림의 모양 · 색을 보고 평평하게 단순화.
// 좌표는 128 칸 그대로 (CSS 크기는 원래와 같음). 아주 옅은 색만 라이트에서 조금 진하게 (tc)
import { tc } from "./theme";

const B = "#3b82f6"; // 파랑
const BD = "#2459c8"; // 진한 파랑
const BL = "#a9c8f5"; // 옅은 파랑
const G = "#1fb57a"; // 초록
const GD = "#14935f";
const T = "#3ec2b2"; // 청록
const TD = "#25978a";
const P = "#b56ce6"; // 보라
const PD = "#8c3fcf";
const Y = "#fbc23a"; // 노랑
const YD = "#e9a320";
const O = "#ff8a1f"; // 주황
const R = "#f4554f"; // 빨강
const GR = "#9ea3aa"; // 회색
const W = "#ffffff";

const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circ = (cx: number, cy: number, r: number, fill: string, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const line = (d: string, color: string, sw: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ₩ (가운데, 폭 s)
const won = (cx: number, cy: number, s: number, color = W, sw = s * 0.16) => {
  const k = s / 34;
  const p = (x: number, y: number) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`;
  return line(`M${p(-12, -11)}L${p(-7, 11)}L${p(0, -4)}L${p(7, 11)}L${p(12, -11)}M${p(-17, 0)}L${p(-9, 0)}M${p(9, 0)}L${p(17, 0)}`, color, sw);
};
// $ (가운데, 높이 s)
const dollar = (cx: number, cy: number, s: number, color = W) => {
  const k = s / 30;
  const p = (x: number, y: number) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`;
  return line(`M${p(7, -8)}C${p(5, -11)} ${p(-8, -12)} ${p(-8, -5)}C${p(-8, 1)} ${p(8, -1)} ${p(8, 6)}C${p(8, 12)} ${p(-6, 12)} ${p(-8, 8)}M${p(0, -15)}L${p(0, -11)}M${p(0, 11)}L${p(0, 15)}`, color, s * 0.13);
};
// 세로 카드 + 칩
const card = (fill: string, chip = "rgba(255,255,255,0.85)", extra = "") => rr(38, 24, 52, 78, 9, fill, extra) + rr(58, 32, 12, 11, 3, chip);
// 가로 카드 (지갑 모양): 위 띠 진하게
const wallet = (fill: string, band: string, y = 34, h = 58) => rr(26, y, 76, h, 8, fill) + `<path d="M34 ${y}h60a8 8 0 0 1 8 8v8H26v-8a8 8 0 0 1 8-8Z" fill="${band}"/>`;
// 오른쪽 아래 동그라미 배지
const badge = (fill: string, inner: string, cx = 88, cy = 88, r = 18) => circ(cx, cy, r + 3, tc("#232226", "#ffffff")) + circ(cx, cy, r, fill) + inner;
const minus = (cx = 88, cy = 88) => line(`M${cx - 8} ${cy}h16`, W, 5);
// 동전 더미
const coins = (n: number, top: string, side: string, x = 30, w = 68, y0 = 40, gap = 15) => {
  let s = "";
  for (let i = n - 1; i >= 0; i--) {
    const y = y0 + i * gap;
    const op = i === 0 ? 1 : 0.8;
    s += `<g opacity="${op}">${rr(x, y, w, 12, 0, side)}<ellipse cx="${x + w / 2}" cy="${y + 12}" rx="${w / 2}" ry="12" fill="${side}"/><ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="12" fill="${top}"/></g>`;
  }
  return s;
};
// 달력 (고리 둘)
const calendar = (fill: string, inner: string, top = fill) =>
  rr(30, 32, 68, 66, 10, fill) + `<path d="M40 32h48a10 10 0 0 1 10 10v6H30v-6a10 10 0 0 1 10-10Z" fill="${top}"/>` + line("M46 26v12M82 26v12", "#c9d1de", 5) + inner;
// 돈주머니
const bag = (fill: string, x = 0) =>
  `<g transform="translate(${x} 0)"><path d="M50 30h28l-6 12c18 6 28 22 28 38 0 16-14 24-36 24S28 96 28 80c0-16 10-32 28-38Z" fill="${fill}"/><path d="M52 40h24" stroke="rgba(0,0,0,0.18)" stroke-width="4" stroke-linecap="round"/></g>`;
// 건물 (창 2 × 2 + 문)
const building = (fill: string, x = 36, w = 56, win = "rgba(255,255,255,0.9)") => {
  let s = rr(x, 26, w, 76, 7, fill);
  const cx = x + w / 2;
  for (const dx of [-12, 2]) for (const dy of [38, 54, 70]) if (dy !== 70) s += rr(cx + dx, dy, 10, 10, 2, win);
  s += rr(cx - 8, 82, 16, 20, 3, tc("#171619", "#ffffff"), 'opacity="0.9"');
  return s;
};
// 가게 (차양 + 몸 + 문)
const shop = (awning: string, body: string, x = 0) =>
  `<g transform="translate(${x} 0)">${rr(30, 52, 68, 48, 6, body)}<path d="M30 34h68l6 22a10 10 0 0 1-19 3 10 10 0 0 1-19 0 10 10 0 0 1-19 0 10 10 0 0 1-19-3Z" fill="${awning}"/>${rr(54, 72, 20, 28, 4, tc("#171619", "#ffffff"), 'opacity="0.85"')}</g>`;
// 문서 (줄 둘)
const doc = (fill: string, lineC = "#9aa0a8", x = 34, w = 54) => rr(x, 22, w, 78, 8, fill) + line(`M${x + 11} 40h${w - 22}M${x + 11} 52h${w - 22}`, lineC, 4.5);
// 영수증 (아래 물결) + ₩
const receipt = (fill: string) =>
  `<path d="M38 24h52a6 6 0 0 1 6 6v72c-3.6 0-3.6-4.5-7.2-4.5s-3.6 4.5-7.2 4.5-3.6-4.5-7.2-4.5-3.6 4.5-7.2 4.5-3.6-4.5-7.2-4.5-3.6 4.5-7.2 4.5-3.6-4.5-7.2-4.5-3.6 4.5-7.2 4.5V30a6 6 0 0 1 6-6Z" fill="${fill}"/>` + won(64, 60, 34);
// 반원 계기 (파랑 → 보라)
const gauge = (inner: string) =>
  `<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#2f8cff"/><stop offset="1" stop-color="#9b5cf0"/></linearGradient></defs>` +
  line("M30 92A36 36 0 1 1 98 92", "url(#g)", 9) +
  inner;
// 얼굴
const face = (skin: string, hair: string, hairD: string, mouth = "#d9534f") =>
  circ(64, 66, 34, skin) + `<path d="${hairD}" fill="${hair}"/>` + circ(52, 66, 4, "#2b2320") + circ(76, 66, 4, "#2b2320") + `<path d="M54 78a10 8 0 0 0 20 0Z" fill="${mouth}"/>`;
// 계산기
const calc = (fill: string, keys: string, eq = keys) => {
  let s = rr(34, 22, 60, 82, 9, fill) + rr(42, 30, 44, 18, 3, "rgba(0,0,0,0.25)");
  for (const [i, x] of [44, 58, 72].entries()) for (const y of [56, 70, 84]) s += rr(x, y, 11, 10, 2, i === 2 && y > 56 ? eq : keys);
  return s;
};
const star = (cx: number, cy: number, r: number, fill: string, inner = 0.48) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * inner : r;
    pts.push(`${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${fill}" stroke-width="6" stroke-linejoin="round"/>`;
};
const scallop = (cx: number, cy: number, r: number, fill: string, n = 12) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n;
    const q = i % 2 ? r * 0.84 : r;
    pts.push(`${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${fill}" stroke-width="5" stroke-linejoin="round"/>`;
};
const check = (d: string, sw = 8) => line(d, W, sw);
const smile = (cx: number, cy: number) => circ(cx - 9, cy - 4, 3.5, "#3a2a12") + circ(cx + 9, cy - 4, 3.5, "#3a2a12") + `<path d="M${cx - 9} ${cy + 5}a9 8 0 0 0 18 0Z" fill="#e2542f"/>`;

export const MENU_ICONS: Record<string, () => string> = {
  "check-biz": () => card("#77797e"),
  "check-kid": () => card("#d4f229") + circ(86, 86, 18, "#f6c9a8") + `<path d="M68 84a18 18 0 0 1 36 0c-6-6-12-8-18-4-6-4-12-2-18 4Z" fill="#3b2a20"/>` + circ(80, 89, 2.4, "#2b2320") + circ(92, 89, 2.4, "#2b2320"),
  "check-kpass": () => card("#23262b", "#8d939b", `stroke="#7fb6e6" stroke-width="3"`) + line("M52 70a12 12 0 0 1 20-9M76 66a12 12 0 0 1-20 9", "#4f9df0", 7),
  "check-moim": () => card(tc("#c9d3ea", "#bccbe8")) + `<path d="M64 86 50 72a8 8 0 0 1 14-9 8 8 0 0 1 14 9Z" fill="#8ea4d6"/>`,
  "check-tossbank": () => card(R, "#ffd5cf"),
  "creditcard-day": () => card("#2e3138", "#d8dade", `stroke="#e6e7ea" stroke-width="3"`),
  "deposit-pick-date": () => calendar(B, check("M48 66l11 11 22-22")),
  "deposit-prepaid-interest": () => coins(3, "#22c486", GD, 26, 68, 38, 15) + badge(W, line("M88 78v11l7 5", "#4a4d52", 4), 88, 88, 15),
  "easy-home-T": () => `<path d="M30 30h68v16h-8l-3-6H72v52h9v10H47V92h9V40H41l-3 6h-8Z" fill="${B}"/>`,
  "feedback-mailbox": () => rr(30, 42, 68, 60, 6, B) + `<path d="M36 42h56l6 14H30Z" fill="${BD}"/>` + rr(52, 26, 24, 26, 3, "#e8ecf2"),
  "fx-account": () => wallet(P, PD) + badge(PD, dollar(88, 88, 22)),
  "fx-piggy": () => wallet(P, PD) + `<path d="M46 66a4 4 0 0 1 8 0l-2 12h-4Z" fill="${PD}"/>` + badge(PD, dollar(88, 88, 22)),
  "fx-remit": () => `<path d="M28 64 50 38A34 34 0 1 1 50 90Z" fill="${B}"/>` + circ(70, 64, 30, B) + dollar(70, 64, 34),
  "invest-fund": () => circ(64, 64, 38, B) + `<path d="M64 26A38 38 0 0 0 30 82L48 72A18 18 0 0 1 64 46Z" fill="${BD}"/>` + circ(64, 64, 18, tc("#232226", "#ffffff")),
  "invest-mmf": () => wallet(BL, "#7fa9ea", 30, 60) + badge(B, line("M80 92l6-7 5 5 7-9", W, 4)),
  "loan-biz-overdraft": () => wallet(T, TD, 30, 60) + badge(TD, minus()),
  "loan-biz": () => shop(TD, T),
  "loan-credit": () => bag(B) + won(64, 76, 30),
  "loan-jeonse": () => building(G),
  "loan-limit": () => gauge(line("M64 92V60M52 72l12-12 12 12", GR, 8)),
  "loan-more71": () => circ(64, 64, 38, "#2f66d6") + line("M64 46v36M46 64h36", "#142f6a", 8),
  "loan-mortgage": () => building(B),
  "loan-overdraft": () => wallet(B, BD, 30, 60) + badge(O, minus()),
  "loan-pro-biz": () => `<path d="M30 40l22-10h24l22 10v60H30Z" fill="#c9ccd1"/>` + `<path d="M52 30l12 14 12-14" fill="#e9eaec"/>` + `<path d="M60 44h8l4 44-8 8-8-8Z" fill="#3a3d42"/>`,
  "loan-sunshine": () => scallop(64, 64, 40, "#ffc19a") + circ(64, 64, 26, "#ff7a1a"),
  "partner-bond": () => circ(64, 64, 38, T) + `<path d="M64 26A38 38 0 0 1 102 64H64Z" fill="${TD}" opacity="0.6"/>` + won(64, 64, 38),
  "partner-gold": () => `<path d="M40 44h48l12 40H28Z" fill="${Y}"/>` + `<path d="M40 44h48l3 10H37Z" fill="#ffe08a"/>` + star(52, 56, 4, W, 0.4),
  "partner-ipo": () => rr(34, 22, 60, 82, 8, "#e3e5e9") + line("M44 58l14-12 10 8 18-16", R, 6) + `<path d="M80 36h10v10Z" fill="${R}"/>` + line("M46 76h36M46 88h28", "#a3a8b0", 5),
  "partner-securities": () => rr(26, 36, 76, 60, 8, G) + rr(26, 36, 76, 14, 8, GD) + rr(26, 86, 76, 10, 5, "#d8f3e6"),
  "pension-check": () => receipt(B),
  "pension-products": () => bag(B) + circ(56, 68, 5, W) + circ(72, 86, 5, W) + line("M76 64 52 90", W, 6),
  "refi-biz": () => `<g opacity="0.55">${shop("#7b8088", "#9aa0a8", 12)}</g>` + shop(TD, T, -6),
  "refi-credit": () => `<g opacity="0.5">${bag(BD, 14)}</g>` + bag(B, -6) + won(58, 76, 28),
  "refi-jeonse": () => `<g opacity="0.5">${building(GD, 50, 50)}</g>` + building(G, 28, 52),
  "saving-31day": () => circ(64, 66, 34, "#d4a46c") + `<path d="M30 60c0-20 15-32 34-32s34 12 34 32c-6-8-12-10-18-6-5-6-11-8-16-4-5-4-11-2-16 4-6-4-12-2-18 6Z" fill="#b07e43"/>` + circ(52, 70, 4, "#3a2a12") + circ(76, 70, 4, "#3a2a12") + `<ellipse cx="64" cy="84" rx="12" ry="8" fill="#e9c08e"/>`,
  "saving-baby": () => `<ellipse cx="64" cy="66" rx="34" ry="40" fill="#f6a2a9"/>` + circ(64, 72, 24, "#fde3d6") + circ(55, 68, 3.5, "#2b2320") + circ(73, 68, 3.5, "#2b2320") + circ(64, 80, 5, "#e2542f"),
  "saving-free": () => calendar("#e6edf8", won(64, 72, 34, B), B),
  "saving-gulbi": () =>
    `<path d="M24 44l20 22-20 22 5-22Z" fill="${YD}"/><path d="M40 66c7-17 23-28 41-28 15 0 25 10 26 24-2 15-14 27-31 27-17 0-30-9-36-23Z" fill="${Y}"/><path d="M58 41l9-10 9 8ZM60 88l8 10 8-9Z" fill="${YD}"/><path d="M86 42c9 2 16 9 20 17-7 3-15 1-22-3Z" fill="#1d1c20"/>` +
    circ(91, 52, 2.6, W),
  "saving-kid": () => face("#ffcf5a", "#f08a24", "M30 62c0-22 15-34 34-34s34 12 34 34c-10-10-22-14-34-14s-24 4-34 14Z"),
  "svc-100m-calc": () => rr(32, 26, 64, 76, 10, "#5f646c") + line("M46 46h12M52 40v12M70 46h12M46 72l10 10M56 72 46 82", W, 4.5) + rr(68, 70, 16, 4.5, 2, "#3ecf8e") + rr(68, 79, 16, 4.5, 2, "#3ecf8e"),
  "svc-autotransfer-import": () => rr(22, 40, 58, 46, 6, B) + `<path d="M80 52h16l10 14v20H80Z" fill="#d4d8de"/>` + rr(22, 74, 84, 14, 4, "#e6e9ee") + circ(42, 90, 8, "#4a4d52") + circ(90, 90, 8, "#4a4d52"),
  "svc-autotransfer": () => doc("#e3e5e9") + rr(64, 68, 34, 34, 7, B) + won(81, 85, 22),
  "svc-biz-rank": () => gauge(line("M54 60a10 10 0 1 1 14 9c-3 2-4 4-4 8", GR, 7) + circ(64, 90, 4, GR)),
  "svc-fx-avg-calc": () => calc(P, "#7a2fc0") + rr(42, 30, 44, 18, 3, "#8d3fcf"),
  "svc-fx-regular": () => coins(3, "#b05fe8", "#7a2fc0", 28, 72, 38, 16),
  "svc-house-cost-calc": () => rr(34, 22, 60, 82, 9, "#e3e5e9") + rr(44, 34, 12, 12, 2, "#8f959d") + rr(62, 34, 12, 12, 2, "#8f959d") + rr(44, 52, 12, 12, 2, "#8f959d") + badge("#1fb57a", line("M80 85h16M80 92h16", W, 4.5)),
  "svc-interest-dollar": () => circ(64, 64, 38, PD) + `<path d="M70 40 50 68h14l-6 22 20-28H64Z" fill="#2a1240"/>`,
  "svc-interest-now": () => `<path d="M76 26 40 72h22l-10 32 38-48H68Z" fill="#9c8cf5"/>`,
  "svc-jeonse-guard": () => `<path d="M28 60 64 30l36 30v40H28Z" fill="${BL}"/>` + `<path d="M84 64l18 6v12c0 10-8 18-18 22-10-4-18-12-18-22V70Z" fill="${B}"/>` + line("M77 84l6 6 10-11", W, 4.5),
  "svc-kid-allowance": () => scallop(64, 64, 38, "#f9a825") + check("M48 64l11 11 21-21"),
  "svc-labor-contract": () => rr(34, 22, 60, 82, 8, Y) + line("M46 40h36M46 52h28", "#fff6d8", 5) + line("M46 84c6-10 10-10 12-2s6 6 10-2 8-4 12 2", "#7a4b10", 4),
  "svc-miracle-morning": () => scallop(64, 64, 40, "#ffe066") + circ(64, 64, 28, "#ffd23f") + smile(64, 66),
  "svc-moim-settle": () => `<text x="30" y="68" font-family="Arial, sans-serif" font-weight="700" font-size="40" fill="${B}">1</text>` + line("M82 34 46 96", B, 8) + `<text x="64" y="104" font-family="Arial, sans-serif" font-weight="700" font-size="40" fill="${B}">N</text>`,
  "svc-shared-calendar": () => calendar("#e6edf8", rr(42, 58, 18, 12, 3, B) + rr(64, 58, 22, 12, 3, BL) + rr(42, 74, 22, 12, 3, BL) + rr(68, 74, 18, 12, 3, B), "#c9d6ec"),
  "svc-spare-change": () => bag(G) + circ(62, 76, 10, "none", `stroke="${W}" stroke-width="6"`) + line("M70 84l8 8", W, 6),
  "svc-tax": () => receipt(B),
  "svc-yellow-umbrella": () =>
    `<defs><linearGradient id="u" x1="0" x2="1"><stop offset="0" stop-color="#ffcb2b"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient></defs><path d="M22 70a42 40 0 0 1 84 0Z" fill="url(#u)"/>` +
    line("M64 70v26a7 7 0 0 1-14 0", GR, 5),
  "tongjang-biz-safe": () => `<path d="M28 56a14 14 0 0 1 14-14h44a14 14 0 0 1 14 14v8H28Z" fill="#7fb0f0"/>` + rr(28, 60, 72, 40, 6, BL) + circ(64, 76, 5, "#2b5aa8") + `<path d="M61 78h6l2 10h-10Z" fill="#2b5aa8"/>`,
  "tongjang-biz": () => shop(B, BL),
  "tongjang-game-piggy": () => star(64, 66, 38, Y, 0.5) + smile(64, 68),
  "tongjang-interest-piggy": () => face("#f8d6bc", "#4a4544", "M30 64c0-22 15-36 34-36s34 14 34 36c-8-12-20-16-34-16s-26 4-34 16Z"),
  "tongjang-kid": () => rr(26, 34, 76, 60, 8, Y) + `<path d="M34 34h60a8 8 0 0 1 8 8v8H26v-8a8 8 0 0 1 8-8Z" fill="${YD}"/>` + rr(26, 86, 76, 8, 4, "#fff1c4"),
  "tongjang-livelihood": () => `<path d="M64 24l34 12v26c0 22-14 36-34 44-20-8-34-22-34-44V36Z" fill="${tc("#a9b4c8", "#9aa8c0")}"/>` + won(64, 62, 34),
  "tongjang-moim-safe": () => line("M48 56V44a16 16 0 0 1 32 0v12", "#8f949b", 7) + rr(32, 54, 64, 50, 9, tc("#c9ccd1", "#b9bdc4")) + circ(64, 74, 6, "#4a4d52") + `<path d="M60 76h8l2 14H58Z" fill="#4a4d52"/>`,
  "tongjang-moim": () => circ(46, 50, 13, "#59cc93") + `<path d="M22 96c0-16 10-26 24-26s24 10 24 26Z" fill="#59cc93"/>` + circ(80, 50, 13, B) + `<path d="M56 96c0-16 10-26 24-26s24 10 24 26Z" fill="${B}"/>`,
  "tongjang-nanum": () => coins(3, "#3d84f4", BD, 28, 72, 38, 16),
  "tongjang-tossbank": () =>
    `<path d="M66 26 54 100C34 92 22 78 22 62c0-18 18-32 44-36Z" fill="#2f8cff"/><path d="M62 102 74 40c18 6 32 18 32 34 0 16-18 26-44 28Z" fill="#1062f0"/>`,
};
