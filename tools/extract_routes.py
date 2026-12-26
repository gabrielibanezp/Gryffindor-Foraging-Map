"""Pisahin garis rute kuning (leech) & oranye (egg) dari screenshot map,
lalu bikin peta bersih (garis dihapus) + overlay transparan per rute."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, outdir = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(int)
H, W, _ = im.shape
R, G, B = im[..., 0], im[..., 1], im[..., 2]

yellow = (R > 170) & (G > 170) & (B < 130) & ((R - B) > 90) & (abs(R - G) < 60)
orange = (R > 190) & (G > 70) & (G < 175) & (B < 110) & ((R - G) > 50)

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
colorful = ((R - B) > 30) & (R > 100)
white_text = (B > 165) & (R > 180) & (G > 180) & ((R - B) < 30)

route = (dilate(core, 1) | (near & colorful)) & ~white_text
route = dilate(route, 1) & ~white_text


# isi piksel rute dengan rata-rata tetangga (inpaint sederhana)
clean = im.astype(float).copy()
known = ~route
for _ in range(60):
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

Image.fromarray(clean.clip(0, 255).astype(np.uint8)).save(f"{outdir}/map-clean.jpg", quality=92)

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
