"""Turn raw engravings (black ink on white, cut out on magenta) into web plates.

    python tools/plates.py <raw-dir> [name ...]

Stage plates are one grayscale image: the ink on top, the coverage mask below it
at half size. Lossy formats subsample color, so packing the two into separate
channels would blur the ink. HTML plates are exported already printed in their era's colors.
Needs numpy, opencv and Pillow.
"""
import json, sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "plates"
MANIFEST = ROOT / "src" / "stage" / "plates.json"
GUTTER = 16

ERAS = {
    "under": ("#cfd3ae", "#0a0b07"),
    "gold": ("#eadf8f", "#23260c"),
    "celadon": ("#a9cfb9", "#0c2b25"),
    "red": ("#d8402a", "#170404"),
    "bone": ("#fff1e8", "#170404"),
}

# name: (raw file, widths, options)
STAGE = {
    "room": ("room-back", (2048, 1152), {}),
    "guests": ("guests", (2048, 1152), {}),
    "watchett": ("watchett", (640,), {"trim": True}),
    "delhi": ("delhi-far", (2560, 1408), {}),
    "metro": ("metro", (2048, 1152), {}),
    "mound": ("mound", (2048, 1152), {}),
    "city": ("future-city", (2048, 1152), {}),
    "valley": ("valley-802", (2560, 1408), {}),
    "garden": ("garden-front", (2048, 1152), {}),
    "sphinx": ("sphinx", (1280, 768), {"trim": True}),
    "beach": ("beach", (2560, 1408), {}),
    "moon": ("moon", (512,), {"trim": True}),
    "snail": ("snail", (512,), {"trim": True}),
    "soil": ("strata", (1408,), {"top": 0.11}),
}
# name: (raw file, sprite names left to right, height of each)
SHEETS = {
    "towers": ("towers", ("scaffold", "office", "housing", "crane", "highrise"), 960),
    "trees": ("trees", ("sapling", "neem", "banyan"), 900),
    "clouds": ("clouds", ("cloud-low", "cloud-tall"), 420),
}
# name: (raw file, era, width, options)
HTML = {
    "cavern-arul": ("cavern-arul", "under", 1800, {}),
    "cavern-passbook": ("cavern-passbook", "under", 1800, {}),
    "cavern-reflect": ("cavern-reflect", "under", 1800, {}),
    "cavern-codecontext": ("cavern-codecontext", "under", 1800, {}),
    "palace": ("palace", "celadon", 2200, {}),
    "well": ("well", "gold", 720, {"trim": True}),
    "flowers": ("flowers", "bone", 720, {"trim": True}),
    "crab": ("crab", "red", 1100, {"trim": True}),
}
# The strip of turf in the projects section: daylight above the sod line, underground colors below.
TURF = {"raw": "strata", "height": 224, "sod": 0.076}
JARS = ("jar-books", "jar-quartz", "jar-engine", "jar-matches")


def separate(path):
    """Return (ink, coverage) in 0..1. Magenta adds nothing to green, so green alone gives the gray."""
    rgb = np.asarray(Image.open(path).convert("RGB"), np.float32) / 255
    key = np.clip((rgb[..., 0] + rgb[..., 2]) / 2 - rgb[..., 1], 0, 1)
    corner = np.median(key[:24, :24])
    if corner < 0.5:
        return 1 - rgb[..., 1], np.ones(key.shape, np.float32)
    cover = np.clip(1 - key / corner * 1.04, 0, 1)
    gray = np.clip(rgb[..., 1] / np.maximum(cover, 0.08), 0, 1)
    return (1 - gray) * (cover > 0.02), cover


def crisp(ink):
    """Push soft anti-aliased grays towards clean lines while keeping light tints."""
    x = np.clip((ink - 0.07) / 0.83, 0, 1)
    return x * x * (3 - 2 * x) * 0.55 + x * 0.45


def fit(a, w):
    h = round(a.shape[0] * w / a.shape[1])
    mode = cv2.INTER_AREA if w < a.shape[1] else cv2.INTER_LANCZOS4
    return np.clip(cv2.resize(a, (w, h), interpolation=mode), 0, 1)


def box(cover, pad=6):
    ys, xs = np.where(cover > 0.3)
    return (max(ys.min() - pad, 0), min(ys.max() + pad, cover.shape[0]),
            max(xs.min() - pad, 0), min(xs.max() + pad, cover.shape[1]))


def u8(a):
    return (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)


