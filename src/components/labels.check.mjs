/*
  Self-check for the built-in texts: node src/components/labels.check.mjs
  Fails when a component has a text of its own instead of a label from useLabels(). It looks at text between tags,
  strings that reach a text attribute (aria-label, title, placeholder, alt, label…), and any other string that reads like prose.
*/
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";

const dir = new URL("./", import.meta.url);

/* Files with English on purpose: the English labels and emoji words themselves, and three components only the docs site uses. */
const SKIP = ["labels.ts", "emojiData.ts", "ColorsExplorer.tsx", "Playground.tsx", "TokenExplorer.tsx"];
/* Strings that are not language, or that a label replaces before they show. Keep it short: a new text belongs in labels.ts. */
const ALLOW = {
  "ColorPicker.tsx": ["H", "S", "L", "A"],
  "DatePicker.tsx": ["Today", "Last 7 days", "Last 30 days", "This month", "Last month", "This year"], // dateRangePresets, translated by presetLabel
  "DropZone.tsx": ["Files"], // a DataTransfer type
  "ImageViewer.tsx": ["px round"], // part of a clip-path
  "Questionnaire.tsx": ["Yes", "No"], // answer values
  "TimePicker.tsx": ["AM", "PM", "9:00 AM"], // only with a 12-hour clock
  "TokenEditor.tsx": ["Typography", "Color", "Effects", "Spacing", "Sizing", "Borders", "Motion", "Other"], // keys of tokenGroup
  "icons.ts": ["Ellipsis"], // a Lucide icon
  "formatRelative.ts": ["just now"], // only in English locales
};

const TEXT_ATTRIBUTES = /^(aria-(label|description|roledescription|valuetext|placeholder)|abbr|alt|caption|content|description|emptyText|hint|label|placeholder|submitLabel|title|\w+(Label|Text|Title|Placeholder))$/;
const CODE_ATTRIBUTES = /^(className|d|href|icon|leadingIcon|name|points|role|size|style|trailingIcon|transform|type|variant|viewBox|aria-(?!label|description|roledescription|valuetext|placeholder)\S+|data-\S+)$/;
const word = /\p{L}/u;
/** "Close", "or click to browse": a capitalized word, or words with spaces. Not "ArrowUp", "aria-label", "var(--x)" or CSS. */
const prose = (s) => /(^|[^\p{L}\p{N}-])\p{Lu}\p{Ll}+(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])\p{Ll}+ \p{Ll}+/u.test(s) && !/[<>=;]|^\.|--|\w\(|^\W*\[|\.\w+ |^\w+-\w+( \w+(-\w+)*)*$/.test(s);
const KEYS = /^(Alt|Arrow|Backspace|Delete|End|Enter|Escape|Home|Shift|Tab|Control|Meta)(\+|$)|^ ?(Alt|Shift)\+/;

/** Every hardcoded text in a source file, as [line, text]. */
export function hardcoded(file, source) {
  const found = [];
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const report = (node, text) => {
    const shown = text.trim();
    if (!ALLOW[file]?.includes(shown)) found.push([tree.getLineAndCharacterOfPosition(node.getStart()).line + 1, shown]);
  };
  // shown: whether a string here ends up on screen or in a screen reader.
  const visit = (node, shown) => {
    if (ts.isTypeNode(node) || ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) return;
    if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression)) return; // "use client"
    if (ts.isNewExpression(node) && node.expression.getText() === "Error") return; // for developers
    if (ts.isJsxText(node)) {
      if (word.test(node.text)) report(node, node.text);
    } else if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      if (word.test(node.text) && (shown || (prose(node.text) && !KEYS.test(node.text)))) report(node, node.text);
    } else if (ts.isJsxAttribute(node)) {
      const name = node.name.getText();
      if (CODE_ATTRIBUTES.test(name) || !node.initializer) return;
      visit(node.initializer, TEXT_ATTRIBUTES.test(name));
    } else if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      if (ts.isJsxElement(node)) visit(node.openingElement, false);
      node.children.forEach((child) => visit(child, true));
    } else if (ts.isConditionalExpression(node)) {
      visit(node.condition, false);
      visit(node.whenTrue, shown);
      visit(node.whenFalse, shown);
    } else if (ts.isBinaryExpression(node)) {
      const operator = node.operatorToken.kind;
      const passes = [ts.SyntaxKind.PlusToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(operator);
      visit(node.left, shown && passes);
      visit(node.right, shown && (passes || operator === ts.SyntaxKind.AmpersandAmpersandToken));
    } else {
      // Arguments, keys and nested functions are not what the attribute shows; only these pass a string through.
      const through = ts.isJsxExpression(node) || ts.isParenthesizedExpression(node) || ts.isTemplateExpression(node) || ts.isTemplateSpan(node) || ts.isArrayLiteralExpression(node);
      ts.forEachChild(node, (child) => visit(child, shown && through));
    }
  };
  ts.forEachChild(tree, (node) => visit(node, false));
  return found;
}

// The scanner itself: it finds each kind of text and leaves code alone.
const sample = `"use client";
const LEVELS = ["Weak", "Very strong"];
const a = <Button icon="x" className="a b" aria-label="close" title={open ? "Hide" : t.show} onClick={() => go("next page")}>Hi {n} {n > 1 && "items"}</Button>;
const b = <Input type="text" placeholder={x ?? "Search…"} aria-valuetext={\`\${n} stars\`} label={t.name} role="search">{t.ok} · {fmt(n, "short")}</Input>;
const c = key === "ArrowUp" || el.closest("button, a") || style.setProperty("--tilt", "1px solid");`;
assert.deepEqual(hardcoded("sample.tsx", sample).map(([, text]) => text), ["Weak", "Very strong", "close", "Hide", "next page", "Hi", "items", "Search…", "stars"]);

const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f) && !SKIP.includes(f));
const problems = files.flatMap((f) => hardcoded(f, readFileSync(new URL(f, dir), "utf8")).map(([line, text]) => `src/components/${f}:${line}  ${JSON.stringify(text)}`));
assert.equal(problems.length, 0, `Hardcoded text. Add a label to labels.ts and locales/, and read it with useLabels():\n${problems.join("\n")}`);

// The emoji words of a locale replace the English set, so they need the same emojis in the same order.
const emojis = (path) => [...readFileSync(new URL(path, dir), "utf8").matchAll(/^([^\s\w/{}`\]]\S*) .+$/gm)].map((m) => m[1]);
for (const f of readdirSync(new URL("locales/", dir)).filter((f) => f.startsWith("emoji."))) assert.deepEqual(emojis(`locales/${f}`), emojis("emojiData.ts"), `${f} has the emojis of emojiData.ts`);

console.log(`labels ok: ${files.length} files`);
