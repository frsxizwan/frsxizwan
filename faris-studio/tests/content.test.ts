import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";
import { skillGroups, skillLevels } from "@/content/profile";
import { arcade, startOf } from "@/content/arcade";
import { aboutCard, artPhotos, artSize, boardItems, dialogIds, lifePhotos, me, showcases, startStory, workPhotos } from "@/content/board";
import { kidFrames, playArt, playSpots } from "@/content/playroom";
import { caseStudyProjects, categories, projects } from "@/content/projects";
import pictureSizes from "@/content/picture-sizes.json";
import { site } from "@/content/site";
import { doors, insideSpots, panel, stickerFile, stickerGroups, stickers } from "@/content/stickers";
import stickerArt from "@/content/stickers-art.json";
import { quadMatrix, type Point } from "@/lib/quad";
import { hashOf, viewOf } from "@/lib/use-rooms";
import sharp from "sharp";

/**
 * Guards the content configuration: a malformed project entry should fail here,
 * not at runtime in front of a visitor.
 */
describe("project configuration", () => {
  it("has unique, URL-safe slugs", () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("assigns every project to a defined category", () => {
    const ids = categories.map((c) => c.id);
    for (const p of projects) expect(ids).toContain(p.category);
  });

  it("populates every category", () => {
    for (const c of categories) expect(projects.some((p) => p.category === c.id)).toBe(true);
  });

  it("gives every case study an architecture, screenshots, a storyboard and limitations", () => {
    expect(caseStudyProjects.length).toBeGreaterThan(0);
    for (const p of caseStudyProjects) {
      const study = p.caseStudy!;
      expect(study.architecture.length, p.slug).toBeGreaterThan(1);
      expect(study.screenshots.length, p.slug).toBeGreaterThan(0);
      expect(study.storyboard.length, p.slug).toBeGreaterThan(2);
      expect(study.limitations.length, p.slug).toBeGreaterThan(0);
      if (p.privateSource || p.category === "inventions") expect(p.repo, p.slug).toBeUndefined(); // an invention is made of wood, not code
      else expect(p.repo, p.slug).toMatch(/^https:\/\/github\.com\//);
    }
  });

  it("references image files that exist, with alt text", () => {
    const shots = projects.flatMap((p) => [...(p.cover ? [p.cover] : []), ...(p.caseStudy?.screenshots ?? [])]);
    for (const shot of shots) {
      expect(existsSync(join(process.cwd(), "public", shot.src)), shot.src).toBe(true);
      expect(shot.alt.length, shot.src).toBeGreaterThan(10);
    }
  });

  it("lists every game of my own that is on the shelf", () => {
    for (const g of arcade.filter((x) => x.developer?.startsWith("Faris"))) {
      expect(projects.some((p) => p.category === "games" && p.title === g.title), g.title).toBe(true);
    }
  });

  it("only names projects that exist as the place where a skill was used", () => {
    const used = skillGroups.flatMap((g) => g.skills).flatMap((s) => s.evidence?.split(", ") ?? []);
    for (const name of used) expect(projects.some((p) => p.title.startsWith(name)), name).toBe(true);
  });

  it("gives every live link a button text, and https or a page that is here", () => {
    for (const p of projects.filter((x) => x.demo)) {
      if (p.demo!.startsWith("/#pc/")) expect(arcade.map((g) => `/#pc/${g.id}`), p.slug).toContain(p.demo);
      else if (p.demo!.startsWith("/")) expect(existsSync(join(process.cwd(), "public", p.demo!, "index.html")), p.slug).toBe(true);
      else expect(p.demo, p.slug).toMatch(/^https:\/\//);
      expect(p.demoLabel, p.slug).toBeTruthy();
    }
  });
});

describe("pinboard", () => {
  const publicFile = (src: string) => existsSync(join(process.cwd(), "public", src));

  it("has artwork for every pinned item", () => {
    for (const item of boardItems) {
      expect(publicFile(`/board/${item.art}.webp`), item.art).toBe(true);
      expect(artSize(item.art).every((n) => n > 0), item.art).toBe(true);
    }
  });

  it("keeps every item on the board, the wall or the desk, in both layouts", () => {
    const areas = {
      board: { wide: { x0: 200, x1: 1245, y0: 80, y1: 690 }, tall: { x0: 28, x1: 364, y0: 50, y1: 664 } },
      wall: { wide: { x0: 10, x1: 187, y0: 40, y1: 560 }, tall: null },
      desk: { wide: { x0: 300, x1: 580, y0: 600, y1: 800 }, tall: { x0: 128, x1: 262, y0: 664, y1: 800 } }, // between the phone and the bowl
    };
    const deskEdge = { wide: 708, tall: 744 };
    for (const item of boardItems) {
      const [iw, ih] = artSize(item.art);
      for (const name of ["wide", "tall"] as const) {
        const place = item[name], box = areas[item.off ?? "board"][name];
        if (!place) continue;
        expect(box, `${item.art} has no place here on the ${name} layout`).not.toBeNull();
        if (!box) continue;
        const [x, y, w] = place, h = (w * ih) / iw;
        if (item.off === "desk") expect(y + h, `${item.art} ${name}: feet on the desk`).toBeGreaterThan(deskEdge[name] + 10);
        expect(x >= box.x0 && x + w <= box.x1 && y >= box.y0 && y + h <= box.y1, `${item.art} ${name}: ${x},${y} ${w}x${Math.round(h)}`).toBe(true);
      }
    }
  });

  it("names every clickable item for screen readers", () => {
    for (const item of boardItems) if (item.action.type !== "none") expect(item.label.length, item.art).toBeGreaterThan(3);
  });

  it("can reach every dialog from the board or from inside another dialog", () => {
    const pinned = new Set(boardItems.flatMap((i) => (i.action.type === "dialog" ? [i.action.id] : [])));
    for (const id of dialogIds) if (!["contact", "pc", "stickers"].includes(id)) expect(pinned.has(id), id).toBe(true); // the phone, the PC and the cupboard are not pinned
  });

  it("shows real images and valid links in every dialog", () => {
    for (const s of showcases) {
      expect(publicFile(s.image.src), s.image.src).toBe(true);
      expect(s.links.filter((l) => l.primary), s.id).toHaveLength(1);
      for (const l of s.links) {
        if (l.href.startsWith("/projects/")) expect(caseStudyProjects.some((p) => l.href.endsWith(p.slug)), l.href).toBe(true);
        else if (l.href.startsWith("/#pc/")) expect(arcade.some((g) => l.href === `/#pc/${g.id}`), l.href).toBe(true);
        else if (l.href.startsWith("/")) expect(publicFile(`${l.href}/index.html`), l.href).toBe(true);
        else expect(l.href).toMatch(/^https:\/\//);
      }
    }
    for (const p of [...workPhotos, ...lifePhotos, ...artPhotos, startStory.photo]) {
      expect(publicFile(p.src), p.src).toBe(true);
      if (p.video) expect(publicFile(p.video), p.video).toBe(true);
      expect(p.alt.length, p.src).toBeGreaterThan(10);
    }
  });
});

describe("play room", () => {
  const publicFile = (src: string) => existsSync(join(process.cwd(), "public", src));

  it("has its pictures in both layouts, and a frame for every pose", () => {
    for (const layout of ["wide", "tall"]) for (const part of ["play", "kid", "pc"]) expect(publicFile(`/board/${part}-${layout}.webp`), `${part}-${layout}`).toBe(true);
    expect([...kidFrames].sort()).toEqual(["blink", "jump", "left", "play", "right", "wave"]);
  });

  it("keeps every spot on screen, with something to say", () => {
    for (const s of playSpots) {
      expect(s.wide ?? s.tall, s.id).toBeTruthy();
      expect(s.label.length, s.id).toBeGreaterThan(2);
      expect(s.text.length, s.id).toBeGreaterThan(5);
    }
    for (const [layout, w, h] of [["wide", 1440, 810], ["tall", 390, 844]] as const) {
      const boxes = [...playSpots.flatMap((s) => (s[layout] ? [s[layout]] : [])), playArt[layout].kid, playArt[layout].pc];
      for (const [x, y, bw, bh] of boxes as number[][]) expect(x! + bw! > 24 && x! < w - 24 && y! >= 0 && y! + bh! <= h, `${layout} ${x},${y} ${bw}x${bh}`).toBe(true);
    }
  });

  it("lays the live picture exactly on the four corners of the drawn screen", () => {
    for (const layout of ["wide", "tall"] as const) {
      const corners = playArt[layout].screen as unknown as [Point, Point, Point, Point];
      const m = quadMatrix(160, 120, corners);
      ([[0, 0], [160, 0], [160, 120], [0, 120]] as const).forEach(([x, y], i) => {
        const k = m[3]! * x + m[7]! * y + 1;
        expect((m[0]! * x + m[4]! * y + m[12]!) / k).toBeCloseTo(corners[i]![0], 6);
        expect((m[1]! * x + m[5]! * y + m[13]!) / k).toBeCloseTo(corners[i]![1], 6);
      });
    }
  });

  it("has a complete box for every game on the shelf", () => {
    expect(arcade.length).toBeGreaterThan(0);
    expect(new Set(arcade.map((g) => g.id)).size).toBe(arcade.length);
    for (const g of arcade) {
      expect(g.id, "used in the address").toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(g.synopsis.length, g.id).toBeGreaterThan(20);
      // people who speak to their phone say the words they see
      if (g.short) expect(g.title).toContain(g.short);
      if (g.cover) expect(publicFile(g.cover), g.cover).toBe(true);
      for (const p of g.photos ?? []) {
        expect(publicFile(p.src), p.src).toBe(true);
        expect(p.alt.length, p.src).toBeGreaterThan(10);
      }
    }
  });

  it("can start every game that has a Play button", () => {
    for (const g of arcade) {
      if (g.rom) {
        expect(g.system, `${g.id}: a rom needs a system`).toBeTruthy();
        expect(publicFile(`/games/roms/${g.rom}`), `${g.id}: put ${g.rom} in public/games/roms/`).toBe(true);
      }
      if (g.rom && g.developer !== "Faris Studio") expect(g.credit, `${g.id}: a game by someone else that is shared here names them`).toBeTruthy();
      if (g.credit) expect(g.credit.href, g.id).toMatch(/^https:\/\//);
      if (g.from) {
        expect(g.from, g.id).toMatch(/^https:\/\//);
        expect(g.system && !g.rom, `${g.id}: from is for games people fetch themselves`).toBe(true);
      }
      if (g.embed) expect(g.embed, g.id).toMatch(/^https:\/\//);
      const start = startOf(g);
      if (start?.on === "monitor" && !g.embed) expect(publicFile(start.src.split(/[?#]/)[0]!), `${start.src}: point at the file itself, inside public/games/`).toBe(true);
      else if (start) expect(start.src, g.id).toMatch(/^https:\/\//);
    }
  });

  it("knows the five ways to start a game", () => {
    expect(startOf({ title: "Theirs", embed: "https://example.com/player" })).toEqual({ on: "monitor", src: "https://example.com/player", own: false });
    expect(startOf({ title: "A & B", system: "nes", rom: "a.nes" })).toEqual({ on: "monitor", src: "/games/emulator.html?system=nes&name=A+%26+B&rom=a.nes", own: false });
    expect(startOf({ title: "Mine", system: "snes" })).toEqual({ on: "monitor", src: "/games/emulator.html?system=snes&name=Mine", own: true });
    expect(startOf({ title: "Web", href: "/games/web.html" })).toEqual({ on: "monitor", src: "/games/web.html", own: false });
    expect(startOf({ title: "Far", href: "https://example.com" })).toEqual({ on: "tab", src: "https://example.com" });
    expect(startOf({ title: "Look" })).toBeNull();
  });
});

describe("sticker cupboard", () => {
  it("names every sticker once and puts it on one page of the album", () => {
    expect(stickers.map((s) => s.id).sort()).toEqual(Object.keys(stickerArt).sort());
    expect(new Set(stickers.map((s) => s.name)).size).toBe(stickers.length);
    for (const g of stickerGroups) expect(g.stickers.length, g.title).toBeGreaterThan(3);
    for (const s of stickers) expect(s.id, "used in the address").toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("has a large and a small picture of each, the large one in the size that is written down", async () => {
    for (const s of stickers) {
      const [large, small] = await Promise.all([sharp(join(process.cwd(), "public", stickerFile(s.id))).metadata(), sharp(join(process.cwd(), "public", stickerFile(s.id, true))).metadata()]);
      expect([large.width, large.height], s.id).toEqual(s.size);
      expect(Math.max(small.width, small.height), s.id).toBeLessThanOrEqual(260);
    }
  });

  it("has up-to-date smaller copies of its heavy pictures (if not: npm run pictures)", async () => {
    for (const n of ["panel", "left", "middle", "right"]) expect(Object.keys(pictureSizes)).toContain(`/board/cupboard-${n}.webp`);
    const said = await promisify(execFile)("node", ["scripts/pictures.mjs", "--check"]).then(() => "up to date", (e: { stderr: string }) => e.stderr);
    expect(said).toBe("up to date");
    for (const [path, made] of Object.entries(pictureSizes)) {
      for (const w of "blur" in made ? [made.blur, ...made.widths] : made.widths) {
        const copy = await sharp(join(process.cwd(), "public", `${path.replace(/\/([^/]+)\.webp$/, "/sizes/$1")}-${w}.avif`)).metadata();
        expect([copy.width, copy.compression], path).toEqual([w, "av1"]);
      }
    }
  });

  it("keeps every sticker and everything inside on its own door", () => {
    const size = { panel: panel.slice(2), ...Object.fromEntries(doors.map((d) => [d.side, d.box.slice(2)])) } as Record<string, number[]>;
    for (const s of [...stickers, ...insideSpots.map((i) => ({ ...i, on: i.side }))]) {
      const [x, y, w, h] = s.box, [dw, dh] = size[s.on]!;
      expect(x >= -20 && y >= -20 && x + w <= dw! + 36 && y + h <= dh! + 20, `${s.id} on ${s.on}: ${s.box.join(",")}`).toBe(true);
    }
  });
});

describe("addresses of the views", () => {
  it("knows which view an address belongs to, and back", () => {
    for (const view of ["cupboard", "board", "play"] as const) expect(viewOf(hashOf(view))).toBe(view);
    expect(viewOf("#pc/tahoo")).toBe("play");
    expect(viewOf("#stickers/koi")).toBe("cupboard");
    expect(viewOf("#stickersandmore")).toBeNull();
    expect(viewOf("#nexus")).toBeNull();
  });
});

describe("skills", () => {
  it("uses only defined levels and requires evidence for 'demonstrated'", () => {
    for (const group of skillGroups) {
      for (const skill of group.skills) {
        expect(Object.keys(skillLevels)).toContain(skill.level);
        if (skill.level === "demonstrated") expect(skill.evidence, skill.name).toBeTruthy();
      }
    }
  });
});

describe("site configuration", () => {
  it("has valid contact links", () => {
    expect(site.links.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(site.links.github).toMatch(/^https:\/\/github\.com\/.+/);
    expect(site.links.linkedin).toMatch(/^https:\/\/(www\.)?linkedin\.com\/in\/.+/);
  });

  it("links a resume that exists", () => {
    expect(site.resumePdf && existsSync(join(process.cwd(), "public", site.resumePdf))).toBe(true);
  });
});

describe("wording", () => {
  // The work history and the work photos name real employers and products, so they stay as they are.
  it("does not mention AI outside the work history", () => {
    const words = JSON.stringify([site, projects, categories, skillGroups, showcases, me, aboutCard, lifePhotos, artPhotos, startStory, boardItems, arcade])
      .replaceAll("claude.ai/", "");
    expect(words.match(/.{0,40}(\bAI\b|\bLLMs?\b|gemini|sihat).{0,40}/gi)).toBeNull();
  });
});
