// SolProductDepositNeutral — 모든상품 > 입출금 탭에서 영상 그림을 쓰지 않는 칸(로고·캐릭터·브랜드 표식)의 중립 대체 그림.
//   일반 아이콘은 영상 크롭(public/sol/product-deposit/*.png, SolArt 키 'product-deposit.*')을 쓰고, 여기에는 mask 칸만 있다.
//   각 컴포넌트 = 칸 하나(크기·좌표는 SolProductDepositNeutralData.ts, 칸 좌상단 기준 CSS px).
//   public/sol/product-deposit/*.svg 는 이 컴포넌트를 정적 마크업으로 뽑은 것(같은 그림) — SolArt 가 그 파일을 img 로 놓는다.
//   모양은 원·타원·둥근 판·막대 같은 단순 도형이고, 맞춘 것은 자리·크기·주요 색·색 면적비뿐이다(로고·얼굴·국가 상징을 따라 그리지 않음).
import { useId, type ReactNode } from 'react'
import {
  DEPOSIT_NEUTRAL_BADGE_BLUE,
  DEPOSIT_NEUTRAL_CANDLE_TRIO,
  DEPOSIT_NEUTRAL_CTA_ART_SHIFT,
  DEPOSIT_NEUTRAL_CTA_HEAD,
  DEPOSIT_NEUTRAL_FNA_COIN,
  DEPOSIT_NEUTRAL_JUNIOR,
  DEPOSIT_NEUTRAL_MAIN_BANK_MARK,
  DEPOSIT_NEUTRAL_PLATE,
  DEPOSIT_NEUTRAL_SEC_SHINHAN,
  DEPOSIT_NEUTRAL_SLOT,
  DEPOSIT_NEUTRAL_STARTUP,
  DEPOSIT_NEUTRAL_TAEGEUK,
  type DepositNeutralSecSlot,
} from './SolProductDepositNeutralData.ts'

/** gradient id 충돌 방지 — useId 의 ':' 등을 SVG id 에 안전한 문자로 바꾼다 */
function useSvgId(): string {
  return 'dpn' + useId().replace(/[^A-Za-z0-9_-]/g, '')
}

/** 칸 하나 크기의 SVG (단독 .svg 파일로도 쓰이므로 xmlns 를 단다) */
function NeutralSvg({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {children}
    </svg>
  )
}

