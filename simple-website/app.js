/* HACZ Datasets browser — vanilla JS + Fuse.js, no build step. */
"use strict";

const state = {
  data: null,
  category: "all",
  query: "",
  itemQuery: "",
  current: null,
};

const els = {
  search: document.getElementById("search"),
  searchStats: document.getElementById("search-stats"),
  tabs: document.getElementById("tabs"),
  grid: document.getElementById("dataset-grid"),
  empty: document.getElementById("empty-state"),
  searchLoadMore: document.getElementById("search-load-more"),
  datasetView: document.getElementById("dataset-view"),
  itemView: document.getElementById("item-view"),
  back: document.getElementById("back-btn"),
  itemTitle: document.getElementById("item-title"),
  itemDesc: document.getElementById("item-desc"),
  itemList: document.getElementById("item-list"),
  itemSearch: document.getElementById("item-search"),
  loadMore: document.getElementById("load-more"),
  footerStats: document.getElementById("footer-stats"),
};

/* ---------- Fuse.js configuration ---------- */

// 0 = exact only, higher = looser. 0.4 balances recall vs. precision.
const FUSE_THRESHOLD = 0.4;
// Minimum matched-character run. At 1, single-char noise matches dominate.
const FUSE_MIN_CHAR_LEN = 2;
// ignoreLocation=true so matches deep inside long haystacks (item bodies,
// joined field text) still count — without it, Fuse only rewards matches
// near the start of a field and multi-word queries lose recall. Trade-off:
// match positions are no longer biased toward field starts.
const FUSE_IGNORE_LOCATION = true;

function fuseOptions(keys) {
  return {
    keys,
    threshold: FUSE_THRESHOLD,
    minMatchCharLength: FUSE_MIN_CHAR_LEN,
    ignoreLocation: FUSE_IGNORE_LOCATION,
    // Required: field-length normalization would zero out scores on the
    // huge haystack fields, so we disable it and rely on key weights.
    ignoreFieldNorm: true,
    includeMatches: true, // indices needed for highlighting
    shouldSort: true,
  };
}

/* ---------- HTML helpers ---------- */

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Build escaped HTML for `text` with <mark> around matched ranges.
// `ranges` are inclusive [start, end] pairs (Fuse format) over `text`.
function highlightIndices(text, ranges) {
  const t = String(text ?? "");
  if (!ranges || !ranges.length) return esc(t);
  // Convert inclusive → exclusive and merge overlapping/adjacent ranges.
  const pairs = [];
  for (const [s, e] of ranges) pairs.push([s, e + 1]);
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [];
  for (const [s, e] of pairs) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) {
      if (e > last[1]) last[1] = e;
    } else {
      merged.push([s, e]);
    }
  }
  let out = "";
  let pos = 0;
  for (const [s, e] of merged) {
    if (s > pos) out += esc(t.slice(pos, s));
    out += "<mark>" + esc(t.slice(s, e)) + "</mark>";
    pos = e;
  }
  if (pos < t.length) out += esc(t.slice(pos));
  return out;
}

/* ---------- item key preparation ---------- */

// Items come in two shapes: {t, f:[[k,v]...]} or {t, b:"..."}. For the f-shape
// Fuse searches a single joined `_ft` string; `_ftSpans` records, for each
// character of `_ft`, which field it came from and its offset within that
// field's "key value" segment, so match indices can be remapped per key/value
// for highlighting. `-2` marks separator spaces (not part of any field).
function buildItemKeys(it) {
  if (it._ft !== undefined) return;
  if (Array.isArray(it.f)) {
    let joined = "";
    const spans = [];
    const keyLens = [];
    for (const [k, v] of it.f) {
      const ks = String(k ?? "");
      const vs = String(v ?? "");
      const fi = keyLens.length;
      keyLens.push(ks.length);
      for (let i = 0; i < ks.length; i++) spans.push(fi, i);
      joined += ks + " ";
      spans.push(-2, -2);
      for (let i = 0; i < vs.length; i++) spans.push(fi, ks.length + 1 + i);
      joined += vs + " ";
      spans.push(-2, -2);
    }
    it._ft = joined;
    it._ftSpans = spans;
    it._ftKeyLens = keyLens;
  } else {
    it._ft = "";
    it._ftSpans = [];
    it._ftKeyLens = [];
  }
}

