"""spec/*.assets.json 의 kind:'crop' 에셋을 영상 정지 구간 중앙값에서 잘라 PNG 두 판으로 만든다.

woori-answer-key 의 에셋 방식(정지 구간 채널별 중앙값 → 크롭 → EDSR → 역투영)을 sol 용으로 옮긴 것 (코드 공유 없음).

  python -I tools/sol_crop.py                       # 모든 spec/*.assets.json (selftest 표시 파일 제외)
  python -I tools/sol_crop.py --group deposit       # spec/deposit.assets.json 만
  python -I tools/sol_crop.py --group deposit --only tile-biz
  python -I tools/sol_crop.py --spec path/x.assets.json --frontend <frontend 폴더>   # 다른 곳의 스펙·출력 (작업 복사본)
  python -I tools/sol_crop.py --check               # 영상 없이 검사만: 파일·크기·만든 입력(스펙)과 지금 스펙이 같은지
  python -I tools/sol_crop.py --fetch-models        # tools/models/ 에 초해상 모델 받기 (sha256 확인)

출력 (frontend = --frontend > SOL_FRONTEND > <root>/frontend):
  <frontend>/public/sol/<group>/<name>.png      frame px 1:1 — 기준 중앙값 그림에서 frameBox 를 그대로(정수 상자는 화소 그대로,
                                                소수 상자는 Lanczos 정밀 리샘플). 크기 = (round(w), round(h)) frame px.
  <frontend>/public/sol/<group>/<name>.hq.png   CSS 크기 x 4 기기 px (= frame x 2.5, 올림) — DPR 2·3 기기용 선명한 판.
                                                중앙값 크롭(+여백) → 초해상(EDSR x4 기본) → 역투영(면적 축소가 원래 크롭과 같아지게)
                                                → frameBox 를 그 격자로 다시 표본(Lanczos, 소수 상자 정확히).
  두 PNG 에는 tEXt 'sol-crop' 로 만든 입력(구간·상자·업스케일러·해시)을 적는다 — --check 가 영상 없이도 스펙과 대조한다.
  기준 중앙값 그림은 tools/ref/cache/ 에 캐시 (git 무시).

단위: frame px = 영상 576x1280, CSS px = frame / 1.6. 스펙은 frameBox(frame px) 나 cssBox(CSS px) 중 하나.
업스케일러: --upscaler auto(기본: edsr4 > edsr3 > espcn4 > fsrcnn4 > lanczos) | edsr4 | edsr3 | espcn4 | fsrcnn4 | lanczos.
  cv2.dnn_superres 는 opencv-contrib-python(-headless) 4.x 가 필요하다 (5.x 는 TF .pb 를 못 읽는다 — 2026-12 확인).
  모델·cv2 가 없으면 Lanczos + 약한 언샤프로 대체하고 경고한다 (PNG tEXt 에도 적힘).
"""
import argparse
import glob
import hashlib
import json
import math
import os
import sys
import time

import numpy as np
from PIL import Image, PngImagePlugin

TOOLS = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS)
import sol_video as sv  # noqa: E402

ALGO_VERSION = 1  # 만드는 방식이 바뀌면 올린다 (--check 가 옛 PNG 를 '다시 만들 것' 으로 잡는다)
HQ_PER_CSS = 4  # hq 판: CSS 1px = 기기 4px
DEFAULT_MARGIN = 8  # 초해상 입력 여백 (frame px) — 가장자리 효과를 상자 밖으로
DEFAULT_BP = 6  # 역투영 횟수
NAME_RE = r"^[a-z0-9]+(-[a-z0-9]+)*$"
KINDS = ("crop", "neutral", "svg")
CATEGORIES = ("logo", "card", "promo", "character", "brand-other")

