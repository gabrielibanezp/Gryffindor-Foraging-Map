"""Siapin aset gambar: ikon item (hapus angka jumlah) + logo Gryffindor transparan."""
import numpy as np
from PIL import Image, ImageDraw
from collections import deque

UP = r"C:/Users/gabriel artemis/.gemini/antigravity/brain/be28ad8f-16ab-465a-94f3-1586c9b074dc/.user_uploaded/"
OUT = r"c:/Users/gabriel artemis/OneDrive/Desktop/Hogwarts-Field-Guide/assets/"

def icon(src, out, box, crop):
    im = Image.open(UP + src).convert("RGBA")
    a = np.asarray(im)
    # warna latar gelap di dalam frame
    bg = tuple(int(v) for v in np.median(a[100:130, 30:45].reshape(-1, 4), axis=0))
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=bg)
    im = im.crop(crop).resize((128, 128), Image.LANCZOS)
    im.save(OUT + out)

icon("media_1798278956626_e4698eed.png", "icon-egg.png", (138, 152, 215, 195), (57, 50, 167, 160))
icon("media_1798278969843_34b58763.png", "icon-leech.png", (128, 132, 199, 185), (36, 30, 156, 150))

# logo: buang latar putih (flood fill dari pinggir), crop rapat
im = Image.open(UP + "media_1798279026297_42e35e9b.jpg").convert("RGBA")
a = np.asarray(im).copy()
H, W = a.shape[:2]
white = (a[..., 0] > 235) & (a[..., 1] > 235) & (a[..., 2] > 235)
seen = np.zeros((H, W), bool)
q = deque()
for x in range(W):
    for y in (0, H - 1):
        if white[y, x] and not seen[y, x]:
            seen[y, x] = True; q.append((y, x))
for y in range(H):
    for x in (0, W - 1):
        if white[y, x] and not seen[y, x]:
            seen[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for ny, nx in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
        if 0 <= ny < H and 0 <= nx < W and white[ny, nx] and not seen[ny, nx]:
            seen[ny, nx] = True; q.append((ny, nx))
a[seen, 3] = 0
ys, xs = np.nonzero(~seen)
logo = Image.fromarray(a).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
logo.thumbnail((400, 400), Image.LANCZOS)
logo.save(OUT + "gryffindor-crest.png")
# favicon
fav = logo.copy(); fav.thumbnail((64, 64), Image.LANCZOS); fav.save(OUT + "favicon.png")
print("ok", logo.size)
