/* Prices, promotions and delivery. The website and the server both use this file, so they always agree.
   Money is counted in sen: 8900 = RM89. */
globalThis.MedinRules = (() => {
  "use strict";

  const STATES = ["Johor", "Kedah", "Kelantan", "Kuala Lumpur", "Labuan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang", "Putrajaya", "Sabah", "Sarawak", "Selangor", "Terengganu"];
  const EAST = ["Sabah", "Sarawak", "Labuan"];
  const CODES = { kl: "KL", srikandi: "SRK", "teruna-dara": "TND", jalanampas: "SJA", zoo: "ZOO", warisan: "WAR", armada: "ARM", hybrid: "HYB" };
  const MAX_EACH = 10;

  const rm = sen => { const [a, b] = (sen / 100).toFixed(2).split("."); return `RM${a.replace(/\B(?=(\d{3})+$)/g, ",")}${b === "00" ? "" : `.${b}`}`; };

  /* The starting stock list, worked out from content.js. Once the shop is running, the database takes over. */
  const skuCode = (slug, series, size) => `MF-${CODES[series] || series.slice(0, 3).toUpperCase()}-${slug.toUpperCase()}-${parseInt(size, 10) || size}`;
  const startingSkus = M => M.products.flatMap((p, i) => {
    const s = M.series.find(x => x.id === p.series), usual = p.size || s.size || M.settings.size, price = p.price ?? s.price;
    return price == null ? [] : Object.entries({ [usual]: price, ...s.sizes, ...p.sizes }).map(([size, rm]) => ({ sku: skuCode(p.slug, p.series, size), slug: p.slug, series: p.series, size, price: Math.round(rm * 100), stock: p.stock ?? s.stock ?? null, hidden: false, pos: i * 10 }));
  });

  /* ---------- Promotions ----------
     kind: "percent" (value 10 = 10%), "amount" (value in sen, off the whole order) or "shipping" (free delivery)
     scope: [] = everything, or a list of "series:zoo" and scent names such as "harimau" */
  const live = (p, now = Date.now()) => !!p.active && (!p.starts || +new Date(p.starts) <= now) && (!p.ends || +new Date(p.ends) > now) && (!p.max || (p.used || 0) < p.max);
  const covers = (p, k) => !p.scope.length || p.scope.includes(k.slug) || p.scope.includes(`series:${k.series}`);
  const offEach = (p, k) => p.kind === "percent" && covers(p, k) ? Math.round(k.price * p.value / 100) : 0;

  /* The price to show beside one bottle: only offers that need no code, no first order and no minimum spend */
  const shelf = (k, promos, now) => {
    const open = promos.filter(p => p.kind === "percent" && !p.code && !p.first && !p.min && live(p, now) && covers(p, k)).sort((a, b) => b.value - a.value)[0];
    return { was: k.price, now: k.price - (open ? offEach(open, k) : 0), promo: open || null };
  };

  /* One promotion per order: the one that saves the customer the most */
  const total = ({ lines, promos, code = "", first = false, ship, state = "", now }) => {
    const sub = lines.reduce((n, l) => n + l.price * l.qty, 0);
    const delivery = !lines.length ? 0 : ship.free && sub >= ship.free ? 0 : EAST.includes(state) ? ship.east : ship.west;
    const worth = p => {
      const own = lines.filter(l => covers(p, l));
      if (p.kind === "percent") return own.reduce((n, l) => n + offEach(p, l) * l.qty, 0);
      if (p.kind === "amount") return Math.min(p.value, own.reduce((n, l) => n + l.price * l.qty, 0));
      return own.length ? delivery : 0;
    };
    const fits = p => live(p, now) && (!p.first || first) && sub >= (p.min || 0);
    const wanted = code.trim().toUpperCase(), coded = wanted ? promos.find(p => p.code && p.code.toUpperCase() === wanted) : null;
    const ranked = promos.filter(p => (!p.code || p === coded) && fits(p)).map(p => ({ p, off: worth(p) })).filter(x => x.off > 0).sort((a, b) => b.off - a.off || (b.p === coded) - (a.p === coded));
    const best = ranked[0], off = best ? best.off : 0;
    const codeState = !wanted ? "" : !coded || !live(coded, now) ? "unknown" : coded.first && !first ? "first" : sub < (coded.min || 0) ? "min" : !worth(coded) ? "items" : best.p === coded ? "on" : "better";
    return { sub, off, promo: best ? best.p : null, delivery, total: Math.max(0, sub - off + delivery), codeState, coded };
  };

  /* ---------- Addresses ---------- */
  const RANGES = [[1, 2, "Perlis"], [5, 9, "Kedah"], [10, 14, "Pulau Pinang"], [15, 18, "Kelantan"], [20, 24, "Terengganu"], [25, 28, "Pahang"], [30, 36, "Perak"], [39, 39, "Pahang"], [40, 48, "Selangor"], [49, 49, "Pahang"], [50, 60, "Kuala Lumpur"], [62, 62, "Putrajaya"], [63, 64, "Selangor"], [68, 68, "Selangor"], [69, 69, "Pahang"], [70, 73, "Negeri Sembilan"], [75, 78, "Melaka"], [79, 86, "Johor"], [87, 87, "Labuan"], [88, 91, "Sabah"], [93, 98, "Sarawak"]];
  const stateOf = postcode => { const n = /^\d{5}$/.test(postcode) ? +postcode.slice(0, 2) : 0, r = RANGES.find(([a, b]) => n >= a && n <= b); return r ? r[2] : ""; };
  const phone = v => { let d = String(v || "").replace(/\D/g, ""); if (d.startsWith("0")) d = `6${d}`; return /^60\d{8,10}$/.test(d) ? `+${d}` : ""; };

  return { STATES, EAST, MAX_EACH, rm, skuCode, startingSkus, live, covers, shelf, total, stateOf, phone };
})();
