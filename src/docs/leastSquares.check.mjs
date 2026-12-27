// Self-check for ScatterChart's trend line: node src/docs/leastSquares.check.mjs
import assert from "node:assert/strict";
import { leastSquares } from "../components/leastSquares.ts";

const line = leastSquares([{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }]);
assert.deepEqual(line, { slope: 2, intercept: 1 });
const fit = leastSquares([{ x: 1, y: 2 }, { x: 2, y: 1 }, { x: 3, y: 4 }, { x: 4, y: 3 }]);
assert.ok(Math.abs(fit.slope - 0.6) < 1e-9 && Math.abs(fit.intercept - 1) < 1e-9);
assert.equal(leastSquares([]), null);
assert.equal(leastSquares([{ x: 2, y: 1 }, { x: 2, y: 9 }]), null);
console.log("ok");
