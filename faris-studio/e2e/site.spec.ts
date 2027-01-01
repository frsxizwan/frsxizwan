import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { arcade, startOf } from "../src/content/arcade";
import { artPhotos, boardItems, dialogIds, lifePhotos, showcases, startStory } from "../src/content/board";
import { kidLines, playSpots } from "../src/content/playroom";
import { caseStudyProjects, projects } from "../src/content/projects";
import { site } from "../src/content/site";
import pictureSizes from "../src/content/picture-sizes.json" with { type: "json" };
import { doors, insideSpots, stickerFile, stickers, stickerSource } from "../src/content/stickers";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;
const room = (page: Page) => page.locator(".b-room");
const item = (page: Page, art: string) => page.locator(`[data-item="${art}"]`);
const dialog = (page: Page, id: string) => page.locator(`dialog[data-dialog="${id}"]`);

const spot = (page: Page, id: string) => page.locator(`[data-spot="${id}"]`);

/** Waits until a view has stopped moving and fills the window. */
async function inView(page: Page, view: "cupboard" | "board" | "play") {
  await expect(room(page)).toHaveAttribute("data-view", view);
  await expect(room(page)).toHaveAttribute("data-between", "false");
  // at rest: one of the view's own stops fills the window
  await expect.poll(() => page.locator(`[data-stop="${view}"]`).evaluateAll((els) => Math.min(...els.filter((e) => (e as HTMLElement).offsetWidth).map((e) => Math.abs(Math.round(e.getBoundingClientRect().left)))))).toBe(0);
}

async function openBoard(page: Page, path = "/") {
  await page.goto(path);
  await expect(room(page)).toHaveAttribute("data-stage", "lit", { timeout: 15_000 });
  // The last pieces drop into place now. Playwright retries a click on something that moves by scrolling it to the edge
  // of the window, and in a scroller that snaps this lands on the next view.
  await page.locator(".b-late").evaluateAll((els) =>
    Promise.all(els.flatMap((el) => el.getAnimations()).filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))),
  );
}

