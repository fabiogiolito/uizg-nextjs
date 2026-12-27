/**
 * Builds a uizg theme from a website's CSS, by rules rather than AI: the site's own custom properties
 * first, then the styles on body, buttons, inputs, links and code. Only the base tokens are set; the
 * rest of tokens.css derives from them.
 */

type Rule = { selector: string; decls: Record<string, string>; dark: boolean };

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Splits on `sep` outside parentheses and quotes, so url(data:...;...) and fonts with commas survive. */
function splitTop(s: string, sep: string) {
  const out: string[] = [];
  let depth = 0, quote = "", start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === quote && s[i - 1] !== "\\") quote = ""; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (c === sep && depth === 0) { out.push(s.slice(start, i)); start = i + 1; }
  }
  out.push(s.slice(start));
  return out;
}

const DARK_SELECTOR = /\.dark\b|\.dark-(theme|mode)\b|\.theme-dark\b|\[data-(theme|mode|color-mode|color-scheme)=["']?dark/;

/** Flat list of style rules, descending into @media, @supports, @layer and @container. */
export function parseRules(css: string, dark = false): Rule[] {
  const src = stripComments(css);
  const rules: Rule[] = [];
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf("{", i);
    if (open < 0) break;
    // The prelude runs from the end of the previous statement (a block or an @import;).
    const prelude = src.slice(i, open).split(";").pop()!.trim();
    let depth = 1, j = open + 1;
    while (j < src.length && depth) { if (src[j] === "{") depth++; else if (src[j] === "}") depth--; j++; }
    const body = src.slice(open + 1, j - 1);
    if (/^@(media|supports|layer|container|scope)\b/.test(prelude)) {
      rules.push(...parseRules(body, dark || /prefers-color-scheme:\s*dark/.test(prelude)));
    } else if (prelude && !prelude.startsWith("@")) {
      const decls: Record<string, string> = {};
      for (const d of splitTop(body, ";")) {
        const k = d.indexOf(":");
        if (k > 0) {
          // Custom property names are case-sensitive (var(--bgColor) ≠ var(--bgcolor)); standard ones aren't.
          const name = d.slice(0, k).trim();
          decls[name.startsWith("--") ? name : name.toLowerCase()] = d.slice(k + 1).replace(/!important/i, "").trim();
        }
      }
      rules.push({ selector: prelude, decls, dark: dark || DARK_SELECTOR.test(prelude) });
    }
    i = j;
  }
  return rules;
}

// ---- Colors: only to judge light vs dark and how saturated a color is; values pass through as written.

type HSL = { h: number; s: number; l: number; a: number };

function rgbToHsl(r: number, g: number, b: number, a = 1): HSL {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: s * 100, l: l * 100, a };
}

const NAMED: Record<string, string> = { white: "#fff", black: "#000" };
const num = (v: string, scale = 1) => (v.endsWith("%") ? (parseFloat(v) / 100) * scale : parseFloat(v));

export function parseColor(input: string): HSL | null {
  const v = (NAMED[input.trim().toLowerCase()] ?? input).trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join("");
    const n = (k: number) => parseInt(h.slice(k, k + 2), 16);
    return rgbToHsl(n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1);
  }
  const fn = v.match(/^(rgba?|hsla?|lab|lch|oklab|oklch)\(([^)]+)\)$/);
  if (!fn) return null;
  const parts = fn[2].replace(/[,/]/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length < 3) return null;
  const a = parts[3] !== undefined ? num(parts[3], 1) : 1;
  // Lab family: close enough for light/dark and saturated checks (lightness as-is, chroma as saturation).
  if (/^(ok)?l/.test(fn[1])) {
    const ok = fn[1].startsWith("ok"), L = num(parts[0], ok ? 1 : 100) * (ok ? 100 : 1);
    const c = fn[1].endsWith("ch") ? parseFloat(parts[1]) : Math.hypot(parseFloat(parts[1]), parseFloat(parts[2]));
    return { h: fn[1].endsWith("ch") ? parseFloat(parts[2]) : 0, s: Math.min(100, ok ? c * 250 : c), l: L, a };
  }
  if (fn[1].startsWith("rgb")) return rgbToHsl(num(parts[0], 255), num(parts[1], 255), num(parts[2], 255), a);
  return { h: parseFloat(parts[0]), s: parseFloat(parts[1]), l: parseFloat(parts[2]), a };
}

const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)|\b(?:white|black)\b/i;
const firstColor = (v: string) => v.match(COLOR)?.[0];
const isSaturated = (c: HSL) => c.a >= 0.9 && c.s > 25 && c.l > 15 && c.l < 85;
const isDark = (c: HSL) => c.l < 40;
// A button fill is a deliberate brand choice, so muted colors (sage, slate) count; only grays don't.
const isTinted = (c: HSL) => c.a >= 0.9 && c.s > 8 && c.l > 15 && c.l < 85;
export function hslToHex({ h, s, l }: HSL) {
  const k = (n: number) => (n + h / 30) % 12, a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))).toString(16).padStart(2, "0");
  return `#${f(0)}${f(8)}${f(4)}`;
}

