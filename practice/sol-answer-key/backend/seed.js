'use strict';
// 시드 데이터 — SOL 답지용. woori-answer-key/backend/seed.js 의 구조(시드 → DB, 거래내역 붙여넣기, 리셋 모드)를 그대로 옮기되
// 내용은 SolData.ts · SolSendDirectory.ts 의 더미 값으로 바꿨다. 사람 이름·계좌번호는 더미, 은행명·은행코드는 공개 사실.
//
//   내 계좌 = 신한 110-123-456789 [금융거래한도계좌1]SOL모임통장 (예금주 이도윤), 시작 잔액 1원 (SolData.SOL_AMOUNT / SOL_SEND_BALANCE).
//   조회 디렉터리 = SolSendDirectory.SOL_SEND_DIRECTORY 의 9행 + 내 계좌. 최근입금계좌 = 1행(국민 이도윤).
//   거래내역 = 영상 '보내기 전' 상태: 입금 1건(+1원, 21:03:56 타행인터넷뱅킹) → 잔액 1원.
//     앱에서 송금(−1원)하면 SolSendState 가 백엔드에 출금 1건(21:11:24 모바일)을 기록해 영상 '보낸 후'(0원·2건)가 된다
//     → 홈 자산카드·금융>계좌 거래내역이 같은 백엔드를 읽어 함께 바뀐다 (woori 처럼 화면이 백엔드를 읽는다).
//
// 시나리오 (POST /api/dev/reset {scenario}) 는 'start' 하나.

const { BANKS, transferDisplayName } = require('./banks');
const { withTransaction } = require('./schema');
const { setOverride } = require('./clock');
const { isValidLocalIso } = require('./util');
const { getStatement } = require('./statement');

const MAIN_ACCOUNT_ID = 1;
/** 계좌 비밀번호 (더미, README). SOL_ACCOUNT_PIN 으로 바꿀 수 있다 */
const DEFAULT_ACCOUNT_PIN = '1234';
/** 한도제한 계좌 1일 이체한도 — 설계값 */
const DAILY_LIMIT = 1_000_000;

/** 내 계좌 */
const ACCOUNT = {
  id: MAIN_ACCOUNT_ID,
  bankCode: 'SHINHAN',
  digits: '110123456789', // 화면 '110-123-456789' (SolData.SOL_SRC_ACCOUNT)
  product: '[금융거래한도계좌1]SOL모임통장', // 홈 자산카드·금융>계좌 상세에 보이는 이름 (영상 그대로)
  ownerName: '이도윤', // SolData.SOL_NAME (더미)
  badge: null,
  dailyLimit: null,
};

/** 받는 분 / 조회 디렉터리 (SolSendDirectory.SOL_SEND_DIRECTORY 그대로 더미, kftc 코드 → 이 앱 은행 코드) */
const DIRECTORY = [
  { bankCode: 'KB', digits: '12345678901234', holderName: '이도윤' }, // 1 고정 시나리오 받는 계좌 (canonical)
  { bankCode: 'KB', digits: '65512345678900', holderName: '(주)한빛물산' },
  { bankCode: 'KBANK', digits: '100112345678', holderName: '이도윤' },
  { bankCode: 'SC', digits: '60312345678', holderName: '이도윤' },
  { bankCode: 'SHINHAN', digits: '56200012345678', holderName: '(주)푸른나래' },
  { bankCode: 'KAKAO', digits: '3333123456789', holderName: '이도윤' },
  { bankCode: 'SHINHAN', digits: '30091234567890', holderName: '이도윤' },
  { bankCode: 'KB', digits: '66041234567890', holderName: '임준' },
  { bankCode: 'WOORI', digits: '1002345678901', holderName: '이도윤' },
];

/** 시나리오 */
const SCENARIOS = {
  start: { order: 0, balance: 1, clock: {} },
};
const SCENARIO_ALIASES = { 'v1-start': 'start', 'v1': 'start', 'v2-start': 'start', 'v2': 'start', 'v2-end': 'start' };

