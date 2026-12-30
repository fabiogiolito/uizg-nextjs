// Self-check for chart annotations: node src/components/chartAnnotations.check.mjs
import assert from "node:assert/strict";
import { annotatedValues, annotationBox, categoryIndex, describeAnnotations, placeAnnotations } from "./chartAnnotations.ts";
import { englishLabels } from "./labels.ts";

const names = ["Jan", "Feb", "Mar", "Apr"];
const box = { x0: 0, x1: 400, y0: 0, y1: 100 };
// Bars: each category is 100px wide, values 0 to 10 run up 100px.
const x = (v, side) => { const i = categoryIndex(names, v); return 100 * (i + 0.5 + (Number.isInteger(i) ? side / 2 : 0)); };
const y = (v) => 100 - v * 10;
const place = (a) => placeAnnotations([a], box, x, y).map(({ from, to, upright, dashed }) => [from, to, upright, dashed])[0];

assert.deepEqual(place({ x: "Feb" }), [150, 150, true, false]);
assert.deepEqual(place({ x: 1.5 }), [200, 200, true, false]);
assert.deepEqual(place({ x: "Feb", x2: "Mar" }), [100, 300, true, false]);
assert.deepEqual(place({ x: "Mar", x2: "Feb" }), [100, 300, true, false]);
assert.deepEqual(place({ x: "Mar", x2: Infinity }), [200, 400, true, false]);
assert.equal(place({ x: "May" }), undefined);
assert.equal(place({ x: "Feb", x2: "May" }), undefined);
assert.equal(place({ x: 9 }), undefined);
assert.deepEqual(place({ y: 4 }), [60, 60, false, true]);
assert.deepEqual(place({ y: 8, y2: 4 }), [60, 20, false, true]);
assert.deepEqual(place({ y: 4, y2: Infinity }), [60, 0, false, true]);
assert.equal(place({ y: -3 }), undefined);

const size = { width: 400, height: 120, font: 10 };
assert.deepEqual(annotationBox(box, [{ x: 0, marker: "m" }], { 0: { width: 24, height: 24 } }, size), { x0: 12, x1: 388, y0: 24, y1: 100 });
assert.deepEqual(annotationBox(box, [{ y: 1, label: "Goal" }], {}, size), { x0: 0, x1: 368, y0: 0, y1: 100 });
assert.deepEqual(annotationBox(box, undefined, {}, { ...size, pill: 20 }), { ...box, y0: 20 });
// Horizontal bars: values run right, so a y line is upright and its label goes on top.
assert.equal(annotationBox(box, [{ y: 1, label: "Goal" }], {}, { ...size, horizontal: true }).y0, 14);

assert.deepEqual(annotatedValues([{ y: 4, y2: Infinity }, { x: 2 }], "y"), [4]);
const xName = (v) => names[categoryIndex(names, v)] ?? null;
assert.deepEqual(describeAnnotations([{ y: 4, label: "Goal" }, { x: "Feb", x2: 2 }, { x: "May" }], xName, (v) => `$${v}`, englishLabels), ["Line at $4: Goal", "Band from Feb to Mar"]);
console.log("ok");