def save_stage(name, ink, cover, widths, manifest, q=74):
    solid = bool(cover.min() > 0.98)
    entry = {"aspect": round(ink.shape[1] / ink.shape[0], 4), "solid": solid, "sizes": []}
    for w in widths:
        i = u8(crisp(fit(ink, w)))
        if solid:
            packed = i
        else:
            c = u8(cv2.resize(fit(cover, w), (w, max(1, i.shape[0] // 2)), interpolation=cv2.INTER_AREA))
            # Half the gutter continues each picture, so neither bleeds into the other when filtered.
            packed = np.vstack([i, np.repeat(i[-1:], GUTTER // 2, 0), np.repeat(c[:1], GUTTER // 2, 0), c])
        f = f"{name}-{w}.webp"
        Image.fromarray(packed).convert("RGB").save(OUT / f, quality=q, method=6)
        entry["sizes"].append({"w": w, "ink": round(i.shape[0] / packed.shape[0], 5),
                               "cover": None if solid else round((i.shape[0] + GUTTER) / packed.shape[0], 5)})
        print(f, packed.shape[::-1], (OUT / f).stat().st_size // 1024, "KB")
    manifest[name] = entry


def print_plate(ink, cover, era):
    paper, line = (np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32) for c in ERAS[era])
    rgb = paper + (line - paper) * crisp(ink)[..., None]
    return np.dstack([rgb, cover * 255]).clip(0, 255).astype(np.uint8)


def save_html(name, ink, cover, era, w, q=78):
    im = Image.fromarray(print_plate(fit(ink, w), fit(cover, w), era), "RGBA")
    if cover.min() > 0.98:
        im = im.convert("RGB")
    im.save(OUT / f"{name}.webp", quality=q, method=6, exact=False)
    print(f"{name}.webp", im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def split(cover, n):
    """Column ranges of n sprites standing apart on a sheet."""
    on = (cover > 0.3).sum(0) > 1
    edges = np.flatnonzero(np.diff(np.r_[0, on.astype(int), 0]))
    runs = sorted(zip(edges[::2], edges[1::2]), key=lambda r: r[0] - r[1])[:n]
    return sorted(runs)


def main():
    raw, only = Path(sys.argv[1]), set(sys.argv[2:])
    OUT.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    want = lambda n, f: (not only or n in only) and (raw / f"{f}.png").exists()

    for name, (f, widths, o) in STAGE.items():
        if want(name, f):
            ink, cover = separate(raw / f"{f}.png")
            if o.get("trim"):
                t, b, l, r = box(cover)
                ink, cover = ink[t:b, l:r], cover[t:b, l:r]
            skip = round(o.get("top", 0) * ink.shape[0])
            ink, cover = ink[skip:], cover[skip:]
            save_stage(name, ink, cover, widths, manifest)
    for name, (f, sprites, h) in SHEETS.items():
        if want(name, f):
            ink, cover = separate(raw / f"{f}.png")
            for s, (l, r) in zip(sprites, split(cover, len(sprites))):
                i, c = ink[:, l:r], cover[:, l:r]
                t, b, l2, r2 = box(c)
                w = round(h * (r2 - l2) / (b - t))
                save_stage(s, i[t:b, l2:r2], c[t:b, l2:r2], (w,), manifest)
    for name, (f, era, w, o) in HTML.items():
        if want(name, f):
            ink, cover = separate(raw / f"{f}.png")
            if o.get("trim"):
                t, b, l, r = box(cover)
                ink, cover = ink[t:b, l:r], cover[t:b, l:r]
            save_html(name, ink, cover, era, w)
    if want("turf", TURF["raw"]):
        ink, cover = separate(raw / f"{TURF['raw']}.png")
        ink = fit(ink, round(TURF["height"] * ink.shape[1] / ink.shape[0]))
        day, under = (print_plate(ink, np.ones_like(ink), era)[..., :3] for era in ("gold", "under"))
        sod = round(TURF["sod"] * ink.shape[0])
        strip = np.vstack([day[:sod], under[sod:]])
        # Followed by its mirror image, so the strip repeats without a seam.
        Image.fromarray(np.hstack([strip, strip[:, ::-1]])).save(OUT / "turf.webp", quality=82, method=6)
        print("turf.webp", (OUT / "turf.webp").stat().st_size // 1024, "KB")
    if want("jars", "jars"):
        ink, cover = separate(raw / "jars.png")
        for s, (l, r) in zip(JARS, split(cover, 4)):
            t, b, l2, r2 = box(cover[:, l:r])
            save_html(s, ink[t:b, l + l2:l + r2], cover[t:b, l + l2:l + r2], "celadon", 520, q=72)
    MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()
