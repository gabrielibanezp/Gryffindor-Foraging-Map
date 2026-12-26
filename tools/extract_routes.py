"""Pisahin garis rute kuning (leech) & oranye (egg) dari screenshot map,
lalu bikin peta bersih (garis dihapus + label daerah yang ketimpa direstorasi) + overlay transparan per rute."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

src, outdir = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(int)
H, W, _ = im.shape
R, G, B = im[..., 0], im[..., 1], im[..., 2]

# deteksi garis rute kuning & oranye (termasuk piksel agak redup / anti-aliased)
yellow = (R > 155) & (G > 145) & (B < 165) & ((R - B) > 65) & (np.abs(R - G) < 60)
orange = (R > 160) & (G > 60) & (G < 165) & (B < 115) & ((R - G) > 38) & ((R - B) > 70)

# buang legenda tulisan "LEECH"/"EGG" di kanan
legend = np.zeros_like(yellow)
legend[340:395, 550:640] = True
yellow &= ~legend
orange &= ~legend

def dilate(mask, n=1):
    img = Image.fromarray((mask * 255).astype(np.uint8))
    for _ in range(n):
        img = img.filter(ImageFilter.MaxFilter(3))
    return np.asarray(img) > 0

core = yellow | orange
near = dilate(core, 4)
colorful = ((R - B) > 25) & (R > 95) & ~legend
white_text = (B > 165) & (R > 180) & (G > 180) & (np.abs(R - B) < 30)

route = (dilate(core, 1) | (near & colorful)) & ~white_text
route = dilate(route, 1) & ~white_text

# Area label yang ketimpa garis rute -> bersihin dulu biar nggak ninggalin bercak putih,
# lalu gambar ulang teksnya dengan rapi di atas medan yang udah mulus.
# Format: (teks, center_x, center_y, box (x1, y1, x2, y2))
RESTORE_LABELS = [
    ("SOUTH HOGWARTS REGION", 349, 293, (268, 285, 431, 301)),
    ("SOUTH SEA BOG",         380, 546, (331, 538, 428, 554)),
    ("POIDSEAR COAST",        461, 635, (411, 628, 511, 643)),
    ("MARUNWEEM LAKE",        525, 673, (466, 665, 584, 681)),
    ("MANOR CAPE",            504, 807, (463, 799, 546, 815)),
    ("CRAGCROFTSHIRE",        599, 779, (545, 771, 653, 787)),
    ("CLAGMAR COAST",         601, 850, (549, 842, 654, 858)),
]

inpaint_mask = route.copy()
for _, _, _, (x1, y1, x2, y2) in RESTORE_LABELS:
    inpaint_mask[y1:y2, x1:x2] = True

# isi piksel inpaint_mask dengan rata-rata tetangga (inpaint sederhana)
clean = im.astype(float).copy()
known = ~inpaint_mask
for _ in range(80):
    if known.all():
        break
    acc = np.zeros_like(clean)
    cnt = np.zeros((H, W))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy == 0 and dx == 0:
                continue
            k = np.roll(np.roll(known, dy, 0), dx, 1)
            c = np.roll(np.roll(clean, dy, 0), dx, 1)
            acc += c * k[..., None]
            cnt += k
    fill = (~known) & (cnt > 0)
    clean[fill] = acc[fill] / cnt[fill][:, None]
    known = known | fill

clean_img = Image.fromarray(clean.clip(0, 255).astype(np.uint8)).convert("RGBA")

# gambar ulang 6 label yang ketimpa rute biar tajam & serasi sama label asli
fnt = ImageFont.truetype(r"C:\Windows\Fonts\constan.ttf", 12)
for text, cx, cy, _ in RESTORE_LABELS:
    bbox = fnt.getbbox(text)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = round(cx - tw / 2 - bbox[0])
    ty = round(cy - th / 2 - bbox[1])

    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(shadow)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            ds.text((tx + dx, ty + dy), text, font=fnt, fill=(8, 8, 8, 175))
    shadow = shadow.filter(ImageFilter.GaussianBlur(0.9))
    clean_img = Image.alpha_composite(clean_img, shadow)

    fg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    df = ImageDraw.Draw(fg)
    df.text((tx, ty), text, font=fnt, fill=(235, 232, 224, 255))
    clean_img = Image.alpha_composite(clean_img, fg)

clean_img.convert("RGB").save(f"{outdir}/map-clean.jpg", quality=93)

def overlay(mask, rgb, name):
    m = dilate(mask, 1)
    a = np.zeros((H, W, 4), np.uint8)
    a[m] = (*rgb, 255)
    Image.fromarray(a).save(f"{outdir}/{name}")
    ys, xs = np.nonzero(mask)
    print(name, "pixels:", int(mask.sum()), "bbox x", xs.min(), xs.max(), "y", ys.min(), ys.max())

# mask overlay lebih longgar biar garisnya nyambung (nggak putus-putus)
warm = ((R - B) > 45) & (R > 120) & ~legend
ratio = G / np.maximum(R, 1)
leech_m = dilate(yellow, 2) & warm & (ratio > 0.78)
egg_m = dilate(orange, 2) & warm & (ratio <= 0.78)
overlay(leech_m | yellow, (255, 221, 51), "route-leech.png")
overlay(egg_m | orange, (255, 128, 40), "route-egg.png")
print("size", W, H)
