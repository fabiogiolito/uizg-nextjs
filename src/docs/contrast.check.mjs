// Self-check for the theme editor's contrast warnings: node src/docs/contrast.check.mjs
import assert from "node:assert/strict";
import { contrastIssues, contrastRatio, formatRatio } from "./contrast.ts";

assert.equal(contrastRatio("#000000", "#ffffff"), 21);
assert.equal(contrastRatio("#336699", "#336699"), 1);
assert.equal(contrastRatio("#ffffff", "#767676").toFixed(2), "4.54"); // the well-known lightest passing gray
assert.equal(contrastRatio("#777777", "#ffffff").toFixed(2), "4.48");
assert.equal(formatRatio(4.48), "4.4:1");

const hex = { "--a": "#777777", "--b": "#000000", "--bg": "#ffffff", "--surface": "#eeeeee" };
const pair = (fg) => ({ label: fg, token: fg, fg, on: ["--bg", "--surface"] });
const issues = contrastIssues((t) => hex[t] ?? null, [pair("--a"), pair("--b"), pair("--missing")]);
assert.deepEqual(issues.map((i) => [i.fg, i.bg]), [["--a", "--surface"]]); // only the failing pair, on its worst background

console.log("contrast ok");
