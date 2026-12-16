// SolNativeChrome — APK(Capacitor 네이티브) 전용 화면 맞춤 + 시스템 바 색 자동 맞춤. 웹 화면은 쓰지 않는다(App.tsx).
//
// ■ 왜: capacitor.config SystemBars insetsHandling 'css' + index.html viewport-fit=cover 로 웹뷰가 진짜 상태바·내비 바 밑까지
//   그린다(바는 투명, 그 뒤를 앱이 칠한다). 그러면
//   1) 화면 맞춤 — 폭에 맞춰 확대하고(배율 = 화면 폭 / 360), 세로는 남는 만큼 화면을 늘린다(논리 높이 = 화면 높이 / 배율).
//      예전처럼 360x728 을 높이에 맞추면 폰 비율이 조금만 달라도 위아래에 검은 띠가 생겼다. 화면 본문이 MIN_CONTENT_H 보다
//      낮아지는 짧은 폰에서만 높이에 맞춘다(그때는 좌우에 띠).
//   2) 바 색 — 영상에서 상태바·내비 바는 늘 그 화면 맨 위·맨 아래 색과 같다(홈 검정, 상품 남색 (15,23,39), 송금 (10,15,28)).
//      그래서 색을 화면마다 적지 않고, 본문 맨 위·맨 아래 한 줄에 실제로 칠해진 색(겹친 요소들의 배경색·그라데이션 끝색을
//      위에서부터 알파 합성)을 읽어 바 자리(.sol-statusbar · .sol-navbar, 네이티브에선 아이콘 없이 바탕만)에 칠한다.
//      화면 전환·스크롤·오버레이 열고 닫기·애니메이션 끝·창 크기 변화 때마다 다시 읽는다(rAF 로 한 프레임에 한 번).
// ■ 바 높이: Capacitor 가 <html> 에 넣는 --safe-area-inset-top/bottom(dp = CSS px) 과 env(safe-area-inset-*) 중 큰 값.
//   웹뷰가 오래돼 가장자리 그리기를 못 하면 둘 다 0 이고 Capacitor 가 웹뷰를 바 사이에 둔다 — 그때 바 뒤는 창 배경(styles.xml 검정).
import { useEffect } from 'react'

const LOGICAL_W = 360
/** 이보다 본문이 낮아지면 폭 대신 높이에 맞춘다 (영상 화면 본문 728 보다 조금 낮은 것까지는 늘이고 줄여서 쓴다) */
const MIN_CONTENT_H = 700

function readInsets(probe: HTMLElement): { top: number; bottom: number } {
  const root = getComputedStyle(document.documentElement)
  const varPx = (name: string) => parseFloat(root.getPropertyValue(name)) || 0
  const p = getComputedStyle(probe)
  return {
    top: Math.max(varPx('--safe-area-inset-top'), parseFloat(p.paddingTop) || 0),
    bottom: Math.max(varPx('--safe-area-inset-bottom'), parseFloat(p.paddingBottom) || 0),
  }
}

/** 네이티브 화면 맞춤: --sol-scale 과 셸 크기 변수(--sol-native-*)를 <html> 에 적는다 (.sol-shell--native 가 쓴다, index.css) */
export function useSolNativeFit(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    const probe = document.createElement('div')
    probe.style.cssText =
      'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)'
    document.body.appendChild(probe)

    const apply = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      if (!w || !h) return
      let { top, bottom } = readInsets(probe)
      // 웹뷰가 바 밑이 아니라 바 사이에 놓였는데(가장자리 그리기 꺼짐 — MainActivity 가 켜지만 혹시 몰라) 바 높이가 들어온 경우:
      // 창 높이 + 바 높이 ≈ 화면 높이면 바는 이미 창 밖이다 → 빼지 않는다 (빼면 화면이 작아지고 둘레에 검은 띠가 생긴다)
      if (top + bottom > 0 && h + top + bottom <= window.screen.height + 4) {
        top = 0
        bottom = 0
      }
      const avail = Math.max(1, h - top - bottom)
      let scale = w / LOGICAL_W
      if (avail / scale < MIN_CONTENT_H) scale = avail / MIN_CONTENT_H
      // 같은 값이면 쓰지 않는다 — <html style> 변화를 아래 MutationObserver 가 보고 있어 되먹임이 생긴다
      const set = (name: string, value: string) => {
        if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value)
      }
      set('--sol-scale', String(scale))
      set('--sol-native-col-h', `${h / scale}px`)
      set('--sol-native-statusbar-h', `${top / scale}px`)
      set('--sol-native-navbar-h', `${bottom / scale}px`)
    }
    apply()
    window.addEventListener('resize', apply)
    window.visualViewport?.addEventListener('resize', apply)
    // Capacitor 는 바 높이를 <html style> 에 나중에(비동기로) 넣는다
    const mo = new MutationObserver(apply)
    mo.observe(root, { attributes: true, attributeFilter: ['style'] })
    return () => {
      window.removeEventListener('resize', apply)
      window.visualViewport?.removeEventListener('resize', apply)
      mo.disconnect()
      probe.remove()
    }
  }, [enabled])
}

interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

function parseColor(s: string): Rgba | null {
  const m = s.match(/rgba?\(([^)]+)\)/)
  if (!m) return null
  // 'rgb(1, 2, 3)' · 'rgba(1, 2, 3, 0.5)' · 'rgb(1 2 3 / 0.5)' 모두
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number)
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null
  return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 }
}

/** (x, y) 한 점에 칠해진 색 — 그 점에 겹친 요소들의 배경을 위에서부터 알파 합성. 그라데이션은 위 가장자리면 첫 색, 아래면 끝 색 */
function paintedColorAt(x: number, y: number, edge: 'top' | 'bottom', skip: Element[]): string {
  let r = 0
  let g = 0
  let b = 0
  let a = 0
  for (const el of document.elementsFromPoint(x, y)) {
    if (skip.includes(el)) continue
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden') continue
    const opacity = parseFloat(cs.opacity) || 0
    if (opacity === 0) continue
    const layers: Rgba[] = []
    if (cs.backgroundImage && cs.backgroundImage !== 'none' && cs.backgroundImage.includes('gradient')) {
      const stops = cs.backgroundImage.match(/rgba?\([^)]+\)/g)
      const stop = stops && parseColor(edge === 'top' ? stops[0] : stops[stops.length - 1])
      if (stop) layers.push(stop)
    }
    const bg = parseColor(cs.backgroundColor)
    if (bg) layers.push(bg)
    for (const c of layers) {
      const ca = c.a * opacity
      r += (1 - a) * ca * c.r
      g += (1 - a) * ca * c.g
      b += (1 - a) * ca * c.b
      a += (1 - a) * ca
    }
    if (a > 0.995) break
  }
  // 그 밑은 검정(.sol-viewport · body 바탕 --sol-bg)
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
}

/** 네이티브 바 색 자동 맞춤: 셸의 .sol-statusbar · .sol-navbar 바탕을 본문 맨 위·맨 아래 색으로 칠한다 */
export function useSolNativeBarColors(enabled: boolean, shell: HTMLElement | null, routeKey: string) {
  useEffect(() => {
    if (!enabled || !shell) return
    const status = shell.querySelector<HTMLElement>(':scope > .sol-statusbar')
    const nav = shell.querySelector<HTMLElement>(':scope > .sol-navbar')
    const content = shell.querySelector<HTMLElement>(':scope > .sol-shell__content')
    if (!status || !nav || !content) return
    const skip = [status, nav]
    let frame = 0

    const paint = () => {
      frame = 0
      const box = content.getBoundingClientRect()
      if (box.height <= 2) return
      // 왼쪽 가장자리 안쪽(논리 4px) — 가운데의 글자·카드보다 화면 바탕을 읽기 좋다
      const x = box.left + Math.min(4 * (box.width / LOGICAL_W), box.width / 2)
      const top = paintedColorAt(x, box.top + 0.5, 'top', skip)
      const bottom = paintedColorAt(x, box.bottom - 0.5, 'bottom', skip)
      if (status.style.background !== top) status.style.background = top
      if (nav.style.background !== bottom) nav.style.background = bottom
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }

    schedule()
    // 화면 안 변화(오버레이·시트·클래스·인라인 스타일) — 바 자신을 칠한 변화는 무시해서 되먹임을 막는다
    const mo = new MutationObserver((records) => {
      if (records.some((m) => m.target !== status && m.target !== nav)) schedule()
    })
    mo.observe(shell, { subtree: true, childList: true, attributes: true })
    const opts = { capture: true, passive: true }
    document.addEventListener('scroll', schedule, opts)
    document.addEventListener('animationend', schedule, opts)
    document.addEventListener('transitionend', schedule, opts)
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      mo.disconnect()
      document.removeEventListener('scroll', schedule, opts)
      document.removeEventListener('animationend', schedule, opts)
      document.removeEventListener('transitionend', schedule, opts)
      window.removeEventListener('resize', schedule)
    }
  }, [enabled, shell, routeKey])
}
