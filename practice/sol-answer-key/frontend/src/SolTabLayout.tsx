// 탭 루트 화면 공용 틀 — 위는 스크롤 영역(<Outlet/>), 아래는 하단 탭바. 탭 루트끼리 오가도 이 틀은 남고 안쪽 화면만 바뀐다.
import './SolTabLayout.css'
import { Outlet } from 'react-router-dom'
import SolTabBar from './SolTabBar.tsx'

export default function SolTabLayout() {
  return (
    <div className="sol-tab-layout">
      <div className="sol-tab-layout__body">
        <Outlet />
      </div>
      <SolTabBar />
    </div>
  )
}
