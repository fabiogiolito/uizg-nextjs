import fs from "node:fs";
import path from "node:path";
import type { DocEntry } from "./types";

export type CssBlock = { title: string; vars: string[]; css: string };
export type TokenInfo = { name: string; value: string; group: string; refs: string[]; comment?: string };
/** A component (or a stylesheet section without a docs page, then no href) that uses a token. */
export type TokenUser = { name: string; href?: string };
export type TokenUsage = { components: TokenUser[]; tokens: string[] };

const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const varsIn = (css: string) => Array.from(new Set(Array.from(stripComments(css).matchAll(/var\(\s*(--[\w-]+)/g), (m) => m[1])));

/** The full stylesheet: components.css with its imports, one file per component, joined in order. */
const readComponentsCss = () =>
  Array.from(read("src/styles/components.css").matchAll(/@import "\.\/(.+?)";/g), (m) => read(`src/styles/${m[1]}`)).join("");

/** Splits the stylesheet on its "---- Name ----" markers and lists the tokens each block uses. */
export function getCssBlocks(css = readComponentsCss()): CssBlock[] {
  const parts = css.split(/\/\* ---- /);
  const blocks: CssBlock[] = [];
  for (const part of parts.slice(1)) {
    const end = part.indexOf(" ----");
    const title = part.slice(0, end).trim();
    const vars = varsIn("/*" + part).sort();
    blocks.push({ title, vars, css: prettyCss("/* ---- " + part.trimEnd()) });
  }
  return blocks;
}

/** Expands one-line rules into one declaration per line. */
export function prettyCss(css: string): string {
  return css.replace(/\{([^{}]*)\}/g, (_, body: string) => {
    const decls = body.split(";").map((d) => d.trim()).filter(Boolean);
    if (!decls.length) return "{}";
    return "{\n" + decls.map((d) => "  " + d + ";").join("\n") + "\n}";
  }).replace(/\}\n(?=\S)/g, "}\n");
}

/** Every token in tokens.css: the light-mode :root ones under their group headings, then any defined only elsewhere as "Other". */
export function getTokens(css = read("public/tokens.css")): TokenInfo[] {
  const root = css.match(/:root \{([\s\S]*?)\n\}/)?.[1] ?? "";
  const out: TokenInfo[] = [];
  const add = (name: string, raw: string, group: string, comment?: string) => {
    const value = raw.trim().replace(/\s+/g, " ");
    out.push({ name, value, group, refs: varsIn(value), comment });
  };
  let group = "General";
  let pending: string[] = [];
  let declEnd = -1;
  for (const m of root.matchAll(/\/\*([\s\S]*?)\*\/|(--[\w-]+)\s*:([^;]+);/g)) {
    if (m[2]) {
      add(m[2], m[3], group, pending.join(" ") || undefined);
      pending = [];
      declEnd = m.index + m[0].length;
      continue;
    }
    const text = m[1].trim().replace(/\s+/g, " ");
    const heading = text.match(/^---- (.+?) ----/);
    if (heading) { group = heading[1]; pending = []; }
    // A comment after a declaration on the same line describes that token, not the next one.
    else if (declEnd >= 0 && !root.slice(declEnd, m.index).includes("\n")) out[out.length - 1].comment = text;
    else pending.push(text);
  }
  const seen = new Set(out.map((t) => t.name));
  for (const [, name, value] of stripComments(css).matchAll(/(--[\w-]+)\s*:([^;}]+)/g)) {
    if (!seen.has(name)) { seen.add(name); add(name, value, "Other"); }
  }
  return out;
}

/** Component sources by file name, for tokens set from JS rather than in components.css. */
const readSources = () =>
  fs.readdirSync(path.join(process.cwd(), "src/components")).filter((f) => f.endsWith(".tsx")).map((f) => ({ name: f.replace(".tsx", ""), code: read(`src/components/${f}`) }));

/**
 * Where each token is used: components whose block in components.css (or whose own source) reads it, and
 * other tokens whose value does, in any mode. Blocks are matched to docs pages by name, else by the
 * pages that list the block in `cssBlocks` (the shared "Chart" block counts for every chart).
 */
export function getTokenUsage(
  entries: Pick<DocEntry, "slug" | "name" | "cssBlocks">[],
  { tokensCss = read("public/tokens.css"), css = readComponentsCss(), sources = readSources() } = {},
): Record<string, TokenUsage> {
  const norm = (s: string) => s.replace(/\(.*/, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
  const pages = entries.map((e) => ({ keys: e.cssBlocks.map(norm), key: norm(e.name), user: { name: e.name, href: `/components/${e.slug}` } as TokenUser }));
  const pagesFor = (title: string) => {
    const named = pages.filter((p) => p.key === norm(title));
    return (named.length ? named : pages.filter((p) => p.keys.includes(norm(title)))).map((p) => p.user);
  };

  const names = getTokens(tokensCss).map((t) => t.name);
  const users = new Map(names.map((n) => [n, { components: new Map<string, TokenUser>(), tokens: new Set<string>() }]));
  const record = (vars: string[], by: TokenUser[]) => {
    for (const v of vars) for (const u of by) users.get(v)?.components.set(u.name, u);
  };

  record(varsIn(css.split("/* ---- ")[0]), [{ name: "Base styles" }]);
  for (const b of getCssBlocks(css)) {
    const by = pagesFor(b.title);
    record(b.vars, by.length ? by : [{ name: b.title.replace(/\s*\(.*/, "") }]);
  }
  // Files without a page (docs tools, helpers) are skipped. `--chart-${i + 1}` reads the whole numbered palette.
  // ponytail: other interpolated names (--color-${tone}) are not counted, list them by hand if one ever shows as unused.
  for (const { name, code } of sources) {
    const numbered = Array.from(code.matchAll(/var\((--[\w-]+-)\$\{/g), (m) => m[1]);
    record([...varsIn(code), ...names.filter((n) => numbered.some((p) => n.startsWith(p) && /^\d+$/.test(n.slice(p.length))))], pagesFor(name));
  }
  for (const [, name, value] of stripComments(tokensCss).matchAll(/(--[\w-]+)\s*:([^;}]+)/g)) {
    for (const v of varsIn(value)) users.get(v)?.tokens.add(name);
  }
  return Object.fromEntries(Array.from(users, ([n, u]) => [n, {
    components: Array.from(u.components.values()).sort((a, b) => a.name.localeCompare(b.name)),
    tokens: Array.from(u.tokens),
  }]));
}

/** Dark-mode overrides, for the tokens page. */
export function getDarkTokens(): Record<string, string> {
  const css = read("public/tokens.css");
  const i = css.indexOf(':root[data-theme="dark"]');
  const block = css.slice(i, css.indexOf("\n}", i));
  return Object.fromEntries(Array.from(block.matchAll(/(--[\w-]+):\s*(.+?);/g)).map((m) => [m[1], m[2]]));
}

/**
 * tokens.css re-scoped to the theme editor: every token (base and derived) redeclared on `.tp-theme`
 * with its default dark value. Derived tokens resolve where they are declared, so they all have to be
 * restated here, or they would inherit the page's edited values. The editor keeps the stock dark theme
 * however the page's tokens are edited.
 */
export function getPanelThemeCss(): string {
  const css = read("public/tokens.css").replace(/\/\*[\s\S]*?\*\//g, "");
  // The prefers-dark block duplicates the data-theme="dark" one, which always applies here.
  const noMedia = css.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n\}\n/, "");
  return noMedia.replace(/:root\[data-theme="dark"\]|:root/g, ".tp-theme");
}