/** Records which sounds the page asks for; headless browsers have no speakers. */
async function spyOnSound(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (this instanceof HTMLAudioElement) played.push(this.src.split("/").pop()!.split(".")[0]!);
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
    // the rooms on both sides follow once the board is there
    await expect(page.locator("#cupboard img").first()).toBeAttached();
    await expect(page.locator("#play img").first()).toBeAttached();
    // what is only pinned up on the other kind of screen is not fetched
    await expect.poll(() => page.locator(".b-room img").evaluateAll((els) => (els as HTMLImageElement[]).filter((i) => i.offsetWidth && !i.naturalWidth).map((i) => i.src)), { timeout: 15_000 }).toEqual([]);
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
    const covered = await page.locator("#board [data-item], .b-phone, .b-bowl").evaluateAll((els) =>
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

  test("a note tapped straight after swiping back from the play room closes back to the board", async ({ page }) => {
    await openBoard(page);
    await page.locator(".b-pan").evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
    await inView(page, "play");
    await expect(page).toHaveURL(/#play$/);
    // back again and a tap in the same moment, before the address has caught up
    await page.locator(".b-pan").evaluate((el) => {
      el.scrollTo({ left: el.scrollWidth - 2 * el.clientWidth, behavior: "instant" });
      document.querySelector<HTMLElement>('[data-item="nexus"]')!.click();
    });
    await expect(dialog(page, "nexus")).toBeVisible();
    await page.waitForTimeout(350);
    await page.keyboard.press("Escape");
    await expect(dialog(page, "nexus")).toHaveCount(0);
    await expect(page).toHaveURL(/\/$/);
    await inView(page, "board");
  });

  test("notes answer with a speech bubble that goes away", async ({ page }) => {
    await openBoard(page);
    // the small notes are for wide screens; on a phone the poster answers
    const [note, answer] = isMobile(page) ? ["poster", "Everything here is clickable"] : ["kopi", "Kurang manis"];
    await item(page, note!).click();
    await expect(page.locator(".b-bubble")).toContainText(answer!);
    await expect(page.locator('#board [role="status"]')).toContainText(answer!);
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
    await expect(dialog(page, "me")).toContainText("cybersecurity");
  });

  test("the player card flips, and dialogs lead to each other", async ({ page }) => {
    await openBoard(page, "/#me");
    const card = page.getByRole("button", { name: /Player card/ });
    await card.click();
    await expect(card).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "See my photos" }).click();
    await expect(dialog(page, "life").getByRole("listitem")).toHaveCount(lifePhotos.length);
    await expect(dialog(page, "me")).toHaveCount(0);
  });

  test("nothing lies on top of the buttons in the Me card, on any screen", async ({ page }) => {
    for (const [width, height] of [[390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 810]] as const) {
      await page.setViewportSize({ width, height });
      await openBoard(page, "/#me");
      for (const name of ["See my photos", "Say hi"]) {
        const button = dialog(page, "me").getByRole("button", { name });
        await button.scrollIntoViewIfNeeded();
        const free = await button.evaluate((el) => {
          const r = el.getBoundingClientRect();
          // the buttons are slanted, so at a corner the paper they lie on is right as well
          return [0.03, 0.5, 0.97].every((x) => [0.1, 0.5, 0.9].every((y) => {
            const top = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
            return el.contains(top) || !!top?.contains(el);
          }));
        });
        expect(free, `${name} at ${width}x${height}`).toBe(true);
      }
    }
  });

  test("every card fits on a laptop screen, so nothing is cut off at the bottom", async ({ page }) => {
    for (const [width, height] of [[1280, 593], [1366, 641], [1536, 738], [1440, 789]] as const) {
      await page.setViewportSize({ width, height });
      await openBoard(page, "/#me");
      for (const id of dialogIds.filter((x) => x !== "pc" && x !== "stickers")) {
        await page.evaluate((x) => { location.hash = x; }, id);
        await expect(dialog(page, id)).toBeVisible();
        // it slides in from below, so wait for it to rest
        await expect.poll(() => dialog(page, id).evaluate((d) => d.scrollHeight - d.clientHeight), { message: `${id} at ${width}x${height}` }).toBeLessThanOrEqual(1);
      }
    }
  });

  // 980 wide and tall is what a phone makes of the page when its browser asks for the desktop site
  for (const [width, height] of [[980, 2101], [360, 640], [820, 1106], [1280, 593], [2560, 1300]] as const) {
    test(`every speech bubble shows all of its words at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const view of ["board", "play", "cupboard"] as const) {
        await openBoard(page, view === "board" ? "/" : `/#${view}`);
        await inView(page, view);
        const [said, wrong] = await page.locator(`#${view}`).evaluate(async (root) => {
          const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
          const wrong: string[] = [], said = new Set<string>();
          const look = () => {
            const box = root.querySelector<HTMLElement>(".b-bubble > span");
            if (!box) return;
            said.add(box.textContent ?? "");
            const words = document.createRange();
            words.selectNodeContents(box);
            box.style.pointerEvents = "auto"; // a click only lands on the part of the bubble that is painted
            const lines = [...words.getClientRects()];
            const whole = lines.every((l) => [l.left, l.right - 2].every((x) => [0.15, 0.92].every((part) => document.elementFromPoint(x, l.top + l.height * part) === box)));
            box.style.pointerEvents = "";
            if (!whole || lines.length > 4) wrong.push(`${box.textContent} (${lines.length} lines)`);
          };
          const press = async (e: HTMLElement) => {
            const door = e.dataset.spot ? [...root.querySelectorAll<HTMLElement>(".c-stop")].filter((d) => d.offsetWidth) : [];
            const middle = (d: Element) => d.getBoundingClientRect().left + d.getBoundingClientRect().width / 2;
            door.sort((a, b) => Math.abs(middle(a) - middle(e)) - Math.abs(middle(b) - middle(e)))[0]?.scrollIntoView({ inline: "start", block: "nearest", behavior: "instant" });
            await wait(60);
            e.click();
            await wait(30);
            look();
          };
          const mirror = root.querySelector<HTMLElement>('[data-spot="mirror"]');
          if (mirror) await press(mirror); // it hangs on a door, so before that door is opened
          for (const b of root.querySelectorAll<HTMLElement>('button[aria-label^="Open the"]')) b.click();
          await wait(300);
          for (const e of root.querySelectorAll<HTMLElement>("button[data-item], button[data-spot]")) {
            if (e === mirror || !e.checkVisibility() || e.hasAttribute("aria-haspopup")) continue;
            for (let i = 0; i < (e.matches(".p-kid") ? 5 : 1); i++) await press(e);
          }
          return [[...said], wrong] as const;
        });
        expect(said.length, `${view}: bubbles seen`).toBeGreaterThanOrEqual(view === "board" ? 1 : 3);
        expect(wrong, view).toEqual([]);
      }
    });
  }

  test("the sign back to the board is whole on every phone and tablet", async ({ page }) => {
    for (const [width, height] of [[320, 568], [375, 553], [390, 664], [412, 760], [820, 1106]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto("/#play");
      await expect.poll(() => page.locator(".p-sign").evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.left >= 0 && r.right <= innerWidth; }), { message: `${width}x${height}` }).toBe(true);
    }
  });

  test("the raptor opens my art, with every drawing shown whole", async ({ page }) => {
    await openBoard(page);
    await item(page, "raptor").click();
    const prints = dialog(page, "art").getByRole("listitem");
    await expect(prints).toHaveCount(artPhotos.length);
    for (const [i, p] of artPhotos.entries()) {
      const img = prints.nth(i).getByAltText(p.alt);
      await img.scrollIntoViewIfNeeded();
      // same shape on screen as in the file: nothing cut off or stretched
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth && Math.abs(el.offsetWidth / el.offsetHeight / (el.naturalWidth / el.naturalHeight) - 1) < 0.02), { message: p.src }).toBe(true);
    }
    await page.getByRole("button", { name: "Close" }).click();
    await expect(dialog(page, "art")).toHaveCount(0);
    if (!isMobile(page)) {
      await item(page, "mural").click();
      await expect(dialog(page, "art")).toBeVisible();
    }
  });

  test("what I do says what I love and hope for, and leads to the story", async ({ page }) => {
    await openBoard(page);
    await item(page, "about").click();
    const card = dialog(page, "about");
    await expect(card).toContainText("who made this");
    await expect(card).not.toContainText(/coexrt|sihat/i);
    await card.getByRole("button", { name: "See my art" }).click();
    await expect(dialog(page, "art")).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await item(page, "about").click();
    await card.getByRole("button", { name: "How I started" }).click();
    await expect(dialog(page, "start")).toBeVisible();
    await expect(dialog(page, "about")).toHaveCount(0);
  });

  test("the copyright year stays the same after New Year, without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.setSystemTime(new Date("2031-01-02T04:00:00Z"));
    for (const path of ["/", "/everything"]) {
      await page.goto(path);
      await expect(page.getByText(`© ${site.copyrightYear}`).last()).toBeAttached();
      await expect(page.getByText(/© 20(?!20)\d\d.*All Rights/)).toHaveCount(0);
      await page.waitForLoadState("networkidle");
    }
    expect(errors).toEqual([]);
  });

  test("no page mentions AI outside the work history", async ({ page }) => {
    for (const path of ["/", "/everything", ...caseStudyProjects.map((p) => `/projects/${p.slug}`)]) {
      await page.goto(path);
      const words = await page.evaluate(() => {
        const copy = document.body.cloneNode(true) as HTMLElement;
        copy.querySelectorAll("#jobs, script, style").forEach((el) => el.remove());
        const labels = [...copy.querySelectorAll("[alt], [aria-label], [title]")].flatMap((el) => ["alt", "aria-label", "title"].map((a) => el.getAttribute(a) ?? ""));
        const meta = [...document.querySelectorAll("meta[content]")].map((el) => el.getAttribute("content"));
        return [document.title, copy.textContent, ...labels, ...meta].join("\n");
      });
      expect(words, path).toContain("Faris");
      expect(words.match(/.{0,40}(\bAI\b|\bLLMs?\b|gemini|sihat).{0,40}/gi), path).toBeNull();
    }
  });

  test("small me tells how it started, and leads to the art and the games", async ({ page }) => {
    await openBoard(page);
    await item(page, "small").click();
    const box = dialog(page, "start");
    await expect(box.getByAltText(startStory.photo.alt)).toBeVisible();
    for (const l of startStory.lines) await expect(box).toContainText(l.text);
    await box.getByRole("button", { name: "See my art" }).click();
    await expect(dialog(page, "art")).toBeVisible();
    await openBoard(page, "/#start");
    await box.getByRole("button", { name: "Play a game" }).click();
    await expect(dialog(page, "pc")).toBeVisible();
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
    await page.locator("#play").getByRole("link", { name: "Back to the board" }).click();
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

  test("the names on the last shelf are never cut in half by the edge of the glass", async ({ page }) => {
    for (const [width, height] of [[360, 640], [390, 844], [412, 915], [768, 1024], [844, 390], [1024, 768], [1440, 810], [1920, 1080]] as const) {
      await page.setViewportSize({ width, height });
      await openBoard(page, "/#pc");
      const cut = await page.locator(".g-shelf").evaluate((shelf) => {
        const glass = shelf.getBoundingClientRect();
        return [...shelf.querySelectorAll(".g-tag")].filter((t) => {
          const r = t.getBoundingClientRect();
          return r.top < glass.bottom && r.bottom > glass.bottom + 0.5;
        }).map((t) => t.textContent);
      });
      expect(cut, `${width}x${height}`).toEqual([]);
    }
  });

  test("the name and Play of every game are on the glass at once, and the print on its box ends before the box does", async ({ page }) => {
    for (const [width, height] of [[1366, 641], [1280, 593], [390, 664], [375, 553], [320, 568]] as const) {
      await page.setViewportSize({ width, height });
      await openBoard(page, "/#pc");
      for (const g of arcade) {
        await page.evaluate((id) => { location.hash = `pc/${id}`; }, g.id);
        await expect(page.locator(".g-about h2")).toHaveText(g.title);
        // the card slides up when it opens, so wait for it to rest
        await expect.poll(() => page.locator(".pc-glass").evaluate((glass) => {
          const edge = glass.getBoundingClientRect().bottom - parseFloat(getComputedStyle(glass).borderBottomWidth);
          const low = [...glass.querySelectorAll(".g-about h2, .g-about .g-play")].filter((e) => e.getBoundingClientRect().bottom > edge + 0.5).map((e) => e.textContent);
          const back = glass.querySelector<HTMLElement>(".g-back")!;
          return back.scrollHeight > back.clientHeight + 1 ? [...low, "print on the box"] : low;
        }), { message: `${g.title} at ${width}x${height}` }).toEqual([]);
      }
    }
  });

  test("every game has a box on the shelf, a card, and a way to play", async ({ page }) => {
    await openBoard(page, "/#pc");
    const box = dialog(page, "pc");
    await expect(box.getByRole("heading", { name: "My game shelf" })).toBeAttached();
    for (const game of arcade) {
      const onShelf = box.getByRole("button", { name: game.title, exact: true });
      await onShelf.click();
      await expect(page).toHaveURL(new RegExp(`#pc/${game.id}$`));
      const card = box.getByRole("article", { name: game.title });
      await expect(card.getByRole("heading", { name: game.title })).toBeVisible();
      await expect(card).toContainText(game.synopsis);
      if (game.note) await expect(card).toContainText(game.note);
      for (const p of game.photos ?? []) await expect(card.getByAltText(p.alt)).toBeAttached();
      if (game.credit) {
        await expect(card).toContainText(`Made by ${game.credit.by}.`);
        await expect(card.getByRole("link", { name: /^Support them/ })).toHaveAttribute("href", game.credit.href);
      }
      if (game.from) await expect(card.getByRole("link", { name: /^download it on their page/ })).toHaveAttribute("href", game.from);
      const start = startOf(game);
      if (start?.on === "monitor") {
        await card.getByRole("button", { name: /^Play/ }).click();
        await expect(box.locator("iframe")).toHaveAttribute("src", start.src);
        // an outside player is walled in: it may not move this page or open windows
        if (game.embed) await expect(box.locator("iframe")).toHaveAttribute("sandbox", "allow-scripts allow-same-origin allow-pointer-lock");
        await box.getByRole("button", { name: "Eject" }).click();
        await expect(box.locator("iframe")).toHaveCount(0);
        await expect(card.getByRole("button", { name: /^Play/ })).toBeFocused();
      } else if (start) {
        const link = card.getByRole("link", { name: /^Play/ });
        await expect(link).toHaveAttribute("href", start.src);
        await expect(link).toHaveAttribute("target", "_blank");
      }
      await card.getByRole("button", { name: "Back to the shelf" }).click();
      await expect(onShelf).toBeFocused();
      await expect(page).toHaveURL(/#pc$/);
    }
    // opened from a shared link: closing it leaves people in the play room, not on the board
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(page).toHaveURL(/#play$/);
    await inView(page, "play");
  });

  test("a link to one game opens its card, and there is always a way back out", async ({ page }) => {
    const [first, second] = arcade;
    await openBoard(page, `/#pc/${first!.id}`);
    const box = dialog(page, "pc"), card = box.getByRole("article");
    await expect(card).toHaveAccessibleName(first!.title);
    await card.getByRole("button", { name: "Back to the shelf" }).click();
    await box.getByRole("button", { name: second!.title, exact: true }).click();
    await page.goBack();
    await expect(card).toHaveCount(0);
    await box.getByRole("button", { name: second!.title, exact: true }).click();
    await box.getByRole("button", { name: "Close" }).click();
    await expect(box).toHaveCount(0);
    await expect(page).toHaveURL(/#play$/);
    // from the room: closing a card goes all the way back to the room in one go
    await spot(page, "pc").click();
    await box.getByRole("button", { name: first!.title, exact: true }).click();
    await expect(card).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(page).toHaveURL(/#play$/);
  });

  test("the box turns around by dragging and with the arrow keys, and Reset puts it back", async ({ page }) => {
    await openBoard(page, `/#pc/${arcade[0]!.id}`);
    const stage = dialog(page, "pc").getByRole("group", { name: /^The box of/ });
    const angle = () => stage.evaluate((el: HTMLElement) => el.style.getPropertyValue("--ry"));
    const at = (await stage.boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await page.mouse.down();
    await page.mouse.move(at.x + at.width / 2 + 100, at.y + at.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect.poll(angle).toBe("28deg");
    await stage.press("ArrowRight");
    await expect.poll(angle).toBe("58deg");
    await page.getByRole("button", { name: "Reset the box" }).click();
    await expect.poll(angle).toBe("-32deg");
  });

  for (const game of arcade.filter((g) => g.rom)) test(`${game.title} really runs on the monitor`, async ({ page }) => {
    test.slow();
    await openBoard(page, `/#pc/${game.id}`);
    const failed: string[] = [];
    page.on("response", (r) => { if (r.status() >= 400) failed.push(r.url()); });
    // everything comes from this site; only on localhost does EmulatorJS also ask whether there is a newer version of itself
    page.on("request", (r) => { if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(page.url()).origin && !r.url().endsWith("/version.json")) failed.push(r.url()); });
    await dialog(page, "pc").getByRole("button", { name: "Play", exact: true }).click();
    const frame = page.frameLocator('dialog[data-dialog="pc"] iframe');
    const started = () => page.frames().at(-1)!.evaluate(() => (window as unknown as { EJS_emulator?: { started?: boolean } }).EJS_emulator?.started === true).catch(() => false);
    await expect.poll(started, { timeout: 45_000 }).toBe(true);
    await expect(frame.locator("canvas").first()).toBeVisible();
    expect(failed).toEqual([]);
  });

  test("Night Shift: one night on the monitor, a false alarm, a missed attack and a caught one", async ({ page }) => {
    await openBoard(page, "/#soc-sentinel");
    await dialog(page, "soc-sentinel").getByRole("link", { name: "Play it as a game" }).click();
    await expect(page).toHaveURL(/#pc\/night-shift$/);
    await dialog(page, "pc").getByRole("button", { name: "Play", exact: true }).click();
    const game = page.frameLocator('dialog[data-dialog="pc"] iframe');
    await game.getByRole("button", { name: "Start" }).click();
    await expect(game.getByText("5 wrong passwords in 5 minutes")).toBeVisible();
    const frame = page.frames().at(-1)!;
    interface Shift { open(): { kind: string; id: number }[]; look(): number | undefined; skip(ms: number): void; seed(n: number): void }
    const shift = <T,>(ask: (g: Shift) => T) => frame.evaluate(`(${ask.toString()})(window.nightShift)`) as Promise<T>;
    const until = async (there: () => Promise<boolean>) => {
      for (let i = 0; i < 400 && !(await there()); i++) await shift((g) => g.skip(250));
      expect(await there()).toBe(true);
    };
    const row = (id: number) => game.locator(`#rows li[data-id="${id}"] button`);
    const names: Record<string, string> = { BRUTE_FORCE: "Brute force", PRIVILEGE_ESCALATION: "Off limits" };
    await shift((g) => g.seed(12));
    await game.getByRole("button", { name: "Start the shift" }).click();
    await expect(game.getByRole("button", { name: "Brute force" })).toBeDisabled();
    // the first attack is left alone: they get in, and it costs a life
    await until(async () => (await shift((g) => g.open())).length > 0);
    await expect(game.getByText("Look closely!")).toBeVisible();
    await until(async () => (await shift((g) => g.open())).length === 0);
    await expect(game.getByText(/^They got in/)).toBeVisible();
    await expect(game.getByRole("img", { name: "2 lives left" })).toBeVisible();
    // the next one gets the wrong name first, and then the right one
    await until(async () => (await shift((g) => g.open())).length > 0);
    const [attack] = await shift((g) => g.open());
    await row(attack!.id).click();
    await game.getByRole("button", { name: Object.entries(names).find(([k]) => k !== attack!.kind)![1] }).click();
    await expect(game.getByText(/^Something is wrong there, but it is not/).first()).toBeVisible();
    await row(attack!.id).click();
    await game.getByRole("button", { name: names[attack!.kind]! }).click();
    await expect(game.getByText(/ stopped\. \+\d+$/)).toBeVisible();
    await expect(game.getByRole("img", { name: "2 lives left" })).toBeVisible();
    // a line that only looks odd: the game says why it is fine
    await until(async () => (await shift((g) => g.look())) !== undefined);
    await row((await shift((g) => g.look()))!).click();
    await game.getByRole("button", { name: "Off limits" }).click();
    await expect(game.getByText(/^False alarm\. /).first()).toBeVisible();
    await expect(game.getByRole("img", { name: "1 life left" })).toBeVisible();
    // pausing stops the clock
    await game.getByRole("button", { name: "Pause" }).click();
    await shift((g) => g.skip(60_000));
    await game.getByRole("button", { name: "Go on" }).click();
    for (let i = 0; i < 400 && (await game.locator("#app").getAttribute("data-screen")) === "play"; i++) {
      const [next] = await shift((g) => g.open());
      if (next) {
        await row(next.id).click();
        await game.getByRole("button", { name: names[next.kind]! }).click();
      } else await shift((g) => g.skip(250));
    }
    await expect(game.getByRole("heading", { name: "06:00. The sun is up." })).toBeVisible();
    await expect(game.getByText("You caught 2 of 3.")).toBeVisible();
    await game.getByRole("button", { name: "Next night" }).click();
    await expect(game.getByRole("heading", { name: "Night 2, Tuesday" })).toBeVisible();
  });

  test("a game that may not be shared asks for the player's own file", async ({ page }) => {
    await page.goto("/games/emulator.html?system=nes&name=My+Game");
    await expect(page.getByRole("heading", { name: "My Game" })).toBeVisible();
    await page.getByLabel("Choose file").setInputFiles(`public/games/roms/${arcade.find((g) => g.rom)!.rom}`);
    await expect(page.locator("#own")).toBeHidden();
    await expect(page.locator("#game canvas").first()).toBeVisible({ timeout: 45_000 });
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

test.describe("sticker cupboard", () => {
  const sticker = (page: Page, id: string) => page.locator(`.c-cup [data-sticker="${id}"]`);

  test("stands to the left of the board: a sign leads there, a sign and the back button lead home", async ({ page }) => {
    await openBoard(page);
    await inView(page, "board");
    await item(page, "tostickers").click();
    await inView(page, "cupboard");
    await expect(page).toHaveURL(/#cupboard$/);
    await expect(page.locator("#cupboard")).toBeFocused();
    await page.goBack();
    await inView(page, "board");
    await item(page, "tostickers").click();
    await inView(page, "cupboard");
    await page.locator("#cupboard").getByRole("link", { name: "Back to the board" }).click();
    await inView(page, "board");
    await expect(page).toHaveURL(/\/$/);
  });

  test("the arrow keys walk past it, on a phone one door at a time", async ({ page }) => {
    await openBoard(page);
    await inView(page, "board");
    const door = () => page.locator(".c-stop").evaluateAll((els) => els.find((e) => (e as HTMLElement).offsetWidth && Math.abs(e.getBoundingClientRect().left) < 2)?.getAttribute("data-door"));
    for (const side of isMobile(page) ? ["right", "middle", "left", "left"] : ["right", "right"]) {
      await page.keyboard.press("ArrowLeft");
      await inView(page, "cupboard");
      await expect.poll(door).toBe(side);
    }
    for (let i = isMobile(page) ? 3 : 1; i > 0; i--) {
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(700);
    }
    await inView(page, "board");
    // two presses in a row go two views on, also while the first one is still moving
    await page.keyboard.press("ArrowLeft");
    await inView(page, "cupboard");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(60);
    await page.keyboard.press("ArrowRight");
    await inView(page, "play");
  });

  test("every sticker shows its own picture and can really be hit", async ({ page }) => {
    await openBoard(page, "/#cupboard");
    await inView(page, "cupboard");
    await expect(page.locator(".c-cup [data-sticker]")).toHaveCount(stickers.length);
    await expect.poll(() => page.locator(".c-cup img").evaluateAll((els) => (els as HTMLImageElement[]).filter((i) => i.offsetWidth && !i.closest(".c-inside") && !i.naturalWidth).length)).toBe(0);
    const covered = await page.locator(".b-pan").evaluate((pan) => {
      pan.style.scrollSnapType = "none";
      return [...pan.querySelectorAll<HTMLElement>(".c-cup [data-sticker]")].flatMap((el) => {
        pan.scrollLeft += el.getBoundingClientRect().left - innerWidth / 2;
        const r = el.getBoundingClientRect();
        let hits = 0;
        for (let i = 1; i < 10; i++)
          for (let j = 1; j < 10; j++) if (el.contains(document.elementFromPoint(r.x + (r.width * i) / 10, r.y + (r.height * j) / 10))) hits++;
        return hits < 30 || r.width < 24 || r.height < 24 ? [`${el.dataset.sticker}: ${hits}/81, ${r.width}x${r.height}`] : [];
      });
    });
    expect(covered).toEqual([]);
  });

  test("a sticker opens large, and leafs on by button and arrow key", async ({ page }) => {
    await openBoard(page, "/#cupboard");
    await inView(page, "cupboard");
    const first = stickers.find((s) => s.id === "thrasher")!, next = stickers[stickers.indexOf(first) + 1]!, box = dialog(page, "stickers");
    await sticker(page, first.id).click();
    await expect(page).toHaveURL(new RegExp(`#stickers/${first.id}$`));
    await expect(box.getByRole("heading", { name: first.name })).toBeFocused();
    const picture = box.locator(".s-wood img");
    // its own picture, whole, in whichever size fits the screen
    await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth / i.naturalHeight)).toBeCloseTo(first.size[0] / first.size[1], 1);
    expect(await picture.evaluate((i: HTMLImageElement) => i.currentSrc)).toContain(`/${stickerFile(first.id).split("/").pop()!.replace(".webp", "")}`);
    await box.getByRole("button", { name: "Next sticker" }).click();
    await expect(page).toHaveURL(new RegExp(`#stickers/${next.id}$`));
    await expect(box.getByRole("status")).toHaveText(next.name);
    await page.keyboard.press("ArrowLeft");
    await expect(box.getByRole("heading", { name: first.name })).toBeVisible();
    // leafing does not fill the history: back goes straight to the cupboard, and to the sticker that was tapped
    await page.goBack();
    await expect(box).toHaveCount(0);
    await inView(page, "cupboard");
    await expect(page).toHaveURL(/#cupboard$/);
    await expect(sticker(page, first.id)).toBeFocused();
    await expect(sticker(page, first.id)).toBeInViewport({ ratio: 1 });
  });

  test("a swipe leafs through the stickers on a phone", async ({ page }) => {
    test.skip(!isMobile(page), "touch");
    await openBoard(page, "/#stickers/koi");
    const at = stickers.findIndex((s) => s.id === "koi"), wood = (await page.locator(".s-wood").boundingBox())!;
    const cdp = await page.context().newCDPSession(page), y = wood.y + wood.height / 2;
    const swipe = async (from: number, to: number) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y }] });
      for (let i = 1; i <= 6; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from + ((to - from) * i) / 6, y }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await swipe(300, 90);
    await expect(page).toHaveURL(new RegExp(`#stickers/${stickers[at + 1]!.id}$`));
    await swipe(90, 300);
    await expect(page).toHaveURL(/#stickers\/koi$/);
  });

  test("the doors open and close, and the album inside has every sticker", async ({ page }) => {
    const played = await spyOnSound(page);
    await openBoard(page, "/#cupboard");
    await inView(page, "cupboard");
    for (const d of doors) {
      const open = page.getByRole("button", { name: `Open the ${d.label}` }), shut = page.getByRole("button", { name: `Close the ${d.label}` });
      await expect(shut).toBeHidden();
      await open.click();
      await expect(shut).toBeFocused();
      // what is on the front has turned away: nobody can tab to it
      await expect(page.locator(`.c-door[data-side="${d.side}"] .c-leaf`)).toHaveAttribute("inert", "");
      await expect(page.locator(`.c-door[data-side="${d.side}"] .c-inside`)).not.toHaveAttribute("inert");
      await page.waitForTimeout(800);
      for (const s of insideSpots.filter((i) => i.side === d.side && i.text)) {
        await spot(page, s.id).click({ position: { x: 30, y: 30 } });
        await expect(page.locator(".c-cup .b-bubble")).toHaveText(s.text!);
        const edges = await page.locator(".c-cup .b-bubble > span").evaluate((b) => [b.getBoundingClientRect().left, innerWidth - b.getBoundingClientRect().right]);
        expect(Math.min(...edges), s.id).toBeGreaterThanOrEqual(-1);
      }
      if (d.side === "left") {
        await spot(page, "album").click();
        await expect(dialog(page, "stickers").locator("[data-sticker]")).toHaveCount(stickers.length);
        await page.keyboard.press("Escape");
        await expect(dialog(page, "stickers")).toHaveCount(0);
        await expect(spot(page, "album")).toBeFocused();
      }
      await shut.click();
      await expect(open).toBeFocused();
      await page.waitForTimeout(800);
    }
    expect((await played()).filter((s) => s === "door" || s === "shut")).toEqual(["door", "shut", "door", "shut", "door", "shut"]);
  });

  test("the album and the back button agree on the way back", async ({ page }) => {
    await openBoard(page, "/#cupboard");
    await inView(page, "cupboard");
    const box = dialog(page, "stickers"), all = box.getByRole("button", { name: "All stickers" });
    await sticker(page, "spitfire").click();
    // straight from the door there is no album behind it yet, so this opens one
    await all.click();
    await expect(page).toHaveURL(/#stickers$/);
    await expect(box.locator('[data-sticker="spitfire"]')).toBeFocused();
    await box.locator('[data-sticker="koi"]').click();
    await expect(page).toHaveURL(/#stickers\/koi$/);
    // from the album it goes back to it
    await all.click();
    await expect(page).toHaveURL(/#stickers$/);
    await expect(box.locator('[data-sticker="koi"]')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(/#stickers\/spitfire$/);
    await page.waitForTimeout(350);
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
    await expect(page).toHaveURL(/#cupboard$/);
  });

  test("a shared link to a sticker opens it, and closes to the cupboard", async ({ page }) => {
    await openBoard(page, "/#stickers/faris");
    await expect(dialog(page, "stickers").getByRole("heading", { name: "Me" })).toBeVisible();
    await page.waitForTimeout(350);
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await inView(page, "cupboard");
    await expect(page).toHaveURL(/#cupboard$/);
  });

  test("resizing the window keeps the cupboard in view", async ({ page }) => {
    await openBoard(page, "/#cupboard");
    await inView(page, "cupboard");
    for (const size of [{ width: 844, height: 390 }, { width: 390, height: 844 }, { width: 1600, height: 900 }]) {
      await page.setViewportSize(size);
      await inView(page, "cupboard");
    }
  });

  test("the board does not wait for the cupboard's pictures", async ({ page }) => {
    const early: string[] = [];
    page.on("request", (r) => /\/(stickers|board\/cupboard)/.test(r.url()) && early.push(r.url()));
    await page.route(/\/board\/cupboard/, () => undefined); // never answered
    await openBoard(page);
    expect(early.filter((u) => u.includes("/stickers/"))).toEqual([]);
    await inView(page, "board");
  });

  test("the cupboard is only fetched for people who go there, in the size that fits their screen", async ({ page }) => {
    const asked: string[] = [], real = () => asked.filter((u) => /\/board\/(sizes\/)?cupboard-(inside-)?(panel|left|middle|right)(-\d{3,4})?\./.test(u) && !blurs.some((b) => u.includes(b)));
    const blurs = Object.entries(pictureSizes).flatMap(([path, made]) => ("blur" in made ? [[path, made.blur] as const] : [])).map(([path, blur]) => `${path.replace("/board/", "/board/sizes/").replace(".webp", "")}-${blur}.avif`);
    let bytes = 0;
    page.on("request", (r) => asked.push(r.url()));
    page.on("requestfinished", async (r) => (bytes += (await r.sizes().catch(() => null))?.responseBodySize ?? 0));
    await openBoard(page);
    // the blurred look comes by itself, when there is time
    await expect.poll(() => blurs.filter((b) => asked.some((u) => u.includes(b))).length).toBe(4);
    await page.waitForLoadState("networkidle");
    expect(real()).toEqual([]);
    expect(Math.round(bytes / 1024), "KB for the board and the play room").toBeLessThan(1_700);

    await item(page, "tostickers").hover();
    await expect.poll(() => new Set(real()).size).toBe(4);
    expect(real().filter((u) => !u.includes(".avif")), "the large originals").toEqual([]);
    await item(page, "tostickers").click();
    await inView(page, "cupboard");
    const doors = page.locator(".c-front > picture > img");
    await expect.poll(() => doors.evaluateAll((els) => (els as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth).length)).toBe(3);
    // never fewer pixels than the screen shows
    expect(await doors.evaluateAll((els) => (els as HTMLImageElement[]).map((i) => Number(/-(\d+)\.avif/.exec(i.currentSrc)![1]) / (i.getBoundingClientRect().width * devicePixelRatio)).filter((share) => share < 1))).toEqual([]);

    // and what is behind a door when somebody reaches for its handle
    await page.getByRole("button", { name: "Open the right door" }).focus();
    await expect.poll(() => new Set(real()).size).toBe(5);
    expect(real().filter((u) => u.includes("inside"))).toEqual([expect.stringContaining("/board/cupboard-inside-right.webp")]);
  });

  test("a sticker comes first, and the ones beside it after that", async ({ page }) => {
    const i = stickers.findIndex((s) => s.id === "valorant-legion"), name = (by: number) => stickerFile(stickers[i + by]!.id).replace(/^.*\/|\.webp$/g, "");
    const asked: string[] = [];
    let release = () => {};
    const held = new Promise<void>((ok) => (release = ok));
    page.on("request", (r) => asked.push(r.url()));
    await page.route(new RegExp(`/stickers/sizes/${name(0)}-`), async (r) => { await held; await r.continue(); });
    // the page counts as loaded only when the sticker is there, and that one is held back
    await page.goto("/#stickers/valorant-legion", { waitUntil: "domcontentloaded" });
    await expect.poll(() => asked.some((u) => u.includes(`/stickers/sizes/${name(0)}-`))).toBe(true);
    const beside = () => [1, -1].filter((by) => asked.some((u) => new RegExp(`/stickers/(sizes/)?${name(by)}[-.]`).test(u))).length;
    await page.waitForTimeout(500);
    expect(beside()).toBe(0);
    release();
    await expect.poll(beside).toBe(2);
  });

  // the longest credit, a long name, a wide and a tall picture, and one without a credit
  const longest = [...stickers].sort((a, b) => (stickerSource(b.id)?.credit.length ?? 0) - (stickerSource(a.id)?.credit.length ?? 0))[0]!;
  for (const id of [longest.id, "patagonia-ultimate-blue", "thrasher", "deadpool", "koi"] as const) {
    test(`the whole card of the sticker ${id} fits on every screen`, async ({ page }) => {
      await openBoard(page, `/#stickers/${id}`);
      const card = dialog(page, "stickers"), parts = [".s-wood img", ".d-title", ".s-turn", ...(stickerSource(id) ? [".s-credit"] : [])];
      for (const [width, height] of [[1280, 593], [1366, 641], [1536, 738], [1920, 953], [390, 664], [360, 640], [360, 772], [820, 1106], [980, 2101], [844, 390], [667, 375]] as const) {
        const at = `${width}x${height}`;
        await page.setViewportSize({ width, height });
        await expect.poll(() => card.locator(".s-wood img").evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { message: at }).toBe(true);
        await expect.poll(() => card.evaluate((d) => d.scrollHeight - d.clientHeight), { message: `${at} needs scrolling` }).toBeLessThanOrEqual(0);
        for (const part of parts) await expect(card.locator(part), `${part} at ${at}`).toBeInViewport({ ratio: 1 });
        // the picture is whole, and still large enough to enjoy
        const [img, wood] = await Promise.all([card.locator(".s-wood img").boundingBox(), card.locator(".s-wood").boundingBox()]);
        expect(img!.y >= wood!.y && img!.y + img!.height <= wood!.y + wood!.height, at).toBe(true);
        expect(wood!.height, at).toBeGreaterThan(height < 500 ? 140 : 200);
        expect(Math.abs(img!.x + img!.width / 2 - wood!.x - wood!.width / 2), `${at}: in the middle`).toBeLessThan(1.5);
      }
    });
  }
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
      } else if (!project.repo) {
        await expect(page.getByTestId("repo-link")).toHaveCount(0);
        await expect(page.getByTestId("private-source")).toHaveCount(0);
      } else {
        await expect(page.getByTestId("repo-link").locator("a")).toHaveAttribute("href", project.repo!);
      }
      for (const img of await page.getByTestId("screenshot").locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        // the first visitor waits for the server to resize the picture, so allow more than the usual 5 seconds
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), { timeout: 15_000 }).toBe(true);
      }
      const big = page.getByTestId("screenshot").locator("a");
      await expect(big).toHaveCount(project.caseStudy!.screenshots.filter((s) => s.zoom).length);
      for (const a of await big.all()) expect((await page.request.get((await a.getAttribute("href"))!)).headers()["content-type"]).toBe("image/webp");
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

test.describe("open to work", () => {
  test("the strip on the board says what for, and leads to the contact card", async ({ page }) => {
    await openBoard(page);
    await page.getByRole("button", { name: site.openTo }).click();
    await expect(dialog(page, "contact")).toContainText(site.openTo);
  });

  test("on a phone, SOC Sentinel and the resume are on the board and nothing lies over Contact me", async ({ page }) => {
    test.skip(!isMobile(page), "the board of a phone");
    await openBoard(page);
    await expect(item(page, "soc")).toBeInViewport();
    await expect(item(page, "resume-tall")).toBeInViewport();
    for (const [width, height] of [[320, 568], [360, 640], [390, 844], [430, 932]] as const) {
      await page.setViewportSize({ width, height });
      const [note, foot] = await Promise.all([page.locator(".b-phone-note").boundingBox(), page.locator(".b-foot").boundingBox()]);
      expect(note!.y + note!.height, `${width} × ${height}`).toBeLessThanOrEqual(foot!.y);
    }
  });
});

test.describe("SOC Sentinel, running on the site", () => {
  test("opens on its day of logs, changing a rule changes what it finds, and there is a way back", async ({ page }) => {
    await openBoard(page, "/#soc-sentinel");
    const wrong: string[] = [], here = new URL(page.url()).origin;
    page.on("pageerror", (e) => wrong.push(String(e)));
    page.on("request", (r) => { if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== here) wrong.push(r.url()); });
    await dialog(page, "soc-sentinel").getByRole("link", { name: "Try it" }).click();
    await expect(page.getByRole("heading", { name: "Somebody broke in today. Can you see who?" })).toBeVisible();
    const incidents = page.getByRole("region", { name: "Incidents" }).getByRole("button", { name: /^Open / });
    await expect(incidents).toHaveCount(7);
    await page.getByRole("button", { name: /Rule/ }).first().click();
    await page.getByLabel("Impossible Travel Geographical Threshold").fill("60");
    await page.getByRole("button", { name: /Dashboard/ }).first().click();
    await expect.poll(() => incidents.count()).toBeLessThan(7);
    await page.getByRole("link", { name: "Back to Faris Studio" }).click();
    await expect(room(page)).toHaveAttribute("data-stage", "lit", { timeout: 15_000 });
    expect(wrong).toEqual([]);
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

  for (const path of ["/", "/#play", "/#cupboard", ...dialogIds.map((id) => `/#${id}`), `/#pc/${arcade[0]!.id}`, "/#stickers/koi", "/everything", ...caseStudyProjects.map((p) => `/projects/${p.slug}`), "/soc-sentinel", "/games/night-shift/index.html", "/nope"]) {
    test(`no WCAG A/AA violations on ${path}`, async ({ browser }) => {
      // Reduced motion shows the final state at once, so contrast is measured on what people read.
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);
      if (path === "/#play") await inView(page, "play");
      else if (path === "/#cupboard") await inView(page, "cupboard");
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
    for (const path of ["/everything", "/soc-sentinel", ...caseStudyProjects.map((p) => `/projects/${p.slug}`)]) expect(sitemap).toContain(path);
    expect((await request.get("/robots.txt")).ok()).toBe(true);
  });

  for (const path of ["/", "/#play", "/#cupboard", "/#stickers", "/#stickers/hikari-riders", "/#pc", `/#pc/${arcade[0]!.id}`, "/#me", "/#life", "/#art", "/#start", "/#contact", "/everything", ...caseStudyProjects.map((p) => `/projects/${p.slug}`), "/soc-sentinel", "/games/night-shift/index.html"]) {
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

test("a changed picture gets a new address, so nobody is shown a saved old one", async ({ page, request }) => {
  const asked = new Set<string>();
  page.on("request", (r) => {
    const url = new URL(r.url());
    const path = url.pathname === "/_next/image" ? url.searchParams.get("url")! : url.pathname + url.search;
    if (/^\/(board|photos|stickers|audio)\//.test(path)) asked.add(path);
  });

  await openBoard(page);
  await Promise.all([page.waitForRequest(/\/audio\//), item(page, "about").click()]);
  for (const path of ["/#me", "/#work", "/#life", "/#art", "/#start", "/#contact", "/#nexus", "/#tahoo", "/#play", "/#pc/nexus", "/#cupboard", "/#stickers/koi"]) {
    await page.goto("about:blank");
    await page.goto(path, { waitUntil: "networkidle" });
  }
  // the pictures here go through the image optimiser, which must accept the stamp
  await page.goto("/everything");
  for (const img of await page.locator("main img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth), { message: (await img.getAttribute("src")) ?? "" }).toBeGreaterThan(0);
  }

  const all = [...asked];
  expect(all.length).toBeGreaterThan(30);
  expect(all.some((p) => p.startsWith("/audio/")), "a sound was asked for").toBe(true);
  expect(all.filter((p) => !/\?v=[0-9a-f]{10}$/.test(p)), "addresses without a stamp").toEqual([]);
  expect(new Set(all.map((p) => p.split("?v=")[1])).size).toBe(1);

  const stamped = all.find((p) => p.startsWith("/board/"))!;
  expect((await request.get(stamped)).headers()["cache-control"]).toContain("immutable");
  expect((await request.get(stamped.split("?")[0]!)).headers()["cache-control"]).toContain("max-age=0");
});
