// Self-check for mentions: node src/components/mentions.check.mjs
import assert from "node:assert/strict";
import { deleteWhole, fillVariables, MENTION_PAD, mentionRanges, mentionsIn, padCaret, padMentions, padRanges, snapCaret, unpad, variableText } from "./mentions.ts";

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

const two = "@Ada, hi @Bob!";
const bare = mentionRanges(two, ["@Ada", "@Bob"]);
const padded = padMentions(two, bare);
assert.equal(padded, "_@Ada_, hi _@Bob_!".replaceAll("_", MENTION_PAD));
assert.equal(unpad(padded), two);
const full = "a b @Ada Lovelace c d\u00a0e";
const wrapped = padMentions(full, mentionRanges(full, ["@Ada Lovelace"]));
assert.equal(wrapped, "a b _@Ada\u00a0Lovelace_ c d\u00a0e".replaceAll("_", MENTION_PAD));
assert.equal(unpad(wrapped), full);
assert.equal(padMentions("plain", []), "plain");
assert.deepEqual(padRanges(bare).map((r) => unpad(padded.slice(r.start, r.end))), ["@Ada", "@Bob"]);
assert.deepEqual(padRanges(bare), [{ start: 0, end: 6 }, { start: 11, end: 17 }]);
assert.deepEqual([0, 4, 9, 13, 14].map((c) => padCaret(bare, c)), [0, 6, 11, 17, 18]);
assert.deepEqual([0, 4, 9, 13, 14].map((c) => unpad(padded.slice(0, padCaret(bare, c))).length), [0, 4, 9, 13, 14]);
// Losing only the padding takes the whole mention.
assert.deepEqual(deleteWhole(padded, padded.slice(0, 5) + padded.slice(6), 5, padRanges(bare)), { value: padded.slice(6), caret: 0 });

// Chips: stored as "{{name}}", shown by their label.
const chips = [{ text: variableText("name"), label: "First name" }, { text: variableText("co"), label: "$& Co" }];
const mail = "Hi {{name}}s, {{co}}{{name}} {{other}} @Ada";
const inMail = mentionRanges(mail, ["@Ada"], chips);
const shownMail = padMentions(mail, inMail);
assert.equal(shownMail, "Hi _First\u00a0name_s, _$&\u00a0Co__First\u00a0name_ {{other}} _@Ada_".replaceAll("_", MENTION_PAD));
assert.equal(unpad(shownMail, chips), mail);
// A stray narrow no-break space doesn't pair with a chip's padding.
assert.equal(unpad(`a${MENTION_PAD}! ${shownMail}`, chips), `a! ${mail}`);
assert.deepEqual(padRanges(inMail).map((r) => unpad(shownMail.slice(r.start, r.end), chips)), ["{{name}}", "{{co}}", "{{name}}", "@Ada"]);
assert.deepEqual([0, 3, 11, 14, 20, 28, mail.length].map((c) => unpad(shownMail.slice(0, padCaret(inMail, c)), chips).length), [0, 3, 11, 14, 20, 28, mail.length]);
assert.deepEqual(mentionsIn(mail, [], chips), ["{{name}}", "{{co}}"]);

assert.equal(fillVariables("{{a}} {{b}}{{a}} {{toString}} {a}", { a: "$&", b: 0 }), "$& 0$& {{toString}} {a}");
console.log("mentions ok");
