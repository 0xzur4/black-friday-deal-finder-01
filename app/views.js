// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. The list is a card grid: each card shows the product,
// store, sale price, usual price, discount, verdict badge and check time, with
// a link to the deal page; the deal page adds the source, the verdict evidence
// and any store that lists the same price.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export const VERDICTS = {
  "new-low": "New low",
  strong: "Strong deal",
  good: "Good deal",
  modest: "Modest cut",
};

export const CATEGORIES = [...new Set([])];

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function filterDeals(deals, f) {
  const q = (f.q || "").trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (f.category === "all" || d.category === f.category) &&
      (f.store === "all" || d.store === f.store) &&
      percentOff(d) >= (f.minOff || 0) &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const sort = f.sort || "discount";
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || a.price - b.price,
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    saving: (a, b) => saved(b) - saved(a),
  };
  return shown.sort(by[sort] || by.discount);
}

function option(value, label, current) {
  return `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
}

export function toolbar(deals, f) {
  return `<form class="toolbar" id="filters" action="#/" method="get" onsubmit="return false;">
  <label class="search">Search deals
    <input type="search" id="q" value="${escape(f.q || "")}" placeholder="Try &ldquo;TV&rdquo;, &ldquo;AirPods&rdquo;, &ldquo;Dyson&rdquo;&hellip;" autocomplete="off">
  </label>
  <label>Category
    <select id="category">
      ${option("all", "All categories", f.category)}${categoriesOf(deals)
        .map((c) => option(c, `${c} (${deals.filter((d) => d.category === c).length})`, f.category))
        .join("")}
    </select>
  </label>
  <label>Store
    <select id="store">
      ${option("all", "All stores", f.store)}${storesOf(deals)
        .map((s) => option(s, s, f.store))
        .join("")}
    </select>
  </label>
  <label>Discount
    <select id="minOff">
      ${option("0", "Any discount", String(f.minOff || 0))}
      ${option("20", "20% off or more", String(f.minOff || 0))}
      ${option("40", "40% off or more", String(f.minOff || 0))}
      ${option("50", "50% off or more", String(f.minOff || 0))}
      ${option("60", "60% off or more", String(f.minOff || 0))}
    </select>
  </label>
  <label>Sort by
    <select id="sort">
      ${option("discount", "Biggest discount", f.sort)}
      ${option("saving", "Most dollars saved", f.sort)}
      ${option("priceAsc", "Price: low to high", f.sort)}
      ${option("priceDesc", "Price: high to low", f.sort)}
    </select>
  </label>
</form>`;
}

export function statsBar(deals, shown) {
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  return `<p class="stats"><strong>${shown.length}</strong> of ${deals.length} deals shown &middot; ` +
    `<strong>${newLows}</strong> all-time lows &middot; best cut <strong>${percentOff(best)}% off</strong> ` +
    `(${escape(best.title)}) &middot; <strong>${usd(Math.round(totalSaved)).replace(".00", "")}</strong> total savings if you bought one of each</p>`;
}

export function card(d) {
  return `<article class="card verdict-${d.verdict}">
  <p class="badges"><span class="off">${percentOff(d)}% off</span> <span class="verdict">${VERDICTS[d.verdict]}</span></p>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta"><span class="store">${escape(d.store)}</span> &middot; <span>${escape(d.category)}</span></p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saved(d))}</span></p>
  <p class="note">${escape(d.note)}</p>
  <p class="foot"><a class="deal-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a> &middot; <a href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &nearr;</a></p>
  <p class="checked">Checked ${day(d.checked)}</p>
</article>`;
}

export function cards(deals) {
  if (deals.length === 0) return '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  return `<div class="grid">${deals.map(card).join("")}</div>`;
}

export function list(deals, f) {
  const shown = filterDeals(deals, f);
  return `<h1>Black Friday 2026 deals</h1>
<p class="lede">48 real deals, each checked at its store on 28 Nov 2026. Every card tells you whether it is really a deal: a new low, a strong cut, or a modest one.</p>
${toolbar(deals, f)}
${statsBar(deals, shown)}
<div id="results">${cards(shown)}</div>`;
}

export function deal(d, deals) {
  const same = (d.alsoAt || []).join(", ");
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).sort((a, b) => percentOff(b) - percentOff(a)).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail verdict-${d.verdict}">
  <p class="badges"><span class="off">${percentOff(d)}% off</span> <span class="verdict">${VERDICTS[d.verdict]}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">you save ${usd(saved(d))}</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="verdict-note"><strong>${VERDICTS[d.verdict]}:</strong> ${escape(d.note)}</p>
  ${same ? `<p class="also">Same price at ${escape(same)}.</p>` : ""}
  <p><a class="buy" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
  <p class="caution">Prices move fast on Black Friday. The store page is the final word; if it shows a different price, this deal has ended or sold out.</p>
</article>
${others.length ? `<section class="more"><h2>More in ${escape(d.category)}</h2><div class="grid">${others.map(card).join("")}</div></section>` : ""}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
