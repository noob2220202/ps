// SolProductTileGrid — 상품(모든상품 메가메뉴) 탭 맨 위 카테고리 타일 그리드(둥근 사각 아이콘 타일 + 아래 라벨).
//   8개 탭이 전부 같은 모양·같은 5열 격자를 쓴다(입출금 4 · 저축 5 · 카드 3 · 대출 8(5+3) · 외환 4 · 투자 8(5+3) ·
//   퇴직연금 2 · 보험 2) — 개수만 다르고 열/크기/간격이 픽셀 단위로 같아서 변형(variant) 없이 하나로 공유한다.
//   발견 탭에는 타일 그리드가 없다.
//
//   API
//     export interface SolProductTile {
//       key: string
//       label: string        // 라벨 칸 폭 70 을 넘으면 글자 단위로 줄바꿈('증권계좌(신한)' → '증권계좌(신' / '한)', 영상 그대로).
//                            //   '(' ')' 는 괄호 보조 칸, 라틴 글자 묶음(A-Z a-z)은 자간 −0.3 칸으로 이 컴포넌트가 감싼다(아래 '글꼴').
//                            //   영상처럼 낱말 사이에서 끊어야 하는 라벨은 \n 을 넣는다(투자 'RP /\n발행어음').
//       icon?: ReactNode     // 44×44 타일 안 가운데 놓일 아이콘 — 아무 ReactNode(영상 프레임 크롭 <img> 등). 타일이 가운데 정렬만 하고
//                            //   크기는 넣는 쪽이 정한다(영상 아이콘 잉크는 대략 28×28).
//       disabled?: boolean   // 같은 밝기로 보이되 누를 수 없음(aria-disabled, onClick 없음)
//     }
//     <SolProductTileGrid
//       tiles={SolProductTile[]}
//       onSelect?={(key: string) => void}   // 없으면 모든 타일이 비활성(보이되 누를 수 없음)
//       ariaLabel?={string}                 // 기본 '상품 카테고리'
//       className?={string}
//     />
//   사용 예
//     <SolProductTileGrid tiles={[{ key: 'dep', label: '입출금', icon: <DepositTileIcon /> }, …]} onSelect={scrollToGroup} />
//
//   배치: 서브탭 줄 바로 밑에 그냥 흐름대로 둔다(위 여백 19.85 · 아래 여백 15.2 를 이 컴포넌트가 갖는다). 보험처럼 사이에
//   분할 토글이 있으면 토글(위아래 12) 다음에 둔다. 그리드 상자 전체에 검정 → #0a0f1c 세로 그라데이션을 칠한다
//   (행 수에 따라 늘어남) — 타일은 흰색 5% 반투명이라 이 그라데이션이 비친다. 소비 화면은 그리드 뒤에 배경을 따로 칠하지 않는다.
//
//   data-reveal-height(DOM 속성, 자동 — CSS 계산값으로 마운트 때 계산): 라벨을 전부 한 줄로 쳤을 때의 그리드 높이
//   = 35.05 + 행수×67.58 + (행수−1)×13.19 (1행 102.63 · 2행 183.4). SolProductSubTabs 가 이 값으로 '서브탭 남색 + 상태바 남색 + sticky 칩 로우 등장' 진행도를 잰다.
//   실제 높이가 아니라 한 줄 기준인 이유(영상): 두 줄 라벨이 있는 입출금(실제 123.36)·투자(실제 204.0)도 등장 시점과 남색
//   진행도가 한 줄 기준 높이에 맞는다 — 입출금 82.954초 scroll 155.0 에서 남색 0.95(한 줄 기준 0.96 · 실제 높이 기준이면 0.80),
//   투자 177.129초 scroll 213.75 에서 0.90(0.86 · 실제 기준 0.77), 177.163초 scroll 239.4 에서 칩 로우 등장(한 줄 기준 경계 239.65 ·
//   실제 기준이면 260.25 까지 안 나와야 함). 한 줄 라벨 탭(카드·저축·외환·퇴직연금·대출·보험)은 두 높이가 같다.
//
//   실측 근거(9탭 진입 안정 프레임 82.0·97.0·114.5·157.0·160.0·172.5·188.0·200.0초, mm10 576x1280 물리 = 논리 1.6배):
//     - 타일 44×44(가운데 열 서브픽셀 가장자리 154.60-198.69, 82.0·97.0·114.5초), 모서리 반경 ≈11.9(물리 19 원호 맞춤),
//       채움 = 바탕 + 흰색 5%(Δ≈12.7-13/253).
//     - 열 5개 고정, 열 피치 67.31(타일 중심 45.36·112.54·179.66·247.16·314.59; 5열 균등 분할이면 (360 − 12×2) / 5 = 67.2,
//       차이 0.11 은 측정 잡음 범위) → 좌우 여백 12.
//     - 위 여백 19.85(서브탭 아래 134.75 → 타일 윗변 154.60), 보험은 토글 아래.
//     - 그리드 전체 높이: 1행 102.63(97.0초 패널 윗변 237.38) · 두 줄 라벨 123.36(82.0초 258.11) · 2행(둘째 행에 두 줄 라벨)
//       204.0(172.5·174.0초 338.75) → 행 사이 13.19 · 아래 여백 15.2 를 역산(행 피치 80.77 = 타일 44 + 2.98 + 라벨 줄 20.6 + 13.19).
//     - 라벨 13px, 굵기 ≈580(잉크 면적 '주택자금' 184.5 ⇔ w500 164.0 / w600 188.5), 색 (249,248,253), 줄 간격 20.6
//       (두 줄 라벨 82.0초 204.4 → 225.0), 타일 아래 2.98(라벨 잉크 윗변 204.88 · 아랫변 217.38, 97.0초 하네스 대조).
//       라벨 칸 폭 70: '지수연동예금'(67.42)은 한 줄, '증권계좌(신한)'(77.05)은 '신' 뒤에서 끊기는 영상 결과를 둘 다 만족.
//     - 글꼴: 라벨은 var(--sol-product-font)(SolProductFont.css 580 구간 — 라틴 wght 480 · 98%) + '(' ')' 자동 괄호 보조 칸.
//       줄 잉크 폭 차(Pretendard → 보정, 가운데 정렬이라 양끝은 반씩): 172.5초 'ELS/DLS' +4.53 → +2.85(양끝 −2.34/+2.19 → −1.49/+1.36) ·
//       'ISA' +1.12 → +0.23 · 'RP /' +1.17 → +0.55 · 188.0초 'DC' +1.26 → +0.70 · '개인형 IRP' +0.70 → +0.12 ·
//       82.0초 '증권계좌(신' +2.03 → +0.80 · '증권계좌(기' +1.79 → +0.79 · '한)' +0.91 → +0.23. 한글만인 라벨은 그대로(펀드 +0.35 · 사업자 +0.17).
//       줄바꿈 자리도 영상과 같다('증권계좌(신' / '한)').
//       라틴 글자 묶음은 자간 −0.3(CSS .sol-product-tilegrid__latin — 앱 라틴 글자가 더 좁음: 172.5초 'S' 6.24 ⇔ 6.90). 잉크 양끝 차
//       (자간 0 → −0.3): 'ELS/DLS' −1.48/+1.39 → −0.57/+0.86 · 'ISA' +0.36/+0.04 · 'RP /' +0.42/+0.24 · '개인형 IRP' +0.28/−0.20 · 'DC' +0.13/+0.57.
//     - 바탕 그라데이션: 1행(97.0초 x5 세로 150:(1,1,4) 170:(3,4,9) 190:(7,8,15) 210:(7,11,19) 236.5:(10,15,28)),
//       2행(172.5·174.0초 337:(11,15,28)), 보험(200.0초 토글 밑부터) — 모두 그리드 상자 위 검정 → 아래 (10,15,28).
import './SolProductTileGrid.css'
import './SolProductFont.css'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

