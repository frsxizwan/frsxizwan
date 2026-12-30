import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { skillGroups, skillLevels } from "@/content/profile";
import { artSize, boardItems, dialogIds, lifePhotos, showcases, workPhotos } from "@/content/board";
import { caseStudyProjects, categories, projects } from "@/content/projects";
import { site } from "@/content/site";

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
      if (p.privateSource) expect(p.repo, p.slug).toBeUndefined();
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

  it("gives every live link a button text and https", () => {
    for (const p of projects.filter((x) => x.demo)) {
      expect(p.demo, p.slug).toMatch(/^https:\/\//);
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

  it("keeps every item on the board, in both layouts", () => {
    const wide = { x0: 200, x1: 1245, y0: 80, y1: 690 }, tall = { x0: 28, x1: 364, y0: 50, y1: 664 };
    for (const item of boardItems) {
      const [iw, ih] = artSize(item.art);
      for (const [name, place, box] of [["wide", item.wide, wide], ["tall", item.tall, tall]] as const) {
        if (!place) continue;
        const [x, y, w] = place, h = (w * ih) / iw;
        expect(x >= box.x0 && x + w <= box.x1 && y >= box.y0 && y + h <= box.y1, `${item.art} ${name}: ${x},${y} ${w}x${Math.round(h)}`).toBe(true);
      }
    }
  });

  it("names every clickable item for screen readers", () => {
    for (const item of boardItems) if (item.action.type !== "none") expect(item.label.length, item.art).toBeGreaterThan(3);
  });

  it("can reach every dialog from the board or from inside another dialog", () => {
    const pinned = new Set(boardItems.flatMap((i) => (i.action.type === "dialog" ? [i.action.id] : [])));
    for (const id of dialogIds) if (id !== "contact") expect(pinned.has(id), id).toBe(true);
  });

  it("shows real images and valid links in every dialog", () => {
    for (const s of showcases) {
      expect(publicFile(s.image.src), s.image.src).toBe(true);
      expect(s.links.filter((l) => l.primary), s.id).toHaveLength(1);
      for (const l of s.links) {
        if (l.href.startsWith("/projects/")) expect(caseStudyProjects.some((p) => l.href.endsWith(p.slug)), l.href).toBe(true);
        else expect(l.href).toMatch(/^https:\/\//);
      }
    }
    for (const p of [...workPhotos, ...lifePhotos]) {
      expect(publicFile(p.src), p.src).toBe(true);
      if (p.video) expect(publicFile(p.video), p.video).toBe(true);
      expect(p.alt.length, p.src).toBeGreaterThan(10);
    }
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
