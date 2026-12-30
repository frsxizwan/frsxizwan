import type { ArtName } from "./board";

/**
 * THE GAMES ON THE RETRO PC
 * -------------------------
 * To add a game, add one entry to `arcade`:
 *
 *  - A game that is one HTML file or a web build: put it in public/games/ and point `href` at the file,
 *    e.g. "/games/my-game.html" or "/games/my-game/index.html". It runs inside the monitor.
 *  - A game that lives somewhere else: give its full https:// address. It opens in a new tab.
 *
 * `picture` is optional: any image in public/, best at 4:3. Without one the PC shows a floppy disk.
 */
export interface ArcadeGame {
  id: string;
  title: string;
  /** One short line. */
  blurb: string;
  href: string;
  picture?: string;
}

const disk = (name: ArtName) => `/board/${name}.webp`;

export const arcade: ArcadeGame[] = [
  { id: "nexus", title: "Nexus Body Chronicles", blurb: "Anime fighting inside the human body.", href: "https://nexus-body-chronicles.vercel.app", picture: disk("disk-nexus") },
  { id: "tahoo", title: "Tahoo", blurb: "A live quiz with Olli the owl. In Malay.", href: "https://tahoo.vercel.app", picture: disk("disk-tahoo") },
  { id: "case-files", title: "The Case Files", blurb: "Take a torch. Solve the dorm mystery.", href: "https://claude.ai/artifact/1kNrM9Pc2oy6RTqkcRXY6H", picture: disk("disk-case") },
];

/** The list on the monitor is at least this long; the rest are empty drives waiting for a game. */
export const drives = 5;

export const runsInside = (game: Pick<ArcadeGame, "href">) => game.href.startsWith("/games/");
