import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const app = require("../static/app.js");

// 1. XSS escaping
assert.equal(
  app.esc('<script>alert("xss")</script>'),
  "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"
);

// 2. Safe Hugging Face URL validation
assert.equal(
  app.safeHfUrl("https://huggingface.co/datasets/AYI-NEDJIMI/ad-attacks-en"),
  "https://huggingface.co/datasets/AYI-NEDJIMI/ad-attacks-en"
);
assert.equal(app.safeHfUrl("javascript:alert(1)"), null);
assert.equal(app.safeHfUrl("https://evil.example.com/datasets/foo"), null);

// 3. Highlighting with UTF-16 emoji offsets and HTML escaping
const hl = app.highlightRanges("w🎁h <tag>", [[0, 1], [3, 4]]);
assert.equal(hl, "<mark>w</mark>🎁<mark>h</mark> &lt;tag&gt;");

// 4. Dataset card rendering includes source attribution and license
const cardHtml = app.renderDatasetCardHtml({
  id: "ad-attacks-en",
  name: "ad-attacks-en",
  category: "blue_team",
  description: "Active Directory attacks <test>",
  itemCount: 150,
  source: {
    url: "https://huggingface.co/datasets/AYI-NEDJIMI/ad-attacks-en",
    searchUrl: "https://huggingface.co/datasets?search=ad-attacks-en",
    author: "AYI-NEDJIMI",
    license: "mit",
    verified: true,
  },
  nameHighlights: [[0, 2]],
  descHighlights: [],
});
assert.ok(cardHtml.includes("<mark>ad</mark>-attacks-en"));
assert.ok(cardHtml.includes("https://huggingface.co/datasets/AYI-NEDJIMI/ad-attacks-en"));
assert.ok(cardHtml.includes('rel="noopener noreferrer"'));
assert.ok(cardHtml.includes("mit"));
assert.ok(!cardHtml.includes("<test>"));

// 5. Item card rendering
const itemHtml = app.renderItemCardHtml(
  {
    datasetId: "ad-attacks-en",
    datasetName: "ad-attacks-en",
    title: "Kerberoasting",
    titleHighlights: [[0, 5]],
    fields: [{ key: "mitre", value: "T1558.003", keyHighlights: [], valueHighlights: [[0, 5]] }],
  },
  true
);
assert.ok(itemHtml.includes("<mark>Kerbe</mark>roasting"));
assert.ok(itemHtml.includes("<mark>T1558</mark>.003"));
assert.ok(itemHtml.includes('data-open-dataset="ad-attacks-en"'));

// 6. Sources table rendering
const tableHtml = app.renderSourcesTableHtml({
  sources: [
    {
      id: "ad-attacks-en",
      name: "ad-attacks-en",
      category: "blue_team",
      itemCount: 150,
      source: {
        url: "https://huggingface.co/datasets/AYI-NEDJIMI/ad-attacks-en",
        author: "AYI-NEDJIMI",
        license: "mit",
        verified: true,
      },
    },
  ],
});
assert.ok(tableHtml.includes("AYI-NEDJIMI"));
assert.ok(tableHtml.includes("mit"));

console.log("All frontend tests passed!");
