// 🔔 관리 패널 '기본' 탭 — 거래내역 붙여넣기. LLM 에게 "거래내역 PDF + 프롬프트"를 주면 나오는 양식 글을 여기 붙여넣으면
// 계좌 · 거래내역 · 잔액을 통째로 바꾼다 (서버판 · APK 로컬판 모두 POST /api/reset {mode:'statement'}).
import { useMemo, useRef, useState } from 'react'
import { wooriApi, type PastedStatement } from './WooriApi.ts'
import { parseStatementText, STATEMENT_PROMPT, type ParsedStatement } from './statementText.ts'
import './WooriStatementPaste.css'

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`

/** 파서 결과 → 서버가 받는 명세 (최신 → 과거). 잔액이 안 이어지면 errors 에 이유를 더한다 */
function toStatement(p: ParsedStatement): { st: PastedStatement | null; errors: string[] } {
  const errors = [...p.errors]
  if (errors.length || !p.rows.length) return { st: null, errors }
  const digits = (p.header.accountNumber ?? '').replace(/\D/g, '')
  if (!p.header.name) errors.push('이름이 없어요 (이름: …)')
  if (!digits) errors.push('계좌번호가 없어요 (계좌번호: …)')
  const rows = p.rows.map((r) => ({
    date: r.date,
    time: r.time,
    kind: r.kind,
    text: r.name,
    out: r.amount < 0 ? -r.amount : 0,
    in: r.amount > 0 ? r.amount : 0,
    bal: r.balance as number,
  }))
  const missing = p.rows.find((r) => r.balance === null)
  if (missing) errors.push(`${missing.line}줄: 거래후잔액을 알 수 없어요 — 현재잔액이나 거래후잔액을 적어 주세요`)
  else {
    for (let i = 0; i < rows.length - 1; i++) {
      if (rows[i].bal - (rows[i].in - rows[i].out) !== rows[i + 1].bal) {
        errors.push(`${p.rows[i].line}줄: 잔액이 이어지지 않아요 (${p.rows[i].date} ${p.rows[i].name})`)
        break
      }
    }
    if (p.header.balance !== undefined && p.header.balance !== rows[0].bal) errors.push(`현재잔액(${won(p.header.balance)})이 가장 최근 거래 뒤 잔액(${won(rows[0].bal)})과 달라요`)
  }
  if (errors.length) return { st: null, errors }
  return { st: { account: { ownerName: p.header.name!, digits, product: p.header.product ?? '' }, balance: rows[0].bal, rows }, errors }
}

async function copyText(text: string, fallbackEl: HTMLTextAreaElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 클립보드 API 가 막힌 환경 (http · 웹뷰) → 숨은 textarea 선택 + execCommand
    const el = fallbackEl
    if (!el) return false
    el.value = text
    el.focus()
    el.select()
    el.setSelectionRange(0, text.length)
    try {
      return document.execCommand('copy')
    } catch {
      return false
    }
  }
}

type Run = (fn: () => Promise<unknown>, success: string) => Promise<boolean>

export function WooriStatementPaste({ run, notify }: { run: Run; notify: (text: string, error?: boolean) => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const copyRef = useRef<HTMLTextAreaElement>(null)

  const result = useMemo(() => {
    if (!text.trim()) return null
    const parsed = parseStatementText(text, { repair: true })
    return { parsed, ...toStatement(parsed) }
  }, [text])

  const copyPrompt = async () => notify((await copyText(STATEMENT_PROMPT, copyRef.current)) ? '프롬프트를 복사했어요' : '복사하지 못했어요', false)

  const apply = async () => {
    if (!result?.st || busy) return
    if (!confirm('지금 데이터를 모두 지우고 붙여넣은 거래내역으로 바꿀까요?')) return
    setBusy(true)
    const st = result.st
    const ok = await run(() => wooriApi.resetStatement(st), `${st.rows.length}건으로 채웠어요`)
    setBusy(false)
    if (ok) setText('')
  }

  const p = result?.parsed
  const dates = p?.rows.map((r) => r.date).sort() ?? []
  return (
    <div className="paste">
      <h3 className="tab__h">거래내역 붙여넣기</h3>
      <p className="tab__hint">LLM 에게 거래내역 PDF 와 프롬프트를 주면 나오는 글을 여기에 붙여넣으세요.</p>
      <button className="btn btn--sm btn--ghost" type="button" onClick={copyPrompt}>
        프롬프트 복사
      </button>
      <textarea ref={copyRef} className="paste__clip" tabIndex={-1} aria-hidden="true" readOnly />
      <textarea
        className="paste__input"
        aria-label="거래내역 붙여넣기"
        placeholder={'이름: …\n계좌번호: …\n2026-12-03 20:29:22 | 출금 | 내용 | -1 | 1'}
        value={text}
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
      />
      {result && p && (
        <div className="paste__preview" data-testid="paste-preview">
          <dl>
            <dt>이름</dt>
            <dd>{p.header.name ?? '-'}</dd>
            <dt>계좌번호</dt>
            <dd>{p.header.accountNumber ?? '-'}</dd>
            <dt>상품명</dt>
            <dd>{p.header.product ?? '-'}</dd>
            <dt>현재잔액</dt>
            <dd>{p.header.balance !== undefined ? won(p.header.balance) : '-'}</dd>
            <dt>거래</dt>
            <dd>{p.rows.length}건</dd>
            <dt>기간</dt>
            <dd>{dates.length ? `${dates[0]} ~ ${dates[dates.length - 1]}` : '-'}</dd>
          </dl>
          {p.warnings.length > 0 && (
            <ul className="paste__list paste__list--warn">
              {p.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
          {result.errors.length > 0 && (
            <ul className="paste__list paste__list--err">
              {result.errors.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <button className="btn btn--danger" type="button" disabled={!result?.st || busy} onClick={apply}>
        적용
      </button>
    </div>
  )
}
