// Self-check for the header's click cycle: node src/components/tableSort.check.mjs
import assert from "node:assert/strict";
import { nextSort } from "./tableSort.ts";

const asc = { key: "name", dir: "asc" };
const desc = { key: "name", dir: "desc" };

assert.deepEqual(nextSort(null, "name", true), asc);
assert.deepEqual(nextSort(asc, "name", true), desc);
assert.equal(nextSort(desc, "name", true), null);
// Links have no URL for "no sort", so they go back to ascending.
assert.deepEqual(nextSort(desc, "name", false), asc);
// Another column starts over, whatever the current direction.
assert.deepEqual(nextSort(asc, "total", true), { key: "total", dir: "asc" });
assert.deepEqual(nextSort(desc, "total", false), { key: "total", dir: "asc" });

console.log("tableSort: ok");
