# 캐시백 광고 달력 · 돈주머니 그림(toss-home-cal-*.png)의 라이트용(.light.png) 만들기.
# 원래 그림은 다크 바탕에서 잘라 고리 같은 어두운 부분이 "반투명 흰색" 으로 저장돼 라이트 바탕에선 사라짐 →
# 다크 바탕(#171619)에 얹은 색을 그대로 불투명하게 쓰고, 종이 가장자리 얇은 띠 · 아래 테두리 잔점만 안쪽 색으로 채움.
# python3 scripts/toss-crops/cal-light.py src/assets/local/toss-home-cal-won.png src/assets/local/toss-home-cal-won.light.png
import cv2, numpy as np, sys
src, dst = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED).astype(np.float32)
bgr = im[..., :3]; a = im[..., 3] / 255
BG = np.array([25, 22, 23], np.float32)
dark = bgr * a[..., None] + BG * (1 - a[..., None])
t = np.clip((a - 0.05) / (0.16 - 0.05), 0, 1); na = t * t * (3 - 2 * t)
# 떠 있는 점 지우기
n, lab, st, _ = cv2.connectedComponentsWithStats((na > 0.3).astype(np.uint8), connectivity=8)
keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] >= 400
na = np.where(keep[lab] | (na <= 0.3), na, 0)
na = cv2.GaussianBlur(na, (0, 0), 0.6) * (cv2.dilate(keep[lab].astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)
# 종이 가장자리 얇은 띠: 어두운 바탕이 섞인 색 대신 안쪽 색
core = (a > 0.7).astype(np.uint8)
fill = cv2.inpaint(np.clip(dark, 0, 255).astype(np.uint8), 1 - core, 5, cv2.INPAINT_TELEA).astype(np.float32)
dist = cv2.distanceTransform(1 - core, cv2.DIST_L2, 3)
band = ((a < 0.7) & (dist <= 3.5)).astype(np.float32)
# 고리(두꺼운 반투명 영역)는 띠가 아님: 주변 7px 안에 반투명이 많은 곳은 빼기
semi = ((a > 0.08) & (a < 0.7)).astype(np.float32)
thick = cv2.blur(semi, (9, 9)) > 0.55
band[thick] = 0
# 아래쪽 바깥 테두리(투명한 곳에서 5px 안)의 어두운 잔점 → 안쪽 색
outside = (a < 0.05).astype(np.uint8)
d_out = cv2.distanceTransform(1 - outside, cv2.DIST_L2, 3)
lum = dark.mean(-1)
low = np.zeros_like(a, bool); low[int(a.shape[0] * 0.3):] = True
speck = low & (d_out <= 5) & (lum < 150)
band[speck] = 1
band = cv2.GaussianBlur(band, (0, 0), 0.8)[..., None]
col = dark * (1 - band) + fill * band
out = np.dstack([np.clip(col, 0, 255), np.clip(na * 255, 0, 255)]).astype(np.uint8)
cv2.imwrite(dst, out, [cv2.IMWRITE_PNG_COMPRESSION, 9])
