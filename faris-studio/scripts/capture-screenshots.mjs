// Captures docs/screenshots and the link-preview picture (src/app/opengraph-image.jpg) from a running site.
// Usage: npm run build && npm start   (in one terminal)
//        npm run screenshots          (in another), with BASE_URL to point somewhere else.
// The link-preview picture is part of the build, so build again after running this.
import { chromium, devices } from "@playwright/test";
import { mkdir, rm } from "node:fs/promises";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = new URL("../docs/screenshots/", import.meta.url).pathname;
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const desktop = { viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 };
const phone = devices["iPhone 14"];

async function shoot(options, path, name, { fullPage = false } = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  if (path.startsWith("/#") || path === "/") await page.locator('.b-room[data-stage="lit"]').waitFor();
  await page.waitForTimeout(2500);
  if (fullPage) {
    // Pictures further down load as they come near, so walk down the page once.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((r) => setTimeout(r, 150));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForTimeout(800);
  }
  const png = await page.screenshot({ fullPage });
  await context.close();
  if (name) {
    await sharp(png).webp({ quality: 84 }).toFile(`${out}${name}.webp`);
    console.log("captured", name);
  }
  return png;
}

await shoot(desktop, "/", "01-board");
await shoot(desktop, "/#me", "02-me");
await shoot(desktop, "/#nexus", "03-project");
await shoot(desktop, "/#contact", "04-contact");
await shoot({ ...desktop, deviceScaleFactor: 1 }, "/everything", "05-everything", { fullPage: true });
await shoot({ ...desktop, deviceScaleFactor: 1 }, "/projects/soc-sentinel", "06-case-study", { fullPage: true });
await shoot(phone, "/", "07-board-phone");
await shoot(phone, "/#life", "08-photos-phone");
await shoot(desktop, "/#play", "09-play-room");
await shoot(desktop, "/#pc", "10-game-shelf");
await shoot(desktop, "/#pc/kancil", "12-game-card");
await shoot(phone, "/#pc", "13-game-shelf-phone");
await shoot(phone, "/#play", "11-play-room-phone");
await shoot(desktop, "/#cupboard", "14-cupboard");
await shoot(desktop, "/#stickers/koi", "15-sticker");
await shoot(phone, "/#cupboard", "16-cupboard-phone");
await shoot({ viewport: { width: 860, height: 645 }, deviceScaleFactor: 2 }, "/games/night-shift/index.html", "17-night-shift");

const preview = await shoot({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 }, "/");
await sharp(preview).resize(1200, 630).jpeg({ quality: 86, mozjpeg: true }).toFile(new URL("../src/app/opengraph-image.jpg", import.meta.url).pathname);
console.log("captured link preview");

await browser.close();