// Convert Fuse match ranges on the joined `_ft` string (inclusive [s,e] pairs)
// into per-field {k: [[s,e],...], v: [[s,e],...]} ranges, where offsets are
// relative to the key/value strings themselves. Merging is left to
// highlightIndices, which sorts and merges anyway.
function remapFtRanges(it, ranges) {
  const spans = it._ftSpans;
  const lens = it._ftKeyLens;
  const out = [];
  for (const [s, e] of ranges) {
    for (let p = s; p <= e; p++) {
      const fi = spans[p * 2];
      if (fi === -2) continue; // separator space
      const off = spans[p * 2 + 1];
      const kl = lens[fi];
      if (!out[fi]) out[fi] = { k: [], v: [] };
      if (off < kl) out[fi].k.push([off, off]);
      else out[fi].v.push([off - kl - 1, off - kl - 1]);
    }
  }
  return out;
}

/* ---------- flat item search ---------- */

// Build ONE Fuse index over ALL items from ALL datasets.
// Each item is tagged with its source dataset name and category for
// display and filtering. This replaces the old dataset-level search.
function buildFlatItemFuse() {
  const allItems = [];
  for (const d of state.data.datasets) {
    for (const it of d.items || []) {
      buildItemKeys(it);
      allItems.push({ ...it, _dataset: d.name, _category: d.category });
    }
  }
  return new Fuse(allItems, fuseOptions([
    { name: "t", weight: 3 },
    { name: "_ft", weight: 2 },
    { name: "b", weight: 1 },
  ]));
}

// Pagination state for search results
const SEARCH_PAGE_SIZE = 20;
let searchResults = [];
let searchOffset = 0;

function renderDatasetGrid() {
  const q = state.query.trim();

  if (q && state.data._flatItemFuse) {
    // Search mode: search all items across all datasets
    const results = state.data._flatItemFuse.search(q);
    searchResults = state.category === "all"
      ? results
      : results.filter((r) => r.item._category === state.category);
    searchOffset = 0;
    renderSearchResults();
  } else {
    // Browse mode (no query): show dataset cards sorted by item count
    renderDatasetBrowse();
  }
}

function renderDatasetBrowse() {
  const all = state.data.datasets;
  const inCat = state.category === "all" ? all : all.filter((d) => d.category === state.category);
  const cards = [...inCat]
    .sort((a, b) => (b.itemCount || 0) - (a.itemCount || 0))
    .map((d) => ({ d }));

  els.grid.innerHTML = "";
  els.empty.classList.toggle("hidden", cards.length > 0);
  els.searchLoadMore.classList.add("hidden");

  for (const { d } of cards) {
    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    const label = state.data.categoryLabels[d.category] || d.category;
    const itemCount = d.itemCount || 0;
    const countStr = itemCount.toLocaleString ? itemCount.toLocaleString() : String(itemCount);
    card.innerHTML = `
      <div class="card-top">
        <span class="card-name">${esc(d.name)}</span>
        <span class="badge ${esc(d.category)}">${esc(label)}</span>
      </div>
      <div class="card-desc">${esc(d.description || "No description available.")}</div>
      <div class="card-meta">
        <span>📦 ${esc(countStr)} entries</span>
        <span>📁 ${esc(d.path)}</span>
      </div>`;
    const open = () => openDataset(d);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    els.grid.appendChild(card);
  }

  els.searchStats.textContent = "";
}

// Build a short highlighted snippet from an item for display in search results.
function itemSnippet(it, m) {
  if (Array.isArray(it.f) && it.f.length > 0) {
    const kv = it.f[0];
    const ranges = m && m.fields ? m.fields[0] : null;
    const key = String(kv[0] ?? "");
    const val = String(kv[1] ?? "").slice(0, 100);
    return `<span class="field-key">${highlightIndices(key, ranges ? ranges.k : [])}</span>: <span class="field-val">${highlightIndices(val, ranges ? ranges.v : [])}</span>`;
  }
  if (it.b) {
    const text = it.b.slice(0, 160);
    const ranges = m && m.body ? m.body : [];
    // Adjust ranges for truncation so marks stay within the snippet
    const adjusted = ranges
      .map(([s, e]) => [Math.min(s, 160), Math.min(e, 160)])
      .filter(([s, e]) => s < e);
    return highlightIndices(text, adjusted);
  }
  return "";
}

