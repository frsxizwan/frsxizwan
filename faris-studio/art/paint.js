/**
 * Gouache-style painter. Runs in the browser page that art/render.mjs opens.
 * Every surface on the board is built from flat, slightly ragged brush strokes, seeded so a re-render is identical.
 */
window.P = (() => {
  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const css = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(",")},${a})`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const poly = (pts) => {
    const p = new Path2D();
    pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return p;
  };
  /** One flat stroke: a bar with ragged short ends. */
  const stroke = (ctx, r, x, y, len, wid, ang, fill) => {
    const c = Math.cos(ang), s = Math.sin(ang), h = wid / 2, n = 4;
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([len / 2 + (r() - 0.5) * wid * 0.7, -h + (wid * i) / n]);
    for (let i = n; i >= 0; i--) pts.push([-len / 2 + (r() - 0.5) * wid * 0.7, -h + (wid * i) / n]);
    ctx.fillStyle = fill;
    ctx.fill(poly(pts.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c])));
  };
  /**
   * Fill `path` and cover it with strokes.
   * o: { box:[x,y,w,h], base, tones:[hex], n, len:[a,b], wid:[a,b], ang, jit, alpha:[a,b], shade(x,y)->-1..1 }
   */
  const area = (ctx, seed, path, o) => {
    const r = rng(seed), [bx, by, bw, bh] = o.box;
    ctx.save();
    if (path) ctx.clip(path);
    ctx.fillStyle = o.base;
    ctx.fillRect(bx, by, bw, bh);
    const tones = o.tones.map(hex), base = hex(o.base);
    for (let i = 0; i < o.n; i++) {
      const x = bx + r() * bw, y = by + r() * bh;
      let c = mix(base, tones[Math.floor(r() * tones.length)], 0.35 + r() * 0.65);
      if (o.shade) {
        const k = o.shade((x - bx) / bw, (y - by) / bh);
        c = k > 0 ? mix(c, hex(o.light ?? "#ffffff"), k) : mix(c, hex(o.dark ?? "#000000"), -k);
      }
      const len = o.len[0] + r() * (o.len[1] - o.len[0]), wid = o.wid[0] + r() * (o.wid[1] - o.wid[0]);
      stroke(ctx, r, x, y, len, wid, (o.ang ?? 0) + (r() - 0.5) * (o.jit ?? 0.2), css(c, o.alpha[0] + r() * (o.alpha[1] - o.alpha[0])));
    }
    ctx.restore();
  };
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };
  /** Kuwahara filter: turns smooth shading into flat dabs of paint. Alpha is kept. */
  const kuwahara = (c, R) => {
    const ctx = c.getContext("2d", { willReadFrequently: true }), w = c.width, h = c.height;
    const im = ctx.getImageData(0, 0, w, h), s = im.data, W = w + 1;
    const mk = () => new Float64Array(W * (h + 1));
    const I = [mk(), mk(), mk(), mk(), mk()];
    for (let y = 0; y < h; y++) {
      const row = [0, 0, 0, 0, 0];
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, a = s[i + 3] / 255, l = 0.3 * s[i] + 0.59 * s[i + 1] + 0.11 * s[i + 2];
        const v = [s[i] * a, s[i + 1] * a, s[i + 2] * a, l * l * a, a];
        for (let k = 0; k < 5; k++) {
          row[k] += v[k];
          I[k][(y + 1) * W + x + 1] = I[k][y * W + x + 1] + row[k];
        }
      }
    }
    const out = ctx.createImageData(w, h), d = out.data;
    const sum = (k, x0, y0, x1, y1) => I[k][y1 * W + x1] - I[k][y0 * W + x1] - I[k][y1 * W + x0] + I[k][y0 * W + x0];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        d[i + 3] = s[i + 3];
        if (!s[i + 3]) continue;
        let best = Infinity, col = null;
        for (const [ax, ay] of [[-R, -R], [0, -R], [-R, 0], [0, 0]]) {
          const x0 = Math.max(0, x + ax), y0 = Math.max(0, y + ay), x1 = Math.min(w, x + ax + R + 1), y1 = Math.min(h, y + ay + R + 1);
          const a = sum(4, x0, y0, x1, y1);
          if (a < 0.5) continue;
          const m = [0, 1, 2].map((k) => sum(k, x0, y0, x1, y1) / a), l = 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2];
          const v = sum(3, x0, y0, x1, y1) / a - l * l;
          if (v < best) {
            best = v;
            col = m;
          }
        }
        if (col) d.set(col, i);
      }
    ctx.putImageData(out, 0, 0);
    return c;
  };
  return { rng, hex, css, mix, poly, stroke, area, canvas, kuwahara };
})();
