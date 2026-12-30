"""Turns phone photos of Faris's murals and sketches into clean prints. Usage: python3 art/drawings.py <folder with the originals>

Nothing is redrawn: each mural is straightened, the uneven light and the rough wall are taken out, and the painted lines are
smoothed at a larger size. The raptor stays on its cardboard box; the desk around it and the box's part number go. The originals are not in the repository."""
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


def mural(key, name, corners, ratio, height, edge, dark, light, smooth, least):
    a = specks(ink(flatten(read(key), corners, ratio, height), edge, dark, light, smooth), least)
    ys, xs = np.where(a > 0.5)
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = min((W - 2 * 95) / a.shape[1], (H - 2 * 95) / a.shape[0])
    a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC).clip(0, 1)
    page = np.zeros((H, W), np.float32)
    y, x = (H - a.shape[0]) // 2, (W - a.shape[1]) // 2
    page[y:y + a.shape[0], x:x + a.shape[1]] = a
    rgb = PAPER + (INK - PAPER) * page[..., None]
    Image.fromarray(rgb.round().astype(np.uint8)).save(out / f"{name}.webp", quality=88, method=6)
    return page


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


if __name__ == "__main__":
    mural("cb53f270", "mural-komtar", [[206.7, 91.5], [771, 92], [717.5, 873], [244.5, 865]], 0.669, 3000, 9, 0.5, 0.93, 2.3, 260)
    mural("4dfee02c", "mural-paris", [[707, 184], [1029.5, 165.5], [1045, 861], [707.5, 849]], 0.475, 3200, 9, 0.55, 0.965, 2.3, 260)
    raptor("9b4cb792")
