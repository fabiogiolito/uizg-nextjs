/*
  Which files of src/styles/components each component needs.
    node src/styles/css-files.mjs Button Table   prints the imports for an app that uses these
    node src/styles/css-files.mjs --write        regenerates CSS-FILES.md
    node src/styles/css-files.mjs                checks the files, their order and CSS-FILES.md
*/
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const stylesDir = new URL("./components/", import.meta.url);
const sourceDir = new URL("../components/", import.meta.url);
const tablePath = new URL("../../CSS-FILES.md", import.meta.url);
const read = (url) => readFileSync(url, "utf8");

/* Classes without a file of their own that more than one file mentions. */
const OWNERS = { field: "input", otp: "one-time-code-input", row: "layout", text: "base", "text-pair-row": "text-pair", "token-input": "token" };
/* Files no component needs: classes and modes an app opts into itself, and the docs' showcase. */
const STANDALONE = ["layout", "showcase-page", "touch-mode"];

const errors = [];
const kebab = (name) => name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const block = (cls) => cls.split(/__|--/)[0];
const classesIn = (selector) => Array.from(selector.matchAll(/\.(-?[a-z_][\w-]*)/gi), (m) => m[1]);
const insideParens = /\((?:[^()]|\([^()]*\))*\)/g;

/* ---- The stylesheets ---- */

/** File names in cascade order, from the imports of components.css. */
const order = Array.from(read(new URL("./components.css", import.meta.url)).matchAll(/@import "\.\/components\/([\w-]+)\.css";/g), (m) => m[1]);
const onDisk = readdirSync(stylesDir).filter((f) => f.endsWith(".css")).map((f) => f.slice(0, -4));
for (const f of onDisk) {
  const times = order.filter((o) => o === f).length;
  if (times !== 1) errors.push(`${f}.css is imported ${times} times by components.css, expected once`);
}
for (const f of new Set(order)) if (!onDisk.includes(f)) errors.push(`components.css imports ${f}.css, which doesn't exist`);

/** Splits a selector list on its top-level commas. */
const splitList = (list) => list.replace(insideParens, (m) => m.replaceAll(",", "\0")).split(",").map((s) => s.replaceAll("\0", ",").trim());

