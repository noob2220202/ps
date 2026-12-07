'use strict';
// 관리 패널 '거래내역 붙여넣기': POST /api/reset {mode:'statement', statement} — 지어낸 데이터로만.
const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');
const { setStatement } = require('../statement');
const { ensureSeeded, buildStatementSeed } = require('../seed');

// 최신순. 시작 잔액 0
const PASTED = {
  account: { ownerName: '김테스트', digits: '352188021303', product: '자립예탁금' },
  balance: 4_300,
  rows: [
    { date: '2026-12-03', time: '20:29:22', kind: '출금', text: '이몽룡', out: 200, in: 0, bal: 4_300, branch: '' },
    { date: '2026-12-03', time: '09:00:00', kind: '입금', text: '', out: 0, in: 3_500, bal: 4_500, branch: '' },
    { date: '2026-12-01', time: null, kind: '입금', text: '용돈', out: 0, in: 1_000, bal: 1_000, branch: '' },
  ],
};

let srv;
before(async () => {
  setStatement({ account: { ownerName: '번들', digits: '1002111222333', product: 'WON 통장' }, balance: 10, rows: [{ date: '2026-11-01', kind: '입금', text: '번들', out: null, in: 10, bal: 10, branch: '' }] });
  srv = await startServer();
});
after(async () => {
  setStatement(null);
  await srv.close();
});
beforeEach(async () => {
  assert.equal((await srv.reset('v1-start', '2026-11-21T11:09:11')).status, 200);
});

describe('붙여넣은 명세로 바꾸기', () => {
  test('시각 있으면 살리고 없으면 규칙대로, 잔액·이름·계좌번호 반영', () => {
    const s = buildStatementSeed(PASTED);
    assert.deepEqual(s.transactions.map((t) => t.occurredAt.slice(0, 10)), ['2026-12-01', '2026-12-03', '2026-12-03']);
    assert.equal(s.transactions[1].occurredAt, '2026-12-03T09:00:00');
    assert.equal(s.transactions[2].occurredAt, '2026-12-03T20:29:22');
    assert.equal(s.transactions[1].displayName, '입금', '내용이 비면 구분으로');
    assert.equal(s.account.balance, 4_300);
  });

  test('같은 시각이 겹쳐도 거래 id 는 겹치지 않는다', () => {
    const st = { ...PASTED, rows: PASTED.rows.map((r) => ({ ...r, time: r.date === '2026-12-03' ? '09:00:00' : null })) };
    const s = buildStatementSeed(st);
    assert.equal(new Set(s.transactions.map((t) => t.id)).size, 3);
  });

  test('POST /api/reset statement → 계좌 1개 · 거래 3건 · 잔액 · 받는 분 없음', async () => {
    const r = await srv.post('/reset', { mode: 'statement', statement: PASTED });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const accounts = (await srv.get('/accounts')).body;
    assert.equal(accounts.length, 1);
    assert.equal(accounts[0].balance, 4_300);
    assert.equal(accounts[0].ownerName, '김테스트');
    assert.equal(accounts[0].number.replace(/\D/g, ''), '352188021303');
    const tx = (await srv.get('/accounts/1/transactions?period=custom&from=2000-01-01&to=2099-12-31')).body;
    assert.equal(tx.total, 3);
    assert.deepEqual((await srv.get('/recipients')).body, []);
  });

  test('붙여넣은 데이터는 ensureSeeded 가 번들 명세로 되돌리지 않는다 / 예시 데이터로 는 번들로', async () => {
    await srv.post('/reset', { mode: 'statement', statement: PASTED });
    assert.match(srv.db.prepare("SELECT value FROM meta WHERE key = 'seed_source'").get().value, /^paste:[0-9a-f]{8}$/);
    assert.equal(ensureSeeded(srv.db), false);
    assert.equal((await srv.get('/accounts/1')).body.balance, 4_300);
    await srv.post('/reset', { mode: 'example' });
    assert.equal((await srv.get('/accounts/1')).body.balance, 10, '예시 = 번들 명세');
    assert.match(srv.db.prepare("SELECT value FROM meta WHERE key = 'seed_source'").get().value, /^statement:/);
  });

  test('잘못된 명세는 400 이고 DB 는 그대로', async () => {
    const before = (await srv.get('/accounts/1')).body.balance;
    const broken = { ...PASTED, rows: PASTED.rows.map((r, i) => (i === 1 ? { ...r, bal: 9_999 } : r)) };
    assert.equal((await srv.post('/reset', { mode: 'statement', statement: broken })).status, 400);
    assert.equal((await srv.post('/reset', { mode: 'statement', statement: { ...PASTED, rows: [] } })).status, 400);
    assert.equal((await srv.post('/reset', { mode: 'statement' })).status, 400);
    assert.equal((await srv.post('/reset', { mode: 'statement', statement: { ...PASTED, rows: [{ ...PASTED.rows[0], date: '2026-13-40' }] } })).status, 400);
    assert.equal((await srv.get('/accounts/1')).body.balance, before);
  });
});
