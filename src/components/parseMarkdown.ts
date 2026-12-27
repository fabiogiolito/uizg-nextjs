/** Markdown to a small tree of plain objects. No HTML output: tags in the source stay text, and React escapes them. */

export type Inline =
  | { type: "text"; text: string }
  | { type: "code"; text: string }
  | { type: "break" }
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Align = "start" | "center" | "end";
export type ListEntry = { /** Set on task-list items. */ checked?: boolean; children: Block[] };

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "heading"; level: 1 | 2 | 3 | 4; children: Inline[] }
  | { type: "code"; language: string; text: string }
  | { type: "quote"; children: Block[] }
  | { type: "list"; ordered: boolean; start: number; items: ListEntry[] }
  | { type: "table"; align: Align[]; head: Inline[][]; rows: Inline[][][] }
  | { type: "rule" };

/** Nesting stops here and the rest stays text, so hostile input (">>>>…") can't overflow the stack. */
const MAX_DEPTH = 12;

/* ---- Inline ---- */

const LINK = /!?\[((?:\\.|[^[\]\\]|\[[^[\]]*\])*)\]\([ \t]*<?([^\s()<>]*(?:\([^\s()<>]*\)[^\s()<>]*)*)>?(?:\s+(?:"[^"]*"|'[^']*'))?[ \t]*\)/y;
const URL_TEXT = /<?(https?:\/\/[^\s<>]+)>?/iy;
const at = (re: RegExp, src: string, i: number) => { re.lastIndex = i; return re.exec(src); };
const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}_]/u.test(c);
const isSpace = (c: string | undefined) => !c || /\s/.test(c);
const runLength = (src: string, i: number) => { let n = 1; while (src[i + n] === src[i]) n++; return n; };

/** Index after the code span that opens at i, or -1 when it isn't closed. */
function codeEnd(src: string, i: number, n: number) {
  for (let j = src.indexOf("`", i + n); j >= 0; j = src.indexOf("`", j)) {
    const len = runLength(src, j);
    j += len;
    if (len === n) return j;
  }
  return -1;
}

/** Start of the delimiter (* ** _ __) that closes the one whose content starts at i, or -1. */
function closer(src: string, i: number, delimiter: string) {
  const c = delimiter[0];
  const n = delimiter.length;
  for (let j = i; j < src.length; ) {
    if (src[j] === "\\") { j += 2; continue; }
    if (src[j] === "`") {
      const len = runLength(src, j);
      const end = codeEnd(src, j, len);
      j = end < 0 ? j + len : end;
      continue;
    }
    if (src[j] !== c) { j++; continue; }
    const len = runLength(src, j);
    // An even run can't close a single delimiter: it is a nested ** pair.
    const fits = n === 1 ? len % 2 === 1 : len >= 2;
    if (fits && j > i && !isSpace(src[j - 1]) && !(c === "_" && isWord(src[j + len]))) return j + len - n;
    j += len;
  }
  return -1;
}

