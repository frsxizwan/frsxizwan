/** Everything pinned to the board. Sizes are in board units: 1 unit = 1 px on a 1440 px wide screen. */
const INK = "#3b1f1a";
let uid = 0;
/** Slightly wobbly edges and ink, so nothing looks ruler-drawn. */
const wobble = (id, scale, freq = 0.035) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="${uid + 3}"/><feDisplacementMap in="SourceGraphic" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
const svg = (w, h, body, s = 2.4) => {
  uid++;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;overflow:visible"><defs>${wobble(`w${uid}`, s)}</defs><g filter="url(#w${uid})">${body}</g></svg>`;
};
const paper = (pts, fill) => `<polygon points="${pts}" fill="${fill}"/>`;
const pin = (x, y, c = "#c9352b", d = "#7d1a1a") => `<g transform="translate(${x} ${y})"><path d="M3 4 L15 13 L11 16 L0 7Z" fill="#4a2013" opacity=".45"/><path d="M0 2 L5 9" stroke="#e9d9b0" stroke-width="1.6"/><ellipse cx="0" cy="0" rx="6.6" ry="6.2" fill="${d}"/><ellipse cx="-.8" cy="-1" rx="5.4" ry="5" fill="${c}"/><ellipse cx="-2.4" cy="-2.8" rx="1.8" ry="1.3" fill="#fff" opacity=".75"/></g>`;
const tape = (x, y, w, h, rot, c = "#f3dc97") => `<g transform="translate(${x} ${y}) rotate(${rot})"><polygon points="${-w / 2},${-h / 2} ${w / 2},${-h / 2 + 0.6} ${w / 2 - 1.5},0 ${w / 2},${h / 2} ${-w / 2},${h / 2 - 0.5} ${-w / 2 + 1.5},0" fill="${c}" opacity=".82"/></g>`;
const hand = (x, y, size, text, fill = INK, extra = "") => `<text x="${x}" y="${y}" font-family="Grace" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${text}</text>`;
const pic = (x, y, w, h, href, fit = "xMidYMid slice", extra = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden"><image href="${href}" width="${w}" height="${h}" preserveAspectRatio="${fit}" ${extra}/></svg>`;
const bars = (x, y, w, rows, gap, h, c, seed = 1) => Array.from({ length: rows }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.3 + seed)))}" height="${h}" fill="${c}"/>`).join("");

/** Hand-cut name for the centre poster: each letter nudged, like the lettering was cut from card. */
const cutWord = (word, x, y, size, tweak) => {
  let cx = x;
  return [...word].map((ch, i) => {
    const [adv, rot, dy, sc] = tweak[i];
    const g = `<text transform="translate(${cx} ${y + dy}) rotate(${rot}) scale(${sc} 1)" font-family="Passion" font-weight="700" font-size="${size}" fill="#b4471d">${ch}</text>`;
    cx += adv;
    return g;
  }).join("");
};

const P = (name, w, h, body, o = {}) => ({ name, w, h, html: svg(w, h, body, o.wob), finish: { rot: 0, seed: uid + 9, ...o }, quality: o.quality ?? 84, scale: o.scale });

