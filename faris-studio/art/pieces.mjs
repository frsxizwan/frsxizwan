import { bowl } from "./bowl.mjs";
import { papers } from "./papers.mjs";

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
  ...bowl,
  ...papers,
];