function resolveScenario(name) {
  const s = SCENARIO_ALIASES[name] ?? name;
  return Object.prototype.hasOwnProperty.call(SCENARIOS, s) ? s : null;
}

// ───────────────────────── 거래내역 (오래된 순) ─────────────────────────
const DEPOSIT_DETAIL = { code: '0101', branch: '디지털금융부' };
const TRANSFER_DETAIL = { code: '모바일', branch: '디지털금융부' };
const WITHDRAW_DETAIL = { code: '모바일', branch: '디지털금융부' };

/** 거래 장부 (오래된 순, 잔액이 1원으로 이어진다) — 영상 '보내기 전' 상태 = 입금 1건.
 *  송금(출금 −1원, 21:11:24 모바일)은 앱에서 이체할 때 SolSendState 가 백엔드에 더한다 (여기 두지 않는다). */
const ROWS = [
  { t: '2026-12-08T21:03:56', name: '이도윤', a: 1, kind: 'deposit', code: '타행인터넷뱅킹' }, // SolData.SOL_NAME, 금융>계좌 거래내역의 입금 행
];

/** 'YYYY-MM-DDTHH:mm:ss' → 'tx-YYYYMMDD-HHMMSS' */
function txIdFor(occurredAt) {
  return `tx-${occurredAt.slice(0, 10).replace(/-/g, '')}-${occurredAt.slice(11, 19).replace(/:/g, '')}`;
}

/** 거래 행을 완성하고 잔액 연결을 계산한다 (시작 잔액 0 에서 누적) */
function buildRows() {
  for (let i = 0; i < ROWS.length; i++) {
    if (!isValidLocalIso(ROWS[i].t)) throw new Error(`seed: bad time ${ROWS[i].t}`);
    if (i > 0 && ROWS[i].t <= ROWS[i - 1].t) throw new Error(`seed: rows not in time order at ${ROWS[i].t}`);
  }
  let bal = 0;
  const ids = new Set();
  return ROWS.map((r, i) => {
    bal += r.a;
    if (bal < 0) throw new Error(`seed: negative balance at ${r.t}`);
    const id = txIdFor(r.t);
    if (ids.has(id)) throw new Error(`seed: duplicate id ${id}`);
    ids.add(id);
    const tmpl = r.kind === 'deposit' ? DEPOSIT_DETAIL : r.kind === 'transfer' ? TRANSFER_DETAIL : WITHDRAW_DETAIL;
    return {
      seq: i + 1,
      id,
      accountId: MAIN_ACCOUNT_ID,
      occurredAt: r.t,
      displayName: r.name,
      amount: r.a,
      balanceAfter: bal,
      kind: r.kind,
      code: r.code ?? tmpl.code, // 거래구분 = 화면의 '채널'(모바일·타행인터넷뱅킹 …), 행별로 덮어쓸 수 있다
      branch: r.branch ?? tmpl.branch,
      requester: r.kind === 'deposit' ? r.name : null,
      counterpartyName: null,
      counterpartyBank: null,
      counterpartyAccount: null,
      recipientLabel: null,
      myLabel: null,
      fee: 0,
      chequeAmount: 0,
      detailSrc: 'rule',
      source: 'design',
      note: null,
      personKey: null,
    };
  });
}

/** 시나리오별 시드 데이터 (순수 데이터, DB 미사용) */
function buildSeed(name) {
  const scenario = resolveScenario(name);
  if (!scenario) throw new Error(`unknown scenario: ${name}`);
  const transactions = buildRows();
  const balance = transactions[transactions.length - 1].balanceAfter;
  if (balance !== SCENARIOS[scenario].balance) throw new Error(`seed: ${scenario} balance ${balance} != ${SCENARIOS[scenario].balance}`);
  const account = { ...ACCOUNT, balance, pin: process.env.SOL_ACCOUNT_PIN || DEFAULT_ACCOUNT_PIN, sortOrder: 1 };

  // 최근입금계좌: 고정 시나리오 받는 계좌(국민 이도윤) 1행
  const recipients = [
    { id: 1, name: DIRECTORY[0].holderName, bankCode: DIRECTORY[0].bankCode, digits: DIRECTORY[0].digits,
      lastUsedAt: '2026-12-08T21:11:24', lastTxSeq: null, favorite: false, source: 'video' },
  ];

  const directory = [
    ...DIRECTORY.map((d) => ({ bankCode: d.bankCode, digits: d.digits, holderName: d.holderName })),
    { bankCode: ACCOUNT.bankCode, digits: ACCOUNT.digits, holderName: ACCOUNT.ownerName },
  ];

  return { scenario, clock: { ...SCENARIOS[scenario].clock }, account, transactions, recipients, directory };
}

