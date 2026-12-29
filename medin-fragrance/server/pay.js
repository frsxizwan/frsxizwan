/* Payments through HitPay. The customer pays on HitPay's own page, so no card or bank details ever reach this website.
   Which ways to pay appear there (online banking, cards, e-wallets, Atome, Alipay and so on) is chosen in the HitPay dashboard. */
import { createHmac, timingSafeEqual } from "node:crypto";

const KEY = () => process.env.HITPAY_KEY, SITE = () => process.env.SITE_URL, SANDBOX = () => process.env.HITPAY_SANDBOX === "1";
const HOST = () => process.env.HITPAY_API || (SANDBOX() ? "https://api.sandbox.hit-pay.com/v1" : "https://api.hit-pay.com/v1");
const LIVE = () => process.env.VERCEL_ENV === "production";

/* "hitpay" = real money, "sandbox" = HitPay's test site, "test" = our own pretend page, "off" = no payments */
export const payMode = () => KEY() && process.env.HITPAY_SALT ? SANDBOX() ? "sandbox" : "hitpay" : process.env.TEST_PAY === "1" && !LIVE() ? "test" : "off";
const gateway = () => ["hitpay", "sandbox"].includes(payMode());

const call = async (method, path, form) => {
  const r = await fetch(HOST() + path, {
    method, signal: AbortSignal.timeout(12_000),
    headers: { "x-business-api-key": KEY(), "x-requested-with": "XMLHttpRequest", accept: "application/json", ...(form && { "content-type": "application/x-www-form-urlencoded" }) },
    body: form && new URLSearchParams(form)
  });
  if (!r.ok) throw new Error(`HitPay ${method} ${path}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json().catch(() => ({}));
};
const place = id => `/payment-requests/${encodeURIComponent(id)}`;

export async function makeBill(o, minutes) {
  if (payMode() === "test") return { id: `test-${o.id}`, url: `${SITE()}/api/pay/test?order=${o.id}` };
  if (!gateway()) throw new Error("no payment gateway is set up");
  const bill = await call("POST", "/payment-requests", {
    amount: (o.total / 100).toFixed(2), currency: "MYR", email: o.email, name: o.name, phone: o.phone,
    purpose: `MÉDIN Fragrance, order M${o.id}`, reference_number: `M${o.id}`, redirect_url: `${SITE()}/api/pay/return`,
    allow_repeated_payments: "false", expires_after: `${minutes} mins`
  });
  if (!bill.id || !bill.url) throw new Error("HitPay sent no payment page");
  return { id: bill.id, url: bill.url };
}

/* So that nobody can pay for an order that has expired. If it fails, a late payment is still caught and flagged. */
export const dropBill = async id => { if (gateway() && id) await call("DELETE", place(id)).catch(e => console.warn(e.message)); };

/* Asks HitPay itself how a payment stands. Nothing the customer's browser says about it is trusted. */
export const askBill = async id => gateway() && id ? call("GET", place(id)) : null;

export const isPaid = b => b?.status === "completed";
export const inFull = (b, total) => String(b.currency).toUpperCase() === "MYR" && Math.round(Number(String(b.amount).replaceAll(",", "")) * 100) === total;

/* HitPay signs the exact text it sends with the salt of the webhook */
export function signed(raw, signature, salt = process.env.HITPAY_SALT) {
  if (!salt || !/^[0-9a-f]{64}$/i.test(signature || "")) return false;
  return timingSafeEqual(createHmac("sha256", salt).update(raw).digest(), Buffer.from(signature, "hex"));
}
