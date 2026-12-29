/* Catalogue, orders and stock */
import "../js/rules.js";
import { q, one, tx } from "./db.js";
import { makeBill, dropBill, askBill, isPaid, inFull, payMode } from "./pay.js";
import { mailPaid, mailTeam } from "./mail.js";

const R = globalThis.MedinRules;
export const HOLD_MINUTES = 60;                 // how long an unpaid order keeps its bottles
const KEEP = "('paid', 'packed', 'shipped')";

export class Stop extends Error { constructor(status, code, more = {}) { super(code); this.status = status; this.more = more; } }

const PROMO = `select p.id, p.name, p.text, p.kind, p.value, p.scope, p.code, p.first, p.min, p.max, p.starts, p.ends, p.active, p.popup, p.look, p.picture,
  (select count(*) from orders o where o.promo = p.id and o.status <> 'cancelled')::int as used from promos p`;
export const allPromos = c => q(`${PROMO} order by p.created_at desc`, [], c);
export const settings = async c => Object.fromEntries((await q("select key, value from settings", [], c)).map(r => [r.key, r.value]));

/* What every visitor may see. Codes stay secret and exact stock numbers are not shown above 5. */
export async function shopWindow() {
  await sweep();
  const [skus, scents, promos, set] = await Promise.all([q("select sku, slug, series, size, price, stock, pos from skus where not hidden order by pos, size"), q("select slug, data from scents"), allPromos(), settings()]);
  return {
    skus: skus.map(k => ({ ...k, stock: k.stock === null ? null : Math.min(6, Math.max(0, k.stock)) })), scents,
    promos: promos.filter(p => !p.code && R.live(p)).map(({ used, max, active, ...p }) => ({ ...p, active: true })),
    ship: set.ship, business: set.business || null, open: !!set.open && payMode() !== "off"
  };
}

const putBack = (items, c) => Promise.all(items.map(i => c.query("update skus set stock = stock + $2 where sku = $1 and stock is not null", [i.sku, i.qty])));

/* Unpaid orders let go of their bottles after an hour. HitPay is asked first, in case its message about a payment never arrived. */
export async function sweep() {
  await q("delete from tries where until < now()");
  const due = await q("select id, total, bill from orders where status = 'pending' and created_at < now() - make_interval(mins => $1) order by id limit 10", [HOLD_MINUTES]);
  if (!due.length) return;
  await Promise.all(due.map(async o => { const b = await askBill(o.bill).catch(e => { console.warn(e.message); return null; }); if (isPaid(b) && inFull(b, o.total)) await markPaid(o.id); }));
  const old = await tx(async c => {
    const rows = await q("update orders set status = 'cancelled' where id in (select id from orders where status = 'pending' and id = any($1) for update skip locked) returning items, bill", [due.map(o => o.id)], c);
    for (const o of rows) await putBack(o.items, c);
    return rows;
  });
  await Promise.all(old.map(o => dropBill(o.bill)));
}

export const isFirst = async (userId, phone, c) => !(await one(`select 1 from orders where (user_id = $1 or ($2 <> '' and phone = $2)) and status in ${KEEP} limit 1`, [userId, phone || ""], c));

const text = (v, max, code) => { const s = String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim(); if (!s || s.length > max) throw new Stop(400, code); return s; };

