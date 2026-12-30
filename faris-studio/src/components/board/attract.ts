import sprite from "@/content/kancil.json";

/**
 * What the kid is playing: Sang Kancil counts the crocodiles, then crosses the river on their backs.
 * An original little game that plays itself, 160 x 120 pixels at 30 frames a second, like the machine it runs on.
 */
const W = 160, H = 120, STEP = 1000 / 30;
const GROUND = 88, WATER = 94, HERO = 44;
const CROCS = 6, GAP = 34, BANK = 150, RIVER = CROCS * GAP + 14, LAP = BANK + RIVER;
const SPEED = 1.55;

const FONT: Record<string, string> = {
  "0": "255555552", "1": "262222227", C: "344444443", R: "755776555", O: "755555557", S: "744471117", L: "444444447", I: "722222227", K: "555666555", T: "722222222",
  P: "755774444", A: "755775555", Y: "555722222", "2": "711174447", "3": "711371117", "4": "555571111", "5": "744471117", "6": "744475557", "7": "711112222", "8": "755575557", "9": "755571117",
};
/** Each letter is 3 pixels wide and 9 half-rows tall, one octal digit per row. */
const write = (x: CanvasRenderingContext2D, text: string, X: number, Y: number, color: string) => {
  x.fillStyle = color;
  [...text].forEach((c, i) => [...(FONT[c] ?? "")].forEach((row, j) => {
    for (let b = 0; b < 3; b++) if (Number(row) & (4 >> b)) x.fillRect(X + i * 5 + b, Y + j, 1, 1);
  }));
};
const rect = (x: CanvasRenderingContext2D, color: string, X: number, Y: number, w: number, h: number) => {
  x.fillStyle = color;
  x.fillRect(Math.round(X), Math.round(Y), w, h);
};
const bump = (t: number) => 4 * t * (1 - t);

/** Height above the ground at a distance along the lap: a log on the bank, then a hop to every crocodile. */
const heroHeight = (at: number) => {
  const log = (at - 52) / 40;
  if (log > 0 && log < 1) return bump(log) * 22;
  const river = at - (BANK - 14);
  if (river < 0 || river > CROCS * GAP + 26) return 0;
  return bump((river % GAP) / GAP) * 17;
};