// ---- Values

const px = (v: string | undefined, base = 16): number | null => {
  if (!v) return null;
  // Also calc(<length> * <number>), as Tailwind writes its scale: calc(.25rem*8).
  const calc = v.trim().match(/^calc\(\s*([^*\s]+)\s*\*\s*([\d.]+)\s*\)$/);
  if (calc) { const n = px(calc[1], base); return n === null ? null : n * parseFloat(calc[2]); }
  const m = v.trim().match(/^(-?[\d.]+(?:e[+-]?\d+)?)(px|rem|em)?$/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === "rem" || m[2] === "em" ? n * base : n;
};
const mode = <T,>(xs: T[]) => {
  const counts = new Map<T, number>();
  xs.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
};
const round = (n: number) => `${Math.round(n * 10) / 10}px`;

// ---- Selectors we read

const plain = (sel: string) => !/:(hover|focus|active|disabled|visited|focus-visible|focus-within|checked|not\()|::/.test(sel);
const matches = (rule: Rule, re: RegExp) => splitTop(rule.selector, ",").some((s) => plain(s) && re.test(s.trim()));
const ROOT = /^(:root|html)$/;
const BODY = /^(html|body|:root)$/;
const BUTTON = /(^|[\s>+~])(button|\.btn|\.button|\[type=["']?submit["']?\]|input\[type=["']?(submit|button)["']?\])([.[\s]|$)/;
const INPUT = /(^|[\s>+~])(input|textarea|select|\.input|\.form-control)([.[\s]|$)/;
const LINK = /(^|[\s>+~])a([.[\s]|$)/;
const CODE = /(^|[\s>+~])(code|pre|kbd|samp)([.[\s]|$)/;

export type SiteTheme = { tokens: Record<string, string>; notes: string[] };

/** Theme tokens from a site's CSS (all stylesheets and inline styles, concatenated). */
export function themeFromCss(css: string, html = ""): SiteTheme {
  const rules = parseRules(css);
  const light = rules.filter((r) => !r.dark);
  const dark = rules.filter((r) => r.dark);

  // Custom properties, light and dark, from any rule (sites set them on :root, html, body or a wrapper).
  const vars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};
  for (const r of rules) for (const [k, v] of Object.entries(r.decls)) if (k.startsWith("--")) {
    const into = r.dark ? darkVars : vars;
    if (!(k in into) || matches(r, ROOT)) into[k] = v;
  }
  // Light lookups fall back to dark values, so a dark-only site still gives its brand, fonts and radius.
  for (const [k, v] of Object.entries(darkVars)) if (!(k in vars)) vars[k] = v;
  const resolve = (v: string | undefined, table = vars, seen = 0): string | undefined => {
    if (!v || seen > 8) return v;
    if (!v.includes("var(")) return v;
    return resolve(v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (_, name: string, fb?: string) => table[name] ?? vars[name] ?? fb ?? ""), table, seen + 1)?.trim() || undefined;
  };
  const decl = (list: Rule[], re: RegExp, prop: string) => {
    let found: string | undefined;
    for (const r of list) if (r.decls[prop] && matches(r, re)) found = r.decls[prop]; // last one wins, like the cascade
    return found;
  };
  const all = (list: Rule[], re: RegExp, prop: string) => list.filter((r) => r.decls[prop] && matches(r, re)).map((r) => resolve(r.decls[prop])!).filter(Boolean);
  /** The first variable matching the patterns, in order of preference. */
  const varNamed = (patterns: RegExp[], table = vars) => {
    for (const re of patterns) {
      const key = Object.keys(table).find((k) => re.test(k));
      if (key) return resolve(table[key], table);
    }
  };

  // Utility-class sites (Tailwind) style buttons and cards in the HTML's class lists, not in selectors like
  // `button` or `.card`. Merge each element's single-class rules to see what it looks like. Prefixed classes
  // (hover:, md:) are skipped, so this is the base, mobile style.
  const byClass: Record<string, Record<string, string>> = {};
  for (const r of light) {
    const m = r.selector.trim().match(/^\.((?:\\.|[\w-])+)$/);
    if (m) Object.assign(byClass[m[1].replace(/\\(.)/g, "$1")] ??= {}, r.decls);
  }
  const elements = [...html.matchAll(/<(button|a|input|div|section|article|li)\b[^>]*?\bclass=["']([^"']*)["']/gi)].map(([, tag, cls]) => {
    const d: Record<string, string> = {};
    for (const c of cls.split(/\s+/)) if (byClass[c]) for (const [k, v] of Object.entries(byClass[c])) d[k] = resolve(v) ?? v;
    return { tag: tag.toLowerCase(), d };
  });
  const sides = (v?: string) => splitTop((v ?? "").trim(), " ").map((x) => px(x)).filter((n): n is number => n !== null);
  const padOf = (d: Record<string, string>) => {
    const p = sides(d.padding);
    return { x: px(d["padding-inline"]) ?? px(d["padding-left"]) ?? p[1] ?? p[0] ?? 0, y: px(d["padding-block"]) ?? px(d["padding-top"]) ?? p[0] ?? 0 };
  };
  const radiusOf = (d: Record<string, string>) => sides(d["border-radius"])[0] ?? null;
  const filled = (d: Record<string, string>) => !!(d["background-color"] || d.background || px(d["border-width"]));
  const htmlButtons = elements.filter((e) => {
    const p = padOf(e.d);
    return p.x > 0 && p.y > 0 && (e.tag === "button" || e.tag === "input" || (e.tag === "a" && filled(e.d)));
  });
  const htmlCards = elements.filter((e) => {
    const p = padOf(e.d), r = radiusOf(e.d);
    return !["button", "a", "input"].includes(e.tag) && r !== null && r >= 8 && r < 100 && p.x >= 12 && p.y >= 12 && filled(e.d);
  });

  const tokens: Record<string, string> = {};
  const notes: string[] = [];
  const set = (token: string, value: string | undefined, why: string) => {
    if (!value) return;
    tokens[token] = value;
    notes.push(`${token}: ${value} (${why})`);
  };

  // Backgrounds: the page background in light, and in dark if the site has a dark mode.
  const bgOf = (list: Rule[], table: Record<string, string>) => {
    const v = resolve(decl(list, BODY, "background-color") ?? decl(list, BODY, "background"), table)
      ?? varNamed([/^--(color-)?(bg|background|bgcolor|canvas)(-color)?(-(default|primary|base|page|body|level-0))?$/i, /^--(page|body)-(bg|background)$/i], table);
    return v && firstColor(v);
  };
  const bg = bgOf(light, vars), darkBg = bgOf(dark, darkVars);
  const bgHsl = bg ? parseColor(bg) : null;
  if (bg && bgHsl && isDark(bgHsl)) {
    set("--color-bg-dark-mode", bg, "page background, a dark site");
    // A dark-only site still needs a light mode: a pale tint of the same hue.
    set("--color-bg-light-mode", hslToHex({ ...bgHsl, s: Math.min(bgHsl.s, 30), l: 96 }), "light tint of the dark background");
  } else set("--color-bg-light-mode", bg, "page background");
  // Only a background that is actually dark: some sites' dark-mode blocks restate light values.
  const darkHsl = darkBg ? parseColor(darkBg) : null;
  if (darkBg && darkHsl && isDark(darkHsl)) set("--color-bg-dark-mode", darkBg, "page background in dark mode");

  // Primary: a brand variable, else the button fill, else the link color, else the most used saturated color.
  const brandVar = varNamed([/^--(color-)?(brand|primary)(-(bg|color|500|600|base|default))?$/i, /^--(color-)?accent(-(color|emphasis|500|600|base|default))?$/i, /^--(bg|fg)color-accent(-emphasis)?$/i]);
  const buttonBg = all(light, BUTTON, "background-color").concat(all(light, BUTTON, "background"), htmlButtons.map((e) => e.d["background-color"] ?? "")).map(firstColor).find((c) => c && (parseColor(c) ? isTinted(parseColor(c)!) : true));
  const linkColor = all(light, LINK, "color").map(firstColor).find((c) => c && parseColor(c) && isSaturated(parseColor(c)!));
  const counted = rules.flatMap((r) => Object.values(r.decls).map((v) => firstColor(resolve(v) ?? ""))).filter((c): c is string => !!c && !!parseColor(c) && isSaturated(parseColor(c)!));
  const primary = [brandVar && firstColor(brandVar), buttonBg, linkColor, mode(counted.map((c) => c.toLowerCase()))].find(Boolean);
  set("--color-primary", primary, brandVar ? "brand variable" : buttonBg ? "button background" : linkColor ? "link color" : "most used color");

  // Fonts.
  const font = resolve(decl(light, BODY, "font-family")) ?? varNamed([/^--(font|fontstack)(-family)?-(sans|sansserif|sans-serif|body|base|primary|regular|text)$/i, /^--(sans|body)-font$/i]);
  if (font && !font.includes("var(")) set("--font-primary", font, "body font");
  const mono = resolve(decl(light, CODE, "font-family")) ?? varNamed([/^--(font|fontstack)(-family)?-(mono|monospace|code)$/i, /^--(mono|code)-font$/i]);
  if (mono && !mono.includes("var(")) set("--font-secondary", mono, "code font");

  // Base font size: body, or html when it isn't the 62.5% trick.
  const rootSize = px(resolve(decl(light, ROOT, "font-size")));
  const bodySize = px(resolve(decl(light, /^body$/, "font-size")), rootSize ?? 16);
  const size = bodySize ?? rootSize;
  if (size && size >= 12 && size <= 20) set("--font-size-base", round(size), "body text size");

  // Radius: the most common on buttons and inputs, or a radius variable. Pills cap at 24px.
  const radii = [...all(light, BUTTON, "border-radius"), ...all(light, INPUT, "border-radius")].map((v) => px(v.split(/\s+/)[0]))
    .concat(htmlButtons.map((e) => radiusOf(e.d))).filter((n): n is number => n !== null && n >= 0);
  const radiusVar = px(varNamed([/^--(border-?)?radius$/i, /^--(border-?)?radius-(md|medium|base|default)$/i, /^--(border-?)?radius-(6|8)$/i]) ?? "");
  // Zeros are usually a CSS reset (button { border-radius: 0 }), so they only count when nothing else is set.
  const radius = mode(radii.filter((n) => n > 0)) ?? radiusVar ?? (radii.length ? 0 : null);
  if (radius !== null && radius !== undefined) set("--radius", round(Math.min(radius, 24)), radii.length ? "button and input corners" : "radius variable");

  // Spacing unit: the step that divides most button and input paddings.
  const pads = [...all(light, BUTTON, "padding"), ...all(light, INPUT, "padding"), ...all(light, BUTTON, "padding-inline"), ...all(light, BUTTON, "padding-left")]
    .flatMap((v) => v.split(/\s+/)).map((v) => px(v, size ?? 16)).concat(htmlButtons.flatMap((e) => Object.values(padOf(e.d))))
    .filter((n): n is number => !!n && n > 0 && n <= 48);
  if (pads.length >= 2) {
    const unit = [4, 5, 6, 8].map((u) => ({ u, hits: pads.filter((p) => Math.abs(p / u - Math.round(p / u)) < 0.05).length }))
      .sort((a, b) => b.hits - a.hits)[0];
    if (unit.hits / pads.length >= 0.6) set("--space-unit", `${unit.u}px`, "button and input padding");
  }
  if (!tokens["--space-unit"]) {
    const step = px(varNamed([/^--(base-size|space|spacing|size)-(4|1)$/i, /^--spacing$/]) ?? "");
    if (step && step >= 4 && step <= 8) set("--space-unit", round(step), "spacing scale variable");
  }

  // Border width and control height from buttons and inputs.
  const borders = [...all(light, INPUT, "border-width"), ...all(light, INPUT, "border").map((b) => b.split(/\s+/)[0])].map((v) => px(v)).filter((n): n is number => n !== null && n > 0 && n <= 3);
  const border = mode(borders);
  if (border) set("--border-width", round(border), "input borders");
  const heights = [...all(light, BUTTON, "height"), ...all(light, BUTTON, "min-height"), ...all(light, INPUT, "height")].map((v) => px(v, size ?? 16)).filter((n): n is number => !!n && n >= 28 && n <= 56);
  const height = mode(heights);
  if (height) set("--control-height", round(height), "button and input height");

  // Cards: corners and padding of padded, filled boxes with rounded corners. Small tiles (chips, mockup bits)
  // outnumber real cards, so take the upper quartile rather than the most common value.
  const upper = (xs: number[]) => xs.sort((x, y) => x - y)[Math.floor(xs.length * 0.75)];
  const cardRadius = upper(htmlCards.map((e) => radiusOf(e.d)!));
  if (cardRadius) set("--card-radius", round(cardRadius), "card corners");
  const cardPad = upper(htmlCards.map((e) => Math.min(padOf(e.d).x, padOf(e.d).y)));
  const unit = px(tokens["--space-unit"]) ?? 4;
  if (cardPad) set("--card-padding-scale", String(Math.round((cardPad / (unit * 4)) * 4) / 4), `card padding ${round(cardPad)}`);

  return { tokens, notes };
}

/** Stylesheet links and inline <style> blocks in an HTML page. */
export function stylesFromHtml(html: string, base: string) {
  const links: string[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = tag.match(/\brel=["']?([^"'>]+)/i)?.[1] ?? "";
    const href = tag.match(/\bhref=["']?([^"'\s>]+)/i)?.[1];
    if (href && /\bstylesheet\b/i.test(rel) && !/\balternate\b/i.test(rel)) {
      try { links.push(new URL(href.replace(/&amp;/g, "&"), base).href); } catch { /* bad href: skip */ }
    }
  }
  const inline = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  return { links, inline };
}
