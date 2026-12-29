/* Emails through Resend. Without a key nothing is sent and a line is written to the log. */
import "../js/rules.js";
import { one } from "./db.js";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const { rm } = globalThis.MedinRules;
const SITE = () => process.env.SITE_URL;

export const mailReady = () => !!(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

async function send(to, subject, title, body) {
  if (!mailReady()) { console.warn(`email not sent (no mail key): ${subject}`); return false; }
  try {
    const html = page(title, body, (await one("select value from settings where key = 'business'"))?.value);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, html })
    });
    if (!r.ok) console.error("email refused:", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) { console.error("email failed:", e.message); return false; }
}

const page = (title, body, by) => `<div style="background:#FFF7F2;padding:32px 16px;font:16px/1.55 Helvetica,Arial,sans-serif;color:#2B0F12"><div style="max-width:560px;margin:0 auto">
  <p style="font:400 26px Georgia,serif;color:#D8281F;margin:0 0 24px">MÉDIN Fragrance</p><h1 style="font:400 30px/1.15 Georgia,serif;margin:0 0 16px">${esc(title)}</h1>${body}
  <p style="margin:32px 0 0;font-size:14px">${by ? `${esc(by.name)} (${esc(by.number)})<br>${esc(by.address)}<br>` : ""}medinfragrance@gmail.com</p></div></div>`;
const button = (href, text) => `<p style="margin:24px 0"><a href="${esc(href)}" style="background:#D8281F;color:#FFF7F2;padding:13px 24px;border-radius:99px;text-decoration:none;font-weight:bold">${esc(text)}</a></p>`;
const row = (a, b, strong) => `<tr><td style="padding:8px 0;border-top:1px solid #e6cfc6${strong ? ";font-weight:bold" : ""}">${a}</td><td style="padding:8px 0;border-top:1px solid #e6cfc6;text-align:right${strong ? ";font-weight:bold" : ""}">${b}</td></tr>`;
const receipt = o => `<table style="width:100%;border-collapse:collapse;margin:20px 0">${o.items.map(i => row(`${i.qty} × ${esc(i.name)}, ${esc(i.size)}`, rm(i.price * i.qty))).join("")}
  ${o.off ? row(esc(o.promo_name?.en || "Discount"), `−${rm(o.off)}`) : ""}${row("Delivery / Penghantaran", o.delivery ? rm(o.delivery) : "Free / Percuma")}${row("Total / Jumlah", rm(o.total), true)}</table>
  <p>${esc(o.name)}, ${esc(o.phone)}<br>${esc(o.address.line)}<br>${esc(o.address.postcode)} ${esc(o.address.city)}, ${esc(o.address.state)}</p>`;

export const mailReset = (user, url) => send(user.email, "Reset your password / Tetapkan semula kata laluan", "Choose a new password", `<p>Someone asked to reset the password for this email. The link works for one hour. If it wasn't you, ignore this email and nothing changes.</p><p>Pautan ini sah selama satu jam. Jika bukan anda yang memintanya, abaikan e-mel ini.</p>${button(url, "Choose a new password")}`);
export const mailPaid = o => send(o.email, `Order M${o.id} confirmed / Pesanan M${o.id} disahkan`, "Thank you, we have your order", `<p>Payment received. We send it within 1 to 2 working days and email you the tracking number.<br>Bayaran diterima. Kami menghantarnya dalam masa 1 hingga 2 hari bekerja dan akan e-melkan nombor penjejakan.</p>${receipt(o)}${button(`${SITE()}/#account`, "See your order")}`);
export const mailShipped = o => send(o.email, `Order M${o.id} is on its way / Pesanan M${o.id} dalam perjalanan`, "Your order is on its way", `<p>Tracking number / Nombor penjejakan: <strong>${esc(o.tracking || "-")}</strong></p><p>Damaged, leaking or the wrong bottle? Send us a photo within 7 days.<br>Rosak, bocor atau tersilap botol? Hantar gambar kepada kami dalam masa 7 hari.</p>${receipt(o)}`);
export const mailTeam = o => send((process.env.ADMIN_EMAILS || "").split(",").map(x => x.trim()).filter(Boolean), `${o.late ? "Late payment, check order" : "New order"} M${o.id}, ${rm(o.total)}`, o.late ? "Paid after it was cancelled" : "New order", `${o.late ? "<p>This customer paid after the order had expired. Check the stock, then pack it or refund it.</p>" : ""}${receipt(o)}${button(`${SITE()}/#admin`, "Open the admin")}`);
