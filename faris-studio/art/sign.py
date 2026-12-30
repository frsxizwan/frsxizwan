"""Signs the pictures in "My art" with a very small mark and the date. Usage: python3 art/sign.py <signature.png>

Run it last, on freshly made pictures; it stops at one that is signed already. The real signature is never published: parts of it
are left out, the rest is bent out of shape by chance, differently on every picture, and then reduced to a few dozen dots with gaps
in the ink. Only those dots are drawn into the picture, so making it larger shows a smudge. The signature is not in the repository."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).parent.parent
photos = root / "public/photos"
DOTS = 40                                       # all the detail that is left, from side to side
NOTE = 0x010E                                   # the picture's own description field
BLACK, CREAM = (26, 21, 26), (240, 226, 204)
# where the middle of the mark sits (partly over the drawing) and how wide it is, as parts of the picture, then how strong the ink is
# and its colour
SPOTS = {
    "mural-komtar": (0.83, 0.925, 0.155, 0.85, BLACK),
    "mural-paris": (0.80, 0.905, 0.155, 0.85, BLACK),
    "sketch-itachi": (0.735, 0.895, 0.155, 0.85, BLACK),
    "sketch-nezuko": (0.835, 0.778, 0.155, 0.85, BLACK),
    "raptor": (0.452, 0.865, 0.12, 0.9, BLACK),
    "profile": (0.765, 0.88, 0.165, 0.7, CREAM),
}
# when each one was drawn, written under the mark; a picture without a date gets only the mark
DATES: dict[str, str] = {}


def waves(rng, h, w, across, down):
    """Slow, random rises and dips between about -1 and 1."""
    return cv2.resize(rng.uniform(-1, 1, (down, across)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)


def mark(pen, rng):
    """The signature, bent and reduced to DOTS; 1 is ink."""
    _, part, stat, _ = cv2.connectedComponentsWithStats((pen > 127).astype(np.uint8), connectivity=8)
    pen = np.where(part == 1 + stat[1:, cv2.CC_STAT_AREA].argmax(), pen, 0).astype(np.uint8)      # no underline, no full stop
    pen = cv2.copyMakeBorder(pen, 130, 130, 130, 130, cv2.BORDER_CONSTANT).astype(np.float32) / 255
    h, w = pen.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    slant = rng.uniform(0.25, 0.5) * rng.choice([-1, 1])
    x = x + 105 * waves(rng, h, w, 6, 4) + slant * (y - h / 2)
    y = y + 62 * waves(rng, h, w, 6, 4)
    pen = cv2.remap(pen, x.astype(np.float32), y.astype(np.float32), cv2.INTER_LINEAR)
    tilt = cv2.getRotationMatrix2D((w / 2, h / 2), rng.uniform(3, 8), 0.94)
    pen = cv2.warpAffine(pen, tilt, (w, h))
    small = cv2.resize(pen, (DOTS, round(DOTS * h / w)), interpolation=cv2.INTER_AREA)
    small *= 0.72 + 0.28 * waves(rng, *small.shape, 14, 7)             # the pen skips
    return np.round((small * 1.4).clip(0, 1) * 6) / 6


def written(date, width, rng):
    """The date in the site's handwriting, `width` pixels wide and climbing a little; 1 is ink."""
    font = ImageFont.truetype(str(root / "src/fonts/covered-by-your-grace.woff2"), 160)
    x0, y0, x1, y1 = font.getbbox(date)
    page = Image.new("L", (x1 - x0 + 60, y1 - y0 + 60))
    ImageDraw.Draw(page).text((30 - x0, 30 - y0), date, font=font, fill=255)
    page = page.rotate(rng.uniform(2, 4), Image.BICUBIC, expand=True)
    return np.asarray(page.resize((width, round(width * page.height / page.width)), Image.LANCZOS)).astype(np.float32) / 255


def sign(name, pen):
    x, y, width, strength, colour = SPOTS[name]
    path = photos / f"{name}.webp"
    im = Image.open(path)
    if im.getexif().get(NOTE) == "signed": sys.exit(f"{path.name} is signed already: make it again first")
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]
    rng = np.random.default_rng()                # no seed: nobody can work out the bend and undo it

    def draw(m, cx, top):
        y0, x0 = round(top), round(cx - m.shape[1] / 2)
        here = rgb[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
        ink = m[..., None] * strength
        here[:] = here * (1 - ink) + np.array(colour) * ink

    m = mark(pen, rng)
    w = round(W * width)
    m = cv2.resize(m, (w, round(w * m.shape[0] / m.shape[1])), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    rows = np.where(m.max(1) > 0.3)[0]
    m = m[rows[0]:rows[-1] + 1]
    top = H * y - m.shape[0] / 2
    draw(m, W * x, top)
    if name in DATES: draw(written(DATES[name], round(w * 0.72), rng), W * x + w * 0.04, top + m.shape[0] + w * 0.03)
    exif = Image.Exif()
    exif[NOTE] = "signed"
    Image.fromarray(rgb.round().astype(np.uint8)).save(path, quality=90, method=6, exif=exif)


if __name__ == "__main__":
    pen = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)[..., 3]
    for name in SPOTS: sign(name, pen)
