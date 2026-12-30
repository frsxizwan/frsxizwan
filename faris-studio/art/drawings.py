"""Turns phone photos of Faris's murals and sketches into clean prints. Usage: python3 art/drawings.py <folder with the originals>

Nothing is redrawn: each mural is straightened and stays on the wall it was painted on, with even light, deeper paint and the
roughness of that wall brought forward. The KOMTAR one is also painted on the wall of the room, in the room's light. The raptor stays on its cardboard box; the desk around it and the box's part number go. The pen
drawings get even light and darker ink, on paper grown from the grain of their own sheet. The originals are not in the repository."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

src, root = Path(sys.argv[1]), Path(__file__).parent.parent
out = root / "public/photos"
W, H = 1200, 1500                             # a gallery print
PAPER, INK = np.array([255, 250, 240.0]), np.array([27, 22, 33.0])
read = lambda key: cv2.imread(str(next(src.glob(f"{key}-image.*"))))


def flatten(photo, corners, ratio, height):
    """Straightens the painted panel to `ratio` (width / height)."""
    w = round(height * ratio)
    m = cv2.getPerspectiveTransform(np.float32(corners), np.float32([[0, 0], [w, 0], [w, height], [0, height]]))
    return cv2.warpPerspective(photo, m, (w, height), flags=cv2.INTER_LANCZOS4)


def ink(panel, edge, dark, light, smooth):
    """How much paint is on each spot, 0 to 1: the light and the wall's own texture are divided out first."""
    g = cv2.cvtColor(panel, cv2.COLOR_BGR2GRAY)
    g = cv2.fastNlMeansDenoising(g, None, 9, 9, 27).astype(np.float32)
    small = cv2.resize(g, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    wall = cv2.morphologyEx(small, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    wall = cv2.resize(cv2.GaussianBlur(wall, (0, 0), 14), (g.shape[1], g.shape[0]), interpolation=cv2.INTER_CUBIC)
    g = np.clip(g / wall, 0, 1)
    g[:edge] = g[-edge:] = 1                    # the dark wall around the panel is not part of the drawing
    g[:, :edge] = g[:, -edge:] = 1
    g = cv2.GaussianBlur(g, (0, 0), smooth)
    g = g + 1.1 * (g - cv2.GaussianBlur(g, (0, 0), smooth * 3.2))
    t = np.clip((light - g) / (light - dark), 0, 1)
    return t * t * (3 - 2 * t)


def specks(a, least):
    """Drops marks too small to be a brush stroke."""
    n, lab, stat, _ = cv2.connectedComponentsWithStats((a > 0.35).astype(np.uint8), connectivity=8)
    drop = np.isin(lab, [i for i in range(1, n) if stat[i, cv2.CC_STAT_AREA] < least])
    near = cv2.dilate(drop.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    keep = cv2.dilate(((a > 0.35) & ~drop).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    faint = a <= 0.35
    return np.where((near | faint) & ~keep, 0, a)


def lines(photo, corners, ratio, height, edge, dark, light, smooth, least):
    """The painted lines of a mural on their own, straightened; 1 is paint."""
    return specks(ink(flatten(photo, corners, ratio, height), edge, dark, light, smooth), least)


def wall_grain(photo):
    """The rough, rolled surface of the school wall, from a bare and evenly lit stretch of it; mean 0, spread 1."""
    bare = cv2.resize(cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY)[600:860, 745:955], None, fx=1.6, fy=1.6, interpolation=cv2.INTER_CUBIC).astype(np.float32)
    grain = bare / cv2.GaussianBlur(bare, (0, 0), 7) - 1
    grain = cv2.GaussianBlur(grain, (0, 0), 0.8)
    return quilt((grain / grain.std()).clip(-3, 3), H, W, block=120, lap=36, seed=8)


def on_wall(photo, corners, W, panel, a, grain, name):
    """The mural where it was painted: the photo itself, straightened, so the wall runs on around the white panel.

    `W` is the width of the print, and `panel` is where the white panel lands in the print (left, top, right, bottom)."""
    x0, y0, x1, y1 = panel
    # the camera's own noise is worst on the dark wall, so that part is cleaned harder than the drawing
    fine, heavy = cv2.fastNlMeansDenoisingColored(photo, None, 4, 12, 5, 21), cv2.fastNlMeansDenoisingColored(photo, None, 13, 22, 7, 27)
    dark = cv2.GaussianBlur((cv2.GaussianBlur(photo, (0, 0), 4).mean(-1) < 118).astype(np.float32), (0, 0), 2)[..., None]
    photo = (heavy * dark + fine * (1 - dark)).round().astype(np.uint8)
    m = cv2.getPerspectiveTransform(np.float32(corners), np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]))
    wall = cv2.warpPerspective(photo, m, (W, H), flags=cv2.INTER_LANCZOS4).astype(np.float32) / 255

    # daylight fell across the panel: even out two thirds of it, and make the white paint white
    inside = wall[y0 + 12:y1 - 12, x0 + 12:x1 - 12]
    small = cv2.resize(inside, (60, 90), interpolation=cv2.INTER_AREA)
    bright = small.mean(-1) > np.percentile(small.mean(-1), 40)
    yy, xx = np.mgrid[-1:1:90j, -1:1:60j]
    terms = lambda x, y: np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1)
    fy, fx = np.mgrid[0:H, 0:W].astype(np.float32)
    F = terms(((fx - x0) / (x1 - x0) * 2 - 1).clip(-1, 1), ((fy - y0) / (y1 - y0) * 2 - 1).clip(-1, 1))
    day = np.stack([F @ np.linalg.lstsq(terms(xx, yy)[bright], small[..., c][bright], rcond=None)[0] for c in range(3)], -1)
    mean = day[y0:y1, x0:x1].mean((0, 1))
    wall = wall / (day / mean) ** 0.66 / mean * np.array([214, 226, 232.0]) / 255

    # paint on a rough wall: deepen the painted lines, then bring the relief of the wall forward over everything, paint included
    page = np.zeros((H, W), np.float32)
    page[y0:y1, x0:x1] = cv2.resize(a, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).clip(0, 1)
    page *= 1 - 0.22 * np.clip(grain - 0.4, 0, 1.5)                    # the brush skips over the highest bumps
    grey = wall.mean(-1)
    relief = grey / cv2.GaussianBlur(grey, (0, 0), 5) - 1
    relief = np.where(cv2.dilate(page, np.ones((5, 5))) > 0.15, relief * 0.35, relief).clip(-0.12, 0.12)
    deep = np.array([62, 40, 44.0]) / 255
    wall = wall * (1 - 0.62 * page[..., None]) + deep * 0.62 * page[..., None]
    wall = wall * (1 + 1.2 * relief[..., None])
    wall = wall + 0.55 * (wall - cv2.GaussianBlur(wall, (0, 0), 1.4))
    # enlarging the photo blurred the finest bumps, so they are put back from the same wall: strongest on the bare brown, softer on paint
    bumps = np.where(wall.mean(-1) > 0.55, 0.034, 0.095)
    wall = wall * (1 + (cv2.GaussianBlur(bumps, (0, 0), 1) * grain)[..., None])
    wall = np.clip(wall, 0, 1) ** 0.92
    Image.fromarray((wall[..., ::-1] * 255).round().astype(np.uint8)).save(out / f"{name}.webp", quality=84, method=6)


