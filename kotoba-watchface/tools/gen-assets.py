# Genera le immagini della watchface Kotoba (Amazfit Bip 6, 390x450):
# cifre dell'ora (bianche = ore, azzurre = minuti), i due punti, l'area
# trasparente per il tocco e l'anteprima/icona 266x307.
# Uso: python tools/gen-assets.py   (dalla cartella kotoba-watchface)
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'bip6')
IMG = os.path.join(ROOT, 'images')
os.makedirs(IMG, exist_ok=True)

FONT = r'C:\Windows\Fonts\bahnschrift.ttf'
W, H = 62, 104          # dimensione di una cifra
WHITE = (255, 255, 255, 255)
BLUE = (43, 159, 218, 255)   # #2B9FDA, colore di Kotoba


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_name('Bold')
    except Exception:
        pass
    return f


def glyph(ch, color, w=W, h=H, size=120):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = font(size)
    l, t, r, b = d.textbbox((0, 0), ch, font=f)
    d.text(((w - (r - l)) / 2 - l, (h - (b - t)) / 2 - t), ch, font=f, fill=color)
    return im


for name, color in (('h', WHITE), ('m', BLUE)):
    os.makedirs(os.path.join(IMG, name), exist_ok=True)
    for n in range(10):
        glyph(str(n), color).save(os.path.join(IMG, name, f'{n}.png'))

glyph(':', WHITE, w=30).save(os.path.join(IMG, 'colon.png'))

# area trasparente per il tocco sulla carta di studio
Image.new('RGBA', (350, 192), (0, 0, 0, 0)).save(os.path.join(IMG, 'tap.png'))

# anteprima del quadrante (anche icona), 266x307 = 390x450 in scala
S = 3
pw, ph = 390 * S, 450 * S
pv = Image.new('RGBA', (pw, ph), (0, 0, 0, 255))
d = ImageDraw.Draw(pv)
for i, ch in enumerate('10'):
    pv.alpha_composite(glyph(ch, WHITE, W * S, H * S, 120 * S), (48 * S + i * 66 * S, 34 * S))
pv.alpha_composite(glyph(':', WHITE, 30 * S, H * S, 120 * S), (180 * S, 34 * S))
for i, ch in enumerate('09'):
    pv.alpha_composite(glyph(ch, BLUE, W * S, H * S, 120 * S), (214 * S + i * 66 * S, 34 * S))
jp = ImageFont.truetype(r'C:\Windows\Fonts\YuGothB.ttc', 90 * S)
sm = ImageFont.truetype(r'C:\Windows\Fonts\YuGothM.ttc', 26 * S)
d.text((195 * S, 166 * S), 'Gio 18 dic', font=sm, fill=(170, 170, 170), anchor='mm')
d.rounded_rectangle((20 * S, 196 * S, 370 * S, 388 * S), radius=28 * S, fill=(28, 36, 51))
d.text((195 * S, 220 * S), 'HIRAGANA', font=sm, fill=(255, 111, 159), anchor='mm')
d.text((195 * S, 286 * S), 'か', font=jp, fill=(255, 255, 255), anchor='mm')
d.text((195 * S, 356 * S), 'tocca per la soluzione', font=sm, fill=(110, 120, 140), anchor='mm')
d.text((40 * S, 420 * S), '♥ 72', font=sm, fill=(255, 111, 159), anchor='lm')
d.text((350 * S, 420 * S), '85%', font=sm, fill=(255, 255, 255), anchor='rm')
pv = pv.convert('RGB').resize((266, 307), Image.LANCZOS)
pv.save(os.path.join(IMG, 'preview.png'))
pv.save(os.path.join(ROOT, 'icon.png'))
print('ok')
