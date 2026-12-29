/* Every address under /api ends up here */
import "../js/rules.js";
import { createHash } from "node:crypto";
import { q, one } from "./db.js";
import { auth } from "./auth.js";
import { payMode, signed, askBill, isPaid, inFull } from "./pay.js";
import { Stop, shopWindow, placeOrder, markPaid, cancelOrder, isFirst, allPromos, sweep } from "./shop.js";
import { guard, claim, routes as admin } from "./admin.js";

const R = globalThis.MedinRules, SITE = process.env.SITE_URL;
const HEAD = { "x-content-type-options": "nosniff", "cache-control": "no-store" };
const json = (body, status = 200, more = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...HEAD, ...more } });
const to = hash => new Response(null, { status: 303, headers: { location: `${SITE}/#${hash}`, ...HEAD } });
const ip = req => req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || "local";

/* A counter per person and action, kept in the database so it holds across servers. Addresses are stored scrambled. */
async function limit(req, what, max, seconds) {
  const key = createHash("sha256").update(`${what}|${ip(req)}|${process.env.BETTER_AUTH_SECRET}`).digest("base64url");
  const r = await one(`insert into tries (key, count, until) values ($1, 1, now() + make_interval(secs => $2))
    on conflict (key) do update set count = case when tries.until < now() then 1 else tries.count + 1 end, until = case when tries.until < now() then excluded.until else tries.until end returning count`, [key, seconds]);
  if (r.count > max) throw new Stop(429, "slow");
}

async function body(req, max = 20_000) {
  if (req.headers.get("origin") !== SITE) throw new Stop(403, "origin");
  if (!(req.headers.get("content-type") || "").startsWith("application/json")) throw new Stop(415, "json");
  const text = await req.text(); if (text.length > max) throw new Stop(413, "large");
  try { const b = JSON.parse(text); if (b && typeof b === "object") return b; } catch { /* falls through */ }
  throw new Stop(400, "json");
}
const member = async req => { const s = await auth.api.getSession({ headers: req.headers }); if (!s) throw new Stop(401, "login"); return s.user; };
const mine = o => ({ id: +o.id, status: o.status, items: o.items, sub: o.sub, off: o.off, delivery: o.delivery, total: o.total, promo_name: o.promo_name, tracking: o.tracking, address: o.address, created_at: o.created_at, pay: o.status === "pending" ? o.bill_url : null });

