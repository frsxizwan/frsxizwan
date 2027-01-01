import inside from "./cupboard-art.json";
import art from "./stickers-art.json";
import sources from "./sticker-sources.json";

/**
 * THE STICKER CUPBOARD
 * --------------------
 * Faris's own cupboard, to the left of the board. The doors, the panel above them and every sticker are cut from photos of
 * it; what is behind the doors is drawn (art/cupboard.js).
 *
 * Sizes are in cupboard units: the whole cupboard is 2604 units wide, about 2 units for a millimetre.
 * A sticker's place on its door is in stickers-art.json, its name and group are here.
 */
export type Side = "left" | "middle" | "right";
export type StickerId = keyof typeof art;
export type Box = [x: number, y: number, w: number, h: number];

export const CUPBOARD = { width: 2604, height: 2172 };
/** `hinge` is the side the door turns on; `handle` and `lock` are the middle of each, in units of the door. */
export const doors: { side: Side; label: string; box: Box; hinge: "left" | "right"; handle: [x: number, y: number]; lock?: [x: number, y: number] }[] = [
  { side: "left", label: "left door", box: [4, 212, 844, 1960], hinge: "left", handle: [784, 1165], lock: [784, 905] },
  { side: "middle", label: "middle door, with the mirror", box: [854, 212, 912, 1960], hinge: "left", handle: [846, 1165] },
  { side: "right", label: "right door", box: [1772, 212, 822, 1960], hinge: "right", handle: [60, 1165], lock: [60, 905] },
];
export const panel: Box = [0, 30, 2604, 172];
export const mirror = { label: "Mirror", box: [137, 480, 641, 1200] as Box, text: "Still the same kid in there." };

export const note = {
  title: "My own cupboard",
  text: "I love collecting stickers, and almost 70 percent of these I made myself. Not for sale, just my own collection.",
  hint: "Tap a sticker. The doors open too.",
};

/** Things behind the doors. The album opens the list of all stickers, the others say something. */
export const insideSpots: { id: string; side: Side; label: string; box: Box; text?: string }[] = [
  { id: "album", side: "left", label: "Sticker album: see all of them", box: inside.left.album as Box },
  { id: "sheets", side: "left", label: "Folders and rolls", box: inside.left.sheets as Box, text: "Still waiting for the scissors." },
  { id: "clothes", side: "middle", label: "T-shirts", box: inside.middle.clothes as Box, text: "Yes, there are clothes in here too." },
  { id: "tools", side: "right", label: "Cutting mat, scissors and pens", box: inside.right.tools as Box, text: "My little sticker workshop." },
  { id: "tape", side: "right", label: "Tape and blank sheets", box: inside.right.tape as Box, text: "For the next ones." },
  { id: "doubles", side: "right", label: "Box of doubles", box: inside.right.doubles as Box, text: "Doubles. I keep them all." },
];

export interface StickerGroup {
  title: string;
  stickers: [id: StickerId, name: string][];
}

