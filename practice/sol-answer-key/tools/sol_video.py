"""슈퍼SOL 화면녹화 영상 공용 유틸 — 프레임 번호·시각(VFR)·정지 구간 중앙값 기준 프레임.

woori-answer-key/tools/woori_video.py 를 복사해 sol 영상 하나(576x1280)에 맞게 고친 것 (코드 공유 없음).

영상
  경로: --video 인자 > 환경변수 SOL_VIDEO > tools/ref/video/full_video.mp4 (tools/ref/ 는 git 무시).
  ffmpeg / ffprobe: 환경변수 SOL_FFMPEG / SOL_FFPROBE > PATH.
  full_video.mp4 = h264 576x1280, VFR(컨테이너 60000/1001, 실제 평균 ~18 고유 프레임/초), bt709 tv range, 405.1초, 7225 프레임.

단위
  frame px = 영상 화소 576x1280 (화면 절대, 상태바 포함 — 맨 위가 0).
  CSS px  = frame px / 1.6  (가로·세로 같은 배율, 논리 화면 360x800). CSS → frame 은 x 1.6.
  화소 i 는 [i, i+1) 구간을 덮는다 (가장자리 좌표계). 화소 가운데는 i + 0.5.
  예: CSS 상자 (225.16, 154.60, 44, 44) = frame (360.256, 247.36, 70.4, 70.4).

시간 규칙 (VFR)
  - "시각 t 에 화면에 보이던 프레임" = pts <= t 인 마지막 프레임 (frame_at).
  - 구간은 원본 프레임 번호 i0..i1 (둘 다 포함) 로 정한다. 초로 주면 i0 = frame_at(t0), i1 = frame_at(t1).
  - 표기: "82.5"(초), "#1234"(프레임 번호).

기준 프레임(중앙값) 규칙
  i0..i1 의 프레임을 모두(많으면 균등하게 max_frames 장, 기본 90) 읽어 채널별 중앙값
  (np.median — 짝수 장이면 가운데 두 값의 평균을 반올림) 을 낸다.
  **빠른 스크롤·전환 직후 정지 구간의 첫 0.3–0.4초**는 코덱이 화질을 끌어올리는 프레임이라 구간에서 뺀다.
  이건 이 도구가 아니라 **구간을 고르는 쪽(스펙 작성자) 책임**이다 — `holds` 가 고른 구간의 시작 + 0.35초를 권한다.
  안정성: 프레임마다 중앙값과 채널 최대차 > 24 인 화소를 세어 화소별 지도(R = 최대 차, G = 24 넘은 프레임 수)를 남긴다.
  sol_crop.py 가 이 지도로 크롭 상자 안이 정말 멈춰 있었는지 검사한다.

색 변환: yuv420p(bt709, tv) → RGB 를 swscale 로 (scale=in_color_matrix=bt709:in_range=tv). frames/mm10/t_*.png 와 같은 값
  (82.5초 프레임 평균 차 0.003 — bt601 로 풀면 0.52, 노랑 (243,149,23) → (234,148,29) 로 틀어진다).

명령
  python -I tools/sol_video.py pts                                   # 프레임 수, 길이, 처음·끝 pts
  python -I tools/sol_video.py at --t 82.5                           # 그 시각에 보이던 프레임 #
  python -I tools/sol_video.py frame --i 82.5 --out a.png            # 한 프레임 (#번호 또는 초)
  python -I tools/sol_video.py ref --i0 82.95 --i1 83.4 --out r.png  # 채널별 중앙값 (+ r.json 메타, r.dev.png 안정성 지도)
  python -I tools/sol_video.py holds --t0 81.5 --t1 95 [--css-box x,y,w,h | --box x,y,w,h]   # 정지 구간 목록
  python -I tools/sol_video.py box --css 225.16,154.6,44,44          # CSS ↔ frame 상자 변환 (--frame x,y,w,h 는 반대)
  python -I tools/sol_video.py selftest                              # 프레임 정확성(입력 뒤 seek 와 화소 비교) 등 자체 검사
"""
import argparse
import bisect
import hashlib
import json
import os
import shutil
import subprocess
import sys

