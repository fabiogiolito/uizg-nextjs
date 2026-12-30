/*
  Self-check for the package index: node src/components/index.check.mjs
  Fails when an exported component's file has `export type <Name>Props` that index.ts doesn't export.
*/
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

// Every export with its file: { from, name, type }.
const exported = [...read("index.ts").matchAll(/^export (type )?\{([^}]*)\} from "\.\/([^"]+)";/gm)].flatMap(([, allTypes, names, from]) =>
  names.split(",").map((n) => n.trim()).filter(Boolean).map((n) => ({ from, type: !!allTypes || n.startsWith("type "), name: n.replace(/^type /, "").split(" as ")[0] })));
const types = new Set(exported.filter((e) => e.type).map((e) => `${e.from}:${e.name}`));
const components = exported.filter((e) => !e.type && /^[A-Z]/.test(e.name));
assert.ok(components.length > 100, "index.ts lists the components");

const source = {};
const missing = components.filter(({ from, name }) => {
  source[from] ??= read(`${from}.tsx`);
  return new RegExp(`^export (type|interface) ${name}Props\\b`, "m").test(source[from]) && !types.has(`${from}:${name}Props`);
});
assert.equal(missing.length, 0, `Missing from index.ts:\n${missing.map(({ from, name }) => `type ${name}Props from "./${from}"`).join("\n")}`);

console.log(`index ok: ${components.length} components`);
