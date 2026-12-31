import art from "./board-art.json";
import { site } from "./site";

/**
 * THE PINBOARD
 * ------------
 * What is pinned where, and what happens on click. Edit text and positions here, not in the components.
 * Positions are [x, y, width] in board units: the wide board is 1440 x 810 units, the tall (phone) board 390 x 844.
 * `tall: null` leaves an item off the phone board; everything is always reachable from /everything.
 */

export type ArtName = keyof typeof art;
export const artSize = (name: ArtName) => art[name] as [number, number];

type Place = [x: number, y: number, w: number];

export type BoardAction =
  | { type: "dialog"; id: DialogId }
  | { type: "link"; href: string; external?: boolean }
  /** Goes to the play room, to the right of the board. */
  | { type: "room" }
  | { type: "quip"; text: string }
  | { type: "none" };

export interface BoardItem {
  art: ArtName;
  /** What a screen reader says. */
  label: string;
  wide: Place | null;
  tall: Place | null;
  z?: number;
  rotate?: number;
  /** Appears only when the lights come on. */
  late?: boolean;
  /** Not pinned to the board: painted on the wall beside it, or standing on the desk. */
  off?: "wall" | "desk";
  action: BoardAction;
}

export const dialogIds = [
  "me", "about", "work", "life", "links", "contact",
  "nexus", "tahoo", "case-files", "medin", "soc-sentinel", "shadow-zero", "villainous-agenda", "vienyx",
  "art", "start", "pc", "stickers",
] as const;
export type DialogId = (typeof dialogIds)[number];
const open = (id: DialogId): BoardAction => ({ type: "dialog", id });
const quip = (text: string): BoardAction => ({ type: "quip", text });

