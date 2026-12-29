import express from "express";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AVATARS,
  COLORS,
  MAX_PROFILES,
  db,
  isProfileId,
  newProfileId,
  profileDb,
  registry,
  removeProfileDb,
  runWithDb,
  APP,
  INTRO,
  SERVER_ID,
  SEEDS,
  transaction,
} from "./db.mjs";
import { BANKS, bankByCode, bankInfo, checkNumber, digitsOf, formatAccountNumber } from "./banks.mjs";
import {
  PLANS,
  clearFails,
  clearSessionCookie,
  createUser,
  expiryFor,
  findUser,
  isExpired,
  isPassword,
  isUsername,
  login,
  logout,
  noteFail,
  readCookie,
  sessionUser,
  setPassword,
  setSessionCookie,
  toUser,
  tooManyFails,
} from "./auth.mjs";
import { tossApi } from "./toss-api.mjs";

// ===== 백엔드 서버 (Express + SQLite) =====
// npm start → 이 파일 하나가 API(/api/...)와 빌드된 화면(dist/)을 같은 포트(기본 9101)로 제공한다.
// 개발 중(npm run dev)에는 API만 8787에서 돌고, Vite 개발 서버가 /api 요청을 여기로 넘겨준다.

const app = express();
// 같은 머신의 Caddy 같은 리버스 프록시 뒤에서도 로그인 실패 횟수를 실제 접속 IP로 셈 (X-Forwarded-For 는 로컬 프록시가 붙인 것만 믿음)
app.set("trust proxy", "loopback");
// 관리패널에서 붙여넣은 거래내역(수천 건)은 기본 한도(100kb)보다 클 수 있음
app.use("/api/reset", express.json({ limit: "8mb" }));
app.use(express.json());

// 스켈레톤/스피너가 실제 앱처럼 잠깐 보이도록 조회 요청에 약간의 지연 (API_DELAY_MS=0 이면 끔)
const DELAY = Number(process.env.API_DELAY_MS ?? 250);
app.use("/api", (req, _res, next) => (req.method === "GET" && DELAY ? setTimeout(next, DELAY) : next()));

// ---------- 공통 도우미 ----------
class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    Object.assign(this, { status, code, fields });
  }
}
const bad = (message, fields) => new HttpError(400, "VALIDATION", message, fields);
const conflict = (message, fields) => new HttpError(409, "CONFLICT", message, fields);
const notFound = (what) => new HttpError(404, "NOT_FOUND", `${what}을(를) 찾을 수 없어요`);

const pad = (n) => String(n).padStart(2, "0");
function nowIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

// 토스: 공용 API 에 붙는 토스 칸 · 토스 전용 API 는 server/toss-api.mjs (아래 toss = tossApi(...)). 다른 앱은 toss 가 null → 응답 그대로
const TOSS = APP === "toss";
// NH올원뱅크 (allone): 공용 API 에 작은 칸만 덧붙임 (홈 ao.notice, 거래 상세 ao, 받는 분 ☆, 최근 삭제하기).
// 다른 앱 응답은 그대로. NH 계좌는 bank_code 'nh' — 여기서 APP === "nh"(콕뱅크)를 보면 안 됨
const ALLONE = APP === "allone";
// 관리 패널 거래 한 건 금액 상한: 다른 앱은 1천만원, 올원은 잔액 상한(10억)과 같게 (큰 입금 · 출금도 한 줄로)
// 올원뱅크는 금액 한도가 없다 (거래 한 번 · 잔액 · 이체) — 다른 앱은 그대로. 올원은 JS 가 정확히 셀 수 있는 정수(약 9천조원)까지만
// 하나은행도 같은 방식으로 한도 없음 (거래내역에 1천만원 넘는 거래 · 큰 잔액)
const NO_LIMIT = ALLONE || APP === "hana";
const TX_MAX = NO_LIMIT ? Number.MAX_SAFE_INTEGER : 10_000_000;
const TX_MAX_MSG = NO_LIMIT ? "너무 큰 금액이에요" : "한 번에 1천만원까지";
const MONEY_MAX = NO_LIMIT ? Number.MAX_SAFE_INTEGER : 1_000_000_000; // 잔액 · 이번달 쓴 돈 상한
const MONEY_MAX_MSG = NO_LIMIT ? "0원 이상" : "0원 이상 10억원 이하";

const getProfile = () => {
  const p = db().prepare("SELECT * FROM profile WHERE id = 1").get();
  return {
    userName: p.user_name,
    cardLast4: p.card_last4,
    cardSpend: p.card_spend,
    cashbackCount: p.cashback_count,
    suspended: !!p.suspended,
    ...(TOSS && toss.profileFields(p)),
    // 올원 정기점검 안내 (홈 ao.notice 와 같은 값, PATCH 로 보내는 이름 그대로): 보이기 · 첫 장 항목 (null = 화면 기본 문구)
    ...(ALLONE && { noticeOn: !!p.notice_on, noticeItems: aoNoticeItems(p.notice_items) }),
  };
};

function toAccount(row, profile = getProfile()) {
  // 카카오뱅크 3333 통장도 이체 화면에선 "카카오뱅크 3333-..."로 보이므로 은행 정보를 붙인다
  const bank = bankByCode(row.bank_code ?? "kakao");
  const label =
    row.name ?? (row.kind === "main" ? `${profile.userName}의 통장` : `${profile.userName}의 ${bank?.name ?? "다른 은행"} 계좌`);
  return {
    id: row.id,
    kind: row.kind,
    label,
    balance: row.balance,
    ...(row.badge && { badge: row.badge }),
    ...(row.logo && { logo: row.logo }), // 콕뱅크 계좌 아이콘 (nhblue 또는 은행 코드)
    number: row.number ?? undefined,
    bank: bankInfo(bank),
    ...(row.kind === "main" && { safebox: row.safebox }),
    ...(TOSS && toss.accountFields(row)), // openedAt · favorite · role
    ...(ALLONE && { blocked: !!row.blocked }), // 올원 지급정지 — 이 계좌에서 보내면 403 (POST /api/transfers)
  };
}

// 계좌 이름 (콕뱅크 "자립예탁금" 같은). 안 보내면 그대로
const checkName = (name) =>
  name === undefined ? null : typeof name !== "string" || !name.trim() || name.trim().length > 20 ? "계좌 이름은 1~20자" : null;

function findAccount(id) {
  if (typeof id !== "string") throw notFound("계좌"); // 객체 등이 오면 SQLite 바인딩이 500 을 냄
  const row = db().prepare("SELECT * FROM accounts WHERE id = ?").get(id);
  if (!row) throw notFound("계좌");
  return row;
}

// "거래 후 잔액"은 저장하지 않고, 현재 잔액에서 최신 거래부터 거꾸로 빼며 계산
function listTransactions(accountId) {
  let balance = findAccount(accountId).balance;
  // 내가 보낸 이체면 받은 은행 (하나원큐 거래내역의 "타행송금(지역농축협)" 표기에 씀)
  const sentBank = new Map(db().prepare("SELECT out_tx_id, bank_code, number FROM transfers").all().map((r) => [r.out_tx_id, r]));
  const tossFields = TOSS && toss.txFieldsFor(); // category · channel · cardId · cancelled · exclude · own
  return db()
    .prepare("SELECT * FROM transactions WHERE account_id = ? ORDER BY at DESC, id DESC")
    .all(accountId)
    .map((t) => {
      const tx = toTransaction(t, balance);
      const s = sentBank.get(t.id);
      if (s) tx.toBank = { code: s.bank_code, digits: s.number.length };
      if (tossFields) Object.assign(tx, tossFields(t));
      balance -= t.amount;
      return tx;
    });
}

// 거래 시각 입력: 'YYYY-MM-DDTHH:mm' 또는 'YYYY-MM-DDTHH:mm:ss' 만 (날짜만 · 띄어쓰기는 받지 않음 — 저장하면 목록이 깨짐)
const isLocalIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(v) && !Number.isNaN(Date.parse(v));

function toTransaction(t, balanceAfter) {
  // 예전에 잘못 저장된 값(날짜만 · 띄어쓰기)이 있어도 목록 전체가 500 이 되지 않게
  const [d, time = "00:00"] = t.at.split(/[T ]/);
  const [, mm, dd] = d.split("-");
  return {
    id: String(t.id),
    accountId: t.account_id,
    at: t.at,
    date: `${mm}.${dd}`,
    time: time.slice(0, 5),
    merchant: t.merchant,
    amount: t.amount,
    tag: t.tag,
    balanceAfter,
  };
}

// 카카오뱅크만 "" (거래 종류 없음)도 허용 — 🔔 패널에서 고르면 뱃지가 안 보임
const TAGS = APP === "kakao" ? ["#체크카드", "#자동이체", "#예금이자", "#이체", ""] : ["#체크카드", "#자동이체", "#예금이자", "#이체"];
const KIND_BY_TAG = { "#체크카드": "체크카드결제", "#자동이체": "자동이체", "#예금이자": "예금이자", "#이체": "이체" };

