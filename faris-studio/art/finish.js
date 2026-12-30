/** Turns a clean HTML/SVG render into a painted object: brush texture, rotation, one hard cast shadow (none when it is `flat`: paint on a wall). */
window.FINISH = async (src, o) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const k = o.scale, w = img.width, h = img.height, a = P.canvas(w, h), x = a.getContext("2d");
  x.drawImage(img, 0, 0);
  if (o.kuwahara) P.kuwahara(a, o.kuwahara);
  // brush texture: light and dark strokes kept inside the shape
  const r = P.rng(o.seed), t = o.tex ?? 0.1, m = k * (o.dab ?? 1);
  x.globalCompositeOperation = "source-atop";
  for (let i = 0; i < (w * h) / (150 * m * m); i++) {
    const dark = r() > 0.5;
    P.stroke(x, r, r() * w, r() * h, (10 + r() * 34) * m, (3 + r() * 9) * m, (o.dir ?? 1.35) + (r() - 0.5) * 0.7, dark ? `rgba(96,52,40,${r() * t})` : `rgba(255,246,214,${r() * t})`);
  }
  x.globalCompositeOperation = "source-over";
  const rad = ((o.rot ?? 0) * Math.PI) / 180, c = Math.abs(Math.cos(rad)), s = Math.abs(Math.sin(rad));
  const [dx, dy] = (o.shadow ?? [5, 6]).map((v) => v * k), pad = 3 * k;
  const W = Math.ceil(w * c + h * s + dx + pad * 2), H = Math.ceil(w * s + h * c + dy + pad * 2);
  const out = P.canvas(W, H), z = out.getContext("2d");
  const place = (ctx) => { ctx.translate(pad + (w * c + h * s) / 2, pad + (w * s + h * c) / 2); ctx.rotate(rad); ctx.drawImage(a, -w / 2, -h / 2); };
  const sil = P.canvas(W, H), q = sil.getContext("2d");
  q.save(); place(q); q.restore();
  q.globalCompositeOperation = "source-in"; q.fillStyle = "#4a2013"; q.fillRect(0, 0, W, H);
  if (!o.flat) { z.save(); z.globalAlpha = 0.5; z.filter = `blur(${1.1 * k}px)`; z.drawImage(sil, dx, dy); z.restore(); }
  z.save(); place(z); z.restore();
  return out;
};
