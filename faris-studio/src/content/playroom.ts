import art from "./play-art.json";

/**
 * THE PLAY ROOM, to the right of the board: Faris as a kid, a couch and a retro PC.
 * The pictures and the positions in play-art.json come from art/playroom.js. Edit the lines people read here.
 */
export type Box = [x: number, y: number, w: number, h: number];
export type Spot = "couch" | "fan" | "kancil" | "planet" | "calendar" | "mug" | "shelf";

export interface PlaySpot {
  id: Spot;
  label: string;
  text: string;
  wide: Box | null;
  tall: Box | null;
}

const at = (layout: "wide" | "tall", id: Spot, visible = true): Box | null => {
  const box = (art[layout].spots as Partial<Record<Spot, number[]>>)[id];
  return box && visible ? (box as Box) : null;
};

export const playSpots: PlaySpot[] = [
  { id: "couch", label: "Couch", text: "Room for player 2.", wide: [165, 345, 300, 270], tall: [10, 470, 58, 148] },
  { id: "kancil", label: "Poster: Kancil", text: "The mousedeer always wins.", wide: at("wide", "kancil"), tall: at("tall", "kancil") },
  { id: "planet", label: "Poster: a planet", text: "Final level is up there.", wide: at("wide", "planet"), tall: at("tall", "planet") },
  { id: "calendar", label: "Calendar", text: "Cuti means holiday. No homework!", wide: at("wide", "calendar"), tall: null },
  { id: "shelf", label: "Shelf", text: "Game boxes, a ball, a cup.", wide: null, tall: at("tall", "shelf") },
  { id: "fan", label: "Fan", text: "Speed 3. Always speed 3.", wide: at("wide", "fan"), tall: null },
  { id: "mug", label: "Mug", text: "Too young for kopi.", wide: at("wide", "mug"), tall: at("tall", "mug") },
];

/** What the kid says, one line per click. */
export const kidLines = ["Hi! I'm Faris. The small one.", "One more level.", "Did you see that jump?", "Five more minutes, Mak!", "I started when I was five. With my mom!"];

export const playArt = art;
export const kidFrames = art.frames as readonly string[];
export type Pose = "play" | "left" | "right" | "blink" | "jump" | "wave";
