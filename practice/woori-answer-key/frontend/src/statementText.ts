// 거래내역 "양식 글" 파서 — LLM 이 은행 거래내역 PDF 를 이 양식으로 옮겨 주면, 관리패널에 붙여넣어 기본 데이터로 쓴다.
// 이 파일은 의존성이 없는 순수 함수라 NH올원뱅크(bank-app-clone/src/apk/)와 우리WON뱅킹(woori-answer-key/frontend/src/)이 똑같은 사본을 쓴다.
// 고치면 두 곳 모두 같이 고칠 것 (diff 로 같은지 확인).
//
// ───────── 양식 (v1) ─────────
//   이름: 이준영                      ← 예금주
//   계좌번호: 352-1880-2131-03
//   상품명: 자립예탁금                ← 없어도 됨
//   현재잔액: 2                       ← 없어도 됨 (없으면 가장 최근 거래의 거래후잔액)
//   일시 | 구분 | 내용 | 금액 | 거래후잔액    ← 머리줄 (있으나 없으나 같음)
//   2026-12-03 20:29:22 | 출금 | 이준영 | -1 | 1      ← 한 거래 한 줄, 최신이 맨 위
// 금액은 입금 +, 출금 −. 시각(시:분:초)은 없어도 되고, 거래후잔액 칸도 없어도 된다(있으면 맞는지 검사).
// 마크다운 표(| 로 둘러싼 줄)나 ``` 코드블록으로 와도 읽는다. 오래된 거래가 위로 오는 순서여도 알아서 뒤집는다.
// 줄바꿈이 빠진 글(폰에서 복사하면 전체가 한 줄로 붙기도 한다)도 읽는다 — splitRunOn 이 거래 날짜·머리 항목 앞에서 줄을 나눈다.

export type StatementRow = {
  /** 'YYYY-MM-DDTHH:mm:ss' (시각이 없으면 'YYYY-MM-DD') */
  at: string;
  date: string;
  /** 'HH:mm:ss' 또는 시각 없음 */
  time: string | null;
  kind: string;
  name: string;
  /** 입금 +, 출금 − */
  amount: number;
  /** 거래 직후 잔액 (양식에 없으면 위쪽 거래들에서 계산해 채움) */
  balance: number | null;
  /** 붙여넣은 글의 몇 번째 줄인지 (1부터) */
  line: number;
};

export type ParsedStatement = {
  header: { name?: string; accountNumber?: string; product?: string; balance?: number };
  /** 최신 → 과거 */
  rows: StatementRow[];
  /** 적용은 되지만 확인해야 할 것 (잔액이 안 이어지는 줄 등) */
  warnings: string[];
  /** 있으면 적용 불가 */
  errors: string[];
  /** 잔액 이어짐 기준으로 금액을 고친 줄 */
  repaired: { line: number; before: number; after: number }[];
};

const pad = (n: number) => String(n).padStart(2, "0");

/** "-12,900원" "△500" "(1,000)" "+3,000" "−4" → 숫자 (아니면 null) */
export function parseMoney(s: string): number | null {
  let t = s.trim().replace(/[,\s원₩\\]/g, "");
  if (!t) return null;
  let neg = false;
  if (/^\(.*\)$/.test(t)) {
    neg = true;
    t = t.slice(1, -1);
  }
  t = t.replace(/[−–—‒]/g, "-").replace(/△/g, "-");
  if (t.startsWith("-")) {
    neg = !neg;
    t = t.slice(1);
  } else if (t.startsWith("+")) t = t.slice(1);
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  if (!Number.isSafeInteger(n)) return null;
  return neg ? -n : n;
}