def on_room(a, grain):
    """The mural painted on the wall of the room: no card and no shadow, only paint. The white went on with a roller, in passes that
    end at different heights and run dry, with a few drips, and the dark wall shows through where it is thin."""
    w, h, pad = 768, 1146, 66
    H2, W2 = h + 2 * pad, w + 2 * pad
    rng = np.random.default_rng(21)
    def noise(sx, sy):
        n = cv2.GaussianBlur(rng.normal(size=(H2, W2)).astype(np.float32), (0, 0), sigmaX=sx, sigmaY=sy)
        return n / n.std()
    yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    grain = cv2.resize(grain, None, fx=1.3, fy=1.3, interpolation=cv2.INTER_CUBIC)[:H2, :W2]
    hairs, bands = 0.62 * noise(1.5, 60) + 0.78 * noise(6, 80), noise(16, 220)                                  # the nap of the roller, and its passes

    # every pass is 128 wide and starts and stops where the arm did
    passes = 6
    top, foot = np.zeros(W2, np.float32), np.zeros(W2, np.float32)
    for n in range(passes):
        x0 = pad + n * w // passes
        x1 = pad + (n + 1) * w // passes if n < passes - 1 else W2
        top[(0 if n == 0 else x0):x1], foot[(0 if n == 0 else x0):x1] = rng.uniform(-20, 5), rng.uniform(-6, 20)
    top, foot = (cv2.GaussianBlur(e[None], (0, 0), 1.6)[0] for e in (top, foot))
    ends = np.minimum(yy - (pad + top), (H2 - pad + foot) - yy)                      # pixels in from where the pass stopped
    sides = np.minimum(xx - pad, W2 - pad - xx) + 0.8 * noise(5, 14)                 # taped, so nearly straight
    dry = np.clip(1 - ends / 44, 0, 1) ** 1.7
    cover = np.clip((0.95 + 0.55 * hairs + 0.25 * grain - 2.1 * dry) * 2.2 + 1.1, 0, 1) * np.clip(ends / 3, 0, 1) * np.clip(sides / 2.2, 0, 1)
    thin = np.clip(-0.75 - 0.6 * bands - 0.35 * hairs - 0.3 * grain, 0, 1.6)            # where the coat is thin
    cover *= 0.93 - 0.30 * thin

    # paint that ran: a thin line with a rounded drop at the end
    for x, long, wide in ((pad + 96, 44, 4.2), (pad + 331, 26, 3.4), (pad + 352, 58, 4.6), (pad + 640, 36, 3.8)):
        y0 = H2 - pad + foot[x] - 8
        run = np.clip(wide * (0.62 + 0.5 * np.clip((yy - y0) / long, 0, 1)) - np.hypot(xx - x - 0.8 * np.sin(yy / 17), np.clip(yy - y0 - long, 0, None)) + 0.5, 0, 1)
        cover = np.maximum(cover, run * (yy > y0) * 0.93)

    page = np.zeros((H2, W2), np.float32)
    page[pad:-pad, pad:-pad] = cv2.resize(cv2.GaussianBlur(a, (0, 0), 1.6), (w, h), interpolation=cv2.INTER_AREA).clip(0, 1)
    page = np.clip(page * 1.25, 0, 1) * (1 - 0.22 * np.clip(grain - 0.3, 0, 1.5))
    cover = np.maximum(cover, page * 0.95)                                               # the lines were painted last
    lamp = 1.03 - 0.13 * xx / W2 - 0.13 * yy / H2                                      # the room is lit from the upper left
    white = np.array([199, 203, 190.0]) * (lamp * (1 + 0.02 * grain + 0.022 * bands + 0.012 * hairs))[..., None]
    line = np.array([28, 32, 41.0]) * (1 + 0.08 * grain[..., None])
    rgb = white + (line - white) * page[..., None]
    paint = np.dstack([rgb.clip(0, 255), cover.clip(0, 1) * 255]).round().astype(np.uint8)
    Image.fromarray(paint).save(root / "art/src/mural.webp", quality=90, method=6)


