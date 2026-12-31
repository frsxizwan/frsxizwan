/** The view from the office: Penang at night, in fat pixels. `p` runs from 0 (eleven in the evening) to 1 (six in the morning). */
const W = 240;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c) => `rgb(${c.join(" ")})`;
const TOP = [[8, 16, 34], [14, 22, 48], [58, 62, 110]], LOW = [[28, 38, 74], [52, 48, 92], [255, 168, 96]];
const along = (list, p) => (p < 0.6 ? mix(list[0], list[1], p / 0.6) : mix(list[1], list[2], (p - 0.6) / 0.4));

const sprite = (rows, palette) => (g, x, y) => rows.forEach((row, j) => [...row].forEach((c, i) => {
  if (!palette[c]) return;
  g.fillStyle = palette[c];
  g.fillRect(x + i, y + j, 1, 1);
}));
/** The analyst from behind, with headphones, in front of two screens. */
const analyst = sprite([
  "......hhhhhh......", ".....hhhhhhhh.....", "....hhhhhhhhhh....", "...rhhhhhhhhhhr...", "...rhhhhhhhhhhr...", "...rhhhhhhhhhhr...", "....hhhhhhhhhh....", ".....hssssssh.....", "......ssssss......",
  "....tttttttttt....", "..tttttttttttttt..", ".tttttttttttttttt.", ".tttttttttttttttt.", "tttttttttttttttttt", "tttttttttttttttttt", "tttttttttttttttttt", "tttttttttttttttttt", "tttttttttttttttttt",
], { h: "#120d18", r: "#c9352b", s: "#b97f56", t: "#1d6b5c" });
const cat = sprite(["b.b.........", "bbb.....bb..", "bbbbbbbbbbb.", "bbbbbbbbbbbb", ".bbbbbbbbbbb"], { b: "#e2934a" });
const mug = sprite(["wwwww.", "wwwwww", "wwwww.w", "wwwwww", "wwwww."], { w: "#f3e6c4" });

