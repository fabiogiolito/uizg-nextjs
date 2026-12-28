// Self-check for Timeline's scheduling: node src/components/timelineSchedule.check.mjs
import assert from "node:assert/strict";
import { daysBetween, shiftDays, shiftDependents } from "./timelineSchedule.ts";

process.env.TZ = "America/New_York"; // clocks change on March 8 and November 1, 2026
const day = (n) => new Date(2026, 2, n);
const item = (id, start, end, ...dependsOn) => ({ id, start: day(start), end: day(end), dependsOn });
/** [start, end] in days of March per id. */
const spans = (items) => Object.fromEntries(items.map((i) => [i.id, [daysBetween(day(0), i.start), daysBetween(day(0), i.end ?? i.start)]]));

// A chain, across the clock change: each link is pushed only as far as needed, and gaps absorb the push.
const chain = [item("a", 1, 6), item("b", 4, 7, "a"), item("c", 7, 9, "b"), item("d", 20, 22, "c")];
const pushed = shiftDependents(chain, "a");
assert.deepEqual(spans(pushed), { a: [1, 6], b: [6, 9], c: [9, 11], d: [20, 22] });
assert.equal(pushed[3], chain[3]); // untouched items keep their identity
assert.equal(chain[1].start.getDate(), 4); // and the input is not changed
assert.equal(pushed[2].start.getHours(), 0);

// Never pulled earlier, and nothing upstream moves.
assert.deepEqual(shiftDependents([item("a", 1, 2), item("b", 10, 12, "a")], "a").map((i) => i.start.getDate()), [1, 10]);
assert.deepEqual(spans(shiftDependents([item("a", 1, 6), item("b", 3, 5, "a")], "b")), { a: [1, 6], b: [3, 5] });
// A conflict elsewhere, not caused by this change, is left alone.
assert.deepEqual(spans(shiftDependents([item("a", 1, 3), item("b", 5, 7, "a"), item("c", 6, 8, "b")], "a")), { a: [1, 3], b: [5, 7], c: [6, 8] });

// Fan-out, then fan-in: d waits for the later of its two predecessors, whatever the order of the items.
const diamond = [item("d", 8, 9, "b", "c"), item("c", 5, 10, "a"), item("b", 5, 7, "a"), item("a", 1, 7)];
assert.deepEqual(spans(shiftDependents(diamond, "a")), { a: [1, 7], b: [7, 9], c: [7, 12], d: [12, 13] });
// A long and a short way to the same item.
assert.deepEqual(spans(shiftDependents([item("a", 1, 5), item("c", 2, 3, "a", "b"), item("b", 2, 4, "a")], "a")), { a: [1, 5], b: [5, 7], c: [7, 8] });

// Cycles end: the link back to where the walk came from is ignored.
assert.deepEqual(spans(shiftDependents([item("a", 1, 5, "c"), item("b", 2, 4, "a"), item("c", 3, 6, "b")], "a")), { a: [1, 5], b: [5, 7], c: [7, 10] });
assert.deepEqual(spans(shiftDependents([item("a", 1, 5, "a")], "a")), { a: [1, 5] });
assert.deepEqual(spans(shiftDependents([item("a", 1, 5), item("b", 2, 4, "a", "c"), item("c", 3, 6, "b")], "a")), { a: [1, 5], b: [5, 7], c: [7, 10] });

// Milestones have no length: they may share the day their predecessor ends, and what follows them may too.
const milestone = shiftDependents([item("a", 1, 6), { id: "m", start: day(4), dependsOn: ["a"] }, item("b", 5, 6, "m")], "a");
assert.deepEqual(spans(milestone), { a: [1, 6], m: [6, 6], b: [6, 7] });
assert.equal(milestone[1].end, undefined);

// With times of day, whole days are added until it fits, at the same clock time.
const timed = shiftDependents([{ id: "a", start: day(1), end: new Date(2026, 2, 7, 17) }, { id: "b", start: new Date(2026, 2, 6, 9), end: new Date(2026, 2, 6, 12), dependsOn: ["a"] }], "a")[1];
assert.equal(timed.start.getTime(), new Date(2026, 2, 8, 9).getTime());

// Unknown ids are ignored, and days count whole across the clock change.
assert.deepEqual(spans(shiftDependents([item("a", 1, 2, "gone")], "missing")), { a: [1, 2] });
assert.equal(daysBetween(day(1), new Date(2026, 3, 1, 23)), 31);
assert.equal(shiftDays(new Date(2026, 9, 31, 9), 1).getHours(), 9);

console.log("timelineSchedule: ok");