export interface SolProductTile {
  key: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

export interface SolProductTileGridProps {
  tiles: SolProductTile[]
  onSelect?: (key: string) => void
  ariaLabel?: string
  className?: string
}

/** 라벨 한 줄 기준 그리드 높이 = 위 여백 + 아래 여백 + 행수 × (타일 + 라벨 위 여백 + 라벨 줄 높이) + (행수 − 1) × 행 사이.
 *  값은 전부 CSS 계산값에서 읽는다(CSS 만 바꿔도 남색 진행도가 따라옴) — 지금 CSS 로 1행 102.63 · 2행 183.40. */
function revealHeight(grid: HTMLElement, count: number): number {
  const gs = getComputedStyle(grid)
  const px = (v: string) => parseFloat(v) || 0
  const columns = Math.max(1, gs.gridTemplateColumns.split(' ').filter(Boolean).length)
  const rows = Math.max(1, Math.ceil(count / columns))
  const tile = grid.querySelector<HTMLElement>('.sol-product-tilegrid__tile')
  const label = grid.querySelector<HTMLElement>('.sol-product-tilegrid__label')
  const row = tile && label ? px(getComputedStyle(tile).height) + px(getComputedStyle(label).marginTop) + px(getComputedStyle(label).lineHeight) : 0
  return px(gs.paddingTop) + px(gs.paddingBottom) + rows * row + (rows - 1) * px(gs.rowGap)
}

/** 라벨의 '(' ')' 를 SolProductFont 괄호 보조 칸으로(앱 괄호는 옆 여백이 좁다 — SolProductFont.css), 라틴 글자 묶음을 자간 칸으로 감싼다(CSS 주석) */
function wrapLabel(text: string): ReactNode {
  if (!/[()A-Za-z]/.test(text)) return text
  return text.split(/([()]|[A-Za-z]+)/).map((part, i) =>
    /^[A-Za-z]+$/.test(part) ? (
      <span key={i} className="sol-product-tilegrid__latin">
        {part}
      </span>
    ) : part === '(' ? (
      <span key={i} className="sol-product-font__po">
        (
      </span>
    ) : part === ')' ? (
      <span key={i} className="sol-product-font__pc">
        )
      </span>
    ) : (
      part
    ),
  )
}

export default function SolProductTileGrid({ tiles, onSelect, ariaLabel = '상품 카테고리', className }: SolProductTileGridProps) {
  const gridRef = useRef<HTMLDivElement | null>(null)
  // data-reveal-height — 첫 페인트 전에 적는다(SolProductSubTabs 는 그 뒤 useEffect·스크롤에서 읽음)
  useLayoutEffect(() => {
    const grid = gridRef.current
    if (grid) grid.dataset.revealHeight = revealHeight(grid, tiles.length).toFixed(2)
  }, [tiles.length])
  return (
    <div className={className ? `sol-product-tilegrid ${className}` : 'sol-product-tilegrid'} role="list" aria-label={ariaLabel} ref={gridRef}>
      {tiles.map((tile) => {
        const inert = tile.disabled || !onSelect
        return (
          <div key={tile.key} role="listitem" className="sol-product-tilegrid__cell">
            <button
              type="button"
              className="sol-product-tilegrid__item"
              aria-disabled={inert ? 'true' : undefined}
              onClick={inert ? undefined : () => onSelect?.(tile.key)}
            >
              <span className="sol-product-tilegrid__tile" aria-hidden="true">
                {tile.icon}
              </span>
              <span className="sol-product-tilegrid__label">{wrapLabel(tile.label)}</span>
            </button>
          </div>
        )
      })}
    </div>
  )
}
