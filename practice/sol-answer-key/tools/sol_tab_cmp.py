"""상태 스크린샷 ↔ 영상 기준 프레임 겹쳐보기 (tools/sol_tab_shots.cjs 의 보조 — 혼자 써도 된다).

  python -I tools/sol_tab_cmp.py --job <out>/job.json          # sol_tab_shots.cjs 가 만든 작업 파일 (상태 여러 개)
  python -I tools/sol_tab_cmp.py --shot s.png --ref '{"i0":1674,"i1":1749}' --out <폴더> [--name top] \
         [--mask x0,y0,x1,y1 ...] [--region 이름:x0,y0,x1,y1 ...] [--thresh 30] [--max-shift 2]

기준 프레임 (ref)
  {"i0": 1674, "i1": 1749}  /  {"t0": 93.2, "t1": 99.0}   정지 구간 → sol_video.ref_cached 채널별 중앙값 (tools/ref/cache 캐시)
  [{"i0":…,"i1":…}, {…}]                                   여러 구간 → 쓴 프레임 전부의 중앙값 (캐시 없음)
  {"t": 82.0}                                              한 시각 → 프레임 폴더(--frames-dir · SOL_FRAMES, 파일 t_082.0.png —
                                                            0.1초 격자 mm10)에 있으면 그 그림, 없으면 영상에서 frame_at(t) 한 장
  {"i": 1458}                                              프레임 번호 한 장 (영상)
  {"png": "C:/…/x.png"}                                    576x1280(또는 720x1600) 그림 파일 그대로

비교 (2x = 스크린샷 720x1600 기준, 1 CSS px = 2 화소)
  기준 576x1280 을 Lanczos 로 720x1600. 마스크(CSS px 상자: 상태바 0–24 · data-sol-art-mask 요소 · 상태 mask) 밖 화소만 센다.
  지표 (영역마다 — 기본 영역 'screen' = 화면 전체, 상태의 regions 로 더):
    meanAbs        채널 평균 절대차 0–255 (그대로 놓았을 때)
    pctOver        채널 최대차 > thresh(기본 30) 화소 비율 %
    shift          기준을 옮겨 가며(±max-shift CSS px, 정수 2x 화소 → 0.05 CSS 단위로 다듬음) 평균 절대차가 가장 작은 이동 (CSS px,
                   +x = 기준을 오른쪽으로 옮겨야 맞음 = 앱이 영상보다 오른쪽) — '정렬 오차 추정'. texture(영역 기울기 세기)가 작으면
                   (< 2) 이동이 잘 정해지지 않는다 → shiftReliable false
    meanAbsAtShift 그 이동 뒤 평균 절대차 (남는 차 = 모양·색 차)
  그림: <name>_side.png (앱 | 영상) · <name>_blend.png (반반) · <name>_heat.png (|차| x4, 마스크는 회청 줄무늬, 영역은 노란 테)
  JSON: <name>.json (상태별) · job 이면 <out>/summary.json (전체)
이 숫자는 측정이지 판정이 아니다 — 그림(heat · blend)을 직접 보고 판단한다 (한 화소 밀린 가장자리도 평균을 크게 만든다).
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

TOOLS = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, TOOLS)
import sol_video as sv  # noqa: E402

SHOT_W, SHOT_H = 720, 1600  # 360x800 @ DSF 2
PX_PER_CSS = SHOT_W / sv.CSS_W  # 2.0


# ───────────────────────── 기준 프레임 ─────────────────────────

def load_ref(ref, frames_dir=None, video=None):
    """ref 명세 → (RGB uint8 576x1280 또는 720x1600, 설명 dict)"""
    if isinstance(ref, list):
        idx_all = []
        for r in ref:
            i0, i1 = sv.interval(video, r)
            idx_all.append((i0, i1, sv.sample_indices(i0, i1)))
        stack = []
        for i0, i1, want in idx_all:
            stack += [f for _, _, f in sv.iter_frames(video, i0, i1, want=set(want))]
        med = sv.median_stack(np.stack(stack))
        return med, {"kind": "median", "intervals": [[a, b] for a, b, _ in idx_all], "frames": len(stack)}
    if not isinstance(ref, dict):
        raise ValueError(f"ref 형식: {ref!r}")
    if "png" in ref:
        return np.asarray(Image.open(ref["png"]).convert("RGB")), {"kind": "png", "png": ref["png"]}
    if "i0" in ref or "t0" in ref:
        i0, i1 = sv.interval(video, ref)
        med, _dev, meta = sv.ref_cached(video, i0, i1)
        return med, {"kind": "median", "i0": i0, "i1": i1, "t0": meta["t0"], "t1": meta["t1"], "frames": meta["frames"]}
    if "t" in ref:
        t = float(ref["t"])
        fd = frames_dir or os.environ.get("SOL_FRAMES")
        if fd:
            p = os.path.join(fd, f"t_{t:05.1f}.png")
            if os.path.exists(p):
                return np.asarray(Image.open(p).convert("RGB")), {"kind": "frames-dir", "png": p, "t": t}
        i = sv.frame_at(video, t)
        return sv.read_frame(video, i), {"kind": "frame", "i": i, "t": t, "pts": sv.pts(video)[i]}
    if "i" in ref:
        i = int(ref["i"])
        return sv.read_frame(video, i), {"kind": "frame", "i": i, "pts": sv.pts(video)[i]}
    raise ValueError(f"ref 는 {{i0,i1}} · {{t0,t1}} · [구간…] · {{t}} · {{i}} · {{png}}: {ref!r}")


def to_shot_size(img):
    if img.shape[1] == SHOT_W and img.shape[0] == SHOT_H:
        return img.astype(np.float32)
    return np.asarray(Image.fromarray(img).resize((SHOT_W, SHOT_H), Image.LANCZOS)).astype(np.float32)


# ───────────────────────── 마스크·영역 ─────────────────────────

def rect_px(r):
    """CSS [x0,y0,x1,y1] → 2x 화소 (바깥으로 넓힘)"""
    x0, y0, x1, y1 = [float(v) for v in r]
    return (max(0, int(np.floor(x0 * PX_PER_CSS))), max(0, int(np.floor(y0 * PX_PER_CSS))),
            min(SHOT_W, int(np.ceil(x1 * PX_PER_CSS))), min(SHOT_H, int(np.ceil(y1 * PX_PER_CSS))))


def build_mask(masks):
    m = np.zeros((SHOT_H, SHOT_W), bool)
    for r in masks:
        x0, y0, x1, y1 = rect_px(r)
        if x1 > x0 and y1 > y0:
            m[y0:y1, x0:x1] = True
    return m


# ───────────────────────── 정렬 추정 ─────────────────────────

def _shift_img(img, dx, dy):
    """img(H×W 또는 H×W×3 float32)를 (dx, dy) 2x 화소 옮긴 것 (소수는 쌍선형)"""
    import cv2
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(img, M, (img.shape[1], img.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def estimate_shift(shot_g, ref_g, valid, max_shift_css=2.0):
    """valid(bool) 화소에서 |shot − shift(ref)| 평균이 가장 작은 (dx, dy) — 2x 화소. 정수 탐색 → 0.1 화소(0.05 CSS) 다듬기."""
    ys, xs = np.nonzero(valid)
    if len(ys) < 50:
        return None
    m = int(np.ceil(max_shift_css * PX_PER_CSS))
    y0, y1 = max(0, ys.min() - m), min(SHOT_H, ys.max() + 1 + m)
    x0, x1 = max(0, xs.min() - m), min(SHOT_W, xs.max() + 1 + m)
    S = shot_g[y0:y1, x0:x1]
    R = ref_g[y0:y1, x0:x1]
    V = valid[y0:y1, x0:x1]

    def cost(dx, dy):
        Rs = _shift_img(R, dx, dy)
        return float(np.abs(S - Rs)[V].mean())

    best = (0.0, 0.0, cost(0, 0))
    for dy in range(-m, m + 1):
        for dx in range(-m, m + 1):
            c = cost(dx, dy)
            if c < best[2] - 1e-9:
                best = (float(dx), float(dy), c)
    bx, by, bc = best
    for step in (0.5, 0.25, 0.1):
        improved = True
        while improved:
            improved = False
            for ddx, ddy in ((step, 0), (-step, 0), (0, step), (0, -step)):
                nx, ny = bx + ddx, by + ddy
                if abs(nx) > m or abs(ny) > m:
                    continue
                c = cost(nx, ny)
                if c < bc - 1e-9:
                    bx, by, bc = nx, ny, c
                    improved = True
    return bx, by, bc


def texture(gray, valid):
    gy, gx = np.gradient(gray)
    g = np.hypot(gx, gy)
    return float(g[valid].mean()) if valid.any() else 0.0


# ───────────────────────── 그림 ─────────────────────────

def stripes(h, w):
    yy, xx = np.mgrid[0:h, 0:w]
    return ((xx + yy) // 6) % 2 == 0


def write_images(prefix, shot, ref, mask, regions):
    s8 = np.clip(shot, 0, 255).astype(np.uint8)
    r8 = np.clip(ref, 0, 255).astype(np.uint8)
    side = np.full((SHOT_H, SHOT_W * 2 + 4, 3), (255, 0, 255), np.uint8)
    side[:, :SHOT_W] = s8
    side[:, SHOT_W + 4:] = r8
    Image.fromarray(side).save(prefix + "_side.png")
    Image.fromarray(((shot + ref) / 2).clip(0, 255).astype(np.uint8)).save(prefix + "_blend.png")
    d = np.abs(shot - ref).max(axis=2)
    heat = np.zeros((SHOT_H, SHOT_W, 3), np.uint8)
    v = np.clip(d * 4, 0, 255).astype(np.uint8)
    heat[..., 0] = v
    heat[..., 1] = (v * 0.55).astype(np.uint8)
    heat[..., 2] = (v * 0.1).astype(np.uint8)
    st = stripes(SHOT_H, SHOT_W)
    heat[mask & st] = (70, 80, 100)
    heat[mask & ~st] = (40, 45, 60)
    for _name, r in regions:
        x0, y0, x1, y1 = rect_px(r)
        heat[y0:y1, max(0, x0):x0 + 1] = (255, 230, 0)
        heat[y0:y1, max(0, x1 - 1):x1] = (255, 230, 0)
        heat[y0:y0 + 1, x0:x1] = (255, 230, 0)
        heat[max(0, y1 - 1):y1, x0:x1] = (255, 230, 0)
    Image.fromarray(heat).save(prefix + "_heat.png")


# ───────────────────────── 한 상태 ─────────────────────────

def compare(state, out_dir, frames_dir=None, video=None, thresh=30, max_shift=2.0):
    name = state["name"]
    shot = np.asarray(Image.open(state["shot"]).convert("RGB"))
    if shot.shape[:2] != (SHOT_H, SHOT_W):
        raise ValueError(f"{name}: 스크린샷이 {SHOT_W}x{SHOT_H} 가 아니다: {shot.shape[1]}x{shot.shape[0]} (360x800 @ DSF 2 로 찍는다)")
    ref_img, ref_desc = load_ref(state["ref"], frames_dir, video)
    ref = to_shot_size(ref_img)
    shot = shot.astype(np.float32)
    masks = [list(map(float, r)) for r in state.get("masks", [])]
    mask = build_mask(masks)
    regions = [("screen", [0, 0, sv.CSS_W, sv.CSS_H])] + [(k, v) for k, v in (state.get("regions") or {}).items()]
    shot_g = shot.mean(axis=2)
    ref_g = ref.mean(axis=2)
    diff_max = np.abs(shot - ref).max(axis=2)
    diff_mean = np.abs(shot - ref).mean(axis=2)
    res = {"name": name, "ref": ref_desc, "masks": masks, "maskedPct": round(float(mask.mean() * 100), 2), "regions": {}}
    for rname, r in regions:
        x0, y0, x1, y1 = rect_px(r)
        inside = np.zeros_like(mask)
        inside[y0:y1, x0:x1] = True
        valid = inside & ~mask
        n = int(valid.sum())
        if n == 0:
            res["regions"][rname] = {"rect": r, "pixels": 0}
            continue
        entry = {
            "rect": r,
            "pixels": n,
            "meanAbs": round(float(diff_mean[valid].mean()), 3),
            "pctOver": round(float((diff_max[valid] > thresh).mean() * 100), 3),
            "texture": round(texture(ref_g, valid), 3),
        }
        est = estimate_shift(shot_g, ref_g, valid, max_shift)
        if est:
            bx, by, bc = est
            # 기준을 (bx, by) 옮겨야 앱과 맞는다 = 앱 내용이 영상보다 (bx, by) 쪽에 있다
            entry["shift"] = [round(bx / PX_PER_CSS, 3), round(by / PX_PER_CSS, 3)]
            entry["meanAbsGrayAtShift"] = round(bc, 3)
            entry["meanAbsGray"] = round(float(np.abs(shot_g - ref_g)[valid].mean()), 3)
            entry["shiftReliable"] = entry["texture"] >= 2.0 and max(abs(bx), abs(by)) < max_shift * PX_PER_CSS - 0.01
        res["regions"][rname] = entry
    prefix = os.path.join(out_dir, name)
    write_images(prefix, shot, ref, mask, regions[1:])
    Image.fromarray(np.clip(ref_img, 0, 255).astype(np.uint8)).save(prefix + "_ref.png")
    with open(prefix + ".json", "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
    return res


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--job", help="sol_tab_shots.cjs 가 쓴 job.json")
    ap.add_argument("--shot")
    ap.add_argument("--ref", help="JSON (위 '기준 프레임')")
    ap.add_argument("--out")
    ap.add_argument("--name", default="state")
    ap.add_argument("--mask", action="append", default=[], help="CSS x0,y0,x1,y1 (여러 번)")
    ap.add_argument("--region", action="append", default=[], help="이름:x0,y0,x1,y1 (여러 번)")
    ap.add_argument("--thresh", type=int, default=30)
    ap.add_argument("--max-shift", type=float, default=2.0, help="정렬 탐색 범위 ±CSS px (기본 2)")
    ap.add_argument("--frames-dir", default=None, help="t_XXX.X.png 프레임 폴더 (기본 SOL_FRAMES)")
    ap.add_argument("--video", default=None)
    a = ap.parse_args()
    if a.job:
        with open(a.job, encoding="utf-8") as f:
            job = json.load(f)
        out = job["out"]
        results = []
        for st in job["states"]:
            if st.get("error"):
                results.append({"name": st["name"], "error": st["error"]})
                continue
            try:
                results.append(compare(st, out, a.frames_dir or job.get("framesDir"), a.video, job.get("thresh", a.thresh),
                                       job.get("maxShift", a.max_shift)))
            except Exception as e:  # 상태 하나가 실패해도 나머지는 계속
                results.append({"name": st["name"], "error": f"{type(e).__name__}: {e}"})
        with open(os.path.join(out, "summary.json"), "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=1)
        for r in results:
            if "error" in r:
                print(f"FAIL {r['name']}: {r['error']}")
                continue
            sc = r["regions"]["screen"]
            print(f"{r['name']}: screen meanAbs {sc.get('meanAbs')} · >{job.get('thresh', a.thresh)} {sc.get('pctOver')}% · "
                  f"shift {sc.get('shift')} (CSS px) · masked {r['maskedPct']}%")
            for k, v in r["regions"].items():
                if k != "screen" and v.get("pixels"):
                    print(f"   {k}: meanAbs {v['meanAbs']} · >thr {v['pctOver']}% · shift {v.get('shift')}"
                          f"{'' if v.get('shiftReliable') else ' (불확실)'} · 이동 뒤 회색 차 {v.get('meanAbsGrayAtShift')}")
        print(f"[sol_tab_cmp] {os.path.join(out, 'summary.json')}")
        return
    if not (a.shot and a.ref and a.out):
        ap.error("--job 또는 --shot · --ref · --out")
    os.makedirs(a.out, exist_ok=True)
    regions = {}
    for r in a.region:
        k, v = r.split(":", 1)
        regions[k] = [float(x) for x in v.split(",")]
    st = {"name": a.name, "shot": a.shot, "ref": json.loads(a.ref), "masks": [[float(x) for x in m.split(",")] for m in a.mask],
          "regions": regions}
    print(json.dumps(compare(st, a.out, a.frames_dir, a.video, a.thresh, a.max_shift), ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
