#!/usr/bin/env python3
"""APK 아이콘 만들기 (SOL 답지 — 연습용 앱, frontend/public/icons/sol-badge.svg 자리표시 디자인을 그대로 따른다).

그림: 꽉 찬 파란 원(#025CF9) + 흰 "S" (woori-answer-key/tools/woori_apk_icon.py 와 같은 자리에 쓰는 자리표시 아이콘 생성 스크립트).
  - res/mipmap-*/ic_launcher.png         legacy(원형, 테두리까지 꽉 찬 파란 원 + 흰 S, 투명 배경)
  - res/mipmap-*/ic_launcher_round.png   위와 동일(이미 원이라 모양이 같다)
  - res/mipmap-*/ic_launcher_foreground.png  적응형 아이콘 전경(투명 배경 + 흰 S만, 배경 레이어는 ic_launcher_background 색이 맡는다)
  - res/values/ic_launcher_background.xml   색을 #025CF9 로 (mipmap-anydpi-v26/ic_launcher*.xml 이 이미 @color/ic_launcher_background 를 쓴다 — 고칠 필요 없음)
사용: python3 tools/sol_apk_icon.py  (frontend/android 가 있어야 한다 — 먼저 npx cap add android)
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, 'frontend', 'android', 'app', 'src', 'main', 'res')

BLUE = '#025CF9'
WHITE = '#FFFFFF'

FONT_CANDIDATES = [
    '/usr/share/fonts/opentype/inter/Inter-Bold.otf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
]

DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}


def load_font(size):
    for path in FONT_CANDIDATES:
        if os.path.isfile(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)  # 최후 수단


def render_legacy(size_px):
    """꽉 찬 파란 원(투명 배경) + 흰 S — sol-badge.svg 와 같은 그림, 해상도만 다르다."""
    k = 8  # 크게 그려 줄여서 가장자리를 부드럽게
    big = size_px * k
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse((0, 0, big - 1, big - 1), fill=BLUE)
    font = load_font(round(big * 0.54))
    d.text((big / 2, big / 2 * 1.02), 'S', font=font, fill=WHITE, anchor='mm')
    return img.resize((size_px, size_px), Image.LANCZOS)


def render_foreground(size_px):
    """적응형 아이콘 전경 — 투명 배경 + 흰 S만 (안전 영역: 108 중 가운데 66 지름 원 안에 들어오게)."""
    k = 8
    big = size_px * k
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    font = load_font(round(big * 0.40))
    d.text((big / 2, big / 2 * 1.02), 'S', font=font, fill=WHITE, anchor='mm')
    return img.resize((size_px, size_px), Image.LANCZOS)


def main():
    if not os.path.isdir(RES):
        sys.exit(f'없음: {RES} (먼저 cd frontend && npx cap add android)')
    for name, f in DENSITIES.items():
        d = os.path.join(RES, f'mipmap-{name}')
        os.makedirs(d, exist_ok=True)
        legacy = render_legacy(round(48 * f))
        legacy.save(os.path.join(d, 'ic_launcher.png'), optimize=True)
        legacy.save(os.path.join(d, 'ic_launcher_round.png'), optimize=True)
        render_foreground(round(108 * f)).save(os.path.join(d, 'ic_launcher_foreground.png'), optimize=True)

    bg_xml = os.path.join(RES, 'values', 'ic_launcher_background.xml')
    with open(bg_xml, 'w', encoding='utf-8') as fh:
        fh.write(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<resources>\n'
            f'    <color name="ic_launcher_background">{BLUE}</color>\n'
            '</resources>\n'
        )

    # 미리보기 (저장소 밖 tools/out)
    out = os.path.join(ROOT, 'tools', 'out', 'apk')
    os.makedirs(out, exist_ok=True)
    render_legacy(192).save(os.path.join(out, 'icon-preview.png'))
    print('ok', RES)


if __name__ == '__main__':
    main()
