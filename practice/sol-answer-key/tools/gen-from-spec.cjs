#!/usr/bin/env node
// spec/*.assets.json → frontend/src/SolArt.ts (그림 에셋 표) — woori-answer-key/tools/gen-from-spec.cjs 의 에셋 표 부분을
// sol 용으로 옮긴 것 (코드 공유 없음).
//
//   node tools/gen-from-spec.cjs                    # SolArt.ts 생성 (+ 파일 존재·크기 검사, 문제 있으면 경고)
//   node tools/gen-from-spec.cjs --check            # 쓰지 않고 검사만: 스펙 규칙, 파일 존재·크기, 남는 파일, SolArt.ts 가 최신인지
//   --root DIR        spec/ 가 있는 폴더 (기본: 이 파일의 ../)
//   --frontend DIR    frontend 폴더 (기본: SOL_FRONTEND > <root>/frontend) — 작업 복사본(wt/<이름>)에 바로 쓸 때
//   --spec FILE       이 스펙만 (여러 번 가능; 기본: <root>/spec/*.assets.json 중 "selftest": true 가 아닌 것 전부)
//   --group NAME      = --spec <root>/spec/NAME.assets.json (여러 번 가능)
//   --selftest        "selftest": true 스펙도 넣는다 (도구 시험용 — 앱 커밋에는 넣지 않는다)
//
// 단위: frame px = 영상 576x1280 (화면 절대), CSS px = frame / 1.6 (가로·세로 같음). 스펙은 frameBox 또는 cssBox.
// 파일 크기 규칙 (PNG):
//   crop     src = frame px 1:1 = (round(frame w), round(frame h)),  hq = (ceil(css w × 4), ceil(css h × 4))
//   neutral  src·hq 는 손으로 만든 파일 — PNG 면 가로세로 비가 상자와 2% 안, 크기 ≥ 1:1 크기. SVG 는 크기 검사 없음.
//   svg      SVG 파일, 크기 검사 없음.
// 이 스크립트는 spec/ 의 숫자와 public/ 파일 머리(IHDR·tEXt)만 읽는다 (영상·개인정보 없음).
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const SCALE = 1.6
const HQ_PER_CSS = 4
const FRAME_W = 576
const FRAME_H = 1280
const KINDS = ['crop', 'neutral', 'svg']
const CATEGORIES = ['logo', 'card', 'promo', 'character', 'brand-other']
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

const argv = process.argv.slice(2)
const argAll = (k) => argv.flatMap((v, i) => (v === k && argv[i + 1] ? [argv[i + 1]] : []))
const argOf = (k) => argAll(k)[0]
const ROOT = path.resolve(argOf('--root') || path.dirname(__dirname))
const FRONTEND = path.resolve(argOf('--frontend') || process.env.SOL_FRONTEND || path.join(ROOT, 'frontend'))
const PUBLIC = path.join(FRONTEND, 'public')
const OUT_TS = path.join(FRONTEND, 'src', 'SolArt.ts')
const CHECK = argv.includes('--check')
const SELFTEST = argv.includes('--selftest')
const GROUP_ARGS = argAll('--group')
const SPEC_ARGS = [...new Set([...argAll('--spec').map((p) => path.resolve(p)), ...GROUP_ARGS.map((g) => path.join(ROOT, 'spec', `${g}.assets.json`))])]

const r4 = (v) => Math.round(v * 1e4) / 1e4
const q = (s) => JSON.stringify(s)
/** TS 문자열 리터럴 (작은따옴표 — 앱 코드 관례) */
const sq = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
const relRoot = (p) => path.relative(ROOT, p).split(path.sep).join('/')

/* ───────────────────────── PNG 머리 ───────────────────────── */

/** PNG → { w, h, alpha, text: {keyword: value} } (IHDR + tEXt 만 읽는다) */
function pngInfo(file) {
  const buf = fs.readFileSync(file)
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error(`PNG 아님: ${file}`)
  const info = { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), alpha: buf[25] === 4 || buf[25] === 6, text: {} }
  let off = 8
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off)
    const type = buf.toString('latin1', off + 4, off + 8)
    if (type === 'tEXt' || type === 'iTXt') {
      const body = buf.subarray(off + 8, off + 8 + len)
      const z = body.indexOf(0)
      const key = body.toString('latin1', 0, z)
      if (type === 'tEXt') info.text[key] = body.toString('latin1', z + 1)
      else {
        // iTXt: keyword\0 flag method lang\0 transkw\0 text(utf-8)
        let p = z + 3
        p = body.indexOf(0, p) + 1
        p = body.indexOf(0, p) + 1
        info.text[key] = body.toString('utf8', p)
      }
    }
    if (type === 'IEND') break
    off += 12 + len
  }
  return info
}

