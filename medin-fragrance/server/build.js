/* Vercel build: prepares the database, then copies only the files visitors may see into public/ */
import { cpSync, mkdirSync, rmSync } from "node:fs";

if (process.env.DATABASE_URL) {
  const { setup } = await import("./setup.js"), { pool } = await import("./db.js");
  console.log(`database ready, ${await setup()} bottles and sizes added`);
  await pool.end();
} else console.warn("DATABASE_URL is not set: the pages will work, but the shop stays closed.");

rmSync("public", { recursive: true, force: true }); mkdirSync("public");
for (const f of ["index.html", "css", "js", "assets"]) cpSync(f, `public/${f}`, { recursive: true, filter: src => !src.endsWith("demo.js") });
console.log("site copied to public/");
