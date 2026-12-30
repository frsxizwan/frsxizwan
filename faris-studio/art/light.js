/** Window light, painted for a hard-light layer: dark areas multiply the room down, lit areas warm it up. */
window.LIGHT = {
  /** W,H in board units; panes: list of 4-point polygons; bars: [x1,y1,x2,y2,width]. */
  make({ W, H, k, panes, bars, blur }) {
    const c = P.canvas(W * k, H * k), x = c.getContext("2d");
    const m = P.canvas(W * k, H * k), y = m.getContext("2d");
    y.scale(k, k);
    y.filter = `blur(${blur * k}px)`;
    y.fillStyle = "#fff";
    panes.forEach((p) => y.fill(P.poly(p)));
    y.globalCompositeOperation = "destination-out";
    y.lineCap = "butt";
    for (const [x1, y1, x2, y2, w] of bars) {
      y.lineWidth = w;
      y.beginPath(); y.moveTo(x1, y1); y.lineTo(x2, y2); y.stroke();
    }
    y.globalCompositeOperation = "source-in";
    y.filter = "none";
    const g = y.createLinearGradient(W * 0.25, 0, W * 0.75, H);
    g.addColorStop(0, "#c89a4e"); g.addColorStop(0.5, "#bd8d57"); g.addColorStop(1, "#cf9a42");
    y.fillStyle = g;
    y.fillRect(0, 0, W, H);
    x.fillStyle = "#544547";
    x.fillRect(0, 0, W * k, H * k);
    x.drawImage(m, 0, 0);
    return c;
  },
  wide() {
    // 1800 x 1010 units; the 1440 x 810 stage sits in the middle, so its origin is at (180, 100).
    const o = ([a, b]) => [a + 180, b + 100], s = 0.4, L = 372, R = 1070, top = 8, rows = 5, h = 92;
    const bars = [];
    for (let i = 1; i < rows; i++) bars.push([...o([L - 20, top + i * h - 8]), ...o([R + 20, top + i * h + (R - L + 20) * s]), 13]);
    for (const x of [600, 836]) bars.push([...o([x, -80]), ...o([x, 716]), 15]);
    bars.push([...o([690, 716]), ...o([730, 830]), 18], [...o([930, 716]), ...o([985, 830]), 18]);
    return LIGHT.make({
      W: 1800, H: 1010, k: 0.75, blur: 2.6, bars,
      panes: [[[L, top], [R, top + (R - L) * s], [R, top + rows * h + (R - L) * s], [L, top + rows * h]].map(o), [[455, 716], [1100, 716], [1190, 815], [476, 815]].map(o)],
    });
  },
  tall() {
    const o = ([a, b]) => [a + 105, b + 83], s = 0.5, L = 58, R = 318, top = 60, rows = 6, h = 74;
    const bars = [];
    for (let i = 1; i < rows; i++) bars.push([...o([L - 20, top + i * h - 10]), ...o([R + 20, top + i * h + (R - L + 20) * s]), 9]);
    bars.push([...o([192, 0]), ...o([192, 720]), 10], [...o([205, 724]), ...o([226, 850]), 11]);
    return LIGHT.make({
      W: 600, H: 1010, k: 1, blur: 2, bars,
      panes: [[[L, top], [R, top + (R - L) * s], [R, top + rows * h + (R - L) * s], [L, top + rows * h]].map(o), [[96, 726], [330, 726], [360, 850], [104, 850]].map(o)],
    });
  },
  /** Coconut frond shadow that sways across the light. */
  leaf() {
    const c = P.canvas(900, 620), x = c.getContext("2d"), r = P.rng(12);
    x.filter = "blur(7px)";
    x.strokeStyle = x.fillStyle = "#3b2420";
    for (const [sx, sy, ang, len] of [[880, 40, 2.72, 760], [890, 10, 2.2, 640], [860, 0, 3.08, 700]]) {
      let px = sx, py = sy, a = ang;
      for (let i = 0; i < 26; i++) {
        const t = i / 25, nx = px + (Math.cos(a) * len) / 26, ny = py + (Math.sin(a) * len) / 26;
        x.lineWidth = 9 * (1 - t) + 2;
        x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
        for (const side of [-1, 1]) {
          const la = a + side * (0.95 - t * 0.5) + (r() - 0.5) * 0.12, l = 170 * Math.sin(Math.PI * (0.16 + t * 0.8)) + 14;
          const ex = nx + Math.cos(la) * l, ey = ny + Math.sin(la) * l + l * 0.18, w = 10;
          x.fill(P.poly([[nx, ny], [(nx + ex) / 2 - Math.sin(la) * w, (ny + ey) / 2 + Math.cos(la) * w], [ex, ey], [(nx + ex) / 2 + Math.sin(la) * w, (ny + ey) / 2 - Math.cos(la) * w]]));
        }
        px = nx; py = ny; a -= 0.022;
      }
    }
    return c;
  },
};