// 토스 전용 칸 · API (server/toss-api.mjs). 위 도우미를 넘겨 같은 규칙(계좌 이름, 시계, 오류 모양)을 씀
const toss = TOSS ? tossApi({ getProfile, toAccount, nowIso, bad, notFound, isLocalIso, myAccountByNumber }) : null;

// ---------- NH올원뱅크 (allone) 칸 ----------
// 정기점검 안내 시트 첫 장 항목 [{title, when}] (저장 값 JSON, NULL · 깨진 값 = null → 화면이 계산한 기본값)
function aoNoticeItems(raw) {
  try {
    const items = raw ? JSON.parse(raw) : null;
    return Array.isArray(items) ? items : null;
  } catch {
    return null;
  }
}
// PATCH /api/profile 의 noticeOn · noticeItems 검사 → 저장 함수 (틀리면 fields 에 넣고 null)
function aoProfilePatch(body, fields) {
  const { noticeOn, noticeItems } = body;
  if (noticeOn !== undefined && typeof noticeOn !== "boolean") fields.noticeOn = "켜기/끄기";
  let items;
  if (noticeItems === null) items = null;
  else if (noticeItems !== undefined) {
    const ok =
      Array.isArray(noticeItems) &&
      noticeItems.length <= 5 &&
      noticeItems.every(
        (it) =>
          it &&
          typeof it === "object" &&
          typeof it.title === "string" &&
          typeof it.when === "string" &&
          it.title.trim().length >= 1 &&
          it.title.trim().length <= 30 &&
          it.when.trim().length <= 40,
      );
    if (!ok) fields.noticeItems = "항목은 5개까지, 제목 1~30자 · 일시 40자 이하";
    else items = JSON.stringify(noticeItems.map((it) => ({ title: it.title.trim(), when: it.when.trim() })));
  }
  return () => {
    if (noticeOn !== undefined) db().prepare("UPDATE profile SET notice_on = ? WHERE id = 1").run(noticeOn ? 1 : 0);
    if (noticeItems !== undefined) db().prepare("UPDATE profile SET notice_items = ? WHERE id = 1").run(items);
  };
}
// 거래내역 상세: 거래가 있는 계좌 + 보낸 이체면 그 받는 분(☆ 상태). 받는 분이 등록 안 됐으면 null
function aoTxDetail(t, sent) {
  const p = sent && db().prepare("SELECT id, favorite FROM payees WHERE bank_code = ? AND number = ?").get(sent.bank_code, sent.number);
  return { accountId: t.account_id, payee: p ? { id: String(p.id), favorite: !!p.favorite } : null };
}
// '최근' 목록에서 삭제하기로 숨긴 계좌: 숨긴 시각 뒤에 보낸 이체가 있어야 다시 보임
const RECENT_HIDE = ALLONE || APP === "hana"; // '최근' 삭제가 있는 앱
const AO_RECENT_VISIBLE =
  " HAVING MAX(t.at) > COALESCE((SELECT h.hidden_at FROM recent_hidden h WHERE h.bank_code = t.bank_code AND h.number = t.number), '')";

// ---------- 로그인 (server/auth.mjs) ----------
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body ?? {};
  // 시도 제한은 IP + 아이디 별로 (프록시 뒤에선 모두 같은 IP 라, IP 만 보면 남이 틀려도 관리자까지 막혔음)
  const key = `${req.ip ?? ""}|${String(username ?? "").slice(0, 40)}`;
  if (tooManyFails(key)) throw new HttpError(429, "TOO_MANY", "잠시 후 다시 시도해 주세요");
  const r = login(username, password);
  if (r.error) {
    if (r.code !== "EXPIRED") noteFail(key);
    throw new HttpError(r.code === "EXPIRED" ? 403 : 401, r.code ?? "LOGIN_FAILED", r.error);
  }
  clearFails(key);
  setSessionCookie(res, r.token);
  res.json(toUser(r.user));
});
app.post("/api/auth/logout", (req, res) => {
  logout(readCookie(req));
  clearSessionCookie(res);
  res.status(204).end();
});
// 로그인 확인: 로그인 안 했으면 401 대신 200 { user: null } (첫 화면마다 콘솔에 401 이 찍히지 않게)
app.get("/api/auth/me", (req, res, next) => {
  if (!sessionUser(readCookie(req))) return res.json({ user: null });
  next();
});
// 이 아래 /api 는 로그인해야 함 (기간이 끝났거나 정지된 계정은 막음)
app.use("/api", (req, _res, next) => {
  const user = sessionUser(readCookie(req));
  if (!user) throw new HttpError(401, "LOGIN_REQUIRED", "로그인해 주세요");
  if (user.disabled) throw new HttpError(403, "DISABLED", "사용이 정지된 계정이에요");
  if (isExpired(user)) throw new HttpError(403, "EXPIRED", "이용 기간이 끝났어요. 관리자에게 문의해 주세요");
  req.user = user;
  next();
});
app.get("/api/auth/me", (req, res) => res.json(toUser(req.user)));
// 내 비밀번호 바꾸기
app.post("/api/auth/password", (req, res) => {
  const { current, next } = req.body ?? {};
  if (!login(req.user.username, current).user) throw bad("지금 비밀번호가 맞지 않아요", { current: "지금 비밀번호가 맞지 않아요" });
  if (!isPassword(next)) throw bad("새 비밀번호는 4~64자", { next: "새 비밀번호는 4~64자" });
  setPassword(req.user.id, next);
  const r = login(req.user.username, next); // 지금 기기는 다시 로그인된 상태로
  setSessionCookie(res, r.token);
  res.status(204).end();
});

// ---------- 관리자: 계정 만들기·기간·정지·삭제 ----------
app.use("/api/admin", (req, _res, next) => {
  if (req.user.role !== "admin") throw new HttpError(403, "FORBIDDEN", "관리자만 쓸 수 있어요");
  next();
});
const adminUser = (u) => ({
  ...toUser(u),
  profiles: registry.prepare("SELECT COUNT(*) AS n FROM profiles WHERE owner_id = ?").get(u.id).n,
});
const findManaged = (id) => {
  const u = typeof id === "string" && findUser(id);
  if (!u) throw new HttpError(404, "USER_NOT_FOUND", "없는 계정이에요");
  return u;
};
app.get("/api/admin/users", (_req, res) => res.json(registry.prepare("SELECT * FROM users ORDER BY role, created_at").all().map(adminUser)));
app.post("/api/admin/users", (req, res) => {
  const { username, password, plan } = req.body ?? {};
  const fields = {};
  if (!isUsername(username)) fields.username = "아이디는 영문·숫자·_.- 3~20자";
  else if (registry.prepare("SELECT 1 FROM users WHERE username = ?").get(username)) fields.username = "이미 있는 아이디예요";
  if (!isPassword(password)) fields.password = "비밀번호는 4~64자";
  if (!Object.hasOwn(PLANS, String(plan))) fields.plan = "기간은 1 / 7 / 30 / forever";
  if (Object.keys(fields).length) throw bad(Object.values(fields)[0], fields);
  const u = createUser({ username, password, plan: String(plan) });
  addProfile(u, username.slice(0, 10), { example: true }); // 첫 프로필 (예시 데이터)
  res.status(201).json(adminUser(u));
});
// 기간 바꾸기: { plan } = 지금부터 다시 그 기간 / { extend } = 남은 기간(끝났으면 지금)에 더하기. 정지·비밀번호 초기화도
app.patch("/api/admin/users/:id", (req, res) => {
  const u = findManaged(req.params.id);
  const { plan, extend, disabled, password } = req.body ?? {};
  if (u.role === "admin" && (plan !== undefined || extend !== undefined || disabled !== undefined)) throw bad("관리자 계정은 기간·정지를 바꿀 수 없어요");
  if (plan !== undefined) {
    if (!Object.hasOwn(PLANS, String(plan))) throw bad("기간은 1 / 7 / 30 / forever");
    registry.prepare("UPDATE users SET plan = ?, expires_at = ? WHERE id = ?").run(String(plan), expiryFor(String(plan)), u.id);
  }
  if (extend !== undefined) {
    if (!Object.hasOwn(PLANS, String(extend))) throw bad("연장은 1 / 7 / 30 / forever");
    const base = u.expires_at && new Date(u.expires_at) > new Date() ? new Date(u.expires_at) : new Date();
    const next = String(extend) === "forever" ? null : u.expires_at === null ? null : expiryFor(String(extend), base);
    registry.prepare("UPDATE users SET plan = ?, expires_at = ? WHERE id = ?").run(next === null ? "forever" : String(extend), next, u.id);
  }
  if (disabled !== undefined) {
    // 세션은 남겨 둠 → 쓰던 사람은 다음 요청에서 '다시 로그인' 대신 '사용이 정지된 계정이에요'(403 DISABLED)를 봄
    registry.prepare("UPDATE users SET disabled = ? WHERE id = ?").run(disabled ? 1 : 0, u.id);
  }
  if (password !== undefined) {
    if (!isPassword(password)) throw bad("비밀번호는 4~64자", { password: "비밀번호는 4~64자" });
    setPassword(u.id, password);
    if (u.id === req.user.id) setSessionCookie(res, login(u.username, password).token); // 내 비밀번호를 여기서 바꿔도 지금 기기는 그대로 로그인
  }
  res.json(adminUser(findUser(u.id)));
});
// 계정 삭제: 그 계정의 프로필·은행 데이터까지
app.delete("/api/admin/users/:id", (req, res) => {
  const u = findManaged(req.params.id);
  if (u.role === "admin") throw bad("관리자 계정은 지울 수 없어요");
  for (const p of registry.prepare("SELECT id FROM profiles WHERE owner_id = ?").all(u.id)) removeProfileDb(p.id);
  registry.prepare("DELETE FROM profiles WHERE owner_id = ?").run(u.id);
  registry.prepare("DELETE FROM sessions WHERE user_id = ?").run(u.id);
  registry.prepare("DELETE FROM users WHERE id = ?").run(u.id);
  res.status(204).end();
});