export function parseInline(src: string, depth = 0, inLink = false): Inline[] {
  const out: Inline[] = [];
  const text = (s: string) => {
    const last = out[out.length - 1];
    if (last?.type === "text") last.text += s;
    else if (s) out.push({ type: "text", text: s });
  };
  const link = (href: string, children: Inline[]) => {
    // Only web and mail addresses; anything else (javascript:, data:, relative) keeps its text and loses the link.
    if (!inLink && /^(https?:\/\/|mailto:)./i.test(href)) out.push({ type: "link", href, children });
    else for (const c of children) { if (c.type === "text") text(c.text); else out.push(c); }
  };
  // Delimiters with no closer ahead: no need to search again for later ones.
  const unclosed = new Set<string>();

  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === "\\" && /[!-/:-@[-`{-~]/.test(src[i + 1] ?? "")) { text(src[i + 1]); i += 2; continue; }
    if (c === "\n") { out.push({ type: "break" }); i++; continue; }
    if (c === "`") {
      const n = runLength(src, i);
      const end = codeEnd(src, i, n);
      if (end < 0) { text(src.slice(i, i + n)); i += n; continue; }
      const code = src.slice(i + n, end - n).replace(/\n/g, " ");
      // One padding space each side lets a span start or end with a backtick.
      out.push({ type: "code", text: /^ .*[^ ].* $/.test(code) ? code.slice(1, -1) : code });
      i = end;
      continue;
    }
    if ((c === "[" || (c === "!" && src[i + 1] === "[")) && depth < MAX_DEPTH) {
      const m = at(LINK, src, i);
      if (m) { link(m[2], parseInline(m[1], depth + 1, true)); i += m[0].length; continue; }
    }
    if ((c === "<" || c === "h" || c === "H") && !isWord(src[i - 1])) {
      const m = at(URL_TEXT, src, i);
      if (m) {
        // Punctuation after a bare address belongs to the sentence; a ) only when the address has no (.
        const url = c === "<" ? m[1] : m[1].replace(m[1].includes("(") ? /[.,:;!?'"*_]+$/ : /[.,:;!?'"*_)\]]+$/, "");
        link(url, [{ type: "text", text: url }]);
        i += c === "<" ? m[0].length : url.length;
        continue;
      }
    }
    if (c === "*" || c === "_") {
      const n = runLength(src, i);
      const delimiter = c.repeat(n >= 2 ? 2 : 1);
      const start = i + delimiter.length;
      const opens = n <= 3 && !isSpace(src[i + n]) && !(c === "_" && isWord(src[i - 1]));
      const end = opens && depth < MAX_DEPTH && !unclosed.has(delimiter) ? closer(src, start, delimiter) : -1;
      if (end > start) {
        out.push({ type: delimiter.length === 2 ? "strong" : "em", children: parseInline(src.slice(start, end), depth + 1, inLink) });
        i = end + delimiter.length;
        continue;
      }
      if (opens) unclosed.add(delimiter);
      text(src.slice(i, i + n));
      i += n;
      continue;
    }
    text(c);
    i++;
  }
  return out;
}

/** The text of inline content without its formatting. */
export const plainText = (nodes: Inline[]): string =>
  nodes.map((n) => (n.type === "break" ? " " : "text" in n ? n.text : plainText(n.children))).join("");

/* ---- Blocks ---- */

const FENCE = /^[ \t]*(`{3,}|~{3,})[ \t]*([^`]*)$/;
const HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*))?$/;
const RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE = /^ {0,3}> ?/;
const ITEM = /^([ \t]*)([-*+]|\d{1,9}[.)])(?:[ \t]+(.*))?$/;

const blank = (line: string) => !line.trim();
const indentOf = (line: string) => {
  let n = 0;
  for (const c of line) { if (c === " ") n++; else if (c === "\t") n += 4; else break; }
  return n;
};
/** Removes up to n columns of indentation; a tab counts as 4. */
const dedent = (line: string, n: number) => {
  let i = 0;
  while (n > 0 && (line[i] === " " || line[i] === "\t")) { n -= line[i] === "\t" ? 4 : 1; i++; }
  return " ".repeat(Math.max(0, -n)) + line.slice(i);
};

const splitRow = (line: string) =>
  line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));

/** Column alignments when a table starts at line i (a header row, then a |---|:-:| row), else undefined. */
function tableAt(lines: string[], i: number): Align[] | undefined {
  if (!lines[i].includes("|") || !lines[i + 1]?.includes("-")) return;
  const cells = splitRow(lines[i + 1]);
  if (cells.length !== splitRow(lines[i]).length || !cells.every((c) => /^:?-+:?$/.test(c))) return;
  return cells.map((c) => (c.endsWith(":") ? (c.startsWith(":") ? "center" : "end") : "start"));
}

/** Whether line i ends the paragraph above it. As in CommonMark, only a list starting at 1 does ("in\n1986. …" is text). */
function interrupts(lines: string[], i: number) {
  const line = lines[i];
  const item = ITEM.exec(line);
  return blank(line) || FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || !!tableAt(lines, i) || (!!item?.[3] && (!/^\d/.test(item[2]) || parseInt(item[2]) === 1));
}

