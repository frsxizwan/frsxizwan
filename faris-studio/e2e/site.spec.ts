import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { arcade, drives, runsInside } from "../src/content/arcade";
import { boardItems, dialogIds, showcases } from "../src/content/board";
import { kidLines, playSpots } from "../src/content/playroom";
import { caseStudyProjects, projects } from "../src/content/projects";
import { site } from "../src/content/site";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;
const room = (page: Page) => page.locator(".b-room");
const item = (page: Page, art: string) => page.locator(`[data-item="${art}"]`);
const dialog = (page: Page, id: string) => page.locator(`dialog[data-dialog="${id}"]`);

const spot = (page: Page, id: string) => page.locator(`[data-spot="${id}"]`);

/** Waits until a view has stopped moving and fills the window. */
async function inView(page: Page, view: "board" | "play") {
  await expect(room(page)).toHaveAttribute("data-view", view);
  await expect(room(page)).toHaveAttribute("data-between", "false");
  await expect.poll(() => page.locator(`#${view}`).evaluate((el) => Math.round(el.getBoundingClientRect().left))).toBe(0);
}

async function openBoard(page: Page, path = "/") {
  await page.goto(path);
  await expect(room(page)).toHaveAttribute("data-stage", "lit", { timeout: 15_000 });
}

/** Records which sounds the page asks for; headless browsers have no speakers. */
async function spyOnSound(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (this instanceof HTMLAudioElement) played.push(this.src.split("/").pop()!.replace(".mp3", ""));
      return Promise.resolve();
    };
  });
  return () => page.evaluate(() => (window as unknown as { played: string[] }).played);
}

test.describe("board: load sequence", () => {
  test("goes from blank, to shade, to sunlight", async ({ page }) => {
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      new MutationObserver(() => {
        const s = document.querySelector<HTMLElement>(".b-room")?.dataset.stage;
        if (s && seen.at(-1) !== s) seen.push(s);
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-stage"] });
    });
    await openBoard(page);
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(["wait", "dim", "lit"]);
    await expect(item(page, "nexus")).toHaveCSS("opacity", "1");
    await expect(page.locator(".b-cover")).toBeHidden();
  });

  test("every picture on the board loads", async ({ page }) => {
    await openBoard(page);
    const broken = await page.locator(".b-room img").evaluateAll((els) => (els as HTMLImageElement[]).filter((i) => !i.naturalWidth).map((i) => i.src));
    expect(broken).toEqual([]);
  });

  test("works without JavaScript: the room is lit and links to everything", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".b-cover")).toBeHidden();
    await item(page, "everything").click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Everything");
    await context.close();
  });
});