import numpy as np

TOOLS = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(TOOLS)
REF_DIR = os.path.join(TOOLS, "ref")
DEFAULT_VIDEO = os.path.join(REF_DIR, "video", "full_video.mp4")
CACHE_DIR = os.path.join(REF_DIR, "cache")

W, H = 576, 1280  # frame px
SCALE = 1.6  # frame px per CSS px (가로·세로 같음)
CSS_W, CSS_H = 360, 800
SETTLE_S = 0.35  # 빠른 스크롤 직후 빼야 하는 화질 회복 시간 (구간 고르는 쪽 책임)
DEV_THRESH = 24  # 안정성: 중앙값과 채널 최대차가 이보다 크면 '다른 화소'
COLOR_FILTER = "scale=in_color_matrix=bt709:in_range=tv,format=rgb24"
STATUS_BAR = 40  # frame px — 맨 위 상태바(시계·알림 아이콘, 0–25 CSS) 는 정지 판정·안정성 기본 영역에서 뺀다


def _atomic_write(path, write):
    """write(tmp_path) 로 임시 파일에 쓰고 os.replace — 여러 작업자가 같은 캐시를 동시에 만들어도 반쯤 쓴 파일을 읽지 않게."""
    tmp = f"{path}.{os.getpid()}.tmp"
    write(tmp)
    os.replace(tmp, path)


# ───────────────────────── 경로·실행 파일 ─────────────────────────

def video_path(video=None):
    """--video 인자 > SOL_VIDEO > tools/ref/video/full_video.mp4"""
    p = video or os.environ.get("SOL_VIDEO") or DEFAULT_VIDEO
    if not os.path.exists(p):
        sys.exit(f"[sol_video] 영상이 없다: {p}\n  SOL_VIDEO=<영상 경로> 로 알려 주거나 {DEFAULT_VIDEO} 에 둔다 (tools/ref/ 는 git 무시).")
    return p


def _bin(env, name):
    p = os.environ.get(env)
    if p:
        if not os.path.exists(p):
            sys.exit(f"[sol_video] {env}={p} 가 없다")
        return p
    w = shutil.which(name)
    if not w:
        sys.exit(f"[sol_video] {name} 를 찾지 못했다 — PATH 에 넣거나 {env}=<절대경로> 로 알려 준다")
    return w


def ffmpeg():
    return _bin("SOL_FFMPEG", "ffmpeg")


def ffprobe():
    return _bin("SOL_FFPROBE", "ffprobe")


def video_id(path):
    """캐시 키: 파일 이름 + 크기 + 수정 시각 (영상이 바뀌면 캐시가 저절로 무효)."""
    st = os.stat(path)
    stem = os.path.splitext(os.path.basename(path))[0]
    return f"{stem}-{st.st_size}-{int(st.st_mtime)}"


# ───────────────────────── 단위 ─────────────────────────

def as_box(b):
    """{x,y,w,h} 또는 [x,y,w,h] → (x, y, w, h) float"""
    if isinstance(b, dict):
        return tuple(float(b[k]) for k in ("x", "y", "w", "h"))
    if isinstance(b, (list, tuple)) and len(b) == 4:
        return tuple(float(v) for v in b)
    if isinstance(b, str):
        v = [float(s) for s in b.split(",")]
        if len(v) == 4:
            return tuple(v)
    raise ValueError(f"상자는 {{x,y,w,h}} 또는 [x,y,w,h] 이어야 한다: {b!r}")


def css_to_frame(b):
    x, y, w, h = as_box(b)
    return (x * SCALE, y * SCALE, w * SCALE, h * SCALE)


def frame_to_css(b):
    x, y, w, h = as_box(b)
    return (x / SCALE, y / SCALE, w / SCALE, h / SCALE)


def r4(v):
    return float(round(v, 4))


# ───────────────────────── pts (VFR) ─────────────────────────

