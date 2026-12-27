# 토스 심볼 그림 다듬기: 녹화에서 잘라 속이 뭉개지고(압축 덩어리) 가장자리가 톱니 · 밝은 테두리 · 어두운 점인 것을
# 매끈한 가장자리 + 고른 속 + 2배 해상도로 다시 만듦 (보여 주는 크기는 그대로라 더 선명해짐).
#  - 모양: 파란 몸통만 (아래 그림자는 뺌 → 라이트 · 다크 같은 그림), 가면을 4배로 키워 흐리게 한 뒤 0.5 에서 잘라 매끈한 윤곽
#  - 색: 가장자리 바깥으로 안쪽 색을 채우고 (밝은 테두리 · 어두운 점 없앰) 가장자리 보존 흐림으로 압축 덩어리를 지움
# python3 scripts/toss-crops/clean-symbol.py  (이미 다듬은 그림 — 폭 900 이상 — 은 건너뜀)
import os
import cv2
import numpy as np

D = os.path.join(os.path.dirname(__file__), "../../src/assets/local")
UP = 2  # 결과 배율


def corners_of(pts, k, count=4, min_ang=50):
    n = len(pts)
    fwd = np.roll(pts, -k, 0) - pts
    bwd = pts - np.roll(pts, k, 0)
    ang = np.abs(np.degrees(np.arctan2(fwd[:, 0] * bwd[:, 1] - fwd[:, 1] * bwd[:, 0], (fwd * bwd).sum(1))))
    out = []
    for i in np.argsort(-ang):  # 큰 꺾임부터, 서로 k 안에 있으면 하나만
        if ang[i] < min_ang or len(out) == count:
            break
        if all(min(abs(i - j), n - abs(i - j)) > k for j in out):
            out.append(int(i))
    return sorted(out)


def ellipse_arc(seg, p0, p1):
    """seg 점들에 타원을 맞추고, p0 → p1 사이를 seg 가 지나는 쪽으로 촘촘히 (타원 위 점들)"""
    core = seg[len(seg) // 20 : len(seg) - len(seg) // 20]
    (cx, cy), (MA, ma), th = cv2.fitEllipse(core.astype(np.float32))
    t = np.radians(th)
    ax, ay = MA / 2, ma / 2
    def param(p):
        dx, dy = p[..., 0] - cx, p[..., 1] - cy
        u = dx * np.cos(t) + dy * np.sin(t)
        v = -dx * np.sin(t) + dy * np.cos(t)
        return np.arctan2(v / ay, u / ax)
    def at(phi):
        u, v = ax * np.cos(phi), ay * np.sin(phi)
        return np.stack([cx + u * np.cos(t) - v * np.sin(t), cy + u * np.sin(t) + v * np.cos(t)], -1)
    a0, a1, am = param(p0), param(p1), param(seg[len(seg) // 2])
    # a0 → a1 방향 중 가운데 점(am)을 지나는 쪽
    d = (a1 - a0) % (2 * np.pi)
    if not ((am - a0) % (2 * np.pi) < d):
        d -= 2 * np.pi
    arc = at(a0 + d * np.linspace(0, 1, 400))
    err = np.sqrt(((at(param(core)) - core) ** 2).sum(1)).mean()
    return arc, err


def smooth_alpha(body, w, h):
    """윤곽을 다시 그림: 토스 심볼 = 기울여 본 반원 두 장 → 바깥 둘레 = 타원 호 2개 + 접힌 선 짧은 직선 2개.
    4배 가면 윤곽에서 꺾인 곳 4개(위 · 아래 끝, 날개가 접힌 선에 닿는 두 곳)를 찾고, 긴 두 조각에 타원을 맞춰 호로 바꿈 → 8배로 칠해 줄임"""
    S = 4
    big = cv2.resize(body, (w * S, h * S), interpolation=cv2.INTER_CUBIC)
    m = (cv2.GaussianBlur(big, (0, 0), 2.5 * S) > 0.5).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    pts = max(cs, key=cv2.contourArea)[:, 0, :].astype(np.float64)
    n = len(pts)
    cor = corners_of(pts, 20 * S)
    segs = [(cor[i], cor[(i + 1) % 4] + (n if i == 3 else 0)) for i in range(4)]
    lens = [b_ - a_ for a_, b_ in segs]
    arcs = set(np.argsort(lens)[-2:])  # 긴 두 조각 = 호
    poly = []
    for i, (a_, b_) in enumerate(segs):
        seg = pts[np.arange(a_, b_ + 1) % n]
        if i in arcs:
            arc, err = ellipse_arc(seg, seg[0], seg[-1])
            print(f"   호 {i}: 점 {len(seg)}, 타원과 평균 차 {err / S:.2f}px")
            poly.append(np.concatenate([seg[:1], arc[1:-1]]))
        else:
            poly.append(seg[:1])  # 직선 (다음 꺾인 곳까지)
    poly = np.concatenate(poly)
    R = 8 * UP  # 칠하는 배율 (결과 배율의 8배)
    canvas = np.zeros((h * R, w * R), np.uint8)
    cv2.fillPoly(canvas, [np.round((poly + 0.5) * (R / S) - 0.5).astype(np.int32)], 255, lineType=cv2.LINE_8)
    return cv2.resize(canvas.astype(np.float32) / 255, (w * UP, h * UP), interpolation=cv2.INTER_AREA)


def clean(name):
    path = os.path.join(D, name)
    src = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if src.shape[1] >= 900:
        print(name, "건너뜀 (이미 다듬음)")
        return
    bgr = src[..., :3].astype(np.float32)
    a = src[..., 3].astype(np.float32) / 255
    b, g, r = bgr[..., 0], bgr[..., 1], bgr[..., 2]
    blue = np.clip((b - r - 40) / 60, 0, 1)  # 파란 몸통 (그림자 · 바탕 찌꺼기는 파랑이 약함)
    body = np.clip((a - 0.3) / 0.4, 0, 1) * blue
    h, w = body.shape
    # 윤곽: 4배로 키워 흐리게 → 0.5 에서 좁게 자름 → 결과 배율로 줄임 (부드러운 테두리)
    alpha = smooth_alpha(body, w, h)
    # 색: 확실한 속(core)만 남기고 나머지는 안쪽 색으로 채움 (inpaint)
    core = (body > 0.95).astype(np.uint8)
    core = cv2.erode(core, np.ones((3, 3), np.uint8), iterations=4)
    filled = cv2.inpaint(np.clip(bgr, 0, 255).astype(np.uint8), (1 - core).astype(np.uint8), 6, cv2.INPAINT_TELEA)
    # 압축 덩어리 지우기: 가장자리(가운데 접힌 선)는 살리는 흐림 두 번
    sm = cv2.bilateralFilter(filled, 9, 18, 7)
    sm = cv2.bilateralFilter(sm, 9, 14, 7)
    col = cv2.resize(sm, (w * UP, h * UP), interpolation=cv2.INTER_CUBIC)
    out = np.dstack([col, np.clip(alpha * 255, 0, 255).astype(np.uint8)])
    cv2.imwrite(path, out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print(name, f"{w}x{h} → {w * UP}x{h * UP}")


for n in ["toss-symbol-splash.png", "toss-symbol.png"]:
    clean(n)