/** 단위 원에서 위쪽(법선 쪽) 활꼴 넓이 비율이 frac 이 되는 현까지의 중심 거리 u (frac<0.5 → u>0) — 이분법 */
function capOffset(frac: number): number {
  if (frac > 0.5) return -capOffset(1 - frac)
  const capFrac = (u: number) => (Math.acos(u) - u * Math.sqrt(1 - u * u)) / Math.PI
  let lo = 0
  let hi = 1
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (capFrac(mid) > frac) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** 둥근 판의 위/아래 띠 경로 — 바깥 두 모서리만 둥글다 */
function band(x: number, y: number, w: number, h: number, r: number, side: 'top' | 'bottom'): string {
  return side === 'top'
    ? `M${x} ${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} H${x} Z`
    : `M${x} ${y} H${x + w} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} Z`
}

type Plate = (typeof DEPOSIT_NEUTRAL_PLATE)[keyof typeof DEPOSIT_NEUTRAL_PLATE]

/** 위·아래 진한 띠가 있는 둥근 판 — 가운데 판은 띠 안쪽으로 0.3 만 겹쳐 바깥 가장자리에 밑판 색이 번지지 않게 한다 */
function BandedPlate({ p }: { p: Plate }) {
  const o = 0.3
  return (
    <g>
      <path d={`M${p.x} ${p.y + p.top - o} H${p.x + p.w} V${p.y + p.h - p.bottom + o} H${p.x} Z`} fill={p.fill} />
      <path d={band(p.x, p.y, p.w, p.top, p.r, 'top')} fill={p.topFill} />
      <path d={band(p.x, p.y + p.h - p.bottom, p.w, p.bottom, p.r, 'bottom')} fill={p.bottomFill} />
    </g>
  )
}

/**
 * 증권계좌(신한) 칸 — 캔들스틱 3개 + 로고 없는 파란 원 배지(같은 흰 면적의 흰 고리).
 * slot: 'tile' 점프 타일 30 · 'lead' 섹션 머리글 26 · 'chip' 칩 20(활성·비활성 공용, 투명 바탕).
 */
export function DepositNeutralSecShinhan({ slot }: { slot: DepositNeutralSecSlot }) {
  const m = DEPOSIT_NEUTRAL_SEC_SHINHAN[slot]
  const { cx, cy, r } = m.badge
  const ro = 0.62 * r
  const ri = Math.sqrt(Math.max(0, ro * ro - m.whiteArea / Math.PI))
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT[slot]}>
      <g transform={`translate(${m.candle.x} ${m.candle.y}) scale(${m.candle.scale})`}>
        {DEPOSIT_NEUTRAL_CANDLE_TRIO.map(([x, y, w, h, rx, fill]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={rx} fill={fill} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r} fill={DEPOSIT_NEUTRAL_BADGE_BLUE} />
      <circle cx={cx} cy={cy} r={(ro + ri) / 2} fill="none" stroke="#ffffff" strokeWidth={ro - ri} />
    </NeutralSvg>
  )
}

/** CTA 머리 자리: 얼굴 없는 두 색 타원(위 머리색 → 아래 피부색, 경계 높이 = 머리 면적비) */
function NeutralHead({ id, h }: { id: string; h: (typeof DEPOSIT_NEUTRAL_CTA_HEAD)[keyof typeof DEPOSIT_NEUTRAL_CTA_HEAD] }) {
  const split = (1 - capOffset(h.hairFrac)) / 2 // 타원 위끝 0 → 아래끝 1 에서 두 색 경계
  return (
    <g>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1={h.cy - h.ry} x2="0" y2={h.cy + h.ry} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={h.hair} />
          <stop offset={split - 0.03} stopColor={h.hair} />
          <stop offset={split + 0.03} stopColor={h.skin} />
          <stop offset="1" stopColor={h.skin} />
        </linearGradient>
      </defs>
      <ellipse cx={h.cx} cy={h.cy} rx={h.rx} ry={h.ry} fill={`url(#${id}h)`} />
    </g>
  )
}

/** '우리아이 통장 만들기' CTA 칸 44 — 기울인 파란 통장(예전 초안 도형) + 얼굴 없는 두 색 타원 */
export function DepositNeutralCtaKids() {
  const id = useSvgId()
  const s = DEPOSIT_NEUTRAL_CTA_ART_SHIFT.kids
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.cta}>
      <defs>
        <linearGradient id={`${id}c`} x1="20" y1="10.77" x2="18.94" y2="17.19" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2b3eca" />
          <stop offset="0.5" stopColor="#2b3fcb" />
          <stop offset="1" stopColor="#025efe" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="33.18" y1="0" x2="35.32" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#70baff" />
          <stop offset="1" stopColor="#a2b5f6" />
        </linearGradient>
      </defs>
      <g transform={`translate(${s.x} ${s.y})`}>
        <path d="M32.86 15.03 H34.05 A1.83 1.83 0 0 1 35.88 16.81 L36.31 32 H26.67 Z" fill="#324cd2" />
        <path d="M35 16.01 L36.03 32 H26.67 L32.5 22.87 Z" fill={`url(#${id}w)`} />
        <path d="M6.09 30.96 L31 34.81 L31 36.87 L8.79 33.27 Z" fill="#eef0fa" />
        <path d="M4.82 29.88 L31 33.92 L31 35.11 L6.52 31.33 Z" fill="#7fbcff" />
        <path
          d="M10.91 10.16 A0.89 0.89 0 0 1 11.93 9.44 L34.21 13.13 A1.46 1.46 0 0 1 35.34 15.07 L28.43 34.02 L5.07 30.41 Q10.41 22.03 11.63 13.65 H10.03 Q10.54 11.9 10.91 10.16 Z"
          fill={`url(#${id}c)`}
        />
        <path d="M10.12 13.35 H11.97 Q10.81 21.9 5.34 30.46 L2.88 30.08 A0.62 0.62 0 0 1 2.47 29.11 Q7.87 21.23 10.12 13.35 Z" fill="#417dfa" />
        <g fill="none" stroke="#0432f6" strokeWidth="1.17" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16.86 20.08 L15.41 26.7 L20.28 20.8 L18.95 27.3 L23.94 21.22" />
          <path d="M15.33 22.82 L22.83 24.22" />
        </g>
      </g>
      <NeutralHead id={id} h={DEPOSIT_NEUTRAL_CTA_HEAD.kids} />
    </NeutralSvg>
  )
}