export async function placeOrder(user, body) {
  await sweep();
  const a = body.address || {};
  const name = text(body.name, 80, "name"), phone = R.phone(body.phone), line = text(a.line, 200, "address"), city = text(a.city, 60, "city");
  if (!phone) throw new Stop(400, "phone");
  if (!/^\d{5}$/.test(a.postcode || "")) throw new Stop(400, "postcode");
  if (!R.STATES.includes(a.state)) throw new Stop(400, "state");
  const note = String(body.note || "").slice(0, 300), want = new Map();
  for (const l of Array.isArray(body.lines) ? body.lines.slice(0, 60) : []) if (typeof l?.sku === "string" && Number.isInteger(l.qty) && l.qty > 0) want.set(l.sku, Math.min(R.MAX_EACH, (want.get(l.sku) || 0) + l.qty));
  if (!want.size) throw new Stop(400, "empty");

  const made = await tx(async c => {
    /* One unpaid order at a time: starting again replaces the last one */
    const stale = await q("update orders set status = 'cancelled' where user_id = $1 and status = 'pending' returning items, bill", [user.id], c);
    for (const o of stale) await putBack(o.items, c);

    const set = await settings(c); if (!set.open) throw new Stop(503, "closed");
    const skus = await q("select k.sku, k.slug, k.series, k.size, k.price, k.stock, k.hidden from skus k where k.sku = any($1) order by k.sku for update", [[...want.keys()]], c);
    const short = [...want].filter(([sku, n]) => { const k = skus.find(x => x.sku === sku); return !k || k.hidden || (k.stock !== null && k.stock < n); }).map(([sku]) => ({ sku, left: skus.find(x => x.sku === sku && !x.hidden)?.stock ?? 0 }));
    if (short.length) throw new Stop(409, "stock", { short });

    const known = await scentNames(c);
    const lines = skus.map(k => ({ ...k, qty: want.get(k.sku) }));
    const sum = R.total({ lines, promos: await allPromos(c), code: String(body.code || "").slice(0, 40), first: await isFirst(user.id, phone, c), ship: set.ship, state: a.state });
    if (sum.total !== body.expect) throw new Stop(409, "changed", { total: sum.total, off: sum.off, delivery: sum.delivery, sub: sum.sub, first: sum.promo?.first || false });

    for (const l of lines) await c.query("update skus set stock = stock - $2, updated_at = now() where sku = $1 and stock is not null", [l.sku, l.qty]);
    const items = lines.map(l => ({ sku: l.sku, slug: l.slug, name: known[l.slug] || l.slug, size: l.size, price: l.price, qty: l.qty }));
    const order = await one(`insert into orders (user_id, status, items, sub, off, delivery, total, promo, promo_name, email, name, phone, address, note)
      values ($1, 'pending', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning *`,
      [user.id, JSON.stringify(items), sum.sub, sum.off, sum.delivery, sum.total, sum.promo?.id ?? null, sum.promo ? JSON.stringify(sum.promo.name) : null, user.email, name, phone, JSON.stringify({ line, city, postcode: a.postcode, state: a.state }), note], c);
    return { order, stale };
  });
  made.stale.forEach(o => dropBill(o.bill));

  const { order } = made;
  if (!order.total) { await markPaid(order.id); return { id: order.id, url: null }; }
  try {
    const bill = await makeBill(order, HOLD_MINUTES);
    await q("update orders set bill = $2, bill_url = $3 where id = $1", [order.id, bill.id, bill.url]);
    return { id: order.id, url: bill.url };
  } catch (e) {
    console.error("payment page failed:", e.message);
    await cancelOrder(order.id);
    throw new Stop(502, "gateway");
  }
}

/* Safe to call twice: HitPay tells us itself, and we ask it when the customer comes back */
export async function markPaid(id) {
  const o = await tx(async c => {
    const was = await one("select status, items from orders where id = $1 for update", [id], c);
    if (!was || !["pending", "cancelled"].includes(was.status)) return null;
    const late = was.status === "cancelled";
    if (late) for (const i of was.items) await c.query("update skus set stock = greatest(0, stock - $2) where sku = $1 and stock is not null", [i.sku, i.qty]);
    return one("update orders set status = 'paid', paid_at = now(), late = $2 where id = $1 returning *", [id, late], c);
  });
  if (o) await Promise.all([mailPaid(o), mailTeam(o)]);
  return o;
}

export async function cancelOrder(id) {
  const o = await tx(async c => {
    const was = await one("select status, items, bill from orders where id = $1 for update", [id], c);
    if (!was || was.status === "cancelled" || was.status === "shipped") return null;
    await putBack(was.items, c);
    await c.query("update orders set status = 'cancelled' where id = $1", [id]);
    return was;
  });
  if (o?.status === "pending") await dropBill(o.bill);
  return o;
}

/* Scent names come from the admin first, then from the list stored when the shop was set up */
let base = null;
export async function scentNames(c) {
  base ||= (await one("select value from settings where key = 'names'", [], c))?.value || {};
  const own = await q("select slug, data->>'name' as name from scents", [], c);
  return { ...base, ...Object.fromEntries(own.filter(x => x.name).map(x => [x.slug, x.name])) };
}