/* ───────────────────────── 스펙 ───────────────────────── */

function asBox(b, where) {
  let v
  if (Array.isArray(b) && b.length === 4) v = b
  else if (b && typeof b === 'object') v = [b.x, b.y, b.w, b.h]
  if (!v || !v.every((n) => typeof n === 'number' && Number.isFinite(n))) throw new Error(`${where}: 상자는 [x,y,w,h] 또는 {x,y,w,h} 숫자: ${q(b)}`)
  return v
}

function listSpecFiles() {
  if (SPEC_ARGS.length) return SPEC_ARGS
  const dir = path.join(ROOT, 'spec')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.assets.json'))
    .sort()
    .map((f) => path.join(dir, f))
}

/** 스펙 하나 읽고 규칙 검사 → { file, group, selftest, assets:[정규화된 항목] } */
function loadSpec(file) {
  const base = path.basename(file)
  if (!base.endsWith('.assets.json')) throw new Error(`${base}: 이름이 <group>.assets.json 이어야 한다`)
  const stem = base.slice(0, -'.assets.json'.length)
  let d
  try {
    d = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (e) {
    throw new Error(`${base}: JSON 읽기 실패: ${e.message}`)
  }
  if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.assets)) throw new Error(`${base}: 최상위는 { "group", "assets": [...] } 객체`)
  if (d.group !== stem) throw new Error(`${base}: group 은 파일 이름과 같아야 한다 ('${stem}')`)
  if (!NAME_RE.test(stem)) throw new Error(`${base}: group 이름은 kebab-case (소문자·숫자·하이픈)`)
  const seen = new Set()
  const assets = d.assets.map((a) => {
    const where = `${base} ${q(a && a.name)}`
    if (!a || typeof a.name !== 'string' || !NAME_RE.test(a.name)) throw new Error(`${where}: name 은 kebab-case (소문자·숫자·하이픈)`)
    if (seen.has(a.name)) throw new Error(`${where}: 같은 name 이 두 번`)
    seen.add(a.name)
    if (!KINDS.includes(a.kind)) throw new Error(`${where}: kind 는 ${KINDS.join(' | ')}`)
    if (('frameBox' in a) === ('cssBox' in a)) throw new Error(`${where}: frameBox(frame px) 와 cssBox(CSS px) 중 정확히 하나`)
    const frame = 'frameBox' in a ? asBox(a.frameBox, where) : asBox(a.cssBox, where).map((v) => v * SCALE)
    const [fx, fy, fw, fh] = frame
    if (fw <= 0 || fh <= 0 || fx < 0 || fy < 0 || fx + fw > FRAME_W + 1e-6 || fy + fh > FRAME_H + 1e-6)
      throw new Error(`${where}: 상자가 화면(576x1280 frame px) 밖: ${q(frame)}`)
    if (typeof a.notes !== 'string' || a.notes.trim().length < 10) throw new Error(`${where}: notes 에 근거(프레임 초·측정값)를 적는다`)
    if (a.kind === 'crop') {
      if (!a.ref) throw new Error(`${where}: crop 은 ref(정지 구간 {t0,t1} | {i0,i1} | 그 목록) 필요`)
      if (a.mask) throw new Error(`${where}: crop 은 mask:true 불가 — 로고·카드·프로모·캐릭터는 kind:'neutral'`)
    }
    if (a.kind === 'neutral') {
      if (a.mask !== true) throw new Error(`${where}: neutral 은 mask:true 필수`)
      if (!CATEGORIES.includes(a.category)) throw new Error(`${where}: neutral 의 category 는 ${CATEGORIES.join(' | ')}`)
    }
    if (a.usedIn !== undefined && !Array.isArray(a.usedIn)) throw new Error(`${where}: usedIn 은 배열`)
    const ext = a.kind === 'svg' ? '.svg' : '.png'
    const src = a.file || `sol/${stem}/${a.name}${ext}`
    if (!src.startsWith(`sol/${stem}/`)) throw new Error(`${where}: file 은 'sol/${stem}/…' 여야 한다: ${src}`)
    if (a.kind === 'svg' && !src.endsWith('.svg')) throw new Error(`${where}: svg 의 file 은 .svg`)
    if (a.kind === 'crop' && !src.endsWith('.png')) throw new Error(`${where}: crop 의 file 은 .png`)
    let hq = null
    if (a.kind === 'crop') hq = a.hq === false ? null : typeof a.hq === 'string' ? a.hq : src.replace(/\.png$/, '.hq.png')
    else if (typeof a.hq === 'string') hq = a.hq
    if (hq && !hq.startsWith(`sol/${stem}/`)) throw new Error(`${where}: hq 는 'sol/${stem}/…' 여야 한다: ${hq}`)
    const css = frame.map((v) => r4(v / SCALE))
    return {
      key: `${stem}.${a.name}`,
      name: a.name,
      kind: a.kind,
      src,
      hq,
      frame: frame.map(r4),
      css,
      mask: a.kind === 'neutral' ? true : Boolean(a.mask),
      category: a.category || null,
    }
  })
  return { file, base, group: stem, selftest: Boolean(d.selftest), assets }
}