export const papers = [
  P("poster", 524, 358,
    paper("2,4 506,2 522,20 521,196 509,205 522,214 523,355 260,357 1,354", "#f7e6c2") +
    `<g transform="skewX(-7) translate(-2 -20)">${cutWord("FARIS", 76, 186, 186, [[84, -2, 0, 1], [94, 1.5, 4, 1], [95, -1.5, -2, 1], [47, 2, 3, 1.05], [80, -2, -3, 1.02]])}${cutWord("IZWAN", 76, 318, 160, [[45, 1.5, 0, 1.15], [77, -2, 3, 1.04], [121, 1, -1, 1], [82, -1.5, 3, 1], [80, 2, 0, 1.02]])}</g>` +
    `<path d="M60 315 C170 307 330 311 456 304" stroke="#b4471d" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    { tex: 0.09, dab: 3.4, dir: 0.25, wob: 2 }),

  P("me", 132, 172,
    paper("1,2 131,0 132,171 0,172", "#fbf6ea") +
    `<rect x="9" y="9" width="114" height="132" fill="#241a35"/>` +
    `<image href="src/portrait-pixels.png" x="9" y="9" width="114" height="144" preserveAspectRatio="none" style="image-rendering:pixelated" clip-path="inset(0 0 12px 0)"/>` +
    `<rect x="13" y="13" width="50" height="12" fill="#241a35"/><text x="16" y="22.5" font-family="Pixelify" font-weight="600" font-size="10.5" fill="#ffd84a">PLAYER 1</text>` +
    [0, 1, 2].map((i) => `<path transform="translate(${88 + i * 11} 14)" d="M1 0h3v1h1v-1h3v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-3h1z" fill="#ff4d5e"/>`).join("") +
    hand(66, 162, 21, "who's this?", INK), { rot: -4, tex: 0.05, wob: 1.2, shadow: [6, 8] }),

  P("about", 124, 76, paper("0,3 121,0 124,71 3,75", "#fbeccb") + paper("0,52 124,50 124,72 3,75", "#f1dba9") +
    `<g transform="translate(27 4) rotate(7)">${paper("0,0 66,-1 65,52 -1,54", "#f8d463")}${paper("-1,44 65,42 65,52 -1,54", "#eebf4b")}${hand(33, 35, 24, "About")}</g>` + pin(62, 12), { rot: 1.5 }),

  // the line under the name: a strip of yellow tape across the poster
  P("hire", 364, 42, `<polygon points="3,1 361,0 358,9 363,17 359,26 362,35 360,41 2,42 5,33 1,25 4,16 0,8" fill="#f8d463"/><polygon points="4,34 361,32 362,35 360,41 2,42" fill="#eebf4b"/>` +
    hand(182, 29.5, 25, `<tspan fill="#a3201c">Open to work:</tspan> games, creative tech and security`, INK, 'textLength="336" lengthAdjust="spacingAndGlyphs"'), { rot: -1, wob: 1.4, tex: 0.05, scale: 3 }),

  P("everything", 106, 50, paper("1,2 104,0 106,47 2,50", "#63b9a0") + paper("1,40 105,38 106,47 2,50", "#4fa58c") + hand(53, 34, 26, "Everything", "#173b36") + tape(52, 2, 32, 11, -3), { rot: -3 }),

  P("toplay", 146, 54, `<polygon points="1,6 114,2 144,28 115,52 2,50" fill="#c9352b"/><polygon points="6,11 112,7 136,28 113,47 7,45" fill="none" stroke="#fff3d6" stroke-width="2"/>` + hand(68, 38, 31, "Play room", "#fff3d6") + pin(10, 8, "#f8d463", "#b98a1c"), { rot: -3 }),
  P("toboard", 118, 52, `<polygon points="117,6 30,2 2,27 29,50 116,48" fill="#c9352b"/><polygon points="112,11 32,7 10,27 31,45 111,43" fill="none" stroke="#fff3d6" stroke-width="2"/>` + hand(68, 37, 31, "Board", "#fff3d6") + pin(108, 9, "#f8d463", "#b98a1c"), { rot: 3 }),
  P("tostickers", 146, 54, `<polygon points="145,6 32,2 2,28 31,52 144,50" fill="#c9352b"/><polygon points="140,11 34,7 10,28 33,47 139,45" fill="none" stroke="#fff3d6" stroke-width="2"/>` + hand(80, 38, 30, "Stickers", "#fff3d6") + pin(136, 8, "#f8d463", "#b98a1c"), { rot: 3 }),
  P("toboard-right", 118, 52, `<polygon points="1,6 88,2 116,27 89,50 2,48" fill="#c9352b"/><polygon points="6,11 86,7 108,27 87,45 7,43" fill="none" stroke="#fff3d6" stroke-width="2"/>` + hand(50, 37, 31, "Board", "#fff3d6") + pin(10, 9, "#f8d463", "#b98a1c"), { rot: -3 }),
  P("games", 124, 48, paper("1,2 122,0 124,45 0,48", "#fbf4e4") + [12, 20, 28, 36].map((y) => `<path d="M1 ${y} L123 ${y - 1}" stroke="#7fa3d8" stroke-width="1.3"/>`).join("") + `<path d="M14 1 L13 47" stroke="#df7d76" stroke-width="1.3"/>` + hand(66, 36, 36, "GAMES", "#24336b", 'letter-spacing="2"'), { rot: 5 }),
  P("arrow", 38, 30, `<polygon points="1,10 18,8 17,1 37,14 20,29 19,21 2,22" fill="#7c1d20"/><polygon points="3,11 19,10 19,4 33,14 21,16 3,16" fill="#9d2a2a"/>`, { shadow: [3, 4], wob: 1.5 }),

  // the poster is 16:9, so its print is landscape: nobody gets cut off
  P("nexus", 150, 122, paper("1,1 149,0 150,120 0,122", "#fbf6ea") + `<rect x="7" y="7" width="136" height="77" fill="#1b2a55"/>` + pic(7, 7, 136, 77, "src/nexus.webp", "xMidYMid meet") + hand(75, 111, 21, "Nexus") + tape(8, 6, 26, 10, -42) + tape(143, 117, 24, 10, -42), { rot: 5, tex: 0.07, wob: 1.2 }),
  P("tahoo", 104, 122, paper("0,1 103,0 104,121 1,122", "#fbf6ea") + `<rect x="7" y="7" width="90" height="87" fill="#eee"/>` + pic(7, 7, 90, 87, "src/tahoo.webp", "xMidYMid meet") + hand(52, 114, 19, "Tahoo") + tape(52, 3, 34, 11, -6), { rot: -4, tex: 0.07, wob: 1.2 }),

  P("medin", 100, 132, paper("1,0 99,1 100,130 0,132", "#c5281d") + `<ellipse cx="50" cy="66" rx="43" ry="40" fill="#f2b52f"/><path d="M10 74 Q50 118 90 74 L90 104 L10 104Z" fill="#c5281d"/>` +
    `<image href="src/medin-bottle.webp" x="19" y="30" width="30" height="76"/><image href="src/medin-tube.webp" x="46" y="23" width="38" height="86"/>` +
    `<text x="50" y="20" text-anchor="middle" font-family="Passion" font-weight="700" font-size="21" fill="#fff3d6" letter-spacing="2">MÉDIN</text><text x="50" y="123" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="9.5" fill="#fff3d6" letter-spacing="1.2">MY SHOP IDEA</text>` + tape(5, 6, 24, 9, -45) + tape(95, 127, 24, 9, -45), { rot: 1, tex: 0.08 }),

  P("casefiles", 118, 128,
    paper("0,14 6,4 44,3 50,13 117,12 118,126 1,128", "#d9ab5c") + paper("4,20 116,18 116,122 5,124", "#c79748") +
    `<g transform="translate(13 24) rotate(-4)">${paper("0,0 92,0 92,66 0,66", "#efe6d2")}${pic(4, 4, 84, 56, "src/case-dorm.webp")}<ellipse cx="52" cy="40" rx="17" ry="12" fill="none" stroke="#d6241f" stroke-width="2.6"/></g>` +
    `<g transform="translate(60 109) rotate(-3)"><rect x="-45" y="-12" width="90" height="21" fill="none" stroke="#a3201c" stroke-width="2.2"/><text y="4.4" text-anchor="middle" font-family="Passion" font-weight="700" font-size="17" fill="#a3201c" letter-spacing="1">CASE FILES</text></g>` + pin(58, 13, "#3f78a8", "#1f4467"), { rot: -3, tex: 0.1 }),

  P("soc", 104, 128, paper("2,0 100,2 104,124 0,128", "#efe6d2") + `<text x="52" y="29" text-anchor="middle" font-family="Passion" font-weight="700" font-size="14.5" fill="${INK}">SOC SENTINEL</text>` + bars(12, 36, 80, 9, 9, 4.4, "#b7a98c", 2) + `<rect x="12" y="54" width="72" height="4.4" fill="#c2412d"/><rect x="12" y="81" width="66" height="4.4" fill="#c2412d"/>` + `<g transform="translate(66 101) rotate(-14)"><rect x="-30" y="-13" width="60" height="25" fill="none" stroke="#c2412d" stroke-width="3"/><text y="6" text-anchor="middle" font-family="Passion" font-weight="700" font-size="19" fill="#c2412d">ALERT</text></g>` + pin(52, 9, "#d99a35", "#875419"), { rot: 1 }),

  P("shadowzero", 96, 66, paper("0,1 94,0 96,64 2,66", "#7d1520") + `<circle cx="70" cy="28" r="20" fill="#f0a545"/><path d="M47 66 L56 44 L64 36 L62 26 L70 20 L79 25 L78 35 L88 42 L94 66Z" fill="#1c1220"/><path d="M63 29 L77 28" stroke="#fff4d8" stroke-width="2.6"/><path d="M46 12 L68 42" stroke="#f9efd9" stroke-width="2.4"/><path d="M42 8 L50 16" stroke="#1c1220" stroke-width="4"/><path d="M78 26 L95 18 L88 28Z" fill="#c9352b"/>` +
    `<text x="6" y="36" font-family="Passion" font-weight="700" font-size="14" fill="#fbe9c4">SHADOW</text><text x="6" y="55" font-family="Passion" font-weight="700" font-size="22" fill="#fbe9c4">ZERO</text>` + pin(24, 9, "#d99a35", "#875419"), { rot: 3 }),

  P("villain", 104, 112, paper("0,2 101,0 104,109 3,112", "#8d63b5") + paper("1,97 103,94 104,109 3,112", "#7a51a2") + hand(51, 24, 19, "Evil to-do", "#fff2c9") + [["buy milk", 1], ["steal moon", 0], ["laundry", 1]].map(([t, d], i) => `<g transform="translate(14 ${42 + i * 20})"><rect y="-9" width="10" height="10" fill="none" stroke="#fff2c9" stroke-width="1.8"/>${d ? '<path d="M1.5 -4.5 L5 -.5 L12 -12" fill="none" stroke="#c8f25a" stroke-width="2.6"/>' : ""}<text x="17" y="1" font-family="Grace" font-size="18" fill="#fff2c9">${t}</text></g>`).join("") + tape(52, 3, 32, 11, 2), { rot: 2 }),


  // Reka Cipta: the trap from the presentation drawing, with its logo stuck on the corner
  P("vienyx", 122, 92, paper("1,2 120,0 122,89 0,92", "#fdf9f1") + `<image href="src/vienyx-trap.webp" x="3" y="1" width="101" height="87"/><image href="src/vienyx-logo.webp" x="78" y="4" width="41" height="40"/>` + tape(30, 3, 32, 11, -5), { rot: -4, tex: 0.05, wob: 1.2, scale: 3 }),

  P("resume", 104, 128, paper("1,2 102,0 104,126 0,128", "#e9d5b4") + `<rect x="10" y="16" width="30" height="34" fill="#9d7b58"/><text x="45" y="30" font-family="Passion" font-weight="700" font-size="16" fill="${INK}">RESUME</text>` + bars(46, 37, 46, 2, 8, 4, "#b79a74", 1) + bars(10, 60, 82, 7, 9, 4.2, "#b79a74", 4) + pin(12, 8) + pin(91, 7), { rot: 2 }),
  // the same resume for phones, where a small sheet could not be read
  P("resume-tall", 104, 66, paper("1,2 102,0 104,64 0,66", "#fbf6ea") + `<rect x="9" y="15" width="25" height="31" fill="#9d7b58"/><circle cx="21.5" cy="26" r="6" fill="#e9d5b4"/><path d="M11 46 Q21.5 30 32 46Z" fill="#e9d5b4"/><text x="39" y="33" font-family="Passion" font-weight="700" font-size="16.5" fill="${INK}">RESUME</text>` + bars(39, 39, 55, 2, 8, 4.2, "#c9b28c", 1) + bars(9, 53, 84, 1, 8, 4.2, "#c9b28c", 3) + pin(12, 7) + pin(92, 6), { rot: 2 }),

  // Faris's own photos
  P("work", 100, 126, paper("0,1 99,0 100,125 1,126", "#fbf6ea") + `<rect x="7" y="7" width="86" height="92" fill="#444"/>` + pic(7, 7, 86, 92, "../public/photos/sihat-ai.webp", "xMidYMin slice") + hand(50, 118, 18, "at work") + tape(50, 3, 34, 11, 4), { rot: -3, tex: 0.06, wob: 1.2 }),
  P("golf", 112, 88, paper("0,2 110,0 112,85 2,88", "#fbf6ea") + `<rect x="7" y="7" width="98" height="73" fill="#444"/>` + pic(7, 7, 98, 73, "../public/photos/golf.webp", "xMidYMin slice") + pin(54, 8, "#d99a35", "#875419"), { rot: -13, tex: 0.06, wob: 1.2 }),
  P("pool", 146, 92, paper("2,0 144,2 146,90 0,92", "#fbf6ea") + `<rect x="7" y="7" width="132" height="77" fill="#444"/>` + pic(7, 7, 132, 77, "../public/photos/pool.webp", "xMidYMid slice") + `<circle cx="73" cy="46" r="13" fill="#241a35" opacity=".72"/><path d="M69 39.5 L80 46 L69 52.5Z" fill="#ffe7a6"/>` + tape(8, 6, 26, 10, -42) + tape(140, 7, 26, 10, 42), { rot: 3, tex: 0.06, wob: 1.2 }),
  P("strip", 150, 62, paper("0,1 149,0 150,61 1,62", "#2b1c22") + ["robot", "sunset", "muay-thai"].map((n, i) => pic(6 + i * 47, 6, 44, 50, `../public/photos/${n}.webp`, "xMidYMid slice")).join("") + pin(75, 5), { rot: -2, tex: 0.05, wob: 1 }),

  P("small", 112, 104, paper("0,1 111,0 112,103 1,104", "#fbf6ea") + `<rect x="7" y="7" width="98" height="73.5" fill="#444"/>` + `<svg x="7" y="7" width="98" height="73.5" viewBox="300 180 860 645"><image href="../public/photos/small-me.webp" width="1280" height="960"/></svg>` + hand(56, 98, 18, "small me") + tape(56, 3, 34, 11, -4), { rot: 3, tex: 0.05, wob: 1.2 }),

  // Faris's own art: a mural painted straight on the wall, and the raptor cut out of its box to stand on the desk
  P("mural", 150, 213, `<image href="src/mural.webp" width="150" height="213"/>`, { rot: 0, tex: 0.04, dab: 1.6, wob: 0, shadow: [0, 0], flat: true, quality: 78, scale: 3 }),
  P("raptor", 155, 152, `<image href="src/raptor.webp" width="155" height="152"/>`, { rot: 0, tex: 0.05, wob: 0, shadow: [9, 3], quality: 78, scale: 3 }),

  P("kopi", 60, 58, paper("0,2 58,0 60,55 2,58", "#f8df8a") + paper("1,47 60,44 60,55 2,58", "#ecca66") + hand(30, 26, 21, "need") + hand(30, 46, 23, "kopi"), { rot: -11, shadow: [4, 5] }),
  P("smiley", 60, 54, paper("0,0 59,2 60,50 1,54", "#fbd24e") + paper("0,42 60,40 60,50 1,54", "#f0bd3c") + `<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="30" cy="26" r="13"/><path d="M23 29q7 8 14 0"/></g><circle cx="25.5" cy="22" r="1.7" fill="${INK}"/><circle cx="34.5" cy="22" r="1.7" fill="${INK}"/>`, { rot: -12, shadow: [4, 5] }),
  P("cat", 54, 46, paper("0,1 53,0 54,44 1,46", "#e6b04b") + `<path d="M12 38 Q9 24 17 22 L16 13 L22 18 L28 18 L33 13 L33 23 Q46 24 43 38Z" fill="#4a2a1c"/><path d="M43 36q9 -6 4 -16" stroke="#4a2a1c" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="21" cy="25" r="1.5" fill="#ffe17a"/><circle cx="28" cy="25" r="1.5" fill="#ffe17a"/>`, { rot: 2, shadow: [4, 5] }),
  P("feed", 58, 56, paper("1,0 58,2 56,54 0,56", "#dd8fae") + paper("0,45 57,43 56,54 0,56", "#cb7898") + hand(29, 19, 18, "feed") + hand(29, 34, 18, "the") + hand(29, 49, 18, "fish"), { rot: 6, shadow: [4, 5] }),

  P("findme", 160, 118,
    paper("0,2 158,0 160,60 153,70 150,116 128,116 127,73 124,74 124,116 101,116 100,74 97,74 97,115 70,116 69,74 66,74 66,117 38,117 37,74 34,75 34,117 3,118", "#fdf3dc") +
    [34, 66, 97, 125].map((x) => `<path d="M${x} 72V115" stroke="#dcc79c" stroke-width="1.4" stroke-dasharray="3 3"/>`).join("") + `<path d="M2 71 L152 69" stroke="#dcc79c" stroke-width="1.6"/>` +
    `<g fill="none" stroke="${INK}" stroke-width="1.5"><ellipse cx="80" cy="40" rx="62" ry="20" transform="rotate(-4 80 40)"/><ellipse cx="81" cy="41" rx="66" ry="17" transform="rotate(3 81 41)"/></g>` + hand(80, 50, 29, "Find me on") +
    ["GitHub", "LinkedIn", "Email", "Resume"].map((t, i) => `<text transform="translate(${[23, 56, 87, 116][i]} 94) rotate(-90)" text-anchor="middle" font-family="Bricolage" font-weight="700" font-size="9" fill="#7a3a22">${t}</text>`).join("") + pin(12, 9) + pin(146, 8), { rot: 0 }),

  P("contact", 78, 58, paper("1,3 76,0 78,54 0,58", "#fbe7b3") + hand(39, 28, 23, "Contact") + hand(39, 49, 23, "me"), { rot: 16, shadow: [4, 5] }),

  // Gallery print: the caption note sits on the photo itself
  P("intel", 400, 500, `<image href="src/intel.webp" width="400" height="500"/>` +
    `<g transform="translate(218 164) rotate(-2)">${paper("0,0 146,-2 149,152 -1,154", "#f8d463")}${paper("-1,134 148,132 149,152 -1,154", "#eebf4b")}${hand(73, 60, 36, "Intel,")}${hand(73, 98, 31, "Bayan Lepas")}${tape(73, 2, 56, 18, 2)}</g>`,
    { tex: 0.02, wob: 0.6, shadow: [0, 0] }),
];