MODELS = {  # 이름: (파일, cv2 알고리즘, 배율, 출처 URL, sha256)
    "edsr4": ("EDSR_x4.pb", "edsr", 4, "https://github.com/Saafke/EDSR_Tensorflow/raw/master/models/EDSR_x4.pb",
              "dd35ce3cae53ecee2d16045e08a932c3e7242d641bb65cb971d123e06904347f"),
    "edsr3": ("EDSR_x3.pb", "edsr", 3, "https://github.com/Saafke/EDSR_Tensorflow/raw/master/models/EDSR_x3.pb",
              "3baa3740fdb8ee9c52f1a41d69fa74cb9feef0fa9bfeec24f0ee58b928068e9a"),
    "espcn4": ("ESPCN_x4.pb", "espcn", 4, "https://github.com/fannymonori/TF-ESPCN/raw/master/export/ESPCN_x4.pb",
               "e403f06309229cf36009cd8fb0da032ba7643fae9f15cf94fe562e8edf8fef47"),
    "fsrcnn4": ("FSRCNN_x4.pb", "fsrcnn", 4, "https://github.com/Saafke/FSRCNN_Tensorflow/raw/master/models/FSRCNN_x4.pb",
                "5c68d18db561aed8ead4ffedf1b897ea615baaf60ebf6c35f8e641f8fa4a21bf"),
}
AUTO_ORDER = ("edsr4", "edsr3", "espcn4", "fsrcnn4")


def models_dir():
    return os.environ.get("SOL_SR_MODELS") or os.path.join(TOOLS, "models")


def say(*a):
    print(*a, flush=True)


def warn(msg):
    print("[경고] " + msg, file=sys.stderr, flush=True)


# ───────────────────────── 스펙 ─────────────────────────

class SpecError(Exception):
    pass


def load_spec(path):
    with open(path, encoding="utf-8") as f:
        d = json.load(f)
    base = os.path.basename(path)
    if not base.endswith(".assets.json"):
        raise SpecError(f"{path}: 이름이 <group>.assets.json 이어야 한다")
    stem = base[: -len(".assets.json")]
    if not isinstance(d, dict) or not isinstance(d.get("assets"), list):
        raise SpecError(f"{base}: 최상위는 {{\"group\", \"assets\": [...]}} 객체여야 한다")
    import re
    if d.get("group") != stem:
        raise SpecError(f"{base}: group 은 파일 이름과 같아야 한다 ('{stem}')")
    if not re.match(NAME_RE, stem):
        raise SpecError(f"{base}: group 이름은 kebab-case (소문자·숫자·하이픈)")
    seen = set()
    for a in d["assets"]:
        n = a.get("name")
        where = f"{base} {n!r}"
        if not isinstance(n, str) or not re.match(NAME_RE, n):
            raise SpecError(f"{where}: name 은 소문자·숫자·하이픈 (kebab-case)")
        if n in seen:
            raise SpecError(f"{where}: 같은 name 이 두 번")
        seen.add(n)
        k = a.get("kind")
        if k not in KINDS:
            raise SpecError(f"{where}: kind 는 {KINDS} 중 하나")
        if ("frameBox" in a) == ("cssBox" in a):
            raise SpecError(f"{where}: frameBox(frame px) 와 cssBox(CSS px) 중 정확히 하나")
        fb = frame_box(a)
        if fb[2] <= 0 or fb[3] <= 0 or fb[0] < 0 or fb[1] < 0 or fb[0] + fb[2] > sv.W + 1e-6 or fb[1] + fb[3] > sv.H + 1e-6:
            raise SpecError(f"{where}: 상자가 화면(576x1280 frame px) 밖: {fb}")
        if not isinstance(a.get("notes"), str) or len(a["notes"].strip()) < 10:
            raise SpecError(f"{where}: notes 에 근거(프레임 초·측정값)를 적는다")
        if k == "crop":
            if "ref" not in a:
                raise SpecError(f"{where}: crop 은 ref (정지 구간 {{t0,t1}} 또는 {{i0,i1}}, 또는 그 목록) 가 필요")
            if a.get("mask"):
                raise SpecError(f"{where}: crop 은 mask:true 일 수 없다 — 로고·카드·프로모·캐릭터는 kind:'neutral'")
        if k == "neutral":
            if a.get("mask") is not True:
                raise SpecError(f"{where}: neutral 은 mask:true 필수")
            if a.get("category") not in CATEGORIES:
                raise SpecError(f"{where}: neutral 의 category 는 {CATEGORIES} 중 하나")
        f = a.get("file")
        if f is not None and not str(f).startswith(f"sol/{stem}/"):
            raise SpecError(f"{where}: file 은 'sol/{stem}/…' 여야 한다")
    return d


