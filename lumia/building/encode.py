"""Called by render.mjs: encode.py <folder of large PNG frames> <assets folder> <ms per frame>"""
import re
import sys
from pathlib import Path
from PIL import Image

SIZE = (800, 450)
# One palette for all frames, no dither: the size limit needs it. The model's own colours stay exact;
# these are the edge blends. The list is fixed so that a change of motion cannot change the still.
# Choose it again if the model's colours change.
EDGES = """
    090A0B 313F49 3F5566 4E3B39 526A7D 5A7283 62798A 6E4338 6E8493
    766766 768B9A 7E92A0 8A7570 8F4B38 916457 A77769 AD6049 B4A7A5
    B89B94 B9502E BBC3C7 BD8F83 C18472 C57861 C96D50
""".split()
LIMIT = 200 * 1024

source, assets, ms = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
frames = [Image.open(f).convert("RGB").resize(SIZE, Image.BOX) for f in sorted(source.glob("*.png"))]
if len(frames) < 2 or frames[0].getbbox():
    sys.exit("No frames, or frame 0 is not black")

model = (Path(__file__).parent / "skti-building.mjs").read_text()
palette = [bytes.fromhex(h) for h in ["000000", *re.findall(r'"#([0-9A-F]{6})"', model), *EDGES]]
distance = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
colours = {c for f in frames for c in f.getdata()}
nearest = {c: tuple(min((distance(c, p), p) for p in palette)[1]) for c in colours}
for f in frames:
    f.putdata([nearest[c] for c in f.getdata()])

animated, still = assets / "skti-building-3d.webp", assets / "skti-building-3d-still.webp"
frames[0].save(animated, save_all=True, append_images=frames[1:], duration=ms, loop=1, lossless=True, quality=100, method=6, minimize_size=True)
# The still comes from the finished file, so swapping one for the other cannot jump.
with Image.open(animated) as im:
    im.seek(im.n_frames - 1)
    im.convert("RGB").save(still, lossless=True, quality=100, method=6)

total = animated.stat().st_size + still.stat().st_size
print(f"{animated.stat().st_size} + {still.stat().st_size} = {total} bytes")
if total > LIMIT:
    sys.exit("Over 200 KB")
