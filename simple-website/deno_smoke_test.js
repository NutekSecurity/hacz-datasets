// Deno smoke test for app.js flat-item search layer
// Usage: cd simple-website && deno run --allow-read deno_smoke_test.js

const stubEl = () => ({
  value: "", textContent: "", innerHTML: "", href: "", tabIndex: 0,
  classList: { add: () => {}, remove: () => {}, toggle: () => {} },
  childNodes: [], querySelector: () => null, addEventListener: () => {},
});

globalThis.document = {
  getElementById: () => stubEl(),
  querySelectorAll: () => [],
  addEventListener: () => {},
  body: { scrollHeight: 0 },
};
globalThis.window = { location: { href: "file:///test" }, scrollTo: () => {} };
globalThis.fetch = () => Promise.resolve({ json: () => Promise.resolve({}) });

// Load fuse.min.js as a browser global
const fuseSrc = await Deno.readTextFile("fuse.min.js");
await eval(fuseSrc);

const appJs = await Deno.readTextFile("app.js");
// Append test hooks at the end (after all declarations are in scope)
const hookSrc = `
globalThis.__t = {
  state, highlightIndices, buildItemKeys, remapFtRanges,
  fuseOptions, attachMatches, buildFlatItemFuse,
  buildItemFuse, itemSnippet, esc,
  SEARCH_PAGE_SIZE,
  get searchResults() { return searchResults; },
  set searchResults(v) { searchResults = v; },
  get searchOffset() { return searchOffset; },
  set searchOffset(v) { searchOffset = v; },
  renderDatasetGrid, renderSearchResults, renderDatasetBrowse,
  renderItems, openDataset, closeDataset,
};
`;
// Replace the boot fetch with a no-op, then append hooks
const patched = appJs
  .replace(
    /fetch\("data\/datasets\.json"\)[\s\S]*$/,
    hookSrc
  );
const t = await eval(patched);

let passed = 0, failed = 0;
function check(name, actual, expected) {
  const match = actual === expected;
  if (match) { passed++; console.log(`  PASS: ${name}`); }
  else { failed++; console.log(`  FAIL: ${name} — got "${actual}", expected "${expected}"`); }
}

console.log("\n=== highlightIndices ===");
check("merges adjacent ranges",
  t.highlightIndices("abcdef", [[0, 1], [2, 3]]),
  "<mark>abcd</mark>ef");
check("escapes HTML",
  t.highlightIndices("a<b&c", [[0, 2]]),
  "<mark>a&lt;b</mark>&amp;c");
check("no ranges returns escaped",
  t.highlightIndices("a<b", []),
  "a&lt;b");

console.log("\n=== buildItemKeys ===");
const fItem = { f: [["a", "1"], ["b", "2"]] };
t.buildItemKeys(fItem);
check("_ft is joined string", fItem._ft, "a 1 b 2 ");
check("_ftSpans has entries", Array.isArray(fItem._ftSpans) && fItem._ftSpans.length > 0, true);

const bItem = { t: "x", b: "hello" };
t.buildItemKeys(bItem);
check("_ft empty for b-shape", bItem._ft, "");

console.log("\n=== remapFtRanges ===");
const ftItem = { f: [["key", "value"]], t: "title" };
t.buildItemKeys(ftItem);
const ranges = [[0, 2]];
const remapped = t.remapFtRanges(ftItem, ranges);
check("remap produces field 0 entry", remapped[0] !== undefined, true);

console.log("\n=== fuseOptions ===");
const opts = t.fuseOptions([{ name: "t", weight: 1 }]);
check("threshold set", opts.threshold, 0.4);
check("minMatchCharLength set", opts.minMatchCharLength, 2);
check("includeMatches true", opts.includeMatches, true);

console.log("\n=== buildFlatItemFuse ===");
t.state.data = {
  datasets: [
    {
      name: "Alpha", category: "text",
      items: [
        { t: "entry1", b: "The first entry", f: [["k1", "val1"]] },
        { t: "entry2", b: "The second entry" },
      ],
    },
    {
      name: "Beta", category: "code",
      items: [
        { t: "entry3", b: "Entry three" },
        { t: "entry4", b: "Entry four" },
      ],
    },
  ],
};
t.state.data._flatItemFuse = t.buildFlatItemFuse();
check("fuse created", t.state.data._flatItemFuse !== undefined, true);

const resEntry = t.state.data._flatItemFuse.search("entry");
check("search 'entry' finds 4 items", resEntry.length, 4);

const resFirst = t.state.data._flatItemFuse.search("first");
check("search 'first' finds 1 item", resFirst.length, 1);

const resK1 = t.state.data._flatItemFuse.search("k1");
check("search 'k1' finds 1 item", resK1.length, 1);

const resEmpty = t.state.data._flatItemFuse.search("\n");
check("empty search returns 0 (minMatchCharLength)", resEmpty.length, 0);

check("result has _dataset tag", resEntry[0].item._dataset !== undefined, true);
check("result has _category tag", resEntry[0].item._category !== undefined, true);

console.log("\n=== attachMatches ===");
const r0 = resEntry[0];
t.attachMatches(r0);
check("_matches set on item", r0.item._matches !== undefined, true);
check("matches has title array", Array.isArray(r0.item._matches.title), true);
check("matches has body array", Array.isArray(r0.item._matches.body), true);
check("matches has fields array", Array.isArray(r0.item._matches.fields), true);

console.log("\n=== itemSnippet ===");
const snippetItem = { t: "title", b: "This is a long body text." };
const snippet = t.itemSnippet(snippetItem, null);
check("snippet is a string", typeof snippet, "string");

const fieldSnippetItem = { t: "title", f: [["key", "value"]] };
t.buildItemKeys(fieldSnippetItem);
const fieldSnippet = t.itemSnippet(fieldSnippetItem, null);
check("field snippet contains key", fieldSnippet.includes("key"), true);

console.log("\n=== pagination ===");
t.searchResults = resEntry;
t.searchOffset = 0;
const page1 = t.searchResults.slice(0, t.SEARCH_PAGE_SIZE);
check("page 1 has all 4", page1.length, 4);

t.searchResults = Array(50).fill(null).map((_, i) => ({ item: { t: `item${i}` } }));
t.searchOffset = 0;
const page2 = t.searchResults.slice(0, t.SEARCH_PAGE_SIZE);
check("page 2 truncated to PAGE_SIZE", page2.length, t.SEARCH_PAGE_SIZE);
t.searchOffset = t.SEARCH_PAGE_SIZE;
const page3 = t.searchResults.slice(t.searchOffset, t.searchOffset + t.SEARCH_PAGE_SIZE);
check("page 3 continues from offset", page3.length, t.SEARCH_PAGE_SIZE);

console.log("\n=== category filtering ===");
const codeResults = t.state.data._flatItemFuse.search("entry")
  .filter(r => r.item._category === "code");
check("category 'code' filters to 2 items", codeResults.length, 2);

const textResults = t.state.data._flatItemFuse.search("entry")
  .filter(r => r.item._category === "text");
check("category 'text' filters to 2 items", textResults.length, 2);

console.log("\n=== buildItemFuse (per-dataset lazy) ===");
const d = t.state.data.datasets[0];
t.buildItemFuse(d);
check("dataset fuse created", d._itemFuse !== undefined, true);
const dRes = d._itemFuse.search("entry");
check("dataset fuse search works", dRes.length, 2);

console.log("\n=== esc ===");
check("escapes all special chars", t.esc('<a&"\''), "&lt;a&amp;&quot;&#39;");

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
if (failed > 0) Deno.exit(1);