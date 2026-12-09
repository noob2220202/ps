// SolProductChipRow — 상품 탭 화면들이 재사용하는 가로 스크롤 필 모양 필터 칩 로우.
//   용례: 발견 탭의 "요즘 내 관심사는?"(여행/건강/재테크/부동산/은퇴) · "내 또래 인기상품"(입출금/저축/카드/대출)
//   칩, 입출금 탭의 "입출금/증권계좌(신한)/증권계좌(기타)/사업자" 점프 필터, 저축/외환/대출/투자 탭의
//   카테고리 필터 칩 등 — 9개 탭 화면이 각자 자기 chips 배열 + active 상태를 들고 이 컴포넌트만 호출한다.
//
//   실측 근거(영상 82-90초, 입출금 탭 "입출금 / 증권계좌(신한) / 증권계좌(기타) / 사업자" 필터 칩 로우,
//   post-input seek, 576x1280 물리 = 논리 360x800 의 1.6배 — 이 로우가 이 메가메뉴 안에서 유일하게 실제
//   "필 모양 칩 + 활성 반전" 형태로 선명하게 잡힌 구간이라 이 컴포넌트의 시각 기준으로 삼음):
//     - 칩 높이 41px 물리 ≈ 25.6 논리 → 26px, 완전 둥근 필(border-radius 999px).
//     - 활성 칩: 거의 흰색 채움 (239,243,249)≈#eff3f9 + 어두운 글자(측정 스트로크 약 (18-30,21-38,34-56),
//       거의 검정에 가까운 짙은 네이비) — 비활성 칩과 색이 반전된다.
//     - 비활성(선택 가능) 칩: 짙은 네이비 채움 (23,28,41)≈#171c29 + 밝은 글자(var(--sol-text)).
//     - 칩 사이 간격 16px 물리 ≈ 10 논리. 로우 왼쪽 첫 칩 시작 x32 물리 ≈ 20 논리(다른 화면과 같은 거터).
//     - disabled 칩: 과제 지시대로 비활성 칩과 "밝기 동일"(디밍 금지) — 같은 스타일을 쓰고 클릭만 무시한다
//       (다른 미완성 탭 버튼들과 밝기를 맞추는 이 프로젝트의 확정 규칙).
//   배경은 칠하지 않는다(투명) — SolProductSubTabs 와 같은 이유로 소비 화면의 sticky 래퍼가 배경을 맡는다.
import './SolProductChipRow.css'

export interface SolProductChip {
  key: string
  label: string
  /** true 면 영상에서 실제로 탭되어 캡처되지 않은 분기 — 화면엔 똑같이 밝게 보이되 클릭은 무시한다 */
  disabled?: boolean
}

export default function SolProductChipRow({
  chips,
  active,
  onSelect,
}: {
  chips: SolProductChip[]
  active: string
  onSelect: (key: string) => void
}) {
  return (
    <div className="sol-product-chiprow" role="tablist" aria-label="상품 필터">
      {chips.map((chip) => {
        const isActive = chip.key === active
        return (
          <button
            key={chip.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-disabled={chip.disabled ? 'true' : undefined}
            className={isActive ? 'sol-product-chiprow__chip sol-product-chiprow__chip--active' : 'sol-product-chiprow__chip'}
            onClick={() => {
              if (!chip.disabled) onSelect(chip.key)
            }}
          >
            {chip.label}
          </button>
        )
      })}
    </div>
  )
}
