"""Lays the crying Demon Slayer heads out as a sheet of die-cut stickers. Usage: python3 art/stickers.py <heads.png>

The picture has 15 heads on a see-through ground. They are not redrawn: each one is lifted out, gets a white cut border and a
small shadow, and is stuck down a little crooked. The original is not in the repository."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

out = Path(__file__).parent.parent / "public/photos/stickers.webp"
W, H, COLS, ROWS = 1200, 1800, 3, 5
CARD, EDGE, BIG = np.array([92, 148, 138.0]), 9, 2       # sheet colour, width of the white border, drawn twice as large


def heads(path):
    """The heads in reading order, each cut out on its own."""
    im = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32)
    h, w = im.shape[:2]
    solid = (im[..., 3] > 90).astype(np.uint8)
    # neighbours touch at a few hair tips: start from the thick middle of every head and let each one grow until they meet
    deep = cv2.distanceTransform(cv2.morphologyEx(solid, cv2.MORPH_CLOSE, np.ones((5, 5))), cv2.DIST_L2, 5)
    n, seed, stats, centre = cv2.connectedComponentsWithStats((deep > 34).astype(np.uint8))
    if n - 1 != COLS * ROWS: sys.exit(f"found {n - 1} heads, expected {COLS * ROWS}")
    mark, cross = seed.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
    for level in [*range(33, 0, -1), 0]:                                                          # thick parts first, hair tips last
        room = deep > level
        while True:
            grown = np.where((mark == 0) & room, cv2.dilate(mark, cross), mark)
            if (grown == mark).all(): break
            mark = grown
    # soft edge pixels, and anything loose, go to the closest head
    _, near = cv2.distanceTransformWithLabels((mark == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    owner = np.zeros(near.max() + 1, np.int32)
    owner[near[mark > 0]] = mark[mark > 0]
    mark = owner[near]
    for i in sorted(range(1, n), key=lambda i: (int(centre[i][1] / h * ROWS), centre[i][0])):
        mine = mark == i
        # a crumb of the head above is not part of this one
        _, piece, size, _ = cv2.connectedComponentsWithStats((mine & (solid == 1)).astype(np.uint8))
        body = ((piece > 0) & (size[piece, cv2.CC_STAT_AREA] > 400)).astype(np.uint8)
        mine &= cv2.dilate(body, np.ones((5, 5))) > 0
        ys, xs = np.where(mine & (im[..., 3] > 90))
        box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        one = im[box].copy()
        one[..., 3] *= mine[box]
        yield one


def main(path):
    rng = np.random.default_rng(15)
    fibre = cv2.GaussianBlur(rng.normal(size=(H, W)).astype(np.float32), (0, 0), 1.1)
    light = np.linspace(1.05, 0.93, H, dtype=np.float32)[:, None]
    page = (CARD * (light * (1 + 0.030 * fibre / fibre.std()))[..., None]).astype(np.float32)
    page = cv2.resize(page, (W * BIG, H * BIG), interpolation=cv2.INTER_CUBIC)

    for n, one in enumerate(heads(path)):
        h, w = one.shape[:2]
        k = min(346 / w, 318 / h) * BIG
        cx, cy = ((n % COLS + 0.5) * (W - 36) / COLS + 18) * BIG, ((n // COLS + 0.5) * (H - 44) / ROWS + 22) * BIG
        m = cv2.getRotationMatrix2D((w / 2, h / 2), rng.uniform(-5, 5), k)
        m[:, 2] += cx - w / 2, cy - h / 2
        one[..., :3] *= one[..., 3:] / 255                # joined with its own see-through edge, so no dark fringe appears
        put = cv2.warpAffine(one, m, (W * BIG, H * BIG), flags=cv2.INTER_CUBIC).clip(0, 255)
        art, a = put[..., :3], put[..., 3:] / 255

        shape = (a[..., 0] > 0.5).astype(np.uint8)
        away = cv2.distanceTransform(1 - shape, cv2.DIST_L2, 5)
        smooth = cv2.GaussianBlur((away < EDGE * BIG + 9).astype(np.float32), (0, 0), 9)         # the blade rounds small corners off
        cut = np.clip((smooth - 0.5) * 9 + 0.5, 0, 1)
        cut = np.maximum(cut, cv2.GaussianBlur((away < 5 * BIG).astype(np.float32), (0, 0), 1.2))
        holes, edges = np.zeros_like(shape), cv2.findContours((cut > 0.5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0]
        cv2.drawContours(holes, edges, -1, 1, -1)
        cut = np.maximum(cut, cv2.erode(holes, np.ones((5, 5))).astype(np.float32))

        for dx, dy, soft, dark in ((2, 3, 2.5, 0.28), (5, 9, 9, 0.30)):
            shade = cv2.GaussianBlur(cv2.warpAffine(cut, np.float32([[1, 0, dx * BIG], [0, 1, dy * BIG]]), (W * BIG, H * BIG)), (0, 0), soft * BIG)
            page *= 1 - dark * shade[..., None]
        rim = cut - cv2.warpAffine(cut, np.float32([[1, 0, -1.2 * BIG], [0, 1, -1.6 * BIG]]), (W * BIG, H * BIG))
        vinyl = np.array([252, 250, 246.0]) - 34 * np.clip(rim, 0, 1)[..., None]                   # the lower edge turns away from the light
        page = page * (1 - cut[..., None]) + vinyl * cut[..., None]
        page = page * (1 - a) + art
    page = cv2.resize(page, (W, H), interpolation=cv2.INTER_AREA)
    Image.fromarray(page.clip(0, 255).round().astype(np.uint8)).save(out, quality=84, method=6)


main(sys.argv[1])
