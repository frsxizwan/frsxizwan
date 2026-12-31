import { readFileSync } from "node:fs";

/** The shelf inside the retro PC, and the fronts of the game boxes that stand on it (3:4, like a big 90s PC box). */
const W = 480, H = 640;
const kancil = JSON.parse(readFileSync(new URL("../src/content/kancil.json", import.meta.url), "utf8"));

const text = (x, y, size, fill, words, extra = "") => `<text x="${x}" y="${y}" font-family="Passion" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${words}</text>`;
/** Big lettering with a thick outline and a hard drop shadow. */
const logo = (x, y, size, fill, edge, words, extra = "") =>
  `<g ${extra}>${text(x + size * 0.05, y + size * 0.07, size, edge, words, `stroke="${edge}" stroke-width="${size * 0.16}" stroke-linejoin="round"`)}${text(x, y, size, fill, words, `stroke="${edge}" stroke-width="${size * 0.13}" stroke-linejoin="round" paint-order="stroke"`)}</g>`;
const pic = (x, y, w, h, href, fit = "xMidYMid slice", extra = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden"><image href="${href}" width="${w}" height="${h}" preserveAspectRatio="${fit}" ${extra}/></svg>`;
const pixels = (rows, palette, x, y, k) => rows.map((row, j) => [...row].map((c, i) => (palette[c] ? `<rect x="${x + i * k}" y="${y + j * k}" width="${k + 0.4}" height="${k + 0.4}" fill="${palette[c]}"/>` : "")).join("")).join("");
/** What every box has: a platform badge, a maker, and light catching the left edge. */
const box = (name, body, badge, maker = "FARIS STUDIO") => ({
  name: `box-${name}`, w: W, h: H, scale: 1, quality: 86,
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">
    <defs>
      <linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1230" stop-opacity=".92"/><stop offset="1" stop-color="#0b1230" stop-opacity="0"/></linearGradient>
      <linearGradient id="up" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0a0a14" stop-opacity=".9"/><stop offset="1" stop-color="#0a0a14" stop-opacity="0"/></linearGradient>
      <radialGradient id="torch"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".42"/><stop offset=".5" stop-color="#1c120a" stop-opacity=".25"/><stop offset="1" stop-color="#07060a" stop-opacity=".94"/></radialGradient>
      <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".025" stop-color="#fff" stop-opacity=".08"/><stop offset=".045" stop-color="#000" stop-opacity=".16"/><stop offset=".07" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
    </defs>
    ${body}
    <rect x="22" y="${H - 66}" width="92" height="44" fill="#11131c"/><rect x="22" y="${H - 66}" width="92" height="8" fill="#c9352b"/>${text(68, H - 32, 23, "#fff", badge, 'letter-spacing="1"')}
    <rect x="${W - 172}" y="${H - 56}" width="150" height="34" fill="#fff3d6"/>${text(W - 97, H - 31, 22, "#7d1a1a", maker, 'letter-spacing=".6"')}
    <rect width="${W}" height="${H}" fill="url(#edge)"/>
  </svg>`,
});

const croc = (x, y, k) => pixels(
  ["..............ggg.........", ".g..g..g..g..gwkg.........", "gggggggggggggggggggggggggg", "ggggggggggggggggggwgwgwgw.", ".ggggggggggggggggg.w.w.w..", "...gggggggggggggggggggggg."],
  { g: "#2f8f4d", w: "#fff6df", k: "#1a0f12" }, x, y, k);

/** A street chase out of flat-shaded blocks, the way mid-90s 3D looked. Metres in, picture coordinates out. */
const chase = () => {
  const at = (x, y, z) => `${(240 + 430 * x / z).toFixed(1)},${(382 - 430 * (y - 1.7) / z).toFixed(1)}`;
  const face = (fill, ...points) => `<polygon points="${points.map((p) => at(...p)).join(" ")}" fill="${fill}"/>`;
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let s = "";
  // the far skyline, then two rows of buildings from back to front
  for (let i = 0; i < 13; i++) s += `<rect x="${i * 40 - 16}" y="${316 - rnd() * 74}" width="41" height="140" fill="${i % 2 ? "#5b2550" : "#6d2c55"}"/>`;
  s += face("#3a3350", [-90, 0, 90], [90, 0, 90], [90, 0, 2], [-90, 0, 2]);
  s += face("#4a4566", [-4.6, 0, 90], [4.6, 0, 90], [4.6, 0, 2], [-4.6, 0, 2]);
  for (let z = 80; z > 3; z -= 6) for (const x of [-1.6, 1.6]) s += face("#ffe2a0", [x - 0.09, 0.01, z], [x + 0.09, 0.01, z], [x + 0.09, 0.01, Math.max(2.4, z - 3)], [x - 0.09, 0.01, Math.max(2.4, z - 3)]);
  const blocks = [[62, 90, 17], [44, 60, 24], [29, 42, 15], [17, 27.5, 21], [7, 15.5, 13]];
  blocks.forEach(([near, far, tall], n) => {
    for (const side of [-1, 1]) {
      const x = side * 7, h = tall + (side > 0 ? [3, -5, 5, -6, 4][n] : 0), wall = side < 0 ? ["#b4495a", "#8a3a63", "#c55a4f", "#7a3566", "#a84458"][n] : ["#2f3f78", "#3b4c8c", "#2a3768", "#41549a", "#33447f"][n];
      s += face(side < 0 ? "#5c2650" : "#1e2850", [x, 0, near], [x + side * 14, 0, near], [x + side * 14, h, near], [x, h, near]);
      s += face(wall, [x, 0, near], [x, 0, far], [x, h, far], [x, h, near]);
      s += face(side < 0 ? "#e88a5c" : "#5e74c4", [x, h, near], [x, h, far], [x, h - 0.5, far], [x, h - 0.5, near]);
      const cols = Math.round((far - near) / 2.6), step = (far - near) / cols;
      for (let c = 0; c < cols; c++) for (let y = 3.4; y < h - 1.8; y += 2.7) {
        const a = near + c * step + 0.5, b = near + (c + 1) * step - 0.5;
        s += face(rnd() < 0.42 ? "#ffd873" : side < 0 ? "#4e2148" : "#17204a", [x, y, a], [x, y, b], [x, y + 1.5, b], [x, y + 1.5, a]);
      }
    }
  });
  // the getaway van: back, side and roof, with one door swinging open
  const X = 0.15, w = 1.25, z = 6.6, Z = 10.5;
  s += face("#1b1730", [X - w - 0.3, 0.02, z - 0.5], [X + w + 0.3, 0.02, z - 0.5], [X + w + 0.3, 0.02, Z], [X - w - 0.3, 0.02, Z]);
  for (const k of [-1, 1]) s += face("#0f0d1c", [X + k * w - (k > 0 ? 0.42 : 0), 0, z], [X + k * w + (k > 0 ? 0 : 0.42), 0, z], [X + k * w + (k > 0 ? 0 : 0.42), 0.7, z], [X + k * w - (k > 0 ? 0.42 : 0), 0.7, z]);
  s += face("#f4efe2", [X - w, 0.45, z], [X + w, 0.45, z], [X + w, 2.75, z], [X - w, 2.75, z]);
  s += face("#241c38", [X - w + 0.16, 0.8, z], [X + w - 0.16, 0.8, z], [X + w - 0.16, 2.55, z], [X - w + 0.16, 2.55, z]);
  s += face("#c9352b", [X - w, 0.45, z], [X + w, 0.45, z], [X + w, 0.72, z], [X - w, 0.72, z]);
  s += face("#ffd873", [X - w + 0.05, 0.5, z], [X - w + 0.35, 0.5, z], [X - w + 0.35, 0.67, z], [X - w + 0.05, 0.67, z]) + face("#ffd873", [X + w - 0.35, 0.5, z], [X + w - 0.05, 0.5, z], [X + w - 0.05, 0.67, z], [X + w - 0.35, 0.67, z]);
  // the crook in the back: block shoulders, block head, dark glasses
  const c = X - 0.05, q = z;
  s += face("#2f8f6a", [c - 0.52, 0.8, q], [c + 0.52, 0.8, q], [c + 0.46, 1.72, q], [c - 0.46, 1.72, q]) + face("#257455", [c + 0.1, 0.8, q], [c + 0.52, 0.8, q], [c + 0.46, 1.72, q], [c + 0.1, 1.72, q]);
  s += face("#fff3d6", [c - 0.13, 1.72, q], [c + 0.13, 1.72, q], [c, 1.25, q]);
  s += face("#e0a06a", [c - 0.21, 1.74, q], [c + 0.21, 1.74, q], [c + 0.24, 2.32, q], [c - 0.24, 2.32, q]) + face("#c17f4c", [c + 0.05, 1.74, q], [c + 0.21, 1.74, q], [c + 0.24, 2.32, q], [c + 0.05, 2.32, q]);
  s += face("#1a1433", [c - 0.27, 2.2, q], [c + 0.27, 2.2, q], [c + 0.22, 2.44, q], [c - 0.22, 2.44, q]) + face("#1a1433", [c - 0.2, 1.98, q], [c + 0.2, 1.98, q], [c + 0.2, 2.11, q], [c - 0.2, 2.11, q]);
  s += face("#dcd3bd", [X + w, 0.72, z], [X + w + 0.85, 0.72, z - 0.75], [X + w + 0.85, 2.7, z - 0.75], [X + w, 2.7, z]) + face("#2a3768", [X + w + 0.18, 1.7, z - 0.16], [X + w + 0.68, 1.7, z - 0.6], [X + w + 0.68, 2.42, z - 0.6], [X + w + 0.18, 2.42, z - 0.16]);
  s += face("#dcd3bd", [X - w, 0.72, z], [X - w - 0.85, 0.72, z - 0.75], [X - w - 0.85, 2.7, z - 0.75], [X - w, 2.7, z]) + face("#2a3768", [X - w - 0.18, 1.7, z - 0.16], [X - w - 0.68, 1.7, z - 0.6], [X - w - 0.68, 2.42, z - 0.6], [X - w - 0.18, 2.42, z - 0.16]);
  return s;
};
/** Penang from an office window at two in the morning: the tower, the bridge, and who is still awake. */
const town = (() => {
  let seed = 23;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const house = (x, w, h, lit, blue = 0.12) => {
    let s = r(x, 432 - h, w, h, "#0d1430");
    for (let y = 440 - h; y < 420; y += 14) for (let k = x + 6; k < x + w - 8; k += 12) if (rnd() < lit) s += r(k, y, 6, 7, rnd() < blue ? "#9fd8ff" : "#ffc861");
    return s;
  };
  let s = Array.from({ length: 34 }, () => r(Math.floor(rnd() * 80) * 6, 200 + Math.floor(rnd() * 24) * 6, 4, 4, rnd() < 0.3 ? "#fff3d6" : "#7f93c8")).join("");
  s += r(378, 222, 36, 48, "#fff3d6") + r(372, 228, 48, 36, "#fff3d6") + r(372, 228, 24, 24, "#182556");
  for (let i = 0; i < 40; i++) s += r(i * 12, 432 - Math.round((30 + 16 * Math.sin(i / 3) + 8 * Math.sin(i * 1.1)) / 6) * 6, 12, 90, "#1c2a5c");
  for (const [x, w, h] of [[0, 46, 62], [50, 38, 92], [92, 30, 54], [198, 44, 78], [246, 32, 104], [282, 40, 60]]) s += house(x, w, h, 0.4);
  s += house(124, 70, 176, 0.62, 0.55) + r(134, 244, 50, 14, "#0d1430") + r(157, 220, 5, 26, "#0d1430") + r(156, 214, 7, 7, "#ff5a4a");
  s += r(322, 424, 158, 12, "#17305c") + r(322, 404, 158, 5, "#0d1430");
  for (const x of [366, 436]) {
    s += r(x, 330, 8, 100, "#0d1430");
    for (let i = 1; i < 7; i++) s += r(x - i * 6, 332 + i * 10, 4, 4, "#0d1430") + r(x + 4 + i * 6, 332 + i * 10, 4, 4, "#0d1430");
  }
  return s;
})();
const lines = (x, y, w, n, bad) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 15}" width="${i === bad ? w : w * (0.45 + ((i * 37) % 50) / 100)}" height="7" fill="${i === bad ? "#ff6f61" : "#5fc79c"}"/>`).join("");
const watcher = (x, y, k) => pixels(
  ["......hhhhhh......", ".....hhhhhhhh.....", "....hhhhhhhhhh....", "...rhhhhhhhhhhr...", "...rhhhhhhhhhhr...", "...rhhhhhhhhhhr...", "....hhhhhhhhhh....", ".....hssssssh.....", "......ssssss......",
    "....tttttttttt....", "..tttttttttttttt..", ".tttttttttttttttt.", ".tttttttttttttttt.", "tttttttttttttttttt", "tttttttttttttttttt", "tttttttttttttttttt"],
  { h: "#120d18", r: "#c9352b", s: "#b97f56", t: "#1d6b5c" }, x, y, k);

/** The sight that closes in on a target. */
const sight = (x, y, r, color) => `<g fill="none" stroke-linecap="butt"><circle cx="${x}" cy="${y}" r="${r}" stroke="#12082a" stroke-opacity=".55" stroke-width="17"/><circle cx="${x}" cy="${y}" r="${r}" stroke="${color}" stroke-width="10"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" stroke="${color}" stroke-width="4" stroke-dasharray="${r * 0.36} ${r * 0.205}"/>${[0, 90, 180, 270].map((a) => `<path d="M0 ${-r - 20}V${-r * 0.5}" transform="translate(${x} ${y}) rotate(${a})" stroke="${color}" stroke-width="8"/>`).join("")}</g>`;
const bullet = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" fill="none">${[12, 58, 97, 141, 188, 232, 275, 322].map((a, i) => `<path d="M0 0L${[44, 30, 52, 34, 46, 28, 50, 36][i]} ${[4, -5, 3, 6, -4, 5, -3, 4][i]}" transform="rotate(${a})"/>`).join("")}<circle r="15" stroke-opacity=".5"/><circle r="8" fill="#0d0820" stroke="#fff" stroke-width="3"/></g>`;

/** A fighter made of a few thick strokes: dark body, with the light of the clash along one side. */
const fighter = ({ head, neck, hip, arms, legs, suit, light, skin, band, side }) => {
  const line = (points, width, color, dx = 0) => `<polyline points="${points.map(([x, y]) => `${x + dx},${y}`).join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const limb = (points, width, color, lit) => line(points, width + 9, "#1a0d2b") + line(points, width, color) + line(points, width * 0.36, lit, side * width * 0.24);
  const end = ([x, y], r, color) => `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="#1a0d2b"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const last = (a) => a[a.length - 1];
  return limb(arms[0], 21, suit, light) + end(last(arms[0]), 14, skin) +
    limb(legs[0], 31, suit, light) + end(last(legs[0]), 15, skin) +
    limb([neck, hip], 52, suit, light) +
    limb(legs[1], 33, suit, light) + end(last(legs[1]), 16, skin) +
    line([[hip[0] - 27, hip[1] - 14], [hip[0] + 27, hip[1] - 14]], 12, band) +
    end(head, 25, skin) + `<path d="M${head[0] - 26} ${head[1] - 3}a26 26 0 0 1 52 0z" fill="#1a0d2b"/>` + line([[head[0] - 25, head[1] - 5], [head[0] + 25, head[1] - 5]], 8, band) +
    line([[head[0] - side * 25, head[1] - 5], [head[0] - side * 50, head[1] - 16], [head[0] - side * 72, head[1] - 6]], 7, band) +
    limb(arms[1], 22, suit, light) + end(last(arms[1]), 15, skin);
};
const star = (x, y, n, out, inside, color, turn = 0) => `<polygon points="${Array.from({ length: n * 2 }, (_, i) => { const a = turn + (i * Math.PI) / n, r = i % 2 ? inside : out * (i % 4 ? 0.74 : 1); return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`; }).join(" ")}" fill="${color}"/>`;