def frame_box(a):
    if "frameBox" in a:
        return sv.as_box(a["frameBox"])
    return sv.css_to_frame(a["cssBox"])


def refs_of(a):
    r = a["ref"]
    return r if isinstance(r, list) else [r]


def out_paths(group, a):
    f = a.get("file") or f"sol/{group}/{a['name']}.png"
    hq = None
    if a.get("hq", True) is not False:
        hq = a["hq"] if isinstance(a.get("hq"), str) else f[:-4] + ".hq.png"
    return f, hq


def sizes(fb):
    """(1:1 크기, hq 크기) — 1:1 = round(frame w,h), hq = ceil(CSS w,h x 4)"""
    x, y, w, h = fb
    one = (max(1, int(round(w))), max(1, int(round(h))))
    cw, ch = w / sv.SCALE, h / sv.SCALE
    hq = (int(math.ceil(cw * HQ_PER_CSS - 1e-6)), int(math.ceil(ch * HQ_PER_CSS - 1e-6)))
    return one, hq


def input_hash(group, a, video_name):
    """만든 입력: 같으면 같은 PNG 가 나와야 한다 (업스케일러는 따로 적는다)."""
    d = {"v": ALGO_VERSION, "key": f"{group}.{a['name']}", "video": video_name,
         "frameBox": [round(v, 4) for v in frame_box(a)], "ref": refs_of(a),
         "margin": a.get("margin", DEFAULT_MARGIN), "maxFrames": a.get("maxFrames", 90),
         "matte": a.get("matte"), "hq": a.get("hq", True), "bp": a.get("bp", DEFAULT_BP)}
    return hashlib.sha256(json.dumps(d, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


# ───────────────────────── 초해상 ─────────────────────────

class Upscaler:
    def __init__(self, name):
        self.req = name
        self.name = None
        self.scale = 4
        self.sr = None
        self.note = ""
        order = AUTO_ORDER if name == "auto" else ((name,) if name != "lanczos" else ())
        errors = []
        for cand in order:
            fn, algo, s, _, _ = MODELS[cand]
            p = os.path.join(models_dir(), fn)
            if not os.path.exists(p):
                errors.append(f"{cand}: 모델 없음 ({p})")
                continue
            try:
                import cv2  # noqa: WPS433
                sr = cv2.dnn_superres.DnnSuperResImpl_create()
                sr.readModel(p)
                sr.setModel(algo, s)
                sr.upsample(np.zeros((8, 8, 3), np.uint8))
            except Exception as e:  # cv2 없음, contrib 없음, 5.x 의 TF 미지원 등
                errors.append(f"{cand}: {type(e).__name__}: {str(e).splitlines()[0][:160]}")
                continue
            self.name, self.scale, self.sr = cand, s, sr
            import cv2  # noqa: WPS433,F811
            self.note = f"{cand} (cv2 {cv2.__version__}, {fn})"
            break
        if self.sr is None:
            if name not in ("auto", "lanczos"):
                sys.exit(f"[sol_crop] 업스케일러 {name} 를 쓸 수 없다: {'; '.join(errors)}")
            self.name, self.scale = "lanczos", 4
            self.note = "lanczos+unsharp (대체: " + ("; ".join(errors) if errors else "요청") + ")"
            if name == "auto":
                warn("초해상 모델을 쓸 수 없어 Lanczos + 약한 언샤프로 대체한다 — " + "; ".join(errors)
                     + "\n  pip install \"opencv-contrib-python-headless<5\" 후 python -I tools/sol_crop.py --fetch-models")

    def upsample(self, rgb_u8):
        """RGB uint8 h×w×3 → float32 (h*s)×(w*s)×3"""
        s = self.scale
        if self.sr is None:
            return _lanczos_up(rgb_u8, s)
        bgr = np.ascontiguousarray(rgb_u8[:, :, ::-1])
        up = _sr_tiled(self.sr, bgr, s)
        return up[:, :, ::-1].astype(np.float32)


def _sr_tiled(sr, bgr, s, tile=96, pad=12):
    h, w = bgr.shape[:2]
    if h <= tile + 2 * pad and w <= tile + 2 * pad:
        return sr.upsample(bgr)
    out = np.zeros((h * s, w * s, 3), np.uint8)
    for ty in range(0, h, tile):
        for tx in range(0, w, tile):
            y0, x0 = max(0, ty - pad), max(0, tx - pad)
            y1, x1 = min(h, ty + tile + pad), min(w, tx + tile + pad)
            up = sr.upsample(np.ascontiguousarray(bgr[y0:y1, x0:x1]))
            ih, iw = (min(ty + tile, h) - ty) * s, (min(tx + tile, w) - tx) * s
            iy, ix = (ty - y0) * s, (tx - x0) * s
            out[ty * s:ty * s + ih, tx * s:tx * s + iw] = up[iy:iy + ih, ix:ix + iw]
    return out


def _lanczos_up(rgb_u8, s):
    h, w = rgb_u8.shape[:2]
    chans = []
    for c in range(3):
        im = Image.fromarray(rgb_u8[:, :, c].astype(np.float32), "F").resize((w * s, h * s), Image.LANCZOS)
        chans.append(np.asarray(im))
    up = np.stack(chans, axis=2)
    # 약한 언샤프 (가우스 σ 1.2 hq px, 양 0.35) — numpy 만 (PIL GaussianBlur 는 float 그림을 못 받는다)
    return np.clip(up + 0.35 * (up - _gauss(up, 1.2)), 0, 255).astype(np.float32)


def _gauss(img, sigma):
    r = int(math.ceil(3 * sigma))
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    pad = np.pad(img, ((r, r), (r, r), (0, 0)), mode="edge")
    tmp = sum(k[i] * pad[:, i:i + img.shape[1]] for i in range(2 * r + 1))
    return sum(k[i] * tmp[i:i + img.shape[0]] for i in range(2 * r + 1))


def block_mean(img, s):
    h, w = img.shape[0] // s, img.shape[1] // s
    return img[: h * s, : w * s].reshape(h, s, w, s, -1).mean(axis=(1, 3))


def back_project(S, crop, s, iters):
    """면적 축소(s×s 평균)가 crop 과 같아지도록 오차를 되돌려 더한다 (Irani–Peleg). 반환 (S, 남은 평균 절대차)."""
    if iters <= 0:
        return S, float(np.abs(block_mean(S, s) - crop).mean())
    import importlib.util
    has_cv2 = importlib.util.find_spec("cv2") is not None
    H2, W2 = S.shape[:2]
    for _ in range(iters):
        E = crop - block_mean(S, s)
        if has_cv2:
            import cv2  # noqa: WPS433
            up = cv2.resize(E.astype(np.float32), (W2, H2), interpolation=cv2.INTER_CUBIC)
        else:
            up = np.stack([np.asarray(Image.fromarray(E[:, :, c].astype(np.float32), "F").resize((W2, H2), Image.BICUBIC))
                           for c in range(3)], axis=2)
        S = np.clip(S + up, 0, 255)
    return S, float(np.abs(block_mean(S, s) - crop).mean())


def resample_box(img_f32, box, size):
    """float32 h×w×3 의 소수 상자 box=(x0,y0,x1,y1)(화소 가장자리 좌표) 를 size 로 다시 표본 (Lanczos, 축소면 안티에일리어스)."""
    chans = [np.asarray(Image.fromarray(img_f32[:, :, c].astype(np.float32), "F").resize(size, Image.LANCZOS, box=box))
             for c in range(img_f32.shape[2])]
    return np.stack(chans, axis=2)


def color_to_alpha(rgb, bg):
    """균일한 바탕색 bg 기준 최소 α color-to-alpha (GIMP 방식). rgb float 0–255 → RGBA uint8"""
    B = np.array(bg, np.float32).reshape(1, 1, 3)
    C = rgb.astype(np.float32)
    up = np.where(C > B, (C - B) / np.maximum(255 - B, 1e-6), 0)
    dn = np.where(C < B, (B - C) / np.maximum(B, 1e-6), 0)
    a = np.clip(np.maximum(up, dn).max(axis=2, keepdims=True), 0, 1)
    a = np.where(a < 0.03, 0, a)
    col = np.where(a > 0, (C - (1 - a) * B) / np.maximum(a, 1e-6), 0)
    out = np.concatenate([np.clip(col, 0, 255), a * 255], axis=2)
    return np.clip(np.rint(out), 0, 255).astype(np.uint8)


def parse_hex(c):
    c = c.lstrip("#")
    if len(c) != 6:
        raise SpecError(f"matte 는 '#rrggbb': {c}")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


# ───────────────────────── 한 에셋 ─────────────────────────

def png_meta(path):
    try:
        with Image.open(path) as im:
            return im.size, json.loads(im.text.get("sol-crop", "null") or "null")
    except Exception:
        return None, None


def save_png(arr, path, meta):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    info = PngImagePlugin.PngInfo()
    info.add_text("sol-crop", json.dumps(meta, ensure_ascii=True, sort_keys=True))  # ASCII → 늘 tEXt
    mode = "RGBA" if arr.shape[2] == 4 else "RGB"
    Image.fromarray(arr, mode).save(path, pnginfo=info, optimize=False)


def build_one(group, a, frontend, upscaler, video, cache):
    t_start = time.time()
    fb = frame_box(a)
    x, y, w, h = fb
    refs = refs_of(a)
    max_frames = int(a.get("maxFrames", 90))
    # 기준 그림: 구간마다 중앙값 (캐시) — 구간이 여럿이면 쓴 프레임 전부의 중앙값
    intervals = [sv.interval(video, r) for r in refs]
    if len(intervals) == 1:
        i0, i1 = intervals[0]
        ck = (i0, i1, max_frames)
        if ck not in cache:
            cache[ck] = sv.ref_cached(video, i0, i1, max_frames)
        ref, dev, meta = cache[ck]
        nframes = meta["frames"]
        stab = sv.region_stability(dev, meta, fb)
    else:
        idx_all = []
        for i0, i1 in intervals:
            idx_all.append((i0, i1, sv.sample_indices(i0, i1, max_frames)))
        frames = []
        for i0, i1, idx in idx_all:
            frames += [f for _, _, f in sv.iter_frames(video, i0, i1, want=set(idx))]
        stack = np.stack(frames)
        ref = sv.median_stack(stack)
        dev = sv.deviation_map(stack, ref)
        nframes = len(frames)
        stab = sv.region_stability(dev, {"frames": nframes}, fb)
    p = sv.pts(video)
    used = [{"i0": i0, "i1": i1, "t0": round(p[i0], 4), "t1": round(p[i1], 4)} for i0, i1 in intervals]
    if nframes < 3:
        warn(f"{group}.{a['name']}: 프레임 {nframes}장 — 중앙값이 잡음을 거의 못 줄인다 (구간을 늘리거나 ref 목록으로 합쳐라)")
    if stab["unstablePct"] > 0.3:
        warn(f"{group}.{a['name']}: 구간 안에서 상자가 멈춰 있지 않다 — 24 넘게 다른 화소 {stab['unstablePct']}% "
             f"(최대 차 {stab['maxDev']}). 스크롤 직후 0.3–0.4초를 뺐는지, 상자가 움직이는 것과 겹치지 않는지 확인")

    one_size, hq_size = sizes(fb)
    f_rel, hq_rel = out_paths(group, a)
    matte = parse_hex(a["matte"]) if a.get("matte") else None
    vname = os.path.basename(sv.video_path(video))
    ih = input_hash(group, a, vname)
    base_meta = {"v": ALGO_VERSION, "key": f"{group}.{a['name']}", "inputHash": ih, "video": vname, "intervals": used,
                 "frames": nframes, "frameBox": [round(v, 4) for v in fb]}

    # 1) frame px 1:1
    refF = ref.astype(np.float32)
    if all(abs(v - round(v)) < 1e-6 for v in fb) and one_size == (int(round(w)), int(round(h))):
        X, Y = int(round(x)), int(round(y))
        one = ref[Y:Y + one_size[1], X:X + one_size[0]].astype(np.float32)
        how1 = "exact"
    else:
        one = resample_box(refF, (x, y, x + w, y + h), one_size)
        how1 = "lanczos-box"
    one_out = color_to_alpha(one, matte) if matte else np.clip(np.rint(one), 0, 255).astype(np.uint8)
    save_png(one_out, os.path.join(frontend, "public", f_rel), dict(base_meta, out="1x", size=list(one_size), resample=how1))

    # 2) hq
    rep = {"key": f"{group}.{a['name']}", "intervals": used, "frames": nframes, "frameBox": [round(v, 3) for v in fb],
           "css": [round(v, 3) for v in sv.frame_to_css(fb)], "png": f"{f_rel} {one_size[0]}x{one_size[1]}",
           "stability": stab}
    if hq_rel:
        m = int(a.get("margin", DEFAULT_MARGIN))
        X0, Y0 = max(0, int(math.floor(x)) - m), max(0, int(math.floor(y)) - m)
        X1, Y1 = min(sv.W, int(math.ceil(x + w)) + m), min(sv.H, int(math.ceil(y + h)) + m)
        crop = ref[Y0:Y1, X0:X1]
        s = upscaler.scale
        S = upscaler.upsample(crop)
        S, resid = back_project(S, crop.astype(np.float32), s, int(a.get("bp", DEFAULT_BP)))
        hq = resample_box(S, ((x - X0) * s, (y - Y0) * s, (x + w - X0) * s, (y + h - Y0) * s), hq_size)
        hq = np.clip(hq, 0, 255)
        # 일관성: hq 를 1:1 크기로 줄이면(면적) 1:1 과 얼마나 같은가
        back = resample_box(hq, (0, 0, hq_size[0], hq_size[1]), one_size)
        cons = float(np.abs(back - one).mean())
        hq_out = color_to_alpha(hq, matte) if matte else np.clip(np.rint(hq), 0, 255).astype(np.uint8)
        save_png(hq_out, os.path.join(frontend, "public", hq_rel),
                 dict(base_meta, out="hq", size=list(hq_size), upscaler=upscaler.name, upscalerNote=upscaler.note,
                      bpResidual=round(resid, 4), margin=m))
        rep.update({"hq": f"{hq_rel} {hq_size[0]}x{hq_size[1]}", "upscaler": upscaler.name,
                    "bpResidual": round(resid, 3), "hqVs1x": round(cons, 3)})
    rep["sec"] = round(time.time() - t_start, 1)
    return rep


# ───────────────────────── 검사 ─────────────────────────

def check_one(group, a, frontend, video_name):
    errs = []
    fb = frame_box(a)
    one_size, hq_size = sizes(fb)
    f_rel, hq_rel = out_paths(group, a)
    ih = input_hash(group, a, video_name) if video_name else None
    for rel, want, tag in ((f_rel, one_size, "1x"), (hq_rel, hq_size, "hq")):
        if rel is None:
            continue
        pth = os.path.join(frontend, "public", rel)
        if not os.path.exists(pth):
            errs.append(f"{rel}: 없음 — python -I tools/sol_crop.py --group {group} --only {a['name']}")
            continue
        size, meta = png_meta(pth)
        if tuple(size) != tuple(want):
            errs.append(f"{rel}: 크기 {size} ≠ 기대 {want}")
        if not meta:
            errs.append(f"{rel}: tEXt sol-crop 없음 (이 도구로 만든 것이 아님)")
            continue
        if meta.get("v") != ALGO_VERSION:
            errs.append(f"{rel}: 옛 방식(v{meta.get('v')}) — 다시 만든다")
        exp = ih if ih else input_hash(group, a, meta.get("video", ""))
        if meta.get("inputHash") != exp:
            errs.append(f"{rel}: 스펙이 바뀌었다(상자·구간·옵션) — 다시 만든다")
        if tag == "hq" and meta.get("upscaler") == "lanczos":
            errs.append(f"{rel}: 초해상 없이 Lanczos 로 만든 판 (경고)")
    return errs


def spec_files(root, groups=None, spec=None, include_selftest=False):
    if spec:
        return [os.path.abspath(s) for s in spec]
    files = sorted(glob.glob(os.path.join(root, "spec", "*.assets.json")))
    if groups:
        out = []
        for g in dict.fromkeys(groups):  # 같은 그룹 두 번은 한 번으로
            f = os.path.join(root, "spec", f"{g}.assets.json")
            if not os.path.exists(f):
                sys.exit(f"[sol_crop] spec/{g}.assets.json 이 없다 ({os.path.join(root, 'spec')})")
            out.append(f)
        return out
    out = []
    for f in files:
        with open(f, encoding="utf-8") as fh:
            d = json.load(fh)
        if isinstance(d, dict) and d.get("selftest") and not include_selftest:
            continue
        out.append(f)
    return out


def fetch_models(names):
    import urllib.request
    os.makedirs(models_dir(), exist_ok=True)
    for n in names:
        fn, _, _, url, sha = MODELS[n]
        p = os.path.join(models_dir(), fn)
        if os.path.exists(p) and hashlib.sha256(open(p, "rb").read()).hexdigest() == sha:
            say(f"{fn}: 이미 있음 (sha256 일치)")
            continue
        say(f"{fn}: 받는 중 {url}")
        tmp = p + ".part"
        urllib.request.urlretrieve(url, tmp)
        got = hashlib.sha256(open(tmp, "rb").read()).hexdigest()
        if got != sha:
            os.remove(tmp)
            sys.exit(f"{fn}: sha256 불일치 {got} ≠ {sha}")
        os.replace(tmp, p)
        say(f"{fn}: OK")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", default=os.path.dirname(TOOLS), help="spec/ 가 있는 폴더 (기본: tools/..)")
    ap.add_argument("--frontend", default=None, help="출력 frontend 폴더 (기본: SOL_FRONTEND > <root>/frontend)")
    ap.add_argument("--spec", action="append", help="스펙 파일 직접 (여러 번 가능)")
    ap.add_argument("--group", action="append", help="spec/<group>.assets.json (여러 번 가능)")
    ap.add_argument("--only", action="append", help="에셋 name (여러 번 가능)")
    ap.add_argument("--check", action="store_true", help="쓰지 않고 검사만 (영상 없이 됨)")
    ap.add_argument("--selftest", action="store_true", help="selftest 표시 스펙도 포함")
    ap.add_argument("--upscaler", default="auto", choices=["auto", "lanczos", *MODELS.keys()])
    ap.add_argument("--video", default=None)
    ap.add_argument("--fetch-models", nargs="*", default=None, metavar="NAME", help="모델 받기 (기본 edsr4 edsr3 espcn4 fsrcnn4)")
    args = ap.parse_args()

    if args.fetch_models is not None:
        fetch_models(args.fetch_models or list(MODELS))
        return
    frontend = os.path.abspath(args.frontend or os.environ.get("SOL_FRONTEND") or os.path.join(args.root, "frontend"))
    files = spec_files(args.root, args.group, args.spec, args.selftest or bool(args.spec) or bool(args.group))
    specs = []
    try:
        for f in files:
            specs.append((f, load_spec(f)))
    except SpecError as e:
        sys.exit(f"[sol_crop] 스펙 오류: {e}")
    todo = [(d["group"], a) for f, d in specs for a in d["assets"]
            if a["kind"] == "crop" and (not args.only or a["name"] in args.only)]
    if args.only:
        missing = set(args.only) - {a["name"] for _, a in todo}
        if missing:
            sys.exit(f"[sol_crop] crop 에셋이 아니거나 없음: {sorted(missing)}")

    if args.check:
        vname = os.path.basename(args.video or os.environ.get("SOL_VIDEO") or sv.DEFAULT_VIDEO)
        bad = 0
        for g, a in todo:
            errs = check_one(g, a, frontend, vname)
            hard = [e for e in errs if "(경고)" not in e]
            for e in errs:
                say(("FAIL " if e in hard else "WARN ") + f"{g}.{a['name']}: {e}")
            if not errs:
                say(f"OK   {g}.{a['name']}")
            bad += bool(hard)
        say(f"{len(todo)}개 crop 검사, 실패 {bad}")
        sys.exit(1 if bad else 0)

    if not todo:
        say("만들 crop 에셋이 없다")
        return
    up = Upscaler(args.upscaler)
    say(f"업스케일러: {up.note}  ·  출력: {frontend}{os.sep}public{os.sep}sol")
    cache = {}
    for g, a in todo:
        rep = build_one(g, a, frontend, up, args.video, cache)
        say(json.dumps(rep, ensure_ascii=False))


if __name__ == "__main__":
    main()