export function createAttract(canvas: HTMLCanvasElement, { still, onCheer }: { still: boolean; onCheer: () => void }) {
  const x = canvas.getContext("2d");
  let travelled = still ? BANK + GAP * 2.5 : 0, frame = 0, crocs = still ? 3 : 0, raf = 0, last = 0, playing = false;
  if (!x) return { pause() {}, resume() {} };

  const croc = (X: number, dip: number, open: boolean) => {
    const y = WATER - 3 + dip;
    rect(x, "#1f5a35", X, y + 2, 26, 5);
    for (let i = 0; i < 5; i++) rect(x, "#2f7d48", X + 1 + i * 4, y, 3, 3);
    rect(x, "#2f7d48", X, y + 3, 26, 2);
    rect(x, "#2f7d48", X + 20, y - 1, 5, 4);
    rect(x, "#ffe9a8", X + 22, y, 2, 2);
    rect(x, "#1a0f12", X + 23, y, 1, 1);
    rect(x, "#2f7d48", X + 25, open ? y - 1 : y + 2, 8, 2);
    rect(x, "#1f5a35", X + 25, y + 5, 8, 2);
    for (let i = 0; i < 3; i++) rect(x, "#fff6df", X + 26 + i * 2.6, open ? y + 1 : y + 4, 1, 1);
  };

  const draw = () => {
    const lap = travelled % LAP, height = heroHeight(lap);
    // evening sky in flat bands, a low sun, hills and trees moving at their own speeds
    ["#2b2a5c", "#4a3470", "#7c3f7a", "#b9506f", "#e9785a", "#f5a14f"].forEach((c, i) => rect(x, c, 0, i * 14, W, 14));
    rect(x, "#f5a14f", 0, 84, W, 36);
    x.fillStyle = "#ffd873";
    x.beginPath();
    x.arc(112, 62, 17, 0, 7);
    x.fill();
    for (let i = 0; i < 4; i++) rect(x, "#e9785a", 94, 62 + i * 5, 36, 1 + i * 0.5);
    for (let i = -1; i < 6; i++) {
      const X = i * 40 - ((travelled * 0.18) % 40);
      rect(x, "#6b3566", X, 66, 40, 30);
      rect(x, "#6b3566", X + 8, 60, 22, 8);
    }
    for (let i = -1; i < 9; i++) {
      const X = i * 24 - ((travelled * 0.45) % 24), tall = 10 + ((i + 40 + Math.floor((travelled * 0.45) / 24)) % 3) * 5;
      rect(x, "#23433f", X + 9, 78 - tall, 3, tall + 14);
      rect(x, "#1f5a4c", X + 1, 74 - tall, 19, 6);
      rect(x, "#1f5a4c", X + 5, 69 - tall, 11, 6);
    }
    // river
    rect(x, "#2a7f9c", 0, WATER, W, H - WATER);
    for (let i = 0; i < 16; i++) rect(x, i % 2 ? "#4fb0c4" : "#1f6480", ((i * 37 - travelled * 1.2) % (W + 12) + W + 12) % (W + 12) - 12, WATER + 5 + ((i * 7) % 20), 8, 1);
    // two laps are drawn, so the next bank is already there when this river ends
    for (const start of [-lap, LAP - lap]) {
      const left = HERO + start;
      for (let i = 0; i < CROCS; i++) {
        const X = left + BANK + i * GAP - 4, on = Math.abs(X + 14 - (HERO + 9)) < 11 && height < 5;
        croc(X, on ? 2 : Math.sin(frame / 9 + i) > 0 ? 1 : 0, !on && Math.sin(frame / 7 + i * 2) > 0.2);
      }
      const bank = left - 26;
      rect(x, "#6b3a22", bank, GROUND + 6, BANK + 6, H - GROUND);
      rect(x, "#8a4f2a", bank, GROUND + 6, BANK + 6, 5);
      rect(x, "#3f9a4c", bank, GROUND + 2, BANK + 6, 5);
      rect(x, "#6cc25a", bank, GROUND + 2, BANK + 6, 2);
      for (let i = 0; i < 9; i++) rect(x, "#6cc25a", bank + 6 + i * 17, GROUND, 1, 3);
      rect(x, "#7a4526", left + 74, GROUND - 5, 12, 8);
      rect(x, "#c98b52", left + 84, GROUND - 5, 3, 8);
    }
    // Kancil: running on the ground, stretched in the air
    const rows = sprite.frames[height > 2 ? 0 : Math.floor(frame / 3) % 2]!, top = GROUND + 2 - 14 - height;
    rows.forEach((row, j) => [...row].forEach((c, i) => {
      if (c !== ".") rect(x, sprite.palette[c as keyof typeof sprite.palette], HERO + i, top + j, 1, 1);
    }));
    rect(x, "#1a1433", 0, 0, W, 15);
    write(x, "CROCS", 6, 3, "#ffd873");
    write(x, String(crocs % 1000).padStart(3, "0"), 34, 3, "#ffffff");
    if (still || Math.floor(frame / 14) % 3) write(x, "CLICK TO PLAY", 91, 3, "#8ff0c8");
  };

  const tick = (t: number) => {
    raf = requestAnimationFrame(tick);
    if (t - last < STEP) return;
    last = t - last > 200 ? t : last + STEP;
    const before = travelled % LAP;
    travelled += SPEED;
    frame += 1;
    const after = travelled % LAP, hop = (d: number) => Math.floor((d - (BANK - 14)) / GAP);
    if (after > BANK && hop(after) !== hop(before) && hop(after) <= CROCS) crocs += 1;
    if ((before < 52 && after >= 52) || after < before) onCheer();
    draw();
  };

  draw();
  return {
    pause() {
      playing = false;
      cancelAnimationFrame(raf);
    },
    resume() {
      if (playing || still) return;
      playing = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
  };
}