function renderSearchResults() {
  const page = searchResults.slice(searchOffset, searchOffset + SEARCH_PAGE_SIZE);

  els.grid.innerHTML = "";
  els.empty.classList.toggle("hidden", page.length > 0);

  for (const r of page) {
    attachMatches(r);
    const it = r.item;
    const m = it._matches;

    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    const title = highlightIndices(it.t || "(untitled)", m ? m.title : []);
    const snippet = itemSnippet(it, m);

    card.innerHTML = `
      <div class="card-top">
        <span class="card-name">${title}</span>
        <span class="badge">${esc(it._dataset)}</span>
      </div>
      <div class="card-desc">${snippet}</div>
      <div class="card-meta">
        <span>📂 ${esc(it._dataset)}</span>
      </div>`;

    // Find the parent dataset to open when clicked
    const parentDataset = state.data.datasets.find((d) => d.name === it._dataset);
    const open = () => { if (parentDataset) openDataset(parentDataset); };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });

    els.grid.appendChild(card);
  }

  // Show load-more if there are more results beyond the current page
  const hasMore = searchOffset + SEARCH_PAGE_SIZE < searchResults.length;
  els.searchLoadMore.classList.toggle("hidden", !hasMore);
  els.searchStats.textContent = state.query.trim()
    ? `${searchResults.length} match${searchResults.length === 1 ? "" : "es"}`
    : "";
}

/* ---------- item list (dataset detail view) ---------- */

// Last rendered filtered list, shared by renderItems and "Load more…".
// Each item carries `_matches` with per-render-target ranges (set when a
// query is active, cleared otherwise) so the field expander can re-highlight
// without re-running the search.
let lastFilteredItems = [];

function itemFieldRow(key, value, ranges, fieldIdx) {
  const val = String(value ?? "");
  const truncated = val.length > 220;
  const shown = truncated ? val.slice(0, 220) + "…" : val;
  return `
    <div class="field" data-idx="${fieldIdx}">
      <span class="field-key">${highlightIndices(key, ranges ? ranges.k : [])}</span>
      <span class="field-val">${highlightIndices(shown, ranges ? ranges.v : [])}</span>
      ${truncated ? `<button class="field-more" type="button">Load more…</button>` : ""}
    </div>`;
}

// Convert one Fuse result for an item into per-target ranges: title (key "t"),
// per-field key/value ranges (key "_ft", remapped via span map), body (key "b").
function attachMatches(r) {
  const title = [];
  const body = [];
  const fields = [];
  for (const m of r.matches || []) {
    if (m.key === "t") title.push(...m.indices);
    else if (m.key === "b") body.push(...m.indices);
    else if (m.key === "_ft") fields.push(remapFtRanges(r.item, m.indices));
  }
  r.item._matches = { title, body, fields };
}

// Lazily built per dataset (38k+ items total, so no point indexing datasets
// the user never opens).
function buildItemFuse(d) {
  if (d._itemFuse) return true;
  const items = d.items || [];
  if (!items.length) return false;
  for (const it of items) buildItemKeys(it);
  d._itemFuse = new Fuse(items, fuseOptions([
    { name: "t", weight: 3 },
    { name: "_ft", weight: 2 },
    { name: "b", weight: 1 },
  ]));
  return true;
}

function renderItems() {
  const d = state.current;
  if (!d) return;
  const q = state.itemQuery.trim();
  let list;
  if (q && buildItemFuse(d)) {
    list = [];
    for (const r of d._itemFuse.search(q)) {
      attachMatches(r);
      list.push(r.item);
    }
  } else {
    list = d.items || [];
    for (const it of list) it._matches = null;
  }
  lastFilteredItems = list;

  els.itemList.innerHTML = "";
  const frag = document.createDocumentFragment();
  for (const it of list) {
    const el = document.createElement("div");
    el.className = "item-card";
    const m = it._matches;
    let html = `<div class="item-title">${m && m.title.length ? highlightIndices(it.t || "(untitled)", m.title) : esc(it.t || "(untitled)")}</div>`;
    if (Array.isArray(it.f)) {
      html += it.f
        .map((kv, i) => itemFieldRow(kv[0], kv[1], m ? m.fields[i] : null, i))
        .join("");
    } else if (it.b) {
      html += `<div class="item-body">${m && m.body.length ? highlightIndices(it.b, m.body) : esc(it.b)}</div>`;
    }
    if (it.src) html += `<div class="item-src">source: ${esc(it.src)}</div>`;
    el.innerHTML = html;
    frag.appendChild(el);
  }
  els.itemList.appendChild(frag);
  els.loadMore.classList.add("hidden");
}

