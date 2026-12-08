// 금융 > 증권 — 탭 루트 1개뿐. 영상(약 58~61초, 프레임 정밀 재추출로 확인)에서 이 하위 탭 안쪽으로 더
//   들어가는 네비게이션은 없다(이 계정은 증권계좌가 없어 전부 온보딩/교차판매 화면이고, 실제 상호작용은
//   세그먼트 서브탭 전환뿐 — 그건 공용 SolFinanceSubTabs 가 담당). '증권계좌 만들기' 버튼을 포함해 이
//   화면의 다른 모든 버튼·링크는 대상 화면이 이번 배치 범위 밖이라 장식용(SolFinanceBank/Card 와 같은
//   "조용히 무시" 관례).
import type { RouteObject } from 'react-router-dom'
import SolFinanceSecurities from './SolFinanceSecurities.tsx'

export const solTabRoutes: RouteObject[] = [{ path: '/finance/securities', Component: SolFinanceSecurities }]
