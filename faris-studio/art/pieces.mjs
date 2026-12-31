import { bowl } from "./bowl.mjs";
import { boxes } from "./boxes.mjs";
import { cupboard } from "./cupboard.mjs";
import { papers } from "./papers.mjs";

const play = (name, what, quality) => ["wide", "tall"].map((l) => ({ name: `${name}-${l}`, module: "playroom.js", draw: `await PLAY.fonts(); return PLAY.${what}("${l}")`, quality }));
export const pieces = [
  { name: "wall", draw: "return ROOM.wall()", quality: 70 },
  { name: "board-wide", draw: "return ROOM.board(1680, 940)", quality: 80 },
  { name: "board-tall", draw: "return ROOM.board(1020, 1840)", quality: 78, resize: 900 },
  { name: "desk", draw: "return ROOM.desk()", quality: 78 },
  { name: "phone", module: "phone.js", draw: "return PHONE.desk()", quality: 76, resize: 1000 },
  { name: "handset", module: "phone.js", draw: "return PHONE.handset()", quality: 86 },
  { name: "light-wide", draw: "return LIGHT.wide()", quality: 60 },
  { name: "light-tall", draw: "return LIGHT.tall()", quality: 60 },
  { name: "leaf", draw: "return LIGHT.leaf()", quality: 40, alpha: 60, resize: 420 },
  ...play("play", "background", 74),
  ...play("kid", "kid", 84),
  ...play("pc", "pc", 86),
  { name: "play-art", module: "playroom.js", json: "PLAY.json()" },
  ...bowl,
  ...boxes,
  ...cupboard,
  ...papers,
];
