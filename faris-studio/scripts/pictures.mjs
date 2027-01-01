/**
 * Makes smaller copies (AVIF) of the heavy pictures: the front of the sticker cupboard, and every sticker of 100 KB or more.
 * A browser takes the copy that fits its screen, see src/components/board/sized-picture.tsx.
 *
 * Runs by itself before `npm run dev` and `npm run build`, and only makes what is missing or whose picture has changed.
 * After changing one of those pictures, run `npm run pictures` and commit the new copies, so the next build has nothing to do.
 * With --check it makes nothing, and fails when there is something to make.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const check = process.argv.includes("--check");
/** In bytes. Below this a copy saves next to nothing. */
const HEAVY = 100_000;
/** Of the width of the original: for a computer, for a phone or a very sharp screen, and for the largest ones. */
const SCALES = { board: [0.5, 0.85, 1], stickers: [0.38, 0.71, 1] };
/** At this quality a copy cannot be told from the original. `effort` only costs time. */
const SHARP = { quality: 80, effort: 4, chromaSubsampling: "4:4:4" };
/** A few kilobytes of the cupboard to look at while the real one is on its way. */
const BLUR = { scale: 0.1, quality: 45 };

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), home = join(root, "public"), list = join(root, "src/content/picture-sizes.json");
const files = [
  ...readdirSync(join(home, "board")).filter((f) => /^cupboard-(panel|left|middle|right)\.webp$/.test(f)).map((f) => `board/${f}`),
  ...readdirSync(join(home, "stickers")).filter((f) => f.endsWith(".webp")).map((f) => `stickers/${f}`),
].sort();

const before = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : {}, after = {}, jobs = [], wanted = new Set();
for (const file of files) {
  const data = readFileSync(join(home, file)), { width, height } = await sharp(data).metadata();
  if (data.length < HEAVY) continue;
  const copy = (w) => join(home, dirname(file), "sizes", `${file.slice(file.indexOf("/") + 1, -5)}-${w}.avif`);
  const scales = SCALES[dirname(file)], from = createHash("sha256").update(JSON.stringify([scales, SHARP, BLUR])).update(data).digest("hex").slice(0, 16);
  const blur = file.startsWith("board/") ? Math.round(width * BLUR.scale) : undefined, widths = scales.map((s) => Math.round(width * s));
  after[`/${file}`] = { from, blur, widths };
  for (const w of blur ? [blur, ...widths] : widths) {
    wanted.add(copy(w));
    if (before[`/${file}`]?.from === from && existsSync(copy(w))) continue;
    jobs.push({ pixels: w * w * (height / width), run: () => sharp(data).resize({ width: w }).avif(w === blur ? { ...SHARP, quality: BLUR.quality } : SHARP).toFile(copy(w)) });
  }
}

if (check) {
  if (jobs.length) console.error(`${jobs.length} smaller copies of pictures are missing or out of date: run npm run pictures`);
  process.exit(jobs.length ? 1 : 0);
}

for (const dir of ["board", "stickers"]) {
  const sizes = join(home, dir, "sizes");
  mkdirSync(sizes, { recursive: true });
  for (const f of readdirSync(sizes)) if (!wanted.has(join(sizes, f))) rmSync(join(sizes, f));
}
if (jobs.length) {
  // the largest first, four at a time
  jobs.sort((a, b) => b.pixels - a.pixels);
  const total = jobs.length;
  await Promise.all(Array.from({ length: 4 }, async () => { for (let job; (job = jobs.shift()); ) await job.run(); }));
  console.log(`${total} smaller copies of pictures are in public/board/sizes and public/stickers/sizes`);
}
const text = `{\n${Object.entries(after).map(([path, made]) => `  ${JSON.stringify(path)}: ${JSON.stringify(made)}`).join(",\n")}\n}\n`;
// written last: a run that was stopped halfway starts again
if (!existsSync(list) || readFileSync(list, "utf8") !== text) writeFileSync(list, text);
