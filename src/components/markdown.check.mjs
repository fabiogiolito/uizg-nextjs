// Self-check for the markdown parser: node src/components/markdown.check.mjs
import assert from "node:assert/strict";
import { parseInline, parseMarkdown, plainText } from "./parseMarkdown.ts";

const t = (text) => ({ type: "text", text });
const p = (...children) => ({ type: "paragraph", children });
const strong = (...children) => ({ type: "strong", children });
const em = (...children) => ({ type: "em", children });
const code = (text) => ({ type: "code", text });
const link = (href, ...children) => ({ type: "link", href, children });
const inline = (src, ...nodes) => assert.deepEqual(parseInline(src), nodes, src);
const blocks = (src, ...nodes) => assert.deepEqual(parseMarkdown(src), nodes, src);

// Inline
inline("a **b** _c_ `d`", t("a "), strong(t("b")), t(" "), em(t("c")), t(" "), code("d"));
inline("***both***", strong(em(t("both"))));
inline("*a **b***", em(t("a "), strong(t("b"))));
inline("**a *b***", strong(t("a "), em(t("b"))));
inline("**a `**` b**", strong(t("a "), code("**"), t(" b")));
inline("snake_case_name, 2 * 3 * 4, \\*not\\*", t("snake_case_name, 2 * 3 * 4, *not*"));
inline("``a ` b``", code("a ` b"));
inline("**open and `open", t("**open and `open"));
inline("a\nb", t("a"), { type: "break" }, t("b"));

// Links: http(s) and mailto only, never nested, and HTML stays text
inline("[a **b**](https://x.com/a_(b) \"t\")", link("https://x.com/a_(b)", t("a "), strong(t("b"))));
inline("[m](mailto:a@b.co)", link("mailto:a@b.co", t("m")));
for (const href of ["javascript:alert`1`", "JaVaScRiPt:x", "data:text/html,x", "//evil.com", "/path", "vbscript:x", "\u0001javascript:x"]) inline(`[x](${href})`, t("x"));
inline("see https://x.com/a.", t("see "), link("https://x.com/a", t("https://x.com/a")), t("."));
inline("(https://x.com)", t("("), link("https://x.com", t("https://x.com")), t(")"));
inline("<https://x.com>", link("https://x.com", t("https://x.com")));
inline("[https://a.com](https://b.com)", link("https://b.com", t("https://a.com")));
inline("![alt](https://x.com/a.png)", link("https://x.com/a.png", t("alt")));
inline("<img src=x onerror=alert(1)>", t("<img src=x onerror=alert(1)>"));

// Blocks
blocks("# A #\n###### B\n#tag", { type: "heading", level: 1, children: [t("A")] }, { type: "heading", level: 4, children: [t("B")] }, p(t("#tag")));
blocks("a\n\n---\n***\nb", p(t("a")), { type: "rule" }, { type: "rule" }, p(t("b")));
blocks("> a\nb\n>\n> - c\n\nd", { type: "quote", children: [p(t("a"), { type: "break" }, t("b")), { type: "list", ordered: false, start: 1, items: [{ children: [p(t("c"))] }] }] }, p(t("d")));

const ul = (...items) => ({ type: "list", ordered: false, start: 1, items });
const ol = (start, ...items) => ({ type: "list", ordered: true, start, items });
const li = (...children) => ({ children });
blocks("- a\n  - b\n    - c\n- d", ul(li(p(t("a")), ul(li(p(t("b")), ul(li(p(t("c"))))))), li(p(t("d")))));
blocks("3. a\n  - b\n    - c\n\n4. d", ol(3, li(p(t("a")), ul(li(p(t("b")), ul(li(p(t("c"))))))), li(p(t("d")))));
blocks("- a\n\t- b", ul(li(p(t("a")), ul(li(p(t("b")))))));
blocks("- [x] a\n- [ ] b\n- [x](https://x.com)", ul({ checked: true, children: [p(t("a"))] }, { checked: false, children: [p(t("b"))] }, li(p(link("https://x.com", t("x"))))));
blocks("1. a\n   ```sh\n   x\n\n     y\n   ```\n2. b", ol(1, li(p(t("a")), { type: "code", language: "sh", text: "x\n\n  y" }), li(p(t("b")))));
blocks("- a\n1. b", ul(li(p(t("a")))), ol(1, li(p(t("b")))));
blocks("born in\n1986. ok", p(t("born in"), { type: "break" }, t("1986. ok")));

// Tables
blocks("x\n| a | b |\n|:-:|--:|\n| `1\\|2` | <b> | extra |\n| 3 |\n\ny", p(t("x")), { type: "table", align: ["center", "end"], head: [[t("a")], [t("b")]], rows: [[[code("1|2")], [t("<b>")]], [[t("3")], []]] }, p(t("y")));
blocks("a | b\nc", p(t("a | b"), { type: "break" }, t("c")));

// Code fences, closed and streaming
const fence = (language, text) => ({ type: "code", language, text });
blocks("```TSX title\n<b>**x**</b>\n```\nend", fence("tsx", "<b>**x**</b>"), p(t("end")));
blocks("````\n```\n````", fence("", "```"));
blocks("```js\nconst a = 1;\n", fence("js", "const a = 1;\n"));
blocks("```js\na\n``", fence("js", "a"));
blocks("```", fence("", ""));

// Every prefix of a reply parses, as it does while streaming
const reply = "# T\n\nHi **b** [l](https://x.com)\n\n1. a\n   - [x] b\n\n> q\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```ts\nx\n```\n";
for (let i = 0; i <= reply.length; i++) parseMarkdown(reply.slice(0, i));
assert.equal(plainText(parseInline("a **b** `c`\n[d](https://x.com)")), "a b c d");

// Hostile input neither overflows the stack nor hangs
const started = performance.now();
for (const s of [">", "- ", "* a ", "**a ", "*a _b ", "[", "![", "`a``", "[a](", "|", "\\", "# ", " ", "<https://", "a|b\n-|-\n"]) parseMarkdown(s.repeat(5000));
assert.ok(performance.now() - started < 3000, `too slow: ${performance.now() - started}ms`);

console.log("markdown ok");