test.describe("board: clicking things", () => {
  test("every visible item can really be hit, not covered by a neighbour", async ({ page }) => {
    await openBoard(page);
    const covered = await page.locator("[data-item], .b-phone, .b-bowl").evaluateAll((els) =>
      els.flatMap((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width) return [];
        let hits = 0;
        for (let i = 1; i < 10; i++)
          for (let j = 1; j < 10; j++) if (el.contains(document.elementFromPoint(r.x + (r.width * i) / 10, r.y + (r.height * j) / 10))) hits++;
        return hits < 30 ? [`${el.getAttribute("aria-label")}: ${hits}/81`] : [];
      }),
    );
    expect(covered).toEqual([]);
  });

  for (const project of showcases) {
    test(`project dialog: ${project.id}`, async ({ page }) => {
      const pin = boardItems.find((i) => i.action.type === "dialog" && i.action.id === project.id)!;
      if (isMobile(page) && !pin.tall) await openBoard(page, `/#${project.id}`);
      else {
        await openBoard(page);
        await item(page, pin.art).click();
      }
      const box = dialog(page, project.id);
      await expect(box.getByRole("heading", { name: project.title })).toBeVisible();
      await expect(page).toHaveURL(new RegExp(`#${project.id}$`));
      for (const link of project.links) await expect(box.locator(`a[href="${link.href}"]`)).toBeVisible();
      await expect.poll(() => box.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    });
  }

  test("closes with the cross, Escape, a click outside and the back button, and returns focus", async ({ page }) => {
    await openBoard(page);
    const pin = item(page, "nexus"), box = dialog(page, "nexus");
    const ways = [
      () => page.getByRole("button", { name: "Close" }).click(),
      () => page.keyboard.press("Escape"),
      () => page.mouse.click(4, 300),
      () => page.goBack(),
    ];
    for (const leave of ways) {
      await pin.click();
      await expect(box).toBeVisible();
      await page.waitForTimeout(350);
      await leave();
      await expect(box).toHaveCount(0);
      await expect(page).toHaveURL(/\/$/);
      await expect(pin).toBeFocused();
    }
  });

  test("notes answer with a speech bubble that goes away", async ({ page }) => {
    await openBoard(page);
    await item(page, "kopi").click();
    await expect(page.locator(".b-bubble")).toContainText("Kurang manis");
    await expect(page.locator('#board [role="status"]')).toHaveText(/Kurang manis/);
    await expect(page.locator(".b-bubble")).toHaveCount(0, { timeout: 4_000 });
  });

  test("the pixel portrait turns into the real photo, and back", async ({ page }) => {
    await openBoard(page);
    await item(page, "me").click();
    const portrait = page.getByTestId("portrait");
    await expect(portrait).toContainText("Player 1");
    await expect(portrait).toHaveAttribute("data-real", "true", { timeout: 5_000 });
    await expect(portrait).toContainText("That's me");
    await portrait.click();
    await expect(portrait).toHaveAttribute("data-real", "false");
    await expect(dialog(page, "me")).toContainText("Muay Thai");
    await expect(dialog(page, "me")).toContainText("cybersecurity and AI");
  });

  test("the player card flips, and dialogs lead to each other", async ({ page }) => {
    await openBoard(page, "/#me");
    const card = page.getByRole("button", { name: /Player card/ });
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "See my photos" }).click();
    await expect(dialog(page, "life").getByRole("listitem")).toHaveCount(5);
    await expect(dialog(page, "me")).toHaveCount(0);
  });

  test("contact prepares an email and copies the address", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openBoard(page);
    await page.getByRole("button", { name: "Contact me" }).click();
    const box = dialog(page, "contact");
    await expect(box.getByTestId("email-link")).toHaveAttribute("href", `mailto:${site.links.email}`);
    await box.getByRole("button", { name: "Copy" }).click();
    await expect(box.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.links.email);
    // An empty message is stopped by the browser; a typed one is allowed through.
    const field = box.getByRole("textbox");
    expect(await field.evaluate((f: HTMLTextAreaElement) => f.checkValidity())).toBe(false);
    await field.fill("Hello Faris");
    expect(await field.evaluate((f: HTMLTextAreaElement) => f.checkValidity())).toBe(true);
  });

  test("find me on: GitHub, LinkedIn, email and resume", async ({ page }) => {
    await openBoard(page);
    await item(page, "findme").click();
    const box = dialog(page, "links");
    for (const href of [site.links.github, site.links.linkedin, `mailto:${site.links.email}`, site.resumePdf!]) await expect(box.locator(`a[href="${href}"]`)).toBeVisible();
    await expect(box.locator(`a[href="${site.links.linkedin}"]`)).toHaveAttribute("rel", /noopener/);
  });

  test("an unknown hash opens nothing", async ({ page }) => {
    await openBoard(page, "/#not-a-thing");
    await expect(page.locator("dialog")).toHaveCount(0);
  });
});

