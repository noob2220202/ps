// SolFilter — "이체결과 조회" 필터 + 결과 리스트 화면.
//   조회계좌 알약 · 월별/기간별 탭 · 기간 칩 · 날짜 범위 · [조회] 버튼까지는 늘 보인다.
//   [조회] 를 누르기 전에는 그 아래가 전혀 없다 (로컬 state searched, 기본 false) — 서버에 실제로 묻는
//   화면이 아니라 고정 시나리오 데모라, 계좌·탭·기간을 뭘 골라도 결과는 항상 SolData 의 그 한 건뿐이다.
//   기간 칩(1주일·1개월·3개월·6개월)은 영상(372~381초)처럼 눌린다: 누르면 칩 강조와 시작 날짜(끝 날짜에서 기간만큼 앞)가
//   바뀌고, [조회] 를 눌러야 아래 결과(기간 표시 · 날짜 범위)가 그 기간으로 바뀐다. 계좌 알약·월별 탭·달력은 보여주기만 한다.
//   결과 카드를 탭하면 onSelectResult() 호출 → App 이 상세 화면으로 넘어간다.
//   "꼭! 알아두세요" 는 접고 펼치는 토글(로컬 state noticeOpen) — 펼치면 일반적인 안내문 한 줄만 보여준다.
import { useState } from 'react'
import './SolFilter.css'
import SolHeader from './SolHeader.tsx'
import { SOL_DST_BANK, SOL_DST_ACCOUNT, SOL_AMOUNT, SOL_DATETIME, SOL_DATE_TO, SOL_NAME } from './SolData.ts'

const PERIOD_CHIPS = ['1주일', '1개월', '3개월', '6개월'] as const
type Period = (typeof PERIOD_CHIPS)[number]

/** 끝 날짜(YYYY.MM.DD)에서 기간만큼 앞 날짜 — 영상: 끝 2026.12.08 → 1주일 12.01 · 3개월 09.08 · 6개월 06.08 */
function periodStart(to: string, period: Period): string {
  const [y, m, d] = to.split('.').map(Number)
  const date = new Date(y, m - 1, d)
  if (period === '1주일') date.setDate(date.getDate() - 7)
  else date.setMonth(date.getMonth() - (period === '1개월' ? 1 : period === '3개월' ? 3 : 6))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}.${p(date.getMonth() + 1)}.${p(date.getDate())}`
}

export default function SolFilter({ onSelectResult }: { onSelectResult: () => void }) {
  const [searched, setSearched] = useState(false)
  const [period, setPeriod] = useState<Period>('1주일')
  // [조회] 를 누른 때의 기간 — 결과 영역은 이 값을 보여준다
  const [searchedPeriod, setSearchedPeriod] = useState<Period>('1주일')
  const dateFrom = periodStart(SOL_DATE_TO, period)
  const resultFrom = periodStart(SOL_DATE_TO, searchedPeriod)
  const [noticeOpen, setNoticeOpen] = useState(false)

  return (
    <div className="sol-filter">
      {/* 이 화면은 맨 처음 화면이라 뒤로갈 곳이 없다 — SolHeader 는 그대로 두고 onBack 을 빈 함수로 둬서
          "<" 를 눌러도 조용히 무시되게 한다 (SolHeader 파일은 건드리지 않는다) */}
      <SolHeader title="이체결과 조회" onBack={() => {}} />

      <div className="sol-filter__body">
        <p className="sol-filter__label">조회계좌</p>

        <div className="sol-filter__account">
          <span className="sol-filter__account-badge">
            <img src="/icons/sol-badge.svg" alt="" />
          </span>
          <span className="sol-filter__account-text">신한은행 전체계좌</span>
          <ChevronDown className="sol-filter__account-chevron" />
        </div>

        <div className="sol-filter__tabs">
          <div className="sol-filter__tab">월별</div>
          <div className="sol-filter__tab sol-filter__tab--active">기간별</div>
        </div>

        <div className="sol-filter__chips">
          {PERIOD_CHIPS.map((label) => (
            <div
              key={label}
              role="button"
              aria-pressed={label === period}
              className={`sol-filter__chip${label === period ? ' sol-filter__chip--active' : ''}`}
              onClick={() => setPeriod(label)}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="sol-filter__date-range">
          <span className="sol-filter__date-field">
            <span>{dateFrom}</span>
            <CalendarIcon className="sol-filter__date-icon" />
          </span>
          <span className="sol-filter__date-dash">-</span>
          <span className="sol-filter__date-field">
            <span>{SOL_DATE_TO}</span>
            <CalendarIcon className="sol-filter__date-icon" />
          </span>
        </div>

        <button
          type="button"
          className={`sol-filter__search-btn${searched ? ' sol-filter__search-btn--done' : ''}`}
          onClick={() => {
            setSearched(true)
            setSearchedPeriod(period)
          }}
        >
          조회
        </button>

        {searched && (
          <div className="sol-filter__results">
            {/* 필터 영역과 결과 영역 사이 — 화면 폭 전체의 두꺼운 구분 띠(원본에 있고 클론엔 없던 것) */}
            <div className="sol-filter__section-divider" />

            <div className="sol-filter__meta-row">
              <span>{searchedPeriod} · 전체 · 전체</span>
              <ChevronDown className="sol-filter__meta-chevron" />
            </div>

            <p className="sol-filter__range-count">
              {resultFrom} ~ {SOL_DATE_TO} <span className="sol-filter__range-count-badge">(1건)</span>
            </p>

            {/* 결과 항목 — 원본은 카드 배경 없이 평평한 리스트(배지·이름·라벨값 행)로 그린다 */}
            <button type="button" className="sol-filter__result-card" onClick={onSelectResult}>
              <div className="sol-filter__result-chips">
                <span className="sol-filter__chip-filled">이체완료</span>
                <span className="sol-filter__chip-outline">즉시</span>
              </div>

              <p className="sol-filter__result-name">{SOL_NAME}</p>

              <div className="sol-filter__result-row">
                <span className="sol-filter__result-label">입금계좌</span>
                <span className="sol-filter__result-value">
                  {SOL_DST_BANK} {SOL_DST_ACCOUNT}
                </span>
              </div>
              <div className="sol-filter__result-row">
                <span className="sol-filter__result-label">이체금액</span>
                <span className="sol-filter__result-value sol-filter__result-value--accent">{SOL_AMOUNT}</span>
              </div>
              <div className="sol-filter__result-row">
                <span className="sol-filter__result-label">거래일시</span>
                <span className="sol-filter__result-value">{SOL_DATETIME}</span>
              </div>
            </button>

            <button
              type="button"
              className="sol-filter__notice"
              aria-expanded={noticeOpen}
              onClick={() => setNoticeOpen((open) => !open)}
            >
              <span>꼭! 알아두세요</span>
              <ChevronDown
                className={`sol-filter__notice-chevron${noticeOpen ? ' sol-filter__notice-chevron--open' : ''}`}
              />
            </button>
            {noticeOpen && <p className="sol-filter__notice-body">이체 결과는 최근 1년 이내 내역만 조회할 수 있어요.</p>}
          </div>
        )}
      </div>
    </div>
  )
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <line x1="16" y1="3" x2="16" y2="7" />
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}