const sheets = new Map();
for (const f of onDisk.sort((a, b) => order.indexOf(a) - order.indexOf(b))) {
  const css = read(new URL(`${f}.css`, stylesDir)).replace(/\/\*[\s\S]*?\*\//g, "");
  sheets.set(f, {
    selectors: Array.from(css.matchAll(/([^{};]+)\{/g), (m) => m[1].trim()).filter((s) => !s.startsWith("@")).flatMap(splitList),
    keyframes: Array.from(css.matchAll(/@keyframes\s+([\w-]+)/g), (m) => m[1]),
    // Names, not functions, custom properties or numbers. Keywords ("infinite") are sorted out against CSS_WORDS below.
    animations: Array.from(css.matchAll(/[\s;{]animation(?:-name)?\s*:([^;}]+)/g), (m) => m[1].replace(insideParens, "()"))
      .flatMap((v) => v.match(/(?<![\w-])[a-z][\w-]*(?![\w(-])/gi) ?? []),
  });
}
const CSS_WORDS = new Set("none infinite linear ease ease-in ease-out ease-in-out step-start step-end normal reverse alternate alternate-reverse forwards backwards both running paused initial inherit unset revert important auto".split(" "));

const mentions = new Map();
for (const [f, { selectors }] of sheets) for (const c of selectors.flatMap(classesIn)) mentions.set(block(c), (mentions.get(block(c)) ?? new Set()).add(f));

/** The file a class belongs to: the one with its name, else the only one that mentions it. */
const owners = new Map();
for (const [name, files] of mentions) {
  const owner = OWNERS[name] ?? (sheets.has(name) ? name : files.size === 1 ? [...files][0] : undefined);
  if (owner && sheets.has(owner)) owners.set(name, owner);
  else errors.push(`.${name} has no clear owner (${[...files].join(", ")}): name a file after it or add it to OWNERS in css-files.mjs`);
}

const keyframes = new Map();
for (const [f, sheet] of sheets) for (const k of sheet.keyframes) keyframes.set(k, f);
for (const [f, { animations }] of sheets) {
  for (const a of animations) if (!CSS_WORDS.has(a) && !keyframes.has(a)) errors.push(`${f}.css uses @keyframes ${a}, which no file defines`);
}

/* Rules kept in a file whose own classes they don't mention, such as .avatar__badge in avatar-input.css.
   Whoever uses those classes and attributes needs that file too. What is inside :is(), :has() and :not() doesn't count. */
const strayRules = [];
for (const [f, { selectors }] of sheets) {
  if (STANDALONE.includes(f)) continue;
  for (const s of selectors) {
    const all = classesIn(s);
    if (!all.length || all.some((c) => owners.get(block(c)) === f)) continue;
    const plain = s.replace(insideParens, "");
    strayRules.push({ file: f, classes: classesIn(plain), attributes: Array.from(plain.matchAll(/\[([\w-]+)/g), (m) => m[1]) });
  }
}

/* ---- The components ---- */

/** Reads code from the bracket at `start` to the one that closes it, and collects the text of its string literals. */
function literals(code, start) {
  const out = [];
  let i = start;
  const quoted = () => {
    const from = i, quote = code[i++];
    let text = "";
    while (i < code.length && code[i] !== quote) {
      if (code[i] === "\\") { i += 2; continue; }
      if (quote === "`" && code.startsWith("${", i)) { i++; nested(); text += "\0"; continue; }
      text += code[i++];
    }
    i++;
    // `size === "text"` compares a prop, it is not a class.
    if (!/[=!]==\s*$/.test(code.slice(0, from).slice(-8)) && !/^\s*[=!]==/.test(code.slice(i, i + 8))) out.push(text);
  };
  const nested = () => {
    i++;
    while (i < code.length && !")}]".includes(code[i])) {
      if (code.startsWith("//", i)) i = code.indexOf("\n", i);
      else if (code.startsWith("/*", i)) i = code.indexOf("*/", i) + 2;
      else if ("({[".includes(code[i])) nested();
      else if ("\"'`".includes(code[i])) quoted();
      else i++;
    }
    i++;
  };
  if ("({".includes(code[i])) nested();
  else if ("\"'`".includes(code[i])) quoted();
  return out;
}

const modules = new Map();
function readModule(name) {
  if (modules.has(name)) return modules.get(name);
  const url = [`${name}.tsx`, `${name}.ts`].map((f) => new URL(f, sourceDir)).find((u) => existsSync(u));
  if (!url) throw new Error(`css-files.mjs can't find src/components/${name}`);
  const code = read(url);
  const texts = Array.from(code.matchAll(/[cC]lassName\s*[=:]\s*(?=["'`{])|\bcx(?=\()/g), (m) => literals(code, m.index + m[0].length)).flat();
  // Markup built as a string, like Select's options.
  for (const m of code.matchAll(/\bclass="([^"]*)"/g)) texts.push(m[1]);
  const imports = Array.from(code.matchAll(/^(?:import|export)\s+(?!type\b)([^"';]*?)\s*from\s+"\.\/([\w./-]+)"/gm))
    .filter(([, names]) => !/^\{(\s*type\s+[^,}]+,?)+\s*\}$/.test(names)).map((m) => m[2]);
  const mod = { code, classes: texts.flatMap((t) => t.split(/\s+/)).filter(Boolean), imports };
  modules.set(name, mod);
  return mod;
}

/** Every module a component loads, itself included. */
// ponytail: whole modules, so Toast gets calendar.css for importing useHydrated from Calendar. Too much, never too little; follow single exports if it matters.
function closure(name, seen = new Set()) {
  if (seen.has(name)) return seen;
  seen.add(name);
  for (const i of readModule(name).imports) closure(i, seen);
  return seen;
}

/** The files these modules need together, in cascade order. */
function filesFor(...moduleNames) {
  const names = [...new Set(moduleNames.flatMap((m) => [...closure(m)]))];
  const used = names.flatMap((n) => readModule(n).classes);
  const inUse = (r) => r.classes.length && r.classes.every((c) => used.includes(c)) && r.attributes.every((a) => names.some((n) => readModule(n).code.includes(a)));

  const files = new Set(["base"]);
  for (const n of names) if (sheets.has(kebab(n))) files.add(kebab(n));
  // `avatar--${size}` still names its block; "\0" stands for the value.
  for (const c of used) if (owners.has(block(c.split("\0")[0]))) files.add(owners.get(block(c.split("\0")[0])));
  for (const r of strayRules) if (inUse(r)) files.add(r.file);
  for (const f of files) for (const a of sheets.get(f)?.animations ?? []) if (keyframes.has(a)) files.add(keyframes.get(a));
  return order.filter((f) => files.has(f));
}

/** Exported components, by name, with the module each one lives in. */
const components = new Map();
for (const [, names, from] of read(new URL("index.ts", sourceDir)).matchAll(/^export \{([^}]*)\} from "\.\/([\w/-]+)";/gm)) {
  for (const n of names.split(",").map((s) => s.trim().split(/\s+as\s+/).pop())) if (/^[A-Z]\w*$/.test(n)) components.set(n, from);
}

/* ---- CSS-FILES.md ---- */

function table() {
  const byFile = new Map([...components.keys()].map((n) => [kebab(n), n]));
  const rows = [...components].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, from]) => {
    const needs = filesFor(from);
    const touched = new Set(needs.flatMap((f) => sheets.get(f).selectors.flatMap(classesIn)).map((c) => owners.get(block(c))));
    const also = order.filter((f) => touched.has(f) && !needs.includes(f)).map((f) => byFile.get(f) ?? f);
    return `| ${name} | ${needs.map((f) => `\`${f}\``).join(" ")} | ${also.join(", ")} |`;
  });
  return `# CSS files per component

Generated by \`node src/styles/css-files.mjs --write\`; don't edit it by hand. How to use it: "Only the CSS you need" in [USAGE.md](USAGE.md#only-the-css-you-need).

- **Needs**: the files to import, in this order. \`button\` is \`uizg/styles/button.css\`.
- **Also styles**: components these files adjust when they appear together, such as an Avatar in a Button. They are not required: without that component the rules do nothing.

| Component | Needs | Also styles |
|---|---|---|
${rows.join("\n")}
`;
}

/* ---- Commands ---- */

const args = process.argv.slice(2);
if (args.length && args[0] !== "--write") {
  const unknown = args.filter((a) => !components.has(a));
  if (unknown.length) {
    console.error(`Not a uizg component: ${unknown.join(", ")}. CSS-FILES.md lists them all.`);
    process.exit(1);
  }
  console.log(filesFor(...args.map((a) => components.get(a))).map((f) => `@import "uizg/styles/${f}.css";`).join("\n"));
} else {
  const needed = new Set([...components.values()].flatMap((m) => filesFor(m)));
  for (const f of onDisk) if (!needed.has(f) && !STANDALONE.includes(f)) errors.push(`No component needs ${f}.css`);
  if (!errors.length && args[0] === "--write") writeFileSync(tablePath, table());
  else if (!errors.length && (!existsSync(tablePath) || read(tablePath) !== table())) errors.push("CSS-FILES.md is out of date: run node src/styles/css-files.mjs --write and review the diff");
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`css files ok (${order.length} files, ${components.size} components)`);
}
