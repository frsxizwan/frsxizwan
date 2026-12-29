/* Payments through Billplz. The customer pays on Billplz's own page, so no card or bank details ever reach this website. */
import { createHmac, timingSafeEqual } from "node:crypto";

const KEY = () => process.env.BILLPLZ_KEY, SITE = () => process.env.SITE_URL;
const HOST = () => process.env.BILLPLZ_API || (process.env.BILLPLZ_SANDBOX === "1" ? "https://www.billplz-sandbox.com/api" : "https://www.billplz.com/api");
const LIVE = () => process.env.VERCEL_ENV === "production";

export const payMode = () => KEY() && process.env.BILLPLZ_SIGNATURE_KEY && process.env.BILLPLZ_COLLECTION ? "billplz" : process.env.TEST_PAY === "1" && !LIVE() ? "test" : "off";

const call = async (method, path, form) => {
  const r = await fetch(HOST() + path, {
    method, signal: AbortSignal.timeout(12_000),
    headers: { authorization: `Basic ${Buffer.from(`${KEY()}:`).toString("base64")}`, ...(form && { "content-type": "application/x-www-form-urlencoded" }) },
    body: form && new URLSearchParams(form)
  });
  if (!r.ok) throw new Error(`Billplz ${method} ${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json().catch(() => ({}));
};

export async function makeBill(o) {
  if (payMode() === "test") return { id: `test-${o.id}`, url: `${SITE()}/api/pay/test?order=${o.id}` };
  if (payMode() !== "billplz") throw new Error("no payment gateway is set up");
  const bill = await call("POST", "/v3/bills", {
    collection_id: process.env.BILLPLZ_COLLECTION, email: o.email, mobile: o.phone, name: o.name.slice(0, 255), amount: String(o.total),
    description: `MÉDIN Fragrance, order M${o.id}`.slice(0, 200), reference_1_label: "Order", reference_1: `M${o.id}`, deliver: "false",
    callback_url: `${SITE()}/api/pay/callback`, redirect_url: `${SITE()}/api/pay/return`
  });
  if (!bill.id || !bill.url) throw new Error("Billplz sent no bill");
  return { id: bill.id, url: bill.url };
}

/* So that nobody can pay for an order that has expired. If it fails, a late payment is still caught and flagged. */
export const dropBill = async id => { if (payMode() === "billplz" && id) await call("DELETE", `/v3/bills/${encodeURIComponent(id)}`).catch(e => console.warn(e.message)); };

/* Billplz signs what it sends. Pairs are joined as keyvalue, sorted ignoring case, and separated by "|". */
export function signed(pairs, signature, key = process.env.BILLPLZ_SIGNATURE_KEY) {
  if (!key || !/^[0-9a-f]{64}$/i.test(signature || "")) return false;
  const low = s => s.toLowerCase(), text = pairs.map(([k, v]) => k + v).sort((a, b) => low(a) < low(b) ? -1 : low(a) > low(b) ? 1 : 0).join("|");
  return timingSafeEqual(createHmac("sha256", key).update(text).digest(), Buffer.from(signature, "hex"));
}
