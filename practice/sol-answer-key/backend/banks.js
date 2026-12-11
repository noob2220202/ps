'use strict';
// 금융회사 목록 (금융결제원 표준 은행코드). woori-answer-key/backend/banks.js 구조를 옮겨 SOL 용으로 고쳤다.
//   이 앱 은행 = 신한은행(SHINHAN). 받는 목록·조회 디렉터리에 쓰는 은행은 SolSendDirectory.ts 의 6곳을 포함한다.
//
// 필드
//   name   그리드 이름 ('신한은행', '국민은행')
//   short  짧은 이름 — 추천 칩·받는 계좌 줄 (SolSendDirectory.SOL_SEND_BANKS 와 같은 글자)
//   prefix 이 앱에서 이체한 출금 행의 거래내역 표시 이름 앞말 (설계값 = 짧은 이름)
//   logo   프론트 에셋 이름 — SOL 은 색 아바타(SolSendWho BANK_AVATAR)를 쓰므로 NULL
//   inGrid 금융회사 선택 그리드에 보이는지

const BANKS = [
  // code, name, short, prefix, prefixSrc, logo, kftc, inGrid
  ['SHINHAN', '신한은행', '신한', '신한', 'design', null, '088', true],
  ['KB', '국민은행', '국민', '국민', 'design', null, '004', true],
  ['WOORI', '우리은행', '우리', '우리', 'design', null, '020', true],
  ['HANA', '하나은행', '하나', '하나', 'design', null, '081', true],
  ['NH', '농협은행', '농협', '농협', 'design', null, '011', true],
  ['IBK', '기업은행', '기업', '기업', 'design', null, '003', true],
  ['KAKAO', '카카오뱅크', '카카오뱅크', '카카', 'design', null, '090', true],
  ['TOSS', '토스뱅크', '토스뱅크', '토스', 'design', null, '092', true],
  ['KBANK', '케이뱅크', '케이뱅크', '케이', 'design', null, '089', true],
  ['SC', 'SC제일은행', 'SC', 'SC', 'design', null, '023', true],
].map(([code, name, short, prefix, prefixSrc, logo, kftc, inGrid], i) => ({
  code,
  name,
  short,
  prefix,
  prefixSrc,
  logo,
  kftc,
  inGrid,
  sortOrder: i + 1,
}));

const BY_CODE = new Map(BANKS.map((b) => [b.code, b]));

/** 같은 계좌번호 체계를 함께 찾는 묶음 (SOL 은 없음) */
const LOOKUP_GROUPS = {};

function getBank(code) {
  return BY_CODE.get(code);
}

function lookupCodes(code) {
  return LOOKUP_GROUPS[code] ?? [code];
}

/** 추천 은행 칩 재생표 — SOL 영상에서 계좌번호 입력 추천 칩을 쓰지 않아 비워 둔다 (/api/banks/suggest 는 빈 배열) */
const SUGGEST_SEQUENCES = {
  v2: [],
};

/** 이 앱에서 한 이체의 거래내역 표시 이름. 내 통장표기를 바꾸면 그 글자 그대로, 아니면 앞말 + 이름 */
function transferDisplayName(bankCode, holderName, myLabel) {
  if (myLabel !== holderName) return myLabel;
  const prefix = getBank(bankCode)?.prefix ?? '';
  return `${prefix}${holderName}`;
}

/** @returns {{code,name,logo}[]} 칩 목록 (name = 짧은 이름). SOL 은 늘 빈 배열 */
function suggestBanks(seq, digits) {
  const table = SUGGEST_SEQUENCES[seq];
  if (!table || table.length === 0) return [];
  const codes = table[Math.min(digits, table.length - 1)] ?? [];
  return codes.map((code) => {
    const b = getBank(code);
    return { code, name: b.short, logo: b.logo };
  });
}

module.exports = { BANKS, getBank, lookupCodes, suggestBanks, transferDisplayName, SUGGEST_SEQUENCES };
