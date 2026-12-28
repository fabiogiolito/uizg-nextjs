// Self-check for the token list and usage parser: node src/docs/css.check.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { getTokens, getTokenUsage } from "./css.ts";

const tokensCss = `
:root {
  /* ---- Color ----
     Notes, not a token comment. */
  /* Two lines
     about a, see --fake: 1; */
  --a: red;
  --b: calc(
    var(--a) * 2
  ); /* about b */
  --c: 1;
  /* ---- Charts ---- */
  --chart-1: blue;
  --chart-10: blue;
  --chart-height: 2px;
}
:root[data-theme="dark"] {
  --c: var(--b);
  --dark-only: 2;
}
`;
const tokens = getTokens(tokensCss);
assert.deepEqual(tokens.map((t) => [t.name, t.group]), [
  ["--a", "Color"], ["--b", "Color"], ["--c", "Color"], ["--chart-1", "Charts"], ["--chart-10", "Charts"], ["--chart-height", "Charts"], ["--dark-only", "Other"],
]);
assert.equal(tokens[0].comment, "Two lines about a, see --fake: 1;");
assert.equal(tokens[1].value, "calc( var(--a) * 2 )");
assert.equal(tokens[1].comment, "about b");
assert.equal(tokens[2].comment, undefined);

const css = `
body { color: var(--a); }
/* ---- Data list (rows) ----
   Mentions var(--c) only in a comment. */
.x { width: var(--b, 1px); }
/* ---- Chart ---- */
.y { height: var(--chart-height); }
/* ---- Helpers ---- */
.z { color: var(--a); }
`;
const entries = [
  { slug: "data-list", name: "DataList", cssBlocks: ["Data list (rows)"] },
  { slug: "other", name: "Other", cssBlocks: ["Data list (rows)"] },
  { slug: "bar", name: "BarChart", cssBlocks: ["Chart"] },
  { slug: "area", name: "AreaChart", cssBlocks: ["Chart"] },
];
const usage = getTokenUsage(entries, { tokensCss, css, sources: [{ name: "chart", code: "`var(--chart-${i + 1})`" }, { name: "NoPage", code: "var(--c)" }] });
const charts = [{ name: "AreaChart", href: "/components/area" }, { name: "BarChart", href: "/components/bar" }];
assert.deepEqual(usage["--a"], { components: [{ name: "Base styles" }, { name: "Helpers" }], tokens: ["--b"] });
assert.deepEqual(usage["--b"], { components: [{ name: "DataList", href: "/components/data-list" }], tokens: ["--c"] });
assert.deepEqual(usage["--c"], { components: [], tokens: [] });
assert.deepEqual(usage["--chart-height"].components, charts);
assert.deepEqual(usage["--chart-10"].components, charts);

// The real file: no custom property is missed.
const real = fs.readFileSync("public/tokens.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const defined = new Set(Array.from(real.matchAll(/(--[\w-]+)\s*:/g), (m) => m[1]));
assert.deepEqual(new Set(getTokens().map((t) => t.name)), defined);

console.log(`css ok (${defined.size} tokens)`);
