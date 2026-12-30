import type { ArtName } from "./board";

/**
 * THE GAMES ON THE SHELF, INSIDE THE RETRO PC
 * -------------------------------------------
 * One entry in `arcade` is one box on the shelf. Only `id`, `title` and `synopsis` are required.
 *
 * What the Play button does depends on what the entry has:
 *
 *  - `system` and `rom`: a console game. Put the file in public/games/roms/ and give its name. Runs inside the monitor.
 *    Only for games that may be shared: homebrew, or games made by you. The site is public.
 *  - `system` without `rom`: a game that may not be shared, such as one sold in shops. Whoever owns a copy picks the file
 *    from their own device and it runs inside the monitor. The file never leaves that device.
 *  - `href` to a file in public/games/, such as "/games/my-game.html": a web game. Runs inside the monitor.
 *  - `href` to an https:// address: a web game or a shop page. Opens in a new tab.
 *  - None of these: the box is there to look at.
 */
export const systems = {
  nes: "NES",
  snes: "Super Nintendo",
  gb: "Game Boy",
  gba: "Game Boy Advance",
  segaMD: "Mega Drive",
  segaMS: "Master System",
  segaGG: "Game Gear",
  n64: "Nintendo 64",
  psx: "PlayStation",
} as const;
export type System = keyof typeof systems;

export interface ArcadeGame {
  /** Short and lowercase: it becomes the address, /#pc/<id>. */
  id: string;
  title: string;
  /** For the strip under the box, when the title is too long for it. */
  short?: string;
  /** A few sentences for the card. */
  synopsis: string;
  /** Front of the box: any picture in public/, best upright (3:4). Without one, a plain box with the title is made. */
  cover?: string;
  /** Colour of the sides of the box, and of the front when there is no cover. */
  color?: string;
  photos?: { src: string; alt: string }[];
  developer?: string;
  publisher?: string;
  released?: string;
  genre?: string;
  platforms?: string;
  system?: System;
  rom?: string;
  href?: string;
}

const art = (name: ArtName) => `/board/${name}.webp`;

export const arcade: ArcadeGame[] = [
  {
    id: "kancil",
    title: "Kancil",
    synopsis:
      "Sang Kancil the mousedeer tricked the crocodiles into lining up across the river. Now he has to cross on their backs before they work it out. Hold the button for a long jump, tap it for a short one, and count every croc.",
    cover: art("box-kancil"),
    color: "#4a3470",
    photos: [
      { src: art("shot-kancil-1"), alt: "Kancil running along a crocodile's back at sunset, with five crocs counted" },
      { src: art("shot-kancil-2"), alt: "Kancil in the middle of a jump between two crocodiles" },
    ],
    developer: "Faris Studio",
    released: "December 2026",
    genre: "Endless runner",
    platforms: "NES",
    system: "nes",
    rom: "kancil.nes",
  },
  {
    id: "nexus",
    title: "Nexus Body Chronicles",
    short: "Nexus",
    synopsis:
      "Germs are attacking the human body and the Guardians fight back. An anime fighting and adventure game for ages 9 to 14, with everyday health habits hidden between the punches.",
    cover: art("box-nexus"),
    color: "#1c3fae",
    photos: [
      { src: "/projects/nexus-versus.webp", alt: "Two Guardians facing each other at the start of a fight" },
      { src: "/projects/nexus-map.webp", alt: "The map of the Inner Body World" },
    ],
    developer: "Faris Izwan",
    released: "2026, still growing",
    genre: "Fighting, adventure",
    platforms: "Web, on phone and computer",
    href: "https://nexus-body-chronicles.vercel.app",
  },
  {
    id: "tahoo",
    title: "Tahoo",
    synopsis:
      "A quiz game for Malaysian classrooms, hosted by Olli the owl. Up to 40 students join with a six-digit code, or practise alone with 2,428 questions in 90 sets. In Malay.",
    cover: art("box-tahoo"),
    color: "#2457d6",
    photos: [{ src: art("show-tahoo"), alt: "Olli the blue owl beside a yellow quiz pad with four answer buttons" }],
    developer: "Faris Izwan",
    released: "2026",
    genre: "Quiz",
    platforms: "Web, on phone and computer",
    href: "https://tahoo.vercel.app",
  },
  {
    id: "case-files",
    title: "The Case Files",
    short: "Case Files",
    synopsis:
      "Take a torch and search a 3D evidence wall in the dark. Case 001, The Thirteenth Bed, is open; nine more are still locked. In English and Malay.",
    cover: art("box-case"),
    color: "#5a3f1c",
    photos: [{ src: art("show-case"), alt: "An old school dormitory with rows of empty beds and a chalk outline on the floor" }],
    developer: "Faris Izwan",
    released: "2026, one case open",
    genre: "Detective",
    platforms: "Web, on phone and computer",
    href: "https://claude.ai/artifact/1kNrM9Pc2oy6RTqkcRXY6H",
  },
];

export type Start =
  /** Runs on the monitor. `own` means the player brings the file. */
  | { on: "monitor"; src: string; own: boolean }
  | { on: "tab"; src: string }
  | null;

/** What happens when Play is pressed. */
export function startOf(game: Pick<ArcadeGame, "title" | "system" | "rom" | "href">): Start {
  if (game.system) {
    const ask = new URLSearchParams({ system: game.system, name: game.title, ...(game.rom ? { rom: game.rom } : {}) });
    return { on: "monitor", src: `/games/emulator.html?${ask}`, own: !game.rom };
  }
  if (!game.href) return null;
  return game.href.startsWith("/games/") ? { on: "monitor", src: game.href, own: false } : { on: "tab", src: game.href };
}