_pts_cache = {}


def pts(video=None):
    """모든 프레임의 pts(초) 목록. tools/ref/cache/<영상 id>.pts.json 에 캐시."""
    path = video_path(video)
    if path in _pts_cache:
        return _pts_cache[path]
    os.makedirs(CACHE_DIR, exist_ok=True)
    cache = os.path.join(CACHE_DIR, video_id(path) + ".pts.json")
    if os.path.exists(cache):
        with open(cache, encoding="utf-8") as f:
            p = json.load(f)
    else:
        out = subprocess.run([ffprobe(), "-v", "error", "-select_streams", "v:0", "-show_entries", "frame=pts_time",
                              "-of", "csv=p=0", path], check=True, capture_output=True, text=True).stdout
        p = [float(x.split(",")[0]) for x in out.split() if x.split(",")[0].strip()]
        if any(b <= a for a, b in zip(p, p[1:])):
            sys.exit("[sol_video] pts 가 늘어나는 순서가 아니다 (B 프레임 순서?) — 이 도구의 가정이 깨짐")
        def w(tmp):
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(p, f)
        _atomic_write(cache, w)
    _pts_cache[path] = p
    return p


def frame_at(video, t):
    """시각 t(초)에 화면에 보이던 프레임 번호 (pts <= t 인 마지막)."""
    p = pts(video)
    return max(0, bisect.bisect_right(p, float(t) + 1e-9) - 1)


def parse_index(video, s):
    """'#123' → 123, '82.5' → frame_at(82.5)."""
    s = str(s).strip()
    if s.startswith("#"):
        return int(s[1:])
    return frame_at(video, float(s))


def interval(video, ref):
    """스펙의 ref {i0,i1} 또는 {t0,t1} (또는 '#i'/초 문자열) → (i0, i1)."""
    def idx(v):  # 숫자면 프레임 번호, 문자열이면 '#번호' 또는 초
        return int(v) if isinstance(v, (int, float)) else parse_index(video, v)

    if "i0" in ref:
        i0, i1 = idx(ref["i0"]), idx(ref["i1"])
    elif "t0" in ref:
        i0, i1 = frame_at(video, float(ref["t0"])), frame_at(video, float(ref["t1"]))
    else:
        raise ValueError(f"ref 는 {{t0,t1}} 또는 {{i0,i1}} 이어야 한다: {ref!r}")
    if i1 < i0:
        raise ValueError(f"빈 구간: {ref!r} → #{i0}..#{i1}")
    return i0, i1


# ───────────────────────── 프레임 읽기 ─────────────────────────

def _decode_cmd(path, p, i0, i1):
    # -ss 를 -i 앞에 두면 빠르게 찾고(정확 seek — 키프레임부터 풀어 버림), -copyts 로 원래 pts 를 유지해 select 로 정확히 고른다.
    # selftest 가 '입력 뒤 seek(-i 영상 -ss A)' 로 뽑은 프레임과 화소까지 같은지 확인한다.
    t_seek = max(0.0, p[i0] - 1.0)
    lo, hi = p[i0] - 1e-4, p[i1] + 1e-4
    return [ffmpeg(), "-v", "error", "-nostdin", "-ss", f"{t_seek:.6f}", "-copyts", "-i", path,
            "-vf", f"select='between(t\\,{lo:.6f}\\,{hi:.6f})',{COLOR_FILTER}", "-fps_mode", "passthrough",
            "-frames:v", str(i1 - i0 + 1), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]