/** 캔들 하나(초안 48 단위): 왼쪽 밝은 면 · 오른쪽 어두운 면 · 위 밝은 테 · 흰 심지 */
const KID_STOCK_CANDLES = [
  { x: 6.05, right: 13.56, split: 10.0, top: 17.92, bottom: 30.3, wick: 9.73, wickTop: 15.78, wickBottom: 32.78, light: '#2e9efd', dark: '#3d6ed5', rim: '#5fb0f6' },
  { x: 13.93, right: 21.3, split: 17.6, top: 10.2, bottom: 28.85, wick: 17.4, wickTop: 7.8, wickBottom: 31.06, light: '#ff5859', dark: '#c83c4a', rim: '#fd6a72' },
  { x: 21.4, right: 29.1, split: 25.3, top: 12.0, bottom: 27.6, wick: 25.07, wickTop: 10.18, wickBottom: 27.6, light: '#33a1fc', dark: '#4968c5', rim: '#6fb0ec' },
  { x: 29.17, right: 36.66, split: 33.2, top: 6.84, bottom: 27.6, wick: 32.87, wickTop: 4.64, wickBottom: 27.6, light: '#fe595a', dark: '#dc4545', rim: '#f2686c' },
] as const

/** '자녀를 위한 주식 계좌 만들기' CTA 칸 44 — 캔들스틱 4개(예전 초안 도형) + 얼굴 없는 두 색 타원 */
export function DepositNeutralCtaKidStock() {
  const id = useSvgId()
  const s = DEPOSIT_NEUTRAL_CTA_ART_SHIFT.kidStock
  const r = 0.5
  const rim = 0.62
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.cta}>
      <g transform={`translate(${s.x} ${s.y})`}>
        {KID_STOCK_CANDLES.map((c) => {
          const y0 = c.top + rim - 0.3
          return (
            <g key={c.x}>
              <rect x={c.wick - 0.6} y={c.wickTop} width="1.2" height={c.wickBottom - c.wickTop} rx="0.6" fill="#eceef4" />
              <path d={`M${c.x} ${y0} H${c.split + 0.3} V${c.bottom} H${c.x + r} A${r} ${r} 0 0 1 ${c.x} ${c.bottom - r} Z`} fill={c.light} />
              <path d={`M${c.split} ${y0} H${c.right} V${c.bottom - r} A${r} ${r} 0 0 1 ${c.right - r} ${c.bottom} H${c.split} Z`} fill={c.dark} />
              <path d={band(c.x, c.top, c.right - c.x, rim, r, 'top')} fill={c.rim} />
            </g>
          )
        })}
      </g>
      <NeutralHead id={id} h={DEPOSIT_NEUTRAL_CTA_HEAD.kidStock} />
    </NeutralSvg>
  )
}

/** 신한 주거래 우대통장 항목 칸 24 — 띠 있는 파란 통장 판 + (머리글자 대신) 같은 흰 면적의 가로 알약 */
export function DepositNeutralMainBank() {
  const k = DEPOSIT_NEUTRAL_MAIN_BANK_MARK
  const a = Math.PI / 4 - 1 // 알약 넓이 = w·h − (4−π)(h/2)²
  const h = (-k.width + Math.sqrt(k.width * k.width + 4 * a * k.area)) / (2 * a)
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.item}>
      <BandedPlate p={DEPOSIT_NEUTRAL_PLATE.mainBank} />
      <rect x={k.cx - k.width / 2} y={k.cy - h / 2} width={k.width} height={h} rx={h / 2} fill={k.fill} />
    </NeutralSvg>
  )
}

