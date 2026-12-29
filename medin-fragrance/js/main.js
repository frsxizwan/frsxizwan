/* MÉDIN FRAGRANCE: page templates, routing and motion.
   Words, products and starting prices are in content.js. The bag, login and checkout are in shop.js.
   Colours and layout are in ../css/style.css. */
(() => {
  "use strict";

  const M = window.MEDIN, S = M.settings, U = M.ui, P = M.pages;
  const G = window.gsap, ST = window.ScrollTrigger;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = !!(G && ST) && !calm;
  const root = document.documentElement, page = document.getElementById("page");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Language and text helpers ---------- */
  let lang = S.startLanguage;
  try { lang = localStorage.getItem("medin-lang") || lang; } catch (e) { /* storage is optional */ }
  if (lang !== "ms") lang = "en";
  const t = v => typeof v === "string" ? v : (v && (v[lang] || v.en)) || "";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "’" }[c]));
  const br = v => esc(t(v)).replace(/\n/g, "<br>");
  const flat = v => t(v).replace(/\n/g, " ");
  const noteName = n => lang === "ms" ? M.noteNames[n] || n : n;
  const listNotes = a => a.map(noteName).map((n, i) => i ? n.charAt(0).toLowerCase() + n.slice(1) : n).join(", ");

  const bySlug = Object.fromEntries(M.products.map(p => [p.slug, p]));
  const seriesOf = id => M.series.find(s => s.id === id);
  const inSeries = id => M.products.filter(p => p.series === id);
  const onSale = list => list.map(x => bySlug[x]).filter(p => p && !p.off);
  const img = (kind, slug) => { const own = bySlug[slug] && bySlug[slug].pics; return own && (own[kind] || (kind !== "bottle" && own.tube)) || `assets/${kind}/${slug}.webp`; };
  const dot = `<img class="dot" src="assets/logo/mark-red.svg" alt="" width="26" height="26">`;

  /* ---------- Small templates ---------- */
  const title = (v, cls, tag = "h2", id = "") =>
    `<${tag} class="title ${cls}"${id && ` id="${id}"`} aria-label="${esc(flat(v))}"><span aria-hidden="true">${t(v).split("\n").map(l => l.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ")).join("<br>")}</span></${tag}>`;

  const stamp = p => ({ srikandi: " stamp", warisan: " frame" })[p.series] || "";
  const pack = p => `<img class="t" src="${img("tube", p.slug)}" alt="" loading="lazy" draggable="false" width="576" height="1300">${p.bottle === false ? "" : `<img class="b" src="${img("bottle", p.slug)}" alt="" loading="lazy" draggable="false" width="517" height="1300">`}`;
  const solo = p => (p.bottle === false ? " solo" : "") + (p.set ? " set" : "");
  const face = p => `<a class="card-link" href="#${p.slug}" draggable="false" aria-label="${esc(p.name)}"></a><span class="card-name"><b>${esc(p.name)}</b><span>${shop.priceTag(p)}</span></span>${shop.quick(p)}`;
  const card = p => `<div class="card" style="--c:${p.color}">
      <img class="a${stamp(p)}" src="${img("art", p.slug)}" alt="" loading="lazy" draggable="false">
      <span class="duo${solo(p)}">${pack(p)}</span>${face(p)}</div>`;
  const portraitCard = p => `<div class="card full"><img class="a" src="${img("art", p.slug)}" alt="" loading="lazy" draggable="false">${face(p)}</div>`;

  const arrows = (cls = "") => `<div class="arrows ${cls}"><button type="button" data-go="-1" aria-label="${esc(t(U.previous))}"></button><button type="button" data-go="1" aria-label="${esc(t(U.next))}"></button></div>`;
  const more = list => list ? `<div class="more"><p class="label">${esc(t(U.more))}</p><ul>${list.map(x => `<li><b>${esc(x.name)}</b><span>${esc(listNotes(x.notes))}</span></li>`).join("")}</ul></div>` : "";
  const strip = (list, label) => !list.length ? "" : `<div class="strip" data-slide><div class="cards" role="group" aria-label="${esc(label)}">${list.map(card).join("")}</div>${arrows()}</div>`;
  const gallery = (slides, label, start = 0) => `<div class="strip gal-wrap" data-slide data-start="${start}"><div class="gal" role="group" aria-label="${esc(label)}" data-cursor="drag">${slides.join("")}</div>${arrows("mid")}</div>`;
  const sizeOf = (s, p = {}) => p.size || s.size || S.size;
  const offer = s => { const all = shop.range(s.id, sizeOf(s)), [size, price] = all[0]; return `<div class="offer">${all.length > 1 ? `<div><p class="label">${esc(t(U.sizePrice))}</p><div class="chips">${all.map(([a, b]) => `<span class="chip priced"><span>${esc(a)}</span><b>${b}</b></span>`).join("")}</div></div>` : `<div><p class="label">${esc(t(U.size))}</p><div class="chips"><span class="chip">${esc(size)}</span></div></div>${price ? `<div><p class="label">${esc(t(U.price))}</p><p class="price">${price}</p></div>` : ""}`}</div>`; };
  const sizeCell = (s, p) => `<td class="r">${p ? shop.sizeTag(p) : `<span>${esc(sizeOf(s))}</span>`}</td>`;

  /* Customer reviews */
  const starRow = () => `<span class="stars" role="img" aria-label="${esc(t(U.stars))}"></span>`;
  const about = r => r.scent ? { href: r.scent, name: bySlug[r.scent].name } : { href: r.to, name: r.item };
  const words = (r, cls) => `<blockquote class="${cls}"><p>${esc(lang === "en" && r.en || r.text)}</p></blockquote>`;
  const by = r => esc(r.by) + (lang === "en" && r.en ? `, ${esc(t(U.translated))}` : "");
  const review = (r, i, shown = 99) => `<li class="say"${i >= shown ? " hidden" : ""}>${starRow()}${words(r, "say-text")}
      <div class="say-by"><img${r.photo ? "" : ` class="label-pic"`} src="${r.photo ? img("review", r.photo) : img("art", r.scent)}" alt="" loading="lazy" width="64" height="64"><p><a href="#${about(r).href}">${esc(about(r).name)}</a><span>${by(r)}</span></p></div></li>`;

  const photoStrip = (kind, o) => `<div class="strip people" data-slide><div class="cards" role="group" aria-label="${esc(t(o.alt))}" data-cursor="drag">${o.photos.map(x => `<img src="assets/${kind}/${x}.webp" alt="${esc(t(o.alt))}" loading="lazy" draggable="false" width="810" height="1080">`).join("")}</div>${arrows()}</div>`;

  const hero = (p, cls = "") => `<header class="hero">
      <div class="hero-head">${title(p.title, "t-hero", "h1")}</div>
      <div class="hero-cover ${cls}"><img src="assets/cover/${p.cover}.webp" alt="" fetchpriority="high"><div class="hero-say">${title(p.statement, "t-cover", "p")}</div></div>
    </header>
    <section class="intro">${dot}<p class="t-32" data-lines>${esc(t(p.intro))}</p>${dot}</section>`;

  /* A film: silent preview if "ambient", full player with sound and subtitles once you press it */
  const film = f => f ? `<figure class="film"><div class="film-box"><video src="assets/film/${f.file}.mp4" poster="assets/film/${f.file}.webp" preload="none" playsinline width="${f.width}" height="${f.height}" aria-label="${esc(t(f.title))}"${f.ambient ? " data-ambient" : ""}></video>
      <button type="button" class="film-play" aria-label="${esc(`${t(U.watch)}: ${t(f.title)}, ${f.length}`)}"><span><i></i>${esc(t(U.watch))}<small>${esc(f.length)}</small></span></button></div>
      <figcaption><h3>${esc(t(f.title))}</h3><p>${esc(t(f.text))}</p></figcaption></figure>` : "";

  const bleed = (image, caption) => `<figure class="bleed ${caption ? "shade" : ""}"><img src="assets/cover/${image}.webp" alt="" loading="lazy">${caption ? `<figcaption>${br(caption)}</figcaption>` : ""}</figure>`;

  /* ---------- The shop (shop.js) uses these ---------- */
  const shop = window.MedinShop({
    M, S, U, t, esc, title, card, pack, solo, img, petals: () => petals(), bySlug, seriesOf, noteName, links: a => links(a),
    lang: () => lang, hold: stop => { if (lenis) stop ? lenis.stop() : lenis.start(); else document.body.style.overflow = stop ? "hidden" : ""; },
    refresh: () => { const y = scrollY, r = resolve(location.hash.slice(1)); swap(r); setup(r.key, false); scrollTo(y, true); onScroll(); page.focus({ preventScroll: true }); },
    remeasure: () => { if (motion) ST.refresh(); }
  });

  /* ---------- Page templates ---------- */
  const petals = () => {
    const c = 553, pts = [];
    for (let i = 0; i <= 360; i++) {
      const a = i * Math.PI / 180, k = Math.cos(5 * a);
      const r = c * (.944 + .056 * Math.sign(k) * Math.pow(Math.abs(k), .72) - .006 * Math.cos(25 * a));
      pts.push(`${(c + r * Math.sin(a)).toFixed(1)} ${(c - r * Math.cos(a)).toFixed(1)}`);
    }
    return "M" + pts.join("L") + "Z";
  };

  const views = {
    home: () => `<section class="home" aria-label="${esc(S.brand)}">
        <h1 class="skip">${esc(S.brand)}</h1>
        <div class="flower" aria-hidden="true"><svg viewBox="0 0 1106 1106"><defs><path id="ring" d="M553 163a390 390 0 1 1-.01 0"/></defs><path class="petals" d="${petals()}"/><text><textPath href="#ring">${esc(P.home.ring)}</textPath></text></svg></div>
        <div class="wheel">${onSale(P.home.slider).map((p, i) => `<div class="ride${solo(p)}"><a href="#${p.slug}" data-cursor="discover" draggable="false" data-i="${i}" data-name="${esc(p.name)}" aria-label="${esc(p.name)}, ${esc(seriesOf(p.series).name)}">${pack(p).replace(/ loading="lazy"/g, "")}</a></div>`).join("")}</div>
        <p class="home-name" aria-hidden="true"></p>
        <a class="home-shop" href="#shop">${esc(t(U.shop))}</a>
        <a class="home-link" href="#privacy">${esc(t(U.privacy))}</a><a class="home-link right" href="#reviews">${esc(t(U.reviews))}</a>
      </section>`,

    collection: () => hero(P.collection) + M.series.map(s => {
      const list = s.picks ? onSale(s.picks) : inSeries(s.id), size = offer(s);
      const cards = film(s.film) + strip(list, s.name) + (s.layout === "table" ? "" : more(s.more)), open = `<section class="sec" id="s-${s.id}" data-pill="${esc(t(s.label))}">`;
      if (s.layout === "cover") return `${open}${title(s.title, "t-big")}
          <div class="row${s.tall ? " tall" : ""}"><div class="pic top"><img src="assets/cover/${s.image}.webp" alt="" loading="lazy"></div><div class="aside"><p class="t-20">${esc(t(s.text))}</p>${list.length && !s.picks ? size : ""}</div></div>${cards}</section>`;
      if (s.layout === "pair") return `${open}${title(s.title, "t-big")}
          <div class="row pair"><div class="cards">${list.slice(0, 2).map(card).join("")}${list.length === 1 ? portraitCard(list[0]) : ""}</div><div class="aside"><p class="t-20">${esc(t(s.text))}</p>${size}</div></div>${film(s.film)}${list.length > 2 ? strip(list.slice(2), s.name) : ""}${more(s.more)}</section>`;
      if (s.layout === "band") return `<section class="sec has-band" id="s-${s.id}" data-pill="${esc(t(s.label))}">
          <div class="band">${title(s.title, "")}<img src="assets/cut/${s.image}.webp" alt="" loading="lazy"></div>
          <p class="lead t-20">${esc(t(s.text))}</p><div class="sizes centre">${size}</div>${cards}</section>`;
      if (s.layout === "duo") return `${open}${title(s.title, "t-big")}<p class="lead t-20">${esc(t(s.text))}</p>
          <div class="two"><img src="assets/cover/${s.image}.webp" alt="" loading="lazy" width="960" height="1280"><div class="fleet"><svg viewBox="0 0 1106 1106" aria-hidden="true"><path d="${petals()}"/></svg>${onSale(s.fleet).map(p => `<a href="#${p.slug}" data-cursor="discover"><img src="${img("bottle", p.slug)}" alt="${esc(p.name)}" loading="lazy" draggable="false" width="510" height="1300"></a>`).join("")}</div></div><div class="sizes centre">${size}</div>${cards}</section>`;
      if (s.layout === "map") return `${open}${title(s.title, "t-big")}<p class="lead t-20">${esc(t(s.text))}</p><div class="sizes centre">${size}</div>
          <div class="atlas"><div class="legend"><p class="label">${esc(t(s.hint))}</p><ul>${list.map(p => `<li><a href="#${p.slug}" data-spot="${p.slug}"><b>${esc(p.name)}</b><span>${esc(listNotes(p.notes))}</span></a></li>`).join("")}</ul></div>
          <div class="map"><img src="assets/cover/${s.image}.webp" alt="${esc(t(s.alt))}" loading="lazy" width="1460" height="2068">${list.filter(p => s.spots[p.slug]).map(p => `<a class="spot" href="#${p.slug}" data-spot="${p.slug}" data-cursor="discover" tabindex="-1" aria-hidden="true" style="${["left", "top", "width", "height"].map((k, i) => `${k}:${s.spots[p.slug][i]}%`).join(";")}"></a>`).join("")}</div></div>${cards}</section>`;
      return `${open}${title(s.title, "t-big")}<p class="lead t-20">${esc(t(s.text))}</p>${shop.range(s.id).length > 1 ? `<div class="sizes centre">${size}</div>` : ""}
          <div class="wide${s.emblem ? " emblem" : ""}"><img src="assets/cover/${s.image}.webp" alt="" loading="lazy"></div>
          <table class="tbl"><thead><tr><th scope="col">${esc(t(U.scent))}</th><th scope="col">${esc(t(U.notes))}</th><th scope="col" class="r">${esc(t(U.sizePrice))}</th></tr></thead>
          <tbody>${list.map(p => `<tr><td><a href="#${p.slug}">${esc(p.name)}</a></td><td>${esc(listNotes(p.notes))}</td>${sizeCell(s, p)}</tr>`).join("")}${(s.more || []).map(x => `<tr><td>${esc(x.name)}</td><td>${esc(listNotes(x.notes))}</td>${sizeCell(s)}</tr>`).join("")}</tbody></table>${cards}</section>`;
    }).join("") + bleed(P.collection.outro),

    notes: () => hero(P.notes, "tint") + P.notes.families.map(f => `<section class="sec" id="s-${f.id}" data-pill="${esc(t(f.label))}">
        ${title(f.title, "t-big")}<p class="lead t-20">${esc(t(f.text))}</p>
        <table class="tbl by-note"><thead><tr><th scope="col">${esc(t(U.note))}</th><th scope="col">${esc(t(U.foundIn))}</th></tr></thead>
        <tbody>${f.notes.map(n => `<tr><td>${esc(noteName(n))}</td><td>${M.products.filter(p => p.notes.includes(n)).map(p => `<a href="#${p.slug}">${esc(p.name)}</a>`).join(", ")}</td></tr>`).join("")}</tbody></table>
        ${gallery(onSale(f.gallery).map(p => `<a href="#${p.slug}" draggable="false" style="--c:${p.color}"><img class="fill${stamp(p)}" src="${img("art", p.slug)}" alt="" loading="lazy" draggable="false"><b>${esc(p.name)}</b></a>`), flat(f.title), 1)}
      </section>`).join(""),

    experience: () => { const E = P.experience; return hero(E) + `<section class="gold">
        <div class="gold-head">${E.bandLabels.map(l => `<span>${br(l)}</span>`).join("")}${title(E.bandTitle, "t-big")}</div>
        <div class="stack">${E.cards.map((c, i) => `<div class="stick"><article class="xcard">
          <div class="xcard-pic"><img src="${c.image}" alt="" loading="lazy"></div>
          <div class="xcard-body"><p class="num" aria-hidden="true">0${i + 1}.</p>
            <div class="xgrid top"><h3>${esc(t(c.title))}</h3><div><p class="label">${esc(t(U.where))}</p><p>${esc(t(c.where))}</p></div></div>
            <div class="xgrid"><div><p class="label">${esc(t(U.visit))}</p><p>${esc(t(c.visit))}</p>${c.link ? `<p><a class="under" href="#${c.link.to}">${esc(t(c.link.text))}</a></p>` : ""}</div><div><p class="label">${esc(t(U.find))}</p><p>${esc(t(c.find))}</p></div></div></div>
        </article></div>`).join("")}</div></section>`; },

    about: () => { const A = P.about; return hero(A) + film(A.film) + `<section class="row tall opening"><div class="pic"><img src="assets/cover/${A.opening.image}.webp" alt="" loading="lazy" width="870" height="1078"></div><div class="aside"><div><h2>${esc(t(A.opening.title))}</h2><p class="t-20">${esc(t(A.opening.text))}</p></div></div></section><section class="scatter"><div class="scatter-in"><p>${br(A.scatter)}</p>${A.shapes.map(s => `<img src="assets/cut/${s}.webp" alt="">`).join("")}</div></section>
      <section class="intro">${dot}<p class="t-32" data-lines>${esc(t(A.story))}</p>${dot}</section>
      ${bleed(A.band, A.bandCaption)}
      <section class="intro">${dot}<p class="t-32" data-lines>${esc(t(A.closing))}</p>${dot}</section>
      <img class="closing" src="assets/cover/${A.closingImage}.webp" alt="" loading="lazy" width="1300" height="1839">`; },

    reviews: () => { const R = P.reviews, big = M.reviews.filter(r => r.big), rest = M.reviews.filter(r => !r.big); return `<header class="hero"><div class="hero-head">${title(R.title, "t-hero", "h1")}</div></header>
      <p class="rating">${starRow()}<a href="${esc(S.shops[0].url)}" target="_blank" rel="noopener" class="t-32">${esc(t(R.rating))}</a></p>
      <div class="strip voices" data-slide><div class="cards" role="group" aria-label="${esc(t(U.said))}">${big.map(r => `<figure class="voice"><img src="${img("review", r.photo)}" alt="" draggable="false" width="900" height="1195">
        <figcaption>${words(r, "quote")}<p class="voice-by"><a class="under" href="#${about(r).href}" draggable="false">${esc(about(r).name)}</a><span>${by(r)}</span></p></figcaption></figure>`).join("")}</div>${arrows()}</div>
      <section class="says" aria-label="${esc(t(U.said))}"><ul>${rest.map((r, i) => review(r, i, 6)).join("")}</ul>
        <p class="says-end"><button type="button" class="pill-btn" data-more>${esc(t(U.moreReviews))}</button></p></section>
      <section class="sec">${title(R.shelf.title, "t-big")}<p class="lead t-20">${esc(t(R.shelf.text))}</p>${photoStrip("photo", R.shelf)}</section>
      <section class="sec">${title(R.popup.title, "t-big")}<p class="lead t-20">${esc(t(R.popup.text))}</p>${photoStrip("popup", R.popup)}</section>`; },

    contact: () => { const C = P.contact; return `<section class="contact"><div class="pit" aria-hidden="true"></div>
      <div class="contact-text">${title(C.title, "t-big", "h1")}<p class="t-lead">${br(C.lead)}</p>
        <div class="cols"><div><p class="label">${esc(t(U.boutique))}</p>${boutique()}</div>
          <div><p class="label">${esc(t(U.online))}</p>${links(S.shops)}</div>
          <div><p class="label">${esc(t(U.follow))}</p>${links(S.social)}</div></div>
        <p>${esc(t(U.question))}</p><p><a class="mail" href="mailto:${S.email}">${S.email}</a></p>
        <div class="fine"><p>${["delivery", "privacy"].map(k => `<a class="inline" href="#${k}" style="text-decoration-color:currentColor">${esc(t(U[k]))}</a>`).join(" ")}</p>${shop.seller()}</div></div></section>`; },

    delivery: () => `<header class="hero"><div class="hero-head">${title(P.delivery.title, "t-hero", "h1")}</div></header><section class="plain t-20">${P.delivery.parts.map(x => `<h2>${esc(t(x.title))}</h2>${(x.text[lang] || x.text.en).map(y => shop.fees(y)).filter(Boolean).map(y => `<p>${esc(y)}</p>`).join("")}`).join("")}
      <p><a class="under" href="${esc(S.social.find(x => x.name === "WhatsApp").url)}" target="_blank" rel="noopener">WhatsApp</a><br><a class="under" href="mailto:${S.email}">${S.email}</a></p><p>${shop.seller()}</p></section>`,

    privacy: () => `<header class="hero"><div class="hero-head">${title(P.privacy.title, "t-hero", "h1")}</div></header><section class="plain t-20">${(P.privacy.text[lang] || P.privacy.text.en).map(x => `<p>${esc(x)}</p>`).join("")}</section>`
  };

  const links = a => `<ul>${a.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a></li>`).join("")}</ul>`;
  const boutique = () => `<p>${esc(S.boutique.name)}<br>${S.boutique.lines.map(esc).join("<br>")}</p><a class="inline" style="text-decoration-color:currentColor" href="${esc(S.boutique.map)}" target="_blank" rel="noopener">Google Maps</a>${S.boutique.waze ? `<br><a class="inline" style="text-decoration-color:currentColor" href="${esc(S.boutique.waze)}" target="_blank" rel="noopener">Waze</a>` : ""}`;

  const productView = p => {
    const s = seriesOf(p.series), mates = inSeries(p.series).filter(x => x !== p), rest = M.products.filter(x => x.series !== p.series);
    const others = mates.concat(rest).slice(0, 12);
    const poster = { srikandi: "flanker", "teruna-dara": "teruna", jalanampas: "sja", zoo: "shop", kl: "kl-map", warisan: "warisan", armada: "armada", hybrid: "hybrid" }[p.series] || "garden";
    const said = M.reviews.filter(r => r.scent === p.slug).slice(0, 3);
    const full = [p.name, p.type].filter(Boolean).join(", ");
    return `<article class="prod">
      <div class="prod-top">${title(p.set ? p.name.replace(" & ", "\n& ") : p.name.replace(/ (?=\S+$)/, "\n"), "t-prod", "h1")}
        <div class="prod-meta"><p><a href="#${s.id}">${esc(s.name)}</a></p><p>${p.type ? `${esc(p.type)}<br>` : ""}${esc(t(U[p.style]))}</p></div></div>
      <div class="jar${solo(p)}"><img src="${img(p.bottle === false ? "tube" : "bottle", p.slug)}" alt="${esc(p.name)}" width="517" height="1300" fetchpriority="high"></div>
      <section class="intro prod-intro">${dot}${p.quote ? `<p class="quote" lang="${p.quoteLang || "ms"}">${esc(p.quote)}</p>` : ""}<p class="t-32" data-lines>${esc(t(p.text))}</p><p class="t-32"><strong>${esc(t(U.notes))}:</strong> ${esc(listNotes(p.notes))}</p>${p.parents ? `<p class="t-20"><span class="label">${esc(t(U.pairs))}</span><br>${p.parents.map(x => `<a class="under" href="#${x}">${esc(bySlug[x].name)}</a>`).join(` ${esc(t(U.and))} `)}</p>` : ""}${dot}</section>
      <section class="spec"><div><p class="label">${esc(t(U.wear))}</p><p>${esc(t(U.wearText))}</p></div>
        <div>${shop.sizePicker(p)}</div><div><p class="label">${esc(t(U.buy))}</p>${links(S.shops)}</div></section>
      ${gallery([
        ...(p.bottle === false ? [] : [`<div style="--c:${p.color}"><img class="fill${stamp(p)}" src="${img("art", p.slug)}" alt="" loading="lazy" draggable="false"></div>`]),
        `<div class="sq"><img class="fill" src="${img("scene", p.slug)}" alt="${esc(full)}" loading="lazy" draggable="false"></div>`,
        `<div style="--c:${p.color}"><div class="duo${solo(p)}">${pack(p)}</div></div>`,
        ...(p.photo ? [`<div class="ph"><img class="fill" src="assets/photo/${p.photo}.webp" alt="" loading="lazy" draggable="false"><b>${esc(t(U.customerPhoto))}</b></div>`] : []),
        `<div><img class="fill" src="assets/cover/${poster}.webp" alt="" loading="lazy" draggable="false"></div>`
      ], p.name, p.bottle === false ? 0 : 1)}
      ${said.length ? `<section class="says few"><h2>${esc(t(U.said))}</h2><ul>${said.map(r => review(r, 0)).join("")}</ul><p class="says-end"><a class="pill-btn" href="#reviews">${esc(t(U.allReviews))}</a></p></section>` : ""}
      <section class="sec">${title(U.others, "t-big")}${strip(others, flat(U.others))}</section></article>${shop.buyBar(p)}`;
  };

  /* ---------- Header, menu, footer ---------- */
  const menu = $(".menu"), burger = $(".burger"), foot = $(".foot"), pills = $(".pills"), curtain = $(".curtain");
  const NAV = ["shop", "collection", "notes", "experience"], SMALL = ["reviews", "about", "contact"];
  let route = "", menuOpen = false;

  const chrome = view => {
    const cur = k => k === view || (k === "collection" && bySlug[view]) ? ' aria-current="page"' : "";
    root.lang = lang;
    $$(".langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    $(".langs").setAttribute("aria-label", t(U.language));
    $("[data-ui=skip]").textContent = t(U.skip);
    $(".roll-a").textContent = t(U.menu); $(".roll-b").textContent = t(U.close);
    burger.setAttribute("aria-label", t(menuOpen ? U.close : U.menu));
    menu.innerHTML = `<ol>${NAV.map(k => `<li><a href="#${k}"${cur(k)}><span class="w">${esc(t(U[k]))}</span><img src="assets/logo/mark-light.svg" alt=""></a></li>`).join("")}</ol>
      <div class="menu-small">${SMALL.map(k => `<a href="#${k}"${cur(k)}>${esc(t(U[k]))}</a>`).join("")}<a href="#account"${cur("account")}>${esc(shop.accountLabel())}</a></div>`;
    shop.head(view);
    foot.hidden = ["home", "contact", "checkout", "admin"].includes(view);
    foot.classList.toggle("flush", ["collection", "about", "experience"].includes(view));
    foot.innerHTML = `<div class="foot-word"><img src="assets/logo/wordmark-light.svg" alt="MÉDIN" width="658" height="147"></div>
      <div class="foot-grid">
        <div class="foot-col"><img class="foot-mark" src="assets/logo/mark-light.svg" alt="" width="92" height="89"><small>© ${new Date().getFullYear()} ${esc(S.brand)}<br>${esc(P.home.ring)}</small></div>
        <div class="foot-col"><ul>${NAV.concat("about", "reviews").map(k => `<li><a href="#${k}"${cur(k)}>${esc(t(U[k]))}</a></li>`).join("")}</ul><ul><li><a href="#contact">${esc(t(U.contact))}</a></li><li><a href="#account">${esc(shop.accountLabel())}</a></li></ul></div>
        <div class="foot-col"><div><p class="label">${esc(t(U.boutique))}</p>${boutique()}</div><div><p class="label">${esc(t(U.online))}</p>${links(S.shops)}</div></div>
        <div class="foot-col"><div><p class="label">${esc(t(U.follow))}</p>${links(S.social)}</div><div><p class="t-20">${esc(t(U.question))}</p><a class="mail" href="mailto:${S.email}">${S.email}</a></div></div>
      </div>
      <div class="foot-end">${["delivery", "privacy"].map(k => `<a href="#${k}" style="text-decoration-color:currentColor">${esc(t(U[k]))}</a>`).join("")}${shop.seller() || "<span>Kuala Lumpur, Malaysia</span>"}</div>`;
  };

  const toggleMenu = open => {
    if (open === menuOpen) return;
    menuOpen = open;
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", t(open ? U.close : U.menu));
    menu.inert = !open;
    if (lenis) open ? lenis.stop() : lenis.start(); else document.body.style.overflow = open ? "hidden" : "";
    if (!motion) { menu.style.cssText = open ? "visibility:visible;clip-path:none" : ""; return; }
    G.killTweensOf([menu, ...$$("*", menu)]);
    if (open) {
      const words = $$("li .w", menu); words.forEach(letters);
      G.set(menu, { visibility: "visible" });
      G.fromTo(menu, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .8, ease: "expo.inOut" });
      G.fromTo($$(".l", menu), { yPercent: 120, rotate: 12 }, { yPercent: 0, rotate: 0, duration: 1, ease: "expo.out", stagger: .018, delay: .35 });
      G.fromTo($$("li", menu), { "--rule": 0 }, { "--rule": 1, duration: 1.1, ease: "expo.inOut", stagger: .07, delay: .25 });
      G.fromTo(".menu-small a", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: "expo.out", stagger: .06, delay: .7 });
    } else G.to(menu, { clipPath: "inset(0% 0% 100% 0%)", duration: .65, ease: "expo.inOut", onComplete: () => G.set(menu, { visibility: "hidden" }) });
  };

  /* ---------- Splitting type for the reveals ---------- */
  function letters(word) {
    if (word.dataset.split) return;
    word.dataset.split = 1;
    const node = word.firstChild, str = word.textContent, fs = parseFloat(getComputedStyle(word).fontSize), r = document.createRange(), at = [];
    for (let i = 0; i < str.length; i++) { r.setStart(node, i); r.setEnd(node, i + 1); at.push(r.getBoundingClientRect()); }
    word.innerHTML = [...str].map(c => `<span class="m"><span class="l">${esc(c)}</span></span>`).join("");
    /* put the font's own kerning back, letter by letter */
    $$(".l", word).forEach((l, i) => { if (at[i + 1]) { const k = (at[i + 1].left - at[i].left - l.offsetWidth) / fs; if (Math.abs(k) < .3) l.parentNode.style.marginRight = `${(k - .04).toFixed(3)}em`; } });
  }
  function lines(p) {
    const text = p.textContent;
    p.innerHTML = text.split(" ").map(w => `<span style="display:inline-block">${esc(w)}</span>`).join(" ");
    const rows = []; let y = null;
    [...p.children].forEach(w => { if (y === null || Math.abs(w.offsetTop - y) > 4) { rows.push([]); y = w.offsetTop; } rows[rows.length - 1].push(w.textContent); });
    p.innerHTML = rows.map(r => `<span class="ln"><span>${esc(r.join(" "))}</span></span>`).join(" ");
    return { spans: $$(".ln > span", p), restore: () => { p.textContent = text; } };
  }
  function fit() {
    $$(".title", page).forEach(h => {
      h.style.fontSize = "";
      const cs = getComputedStyle(h), room = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), widest = Math.max(...$$(".w", h).map(w => w.getBoundingClientRect().width));
      if (widest > room && room > 0) h.style.fontSize = `${(parseFloat(cs.fontSize) * room / widest * .985).toFixed(2)}px`;
    });
  }

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (motion) {
    G.registerPlugin(ST); G.config({ nullTargetWarn: false });
    if (window.Lenis) {
      lenis = new window.Lenis({ autoRaf: false, lerp: .11 });
      lenis.on("scroll", ST.update);
      G.ticker.add(time => lenis.raf(time * 1000));
      G.ticker.lagSmoothing(0);
    }
  }
  const scrollTo = (target, jump) => {
    if (lenis && jump) lenis.resize();
    const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY;
    if (lenis) lenis.scrollTo(y, { immediate: !!jump, force: true, duration: 1.4 }); else window.scrollTo(0, y);
  };

  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, atFoot = !foot.hidden && foot.getBoundingClientRect().top < innerHeight * .55;
    root.classList.toggle("is-down", y > 90);
    if (Math.abs(y - lastY) > 6 || y < 90) { root.classList.toggle("is-away", (y > lastY && y > 90) || atFoot); lastY = y; }
    if (pills.syncNow) pills.syncNow();
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Per-page behaviour ---------- */
  let off = [], ctx = null;
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };
  const every = fn => {
    if (G) { G.ticker.add(fn); off.push(() => G.ticker.remove(fn)); return; }
    let id; const loop = now => { fn(now / 1000); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); off.push(() => cancelAnimationFrame(id));
  };

  /* Sideways rows: native scrolling, plus mouse drag, buttons and arrow keys */
  function slider(wrap) {
    const el = $(".cards, .gal", wrap), kids = [...el.children], [prev, next] = $$(".arrows button", wrap), centre = el.classList.contains("gal");
    const stop = k => clamp(centre ? k.offsetLeft - (el.clientWidth - k.offsetWidth) / 2 : k.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), 0, el.scrollWidth - el.clientWidth);
    const nearest = (x = el.scrollLeft) => kids.reduce((a, k, i) => Math.abs(stop(k) - x) < Math.abs(stop(kids[a]) - x) ? i : a, 0);
    const to = (i, smooth = true) => el.scrollTo({ left: stop(kids[clamp(i, 0, kids.length - 1)]), behavior: smooth && !calm ? "smooth" : "auto" });
    const sync = () => { prev.disabled = el.scrollLeft < 4; next.disabled = el.scrollLeft > el.scrollWidth - el.clientWidth - 4; prev.parentNode.style.visibility = prev.disabled && next.disabled ? "hidden" : ""; };
    const step = d => { const n = centre ? 1 : Math.max(1, Math.floor(el.clientWidth / kids[0].offsetWidth) - 1); to(nearest() + d * n); };
    on(prev, "click", () => step(-1)); on(next, "click", () => step(1)); on(el, "scroll", () => { sync(); if (centre) return; const k = nearest(); if (k !== near) { near = k; window.MedinSound.play("glass", { force: .5 }); } }, { passive: true });
    on(wrap, "keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); to(nearest() + (e.key === "ArrowRight" ? 1 : -1)); } });
    let d = null, moved = false, near = 0, timer;
    on(el, "pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; clearTimeout(timer); d = { x: e.clientX, s: el.scrollLeft, last: e.clientX, v: 0 }; moved = false; });
    on(window, "pointermove", e => { if (!d) return; const dx = e.clientX - d.x; if (!moved && Math.abs(dx) < 6) return; moved = true; el.classList.add("is-drag"); d.v = d.v * .6 + (e.clientX - d.last) * .4; d.last = e.clientX; el.scrollLeft = d.s - dx; });
    on(window, "pointerup", () => { if (!d) return; const v = d.v; d = null; if (!moved) return; to(nearest(el.scrollLeft - v * 14)); timer = setTimeout(() => el.classList.remove("is-drag"), 650); });
    on(el, "click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    const start = +wrap.dataset.start || 0; if (start) to(start, false);
    near = nearest();
    on(window, "resize", () => { if (centre) to(nearest(), false); near = nearest(); sync(); });
    sync();
  }

  /* Films */
  function player(box, f) {
    const v = $("video", box), b = $(".film-play", box), quiet = "ambient" in v.dataset && !calm && !(navigator.connection && navigator.connection.saveData); let live = false;
    off.push(() => v.pause());
    if (quiet) {
      v.muted = true; v.loop = true;
      const eye = new IntersectionObserver(([e]) => { if (live) return; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .45 });
      eye.observe(v); off.push(() => eye.disconnect());
    }
    on(b, "click", () => {
      live = true; b.hidden = true; v.muted = false; v.loop = false; v.controls = true; if (v.readyState) v.currentTime = 0;
      if (f.captions && window.VTTCue && !v.textTracks.length) [["ms", "Bahasa Malaysia"], ["en", "English"]].forEach(([code, label]) => {
        const track = v.addTextTrack("subtitles", label, code);
        f.captions.forEach((c, i) => track.addCue(new VTTCue(c.at, f.captions[i + 1] ? f.captions[i + 1].at : v.duration || c.at + 8, c[code])));
        track.mode = code === lang ? "showing" : "disabled";
      });
      v.focus({ preventScroll: true }); v.play().catch(() => {});
    });
    on(v, "ended", () => { live = false; b.hidden = false; v.controls = false; if (quiet) { v.muted = true; v.loop = true; } v.load(); });
  }

  /* Map: the name and its landmark light up together */
  function atlas(box) {
    const all = $$("[data-spot]", box), light = id => all.forEach(a => a.classList.toggle("on", a.dataset.spot === id));
    const from = e => { const a = e.target.closest("[data-spot]"); light(a ? a.dataset.spot : ""); };
    on(box, "pointerover", from); on(box, "focusin", from); on(box, "pointerleave", () => light("")); on(box, "focusout", () => light(""));
  }

  function sectionPills() {
    const secs = $$("[data-pill]", page);
    pills.hidden = !secs.length; pills.classList.remove("on"); pills.syncNow = null;
    if (!secs.length) return;
    pills.innerHTML = `<i></i>${secs.map((s, i) => `<button type="button" data-n="${i}">${esc(s.dataset.pill)}</button>`).join("")}`;
    const btns = $$("button", pills); let active = -1;
    const mark = () => { const b = btns[Math.max(0, active)]; pills.style.setProperty("--pw", `${b.offsetWidth}px`); pills.style.setProperty("--px", `${b.offsetLeft}px`); };
    pills.syncNow = () => {
      const mid = innerHeight * .55, first = secs[0].getBoundingClientRect().top, end = secs[secs.length - 1].getBoundingClientRect().bottom;
      pills.classList.toggle("on", first < innerHeight * .75 && end > innerHeight * .6);
      let n = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) n = i; });
      if (n !== active) { active = n; btns.forEach((b, i) => i === n ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")); mark(); const b = btns[n]; pills.scrollTo({ left: b.offsetLeft - (pills.clientWidth - b.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" }); }
    };
    btns.forEach((b, i) => on(b, "click", () => scrollTo(secs[i].getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(secs[i]).paddingTop) * .45)));
    on(window, "resize", mark);
    pills.syncNow(); if (document.fonts) document.fonts.ready.then(mark);
  }

  /* Home: the bottles ride the flower */
  function wheelOfBottles(box, fresh) {
    const rides = $$(".ride", box), n = rides.length, svg = $(".flower svg", box), name = $(".home-name", box), text = $("text", svg);
    const ringFit = () => { const L = text.getComputedTextLength(), now = parseFloat(getComputedStyle(text).fontSize); if (L) text.style.fontSize = `${now * (2 * Math.PI * 390 * .965) / L}px`; };
    ringFit(); if (document.fonts) document.fonts.ready.then(ringFit);
    let pos = fresh && motion ? -3 : 0, target = 0, prevPos = pos, vel = 0, shown = -1, idle = 0, d = null, moved = false, played = false, before = 0, gap = 1, H = 1, W = 1;
    const size = () => { H = rides[0].offsetHeight; W = innerWidth; gap = Math.max(W * .3, H * .87); };
    size(); on(window, "resize", size);
    const wrap = v => ((v % n) + n) % n;
    const off1 = (i, p) => { const k = wrap(i - p + n / 2) - n / 2; return k; };
    const draw = () => {
      rides.forEach((r, i) => {
        const k = off1(i, pos), a = Math.abs(k), x = k * gap;
        if (Math.abs(x) > W / 2 + H) { r.style.visibility = "hidden"; return; }
        const blur = clamp((a - .9) * 3.4, 0, 6) + clamp(Math.abs(vel) * 22, 0, 5);
        r.style.visibility = "visible"; r.style.zIndex = 100 - Math.round(a * 10);
        r.style.transform = `translate3d(${x.toFixed(1)}px,${(k * k * H * .05).toFixed(1)}px,0) rotate(${(k * 11).toFixed(2)}deg) scale(${(1 - Math.min(a * .13, .34)).toFixed(3)})`;
        r.style.filter = blur > .3 ? `blur(${blur.toFixed(1)}px)` : "none";
      });
      svg.style.transform = `rotate(${(-pos * 16).toFixed(2)}deg)`;
      const c = wrap(Math.round(pos)) % n;
      if (c !== shown) { if (played) window.MedinSound.play("glass", { force: .45 + Math.abs(vel) * 6 }); shown = c; name.textContent = rides[c].firstElementChild.dataset.name; if (motion) G.fromTo(name, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, overwrite: true }); }
    };
    every(time => {
      const dt = before ? clamp(time - before, .001, .05) : .016; before = time;
      if (!d && idle && performance.now() - idle > 160) { target = Math.round(target); idle = 0; }
      pos = calm ? target : pos + (target - pos) * (1 - Math.exp(-dt * 6)); vel = vel * .7 + (pos - prevPos) * .3;
      if (Math.abs(target - pos) < .0004) pos = target;
      if (pos !== prevPos || shown < 0 || Math.abs(vel) > 1e-4) draw();
      prevPos = pos;
    });
    draw(); on(window, "resize", draw);
    const nudge = v => { played = true; target += v; idle = performance.now(); };
    on(box, "wheel", e => { if (menuOpen) return; e.preventDefault(); const v = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; nudge(clamp(v * (e.deltaMode ? 18 : 1), -160, 160) * .0034); }, { passive: false });
    on(window, "keydown", e => { if (menuOpen || $("dialog[open]")) return; const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); played = true; target = Math.round(target) + s; } });
    on(box, "pointerdown", e => { if (e.button || e.target.closest(".home-link, .home-shop")) return; moved = false; d = { id: e.pointerId, x: e.clientX, y: e.clientY, s: target, last: 0, v: 0 }; });
    on(window, "pointermove", e => {
      if (!d || e.pointerId !== d.id) return;
      const m = e.clientX - d.x + (e.pointerType === "mouse" ? 0 : e.clientY - d.y);
      if (!moved && Math.abs(m) < 7) return;
      moved = played = true; box.classList.add("is-drag"); d.v = d.v * .6 + (m - d.last) * .4; d.last = m; target = d.s - m / gap;
    });
    const end = e => { if (!d || (e && e.pointerId !== d.id)) return; if (moved) target = Math.round(target - d.v * 9 / gap); d = null; box.classList.remove("is-drag"); };
    on(window, "pointerup", end); on(window, "pointercancel", end);
    on(box, "click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    on(box, "focusin", e => { const a = e.target.closest("[data-i]"); if (a && a.matches(":focus-visible")) target = Math.round(target) + Math.round(off1(+a.dataset.i, Math.round(target))); });
    if (fresh && motion) {
      G.from(".flower", { scale: .2, rotate: -140, duration: 1.7, ease: "expo.out" });
      G.from(".home-shop, .home-link", { opacity: 0, duration: .8, delay: .9 });
    }
  }

  /* Contact: a pile you can pick through */
  function pile(pit) {
    const X = window.Matter; if (!X) return;
    const { Engine, Bodies, Body, Composite, Constraint, Query, Vector } = X;
    const seed = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const tall = { bottle: 1.62, tube: 1.55, art: .86, cut: 1.02 };
    let engine, items = [], hold = null, W, H, last = 0, stamp0 = 0;
    const build = () => {
      pit.innerHTML = ""; items = []; hold = null; W = pit.clientWidth; H = pit.clientHeight;
      engine = Engine.create({ enableSleeping: true }); engine.gravity.y = 1.15;
      const u = Math.sqrt(W * H) * .232, wall = { isStatic: true, friction: .4 };
      Composite.add(engine.world, [Bodies.rectangle(W / 2, H + 60, W * 3, 120, wall), Bodies.rectangle(-60, H / 2 - H, 120, H * 5, wall), Bodies.rectangle(W + 60, H / 2 - H, 120, H * 5, wall)]);
      P.contact.pile.forEach((entry, i) => {
        const [kind, file] = entry.split(":"), pic = new Image(); pic.src = img(kind, file); pic.alt = ""; pic.draggable = false; pit.append(pic);
        const add = () => {
          const h = u * tall[kind], w = h * (pic.naturalWidth / pic.naturalHeight || .5), x = W * (.16 + .68 * seed(i + 1)), y = -h * .7 - i * u * .95, o = { restitution: .18, friction: .45, density: .0012, slop: .04 };
          let b;
          if (kind === "bottle") b = Body.create({ parts: [Bodies.rectangle(x, y + h * .135, w * .98, h * .72, { chamfer: { radius: w * .1 } }), Bodies.rectangle(x, y - h * .36, w * .58, h * .28)], ...o });
          else if (kind === "cut") b = Bodies.rectangle(x, y, w * .84, h * .88, { ...o, chamfer: { radius: Math.min(w, h) * .36 } });
          else b = Bodies.rectangle(x, y, w * .97, h * .98, { ...o, chamfer: { radius: kind === "tube" ? w * .1 : w * .04 } });
          const cx = w / 2 + (b.position.x - x), cy = h / 2 + (b.position.y - y);
          Body.setAngle(b, (seed(i + 40) - .5) * 1.1);
          pic.style.cssText = `width:${w}px;height:${h}px;transform-origin:${cx}px ${cy}px;will-change:transform`;
          items.push({ b, pic, cx, cy }); Composite.add(engine.world, b);
        };
        return pic.complete && pic.naturalWidth ? add() : (pic.onload = () => { add(); if (calm) settle(); });
      });
      if (calm) settle();
    };
    const paint = () => items.forEach(o => { o.pic.style.transform = `translate3d(${(o.b.position.x - o.cx).toFixed(1)}px,${(o.b.position.y - o.cy).toFixed(1)}px,0) rotate(${o.b.angle.toFixed(4)}rad)`; });
    const settle = () => { for (let i = 0; i < 420; i++) Engine.update(engine, 1000 / 60); paint(); };
    build();
    let ready; on(window, "resize", () => { if (pit.clientWidth === W && Math.abs(pit.clientHeight - H) < 120) return; clearTimeout(ready); ready = setTimeout(build, 250); });
    if (calm) return;
    every(time => { const now = time * 1000, dt = last ? clamp(now - last, 1, 40) : 16; last = now; stamp0 += dt; let k = 0; while (stamp0 >= 1000 / 60 && k++ < 3) { Engine.update(engine, 1000 / 60); stamp0 -= 1000 / 60; } paint(); });
    const at = e => { const r = pit.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const under = p => Query.point(items.map(o => o.b), p)[0];
    on(pit, "pointerdown", e => {
      const p = at(e); let b = under(p); if (!b) return; b = b.parent || b; items.forEach(o => X.Sleeping.set(o.b, false));
      if (e.pointerType !== "mouse") { Body.setVelocity(b, { x: (p.x < b.position.x ? 5 : -5), y: -15 }); Body.setAngularVelocity(b, p.x < b.position.x ? .12 : -.12); return; }
      e.preventDefault(); hold = Constraint.create({ pointA: p, bodyB: b, pointB: Vector.sub(p, b.position), stiffness: .09, damping: .12, length: 0 }); Composite.add(engine.world, hold); pit.style.cursor = "grabbing";
    });
    on(window, "pointermove", e => { if (hold) { hold.pointA = at(e); X.Sleeping.set(hold.bodyB, false); } else if (e.target === pit) pit.style.cursor = under(at(e)) ? "grab" : ""; });
    on(window, "pointerup", () => { if (hold) { Composite.remove(engine.world, hold); hold = null; pit.style.cursor = ""; } });
  }

  function setup(view, fresh) {
    $$("[data-slide]", page).forEach(slider);
    $$(".atlas", page).forEach(atlas);
    const films = view === "about" ? [P.about.film] : view === "collection" ? M.series.map(s => s.film) : [];
    films.filter(Boolean).forEach((f, i) => player($$(".film", page)[i], f));
    sectionPills();
    fit();
    window.MedinSound.page(view);
    shop.ready(view, page, on);
    const rest = $("[data-more]", page);
    if (rest) on(rest, "click", () => { const next = $$(".say[hidden]", page); next.forEach(li => { li.hidden = false; }); rest.parentNode.hidden = true; $("a", next[0]).focus({ preventScroll: true }); if (motion) ST.refresh(); });
    const jar = $(".jar", page), jarTop = () => { if (!jar) return; const small = innerWidth <= 760, el = $(small ? ".prod-meta" : ".prod .title", page), b = el.offsetTop + el.offsetHeight; jar.style.top = small ? `${b + 26}px` : `${Math.round(clamp(b + innerHeight * .045, innerHeight * .5, Math.max(b + 24, innerHeight * .76)))}px`; };
    jarTop(); on(window, "resize", () => { fit(); jarTop(); });
    if ($(".home", page)) wheelOfBottles($(".home", page), fresh);
    if ($(".pit", page)) pile($(".pit", page));
    if (!motion) return;

    ctx = G.context(() => {
      const say = (h, vars) => { $$(".w", h).forEach(letters); const l = $$(".l", h); G.set(l, { yPercent: 118, rotate: 9 }); G.to(l, { yPercent: 0, rotate: 0, duration: 1.15, ease: "expo.out", stagger: Math.min(.035, .5 / l.length), onComplete: () => $$(".m", h).forEach(m => { m.style.overflow = "visible"; }), ...vars }); };
      if (fresh) $$(".title", page).forEach(h => h.matches("h1") ? say(h, { delay: .12 }) : say(h, { scrollTrigger: { trigger: h, start: "top 88%", once: true } }));
      if (fresh) $$("[data-lines]", page).forEach(p => { const o = lines(p); G.from(o.spans, { yPercent: 105, duration: 1, ease: "expo.out", stagger: .08, onComplete: o.restore, scrollTrigger: { trigger: p, start: "top 86%", once: true } }); });
      $$(".hero-cover", page).forEach(c => {
        G.fromTo(c, { "--in": "2.9vw", "--rd": "15px" }, { "--in": "0vw", "--rd": "0px", ease: "none", scrollTrigger: { trigger: c, start: "top 58%", end: "top 6%", scrub: true } });
        if (fresh) G.from(c, { y: 140, duration: 1.3, ease: "expo.out", delay: .25, clearProps: "transform" });
      });
      $$(".hero-cover > img, .bleed > img", page).forEach(i => G.fromTo(i, { yPercent: -8.5 }, { yPercent: 8.5, ease: "none", scrollTrigger: { trigger: i.parentNode, start: "top bottom", end: "bottom top", scrub: true } }));
      const band = $(".band", page);
      if (band) { const o = { trigger: band, start: "top bottom", end: "bottom top", scrub: true }; G.fromTo(".band .title", { yPercent: -26 }, { yPercent: 34, ease: "none", scrollTrigger: o }); G.fromTo(".band img", { yPercent: 9 }, { yPercent: 0, ease: "none", scrollTrigger: { ...o, end: "bottom 70%" } }); }
      $$(".dot", page).forEach(i => G.fromTo(i, { rotate: -72 }, { rotate: 144, ease: "none", scrollTrigger: { trigger: i, start: "top bottom", end: "bottom top", scrub: true } }));
      if (!foot.hidden) G.fromTo($(".foot-word img"), { yPercent: 55 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: foot, start: "top bottom", end: "top 25%", scrub: true } });

      if (jar) {
        if (fresh) G.from(".jar img", { yPercent: 60, duration: 1.4, ease: "expo.out", delay: .2 });
        jar.style.translate = "none";
        G.fromTo(jar, { xPercent: -50, x: 0, y: 0, rotate: 0, scale: 1 }, { xPercent: -50, x: 0, y: () => -innerHeight * (innerWidth <= 760 ? .16 : .34), rotate: 17, scale: () => innerWidth <= 760 ? .6 : .5, ease: "none", scrollTrigger: { trigger: page, start: "top top", end: () => `+=${innerHeight * .66}`, scrub: .4, invalidateOnRefresh: true } });
      }

      const mm = G.matchMedia();
      mm.add("(min-width: 861px)", () => {
        const s = $$(".stick", page);
        s.forEach((el, i) => { if (s[i + 1]) G.fromTo($(".xcard", el), { scale: 1, rotate: 0, "--dark": 0 }, { scale: .93, rotate: i % 2 ? 3.4 : -3.4, "--dark": .28, ease: "none", scrollTrigger: { trigger: s[i + 1], start: "top bottom", end: "top top", scrub: true } }); });
      });
      const sc = $(".scatter", page);
      if (sc) {
        const from = [[-11, -12, -8, .96], [7, -9, 6, 1.12], [-10, 15, -14, .92], [9, 17, 10, .9]], to = [[-31, -23, -16, 1], [30, -25, 16, .92], [-28, 27, -26, .92], [31, 25, 18, .94]];
        G.set($$("img, p", sc), { translate: "none" });
        const tl = G.timeline({ scrollTrigger: { trigger: sc, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
        $$("img", sc).forEach((i, k) => tl.fromTo(i, { xPercent: -50, yPercent: -50, x: () => innerWidth * from[k][0] / 100, y: () => innerHeight * from[k][1] / 100, rotate: from[k][2], scale: from[k][3] }, { xPercent: -50, yPercent: -50, x: () => innerWidth * to[k][0] / 100, y: () => innerHeight * to[k][1] / 100, rotate: to[k][2], scale: to[k][3], duration: 1, ease: "power1.inOut" }, 0));
        tl.fromTo($$("p", sc), { yPercent: -50, y: 0, opacity: 0, scale: .8 }, { yPercent: -50, y: 0, opacity: 1, scale: 1, duration: .4, ease: "power1.out" }, .48);
      }
    }, page);
    ST.refresh();
  }

  if (calm) document.head.insertAdjacentHTML("beforeend", "<style>.scatter img:nth-of-type(1){transform:translate(-30vw,-22vh)}.scatter img:nth-of-type(2){transform:translate(29vw,-24vh)}.scatter img:nth-of-type(3){transform:translate(-28vw,26vh)}.scatter img:nth-of-type(4){transform:translate(30vw,25vh)}</style>");

  /* ---------- Routing: every page is a plain #name ---------- */
  const resolve = hash => {
    if (bySlug[hash]) return { key: hash, html: () => productView(bySlug[hash]), name: bySlug[hash].name };
    if (seriesOf(hash)) return { key: "collection", html: views.collection, name: t(U.collection), at: hash };
    if (views[hash]) return { key: hash, html: views[hash], name: hash === "home" ? "" : t(U[hash]) };
    const desk = shop.page(hash); if (desk) return desk;
    return { key: "home", html: views.home, name: "" };
  };
  const swap = (r, fresh) => {
    off.forEach(f => f()); off = []; if (ctx) { ctx.revert(); ctx = null; }
    route = r.key; page.innerHTML = r.html(); chrome(r.key);
    document.title = r.name ? `${r.name}, ${S.brand}` : S.brand;
    root.classList.remove("is-away", "is-down"); lastY = 0;
  };
  const place = r => { const s = r.at && document.getElementById(`s-${r.at}`); scrollTo(s ? s.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(s).paddingTop) * .45 : 0, true); };

  let busy = 0;
  function go(first) {
    const r = resolve(location.hash.slice(1)), job = ++busy;
    if (!first && r.key === route) { toggleMenu(false); if (r.at) { const s = document.getElementById(`s-${r.at}`); scrollTo(s); } else scrollTo(0); return; }
    const show = () => { swap(r, true); place(r); setup(r.key, true); place(r); onScroll(); };
    if (first) { show(); return; }
    const after = () => page.focus({ preventScroll: true });
    if (!motion) { show(); toggleMenu(false); after(); return; }
    if (menuOpen) { show(); toggleMenu(false); after(); return; }
    if (lenis) lenis.stop();
    G.killTweensOf(curtain);
    G.timeline()
      .set(curtain, { visibility: "visible" })
      .fromTo(curtain, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .55, ease: "expo.inOut" })
      .fromTo(".curtain img", { rotate: -90, scale: .5 }, { rotate: 0, scale: 1, duration: .55, ease: "expo.out" }, .12)
      .add(() => { if (job !== busy) return; if (lenis) lenis.start(); show(); after(); })
      .to(curtain, { clipPath: "inset(0% 0% 100% 0%)", duration: .6, ease: "expo.inOut" }, "+=.05")
      .set(curtain, { visibility: "hidden" });
  }
  addEventListener("hashchange", () => go(false));

  /* ---------- Global controls ---------- */
  burger.addEventListener("click", () => toggleMenu(!menuOpen));
  addEventListener("keydown", e => { if (e.key === "Escape" && menuOpen) { toggleMenu(false); burger.focus(); } });
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href").slice(1) === (location.hash.slice(1) || "home")) { e.preventDefault(); go(false); }
  });
  $(".skip").addEventListener("click", () => { page.focus({ preventScroll: true }); });
  $$(".langs button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang; try { localStorage.setItem("medin-lang", lang); } catch (e) { /* storage is optional */ }
    const y = scrollY, r = resolve(location.hash.slice(1)), open = menuOpen;
    if (open) toggleMenu(false);
    swap(r); setup(r.key, false); scrollTo(y, true); onScroll();
  }));

  const cursor = $(".cursor"), label = $("b", cursor);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0, live = false;
    addEventListener("pointermove", e => {
      const el = e.target.closest && e.target.closest("[data-cursor]"); tx = e.clientX; ty = e.clientY;
      if (el && !live) { cx = tx; cy = ty; }
      live = !!el; cursor.classList.toggle("on", live); if (el) label.textContent = t(U[el.dataset.cursor]);
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("on"));
    const move = () => { if (!live && Math.abs(tx - cx) < .1) return; cx += (tx - cx) * .22; cy += (ty - cy) * .22; cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`; };
    if (G) G.ticker.add(move); else (function loop() { move(); requestAnimationFrame(loop); })();
  }

  shop.start().then(() => go(true));
  if (document.fonts) {
    /* a page can be the first to use a font, so measure the titles again each time one arrives */
    const again = () => { fit(); if (motion) ST.refresh(); };
    document.fonts.ready.then(again); document.fonts.addEventListener("loadingdone", again);
  }
})();
