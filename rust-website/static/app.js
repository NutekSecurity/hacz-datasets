/* HACZ Datasets — Blazing-Fast Rust Fuzzy Search Frontend */
"use strict";

(function (root) {
  const PAGE_SIZE = 30;

  const state = {
    meta: null,
    sources: null,
    category: "all",
    query: "",
    itemQuery: "",
    currentDataset: null,
    searchOffset: 0,
    searchAbort: null,
    itemOffset: 0,
    itemAbort: null,
  };

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));
  }

  function safeHfUrl(url) {
    if (typeof url !== "string") return null;
    if (url.startsWith("https://huggingface.co/")) return url;
    return null;
  }

  // Highlight exclusive [start, end) UTF-16 ranges on `text` safely.
  function highlightRanges(text, ranges) {
    const t = String(text ?? "");
    if (!Array.isArray(ranges) || ranges.length === 0) return esc(t);
    const sorted = ranges
      .filter((r) => Array.isArray(r) && r.length === 2 && r[1] > r[0])
      .map((r) => [Math.max(0, r[0]), Math.min(t.length, r[1])])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    let out = "";
    let pos = 0;
    for (const [s, e] of sorted) {
      if (s < pos) continue;
      if (s > pos) out += esc(t.slice(pos, s));
      out += "<mark>" + esc(t.slice(s, e)) + "</mark>";
      pos = e;
    }
    if (pos < t.length) out += esc(t.slice(pos));
    return out;
  }

  function categoryLabel(cat) {
    if (cat === "red_team") return "🔴 Red Team";
    if (cat === "blue_team") return "🔵 Blue Team";
    if (cat === "general") return "🧠 General";
    return esc(cat);
  }

  function renderSourceLinkHtml(source) {
    if (!source) return "";
    const verifiedUrl = safeHfUrl(source.url);
    const searchUrl = safeHfUrl(source.searchUrl) || "https://huggingface.co/datasets";
    if (verifiedUrl) {
      const label = source.author ? `🤗 ${esc(source.author)}` : "🤗 Hugging Face";
      return `<a class="hf-link verified" href="${esc(verifiedUrl)}" target="_blank" rel="noopener noreferrer" title="Verified Hugging Face Repository">${label} ↗</a>`;
    }
    return `<a class="hf-link" href="${esc(searchUrl)}" target="_blank" rel="noopener noreferrer" title="Search dataset on Hugging Face">🤗 HF Search ↗</a>`;
  }

  function renderDatasetCardHtml(ds) {
    const titleHtml = highlightRanges(ds.name, ds.nameHighlights);
    const descHtml = highlightRanges(ds.description || "No description available.", ds.descHighlights);
    const licenseHtml = ds.source && ds.source.license
      ? `<span class="license-pill">${esc(ds.source.license)}</span>`
      : "";
    const hfHtml = renderSourceLinkHtml(ds.source);

    return `
      <article class="card" data-dataset-id="${esc(ds.id)}" tabindex="0" role="button">
        <div class="card-top">
          <h3 class="card-title">${titleHtml}</h3>
          <span class="cat-badge cat-${esc(ds.category)}">${categoryLabel(ds.category)}</span>
        </div>
        <p class="card-desc">${descHtml}</p>
        <div class="card-footer">
          <span>${Number(ds.itemCount || 0).toLocaleString()} items</span>
          <div class="card-footer-right">
            ${licenseHtml}
            ${hfHtml}
          </div>
        </div>
      </article>
    `;
  }

  function renderItemCardHtml(item, showDatasetPill) {
    const titleHtml = highlightRanges(item.title || "(untitled)", item.titleHighlights);
    const dsPill = showDatasetPill
      ? `<button class="dataset-pill" type="button" data-open-dataset="${esc(item.datasetId)}">${esc(item.datasetName)}</button>`
      : "";

    let fieldsHtml = "";
    if (Array.isArray(item.fields) && item.fields.length > 0) {
      fieldsHtml = `<div class="item-fields">` +
        item.fields.slice(0, 12).map((f) => {
          const kHtml = highlightRanges(f.key, f.keyHighlights);
          const vHtml = highlightRanges(f.value, f.valueHighlights);
          return `<div class="field-row"><span class="field-key">${kHtml}</span><span class="field-val">${vHtml}</span></div>`;
        }).join("") +
        `</div>`;
    } else if (item.body) {
      fieldsHtml = `<p class="item-body">${highlightRanges(item.body, item.bodyHighlights)}</p>`;
    }

    return `
      <article class="item-card">
        <div class="item-card-head">
          <h3 class="item-card-title">${titleHtml}</h3>
          <div class="item-card-meta">
            ${dsPill}
            <button class="copy-btn" type="button" data-copy-item="1">Copy</button>
          </div>
        </div>
        ${fieldsHtml}
      </article>
    `;
  }

  function renderSourcesTableHtml(sourcesResp) {
    const rows = (sourcesResp.sources || []).map((s) => {
      const hfHtml = renderSourceLinkHtml(s.source);
      const lic = s.source && s.source.license ? `<span class="license-pill">${esc(s.source.license)}</span>` : "—";
      const author = s.source && s.source.author ? esc(s.source.author) : "—";
      return `
        <tr>
          <td><a href="#" class="source-ds-link" data-open-dataset="${esc(s.id)}">${esc(s.name)}</a></td>
          <td><span class="cat-badge cat-${esc(s.category)}">${categoryLabel(s.category)}</span></td>
          <td>${Number(s.itemCount || 0).toLocaleString()}</td>
          <td>${author}</td>
          <td>${lic}</td>
          <td>${hfHtml}</td>
        </tr>
      `;
    }).join("");

    return `
      <table class="sources-table">
        <thead>
          <tr>
            <th>Dataset</th>
            <th>Category</th>
            <th>Items</th>
            <th>Author / Org</th>
            <th>License</th>
            <th>Hugging Face Source</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  /* ---------- Browser DOM Wiring ---------- */
  if (typeof document !== "undefined") {
    const els = {
      search: document.getElementById("search"),
      searchStats: document.getElementById("search-stats"),
      tabs: document.getElementById("tabs"),
      openSourcesBtn: document.getElementById("open-sources-btn"),
      datasetView: document.getElementById("dataset-view"),
      itemView: document.getElementById("item-view"),
      sourcesView: document.getElementById("sources-view"),
      searchItemsSection: document.getElementById("search-items-section"),
      globalItemList: document.getElementById("global-item-list"),
      itemsMatchCount: document.getElementById("items-match-count"),
      searchLoadMore: document.getElementById("search-load-more"),
      datasetsSection: document.getElementById("datasets-section"),
      datasetsMatchCount: document.getElementById("datasets-match-count"),
      grid: document.getElementById("dataset-grid"),
      empty: document.getElementById("empty-state"),
      back: document.getElementById("back-btn"),
      itemTitle: document.getElementById("item-title"),
      itemCategoryBadge: document.getElementById("item-category-badge"),
      itemDesc: document.getElementById("item-desc"),
      itemSourceBar: document.getElementById("item-source-bar"),
      itemSearch: document.getElementById("item-search"),
      itemSearchStats: document.getElementById("item-search-stats"),
      itemList: document.getElementById("item-list"),
      loadMore: document.getElementById("load-more"),
      sourcesTableWrap: document.getElementById("sources-table-wrap"),
      footerStats: document.getElementById("footer-stats"),
    };

    function showView(name) {
      els.datasetView.classList.toggle("active", name === "datasets");
      els.itemView.classList.toggle("active", name === "items");
      els.sourcesView.classList.toggle("active", name === "sources");
    }

    function setActiveTab(cat) {
      state.category = cat;
      els.tabs.querySelectorAll(".tab").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.cat === cat);
      });
    }

    async function init() {
      try {
        const res = await fetch("/api/meta");
        state.meta = await res.json();
        els.footerStats.textContent = `${state.meta.totalDatasets} datasets · ${state.meta.totalItems.toLocaleString()} items · ${state.meta.verifiedSources} verified Hugging Face repos`;
        renderDatasetGrid(state.meta.datasets);
      } catch (err) {
        els.footerStats.textContent = "Failed to load dataset index.";
      }
    }

    function renderDatasetGrid(datasets) {
      els.datasetsMatchCount.textContent = `${datasets.length} datasets`;
      if (datasets.length === 0) {
        els.grid.innerHTML = "";
      } else {
        els.grid.innerHTML = datasets.map(renderDatasetCardHtml).join("");
      }
      updateEmptyState();
    }

    function updateEmptyState() {
      const noDs = els.grid.children.length === 0;
      const noItems = els.searchItemsSection.classList.contains("hidden") || els.globalItemList.children.length === 0;
      els.empty.classList.toggle("hidden", !(noDs && noItems));
    }

    let searchTimer = null;
    function scheduleGlobalSearch() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => runGlobalSearch(false), 75);
    }

    async function runGlobalSearch(append) {
      const q = els.search.value.trim();
      state.query = q;

      if (state.category === "sources") {
        setActiveTab("all");
      }
      showView("datasets");

      if (!append) {
        state.searchOffset = 0;
      }

      if (!q) {
        els.searchStats.textContent = "";
        els.searchItemsSection.classList.add("hidden");
        els.globalItemList.innerHTML = "";
        els.searchLoadMore.classList.add("hidden");
        if (state.meta) {
          const filtered = state.category === "all"
            ? state.meta.datasets
            : state.meta.datasets.filter((d) => d.category === state.category);
          renderDatasetGrid(filtered);
        }
        return;
      }

      if (state.searchAbort) state.searchAbort.abort();
      state.searchAbort = new AbortController();

      const params = new URLSearchParams({
        q,
        category: state.category,
        offset: String(state.searchOffset),
        limit: String(PAGE_SIZE),
      });

      try {
        const res = await fetch(`/api/search?${params}`, { signal: state.searchAbort.signal });
        const data = await res.json();

        els.searchStats.textContent = `⚡ ${data.tookMs.toFixed(1)} ms · ${data.totalItems.toLocaleString()} hits`;

        if (!append) {
          renderDatasetGrid(data.datasets);
          els.globalItemList.innerHTML = "";
        }

        if (data.items.length > 0 || append) {
          els.searchItemsSection.classList.remove("hidden");
          els.itemsMatchCount.textContent = `${data.totalItems.toLocaleString()} matching entries`;
          const fragHtml = data.items.map((it) => renderItemCardHtml(it, true)).join("");
          els.globalItemList.insertAdjacentHTML("beforeend", fragHtml);
        } else {
          els.searchItemsSection.classList.add("hidden");
        }

        state.searchOffset += data.items.length;
        els.searchLoadMore.classList.toggle("hidden", !data.hasMore);
        updateEmptyState();
      } catch (err) {
        if (err.name !== "AbortError") {
          els.searchStats.textContent = "Search error";
        }
      }
    }

    async function openDataset(id) {
      state.currentDataset = id;
      state.itemOffset = 0;
      els.itemSearch.value = "";
      els.itemSearchStats.textContent = "";
      els.itemList.innerHTML = "";
      showView("items");
      await loadDatasetItems(false);
    }

    async function loadDatasetItems(append) {
      if (!state.currentDataset) return;
      if (!append) state.itemOffset = 0;

      if (state.itemAbort) state.itemAbort.abort();
      state.itemAbort = new AbortController();

      const q = els.itemSearch.value.trim();
      const params = new URLSearchParams({
        q,
        offset: String(state.itemOffset),
        limit: String(PAGE_SIZE),
      });

      try {
        const res = await fetch(`/api/datasets/${encodeURIComponent(state.currentDataset)}/items?${params}`, {
          signal: state.itemAbort.signal,
        });
        if (!res.ok) return;
        const data = await res.json();

        els.itemTitle.textContent = data.dataset.name;
        els.itemCategoryBadge.textContent = categoryLabel(data.dataset.category);
        els.itemCategoryBadge.className = `cat-badge cat-${data.dataset.category}`;
        els.itemDesc.textContent = data.dataset.description || "";

        const src = data.dataset.source;
        const lic = src && src.license ? `<span class="license-pill">License: ${esc(src.license)}</span>` : "";
        const author = src && src.author ? `<span>Author: <strong>${esc(src.author)}</strong></span>` : "";
        els.itemSourceBar.innerHTML = `${renderSourceLinkHtml(src)} ${author} ${lic} <span>${data.totalItems.toLocaleString()} items</span>`;

        if (q) {
          els.itemSearchStats.textContent = `⚡ ${data.tookMs.toFixed(1)} ms · ${data.totalItems.toLocaleString()} hits`;
        } else {
          els.itemSearchStats.textContent = `${data.totalItems.toLocaleString()} items`;
        }

        if (!append) els.itemList.innerHTML = "";
        els.itemList.insertAdjacentHTML(
          "beforeend",
          data.items.map((it) => renderItemCardHtml(it, false)).join("")
        );
        state.itemOffset += data.items.length;
        els.loadMore.classList.toggle("hidden", !data.hasMore);
      } catch (err) {
        if (err.name !== "AbortError") {
          els.itemSearchStats.textContent = "Error loading items";
        }
      }
    }

    async function openSourcesView() {
      setActiveTab("sources");
      showView("sources");
      if (!state.sources) {
        const res = await fetch("/api/sources");
        state.sources = await res.json();
        els.sourcesTableWrap.innerHTML = renderSourcesTableHtml(state.sources);
      }
    }

    /* Event Listeners */
    els.search.addEventListener("input", scheduleGlobalSearch);

    els.tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".tab");
      if (!btn) return;
      const cat = btn.dataset.cat;
      if (cat === "sources") {
        openSourcesView();
      } else {
        setActiveTab(cat);
        runGlobalSearch(false);
      }
    });

    els.openSourcesBtn.addEventListener("click", openSourcesView);

    els.searchLoadMore.addEventListener("click", () => runGlobalSearch(true));
    els.loadMore.addEventListener("click", () => loadDatasetItems(true));

    let itemTimer = null;
    els.itemSearch.addEventListener("input", () => {
      clearTimeout(itemTimer);
      itemTimer = setTimeout(() => loadDatasetItems(false), 75);
    });

    els.back.addEventListener("click", () => {
      state.currentDataset = null;
      showView("datasets");
    });

    document.addEventListener("click", (e) => {
      // Ignore clicks on external HF links inside cards
      if (e.target.closest("a.hf-link")) return;

      const openDsBtn = e.target.closest("[data-open-dataset]");
      if (openDsBtn) {
        e.preventDefault();
        openDataset(openDsBtn.dataset.openDataset);
        return;
      }

      const card = e.target.closest(".card[data-dataset-id]");
      if (card) {
        openDataset(card.dataset.datasetId);
        return;
      }

      const copyBtn = e.target.closest("[data-copy-item]");
      if (copyBtn) {
        const itemCard = copyBtn.closest(".item-card");
        if (itemCard && navigator.clipboard) {
          const text = itemCard.innerText.replace(/\bCopy\b/, "").trim();
          navigator.clipboard.writeText(text).then(() => {
            copyBtn.textContent = "Copied!";
            setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
          });
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
        e.preventDefault();
        els.search.focus();
      }
    });

    init();
  }

  // Export pure functions for automated testing
  const exported = {
    esc,
    safeHfUrl,
    highlightRanges,
    categoryLabel,
    renderSourceLinkHtml,
    renderDatasetCardHtml,
    renderItemCardHtml,
    renderSourcesTableHtml,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  } else {
    root.HaczApp = exported;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
