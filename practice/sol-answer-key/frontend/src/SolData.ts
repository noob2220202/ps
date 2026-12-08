// SolData — 이 연습용 클론의 유일한 데이터 출처.
// 모든 화면은 여기서 값을 import 해서 쓴다. 금액·이름·계좌·날짜 등을 입력받는 칸은 어디에도 없다 (절대 규칙 1).
// 사람 이름·계좌번호·처리번호는 더미값, 금액·날짜·시각·회사명은 영상 그대로 (절대 규칙 2 — woori-answer-key/spec/history.json 의 "privacy" 관례와 같다).
export const SOL_NAME = '이도윤' // 보내는분 = 받는분 (본인 계좌 간 이체 시나리오)
export const SOL_SRC_BANK = '신한'
export const SOL_SRC_ACCOUNT = '110-123-456789'
export const SOL_DST_BANK = '국민'
export const SOL_DST_ACCOUNT = '12345678901234'
export const SOL_AMOUNT = '1원'
export const SOL_FEE = '0원'
export const SOL_DATETIME = '2026.12.08 21:11:24'
export const SOL_DATE_FROM = '2026.12.01'
export const SOL_DATE_TO = '2026.12.08'
export const SOL_PROCESS_NO = '088N000000001'
export const SOL_DEPOSIT_CHANNEL = '스마트폰뱅킹'
export const SOL_MEMO = SOL_NAME