def iter_frames(video, i0, i1, want=None):
    """프레임 i0..i1(포함)을 차례로 (i, pts, RGB uint8 HxWx3) 로 내준다. 메모리에 한 장씩. want(집합)이면 그 번호만 내준다."""
    path = video_path(video)
    p = pts(video)
    i0 = max(0, int(i0))
    i1 = min(len(p) - 1, int(i1))
    if i1 < i0:
        return
    size = W * H * 3
    proc = subprocess.Popen(_decode_cmd(path, p, i0, i1), stdout=subprocess.PIPE)
    k = 0
    try:
        while k < i1 - i0 + 1:
            buf = proc.stdout.read(size)
            if len(buf) < size:
                break
            i = i0 + k
            if want is None or i in want:
                yield i, p[i], np.frombuffer(buf, np.uint8).reshape(H, W, 3).copy()
            k += 1
    finally:
        proc.stdout.close()
        proc.kill()
        proc.wait()
    if k != i1 - i0 + 1:
        sys.exit(f"[sol_video] #{i0}..#{i1}: 프레임 {i1 - i0 + 1}장을 기대했는데 {k}장을 읽음")


def read_frame(video, i):
    for _, _, f in iter_frames(video, i, i):
        return f
    raise RuntimeError(f"프레임 #{i} 를 읽지 못함")


def sample_indices(i0, i1, max_frames=90):
    n = i1 - i0 + 1
    if n <= max_frames:
        return list(range(i0, i1 + 1))
    return sorted(set(int(round(x)) for x in np.linspace(i0, i1, max_frames)))


def median_stack(stack):
    """N×H×W×3 uint8 → 채널별 중앙값 uint8 (짝수 장이면 두 값 평균을 반올림). 줄 묶음으로 나눠 메모리를 아낀다."""
    n, h, w, c = stack.shape
    out = np.empty((h, w, c), np.uint8)
    step = 64
    for y in range(0, h, step):
        m = np.median(stack[:, y:y + step].astype(np.float32), axis=0)
        out[y:y + step] = np.clip(np.rint(m), 0, 255).astype(np.uint8)
    return out


def deviation_map(stack, med):
    """화소별 (최대 채널 차, 24 넘게 다른 프레임 수) → H×W×2 uint8"""
    n, h, w, _ = stack.shape
    mx = np.zeros((h, w), np.uint8)
    cnt = np.zeros((h, w), np.uint8)
    m16 = med.astype(np.int16)
    for k in range(n):
        d = np.abs(stack[k].astype(np.int16) - m16).max(axis=2)
        np.maximum(mx, np.minimum(d, 255).astype(np.uint8), out=mx)
        cnt += (d > DEV_THRESH).astype(np.uint8)
    return np.stack([mx, cnt], axis=2)


def median_ref(video, i0, i1, max_frames=90):
    """i0..i1(포함) 의 채널별 중앙값 (RGB uint8), 쓴 프레임 번호, 안정성 지도 (H×W×2)."""
    if i1 < i0:
        raise ValueError("빈 구간")
    idx = sample_indices(i0, i1, max_frames)
    got = {i: f for i, _, f in iter_frames(video, i0, i1, want=set(idx))}
    stack = np.stack([got[i] for i in idx])
    med = median_stack(stack)
    return med, idx, deviation_map(stack, med)


def ref_cached(video, i0, i1, max_frames=90):
    """median_ref 를 tools/ref/cache 에 캐시한다. 반환 (median RGB, dev H×W×2, meta dict)."""
    from PIL import Image
    path = video_path(video)
    os.makedirs(CACHE_DIR, exist_ok=True)
    key = f"{video_id(path)}_{i0}-{i1}_m{max_frames}"
    png = os.path.join(CACHE_DIR, key + ".png")
    dev = os.path.join(CACHE_DIR, key + ".dev.png")
    meta_p = os.path.join(CACHE_DIR, key + ".json")
    if os.path.exists(png) and os.path.exists(dev) and os.path.exists(meta_p):
        with open(meta_p, encoding="utf-8") as f:
            meta = json.load(f)
        med = np.asarray(Image.open(png).convert("RGB"))
        dv = np.asarray(Image.open(dev).convert("RGB"))[:, :, :2]
        return med, dv, meta
    med, idx, dv = median_ref(video, i0, i1, max_frames)
    p = pts(video)
    meta = {"video": os.path.basename(path), "videoId": video_id(path), "i0": i0, "i1": i1,
            "t0": p[i0], "t1": p[i1], "frames": len(idx), "maxFrames": max_frames,
            "sha256": hashlib.sha256(med.tobytes()).hexdigest()[:16]}
    _atomic_write(png, lambda t: Image.fromarray(med, "RGB").save(t, format="PNG"))
    _atomic_write(dev, lambda t: Image.fromarray(np.dstack([dv, np.zeros(dv.shape[:2], np.uint8)]), "RGB").save(t, format="PNG"))

    def wm(tmp):  # 메타는 마지막에 — 메타가 있으면 그림 둘도 다 쓴 것
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=1)
    _atomic_write(meta_p, wm)
    return med, dv, meta


