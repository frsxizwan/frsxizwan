/** The room: wall, pinboard (landscape and portrait) and desk. */
window.ROOM = {
  wall() {
    const c = P.canvas(1920, 1200), x = c.getContext("2d");
    P.area(x, 11, null, {
      box: [0, 0, 1920, 1200], base: "#3f6460", tones: ["#4a716b", "#365854", "#446a62", "#54786c", "#3a5f63"],
      n: 2600, len: [90, 340], wid: [30, 96], ang: 1.45, jit: 0.5, alpha: [0.12, 0.5],
      shade: (u, v) => 0.1 - v * 0.16, light: "#8fae96", dark: "#1c3436",
    });
    return c;
  },
  board(w, h) {
    // Canvas includes a margin for the cast shadow. Board itself is w x h at (60, 40).
    const m = [60, 40, 190, 150], c = P.canvas(w + m[0] + m[2], h + m[1] + m[3]), x = c.getContext("2d");
    const X = m[0], Y = m[1], F = 58;
    x.fillStyle = "rgba(14,24,28,.62)";
    x.fill(P.poly([[X + w, Y + 14], [X + w + 150, Y + 96], [X + w + 150, Y + h + 112], [X + 70, Y + h + 112], [X + 8, Y + h]]));
    // cork
    P.area(x, 21, P.poly([[X, Y], [X + w, Y], [X + w, Y + h], [X, Y + h]]), {
      box: [X, Y, w, h], base: "#d68a45", tones: ["#e09a52", "#c97a38", "#dc9048", "#cf8340", "#e6a45f"],
      n: Math.round((w * h) / 900), len: [60, 240], wid: [18, 64], ang: 1.5, jit: 0.45, alpha: [0.12, 0.5],
    });
    const r = P.rng(5);
    x.save();
    x.beginPath(); x.rect(X, Y, w, h); x.clip();
    for (let i = 0; i < (w * h) / 2600; i++) P.stroke(x, r, X + r() * w, Y + r() * h, 3 + r() * 9, 2 + r() * 5, r() * 3, r() > 0.55 ? "rgba(146,80,30,.4)" : "rgba(250,196,130,.42)");
    // inner shadow, top and left
    x.fillStyle = "rgba(92,44,22,.55)";
    x.fill(P.poly([[X, Y], [X + w, Y], [X + w, Y + F + 24], [X + F + 26, Y + F + 24], [X + F + 26, Y + h], [X, Y + h]]));
    x.restore();
    // frame: four mitred planks, lit from the upper left
    const plank = (pts, seed, base, tones, ang, len) => {
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), b = [Math.min(...xs), Math.min(...ys)];
      P.area(x, seed, P.poly(pts), { box: [...b, Math.max(...xs) - b[0], Math.max(...ys) - b[1]], base, tones, n: 260, len, wid: [5, 20], ang, jit: 0.05, alpha: [0.2, 0.7] });
    };
    const long = [160, 560];
    plank([[X, Y], [X + w, Y], [X + w - F, Y + F], [X + F, Y + F]], 31, "#c8652f", ["#dc7a3c", "#b85726", "#ea9150"], 0, long);
    plank([[X, Y + h], [X + w, Y + h], [X + w - F, Y + h - F], [X + F, Y + h - F]], 32, "#a94e24", ["#bb5c2c", "#8f3f1c", "#c96a34"], 0, long);
    plank([[X, Y], [X + F, Y + F], [X + F, Y + h - F], [X, Y + h]], 33, "#d8743a", ["#eb8f4d", "#c4622c", "#f0a05e"], Math.PI / 2, long);
    plank([[X + w, Y], [X + w - F, Y + F], [X + w - F, Y + h - F], [X + w, Y + h]], 34, "#8c3d1d", ["#9d4923", "#77311a", "#ab552b"], Math.PI / 2, long);
    // edges and nicks
    x.lineCap = "round";
    const line = (a, b, wd, col) => { x.lineWidth = wd; x.strokeStyle = col; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
    line([X + 6, Y + 5], [X + w - 8, Y + 5], 5, "rgba(255,190,120,.75)");
    line([X + 5, Y + 6], [X + 5, Y + h - 8], 5, "rgba(255,196,130,.6)");
    line([X + F, Y + F], [X + w - F, Y + F], 5, "rgba(74,30,14,.85)");
    line([X + F, Y + F], [X + F, Y + h - F], 5, "rgba(74,30,14,.7)");
    line([X + F, Y + h - F], [X + w - F, Y + h - F], 4, "rgba(255,184,112,.55)");
    line([X + w - F, Y + F], [X + w - F, Y + h - F], 4, "rgba(240,150,86,.4)");
    for (const [a, b] of [[[X, Y], [X + F, Y + F]], [[X + w, Y], [X + w - F, Y + F]], [[X, Y + h], [X + F, Y + h - F]], [[X + w, Y + h], [X + w - F, Y + h - F]]]) line(a, b, 3.5, "rgba(66,26,14,.85)");
    const q = P.rng(77);
    for (let i = 0; i < 16; i++) {
      const side = i % 4, t = 0.08 + q() * 0.84, o = 14 + q() * (F - 30), L = 20 + q() * 46;
      const p = side === 0 ? [X + w * t, Y + o] : side === 1 ? [X + w * t, Y + h - o] : side === 2 ? [X + o, Y + h * t] : [X + w - o, Y + h * t];
      const d = side < 2 ? [p[0] + L, p[1] + (q() - 0.5) * 5] : [p[0] + (q() - 0.5) * 5, p[1] + L];
      line(p, d, 3 + q() * 2, "rgba(70,28,14,.7)");
      line([p[0] + 1, p[1] + 5], [d[0] - 3, d[1] + 5], 2, "rgba(255,196,130,.5)");
    }
    return c;
  },
  desk() {
    const w = 2600, h = 260, c = P.canvas(w, h), x = c.getContext("2d");
    P.area(x, 41, P.poly([[0, 0], [w, 0], [w, 188], [0, 188]]), {
      box: [0, 0, w, 188], base: "#dba05a", tones: ["#e8b36c", "#cd9049", "#f0c07c", "#c98a46"],
      n: 900, len: [220, 760], wid: [10, 44], ang: 0, jit: 0.03, alpha: [0.15, 0.6], shade: (u, v) => (v - 0.35) * 0.18, light: "#ffdf9f", dark: "#8d5526",
    });
    P.area(x, 42, P.poly([[0, 188], [w, 188], [w, h], [0, h]]), {
      box: [0, 188, w, 72], base: "#7f4322", tones: ["#8f4f29", "#6d371b", "#9b5a30"],
      n: 420, len: [200, 640], wid: [8, 26], ang: 0, jit: 0.03, alpha: [0.2, 0.6],
    });
    x.fillStyle = "rgba(255,226,160,.85)"; x.fillRect(0, 181, w, 7);
    x.fillStyle = "rgba(60,26,14,.8)"; x.fillRect(0, 188, w, 6);
    x.fillStyle = "rgba(90,48,24,.55)"; x.fillRect(0, 0, w, 7);
    return c;
  },
};
