# 토스 시작화면 심볼의 라이트 모드 판: toss-symbol-splash.png (다크 녹화에서 잘라 가장자리 · 아래 그림자가 어두움)
# → 파란 몸통만 남기고 가장자리 색은 안쪽 파랑으로 채워 흰 바탕에서 검은 점이 안 보이게 → toss-symbol-splash.light.png
# python3 scripts/toss-crops/splash-light.py  (앱은 라이트 테마면 .light.png 를 고름 — src/assets/Asset.tsx localAsset)
import os
from PIL import Image, ImageFilter
import numpy as np

D = os.path.join(os.path.dirname(__file__), "../../src/assets/local")
im = Image.open(os.path.join(D, "toss-symbol-splash.png")).convert("RGBA")
A = np.asarray(im).astype(float)
a = A[..., 3] / 255
core = (a > 0.95) & (A[..., 2] > 120)  # 진한 파랑 속살
acc = np.where(core[..., None], A[..., :3], 0)
w = core.astype(float)
for _ in range(6):  # 속살 색을 바깥으로 번지게
    acc = np.asarray(Image.fromarray(acc.clip(0, 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(1))).astype(float)
    w = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(1))).astype(float) / 255
fill = np.where(w[..., None] > 0.01, acc / np.maximum(w[..., None], 0.01), 0)
rgb = np.where(core[..., None], A[..., :3], fill)
blue = (A[..., 2] - A[..., 0]) / 255
body = np.clip((a - 0.25) / 0.6, 0, 1) * np.clip((blue - 0.15) / 0.25, 0, 1)  # 그림자(파랑 약함)는 뺌
alpha = np.asarray(Image.fromarray((body * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(float)
out = np.concatenate([rgb, alpha[..., None]], 2).clip(0, 255).astype(np.uint8)
Image.fromarray(out, "RGBA").save(os.path.join(D, "toss-symbol-splash.light.png"), optimize=True)
print("toss-symbol-splash.light.png")
