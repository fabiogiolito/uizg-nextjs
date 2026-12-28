// Self-check for mentions: node src/components/mentions.check.mjs
import assert from "node:assert/strict";
import { deleteWhole, mentionRanges, mentionsIn, snapCaret } from "./mentions.ts";

const found = (text, ...mentions) => mentionRanges(text, mentions).map((r) => text.slice(r.start, r.end));
assert.deepEqual(found("hi @Ada Lovelace, @Ada", "@Ada", "@Ada Lovelace"), ["@Ada Lovelace", "@Ada"]);
assert.deepEqual(found("@Adam x@Ada @Ada_ (@Ada) @Ada's", "@Ada"), ["@Ada", "@Ada"]);
assert.deepEqual(found("/a.b (c) /aXb", "/a.b (c)"), ["/a.b (c)"]);
assert.deepEqual(found("@José @Joséphine", "@José"), ["@José"]);
assert.deepEqual(found("@Ada"), []);
assert.deepEqual(mentionsIn("@B @A @B", ["@A", "@B", "@C"]), ["@B", "@A"]);

const text = "hi @Ada x";
const ranges = mentionRanges(text, ["@Ada"]); // 3 to 7
assert.deepEqual([3, 4, 5, 6, 7].map((c) => snapCaret(ranges, c)), [3, 3, 7, 7, 7]);
assert.equal(snapCaret(ranges, 6, 7), 3); // Left from the end
assert.equal(snapCaret(ranges, 4, 3), 7); // Right from the start
assert.equal(snapCaret(ranges, 4, 9), 3);

assert.deepEqual(deleteWhole(text, "hi @Ad x", 6, ranges), { value: "hi  x", caret: 3 });
assert.deepEqual(deleteWhole(text, "hi Ada x", 3, ranges), { value: "hi  x", caret: 3 });
assert.equal(deleteWhole(text, "hi  x", 3, ranges), undefined);
assert.equal(deleteWhole(text, "h @Ada x", 1, ranges), undefined);
assert.equal(deleteWhole(text, "hi @AdaZ x", 8, ranges), undefined);
console.log("mentions ok");