export const boxes = [
  {
    name: "shelf", quality: 80,
    draw: `const w = 1200, h = 480, c = P.canvas(w, h), x = c.getContext("2d"), r = P.rng(8), n = 9;
      for (let i = 0; i < n; i++) {
        const X = i * w / n;
        P.area(x, 60 + i, P.poly([[X, 0], [X + w / n, 0], [X + w / n, h], [X, h]]), { box: [X, 0, w / n, h], base: ["#4a2412", "#3f1d0f", "#532a16"][i % 3], tones: ["#5f3219", "#34170c", "#6b3a1e"],
          n: 130, len: [120, 420], wid: [4, 20], ang: Math.PI / 2, jit: 0.04, alpha: [0.15, 0.55], shade: (u, v) => 0.1 - v * 0.1, dark: "#160805", light: "#a4602f" });
        x.fillStyle = "rgba(18,6,4,.75)"; x.fillRect(X - 2, 0, 4, h); x.fillStyle = "rgba(214,136,76,.16)"; x.fillRect(X + 2, 0, 3, h);
      }
      const dim = x.createLinearGradient(0, 0, 0, 200); dim.addColorStop(0, "rgba(12,4,3,.82)"); dim.addColorStop(1, "rgba(12,4,3,0)"); x.fillStyle = dim; x.fillRect(0, 0, w, 200);
      const plank = (seed, box, base, tones, ang) => P.area(x, seed, P.poly([[box[0], box[1]], [box[0] + box[2], box[1]], [box[0] + box[2], box[1] + box[3]], [box[0], box[1] + box[3]]]), { box, base, tones, n: 240, len: [140, 520], wid: [4, 15], ang, jit: 0.03, alpha: [0.2, 0.7] });
      plank(80, [0, 0, 26, h], "#8e4a22", ["#a85c2d", "#74381a"], Math.PI / 2);
      plank(81, [w - 26, 0, 26, h], "#7a3d1b", ["#8e4a22", "#5f2d13"], Math.PI / 2);
      x.fillStyle = "rgba(18,6,4,.6)"; x.fillRect(26, 0, 10, h);
      plank(82, [0, h - 74, w, 20], "#6b3417", ["#7f4320", "#54270f"], 0);
      plank(83, [0, h - 54, w, 54], "#b9662f", ["#d07c3e", "#9c5124", "#e19552"], 0);
      x.fillStyle = "rgba(255,206,142,.8)"; x.fillRect(0, h - 56, w, 4);
      x.fillStyle = "rgba(44,16,8,.7)"; x.fillRect(0, h - 7, w, 7);
      return c;`,
  },
  box("kancil",
    ["#2b2a5c", "#4a3470", "#7c3f7a", "#b9506f", "#e9785a", "#f5a14f"].map((c, i) => `<rect y="${i * 74}" width="${W}" height="${i === 5 ? 300 : 75}" fill="${c}"/>`).join("") +
    `<circle cx="322" cy="318" r="98" fill="#ffd873"/>` + [0, 1, 2, 3].map((i) => `<rect x="214" y="${330 + i * 24}" width="220" height="${5 + i * 4}" fill="#e9785a"/>`).join("") +
    [[16, 300, 1], [118, 346, 0.8], [398, 312, 1]].map(([x, y, k]) => `<g fill="#1c4a44"><rect x="${x + 34 * k}" y="${y + 20}" width="${13 * k}" height="150"/><rect x="${x}" y="${y + 20 * k}" width="${82 * k}" height="${26 * k}"/><rect x="${x + 16 * k}" y="${y}" width="${50 * k}" height="${22 * k}"/></g>`).join("") +
    `<rect y="446" width="${W}" height="200" fill="#1f6480"/><rect y="446" width="${W}" height="8" fill="#4fb0c4"/>` + Array.from({ length: 22 }, (_, i) => `<rect x="${(i * 137) % 470}" y="${470 + ((i * 53) % 160)}" width="34" height="5" fill="${i % 2 ? "#4fb0c4" : "#2f84a0"}"/>`).join("") +
    croc(-70, 486, 11) + croc(282, 520, 11) +
    pixels(kancil.frames[0], kancil.palette, 60, 250, 16) +
    logo(240, 122, 128, "#ffd873", "#1a1433", "KANCIL") + text(240, 168, 34, "#fff", "COUNT THE CROCS", 'letter-spacing="3" stroke="#1a1433" stroke-width="8" paint-order="stroke"'), "NES"),
  box("night",
    ["#0a1030", "#0e1740", "#142050", "#1b2a62", "#24356f"].map((c, i) => `<rect y="${i * 88}" width="${W}" height="${i === 4 ? 300 : 89}" fill="${c}"/>`).join("") + town +
    // the window, two screens with one line that does not belong, and the only one awake
    `<rect y="432" width="${W}" height="208" fill="#101d2b"/><rect y="432" width="${W}" height="12" fill="#22384c"/><rect x="0" y="196" width="10" height="240" fill="#22384c"/><rect x="470" y="196" width="10" height="240" fill="#22384c"/>` +
    `<rect x="36" y="400" width="186" height="136" fill="#33424f"/><rect x="48" y="412" width="162" height="112" fill="#0b1c2c"/>` + lines(58, 424, 142, 6, 4) +
    `<rect x="258" y="400" width="186" height="136" fill="#33424f"/><rect x="270" y="412" width="162" height="112" fill="#0b1c2c"/>` + lines(280, 424, 142, 6, -1) +
    `<rect y="552" width="${W}" height="88" fill="#3b241d"/><rect y="552" width="${W}" height="7" fill="#5a382c"/><rect x="118" y="536" width="22" height="16" fill="#26323c"/><rect x="340" y="536" width="22" height="16" fill="#26323c"/>` +
    watcher(159, 432, 9) +
    logo(240, 104, 108, "#ffd873", "#0a1030", "NIGHT", 'transform="rotate(-2 240 104)"') + logo(240, 188, 98, "#bff7dc", "#0a1030", "SHIFT", 'transform="rotate(-2 240 188)"'), "WEB"),
  // the whole poster, edge to edge, between the title and the labels: no hero is cut off
  box("nexus",
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a5c"/><stop offset=".55" stop-color="#3a3fb0"/><stop offset="1" stop-color="#14103c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<rect y="237" width="${W}" height="282" fill="#ffd84a"/>` + pic(0, 243, W, 270, "src/nexus.webp", "xMidYMid meet") +
    logo(240, 128, 142, "#ffffff", "#1c3fae", "NEXUS", 'transform="skewX(-6) translate(12 0)"') + text(240, 176, 41, "#ffd84a", "BODY CHRONICLES", 'letter-spacing="2.5" stroke="#0f1f5c" stroke-width="9" paint-order="stroke"') +
    text(240, 556, 26, "#bfe9ff", "INSIDE THE HUMAN BODY", 'letter-spacing="2"'), "WEB"),
  box("tahoo",
    `<rect width="${W}" height="${H}" fill="#2457d6"/>` + Array.from({ length: 12 }, (_, i) => `<polygon points="240,360 ${240 + 900 * Math.cos(i * Math.PI / 6)},${360 + 900 * Math.sin(i * Math.PI / 6)} ${240 + 900 * Math.cos((i + 0.5) * Math.PI / 6)},${360 + 900 * Math.sin((i + 0.5) * Math.PI / 6)}" fill="#3a74f0"/>`).join("") +
    `<rect x="34" y="196" width="412" height="364" fill="#f1f0f6" stroke="#ffd020" stroke-width="10"/>` + pic(39, 201, 402, 354, "src/tahoo.webp", "xMidYMid meet") +
    logo(240, 134, 140, "#ffd020", "#101a4a", "TAHOO", 'transform="rotate(-3 240 130)"') + text(240, 178, 29, "#fff", "THE LIVE CLASS QUIZ", 'letter-spacing="1.5" stroke="#101a4a" stroke-width="7" paint-order="stroke"'), "WEB"),
  box("case",
    pic(0, 0, W, H, "src/case-dorm.webp", "xMidYMid slice") + `<circle cx="250" cy="400" r="620" fill="url(#torch)"/><rect width="${W}" height="250" fill="url(#up)" transform="rotate(180 240 125)"/>` +
    `<g transform="rotate(-4 240 130)"><rect x="46" y="42" width="388" height="160" fill="#d9ab5c"/><rect x="46" y="42" width="388" height="160" fill="none" stroke="#8a5f22" stroke-width="4"/><rect x="60" y="56" width="360" height="132" fill="none" stroke="#a3201c" stroke-width="7"/>` + text(240, 108, 44, "#a3201c", "THE", 'letter-spacing="8"') + text(240, 174, 74, "#a3201c", "CASE FILES", 'letter-spacing="1"') + `</g>` +
    text(240, 256, 30, "#ffe9b8", "THE THIRTEENTH BED", 'letter-spacing="2" stroke="#120a08" stroke-width="7" paint-order="stroke"'), "WEB"),
  box("vcop2",
    `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140f3a"/><stop offset=".45" stop-color="#6a2168"/><stop offset=".8" stop-color="#ec5a3c"/><stop offset="1" stop-color="#ffc45c"/></linearGradient></defs><rect width="${W}" height="390" fill="url(#dusk)"/>` +
    chase() + `<rect width="${W}" height="250" fill="url(#down)"/><rect y="500" width="${W}" height="140" fill="url(#up)"/>` +
    sight(247, 369, 74, "#ff3b30") + bullet(396, 292, 1) + bullet(92, 500, 0.8) + bullet(424, 508, 0.62) +
    logo(240, 108, 106, "#fff", "#b3171d", "VIRTUA", 'transform="skewX(-8) translate(14 0)"') + logo(240, 206, 118, "#ffd02e", "#b3171d", "COP 2", 'transform="skewX(-8) translate(26 0)"'), "WEB", "FAN ART"),
  box("ssf2",
    `<defs><radialGradient id="heat" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="#ffe27a"/><stop offset=".35" stop-color="#ff8a2b"/><stop offset=".75" stop-color="#c92a2a"/><stop offset="1" stop-color="#5a1030"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#heat)"/>` +
    Array.from({ length: 22 }, (_, i) => { const a = (i * Math.PI) / 11, b = a + 0.12; return `<polygon points="244,388 ${244 + 900 * Math.cos(a)},${388 + 900 * Math.sin(a)} ${244 + 900 * Math.cos(b)},${388 + 900 * Math.sin(b)}" fill="#fff0b0" opacity=".2"/>`; }).join("") +
    // a wooden pier under the feet
    `<polygon points="0,552 480,552 480,640 0,640" fill="#3a1830"/>` + Array.from({ length: 9 }, (_, i) => `<polygon points="${i * 62 - 20},552 ${i * 62 + 34},552 ${i * 80 - 60},640 ${i * 80 - 132},640" fill="#51233a"/>`).join("") + `<rect y="548" width="${W}" height="8" fill="#ffb04a"/>` +
    star(262, 372, 11, 118, 46, "#fff3c4", 0.2) + star(262, 372, 9, 78, 32, "#ffffff", 0.5) +
    fighter({ side: -1, head: [374, 316], neck: [368, 366], hip: [382, 442], arms: [[[360, 372], [318, 398], [300, 352]], [[372, 372], [326, 420], [288, 392]]], legs: [[[388, 446], [436, 492], [444, 546]], [[378, 446], [338, 494], [348, 548]]], suit: "#2b4fb8", light: "#8fc0ff", skin: "#c98a58", band: "#ffd02e" }) +
    fighter({ side: 1, head: [92, 326], neck: [112, 372], hip: [134, 446], arms: [[[106, 378], [64, 410], [42, 382]], [[118, 380], [150, 410], [128, 356]]], legs: [[[136, 452], [112, 500], [98, 548]], [[138, 446], [196, 408], [256, 366]]], suit: "#f1e9d8", light: "#ffffff", skin: "#e8b27c", band: "#c9352b" }) +
    // energy bars, as in any fighting game
    [[24, 1], [256, -1]].map(([x, d]) => `<rect x="${x - 4}" y="232" width="208" height="24" fill="#1a0d2b"/><rect x="${x}" y="236" width="200" height="16" fill="#c9352b"/><rect x="${d > 0 ? x + 48 : x}" y="236" width="${d > 0 ? 152 : 118}" height="16" fill="#ffe14a"/>`).join("") +
    `<rect width="${W}" height="230" fill="url(#down)" opacity=".55"/>` +
    text(240, 66, 50, "#fff", "SUPER", 'letter-spacing="10" stroke="#1a0d2b" stroke-width="12" paint-order="stroke"') + logo(228, 138, 76, "#ffd02e", "#9c1420", "STREET", 'transform="skewX(-8) translate(18 0)"') + logo(216, 208, 80, "#ffd02e", "#9c1420", "FIGHTER II", 'transform="skewX(-8) translate(30 0)" textLength="400"'), "WEB", "FAN ART"),
  // these two are shared by their makers, so their boxes show the games' own title screens
  box("tobu",
    `<rect width="${W}" height="${H}" fill="#f7f3f7"/><rect width="${W}" height="120" fill="#6b89c6"/>` + pic(0, 104, W, 432, "src/title-tobu.png", "xMidYMid meet", `style="image-rendering:pixelated"`) +
    text(240, 68, 34, "#ffffff", "A GAME BY TANGRAM", 'letter-spacing="3"') + text(240, 562, 28, "#c4566a", "MUSIC BY POTATO-TAN", 'letter-spacing="2"'), "GB", "TANGRAM"),
  box("swordbird",
    `<rect width="${W}" height="${H}" fill="#030a12"/>` + pic(0, 104, W, 432, "src/title-swordbird.png", "xMidYMid meet", `style="image-rendering:pixelated"`) +
    `<g fill="none" stroke="#e0b45a" stroke-width="4"><path d="M24 52H190M290 52H456M24 62H190M290 62H456"/><path d="M240 32l24 25-24 25-24-25z"/></g>` +
    text(240, 566, 28, "#e0b45a", "MUSIC BY MATIAS PANTO", 'letter-spacing="2"'), "GBC", "FREINICKE"),
  box("shizuka",
    `<defs><linearGradient id="eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a63"/><stop offset=".5" stop-color="#8a3f9e"/><stop offset="1" stop-color="#f59a8c"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#eve)"/><circle cx="344" cy="330" r="104" fill="#ffe9b8"/><circle cx="344" cy="330" r="122" fill="#ffe9b8" opacity=".22"/>` +
    // hills, a shrine gate and its steps
    `<path d="M0 470Q90 390 190 450T380 430T480 456V640H0z" fill="#4a2a78"/><path d="M0 530Q120 470 250 516T480 500V640H0z" fill="#2f1a55"/><path d="M0 588Q160 556 300 580T480 566V640H0z" fill="#1b0f38"/>` +
    `<g fill="#d8402f"><rect x="62" y="344" width="20" height="232"/><rect x="206" y="344" width="20" height="232"/><rect x="46" y="372" width="196" height="16"/><path d="M22 318Q144 342 266 318L260 348Q144 362 28 348z"/></g><path d="M16 306Q144 332 272 306L268 322Q144 346 20 322z" fill="#1b0f38"/><rect x="134" y="346" width="20" height="28" fill="#1b0f38"/>` +
    [[0, 132], [1, 118], [2, 104]].map(([i, w]) => `<rect x="${144 - w / 2 - 12}" y="${566 - i * 9}" width="${w + 24}" height="9" fill="${["#5b3a90", "#6d49a6", "#7f59bb"][i]}"/>`).join("") +
    [[30, 262, 1], [426, 246, 1.15], [444, 470, 0.8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-60V-26" stroke="#1b0f38" stroke-width="4"/><ellipse rx="24" ry="30" fill="#ffd873"/><path d="M-22-12H22M-24 0H24M-22 12H22" stroke="#e08a3a" stroke-width="3"/><rect x="-13" y="-34" width="26" height="8" fill="#1b0f38"/><rect x="-13" y="26" width="26" height="8" fill="#1b0f38"/><path d="M0 34V54" stroke="#c9352b" stroke-width="5"/></g>`).join("") +
    // the shrine maiden, gliding under her umbrella
    `<g transform="translate(330 372) rotate(10)" stroke="#1b0f38" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0-112V34" stroke-width="13"/><path d="M0-112V34" stroke="#a8683a" stroke-width="5"/>
      <path d="M-122-72Q-96-150 0-158Q96-150 122-72Q92-92 61-72Q31-92 0-72Q-31-92-61-72Q-92-92-122-72z" fill="#c9352b"/><path d="M-61-72Q-50-128 0-158Q50-128 61-72" fill="none" stroke-width="4"/><path d="M0-158V-72" stroke-width="4"/><circle cx="0" cy="-160" r="6" fill="#ffd873"/>
      <path d="M-48 48L-92 112L-62 128L-14 88z" fill="#c9352b"/><path d="M-30 52L-44 134L-8 140L14 78z" fill="#e0503f"/>
      <path d="M-52-6Q-24-22 0-8L10 56Q-18 70-52 56z" fill="#fff"/><path d="M-20-10L-30 26L-10 58" fill="none" stroke="#c9352b" stroke-width="6"/>
      <path d="M-2-4L34 6L20 34L-6 26z" fill="#fff"/><circle cx="8" cy="18" r="9" fill="#ffd9b3" stroke-width="5"/>
      <path d="M-50 4L-98 24L-86 54L-44 34z" fill="#fff"/><circle cx="-96" cy="40" r="9" fill="#ffd9b3" stroke-width="5"/>
      <circle cx="-26" cy="-38" r="30" fill="#ffd9b3"/><path d="M-58-34Q-62-76-24-74Q10-72 6-36Q-8-56-26-52Q-44-52-58-34z" fill="#2a1a4a"/><path d="M-56-52Q-92-44-100-4Q-78-14-60-26z" fill="#2a1a4a"/>
      <path d="M-64-60L-84-74L-80-48zM-60-58L-44-78L-42-56z" fill="#fff" stroke-width="4"/><path d="M-32-34V-28M-12-34V-28" stroke-width="6"/><path d="M-28-19Q-22-13-16-19" fill="none" stroke-width="4"/>
    </g>` +
    [[96, 254], [204, 286], [300, 548], [402, 392], [168, 470]].map(([x, y], i) => `<path d="M0-8Q9-4 0 8Q-9-4 0-8z" transform="translate(${x} ${y}) rotate(${i * 50}) scale(1.3)" fill="#ffd3e0"/>`).join("") +
    `<rect width="${W}" height="210" fill="url(#down)" opacity=".7"/>` + text(240, 74, 40, "#ffe9b8", "SHRINE MAIDEN", 'letter-spacing="7" stroke="#1b0f38" stroke-width="10" paint-order="stroke"') + logo(236, 172, 112, "#ffffff", "#b3262a", "SHIZUKA"), "MD", "FAN ART"),
  box("poh",
    `<rect width="${W}" height="${H}" fill="#14121c"/>` +
    // rings of fog with something in them
    [250, 214, 178, 142, 106].map((r, i) => `<ellipse cx="300" cy="330" rx="${r * 1.25}" ry="${r}" fill="${i % 2 ? "#14121c" : "#2a2536"}"/>`).join("") + `<path d="M196 330Q300 240 404 330Q300 420 196 330z" fill="#e9dfc6"/><circle cx="300" cy="330" r="42" fill="#a3201c"/><circle cx="300" cy="330" r="18" fill="#14121c"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${212 + i * 22} ${330 - Math.sin(((i + 0.7) / 9.4) * Math.PI) * 48}l${(i - 4) * 5}-24" stroke="#e9dfc6" stroke-width="5"/>`).join("") +
    // the light sweeps over the sea and does not reach it
    `<polygon points="122,302 480,214 480,268" fill="#e9dfc6" opacity=".3"/><polygon points="122,302 0,262 0,330" fill="#e9dfc6" opacity=".3"/>` +
    `<path d="M88 340L74 560H170L156 340z" fill="#e9dfc6"/><path d="M84 400L160 400L163 446L81 446zM78 492L166 492L170 540L75 540z" fill="#a3201c"/><path d="M122 340H156L170 560H122z" fill="#14121c" opacity=".28"/><rect x="78" y="328" width="88" height="14" fill="#14121c" stroke="#e9dfc6" stroke-width="4"/><rect x="96" y="284" width="52" height="44" fill="#ffd873" stroke="#14121c" stroke-width="5"/><path d="M122 284V328" stroke="#14121c" stroke-width="4"/><path d="M88 286L122 252L156 286z" fill="#a3201c" stroke="#14121c" stroke-width="4"/><rect x="112" y="512" width="20" height="48" fill="#14121c"/>` +
    `<path d="M20 640L44 566L96 552L176 556L226 584L262 640z" fill="#3a3348"/>` +
    Array.from({ length: 6 }, (_, j) => `<path d="M${j % 2 ? -30 : 0} ${566 + j * 15}${"q15-10 30 0t30 0".repeat(9)}" fill="none" stroke="#e9dfc6" stroke-width="3" opacity="${0.75 - j * 0.09}"/>`).join("") +
    // a printed-dot shade over everything, like a four-tone screen
    `<defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#000"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#dots)" opacity=".2"/>` +
    `<rect x="26" y="30" width="428" height="168" fill="#e9dfc6"/><rect x="36" y="40" width="408" height="148" fill="none" stroke="#14121c" stroke-width="5"/>` + text(240, 92, 50, "#14121c", "POCKET OF", 'letter-spacing="5"') + text(240, 172, 92, "#a3201c", "HORROR", 'letter-spacing="4"') +
    `<rect x="118" y="198" width="244" height="36" fill="#a3201c"/>` + text(240, 225, 29, "#e9dfc6", "LIGHTHOUSE", 'letter-spacing="5"'), "GBC", "FAN ART"),
];
