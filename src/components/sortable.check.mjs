// Self-check for the reordering geometry: node src/components/sortable.check.mjs
import assert from "node:assert/strict";
import { moveItem, rowsOf, targetIndex } from "./sortable.ts";

assert.deepEqual(moveItem(["a", "b", "c", "d"], 0, 2), ["b", "c", "a", "d"]);
assert.deepEqual(moveItem(["a", "b", "c", "d"], 3, 1), ["a", "d", "b", "c"]);
const ids = ["a", "b"];
moveItem(ids, 0, 1);
assert.deepEqual(ids, ["a", "b"], "leaves the original alone");

const box = (left, top, width, height) => ({ left, top, right: left + width, bottom: top + height });
const down = (heights, gap = 0) => { let y = 0; return heights.map((h) => { const r = box(0, y, 100, h); y += h + gap; return r; }); };
const across = (widths, gap = 0) => { let x = 0; return widths.map((w) => { const r = box(x, 0, w, 40); x += w + gap; return r; }); };
const y = (rects, at, from) => targetIndex(rects, { x: 9999, y: at }, from, "vertical");
const x = (rects, at, from, rtl) => targetIndex(rects, { x: at, y: 20 }, from, "horizontal", rtl);

// Both directions, only past the middle of a neighbour. x is ignored in a vertical list.
const list = down([40, 40, 40, 40]);
assert.deepEqual([20, 59, 61, 99, 101].map((at) => y(list, at, 0)), [0, 0, 1, 1, 2]);
assert.deepEqual([140, 101, 99, 61, 59].map((at) => y(list, at, 3)), [3, 3, 2, 2, 1]);
// Both ends, however far past them.
assert.deepEqual([-500, 5000].map((at) => y(list, at, 1)), [0, 3]);
assert.deepEqual([-500, 5000].map((at) => x(across([40, 40, 40]), at, 1)), [0, 2]);
// Gaps: between two items the nearer middle decides, so nothing changes until it is passed.
assert.deepEqual([45, 69, 71].map((at) => y(down([40, 40, 40], 10), at, 0)), [0, 0, 1]);

// Unequal sizes: once swapped, the pointer staying where it is doesn't swap them back.
for (const [a, b] of [[20, 100], [100, 20]]) {
  const swap = a + b / 2 + 1;
  assert.equal(y(down([a, b]), swap, 0), 1);
  assert.equal(y(down([b, a]), swap, 1), 1);
}

// Right-to-left: the first item is the one on the right.
const rtl = across([40, 40, 40]).reverse();
assert.deepEqual([100, 61, 59, 21, 19, -500].map((at) => x(rtl, at, 0, true)), [0, 0, 1, 1, 2, 2]);
assert.deepEqual([20, 59, 61, 101, 500].map((at) => x(rtl, at, 2, true)), [2, 2, 1, 0, 0]);

// Wrapped: three to a line, items of different heights on the same one, and a last line of one.
const wrapped = [box(0, 0, 40, 40), box(50, 5, 40, 20), box(100, 0, 40, 40), box(0, 50, 40, 40), box(50, 50, 40, 40), box(100, 50, 40, 40), box(0, 100, 40, 40)];
assert.deepEqual(rowsOf(wrapped).map((r) => r.rects.length), [3, 3, 1]);
const w = (px, py, from) => targetIndex(wrapped, { x: px, y: py }, from, "horizontal");
assert.equal(w(20, 20, 0), 0);
assert.equal(w(75, 70, 0), 4, "down a line");
assert.equal(w(10, 20, 4), 0, "up a line");
assert.equal(w(75, 20, 6), 2, "from the last line to the first");
assert.deepEqual([44, 46].map((at) => w(300, at, 0)), [2, 5], "between lines, the nearer one");
assert.equal(w(300, 900, 1), 6, "past the end");
assert.equal(w(-50, -900, 5), 0, "before the start");
const mirrored = wrapped.map((r) => ({ ...r, left: 140 - r.right, right: 140 - r.left }));
assert.equal(targetIndex(mirrored, { x: 65, y: 70 }, 0, "horizontal", true), 4, "wrapped, right-to-left");

console.log("sortable ok");
