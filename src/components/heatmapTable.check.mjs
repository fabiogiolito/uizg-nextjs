// Self-check for the intensity scale and the averages: node src/components/heatmapTable.check.mjs
import assert from "node:assert/strict";
import { averages, intensity, percentOfSize, shade } from "./intensity.ts";

assert.equal(intensity(0, 50, 5), 0);
assert.equal(intensity(-3, 50, 5), 0);
assert.equal(intensity(0.1, 50, 5), 1); // anything above 0 is visible
assert.equal(intensity(25, 50, 5), 2);
assert.equal(intensity(50, 50, 5), 4);
assert.equal(intensity(5, 0, 5), 0);
assert.equal(shade(0, 5, "red"), undefined);
assert.equal(shade(2, 5, "red"), "color-mix(in srgb, red 50%, var(--heatmap-empty-color))");

// Without sizes, a plain average over the rows that have a value in the column.
assert.deepEqual(averages([{ values: [10, 4, null] }, { values: [20] }, { values: [60, 0, null] }]), [30, 2, null]);
// With sizes, weighted: 100 at 50 and 300 at 10 is 20, not the plain 30.
const sized = [{ size: 100, values: [50, 40, 0] }, { size: 300, values: [10, null] }];
assert.deepEqual(averages(sized), [20, 40, 0]);
// One row without a size: plain, rather than leaving that row out.
assert.deepEqual(averages([...sized, { values: [60] }]), [40, 40, 0]);
assert.deepEqual(averages([{ size: 0, values: [50] }]), [null]);
assert.deepEqual(averages([]), []);

assert.deepEqual(percentOfSize({ size: 200, values: [100, null, 0] }), [50, null, 0]);
assert.deepEqual(percentOfSize({ size: 0, values: [5] }), [null]);
assert.deepEqual(percentOfSize({ values: [5] }), [null]);
// The average of percentages weighted by size is the total over the total: 80 of 400.
assert.deepEqual(averages([{ size: 100, values: [50] }, { size: 300, values: [30] }].map((row) => ({ ...row, values: percentOfSize(row) }))), [20]);

console.log("heatmapTable: ok");