// ---------- 프로필 (넷플릭스처럼 접속하면 고르기) ----------
// 프로필 목록 API는 어느 프로필에도 속하지 않음. 나머지 /api 요청은 헤더 X-Profile 의 프로필 DB로 처리
const toProfile = (r) => ({ id: r.id, name: r.name, avatar: r.avatar, color: r.color, os: r.os ?? undefined, theme: r.theme ?? undefined });
// 프로필은 로그인한 계정 것만 (다른 계정의 프로필 id 를 보내도 없는 것으로)
const findProfile = (id, user) => {
  const r = isProfileId(id) && registry.prepare("SELECT * FROM profiles WHERE id = ? AND owner_id = ?").get(id, user.id);
  if (!r) throw new HttpError(404, "PROFILE_NOT_FOUND", "없는 프로필이에요");
  return r;
};
const countProfiles = (user) => registry.prepare("SELECT COUNT(*) AS n FROM profiles WHERE owner_id = ?").get(user.id).n;
function addProfile(user, name, { avatar = AVATARS[0], color = COLORS[0], example = false } = {}) {
  const id = newProfileId();
  // 새 프로필은 빈 상태(카카오뱅크 통장 0원 / 콕뱅크 자립예탁금 0원), 새 계정의 첫 프로필은 예시 데이터로
  if (example) SEEDS[APP].example(profileDb(id), name);
  else SEEDS[APP].empty(profileDb(id), name);
  registry
    .prepare("INSERT INTO profiles (id, name, avatar, color, owner_id, created_at) VALUES (?, ?, ?, ?, ?, datetime('now', 'localtime'))")
    .run(id, name, avatar, color, user.id);
  return id;
}
function checkProfileFields({ name, avatar, color, os, theme }) {
  const fields = {};
  if (name !== undefined && !(typeof name === "string" && /^.{1,10}$/u.test(name.trim()))) fields.name = "이름은 1~10자";
  if (avatar !== undefined && !AVATARS.includes(avatar)) fields.avatar = "알 수 없는 아바타";
  if (color !== undefined && !COLORS.includes(color)) fields.color = "알 수 없는 색";
  if (os !== undefined && !["android", "ios"].includes(os)) fields.os = "android 또는 ios";
  if (theme !== undefined && !["light", "dark", "system"].includes(theme)) fields.theme = "light, dark, system 중 하나";
  if (Object.keys(fields).length) throw bad(Object.values(fields)[0], fields);
}

app.get("/api/profiles", (req, res) =>
  res.json(registry.prepare("SELECT * FROM profiles WHERE owner_id = ? ORDER BY created_at, rowid").all(req.user.id).map(toProfile)),
);

// 새 프로필: 빈 상태(카카오뱅크 통장 0원)로 시작
app.post("/api/profiles", (req, res) => {
  const { name, avatar = AVATARS[0], color = COLORS[0] } = req.body ?? {};
  if (name === undefined) throw bad("이름을 입력해 주세요", { name: "이름을 입력해 주세요" });
  checkProfileFields({ name, avatar, color });
  if (countProfiles(req.user) >= MAX_PROFILES) throw bad(`프로필은 ${MAX_PROFILES}개까지 만들 수 있어요`);
  const id = addProfile(req.user, String(name).trim(), { avatar, color });
  res.status(201).json(toProfile(findProfile(id, req.user)));
});

// 이름·아바타 수정, 그리고 이 프로필의 기기/테마 설정 저장
app.patch("/api/profiles/:id", (req, res) => {
  const p = findProfile(req.params.id, req.user);
  const body = req.body ?? {};
  checkProfileFields(body);
  const next = { ...p, ...Object.fromEntries(Object.entries(body).filter(([k, v]) => v !== undefined && k in p)) };
  registry
    .prepare("UPDATE profiles SET name = ?, avatar = ?, color = ?, os = ?, theme = ? WHERE id = ?")
    .run(String(next.name).trim(), next.avatar, next.color, next.os, next.theme, p.id);
  res.json(toProfile(findProfile(p.id, req.user)));
});

// 삭제: 그 프로필의 DB 파일까지 지움 (마지막 하나는 못 지움)
app.delete("/api/profiles/:id", (req, res) => {
  const p = findProfile(req.params.id, req.user);
  if (countProfiles(req.user) <= 1) throw bad("프로필이 하나는 있어야 해요");
  registry.prepare("DELETE FROM profiles WHERE id = ?").run(p.id);
  removeProfileDb(p.id);
  res.status(204).end();
});

app.use("/api", (req, _res, next) => {
  if (req.path === "/profiles" || req.path.startsWith("/profiles/")) return next();
  const id = req.get("X-Profile");
  if (!id) throw new HttpError(400, "PROFILE_REQUIRED", "프로필을 먼저 골라 주세요");
  runWithDb(profileDb(findProfile(id, req.user).id), next);
});

// ---------- 화면용 API ----------
app.get("/api/home", (_req, res) => {
  const profile = getProfile();
  const accounts = db().prepare("SELECT * FROM accounts ORDER BY sort, rowid").all();
  const month = nowIso().slice(0, 7);
  // 이번달 쓴 돈: 🔔에서 직접 넣은 값이 있으면 그것, 없으면 이번 달 체크카드 출금 합계
  // (토스는 소비 화면과 같은 규칙 — 남에게 보낸 이체 포함, 내 계좌끼리 · 취소 · 제외 빼고: server/toss-api.mjs spendTotal)
  const spend = TOSS
    ? toss.spendTotal(month)
    : (profile.cardSpend ??
      db()
        .prepare("SELECT COALESCE(-SUM(amount), 0) AS s FROM transactions WHERE tag = '#체크카드' AND amount < 0 AND at LIKE ?")
        .get(`${month}%`).s);
  res.json({
    profile,
    accounts: accounts.map((a) => toAccount(a, profile)),
    monthlyCardSpend: spend,
    cashbackCount: profile.cashbackCount,
    // 실제 앱 2026-10-28 12:09 스크린샷 순서 (점 3개)
    banners: [
      { id: "b1", title: "mini카드로 삼성월렛 이용하고\n2천 포인트 받아가기", cta: "삼성월렛으로 이동", image: "banner-mcard" },
      { id: "b2", title: "피카PC방 전용 결제 이벤트\nmini카드로 마일리지 받기", cta: "자세히 보기", image: "banner-pcbang" },
      { id: "b3", title: "금요일이 다가온다!\n간식부터 용돈까지 혜택 받기", cta: "자세히 보기", image: "banner-friday" },
    ],
    aiPromo: { title: "AI 목표적금 출시", desc: "최고 연 5% 받고 목표 지원금까지" },
    shortcuts: [
      { id: "s1", label: "정부지원금 찾기", icon: "shortcut-subsidy" },
      { id: "s2", label: "우리학교 시간표", icon: "shortcut-timetable" },
      { id: "s3", label: "매일 용돈 받기", icon: "shortcut-allowance" },
      { id: "s4", label: "50만원 넣고 금리쿠폰 받기", icon: "shortcut-coupon" },
    ],
    nativeAd: { source: "쿠팡 앱에서 구매하기", title: "로켓배송 오늘주문내일도착", sponsor: "Appier 광고입니다" },
    // 토스 홈: 쓴 돈 · 포인트 기회 · 리워드 배너 · 신용카드 카드값 · 이체 뒤 광고 안 보기 (위 카카오 배너 등은 토스 화면이 안 씀)
    ...(TOSS && { toss: toss.homeBlock(month, spend) }),
    // 올원 홈: 정기점검 안내 시트 (보이기 · 첫 장 항목). '1일동안 안보기'는 보는 사람 브라우저(localStorage)에만
    ...(ALLONE && { ao: { notice: { on: profile.noticeOn, items: profile.noticeItems } } }),
  });
});

app.get("/api/banks", (_req, res) => res.json(BANKS.map(bankInfo)));

app.get("/api/profile", (_req, res) => res.json(getProfile()));

