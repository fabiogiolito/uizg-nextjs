import type { ReactNode } from "react";
import { Blockquote } from "./Blockquote";
import { Checkbox } from "./Checkbox";
import { CodeBlock, type CodeBlockProps } from "./CodeBlock";
import { cx } from "./cx";
import { Divider } from "./Divider";
import { Labelled } from "./Locale";
import { MentionText } from "./MentionText";
import { parseMarkdown, plainText, type Block, type Inline, type ListEntry } from "./parseMarkdown";
import { Text, type TextProps } from "./Text";

export type MarkdownProps = {
  /** The markdown source. It may be cut off anywhere, as while a reply streams in. */
  children: string;
  /** sm for dense places such as comments. */
  size?: "sm" | "md";
  /** Mentions in the text that show as Tokens, exactly as written: "@Ada Lovelace", "/summarize". */
  mentions?: string[];
  className?: string;
};

type Size = NonNullable<MarkdownProps["size"]>;
type Context = { size: Size; mentions?: string[] };

const TEXT_SIZE: Record<Size, TextProps["size"]> = { sm: "sm", md: "body" };
const HEADING_SIZE: Record<Size, TextProps["size"][]> = { sm: ["lg", "body", "sm", "sm"], md: ["title", "lg", "body", "sm"] };

/** Fence names CodeBlock can highlight; any other language renders plain, which is what "bash" does. */
const LANGUAGE: Record<string, CodeBlockProps["language"]> = {
  tsx: "tsx", ts: "tsx", jsx: "tsx", js: "tsx", typescript: "tsx", javascript: "tsx", json: "tsx",
  html: "html", xml: "html", svg: "html", vue: "html", css: "css", scss: "css",
};

const inline = (nodes: Inline[], ctx: Context): ReactNode =>
  nodes.map((n, i) => {
    switch (n.type) {
      case "text": return <MentionText key={i} text={n.text} mentions={ctx.mentions} />;
      case "break": return <br key={i} />;
      case "code": return <code key={i} className="code">{n.text}</code>;
      case "strong": return <strong key={i}>{inline(n.children, ctx)}</strong>;
      case "em": return <em key={i}>{inline(n.children, ctx)}</em>;
      case "link": return <a key={i} className="link" href={n.href} target="_blank" rel="noreferrer">{inline(n.children, ctx)}</a>;
    }
  });

function item(entry: ListEntry, key: number, ctx: Context) {
  if (entry.checked === undefined) return <li key={key}>{blocks(entry.children, ctx)}</li>;
  const first = entry.children[0];
  return (
    <li key={key} className="markdown__task">
      <Labelled as={Checkbox} size={ctx.size} checked={entry.checked} disabled labelKey="task" aria-label={first?.type === "paragraph" ? plainText(first.children) : undefined} />
      <div className="markdown__task-content">{blocks(entry.children, ctx)}</div>
    </li>
  );
}

function block(b: Block, key: number, ctx: Context) {
  const { size } = ctx;
  switch (b.type) {
    case "paragraph": return <Text key={key} size={TEXT_SIZE[size]} relaxed>{inline(b.children, ctx)}</Text>;
    case "heading": return <Text key={key} as={`h${b.level}`} size={HEADING_SIZE[size][b.level - 1]} weight="bold" className="markdown__heading">{inline(b.children, ctx)}</Text>;
    case "code": return <CodeBlock key={key} code={b.text} language={Object.hasOwn(LANGUAGE, b.language) ? LANGUAGE[b.language] : "bash"} />;
    case "quote": return <Blockquote key={key} size="sm">{blocks(b.children, ctx)}</Blockquote>;
    case "rule": return <Divider key={key} />;
    case "list": {
      const items = b.items.map((entry, i) => item(entry, i, ctx));
      return b.ordered ? <ol key={key} start={b.start} className="markdown__list">{items}</ol> : <ul key={key} className="markdown__list">{items}</ul>;
    }
    case "table": {
      const align = (cell: string, c: number) => cx(cell, b.align[c] !== "start" && `${cell}--${b.align[c]}`);
      return (
        <div key={key} className="table-wrap">
          <table className={cx("table", size === "sm" && "table--compact")}>
            <thead><tr>{b.head.map((cell, c) => <th key={c} scope="col" className={align("table__head-cell", c)}>{inline(cell, ctx)}</th>)}</tr></thead>
            <tbody>
              {b.rows.map((row, r) => <tr key={r} className="table__row">{row.map((cell, c) => <td key={c} className={align("table__cell", c)}>{inline(cell, ctx)}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

const blocks = (list: Block[], ctx: Context): ReactNode => list.map((b, i) => block(b, i, ctx));

/** Renders a markdown string, such as an AI reply or a comment, with uizg elements. HTML in the source shows as text. */
export function Markdown({ children, size = "md", mentions, className }: MarkdownProps) {
  return <div className={cx("markdown", size === "sm" && "markdown--sm", className)}>{blocks(parseMarkdown(children), { size, mentions })}</div>;
}