# the outline to cut the raptor out along, in photo pixels
RAPTOR = [
    (69, 522), (77, 531), (53, 585), (49, 634), (70, 665), (124, 690), (146, 716), (147, 766), (165, 772), (212, 751), (280, 740),
    (347, 723), (366, 705), (388, 655), (403, 607), (430, 565), (462, 546), (507, 538), (546, 546), (569, 570), (581, 601), (605, 625),
    (615, 652), (612, 680), (605, 709), (587, 726), (554, 727), (518, 711), (492, 696), (480, 708), (469, 750), (475, 794), (470, 846),
    (500, 841), (552, 846), (596, 874), (607, 906), (599, 940), (580, 970), (562, 961), (531, 956), (503, 940), (492, 908), (520, 899),
    (530, 885), (498, 886), (470, 897), (436, 911), (417, 902), (398, 873), (352, 884), (344, 892), (367, 919), (371, 956), (365, 1000),
    (380, 1030), (414, 1058), (418, 1077), (400, 1098), (368, 1086), (340, 1066), (314, 1050), (302, 1013), (311, 988), (289, 960),
    (277, 938), (264, 911), (237, 924), (199, 908), (168, 934), (138, 964), (106, 985), (112, 1003), (148, 1015), (154, 1034), (134, 1044),
    (92, 1038), (77, 1014), (58, 1003), (61, 981), (86, 938), (130, 910), (130, 882), (92, 844), (64, 812), (64, 774), (92, 726),
    (54, 688), (23, 656), (11, 619), (20, 575), (48, 534),
]