export function drawSky(canvas, p, t, desk) {
  const H = desk ? 112 : 44, g = canvas.getContext("2d");
  if (canvas.width !== W || canvas.height !== H) Object.assign(canvas, { width: W, height: H });
  const ground = desk ? 74 : H - 4, top = along(TOP, p), low = along(LOW, p), day = Math.max(0, (p - 0.75) / 0.25);
  for (let y = 0; y < ground; y += 4) {
    g.fillStyle = css(mix(top, low, Math.floor((y / ground) * 8) / 8));
    g.fillRect(0, y, W, 4);
  }
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * ground * 0.6), on = Math.sin(t / 700 + i * 2.1) > -0.7;
    if (!on || day > 0.4) continue;
    g.fillStyle = i % 5 ? "#8fa3cf" : "#fff3d6";
    g.fillRect(x, y, 1, 1);
  }
  // the moon goes down on the left while the sun comes up on the right
  const mx = Math.round(W * (0.62 - p * 0.56)), my = Math.round(ground * (0.2 + (p - 0.3) ** 2 * 0.9));
  if (day < 0.8) {
    g.fillStyle = "#fff3d6";
    g.fillRect(mx - 3, my - 4, 6, 8);
    g.fillRect(mx - 4, my - 3, 8, 6);
    g.fillStyle = css(mix(top, low, 0.2));
    g.fillRect(mx - 4, my - 3, 4, 4);
  }
  if (day > 0) {
    const sy = Math.round(ground + 6 - day * 16);
    g.fillStyle = "#ffe08a";
    g.fillRect(190, sy - 5, 12, 12);
    g.fillRect(188, sy - 3, 16, 8);
  }
  // hills, then the town
  const far = css(mix([20, 28, 56], [120, 78, 104], day)), near = css(mix([10, 14, 30], [58, 40, 66], day));
  g.fillStyle = far;
  for (let x = 0; x < W; x += 2) g.fillRect(x, ground - Math.round(7 + 5 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 2)), 2, 20);
  const house = (x, w, h, n) => {
    g.fillStyle = near;
    g.fillRect(x, ground - h, w, h);
    for (let y = ground - h + 2; y < ground - 2; y += 3) for (let k = x + 1; k < x + w - 1; k += 2) {
      const awake = rnd();
      if (awake < 0.4 - p * 0.3 || (awake > 0.97 && Math.sin(t / 1300 + n + k) > 0)) {
        g.fillStyle = awake < 0.06 ? "#9fd8ff" : "#ffc861";
        g.fillRect(k, y, 1, 1);
      }
    }
  };
  for (let x = 0, n = 0; x < 158; n++) {
    const w = 6 + Math.floor(rnd() * 9), h = 6 + Math.floor(rnd() * 14);
    house(x, w, h, n);
    x += w + (rnd() < 0.3 ? 2 : 0);
  }
  // KOMTAR
  g.fillStyle = near;
  g.fillRect(76, ground - 34, 13, 34);
  g.fillRect(78, ground - 37, 9, 3);
  g.fillRect(82, ground - 41, 1, 4);
  for (let y = ground - 32; y < ground - 3; y += 3) for (let x = 77; x < 88; x += 2) {
    g.fillStyle = (x + y) % 5 ? "#6f86bd" : "#ffc861";
    if (rnd() < 0.62 - p * 0.3) g.fillRect(x, y, 1, 1);
  }
  g.fillStyle = Math.sin(t / 500) > 0 ? "#ff5a4a" : "#6a2430";
  g.fillRect(82, ground - 42, 1, 1);
  // the sea and the bridge
  g.fillStyle = css(mix([14, 30, 58], [196, 120, 96], day));
  g.fillRect(160, ground - 4, W - 160, 4);
  g.fillStyle = near;
  g.fillRect(158, ground - 8, W - 158, 1);
  for (const x of [182, 210]) {
    g.fillRect(x, ground - 24, 2, 22);
    for (let i = 1; i < 12; i++) for (const s of [-1, 1]) g.fillRect(x + (s > 0 ? i + 1 : -i), ground - 24 + Math.round(i * 1.4), 1, 1);
  }
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? "#ffd873" : "#ff6f61";
    g.fillRect(158 + ((i * 23 + t / (i % 2 ? 90 : 130)) % (W - 158)), ground - 9, 1, 1);
  }
  g.fillStyle = desk ? "#101d2b" : "#050c14";
  g.fillRect(0, ground, W, H - ground);
  if (!desk) return;
  // the window sill, the desk and who sits at it
  g.fillStyle = "#1a2a3a";
  g.fillRect(0, ground, W, 3);
  for (const x of [0, 118, 237]) g.fillRect(x, 0, 3, ground);
  g.fillStyle = "#2a1a16";
  g.fillRect(0, H - 14, W, 14);
  g.fillStyle = "#3b241d";
  g.fillRect(0, H - 14, W, 2);
  const screen = (x, w) => {
    g.fillStyle = "#26323c";
    g.fillRect(x, H - 40, w, 23);
    g.fillRect(x + w / 2 - 3, H - 17, 6, 3);
    g.fillStyle = "#0b1c2c";
    g.fillRect(x + 2, H - 38, w - 4, 19);
    for (let i = 0; i < 6; i++) {
      const n = Math.floor(t / 420) + i, long = 6 + ((n * 7) % (w - 14));
      g.fillStyle = n % 9 === 0 ? "#ff9a80" : "#5fc79c";
      g.fillRect(x + 4, H - 36 + i * 3, long, 1);
    }
  };
  screen(78, 34);
  screen(126, 34);
  analyst(g, 110, H - 27);
  mug(g, 168, H - 19);
  g.fillStyle = "#c9d6df";
  for (let i = 0; i < 3; i++) g.fillRect(170 + Math.round(Math.sin(t / 400 + i)), H - 22 - i * 2, 1, 1);
  cat(g, 40, H - 18);
  if (Math.sin(t / 900) > 0.2) {
    g.fillStyle = "#e2934a";
    g.fillRect(52, H - 20, 1, 3);
  }
}
