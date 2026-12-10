#!/usr/bin/env node
// 탭 상태 스크린샷 + 영상 기준 프레임 겹쳐보기 — spec/product-<탭>.states.json 을 읽어 상태마다 앱을 그 상태로 만들고(라우트 ·
// 스크롤 · 클릭 · 대기 · 캐러셀 넘김 …) 360x800 @ DSF 2 로 찍은 뒤, 같은 시각의 영상 기준 프레임(정지 구간 중앙값 또는 한 장)과
// tools/sol_tab_cmp.py 로 비교한다(상태별 정렬 오차 추정 · 평균 차 · 임계 초과 % JSON + side/blend/heat PNG).
// 형식·예시는 spec/README.md 8절.
//
//   BASE=http://localhost:5391 NODE_PATH="$(npm root -g)" node tools/sol_tab_shots.cjs --spec spec/product-deposit.states.json --out <폴더>
//   --only <상태 이름>     그 상태만 (여러 번 가능)
//   --no-compare          스크린샷·DOM 정보만 (영상 비교 안 함 — 파이썬·영상 없이)
//   --python <명령>        기본 'python' (python3 는 쓰지 않는다)
//   --frames-dir <폴더>    't' 기준 프레임을 찾을 t_XXX.X.png 폴더 (기본 SOL_FRAMES; 없으면 영상에서 한 장)
//   BASE                  앱 주소 (기본 http://localhost:5173). 스펙의 route 앞에 붙는다.
// 출력(<out>/): <상태>.png(스크린샷) · <상태>_ref.png · _side.png · _blend.png · _heat.png · <상태>.json · job.json · summary.json
// 마스크(비교에서 뺌, CSS px): 상태바(0–24, statusBar:false 로 끔) · 화면 안 [data-sol-art-mask] 요소 상자(SolArt neutral 칸 — 스크롤
// 자리 그대로) · 상태의 mask 상자 · maskSelectors 요소 상자 · artMasks:true 면 SolArt.ts 의 SOL_ART_MASKS(기준 프레임 자리).
// Playwright: 브라우저 하나, 상태마다 새 페이지(360x800, deviceScaleFactor 2), 끝나면 닫는다.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const argv = process.argv.slice(2)
const argAll = (k) => argv.flatMap((v, i) => (v === k && argv[i + 1] ? [argv[i + 1]] : []))
const argOf = (k) => argAll(k)[0]
const SPEC = argOf('--spec')
const OUT = argOf('--out')
const ONLY = new Set(argAll('--only'))
const NO_COMPARE = argv.includes('--no-compare')
const PYTHON = argOf('--python') || 'python'
const FRAMES_DIR = argOf('--frames-dir') || process.env.SOL_FRAMES || null
const BASE = (process.env.BASE || 'http://localhost:5173').replace(/\/$/, '')
const TOOLS = __dirname
const ROOT = path.dirname(TOOLS)
const SCROLLER = '.sol-tab-layout__body'
const STATUS_BAR_H = 24

if (!SPEC || !OUT) {
  console.error('사용: BASE=http://localhost:<포트> node tools/sol_tab_shots.cjs --spec spec/product-<탭>.states.json --out <폴더>')
  process.exit(2)
}

/* ───────────────────────── 스펙 ───────────────────────── */

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ACTIONS = ['click', 'clickText', 'scrollTop', 'scrollBy', 'align', 'wait', 'tick', 'swipe', 'carousel', 'waitFor', 'eval']

function isRect(r) {
  return Array.isArray(r) && r.length === 4 && r.every((v) => typeof v === 'number' && Number.isFinite(v)) && r[2] > r[0] && r[3] > r[1]
}

function loadSpec(file) {
  const d = JSON.parse(fs.readFileSync(file, 'utf8'))
  const where = path.basename(file)
  if (!d || typeof d !== 'object' || !Array.isArray(d.states)) throw new Error(`${where}: 최상위는 { "tab", "route", "states": [...] }`)
  const seen = new Set()
  for (const s of d.states) {
    const w = `${where} ${JSON.stringify(s && s.name)}`
    if (!s || typeof s.name !== 'string' || !NAME_RE.test(s.name)) throw new Error(`${w}: name 은 kebab-case`)
    if (seen.has(s.name)) throw new Error(`${w}: 같은 name 이 두 번`)
    seen.add(s.name)
    if (!s.route && !d.route) throw new Error(`${w}: route 가 없다(상태 또는 최상위)`)
    if (!s.ref && !NO_COMPARE) throw new Error(`${w}: ref(기준 프레임)가 없다 — {i0,i1} · {t0,t1} · [구간…] · {t} · {i} · {png}`)
    if (typeof s.notes !== 'string' || s.notes.trim().length < 10) throw new Error(`${w}: notes 에 근거(영상 초·화면 상태)를 적는다`)
    for (const r of s.mask || []) if (!isRect(r)) throw new Error(`${w}: mask 는 CSS [x0,y0,x1,y1] 목록: ${JSON.stringify(r)}`)
    for (const [k, r] of Object.entries(s.regions || {})) if (!isRect(r)) throw new Error(`${w}: regions.${k} 는 CSS [x0,y0,x1,y1]`)
    for (const a of s.actions || []) {
      const keys = Object.keys(a).filter((k) => ACTIONS.includes(k))
      if (keys.length !== 1) throw new Error(`${w}: 동작은 ${ACTIONS.join(' | ')} 중 하나씩: ${JSON.stringify(a)}`)
    }
  }
  return d
}