def raptor(key):
    photo = read(key)
    gap = np.zeros(photo.shape[:2], np.uint8)
    gap[692:716, 757:864] = 255                  # the printed part number
    photo = cv2.inpaint(photo, gap, 5, cv2.INPAINT_TELEA)
    rng = np.random.default_rng(3)
    grain = rng.normal(0, 3.2, (*gap.shape, 1)) * (cv2.GaussianBlur(gap, (0, 0), 2)[..., None] / 255.0)
    photo = (photo + grain).clip(0, 255).astype(np.uint8)
    w, h = 1800, round(1800 / 1.557)
    m = cv2.getPerspectiveTransform(np.float32([[4, 524], [952, 541], [919, 1126], [38, 1073]]), np.float32([[0, 0], [w, 0], [w, h], [0, h]]))
    face = cv2.warpPerspective(photo, m, (w, h), flags=cv2.INTER_LANCZOS4)
    # a pen and the shadow of the notebook reach over the bottom edge: carry the card above down over them
    n, x0 = 46, 760
    fade = (np.clip((np.arange(w) - x0) / 80, 0, 1)[None, :, None] * np.clip(np.arange(n) / 10, 0, 1)[:, None, None])
    face[-n:] = (face[-n:] * (1 - fade) + face[-2 * n:-n][::-1] * fade).round().astype(np.uint8)
    face = cv2.bilateralFilter(face, 7, 16, 5)
    lab = cv2.cvtColor(face, cv2.COLOR_BGR2LAB).astype(np.float32)
    light = lab[..., 0]
    light = light + 0.9 * (light - cv2.GaussianBlur(light, (0, 0), 2.6)) + 0.25 * (light - cv2.GaussianBlur(light, (0, 0), 24))
    lab[..., 0] = (light - 22) * 1.13
    lab[..., 1:] = 128 + (lab[..., 1:] - 128) * 1.12
    face = cv2.cvtColor(lab.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    Image.fromarray(face).resize((1500, round(1500 / 1.557)), Image.LANCZOS).save(out / "raptor.webp", quality=86, method=6)

    # cut out for the desk: a soft scissor line, with the pale edge of the card showing
    pts = cv2.perspectiveTransform(np.float32([RAPTOR]), m)[0]
    pad = 40
    solid = np.zeros((h + 2 * pad, w + 2 * pad), np.uint8)
    cv2.fillPoly(solid, [np.int32(pts + pad)], 255)
    solid = ((cv2.GaussianBlur(solid, (0, 0), 7) > 118) * 255).astype(np.uint8)
    rim = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    card = cv2.copyMakeBorder(face, pad, pad, pad, pad, cv2.BORDER_REPLICATE).astype(np.float32)
    inside = cv2.GaussianBlur(solid, (0, 0), 1.2)[..., None] / 255.0
    rgb = card * inside + np.array([246, 224, 178.0]) * (1 - inside)
    cut = np.dstack([rgb, cv2.GaussianBlur(rim, (0, 0), 1.2)]).round().astype(np.uint8)
    ys, xs = np.where(rim)
    cut = Image.fromarray(cut).crop((xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4))
    cut.resize((620, round(620 * cut.height / cut.width)), Image.LANCZOS).save(root / "art/src/raptor.webp", quality=88, method=6)


def quilt(sample, h, w, block=112, lap=34, seed=5):
    """Grows a sheet of any size out of a scrap of real paper, joining pieces along the seams where they already match."""
    rng, step = np.random.default_rng(seed), block - lap
    H2, W2 = h + block, w + block
    sheet = np.zeros((H2, W2), np.float32)
    ramp = np.linspace(0, 1, lap, dtype=np.float32)
    for y in range(0, H2 - block + 1, step):
        for x in range(0, W2 - block + 1, step):
            best, cost = None, np.inf
            for _ in range(70):
                sy, sx = rng.integers(0, sample.shape[0] - block + 1), rng.integers(0, sample.shape[1] - block + 1)
                piece = sample[sy:sy + block, sx:sx + block]
                c = 0.0
                if x: c += ((piece[:, :lap] - sheet[y:y + block, x:x + lap]) ** 2).sum()
                if y: c += ((piece[:lap] - sheet[y:y + lap, x:x + block]) ** 2).sum()
                if c < cost: best, cost = piece, c
            m = np.ones((block, block), np.float32)
            if x: m[:, :lap] *= ramp
            if y: m[:lap] *= ramp[:, None]
            here = sheet[y:y + block, x:x + block]
            # blending two pieces evens the grain out, so give the seam its strength back
            sheet[y:y + block, x:x + block] = (here * (1 - m) + best * m) / np.sqrt(m * m + (1 - m) ** 2)
    return sheet[:h, :w]


def light_on_paper(photo):
    """The light falling on the sheet, for each colour: a smooth surface fitted to the bare paper only."""
    small = cv2.resize(photo, None, fx=0.2, fy=0.2, interpolation=cv2.INTER_AREA).astype(np.float64)
    h, w = small.shape[:2]
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    terms = lambda x, y: np.stack([x ** i * y ** j for i in range(4) for j in range(4 - i)], -1)
    A, lum = terms(xx, yy), small.mean(-1)
    bare = lum > np.percentile(lum, 55)
    for _ in range(12):
        k, *_ = np.linalg.lstsq(A[bare], lum[bare], rcond=None)
        bare = np.abs(lum / (A @ k) - 1) < 0.07
    H2, W2 = photo.shape[:2]
    fy, fx = np.mgrid[-1:1:H2 * 1j, -1:1:W2 * 1j]
    F = terms(fx, fy)
    return np.stack([F @ np.linalg.lstsq(A[bare], small[..., c][bare], rcond=None)[0] for c in range(3)], -1)


def sketch(key, name, scrap, white, colour, least, smooth, crisp):
    """A pen drawing: even light, darker ink, crisper strokes, on a sheet grown from the paper it was drawn on."""
    photo = read(key)
    flat = (photo / light_on_paper(photo)).clip(0, 1.25)
    g = flat.mean(-1).astype(np.float32)
    grain = g - cv2.GaussianBlur(g, (0, 0), 16)
    x0, y0, x1, y1 = scrap
    grain = grain[y0:y1, x0:x1]

    clean = cv2.fastNlMeansDenoisingColored((flat * 204).clip(0, 255).astype(np.uint8), None, smooth, smooth, 5, 21).astype(np.float32) / 204
    clean = clean + crisp * (clean - cv2.GaussianBlur(clean, (0, 0), 1.5)) + 0.3 * (clean - cv2.GaussianBlur(clean, (0, 0), 5))
    black = np.percentile(clean.reshape(-1, 3), 3, axis=0) + 0.02      # solid ink is black, whatever colour the lamp was
    t = ((clean - black) / (white - black)).clip(0, 1)       # 1 bare paper, 0 solid ink
    grey = t.mean(-1, keepdims=True)
    t = (grey + (t - grey) * colour).clip(0, 1)
    solid = specks(1 - t.min(-1), least)
    ys, xs = np.where(solid > 0.5)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    t = np.where((solid > 0)[..., None], t, 1)[y0:y1, x0:x1]

    k = min((W - 2 * 88) / t.shape[1], (H - 2 * 88) / t.shape[0])
    t = cv2.resize(t, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC).clip(0, 1)
    page = np.ones((H, W, 3), np.float32)
    y, x = (H - t.shape[0]) // 2, (W - t.shape[1]) // 2
    page[y:y + t.shape[0], x:x + t.shape[1]] = t[..., ::-1]

    relief = quilt(grain, H, W)[..., None]
    relief = relief * (0.045 / relief.std())
    yy, xx = np.mgrid[0:1:H * 1j, 0:1:W * 1j]
    lamp = (1.02 - 0.075 * (0.45 * xx + 0.55 * yy))[..., None]          # a lamp from the upper left
    sheet = np.array([243, 236, 222.0]) * (1 + relief) * lamp
    inked = np.array([24, 19, 24.0]) * (1 + 2.2 * relief)                 # the grain shows through the ink too
    rgb = inked + (sheet - inked) * page
    Image.fromarray(rgb.clip(0, 255).round().astype(np.uint8)).save(out / f"{name}.webp", quality=82, method=6)


if __name__ == "__main__":
    komtar, corners = read("cb53f270"), [[206.7, 91.5], [771, 92], [717.5, 873], [244.5, 865]]
    grain = wall_grain(komtar)
    a = lines(komtar, corners, 0.669, 3000, 9, 0.5, 0.93, 2.3, 260)
    on_wall(komtar, corners, 1200, (168, 110, 1032, 1400), a, grain, "mural-komtar")
    on_room(a, grain)
    paris, corners = read("4dfee02c"), [[707, 184], [1029.5, 165.5], [1045, 861], [707.5, 849]]
    a = lines(paris, corners, 0.475, 3200, 9, 0.55, 0.965, 2.3, 260)
    on_wall(paris, corners, 960, (159, 66, 801, 1418), a, grain[:, :960], "mural-paris")
    raptor("9b4cb792")
    sketch("4b0cfa03", "sketch-itachi", (0, 0, 520, 330), 0.89, 1.12, 24, 6, 0.7)
    sketch("711a065b", "sketch-nezuko", (330, 0, 1080, 235), 0.93, 0.35, 170, 4, 0.45)
