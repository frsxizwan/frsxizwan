import { bowl } from "./bowl.mjs";
import { papers } from "./papers.mjs";

const play = (name, what, quality) => ["wide", "tall"].map((l) => ({ name: `${name}-${l}`, module: "playroom.js", draw: `await PLAY.fonts(); return PLAY.${what}("${l}")`, quality }));
/** A game cover shrunk to the size of a 90s menu picture. */
const cover = (name, src, y = 0.5) => ({
  name: `disk-${name}`, quality: 90,
  draw: `const i = new Image(); i.src = "${src}"; await i.decode();
    const c = P.canvas(128, 96), x = c.getContext("2d"), k = Math.max(128 / i.width, 96 / i.height), w = i.width * k, h = i.height * k;
    x.imageSmoothingQuality = "high"; x.drawImage(i, (128 - w) / 2, (96 - h) * ${y}, w, h); return c;`,
});

export const pieces = [
  { name: "wall", draw: "return ROOM.wall()", quality: 70 },
  { name: "board-wide", draw: "return ROOM.board(1680, 940)", quality: 80 },
  { name: "board-tall", draw: "return ROOM.board(1020, 1840)", quality: 78, resize: 900 },
  { name: "desk", draw: "return ROOM.desk()", quality: 78 },
  { name: "phone", module: "phone.js", draw: "return PHONE.desk()", quality: 86, resize: 1000 },
  { name: "handset", module: "phone.js", draw: "return PHONE.handset()", quality: 86 },
  { name: "light-wide", draw: "return LIGHT.wide()", quality: 60 },
  { name: "light-tall", draw: "return LIGHT.tall()", quality: 60 },
  { name: "leaf", draw: "return LIGHT.leaf()", quality: 60, resize: 600 },
  ...play("play", "background", 74),
  ...play("kid", "kid", 84),
  ...play("pc", "pc", 86),
  { name: "play-art", module: "playroom.js", json: "PLAY.json()" },
  cover("nexus", "src/nexus.webp"),
  cover("tahoo", "src/tahoo.webp", 0.7),
  cover("case", "src/case-dorm.webp"),
  ...bowl,
  ...papers,
];
