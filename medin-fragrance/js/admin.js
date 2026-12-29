/* MÉDIN FRAGRANCE: the admin. Loaded only at #admin. Hiding this page protects nothing by itself:
   the server checks the login, the admin role and the second step again on every request. */
window.MedinAdmin = site => {
  "use strict";
  const { M, api, R, X, $, esc, t, bySlug, seriesOf, picture, toast, reload, me, login, again, loadMe, petals, pack, solo } = site;
  let el = null, D = null, tab = "orders", show = "todo", series = "all", find = "";
  const rm = R.rm, day = d => new Date(d).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kuala_Lumpur" });
  const FIELD = { sku: "Use capital letters, numbers and dashes for the SKU.", "sku-taken": "Another product already uses that SKU.", slug: "Use small letters, numbers and dashes for the web name.", price: "Type a price in ringgit, such as 89 or 89.90.", stock: "Type a whole number, or leave stock empty.", size: "Type a size, such as 50 ml.", name: "Type the name.", notes: "Type at least one note.", text: "The text is empty or too long.", picture: "Choose a JPG, PNG or WebP picture.", value: "Check the discount amount.", code: "A code needs 3 to 24 letters or numbers.", "code-taken": "Another promotion already uses that code.", ends: "The end must come after the start.", west: "Check the delivery fee.", east: "Check the delivery fee.", free: "Check the free delivery amount.", business: "Type the business name.", number: "Type the registration number.", place: "Type the business address.", "last-size": "This is the only size. Hide the scent instead.", min: "Check the minimum spend.", max: "Check the number of uses." };
  const why = e => FIELD[e.data && e.data.field] || ({ gone: "That was already deleted.", status: "That order has already moved on. Refresh the page." }[e.message]) || X.err[e.status === 429 ? "slow" : X.err[e.message] ? e.message : "server"].en;
  const sen = v => { const n = Number(String(v).replace(/[^\d.]/g, "")); return String(v).trim() && Number.isFinite(n) ? Math.round(n * 100) : NaN; };
  const ringgit = n => n % 100 ? (n / 100).toFixed(2) : String(n / 100);
  const inp = (id, label, value = "", o = {}) => `<p class="field${o.half ? " half" : ""}"><label for="${id}">${label}</label><input id="${id}" name="${o.name || id}" type="${o.type || "text"}" value="${esc(value)}"${o.mode ? ` inputmode="${o.mode}"` : ""}${o.list ? ` list="${o.list}"` : ""} autocomplete="${o.auto || "off"}"${o.max ? ` maxlength="${o.max}"` : ""}>${o.hint ? `<small>${o.hint}</small>` : ""}</p>`;
  const area = (id, label, value = "", max = 600) => `<p class="field"><label for="${id}">${label}</label><textarea id="${id}" name="${id}" maxlength="${max}">${esc(value)}</textarea></p>`;
  const pick = (id, label, list, value, half) => `<p class="field${half ? " half" : ""}"><label for="${id}">${label}</label><select id="${id}" name="${id}">${list.map(([v, n]) => `<option value="${esc(v)}"${v === value ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></p>`;
  const tick = (name, label, on) => `<label class="tick"><input type="checkbox" name="${name}"${on ? " checked" : ""}><span>${label}</span></label>`;
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  const seriesList = () => M.series.filter(s => !s.picks).map(s => [s.id, t(s.label)]);

  const sheet = document.createElement("dialog"); sheet.className = "sheet"; sheet.setAttribute("data-lenis-prevent", ""); sheet.setAttribute("aria-label", "Edit"); document.body.append(sheet);
  sheet.addEventListener("close", () => { sheet.innerHTML = ""; });
  const open = (title, html) => { sheet.innerHTML = `<header><h2>${title}</h2><button type="button" class="cross" data-ad="close" aria-label="Close"></button></header>${html}`; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };

  /* ---------- Getting in ---------- */
  const gate = html => { el.innerHTML = `<div class="gate">${html}</div>`; };
  const pull = async () => { D = await api("admin/all"); D.skus.sort((a, b) => a.pos - b.pos || a.slug.localeCompare(b.slug) || parseInt(a.size, 10) - parseInt(b.size, 10)); };
  async function enter() {
    try { await pull(); draw(); }
    catch (e) {
      if (e.status === 401) { gate(`<h2>Admin</h2><p>${e.message === "again" ? "Admin logins last 12 hours. Log in again to carry on." : "Log in with your admin account."}</p><button type="button" class="big-btn" data-ad="${e.message === "again" ? "again" : "login"}">Log in</button>`); }
      else if (e.message === "claim") gate(`<h2>First time here?</h2><p>You are logged in as ${esc(me() ? me().email : "")}. If this email is on the admin list, type the setup code.</p><form data-af="claim">${inp("setup", "Setup code", "", { type: "password" })}<em class="form-e" role="alert"></em><button class="big-btn">Make me an admin</button></form>`);
      else if (e.message === "twostep") gate(`<h2>Protect the admin</h2><p>Admins log in with a password and a code from their phone. Install Google Authenticator or Microsoft Authenticator first, then type your password.</p><form data-af="secret">${inp("pass", "Your password", "", { type: "password", auto: "current-password" })}<em class="form-e" role="alert"></em><button class="big-btn">Show the QR code</button></form>`);
      else gate(`<h2>Admin</h2><p>${esc(why(e))}</p><button type="button" class="big-btn" data-ad="retry">Try again</button>`);
    }
  }
  const qr = text => new Promise((ok, no) => { const make = () => { const q = window.qrcode(0, "M"); q.addData(text); q.make(); ok(q.createSvgTag({ cellSize: 5, margin: 10, scalable: true })); }; if (window.qrcode) return make(); const s = document.createElement("script"); s.src = "assets/vendor/qrcode.js"; s.onload = make; s.onerror = no; document.head.append(s); });

  /* ---------- Frame ---------- */
  const TABS = { orders: "Orders", products: "Products", promos: "Promotions", settings: "Settings" };
  function draw() {
    const todo = D.orders.filter(o => o.status === "paid" || o.status === "packed").length;
    el.innerHTML = `<h1 class="skip">Admin</h1><nav class="desk-tabs" aria-label="Admin">${Object.entries(TABS).map(([k, n]) => `<button type="button" data-ad="tab" data-to="${k}"${k === tab ? ' aria-current="page"' : ""}>${n}${k === "orders" && todo ? ` <b>${todo}</b>` : ""}</button>`).join("")}</nav>
      ${D.settings.open && D.ready.pay !== "off" ? "" : `<p class="alarm">The shop is closed, so nobody can check out. <button type="button" class="link" data-ad="tab" data-to="settings">Open it in Settings</button></p>`}<section class="desk-body">${{ orders, products, promos, settings }[tab]()}</section>`;
  }
  const refresh = async note => { await pull(); draw(); if (note) toast(note); reload().catch(() => {}); };

  /* ---------- Orders ---------- */
  const NEXT = { paid: ["packed", "Mark as packed"], packed: ["shipped", "Mark as shipped"] };
  const orders = () => {
    const list = D.orders.filter(o => show === "all" || (show === "todo" ? ["paid", "packed"].includes(o.status) : o.status === show));
    return `<p class="tally"><span><b>${rm(D.month.total)}</b> this month</span><span><b>${D.month.n}</b> ${D.month.n === 1 ? "order" : "orders"}</span><span><b>${D.members.n}</b> ${D.members.n === 1 ? "member" : "members"}</span></p>
      <div class="seg" role="group" aria-label="Which orders">${[["todo", "To send"], ["shipped", "Shipped"], ["cancelled", "Cancelled"], ["all", "All"]].map(([k, n]) => `<button type="button" data-ad="show" data-to="${k}" aria-pressed="${k === show}">${n}</button>`).join("")}</div>
      ${list.length ? `<ul class="jobs">${list.map(o => `<li data-order="${o.id}"><div class="order-top"><h3>M${o.id}</h3><span class="tagged st-${o.status}">${{ paid: "Paid", packed: "Packed", shipped: "Shipped", cancelled: "Cancelled" }[o.status]}</span></div>
        ${o.late ? `<p class="alarm">Paid after the order had expired. Check you still have the bottles, or refund it in HitPay.</p>` : ""}
        <ul class="packing">${o.items.map(i => `<li><b>${i.qty}</b> ${esc(i.name)}, ${esc(i.size)} <small>${esc(i.sku)}</small></li>`).join("")}</ul>
        <p>${esc(o.name)}, <a class="under" href="https://wa.me/${esc(o.phone.replace(/\D/g, ""))}?text=${encodeURIComponent(`Hi ${o.name.split(" ")[0]}, this is MÉDIN Fragrance about your order M${o.id}.`)}" target="_blank" rel="noopener">${esc(o.phone)}</a><br>${esc(o.address.line)}<br>${esc(o.address.postcode)} ${esc(o.address.city)}, ${esc(o.address.state)}</p>${o.note ? `<p><b>Note:</b> ${esc(o.note)}</p>` : ""}
        <p>${day(o.paid_at || o.created_at)}, <b>${rm(o.total)}</b>${o.off ? ` after ${rm(o.off)} off (${esc(t(o.promo_name))})` : ""}</p>
        ${o.status === "packed" || o.status === "shipped" ? `<p class="field"><label for="tr${o.id}">Tracking number</label><input id="tr${o.id}" data-tracking value="${esc(o.tracking)}" maxlength="60"></p>` : ""}
        <div class="pair-btn">${NEXT[o.status] ? `<button type="button" class="big-btn" data-ad="move" data-to="${NEXT[o.status][0]}">${NEXT[o.status][1]}</button>` : o.status === "shipped" ? `<button type="button" class="pill-btn" data-ad="move" data-to="shipped">Save tracking number</button>` : ""}
          <button type="button" class="pill-btn" data-ad="copy">Copy address</button>${o.status === "paid" || o.status === "packed" ? `<button type="button" class="link" data-ad="cancel">Cancel order</button>` : ""}</div></li>`).join("")}</ul>` : `<p class="t-20 none">${show === "todo" ? "Nothing to send. New paid orders appear here." : "No orders here yet."}</p>`}`;
  };

  /* ---------- Products ---------- */
  const infoOf = slug => { const own = D.scents.find(s => s.slug === slug), p = bySlug[slug]; return { ...(p || {}), ...(own ? own.data : {}), slug, own: !!(own && own.data.own), changed: !!own }; };
  const products = () => {
    const w = find.trim().toLowerCase(), list = D.skus.filter(k => (series === "all" || k.series === series) && (!w || `${infoOf(k.slug).name} ${k.sku}`.toLowerCase().includes(w)));
    return `<div class="desk-bar"><input type="search" data-find placeholder="Search a name or SKU" aria-label="Search a name or SKU" value="${esc(find)}"><button type="button" class="big-btn" data-ad="scent">Add a scent</button></div>
      <div class="chips-row">${[["all", "All"], ...seriesList()].map(([id, n]) => `<button type="button" data-ad="series" data-to="${id}" aria-pressed="${id === series}">${esc(n)}</button>`).join("")}</div>
      ${series !== "all" ? `<form class="whole" data-af="series"><p>Set one price for every ${esc(t(seriesOf(series).label))} scent</p><label for="whole">RM</label><input id="whole" name="price" inputmode="decimal" autocomplete="off">${pick("wsize", "Size", [...new Set(D.skus.filter(k => k.series === series).map(k => k.size))].map(x => [x, x]), seriesOf(series).size || M.settings.size)}<button class="pill-btn">Set price</button></form>` : ""}
      <p class="small">Leave stock empty if you don't count the bottles. At 0, customers see "Ask on WhatsApp".</p>
      <ul class="stock">${list.map(k => { const p = infoOf(k.slug); return `<li data-sku="${esc(k.sku)}"><img src="${thumb(p)}" alt="" width="52" height="64" loading="lazy"><div class="who"><b>${esc(p.name)}</b><span>${esc(k.size)}, ${esc(k.sku)}</span></div>
        <label>RM <input data-k="price" inputmode="decimal" value="${ringgit(k.price)}" aria-label="Price of ${esc(p.name)}, ${esc(k.size)}, in ringgit"></label><label>Stock <input data-k="stock" inputmode="numeric" value="${k.stock ?? ""}" aria-label="Stock of ${esc(p.name)}, ${esc(k.size)}"></label>
        <label class="tick"><input type="checkbox" data-k="shown"${k.hidden ? "" : " checked"}><span>On sale</span></label>
        <div class="acts"><button type="button" class="big-btn" data-ad="save" hidden>Save</button><button type="button" class="link" data-ad="edit">Edit</button></div></li>`; }).join("")}</ul>${list.length ? "" : `<p class="t-20 none">No product matches that.</p>`}`;
  };
  const thumb = p => p.pics && (p.pics.bottle || p.pics.tube) ? picture(p.pics.bottle || p.pics.tube) : p.own ? "assets/logo/mark-red.svg" : `assets/${p.bottle === false ? "tube" : "bottle"}/${p.slug}.webp`;
  const PICS = { tube: "Tube or box (cut out)", bottle: "Bottle (cut out)", art: "Artwork", scene: "Photo in a setting" };
  let pics = {};
  function scentForm(slug, sku) {
    const p = slug ? infoOf(slug) : { name: "", notes: [], text: {}, style: "unisex", color: "#D8281F", series: series === "all" ? "srikandi" : series, own: true }, mine = D.scents.find(s => s.slug === slug), k = D.skus.find(x => x.sku === sku), sizes = D.skus.filter(x => x.slug === slug); pics = { ...((mine && mine.data.pics) || {}) };
    open(slug ? esc(p.name) : "Add a scent", `${slug ? `<form class="fields" data-af="sku" data-was="${esc(sku)}" data-slug="${esc(slug)}" data-series="${esc(k.series)}"><h3>Size and code</h3>${inp("esku", "SKU", k.sku, { half: true, max: 40 })}${inp("esize", "Size", k.size, { half: true, max: 20 })}<em class="form-e" role="alert"></em><div class="pair-btn"><button class="pill-btn">Save size and code</button>${sizes.length > 1 ? `<button type="button" class="link" data-ad="drop-sku" data-sku="${esc(sku)}">Delete this size</button>` : ""}</div></form>
      <form class="fields" data-af="size" data-slug="${esc(slug)}" data-series="${esc(k.series)}"><h3>Add another size</h3>${inp("nsize", "Size", "", { half: true, max: 20, hint: "Such as 15 ml or 30 ml" })}${inp("nprice", "Price in RM", "", { half: true, mode: "decimal" })}<em class="form-e" role="alert"></em><button class="pill-btn">Add this size</button></form>` : ""}
      <form class="fields" data-af="scent" data-slug="${esc(slug || "")}">${slug ? "<h3>Name, words and pictures</h3>" : ""}${inp("sname", "Name", p.name, { max: 80 })}${slug ? "" : `${inp("sprice", "Price in RM", "", { half: true, mode: "decimal" })}${inp("ssize", "Size", "50 ml", { half: true, max: 20 })}`}
        ${pick("sseries", "Series", seriesList(), p.series, true)}${pick("sstyle", "For", [["female", "Women"], ["male", "Men"], ["unisex", "Everyone"]], p.style, true)}${inp("stype", "Type (optional)", p.type || "", { half: true, max: 40, hint: "Such as Eau de Parfum" })}<p class="field half"><label for="scolor">Colour behind the artwork</label><input id="scolor" name="scolor" type="color" value="${esc(p.color || "#D8281F")}"></p>
        ${inp("snotes", "Notes, with commas between them", (p.notes || []).join(", "), { hint: "Use the English names, such as Rose, Vanilla, White Musk" })}
        ${area("sen", "Description in English", (p.text || {}).en || "")}${area("sms", "Description in Bahasa Malaysia", (p.text || {}).ms || "")}${inp("squote", "Quote (optional)", p.quote || "", { max: 300 })}
        <div class="uploads">${Object.entries(PICS).map(([kind, name]) => `<label class="upload"><span data-pic="${kind}">${pics[kind] ? `<img src="${esc(picture(pics[kind]))}" alt="">` : slug && !p.own ? `<img src="assets/${kind}/${esc(slug)}.webp" alt="">` : ""}</span>${name}<input type="file" accept="image/png,image/jpeg,image/webp" data-up="${kind}"></label>`).join("")}</div>
        <em class="form-e" role="alert"></em><div class="pair-btn"><button class="big-btn">${slug ? "Save scent" : "Add scent"}</button>${p.changed ? `<button type="button" class="link" data-ad="drop-scent" data-slug="${esc(slug)}">${p.own ? "Delete this scent" : "Undo my changes to this scent"}</button>` : ""}</div></form>`);
  }
  async function shrink(file, max = 1300) {
    const pic = await createImageBitmap(file).catch(() => { throw Object.assign(new Error("field"), { data: { field: "picture" } }); });
    for (let size = max; size > 300; size *= .75) { const k = Math.min(1, size / Math.max(pic.width, pic.height)), c = document.createElement("canvas"); c.width = Math.round(pic.width * k); c.height = Math.round(pic.height * k); c.getContext("2d").drawImage(pic, 0, 0, c.width, c.height); const url = c.toDataURL("image/webp", .86); if (url.length < 3_000_000) return url; }
    throw Object.assign(new Error("field"), { data: { field: "picture" } });
  }

  /* ---------- Promotions ---------- */
  const LOOKS = [["hibiscus", "MÉDIN red"], ["raya", "Raya green"], ["lunar", "Chinese New Year red and gold"], ["deepavali", "Deepavali purple"], ["merdeka", "Merdeka blue"], ["year", "Night"], ["sale", "Sale yellow"]];
  const annual = (m, d, m2, d2) => { const y = new Date().getFullYear(), at = (yy, mm, dd, end) => `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}T${end ? "23:59" : "00:00"}`, year = new Date(at(y, m2, d2, true)) < new Date() ? y + 1 : y; return [at(year, m, d), at(year, m2, d2, true)]; };
  const PRESETS = {
    raya: { label: "Hari Raya", look: "raya", kind: "percent", value: 15, name: { en: "Raya at MÉDIN: 15% off", ms: "Raya bersama MÉDIN: diskaun 15%" }, text: { en: "A new scent for the new baju, taken off the price already.", ms: "Haruman baharu untuk baju baharu, harga sudah dipotong." } },
    lunar: { label: "Chinese New Year", look: "lunar", kind: "percent", value: 15, name: { en: "Chinese New Year: 15% off", ms: "Tahun Baharu Cina: diskaun 15%" }, text: { en: "Start the year with something new on your skin.", ms: "Mulakan tahun dengan haruman baharu." } },
    deepavali: { label: "Deepavali", look: "deepavali", kind: "percent", value: 15, name: { en: "Deepavali lights: 15% off", ms: "Cahaya Deepavali: diskaun 15%" }, text: { en: "For open houses and long evenings.", ms: "Untuk rumah terbuka dan malam yang panjang." } },
    merdeka: { label: "Merdeka", look: "merdeka", kind: "percent", value: 10, name: { en: "Merdeka: 10% off", ms: "Merdeka: diskaun 10%" }, text: { en: "Malaysian stories, bottled here at home.", ms: "Kisah Malaysia, dibotolkan di tanah air." }, dates: () => annual(8, 25, 9, 16) },
    double: { label: "12.12", look: "sale", kind: "percent", value: 12, name: { en: "12.12: 12% off", ms: "12.12: diskaun 12%" }, text: { en: "One day only.", ms: "Sehari sahaja." }, dates: () => annual(12, 12, 12, 12) },
    ship: { label: "Free delivery", look: "hibiscus", kind: "shipping", value: 0, min: 15000, name: { en: "Free delivery from RM150", ms: "Penghantaran percuma dari RM150" }, text: { en: "Two bottles usually do it.", ms: "Biasanya cukup dengan dua botol." } },
    code: { label: "Code for a live or a booth", look: "year", kind: "amount", value: 1000, code: "MEDIN10", name: { en: "RM10 off with your code", ms: "Potongan RM10 dengan kod anda" }, text: { en: "", ms: "" } },
    blank: { label: "Start from nothing", look: "hibiscus", kind: "percent", value: 10, name: { en: "", ms: "" }, text: { en: "", ms: "" } }
  };
  const what = p => p.kind === "percent" ? `${p.value}% off` : p.kind === "amount" ? `${rm(p.value)} off the order` : "Free delivery";
  const where = p => !p.scope.length ? "all scents" : p.scope.map(x => x.startsWith("series:") ? t((seriesOf(x.slice(7)) || { label: x }).label) : infoOf(x).name).join(", ");
  const state = p => !p.active ? "Off" : p.max && p.used >= p.max ? "Used up" : p.ends && new Date(p.ends) <= new Date() ? "Ended" : p.starts && new Date(p.starts) > new Date() ? `Starts ${day(p.starts)}` : "On now";
  const promos = () => `<div class="desk-bar"><p>If two offers fit, the customer gets the one that saves them more. Offers never add up.</p><button type="button" class="big-btn" data-ad="new-promo">New promotion</button></div>
    <ul class="deals">${D.promos.map(p => `<li class="look-${esc(p.look)}" data-id="${esc(p.id)}"><div class="swatch"></div><div class="who"><b>${esc(p.name.en)}</b><span>${what(p)}, ${esc(where(p))}${p.first ? ", first order only" : ""}${p.min ? `, from ${rm(p.min)}` : ""}${p.code ? `, code ${esc(p.code)}` : ""}</span><span>${p.starts || p.ends ? `${p.starts ? day(p.starts) : "Now"} to ${p.ends ? day(p.ends) : "no end"}, ` : ""}used ${p.max ? `${p.used} of ${p.max} times` : many(p.used, "time", "times")}${p.popup ? ", shown as a pop-up" : ""}</span></div><span class="tagged${state(p) === "On now" ? " st-shipped" : ""}">${state(p)}</span><div class="acts"><button type="button" class="pill-btn" data-ad="flip">${p.active ? "Turn off" : "Turn on"}</button><button type="button" class="link" data-ad="edit-promo">Edit</button></div></li>`).join("")}</ul>${D.promos.length ? "" : `<p class="t-20 none">No promotions yet.</p>`}`;
  const local = v => { if (!v) return ""; const d = new Date(new Date(v).getTime() + 288e5); return d.toISOString().slice(0, 16); };
  let shot = null;
  function promoForm(p) {
    shot = p.picture || null; const chosen = new Set(p.scope), own = p.scope.filter(x => !x.startsWith("series:"));
    open(p.id ? "Edit promotion" : "New promotion", `<div class="stage"></div><form class="fields" data-af="promo" data-id="${esc(p.id || "")}" data-percent="${p.kind === "percent" ? p.value : 0}">
      ${inp("nen", "Title in English", p.name.en, { max: 80 })}${inp("nms", "Title in Bahasa Malaysia", p.name.ms, { max: 80 })}${area("ten", "Text in English", p.text.en || "", 300)}${area("tms", "Text in Bahasa Malaysia", p.text.ms || "", 300)}
      ${pick("kind", "Offer", [["percent", "% off"], ["amount", "RM off the order"], ["shipping", "Free delivery"]], p.kind, true)}<p class="field half" data-value><label for="value">How much</label><input id="value" name="value" inputmode="decimal" autocomplete="off" value="${p.kind === "amount" ? ringgit(p.value) : p.value || ""}"></p>
      <fieldset><legend>Which scents</legend><div class="ticks">${seriesList().map(([id, n]) => tick(`s:${id}`, esc(n), chosen.has(`series:${id}`))).join("")}</div>${inp("only", "Or only these scents, with commas between them", own.map(x => infoOf(x).name).join(", "), { hint: "Leave everything empty for the whole shop" })}</fieldset>
      ${inp("starts", "Starts", local(p.starts), { type: "datetime-local", half: true })}${inp("ends", "Ends", local(p.ends), { type: "datetime-local", half: true, hint: "Malaysian time. Leave empty for no end" })}
      ${inp("code", "Code (optional)", p.code || "", { half: true, max: 24, hint: "Without a code it applies by itself" })}${inp("min", "Minimum spend in RM (optional)", p.min ? ringgit(p.min) : "", { half: true, mode: "decimal" })}${inp("max", "How many times it can be used (optional)", p.max || "", { half: true, mode: "numeric" })}${pick("look", "Colours", LOOKS, p.look, true)}
      ${tick("first", "Only for a member's first order", p.first)}${tick("popup", "Show it as a pop-up when people arrive", p.popup)}${tick("active", "Turned on", p.active)}
      <div class="uploads"><label class="upload"><span data-pic="promo">${shot ? `<img src="${esc(picture(shot))}" alt="">` : ""}</span>Your own picture (optional)<input type="file" accept="image/png,image/jpeg,image/webp" data-up="promo"></label>${shot ? `<button type="button" class="link" data-ad="no-pic">Remove the picture</button>` : ""}</div>
      <em class="form-e" role="alert"></em><div class="pair-btn"><button class="big-btn">Save promotion</button>${p.id ? `<button type="button" class="link" data-ad="drop-promo">Delete</button>` : ""}</div></form>`);
    stage();
  }
  const slugsOf = text => text.split(",").map(x => x.trim().toLowerCase()).filter(Boolean).map(n => { const k = D.skus.find(x => infoOf(x.slug).name.toLowerCase() === n || x.slug === n); if (!k) throw Object.assign(new Error("field"), { note: `There is no scent called "${n}".` }); return k.slug; });
  function readPromo(f) {
    const v = f.elements, kind = v.kind.value, date = x => x ? new Date(`${x}:00+08:00`).toISOString() : null;
    return { id: f.dataset.id || undefined, name: { en: v.nen.value, ms: v.nms.value }, text: { en: v.ten.value, ms: v.tms.value }, kind, value: kind === "percent" ? Math.round(Number(v.value.value)) : kind === "amount" ? sen(v.value.value) : 0, scope: [...seriesList().filter(([id]) => v[`s:${id}`].checked).map(([id]) => `series:${id}`), ...slugsOf(v.only.value)], code: v.code.value.trim() || null, first: v.first.checked, min: v.min.value.trim() ? sen(v.min.value) : 0, max: v.max.value.trim() ? Number(v.max.value) : null, starts: date(v.starts.value), ends: date(v.ends.value), active: v.active.checked, popup: v.popup.checked, look: v.look.value, picture: shot };
  }
  function stage() {
    const f = $("form[data-af=promo]", sheet), s = $(".stage", sheet); if (!f) return; let p; try { p = readPromo(f); } catch { return; }
    $("[data-value]", f).hidden = p.kind === "shipping";
    const first = p.scope[0] || "", slug = first.startsWith("series:") ? (D.skus.find(k => k.series === first.slice(7)) || {}).slug : first, face = bySlug[slug] || bySlug.harimau || M.products[0];
    s.className = `stage gift look-${p.look}`; s.innerHTML = `<div class="gift-show">${shot ? `<img class="gift-pic" src="${esc(picture(shot))}" alt="">` : `<svg viewBox="0 0 1106 1106" aria-hidden="true"><path d="${petals()}"/></svg><span class="duo${solo(face)}">${pack(face)}</span>`}</div><div class="gift-say"><h2>${esc(p.name.en || "Title")}</h2><p>${esc(p.text.en)}</p></div>`;
  }

  /* ---------- Settings ---------- */
  const settings = () => { const s = D.settings; return `<div class="sets"><section><h3>Online orders</h3><p>${D.ready.pay === "off" ? "Payments are not connected yet, so the shop stays closed." : s.open ? "The shop is open." : "The shop is closed. People can look, but not check out."}${["test", "sandbox"].includes(D.ready.pay) ? " Payments are in test mode: no money moves." : ""}</p><button type="button" class="${s.open ? "pill-btn" : "big-btn"}" data-ad="open-shop"${D.ready.pay === "off" ? " disabled" : ""}>${s.open ? "Close the shop" : "Open the shop"}</button>${D.ready.mail ? "" : `<p class="alarm">Email is not connected, so receipts and password resets are not sent.</p>`}</section>
    <section><h3>Delivery</h3><form class="fields" data-af="ship">${inp("west", "West Malaysia, RM", ringgit(s.ship.west), { half: true, mode: "decimal" })}${inp("east", "East Malaysia, RM", ringgit(s.ship.east), { half: true, mode: "decimal", hint: "Sabah, Sarawak and Labuan" })}${inp("free", "Free delivery from, RM", s.ship.free ? ringgit(s.ship.free) : "", { half: true, mode: "decimal", hint: "Leave empty for never" })}<em class="form-e" role="alert"></em><button class="big-btn">Save delivery</button></form></section>
    <section><h3>Business details</h3><p>Shown at the foot of the website and on receipts, so customers know who they are buying from. Online shops in Malaysia must show this.</p>${s.business ? "" : `<p class="alarm">Fill this in before you open the shop.</p>`}<form class="fields" data-af="business">${inp("bname", "Registered business name", s.business ? s.business.name : "", { max: 120 })}${inp("bnumber", "SSM registration number", s.business ? s.business.number : "", { max: 60 })}${inp("baddress", "Business address", s.business ? s.business.address : "", { max: 300 })}<em class="form-e" role="alert"></em><button class="big-btn">Save business details</button></form></section>
    <section><h3>Members</h3><p>${many(D.members.n, "member", "members")}. ${many(D.members.news, "wants", "want")} news by email.</p><button type="button" class="pill-btn" data-ad="news">Copy their emails</button></section>
    <section><h3>What changed lately</h3><ul class="log">${D.audit.map(a => `<li><span>${new Date(a.at).toLocaleString("en-MY", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" })}</span> ${esc(a.who.split("@")[0])} ${esc(a.what)}${a.detail && (a.detail.name || a.detail.sku || a.detail.slug || a.detail.series) ? `, ${esc(a.detail.name || a.detail.sku || a.detail.slug || a.detail.series)}` : ""}</li>`).join("") || "<li>Nothing yet.</li>"}</ul></section></div>`; };

  /* ---------- Actions ---------- */
  const row = b => b.closest("[data-sku]"), promoOf = b => D.promos.find(p => p.id === (b.closest("[data-id]") || {}).dataset?.id);
  /* the first tap asks, the second does it */
  const sure = (b, text) => { if (b.dataset.sure) return true; b.dataset.sure = 1; const was = b.textContent; b.textContent = text; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = was; } }, 4000); return false; };
  const copy = async text => { try { await navigator.clipboard.writeText(text); return true; } catch { const a = document.createElement("textarea"); a.value = text; (sheet.open ? sheet : document.body).append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; } };
  const ACT = {
    close: () => sheet.close(), login, again, retry: enter,
    tab: b => { tab = b.dataset.to; draw(); scrollTo(0, 0); }, show: b => { show = b.dataset.to; draw(); }, series: b => { series = b.dataset.to; draw(); $(`[data-ad=series][data-to="${series}"]`, el).scrollIntoView({ block: "nearest", inline: "center" }); },
    move: async b => { const li = b.closest("[data-order]"), n = $("[data-tracking]", li); await api("admin/order", { id: +li.dataset.order, status: b.dataset.to, tracking: n ? n.value.trim() : "" }); await refresh(`M${li.dataset.order} ${b.dataset.to}`); },
    cancel: async b => { if (!sure(b, "Tap again to cancel it")) return; const id = +b.closest("[data-order]").dataset.order; await api("admin/order", { id, status: "cancelled" }); await refresh(`M${id} cancelled. Refund the customer in HitPay.`); },
    copy: async b => { const o = D.orders.find(x => x.id == b.closest("[data-order]").dataset.order); toast(await copy(`${o.name}\n${o.phone}\n${o.address.line}\n${o.address.postcode} ${o.address.city}, ${o.address.state}`) ? "Address copied" : "Your browser blocked copying"); },
    save: async b => { const li = row(b), k = D.skus.find(x => x.sku === li.dataset.sku), s = $("[data-k=stock]", li).value.trim(), price = sen($("[data-k=price]", li).value); await api("admin/sku", { was: k.sku, sku: k.sku, slug: k.slug, series: k.series, size: k.size, price: Number.isNaN(price) ? null : price, stock: s === "" ? null : Number(s), hidden: !$("[data-k=shown]", li).checked }); const y = scrollY; await refresh(`${infoOf(k.slug).name} saved`); scrollTo(0, y); },
    edit: b => scentForm(D.skus.find(x => x.sku === row(b).dataset.sku).slug, row(b).dataset.sku), scent: () => scentForm(),
    "drop-sku": async b => { if (!sure(b, "Tap again to delete it")) return; await api("admin/sku-delete", { sku: b.dataset.sku }); sheet.close(); await refresh("Size deleted"); },
    "drop-scent": async b => { if (!sure(b, "Tap again to confirm")) return; await api("admin/scent-delete", { slug: b.dataset.slug }); sheet.close(); await refresh("Done"); },
    "new-promo": () => open("New promotion", `<div class="presets">${Object.entries(PRESETS).map(([k, p]) => `<button type="button" class="look-${p.look}" data-ad="preset" data-to="${k}"><i></i>${p.label}</button>`).join("")}</div>`),
    preset: b => { const p = PRESETS[b.dataset.to], d = p.dates ? p.dates() : []; promoForm({ ...p, scope: [], starts: d[0] ? `${d[0]}:00+08:00` : null, ends: d[1] ? `${d[1]}:00+08:00` : null, first: false, popup: b.dataset.to !== "code", active: true, min: p.min || 0 }); },
    "edit-promo": b => promoForm(promoOf(b)), "no-pic": b => { shot = null; $("[data-pic=promo]", sheet).innerHTML = ""; b.remove(); stage(); },
    flip: async b => { const p = promoOf(b); await api("admin/promo", { ...p, active: !p.active }); await refresh(p.active ? "Turned off" : "Turned on"); },
    "drop-promo": async b => { if (!sure(b, "Tap again to delete it")) return; await api("admin/promo-delete", { id: b.closest("form").dataset.id }); sheet.close(); await refresh("Promotion deleted"); },
    "open-shop": async () => { await api("admin/settings", { open: !D.settings.open }); await refresh(D.settings.open ? "The shop is closed" : "The shop is open"); },
    news: async () => { const list = await api("admin/news"); toast(!list.length ? "Nobody has asked for news yet" : await copy(list.join(", ")) ? `${many(list.length, "email", "emails")} copied. Paste them into BCC.` : "Your browser blocked copying"); }
  };
  const FORM = {
    claim: async f => { await api("admin/claim", { code: f.elements.setup.value.trim() }).catch(e => { throw e.message === "code" ? Object.assign(e, { note: "That code or this email isn't on the list." }) : e; }); await loadMe(); await enter(); },
    secret: async f => { const r = await api("auth/two-factor/enable", { password: f.elements.pass.value }).catch(e => { throw e.status === 400 ? Object.assign(e, { note: "That isn't your password." }) : e; }); const secret = new URL(r.totpURI).searchParams.get("secret");
      gate(`<h2>Scan this</h2><p>In your authenticator app, add an account and scan the code. On this same phone, copy the key into the app instead, and use <strong>MÉDIN ${esc(me() ? me().email : "")}</strong> as its name.</p><div class="qr">${await qr(r.totpURI)}</div><p class="key">${esc(secret.match(/.{1,4}/g).join(" "))}</p><p>Keep these backup codes somewhere safe. Each one works once if you lose your phone.</p><p class="key">${r.backupCodes.map(esc).join("<br>")}</p><form data-af="prove">${inp("six", "The 6 numbers in the app", "", { mode: "numeric", auto: "one-time-code", max: 6 })}<em class="form-e" role="alert"></em><button class="big-btn">Finish</button></form>`); },
    prove: async f => { await api("auth/two-factor/verify-totp", { code: f.elements.six.value.trim() }).catch(e => { throw e.status === 429 || e.message === "INVALID_CODE" ? Object.assign(e, { note: e.status === 429 ? X.err.slow.en : "That code isn't right. Use the newest 6 numbers beside the key you just added." }) : e; }); await loadMe(); await enter(); },
    series: async f => { const price = sen(f.elements.price.value), r = await api("admin/series", { series, size: f.elements.wsize.value, price: Number.isNaN(price) ? null : price }); await refresh(`${r.count} prices changed`); },
    sku: async f => { const k = D.skus.find(x => x.sku === f.dataset.was); await api("admin/sku", { ...k, was: k.sku, sku: f.elements.esku.value.trim().toUpperCase(), size: f.elements.esize.value.trim() }); sheet.close(); await refresh("Saved"); },
    size: async f => { const size = f.elements.nsize.value.trim(), price = sen(f.elements.nprice.value); if (!size) throw Object.assign(new Error("field"), { data: { field: "size" } }); await api("admin/sku", { sku: R.skuCode(f.dataset.slug, f.dataset.series, size), slug: f.dataset.slug, series: f.dataset.series, size, price: Number.isNaN(price) ? null : price, stock: null, hidden: false }); sheet.close(); await refresh("Size added"); },
    scent: async f => {
      const v = f.elements, isNew = !f.dataset.slug, name = v.sname.value.trim(); let slug = f.dataset.slug || name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
      const bad = field => { throw Object.assign(new Error("field"), { data: { field } }); };
      if (isNew) { if (name.length < 2 || slug.length < 2) bad("name"); while (bySlug[slug] || seriesOf(slug) || D.skus.some(k => k.slug === slug) || ["home", "collection", "notes", "experience", "about", "reviews", "contact", "privacy", "delivery", "shop", "checkout", "account", "admin", "unpaid"].includes(slug)) slug += "-2"; }
      const price = isNew ? sen(v.sprice.value) : 0; if (Number.isNaN(price)) bad("price"); if (isNew && !v.ssize.value.trim()) bad("size");
      const own = isNew || infoOf(slug).own;
      await api("admin/scent", { slug, data: { name, series: v.sseries.value, style: v.sstyle.value, type: v.stype.value.trim(), color: v.scolor.value, notes: v.snotes.value.split(",").map(x => x.trim()).filter(Boolean), text: { en: v.sen.value.trim(), ms: v.sms.value.trim() }, quote: v.squote.value.trim(), pics, own } });
      if (isNew) await api("admin/sku", { sku: R.skuCode(slug, v.sseries.value, v.ssize.value.trim()), slug, series: v.sseries.value, size: v.ssize.value.trim(), price, stock: null, hidden: false });
      sheet.close(); await reload().catch(() => {}); await refresh(isNew ? `${name} is in the shop` : "Saved");
    },
    promo: async f => { await api("admin/promo", readPromo(f)); sheet.close(); tab = "promos"; await refresh("Promotion saved"); },
    ship: async f => { const v = f.elements, n = x => Number.isNaN(x) ? null : x; await api("admin/settings", { ship: { west: n(sen(v.west.value)), east: n(sen(v.east.value)), free: v.free.value.trim() ? n(sen(v.free.value)) : 0 } }); await refresh("Delivery saved"); },
    business: async f => { const v = f.elements; await api("admin/settings", { business: { name: v.bname.value.trim(), number: v.bnumber.value.trim(), address: v.baddress.value.trim() } }); await reload().catch(() => {}); await refresh("Business details saved"); }
  };
  const inside = x => el && el.isConnected && (el.contains(x) || sheet.contains(x));
  const fail = e => { if (e.status === 401 && !e.note) { sheet.close(); return enter(); } return e.note || why(e); };
  document.addEventListener("click", async e => { const b = e.target.closest("[data-ad]"); if (!b || !inside(b) || b.disabled || !ACT[b.dataset.ad]) return; try { const wait = ACT[b.dataset.ad](b); if (wait && wait.then) { b.disabled = true; await wait; } } catch (x) { const m = await fail(x); if (m) toast(m); } finally { b.disabled = false; } });
  document.addEventListener("submit", async e => { const f = e.target.closest("form[data-af]"); if (!f || !inside(f)) return; e.preventDefault(); const b = $("button:not([type=button])", f), m = $(".form-e", f); if (b.disabled) return; b.disabled = true; if (m) m.textContent = ""; try { await FORM[f.dataset.af](f); } catch (x) { if (!x.status && !x.note && !x.data) console.error(x); const text = await fail(x); if (text) { if (m && m.isConnected) m.textContent = text; else toast(text); } } finally { b.disabled = false; } });
  document.addEventListener("input", e => { if (!inside(e.target)) return; const li = row(e.target); if (li && e.target.dataset.k) $("[data-ad=save]", li).hidden = false; if (e.target.matches("[data-find]")) { find = e.target.value; const at = e.target.selectionStart; draw(); const i = $("[data-find]", el); i.focus(); i.setSelectionRange(at, at); } const f = e.target.closest("form[data-af=promo]"); if (!f) return;
    /* keep "15% off" in the titles true when the discount changes */
    if (e.target.name === "value" && f.elements.kind.value === "percent") { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 100) ["nen", "nms"].forEach(k => { const i = f.elements[k]; i.value = i.value.replace(new RegExp(`\\b${f.dataset.percent}%`), `${n}%`); }), f.dataset.percent = n; }
    stage(); });
  document.addEventListener("change", async e => { const kind = e.target.dataset && e.target.dataset.up, file = kind && e.target.files[0]; if (!file || !inside(e.target)) return; const spot = $(`[data-pic="${kind}"]`, sheet); spot.textContent = "Uploading…"; try { const { id } = await api("admin/file", { data: await shrink(file) }); if (kind === "promo") { shot = id; stage(); } else pics[kind] = id; spot.innerHTML = `<img src="${esc(picture(id))}" alt="">`; } catch (x) { spot.textContent = ""; toast(await fail(x) || ""); } e.target.value = ""; });

  return box => { el = box; if (sheet.open) sheet.close(); return enter(); };
};
