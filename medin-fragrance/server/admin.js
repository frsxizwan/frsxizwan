/* The admin: only for people with the admin role, a second login step, and a login less than 12 hours old */
import { timingSafeEqual, createHash } from "node:crypto";
import { q, one, tx } from "./db.js";
import { auth } from "./auth.js";
import { Stop, allPromos, settings, cancelOrder } from "./shop.js";
import { mailShipped, mailReady } from "./mail.js";
import { payMode } from "./pay.js";

const HOURS = 12;
const log = (who, what, detail, c) => q("insert into audit (who, what, detail) values ($1, $2, $3)", [who, what, JSON.stringify(detail ?? null)], c);
const bad = field => { throw new Stop(400, "field", { field }); };
const int = (v, lo, hi, f) => Number.isInteger(v) && v >= lo && v <= hi ? v : bad(f);
const str = (v, max, f, need = true) => { const s = String(v ?? "").trim(); return (need && !s) || s.length > max ? bad(f) : s; };
const both = (v, max, f, need = true) => ({ en: str(v?.en, max, f, need), ms: str(v?.ms || v?.en, max, f, need) });
const when = (v, f) => { if (!v) return null; const d = new Date(v); return isNaN(d) ? bad(f) : d.toISOString(); };
const SLUG = /^[a-z0-9][a-z0-9-]{1,40}$/, SKU = /^[A-Z0-9][A-Z0-9-]{2,40}$/;
const same = (a, b) => { const h = x => createHash("sha256").update(String(x)).digest(); return timingSafeEqual(h(a), h(b)); };

export async function guard(req) {
  const s = await auth.api.getSession({ headers: req.headers });
  if (!s) throw new Stop(401, "login");
  if (s.user.role !== "admin") throw new Stop(403, "claim");
  if (!s.user.twoFactorEnabled) throw new Stop(403, "twostep");
  if (Date.now() - new Date(s.session.createdAt) > HOURS * 3600_000) throw new Stop(401, "again");
  return s.user;
}

/* First time only: a listed email plus the one-time code turns a normal account into an admin */
export async function claim(req, body) {
  const s = await auth.api.getSession({ headers: req.headers });
  if (!s) throw new Stop(401, "login");
  const list = (process.env.ADMIN_EMAILS || "").toLowerCase().split(",").map(x => x.trim()).filter(Boolean), code = process.env.SETUP_CODE || "";
  if (code.length < 12 || !list.includes(s.user.email.toLowerCase()) || !same(body.code || "", code)) throw new Stop(403, "code");
  await q(`update "user" set role = 'admin' where id = $1`, [s.user.id]);
  await log(s.user.email, "became an admin");
  return { ok: true };
}