export const boardItems: BoardItem[] = [
  { art: "poster", label: "Faris Izwan poster", wide: [452, 187, 535], tall: [55, 236, 284], z: 1, action: quip("Hi! Everything here is clickable.") },
  { art: "me", label: "Who's this? Player 1", wide: [377, 438, 142], tall: [44, 430, 110], z: 6, action: open("me") },
  { art: "about", label: "About: what I do", wide: [390, 148, 137], tall: [44, 68, 94], z: 3, action: open("about") },
  { art: "hire", label: `${site.openTo}. Write to me`, wide: [517, 505, 358], tall: [51, 399, 288], z: 5, action: open("contact") },
  { art: "everything", label: "Everything: all projects, work and skills on one page", wide: [566, 122, 114], tall: [142, 70, 98], z: 3, late: true, action: { type: "link", href: "/everything" } },

  { art: "games", label: "Games: go to the play room", wide: [988, 300, 139], tall: [172, 497, 92], z: 3, action: { type: "room" } },
  { art: "arrow", label: "", wide: [1040, 264, 42], tall: [258, 508, 22], rotate: -38, z: 3, late: true, action: { type: "none" } },
  { art: "arrow", label: "", wide: [1056, 366, 42], tall: [234, 548, 24], rotate: 40, z: 3, late: true, action: { type: "none" } },
  { art: "nexus", label: "Game: Nexus Body Chronicles", wide: [1074, 140, 142], tall: [260, 432, 92], z: 4, late: true, action: open("nexus") },
  { art: "tahoo", label: "Game: Tahoo", wide: [1086, 374, 125], tall: [262, 538, 84], z: 4, late: true, action: open("tahoo") },
  { art: "casefiles", label: "Game: The Case Files", wide: [750, 104, 125], tall: [116, 135, 84], z: 5, action: open("case-files") },

  { art: "medin", label: "Website: MÉDIN Fragrance, my shop idea", wide: [241, 194, 109], tall: [44, 134, 76], z: 2, action: open("medin") },
  { art: "work", label: "Photos: at work", wide: [413, 252, 117], tall: [196, 134, 76], z: 4, late: true, action: open("work") },
  { art: "golf", label: "Photos: off the clock", wide: [256, 84, 116], tall: null, z: 5, late: true, action: open("life") },
  { art: "pool", label: "Video: off the clock, playing pool", wide: [546, 540, 132], tall: [166, 432, 90], z: 5, late: true, action: open("life") },
  { art: "strip", label: "Photo strip: off the clock", wide: [252, 520, 152], tall: null, z: 4, late: true, action: open("life") },
  { art: "small", label: "Small me: how I started", wide: [706, 541, 98], tall: [163, 538, 72], z: 5, late: true, action: open("start") },

  { art: "mural", label: "Mural of KOMTAR, Penang: my art", wide: [12, 118, 163], tall: null, z: 1, off: "wall", action: open("art") },
  { art: "raptor", label: "Cardboard raptor: my art", wide: [352, 622, 152], tall: [136, 688, 104], z: 7, late: true, off: "desk", action: open("art") },

  { art: "resume", label: "Resume (PDF)", wide: [292, 318, 119], tall: null, z: 2, action: { type: "link", href: site.resumePdf ?? "/everything", external: true } },
  { art: "resume-tall", label: "Resume (PDF)", wide: null, tall: [242, 64, 104], z: 3, action: { type: "link", href: site.resumePdf ?? "/everything", external: true } },
  { art: "soc", label: "Security tool: SOC Sentinel", wide: [240, 380, 115], tall: [269, 133, 78], z: 3, action: open("soc-sentinel") },
  { art: "shadowzero", label: "Prototype: Shadow Zero", wide: [880, 104, 108], tall: null, z: 4, action: open("shadow-zero") },
  { art: "villain", label: "App: Villainous Agenda", wide: [934, 392, 108], tall: null, z: 3, late: true, action: open("villainous-agenda") },
  { art: "vienyx", label: "Invention: Vienyx, a rat trap", wide: [1040, 510, 112], tall: [175, 599, 70], z: 5, late: true, action: open("vienyx") },

  { art: "kopi", label: "Note: need kopi", wide: [992, 142, 78], tall: null, z: 3, late: true, action: quip("Kurang manis, please.") },
  { art: "smiley", label: "Note: a smiley", wide: [926, 212, 76], tall: null, z: 4, action: quip("You're doing great.") },
  { art: "cat", label: "Note: a cat", wide: [1032, 456, 62], tall: null, z: 4, late: true, action: quip("Not my cat.") },
  { art: "feed", label: "Note: feed the fish", wide: [1148, 532, 68], tall: null, z: 3, late: true, action: quip("Tap the bowl.") },
  { art: "findme", label: "Find me on: GitHub, LinkedIn, email", wide: [878, 508, 160], tall: [46, 562, 122], z: 4, action: open("links") },
];

/** Text runs: a plain string, or [text, colour] for a highlighted one. */
export type Run = string | [text: string, tone: "red" | "teal" | "gold" | "purple"];

export interface ShowcaseLink {
  label: string;
  href: string;
  primary?: boolean;
}

export interface Showcase {
  id: DialogId;
  title: string;
  /** The coloured line above the title. */
  kind: string;
  image: { src: string; alt: string; width: number; height: number };
  caption: string;
  body: Run[][];
  links: ShowcaseLink[];
}

const gh = site.links.github;