def region_stability(dev, meta, box, margin=2):
    """frame px 상자(+여백) 안 안정성: 24 넘게 다른 프레임이 2장 이상(또는 10% 이상)인 화소 비율 %, 최대 차."""
    x, y, w, h = as_box(box)
    x0, y0 = max(0, int(np.floor(x)) - margin), max(0, int(np.floor(y)) - margin)
    x1, y1 = min(W, int(np.ceil(x + w)) + margin), min(H, int(np.ceil(y + h)) + margin)
    d = dev[y0:y1, x0:x1]
    need = max(2, int(np.ceil(meta["frames"] * 0.1)))
    bad = float((d[:, :, 1] >= need).mean() * 100) if d.size else 0.0
    return {"unstablePct": round(bad, 3), "maxDev": int(d[:, :, 0].max()) if d.size else 0, "frames": meta["frames"]}


# ───────────────────────── 정지 구간 찾기 ─────────────────────────

def holds(video, t0, t1, box=None, still_pct=0.02, big_pct=2.0, min_frames=2):
    """[t0,t1] 프레임마다 직전 프레임과 비교(상자 안, 기본 = 상태바 아래 전체 y 40..1280) → 정지 구간 목록.
    still: 채널 최대차 > 24 화소가 still_pct% 이하. big: big_pct% 이상이면 큰 변화(스크롤·전환) → 다음 정지 구간은 SETTLE_S 를 빼라고 권한다."""
    i0, i1 = frame_at(video, t0), frame_at(video, t1)
    if box is None:
        bx = (0, STATUS_BAR, W, H - STATUS_BAR)  # 상태바(시계·알림 아이콘)는 뺀다
    else:
        bx = as_box(box)
    x0, y0 = max(0, int(np.floor(bx[0]))), max(0, int(np.floor(bx[1])))
    x1, y1 = min(W, int(np.ceil(bx[0] + bx[2]))), min(H, int(np.ceil(bx[1] + bx[3])))
    rows = []
    prev = None
    for i, t, f in iter_frames(video, i0, i1):
        cur = f[y0:y1, x0:x1].astype(np.int16)
        if prev is None:
            rows.append((i, t, None, None))
        else:
            d = np.abs(cur - prev).max(axis=2)
            rows.append((i, t, float((d > DEV_THRESH).mean() * 100), float(d.mean())))
        prev = cur
    p = pts(video)
    segs = []
    k = 0
    while k < len(rows):
        if k == 0 or rows[k][2] is None or rows[k][2] > still_pct:
            # 이 프레임이 새 그림의 첫 장 — 뒤따르는 '멈춤' 프레임들과 한 구간
            start = k
            j = k + 1
            while j < len(rows) and rows[j][2] is not None and rows[j][2] <= still_pct:
                j += 1
            n = j - start
            if n >= min_frames:
                si, st = rows[start][0], rows[start][1]
                ei = rows[j - 1][0]
                end_t = p[ei + 1] if ei + 1 < len(p) else p[ei]
                before = rows[start][2]
                big = before is not None and before >= big_pct
                # 정지 구간 안에서도 코덱 화질 회복(작은 변화의 평균)이 이어지는지 — 평균 절대차
                settle_mean = max((r[3] for r in rows[start + 1:j] if r[3] is not None), default=0.0)
                segs.append({"i0": si, "i1": ei, "t0": round(st, 3), "tEnd": round(end_t, 3), "dur": round(end_t - st, 3),
                             "frames": n, "changeBeforePct": None if before is None else round(before, 2),
                             "afterBigChange": big, "maxStillMeanDiff": round(settle_mean, 3),
                             "suggestT0": round(st + SETTLE_S, 3) if big else round(st, 3)})
            k = j
        else:
            k += 1
    return segs