export const routes = {
  "GET all": async () => {
    const [skus, scents, promos, orders, set, month, members, audit] = await Promise.all([
      q("select sku, slug, series, size, price, stock, hidden, pos from skus order by pos, size"), q("select slug, data from scents"), allPromos(),
      q("select id, status, items, sub, off, delivery, total, promo_name, email, name, phone, address, note, tracking, late, created_at, paid_at from orders where status <> 'pending' and not (status = 'cancelled' and paid_at is null) order by id desc limit 300"),
      settings(), one("select count(*)::int as n, coalesce(sum(total), 0)::int as total from orders where status in ('paid', 'packed', 'shipped') and paid_at >= date_trunc('month', now() at time zone 'Asia/Kuala_Lumpur') at time zone 'Asia/Kuala_Lumpur'"), one(`select count(*)::int as n, count(*) filter (where news)::int as news from "user" where role <> 'admin'`), q("select who, what, detail, at from audit order by id desc limit 40")
    ]);
    const rest = { ship: set.ship, open: !!set.open, business: set.business || null };
    return { skus, scents, promos, orders, settings: rest, month, members, audit, ready: { pay: payMode(), mail: mailReady() } };
  },

  "POST sku": async (b, me) => {
    const k = { sku: str(b.sku, 41, "sku").toUpperCase(), slug: str(b.slug, 41, "slug"), series: str(b.series, 41, "series"), size: str(b.size, 20, "size"), price: int(b.price, 0, 10_000_000, "price"), stock: b.stock === null ? null : int(b.stock, 0, 100_000, "stock"), hidden: !!b.hidden };
    if (!SKU.test(k.sku)) bad("sku"); if (!SLUG.test(k.slug)) bad("slug"); if (!SLUG.test(k.series)) bad("series");
    await tx(async c => {
      const was = b.was ? await one("select * from skus where sku = $1 for update", [b.was], c) : null;
      if (b.was && !was) throw new Stop(404, "gone");
      if (k.sku !== b.was && await one("select 1 from skus where sku = $1", [k.sku], c)) bad("sku-taken");
      if (was) await c.query("update skus set sku = $2, size = $3, price = $4, stock = $5, hidden = $6, updated_at = now() where sku = $1", [b.was, k.sku, k.size, k.price, k.stock, k.hidden]);
      else await c.query("insert into skus (sku, slug, series, size, price, stock, hidden, pos) values ($1, $2, $3, $4, $5, $6, $7, coalesce((select max(pos) from skus where slug = $2), (select coalesce(max(pos), 0) + 10 from skus)))", [k.sku, k.slug, k.series, k.size, k.price, k.stock, k.hidden]);
      await log(me.email, was ? "changed a product" : "added a product", was ? { sku: k.sku, from: { price: was.price, stock: was.stock, hidden: was.hidden }, to: { price: k.price, stock: k.stock, hidden: k.hidden } } : k, c);
    });
    return { ok: true };
  },

  "POST sku-delete": async (b, me) => {
    await tx(async c => {
      const k = await one("select sku, slug from skus where sku = $1 for update", [str(b.sku, 41, "sku")], c);
      if (!k) throw new Stop(404, "gone");
      if ((await one("select count(*)::int as n from skus where slug = $1", [k.slug], c)).n < 2) bad("last-size");
      await c.query("delete from skus where sku = $1", [k.sku]); await log(me.email, "deleted a size", k, c);
    });
    return { ok: true };
  },

  "POST series": async (b, me) => {
    const price = int(b.price, 0, 10_000_000, "price"), series = str(b.series, 41, "series");
    const rows = await q("update skus set price = $2, updated_at = now() where series = $1 and ($3 = '' or size = $3) returning sku", [series, price, String(b.size || "")]);
    await log(me.email, "changed a whole series", { series, price, count: rows.length });
    return { count: rows.length };
  },

  "POST scent": async (b, me) => {
    const slug = str(b.slug, 41, "slug"), d = b.data || {};
    if (!SLUG.test(slug)) bad("slug");
    const pics = Object.fromEntries(Object.entries(d.pics || {}).filter(([k, v]) => ["tube", "art", "scene", "bottle"].includes(k) && /^[0-9a-f-]{36}$/.test(v)));
    const data = {
      name: str(d.name, 80, "name"), series: str(d.series, 41, "series"), type: str(d.type, 40, "type", false), style: ["female", "male", "unisex"].includes(d.style) ? d.style : bad("style"),
      color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : "#D8281F", notes: (Array.isArray(d.notes) ? d.notes : []).slice(0, 12).map(n => str(n, 40, "notes")), text: both(d.text, 600, "text"), quote: str(d.quote, 300, "quote", false), pics, own: !!d.own
    };
    if (!data.notes.length) bad("notes");
    if (data.own && !pics.tube) bad("picture");
    await q("insert into scents (slug, data) values ($1, $2) on conflict (slug) do update set data = $2, updated_at = now()", [slug, JSON.stringify(data)]);
    await log(me.email, "saved a scent", { slug, name: data.name });
    return { ok: true };
  },

  /* A scent you added disappears with its sizes; a scent from content.js goes back to its original text and pictures */
  "POST scent-delete": async (b, me) => {
    const row = await one("delete from scents where slug = $1 returning data", [str(b.slug, 41, "slug")]);
    if (!row) throw new Stop(404, "gone");
    if (row.data.own) await q("delete from skus where slug = $1", [b.slug]);
    await log(me.email, row.data.own ? "deleted a scent" : "undid the changes to a scent", { slug: b.slug });
    return { ok: true };
  },

  "GET news": async (b, me) => { await log(me.email, "copied the news list"); return (await q(`select email from "user" where news and role <> 'admin' order by email`)).map(x => x.email); },

  "POST promo": async (b, me) => {
    const kind = ["percent", "amount", "shipping"].includes(b.kind) ? b.kind : bad("kind");
    const p = [both(b.name, 80, "name"), both(b.text, 300, "text", false), kind, kind === "percent" ? int(b.value, 1, 100, "value") : kind === "amount" ? int(b.value, 1, 10_000_000, "value") : 0,
      (Array.isArray(b.scope) ? b.scope : []).slice(0, 200).map(x => SLUG.test(String(x).replace(/^series:/, "")) ? x : bad("scope")), b.code ? (/^[A-Z0-9-]{3,24}$/.test(String(b.code).toUpperCase()) ? String(b.code).toUpperCase() : bad("code")) : null,
      !!b.first, int(b.min || 0, 0, 10_000_000, "min"), b.max ? int(b.max, 1, 1_000_000, "max") : null, when(b.starts, "starts"), when(b.ends, "ends"), !!b.active, !!b.popup, /^[a-z]{3,12}$/.test(b.look) ? b.look : "hibiscus", /^[0-9a-f-]{36}$/.test(b.picture || "") ? b.picture : null];
    if (p[9] && p[10] && p[9] >= p[10]) bad("ends");
    const args = p.map((v, i) => [0, 1, 4].includes(i) ? JSON.stringify(v) : v);
    if (args[5] && await one("select 1 from promos where upper(code) = $1 and id::text <> $2", [args[5], b.id || ""])) bad("code-taken");
    const cols = "name, text, kind, value, scope, code, first, min, max, starts, ends, active, popup, look, picture".split(", ");
    const row = b.id ? await one(`update promos set ${cols.map((x, i) => `${x} = $${i + 1}`).join(", ")} where id = $16 returning id`, [...args, b.id]) : await one(`insert into promos (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")}) returning id`, args);
    if (!row) throw new Stop(404, "gone");
    await log(me.email, b.id ? "changed a promotion" : "added a promotion", { name: p[0].en, kind, value: p[3], active: p[11] });
    return row;
  },

  "POST promo-delete": async (b, me) => {
    const row = await one("delete from promos where id = $1 returning name", [str(b.id, 36, "id")]);
    if (!row) throw new Stop(404, "gone");
    await log(me.email, "deleted a promotion", { name: row.name.en });
    return { ok: true };
  },

  "POST order": async (b, me) => {
    const id = int(b.id, 1, 1e12, "id"), to = b.status;
    if (to === "cancelled") { if (!await cancelOrder(id)) throw new Stop(409, "status"); }
    else {
      const from = { packed: ["paid"], shipped: ["paid", "packed", "shipped"], paid: ["packed"] }[to]; if (!from) bad("status");
      const o = await one("update orders set status = $2, tracking = $3 where id = $1 and status = any($4) returning *", [id, to, str(b.tracking, 60, "tracking", false), from]);
      if (!o) throw new Stop(409, "status");
      if (to === "shipped") await mailShipped(o);
    }
    await log(me.email, `marked order M${id} as ${to}`);
    return { ok: true };
  },

  "POST settings": async (b, me) => {
    const put = (k, v) => q("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = $2", [k, JSON.stringify(v)]);
    if (b.ship) await put("ship", { west: int(b.ship.west, 0, 1_000_000, "west"), east: int(b.ship.east, 0, 1_000_000, "east"), free: int(b.ship.free || 0, 0, 10_000_000, "free") });
    if (b.business) await put("business", { name: str(b.business.name, 120, "business"), number: str(b.business.number, 60, "number"), address: str(b.business.address, 300, "place") });
    if ("open" in b) await put("open", !!b.open);
    await log(me.email, "changed the settings", b);
    return { ok: true };
  },

  "POST file": async (b, me) => {
    const m = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec(b.data || ""), data = m && Buffer.from(m[2], "base64");
    if (!data || data.length > 2_500_000) bad("picture");
    const type = data.subarray(0, 4).toString("latin1") === "RIFF" && data.subarray(8, 12).toString("latin1") === "WEBP" ? "webp" : data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff ? "jpeg" : data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png" : bad("picture");
    const f = await one("insert into files (type, data) values ($1, $2) returning id", [`image/${type}`, data]);
    await log(me.email, "uploaded a picture", { id: f.id });
    return f;
  }
};