function openDataset(d) {
  state.current = d;
  // Carry the main-page query into the dataset view so opening a result
  // shows filtered + highlighted items instead of the generic row-0 view.
  state.itemQuery = state.query.trim();
  els.itemSearch.value = state.itemQuery;
  els.itemTitle.textContent = d.name;
  els.itemDesc.textContent = d.description || "";
  els.datasetView.classList.remove("active");
  els.itemView.classList.add("active");
  window.scrollTo(0, 0);
  renderItems();
}

function closeDataset() {
  state.current = null;
  els.itemView.classList.remove("active");
  els.datasetView.classList.add("active");
  window.scrollTo(0, 0);
}

/* ---------- events ---------- */

let searchTimer = null;
els.search.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = els.search.value;
    if (state.current) closeDataset();
    renderDatasetGrid();
  }, 150);
});

let itemTimer = null;
els.itemSearch.addEventListener("input", () => {
  clearTimeout(itemTimer);
  itemTimer = setTimeout(() => {
    state.itemQuery = els.itemSearch.value;
    renderItems();
  }, 150);
});

els.tabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  for (const t of els.tabs.querySelectorAll(".tab")) t.classList.remove("active");
  btn.classList.add("active");
  state.category = btn.dataset.cat;
  if (state.current) closeDataset();
  renderDatasetGrid();
});

els.back.addEventListener("click", closeDataset);

// Load more search results (main page pagination)
els.searchLoadMore.addEventListener("click", () => {
  if (searchResults.length > searchOffset + SEARCH_PAGE_SIZE) {
    searchOffset += SEARCH_PAGE_SIZE;
    renderSearchResults();
    window.scrollTo(0, document.body.scrollHeight);
  }
});

els.itemList.addEventListener("click", (e) => {
  const btn = e.target.closest(".field-more");
  if (!btn) return;
  const field = btn.closest(".field");
  if (!field || field.classList.contains("expanded")) return;
  const d = state.current;
  if (!d) return;
  const idx = Number(field.dataset.idx);
  const card = field.closest(".item-card");
  const pos = Array.from(els.itemList.querySelectorAll(".item-card")).indexOf(card);
  const it = lastFilteredItems[pos];
  if (!it || !Array.isArray(it.f)) return;
  const kv = it.f[idx];
  if (!kv) return;
  // Reuse the ranges captured during the last render/search.
  const ranges = (it._matches && it._matches.fields[idx]) || null;
  field.classList.add("expanded");
  field.innerHTML = `
    <span class="field-key">${highlightIndices(kv[0], ranges ? ranges.k : [])}</span>
    <span class="field-val">${highlightIndices(String(kv[1] ?? ""), ranges ? ranges.v : [])}</span>
    <button class="field-more" type="button">Show less</button>`;
  const less = field.querySelector(".field-more");
  less.addEventListener("click", () => {
    field.classList.remove("expanded");
    field.innerHTML = itemFieldRow(kv[0], kv[1], ranges, idx);
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.current) closeDataset();
  if (e.key === "/" && !state.current && document.activeElement !== els.search) {
    e.preventDefault();
    els.search.focus();
  }
});

/* ---------- boot ---------- */

fetch("data/datasets.json")
  .then((r) => r.json())
  .then((data) => {
    state.data = data;
    // Build the flat item Fuse index once, up front. All items from all
    // datasets are flattened into a single searchable array.
    data._flatItemFuse = buildFlatItemFuse();
    els.footerStats.textContent =
      `${data.stats.datasets} datasets · ${data.stats.items.toLocaleString()} entries · generated ${new Date(data.generatedAt).toLocaleString()}`;
    renderDatasetGrid();
  })
  .catch((err) => {
    els.grid.innerHTML = `<p style="color:#f85149;padding:20px;">Failed to load data/datasets.json — run <code>python3 build.py</code> in the simple-website folder. (${esc(err.message)})</p>`;
  });