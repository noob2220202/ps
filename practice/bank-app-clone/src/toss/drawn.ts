// 녹화에서 잘라 흐리고 가장자리가 깨진 작은 그림들을 SVG 로 다시 그린 것 (그림 크기 · 자리는 원래 PNG 와 같은 viewBox 라 CSS 그대로).
// tossAsset(이름) 이 여기 있는 그림이면 SVG 주소를, 없으면 원래 PNG (localAsset). 색은 원래 그림에서 잼, 타일 바탕만 테마별
// (다크: 흰색 9% — 원래 그림의 반투명 바탕, 라이트: #f2f4f6)
import { localAsset } from "../assets/Asset";
import { tc } from "./theme";
import { FISH, MENU_FIT, MENU_ICONS } from "./drawnMenu";

const svg = (w: number, h: number, body: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

const TILE_BG = () => tc("rgba(255,255,255,0.09)", "#f2f4f6");
const tile = (body: string) => svg(128, 128, `<rect x="2.5" y="3" width="123" height="122" rx="40" fill="${TILE_BG()}"/>${body}`);

// 동전 더미 (비상금 · 나눔): 아래부터 옆면 + 윗면 타원
const coins = (n: number, x: number, w: number, top: number) => {
  let s = "";
  for (let i = n - 1; i >= 0; i--) {
    const y = top + i * 13;
    const cx = x + w / 2;
    const dim = i === 0 ? 1 : 0.75;
    s += `<g opacity="${dim}"><rect x="${x}" y="${y}" width="${w}" height="10" fill="#2353b8"/><ellipse cx="${cx}" cy="${y + 10}" rx="${w / 2}" ry="11" fill="#2353b8"/><ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="11" fill="#3d84f4"/></g>`;
  }
  return s;
};
// ₩: 가운데 (cx, cy), 폭 w
const won = (cx: number, cy: number, w: number, color: string, sw: number) => {
  const k = w / 34;
  const p = (x: number, y: number) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`;
  return `<path d="M${p(-12, -11)} L${p(-7, 11)} L${p(0, -4)} L${p(7, 11)} L${p(12, -11)} M${p(-17, 0)} L${p(-9, 0)} M${p(9, 0)} L${p(17, 0)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const star = (cx: number, cy: number, r: number) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.46 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${p(a0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
};

const DRAWN: Record<string, () => string> = {
  // 통장 타일 (32dp)
  "toss-acct-tile-checkcard": () =>
    tile(`<rect x="38" y="29" width="53" height="71" rx="8" fill="#3478f0"/><path d="M80 29h3a8 8 0 0 1 8 8v55a8 8 0 0 1-8 8h-3Z" fill="#2a62cc"/><rect x="49" y="40" width="10" height="10" rx="2.5" fill="#1d3f8a"/>`),
  "toss-acct-tile-emergency": () => tile(coins(3, 29, 68, 46)),
  "toss-acct-tile-nanum": () => tile(coins(3, 32, 64, 45)),
  "toss-acct-tile-autotransfer": () =>
    tile(
      `<rect x="34" y="35" width="62" height="61" rx="9" fill="#3478f0"/><path d="M48 30v11M82 30v11" stroke="#c9d6ec" stroke-width="4" stroke-linecap="round"/><path d="M50 66l10 10 20-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
  "toss-acct-tile-benefit": () => tile(`<circle cx="70" cy="70" r="32" fill="#1f4fb4"/><circle cx="59" cy="59" r="32" fill="#3b82f6"/>${won(59, 59, 38, "#fff", 6)}`),
  "toss-acct-tile-fx": () =>
    tile(
      `<rect x="30" y="38" width="66" height="50" rx="7" fill="#c97ce8"/><path d="M37 38h52a7 7 0 0 1 7 7v5H30v-5a7 7 0 0 1 7-7Z" fill="#a95bd6"/><circle cx="84" cy="84" r="15" fill="#9440c6" stroke="${tc("#232226", "#f2f4f6")}" stroke-width="2"/><path d="M89 78.5c-1.2-1.6-3-2.3-5-2.3-2.8 0-4.8 1.5-4.8 3.7 0 4.9 10.2 2.6 10.2 7.9 0 2.3-2.1 3.9-5.1 3.9-2.2 0-4.2-.9-5.4-2.6M84 73.5v3M84 91v3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`,
    ),
  "toss-acct-tile-gulbi": () => tile(`<g transform="matrix(0.66 0 0 0.66 22 22)">${FISH()}</g>`),
  // 캐시백 타일 (40dp, 둥근 네모 + 도는 화살표 안 ₩)
  "toss-acct-cashback": () => {
    const c = "#3d86f5";
    return svg(
      160,
      160,
      `<rect x="6" y="5" width="148" height="150" rx="48" fill="${TILE_BG()}"/><path d="${arc(83, 81, 43, 178, 326)}" fill="none" stroke="${c}" stroke-width="8.5" stroke-linecap="round"/><path d="${arc(83, 81, 43, 358, 146)}" fill="none" stroke="${c}" stroke-width="8.5" stroke-linecap="round"/><path d="M29 73h18l-9 15Z" fill="${c}"/><path d="M137 89h-18l9-15Z" fill="${c}"/>${won(83, 81, 40, c, 8)}`,
    );
  },
  // 증명서 (거래 상세 '증명서 발급하기')
  "toss-acct-doc": () =>
    svg(
      115,
      122,
      `<rect x="17" y="14" width="62" height="84" rx="7" fill="${tc("#d9dce1", "#e5e8eb")}"/><path d="M28 33h40M28 45h40" stroke="#6b7076" stroke-width="3.6" stroke-linecap="round"/><path d="M66 90v18l7-6 7 6V90Z" fill="#c62a3b"/><path d="M73 90v12l7 6V90Z" fill="#e8384a"/><circle cx="77" cy="77" r="21" fill="#f7a91a"/>`,
    ),
  // 홈 '오늘의 딜' (둥근 네모를 가운데 틈으로 나누고, 양쪽에 세로 홈 두 칸씩 — 원래 그림 모양)
  "toss-home-deal": () =>
    svg(
      165,
      179,
      `<defs><mask id="m"><rect width="165" height="179" fill="#fff"/><rect x="42" y="0" width="9.5" height="56" fill="#000"/><rect x="42" y="79" width="9.5" height="48" fill="#000"/><rect x="81" y="0" width="9" height="179" fill="#000"/><rect x="120" y="0" width="9.5" height="73" fill="#000"/><rect x="120" y="103" width="9.5" height="76" fill="#000"/></mask></defs><rect x="12" y="16" width="148" height="143" rx="44" fill="#1ee6c9" mask="url(#m)"/>`,
    ),
  // 홈 목록 아이콘
  "toss-home-li-account": () =>
    svg(101, 81, `<rect x="9" y="6" width="86" height="68" rx="8" fill="#3b82f6"/><path d="M17 6h70a8 8 0 0 1 8 8v8H9v-8a8 8 0 0 1 8-8Z" fill="#2a6ad8"/><rect x="9" y="63" width="86" height="11" rx="5" fill="#dbe6f7"/>`),
  "toss-home-li-checkcard": () => svg(100, 106, `<rect x="14" y="15" width="62" height="82" rx="8" fill="#9fe0c4"/><rect x="29" y="29" width="13" height="11" rx="3" fill="#f4fbf8"/><circle cx="72" cy="80" r="24" fill="#2f7cf6"/>${star(72, 80.5, 12.5)}`),
  "toss-home-li-shopping": () =>
    svg(98, 95, `<path d="M31 37V24a18 18 0 0 1 36 0v13" fill="none" stroke="#9aa0a6" stroke-width="5.5" stroke-linecap="round"/><path d="M8 33h82l-7 52a7 7 0 0 1-7 6H22a7 7 0 0 1-7-6Z" fill="#f45452"/>`),
  // 통장 화면 '새로운 예금이 나왔어요' (둥근 네모 위 파란 통장 + NEW 배지)
  "toss-acct-promo": () =>
    svg(
      390,
      394,
      `<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset="1" stop-color="#5aa9f5"/></linearGradient><linearGradient id="nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d8bff"/><stop offset="1" stop-color="#1663e6"/></linearGradient></defs>` +
        `<rect x="2" y="4" width="388" height="386" rx="96" fill="${TILE_BG()}"/>` +
        `<path d="M70 168 L270 128 Q290 124 300 140 L338 218 Q344 232 328 236 L134 280 Q116 284 108 268Z" fill="#4f95ea"/>` +
        `<path d="M68 156 L270 116 Q290 112 300 128 L336 204 Q342 218 326 222 L132 266 Q114 270 106 254Z" fill="#eef4fb"/>` +
        `<path d="M108 252 L326 206 M110 242 L322 196" stroke="#c9d8ec" stroke-width="3"/>` +
        `<path d="M62 142 L266 102 Q288 98 298 116 L334 186 Q340 200 324 204 L128 248 Q110 252 102 236Z" fill="url(#pg)"/>` +
        `<circle cx="284" cy="102" r="52" fill="url(#nb)"/><text x="284" y="117" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="40" fill="#fff">NEW</text>`,
    ),
  // 통장 화면 '알아두면 좋은 정보' 썸네일 1 (민트 둥근 네모: 하늘색 카드 · 초록 폰 · 헤드폰 · 슬레이트)
  "toss-acct-info-1": () =>
    svg(
      243,
      230,
      `<rect x="9" y="3" width="226" height="224" rx="40" fill="#d4fbf5"/>` +
        `<path d="M70 92c26-12 66-12 104-2 6 22 6 48-2 70-36 6-74 4-104-6-6-20-6-42 2-62Z" fill="#7fdcef"/>` +
        `<path d="M92 112h56M92 128h48" stroke="#3a7d8c" stroke-width="5" stroke-linecap="round"/>` +
        `<rect x="64" y="42" width="32" height="46" rx="5" fill="#1fb57a" transform="rotate(8 80 65)"/><rect x="72" y="48" width="18" height="32" rx="2" fill="#7de3b4" transform="rotate(8 80 65)"/>` +
        `<path d="M48 166a20 22 0 0 1 40 0" fill="none" stroke="#2b2a30" stroke-width="6"/><rect x="42" y="160" width="12" height="22" rx="5" fill="#2b2a30"/><rect x="82" y="160" width="12" height="22" rx="5" fill="#2b2a30"/>` +
        `<g transform="rotate(-14 186 140)"><rect x="164" y="134" width="46" height="28" rx="3" fill="#2b2a30"/><path d="M164 124h46v10h-46Z" fill="#2b2a30"/><path d="M172 124l6 10M186 124l6 10M200 124l6 10" stroke="#e9e9ee" stroke-width="4"/></g>`,
    ),
  // 썸네일 2 (하늘색 둥근 네모: 회색 건물 · 동전 주머니를 든 아이)
  "toss-acct-info-2": () =>
    svg(
      243,
      230,
      `<rect x="11" y="8" width="217" height="216" rx="40" fill="#e3f4ff"/>` +
        `<path d="M44 58l28-14 30 10v62l-30 14-28-12Z" fill="#a9b7cc"/><path d="M72 44l30 10v62l-30 14Z" fill="#7d8ca4"/><path d="M50 74l18 6M50 88l18 6M50 102l18 6" stroke="#e8eef6" stroke-width="4"/>` +
        `<path d="M96 200c0-34 24-56 56-56s56 22 56 56Z" fill="#fbfbfd"/>` +
        `<circle cx="152" cy="104" r="40" fill="#f6c9a8"/><path d="M110 98c0-28 20-44 42-44s44 14 44 40c-10-12-24-18-42-18-18 0-32 8-44 22Z" fill="#a8683a"/>` +
        `<circle cx="140" cy="106" r="3.5" fill="#2b2320"/><circle cx="164" cy="106" r="3.5" fill="#2b2320"/><ellipse cx="152" cy="122" rx="4" ry="5" fill="#c4553e"/>` +
        `<circle cx="186" cy="62" r="10" fill="#7fb6f5"/>` +
        `<path d="M136 152h32l-4 8c12 4 20 14 20 26 0 10-14 16-32 16s-32-6-32-16c0-12 8-22 20-26Z" fill="#f2c14b"/>` +
        `<circle cx="126" cy="188" r="12" fill="#f6c9a8"/><circle cx="178" cy="188" r="12" fill="#f6c9a8"/>`,
    ),
  // 홈 반쪽 카드 '토스 브랜드콘 구매하기' — 아이스 커피 잔 + 바코드 쿠폰 (원래 그림은 반투명이라 라이트에서 사라졌음)
  "toss-home-half-coffee": () => {
    const bars = [0, 9, 15, 24, 30, 37, 46, 52].map((x, i) => `<rect x="${x}" y="0" width="${i % 3 ? 4 : 6}" height="34" rx="1" fill="#2b2a30"/>`).join("");
    return svg(
      308,
      202,
      `<defs><linearGradient id="cup" x1="0" x2="1"><stop offset="0" stop-color="#4a4152"/><stop offset="0.55" stop-color="#6b6178"/><stop offset="1" stop-color="#3a3442"/></linearGradient><clipPath id="c"><rect width="308" height="196"/></clipPath></defs>` +
        `<g clip-path="url(#c)"><g transform="rotate(12 210 110)">` +
        `<path d="M245 0l9 -36" stroke="#1f7a4e" stroke-width="9" stroke-linecap="round"/><path d="M247 -6l2 -8M250 -18l2 -8" stroke="#8fe0b0" stroke-width="9" stroke-linecap="butt"/>` +
        `<path d="M150 20h126l-12 200H162Z" fill="url(#cup)"/>` +
        `<ellipse cx="213" cy="20" rx="63" ry="11" fill="#2a2430" stroke="#9c93a8" stroke-width="3"/>` +
        `<rect x="168" y="22" width="36" height="30" rx="5" fill="#8a7f96" opacity="0.6" transform="rotate(-14 186 37)"/><rect x="205" y="30" width="34" height="28" rx="5" fill="#7b7088" opacity="0.6" transform="rotate(10 222 44)"/>` +
        `<path d="M243 40l14 -58" stroke="#1f7a4e" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="M160 60c30 8 70 8 106 0" stroke="#a399b0" stroke-width="2" fill="none" opacity="0.5"/><rect x="164" y="40" width="8" height="140" rx="4" fill="#fff" opacity="0.12"/>` +
        `</g>` +
        `<g transform="rotate(-9 250 150)"><rect x="192" y="118" width="116" height="62" rx="20" fill="#e9e9ee"/><g transform="translate(212 132)">${bars}</g></g></g>`,
    );
  },
  // 쿠폰 화면 5000원 (53 × 27.5dp)
  "toss-home-coupon": () =>
    svg(
      213,
      110,
      `<rect x="3" y="3" width="206" height="104" rx="10" fill="#ffb9a0"/><path d="M13 3h47v104H13a10 10 0 0 1-10-10V13A10 10 0 0 1 13 3Z" fill="#ffd3c3"/><path d="M122 22h40l-4 12h-32Z" fill="#e5866a"/><circle cx="142" cy="44" r="13" fill="#e5866a"/><path d="M108 107c2-22 16-34 34-34s32 12 34 34Z" fill="#e5866a"/><text x="16" y="96" font-family="Arial, sans-serif" font-weight="700" font-size="28" fill="#f47b2b">5000</text>`,
    ),
};

// 통장 화면 작은 아이콘 67개 (drawnMenu.ts)
for (const [k, body] of Object.entries(MENU_ICONS)) {
  const f = MENU_FIT[k];
  DRAWN[`toss-acct-m-${k}`] = () => svg(128, 128, f ? `<g transform="matrix(${f[0]} 0 0 ${f[0]} ${f[1]} ${f[2]})">${body()}</g>` : body());
}

// 토스뱅크 통장 아이콘 = 토스 로고 (다듬은 toss-symbol.png 그대로 — 그린 것보다 원래 모양)
const ALIAS: Record<string, string> = { "toss-acct-m-tongjang-tossbank": "toss-symbol-square" };

const cache = new Map<string, string>();
export function tossAsset(name: string): string | undefined {
  if (ALIAS[name]) return localAsset(ALIAS[name]);
  const d = DRAWN[name];
  if (!d) return localAsset(name);
  let u = cache.get(name);
  if (!u) cache.set(name, (u = d()));
  return u;
}
