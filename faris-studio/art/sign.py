"""Signs the pictures in "My art", very small and with the date. Usage: python3 art/sign.py <signature.png>

Run it last, on freshly made pictures; it stops at one that is signed already. The signature is a see-through picture of thin pen
lines and is not in the repository: only the few dots it takes up at this size are drawn, part of them over the artwork, so there
is no large copy to take from the site."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).parent.parent
photos = root / "public/photos"
NOTE = 0x010E                                   # the picture's own description field
BLACK, CREAM = (26, 21, 26), (240, 226, 204)
# where the middle of the mark sits (partly over the drawing) and how wide it is, as parts of the picture, then how strong the ink is
# and its colour
SPOTS = {
    "mural-komtar": (0.822, 0.918, 0.165, 0.95, BLACK),
    "mural-paris": (0.826, 0.905, 0.165, 0.95, BLACK),
    "sketch-itachi": (0.735, 0.895, 0.165, 0.95, BLACK),
    "sketch-nezuko": (0.866, 0.792, 0.165, 0.95, BLACK),
    "raptor": (0.461, 0.872, 0.13, 0.95, BLACK),
    "profile": (0.715, 0.862, 0.175, 0.85, CREAM),
}
# when each one was drawn, written under the mark; a picture without a date gets only the mark
DATES = {
    "mural-komtar": "Oct 2018",
    "mural-paris": "Oct 2018",
    "sketch-itachi": "May 2019",
    "sketch-nezuko": "Apr 2019",                # the month the first season of Demon Slayer started
    "raptor": "2023",                           # while on site at Intel, June to November
    "profile": "May 2024",
}


def mark(pen, width):
    """The signature, `width` pixels wide; 1 is ink. A slight sharpening keeps lines this thin from going grey."""
    m = cv2.resize(pen, (width, round(width * pen.shape[0] / pen.shape[1])), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return (m + 0.6 * (m - cv2.GaussianBlur(m, (0, 0), 1))).clip(0, 1)


def written(date, tall):
    """The date in the site's handwriting, letters `tall` pixels high and climbing a little; 1 is ink."""
    font = ImageFont.truetype(str(root / "src/fonts/covered-by-your-grace.woff2"), 160)
    x0, y0, x1, y1 = font.getbbox(date)
    k = tall / -font.getbbox("0", anchor="ls")[1]
    page = Image.new("L", (x1 - x0 + 60, y1 - y0 + 60))
    ImageDraw.Draw(page).text((30 - x0, 30 - y0), date, font=font, fill=255)
    page = page.rotate(2.5, Image.BICUBIC, expand=True)
    return np.asarray(page.resize((round(page.width * k), round(page.height * k)), Image.LANCZOS)).astype(np.float32) / 255


def sign(name, pen):
    x, y, width, strength, colour = SPOTS[name]
    path = photos / f"{name}.webp"
    im = Image.open(path)
    if im.getexif().get(NOTE) == "signed": sys.exit(f"{path.name} is signed already: make it again first")
    rgb = np.asarray(im.convert("RGB")).astype(np.float32)
    H, W = rgb.shape[:2]

    def draw(m, cx, top):
        y0, x0 = round(top), round(cx - m.shape[1] / 2)
        here = rgb[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
        ink = m[..., None] * strength
        # black pen soaks in, so the grain of the paper shows through it; cream is a paint pen and covers
        wet = here * np.array(colour) / 255 if colour == BLACK else np.array(colour, np.float32)
        here[:] = here * (1 - ink) + wet * ink

    w = round(W * width)
    m = mark(pen, w)
    top = H * y - m.shape[0] / 2
    draw(m, W * x, top)
    if name in DATES: draw(written(DATES[name], w * 0.122), W * x + w * 0.16, top + m.shape[0] + w * 0.02)
    exif = Image.Exif()
    exif[NOTE] = "signed"
    Image.fromarray(rgb.round().astype(np.uint8)).save(path, quality=90, method=6, exif=exif)


if __name__ == "__main__":
    pen = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)[..., 3]
    for name in SPOTS: sign(name, pen)
