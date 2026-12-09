// SolStatusBar — 고정 상태바 (공용 컴포넌트, 모든 화면 위에 똑같이 얹는다).
// 실시간 시계·실제 기기 상태가 아니라 영상 장면을 그대로 옮긴 "고정 화면" (SolData.ts 의 SOL_DATETIME 처럼 하드코딩):
//   시각 9:07 · 화면녹화/스크린샷 표시 아이콘 2개 · 무음 스피커 · LTE(글자 + 아래 위/아래 화살표) · 신호 4칸 · 배터리 "35" 배지.
// 모양·위치는 원본 프레임(576x1280 물리 = 논리 360x800 의 1.6배, 58.5초 프레임)을 PIL 로 픽셀 단위 샘플링해서 정했다.
// 그래서 SVG viewBox 를 "물리 픽셀" 좌표계(576 x 38.4)로 두고, 측정한 좌표를 그대로 옮겨 적는다 —
// 화면에는 논리 360x24 크기로 그려지고, .sol-shell 의 transform: scale() 로 함께 반응형 확대된다.
import './SolStatusBar.css'

export default function SolStatusBar() {
  return (
    <div className="sol-statusbar" aria-hidden="true">
      <svg className="sol-statusbar__svg" viewBox="0 0 576 38.4" width="360" height="24">
        {/* 시각 — 글자 잉크 x 28-70, y 19-34 (물리) */}
        <text className="sol-statusbar__time" x="27.2" y="34.6">
          9:07
        </text>

        {/* 화면 녹화 표시: 모서리 괄호 4개 + 가운데 비디오카메라 (잉크 x 82-100, y 18-35) */}
        <g transform="translate(-0.8 0)">
        <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
          <path d="M83.8 23.2V21.8a3 3 0 0 1 3-3h1.6" />
          <path d="M95.2 18.8h1.4a3 3 0 0 1 3 3v1.4" />
          <path d="M83.8 30.2v1.2a3 3 0 0 0 3 3h1.6" />
          <path d="M95.2 34.4h1.4a3 3 0 0 0 3-3v-1.2" />
        </g>
        <rect x="85.4" y="23.4" width="8.4" height="6.4" rx="1.4" fill="#fff" />
        <path d="M93.2 25.6 97.2 23.6V29.6L93.2 27.6Z" fill="#fff" strokeLinejoin="round" />
        </g>

        {/* 스크린샷 표시: 모서리 괄호 4개 + 가운데 사진 액자(위 채움, 아래 검은 산 모양) (잉크 x 106-125, y 17-36) */}
        <g transform="translate(116.3 26.7) scale(1.06 1) translate(-115.4 -26.7)">
        <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
          <path d="M107.4 22.8V21.2a3 3 0 0 1 3-3h1.4" />
          <path d="M118.8 18.2h1.4a3 3 0 0 1 3 3v1.6" />
          <path d="M107.4 30.8v1.4a3 3 0 0 0 3 3h1.4" />
          <path d="M118.8 35.2h1.4a3 3 0 0 0 3-3v-1.4" />
        </g>
        <rect x="110.2" y="22.2" width="10.4" height="8.9" rx="1.4" fill="#fff" />
        <path d="M111.6 29.8V28.2L113.6 26.6 115 27.8 116.8 25.8 119.2 28V29.8Z" fill="#000" />
        </g>

        {/* 무음: 스피커(상자 + 나팔) 위로 사선, 사선 위쪽에 검은 틈 + 오른쪽 물결선 (잉크 x 443-459, y 19-34) */}
        <path d="M443.6 23.6H449.2L454.6 18.9V34.2L449.2 29.6H443.6Z" fill="#fff" />
        <path d="M445.9 17.8 456.1 28" stroke="#000" strokeWidth="1.7" />
        <path d="M444.6 20 453 28.4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M457.8 19.6 456.1 21.9 457.8 24.3 456.1 26.6 457.8 28.8 456.1 31.1 457.8 33.4"
          fill="none"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* LTE: 작은 굵은 글자 LTE(y 18-25) + 그 아래 ↓↑ 화살표(y 27-34) (잉크 x 468-486) */}
        <g fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="square">
          <path d="M469 18.7V24.8H473.6" />
          <path d="M473.3 18.9H478.6M475.9 18.9V25.2" />
          <path d="M484.8 18.9H480.3V24.9H484.8M480.3 21.8H484.2" />
        </g>
        <g fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M473.2 27.6V33.8M470.8 31.6 473.2 34.2 475.6 31.6" />
          <path d="M479.4 33.9V27.6M477 30 479.4 27.4 481.8 30" />
        </g>

        {/* 신호 4칸 — 폭 2(물리), 바닥 y 33.8, 꼭대기 30.6/26/22.6/18.6 */}
        <g fill="#fff" transform="translate(0.8 0)">
          <rect x="491.3" y="30.6" width="2.1" height="3.2" rx="0.6" />
          <rect x="495.2" y="26.1" width="2.1" height="7.7" rx="0.6" />
          <rect x="499.2" y="22.6" width="2.1" height="11.2" rx="0.6" />
          <rect x="503.2" y="18.6" width="2.1" height="15.2" rx="0.6" />
        </g>

        {/* 배터리 배지 "35" — 알약 x 514.7-547.3, y 15.1-37.3; 왼쪽 35% 밝은 회백, 나머지 회색, 숫자는 검정 */}
        <defs>
          <clipPath id="sol-statusbar-battery-clip">
            <rect x="514.7" y="15.1" width="32.6" height="22.2" rx="11.1" />
          </clipPath>
        </defs>
        <g clipPath="url(#sol-statusbar-battery-clip)">
          <rect x="514.7" y="15.1" width="32.6" height="22.2" fill="#858585" />
          <rect x="514.7" y="15.1" width="12.6" height="22.2" fill="#ececea" />
        </g>
        <text className="sol-statusbar__battery" x="531.2" y="31.9" textAnchor="middle">
          35
        </text>
      </svg>
    </div>
  )
}
