/**
 * Renders every piece of board art to public/board/*.webp.
 *   node art/render.mjs            all
 *   node art/render.mjs wall desk  only the named ones
 */
import { createRequire } from "node:module";
import { createReadStream, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../public/board");
mkdirSync(out, { recursive: true });

const only = new Set(process.argv.slice(2));
const { pieces } = await import(pathToFileURL(join(here, "pieces.mjs")));
const jobs = pieces.filter((p) => !only.size || only.has(p.name));

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const root = join(here, "..");
const server = createServer((req, res) => {
  const file = join(root, normalize(new URL(req.url, "http://x").pathname));
  res.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  createReadStream(file).on("error", () => { res.statusCode = 404; res.end(); }).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/art/`;

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const work = async (job) => {
  const scale = job.scale ?? (job.html ? 2 : 1);
  const page = await browser.newPage({ deviceScaleFactor: scale, viewport: { width: job.w ?? 800, height: job.h ?? 800 } });
  page.on("pageerror", (e) => console.error(job.name, e.message));
  await page.goto(`${base}stage.html`);
  if (job.module) await page.evaluate((m) => import(m), `./${job.module}`);
  if (job.json) {
    const data = await page.evaluate(`${job.json}`);
    writeFileSync(join(here, `../src/content/${job.name}.json`), `${JSON.stringify(data)}\n`);
    await page.close();
    return console.log(job.name.padEnd(18), "positions");
  }
  let png;
  if (job.draw) {
    const url = await page.evaluate(async (code) => (await new Function(`return (async () => { ${code} })()`)()).toDataURL("image/png"), job.draw);
    png = Buffer.from(url.split(",")[1], "base64");
  } else {
    await page.evaluate((html) => { document.body.innerHTML = html; }, job.html);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
    png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: job.w, height: job.h } });
  }
  if (job.finish) {
    const url = await page.evaluate(async ([src, o]) => (await FINISH(src, o)).toDataURL("image/png"), [`data:image/png;base64,${png.toString("base64")}`, { ...job.finish, scale }]);
    png = Buffer.from(url.split(",")[1], "base64");
  }
  await page.close();
  let img = sharp(png);
  if (job.resize) img = img.resize(job.resize);
  const info = await img.webp({ quality: job.quality ?? 82, alphaQuality: job.alpha ?? 90, effort: 5 }).toFile(join(out, `${job.name}.webp`));
  console.log(job.name.padEnd(18), `${info.width}x${info.height}`, `${(info.size / 1024).toFixed(0)} KB`);
};
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await work(queue.shift()); }));
await browser.close();
server.close();

// Pixel sizes for the page, so every image reserves its space
const sizes = {};
for (const f of readdirSync(out).sort()) {
  const { width, height } = await sharp(join(out, f)).metadata();
  sizes[f.replace(/\.\w+$/, "")] = [width, height];
}
writeFileSync(join(here, "../src/content/board-art.json"), `${JSON.stringify(sizes, null, 2)}\n`);