app.patch("/api/profile", (req, res) => {
  const { userName, cardLast4, cardSpend, cashbackCount, suspended } = req.body ?? {};
  const fields = {};
  if (userName !== undefined && !(typeof userName === "string" && /^.{1,10}$/u.test(userName.trim()))) fields.userName = "이름은 1~10자";
  if (cardLast4 !== undefined && !(typeof cardLast4 === "string" && /^\d{4}$/.test(cardLast4))) fields.cardLast4 = "숫자 4자리";
  // cardSpend: null = 자동 계산으로 되돌리기
  if (cardSpend !== undefined && cardSpend !== null && !(Number.isInteger(cardSpend) && cardSpend >= 0 && cardSpend <= MONEY_MAX))
    fields.cardSpend = "0원 이상 10억원 이하";
  if (cashbackCount !== undefined && !(Number.isInteger(cashbackCount) && cashbackCount >= 0 && cashbackCount <= 99)) fields.cashbackCount = "0~99건";
  if (suspended !== undefined && typeof suspended !== "boolean") fields.suspended = "켜기/끄기";
  const tossSave = TOSS && toss.profilePatch(req.body ?? {}, fields); // pointChances · rewardMax · rewardDismissed · adSnoozeUntil
  const aoSave = ALLONE && aoProfilePatch(req.body ?? {}, fields); // noticeOn · noticeItems (정기점검 안내)
  if (Object.keys(fields).length) throw bad("입력값을 확인해 주세요", fields);
  if (tossSave) tossSave();
  if (aoSave) aoSave();
  const p = getProfile();
  db().prepare("UPDATE profile SET user_name = ?, card_last4 = ?, card_spend = ?, cashback_count = ?, suspended = ? WHERE id = 1").run(
    userName !== undefined ? String(userName).trim() : p.userName,
    cardLast4 ?? p.cardLast4,
    cardSpend !== undefined ? cardSpend : p.cardSpend,
    cashbackCount ?? p.cashbackCount,
    (suspended ?? p.suspended) ? 1 : 0,
  );
  res.json(getProfile());
});

app.get("/api/accounts/:id", (req, res) => res.json(toAccount(findAccount(req.params.id))));

// 다른 은행 계좌 추가
// 콕뱅크 계좌 아이콘: "" = 기본(노란 농협) · "nhblue" = NH 파랑 · 은행 코드 = 그 은행 로고
const checkLogo = (v) => (v === undefined || v === "" || v === "nhblue" || (typeof v === "string" && bankByCode(v)) ? null : "알 수 없는 아이콘");

app.post("/api/accounts", (req, res) => {
  // 콕뱅크 서버는 농협 계좌만 (은행을 안 보내면 농협). 계좌 이름(저축예금 등)도 정할 수 있음
  // 은행을 안 보내면 앱 이름 = 은행 코드 (nh · hana · ibk · kbank). 토스는 앱 이름 "toss" 가 우연히 토스뱅크 은행 코드와 같아서 토스뱅크 — 맞는 결과라 그대로 둠
  // 올원은 앱 이름(allone)이 은행 코드가 아니라서 농협은행(nh)
  const { bankCode = APP === "kakao" ? undefined : APP === "allone" ? "nh" : APP, number, balance = 0, name, logo } = req.body ?? {};
  const bank = bankByCode(bankCode);
  const fields = {};
  if (!bank) fields.bankCode = "은행을 골라 주세요";
  else if (bank.code === "kakao" && !TOSS && !ALLONE) fields.bankCode = "카카오뱅크 통장은 이미 있어요"; // 토스는 여러 은행을 모아 봄 → 카카오뱅크 계좌도 추가 가능 (올원도 다른 은행 출금계좌)
  else if (APP === "nh" && bank.code !== "nh") fields.bankCode = "콕뱅크에는 농협 계좌만 추가할 수 있어요";
  else if (APP === "hana" && bank.code !== "hana") fields.bankCode = "하나원큐에는 하나은행 계좌만 추가할 수 있어요";
  else if (APP === "ibk" && bank.code !== "ibk") fields.bankCode = "i-ONE Bank에는 기업은행 계좌만 추가할 수 있어요";
  else if (APP === "kbank" && bank.code !== "kbank") fields.bankCode = "케이뱅크에는 케이뱅크 계좌만 추가할 수 있어요";
  const nameError = checkName(name);
  if (nameError) fields.name = nameError;
  const logoError = checkLogo(logo);
  if (logoError) fields.logo = logoError;
  const digits = digitsOf(number);
  const numberError = bank && checkNumber(bank, digits);
  if (numberError) fields.number = numberError;
  if (!Number.isInteger(balance) || balance < 0 || balance > MONEY_MAX) fields.balance = MONEY_MAX_MSG;
  if (Object.keys(fields).length) throw bad("입력값을 확인해 주세요", fields);

  const formatted = formatAccountNumber(bankCode, digits);
  if (db().prepare("SELECT 1 FROM accounts WHERE bank_code = ? AND number = ?").get(bankCode, formatted))
    throw conflict("이미 추가된 계좌예요", { number: "이미 추가된 계좌예요" });

  const id = `bank-${randomUUID().slice(0, 8)}`;
  const sort = db().prepare("SELECT COALESCE(MAX(sort), 0) + 1 AS s FROM accounts").get().s;
  db().prepare("INSERT INTO accounts (id, kind, bank_code, number, balance, sort, name) VALUES (?, 'external', ?, ?, ?, ?, ?)").run(
    id,
    bankCode,
    formatted,
    balance,
    sort,
    name?.trim() ||
      ({
        nh: "저축예금",
        hana: "입출금통장",
        ibk: "보통예금",
        kbank: "듀얼K 입출금통장",
        toss: bank.code === "toss" ? "토스뱅크 통장" : null,
        allone: bank.code === "nh" ? "입출금통장" : null,
      }[APP] ?? null),
  );
  if (logo) db().prepare("UPDATE accounts SET logo = ? WHERE id = ?").run(logo, id);
  if (TOSS) toss.accountCreated(id, bank.code); // 토스뱅크 계좌는 개설일 = 오늘
  res.status(201).json(toAccount(findAccount(id)));
});

// 잔액/계좌번호 수정
app.patch("/api/accounts/:id", (req, res) => {
  const row = findAccount(req.params.id);
  const { balance, number, safebox, name } = req.body ?? {};
  const nameError = checkName(name);
  if (nameError) throw bad(nameError, { name: nameError });
  const money = (v) => v === undefined || (Number.isInteger(v) && v >= 0 && v <= MONEY_MAX);
  if (!money(balance)) throw bad("입력값을 확인해 주세요", { balance: MONEY_MAX_MSG });
  if (!money(safebox)) throw bad("입력값을 확인해 주세요", { safebox: MONEY_MAX_MSG });
  if (safebox !== undefined && row.kind !== "main") throw bad("세이프박스는 카카오뱅크 통장에만 있어요");
  const tossSave = TOSS && toss.accountPatch(req.body ?? {}); // favorite · openedAt · sort · role (잘못된 값이면 여기서 400)
  const blocked = ALLONE ? req.body?.blocked : undefined; // 올원 지급정지 (🔔 패널)
  if (blocked !== undefined && typeof blocked !== "boolean") throw bad("입력값을 확인해 주세요", { blocked: "켜기/끄기" });
  let formatted = row.number;
  if (number !== undefined) {
    // 대표 통장 번호도 바꿀 수 있음 (카카오뱅크 통장은 bank_code 가 비어 있어 카카오뱅크 형식 3333-00-0000000)
    const code = row.bank_code ?? "kakao";
    const digits = digitsOf(number);
    const numberError = checkNumber(bankByCode(code), digits);
    if (numberError) throw bad(numberError, { number: numberError });
    formatted = formatAccountNumber(code, digits);
  }
  db().prepare("UPDATE accounts SET balance = ?, number = ?, safebox = ?, name = ? WHERE id = ?").run(
    balance ?? row.balance,
    formatted,
    safebox ?? row.safebox,
    name === undefined ? row.name : name.trim(),
    row.id,
  );
  if (tossSave) tossSave(row.id);
  if (req.body?.first === true) {
    // 홈 첫 화면에 보일 계좌로 지정: 표시 순서(sort)를 맨 앞으로 (콕뱅크 홈은 sort 순서의 첫 NH 계좌부터)
    db().prepare("UPDATE accounts SET sort = (SELECT COALESCE(MIN(sort), 0) - 1 FROM accounts) WHERE id = ?").run(row.id);
  }
  if (req.body?.logo !== undefined) {
    const e = checkLogo(req.body.logo);
    if (e) throw bad(e, { logo: e });
    db().prepare("UPDATE accounts SET logo = ? WHERE id = ?").run(req.body.logo || null, row.id);
  }
  if (blocked !== undefined) db().prepare("UPDATE accounts SET blocked = ? WHERE id = ?").run(blocked ? 1 : 0, row.id);
  res.json(toAccount(findAccount(row.id)));
});

