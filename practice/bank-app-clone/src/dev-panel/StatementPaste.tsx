import { useMemo, useRef, useState } from "react";
import { api } from "../api/endpoints";
import { fillTimes, parseStatementText, STATEMENT_PROMPT } from "../apk/statementText";
import "./StatementPaste.css";

// 올원뱅크 관리패널(기본 탭): LLM 이 은행 거래내역 PDF 를 '양식 글'(src/apk/statementText.ts)로 바꿔 주면
// 여기에 붙여넣어 미리보기 → [적용] 으로 계좌·거래내역·잔액을 통째로 교체한다. (서버 · APK 둘 다 POST /api/reset {mode:"statement"})

type Run = (fn: () => Promise<unknown>, success: string) => Promise<boolean>;
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

// 클립보드 API 가 막힌 환경(http · WebView 권한)에서는 textarea 를 잡아 execCommand 로 복사
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* 아래 fallback */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

export function StatementPaste({ run, notify }: { run: Run; notify: (text: string, error?: boolean) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  const parsed = useMemo(() => {
    if (!text.trim()) return null;
    const p = parseStatementText(text, { repair: true });
    const rows = fillTimes(p.rows);
    const errors = [...p.errors];
    // 경고문대로 가장 최근 거래의 거래후잔액을 기준으로 적용 (현재잔액과 다를 때)
    const top = rows[0]?.balance;
    const header = top !== null && top !== undefined ? { ...p.header, balance: top } : p.header;
    if (!errors.length && p.header.balance === undefined) errors.push("현재잔액을 알 수 없어요 — '현재잔액:' 줄이나 거래후잔액 칸이 필요해요");
    return { ...p, header, rows, errors };
  }, [text]);

  const copyPrompt = async () => {
    if (await copyText(STATEMENT_PROMPT)) notify("프롬프트를 복사했어요");
    else notify("복사하지 못했어요 — 길게 눌러 직접 복사해 주세요", true);
  };

  const apply = async () => {
    if (!parsed || parsed.errors.length || busy) return;
    if (!confirm("지금 데이터를 모두 지우고 붙여넣은 거래내역으로 바꿀까요?")) return;
    const { header, rows } = parsed;
    setBusy(true);
    const ok = await run(
      () =>
        api.resetStatement({
          name: header.name,
          accountNumber: header.accountNumber,
          product: header.product,
          balance: header.balance,
          rows: rows.map((r) => ({ at: r.at, name: r.name, amount: r.amount, type: r.kind })),
        }),
      `${rows.length}건으로 채웠어요`,
    );
    setBusy(false);
    if (ok) setText("");
  };

  const dates = parsed?.rows.map((r) => r.date) ?? [];
  const period = dates.length ? `${[...dates].sort()[0]} ~ ${[...dates].sort()[dates.length - 1]}` : "";
  const canApply = !!parsed && parsed.rows.length > 0 && parsed.errors.length === 0 && !busy;

  return (
    <div className="sp">
      <h3 className="tab__h">거래내역 붙여넣기</h3>
      <p className="tab__hint">
        거래내역 PDF 와 [프롬프트 복사]한 글을 AI 에게 함께 주고, 나온 글을 아래에 붙여넣으세요. 계좌 · 거래내역 · 잔액이 그대로 채워져요.
      </p>
      <button type="button" className="btn btn--sm sp__copy" onClick={copyPrompt}>
        프롬프트 복사
      </button>
      <textarea
        ref={area}
        className="sp__area"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"이름: 홍길동\n계좌번호: 123-4567-8901-23\n현재잔액: 10000\n일시 | 구분 | 내용 | 금액 | 거래후잔액\n2026-12-03 20:29:22 | 출금 | 홍길동 | -1000 | 10000"}
        spellCheck={false}
        aria-label="거래내역 붙여넣기"
      />
      {parsed && (
        <div className="sp__preview" aria-label="미리보기">
          <dl className="sp__info">
            <dt>이름</dt>
            <dd>{parsed.header.name ?? "-"}</dd>
            <dt>계좌번호</dt>
            <dd>{parsed.header.accountNumber ?? "-"}</dd>
            <dt>상품명</dt>
            <dd>{parsed.header.product ?? "-"}</dd>
            <dt>현재잔액</dt>
            <dd>{parsed.header.balance !== undefined ? won(parsed.header.balance) : "-"}</dd>
            <dt>거래</dt>
            <dd>{parsed.rows.length}건</dd>
            <dt>기간</dt>
            <dd>{period || "-"}</dd>
          </dl>
          {parsed.errors.length > 0 && (
            <ul className="sp__list sp__list--error">
              {parsed.errors.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
          {parsed.warnings.length > 0 && (
            <ul className="sp__list sp__list--warn">
              {parsed.warnings.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          )}
          {parsed.errors.length === 0 && parsed.warnings.length === 0 && <p className="sp__ok">문제 없이 읽었어요</p>}
        </div>
      )}
      <button type="button" className="btn sp__apply" disabled={!canApply} onClick={apply}>
        {busy ? "적용 중…" : "적용"}
      </button>
    </div>
  );
}
