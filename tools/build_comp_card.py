"""Build a 2-page comp card PDF (5.5 x 8.5 in @ 200 dpi) for Sathya."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = ROOT + '/assets/img/'
OUT = ROOT + '/assets/sathya-comp-card.pdf'
PREVIEW = ROOT + '/assets/img/comp-card-preview.webp'

W, H = 1100, 1700
BG = (231, 230, 226)
INK = (22, 24, 22)
MUTED = (139, 141, 137)
TULIA = (142, 42, 51)
F = 'C:/Windows/Fonts/'
serif = lambda s: ImageFont.truetype(F + 'GARA.TTF', s)
serif_i = lambda s: ImageFont.truetype(F + 'GARAIT.TTF', s)
sans = lambda s: ImageFont.truetype(F + 'arial.ttf', s)
sans_b = lambda s: ImageFont.truetype(F + 'arialbd.ttf', s)


def spaced(d, xy, text, font, fill, tracking=0.0, anchor='l'):
    """Draw text with letter-spacing (tracking in px)."""
    widths = [d.textlength(c, font=font) for c in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if anchor == 'm':
        x -= total / 2
    elif anchor == 'r':
        x -= total
    for c, w in zip(text, widths):
        d.text((x, y), c, font=font, fill=fill)
        x += w + tracking
    return total


def fit(path, box_w, box_h, focus=(0.5, 0.4), bw=False, pre=None):
    """Cover-crop an image into box, upscaling gently if needed."""
    im = Image.open(path).convert('RGB')
    if pre:
        im = im.crop(pre)
    s = max(box_w / im.width, box_h / im.height)
    if s > 1:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=3))
    else:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    left = max(0, min(im.width - box_w, round((im.width - box_w) * focus[0])))
    top = max(0, min(im.height - box_h, round((im.height - box_h) * focus[1])))
    im = im.crop((left, top, left + box_w, top + box_h))
    if bw:
        im = ImageOps.grayscale(im).convert('RGB')
    return im


# ---------------- FRONT ----------------
front = Image.new('RGB', (W, H), BG)
pad = 60
photo_h = 1330
front.paste(fit(IMG + 'hero-vest-bw.webp', W - 2 * pad, photo_h, focus=(0.5, 0.5), pre=(600, 470, 1400, 1610)), (pad, pad))
d = ImageDraw.Draw(front)
# name
name_font = serif(150)
spaced(d, (W / 2, pad + photo_h + 40), 'SATHYA', name_font, INK, tracking=38, anchor='m')
spaced(d, (W / 2, pad + photo_h + 225), 'MODEL  ·  ACTOR  ·  FILM', sans_b(20), MUTED, tracking=6, anchor='m')
# tiny red rule
d.rectangle((W / 2 - 22, H - 52, W / 2 + 22, H - 50), fill=TULIA)

# ---------------- BACK ----------------
back = Image.new('RGB', (W, H), BG)
d = ImageDraw.Draw(back)
gap = 14
gw = (W - 2 * pad - gap) // 2
gh = 470
shots = [
    ('editorial-suit-container.webp', (0.45, 0.25)),
    ('tulia-facewash-smile.webp', (0.5, 0.3)),
    ('tulia-vest-chin.webp', (0.5, 0.25)),
    ('editorial-grey-blazer.webp', (0.5, 0.2)),
]
for i, (f, focus) in enumerate(shots):
    x = pad + (i % 2) * (gw + gap)
    y = pad + (i // 2) * (gh + gap)
    back.paste(fit(IMG + f, gw, gh, focus=focus), (x, y))

# info band
y0 = pad + 2 * gh + gap + 50
spaced(d, (pad, y0), 'SATHYA', serif(72), INK, tracking=16)
d.text((W - pad, y0 + 22), 'Model & Actor', font=serif_i(40), fill=MUTED, anchor='ra')

y1 = y0 + 118
d.line((pad, y1, W - pad, y1), fill=(200, 199, 194), width=2)
# each row: (label, value, sub-value, column span)
rows = [
    [('HEIGHT', '176 cm', "5' 9\"", 1), ('WEIGHT', '76 kg', '168 lb', 1), ('SHOE', '9', '', 1), ('EYES', 'Black', '', 1)],
    [('HAIR', 'Black', '', 1), ('LANGUAGES', 'Telugu  ·  Tamil  ·  English', '', 2), ('BASED IN', 'India', '', 1)],
]
cw = (W - 2 * pad) / 4
row_h = [150, 116]
yy = y1
for r, row in enumerate(rows):
    col = 0
    for label, v1, v2, span in row:
        x = pad + col * cw
        spaced(d, (x, yy + 24), label, sans_b(17), MUTED, tracking=4)
        d.text((x, yy + 54), v1, font=serif(44 if r == 0 else 38), fill=INK)
        if v2:
            d.text((x, yy + 104), v2, font=serif(28), fill=MUTED)
        if col:
            d.line((x - 18, yy + 20, x - 18, yy + row_h[r] - 14), fill=(200, 199, 194), width=2)
        col += span
    yy += row_h[r]
    d.line((pad, yy, W - pad, yy), fill=(200, 199, 194), width=2)

y2 = yy
spaced(d, (pad, y2 + 28), 'EMAIL', sans_b(16), MUTED, tracking=4)
d.text((pad, y2 + 54), 'dsathyanarayana2004@gmail.com', font=sans(27), fill=INK)
spaced(d, (W - pad, y2 + 28), 'PHONE', sans_b(16), MUTED, tracking=4, anchor='r')
d.text((W - pad, y2 + 54), '+91 90808 65593', font=sans(27), fill=INK, anchor='ra')
d.text((W / 2, H - 46), 'Instagram @sathya.inframe   ·   sathyamodel.vercel.app', font=sans(20), fill=MUTED, anchor='ms')

front.save(OUT, 'PDF', resolution=200, save_all=True, append_images=[back])

# side-by-side preview image for the website
pv = Image.new('RGB', (W * 2 + 40, H), BG)
pv.paste(front, (0, 0)); pv.paste(back, (W + 40, 0))
pv = pv.resize((pv.width // 2, pv.height // 2), Image.LANCZOS)
pv.save(PREVIEW, 'WEBP', quality=88, method=6)
print(OUT, os.path.getsize(OUT) // 1024, 'KB;', PREVIEW, pv.size)
