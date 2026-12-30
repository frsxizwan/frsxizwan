# Faris Studio

Portfolio of **Faris Izwan**: a sunny room with a pinboard, where every note, photo and poster can be clicked. Swipe right
and there is a second room, with a couch, a retro PC and Faris as a kid playing a 90s game.

Live: <https://faris-studio-omega.vercel.app>

![The pinboard](docs/screenshots/01-board.webp)

![The play room](docs/screenshots/09-play-room.webp)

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
| The PC | The monitor close up, with a list of games to start |
| The kid | Waves and says something |
| Couch, posters, calendar, fan, mug, shelf | A speech bubble |

The kid leans, blinks and cheers along with the little game on the monitor: Sang Kancil, the mousedeer, crossing a river on
the backs of crocodiles. It plays itself and is drawn live on a 160 x 120 canvas.

Every dialog has its own address (`/#nexus`, `/#me`, `/#pc`), and so does the play room (`/#play`), so they can be shared, and the back button goes back.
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
| `npm run screenshots` | Regenerate `docs/screenshots` and the link-preview picture from a running site |

First-time Playwright setup on a new machine: `npx playwright install chromium`.

## Editing content

All text lives in `src/content`.

| File | What |
| --- | --- |
| `board.ts` | What is pinned where, and the text of every dialog |
| `arcade.ts` | The games on the retro PC |
| `playroom.ts` | What the kid and the things in the play room say |
| `projects.ts` | Every project on `/everything`, and the case studies |
| `profile.ts` | Jobs, study, certificates, skills |
| `site.ts` | Name, roles, links, resume path |
| `types.ts` | The shape each entry must follow |

**Add a game to the PC:** add one entry to `arcade` in `arcade.ts`.

```ts
{ id: "my-game", title: "My Game", blurb: "One short line.", href: "/games/my-game.html" },
```

- A game in one HTML file, or a web build in a folder: copy it to `public/games/` and point `href` at the file
  (`/games/my-game.html`, or `/games/my-game/index.html`). It runs inside the monitor, with Eject and Full size buttons.
- A game on another site: use its full `https://` address. It opens in a new tab.
- `picture` is optional (any 4:3 image in `public/`). Without one the PC shows a floppy disk.

`npm test` fails if the file is not there, and the browser tests start every game in the list.

**Move something on the board:** change its `wide` or `tall` position in `board.ts`. The wide board is 1440 x 810 units, the
phone board 390 x 844. `npm test` fails if an item hangs off the board, and the browser tests fail if a neighbour covers it.

**Add a project:** append an object to `projects` in `projects.ts`. That gives it a card on `/everything` and, with a
`caseStudy`, its own page and sitemap entry. To pin it on the board as well, add artwork (below), a `boardItems` entry and a
`showcases` entry in `board.ts`.

**Skill levels** are based on evidence, not percentages: *Demonstrated* needs a project named in `evidence`, *Practiced* is
self-reported from study or work, *Learning* is in progress.

## Artwork, photos and sound

Everything in `public/board`, `public/photos` and `public/audio` is generated by scripts in `art/`, so it can be changed and
rebuilt:

```bash
node art/render.mjs              # all artwork, or name pieces: node art/render.mjs nexus tahoo
python3 art/photos.py <folder>   # crops of Faris's photos (originals are not in the repository)
python3 art/sfx.py               # phone ring, pick-up, tap, paper, reveal, PC start-up and hop sounds
```

- `art/room.js`, `light.js`, `phone.js`, `bowl.mjs` paint the wall, board, desk, sunlight, phone and bowl.
- `art/playroom.js` models the play room and the kid in three.js, for wide and tall screens, and flattens them into paint. It
  also writes where everything is, including the corners of the monitor, to `src/content/play-art.json`.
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
  components/board/           board, play room, retro PC, dialogs, pixel portrait, fish, phone ring
  content/                    all text and configuration
  lib/                        sound, motion preference, dialog addresses, moving between rooms
art/   sources and scripts for the artwork     e2e/  tests/   scripts/  screenshots, speed check
```

## Accessibility

- Dialogs are native `<dialog>` elements: focus is kept inside, Escape closes, focus returns to the pinned item.
- Every item has a name for screen readers; speech bubbles are announced; everything works from the keyboard.
- Reduced motion follows the system setting and has a switch: no light sequence, no swaying, no ringing phone, and the kid and the
  game hold still.
- Without JavaScript the board is lit and links to `/everything` and the play room.
- Automated axe checks (WCAG 2.2 A/AA) run on the board, the play room, all dialogs, `/everything`, a case study and the 404 page. They do not
  replace a manual screen-reader pass; one has not been done.

## Deployment

The Vercel project is `faris-studio`, with this folder as its root. Set `NEXT_PUBLIC_SITE_URL` to change the address used in
canonical links, the sitemap and link previews (for example after buying a domain).

Any Node host works too: `npm run build`, then `npm start` (serves on `PORT`, default 3000).
