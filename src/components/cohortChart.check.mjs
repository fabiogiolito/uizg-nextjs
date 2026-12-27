// Self-check for the intensity scale and the weighted average: node src/components/cohortChart.check.mjs
import assert from "node:assert/strict";
import { intensity, shade, weightedAverages } from "./intensity.ts";

assert.equal(intensity(0, 50, 5), 0);
assert.equal(intensity(-3, 50, 5), 0);
assert.equal(intensity(0.1, 50, 5), 1); // anything above 0 is visible
assert.equal(intensity(25, 50, 5), 2);
assert.equal(intensity(50, 50, 5), 4);
assert.equal(intensity(5, 0, 5), 0);
assert.equal(shade(0, 5, "red"), undefined);
assert.equal(shade(2, 5, "red"), "color-mix(in srgb, red 50%, var(--heatmap-empty-color))");

// 100 people at 50% and 300 at 10%: 80 of 400 = 20%, not the plain mean of 30%.
assert.deepEqual(
  weightedAverages([{ size: 100, values: [50, 40, 0] }, { size: 300, values: [10, null] }]),
  [20, 40, 0],
);
assert.deepEqual(weightedAverages([{ size: 0, values: [50] }]), [null]);
assert.deepEqual(weightedAverages([]), []);

console.log("cohortChart: ok");