// 다른 은행 계좌 삭제 (거래내역도 ON DELETE CASCADE로 같이 지워짐)
app.delete("/api/accounts/:id", (req, res) => {
  const row = findAccount(req.params.id);
  if (row.kind !== "external") throw bad(`${{ kakao: "카카오뱅크 통장", nh: "대표계좌", hana: "대표계좌", ibk: "대표계좌", kbank: "대표계좌", toss: "토스뱅크 통장", allone: "대표계좌" }[APP]}은 지울 수 없어요`);
  db().prepare("DELETE FROM accounts WHERE id = ?").run(row.id);
  res.status(204).end();
});

app.get("/api/accounts/:id/transactions", (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 200), 500);
  res.json(listTransactions(req.params.id).slice(0, limit));
});

// 거래 추가 → 잔액도 같이 바뀜 (둘 중 하나만 되면 안 되니까 transaction으로 묶음)
app.post("/api/accounts/:id/transactions", (req, res) => {
  const row = findAccount(req.params.id);
  const { merchant, amount, tag = "#이체", at } = req.body ?? {};
  const fields = {};
  if (typeof merchant !== "string" || !merchant.trim()) fields.merchant = "거래처를 입력해 주세요";
  else if (merchant.length > 20) fields.merchant = "20자 이하";
  if (!Number.isInteger(amount) || amount === 0) fields.amount = "0이 아닌 금액을 입력해 주세요";
  else if (Math.abs(amount) > TX_MAX) fields.amount = TX_MAX_MSG;
  if (!TAGS.includes(tag)) fields.tag = "알 수 없는 거래 종류";
  if (at !== undefined && !isLocalIso(at)) fields.at = "날짜 형식 오류";
  const tossSets = [];
  const tossVals = [];
  if (TOSS) toss.txEdit(req.body ?? {}, fields, tossSets, tossVals); // category · channel · cardId · cancelled · exclude
  if (Object.keys(fields).length) throw bad("입력값을 확인해 주세요", fields);
  if (row.balance + amount < 0)
    throw new HttpError(400, "INSUFFICIENT_BALANCE", `잔액이 부족해요 (현재 ${row.balance.toLocaleString("ko-KR")}원)`);
  if (row.balance + amount > MONEY_MAX) throw bad(NO_LIMIT ? "너무 큰 금액이에요" : "잔액은 10억원까지예요", { amount: NO_LIMIT ? "너무 큰 금액" : "잔액은 10억원까지" }); // PATCH 잔액과 같은 상한

  const id = transaction(() => {
    const r = db()
      .prepare("INSERT INTO transactions (account_id, at, merchant, amount, tag) VALUES (?, ?, ?, ?, ?)")
      .run(row.id, at ? String(at).slice(0, 19).padEnd(19, ":00") : nowIso(), merchant.trim(), amount, tag);
    if (tossSets.length) db().prepare(`UPDATE transactions SET ${tossSets.join(", ")} WHERE id = ?`).run(...tossVals, r.lastInsertRowid);
    db().prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(amount, row.id);
    return String(r.lastInsertRowid);
  });
  res.status(201).json(listTransactions(row.id).find((t) => t.id === id));
});

function findTx(id) {
  const t = db().prepare("SELECT * FROM transactions WHERE id = ?").get(Number(id));
  if (!t) throw notFound("거래");
  return t;
}

// GET과 PATCH(저장 뒤)가 같은 모양을 돌려주게 모아 둠
// i-ONE Bank 받은 이체의 상대 정보 { transfer: { bank, number, holder } } (내 계좌에서 온 이체가 아니면 null → 펼치면 아무것도 안 붙음)
function receivedFrom(t) {
  // 거래에 저장된 상대 정보(은행만 있어도 됨) 우선 → 없으면 연결된 보낸 계좌
  if (t.cp_bank && bankByCode(t.cp_bank))
    return { transfer: { bank: bankInfo(bankByCode(t.cp_bank)), ...(t.cp_number && { number: digitsOf(t.cp_number) }), ...(t.cp_holder && { holder: t.cp_holder }) } };
  const r = db().prepare("SELECT from_account_id FROM transfers WHERE in_tx_id = ?").get(t.id);
  const src = r && db().prepare("SELECT * FROM accounts WHERE id = ?").get(r.from_account_id);
  return src ? { transfer: { bank: bankInfo(bankByCode(src.bank_code ?? APP)), number: digitsOf(src.number), holder: getProfile().userName } } : null;
}

function sentTo(t) {
  return t.cp_bank && bankByCode(t.cp_bank)
    ? { transfer: { bank: bankInfo(bankByCode(t.cp_bank)), ...(t.cp_number && { number: digitsOf(t.cp_number) }), ...(t.cp_holder && { holder: t.cp_holder }) } }
    : null;
}

function txDetailJson(id) {
  const t = findTx(id);
  const tx = listTransactions(t.account_id).find((x) => x.id === String(t.id));
  const card = tx.tag === "#체크카드";
  const sent = db().prepare("SELECT * FROM transfers WHERE out_tx_id = ?").get(t.id);
  // kakao2: 🔔 패널은 저장할 때 보이던 거래구분을 그대로 보내므로, 기본값과 같은 이름(일반이체 · 일반입금 · 체크카드결제 …)은 직접 지정으로 보지 않음
  // (입금/출금이나 종류를 바꾸면 거래구분도 따라 바뀌게)
  const kind = SERVER_ID === "kakao2" && ["일반이체", "일반입금", ...Object.values(KIND_BY_TAG)].includes(t.kind) ? null : t.kind;
  return {
    ...tx,
    transactedAt: `${tx.at.slice(0, 10).replaceAll("-", ".")} ${tx.at.slice(11, 19)}`,
    // 🔔 패널에서 직접 지정했으면 그 값, 아니면 tag로 기본값. kakao2(새 녹화)는 이체 · 종류 없음을 보낸 돈 "일반이체" / 받은 돈 "일반입금"으로
    kind: kind || (SERVER_ID === "kakao2" && (tx.tag === "#이체" || tx.tag === "") ? (tx.amount < 0 ? "일반이체" : "일반입금") : KIND_BY_TAG[tx.tag]),
    ...(card && { cardInfo: `체크카드 (${getProfile().cardLast4})`, address: "서울 예시구 샘플로 123", phone: "02)000-0000" }),
    memo: t.memo ?? "",
    // 내가 보낸 이체면(또는 🔔 패널에서 상대 정보를 지정했으면) 받은 은행/계좌 (콕뱅크 거래 상세의 입금은행·입금계좌)
    ...(sent && { transfer: { bank: bankInfo(bankByCode(sent.bank_code)), number: sent.number, holder: sent.holder } }),
    // i-ONE Bank: 내 계좌로 받은 이체(in_tx_id)의 상세에도 보낸 쪽(은행 · 계좌번호 · 이름)을 상대 정보로 — 받는 쪽 '상대은행 · 상대계좌' 가 '-' 로 비지 않게.
    // 🔔 패널에서 지정한 상대 정보(sent)가 있으면 그게 먼저. 다른 앱 응답은 그대로
    ...(!sent && APP === "ibk" && (t.amount > 0 ? receivedFrom(t) : sentTo(t))),
    ...(sent?.memo_to && { memoTo: sent.memo_to }), // 받는 분 통장에 찍힌 글자 (케이뱅크 거래 상세 '받는 분에게 표기')
    ...(TOSS && toss.txDetailFields(t)), // 토스 상세: kindLabel (입금/출금) · counterparty (입금처 / 출금처)
    ...(ALLONE && { ao: aoTxDetail(t, sent) }), // 올원 상세: accountId · payee {id, favorite} (☆)
  };
}

app.get("/api/transactions/:id", (req, res) => res.json(txDetailJson(req.params.id)));