/** SolArt.ts 의 SOL_ART_MASKS (기준 프레임 자리) — artMasks: true 일 때만 */
function artMasks() {
  const f = path.join(ROOT, 'frontend', 'src', 'SolArt.ts')
  if (!fs.existsSync(f)) return []
  const txt = fs.readFileSync(f, 'utf8')
  const out = []
  for (const m of txt.matchAll(/\{ key: '([^']+)', css: \{[^}]*\}, exclude: '([^']+)' \}/g)) out.push({ key: m[1], rect: m[2].split(',').map(Number) })
  return out
}

/* ───────────────────────── 동작 ───────────────────────── */

async function scroller(page) {
  const h = await page.$(SCROLLER)
  if (!h) throw new Error(`스크롤 컨테이너 ${SCROLLER} 가 없다`)
  return h
}

async function setScrollTop(page, v) {
  await scroller(page)
  return page.evaluate(
    ([sel, v]) => {
      const el = document.querySelector(sel)
      el.scrollTop = v
      return el.scrollTop
    },
    [SCROLLER, v],
  )
}

/** 요소 윗변(또는 아랫변·가운데)이 화면 CSS y 에 오도록 스크롤 컨테이너를 정수 px 로 굴린다 */
async function align(page, a) {
  const sel = a.align
  const at = a.at || 'top'
  return page.evaluate(
    ([scSel, sel, y, at, nth]) => {
      const sc = document.querySelector(scSel)
      const el = document.querySelectorAll(sel)[nth || 0]
      if (!el) return { error: `align: ${sel} 없음` }
      const r = el.getBoundingClientRect()
      const cur = at === 'bottom' ? r.bottom : at === 'center' ? (r.top + r.bottom) / 2 : r.top
      sc.scrollTop = Math.round(sc.scrollTop + (cur - y))
      const r2 = el.getBoundingClientRect()
      return { scrollTop: sc.scrollTop, top: r2.top, bottom: r2.bottom }
    },
    [SCROLLER, sel, a.y, at, a.nth],
  )
}

async function swipe(page, sel, dx, nth = 0) {
  const els = await page.$$(sel)
  const el = els[nth]
  if (!el) throw new Error(`swipe: ${sel} 없음`)
  const b = await el.boundingBox()
  const x = b.x + b.width / 2
  const y = b.y + b.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  const steps = 8
  for (let i = 1; i <= steps; i++) await page.mouse.move(x + (dx * i) / steps, y)
  await page.mouse.up()
}

async function runAction(page, a, log) {
  if ('click' in a) {
    const els = await page.$$(a.click)
    const el = els[a.nth || 0]
    if (!el) throw new Error(`click: ${a.click} 없음`)
    await el.click({ force: true })
  } else if ('clickText' in a) {
    await page.getByText(a.clickText, { exact: true }).nth(a.nth || 0).click({ force: true })
  } else if ('scrollTop' in a) {
    log.push({ scrollTop: await setScrollTop(page, a.scrollTop) })
  } else if ('scrollBy' in a) {
    const cur = await page.evaluate((s) => document.querySelector(s).scrollTop, SCROLLER)
    log.push({ scrollTop: await setScrollTop(page, cur + a.scrollBy) })
  } else if ('align' in a) {
    const r = await align(page, a)
    if (r.error) throw new Error(r.error)
    log.push({ align: a.align, ...r })
  } else if ('wait' in a) {
    await page.waitForTimeout(a.wait)
  } else if ('tick' in a) {
    // clock: true 인 상태에서만 — 가짜 시계를 앞으로(자동 넘김 타이머 등)
    await page.clock.runFor(a.tick)
  } else if ('swipe' in a) {
    await swipe(page, a.swipe, a.dx ?? -150, a.nth)
  } else if ('carousel' in a) {
    // 캐러셀 n 번째 장(1부터)으로: 손가락 끌기(왼쪽 150) n−1 번, 넘김마다 0.9초 — 화살표는 비활성이라 누르지 않는다
    const sel = a.selector || '.sol-product-carousel__viewport'
    for (let i = 1; i < a.carousel; i++) {
      await swipe(page, sel, -150, a.nth)
      await page.waitForTimeout(900)
    }
  } else if ('waitFor' in a) {
    await page.waitForSelector(a.waitFor, { state: a.state || 'visible', timeout: a.timeout || 5000 })
  } else if ('eval' in a) {
    // 측정용 임시 동작(문자열 JS 식) — 스펙에 쓸 때는 notes 에 이유를 적는다
    log.push({ eval: await page.evaluate(a.eval) })
  }
}

