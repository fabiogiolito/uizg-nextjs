// Self-check for ImageCropper's math: node src/docs/crop.check.mjs
import assert from "node:assert/strict";
import { clampCenter, cropArea, fitFrame, resizeFrame, turnPoint, turnSize } from "../components/crop.ts";

const photo = { width: 1280, height: 853 };
const mid = { x: 0.5, y: 0.5 };
const square = fitFrame(photo, 1);
assert.deepEqual(square, { x: 0, y: 0, width: 853, height: 853 });
assert.equal(Math.round(fitFrame(photo, 16 / 9).height), 720);

// Panned as far as it goes, the crop touches the edge and never leaves the image, at any turn.
for (const rotation of [0, 90, 180, 270])
  for (const aspect of [1, 16 / 9, 0.4, 5])
    for (const zoom of [1, 1.37, 3])
      for (const corner of [{ x: -9, y: -9 }, { x: 9, y: 9 }]) {
        const shown = turnSize(photo, rotation);
        const frame = fitFrame(shown, aspect);
        const a = cropArea(photo, frame, turnPoint(clampCenter(corner, frame, shown, zoom), -rotation), zoom, rotation);
        assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= photo.width && a.y + a.height <= photo.height);
        const out = turnSize(a, rotation);
        assert.ok(Math.abs(out.width - out.height * aspect) <= 1 + aspect, `${rotation} ${aspect} ${zoom}`);
      }
// A quarter turn clockwise puts the source's bottom left at the top left.
assert.deepEqual(turnPoint({ x: 0, y: 1 }, 90), { x: 0, y: 0 });
for (const r of [0, 90, 180, 270]) assert.deepEqual(turnPoint(turnPoint({ x: 0.25, y: 0.75 }, r), -r), { x: 0.25, y: 0.75 });

// Resizing moves only the dragged edges, stops at the image, and keeps the minimum size.
const full = { x: 0, y: 0, ...photo };
const r1 = resizeFrame(full, mid, photo, 1, "se", -280, -53, 40);
assert.deepEqual(cropArea(photo, r1.frame, r1.center, 1, 0), { x: 0, y: 0, width: 1000, height: 800, rotation: 0 });
const r2 = resizeFrame(r1.frame, r1.center, photo, 1, "nw", 100, 200, 40);
assert.deepEqual(cropArea(photo, r2.frame, r2.center, 1, 0), { x: 100, y: 200, width: 900, height: 600, rotation: 0 });
assert.equal(resizeFrame(r2.frame, r2.center, photo, 1, "e", 9999, 0, 40).frame.width, 1180);
assert.equal(resizeFrame(r2.frame, r2.center, photo, 1, "w", 9999, 0, 40).frame.width, 40);
console.log("ok");