// 거래 전체 수정 (🔔 관리 패널: 상세거래내역 시트에 보이는 모든 값을 직접 바꿀 수 있게).
// 메모만 보내면 콕뱅크 거래 상세의 "메모 저장"과 같이 동작함(기존 동작 그대로).
app.patch("/api/transactions/:id", (req, res) => {
  const t = findTx(req.params.id);
  const body = req.body ?? {};
  const fields = {};
  const sets = [];
  const vals = [];

  if ("memo" in body) {
    const memo = String(body.memo ?? "").trim();
    const max = APP === "ibk" ? 25 : 20; // i-ONE Bank 메모는 25자
    if (memo.length > max) fields.memo = `${max}자 이하`;
    else {
      sets.push("memo = ?");
      vals.push(memo || null);
    }
  }
  if ("merchant" in body) {
    const merchant = String(body.merchant ?? "").trim();
    if (!merchant) fields.merchant = "이름을 입력해 주세요";
    else if (merchant.length > 20) fields.merchant = "20자 이하";
    else {
      sets.push("merchant = ?");
      vals.push(merchant);
    }
  }
  if ("tag" in body) {
    if (!TAGS.includes(body.tag)) fields.tag = "알 수 없는 거래 종류";
    else {
      sets.push("tag = ?");
      vals.push(body.tag);
    }
  }
  if ("kind" in body) {
    sets.push("kind = ?");
    vals.push(String(body.kind ?? "").trim().slice(0, 20) || null); // 비우면 tag로 계산한 기본값으로 되돌아감
  }
  if ("at" in body) {
    if (!isLocalIso(body.at)) fields.at = "날짜 형식 오류";
    else {
      sets.push("at = ?");
      vals.push(String(body.at).slice(0, 19).padEnd(19, ":00"));
    }
  }
  let balanceDelta = 0;
  if ("amount" in body) {
    if (!Number.isInteger(body.amount) || body.amount === 0) fields.amount = "0이 아닌 금액을 입력해 주세요";
    else if (Math.abs(body.amount) > TX_MAX) fields.amount = TX_MAX_MSG;
    else {
      balanceDelta = body.amount - t.amount;
      sets.push("amount = ?");
      vals.push(body.amount);
    }
  }
  if (TOSS) toss.txEdit(body, fields, sets, vals); // 토스: category · channel · cardId · cancelled · exclude
  const touchesCounter = "counterBank" in body || "counterNumber" in body || "counterHolder" in body;
  const counterBank = touchesCounter && body.counterBank ? bankByCode(body.counterBank) : null;
  if (touchesCounter && body.counterBank && !counterBank) fields.counterBank = "알 수 없는 은행";
  if (Object.keys(fields).length) throw bad("입력값을 확인해 주세요", fields);

  const acct = findAccount(t.account_id);
  if (acct.balance + balanceDelta < 0) throw new HttpError(400, "INSUFFICIENT_BALANCE", `잔액이 부족해요 (현재 ${acct.balance.toLocaleString("ko-KR")}원)`);
  if (acct.balance + balanceDelta > MONEY_MAX) throw bad(NO_LIMIT ? "너무 큰 금액이에요" : "잔액은 10억원까지예요", { amount: NO_LIMIT ? "너무 큰 금액" : "잔액은 10억원까지" });

  transaction(() => {
    if (sets.length) db().prepare(`UPDATE transactions SET ${sets.join(", ")} WHERE id = ?`).run(...vals, t.id);
    if (balanceDelta) db().prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(balanceDelta, t.account_id);
    // 상대 은행·계좌·예금주명: 셋 다 채우면 "다시이체" 버튼이 뜨는 이체 기록으로 올리고(진짜 송금과 같은 자리), 비우면 지움
    if (touchesCounter) {
      const number = String(body.counterNumber ?? "").replace(/\D/g, "");
      const holder = String(body.counterHolder ?? "").trim();
      db().prepare("UPDATE transactions SET cp_bank = ?, cp_number = ?, cp_holder = ? WHERE id = ?").run(counterBank?.code ?? null, number || null, holder || null, t.id);
      const existing = db().prepare("SELECT id FROM transfers WHERE out_tx_id = ?").get(t.id);
      if (counterBank && number && holder) {
        const amount = Math.abs(body.amount ?? t.amount);
        const at = sets.includes("at = ?") ? vals[sets.indexOf("at = ?")] : t.at;
        if (existing)
          db().prepare("UPDATE transfers SET bank_code = ?, number = ?, holder = ?, amount = ? WHERE id = ?").run(counterBank.code, number, holder, amount, existing.id);
        else
          db()
            .prepare("INSERT INTO transfers (from_account_id, bank_code, number, holder, amount, at, out_tx_id) VALUES (?, ?, ?, ?, ?, ?, ?)")
            .run(t.account_id, counterBank.code, number, holder, amount, at, t.id);
      } else if (existing) {
        db().prepare("DELETE FROM transfers WHERE id = ?").run(existing.id);
      }
    }
  });
  res.json(txDetailJson(t.id));
});

// 거래 삭제 → 그 거래가 없던 일이 되므로 잔액도 되돌림
app.delete("/api/transactions/:id", (req, res) => {
  const t = findTx(req.params.id);
  transaction(() => {
    // 입금 거래에 붙은 보낸 분 기록(🔔 상대 정보 · 케이뱅크 예시)은 같이 지움 — 남기면 out_tx_id 가 NULL 이 되어 SENT() 가 '보낸 이체'로 셈
    // ('최근 보낸 계좌' · 이체 기록 · 1일 한도에 섞였음). 출금 거래의 이체 기록은 예전처럼 남김
    if (t.amount > 0) db().prepare("DELETE FROM transfers WHERE out_tx_id = ?").run(t.id);
    db().prepare("DELETE FROM transactions WHERE id = ?").run(t.id);
    db().prepare("UPDATE accounts SET balance = balance - ? WHERE id = ?").run(t.amount, t.account_id);
  });
  res.status(204).end();
});

// ---------- 받는 분 (🔔 패널에서 관리) ----------
const toPayee = (p) => ({
  id: String(p.id),
  bank: bankInfo(bankByCode(p.bank_code)),
  number: p.number,
  holder: p.holder,
  favorite: !!p.favorite,
  showRecent: !!p.show_recent, // 카카오뱅크 '최근 이체'에 보임
  ...(p.receive_error && { receiveError: true }), // i-ONE Bank: 받는 은행 오류 안내를 띄울 계좌
});

function findPayee(id) {
  const p = db().prepare("SELECT * FROM payees WHERE id = ?").get(Number(id));
  if (!p) throw notFound("받는 분");
  return p;
}

// 내 계좌 중 (은행, 숫자) 가 같은 것
function myAccountByNumber(bankCode, digits) {
  return db()
    .prepare("SELECT * FROM accounts")
    .all()
    .find((a) => (a.bank_code ?? "kakao") === bankCode && digitsOf(a.number) === digits);
}

function checkPayee({ bankCode, number, holder }, current) {
  const bank = bankByCode(bankCode ?? current?.bank_code);
  const fields = {};
  if (!bank) fields.bankCode = "은행을 골라 주세요";
  const digits = digitsOf(number ?? current?.number);
  const numberError = bank && checkNumber(bank, digits);
  if (numberError) fields.number = numberError;
  const name = String(holder ?? current?.holder ?? "").trim();
  if (!name || name.length > 20) fields.holder = "이름은 1~20자";
  if (Object.keys(fields).length) throw bad(Object.values(fields)[0], fields);
  if (myAccountByNumber(bank.code, digits)) throw conflict("내 계좌예요. 받는 분으로 등록할 필요 없어요", { number: "내 계좌" });
  const dup = db().prepare("SELECT id FROM payees WHERE bank_code = ? AND number = ?").get(bank.code, digits);
  if (dup && dup.id !== current?.id) throw conflict("이미 등록된 계좌예요", { number: "이미 등록된 계좌" });
  return { bankCode: bank.code, digits, name };
}

app.get("/api/payees", (_req, res) => res.json(db().prepare("SELECT * FROM payees ORDER BY holder").all().map(toPayee)));

app.post("/api/payees", (req, res) => {
  const { bankCode, digits, name } = checkPayee(req.body ?? {});
  // showRecent: 카카오뱅크 이체 화면 '최근 이체'에 보이게 (☆ 즐겨찾기와 따로)
  const r = db()
    .prepare("INSERT INTO payees (bank_code, number, holder, show_recent) VALUES (?, ?, ?, ?)")
    .run(bankCode, digits, name, req.body?.showRecent === true ? 1 : 0);
  // 올원: 거래내역 상세 ☆ 를 등록 안 된 받는 분에게 누르면 ☆ 켠 채로 등록
  if (ALLONE && req.body?.favorite === true) db().prepare("UPDATE payees SET favorite = 1 WHERE id = ?").run(r.lastInsertRowid);
  res.status(201).json(toPayee(findPayee(r.lastInsertRowid)));
});

app.patch("/api/payees/:id", (req, res) => {
  const p = findPayee(req.params.id);
  const body = req.body ?? {};
  const { bankCode, digits, name } = checkPayee(body, p);
  const favorite = body.favorite === undefined ? p.favorite : body.favorite ? 1 : 0;
  const receiveError = body.receiveError === undefined ? p.receive_error : body.receiveError ? 1 : 0;
  const showRecent = body.showRecent === undefined ? p.show_recent : body.showRecent ? 1 : 0;
  db()
    .prepare("UPDATE payees SET bank_code = ?, number = ?, holder = ?, favorite = ?, receive_error = ?, show_recent = ? WHERE id = ?")
    .run(bankCode, digits, name, favorite, receiveError, showRecent, p.id);
  res.json(toPayee(findPayee(p.id)));
});

app.delete("/api/payees/:id", (req, res) => {
  db().prepare("DELETE FROM payees WHERE id = ?").run(findPayee(req.params.id).id);
  res.status(204).end();
});

// ---------- 이체 ----------
// 내가 '보낸' 이체 기록만 고르는 조건. 🔔 패널 거래 편집의 상대 정보(counterBank…)는 입금 거래에도 transfers 행을 붙임
// (보낸 분 — i-ONE 상세 상대은행, 케이뱅크 입금 상세 '상대 정보', 거래 상세 응답 transfer 로 나감). 그런 행(연결된 거래 amount > 0)은
// '최근 보낸 계좌' · 이체 기록 · 오늘 보낸 금액 · 중복 이체 검사에서 뺌. 출금 거래가 지워진 기록(out_tx_id NULL)은 예전처럼 남김
const SENT = (t) => `NOT EXISTS (SELECT 1 FROM transactions x WHERE x.id = ${t}.out_tx_id AND x.amount > 0)`;