// ───────────────────────── 거래 명세 PDF 시드 (backend/statement.js) ─────────────────────────
const STATEMENT_DAY_FROM = 8 * 3600 + 10 * 60;
const STATEMENT_DAY_TO = 21 * 3600 + 35 * 60;

function cleanStatementName(text) {
  let t = String(text ?? '').trim().replace(/\s+(그|우체)$/, '');
  if (t.endsWith('(')) t = t.slice(0, -1).trim();
  else if ((t.match(/\(/g) ?? []).length > (t.match(/\)/g) ?? []).length) t += ')';
  return t;
}

const hms = (sec) => [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60].map((n) => String(n).padStart(2, '0')).join(':');

/** 명세 내용의 짧은 지문 (FNV-1a) */
function statementFingerprint(st) {
  const text = JSON.stringify(st);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function buildStatementSeed(st) {
  const base = buildSeed('start');
  const rows = st.rows; // 최신순
  const byDate = new Map();
  rows.forEach((r, i) => {
    if (!byDate.has(r.date)) byDate.set(r.date, []);
    byDate.get(r.date).push(i);
  });
  const at = new Array(rows.length);
  rows.forEach((r, i) => {
    if (typeof r.time === 'string' && /^\d{2}:\d{2}:\d{2}$/.test(r.time)) at[i] = `${r.date}T${r.time}`;
  });
  for (const [, all] of byDate) {
    const idxs = all.filter((i) => at[i] === undefined);
    const n = idxs.length;
    if (!n) continue;
    const step = (STATEMENT_DAY_TO - STATEMENT_DAY_FROM) / n;
    idxs.forEach((rowIdx, j) => {
      const sec = Math.floor(STATEMENT_DAY_FROM + (n - 1 - j + 0.5) * step) + ((rowIdx * 37) % Math.max(1, Math.min(59, Math.floor(step / 2))));
      at[rowIdx] = `${rows[rowIdx].date}T${hms(sec)}`;
    });
  }
  for (let i = rows.length - 2; i >= 0; i--) {
    if (at[i] <= at[i + 1]) {
      const [h, m, sec] = at[i + 1].slice(11, 19).split(':').map(Number);
      const next = h * 3600 + m * 60 + sec + 1;
      if (next >= 86400) throw new Error(`statement: 같은 날 거래 시각이 하루를 넘는다 (${rows[i].date})`);
      at[i] = `${at[i + 1].slice(0, 10)}T${hms(next)}`;
      if (at[i].slice(0, 10) !== rows[i].date) throw new Error(`statement: 거래 시각이 날짜 순서와 맞지 않는다 (${rows[i].date})`);
    }
  }
  const oldestFirst = rows.map((r, i) => ({ r, t: at[i] })).reverse();
  const transactions = oldestFirst.map(({ r, t }, i) => {
    const amount = (r.in ?? 0) - (r.out ?? 0);
    const kind = amount > 0 ? 'deposit' : 'withdraw';
    const name = cleanStatementName(r.text) || String(r.kind || '').trim() || '거래';
    return {
      seq: i + 1,
      id: txIdFor(t),
      accountId: MAIN_ACCOUNT_ID,
      occurredAt: t,
      displayName: name,
      amount,
      balanceAfter: r.bal,
      kind,
      code: (r.kind || '').trim() || '지급',
      branch: (r.branch || '').trim() || (kind === 'deposit' ? DEPOSIT_DETAIL.branch : WITHDRAW_DETAIL.branch),
      requester: kind === 'deposit' ? name : null,
      counterpartyName: null,
      counterpartyBank: null,
      counterpartyAccount: null,
      recipientLabel: null,
      myLabel: null,
      fee: 0,
      chequeAmount: 0,
      detailSrc: 'rule',
      source: 'statement',
      note: null,
      personKey: null,
    };
  });
  for (let i = 1; i < transactions.length; i++) {
    if (transactions[i].balanceAfter !== transactions[i - 1].balanceAfter + transactions[i].amount) {
      throw new Error(`statement: 잔액이 이어지지 않는다 (${transactions[i].occurredAt} ${transactions[i].displayName})`);
    }
  }
  const last = transactions[transactions.length - 1];
  if (st.balance != null && st.balance !== last.balanceAfter) throw new Error(`statement: balance ${st.balance} != 마지막 거래 잔액 ${last.balanceAfter}`);
  const a = st.account;
  const account = {
    ...base.account,
    digits: a.digits,
    ownerName: a.ownerName,
    product: a.product || base.account.product,
    balance: last.balanceAfter,
    badge: null,
    dailyLimit: null,
  };
  const directory = base.directory.map((d) =>
    d.bankCode === ACCOUNT.bankCode && d.digits === ACCOUNT.digits ? { ...d, digits: a.digits, holderName: a.ownerName } : d,
  );
  return { scenario: 'statement', clock: { ...base.clock }, account, transactions, recipients: [], directory, source: `statement:${statementFingerprint(st)}` };
}

/** DB 를 시나리오 상태로 통째로 다시 채운다 (원자적). 이체 표(ticket)도 지운다. */
function resetDb(db, name = 'start', opts = {}) {
  const seed = opts.seed ?? buildSeed(name);
  withTransaction(db, () => {
    db.exec(`
      DELETE FROM tickets;
      DELETE FROM transactions;
      DELETE FROM recipients;
      DELETE FROM directory;
      DELETE FROM accounts;
      DELETE FROM banks;
    `);
    const insBank = db.prepare(`INSERT INTO banks (code, name, short, prefix, prefix_src, logo, kftc, in_grid, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const b of BANKS) insBank.run(b.code, b.name, b.short, b.prefix, b.prefixSrc, b.logo, b.kftc, b.inGrid ? 1 : 0, b.sortOrder);

    const a = seed.account;
    db.prepare(`INSERT INTO accounts (id, bank_code, account_digits, product, owner_name, badge, balance, daily_limit, pin, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(a.id, a.bankCode, a.digits, a.product, a.ownerName, a.badge, a.balance, a.dailyLimit, a.pin, a.sortOrder);

    const insTx = db.prepare(`INSERT INTO transactions
      (seq, id, account_id, occurred_at, display_name, amount, balance_after, kind, code, branch, requester,
       counterparty_name, counterparty_bank, counterparty_account, recipient_label, my_label, fee, cheque_amount, detail_src, source, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const t of seed.transactions) {
      insTx.run(t.seq, t.id, t.accountId, t.occurredAt, t.displayName, t.amount, t.balanceAfter, t.kind, t.code, t.branch, t.requester,
        t.counterpartyName, t.counterpartyBank, t.counterpartyAccount, t.recipientLabel, t.myLabel, t.fee, t.chequeAmount,
        t.detailSrc, t.source, t.note);
    }

    const insRcp = db.prepare(`INSERT INTO recipients (id, name, bank_code, account_digits, last_used_at, last_tx_seq, favorite, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const r of seed.recipients) insRcp.run(r.id, r.name, r.bankCode, r.digits, r.lastUsedAt, r.lastTxSeq, r.favorite ? 1 : 0, r.source);

    const insDir = db.prepare('INSERT OR REPLACE INTO directory (bank_code, account_digits, holder_name) VALUES (?, ?, ?)');
    for (const d of seed.directory) insDir.run(d.bankCode, d.digits, d.holderName);

    setOverride(db, opts.now ?? null);
    db.prepare("INSERT INTO meta (key, value) VALUES ('seed_source', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value").run(seed.source ?? 'design');
  });
  return seed;
}

/** 🔔 관리 패널 '거래내역 붙여넣기' — 붙여넣은 명세로 DB 를 통째로 바꾼다. 명세가 잘못이면 throw (DB 는 그대로). */
function resetFromStatement(db, st) {
  const seed = buildStatementSeed(st);
  seed.source = `paste:${statementFingerprint(st)}`;
  resetDb(db, 'start', { seed });
  return seed;
}

/**
 * 🔔 관리 패널 '이 프로필 데이터'. 지금 이름(owner_name)은 그대로 둔다.
 *   'example' 예시 데이터로 = 거래 명세가 있으면 그것, 없으면 기본 시드
 *   'empty'   빈 상태로     = 계좌·거래내역·받는 분을 모두 지우고 통장 0원 (대표 계좌만 남는다)
 */
function resetMode(db, mode) {
  const name = db.prepare('SELECT owner_name FROM accounts WHERE id = ?').get(MAIN_ACCOUNT_ID)?.owner_name;
  const st = getStatement();
  resetDb(db, 'start', st ? { seed: buildStatementSeed(st) } : {});
  withTransaction(db, () => {
    if (mode === 'empty') {
      db.exec(`
        DELETE FROM tickets;
        DELETE FROM transactions;
        DELETE FROM recipients;
      `);
      const own = db.prepare('SELECT bank_code, account_digits FROM accounts WHERE id = ?').get(MAIN_ACCOUNT_ID);
      db.prepare('DELETE FROM directory WHERE NOT (bank_code = ? AND account_digits = ?)').run(own.bank_code, own.account_digits);
      db.prepare('UPDATE accounts SET balance = 0 WHERE id = ?').run(MAIN_ACCOUNT_ID);
    }
    if (name) {
      db.prepare('UPDATE accounts SET owner_name = ?').run(name);
      const own = db.prepare('SELECT bank_code, account_digits FROM accounts WHERE id = ?').get(MAIN_ACCOUNT_ID);
      db.prepare('UPDATE directory SET holder_name = ? WHERE bank_code = ? AND account_digits = ?').run(name, own.bank_code, own.account_digits);
    }
  });
}

/** DB 가 비어 있으면 채운다. 명세가 있고 출처가 다르면 지금 명세로 한 번 바꿔 채운다. */
function ensureSeeded(db) {
  const st = getStatement();
  const n = db.prepare('SELECT COUNT(*) AS n FROM accounts').get().n;
  if (n > 0) {
    const src = db.prepare("SELECT value FROM meta WHERE key = 'seed_source'").get();
    if (st && (!src || (String(src.value).startsWith('statement') && src.value !== `statement:${statementFingerprint(st)}`))) {
      resetDb(db, 'start', { seed: buildStatementSeed(st) });
      return true;
    }
    return false;
  }
  if (st) resetDb(db, 'start', { seed: buildStatementSeed(st) });
  else resetDb(db, resolveScenario(process.env.SOL_SCENARIO || 'start') ?? 'start');
  return true;
}

module.exports = {
  buildSeed,
  buildStatementSeed,
  resetDb,
  resetMode,
  resetFromStatement,
  ensureSeeded,
  resolveScenario,
  txIdFor,
  SCENARIOS,
  SCENARIO_ALIASES,
  ACCOUNT,
  MAIN_ACCOUNT_ID,
  DEFAULT_ACCOUNT_PIN,
  DAILY_LIMIT,
  DEPOSIT_DETAIL,
  TRANSFER_DETAIL,
  WITHDRAW_DETAIL,
};

// `node seed.js [start]` — 파일 DB(SOL_DB_PATH 또는 backend/sol.db)를 시나리오 상태로 리셋
if (require.main === module) {
  const { openDb } = require('./db');
  const name = process.argv[2] || 'start';
  if (!resolveScenario(name)) {
    console.error(`unknown scenario: ${name} (start)`);
    process.exit(2);
  }
  const db = openDb();
  const seed = resetDb(db, name);
  console.log(`reset '${seed.scenario}': ${seed.transactions.length} transactions, balance ${seed.account.balance}`);
  db.close();
}
