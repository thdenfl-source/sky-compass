# 설치형 앱(안드로이드) 아이콘 — 웹앱 링크 아이콘(../icon-maskable-512.png · ../icon-512.png)과 같은 그림으로 만든다.
# 아이콘 그림을 바꾸면 한 번 돌려 native/res/android/ 를 새로 만들고 함께 커밋한다(Pillow 필요).
#   python3 native/scripts/make-icons.py
# patch-android.mjs 가 이 폴더를 android/app/src/main/res/ 에 덮어 넣는다.
#
# · 적응형 아이콘(Android 8+): 108dp 판 가운데 72dp 만 보인다(모양 마스크는 기기마다).
#   보이는 72dp 에 maskable 그림 전체가 들어가게 판의 2/3 크기로 가운데 두고, 나머지는 같은 바탕색으로 채운다.
#   그래서 홈 화면에서 웹앱 바로가기 아이콘과 같은 크기 · 같은 모양으로 보인다.
# · 옛 아이콘(Android 7 이하): 48dp 네모 · 동그라미.
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'native', 'res', 'android')
BG = (5, 9, 13, 255)          # 아이콘 바탕(#05090D) — values/ic_launcher_background.xml 과 같게
DPI = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}

mask = Image.open(os.path.join(ROOT, 'icon-maskable-512.png')).convert('RGBA')
full = Image.open(os.path.join(ROOT, 'icon-512.png')).convert('RGBA')

def save(im, d, name):
    p = os.path.join(OUT, 'mipmap-' + d); os.makedirs(p, exist_ok=True)
    im.save(os.path.join(p, name), optimize=True)

for d, k in DPI.items():
    fg = round(108 * k); inner = round(72 * k)
    can = Image.new('RGBA', (fg, fg), BG)
    pic = mask.resize((inner, inner), Image.LANCZOS)
    can.paste(pic, ((fg - inner) // 2, (fg - inner) // 2), pic)
    save(can, d, 'ic_launcher_foreground.png')
    n = round(48 * k)
    sq = full.resize((n, n), Image.LANCZOS)
    save(sq, d, 'ic_launcher.png')
    big = full.resize((n * 4, n * 4), Image.LANCZOS)
    m = Image.new('L', big.size, 0); ImageDraw.Draw(m).ellipse((0, 0, big.size[0] - 1, big.size[1] - 1), fill=255)
    rd = Image.new('RGBA', big.size, (0, 0, 0, 0)); rd.paste(big, (0, 0), m)
    save(rd.resize((n, n), Image.LANCZOS), d, 'ic_launcher_round.png')
print('아이콘을 만들었습니다 →', os.path.relpath(OUT, ROOT))
