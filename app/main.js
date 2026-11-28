// FridayFinder: the deal finder itself. The deals live in data.js, so the site
// needs no network to show them; each deal links out to its store.
//
//   #/                       the board, biggest discount first
//   #/?q=tv&cat=TVs&store=Best+Buy&off=40&sort=saving
//                            the board with search and filters applied, so a
//                            filtered view is a link you can share or capture
//   #/deal/<id>             one deal, with its source and verdict
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { deal, list, missing, filterDeals, cards, statsBar } from "./views.js";

const app = document.getElementById("app");

const DEFAULTS = { q: "", category: "all", store: "all", minOff: 0, sort: "discount" };

function readFilters() {
  const f = { ...DEFAULTS };
  const hash = location.hash;
  if (hash.startsWith("#/?")) {
    const params = new URLSearchParams(hash.slice(3));
    if (params.get("q")) f.q = params.get("q");
    if (params.get("cat")) f.category = params.get("cat");
    if (params.get("store")) f.store = params.get("store");
    const off = Number(params.get("off"));
    if (Number.isFinite(off) && off >= 0 && off <= 90) f.minOff = off;
    if (["discount", "saving", "priceAsc", "priceDesc"].includes(params.get("sort"))) f.sort = params.get("sort");
  }
  return f;
}

function writeFilters(f) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.category !== "all") params.set("cat", f.category);
  if (f.store !== "all") params.set("store", f.store);
  if (f.minOff) params.set("off", String(f.minOff));
  if (f.sort !== "discount") params.set("sort", f.sort);
  const query = params.toString();
  const next = query ? `#/?${query}` : "#/";
  if (location.hash !== next) history.replaceState(null, "", next);
}

function refreshResults(f) {
  const shown = filterDeals(deals, f);
  const results = document.getElementById("results");
  const stats = document.querySelector(".stats");
  if (results) results.innerHTML = cards(shown);
  if (stats) stats.outerHTML = statsBar(deals, shown);
}

function bindToolbar(f) {
  const q = document.getElementById("q");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const minOff = document.getElementById("minOff");
  const sort = document.getElementById("sort");
  const update = () => {
    f.q = q.value;
    f.category = category.value;
    f.store = store.value;
    f.minOff = Number(minOff.value);
    f.sort = sort.value;
    writeFilters(f);
    refreshResults(f);
  };
  q.addEventListener("input", update);
  category.addEventListener("change", update);
  store.addEventListener("change", update);
  minOff.addEventListener("change", update);
  sort.addEventListener("change", update);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayFinder`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    const f = readFilters();
    document.title = "FridayFinder | Black Friday 2026 deals";
    app.innerHTML = list(deals, f);
    bindToolbar(f);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
