/* npm test   (needs an empty Postgres database in TEST_DATABASE_URL; everything in it is wiped) */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createHmac, randomUUID } from "node:crypto";

const SITE = "https://shop.test", SALT = "webhook-salt";
Object.assign(process.env, { DATABASE_URL: process.env.TEST_DATABASE_URL, SITE_URL: SITE, BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret-1234", ADMIN_EMAILS: "boss@shop.test, second@shop.test", SETUP_CODE: "open-sesame-2026", HITPAY_KEY: "k", HITPAY_SALT: SALT, RESEND_API_KEY: "", TEST_PAY: "" });
const bills = new Map(); let gatewayUp = true, ipn = 1;
/* A stand-in for HitPay's API */
const hitpay = createServer(async (req, res) => {
  let b = ""; for await (const c of req) b += c;
  const id = req.url.split("/")[2], bill = bills.get(id);
  if (!gatewayUp || req.headers["x-business-api-key"] !== "k" || !req.url.startsWith("/payment-requests")) { res.writeHead(500); return res.end("down"); }
  if (id && !bill) { res.writeHead(404); return res.end("{}"); }
  if (req.method === "GET") return res.end(JSON.stringify(bill));
  if (req.method === "DELETE") { if (bill.status === "completed") { res.writeHead(422); return res.end("{}"); } bill.status = "inactive"; return res.end(JSON.stringify({ success: true })); }
  const made = { ...Object.fromEntries(new URLSearchParams(b)), id: randomUUID(), status: "pending" }; made.currency = made.currency.toLowerCase(); made.url = `https://pay.test/${made.id}`; bills.set(made.id, made); res.writeHead(201); res.end(JSON.stringify(made));
});
let handle, db, setup, R;

const browser = () => {
  const jar = {}, ip = `10.0.0.${ipn++}`;
  const go = async (path, body, { origin = SITE, method, type = "application/json", more = {} } = {}) => {
    const r = await handle(new Request(`${SITE}/api/${path}`, { method: method || (body ? "POST" : "GET"), headers: { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; "), "x-real-ip": ip, ...(body && { "content-type": type, origin }), ...more }, body: body && (typeof body === "string" ? body : JSON.stringify(body)) }));
    for (const c of r.headers.getSetCookie()) { const [kv] = c.split(";"), i = kv.indexOf("="); jar[kv.slice(0, i)] = kv.slice(i + 1); go.cookie = c; }
    const text = await r.text(); let data = text; try { data = JSON.parse(text); } catch { /* not json */ }
    return { status: r.status, data, headers: r.headers };
  };
  go.jar = jar; return go;
};
const join = async (go, email, more = {}) => go("auth/sign-up/email", { name: "Aina", email, password: "correct horse 9", ...more });
const address = { line: "12 Jalan Setapak", city: "Kuala Lumpur", postcode: "53000", state: "Kuala Lumpur" };
const order = (lines, expect, more = {}) => ({ name: "Aina", phone: "012-345 6789", address, lines, expect, ...more });
const callback = (id, sen, { status = "completed", currency = "MYR", sig } = {}) => { const text = JSON.stringify({ id, name: "Aina é", amount: (sen / 100).toFixed(2), currency, status, reference_number: bills.get(id)?.reference_number, payments: [] }); return browser()("pay/callback", text, { origin: "https://hitpay.test", more: { "hitpay-signature": sig || createHmac("sha256", SALT).update(text).digest("hex"), "hitpay-event-type": "completed", "hitpay-event-object": "payment_request" } }); };
const billOf = o => o.data.url.split("/").pop(), back = async (g, reference, status = "completed") => (await g(`pay/return?reference=${reference}&status=${status}`)).headers.get("location").split("#")[1];
const stock = async sku => (await db.one("select stock from skus where sku = $1", [sku])).stock;
const totp = secret => { const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = ""; for (const c of secret) bits += abc.indexOf(c).toString(2).padStart(5, "0"); const key = Buffer.from(bits.match(/.{8}/g).map(x => parseInt(x, 2))), t = Buffer.alloc(8); t.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000))); const h = createHmac("sha1", key).update(t).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0"); };

before(async () => {
  await new Promise(r => hitpay.listen(0, r)); process.env.HITPAY_API = `http://localhost:${hitpay.address().port}`;
  db = await import("../server/db.js"); await db.pool.query("drop schema public cascade; create schema public");
  ({ setup } = await import("../server/setup.js")); assert.equal(await setup(), 146); assert.equal(await setup(), 0);
  await db.q("delete from skus where sku = 'MF-SJA-MEGAT-30'"); assert.equal(await setup(), 0, "a deleted size stays deleted");
  ({ handle } = await import("../server/app.js")); R = globalThis.MedinRules;
});
after(async () => { hitpay.close(); await db.pool.end(); });

test("the shop starts closed and refuses orders until it is opened", async () => {
  const a = browser(), w = await a("shop"); assert.equal(w.headers.get("cache-control"), "no-store"); assert.equal(w.data.open, false); assert.equal(w.data.skus.length, 145); assert.equal(w.data.business, null); assert.deepEqual(w.data.ship, { west: 800, east: 1500, free: 15000 });
  const price = (slug, size) => w.data.skus.find(k => k.slug === slug && k.size === size)?.price; assert.deepEqual([["jamek", "50 ml"], ["jamek", "30 ml"], ["jamek", "15 ml"], ["bukitnanas", "15 ml"], ["mahsuri", "50 ml"], ["mahsuri", "30 ml"], ["mahsuri", "15 ml"], ["temasek", "15 ml"], ["satria", "30 ml"], ["satria", "15 ml"]].map(x => price(...x)), [15900, 10900, 6500, 3900, 8900, 6900, 3900, undefined, 8900, undefined]); assert.ok(w.data.skus.every(k => k.stock === null));
  await join(a, "early@shop.test"); assert.equal((await a("orders", order([{ sku: "MF-ARM-SATRIA-30", qty: 1 }], 8810))).data.error, "closed");
  await db.q("update settings set value = 'true' where key = 'open'"); assert.equal((await a("shop")).data.open, true);
});

test("members: signup, login, and nobody can make themselves an admin", async () => {
  const a = browser(), r = await join(a, "aina@shop.test", { role: "admin" });
  assert.equal((await db.one(`select role from "user" where email = 'aina@shop.test'`))?.role ?? "member", "member");
  if (r.status !== 200) assert.equal((await join(a, "aina@shop.test")).status, 200);
  const me = await a("me"); assert.equal(me.data.user.role, "member"); assert.equal(me.data.first, true);
  assert.match(a.cookie, /HttpOnly/i); assert.match(a.cookie, /Secure/i); assert.match(a.cookie, /SameSite=Lax/i);
  await a("auth/update-user", { role: "admin", name: "Aina" }); assert.equal((await a("me")).data.user.role, "member");
  assert.equal((await a("admin/all")).status, 403); assert.equal((await browser()("admin/all")).status, 401);
  assert.equal((await browser()("auth/sign-up/email", { name: "x", email: "x@shop.test", password: "short" })).status, 400);
  const row = await db.one(`select password from account where "userId" = (select id from "user" where email = 'aina@shop.test')`); assert.ok(!row.password.includes("correct"));
});

test("orders: the server sets the price, takes the first-order discount once and counts stock", async () => {
  await db.q("update skus set stock = 3 where sku = 'MF-ZOO-HARIMAU-50'");
  const a = browser(); await join(a, "buyer@shop.test"); const lines = [{ sku: "MF-ZOO-HARIMAU-50", qty: 2 }];
  assert.equal((await browser()("orders", order(lines, 1))).status, 401);
  const cheap = await a("orders", order(lines, 100)); assert.equal(cheap.status, 409); assert.equal(cheap.data.total, 31800 - 3180, "free delivery from RM150"); assert.equal(await stock("MF-ZOO-HARIMAU-50"), 3);
  const o = await a("orders", order(lines, 28620)); assert.equal(o.status, 200); assert.equal(await stock("MF-ZOO-HARIMAU-50"), 1);
  const bill = billOf(o), sent = bills.get(bill); assert.deepEqual([sent.amount, sent.currency, sent.phone, sent.reference_number, sent.redirect_url, sent.expires_after], ["286.20", "myr", "+60123456789", `M${o.data.id}`, `${SITE}/api/pay/return`, "60 mins"]);
  assert.equal((await callback(bill, 28620, { sig: "0".repeat(64) })).status, 403); assert.equal((await callback(bill, 28620, { sig: "x" })).status, 403);
  assert.equal((await callback(bill, 100)).status, 409); assert.equal((await callback(bill, 28620, { currency: "SGD" })).status, 409); assert.equal((await a("orders")).data[0].status, "pending");
  assert.equal((await callback(bill, 28620, { status: "failed" })).status, 200); assert.equal((await a("orders")).data[0].status, "pending");
  assert.equal((await callback(randomUUID(), 5000)).status, 200, "a payment from outside this shop is ignored");
  assert.equal(await back(a, bill), "account", "the address bar alone proves nothing"); assert.equal(await back(a, bill, "canceled"), "unpaid"); assert.equal((await a("orders")).data[0].status, "pending");
  assert.equal((await callback(bill, 28620)).status, 200); assert.equal((await callback(bill, 28620)).status, 200); assert.equal(await back(a, bill), `thanks-${o.data.id}`);
  assert.equal((await a("orders")).data[0].status, "paid"); assert.equal(await stock("MF-ZOO-HARIMAU-50"), 1); assert.equal((await a("me")).data.first, false);
  assert.equal((await a("orders", order([{ sku: "MF-ZOO-HARIMAU-50", qty: 1 }], 15900 - 1590))).data.total, 15900);
  assert.equal((await a("orders", order([{ sku: "MF-SRK-MAHSURI-15", qty: 1 }, { sku: "MF-SRK-MAHSURI-30", qty: 1 }], 1, { address: { ...address, postcode: "88000", state: "Sabah" } }))).data.total, 3900 + 6900 + 1500);
  const b = browser(); await join(b, "again@shop.test"); assert.equal((await b("orders", order([{ sku: "MF-ARM-SATRIA-30", qty: 1 }], 8810))).data.total, 9700, "same phone number, second account");
  assert.equal((await b("orders")).data.length, 0, "nobody sees another member's orders");
  const short = await b("orders", order([{ sku: "MF-ZOO-HARIMAU-50", qty: 2 }], 1)); assert.equal(short.data.error, "stock"); assert.equal(short.data.short[0].left, 1);
  await db.q("update skus set stock = 0 where sku = 'MF-KL-JAMEK-30'"); assert.equal((await b("orders", order([{ sku: "MF-KL-JAMEK-30", qty: 1 }], 1))).data.error, "stock"); assert.equal((await b("orders", order([{ sku: "MF-KL-JAMEK-50", qty: 1 }], 15900))).status, 200);
});

test("orders: two people cannot buy the last bottle", async () => {
  await db.q("update skus set stock = 1 where sku = 'MF-WAR-TEMASEK-50'");
  const both = await Promise.all([0, 1, 2].map(async i => { const g = browser(); await join(g, `race${i}@shop.test`); return g("orders", order([{ sku: "MF-WAR-TEMASEK-50", qty: 1 }], 32900 - 3290, { phone: `01122233${i}00` })); }));
  assert.deepEqual(both.map(r => r.status).sort(), [200, 409, 409]); assert.equal(await stock("MF-WAR-TEMASEK-50"), 0);
});

test("orders: unpaid ones expire, a failed payment page gives the bottles back, late payments are flagged", async () => {
  await db.q("update skus set stock = 5 where sku = 'MF-ZOO-GAJAH-50'"); const a = browser(); await join(a, "slow@shop.test"); const p = { phone: "0137654321" }, lines = [{ sku: "MF-ZOO-GAJAH-50", qty: 2 }];
  const o = await a("orders", order(lines, 28620, p)); assert.equal(await stock("MF-ZOO-GAJAH-50"), 3);
  const again = await a("orders", order(lines, 28620, p)); assert.equal(await stock("MF-ZOO-GAJAH-50"), 3, "a second try replaces the first");
  await db.q("update orders set created_at = now() - interval '2 hours' where id = $1", [again.data.id]); await a("orders"); assert.equal(await stock("MF-ZOO-GAJAH-50"), 5);
  assert.equal(bills.get(billOf(again)).status, "inactive", "the old payment page is closed"); await callback(billOf(again), 28620); const late = await db.one("select status, late from orders where id = $1", [again.data.id]); assert.deepEqual({ ...late }, { status: "paid", late: true }); assert.equal(await stock("MF-ZOO-GAJAH-50"), 3);
  gatewayUp = false; const c = browser(); await join(c, "down@shop.test"); assert.equal((await c("orders", order(lines, 28620, { phone: "0191112222" }))).data.error, "gateway"); gatewayUp = true; assert.equal(await stock("MF-ZOO-GAJAH-50"), 3); assert.ok(o.data.id);
  /* HitPay's message got lost: coming back, or simply time passing, still finds the payment */
  const d = browser(); await join(d, "lost@shop.test"); const one1 = await d("orders", order(lines, 28620, { phone: "0191113333" })); bills.get(billOf(one1)).status = "completed"; assert.equal(await back(browser(), billOf(one1)), `thanks-${one1.data.id}`); assert.equal((await d("orders")).data[0].status, "paid");
  const two = await d("orders", order([{ sku: "MF-ZOO-GAJAH-50", qty: 1 }], 15900, { phone: "0191113333" })); bills.get(billOf(two)).status = "completed"; await db.q("update orders set created_at = now() - interval '2 hours' where id = $1", [two.data.id]); await browser()("shop"); assert.deepEqual({ ...(await db.one("select status, late from orders where id = $1", [two.data.id])) }, { status: "paid", late: false }); assert.equal(await stock("MF-ZOO-GAJAH-50"), 0);
  assert.equal(await back(browser(), "' or 1=1 --"), "account");
});

test("requests from other websites and nonsense are refused", async () => {
  const a = browser(); await join(a, "csrf@shop.test"); const lines = [{ sku: "MF-ARM-SATRIA-30", qty: 1 }], good = order(lines, 8810, { phone: "0145556666" });
  assert.equal((await a("orders", good, { origin: "https://evil.test" })).status, 403); assert.equal((await a("orders", good, { type: "text/plain" })).status, 415); assert.equal((await a("orders", "{")).status, 400);
  assert.equal((await a("auth/sign-out", {}, { origin: "https://evil.test" })).status, 403);
  for (const [k, v, e] of [["phone", "123", "phone"], ["name", " ", "name"], ["lines", [{ sku: "MF-ARM-SATRIA-30", qty: -1 }], "empty"], ["lines", [{ sku: "' or 1=1 --", qty: 1 }], "stock"], ["address", { ...address, postcode: "abc" }, "postcode"], ["address", { ...address, state: "Mars" }, "state"]]) assert.equal((await a("orders", { ...good, [k]: v })).data.error, e, k);
  assert.equal((await a("nothing-here")).status, 404); assert.equal((await a("files/../../etc/passwd")).status, 404);
  const g = browser(); let last; for (let i = 0; i < 9; i++) last = await g("auth/sign-in/email", { email: "aina@shop.test", password: `guess number ${i}` }); assert.equal(last.status, 429);
  const h = browser(); for (let i = 0; i < 16; i++) last = await h("code", { code: `GUESS${i}` }); assert.equal(last.status, 429);
});

test("admin: needs the listed email, the one-time code and the second step", async () => {
  const x = browser(); await join(x, "stranger@shop.test"); assert.equal((await x("admin/claim", { code: "open-sesame-2026" })).status, 403);
  const a = browser(); await join(a, "boss@shop.test"); assert.equal((await a("admin/claim", { code: "wrong-code-0000" })).status, 403); assert.equal((await a("admin/claim", { code: "open-sesame-2026" })).status, 200);
  assert.equal((await a("admin/all")).data.error, "twostep");
  const e = await a("auth/two-factor/enable", { password: "correct horse 9" }), secret = new URL(e.data.totpURI).searchParams.get("secret"); assert.equal(e.data.backupCodes.length, 10);
  assert.equal((await a("auth/two-factor/verify-totp", { code: totp(secret) })).status, 200); assert.equal((await a("admin/all")).status, 200);
  const b = browser(), s = await b("auth/sign-in/email", { email: "boss@shop.test", password: "correct horse 9" }); assert.equal(s.data.twoFactorRedirect, true); assert.equal((await b("admin/all")).status, 401);
  assert.equal((await b("auth/two-factor/verify-totp", { code: totp(secret) })).status, 200); assert.equal((await b("admin/all")).status, 200);

  assert.equal((await a("admin/series", { series: "zoo", size: "50 ml", price: 14900 })).data.count, 8); assert.equal((await a("shop")).data.skus.find(k => k.sku === "MF-ZOO-GAJAH-50").price, 14900); assert.equal((await a("shop")).data.skus.find(k => k.sku === "MF-ZOO-GAJAH-15").price, 6500);
  assert.equal((await a("admin/sku", { was: "MF-ZOO-GAJAH-50", sku: "MF-ZOO-GAJAH-50", slug: "gajah", series: "zoo", size: "50 ml", price: 15900, stock: 7, hidden: false })).status, 200); assert.equal(await stock("MF-ZOO-GAJAH-50"), 7);
  assert.equal((await a("admin/sku", { sku: "MF-SJA-MEGAT-30", slug: "megat", series: "jalanampas", size: "30 ml", price: 5900, stock: null, hidden: false })).status, 200);
  assert.equal((await a("admin/sku", { sku: "MF-SJA-MEGAT-30", slug: "megat", series: "jalanampas", size: "30 ml", price: 5900, stock: null })).data.field, "sku-taken");
  assert.equal((await a("admin/sku", { was: "MF-ZOO-GAJAH-50", sku: "MF-ZOO-GAJAH-50", slug: "gajah", series: "zoo", size: "50 ml", price: -5, stock: 1 })).data.field, "price");

  const base = { name: { en: "Raya", ms: "Raya" }, text: { en: "", ms: "" }, kind: "percent", value: 20, scope: ["series:armada"], active: true, look: "raya" };
  const id = (await a("admin/promo", base)).data.id; assert.equal((await a("shop")).data.promos.length, 2);
  await a("admin/promo", { ...base, id, starts: "2999-01-01" }); assert.equal((await a("shop")).data.promos.length, 1, "future offers stay hidden");
  await a("admin/promo", { ...base, id, code: "raya20", max: 1 }); assert.equal((await a("shop")).data.promos.length, 1, "codes stay secret"); assert.equal((await a("code", { code: "Raya20" })).data.value, 20);
  const c = browser(); await join(c, "coder@shop.test"); assert.equal((await c("orders", order([{ sku: "MF-ARM-SATRIA-30", qty: 1 }], 8900 - 1780 + 800, { code: "raya20", phone: "0167778888" }))).status, 200);
  assert.equal((await browser()("code", { code: "RAYA20" })).status, 404, "used up"); assert.equal((await a("admin/promo", { ...base, value: 120 })).data.field, "value"); assert.equal((await a("admin/promo", { ...base, starts: "2027-02-02", ends: "2027-02-01" })).data.field, "ends");

  const png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", f = await a("admin/file", { data: png }); assert.equal((await browser()(`files/${f.data.id}`)).headers.get("content-type"), "image/png");
  assert.equal((await a("admin/file", { data: `data:image/png;base64,${Buffer.from("<script>alert(1)</script>").toString("base64")}` })).status, 400);
  const paid = (await a("admin/all")).data.orders.find(o => o.status === "paid"); assert.equal((await a("admin/order", { id: +paid.id, status: "packed" })).status, 200); assert.equal((await a("admin/order", { id: +paid.id, status: "shipped", tracking: "EP123" })).status, 200); assert.equal((await a("admin/order", { id: +paid.id, status: "cancelled" })).status, 409);
  assert.equal((await a("admin/settings", { ship: { west: 700, east: 1200, free: 20000 } })).status, 200); assert.deepEqual((await a("shop")).data.ship, { west: 700, east: 1200, free: 20000 });
  const business = { name: "Test Enterprise", number: "202601000001 (TEST)", address: "1 Jalan Contoh, 53000 Kuala Lumpur" }; assert.equal((await a("admin/settings", { business: { ...business, number: " " } })).data.field, "number"); assert.equal((await a("admin/settings", { business })).status, 200); assert.deepEqual((await browser()("shop")).data.business, business); assert.deepEqual((await a("admin/all")).data.settings, { ship: { west: 700, east: 1200, free: 20000 }, open: true, business });
  assert.ok((await a("admin/all")).data.audit.length > 8); assert.ok(!JSON.stringify((await a("admin/all")).data).includes("scrypt"));
  await db.q(`update session set "createdAt" = now() - interval '13 hours' where "userId" = (select id from "user" where email = 'boss@shop.test')`); assert.equal((await a("admin/all")).data.error, "again");
});

test("password reset and receipts by email", async () => {
  const real = globalThis.fetch, sent = []; Object.assign(process.env, { RESEND_API_KEY: "r", MAIL_FROM: "shop@shop.test" });
  globalThis.fetch = async (url, o) => String(url).startsWith("https://api.resend.com") ? (sent.push(JSON.parse(o.body)), new Response("{}")) : real(url, o);
  try {
    const a = browser(); await join(a, "forgot@shop.test"); const old = { ...a.jar }; await a("auth/request-password-reset", { email: "nobody@shop.test" }); assert.equal(sent.length, 0);
    await a("auth/request-password-reset", { email: "forgot@shop.test" }); assert.equal(sent[0].to, "forgot@shop.test"); const token = /reset=([^#"&]+)/.exec(sent[0].html)[1];
    assert.equal((await browser()("auth/reset-password", { newPassword: "a brand new one", token: "made-up" })).status, 400);
    assert.equal((await browser()("auth/reset-password", { newPassword: "a brand new one", token })).status, 200); assert.notEqual((await browser()("auth/reset-password", { newPassword: "second use 123", token })).status, 200);
    Object.assign(a.jar, old); assert.equal((await a("me")).data.user, null, "a reset logs every device out");
    const b = browser(); assert.equal((await b("auth/sign-in/email", { email: "forgot@shop.test", password: "correct horse 9" })).status, 401); assert.equal((await b("auth/sign-in/email", { email: "forgot@shop.test", password: "a brand new one" })).status, 200);
    const { ship } = (await b("shop")).data, o = await b("orders", order([{ sku: "MF-WAR-LANGKASUKA-50", qty: 1 }], 32900 - 3290 + ship.west * (ship.free && 32900 >= ship.free ? 0 : 1), { name: "<b>Aina</b>", phone: "0188889999" })); assert.equal(o.status, 200, JSON.stringify(o.data));
    const bill = billOf(o); await callback(bill, Math.round(bills.get(bill).amount * 100)); const mine = sent.find(m => m.subject.includes("confirmed")); assert.ok(mine.html.includes("RM329") && mine.html.includes("&lt;b&gt;Aina") && !mine.html.includes("<b>Aina")); assert.ok(mine.html.includes("Free / Percuma") && mine.html.includes("Test Enterprise (202601000001 (TEST))")); assert.ok(sent.some(m => m.subject.startsWith("New order") && m.to.includes("boss@shop.test")));
  } finally { globalThis.fetch = real; process.env.RESEND_API_KEY = ""; }
});

test("members can delete their account; order records stay without the link to them", async () => {
  const a = browser(); await a("auth/sign-in/email", { email: "buyer@shop.test", password: "correct horse 9" });
  assert.notEqual((await a("auth/delete-user", { password: "not the password" })).status, 200); assert.equal((await a("auth/delete-user", { password: "correct horse 9" })).status, 200);
  assert.equal((await a("me")).data.user, null); assert.equal((await db.one("select count(*)::int as n from orders where email = 'buyer@shop.test' and user_id is null")).n >= 1, true);
});
