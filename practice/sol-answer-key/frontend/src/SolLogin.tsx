// SolLogin — 앱을 켤 때 뜨는 '신한인증서 비밀번호' 로그인 화면 (APK 에서만, 웹은 ?login 을 붙이면 미리 볼 수 있다).
//   모양: 사용자가 준 실제 앱 캡처(720x1600 = 논리 360x800 의 2배) 실측 — 흰 바탕, 왼쪽 위 '<',
//     제목 두 줄(20px 굵게, 가운데), 비밀번호 동그라미 6개(지름 18, 간격 26.3, 지금 칸은 파란 테두리),
//     맨 아래 파란 띠 '로그인 방법 다시 선택 ⌄'.
//   보안 키패드는 캡처에 없어서 추측으로 그렸다: 아래에서 올라오는 연회색 판, 머리 '신한 보안키패드 · 닫기',
//     숫자 0–9 는 열 때마다 자리를 섞고, 맨 아래 줄 양 끝에 '재배열' · '지우기(⌫)'. 숫자를 누르면 칸이 잠깐 어두워진다.
//   아무 숫자 6자리면 통과(연습용 — 실제 비밀번호를 받거나 저장하지 않는다). 동그라미를 누르면 닫은 키패드가 다시 열린다.
//   '<' 는 APK 에서 앱 종료, '로그인 방법 다시 선택' 은 눌러도 아무 일 없음.
import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import './SolLogin.css'

const PIN_LEN = 6

/** 0–9 를 섞어 10칸으로 (Fisher–Yates) */
function shuffledDigits(): string[] {
  const d = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[d[i], d[j]] = [d[j], d[i]]
  }
  return d
}

export default function SolLogin({ onDone }: { onDone: () => void }) {
  const [pin, setPin] = useState('')
  const [keys, setKeys] = useState(shuffledDigits)
  const [padOpen, setPadOpen] = useState(true)
  const [busy, setBusy] = useState(false)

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

  // 3열 4줄: 숫자 9개 → 마지막 줄 [재배열, 남은 숫자, 지우기]
  const grid: (string | 'shuffle' | 'erase')[] = [...keys.slice(0, 9), 'shuffle', keys[9], 'erase']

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

      <div className="sol-login__dots" role="button" aria-label={`비밀번호 ${pin.length}자리 입력됨`} onClick={() => setPadOpen(true)}>
        {Array.from({ length: PIN_LEN }, (_, i) => (
          <span
            key={i}
            className={
              i < pin.length ? 'sol-login__dot sol-login__dot--filled' : i === pin.length && padOpen ? 'sol-login__dot sol-login__dot--current' : 'sol-login__dot'
            }
          />
        ))}
      </div>
      {busy && <div className="sol-login__spinner" aria-label="로그인 중" />}

      <div className="sol-login__method">
        로그인 방법 다시 선택
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9.5 12 15.5 18 9.5" />
        </svg>
      </div>

      <div className={padOpen ? 'sol-login__pad sol-login__pad--open' : 'sol-login__pad'} aria-hidden={!padOpen}>
        <div className="sol-login__pad-head">
          <span className="sol-login__pad-label">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="10.5" width="14" height="10" rx="2" />
              <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
            </svg>
            신한 보안키패드
          </span>
          <button type="button" className="sol-login__pad-close" onClick={() => setPadOpen(false)}>
            닫기
          </button>
        </div>
        <div className="sol-login__keys">
          {grid.map((k, i) =>
            k === 'shuffle' ? (
              <button key="shuffle" type="button" className="sol-login__key sol-login__key--fn" onClick={() => setKeys(shuffledDigits())}>
                재배열
              </button>
            ) : k === 'erase' ? (
              <button key="erase" type="button" className="sol-login__key sol-login__key--fn" aria-label="지우기" onClick={erase}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7z" />
                  <path d="M11.5 9.5l5 5M16.5 9.5l-5 5" />
                </svg>
              </button>
            ) : (
              <button key={`d${i}`} type="button" className="sol-login__key" onClick={() => press(k)}>
                {k}
              </button>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
