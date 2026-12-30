"""Crops Faris's own photos for the site. Usage: python3 art/photos.py <folder with the originals>

Image metadata (including any location) is dropped. In the pool clip, four people sitting behind the table did not
ask to be on a website, so that corner is replaced with an empty stretch of the same wall, filmed seconds later.
The originals are not in the repository."""
import subprocess, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageEnhance

src, out = Path(sys.argv[1]), Path(__file__).parent.parent / "public/photos"
out.mkdir(parents=True, exist_ok=True)

def save(key, name, box, size=(800, 1000)):
    im = Image.open(next(src.glob(f"{key}-image.*"))).convert("RGB").crop(box).resize(size, Image.LANCZOS)
    im.save(out / f"{name}.webp", quality=80, method=6)

save("8fd99bb8", "golf", (100, 620, 1300, 2120))
save("d3796888", "robot", (60, 1010, 1308, 2570))
save("96c0c117", "sunset", (290, 1133, 1320, 2421))
save("c3f4123a", "sihat-ai", (128, 448, 1808, 2548))
save("c0c59355", "kesuma", (512, 819, 1792, 2419))
save("167ad7f7", "muay-thai", (272, 480, 720, 1040))
save("e455cd01", "sea", (63, 240, 1023, 1440))
save("adfd3c38", "small-me", (0, 0, 1280, 960), (1280, 960))
save("d00247f1", "profile", (108, 787, 972, 1867))
save("64c70d70", "avatar", (130, 165, 990, 1455), (640, 960))
save("53e1ff90", "avatar-real", (136, 615, 576, 1275), (640, 960))

# ---- pool clip -----------------------------------------------------------------------------------------------------
cap = cv2.VideoCapture(str(next(src.glob("*.mp4"))))
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
END, WALL = int(2.08 * fps), int(4.25 * fps)
Y0, H = 330, 1350                 # part of the frame that is kept
RW, RH = 700, 545                 # corner that gets rebuilt, measured from (0, Y0); the table rail starts at RH

ref = frames[int(0.5 * fps)]
plate = ref[Y0:Y0 + RH, 0:RW].astype(np.float32)
# door frame and pillar: carry the clean part above down over the ledge and the chair
yy, xx = np.mgrid[0:RH, 0:RW].astype(np.float32)
sy = np.where(yy < 215, yy, 30 + np.abs((yy - 215) % 340 - 170))
sx = xx - (yy - sy) * 12 / 310
carried = cv2.remap(ref[Y0:Y0 + RH].astype(np.float32), sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
low = np.clip((yy - 205) / 20, 0, 1)[..., None] * (xx > 520)[..., None]
plate = plate * (1 - low) + cv2.GaussianBlur(carried, (0, 0), 1.2) * low
# empty wall from later in the clip, slightly out of focus and matched to the warmer light on this side
wall = frames[WALL][196:196 + RH, 128:128 + RW].astype(np.float32)
shift = ref[Y0:Y0 + 110, 80:500].reshape(-1, 3).mean(0) - frames[WALL][60:200, 380:900].reshape(-1, 3).mean(0)
wall = cv2.GaussianBlur(wall + shift * 0.55, (0, 0), 2.6)
edge = np.clip((536 + 13 * yy / 310 - xx) / 3 + 0.5, 0, 1)[..., None]
plate = plate * (1 - edge) + wall * edge

# Faris's head is the only thing in front of that corner: track it, then cut it out frame by frame
bx, by, bw, bh = 440, 610, 340, 275
HEAD = np.array([[523, 842], [532, 808], [551, 771], [571, 742], [591, 727], [635, 710], [668, 717], [695, 742], [716, 778], [790, 780], [790, 900], [560, 900], [540, 862]], np.float32)
tpl = ref[712:842, 560:700]
cuts = []
for f in frames[:END]:
    res = cv2.matchTemplate(f[640:900, 500:780], tpl, cv2.TM_CCOEFF_NORMED)
    _, _, _, (mx, my) = cv2.minMaxLoc(res)
    move = np.array([mx + 500 - 560, my + 640 - 712], np.float32)
    solid = np.zeros(f.shape[:2], np.uint8)
    cv2.fillPoly(solid, [np.int32(HEAD + move)], 255)
    solid = solid[by:by + bh, bx:bx + bw]
    sure = cv2.erode(solid, np.ones((17, 17), np.uint8))
    maybe = cv2.dilate(solid, np.ones((5, 5), np.uint8))
    m = np.full(solid.shape, cv2.GC_BGD, np.uint8)
    m[maybe > 0] = cv2.GC_PR_BGD
    m[solid > 0] = cv2.GC_PR_FGD
    m[sure > 0] = cv2.GC_FGD
    cv2.grabCut(f[by:by + bh, bx:bx + bw].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK)
    cut = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    cut = cv2.morphologyEx(cv2.morphologyEx(cut, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    cuts.append(cut)

enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"1080x{H}", "-r", str(fps), "-i", "-",
     "-vf", "scale=720:900,fps=30", "-c:v", "libx264", "-crf", "27", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out / "pool.mp4")],
    stdin=subprocess.PIPE)
for i in range(END):
    f = frames[i][Y0:Y0 + H].copy()
    near = np.mean([c.astype(np.float32) for c in cuts[max(0, i - 2):i + 3]], axis=0) / 255
    fg = np.zeros((RH, RW), np.float32)
    x1, y0 = min(RW, bx + bw), by - Y0
    fg[y0:RH, bx:x1] = cv2.GaussianBlur(near, (0, 0), 1.3)[:RH - y0, :x1 - bx]
    keep = np.maximum(fg, np.clip((xx - 684) / 14, 0, 1))
    keep = np.maximum(keep, np.clip((yy - (RH - 4)) / 3, 0, 1))[..., None]
    f[:RH, :RW] = (f[:RH, :RW] * keep + plate * (1 - keep)).clip(0, 255).astype(np.uint8)
    enc.stdin.write(f.tobytes())
    if i == int(1.2 * fps):
        Image.fromarray(f[..., ::-1]).resize((800, 1000), Image.LANCZOS).save(out / "pool.webp", quality=82, method=6)
enc.stdin.close()
enc.wait()

# ---- pixel portrait: the same headshot, 40 pixels wide in 32 colours --------------------------------------------------
root = Path(__file__).parent.parent
face = cv2.imread(str(root / "public/board/faris.webp"))
for _ in range(3):
    face = cv2.bilateralFilter(face, 15, 38, 15)      # flat areas of colour, sharp edges
face = Image.fromarray(cv2.cvtColor(face, cv2.COLOR_BGR2RGB)).resize((40, 51), Image.LANCZOS)
face = ImageEnhance.Contrast(ImageEnhance.Color(face).enhance(1.12)).enhance(1.08)
face = face.quantize(32, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE).convert("RGB")
face.save(root / "art/src/portrait-pixels.png")
face.save(root / "public/board/faris-pixels.png")
