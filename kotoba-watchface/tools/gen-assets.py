# Genera le immagini della watchface Kotoba (Amazfit Bip 6, 390x450):
# cifre dell'ora (bianche = ore, azzurre = minuti), i due punti, l'area
# trasparente per il tocco e l'anteprima/icona 266x307.
# Uso: python tools/gen-assets.py   (dalla cartella kotoba-watchface)
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'bip6')
IMG = os.path.join(ROOT, 'images')
os.makedirs(IMG, exist_ok=True)

# Fredoka = lo stesso font "giocoso" dei titoli dell'app (OFL, tools/fonts/OFL.txt)
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts', 'Fredoka.ttf')
W, H = 62, 104          # dimensione di una cifra
WHITE = (255, 255, 255, 255)
BLUE = (43, 159, 218, 255)   # #2B9FDA, colore di Kotoba


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([600, 100])   # wght SemiBold, wdth 100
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

# aree trasparenti per il tocco sulla carta di studio (sinistra, centro, destra)
Image.new('RGBA', (90, 192), (0, 0, 0, 0)).save(os.path.join(IMG, 'tap_side.png'))
Image.new('RGBA', (170, 192), (0, 0, 0, 0)).save(os.path.join(IMG, 'tap_mid.png'))


def heart(size, color):
    k = 8
    im = Image.new('RGBA', (size * k, size * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = size * k
    r = s * 0.27
    d.ellipse((s * 0.04, s * 0.10, s * 0.04 + 2 * r, s * 0.10 + 2 * r), fill=color)
    d.ellipse((s * 0.96 - 2 * r, s * 0.10, s * 0.96, s * 0.10 + 2 * r), fill=color)
    d.polygon([(s * 0.06, s * 0.42), (s * 0.94, s * 0.42), (s * 0.5, s * 0.92)], fill=color)
    return im.resize((size, size), Image.LANCZOS)


def chevron(left, color=(110, 120, 140, 255)):
    k = 8
    w, h = 18 * k, 34 * k
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = [(w * 0.85, h * 0.08), (w * 0.15, h * 0.5), (w * 0.85, h * 0.92)]
    if not left:
        pts = [(w - x, y) for x, y in pts]
    d.line(pts, fill=color, width=int(3.2 * k), joint='curve')
    return im.resize((18, 34), Image.LANCZOS)


heart(26, (255, 111, 159, 255)).save(os.path.join(IMG, 'heart.png'))
chevron(True).save(os.path.join(IMG, 'prev.png'))
chevron(False).save(os.path.join(IMG, 'next.png'))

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
pv.alpha_composite(heart(26 * S, (255, 111, 159, 255)), (80 * S, 407 * S))
d.text((114 * S, 420 * S), '72', font=sm, fill=(255, 111, 159), anchor='lm')
d.text((272 * S, 420 * S), '85%', font=sm, fill=(255, 255, 255), anchor='rm')
d.rounded_rectangle((280 * S, 410 * S, 312 * S, 430 * S), radius=4 * S, outline=(255, 255, 255), width=2 * S)
d.rectangle((283 * S, 413 * S, 306 * S, 427 * S), fill=(255, 255, 255))
d.rectangle((312 * S, 416 * S, 315 * S, 424 * S), fill=(255, 255, 255))
pv.alpha_composite(chevron(True).resize((18 * S, 34 * S)), (36 * S, 275 * S))
pv.alpha_composite(chevron(False).resize((18 * S, 34 * S)), (336 * S, 275 * S))
pv = pv.convert('RGB').resize((266, 307), Image.LANCZOS)
pv.save(os.path.join(IMG, 'preview.png'))
pv.save(os.path.join(ROOT, 'icon.png'))
print('ok')