/* ───────────────────────── 상태 하나 ───────────────────────── */

async function shoot(browser, spec, st) {
  const page = await browser.newPage({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  const log = []
  try {
    if (st.clock) await page.clock.install({ time: 0 })
    const route = st.route || spec.route
    await page.goto(BASE + route, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(st.loadWait ?? 300)
    if (typeof st.scrollTop === 'number') log.push({ scrollTop: await setScrollTop(page, st.scrollTop) })
    for (const a of st.actions || []) await runAction(page, a, log)
    await page.waitForTimeout(st.settle ?? 400)
    const dom = await page.evaluate(
      ([scSel, sels]) => {
        const sc = document.querySelector(scSel)
        const rect = (el) => {
          const r = el.getBoundingClientRect()
          return [r.left, r.top, r.right, r.bottom]
        }
        const vis = (r) => r[2] > 0 && r[3] > 0 && r[0] < 360 && r[1] < 800 && r[2] > r[0] && r[3] > r[1]
        return {
          scrollTop: sc ? sc.scrollTop : null,
          scrollHeight: sc ? sc.scrollHeight : null,
          artMasks: [...document.querySelectorAll('[data-sol-art-mask]')].map(rect).filter(vis),
          selectorMasks: sels.flatMap((s) => [...document.querySelectorAll(s)].map(rect)).filter(vis),
        }
      },
      [SCROLLER, st.maskSelectors || []],
    )
    const shot = path.join(OUT, `${st.name}.png`)
    await page.screenshot({ path: shot })
    const masks = [
      ...(st.statusBar === false ? [] : [[0, 0, 360, STATUS_BAR_H]]),
      ...dom.artMasks,
      ...dom.selectorMasks,
      ...(st.mask || []),
      ...(st.artMasks ? artMasks().map((m) => m.rect) : []),
    ]
    return { name: st.name, shot, ref: st.ref, masks, regions: st.regions || {}, dom, log, consoleErrors: errors, notes: st.notes }
  } catch (e) {
    return { name: st.name, error: String(e && e.message ? e.message : e), log, consoleErrors: errors }
  } finally {
    await page.close()
  }
}

/* ───────────────────────── main ───────────────────────── */

async function main() {
  let spec
  try {
    spec = loadSpec(path.resolve(SPEC))
  } catch (e) {
    console.error(`[sol_tab_shots] 스펙 오류: ${e.message}`)
    process.exit(1)
  }
  fs.mkdirSync(OUT, { recursive: true })
  const { chromium } = require('playwright')
  const browser = await chromium.launch()
  const states = []
  try {
    for (const st of spec.states) {
      if (ONLY.size && !ONLY.has(st.name)) continue
      const r = await shoot(browser, spec, st)
      states.push(r)
      const e = r.error ? ` 실패: ${r.error}` : ''
      console.log(`[shot] ${st.name}${e} · scrollTop ${r.dom ? r.dom.scrollTop : '-'} · 콘솔 에러 ${r.consoleErrors.length}`)
    }
  } finally {
    await browser.close()
  }
  const job = { spec: path.resolve(SPEC), base: BASE, out: path.resolve(OUT), framesDir: FRAMES_DIR, thresh: spec.thresh ?? 30, maxShift: spec.maxShift ?? 2, states }
  const jobFile = path.join(OUT, 'job.json')
  fs.writeFileSync(jobFile, JSON.stringify(job, null, 1))
  if (NO_COMPARE) {
    console.log(`[sol_tab_shots] 비교 생략 — ${jobFile}`)
    return
  }
  const py = spawnSync(PYTHON, ['-I', path.join(TOOLS, 'sol_tab_cmp.py'), '--job', jobFile], { stdio: 'inherit' })
  if (py.status !== 0) {
    console.error(`[sol_tab_shots] sol_tab_cmp.py 실패 (exit ${py.status})`)
    process.exit(1)
  }
  if (states.some((s) => s.error || s.consoleErrors.length)) process.exitCode = 1
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