/** The pages of the album, in order. */
export const stickerGroups: StickerGroup[] = [
  {
    title: "Music",
    stickers: [
      ["acdc", "AC/DC"], ["rolling-stones", "The Rolling Stones"], ["oasis", "Oasis"], ["beatles", "The Beatles"], ["arctic-monkeys", "Arctic Monkeys"],
      ["hujan", "Hujan"], ["bunkface", "Bunkface"], ["hacktick", "Hacktick"], ["iqbal-m", "Iqbal M"], ["parental-advisory", "Parental Advisory"],
      ["spotify-green", "Spotify code, green"], ["spotify-black", "Spotify code, black"], ["space-guitar", "Astronaut with a guitar"], ["lets-rock", "Let's Rock"],
    ],
  },
  {
    title: "Anime and manga",
    stickers: [
      ["the-fighting", "Hajime no Ippo"], ["ippo", "Ippo"], ["kengan-ashura", "Kengan Ashura"], ["baki-dark", "Baki Hanma"], ["baki-kick", "Baki, the kick"],
      ["chainsaw-man", "Chainsaw Man"], ["chainsaw-park", "Chainsaw Park"], ["demon-slayer", "Demon Slayer"], ["tanjiro", "Tanjiro"], ["uzui", "Tengen Uzui"],
      ["rengoku", "Kyojuro Rengoku"], ["akaza", "Akaza"], ["natsu", "Natsu"], ["sasuke", "Sasuke"], ["kakashi", "Kakashi, the copy ninja"], ["gaara", "Gaara"],
      ["shoto", "Shoto"], ["bakugo", "Bakugo"], ["eren", "Eren"], ["crows-zero", "Crows Zero II"],
    ],
  },
  {
    title: "Games and comics",
    stickers: [
      ["valorant-legion", "Valorant: Legion"], ["valorant-killjoy-raze", "Valorant: Killjoy and Raze"], ["valorant-yoru", "Valorant: Yoru"], ["valorant-omen", "Valorant: Omen"],
      ["valorant-war-dawgs", "Valorant: War Dawgs"], ["valorant-warm-up", "Valorant: Warm Up"], ["valorant-yoru-action", "Valorant: Yoru in action"], ["deadpool", "Deadpool"],
    ],
  },
  {
    title: "Skate and street",
    stickers: [
      ["thrasher", "Thrasher"], ["spitfire", "Spitfire"], ["vans-slip-on", "Vans slip-on"], ["vans-off-the-wall", "Vans Off the Wall"], ["vans-orange", "Vans in orange"],
      ["bape", "A Bathing Ape"], ["stone-island", "Stone Island"], ["strength", "Strength"], ["torpedo-crew", "Torpedo Crew"], ["tribal", "Tribal"],
      ["hikari-skull", "Hikari Riders skull"], ["hikari-riders", "Hikari Riders"], ["yokai-war", "Hikari Riders: Yokai War"], ["afco-skeleton", "AFCO skeleton"], ["afco-wolf", "AFCO wolf"],
    ],
  },
  {
    title: "Outdoor",
    stickers: [
      ["patagonia-mountains", "Patagonia mountains"], ["patagonia-blue", "Patagonia, blue"], ["patagonia-black", "Patagonia, black"], ["patagonia-oval", "Patagonia oval"],
      ["patagonia-provisions", "Patagonia Provisions"], ["patagonia-ultimate-blue", "Patagonia Ultimate, blue"], ["patagonia-ultimate-red", "Patagonia Ultimate, red"],
      ["facing-extinction", "Facing extinction"], ["rotpunkt", "Rotpunkt"], ["knot", "A knot"],
    ],
  },
  {
    title: "Drinks and kopi",
    stickers: [
      ["make-coffee", "Make Coffee Not War"], ["ngopiluu", "Ngopiluu"], ["coffee-flowers", "Coffee and tulips"],
      ["hausboom-lychee", "Hausboom lychee"], ["hausboom-strawberry", "Hausboom strawberry"], ["hausboom-mango", "Hausboom mango"],
      ["hausboom-lemonade", "Hausboom lemonade"], ["hausboom-blackcurrant", "Hausboom blackcurrant"], ["hausboom-guava", "Hausboom guava"],
    ],
  },
  {
    title: "Drawings",
    stickers: [
      ["faris", "Me"], ["koi", "Koi"], ["kitsune", "Kitsune"], ["great-wave", "The Great Wave"],
      ["space-diver", "Astronaut and red planets"], ["space-fireball", "Astronaut with a fireball"],
    ],
  },
  {
    title: "Teams and crests",
    stickers: [["siam-kick-fight", "Siam Kick Fight"], ["bp-cougars", "BP Cougars"], ["dragon-crest", "Dragon crest"], ["blue-shield", "Tiger crest"]],
  },
  {
    title: "Everything else",
    stickers: [
      ["malaysia-negaraku", "Malaysia Negaraku"], ["hajj-tag", "Hajj luggage tag"], ["kingston-fury", "Kingston Fury"], ["game-puff", "Game Puff"],
      ["hard-spray", "Super hard spray"], ["airdry-xl", "Airdry XL"], ["lab-use-only", "For lab use only"], ["red-tag", "Red tag"],
    ],
  },
];

export interface Sticker {
  id: StickerId;
  name: string;
  group: string;
  on: Side | "panel";
  /** Place on its door or on the panel, in cupboard units. */
  box: Box;
  /** What answers a tap, where that is not simply the sticker: a few small ones sit so close together that they need room made for them. */
  hit: Box;
  /** The large picture, in pixels. */
  size: [w: number, h: number];
  /** Stacking order on the door: where two overlap, the smaller one is on top. */
  layer: number;
}

const hits: Partial<Record<StickerId, Box>> = {
  "hikari-riders": [1195.6, 62, 224.8, 55],
  knot: [142, 88, 56, 56.4],
  "patagonia-ultimate-blue": [145.2, 144.6, 97, 56],
  "game-puff": [137.4, -4, 103.4, 56],
};
const area = (id: StickerId) => art[id].box[2]! * art[id].box[3]!;
const bySize = (Object.keys(art) as StickerId[]).sort((a, b) => area(b) - area(a));

/** Every sticker, in the order of the album. */
export const stickers: Sticker[] = stickerGroups.flatMap((g) =>
  g.stickers.map(([id, name]) => ({
    id, name, group: g.title,
    on: art[id].on as Sticker["on"], box: art[id].box as Box, hit: hits[id] ?? (art[id].box as Box), size: art[id].size as [number, number],
    layer: bySize.indexOf(id) + 1,
  })),
);
export const stickersOn = (where: Sticker["on"]) => stickers.filter((s) => s.on === where).sort((a, b) => Math.round(a.box[1] / 90) - Math.round(b.box[1] / 90) || a.box[0] - b.box[0]);
/** Refreshed files carry the collection suffix; this is not a claim of authorship. */
export const stickerSource = (id: StickerId) => (sources as Partial<Record<StickerId, { file: string; credit: string; source: string; originalSize: number[] }>>)[id];
export const stickerFile = (id: StickerId, small = false) => `/stickers/${small ? "small/" : ""}${stickerSource(id)?.file ?? `${id}.webp`}`;