// 받는 계좌 찾기: 내 계좌 → 등록된 받는 분 순서. 없으면 404 (진짜 앱의 "계좌정보를 확인해 주세요")
function findRecipient(bankCode, number) {
  const bank = bankByCode(bankCode);
  if (!bank) throw bad("은행을 골라 주세요", { bankCode: "은행을 골라 주세요" });
  const digits = digitsOf(number);
  const mine = myAccountByNumber(bank.code, digits);
  if (mine) return { bank: bankInfo(bank), number: digits, holder: getProfile().userName, accountId: mine.id };
  const p = db().prepare("SELECT * FROM payees WHERE bank_code = ? AND number = ?").get(bank.code, digits);
  if (p) return { ...toPayee(p), payeeId: String(p.id) };
  throw new HttpError(404, "ACCOUNT_NOT_FOUND", "입력하신 계좌정보를 확인해 주세요");
}

app.get("/api/transfer/lookup", (req, res) => {
  // 토스 금액 화면: 못 찾은 번호는 흔한 흐름(안내창) → soft=1 이면 404 대신 { notFound: true } (브라우저 콘솔에 오류가 안 남게)
  if (TOSS && req.query.soft) {
    try {
      return res.json(findRecipient(req.query.bank, req.query.number));
    } catch (e) {
      if (e instanceof HttpError && e.code === "ACCOUNT_NOT_FOUND") return res.json({ notFound: true });
      throw e;
    }
  }
  res.json(findRecipient(req.query.bank, req.query.number));
});

// 이체 첫 화면: 내 계좌(보내는 계좌 빼고 — 콕뱅크 '내계좌' 탭은 보내는 계좌도 잔액과 함께 보여줌) + 최근 이체한 사람
function kakaoRecent() {
  return db()
    .prepare(
      `SELECT p.id AS payee_id, p.bank_code, p.number, p.holder, p.favorite, p.receive_error,
              (SELECT MAX(t.at) FROM transfers t WHERE t.bank_code = p.bank_code AND t.number = p.number AND ${SENT("t")}) AS last_at
         FROM payees p WHERE p.show_recent = 1
        ORDER BY last_at IS NULL, last_at DESC, p.id DESC`,
    )
    .all()
    .map((r) => ({
      bank: bankInfo(bankByCode(r.bank_code)),
      number: r.number,
      holder: r.holder,
      lastAt: r.last_at ?? null,
      payeeId: String(r.payee_id),
      favorite: !!r.favorite,
      ...(r.receive_error && { receiveError: true }),
    }));
}

app.get("/api/transfer/recipients", (req, res) => {
  const profile = getProfile();
  const from = String(req.query.from ?? "");
  const mine = db()
    .prepare("SELECT * FROM accounts WHERE id != ? ORDER BY sort, rowid")
    .all(APP === "nh" ? "" : from)
    .map((a) => {
      const acc = toAccount(a, profile);
      return {
        accountId: acc.id,
        kind: acc.kind,
        label: acc.label,
        bank: acc.bank,
        number: acc.number,
        holder: profile.userName,
        balance: acc.balance,
        ...(TOSS && toss.mineFields(a)), // role (토스머니) · favorite (★)
      };
    });
  // 같은 계좌로 여러 번 보냈으면 마지막 한 번만. 받는 분이 등록돼 있으면 ☆ 상태도 같이. 입금 거래에 붙인 보낸 분 기록은 뺌 (SENT)
  // 카카오뱅크: '최근 이체' = 🔔 받는 분에서 '최근 이체에 표시'를 켠 사람만 (☆ 즐겨찾기와 따로) (최근에 보낸 순, 안 보낸 사람은 나중에 등록한 순) — 목록을 직접 정하려고
  const recent = APP === "kakao" ? kakaoRecent() : db()
    .prepare(
      `SELECT t.bank_code, t.number, t.holder, MAX(t.at) AS last_at, p.id AS payee_id, p.favorite, p.receive_error${ALLONE ? ", p.holder AS payee_holder" : ""}
         FROM transfers t LEFT JOIN payees p ON p.bank_code = t.bank_code AND p.number = t.number
        WHERE ${SENT("t")}
        GROUP BY t.bank_code, t.number${RECENT_HIDE ? AO_RECENT_VISIBLE : ""} ORDER BY last_at DESC LIMIT 20`,
    )
    .all()
    // 내 계좌로 보낸 것은 뺌. 토스는 '최근 보낸 계좌'에 내 계좌도 섞여 나옴 ('내 주거래하나 통장') — 보내는 계좌 자신만 뺌
    .filter((r) => (TOSS ? toss.keepRecent(r, from) : !myAccountByNumber(r.bank_code, r.number)))
    .map((r) => ({
      bank: bankInfo(bankByCode(r.bank_code)),
      number: r.number,
      holder: (ALLONE && r.payee_holder) || r.holder, // 올원: 받는 분으로 등록돼 있으면 그 이름 (🔔 받는 분에서 이름을 바꾸면 '최근' 에도)
      lastAt: r.last_at,
      ...(r.payee_id && { payeeId: String(r.payee_id), favorite: !!r.favorite }),
      ...(r.receive_error && { receiveError: true }),
      ...(TOSS && toss.recentFields(r)), // 내 계좌면 accountId · favorite · role
    }));
  // 자주쓰는(☆ 누른 받는 분) — 콕뱅크 "자주쓰는" 탭
  const favorites = db()
    .prepare("SELECT * FROM payees WHERE favorite = 1 ORDER BY holder")
    .all()
    .map((p) => ({ ...toPayee(p), payeeId: String(p.id) }));
  res.json({ mine, recent, favorites, ...(db().app === "nh" && { dailyRemaining: NH_DAILY_LIMIT - sentToday(from) }) });
});

// 올원 · 하나 '최근' 삭제하기: 그 계좌를 지금 시각까지 숨김 (204). 다른 앱엔 없는 API (아래 404)
if (RECENT_HIDE)
  app.delete("/api/transfer/recent", (req, res) => {
    const bank = bankByCode(req.query.bank);
    if (!bank) throw bad("은행을 골라 주세요", { bank: "은행을 골라 주세요" });
    const number = digitsOf(req.query.number);
    if (!number || number.length > 20) throw bad("계좌번호를 확인해 주세요", { number: "계좌번호를 확인해 주세요" });
    db()
      .prepare(
        "INSERT INTO recent_hidden (bank_code, number, hidden_at) VALUES (?, ?, ?) ON CONFLICT (bank_code, number) DO UPDATE SET hidden_at = excluded.hidden_at",
      )
      .run(bank.code, number, nowIso());
    res.status(204).end();
  });

// 콕뱅크 1일 송금 한도 (영상: "1일 송금 잔여한도 1,000,000원")
const NH_DAILY_LIMIT = 1_000_000;
const sentToday = (fromId) =>
  db()
    .prepare(`SELECT COALESCE(SUM(amount), 0) AS s FROM transfers t WHERE from_account_id = ? AND at LIKE ? AND ${SENT("t")}`)
    .get(fromId, `${nowIso().slice(0, 10)}%`).s;

// 이체 기록 (IBK 이체결과조회 · 이체확인증): 최근 것부터. ?from=계좌id 면 그 계좌에서 보낸 것만 (입금 거래의 보낸 분 기록은 빼고)
const toTransfer = (t) => {
  const from = db().prepare("SELECT number FROM accounts WHERE id = ?").get(t.from_account_id);
  return {
    id: String(t.id),
    at: t.at,
    fromAccountId: t.from_account_id,
    fromNumber: from?.number ?? "",
    bank: bankInfo(bankByCode(t.bank_code)),
    number: t.number,
    holder: t.holder,
    amount: t.amount,
    memoTo: t.memo_to ?? getProfile().userName,
    memoMe: t.memo_me ?? t.holder,
    outTxId: t.out_tx_id == null ? null : String(t.out_tx_id),
  };
};
app.get("/api/transfers", (req, res) => {
  const from = req.query.from ? String(req.query.from) : null;
  const rows = from
    ? db().prepare(`SELECT * FROM transfers t WHERE from_account_id = ? AND ${SENT("t")} ORDER BY at DESC, id DESC`).all(from)
    : db().prepare(`SELECT * FROM transfers t WHERE ${SENT("t")} ORDER BY at DESC, id DESC`).all();
  res.json(rows.map(toTransfer));
});
app.get("/api/transfers/:id", (req, res) => {
  const t = db().prepare("SELECT * FROM transfers WHERE id = ?").get(req.params.id);
  if (!t) throw new HttpError(404, "NOT_FOUND", "이체 기록이 없어요");
  res.json(toTransfer(t));
});