/* ───────────────────────── TS 생성 ───────────────────────── */

const fmtBox = (b) => `{ x: ${b[0]}, y: ${b[1]}, w: ${b[2]}, h: ${b[3]} }`

function renderTs(specs) {
  const all = specs.flatMap((s) => s.assets)
  const sources = specs.map((s) => `spec/${s.base}`).join(', ') || '(없음)'
  const L = []
  L.push('// ⚠️ 자동 생성 파일 — 직접 고치지 말고 spec/*.assets.json 을 고친 뒤 `node tools/gen-from-spec.cjs` 를 다시 실행한다.')
  L.push('//')
  L.push("// SolArt — 그림 에셋 표 (키 '<group>.<name>' → 파일·상자). 규칙·명령은 spec/README.md.")
  L.push("//   kind 'crop'    영상 정지 구간 채널별 중앙값에서 자른 일반 아이콘·UI 그림 (tools/sol_crop.py).")
  L.push('//                  src = frame px 1:1 PNG, hq = CSS × 4 기기 px PNG (초해상 + 역투영 — DPR 2·3 에서 선명).')
  L.push("//   kind 'neutral' 로고·카드 앞면·배너/프로모·캐릭터 자리의 손으로 만든 중립 대체 — mask: true (비교에서 뺀다).")
  L.push("//   kind 'svg'     손으로 그린 SVG.")
  L.push('//   css = 기준 프레임에서 그 그림이 놓인 화면 절대 상자 (CSS px, 360x800 = frame px / 1.6). 그리는 크기는 css.w × css.h.')
  L.push('//   비교 하네스(Playwright 360x800 DSF 2)에서 <img> 의 left/top/width/height 는 정수 CSS px 로 반올림되어 그려진다(실측) —')
  L.push('//   소수 상자는 solArtImg(exact, 기본)로 놓는다: 정수 상자 + transform(translate·scale) 보정.')
  L.push(`// 원본 표: ${sources}`)
  L.push("import type { CSSProperties, ImgHTMLAttributes } from 'react'")
  L.push('')
  L.push("export type SolArtKind = 'crop' | 'neutral' | 'svg'")
  L.push('')
  L.push('export interface SolArtBox {')
  L.push('  readonly x: number')
  L.push('  readonly y: number')
  L.push('  readonly w: number')
  L.push('  readonly h: number')
  L.push('}')
  L.push('')
  L.push('export interface SolArtEntry {')
  L.push("  /** public/ 아래 경로 (BASE_URL 기준). crop 은 frame px 1:1 PNG */")
  L.push('  readonly src: string')
  L.push('  /** 선명한 판 (CSS × 4 기기 px). 없으면 null */')
  L.push('  readonly hq: string | null')
  L.push('  /** 기준 프레임에서의 화면 절대 상자 (CSS px) */')
  L.push('  readonly css: SolArtBox')
  L.push('  /** true = 비교에서 빼는 칸 (중립 대체) */')
  L.push('  readonly mask: boolean')
  L.push('  readonly kind: SolArtKind')
  L.push('}')
  L.push('')
  L.push('export const SOL_ART = {')
  for (const a of all) {
    L.push(`  ${sq(a.key)}: { src: ${sq(a.src)}, hq: ${a.hq ? sq(a.hq) : 'null'}, css: ${fmtBox(a.css)}, mask: ${a.mask}, kind: ${sq(a.kind)} },`)
  }
  L.push('} as const satisfies Readonly<Record<string, SolArtEntry>>')
  L.push('')
  L.push('export type SolArtKey = keyof typeof SOL_ART')
  L.push('')
  L.push('/** mask: true 인 칸 — 비교 도구가 뺄 상자 (기준 프레임 자리, CSS px). exclude 는 overlay_diff.py --exclude-css 값 그대로.')
  L.push(' *  스크롤로 자리가 바뀌는 화면에서는 DOM 의 [data-sol-art-mask] 요소 상자를 쓰는 편이 정확하다 (solArtImg 가 붙인다). */')
  L.push('export const SOL_ART_MASKS: readonly { readonly key: string; readonly css: SolArtBox; readonly exclude: string }[] = [')
  for (const a of all.filter((x) => x.mask)) {
    const [x, y, w, h] = a.css
    L.push(`  { key: ${sq(a.key)}, css: ${fmtBox(a.css)}, exclude: ${sq(`${x},${y},${r4(x + w)},${r4(y + h)}`)} },`)
  }
  L.push(']')
  L.push('')
  L.push('/** 키 → 항목 (표가 비어 SolArtKey 가 never 여도 타입이 무너지지 않게 넓힌 보기) */')
  L.push('const ART: Readonly<Record<string, SolArtEntry>> = SOL_ART')
  L.push('')
  L.push('export function hasSolArt(key: string): key is SolArtKey {')
  L.push('  return Object.prototype.hasOwnProperty.call(ART, key)')
  L.push('}')
  L.push('')
  L.push('export function solArt(key: SolArtKey): SolArtEntry {')
  L.push('  return ART[key]')
  L.push('}')
  L.push('')
  L.push("/** 그림 URL. 기본 'hq'(있으면 선명한 판, 없으면 src) · 'src' 는 frame px 1:1 판 (영상과 화소 비교·디버그용). */")
  L.push("export function artSrc(key: SolArtKey, which: 'hq' | 'src' = 'hq'): string {")
  L.push('  const a = ART[key]')
  L.push("  return import.meta.env.BASE_URL + (which === 'hq' && a.hq ? a.hq : a.src)")
  L.push('}')
  L.push('')
  L.push('export type SolArtImgProps = ImgHTMLAttributes<HTMLImageElement> & {')
  L.push("  'data-sol-art': string")
  L.push("  'data-sol-art-mask'?: 'true'")
  L.push('}')
  L.push('')
  L.push('export interface SolArtImgOptions {')
  L.push('  /** 부모 상자의 화면 절대 CSS 좌표 — 주면 position:absolute 로 css 상자 자리에 놓는다 (부모는 position:relative) */')
  L.push('  readonly origin?: { readonly x: number; readonly y: number }')
  L.push("  /** 'hq'(기본, 선명한 판) | 'src'(frame px 1:1 판) */")
  L.push("  readonly which?: 'hq' | 'src'")
  L.push('  /** 기본 true — 소수 위치·크기를 transform 으로 정확히. false 면 소수 그대로 (Chromium 이 정수 CSS px 로 반올림해 그린다) */')
  L.push('  readonly exact?: boolean')
  L.push('}')
  L.push('')
  L.push('/**')
  L.push(' * <img {...solArtImg(key)} /> 용 속성 — src(artSrc) · alt="" · draggable=false · data-sol-art(키) · data-sol-art-mask(mask 칸) · style.')
  L.push(' * Chromium 실측(spec/README.md 자체 시험): 그림의 left/top/width/height 는 정수 CSS px 로 반올림되어 그려진다')
  L.push(' * (Playwright 360x800 DSF 2: y 42.69 → 43, 94.66 → 95, x 308.25 → 308). 그래서 exact(기본)면 크기를 정수 CSS px 로 두고 남는')
  L.push(' * 소수 크기는 scale(), origin 을 주면 left/top 을 정수로 내리고 남는 소수 위치는 translate() 로 준다 (transform 은 반올림되지 않음).')
  L.push(' * origin 이 없으면 흐름 배치(슬롯이 자리를 정함) — 크기만 맞춘다. 부모가 소수 위치면 그 반올림은 부모 몫으로 남는다.')
  L.push(' */')
  L.push('export function solArtImg(key: SolArtKey, opts: SolArtImgOptions = {}): SolArtImgProps {')
  L.push("  const { origin, which = 'hq', exact = true } = opts")
  L.push('  const a = ART[key]')
  L.push('  const r4 = (v: number) => Math.round(v * 1e4) / 1e4')
  L.push('  const w = exact ? Math.max(1, Math.round(a.css.w)) : a.css.w')
  L.push('  const h = exact ? Math.max(1, Math.round(a.css.h)) : a.css.h')
  L.push('  const style: CSSProperties = { width: w, height: h }')
  L.push('  let tx = 0')
  L.push('  let ty = 0')
  L.push('  if (origin) {')
  L.push('    const left = r4(a.css.x - origin.x)')
  L.push('    const top = r4(a.css.y - origin.y)')
  L.push("    style.position = 'absolute'")
  L.push('    style.left = exact ? Math.floor(left) : left')
  L.push('    style.top = exact ? Math.floor(top) : top')
  L.push('    if (exact) {')
  L.push('      tx = r4(left - Math.floor(left))')
  L.push('      ty = r4(top - Math.floor(top))')
  L.push('    }')
  L.push('  }')
  L.push('  const sx = r4(a.css.w / w)')
  L.push('  const sy = r4(a.css.h / h)')
  L.push('  if (tx !== 0 || ty !== 0 || sx !== 1 || sy !== 1) {')
  L.push("    style.transformOrigin = '0 0'")
  L.push('    style.transform = `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})`')
  L.push('  }')
  L.push("  const props: SolArtImgProps = { src: artSrc(key, which), alt: '', draggable: false, 'data-sol-art': key, style }")
  L.push("  if (a.mask) props['data-sol-art-mask'] = 'true'")
  L.push('  return props')
  L.push('}')
  L.push('')
  return L.join('\n')
}

