// Deno smoke test for app.js Fuse.js search layer (run from simple-website/).
// Stubs the DOM, loads fuse.min.js then app.js via global eval, and exercises
// the real search/highlight functions against the real datasets.json.
// Usage: deno run --allow-read deno_smoke_test.js

const stubEl = () => ({
  value: "",
  textContent: "",
  innerHTML: "",
  href: "",
  tabIndex: 0,
  classList: {
    _s: new Set(),
    add(c) { this._s.add(c); },
    remove(c) { this._s.delete(c); },
    toggle(c, f) { f ? this.add(c) : this.remove(c); },
    contains(c) { return this._s.has(c); },
  },
  addEventListener() {},
  appendChild() {},
  setAttribute() {},
  querySelectorAll: () => [],
  querySelector: () => null,
  closest: () => null,
  focus() {},
});

globalThis.document = {
  getElementById: stubEl,
  createElement: stubEl,
  createDocumentFragment: () => ({ appendChild() {} }),
  addEventListener() {},
  activeElement: null,
};
globalThis.window = { scrollTo() {} };
globalThis.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });

// Load the UMD bundle so it sets globalThis.Fuse, then load app.js with a
// test hook exposing the search internals.
(0, eval)(await Deno.readTextFile("fuse.min.js"));
const testHook =
  "\nglobalThis.__t = { state, highlightIndices, buildItemKeys, remapFtRanges, datasetHaystack, fuseOptions, attachMatches, buildDatasetFuse, buildItemFuse };";
(0, eval)(await Deno.readTextFile("app.js") + testHook);
const t = globalThis.__t;

const data = JSON.parse(await Deno.readTextFile("data/datasets.json"));

let failures = 0;
const check = (name, cond) => {
  if (cond) console.log(`PASS  ${name}`);
  else { console.error(`FAIL  ${name}`); failures++; }
};

// --- highlightIndices ---
// Inclusive [start,end] pairs must become half-open and merge when adjacent.
check("highlightIndices merges adjacent ranges",
  t.highlightIndices("abcdef", [[0, 1], [2, 3]]) === "<mark>abcd</mark>ef");
check("highlightIndices escapes HTML",
  t.highlightIndices("a<b&c", [[0, 2]]) === "<mark>a&lt;b</mark>&amp;c");
check("highlightIndices without ranges is plain escaped",
  t.highlightIndices("a<b", []) === "a&lt;b");

// --- field-span remapping ---
// Item shape {t, f:[[k,v]...]}: build _ft + span map, then verify remapped
// ranges land on the correct key/value offsets.
const item = { t: "probe", f: [["name", "mitre"], ["desc", "a description"]] };
t.buildItemKeys(item);
// _ft = "name mitre desc a description "
// Search for the substring "mitre" in _ft: positions 5..9 (inclusive).
const ftIdx = item._ft.indexOf("mitre");
check("_ft joins fields with separators", ftIdx === 5);
const remapped = t.remapFtRanges(item, [[ftIdx, ftIdx + 4]]);
check("remap finds field 0 (name)", remapped.length > 0 && remapped[0] !== undefined);
const field0 = remapped.find((r, i) => r); // first truthy slot
check("remapped value offsets point into 'mitre'",
  field0.v.some(([s, e]) => s === 0 && e === 0));
// Remap the whole _ft and confirm every char lands somewhere valid.
const allRanges = t.remapFtRanges(item, [[0, item._ft.length - 1]]);
check("remap covers both fields", allRanges.filter(Boolean).length === 2);

// --- real-data dataset search ---
t.state.data = data;
for (const d of data.datasets) t.datasetHaystack(d);
const dfuse = t.buildDatasetFuse();

const mitreHits = dfuse.search("mitre").map((r) => r.item.name);
console.log(`"mitre" matched: ${mitreHits.slice(0, 5).join(", ")}`);
check("'mitre' matches a MITRE dataset", mitreHits.some((n) => /mitre/i.test(n)));

const tight = dfuse.search("local security authority mitre").map((r) => r.item.name);
console.log(`"local security authority mitre" matched ${tight.length} datasets`);
check("multi-word query is selective (< half of 78)",
  tight.length > 0 && tight.length < data.datasets.length / 2);
check("MITRE dataset ranks near the top of the tight query",
  tight.length > 0 && /mitre/i.test(tight[0]));

// --- item-level search + match attachment ---
const mitreDs = data.datasets.find((d) => /mitre/i.test(d.name));
check("found a MITRE dataset for item tests", !!mitreDs);
if (mitreDs) {
  check("buildItemFuse succeeds", t.buildItemFuse(mitreDs) === true);
  const res = mitreDs._itemFuse.search("mitre");
  check("item search finds items in MITRE dataset", res.length > 0);
  if (res.length) {
    t.attachMatches(res[0]);
    const m = res[0].item._matches;
    check("attachMatches stores title/body/fields",
      m && Array.isArray(m.title) && Array.isArray(m.body) && Array.isArray(m.fields));
  }
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} FAILURE(S)`);
Deno.exit(failures === 0 ? 0 : 1);