# ───────────────────────── 자체 검사 ─────────────────────────

def selftest(video=None):
    """1) pts·frame_at 규칙 2) iter_frames 가 '입력 뒤 seek'(느리지만 정확) 와 화소까지 같은지 3) 중앙값 규칙 4) 단위 왕복"""
    import tempfile
    from PIL import Image
    ok = True

    def check(cond, msg):
        nonlocal ok
        print(("PASS " if cond else "FAIL ") + msg)
        ok = ok and bool(cond)

    p = pts(video)
    check(len(p) > 100 and p[0] >= 0, f"pts {len(p)} 프레임, {p[0]:.3f}–{p[-1]:.3f}s")
    k = len(p) // 3
    check(frame_at(video, p[k]) == k and frame_at(video, p[k] - 1e-4) == k - 1 and frame_at(video, (p[k] + p[k + 1]) / 2) == k,
          "frame_at: pts<=t 인 마지막 프레임")
    # 2) 입력 뒤 seek 와 비교 (3장)
    path = video_path(video)
    for k in (len(p) // 5, len(p) // 2, len(p) - 3):
        ours = [f for _, _, f in iter_frames(video, k, k + 2)]
        with tempfile.TemporaryDirectory(dir=CACHE_DIR if os.path.isdir(CACHE_DIR) else None) as td:
            subprocess.run([ffmpeg(), "-v", "error", "-nostdin", "-i", path, "-ss", f"{p[k] - 0.001:.6f}", "-frames:v", "3",
                            "-fps_mode", "passthrough", "-vf", COLOR_FILTER, os.path.join(td, "o_%02d.png")], check=True)
            theirs = [np.asarray(Image.open(os.path.join(td, f"o_{n:02d}.png")).convert("RGB")) for n in (1, 2, 3)]
        same = all(np.array_equal(a, b) for a, b in zip(ours, theirs))
        diff = max(float(np.abs(a.astype(int) - b.astype(int)).mean()) for a, b in zip(ours, theirs))
        check(same, f"#{k}..#{k + 2} = 입력 뒤 seek 결과 (평균차 {diff:.4f})")
    # 3) 중앙값: 짝수 장 평균 반올림
    st = np.array([[[[10, 0, 0]]], [[[13, 0, 0]]], [[[200, 0, 0]]], [[[11, 0, 0]]]], np.uint8)
    check(int(median_stack(st)[0, 0, 0]) == 12, "중앙값 (10,11,13,200) → 12 (11·13 평균)")
    # 4) 단위
    fb = css_to_frame((225.16, 154.6, 44, 44))
    check(all(abs(a - b) < 1e-9 for a, b in zip(frame_to_css(fb), (225.16, 154.6, 44, 44))) and abs(fb[2] - 70.4) < 1e-9,
          f"CSS (225.16,154.6,44,44) → frame {tuple(round(v, 3) for v in fb)} → 왕복")
    print("OK" if ok else "FAILED")
    return ok


# ───────────────────────── CLI ─────────────────────────

def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", default=None, help="영상 경로 (기본 SOL_VIDEO > tools/ref/video/full_video.mp4)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("pts")
    b = sub.add_parser("at")
    b.add_argument("--t", type=float, required=True)
    c = sub.add_parser("frame")
    c.add_argument("--i", required=True, help="#번호 또는 초")
    c.add_argument("--out", required=True)
    d = sub.add_parser("ref")
    d.add_argument("--i0", "--t0", dest="i0", required=True, help="#번호 또는 초 (포함)")
    d.add_argument("--i1", "--t1", dest="i1", required=True, help="#번호 또는 초 (포함)")
    d.add_argument("--out", required=True)
    d.add_argument("--max-frames", type=int, default=90)
    e = sub.add_parser("holds")
    e.add_argument("--t0", type=float, required=True)
    e.add_argument("--t1", type=float, required=True)
    e.add_argument("--box", default=None, help="frame px x,y,w,h (기본: 상태바 아래 전체 y 40..1280)")
    e.add_argument("--css-box", default=None, help="CSS px x,y,w,h")
    e.add_argument("--still-pct", type=float, default=0.02)
    e.add_argument("--json", action="store_true")
    g = sub.add_parser("box")
    g.add_argument("--css", default=None)
    g.add_argument("--frame", default=None)
    sub.add_parser("selftest")
    args = ap.parse_args()
    v = args.video

    if args.cmd == "pts":
        p = pts(v)
        print(json.dumps({"path": video_path(v), "frames": len(p), "first": p[0], "last": p[-1],
                          "avgFps": round((len(p) - 1) / (p[-1] - p[0]), 3)}, ensure_ascii=False))
    elif args.cmd == "at":
        i = frame_at(v, args.t)
        p = pts(v)
        print(json.dumps({"i": i, "pts": p[i], "next": p[i + 1] if i + 1 < len(p) else None}))
    elif args.cmd == "frame":
        from PIL import Image
        i = parse_index(v, args.i)
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        Image.fromarray(read_frame(v, i), "RGB").save(args.out)
        print(json.dumps({"i": i, "pts": pts(v)[i], "out": args.out}, ensure_ascii=False))
    elif args.cmd == "ref":
        from PIL import Image
        i0, i1 = parse_index(v, args.i0), parse_index(v, args.i1)
        med, dv, meta = ref_cached(v, i0, i1, args.max_frames)
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        Image.fromarray(med, "RGB").save(args.out)
        base = os.path.splitext(args.out)[0]
        Image.fromarray(np.dstack([dv, np.zeros(dv.shape[:2], np.uint8)]), "RGB").save(base + ".dev.png")
        st = region_stability(dv, meta, (0, STATUS_BAR, W, H - STATUS_BAR), margin=0)
        meta = dict(meta, out=args.out, stabilityApp=st)
        with open(base + ".json", "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=1)
        if meta["frames"] < 3:
            print(f"[경고] 프레임 {meta['frames']}장 — 중앙값이 잡음을 거의 못 줄인다", file=sys.stderr)
        print(json.dumps(meta, ensure_ascii=False))
    elif args.cmd == "holds":
        box = args.box
        if args.css_box:
            box = css_to_frame(args.css_box)
        segs = holds(v, args.t0, args.t1, box=box, still_pct=args.still_pct)
        if args.json:
            print(json.dumps(segs, ensure_ascii=False, indent=1))
        else:
            print("  #i0–#i1        t0 → tEnd (dur)      frames  직전변화%  큰변화뒤  권장 t0")
            for s in segs:
                cb = "-" if s["changeBeforePct"] is None else f"{s['changeBeforePct']:.2f}"
                print(f"  #{s['i0']}–#{s['i1']}  {s['t0']:.3f} → {s['tEnd']:.3f} ({s['dur']:.2f}s)  {s['frames']:4d}  {cb:>8}  "
                      f"{'예' if s['afterBigChange'] else '  '}      {s['suggestT0']:.3f}")
    elif args.cmd == "box":
        if args.css:
            fb = css_to_frame(args.css)
            print(json.dumps({"css": [r4(t) for t in as_box(args.css)], "frame": [r4(t) for t in fb]}))
        elif args.frame:
            cb = frame_to_css(args.frame)
            print(json.dumps({"frame": [r4(t) for t in as_box(args.frame)], "css": [r4(t) for t in cb]}))
        else:
            sys.exit("--css 또는 --frame")
    elif args.cmd == "selftest":
        sys.exit(0 if selftest(v) else 1)


if __name__ == "__main__":
    main()