/* ───────────────────────── 검사 ───────────────────────── */

function expectSizes(a) {
  const [, , fw, fh] = a.frame
  const one = [Math.max(1, Math.round(fw)), Math.max(1, Math.round(fh))]
  const hq = [Math.ceil((fw / SCALE) * HQ_PER_CSS - 1e-6), Math.ceil((fh / SCALE) * HQ_PER_CSS - 1e-6)]
  return { one, hq }
}

function checkFiles(specs) {
  const errs = []
  const warns = []
  const referenced = new Set()
  for (const s of specs) {
    for (const a of s.assets) {
      const { one, hq } = expectSizes(a)
      for (const [rel, tag] of [
        [a.src, 'src'],
        [a.hq, 'hq'],
      ]) {
        if (!rel) continue
        referenced.add(rel)
        const abs = path.join(PUBLIC, rel)
        if (!fs.existsSync(abs)) {
          errs.push(`${a.key}: ${rel} 없음${a.kind === 'crop' ? ` — python -I tools/sol_crop.py --group ${s.group} --only ${a.name}` : ''}`)
          continue
        }
        if (!rel.endsWith('.png')) continue
        const info = pngInfo(abs)
        if (a.kind === 'crop') {
          const want = tag === 'src' ? one : hq
          if (info.w !== want[0] || info.h !== want[1]) errs.push(`${a.key}: ${rel} 크기 ${info.w}x${info.h} ≠ 기대 ${want[0]}x${want[1]}`)
          let meta = null
          try {
            meta = JSON.parse(info.text['sol-crop'] || 'null')
          } catch {
            meta = null
          }
          if (!meta) errs.push(`${a.key}: ${rel} 에 tEXt sol-crop 없음 (sol_crop.py 로 만든 파일이 아님)`)
          else {
            if (meta.key !== a.key) errs.push(`${a.key}: ${rel} 은 ${meta.key} 로 만든 파일`)
            const same = Array.isArray(meta.frameBox) && meta.frameBox.every((v, i) => Math.abs(v - a.frame[i]) < 1e-3)
            if (!same) errs.push(`${a.key}: ${rel} 의 frameBox ${q(meta.frameBox)} ≠ 스펙 ${q(a.frame)} — sol_crop.py 다시`)
            if (tag === 'hq' && meta.upscaler === 'lanczos') warns.push(`${a.key}: ${rel} 은 초해상 없이 Lanczos 대체로 만든 판`)
          }
        } else {
          const ar = a.frame[2] / a.frame[3]
          if (Math.abs(info.w / info.h / ar - 1) > 0.02) errs.push(`${a.key}: ${rel} 가로세로 비 ${(info.w / info.h).toFixed(3)} ≠ 상자 ${ar.toFixed(3)}`)
          if (info.w < one[0] - 1 || info.h < one[1] - 1) errs.push(`${a.key}: ${rel} ${info.w}x${info.h} 이 1:1 크기 ${one.join('x')} 보다 작다`)
        }
      }
    }
  }
  // 스펙에 있는 그룹 폴더에 남는 파일
  for (const g of new Set(specs.map((s) => s.group))) {
    const dir = path.join(PUBLIC, 'sol', g)
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir)) {
      const rel = `sol/${g}/${f}`
      if (!referenced.has(rel)) errs.push(`남는 파일: public/${rel} (스펙에 없음 — 지우거나 스펙에 넣는다)`)
    }
  }
  return { errs, warns }
}

