// SolLogin — 앱을 켤 때 뜨는 '신한인증서 비밀번호' 로그인 화면 (APK 에서만, 웹은 ?login 을 붙이면 미리 볼 수 있다).
//   모양: 사용자가 준 실제 앱 캡처(720x1600 = 논리 360x800 의 2배) 실측 — 흰 바탕, 왼쪽 위 '<',
//     제목 두 줄(20px 굵게, 가운데), 비밀번호 동그라미 6개(지름 18, 간격 26.3, 지금 칸은 파란 테두리),
//     키패드 바로 밑부터 화면 맨 아래까지 파란 띠 '로그인 방법 다시 선택 ⌄' (흰 글씨, 내비 바도 파랗게 칠해진다).
//   키패드(사용자 설명): 흰 바탕에 칸마다 숫자만 — 숫자 10개는 앱을 켤 때마다 자리를 섞는다, 맨 아래 줄 양 끝은 고정 — 재배열(↻ 시계방향 화살표, 누르면 숫자 자리를 다시 섞는다) · 숫자 · 지우기(← 화살표), 둘은 파란색, 그 아래 파란 띠.
//     지우기 = 한 자리 지우기. 숫자를 누르면 칸이 잠깐 어두워진다.
//   아무 숫자 6자리면 통과(연습용 — 실제 비밀번호를 받거나 저장하지 않는다).
//   '<' 는 APK 에서 앱 종료, '로그인 방법 다시 선택' 은 눌러도 아무 일 없음.
import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import './SolLogin.css'

const PIN_LEN = 6

/** 숫자 0–9 를 섞어 3열 4줄로: 숫자 9개 → 마지막 줄 [재배열(↻), 남은 숫자, 지우기]. 앱을 켤 때(이 화면이 뜰 때)마다 새로 섞는다 */
function shuffledGrid(): string[] {
  const d = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return [...d.slice(0, 9), 'shuffle', d[9], 'erase']
}

export default function SolLogin({ onDone }: { onDone: () => void }) {
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [grid, setGrid] = useState(shuffledGrid)

  const press = (k: string) => {
    if (busy || pin.length >= PIN_LEN) return
    const next = pin + k
    setPin(next)
    if (next.length === PIN_LEN) {
      setBusy(true)
      window.setTimeout(onDone, 450)
    }
  }
  const erase = () => {
    if (!busy) setPin((p) => p.slice(0, -1))
  }


  return (
    <div className="sol-login">
      <button
        type="button"
        className="sol-login__back"
        aria-label="뒤로"
        onClick={() => {
          if (Capacitor.isNativePlatform()) void CapacitorApp.exitApp()
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 4.5 7.5 12 15 19.5" />
        </svg>
      </button>

      <h1 className="sol-login__title">
        신한인증서 비밀번호를
        <br />
        입력해주세요
      </h1>

      <div className="sol-login__dots" aria-label={`비밀번호 ${pin.length}자리 입력됨`}>
        {Array.from({ length: PIN_LEN }, (_, i) => (
          <span
            key={i}
            className={
              i < pin.length ? 'sol-login__dot sol-login__dot--filled' : i === pin.length && !busy ? 'sol-login__dot sol-login__dot--current' : 'sol-login__dot'
            }
          />
        ))}
      </div>
      {busy && <div className="sol-login__spinner" aria-label="로그인 중" />}

      <div className="sol-login__keys">
        {grid.map((k) =>
          k === 'shuffle' ? (
            <button key={k} type="button" className="sol-login__key sol-login__key--fn" aria-label="재배열" onClick={() => setGrid(shuffledGrid())}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
                <polyline points="19.5 3.5 19.5 7.5 15.5 7.5" />
              </svg>
            </button>
          ) : k === 'erase' ? (
            <button key={k} type="button" className="sol-login__key sol-login__key--fn" aria-label="지우기" onClick={erase}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19.5" y1="12" x2="4.5" y2="12" />
                <polyline points="10.5 6 4.5 12 10.5 18" />
              </svg>
            </button>
          ) : (
            <button key={k} type="button" className="sol-login__key" onClick={() => press(k)}>
              {k}
            </button>
          ),
        )}
      </div>

      <div className="sol-login__method">
        로그인 방법 다시 선택
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9.5 12 15.5 18 9.5" />
        </svg>
      </div>
    </div>
  )
}
