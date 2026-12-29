/* Prepares the database. Safe to run again: it never overwrites prices, stock or promotions you have changed. */
import "../js/rules.js";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { getMigrations } from "better-auth/db/migration";
import { pool, q, one } from "./db.js";
import { auth } from "./auth.js";

const here = f => new URL(f, import.meta.url);
export function siteContent() { const box = { window: {} }; runInNewContext(readFileSync(here("../js/content.js"), "utf8"), box); return JSON.parse(JSON.stringify(box.window.MEDIN)); }

export async function setup() {
  await (await getMigrations(auth.options)).runMigrations();
  await pool.query(readFileSync(here("./schema.sql"), "utf8"));
  /* A scent the database already knows is left alone, so a size deleted in the admin stays deleted */
  const M = siteContent(), known = new Set((await q("select distinct slug from skus")).map(k => k.slug)), skus = globalThis.MedinRules.startingSkus(M).filter(k => !known.has(k.slug));
  let added = 0;
  for (const k of skus) added += (await q("insert into skus (sku, slug, series, size, price, stock, pos) values ($1, $2, $3, $4, $5, $6, $7) on conflict do nothing returning sku", [k.sku, k.slug, k.series, k.size, k.price, k.stock, k.pos])).length;
  const names = Object.fromEntries(M.products.map(p => [p.slug, p.name]));
  await q("insert into settings (key, value) values ('names', $1) on conflict (key) do update set value = $1", [JSON.stringify(names)]);
  if (!await one("select 1 from settings where key = 'ship'")) {
    const w = M.shop.start;
    await q("insert into settings (key, value) values ('ship', $1), ('open', 'false')", [JSON.stringify(w.ship)]);
    for (const p of w.promos) await q("insert into promos (name, text, kind, value, scope, first, active, popup, look) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)", [JSON.stringify(p.name), JSON.stringify(p.text), p.kind, p.value, JSON.stringify(p.scope), p.first, p.active, p.popup, p.look]);
  }
  return added;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) { console.log(`database ready, ${await setup()} bottles and sizes added`); await pool.end(); }
