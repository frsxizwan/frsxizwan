/** The inside of the sticker cupboard, one picture per door, and the places of the things in it. */
export const cupboard = [
  ...["left", "middle", "right"].map((n) => ({ name: `cupboard-inside-${n}`, module: "cupboard.js", draw: `return CUPBOARD.inside("${n}")`, quality: 80 })),
  { name: "cupboard-art", module: "cupboard.js", json: "CUPBOARD.json()" },
];
