import type { ArtName } from "./board";

/**
 * THE GAMES ON THE SHELF, INSIDE THE RETRO PC
 * -------------------------------------------
 * One entry in `arcade` is one box on the shelf. Only `id`, `title` and `synopsis` are required.
 *
 * What the Play button does depends on what the entry has:
 *
 *  - `embed`: the address of an outside player that offers to be shown inside other pages. Runs inside the monitor,
 *    walled off so it cannot move this page or open windows.
 *  - `system` and `rom`: a console game. Put the file in public/games/roms/ and give its name. Runs inside the monitor.
 *    Only for your own games and games whose maker lets you share the file; name that maker in `credit`.
 *    Only for games that may be shared: homebrew, or games made by you. The site is public.
 *  - `system` without `rom`: a game that may not be shared, such as one sold in shops. Whoever owns a copy picks the file
 *    from their own device and it runs inside the monitor. The file never leaves that device. When the maker gives the file
 *    out themselves, put the address of their page in `from`.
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
  /** For the strip under the box, when the title is too long for it: a few words out of the title. */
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
  /** The maker's own page, where people can get the game file. */
  from?: string;
  href?: string;
  embed?: string;
  /** A line under the Play button, such as whose site it opens. */
  note?: string;
  /** Under the box, for a game someone else made and lets this site share: their names, their page and the licence. */
  credit?: { by: string; href: string; licence?: { name: string; href: string } };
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
    id: "night-shift",
    title: "Night Shift",
    synopsis:
      "It is eleven at night, you are the only one awake, and somebody is trying to break in. Read the log, spot the attack and say what it is before six in the morning. The rules are the real ones from SOC Sentinel, the security tool on my board.",
    cover: art("box-night"),
    color: "#1b2a62",
    photos: [
      { src: art("shot-night-1"), alt: "The log of a night: one address has typed five wrong passwords, and the player is about to call it brute force" },
      { src: art("shot-night-2"), alt: "An analyst with headphones in front of two screens, with Penang at night outside the window" },
    ],
    developer: "Faris Studio",
    released: "December 2026",
    genre: "Spot the attack",
    platforms: "Web",
    href: "/games/night-shift/index.html",
  },
  {
    id: "tobu-tobu-girl",
    title: "Tobu Tobu Girl Deluxe",
    short: "Tobu Tobu Girl",
    synopsis:
      "Her cat has floated away on a balloon, so up she goes. Bounce off whatever is in the air, dash to climb higher and try not to fall. Quick rounds, soft colours and a very catchy soundtrack.",
    cover: art("box-tobu"),
    color: "#c4566a",
    developer: "Tangram Games",
    genre: "Arcade platformer",
    platforms: "Game Boy, Game Boy Color",
    system: "gb",
    rom: "tobu-tobu-girl.gb",
    credit: {
      by: "Tangram Games, with music by potato-tan",
      href: "https://tangramgames.itch.io/tobu-tobu-girl-deluxe",
      licence: { name: "CC BY 4.0", href: "https://creativecommons.org/licenses/by/4.0/" },
    },
  },
  {
    id: "swordbird-song",
    title: "Swordbird Song: The Iron Owl Tower",
    short: "Swordbird Song",
    synopsis:
      "A magic storm knocks you out of the sky and onto an island where the Owl King puts everyone to work on his tower. Explore, find maps and keys, and fight your way up to face him. An adventure in the spirit of the Game Boy classics.",
    cover: art("box-swordbird"),
    color: "#16232f",
    developer: "Felipe Reinicke (freinicke)",
    released: "2022, version 3.1",
    genre: "Adventure",
    platforms: "Game Boy Color",
    system: "gb",
    rom: "swordbird-song.gb",
    credit: {
      by: "Felipe Reinicke, with music by Matias Panto and character design with Andrea Carpentiere",
      href: "https://freinicke.itch.io/swordbird",
    },
  },
  {
    id: "virtua-cop-2",
    title: "Virtua Cop 2",
    synopsis:
      "Sega's light gun shooter from the 90s arcades. The camera drives, you aim: a big chase through the city, a mayor to save and a shootout on the railway, with a choice of routes along the way. Shoot the crooks, spare the bystanders, and remember to reload.",
    cover: art("box-vcop2"),
    color: "#7a1a2c",
    developer: "Sega AM2",
    publisher: "Sega",
    released: "1995 in arcades, 1997 on PC",
    genre: "Light gun shooter",
    platforms: "Arcade, Saturn, PC, Dreamcast, PlayStation 2",
    href: "https://vcop2.lol/",
    note: "Opens vcop2.lol, a fan-made web version that is not mine. Game © SEGA. Mouse to aim, left click to shoot, right click to reload. On a phone, turn it sideways and tap.",
  },
  {
    id: "super-street-fighter-2",
    title: "Super Street Fighter II",
    short: "Street Fighter",
    synopsis:
      "The one everybody queued for. Sixteen fighters from around the world, with newcomers Cammy, Fei Long, Dee Jay and T. Hawk joining the original twelve. Best of three rounds, and bragging rights until the next one.",
    cover: art("box-ssf2"),
    color: "#8a1626",
    developer: "Capcom",
    publisher: "Capcom",
    released: "1993 in arcades, 1994 at home",
    genre: "Fighting",
    platforms: "Arcade, Mega Drive, Super Nintendo",
    href: "https://www.letsplaysega.com/play-super-street-fighter-ii-online/?play=true&emulator=java#content",
    note: "Opens letsplaysega.com, which is not my site and shows ads. Game © Capcom. Press START GAME on the page.",
  },
  {
    id: "metal-slug-7",
    title: "Metal Slug 7",
    synopsis:
      "The run and gun classic, on two screens. Pick one of six soldiers, from Marco and Fio to Ralf and Clark, blast through seven new missions and climb into a Slug whenever you find one.",
    cover: "/games/covers/metal-slug-7.webp",
    color: "#7a2414",
    developer: "SNK Playmore, with Noise Factory",
    publisher: "SNK Playmore in Japan, Ignition Entertainment in North America",
    released: "2008",
    genre: "Run and gun",
    platforms: "Nintendo DS",
    embed: "https://www.retrogames.cc/embed/38120-metal-slug-7-usa.html",
    note: "This runs retrogames.cc's player, which is not mine and has its own ads and trackers. Game and box art © SNK Playmore. Press PLAY NOW, then Start (Enter on a keyboard). On a phone, tap the picture to close the menu over the buttons.",
  },
  {
    id: "shizuka",
    title: "Shrine Maiden Shizuka",
    short: "Shizuka",
    synopsis:
      "A new game for a console from 1988. Shizuka flies to Unjima, a small island taken over by demons, to find out where the villagers went. Attack, glide and shelter under an umbrella. This is the second demo of a game still being made, with music by Rowan Pizzino.",
    cover: art("box-shizuka"),
    color: "#3a2170",
    developer: "Jean-André Santoni (kivutar)",
    released: "Demo 2, August 2021",
    genre: "Metroidvania",
    platforms: "Mega Drive",
    system: "segaMD",
    from: "https://kivutaro.itch.io/shrine-maiden-shizuka",
  },
  {
    id: "pocket-of-horror",
    title: "Pocket of Horror: Lighthouse",
    short: "Lighthouse",
    synopsis:
      "Something strange is happening in a Japanese town in the 1980s. Choose a character and a mystery, look around, fight what you meet, and find out what is behind it before the doom counter fills up. A Game Boy tribute to World of Horror. Creepy, so not for small children.",
    cover: art("box-poh"),
    color: "#1c1826",
    developer: "CURSED BOOTLEG INC",
    released: "June 2024",
    genre: "Horror, turn-based",
    platforms: "Game Boy Color",
    system: "gb",
    from: "https://hwilson.itch.io/poh",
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
export function startOf(game: Pick<ArcadeGame, "title" | "system" | "rom" | "href" | "embed">): Start {
  if (game.embed) return { on: "monitor", src: game.embed, own: false };
  if (game.system) {
    const ask = new URLSearchParams({ system: game.system, name: game.title, ...(game.rom ? { rom: game.rom } : {}) });
    return { on: "monitor", src: `/games/emulator.html?${ask}`, own: !game.rom };
  }
  if (!game.href) return null;
  return game.href.startsWith("/games/") ? { on: "monitor", src: game.href, own: false } : { on: "tab", src: game.href };
}
