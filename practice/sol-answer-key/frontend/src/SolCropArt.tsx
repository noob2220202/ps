// SolCropArt — 영상에서 잘라낸 그림(SolArt kind 'crop')을 정해진 칸 크기 그대로 그린다. 예전 중립 대체 SVG 자리를 같은 크기로 갈아 끼울 때 쓴다.
import type { CSSProperties } from 'react'
import { artSrc, solArt, type SolArtKey } from './SolArt.ts'

export function SolCropArt({ k, w, h, className, style }: { k: SolArtKey; w: number; h: number; className?: string; style?: CSSProperties }) {
  return (
    <img
      src={artSrc(k)}
      alt=""
      aria-hidden="true"
      draggable={false}
      data-sol-art={k}
      className={className}
      style={{ display: 'block', flex: 'none', width: w, height: h, maxWidth: 'none', ...style }}
    />
  )
}

/** 손그림 SVG 자리(slot, 레이아웃 크기)를 그대로 차지하고, 영상 크롭(슬롯보다 조금 큼)을 at = 슬롯 왼쪽 위 기준 위치로 겹친다. */
export function SolCropSlot({ k, slot, at, className }: { k: SolArtKey; slot: [number, number]; at: [number, number]; className?: string }) {
  const { w, h } = solArt(k).css
  return (
    <span className={className} aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: slot[0], height: slot[1] }}>
      <img
        src={artSrc(k)}
        alt=""
        draggable={false}
        data-sol-art={k}
        style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, maxWidth: 'none', transform: `translate(${at[0]}px, ${at[1]}px)` }}
      />
    </span>
  )
}
