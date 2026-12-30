"""Signs the pictures in "My art", with the date where there is one. Usage: python3 art/sign.py <signature.png> [picture ...]

Run it last, on freshly made pictures; it stops at one that is signed already. Name pictures to sign only those. Each one is signed with the tool it was drawn with:
the line is as wide, as dark and as soft as the lines beside it, and the surface underneath (paper, cardboard, wall) breaks it up in
the same way. The signature is a see-through picture of pen lines and is not in the repository."""
import sys
from pathlib import Path
from typing import NamedTuple
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).parent.parent
photos = root / "public/photos"
NOTE = 0x010E                                   # the picture's own description field


class Mark(NamedTuple):
    date: str                                   # empty for the signature alone
    x: float                                    # the middle of the mark, partly over the drawing, as parts of the picture
    y: float
    wide: float
    nib: float                                  # width of the line in pixels, measured from the lines beside it
    ink: tuple                                  # their colour
    skip: float                                 # how much the surface breaks the line up: little for wet ink, more for a dry tip
    fray: float                                 # how ragged the edge is, in pixels
    soft: float                                 # how soft the edge is
    fade: float                                 # how much the pressure of the hand changes along the line
    smooth: bool = False                        # the picture shows no surface of its own, only lines: use an even grain


MARKS = {
    "mural-komtar": Mark("Oct 2018", 0.777, 0.852, 0.125, 3.8, (40, 36, 56), 0.20, 0.8, 0.60, 0.05),        # brush on a rough wall, on the door panel signed in 2018
    "mural-paris": Mark("Oct 2018", 0.690, 0.853, 0.215, 4.6, (40, 36, 56), 0.20, 1.0, 0.65, 0.05),
    "sketch-itachi": Mark("May 2019", 0.742, 0.893, 0.175, 3.4, (28, 20, 25), 0.26, 0.7, 0.50, 0.08),       # fine pen on grainy paper
    "sketch-nezuko": Mark("Apr 2019", 0.852, 0.795, 0.195, 5.2, (36, 31, 36), 0.36, 1.2, 0.85, 0.14),       # softer, thicker tip; the month season 1 started
    "raptor": Mark("2023", 0.466, 0.872, 0.145, 4.4, (26, 21, 18), 0.24, 0.9, 0.55, 0.08),                  # marker, while on site at Intel
    "profile": Mark("May 2024", 0.715, 0.862, 0.200, 3.1, (226, 214, 204), 0.26, 1.2, 0.75, 0.16),          # chalky brush, like its white stars
    "beat-blake": Mark("", 0.598, 0.842, 0.112, 1.7, (74, 72, 73), 0.40, 0.6, 0.45, 0.45, smooth=True),     # pencil, over the loose lines below the shoulder
    "stickers": Mark("", 0.664, 0.966, 0.150, 3.2, (24, 22, 26), 0.10, 0.4, 0.45, 0.05),                    # ink pen, as black as the outlines of the heads
}


def slow(rng, h, w, size, spread=1.0):
    """Smooth noise with waves about `size` pixels long; mean 0, spread `spread`."""
    n = cv2.GaussianBlur(rng.normal(size=(h, w)).astype(np.float32), (0, 0), size / 2)
    return n / n.std() * spread


def nibbed(lines, nib):
    """Redraws `lines` (0 to 255, any width) with a line `nib` pixels wide."""
    solid = (lines > 127).astype(np.uint8)
    deep = cv2.distanceTransform(solid, cv2.DIST_L2, 5)
    ridge = (deep == cv2.dilate(deep, np.ones((3, 3)))) & (deep > 1)
    grow = nib / 2 - np.median(deep[ridge])
    away = cv2.distanceTransform(1 - solid, cv2.DIST_L2, 5)
    return ((away <= grow) if grow > 0 else (deep > -grow)).astype(np.float32)


