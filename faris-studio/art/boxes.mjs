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
const box = (name, body, badge) => ({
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
    <rect x="${W - 172}" y="${H - 56}" width="150" height="34" fill="#fff3d6"/>${text(W - 97, H - 31, 22, "#7d1a1a", "FARIS STUDIO", 'letter-spacing=".6"')}
    <rect width="${W}" height="${H}" fill="url(#edge)"/>
  </svg>`,
});

const croc = (x, y, k) => pixels(
  ["..............ggg.........", ".g..g..g..g..gwkg.........", "gggggggggggggggggggggggggg", "ggggggggggggggggggwgwgwgw.", ".ggggggggggggggggg.w.w.w..", "...gggggggggggggggggggggg."],
  { g: "#2f8f4d", w: "#fff6df", k: "#1a0f12" }, x, y, k);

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
  box("nexus",
    pic(0, 0, W, H, "src/nexus.webp", "xMidYMid slice") + `<rect width="${W}" height="270" fill="url(#down)"/><rect y="440" width="${W}" height="200" fill="url(#up)"/>` +
    logo(240, 128, 142, "#ffffff", "#1c3fae", "NEXUS", 'transform="skewX(-6) translate(12 0)"') + text(240, 176, 41, "#ffd84a", "BODY CHRONICLES", 'letter-spacing="2.5" stroke="#0f1f5c" stroke-width="9" paint-order="stroke"'), "WEB"),
  box("tahoo",
    `<rect width="${W}" height="${H}" fill="#2457d6"/>` + Array.from({ length: 12 }, (_, i) => `<polygon points="240,360 ${240 + 900 * Math.cos(i * Math.PI / 6)},${360 + 900 * Math.sin(i * Math.PI / 6)} ${240 + 900 * Math.cos((i + 0.5) * Math.PI / 6)},${360 + 900 * Math.sin((i + 0.5) * Math.PI / 6)}" fill="#3a74f0"/>`).join("") +
    `<rect x="34" y="196" width="412" height="364" fill="#f1f0f6" stroke="#ffd020" stroke-width="10"/>` + pic(39, 201, 402, 354, "src/tahoo.webp", "xMidYMid slice") +
    logo(240, 134, 140, "#ffd020", "#101a4a", "TAHOO", 'transform="rotate(-3 240 130)"') + text(240, 178, 29, "#fff", "THE LIVE CLASS QUIZ", 'letter-spacing="1.5" stroke="#101a4a" stroke-width="7" paint-order="stroke"'), "WEB"),
  box("case",
    pic(0, 0, W, H, "src/case-dorm.webp", "xMidYMid slice") + `<circle cx="250" cy="400" r="620" fill="url(#torch)"/><rect width="${W}" height="250" fill="url(#up)" transform="rotate(180 240 125)"/>` +
    `<g transform="rotate(-4 240 130)"><rect x="46" y="42" width="388" height="160" fill="#d9ab5c"/><rect x="46" y="42" width="388" height="160" fill="none" stroke="#8a5f22" stroke-width="4"/><rect x="60" y="56" width="360" height="132" fill="none" stroke="#a3201c" stroke-width="7"/>` + text(240, 108, 44, "#a3201c", "THE", 'letter-spacing="8"') + text(240, 174, 74, "#a3201c", "CASE FILES", 'letter-spacing="1"') + `</g>` +
    text(240, 256, 30, "#ffe9b8", "THE THIRTEENTH BED", 'letter-spacing="2" stroke="#120a08" stroke-width="7" paint-order="stroke"'), "WEB"),
];