test.describe("board: sound", () => {
  test("each action has its sound, and the switch silences them", async ({ page }) => {
    const played = await spyOnSound(page);
    await openBoard(page);
    await page.getByRole("button", { name: "Feed the fish", exact: true }).click();
    await item(page, "nexus").click();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Contact me" }).click();
    expect(await played()).toEqual(["tap", "paper", "pickup"]);
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).toHaveCount(0);

    const toggle = page.getByRole("button", { name: "Sound" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("button", { name: "Feed the fish", exact: true }).click();
    expect(await played()).toHaveLength(3);
    await page.reload();
    await expect(page.getByRole("button", { name: "Sound" })).toHaveAttribute("aria-pressed", "false");
  });

  test("the phone rings once, ten seconds after the first tap, and stops when answered", async ({ page }) => {
    const played = await spyOnSound(page);
    await page.clock.install();
    await page.goto("/");
    await page.clock.runFor(8_000);
    await expect(room(page)).toHaveAttribute("data-stage", "lit");
    const phone = page.getByRole("button", { name: "Contact me" });
    await page.clock.runFor(12_000);
    expect(await played()).toEqual([]);

    await page.getByRole("button", { name: "Feed the fish", exact: true }).dispatchEvent("pointerdown");
    await page.clock.runFor(10_100);
    expect(await played()).toEqual(["ring"]);
    await expect(phone).toHaveAttribute("data-ringing", "true");
    await phone.dispatchEvent("click");
    await page.clock.runFor(500);
    await expect(phone).toHaveAttribute("data-ringing", "false");
    expect(await played()).toEqual(["ring", "pickup"]);

    await page.goto("/");
    await page.clock.runFor(8_000);
    await page.locator("body").dispatchEvent("pointerdown");
    await page.clock.runFor(20_000);
    expect(await played()).toEqual([]);
  });
});

test.describe("play room", () => {
  test("the sign and the GAMES note lead there, the other sign and the back button lead home", async ({ page }) => {
    await openBoard(page);
    await inView(page, "board");
    for (const way of ["toplay", "games"]) {
      await item(page, way).click();
      await inView(page, "play");
      await expect(page).toHaveURL(/#play$/);
      await expect(page.locator("#play")).toBeFocused();
      await page.goBack();
      await inView(page, "board");
      await expect(page).toHaveURL(/\/$/);
    }
    await item(page, "toplay").click();
    await inView(page, "play");
    await page.getByRole("link", { name: "Back to the board" }).click();
    await inView(page, "board");
    await expect(page).toHaveURL(/\/$/);
  });

  test("a swipe goes right and back again", async ({ page }) => {
    await openBoard(page);
    const { width, height } = page.viewportSize()!;
    const cdp = await page.context().newCDPSession(page);
    /** A finger on a phone, two fingers on a trackpad elsewhere. */
    const swipe = async (distance: number) => {
      const y = height / 2, start = width / 2 - distance / 2;
      if (!isMobile(page)) return void (await cdp.send("Input.synthesizeScrollGesture", { x: width / 2, y, xDistance: distance, yDistance: 0, speed: 1600, gestureSourceType: "mouse" }));
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: start, y }] });
      for (let i = 1; i <= 10; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: start + (distance * i) / 10, y }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(-width * 0.6);
    await inView(page, "play");
    await expect(page).toHaveURL(/#play$/);
    await swipe(width * 0.6);
    await inView(page, "board");
    await expect(page).toHaveURL(/\/$/);
  });

  test("dragging with a mouse and the arrow keys work too, and a drag does not click", async ({ page }) => {
    test.skip(isMobile(page), "mouse and keyboard");
    await openBoard(page);
    const from = (await item(page, "nexus").boundingBox())!;
    await page.mouse.move(from.x + 40, from.y + 60);
    await page.mouse.down();
    await page.mouse.move(from.x - 500, from.y + 60, { steps: 8 });
    await page.mouse.up();
    await inView(page, "play");
    await expect(page.locator("dialog")).toHaveCount(0);
    // a small wobble is not a swipe
    await page.mouse.move(500, 760);
    await page.mouse.down();
    await page.mouse.move(540, 760, { steps: 4 });
    await page.mouse.up();
    await inView(page, "play");
    await page.keyboard.press("ArrowLeft");
    await inView(page, "board");
    await page.keyboard.press("ArrowRight");
    await inView(page, "play");
  });

  test("everything in the room can be clicked and answers", async ({ page }) => {
    await openBoard(page, "/#play");
    await inView(page, "play");
    const bubble = page.locator("#play .b-bubble");
    let answered = 0;
    for (const s of playSpots) {
      const box = await spot(page, s.id).boundingBox();
      if (!box?.width) continue;
      await spot(page, s.id).click({ position: { x: box.width / 2, y: Math.min(box.height / 2, 60) } });
      await expect(bubble).toHaveText(s.text);
      answered++;
    }
    expect(answered).toBeGreaterThan(3);
    await spot(page, "kid").click();
    await expect(bubble).toHaveText(kidLines[0]!);
    await expect(spot(page, "kid")).toHaveAttribute("data-pose", "wave");
    await expect(spot(page, "kid")).not.toHaveAttribute("data-pose", "wave", { timeout: 4_000 });
    const edge = await page.locator("#play .b-over").evaluate((el) => [...el.querySelectorAll(".b-bubble > span")].every((b) => b.getBoundingClientRect().right <= innerWidth));
    expect(edge).toBe(true);
  });

  test("the game on the monitor plays, and rests while a dialog covers it", async ({ page }) => {
    await openBoard(page, "/#play");
    await inView(page, "play");
    const picture = () => page.locator(".p-screen canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await picture();
    await expect.poll(picture).not.toBe(first);
    await spot(page, "pc").click();
    await expect(dialog(page, "pc")).toBeVisible();
    const rest = await picture();
    await page.waitForTimeout(300);
    expect(await picture()).toBe(rest);
  });

  test("the PC lists every game, and each one starts", async ({ page }) => {
    await openBoard(page, "/#pc");
    const box = dialog(page, "pc");
    await expect(box.getByRole("heading", { name: "Pick a game" })).toBeVisible();
    await expect(box.getByRole("listitem")).toHaveCount(Math.max(drives, arcade.length));
    for (const game of arcade) {
      if (runsInside(game)) {
        await box.getByRole("button", { name: game.title }).click();
        await expect(box.locator("iframe")).toHaveAttribute("src", game.href);
        await box.getByRole("button", { name: "Eject" }).click();
        await expect(box.locator("iframe")).toHaveCount(0);
        await expect(box.getByRole("button", { name: game.title })).toBeFocused();
      } else {
        const link = box.getByRole("link", { name: game.title });
        await expect(link).toHaveAttribute("href", game.href);
        await expect(link).toHaveAttribute("target", "_blank");
        await link.focus();
        await expect(box.locator(".pc-seen")).toContainText(game.blurb);
      }
    }
    // opened from a shared link: closing it leaves people in the play room, not on the board
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(page).toHaveURL(/#play$/);
    await inView(page, "play");
  });

  test("turning the phone or resizing the window keeps the same view", async ({ page }) => {
    await openBoard(page, "/#play");
    await inView(page, "play");
    for (const size of [{ width: 844, height: 390 }, { width: 390, height: 844 }, { width: 1600, height: 900 }]) {
      await page.setViewportSize(size);
      await inView(page, "play");
    }
  });

  test("the PC and the kid have their own sounds", async ({ page }) => {
    const played = await spyOnSound(page);
    await openBoard(page, "/#play");
    await inView(page, "play");
    await spot(page, "kid").click();
    await spot(page, "pc").click();
    await expect(dialog(page, "pc")).toBeVisible();
    expect(await played()).toEqual(["hop", "boot"]);
  });

  test("without JavaScript the sign still leads there", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await item(page, "toplay").click();
    await expect(page.locator("#play")).toBeInViewport({ ratio: 0.9 });
    await context.close();
  });
});

test.describe("everything page", () => {
  test("lists every project, each with something to click", async ({ page }) => {
    await page.goto("/everything");
    const cards = page.getByTestId("project-card");
    await expect(cards).toHaveCount(projects.length);
    for (const card of await cards.all()) expect(await card.locator("a:not([aria-hidden])").count()).toBeGreaterThan(0);
    for (const p of projects.filter((x) => x.demo)) await expect(page.locator(`#${p.slug} a:not([aria-hidden])[href="${p.demo}"]`)).toBeVisible();
  });

  test("jump links, jobs and skills all respond", async ({ page }) => {
    await page.goto("/everything");
    for (const link of await page.getByRole("navigation", { name: "On this page" }).getByRole("link").all()) {
      const id = (await link.getAttribute("href"))!.slice(1);
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
    }
    const intel = page.locator("details", { hasText: "Sophic Automation" });
    await expect(intel).not.toHaveAttribute("open", "");
    await intel.locator("summary").click();
    await expect(intel).toContainText("supporting Intel engineers across Asia");

    const skill = page.locator('[data-testid="skill"][data-level="demonstrated"]').first();
    await skill.click();
    await expect(skill).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("skills").getByRole("status").filter({ hasText: "Used in" })).toHaveCount(1);
    await expect(page.getByTestId("skills")).not.toContainText("%");
  });

  test("photos open back on the board", async ({ page }) => {
    await page.goto("/everything");
    await page.locator('#photos a[href="/#life"]').click();
    await expect(dialog(page, "life")).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("case studies", () => {
  for (const project of caseStudyProjects) {
    test(`case study: ${project.slug}`, async ({ page }) => {
      await page.goto(`/projects/${project.slug}`);
      await expect(page).toHaveTitle(new RegExp(project.title));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
      await expect(page.getByTestId("architecture").locator("> li")).toHaveCount(project.caseStudy!.architecture.length);
      await expect(page.getByTestId("screenshot")).toHaveCount(project.caseStudy!.screenshots.length);
      await expect(page.getByTestId("storyboard").locator("> li")).toHaveCount(project.caseStudy!.storyboard.length);
      await expect(page.getByTestId("limitations").locator("> li")).toHaveCount(project.caseStudy!.limitations.length);
      if (project.demo) await expect(page.locator(`header a[href="${project.demo}"]`)).toBeVisible();
      if (project.privateSource) {
        await expect(page.getByTestId("repo-link")).toHaveCount(0);
        await expect(page.getByTestId("private-source")).toBeVisible();
      } else {
        await expect(page.getByTestId("repo-link").locator("a")).toHaveAttribute("href", project.repo!);
      }
      for (const img of await page.getByTestId("screenshot").locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
    });
  }

  test("board to case study to Everything, and on to the next project", async ({ page }) => {
    await openBoard(page, "/#nexus");
    await dialog(page, "nexus").getByRole("link", { name: "How I built it" }).click();
    await expect(page).toHaveURL(/\/projects\/nexus-body-chronicles$/);
    await page.getByTestId("next-project").click();
    await expect(page).not.toHaveURL(/nexus-body-chronicles$/);
    await page.getByTestId("back-link").click();
    await expect(page).toHaveURL(/\/everything$/);
  });

  test("unknown project returns 404", async ({ page }) => {
    const response = await page.goto("/projects/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
  });
});

test.describe("reduced motion", () => {
  test("the switch works and is remembered", async ({ page }) => {
    await openBoard(page);
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-motion", "full");
    const toggle = page.getByRole("button", { name: "Reduce motion" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(html).toHaveAttribute("data-motion", "reduced");
    await page.reload();
    await expect(html).toHaveAttribute("data-motion", "reduced");
  });

  test("follows the operating system, and dialogs still open and close", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await openBoard(page);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
    await item(page, "tahoo").click();
    await expect(dialog(page, "tahoo")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog(page, "tahoo")).toHaveCount(0);
    await context.close();
  });
});

test.describe("accessibility and SEO", () => {
  test("keyboard: skip link first, then a pinned item opens with Enter", async ({ page }) => {
    test.skip(isMobile(page), "keyboard flow");
    await openBoard(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await item(page, "about").focus();
    await page.keyboard.press("Enter");
    await expect(dialog(page, "about")).toBeVisible();
  });

  for (const path of ["/", "/#play", ...dialogIds.map((id) => `/#${id}`), "/everything", `/projects/${caseStudyProjects[0]!.slug}`, "/nope"]) {
    test(`no WCAG A/AA violations on ${path}`, async ({ browser }) => {
      // Reduced motion shows the final state at once, so contrast is measured on what people read.
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);
      if (path === "/#play") await inView(page, "play");
      else if (path.startsWith("/#")) await expect(page.locator("dialog")).toBeVisible({ timeout: 10_000 });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s), ${v.nodes[0]?.html}, ${v.nodes[0]?.failureSummary}`)).toEqual([]);
      await context.close();
    });
  }

  test("exposes metadata, structured data, sitemap and robots", async ({ page, request }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(new RegExp(site.name));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", site.description);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", new RegExp(site.name));
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const og = new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!);
    expect((await request.get(og.pathname + og.search)).headers()["content-type"]).toContain("image/jpeg");
    const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.name).toBe(site.name);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/everything", ...caseStudyProjects.map((p) => `/projects/${p.slug}`)]) expect(sitemap).toContain(path);
    expect((await request.get("/robots.txt")).ok()).toBe(true);
  });

  for (const path of ["/", "/#play", "/#pc", "/#me", "/#life", "/#contact", "/everything", `/projects/${caseStudyProjects[0]!.slug}`]) {
    test(`no sideways scrolling on ${path}`, async ({ page }) => {
      await page.goto(path);
      const over = await page.evaluate(() => {
        const el = document.querySelector("dialog") ?? document.documentElement;
        return el.scrollWidth - el.clientWidth;
      });
      expect(over).toBeLessThanOrEqual(0);
    });
  }
});