def written(date, tall, rng):
    """The date by hand: every letter sits, leans and measures a little differently."""
    font = ImageFont.truetype(str(root / "src/fonts/covered-by-your-grace.woff2"), 400)
    big = tall / -font.getbbox("0", anchor="ls")[1]
    page, x = Image.new("L", (400 * len(date), 900)), 60.0
    for c in date:
        one = Image.new("L", (520, 900))
        ImageDraw.Draw(one).text((120, 600), c, font=font, fill=255, anchor="ls")
        one = one.rotate(rng.normal(0, 2.6), Image.BICUBIC, center=(200, 500)).resize((round(520 * (k := rng.normal(1, 0.035))), round(900 * k)), Image.BICUBIC)
        page.paste(255, (round(x - 120), round(600 - 600 * k + rng.normal(0, 9))), one)
        x += font.getlength(c) * (0.72 if c == " " else 1) + rng.normal(4, 5)
    page = page.rotate(2.5, Image.BICUBIC)
    return np.asarray(page.crop(page.getbbox())), big


def tooth(grey, rng, smooth):
    """How far each spot of the surface stands out, mean 0 and spread 1: read from the picture, with a little finer grain added."""
    if smooth: return slow(rng, *grey.shape, 1.6)
    relief = grey / cv2.GaussianBlur(grey, (0, 0), 5) - 1
    bare = cv2.erode((grey > np.median(grey) * 0.86).astype(np.uint8), np.ones((5, 5))) > 0
    relief = np.where(bare, relief / max(relief[bare].std(), 1e-3), 0)
    h, w = grey.shape
    t = 0.8 * cv2.GaussianBlur(relief.astype(np.float32), (0, 0), 0.7).clip(-2.5, 2.5) + 0.45 * slow(rng, h, w, 1.6)
    return t / t.std()


def sign(name, pen):
    k = MARKS[name]
    path = photos / f"{name}.webp"
    im = Image.open(path)
    if im.getexif().get(NOTE) == "signed": sys.exit(f"{path.name} is signed already: make it again first")
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]
    rng = np.random.default_rng(sum(map(ord, name)))
    FINE = 4                                     # drawn four times larger, then reduced

    def draw(lines, scale, cx, top):
        """Puts `lines`, `scale` times their size, into the picture with this picture's tool."""
        w, h, pad = round(lines.shape[1] * scale), round(lines.shape[0] * scale), 8
        big = cv2.resize(lines, (w * FINE, h * FINE), interpolation=cv2.INTER_AREA)
        big = nibbed(cv2.copyMakeBorder(big, *[pad * FINE] * 4, cv2.BORDER_CONSTANT), k.nib * FINE)
        bh, bw = big.shape
        yy, xx = np.mgrid[0:bh, 0:bw].astype(np.float32)
        push = [slow(rng, bh, bw, 7 * FINE, 0.45 * k.fray * FINE) + slow(rng, bh, bw, 2 * FINE, 0.3 * k.fray * FINE) for _ in range(2)]
        big = cv2.remap(big, (xx + push[0]).astype(np.float32), (yy + push[1]).astype(np.float32), cv2.INTER_LINEAR)
        m = cv2.resize(big, (w + 2 * pad, h + 2 * pad), interpolation=cv2.INTER_AREA)
        y0, x0 = round(top) - pad, round(cx - w / 2) - pad
        here = rgb[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
        t = tooth(here.mean(-1), rng, k.smooth)
        # a valley takes less ink than a peak, and the hand never presses evenly
        hold = 1 - k.skip * np.clip(-t - 0.1, 0, 1.6) - k.fade * np.clip(slow(rng, *m.shape, 34) + 0.3, 0, 2) * 0.6
        a = cv2.GaussianBlur((m * hold).clip(0, 1), (0, 0), k.soft)[..., None]
        ink = np.array(k.ink) * (1 + 0.14 * t[..., None].clip(-2, 2))
        dark = sum(k.ink) < 380
        here[:] = here * (1 - a) + (np.minimum(here, ink) if dark else np.maximum(here, ink)) * a
        return h

    w = W * k.wide
    top = H * k.y - w * pen.shape[0] / pen.shape[1] / 2
    h = draw(pen, w / pen.shape[1], W * k.x, top)
    if k.date:
        date, big = written(k.date, w * 0.125, rng)
        draw(date, big, W * k.x + w * 0.16, top + h + w * 0.035)
    exif = Image.Exif()
    exif[NOTE] = "signed"
    Image.fromarray(rgb.clip(0, 255).round().astype(np.uint8)).save(path, quality=90, method=6, exif=exif)


if __name__ == "__main__":
    pen = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)[..., 3]
    for name in sys.argv[2:] or MARKS: sign(name, pen)