/** 신한 나라사랑 통장 항목 칸 24 — 원을 곧은 현으로 나눈 빨강·파랑 두 면(빨강 면적비·방향 = 원본) */
export function DepositNeutralTaegeuk() {
  const t = DEPOSIT_NEUTRAL_TAEGEUK
  const th = (t.redNormalDeg * Math.PI) / 180
  const d = t.r * capOffset(t.redFrac)
  const hw = Math.sqrt(t.r * t.r - d * d)
  const nx = Math.cos(th)
  const ny = Math.sin(th)
  const mx = t.cx + d * nx
  const my = t.cy + d * ny
  const p1 = [mx - hw * ny, my + hw * nx]
  const p2 = [mx + hw * ny, my - hw * nx]
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.item}>
      <circle cx={t.cx} cy={t.cy} r={t.r} fill={t.blue} />
      <path d={`M${p1[0]} ${p1[1]} A${t.r} ${t.r} 0 0 0 ${p2[0]} ${p2[1]} Z`} fill={t.red} />
    </NeutralSvg>
  )
}

/** 신한 MY 주니어통장 항목 칸 24 — 얼굴 없는 사람 그림(머리 반타원 · 얼굴 타원 · 두 톤 몸 판) + 초록 타원 */
export function DepositNeutralJunior() {
  const j = DEPOSIT_NEUTRAL_JUNIOR
  const b = j.body
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.item}>
      <path d={`M${b.x0} ${b.y1} V${b.y0 + b.shoulder} A${b.shoulder} ${b.shoulder} 0 0 1 ${b.x0 + b.shoulder} ${b.y0} H${b.x1} V${b.y1} Z`} fill={b.fill} />
      <rect x={j.bodyLight.x0} y={b.y0} width={b.x1 - j.bodyLight.x0} height={b.y1 - b.y0} fill={j.bodyLight.fill} />
      <ellipse cx={j.face.cx} cy={j.face.cy} rx={j.face.rx} ry={j.face.ry} fill={j.face.fill} />
      <path d={`M${j.hair.cx - j.hair.rx} ${j.hair.cy} A${j.hair.rx} ${j.hair.ry} 0 0 1 ${j.hair.cx + j.hair.rx} ${j.hair.cy} Z`} fill={j.hair.fill} />
      <ellipse
        cx={j.candy.cx}
        cy={j.candy.cy}
        rx={j.candy.rx}
        ry={j.candy.ry}
        transform={`rotate(${j.candy.rotate} ${j.candy.cx} ${j.candy.cy})`}
        fill={j.candy.fill}
      />
    </NeutralSvg>
  )
}

/** 신한투자증권 증권거래예금(FNA) 항목 칸 24 — 띠 있는 파란 카드 + 흰 원 + (로고 대신) 같은 면적의 파란 점 */
export function DepositNeutralFna() {
  const c = DEPOSIT_NEUTRAL_FNA_COIN
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.item}>
      <BandedPlate p={DEPOSIT_NEUTRAL_PLATE.fna} />
      <circle cx={c.cx} cy={c.cy} r={c.r} fill={c.fill} />
      <circle cx={c.dot.cx} cy={c.dot.cy} r={Math.sqrt(c.dot.area / Math.PI)} fill={c.dot.fill} />
    </NeutralSvg>
  )
}

/** 신한 창업진흥원 스타트업 통장 항목 칸 24 — 흰 원판 + (제3자 로고 대신) 4색 점 */
export function DepositNeutralStartup() {
  const s = DEPOSIT_NEUTRAL_STARTUP
  const k = s.r / s.draftR
  return (
    <NeutralSvg size={DEPOSIT_NEUTRAL_SLOT.item}>
      <circle cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} />
      {s.dots.map((d) => (
        <circle key={d.fill} cx={s.cx + d.dx * k} cy={s.cy + d.dy * k} r={d.r * k} fill={d.fill} />
      ))}
    </NeutralSvg>
  )
}