app.post("/api/transfers", (req, res) => {
  const { fromAccountId, bankCode, number, amount, memoTo, memoMe, checkDuplicate } = req.body ?? {};
  const from = findAccount(fromAccountId);
  const to = findRecipient(bankCode, number);
  const fields = {};
  if (!Number.isInteger(amount) || amount <= 0) fields.amount = "보낼 금액을 입력해 주세요";
  else if (!NO_LIMIT && amount > 10_000_000) fields.amount = "한 번에 1천만원까지";
  for (const [k, v] of Object.entries({ memoTo, memoMe }))
    if (v !== undefined && (typeof v !== "string" || v.trim().length > 20)) fields[k] = "20자 이하";
  if (Object.keys(fields).length) throw bad(Object.values(fields)[0], fields);
  if (to.accountId === from.id) throw bad("같은 계좌로는 보낼 수 없어요");
  // 카카오뱅크 계좌 지급정지 (🔔 패널, 연습용): 보내지 않고 403 → 화면은 '고객센터로 문의해주세요.' 팝업
  if (db().app === "kakao" && getProfile().suspended) throw new HttpError(403, "ACCOUNT_SUSPENDED", "고객센터로 문의해주세요.");
  // 하나은행 거래제한 (사고계좌 · 지급정지, 🔔 패널 — 같은 profile.suspended 칸): 출금 막음 → 화면은 '거래제한 안내' 팝업
  if (db().app === "hana" && getProfile().suspended) throw new HttpError(403, "ACCOUNT_SUSPENDED", "사고신고(지급정지) 등록으로 출금거래가 제한된 계좌입니다.");
  // 올원 계좌별 지급정지 (🔔 패널): 이 계좌에서는 보낼 수 없음(잔액채우기의 출금계좌로도). 입금은 막지 않음 — 화면은 '안내' 팝업
  if (ALLONE && from.blocked) throw new HttpError(403, "ACCOUNT_BLOCKED", "지급정지된 계좌라 출금할 수 없어요");
  if (from.balance < amount)
    throw new HttpError(400, "INSUFFICIENT_BALANCE", `출금 가능 금액(${from.balance.toLocaleString("ko-KR")}원)을 넘었어요`);

  const at = nowIso();
  if (db().app === "nh" && sentToday(from.id) + amount > NH_DAILY_LIMIT)
    throw new HttpError(400, "LIMIT_EXCEEDED", `1일 송금 한도(${NH_DAILY_LIMIT.toLocaleString("ko-KR")}원)를 넘었어요`);

  // 케이뱅크 '오늘 동일하게 처리한 이체 건이 존재합니다' (두 번째 녹화 29초): 오늘 같은 출금 계좌에서 같은 은행·번호·금액으로 '보낸' 이체가 있으면
  // 보내지 않고 409 → 확인창 '확인' 뒤 checkDuplicate 없이 다시 보냄. 보낸 것만 셈 (출금 거래 amount < 0 — 입금 거래에 붙인 상대 기록은 뺌).
  // 날짜·금액·계좌는 거래내역에 보이는 출금 거래 값으로 봄 (🔔 패널에서 거래 날짜를 고치면 transfers.at 은 그대로라서). 지운 거래는 셈하지 않음
  if (checkDuplicate === true) {
    const dup = db()
      .prepare(
        `SELECT 1 FROM transfers tr JOIN transactions t ON t.id = tr.out_tx_id
         WHERE t.account_id = ? AND tr.bank_code = ? AND tr.number = ? AND t.amount = ? AND substr(t.at, 1, 10) = ?`,
      )
      .get(from.id, to.bank.code, to.number, -amount, at.slice(0, 10));
    if (dup) throw new HttpError(409, "DUPLICATE_TODAY", "오늘 동일하게 처리한 이체 건이 존재합니다");
  }

  const me = getProfile().userName;
  const memoToText = memoTo?.trim() || me; // 받는 분 통장에 찍힐 이름 (기본: 내 이름)
  const memoMeText = memoMe?.trim() || to.holder; // 내 통장에 찍힐 이름 (기본: 받는 분 이름)

  // 출금 + (내 계좌면) 입금 + 이체 기록 → 하나라도 실패하면 전부 취소
  const { id, outTxId } = transaction(() => {
    const insertTx = db().prepare("INSERT INTO transactions (account_id, at, merchant, amount, tag) VALUES (?, ?, ?, ?, '#이체')");
    const addBalance = db().prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?");
    const out = insertTx.run(from.id, at, memoMeText, -amount).lastInsertRowid;
    addBalance.run(-amount, from.id);
    let inTx = null;
    if (to.accountId) {
      inTx = insertTx.run(to.accountId, at, memoToText, amount).lastInsertRowid;
      db().prepare("UPDATE transactions SET cp_bank = ?, cp_number = ?, cp_holder = ? WHERE id = ?").run(from.bank_code ?? APP, from.number, getProfile().userName, inTx);
      addBalance.run(amount, to.accountId);
    }
    const r = db()
      .prepare(
        "INSERT INTO transfers (from_account_id, bank_code, number, holder, amount, memo_to, memo_me, at, out_tx_id, in_tx_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(from.id, to.bank.code, to.number, to.holder, amount, memoTo?.trim() || null, memoMe?.trim() || null, at, out, inTx);
    return { id: r.lastInsertRowid, outTxId: String(out) };
  });
  res.status(201).json({
    id: String(id),
    outTxId, // 내 통장 출금 거래 id (콕뱅크 완료 화면 '상세보기', 거래메모 저장에 씀)
    fromAccountId: from.id,
    to,
    amount,
    at,
    balanceAfter: findAccount(from.id).balance,
  });
});

// 되돌리기: mode "empty" = 빈 상태(통장 0원), "example" = 홍길동 예시 데이터
app.post("/api/reset", (req, res) => {
  const mode = req.body?.mode ?? "example";
  if (mode === "statement") {
    // 붙여넣은 거래내역으로 통째로 교체 (올원뱅크 관리패널 '거래내역 붙여넣기')
    const seed = SEEDS[db().app].statement;
    if (!seed) throw bad("이 앱은 거래내역 붙여넣기를 지원하지 않아요");
    try {
      seed(db(), getProfile().userName, req.body?.statement);
    } catch (e) {
      throw bad(e instanceof Error ? e.message : "거래내역을 적용하지 못했어요");
    }
    return res.status(204).end();
  }
  if (mode !== "empty" && mode !== "example") throw bad("mode는 empty, example 또는 statement");
  SEEDS[db().app][mode](db(), getProfile().userName);
  res.status(204).end();
});

if (toss) toss.routes(app); // 토스 전용: /api/toss/spend · /api/toss/assets · /api/toss/cards · /api/toss/points

app.use("/api", (_req, _res, next) => next(new HttpError(404, "NOT_FOUND", "없는 API예요")));

// 에러를 항상 { code, message, fields } 모양으로
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ code: "VALIDATION", message: "JSON 형식 오류" });
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ code: err.code ?? "SERVER_ERROR", message: status >= 500 ? "서버 오류예요" : err.message, ...(err.fields && { fields: err.fields }) });
});

// ---------- 빌드된 화면 제공 (npm run build 후) ----------
const dist = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
if (existsSync(dist)) {
  // 화면은 세 앱이 같은 빌드를 쓰고, 어느 앱인지는 index.html에 끼워 넣어 알려준다 (window.__BANK_APP__)
  const html = readFileSync(resolve(dist, "index.html"), "utf8")
    .replace(/<title>.*<\/title>/, `<title>${{ kakao: "카카오뱅크", nh: "NH콕뱅크", hana: "하나원큐", ibk: "i-ONE Bank", kbank: "케이뱅크", toss: "토스", allone: "올원뱅크" }[APP]} 클론 연습</title>`)
    .replace("</head>", `<script>window.__BANK_APP__ = ${JSON.stringify(APP)};${INTRO ? " window.__BANK_INTRO__ = true;" : ""}</script></head>`);
  // 토스는 화면 주소 /assets 가 빌드 폴더 dist/assets 와 겹침 → 폴더 주소를 /assets/ 로 넘기지 않고 아래 index.html 로
  app.use(express.static(dist, { index: false, ...(TOSS && { redirect: false }) })); // "/" 도 아래에서 (index.html을 그대로 주면 앱 정보가 빠짐)
  // /account/main 같은 주소로 바로 들어와도 index.html을 줘야 화면 쪽 라우터가 처리할 수 있다
  app.get("/{*path}", (_req, res) => res.type("html").send(html));
}

const portArg = process.argv.indexOf("--port");
const PORT = Number(process.env.PORT ?? (portArg > 0 ? process.argv[portArg + 1] : { kakao: 9101, nh: 9103, hana: 9105, ibk: 9107, kbank: 9109, kbank2: 9111, ibk2: 9113, kakao2: 9115, toss: 9117, allone: 9119 }[SERVER_ID]));
app.listen(PORT, "0.0.0.0", () => console.log(`bank-clone server (${SERVER_ID}) → http://localhost:${PORT}${existsSync(dist) ? "" : " (API만, dist 없음)"}`));
