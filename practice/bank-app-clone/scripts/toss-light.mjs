// 토스 라이트 모드 CSS 만들기: node scripts/toss-light.mjs → src/toss/toss-light.css
// 다크 CSS 는 그대로 두고, 색이 들어간 선언마다 같은 선택자 앞에 [data-theme="light"] 를 붙인 규칙을 만든다.
// 색 바꾸기: ① SEL (선택자 · 속성별 손으로 잰 값, 라이트 녹화 2026-12-26) → ② 색 표(EXACT) → ③ 밝기 공식.
// 다크 CSS 를 고친 뒤 다시 돌리면 됨 (손으로 정한 값은 이 파일 안에만 있음).
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FILES = [
  "src/toss/toss.css",
  "src/toss/nav.css",
  "src/toss/stub.css",
  "src/toss/ui/ui.css",
  "src/toss/home/home.css",
  "src/toss/account/account.css",
  "src/toss/assets/assets.css",
  "src/toss/transfer/send.css",
  "src/toss/cert/cert.css",
];
const OUT = "src/toss/toss-light.css";

import { COLOR_RE, isWhite, KIND, kindOfVar, lightColor, saturated } from "../src/toss/lightColor.ts";

// ---------- 손으로 정한 값 (라이트 녹화에서 잼) ----------
// key: "선택자 | 속성" (다크 CSS 원래 선택자 그대로). 값 null = 라이트 규칙 안 만듦 (다크 값 그대로)
const SEL = {
  // 자산 (녹화 2026-12-26 3:31): 바탕 #eaebf0 · 카드 #f6f5f8 · 송금 #ecebee · 'n개 전체보기' 흰색
  ".toss-assets-tabs | background": "#eaebf0",
  ".toss-assets-all | background": "#ffffff",
  ".toss-assets-send | background": "#ecebee",
  // 파란 버튼 안 글자 (바탕은 다른 규칙에 있음): 흰색 그대로
  ".toss-home-banner__btn > .toss-press__content | color": null,
  ".toss-assets-cash__btn > .toss-press__content | color": null,
  ".picker--toss .cta:not(:disabled) | color": null,
  // 다른 은행 계좌 잔액: 글자를 바탕 그라데이션으로 칠함 (background-clip: text) → 어두운 글자 + 밝은 띠
  ".toss-acct-other__bal | background": [["background-image", "linear-gradient(90deg, #191f28 0%, #191f28 38%, #c9cdd2 50%, #191f28 62%, #191f28 100%)"]],
  // 시트 카드: 흰색 (녹화 3:31 월 선택 시트, 막 rgba(0,0,0,.2))
  ".toss-sheet__card | background": "#ffffff",
  // 삼성 자판 라이트 (녹화 3:30 계좌번호): 바탕 #e6e6e6 · 도구줄 #f6f6f6 · 동그라미 #eaeaea · 글자 키 #fdfdfd · 기능 키 #d1d1d1 · 완료 #3691f4
  ".toss-send-kbwrap .hana-kb__tool | background": "#eaeaea",
  ".toss-send-kbwrap .hana-kb__tool | color": "#c2c2c2",
  ".toss-send-kbwrap .hana-kb__tool:nth-child(2) | color": "#242424",
  ".toss-send-kbwrap :is(.hana-kb__key--back, .hana-kb__key--enter, .hana-kb__key--dot) | background": "#d1d1d1",
  ".toss-send-kbwrap .hana-kb__key--back:active, .toss-send-kbwrap .hana-kb__key--enter:active | background": "#bdbdbd",
  ".toss-send-kbwrap .hana-kb__key--enter::after | color": "#3691f4",
  ".toss-send-kbwrap .hana-kb__key | color": "#1f1f1f",
  ".toss-send-kk | background": "#e6e6e6",
  ".toss-send-kk | color": "#1f1f1f",
  ".toss-send-kk__tools | background": "#f6f6f6",
  ".toss-send-kk__tool | background": "#eaeaea",
  ".toss-send-kk__tool | color": "#242424",
  ".toss-send-kk__more | color": "#242424",
  ".toss-send-kk__key | background": "#fdfdfd",
  ".toss-send-kk__key | color": "#1f1f1f",
  ".toss-send-kk__key:active | background": "#d1d1d1",
  ".toss-send-kk__key--fn | background": "#d1d1d1",
  ".toss-send-kk__key--fn:active | background": "#bdbdbd",
  ".toss-send-kk__key--shift.on | color": "#3691f4",
  ".toss-send-kk__key--done | color": "#3691f4",
  ".toss-send-kk__key--lang | color": "#555555",
  ".toss-send-kk__pop | background": "#ffffff",
  ".toss-send-kk__pop | box-shadow": "0 2px 8px rgba(0, 0, 0, 0.18)",
  ".toss-send-kk__pop | color": "#1f1f1f",
  ":is(.toss-send-kbwrap .hana-kb__bottom, .toss-send-kk__bottom) | color": "#555555",
  ":is(.toss-send-kbwrap .hana-kb__more, .toss-send-kk__more) | background": "radial-gradient(circle, #242424 1.55px, transparent 1.75px) 0 0 / 5.75px 3.4px repeat-x",
  // 토큰
  ":root[data-app=\"toss\"] | --toss-scrim": "rgba(0, 0, 0, 0.2)",
  ":root[data-app=\"toss\"] | --toss-blue-disabled-text": "#ffffff",
};

