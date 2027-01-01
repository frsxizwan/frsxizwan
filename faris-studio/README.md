# Faris Studio

Portfolio of **Faris Izwan**: a sunny room with a pinboard, where every note, photo and poster can be clicked. Swipe right
and there is a second room, with a couch, a retro PC and Faris as a kid playing a 90s game. Swipe left and there is Faris's
own cupboard, covered in stickers.

Live: <https://faris-studio-omega.vercel.app>

![The pinboard](docs/screenshots/01-board.webp)

![The play room](docs/screenshots/09-play-room.webp)

![The game shelf](docs/screenshots/10-game-shelf.webp)

![The sticker cupboard](docs/screenshots/14-cupboard.webp)

![Night Shift, a game about reading logs](docs/screenshots/17-night-shift.webp)

| Who's this? | A project | On a phone |
| --- | --- | --- |
| ![Pixel portrait dialog](docs/screenshots/02-me.webp) | ![Project dialog](docs/screenshots/03-project.webp) | ![Board on a phone](docs/screenshots/07-board-phone.webp) |

The layout, load sequence and interactions are inspired by [Teka Teki Studios](https://www.tekatekistudios.com/).
All artwork, sounds and code here are original; none of their files are used.

Next.js (App Router), TypeScript, Tailwind CSS v4 and plain CSS. No animation library, no 3D at runtime.

## What happens on the board

1. A blank page with the copyright line.
2. The room in shade: board, desk, poster and the first papers.
3. The sun comes in, the remaining papers land, the phone and the fish bowl appear.

| Click | Result |
| --- | --- |
| Pixel portrait | Pixels turn into the real photo; hobbies and goals in simple words; a player card that flips |
| Games, posters, notes | A photo and a short text, with links to play, visit or read how it was built |
| "At work", golf, pool, photo strip | Photo galleries; the pool one is a short silent clip |
| Phone | Contact. It also rings once per visitor, ten seconds after their first tap |
| Fish bowl | Feeds the fish |
| Small notes | A speech bubble |
| "Everything" | `/everything`: every project, job, skill, certificate and link on one page |

## The play room

To the right of the board. Swipe, drag with the mouse, press the arrow keys, or follow the "Play room" sign or the GAMES note.

| Click | Result |
| --- | --- |
| The PC | A wooden shelf of game boxes on the monitor. Each one comes out to turn around in 3D, read about and play |
| The kid | Waves and says something |
| Couch, posters, calendar, fan, mug, shelf | A speech bubble |

The kid leans, blinks and cheers along with the little game on the monitor: Sang Kancil, the mousedeer, crossing a river on
the backs of crocodiles. It plays itself and is drawn live on a 160 x 120 canvas. The first box on the shelf is the same game
as a real NES cartridge, to play yourself.

## The sticker cupboard

To the left of the board. Swipe, drag, press the left arrow key, or follow the "Stickers" sign. A computer shows the whole
cupboard; a phone shows one door at a time.

| Click | Result |
| --- | --- |
| Any of the 94 stickers | It comes up large on the same wood. Leaf through them with the buttons, the arrow keys or a swipe |
| A handle | That door opens |
| The album inside the left door | Every sticker, sorted |
| The mirror, the other things inside | A speech bubble |

![A sticker up close](docs/screenshots/15-sticker.webp)

Every dialog has its own address (`/#nexus`, `/#me`, `/#pc`, `/#pc/tahoo`, `/#stickers/koi`), and so do the play room (`/#play`) and the cupboard (`/#cupboard`), so they can be shared, and the back button goes back.
Sound and motion each have a switch on the desk.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Requires Node.js 20.9 or newer.

| Command | Purpose |
| --- | --- |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint`, `npm run typecheck` | ESLint, TypeScript |
| `npm test` | Content checks (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) on the production build, desktop and phone sizes |
| `npm run pictures` | Make the smaller copies of the cupboard and the large stickers (also runs before a build) |
| `npm run screenshots` | Regenerate `docs/screenshots` and the link-preview picture from a running site |

First-time Playwright setup on a new machine: `npx playwright install chromium`.

## Editing content

All text lives in `src/content`.

| File | What |
| --- | --- |
| `board.ts` | What is pinned where, and the text of every dialog |
| `arcade.ts` | The games on the shelf in the retro PC |
| `playroom.ts` | What the kid and the things in the play room say |
| `stickers.ts` | The name and album page of every sticker, the note on the door, and what the things inside say |
| `projects.ts` | Every project on `/everything`, and the case studies |
| `profile.ts` | Jobs, study, certificates, skills |
| `site.ts` | Name, roles, links, resume path |
| `types.ts` | The shape each entry must follow |

**Add a game to the shelf:** add one entry to `arcade` in `arcade.ts`. Only `id`, `title` and `synopsis` are required; without
a `cover` the shelf makes a plain box with the title on it.

```ts
{
  id: "my-game",
  title: "My Game",
  synopsis: "Two or three sentences about it.",
  cover: "/games/pictures/my-game.webp",      // front of the box, upright 3:4, anywhere in public/
  color: "#2457d6",                           // sides of the box
  photos: [{ src: "/games/pictures/my-game-disc.webp", alt: "The disc and the manual" }],
  developer: "…", publisher: "…", released: "1994", genre: "Platformer", platforms: "Super Nintendo",
  system: "snes",
  note: "A line under the Play button",
  credit: { by: "The maker", href: "https://…" }, // under the box, for a shared game by someone else
},
```

A game by someone else is only copied into `public/games/roms/` when its maker or its licence allows that, and its entry names
them in `credit`, with a link to support them. Tobu Tobu Girl Deluxe (Tangram Games, CC BY 4.0, licence beside the file) and
Swordbird Song (Felipe Reinicke) are there on those terms; their boxes show the games' own title screens. Other games by
others are never copied into this repository. Most of their boxes are drawn for this site in `art/boxes.mjs`, marked FAN ART;
Metal Slug 7 shows its official box art (© SNK Playmore), in `public/games/covers/`.

What the Play button does:

| The entry has | Play |
| --- | --- |
| `embed: "https://…"` | Shows an outside player inside the monitor, sandboxed so it cannot move this page or open windows. Only for sites that offer to be embedded |
| `system` and `rom: "file.nes"` | Runs the file from `public/games/roms/` inside the monitor. Only for games that may be shared: homebrew, or made by you |
| `system` and no `rom` | Asks for the player's own copy and runs it inside the monitor. The file stays on their device |
| `system` and `from: "https://…"` | The same, with a link to the maker's page where the file can be downloaded. For homebrew whose maker has not said others may host it |
| `href: "/games/my-game.html"` | Runs that web page from `public/games/` inside the monitor |
| `href: "https://…"` | Opens in a new tab |
| none of these | No button, the box is only there to look at |

Systems: `nes`, `snes`, `gb`, `gba`, `segaMD`, `segaMS`, `segaGG`, `n64`, `psx`. They run on [EmulatorJS](https://emulatorjs.org)
(GPL-3.0). `scripts/emulator.mjs` downloads it before each build, checks it against fixed checksums, and leaves it in
`public/games/emulatorjs`, which is not in the repository.

`npm test` fails if a file is missing, and the browser tests open every box and start every game that runs on the monitor.

**The NES game** in the list, Kancil, is written for this site. Its source is in `games/kancil`; `games/kancil/build.sh` makes
the cartridge file again and needs `cc65`.

**Night Shift** is a small web game written for this site, in `public/games/night-shift`: read the log of a night and call out
the attacks before six in the morning. `rules.js` has the same rules and scores as SOC Sentinel, and `night.js` writes a new
night every time. `npm test` checks the rules against SOC Sentinel's own list of expected alerts, and 900 made-up nights for
attacks that are missing or that nobody planned.

**SOC Sentinel** runs at `/soc-sentinel`. The files in `public/soc-sentinel` are built in
[its own repository](https://github.com/frsxizwan/soc-sentinel). To bring over a new version, run this there:

```bash
VITE_HOME_URL=/ VITE_HOME_LABEL="Back to Faris Studio" \
VITE_PAGE_URL=https://faris-studio-omega.vercel.app/soc-sentinel \
VITE_SHARE_IMAGE=https://faris-studio-omega.vercel.app/projects/soc-sentinel-share.jpg \
npx vite build --base=/soc-sentinel/ --outDir <this folder>/public/soc-sentinel --emptyOutDir
```

**Move something on the board:** change its `wide` or `tall` position in `board.ts`. The wide board is 1440 x 810 units, the
phone board 390 x 844. `npm test` fails if an item hangs off the board, and the browser tests fail if a neighbour covers it.

**Add a project:** append an object to `projects` in `projects.ts`. That gives it a card on `/everything` and, with a
`caseStudy`, its own page and sitemap entry. To pin it on the board as well, add artwork (below), a `boardItems` entry and a
`showcases` entry in `board.ts`.

Something that is not software (category `inventions`, like Vienyx) needs no repository. Give its `caseStudy` its own headings
with `words`, mark drawings with small writing as `zoom` so they open at full size, and `wide` to give one a whole row.

**Skill levels** are based on evidence, not percentages: *Demonstrated* needs a project named in `evidence`, *Practiced* is
self-reported from study or work, *Learning* is in progress.

## Artwork, photos and sound

Everything in `public/board`, `public/photos` and `public/audio` is generated by scripts in `art/`, so it can be changed and
rebuilt, except the front of the cupboard. Its doors (`public/board/cupboard-*.webp`) and stickers (`public/stickers`) were
straightened, enlarged and cut out of Faris's photos by hand; where each sticker sits is in `src/content/stickers-art.json`.
The photos are not in the repository, and the mirror shows the play room instead of the real one.

The addresses of all these carry a stamp of what is in them, so a rebuilt picture shows at once instead of the copy a browser
saved: show them through `asset()` from `src/lib/asset.ts`, and in CSS use a relative `url()`.

The front of the cupboard and the heaviest stickers also have smaller copies in a `sizes` folder next to them, and a browser takes the one that
fits its screen. After changing one of those pictures, run `npm run pictures` and commit the copies with it.

To rebuild:

```bash
node art/render.mjs              # all artwork, or name pieces: node art/render.mjs nexus tahoo
python3 art/photos.py <folder>   # crops of Faris's photos (originals are not in the repository)
python3 art/drawings.py <folder> # clean prints of Faris's murals and the raptor, from phone photos
python3 art/stickers.py <heads>  # the sheet of die-cut stickers in "My art"
python3 art/sign.py <signature>  # last: signs each picture, with its date if known, using the tool it was drawn with
python3 art/sfx.py               # phone ring, pick-up, tap, paper, reveal, PC start-up, hop and cupboard door sounds
```

- `art/room.js`, `light.js`, `phone.js`, `bowl.mjs` paint the wall, board, desk, sunlight, phone and bowl.
- `art/playroom.js` models the play room and the kid in three.js, for wide and tall screens, and flattens them into paint. It
  also writes where everything is, including the corners of the monitor, to `src/content/play-art.json`.
- `art/cupboard.js` models what is behind the doors of the cupboard, and writes where it is to `src/content/cupboard-art.json`.
- `art/boxes.mjs` draws the shelf and the fronts of the game boxes.
- `art/papers.mjs` lays out every pinned paper. `render.mjs` also writes the sizes to `src/content/board-art.json`.
- The Python scripts need `numpy`, `scipy`, `opencv-python-headless`, `Pillow` and `ffmpeg`.
- Photos have their metadata removed. Four bystanders in the pool clip were replaced with empty wall.

Fonts (Bricolage Grotesque, Passion One, Covered By Your Grace, Pixelify Sans, VT323) are open licence and self-hosted; see
`src/fonts/LICENSES.txt`.

## Structure

```
src/
  app/
    page.tsx                  the board
    (pages)/everything        everything on one page
    (pages)/projects/[slug]   case studies
    board.css  globals.css    the room and dialogs; theme and shared styles
  components/board/           board, play room, retro PC, game shelf, sticker cupboard, dialogs, pixel portrait, fish, phone ring
  content/                    all text and configuration
  lib/                        sound, motion preference, dialog addresses, moving between rooms
games/ source of the NES game            public/games/night-shift  the log game
art/   sources and scripts for the artwork     e2e/  tests/   scripts/  screenshots, speed check
```

## Accessibility

- Dialogs are native `<dialog>` elements: focus is kept inside, Escape closes, focus returns to the pinned item.
- Every item has a name for screen readers; speech bubbles are announced; everything works from the keyboard.
- Reduced motion follows the system setting and has a switch: no light sequence, no swaying, no ringing phone, and the kid and the
  game hold still.
- Without JavaScript the board is lit and links to `/everything` and the play room; the cupboard needs a script and is left out.
- Automated axe checks (WCAG 2.2 A/AA) run on the board, the play room, the cupboard, all dialogs, `/everything`, the case studies, SOC Sentinel, the
  start of Night Shift and the 404 page. They do not replace a manual screen-reader pass; one has not been done.

## Deployment

The Vercel project is `faris-studio`, with this folder as its root. Set `NEXT_PUBLIC_SITE_URL` to change the address used in
canonical links, the sitemap and link previews (for example after buying a domain).

**Counting visits:** on Vercel the pages use [Web Analytics](https://vercel.com/docs/analytics), which needs no cookies. To see
which post brings people in, share the address with a name behind it, such as `/?from=linkedin` or `/?from=threads-2`. It is
counted as the page `/from/linkedin`; every other part behind the `?` is left out. On other hosts nothing is counted.

Any Node host works too: `npm run build`, then `npm start` (serves on `PORT`, default 3000).