export const showcases: Showcase[] = [
  {
    id: "nexus",
    title: "Nexus Body Chronicles",
    kind: "My biggest game",
    image: { src: "/board/show-nexus.webp", alt: "Heroes ride a mechanical owl over a bright world inside the human body", width: 1280, height: 720 },
    caption: "Nexus Body Chronicles",
    body: [
      ["An ", ["anime fighting adventure", "red"], " set inside the human body. Guardians of the heart, lungs and cells fight germs, and players pick up healthy habits on the way."],
      ["Made for ages 9 to 14, in English and Malay. ", ["I design, code and test it on my own.", "teal"]],
    ],
    links: [
      { label: "Play now", href: "https://nexus-body-chronicles.vercel.app", primary: true },
      { label: "How I built it", href: "/projects/nexus-body-chronicles" },
    ],
  },
  {
    id: "tahoo",
    title: "Tahoo",
    kind: "Classroom game",
    image: { src: "/board/show-tahoo.webp", alt: "The Tahoo front page: the line Tahoo ke tak Tahoo, Olli the blue owl and a yellow quiz pad with four answer buttons", width: 1280, height: 800 },
    caption: "Tahoo Education App",
    body: [
      ["A ", ["live quiz game", "red"], " for Malaysian classrooms. The teacher opens a room, students join with a six-digit code, and Olli the owl keeps them company."],
      [["2,428 questions", "gold"], " in 90 sets, for a class of up to 40 or just one student practising alone."],
    ],
    links: [
      { label: "Play now", href: "https://tahoo.vercel.app", primary: true },
      { label: "How I built it", href: "/projects/tahoo" },
    ],
  },
  {
    id: "case-files",
    title: "The Case Files",
    kind: "Detective game",
    image: { src: "/board/show-case.webp", alt: "An abandoned school dormitory with rows of rusted beds and a chalk outline on the floor", width: 900, height: 506 },
    caption: "Case 001: The Thirteenth Bed",
    body: [
      ["Take a torch, search a ", ["3D evidence wall", "red"], ", and work out what happened in an old school dorm."],
      ["Case 001 is open. Nine more are locked in the drawer. ", ["English and Malay.", "teal"]],
    ],
    links: [{ label: "Open the case", href: "https://claude.ai/artifact/1kNrM9Pc2oy6RTqkcRXY6H", primary: true }],
  },
  {
    id: "medin",
    title: "MÉDIN Fragrance",
    kind: "My own shop idea",
    image: { src: "/board/show-medin.webp", alt: "MÉDIN Harimau perfume bottle and tube in front of a tiger illustration", width: 700, height: 700 },
    caption: "Malaysian perfume since 2015",
    body: [
      ["My own idea for the online shop of a ", ["Malaysian perfume brand", "red"], ". Spin the bottles, find a scent and see its art, in English or Malay. ", ["It's not the official shop (yet).", "gold"]],
      ["I know the brand well: I was ", ["Executive Manager", "teal"], " there from 2023 to 2024, leading a team of 10."],
    ],
    links: [
      { label: "Look around", href: "https://medin-fragrance.vercel.app", primary: true },
      { label: "How I built it", href: "/projects/medin-fragrance" },
    ],
  },
  {
    id: "soc-sentinel",
    title: "SOC Sentinel",
    kind: "Security tool",
    image: { src: "/projects/soc-sentinel-dashboard.webp", alt: "SOC Sentinel dashboard with a risk score of 100 and 7 alerts", width: 1600, height: 1000 },
    caption: "2026, prototype",
    body: [
      ["Reads login logs and points at the ones that look like a ", ["break-in", "red"], "."],
      [["Six detection rules", "teal"], ", a risk score from 0 to 100, and a written incident report."],
      ["You can run it right here on one made-up day. Change a rule, or add your own attack and see if it gets caught."],
    ],
    links: [
      { label: "Try it", href: "/soc-sentinel", primary: true },
      { label: "Play it as a game", href: "/#pc/night-shift" },
      { label: "How I built it", href: "/projects/soc-sentinel" },
      { label: "Code", href: `${gh}/soc-sentinel` },
    ],
  },
  {
    id: "vienyx",
    title: "Vienyx",
    kind: "My invention, A+ in SPM",
    image: { src: "/projects/vienyx-show.webp", alt: "Coloured pencil drawing of the Vienyx rat trap, a long wooden box with a mesh roof and a ramp, next to its red bird logo", width: 2000, height: 1477 },
    caption: "Adiós, ratón. Goodbye, rat.",
    body: [
      ["A ", ["rat trap", "red"], " I made for Reka Cipta, the invention subject in SPM. I got an ", ["A+", "gold"], " for it and I'm still proud of that."],
      ["The rat climbs up for the peanut butter and steps on a rod. ", ["The rod spins, and down it goes.", "teal"], " I drew it by hand, designed it in AutoCAD, then built the real one."],
    ],
    links: [{ label: "See the whole folio", href: "/projects/vienyx", primary: true }],
  },
  {
    id: "shadow-zero",
    title: "Shadow Zero",
    kind: "Combat prototype",
    image: { src: "/projects/shadow-zero-boss.webp", alt: "Two ninjas face each other in a boss battle with health bars", width: 887, height: 612 },
    caption: "2026, prototype",
    body: [
      ["A small ", ["ninja fighter", "red"], " I built to learn how a good hit should feel: timing, knockback and blocks."],
      ["It has a dojo and a ", ["boss battle", "purple"], ". There is no online version yet, so for now you run it from the code."],
    ],
    links: [
      { label: "How I built it", href: "/projects/shadow-zero", primary: true },
      { label: "Code", href: `${gh}/ninja-shadow-fight-game` },
    ],
  },
  {
    id: "villainous-agenda",
    title: "Villainous Agenda",
    kind: "Evil to-do list",
    image: { src: "/projects/supervillain-agenda.webp", alt: "Villainous Agenda app with a chore box, three evil levels and a monologue panel", width: 2000, height: 890 },
    caption: "2026, prototype",
    body: [
      ["Type a boring chore and get back a ", ["supervillain master plan", "purple"], "."],
      ["A fun way to learn how to put a ", ["text generator", "teal"], " safely behind a real app."],
    ],
    links: [
      { label: "How I built it", href: "/projects/villainous-agenda", primary: true },
      { label: "Code", href: `${gh}/Supervillain-To-Do-List-App` },
    ],
  },
];