/* ───────────────────────── main ───────────────────────── */

function main() {
  let specs
  try {
    specs = listSpecFiles().map(loadSpec)
  } catch (e) {
    console.error(`[gen] 스펙 오류: ${e.message}`)
    process.exit(1)
  }
  const skipped = specs.filter((s) => s.selftest && !SELFTEST && !SPEC_ARGS.length)
  specs = specs.filter((s) => !skipped.includes(s))
  const seen = new Map()
  for (const s of specs)
    for (const a of s.assets) {
      if (seen.has(a.key)) {
        console.error(`[gen] 키 충돌: ${a.key} (${seen.get(a.key)} / ${s.base})`)
        process.exit(1)
      }
      seen.set(a.key, s.base)
    }
  const ts = renderTs(specs)
  const { errs, warns } = checkFiles(specs)
  const n = specs.reduce((k, s) => k + s.assets.length, 0)
  for (const s of skipped) console.log(`[gen] 건너뜀 (selftest): spec/${s.base} — --selftest 로 넣는다`)
  for (const w of warns) console.log(`WARN ${w}`)

  if (CHECK) {
    if (!fs.existsSync(OUT_TS)) errs.push(`${OUT_TS} 없음 — node tools/gen-from-spec.cjs`)
    else if (fs.readFileSync(OUT_TS, 'utf8') !== ts) errs.push(`${OUT_TS} 가 스펙과 다르다(손으로 고쳤거나 스펙이 바뀜) — node tools/gen-from-spec.cjs`)
    for (const e of errs) console.log(`FAIL ${e}`)
    console.log(`[gen --check] 스펙 ${specs.length}개 · 에셋 ${n}개 · 실패 ${errs.length} · 경고 ${warns.length}`)
    process.exit(errs.length ? 1 : 0)
  }
  if (!fs.existsSync(path.dirname(OUT_TS))) {
    console.error(`[gen] ${path.dirname(OUT_TS)} 가 없다 — --frontend 를 확인`)
    process.exit(1)
  }
  const prev = fs.existsSync(OUT_TS) ? fs.readFileSync(OUT_TS, 'utf8') : null
  if (prev !== ts) fs.writeFileSync(OUT_TS, ts)
  console.log(`[gen] ${prev === ts ? '그대로' : '씀'}: ${OUT_TS} (스펙 ${specs.length}개 · 에셋 ${n}개, 원본 ${relRoot(path.join(ROOT, 'spec'))})`)
  for (const e of errs) console.log(`WARN ${e}`)
  if (errs.length) console.log(`[gen] 파일 문제 ${errs.length}개 — --check 는 실패한다`)
}

main()
