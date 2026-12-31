"""Synthesises every sound on the site from scratch. Usage: python3 art/sfx.py"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
out = Path(__file__).parent.parent / "public/audio"
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)
T = lambda d: np.arange(round(SR * d)) / SR
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)

def put(buf, at, x):
    i = round(at * SR)
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n]

def ping(freqs, decay, d, amps=None):
    t = T(d)
    return sum((amps[i] if amps else 1 / (i + 1)) * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay / (1 + i * 0.35))) for i, f in enumerate(freqs))

def save(name, x, peak=0.8, kbps=80):
    x = x / np.abs(x).max() * peak
    fade = int(0.012 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", f"{kbps}k", str(out / f"{name}.mp3")], stdin=subprocess.PIPE)
    p.communicate((x * 32767).astype("<i2").tobytes())

# Phone bell: a clapper swinging between two brass gongs, then the tail
ring = np.zeros(int(SR * 1.9))
for i in range(26):
    f = 1180 if i % 2 else 1395
    hit = ping([f, f * 2.41, f * 3.9, f * 5.2], 0.34, 0.8, [1, 0.5, 0.28, 0.12]) + 0.25 * np.pad(band(rng.normal(size=300), 3000, 9000), (0, int(SR * 0.8) - 300))
    put(ring, i * 0.0385, hit * (0.85 + 0.15 * rng.random()))
save("ring", ring, 0.75)

# Lifting the handset: two hook clicks, a hollow plastic knock, a breath of line noise
up = np.zeros(int(SR * 0.95))
for at, a in ((0.0, 0.7), (0.055, 1.0)):
    put(up, at, a * band(rng.normal(size=1500), 900, 5200) * np.exp(-T(1500 / SR) / 0.006))
put(up, 0.06, ping([182, 410, 730], 0.06, 0.3) * 0.9)
put(up, 0.24, 0.5 * band(rng.normal(size=1800), 500, 2600) * np.exp(-T(1800 / SR) / 0.012))
line = band(rng.normal(size=int(SR * 0.6)), 300, 3000) * 0.035
put(up, 0.3, line * np.sin(np.linspace(0, np.pi, len(line))))
save("pickup", up)

# Fingernail on glass, then a small bubble
tap = np.zeros(int(SR * 0.5))
put(tap, 0, ping([2140, 3385, 5120, 7010], 0.085, 0.4, [1, 0.6, 0.35, 0.2]))
put(tap, 0, 0.5 * band(rng.normal(size=260), 2000, 9000) * np.exp(-T(260 / SR) / 0.002))
t = T(0.09)
put(tap, 0.16, 0.35 * np.sin(2 * np.pi * (420 * t + 2600 * t * t)) * np.sin(np.pi * t / 0.09))
save("tap", tap)

# Paper pulled off a pin
d = 0.26
n = rng.normal(size=round(SR * d))
t = T(d)
flick = band(n, 1400, 8200) * (np.exp(-((t - 0.05) / 0.03) ** 2) + 0.55 * np.exp(-((t - 0.13) / 0.05) ** 2)) + 0.2 * band(n, 250, 900) * np.exp(-t / 0.05)
save("paper", flick, 0.5)

# Pixel portrait coming into focus: five square-wave steps upwards
up8 = np.zeros(int(SR * 0.72))
for i, f in enumerate((262, 330, 392, 523, 784)):
    d = 0.085 if i < 4 else 0.3
    t = T(d)
    put(up8, i * 0.085, (np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sign(np.sin(2 * np.pi * f * 1.003 * t)) * 0.4) * np.exp(-t / (0.12 if i < 4 else 0.13)))
save("reveal", band(up8, 120, 6500), 0.5)

# Old monitor waking up: relay thump, tube whine, then a two-tone beep
boot = np.zeros(int(SR * 1.15))
put(boot, 0, ping([58, 116, 171], 0.12, 0.45) * 1.1)
put(boot, 0, 0.35 * band(rng.normal(size=2200), 200, 3000) * np.exp(-T(2200 / SR) / 0.012))
t = T(0.9)
put(boot, 0.05, 0.05 * np.sin(2 * np.pi * (5200 * t + 1400 * t * t)) * np.minimum(1, t / 0.2) * np.exp(-t / 0.4))
for at, f, d in ((0.5, 880, 0.09), (0.6, 1320, 0.32)):
    t = T(d)
    put(boot, at, 0.42 * band(np.sign(np.sin(2 * np.pi * f * t)), 300, 7000) * np.exp(-t / (d * 0.7)))
save("boot", boot, 0.6)

# A hop in a 90s platform game
t = T(0.24)
f = 300 + 900 * (t / 0.24) ** 0.7
save("hop", band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 200, 6000) * np.exp(-t / 0.12), 0.42)

# A cupboard door: the latch lets go, the hinge gives a short squeak
door = np.zeros(int(SR * 0.8))
put(door, 0, ping([210, 505, 930], 0.05, 0.25) * 0.8 + 0.5 * np.pad(band(rng.normal(size=700), 700, 4200) * np.exp(-T(700 / SR) / 0.004), (0, round(SR * 0.25) - 700)))
t = T(0.42)
f = 330 + 240 * np.sin(np.pi * t / 0.42) + 12 * np.sin(2 * np.pi * 31 * t)
put(door, 0.13, 0.22 * band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 500, 2600) * np.sin(np.pi * t / 0.42) ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)))
save("door", door, 0.55)

# ... and shut again: wood against wood, then the magnet
shut = np.zeros(int(SR * 0.45))
put(shut, 0, ping([92, 176, 310], 0.07, 0.4) + 0.35 * np.pad(band(rng.normal(size=1500), 150, 1500) * np.exp(-T(1500 / SR) / 0.01), (0, round(SR * 0.4) - 1500)))
put(shut, 0.045, 0.35 * ping([640, 1510], 0.02, 0.12))
save("shut", shut, 0.6)
