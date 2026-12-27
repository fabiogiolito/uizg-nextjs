// Self-check for the website theme reader: node src/docs/siteTheme.check.mjs
import assert from "node:assert/strict";
import { stylesFromHtml, themeFromCss } from "./siteTheme.ts";

const css = `
  :root { --brandColor: #5e6ad2; --font-sans: "Inter", sans-serif; --radius-md: 8px; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b0b0c; } body { background: var(--bg); } }
  body { background-color: #fafafa; font-size: 15px; }
  button, input { border-radius: 0; padding: 0; }   /* a reset: ignored */
  .btn { background: var(--brandColor); border-radius: 8px; padding: 8px 12px; height: 36px; }
  .btn:hover { border-radius: 2px; }                /* states: ignored */
  input { border: 1px solid #ddd; padding: 8px 12px; }
  code { font-family: "Berkeley Mono", monospace; }
`;
const { tokens } = themeFromCss(css);
assert.equal(tokens["--color-primary"], "#5e6ad2");
assert.equal(tokens["--color-bg-light-mode"], "#fafafa");
assert.equal(tokens["--color-bg-dark-mode"], "#0b0b0c");
assert.equal(tokens["--font-size-base"], "15px");
assert.equal(tokens["--font-secondary"], '"Berkeley Mono", monospace');
assert.equal(tokens["--radius"], "8px");
assert.equal(tokens["--space-unit"], "4px");
assert.equal(tokens["--border-width"], "1px");
assert.equal(tokens["--control-height"], "36px");

// A dark-only site with a muted button color (livingroom.com): sage wins over a framework's blue, light mode gets a tint.
const dark = themeFromCss(`:root { --background: #294038; --sage: #828765; } body { background-color: var(--background); }
  .w-button { background-color: #3898ec; } .button { background-color: var(--sage); }`).tokens;
assert.equal(dark["--color-primary"], "#828765");
assert.equal(dark["--color-bg-dark-mode"], "#294038");
assert.match(dark["--color-bg-light-mode"], /^#f/);

const { links, inline } = stylesFromHtml(`<link rel="stylesheet" href="/a.css"><link rel="alternate stylesheet" href="/b.css"><style>p{}</style>`, "https://x.com/page");
assert.deepEqual(links, ["https://x.com/a.css"]);
assert.equal(inline.length, 1);
console.log("siteTheme ok");
