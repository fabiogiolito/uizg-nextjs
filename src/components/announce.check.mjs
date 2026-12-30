// Self-check for the toast announcement: node src/components/announce.check.mjs
import assert from "node:assert/strict";
import { titleSeparator } from "./announce.ts";

for (const title of ["Menu saved.", "Done!", "Sure?", "Uploading…", "Next up:", "Menu saved. "]) assert.equal(titleSeparator(title), " ", title);
for (const title of ["Menu saved", "v2.0 is out", "", undefined, { type: "span" }]) assert.equal(titleSeparator(title), ". ", String(title));
console.log("announce ok");