const shop = {
  /* Vercel may keep this for 15 seconds; browsers always ask again. ?now=… skips even that. */
  "GET shop": async (req, url) => json(await shopWindow(), 200, url.searchParams.has("now") ? {} : { "vercel-cdn-cache-control": "max-age=15" }),

  "GET me": async req => {
    const s = await auth.api.getSession({ headers: req.headers });
    if (!s) return json({ user: null });
    const last = await one("select name, phone, address from orders where user_id = $1 and status <> 'cancelled' order by id desc limit 1", [s.user.id]);
    return json({ user: { name: s.user.name, email: s.user.email, role: s.user.role, news: s.user.news, twoStep: !!s.user.twoFactorEnabled }, first: await isFirst(s.user.id, last?.phone), last: last || null });
  },

  "GET orders": async req => { const u = await member(req); await sweep(); return json((await q("select * from orders where user_id = $1 and (status <> 'cancelled' or paid_at is not null) order by id desc limit 50", [u.id])).map(mine)); },
  "POST orders": async req => { const u = await member(req); await limit(req, "order", 20, 3600); return json(await placeOrder(u, await body(req))); },

  "POST code": async req => {
    await limit(req, "code", 15, 600);
    const { code } = await body(req), p = (await allPromos()).find(x => x.code && x.code.toUpperCase() === String(code || "").trim().toUpperCase() && R.live(x));
    if (!p) throw new Stop(404, "unknown");
    const { used, max, ...open } = p; return json(open);
  },

  /* HitPay's own server tells us the money arrived. It also reports payments from outside this shop, such as a pop-up booth: those are ignored. */
  "POST pay/callback": async req => {
    const raw = Buffer.from(await req.arrayBuffer());
    if (raw.length > 200_000) throw new Stop(413, "large");
    if (!signed(raw, req.headers.get("hitpay-signature"))) throw new Stop(403, "signature");
    let b; try { b = JSON.parse(raw.toString("utf8")); } catch { throw new Stop(400, "json"); }
    const o = isPaid(b) && await one("select id, total from orders where bill = $1", [String(b.id)]);
    if (!o) return json({ ok: true });
    if (!inFull(b, o.total)) { console.error(`order M${o.id}: paid amount does not match`); throw new Stop(409, "amount"); }
    await markPaid(o.id);
    return json({ ok: true });
  },

  /* The customer's browser comes back from the payment page */
  "GET pay/return": async (req, url) => {
    const o = await one("select id, status, total, bill from orders where bill = $1", [url.searchParams.get("reference") || ""]);
    if (!o) return to("account");
    if (["paid", "packed", "shipped"].includes(o.status)) return to(`thanks-${o.id}`);
    const b = await limit(req, "return", 30, 600).then(() => askBill(o.bill)).catch(e => { console.error(`order M${o.id}: ${e.message}`); return null; });
    if (isPaid(b) && inFull(b, o.total)) { await markPaid(o.id); return to(`thanks-${o.id}`); }
    /* Some banks take a few minutes, so the account page shows the order as waiting until HitPay confirms it */
    return to(!b || isPaid(b) || (b.status === "pending" && url.searchParams.get("status") === "completed") ? "account" : "unpaid");
  },

  /* A pretend payment page for trying the shop on your own computer */
  "GET pay/test": async (req, url) => {
    if (payMode() !== "test") throw new Stop(404, "none");
    const id = parseInt(url.searchParams.get("order"), 10) || 0, u = await member(req), o = await one("select id, total from orders where id = $1 and user_id = $2 and status = 'pending'", [id, u.id]);
    if (!o) return to("account");
    if (url.searchParams.get("do") === "pay") { await markPaid(o.id); return to(`thanks-${o.id}`); }
    if (url.searchParams.get("do") === "no") { await cancelOrder(o.id); return to("unpaid"); }
    return new Response(`<!DOCTYPE html><meta name="viewport" content="width=device-width"><title>Test payment</title><body style="font:18px system-ui;padding:10vh 24px;text-align:center"><h1>Test payment</h1><p>Order M${o.id}, ${R.rm(o.total)}. No money moves.</p><p><a id="pay" href="?order=${o.id}&do=pay">Pay</a> &nbsp; <a id="no" href="?order=${o.id}&do=no">Cancel</a></p>`, { headers: { "content-type": "text/html; charset=utf-8", ...HEAD } });
  }
};

export async function handle(req) {
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  try {
    if (path.startsWith("auth/")) return await auth.handler(req);
    if (req.method === "GET" && path.startsWith("files/")) {
      const id = path.slice(6), f = /^[0-9a-f-]{36}$/.test(id) && await one("select type, data from files where id = $1", [id]);
      if (!f) throw new Stop(404, "none");
      return new Response(f.data, { headers: { "content-type": f.type, "content-disposition": "inline", "content-security-policy": "default-src 'none'", "x-content-type-options": "nosniff", "cache-control": "public, max-age=31536000, immutable" } });
    }
    if (path === "admin/claim" && req.method === "POST") { await limit(req, "claim", 6, 3600); return json(await claim(req, await body(req))); }
    if (path.startsWith("admin/")) {
      const run = admin[`${req.method} ${path.slice(6)}`]; if (!run) throw new Stop(404, "none");
      const me = await guard(req);
      return json(await run(req.method === "GET" ? null : await body(req, 3_800_000), me));
    }
    const run = shop[`${req.method} ${path}`];
    if (!run) throw new Stop(404, "none");
    return await run(req, url);
  } catch (e) {
    if (e instanceof Stop) return json({ error: e.message, ...e.more }, e.status);
    console.error(`${req.method} /api/${path}:`, e);
    return json({ error: "server" }, 500);
  }
}