export const me = {
  greeting: "Hi, I'm Faris.",
  lines: [
    { title: "I love", text: "Making games. I design them, code them and test them myself." },
    { title: "For fun", text: "Muay Thai, pool, golf and rugby." },
    { title: "I want", text: "To grow in cybersecurity, and keep making things people enjoy using." },
  ],
};

export const aboutCard = {
  title: "What I do",
  body: [
    ["When I was five, we had a big, heavy computer. My mom would sit down with me and I'd watch her play Zuma, the frog that shoots coloured marbles. My dad played Ricochet. I loved just being there, and I kept wondering ", ["who made this", "red"], "."],
    ["Now I make my own games, and I draw. So when I see someone's art, even if it's not perfect, I know ", ["the hours in it", "teal"], ". I think about what they were feeling. Then I want to draw too."],
    ["Same with people. ", ["Everyone has bad days.", "gold"], " My family raised me to be good to people first."],
    ["So now you know me a bit. I hope you leave with a small smile, and maybe remember your own big, heavy computer."],
  ] as Run[][],
};

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  video?: string;
  /** Pixels, for a picture that is not the usual 800 x 1000. */
  size?: [width: number, height: number];
}

export const workPhotos: Photo[] = [
  { src: "/photos/sihat-ai.webp", alt: "Faris standing with arms folded inside a Sihat AI Smart Wellness Hub kiosk", caption: "The Sihat AI kiosk. I worked on this one at COEXRT.AI." },
  { src: "/photos/kesuma.webp", alt: "Faris smiling with a thumbs up at the Ministry of Human Resources booth", caption: "Showing Sihat AI at the Ministry of Human Resources (KESUMA) booth." },
  { src: "/board/intel.webp", alt: "Faris in front of the Intel sign in Bayan Lepas", caption: "Intel, through Sophic Automation. I supported Intel engineers across Asia and clients around the world." },
];

