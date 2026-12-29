/* MÉDIN FRAGRANCE: the bag, member login, offers and checkout.
   The words are in content.js, section 8. Prices, stock and offers come from the admin; the server checks every total again. */
window.MedinShop = site => {
  "use strict";
  const { M, S, U, t, esc, img, bySlug, seriesOf } = site, sound = window.MedinSound, R = globalThis.MedinRules, X = M.shop, rm = R.rm;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const say = (key, more = {}) => Object.entries(more).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t(X[key]));
  const e2 = (key, more) => esc(say(key, more));
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(`medin-${k}`)); localStorage.setItem(`medin-${k}`, JSON.stringify(v)); } catch { /* the page works without storage */ } return null; };

  let cat = { skus: R.startingSkus(M), scents: [], promos: [], ship: X.start.ship, business: null, open: false };
  let me = null, first = true, last = null, code = null, bag = store("bag") || [], view = "", pick = {}, qty = 1, busy = false, admin = null;
  if (!Array.isArray(bag)) bag = [];
  const BASE = new Map(M.products.map(p => [p.slug, { ...p }]));

  /* ---------- Talking to the server ---------- */
  async function api(path, body, method) {
    if (window.MEDIN_DEMO) return window.MEDIN_DEMO(path, body, method);
    let r;
    try { r = await fetch(`/api/${path}`, { method: method || (body ? "POST" : "GET"), headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" }); }
    catch { throw Object.assign(new Error("offline"), { status: 0, data: {} }); }
    const data = await r.json().catch(() => null);
    if (!r.ok || data === null) throw Object.assign(new Error(data?.error || data?.code || "server"), { status: r.status, data: data || {} });
    return data;
  }
  const why = e => {
    const c = e.data?.code || e.message, map = { INVALID_EMAIL_OR_PASSWORD: "wrong", USER_ALREADY_EXISTS: "taken", USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "taken", PASSWORD_TOO_SHORT: "password", PASSWORD_TOO_LONG: "password", INVALID_EMAIL: "email", VALIDATION_ERROR: "email", INVALID_PASSWORD: "oldPassword", INVALID_TOKEN: "link", INVALID_CODE: "stepCode", INVALID_BACKUP_CODE: "stepCode", INVALID_TWO_FACTOR_COOKIE: "stepCode", none: "offline" };
    return t(X.err[e.status === 429 ? "slow" : map[c] || (X.err[c] ? c : "server")]);
  };

  function takeCatalogue(d) {
    cat = d; d.skus.sort((a, b) => a.pos - b.pos || a.slug.localeCompare(b.slug) || parseInt(a.size, 10) - parseInt(b.size, 10));
    M.products.splice(0, M.products.length, ...[...BASE.values()].map(p => ({ ...p })));
    for (const { slug, data } of d.scents) {
      const pics = Object.fromEntries(Object.entries(data.pics || {}).map(([k, v]) => [k, picture(v)])), i = M.products.findIndex(p => p.slug === slug), old = i < 0 ? null : M.products[i];
      const p = { ...(old || {}), slug, ...data, pics: Object.keys(pics).length ? pics : null, bottle: pics.bottle ? undefined : pics.tube ? false : old ? old.bottle : false };
      if (i < 0) M.products.push(p); else M.products[i] = p;
    }
    const sold = new Set(d.skus.map(k => k.slug));
    for (const k in bySlug) delete bySlug[k];
    M.products.forEach(p => { p.off = !sold.has(p.slug); bySlug[p.slug] = p; });
    M.products.splice(0, M.products.length, ...M.products.filter(p => !p.off));
    bag = bag.filter(l => l && Number.isInteger(l.qty) && l.qty > 0 && d.skus.some(k => k.sku === l.sku));
  }
  const picture = id => id ? (id.startsWith("data:") ? id : `/api/files/${id}`) : "";
  const loadShop = async fresh => takeCatalogue(await api(fresh ? `shop?now=${Date.now()}` : "shop"));
  const loadMe = async () => { const r = await api("me"); me = r.user; first = me ? r.first : true; last = r.last || null; };

  /* ---------- Prices ---------- */
  const skusOf = slug => cat.skus.filter(k => k.slug === slug);
  const best = slug => { const all = skusOf(slug), main = usual(bySlug[slug]); return all.find(k => k.size === main && k.stock !== 0) || all.find(k => k.stock !== 0) || all[0]; };
  const chosen = p => skusOf(p.slug).find(k => k.sku === pick[p.slug]) || best(p.slug);
  const tag = k => { const x = R.shelf(k, cat.promos); return x.now < x.was ? `<s>${rm(x.was)}</s> <span class="now">${rm(x.now)}</span>` : rm(x.was); };
  const usual = p => p.size || seriesOf(p.series).size || S.size;
  /* the price beside a name is for the usual size; any other size is named with it */
  const priceTag = p => { const k = best(p.slug); return k ? `${k.size === usual(p) ? "" : `${esc(k.size)} `}${tag(k)}` : ""; };
  const sizeTag = p => { const k = best(p.slug); return k ? `<span>${esc(k.size)}</span> <span>${tag(k)}</span>` : `<span>${esc(usual(p))}</span>`; };
  /* every size in a series with its price, small to large: [size, price] */
  const range = (id, only) => { const all = cat.skus.filter(k => k.series === id); return !all.length ? [[only, ""]] : [...new Set(all.map(k => k.size))].sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).map(size => { const same = all.filter(k => k.size === size).sort((a, b) => a.price - b.price); return [size, same[0].price === same.at(-1).price ? tag(same[0]) : esc(say("deliveryFrom", { n: "\u0000" })).replace("\u0000", tag(same[0]))]; }); };
  const canBuy = k => cat.open && k && k.stock !== 0;
  const wa = S.social.find(x => x.name === "WhatsApp").url;
  const askLink = p => `${wa}?text=${encodeURIComponent(say("askText", { name: p.name }))}`;

  const lines = () => bag.map(l => { const k = cat.skus.find(x => x.sku === l.sku); return k && bySlug[k.slug] ? { ...k, qty: l.qty, name: bySlug[k.slug].name } : null; }).filter(Boolean);
  const sums = (state = "", asFirst = me ? first : false) => R.total({ lines: lines(), promos: code ? [...cat.promos, code] : cat.promos, code: code ? code.code : "", first: asFirst, ship: cat.ship, state });
  const count = () => bag.reduce((n, l) => n + l.qty, 0);

  /* ---------- Bag ---------- */
  const room = k => Math.min(R.MAX_EACH, k.stock === null || k.stock > 5 ? R.MAX_EACH : k.stock);
  function setLine(sku, n) {
    const k = cat.skus.find(x => x.sku === sku); if (!k) return 0;
    const q = Math.max(0, Math.min(room(k), n)), l = bag.find(x => x.sku === sku);
    if (!q) bag = bag.filter(x => x.sku !== sku); else if (l) l.qty = q; else bag.push({ sku, qty: q });
    store("bag", bag); badge(); return q;
  }
  function add(sku, n = 1) {
    const had = bag.find(x => x.sku === sku)?.qty || 0; setLine(sku, had + n);
    const k = cat.skus.find(x => x.sku === sku), b = $(".tool[data-do=bag]"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); sound.play("spray");
    toast(say("added", { name: skusOf(k.slug).length > 1 ? `${bySlug[k.slug].name}, ${k.size}` : bySlug[k.slug].name }), `<button type="button" data-do="bag">${e2("view")}</button>`);
  }
  function badge() { const n = count(), b = $(".tool[data-do=bag]"), i = $("b", b); i.hidden = !n; i.textContent = n; b.setAttribute("aria-label", say("openBag", { n })); }

  const stepper = (sku, n, name, max) => `<span class="step" role="group" aria-label="${e2("qty")}"><button type="button" data-do="less" data-sku="${esc(sku)}" data-f="less-${esc(sku)}" aria-label="${e2("fewer", { name })}">−</button><output>${n}</output><button type="button" data-do="more" data-sku="${esc(sku)}" data-f="more-${esc(sku)}" aria-label="${e2("extra", { name })}"${n >= max ? " disabled" : ""}>+</button></span>`;
  const thumb = slug => { const p = bySlug[slug]; return `<a class="thumb" href="#${slug}" style="--c:${p.color}" tabindex="-1" aria-hidden="true"><img src="${img(p.bottle === false ? "tube" : "bottle", slug)}" alt="" width="64" height="80"></a>`; };
  const itemRows = (edit = true) => `<ul class="items">${lines().map(l => { const each = R.shelf(l, cat.promos), short = l.stock !== null && l.stock < 6; return `<li>${thumb(l.slug)}<div><a href="#${l.slug}"><b>${esc(l.name)}</b></a><span>${esc(l.size)}${short && l.stock ? `, ${e2("left", { n: l.stock }).toLowerCase()}` : ""}</span>${edit ? `<div class="item-end">${stepper(l.sku, l.qty, l.name, room(l))}<button type="button" class="link" data-do="drop" data-sku="${esc(l.sku)}" aria-label="${e2("remove", { name: l.name })}">${e2("drop")}</button></div>` : `<span>× ${l.qty}</span>`}</div><p>${each.now < each.was ? `<s>${rm(each.was * l.qty)}</s>` : ""}${rm(each.now * l.qty)}</p></li>`; }).join("")}</ul>`;

  function bill(state) {
    const s = sums(state), notes = { on: "codeOn", better: "codeBetter", unknown: "codeUnknown", min: "codeMin", first: "codeFirst", items: "codeItems" };
    const could = me ? 0 : sums(state, true).off - s.off;
    return `<form class="code" data-form="code"><label for="code">${e2("code")}</label><div><input id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" value="${esc(code ? code.code : "")}"><button>${e2("apply")}</button></div><p class="hint" role="status">${code && s.codeState ? e2(notes[s.codeState], { n: rm(code.min || 0) }) : ""}</p></form>
      <dl class="sums"><div><dt>${e2("sub")}</dt><dd>${rm(s.sub)}</dd></div>
      ${s.promo && s.off ? `<div class="save"><dt>${esc(t(s.promo.name))}</dt><dd>−${rm(s.off)}</dd></div>` : ""}
      <div><dt>${e2("delivery")}</dt><dd>${!s.delivery ? e2("free") : state ? rm(s.delivery) : e2("deliveryFrom", { n: rm(Math.min(cat.ship.west, cat.ship.east)) })}</dd></div>
      <div class="sum"><dt>${e2("total")}</dt><dd>${rm(s.total)}</dd></div></dl>
      ${could > 0 ? `<p class="hint">${e2("joinSave", { n: rm(could) })}</p>` : ""}${cat.ship.free && s.delivery ? `<p class="hint">${e2("freeFrom", { n: rm(cat.ship.free) })}</p>` : ""}`;
  }

  /* ---------- Dialogs ---------- */
  const box = (cls, label) => { const d = document.createElement("dialog"); d.className = cls; d.setAttribute("data-lenis-prevent", ""); d.setAttribute("aria-label", label); document.body.append(d); d.addEventListener("close", () => { if (!$("dialog[open]")) site.hold(false); d.innerHTML = ""; }); d.addEventListener("click", e => { if (e.target === d) d.close(); }); return d; };
  const drawer = box("drawer", "Bag"), door = box("door", "Account"), gift = box("gift", "Offer"); gift.tabIndex = -1;
  const show = d => { if (!d.open) { d.showModal(); site.hold(true); } };
  const shut = () => $$("dialog[open]").forEach(d => d.close());
  const cross = `<button type="button" class="cross" data-do="close" aria-label="Close"></button>`;
  /* redraw without losing the keyboard's place */
  function paint(el, html) { const f = el.contains(document.activeElement) ? document.activeElement.dataset.f : null; el.innerHTML = html; if (f) { const b = $$("[data-f]", el).find(x => x.dataset.f === f); if (b && !b.disabled) b.focus({ preventScroll: true }); } }

  const bread = document.createElement("div"); bread.className = "toast"; bread.setAttribute("role", "status"); if ("popover" in bread) bread.popover = "manual"; document.body.append(bread);
  let toasting; function toast(text, extra = "") { clearTimeout(toasting); if (bread.hidePopover && bread.matches(":popover-open")) bread.hidePopover(); bread.innerHTML = `<span>${esc(text)}</span>${extra}`; if (bread.showPopover) bread.showPopover(); bread.classList.add("on"); toasting = setTimeout(() => { bread.classList.remove("on"); if (bread.hidePopover && bread.matches(":popover-open")) bread.hidePopover(); }, 4200); }

  function openBag() { bread.classList.remove("on"); door.open && door.close(); drawer.setAttribute("aria-label", say("bag")); paintBag(); show(drawer); }
  function paintBag() {
    paint(drawer, `<header><h2>${e2("bag")}</h2>${cross}</header>${!count() ? `<div class="blank"><p class="t-20">${e2("empty")}</p><a class="big-btn" href="#shop" data-do="close-go">${e2("browse")}</a></div>` : `${itemRows()}<footer>${bill("")}${cat.open ? `<a class="big-btn" href="#checkout" data-do="checkout">${e2("toCheckout")}</a>` : `<p class="hint">${e2("soon")}</p>`}</footer>`}`);
  }

  /* ---------- Login ---------- */
  const field = (id, label, o = {}) => `<p class="field${o.half ? " half" : ""}"><label for="${id}">${e2(label)}</label><span class="${o.type === "password" ? "eye" : ""}"><input id="${id}" name="${o.name || id}" type="${o.type || "text"}" autocomplete="${o.auto || "off"}"${o.mode ? ` inputmode="${o.mode}"` : ""}${o.max ? ` maxlength="${o.max}"` : ""} value="${esc(o.value || "")}" aria-describedby="${id}-e"${o.optional ? "" : " required"}${o.type === "email" ? ` autocapitalize="off" spellcheck="false"` : ""}>${o.type === "password" ? `<button type="button" data-do="eye">${e2("show")}</button>` : ""}</span>${o.hint ? `<small>${e2(o.hint)}</small>` : ""}<em id="${id}-e" role="alert"></em></p>`;
  let after = null;
  const DOORS = {
    join: () => `<h2>${e2("joinTitle")}</h2><p>${esc(offerForNew() ? t(offerForNew().name) + ". " : "")}${e2("joinText")}</p><form data-form="join" novalidate>${field("jn", "name", { name: "name", auto: "name", max: 80 })}${field("je", "email", { name: "email", type: "email", auto: "email", mode: "email" })}${field("jp", "password", { name: "password", type: "password", auto: "new-password", hint: "passwordHint" })}
      <label class="tick"><input type="checkbox" name="news"><span>${e2("news")}</span></label><em class="form-e" role="alert"></em><button class="big-btn">${e2("join")}</button><p class="small">${e2("agree")} <a href="#privacy" data-do="close-go">${e2("agreeLink")}</a>.</p></form><p class="switch">${e2("haveAccount")} <button type="button" class="link" data-do="door" data-to="login">${e2("login")}</button></p>`,
    login: () => `<h2>${e2("loginTitle")}</h2><form data-form="login" novalidate>${field("le", "email", { name: "email", type: "email", auto: "username", mode: "email" })}${field("lp", "password", { name: "password", type: "password", auto: "current-password" })}<em class="form-e" role="alert"></em><button class="big-btn">${e2("login")}</button></form><p class="switch"><button type="button" class="link" data-do="door" data-to="forgot">${e2("forgot")}</button></p><p class="switch">${e2("noAccount")} <button type="button" class="link" data-do="door" data-to="join">${e2("joinTitle")}</button></p>`,
    forgot: () => `<h2>${e2("forgotTitle")}</h2><p>${e2("forgotText")}</p><form data-form="forgot" novalidate>${field("fe", "email", { name: "email", type: "email", auto: "email", mode: "email" })}<em class="form-e" role="alert"></em><button class="big-btn">${e2("sendLink")}</button></form><p class="switch"><button type="button" class="link" data-do="door" data-to="login">${e2("login")}</button></p>`,
    sent: () => `<h2>${e2("forgotTitle")}</h2><p>${e2("linkSent")}</p><button type="button" class="big-btn" data-do="close">${e2("close")}</button>`,
    reset: () => `<h2>${e2("forgotTitle")}</h2><form data-form="reset" novalidate>${field("rp", "newPassword", { name: "password", type: "password", auto: "new-password", hint: "passwordHint" })}<em class="form-e" role="alert"></em><button class="big-btn">${e2("savePassword")}</button></form>`,
    step: () => `<h2>${e2("stepTitle")}</h2><p>${e2("stepText")}</p><form data-form="step" novalidate>${field("sc", "stepCode", { name: "code", auto: "one-time-code", max: 20 })}<em class="form-e" role="alert"></em><button class="big-btn">${e2("confirm")}</button></form>`
  };
  function openDoor(which, then = null) { if (then) after = then; drawer.open && drawer.close(); gift.open && gift.close(); door.setAttribute("aria-label", say(which === "join" ? "joinTitle" : "login")); door.innerHTML = cross + DOORS[which](); show(door); const f = $("input", door); if (f) f.focus(); }
  door.addEventListener("close", () => { if (!me) after = null; });
  async function entered(hello) {
    await loadMe(); store("member", 1); door.close(); if (hello && me) toast(say("welcome", { name: me.name.split(" ")[0] }));
    const go = after; after = null;
    if (go && location.hash.slice(1) !== go) location.hash = go; else site.refresh();
  }

  /* ---------- Offers ---------- */
  const offerForNew = () => me ? null : cat.promos.find(p => p.first && R.live(p));
  const current = () => cat.promos.filter(p => R.live(p) && (!p.first || !me || first));
  const seen = store("seen") || {};
  const face = p => { const s = p.scope[0] || "", slug = s.startsWith("series:") ? (cat.skus.find(k => k.series === s.slice(7)) || {}).slug : s; return bySlug[slug] || bySlug.harimau || M.products[0]; };
  const until = p => p.ends && new Date(p.ends) - Date.now() < 5184e6 ? `<p class="until">${e2("until", { d: new Date(p.ends).toLocaleDateString(site.lang() === "ms" ? "ms-MY" : "en-MY", { day: "numeric", month: "long", timeZone: "Asia/Kuala_Lumpur" }) })}</p>` : "";
  const offerTo = p => p.first && !me ? `<button type="button" class="big-btn" data-do="door" data-to="join">${e2("claim")}</button>` : `<a class="big-btn" href="#shop" data-do="offer" data-id="${esc(p.id)}">${e2("see")}</a>`;
  const showcase = p => p.picture ? `<img class="gift-pic" src="${esc(picture(p.picture))}" alt="">` : `<svg viewBox="0 0 1106 1106" aria-hidden="true"><path d="${site.petals()}"/></svg><span class="duo${site.solo(face(p))}">${site.pack(face(p)).replace(/ loading="lazy"/g, "")}</span>`;
  function maybeGift() {
    const quiet = ["checkout", "account", "admin", "privacy", "delivery", "contact"], p = current().find(x => x.popup && (x.first ? !me && !store("member") : true) && !(seen[x.id] && (!x.first || Date.now() - seen[x.id] < 12096e5)));
    if (!p || [view, location.hash.slice(1)].some(x => quiet.includes(x) || /^(thanks|unpaid|pay)-?/.test(x)) || $("dialog[open], .pick") || [...document.querySelectorAll("video")].some(v => !v.paused && !v.muted) || document.documentElement.classList.contains("menu-open") || count()) return;
    seen[p.id] = Date.now(); store("seen", seen);
    gift.className = `gift look-${p.look}`; gift.setAttribute("aria-label", t(p.name));
    gift.innerHTML = `${cross}<div class="gift-show">${showcase(p)}</div><div class="gift-say"><h2>${esc(t(p.name))}</h2><p class="t-20">${esc(t(p.text))}</p>${until(p)}<div>${offerTo(p)}<button type="button" class="link" data-do="close">${e2("later")}</button></div></div>`;
    show(gift); gift.focus();
  }

  /* ---------- Pages ---------- */
  let filter = "all", words = "";
  const banner = p => `<article class="offer-band look-${esc(p.look)}"><div><h2>${esc(t(p.name))}</h2><p class="t-20">${esc(t(p.text))}</p>${until(p)}${offerTo(p)}</div><div class="gift-show">${showcase(p)}</div></article>`;
  const inFilter = p => { const s = filter === "all" ? null : filter.startsWith("offer:") ? cat.promos.find(x => x.id === filter.slice(6)) : seriesOf(filter); if (s && s.scope ? !skusOf(p.slug).some(k => R.covers(s, k)) : s && (s.picks ? !s.picks.includes(p.slug) : p.series !== s.id)) return false;
    const w = words.trim().toLowerCase(); return !w || [p.name, seriesOf(p.series)?.name || "", ...p.notes, ...p.notes.map(site.noteName)].some(x => x.toLowerCase().includes(w)); };
  const shopPage = () => { const list = [...M.products].sort((a, b) => (best(a.slug).stock === 0) - (best(b.slug).stock === 0)), offers = current().slice(0, 2); return `<header class="hero"><div class="hero-head">${site.title(X.title, "t-hero", "h1")}</div></header>
      ${offers.map(banner).join("")}
      <div class="finder"><p class="find"><label class="skip-label" for="find">${e2("search")}</label><input id="find" type="search" placeholder="${e2("search")}" value="${esc(words)}" autocomplete="off"></p>
        <div class="chips-row" role="group" aria-label="${e2("title")}">${[["all", say("all")], ...offers.filter(p => p.scope.length).map(p => [`offer:${p.id}`, t(p.name)]), ...M.series.filter(s => s.picks || M.products.some(p => p.series === s.id)).map(s => [s.id, t(s.label)])].map(([id, name]) => `<button type="button" data-do="filter" data-id="${esc(id)}" aria-pressed="${id === filter}">${esc(name)}</button>`).join("")}</div></div>
      <p class="found" role="status"></p><div class="grid">${list.map(site.card).join("")}</div><p class="lead t-20 nothing" hidden>${e2("none")}</p>`; };
  function sift() { let n = 0; $$(".grid .card").forEach(c => { const on = inFilter(bySlug[$("a", c).getAttribute("href").slice(1)]); c.hidden = !on; n += on; }); const f = $(".found"); if (f) f.textContent = say("count", { n }); const x = $(".nothing"); if (x) x.hidden = n > 0; $$(".chips-row button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === filter)); }

  const head = (key, more) => `<header class="hero"><div class="hero-head">${site.title(typeof key === "string" ? X[key] : key, "t-hero", "h1")}</div></header>${more || ""}`;
  const draft = () => ({ ...(last ? { name: last.name, phone: last.phone, ...last.address } : { name: me ? me.name : "" }), ...(store("draft") || {}) });
  function checkoutPage() {
    if (!count()) return head("checkout", `<div class="blank"><p class="t-20">${e2("empty")}</p><a class="big-btn" href="#shop">${e2("browse")}</a></div>`);
    if (!cat.open) return head("checkout", `<div class="blank"><p class="t-20">${e2("soon")}</p>${site.links(S.shops)}</div>`);
    if (!me) return head("checkout", `<div class="blank"><p class="t-20">${esc(offerForNew() ? `${t(offerForNew().name)}. ` : "")}${e2("joinText")}</p><div class="pair-btn"><button type="button" class="big-btn" data-do="door" data-to="join" data-then="checkout">${e2("joinTitle")}</button><button type="button" class="pill-btn" data-do="door" data-to="login" data-then="checkout">${e2("login")}</button></div></div>`);
    const d = draft();
    return head("checkout", `<form class="till" data-form="pay" novalidate><section><h2>${e2("whereTo")}</h2><div class="fields">
      ${field("cname", "name", { name: "name", auto: "name", max: 80, value: d.name })}${field("cphone", "phone", { name: "phone", type: "tel", auto: "tel", mode: "tel", max: 20, value: d.phone, hint: "phoneHint" })}
      ${field("cline", "address", { name: "line", auto: "street-address", max: 200, value: d.line, hint: "addressHint" })}
      ${field("cpost", "postcode", { name: "postcode", auto: "postal-code", mode: "numeric", max: 5, value: d.postcode, half: true })}${field("ccity", "city", { name: "city", auto: "address-level2", max: 60, value: d.city, half: true })}
      <p class="field"><label for="cstate">${e2("state")}</label><select id="cstate" name="state" autocomplete="address-level1" aria-describedby="cstate-e"><option value="">${e2("choose")}</option>${R.STATES.map(x => `<option${x === d.state ? " selected" : ""}>${x}</option>`).join("")}</select><em id="cstate-e" role="alert"></em></p>
      ${field("cnote", "note", { name: "note", max: 300, value: d.note, optional: true })}</div></section>
      <aside><h2>${e2("bag")}</h2>${itemRows()}<div data-bill></div><em class="form-e" role="alert"></em><button class="big-btn" data-pay></button><p class="small">${e2("payNote")} <a class="under" href="#privacy">${esc(t(U.privacy))}</a></p><p class="small">${e2("sendSafe")} <a class="under" href="#delivery">${esc(t(U.delivery))}</a></p></aside></form>`);
  }
  const stateNow = () => ($("#cstate") || {}).value || "";
  function paintTill() { const b = $("[data-bill]"); if (!b) return; if (!count()) return site.refresh(); const state = stateNow(); b.innerHTML = bill(state).replace(/<form class="code" data-form="code">/, '<div class="code">').replace("</form>", "</div>").replace("<button>", '<button type="button" data-do="code">'); $("[data-pay]").textContent = say("pay", { n: rm(sums(state).total) }); }

  const order = o => `<li class="order"><div class="order-top"><h3>${e2("orderNo", { n: o.id })}</h3><span class="tagged st-${o.status}">${e2(`st_${o.status}`)}</span></div><p>${o.items.map(i => `${i.qty} × ${esc(i.name)} (${esc(i.size)})`).join(", ")}</p><p>${new Date(o.created_at).toLocaleDateString(site.lang() === "ms" ? "ms-MY" : "en-MY", { day: "numeric", month: "long", year: "numeric" })}, <b>${rm(o.total)}</b></p>${o.tracking ? `<p>${e2("tracking")}: <b>${esc(o.tracking)}</b></p>` : ""}<div class="pair-btn">${o.pay ? `<a class="pill-btn" href="${esc(o.pay)}">${e2("payNow")}</a>` : `<button type="button" class="pill-btn" data-do="again" data-id="${o.id}">${e2("again")}</button>`}</div></li>`;
  let past = [];
  const accountPage = () => !me ? head("account", `<div class="blank"><p class="t-20">${e2("needLogin")}</p><div class="pair-btn"><button type="button" class="big-btn" data-do="door" data-to="login" data-then="account">${e2("login")}</button><button type="button" class="pill-btn" data-do="door" data-to="join" data-then="account">${e2("joinTitle")}</button></div></div>`)
    : head("account", `<div class="mine"><section><h2>${e2("orders")}</h2><ul class="orders" data-orders></ul></section><aside><h2>${e2("details")}</h2><p>${esc(me.name)}<br>${esc(me.email)}</p>${me.role === "admin" ? `<p><a class="big-btn" href="#admin">${e2("admin")}</a></p>` : ""}
      <label class="tick"><input type="checkbox" data-news${me.news ? " checked" : ""}><span>${e2("news")}</span></label>
      <details><summary>${e2("change")}</summary><form data-form="change" novalidate>${field("po", "oldPassword", { name: "old", type: "password", auto: "current-password" })}${field("pn", "newPassword", { name: "password", type: "password", auto: "new-password", hint: "passwordHint" })}<em class="form-e" role="alert"></em><button class="pill-btn">${e2("savePassword")}</button></form></details>
      <details><summary>${e2("erase")}</summary><form data-form="erase" novalidate><p>${e2("eraseText")}</p>${field("pe", "password", { name: "password", type: "password", auto: "current-password" })}<em class="form-e" role="alert"></em><button class="pill-btn">${e2("erase")}</button></form></details>
      <button type="button" class="pill-btn" data-do="logout">${e2("logout")}</button></aside></div>`);
  const donePage = id => head("thanks", `<div class="blank"><p class="t-20">${e2("thanksText", { n: id })}</p><div class="pair-btn"><a class="big-btn" href="#account">${e2("seeOrders")}</a><a class="pill-btn" href="#shop">${e2("browse")}</a></div></div>`);
  const unpaidPage = () => head("unpaid", `<div class="blank"><p class="t-20">${e2("unpaidText")}</p><a class="big-btn" href="#checkout">${e2("tryAgain")}</a></div>`);

  const page = hash => {
    if (hash === "shop") return { key: "shop", html: shopPage, name: t(X.title) };
    if (hash === "checkout") return { key: "checkout", html: checkoutPage, name: t(X.checkout) };
    if (hash === "account") return { key: "account", html: accountPage, name: t(X.account) };
    if (hash === "unpaid") return { key: "unpaid", html: unpaidPage, name: t(X.unpaid) };
    if (hash === "admin") return { key: "admin", html: () => `<div class="desk" data-desk><h1 class="skip">Admin</h1></div>`, name: "Admin" };
    const own = window.MEDIN_DEMO && window.MEDIN_DEMO.page(hash, head); if (own) return own;
    const m = /^thanks-(\d{1,12})$/.exec(hash); if (m) return { key: hash, html: () => donePage(m[1]), name: t(X.thanks) };
    return null;
  };

  /* ---------- On a scent's page ---------- */
  const fees = text => text.includes("{free}") && !cat.ship.free ? "" : Object.entries(cat.ship).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, rm(v)), text);
  const sending = () => `<p class="small sending">${[X.sendNote, X.sendFree].map(x => esc(fees(t(x)))).filter(Boolean).join(" ")} <a class="under" href="#delivery">${esc(t(U.delivery))}</a></p>`;
  const seller = () => cat.business ? `<span>${e2("soldBy", cat.business)}<br>${esc(cat.business.address)}</span>` : "";
  const sizePicker = p => { const all = skusOf(p.slug), k = chosen(p); if (!k) return `<p class="label">${esc(t(U.size))}</p><p>${esc(usual(p))}</p>`;
    return `<div class="offer" data-picker>${all.length > 1 ? `<div><p class="label">${esc(t(U.sizePrice))}</p><div class="chips">${all.map(x => `<button type="button" class="chip priced" data-do="size" data-sku="${esc(x.sku)}" data-f="size-${esc(x.sku)}" aria-pressed="${x === k}"><span>${esc(x.size)}</span><b>${tag(x)}</b></button>`).join("")}</div></div>` : `<div><p class="label">${esc(t(U.size))}</p><div class="chips"><span class="chip">${esc(k.size)}</span></div></div><div><p class="label">${esc(t(U.price))}</p><p class="price">${tag(k)}</p></div>`}</div>${sending()}`; };
  const buyBar = p => `<div class="buybar" data-slug="${esc(p.slug)}">${barInside(p)}</div>`;
  const barInside = p => { const k = chosen(p); if (!k) return `<p class="bar-price"><b>${esc(p.name)}</b></p><a class="big-btn" href="${esc(askLink(p))}" target="_blank" rel="noopener">${e2("ask")}</a>`; const low = k.stock > 0 && k.stock < 6; qty = Math.min(qty, room(k) || 1);
    return `<p class="bar-price"><span>${esc(p.name)}, ${esc(k.size)}</span><b>${tag(k)}</b>${low ? `<small>${e2("left", { n: k.stock })}</small>` : ""}</p>${k.stock === 0 ? `<a class="big-btn" href="${esc(askLink(p))}" target="_blank" rel="noopener">${e2("ask")}</a>` : !cat.open ? `<a class="big-btn" href="${esc(S.shops[0].url)}" target="_blank" rel="noopener">${esc(S.shops[0].name)}</a>` : `<span class="step" role="group" aria-label="${e2("qty")}"><button type="button" data-do="q-" data-f="q-" aria-label="${e2("fewer", { name: p.name })}"${qty < 2 ? " disabled" : ""}>−</button><output>${qty}</output><button type="button" data-do="q+" data-f="q+" aria-label="${e2("extra", { name: p.name })}"${qty >= room(k) ? " disabled" : ""}>+</button></span><button type="button" class="big-btn" data-do="buy" data-sku="${esc(k.sku)}" data-f="buy">${e2("add")}</button>`}`; };
  const paintBar = () => { const b = $(".buybar"); if (b) paint(b, barInside(bySlug[b.dataset.slug])); const s = $("[data-picker]"); if (s && b) { const w = s.parentNode; paint(w, sizePicker(bySlug[b.dataset.slug])); } };
  /* The "+" on a card: one size goes straight into the bag, several sizes open a short list on the card */
  const buyable = slug => skusOf(slug).filter(canBuy);
  const quick = p => { const all = buyable(p.slug); return !all.length ? "" : all.length > 1 ? `<button type="button" class="quick" data-do="sizes" data-slug="${esc(p.slug)}" aria-expanded="false" aria-label="${e2("pickSize", { name: p.name })}"></button>` : `<button type="button" class="quick" data-do="add" data-sku="${esc(all[0].sku)}" aria-label="${e2("addName", { name: p.name })}"></button>`; };
  const closePick = back => { const x = $(".pick"); if (!x) return; const b = x.previousElementSibling; x.remove(); b.setAttribute("aria-expanded", "false"); if (back) b.focus({ preventScroll: true }); };
  function openPick(b) {
    const was = b.getAttribute("aria-expanded") === "true"; closePick(); if (was) return;
    b.setAttribute("aria-expanded", "true");
    b.insertAdjacentHTML("afterend", `<div class="pick" role="group" aria-label="${esc(b.getAttribute("aria-label"))}">${buyable(b.dataset.slug).map(k => `<button type="button" data-do="add" data-sku="${esc(k.sku)}"><span>${esc(k.size)}</span><b>${tag(k)}</b></button>`).join("")}</div>`);
    $(".pick button").focus({ preventScroll: true });
  }
  document.addEventListener("click", e => { if (!e.target.closest(".pick, .quick")) closePick(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePick(true); });

  function ready(v, el, on) {
    if (v !== view) qty = 1;
    view = v; badge();
    if (v === "shop") { sift(); on($("#find"), "input", e => { words = e.target.value; sift(); site.remeasure(); }); }
    if (v === "checkout" && $(".till")) {
      paintTill();
      const f = $(".till");
      on(f, "input", e => { const d = Object.fromEntries(new FormData(f)); delete d.code; store("draft", d); if (e.target.name === "postcode") { const s = R.stateOf(e.target.value); if (s) { $("#cstate").value = s; $("#cstate").removeAttribute("aria-invalid"); $("#cstate-e").textContent = ""; store("draft", { ...d, state: s }); paintTill(); } } const em = document.getElementById(`${e.target.id}-e`); if (em) { em.textContent = ""; e.target.removeAttribute("aria-invalid"); } });
      on($("#cstate"), "change", paintTill);
    }
    if (v === "account" && me) api("orders").then(l => { past = l; const u = $("[data-orders]"); if (u) u.innerHTML = l.length ? l.map(order).join("") : `<li><p class="t-20">${e2("noOrders")}</p><p><a class="big-btn" href="#shop">${e2("browse")}</a></p></li>`; site.remeasure(); }).catch(e => { const u = $("[data-orders]"); if (u) u.innerHTML = `<li>${esc(why(e))}</li>`; });
    if (v.startsWith("thanks-")) { bag = []; code = null; store("bag", bag); store("draft", null); badge(); sound.play("thanks", { wait: true }); if (me) loadMe().catch(() => {}); }
    if (v === "admin") openDesk($("[data-desk]", el));
    document.documentElement.classList.toggle("at-desk", v === "admin");
    document.documentElement.classList.toggle("has-bar", !!$(".buybar", el));
    if (v !== "admin" && !maybeGift.timer) maybeGift.timer = setTimeout(function again() { maybeGift(); maybeGift.timer = setTimeout(again, 9000); }, 3500);
  }

  /* The admin's own code is only fetched when somebody opens it. The server decides who gets any data. */
  function openDesk(el) {
    const start = () => { if (!admin) admin = window.MedinAdmin({ ...site, api, R, X, $, $$, picture, toast, reload: async () => { await loadShop(true); badge(); }, me: () => me, login: () => openDoor("login", "admin"), again: async () => { await api("auth/sign-out", {}); me = null; openDoor("login", "admin"); }, loadMe }); admin(el); };
    if (window.MedinAdmin) return start();
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "css/admin.css"; document.head.append(css);
    const js = document.createElement("script"); js.src = "js/admin.js"; js.onload = start; js.onerror = () => { el.innerHTML = `<p class="t-20">${esc(t(X.err.offline))}</p>`; }; document.head.append(js);
  }

  /* ---------- Buttons and forms ---------- */
  const DO = {
    sound: b => b.setAttribute("aria-pressed", sound.toggle()),
    bag: openBag, close: b => b.closest("dialog").close(), "close-go": shut, checkout: () => shut(),
    add: b => { add(b.dataset.sku); closePick(!!b.closest(".pick")); }, sizes: openPick, buy: b => { add(b.dataset.sku, qty); qty = 1; paintBar(); },
    "q-": () => { qty = Math.max(1, qty - 1); paintBar(); }, "q+": () => { qty++; paintBar(); },
    size: b => { const k = cat.skus.find(x => x.sku === b.dataset.sku); pick[k.slug] = k.sku; paintBar(); },
    less: b => bump(b, -1), more: b => bump(b, 1), drop: b => { setLine(b.dataset.sku, 0); redraw(b); },
    door: b => openDoor(b.dataset.to, b.dataset.then), eye: b => { const i = b.previousElementSibling, on = i.type === "password"; i.type = on ? "text" : "password"; b.textContent = say(on ? "hide" : "show"); },
    code: () => useCode($(".till #code")), offer: b => { filter = cat.promos.find(p => p.id === b.dataset.id)?.scope.length ? `offer:${b.dataset.id}` : "all"; shut(); if (view === "shop") { sift(); } },
    filter: b => { filter = b.dataset.id; sift(); site.remeasure(); },
    again: b => { const o = past.find(x => x.id === +b.dataset.id); o.items.forEach(i => { const k = cat.skus.find(x => x.sku === i.sku); if (canBuy(k)) setLine(k.sku, (bag.find(x => x.sku === k.sku)?.qty || 0) + i.qty); }); openBag(); },
    logout: async () => { try { await api("auth/sign-out", {}); } catch (e) { return toast(why(e)); } me = null; first = true; last = null; past = []; store("draft", null); site.refresh(); }
  };
  const redraw = b => { if (drawer.open) paintBag(); else { const u = b.closest(".items"); if (u) { if (!count()) return site.refresh(); const w = u.parentNode, f = document.activeElement?.dataset.f; u.outerHTML = itemRows(); const n = f && $$("[data-f]", w).find(x => x.dataset.f === f); if (n) n.focus({ preventScroll: true }); } paintTill(); } };
  const bump = (b, d) => { setLine(b.dataset.sku, (bag.find(x => x.sku === b.dataset.sku)?.qty || 0) + d); redraw(b); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-do]"); if (b && DO[b.dataset.do]) { if (b.tagName !== "A") e.preventDefault(); DO[b.dataset.do](b); } });
  drawer.addEventListener("click", e => { if (e.target.closest(".items a")) drawer.close(); });
  document.addEventListener("change", async e => { if (!e.target.matches("[data-news]")) return; try { await api("auth/update-user", { news: e.target.checked }); me.news = e.target.checked; toast(say("saved")); } catch (x) { e.target.checked = !e.target.checked; toast(why(x)); } });
  addEventListener("hashchange", shut);

  async function useCode(input) {
    const v = input.value.trim(), root = drawer.open ? drawer : null;
    let state = "";
    if (!v) code = null; else try { code = await api("code", { code: v }); } catch (e) { code = null; state = e.message === "unknown" ? say("codeUnknown") : why(e); }
    if (root) paintBag(); else paintTill();
    if (state) { const h = $(".code .hint", root || document), i = $("#code", root || document); h.textContent = state; i.value = v; i.focus(); }
  }
  const wrong = (form, name, key) => { const i = form.elements[name]; i.setAttribute("aria-invalid", "true"); document.getElementById(`${i.id}-e`).textContent = t(X.err[key]); return i; };
  const clean = form => { $$("[aria-invalid]", form).forEach(i => i.removeAttribute("aria-invalid")); $$("em", form).forEach(x => { x.textContent = ""; }); };
  const fault = (form, e) => { const m = why(e), key = Object.keys(X.err).find(k => t(X.err[k]) === m), at = { taken: "email", email: "email", oldPassword: form.elements.old ? "old" : "password", password: "password", stepCode: "code", phone: "phone", name: "name", address: "line", postcode: "postcode", city: "city", state: "state" }[key]; if (at && form.elements[at]) wrong(form, at, key).focus(); else $(".form-e", form).textContent = m; };
  const isMail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const FORM = {
    code: f => useCode(f.elements.code),
    join: async (f, d) => { const bad = [!d.name.trim() && ["name", "name"], !isMail(d.email.trim()) && ["email", "email"], d.password.length < 8 && ["password", "password"]].filter(Boolean); if (bad.length) { bad.map(b => wrong(f, ...b))[0].focus(); return; } await api("auth/sign-up/email", { name: d.name.trim(), email: d.email.trim(), password: d.password, news: !!d.news }); await entered(true); },
    login: async (f, d) => { if (!isMail(d.email.trim())) return void wrong(f, "email", "email").focus(); const r = await api("auth/sign-in/email", { email: d.email.trim(), password: d.password }); if (r.twoFactorRedirect) return openDoor("step"); await entered(false); },
    step: async (f, d) => { const c = d.code.trim(); await api(/^\d{6}$/.test(c) ? "auth/two-factor/verify-totp" : "auth/two-factor/verify-backup-code", { code: c }); await entered(false); },
    forgot: async (f, d) => { if (!isMail(d.email.trim())) return void wrong(f, "email", "email").focus(); await api("auth/request-password-reset", { email: d.email.trim() }); openDoor("sent"); },
    reset: async (f, d) => { if (d.password.length < 8) return void wrong(f, "password", "password").focus(); await api("auth/reset-password", { newPassword: d.password, token: resetToken }); history.replaceState(null, "", `${location.pathname}#account`); openDoor("login"); toast(say("passwordSaved")); },
    change: async (f, d) => { if (d.password.length < 8) return void wrong(f, "password", "password").focus(); await api("auth/change-password", { currentPassword: d.old, newPassword: d.password, revokeOtherSessions: true }); f.reset(); f.closest("details").open = false; toast(say("saved")); },
    erase: async (f, d) => { await api("auth/delete-user", { password: d.password }); me = null; first = true; last = null; past = []; store("draft", null); toast(say("erased")); location.hash = "home"; },
    pay: async (f, d) => {
      const bad = [!d.name.trim() && ["name", "name"], !R.phone(d.phone) && ["phone", "phone"], !d.line.trim() && ["line", "address"], !/^\d{5}$/.test(d.postcode) && ["postcode", "postcode"], !d.city.trim() && ["city", "city"], !d.state && ["state", "state"]].filter(Boolean);
      if (bad.length) { bad.map(b => wrong(f, ...b))[0].focus(); return; }
      const btn = $("[data-pay]"), s = sums(d.state); btn.textContent = say("opening");
      try {
        const r = await api("orders", { name: d.name, phone: d.phone, address: { line: d.line, city: d.city, postcode: d.postcode, state: d.state }, note: d.note, code: code ? code.code : "", lines: bag, expect: s.total });
        if (r.url && !r.url.startsWith("#")) location.href = r.url; else location.hash = r.url ? r.url.slice(1) : `thanks-${r.id}`;
      } catch (e) {
        if (e.message === "stock" || e.message === "changed" || e.message === "closed") { await loadShop(true).catch(() => {}); await loadMe().catch(() => {}); if (e.message === "stock") for (const x of e.data.short) setLine(x.sku, x.left); if (e.message === "changed" && e.data.first === false) first = false; if (!count() || !me) { site.refresh(); return toast(why(e)); } const u = $(".till .items"); if (u) u.outerHTML = itemRows(); }
        paintTill(); throw e;
      }
    }
  };
  document.addEventListener("submit", async e => {
    const f = e.target.closest("form[data-form]"); if (!f || !FORM[f.dataset.form]) return; e.preventDefault(); if (busy) return; busy = true;
    const btns = $$("button:not([type=button])", f); clean(f); btns.forEach(b => { b.disabled = true; });
    try { await FORM[f.dataset.form](f, Object.fromEntries(new FormData(f))); } catch (x) { if (f.isConnected) fault(f, x); else toast(why(x)); if (!x.status && x.message !== "offline") console.error(x); }
    finally { busy = false; btns.forEach(b => { b.disabled = false; }); }
  });

  const resetToken = new URLSearchParams(location.search).get("reset");
  async function start() {
    const wait = Promise.all([loadShop().catch(() => {}), loadMe().catch(() => {})]).then(() => true), late = !(await Promise.race([wait, new Promise(r => setTimeout(r, 1500, false))]));
    if (late) wait.then(() => site.refresh());
    badge(); if (resetToken) setTimeout(openDoor, 600, "reset");
  }

  return { start, page, ready, priceTag, sizeTag, range, fees, seller, sizePicker, buyBar, quick, accountLabel: () => me ? say("account") : say("login"), head: v => { badge(); const s = $("[data-sound]"); s.hidden = !sound.possible || v === "admin"; s.setAttribute("aria-label", say("sound")); s.setAttribute("aria-pressed", sound.on); const a = $("[data-account]"); a.setAttribute("aria-label", me ? say("account") : say("login")); a.classList.toggle("in", !!me); if (v === "account") a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); } };
};
