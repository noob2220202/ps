// SolBackend — 화면이 백엔드(/api)를 읽게 해 주는 데이터 층 ('풀 라이브' 모드, woori 처럼).
//
// 왜: 🔔 관리 패널(SolDevPanel)이 백엔드의 계좌·잔액·거래내역·받는 분·내 정보를 바꾼다. 그 수정이 홈·금융 화면에 보이려면
//     화면이 상수(SolData)가 아니라 백엔드를 읽어야 한다. 여기 훅들이 그 다리다.
//
// 설계 (프레임 충실도 유지):
//   - 모든 훅은 처음엔 상수 기본값을 돌려준다 → 첫 페인트가 영상과 같다 (백엔드 로딩 깜빡임 없음).
//     백엔드 시드(backend/seed.js)가 영상 '보내기 전' 상태와 같으므로, 로딩이 끝나도 값이 그대로다.
//   - useSolDataVersion() 으로 무효화 → 패널이 바꾸면(또는 앱에서 송금하면) 다시 읽어 화면이 갱신된다.
//   - 출금 계좌 잔액은 송금 흐름(SolSendState.srcBalance)과 한 값이어야 한다 → useSolBackendBalanceSync 가
//     백엔드 잔액을 srcBalance 로 흘려 보낸다(App 에 한 번 마운트). 홈 자산카드는 그대로 useSolSrcBalance 를 읽는다.
import { useEffect, useState } from 'react'
import { solApi, useSolDataVersion, type Account, type TxItem } from './SolApi.ts'
import { setSrcBalanceFromBackend } from './SolSendState.ts'
import { SOL_NAME, SOL_SRC_ACCOUNT } from './SolData.ts'

const MAIN_ACCOUNT_ID = 1

/** 백엔드에서 읽되, 받기 전에는 기본값을 돌려준다. 데이터 버전이 바뀌면 다시 읽는다. */
function useBackend<T>(load: () => Promise<T>, fallback: T, key: string): T {
  const version = useSolDataVersion()
  const [value, setValue] = useState<T>(fallback)
  useEffect(() => {
    let cancelled = false
    load().then(
      (v) => {
        if (!cancelled) setValue(v)
      },
      () => {
        /* 연결 실패 등 — 기본값(영상 상수) 유지 */
      },
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load 는 key 로 정해진다
  }, [key, version])
  return value
}

/** 내 정보 이름 (홈 인사말 '{이름}님'). 기본 SOL_NAME */
export function useSolProfileName(): string {
  return useBackend(() => solApi.getProfile().then((p) => p.userName || SOL_NAME), SOL_NAME, 'profile-name')
}

export interface SolMainAccount {
  /** '[금융거래한도계좌1]SOL모임통장' */
  product: string
  /** '110-123-456789' */
  number: string
  ownerName: string
  balance: number
}

const MAIN_ACCOUNT_FALLBACK: SolMainAccount = {
  product: '[금융거래한도계좌1]SOL모임통장',
  number: SOL_SRC_ACCOUNT,
  ownerName: SOL_NAME,
  balance: 1,
}

/** 대표 계좌(SOL모임통장)의 이름·번호·예금주·잔액. 홈 자산카드·금융>계좌 상세가 읽는다 (잔액은 보통 useSolSrcBalance 로). */
export function useSolMainAccount(): SolMainAccount {
  return useBackend(
    () =>
      solApi.getAccount(MAIN_ACCOUNT_ID).then((a: Account) => ({
        product: a.product,
        number: a.number,
        ownerName: a.ownerName,
        balance: a.balance,
      })),
    MAIN_ACCOUNT_FALLBACK,
    'main-account',
  )
}

/** 대표 계좌 거래내역 (최신순). 금융>계좌 상세 목록이 읽는다. 기본 [] */
export function useSolMainAccountTxs(): TxItem[] {
  return useBackend(
    async () => {
      // 한 번에 200건까지라 nextCursor 로 끝까지 읽는다 (붙여넣은 내역이 200건을 넘으면 오래된 쪽이 잘리지 않게)
      const out: TxItem[] = []
      let cursor: string | null = null
      for (let guard = 0; guard < 100; guard++) {
        const page = await solApi.getTransactions(MAIN_ACCOUNT_ID, {
          period: 'custom',
          from: '2000-01-01',
          to: '2099-12-31',
          order: 'desc',
          limit: 200,
          cursor,
        })
        out.push(...page.items)
        if (!page.nextCursor) break
        cursor = page.nextCursor
      }
      return out
    },
    [],
    'main-account-txs',
  )
}

/**
 * 백엔드 잔액 → 송금 흐름 장부(srcBalance). App 에 한 번 마운트한다 (늘 살아 있어 어느 화면에서든 잔액이 맞는다).
 * 아무것도 그리지 않는다.
 */
export function useSolBackendBalanceSync(): void {
  const version = useSolDataVersion()
  useEffect(() => {
    let cancelled = false
    solApi.getAccount(MAIN_ACCOUNT_ID).then(
      (a) => {
        if (!cancelled) setSrcBalanceFromBackend(a.balance)
      },
      () => {
        /* 연결 실패 — srcBalance 는 처음 값(SOL_SEND_BALANCE) 유지 */
      },
    )
    return () => {
      cancelled = true
    }
  }, [version])
}