/** Murals and sketches. The clean prints are made by art/drawings.py. */
export const artPhotos: Photo[] = [
  { src: "/photos/mural-komtar.webp", size: [1200, 1500], alt: "Black line drawing of the KOMTAR tower rising behind old Penang shophouses, with PENANG lettered up the side", caption: "KOMTAR, Penang. A mural from my high school years at MRSM." },
  { src: "/photos/mural-paris.webp", size: [960, 1500], alt: "Black line drawing of the Eiffel Tower standing on a ribbon that says France", caption: "The Eiffel Tower. Another mural from MRSM." },
  { src: "/photos/sketch-itachi.webp", size: [1200, 1500], alt: "Pen drawing of Itachi in a high-collared cloak with red clouds, a crow landing beside his head", caption: "Itachi from Naruto. Fan art, black and red pen." },
  { src: "/photos/sketch-nezuko.webp", size: [1200, 1500], alt: "Small, round drawing of Nezuko with a bamboo mouthpiece, frowning with both fists in the air", caption: "A tiny angry Nezuko from Demon Slayer. Fan art." },
  { src: "/photos/stickers.webp", size: [1200, 1800], alt: "Sheet of 15 stickers with small, round heads of Demon Slayer characters, all of them teary-eyed", caption: "The Demon Slayer crew, having a bad day. Fan art stickers." },
  { src: "/photos/beat-blake.webp", size: [1600, 900], alt: "Character sheet in pencil style: a grinning hero with spiky hair, a heart on his armour and a cape, seen from the front, turned, from the side and full length", caption: "Beat Blake, the heart hero of my game Nexus Body Chronicles. I started on the idea in 2021." },
  { src: "/photos/raptor.webp", size: [1500, 963], alt: "Green striped velociraptor with its mouth open, drawn in marker on a cardboard box next to the words Raptor Lake", caption: "A raptor on a cardboard box. Two minutes, just for fun." },
  { src: "/photos/profile.webp", alt: "Cartoon portrait of Faris smiling, in a dark jacket and a chain, in front of a red circle", caption: "My profile picture." },
];

export const startStory = {
  title: "How I started",
  photo: { src: "/photos/small-me.webp", size: [1280, 960], alt: "Faris as a small child in a striped blue shirt, climbing a big inflatable slide and looking back", caption: "small me" } satisfies Photo as Photo,
  lines: [
    { title: "Five years old", text: "I started playing games with my mom." },
    { title: "Ever since", text: "I love computers, and I kept wondering how people create so many games." },
    { title: "High school", text: "At MRSM I painted murals and won Best Computer Science Student." },
    { title: "Now", text: "I make my own." },
  ],
};

export const lifePhotos: Photo[] = [
  { src: "/photos/sea.webp", alt: "Faris sitting on a camping chair on a rocky beach at night, with ships and city lights on the horizon", caption: "Night by the sea." },
  { src: "/photos/muay-thai.webp", alt: "A Muay Thai fighter in blue gear in the ring corner while the coach adjusts the headguard", caption: "Fight day. My cornerman is my coach." },
  { src: "/photos/pool.webp", video: "/photos/pool.mp4", alt: "Faris leaning over a pool table, lining up a shot", caption: "Lining up the shot." },
  { src: "/photos/golf.webp", alt: "Faris finishing a golf swing at a driving range beside a lake", caption: "Driving range." },
  { src: "/photos/robot.webp", alt: "Faris smiling next to a tall yellow robot statue in a park", caption: "Me and a very tall friend." },
  { src: "/photos/sunset.webp", alt: "Faris giving a thumbs up by a lake at sunset", caption: "Good light, good day." },
];

export const elsewhere = [
  { label: "GitHub", detail: "github.com/frsxizwan", href: site.links.github },
  { label: "LinkedIn", detail: "in/faris-izwan", href: site.links.linkedin },
  { label: "Email", detail: site.links.email, href: `mailto:${site.links.email}` },
  { label: "Resume", detail: "PDF", href: site.resumePdf ?? "/everything" },
];