const DATE_RE = /^(\d{2}|\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/;

function parseWhen(s: string): { date: string; time: string | null } | null {
  const m = DATE_RE.exec(s.trim().replace(/\s+/g, " "));
  if (!m) return null;
  const y = m[1].length === 2 ? 2000 + Number(m[1]) : Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const date = `${y}-${pad(mo)}-${pad(d)}`;
  if (m[4] === undefined) return { date, time: null };
  const h = Number(m[4]);
  const mi = Number(m[5]);
  const sec = m[6] === undefined ? 0 : Number(m[6]);
  if (h > 23 || mi > 59 || sec > 59) return null;
  return { date, time: `${pad(h)}:${pad(mi)}:${pad(sec)}` };
}

const HEADER_KEYS: Record<string, "name" | "accountNumber" | "product" | "balance"> = {
  이름: "name",
  예금주: "name",
  성명: "name",
  계좌번호: "accountNumber",
  계좌: "accountNumber",
  상품명: "product",
  상품: "product",
  계좌명: "product",
  현재잔액: "balance",
  잔액: "balance",
};

/** 줄바꿈이 빠져 붙은 글을 줄로 나눈다: "… | 34338500 2026-09-15 | 지급 | …" 처럼 칸 글자 뒤에 공백을 두고 날짜가 오면
 *  거기서 새 줄 (칸 첫머리 "| 2026-…" 는 내용 칸이라 그대로). 머리 항목("계좌번호:" 등) · 머리줄("일시 |") · "총 N건" 앞도 나눈다.
 *  이미 줄이 나뉜 글은 바뀌지 않는다 (빈 줄이 더 생길 뿐 — 빈 줄은 건너뛴다). */
export function splitRunOn(text: string): string {
  return text
    .replace(/([^|\s])[ \t]+(?=\d{4}[-./]\d{1,2}[-./]\d{1,2}(?:[ T\t|]|$))/g, "$1\n")
    .replace(/(\S)[ \t]+(?=(?:이름|예금주|성명|계좌번호|상품명|계좌명|현재잔액)\s*[:：])/g, "$1\n")
    .replace(/([^|\s])[ \t]+(?=일시\s*\|)/g, "$1\n")
    .replace(/(\S)[ \t]+(?=총\s*[\d,]+\s*건\s*$)/gm, "$1\n");
}

export function parseStatementText(text: string, opts: { repair?: boolean } = {}): ParsedStatement {
  const out: ParsedStatement = { header: {}, rows: [], warnings: [], errors: [], repaired: [] };
  const lines = splitRunOn(text.replace(/\r/g, "")).split("\n");
  type Raw = Omit<StatementRow, "balance"> & { balance: number | null };
  const raw: Raw[] = [];

  lines.forEach((orig, idx) => {
    const lineNo = idx + 1;
    let ln = orig.trim();
    if (!ln || ln.startsWith("```") || ln.startsWith("#")) return;
    if (/^[|\s:\-–—]+$/.test(ln)) return; // 마크다운 표 구분줄 |---|---|
    // 머리 정보  "이름: 홍길동" / "이름：홍길동" / "- 이름: 홍길동"
    const kv = /^[-*•\s]*\**([가-힣]+)\**\s*[:：]\s*(.*)$/.exec(ln);
    if (kv && kv[1] in HEADER_KEYS && !DATE_RE.test(ln.split("|")[0].trim())) {
      const key = HEADER_KEYS[kv[1]];
      const val = kv[2].trim().replace(/^\*+|\*+$/g, "").trim();
      if (!val) return;
      if (key === "balance") {
        const n = parseMoney(val);
        if (n === null) out.warnings.push(`${lineNo}줄: 현재잔액 "${val}" 을 숫자로 읽지 못해 건너뜀`);
        else if (out.header.balance === undefined) out.header.balance = n;
      } else if (out.header[key] === undefined) out.header[key] = val;
      return;
    }
    if (!ln.includes("|")) return;
    ln = ln.replace(/^\|/, "").replace(/\|$/, "");
    const f = ln.split("|").map((x) => x.trim());
    const when = parseWhen(f[0] ?? "");
    if (!when) {
      // 머리줄(일시 | 구분 | …)은 건너뛰지만, 숫자로 시작하는데 날짜로 못 읽는 줄은 거래가 말없이 사라지지 않게 오류로 알린다
      if (/^\d/.test(f[0] ?? "")) out.errors.push(`${lineNo}줄: 일시 "${f[0]}" 를 읽지 못했어요 (예: 2026-12-03 20:29:22) → ${orig.trim()}`);
      return;
    }
    if (f.length < 4) {
      out.errors.push(`${lineNo}줄: 칸이 모자라요 (일시 | 구분 | 내용 | 금액 | 거래후잔액) → ${orig.trim()}`);
      return;
    }
    const n = f.length;
    let amountStr: string;
    let balStr: string | null;
    let nameParts: string[];
    if (n >= 5) {
      balStr = f[n - 1];
      amountStr = f[n - 2];
      nameParts = f.slice(2, n - 2);
    } else {
      balStr = null;
      amountStr = f[3];
      nameParts = [f[2]];
    }
    let amount = parseMoney(amountStr);
    if (amount === null) {
      out.errors.push(`${lineNo}줄: 금액 "${amountStr}" 을 숫자로 읽지 못했어요 → ${orig.trim()}`);
      return;
    }
    const kind = f[1];
    // 부호가 없으면 구분(입금/출금)으로 정함
    if (!/^[\s]*[+\-−–△(]/.test(amountStr) && amount !== 0) {
      if (/출금|지급|송금|결제|카드/.test(kind)) amount = -Math.abs(amount);
      else if (/입금|입고/.test(kind)) amount = Math.abs(amount);
      else out.warnings.push(`${lineNo}줄: 금액에 +/− 부호가 없고 구분 "${kind}" 으로도 알 수 없어 입금으로 봤어요`);
    }
    let balance: number | null = null;
    if (balStr !== null && balStr.trim() !== "") {
      balance = parseMoney(balStr);
      if (balance === null) out.warnings.push(`${lineNo}줄: 거래후잔액 "${balStr}" 을 숫자로 읽지 못해 비워 둠`);
    }
    raw.push({
      at: when.time ? `${when.date}T${when.time}` : when.date,
      date: when.date,
      time: when.time,
      kind,
      name: nameParts.join("|").trim(),
      amount,
      balance,
      line: lineNo,
    });
  });

  if (raw.length === 0) {
    out.errors.push("거래 줄을 하나도 못 찾았어요. 양식: 일시 | 구분 | 내용 | 금액 | 거래후잔액");
    return out;
  }

  // 순서: 최신이 위. 오래된 게 위로 온 글이면 뒤집는다 (날짜가 같으면 그대로 두고 첫·끝 날짜로만 판단)
  const first = raw[0].at;
  const last = raw[raw.length - 1].at;
  if (first < last) raw.reverse();

  // 거래후잔액 채우기 + 검사 (최신 → 과거: 한 줄 아래의 잔액 = 이 줄 잔액 − 이 줄 금액)
  const anyBal = raw.some((r) => r.balance !== null);
  if (anyBal || out.header.balance !== undefined) {
    // 맨 위 줄 잔액이 없으면 현재잔액에서
    if (raw[0].balance === null && out.header.balance !== undefined) raw[0].balance = out.header.balance;
    // 비어 있는 칸은 위 줄에서 계산
    for (let i = 1; i < raw.length; i++) {
      if (raw[i].balance === null && raw[i - 1].balance !== null) raw[i].balance = raw[i - 1].balance! - raw[i - 1].amount;
    }
    if (raw[0].balance !== null && out.header.balance !== undefined && raw[0].balance !== out.header.balance) {
      out.warnings.push(`현재잔액 ${out.header.balance.toLocaleString("ko-KR")}원 ≠ 가장 최근 거래의 거래후잔액 ${raw[0].balance.toLocaleString("ko-KR")}원 (${raw[0].line}줄) — 거래후잔액 기준으로 적용`);
    }
    // 이어짐 검사 (+ 고치기)
    for (let i = 0; i < raw.length - 1; i++) {
      const cur = raw[i];
      const next = raw[i + 1];
      if (cur.balance === null || next.balance === null) continue;
      if (cur.balance - cur.amount === next.balance) continue;
      const fixed = cur.balance - next.balance;
      if (opts.repair) {
        out.repaired.push({ line: cur.line, before: cur.amount, after: fixed });
        out.warnings.push(`${cur.line}줄: 잔액이 안 이어져서 금액 ${cur.amount.toLocaleString("ko-KR")} → ${fixed.toLocaleString("ko-KR")} 로 고침 (${cur.date} ${cur.name})`);
        cur.amount = fixed;
      } else {
        out.warnings.push(`${cur.line}줄: 잔액이 안 이어져요 (${cur.date} ${cur.name} ${cur.amount.toLocaleString("ko-KR")}원, 아래 줄과 ${(fixed - cur.amount).toLocaleString("ko-KR")}원 차이)`);
      }
    }
  } else {
    out.warnings.push("잔액 정보가 없어요 — 잔액을 0원에서 거꾸로 계산하지 않고, 적용 전에 현재잔액을 꼭 적어 주세요");
  }

  out.rows = raw.map((r) => ({ ...r }));
  if (out.header.balance === undefined && out.rows[0].balance !== null) out.header.balance = out.rows[0].balance;
  return out;
}

/** 시각이 없는 줄에 같은 날 안에서 차례로 시각을 준다 (오래된 거래가 이른 시각). 거래 순서는 그대로 */
export function fillTimes(rows: StatementRow[]): StatementRow[] {
  const byDate = new Map<string, number[]>();
  rows.forEach((r, i) => {
    if (r.time === null) byDate.set(r.date, [...(byDate.get(r.date) ?? []), i]);
  });
  const res = rows.map((r) => ({ ...r }));
  for (const [, idxs] of byDate) {
    // idxs 는 최신 → 과거. 맨 과거가 09:00:00, 한 건 지날 때마다 +1분 (같은 날 400건이어도 하루 안)
    const n = idxs.length;
    idxs.forEach((rowIdx, k) => {
      const minutes = 9 * 60 + (n - 1 - k);
      const t = `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}:00`;
      res[rowIdx].time = t;
      res[rowIdx].at = `${res[rowIdx].date}T${t}`;
    });
  }
  return res;
}

/** LLM 에게 PDF 와 함께 주는 지시문 (관리패널의 "프롬프트 복사"가 이걸 복사) */
export const STATEMENT_PROMPT = `첨부한 은행 거래내역(PDF 또는 엑셀)을 아래 양식의 글로만 바꿔 줘. 설명·인사·마크다운 표·코드블록 없이 양식 글만 출력해.

[양식]
이름: (예금주 이름)
계좌번호: (계좌번호 그대로)
상품명: (상품 이름. 모르면 줄 자체를 빼기)
현재잔액: (가장 최근 거래 직후 잔액, 숫자만)
일시 | 구분 | 내용 | 금액 | 거래후잔액
2026-12-03 20:29:22 | 출금 | 이준영 | -1 | 1
2026-12-03 09:10:00 | 입금 | 급여 | 3000000 | 3000001

[규칙]
1. 거래 한 건이 한 줄. 최근 거래가 맨 위, 과거가 아래.
2. 일시는 YYYY-MM-DD HH:mm:ss. 시각이 문서에 없으면 날짜(YYYY-MM-DD)만 적기 (시각을 지어내지 말 것).
3. 구분은 문서에 적힌 거래구분 그대로 (입금, 출금, 체크카드, 자동이체, 전자금융 등).
4. 내용은 적요/거래내용/상대방 이름. 비어 있으면 구분을 그대로 적기. 칸 구분자 | 가 내용에 있으면 빼기.
5. 금액: 입금은 +, 출금은 − 를 붙인 숫자만 (쉼표·원 빼기). 입금액·출금액이 따로 칸이면 하나로 합쳐서 부호로 구분.
6. 거래후잔액: 그 거래 직후 잔액, 숫자만. 문서에 없으면 칸을 비워 두기.
7. 숫자를 바꾸거나 지어내지 말고 보이는 그대로 옮기기. 빠지거나 읽기 헷갈리는 줄이 있으면 그 줄은 보이는 대로 적고, 답변 맨 끝에 "확인 필요: 줄번호" 한 줄만 따로 적기.
8. 페이지가 여러 장이어도 한 덩어리로 이어서 출력. 거래 건수를 마지막 줄에 "총 N건" 으로 적어 줘.`;