function parseBlocks(lines: string[], depth: number): Block[] {
  const out: Block[] = [];
  const nest = depth < MAX_DEPTH;
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    if (blank(line)) { i++; continue; }

    const fence = FENCE.exec(line);
    if (fence) {
      const indent = indentOf(line);
      const mark = fence[1];
      const body: string[] = [];
      let closed = false;
      for (i++; i < lines.length && !closed; i++) {
        const t = lines[i].trim();
        closed = t.length >= mark.length && t === mark[0].repeat(t.length);
        if (!closed) body.push(dedent(lines[i], indent));
      }
      // Still streaming: a half-typed closing fence isn't code.
      const last = body[body.length - 1]?.trim();
      if (!closed && last && last === mark[0].repeat(last.length)) body.pop();
      out.push({ type: "code", language: fence[2].trim().split(/\s/)[0].toLowerCase(), text: body.join("\n") });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const content = (heading[2] ?? "").trim().replace(/(^|[ \t])#+$/, "").trim();
      if (content) out.push({ type: "heading", level: Math.min(heading[1].length, 4) as 1 | 2 | 3 | 4, children: parseInline(content) });
      i++;
      continue;
    }

    if (RULE.test(line)) { out.push({ type: "rule" }); i++; continue; }

    if (nest && QUOTE.test(line)) {
      const body: string[] = [];
      // Lines without a > continue the quoted paragraph until something else starts.
      for (; i < lines.length && (QUOTE.test(lines[i]) || (!blank(body[body.length - 1]) && !interrupts(lines, i))); i++) body.push(lines[i].replace(QUOTE, ""));
      out.push({ type: "quote", children: parseBlocks(body, depth + 1) });
      continue;
    }

    const first = nest && ITEM.exec(line);
    if (first) {
      const ordered = /^\d/.test(first[2]);
      const base = indentOf(line);
      const items: ListEntry[] = [];
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]);
        if (!m || /^\d/.test(m[2]) !== ordered || indentOf(lines[i]) >= base + 2 || RULE.test(lines[i])) break;
        const task = /^\[([ xX])\](?:[ \t]+(.*))?$/.exec(m[3] ?? "");
        const body = [task ? task[2] ?? "" : m[3] ?? ""];
        // Nested content is indented to the item's text, or less in sloppy sources: the first nested line decides.
        let inner = 0;
        for (i++; i < lines.length; i++) {
          if (blank(lines[i])) { body.push(""); continue; }
          const indent = indentOf(lines[i]);
          if (indent >= base + 2) {
            inner ||= Math.min(indent, base + m[2].length + 1);
            body.push(dedent(lines[i], inner));
          } else if (!blank(lines[i - 1]) && !ITEM.test(lines[i]) && !interrupts(lines, i)) body.push(lines[i].trim());
          else break;
        }
        items.push({ ...(task && { checked: task[1] !== " " }), children: parseBlocks(body, depth + 1) });
      }
      out.push({ type: "list", ordered, start: ordered ? parseInt(first[2]) : 1, items });
      continue;
    }

    const align = tableAt(lines, i);
    if (align) {
      const head = splitRow(line).map((c) => parseInline(c));
      const rows: Inline[][][] = [];
      for (i += 2; i < lines.length && lines[i].includes("|") && !blank(lines[i]); i++) {
        const cells = splitRow(lines[i]);
        rows.push(align.map((_, c) => parseInline(cells[c] ?? "")));
      }
      out.push({ type: "table", align, head, rows });
      continue;
    }

    // A line break in the source is a line break on screen, as in chat and comments. Trailing \ or spaces are dropped.
    const body = [line];
    for (i++; i < lines.length && !interrupts(lines, i); i++) body.push(lines[i]);
    out.push({ type: "paragraph", children: parseInline(body.map((l, n) => (n < body.length - 1 ? l.trim().replace(/\\$/, "") : l.trim())).join("\n")) });
  }
  return out;
}

/** Parses markdown, complete or still streaming in. */
export const parseMarkdown = (src: string): Block[] => parseBlocks(src.replace(/\r\n?/g, "\n").split("\n"), 0);