// ---------- 선택자에 라이트 표시 붙이기 ----------
const LIGHT = '[data-theme="light"]';
function lightSel(sel) {
  return sel
    .split(/,(?![^(]*\))/)
    .map((s) => {
      s = s.trim();
      const m = s.match(/^(html|:root)(\[data-app="toss"\])?/);
      if (m) return m[0] + LIGHT + s.slice(m[0].length);
      return `html${LIGHT} ${s}`;
    })
    .join(",\n");
}

const header = `/* 생성 파일 — 고치지 말고 scripts/toss-light.mjs 를 고친 뒤 \`node scripts/toss-light.mjs\` (토스 라이트 모드, html[data-theme="light"]).
   다크 CSS(toss.css · ui.css · home.css · …)의 색 선언마다 같은 선택자 + [data-theme="light"] 로 덮어씀 */\n`;
// 토스 CSS 밖의 공용 부품 (하나 숫자 자판 hana-send.css 의 다크 바탕색) — 맨 앞에 둬서 같은 세기의 생성 규칙(⌫ · 완료 키 등)이 이김
const EXTRA = `
/* ===== 공용 부품 (토스 화면 안에서만) ===== */
html[data-theme="light"] .toss-send-kbwrap .hana-kb {
  background: #e6e6e6;
  color: #1f1f1f;
}
html[data-theme="light"] .toss-send-kbwrap .hana-kb__tools {
  background: #f6f6f6;
}
html[data-theme="light"] .toss-send-kbwrap .hana-kb__key {
  background: #fdfdfd;
}
html[data-theme="light"] .toss-send-kbwrap .hana-kb__key:active {
  background: #d1d1d1;
}
html[data-theme="light"] .toss-send-kbwrap :is(.hana-kb__key--blank, .hana-kb__key--comma) {
  background: #d1d1d1;
  color: #8a8a8a;
}
`;
let out = header + EXTRA;
let count = 0;
const unused = new Set(Object.keys(SEL));
for (const f of FILES) {
  const src = fs.readFileSync(path.join(ROOT, f), "utf8");
  const rootNode = postcss.parse(src, { from: f });
  const chunks = [];
  rootNode.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
    const decls = [];
    // 이 규칙의 바탕이 파랑 · 진한 색이면 흰 글자는 그대로 (파란 버튼 글자 등)
    const onColor = rule.nodes.some((d) => d.type === "decl" && /^background/.test(d.prop) && (/var\(--toss-(blue|red)\)|var\(--toss-blue-pressed\)/.test(d.value) || saturated(d.value)));
    rule.each((d) => {
      if (d.type !== "decl") return;
      if (/mask/.test(d.prop)) return;
      const key = `${rule.selector.replace(/\s+/g, " ")} | ${d.prop}`;
      if (key in SEL) {
        unused.delete(key);
        const v = SEL[key];
        // 값이 [속성, 값] 목록이면 그 선언들로 바꿈 (shorthand 가 다른 값을 되돌리는 경우)
        if (Array.isArray(v)) for (const [pp, vv] of v) decls.push(`  ${pp}: ${vv};`);
        else if (v !== null) decls.push(`  ${d.prop}: ${v}${d.important ? " !important" : ""};`);
        return;
      }
      // 자판 그림 (data URI SVG, 흰 선): 어두운 선으로 (아래 ⌨ · ∨ 는 회색)
      if (d.value.includes("data:image/svg+xml") && /%23fff\b|%23ffffff/.test(d.value)) {
        const ink = /__bottom/.test(rule.selector) ? "%23555" : "%23222";
        decls.push(`  ${d.prop}: ${d.value.replace(/%23ffffff|%23fff\b/g, ink)}${d.important ? " !important" : ""};`);
        return;
      }
      if (!COLOR_RE.test(d.value)) return;
      COLOR_RE.lastIndex = 0;
      const kind = d.prop.startsWith("--") ? kindOfVar(d.prop) : KIND[d.prop];
      if (!kind) return;
      if (onColor && kind === "ink" && isWhite(d.value)) return;
      const v = lightColor(d.value, kind);
      if (v === d.value) return;
      decls.push(`  ${d.prop}: ${v}${d.important ? " !important" : ""};`);
    });
    if (!decls.length) return;
    let sel = lightSel(rule.selector);
    let wrapOpen = "", wrapClose = "";
    for (let p = rule.parent; p && p.type === "atrule"; p = p.parent) {
      wrapOpen = `@${p.name} ${p.params} {\n` + wrapOpen;
      wrapClose += "}\n";
    }
    chunks.push(`${wrapOpen}${sel} {\n${decls.join("\n")}\n}\n${wrapClose}`);
    count += decls.length;
  });
  if (chunks.length) out += `\n/* ===== ${f.replace("src/toss/", "")} ===== */\n` + chunks.join("");
}
fs.writeFileSync(path.join(ROOT, OUT), out);
console.log(`${OUT}: ${count} 선언`);
if (unused.size) console.log("안 쓰인 SEL:", [...unused]);
