"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { hexToHsl } from "@/components/color";
import type { TokenInfo } from "./css";
import { activeTheme, builtInThemes, createTheme, deleteTheme, exportCss, renameTheme, selectTheme, useThemes } from "./themes";
import { currentTheme, getOverride, isDerived, resetToken, resolveToken, setTheme, setToken, useMounted, useTokenVersion } from "./tokens";

/*
  The editor's own chrome uses literal values (see .tp in docs.css), not tokens: it must stay
  usable while you set the font size to 30px or the radius to 0.
*/

type Section = { id: string; title: string; icon: IconName; groups: string[]; match?: RegExp };
const SECTIONS: Section[] = [
  { id: "colors", title: "Colors", icon: "palette", groups: ["Color: base", "Color: neutrals derived from --color-bg", "Color: derived accents"] },
  { id: "typography", title: "Typography", icon: "type", groups: ["Typography"] },
  { id: "spacing", title: "Spacing & padding", icon: "moveHorizontal", groups: ["Spacing", "Padding"] },
  { id: "sizing", title: "Sizing", icon: "ruler", groups: ["Sizing"] },
  { id: "borders", title: "Corners & borders", icon: "squareRoundCorner", groups: ["Borders"] },
  { id: "effects", title: "Shadows & effects", icon: "layers", groups: ["Effects", "Layers"] },
  { id: "motion", title: "Motion", icon: "spline", groups: ["Motion"] },
];
/** Component sections take their component's tokens out of the general Sizing section. */
const COMPONENTS: Section[] = [
  { id: "avatar", title: "Avatar", icon: "circleUser", groups: ["Sizing"], match: /^--(avatar|presence)/ },
  { id: "attachment", title: "Attachment", icon: "paperclip", groups: ["Sizing"], match: /^--attachment/ },
  { id: "chat", title: "Chat", icon: "messagesSquare", groups: ["Sizing"], match: /^--chat/ },
  { id: "checkbox", title: "Checkbox", icon: "squareCheck", groups: ["Sizing"], match: /^--checkbox/ },
  { id: "data-label", title: "Data label", icon: "tag", groups: ["Sizing"], match: /^--data-label/ },
  { id: "dropdown", title: "Dropdown", icon: "list", groups: ["Sizing"], match: /^--dropdown/ },
  { id: "hover-card", title: "Hover card", icon: "panelTop", groups: ["Sizing"], match: /^--hover-card/ },
  { id: "modal", title: "Modal", icon: "appWindow", groups: ["Sizing"], match: /^--modal/ },
  { id: "slider", title: "Slider", icon: "slidersHorizontal", groups: ["Sizing"], match: /^--slider/ },
  { id: "switch", title: "Switch", icon: "toggleLeft", groups: ["Sizing"], match: /^--switch/ },
  { id: "table", title: "Table", icon: "table", groups: ["Sizing"], match: /^--table/ },
  { id: "toast", title: "Toast", icon: "bell", groups: ["Sizing"], match: /^--toast/ },
  { id: "tooltip", title: "Tooltip", icon: "messageSquare", groups: ["Sizing"], match: /^--tooltip/ },
];
const sectionOf = (t: TokenInfo) =>
  COMPONENTS.find((s) => s.groups.includes(t.group) && s.match!.test(t.name)) ?? SECTIONS.find((s) => s.groups.includes(t.group));
const ESSENTIALS = ["--color-primary", "--color-bg-light-mode", "--color-bg-dark-mode", "--font-primary", "--font-size-base", "--space-unit", "--radius", "--border-width"];
const CHOICES: Record<string, string[]> = {
  "--font-primary": ["var(--font-inter), system-ui, sans-serif", "system-ui, sans-serif", "ui-rounded, system-ui, sans-serif", '"Helvetica Neue", Helvetica, Arial, sans-serif', "Georgia, ui-serif, serif", "var(--font-ibm-plex-mono), ui-monospace, monospace"],
  "--font-secondary": ["var(--font-ibm-plex-mono), ui-monospace, monospace", "ui-monospace, monospace", "var(--font-inter), system-ui, sans-serif"],
  "--easing": ["cubic-bezier(0.2, 0, 0, 1)", "cubic-bezier(0.4, 0, 0.2, 1)", "cubic-bezier(0.34, 1.56, 0.64, 1)", "ease", "ease-out", "linear"],
};
/** Small headings inside a long section, first match wins; anything unmatched goes under "Other". */
const SUBHEADS: [RegExp, string][] = [
  [/^--color-(primary|focus)/, "Primary"], [/^--color-success/, "Success"], [/^--color-warning/, "Warning"], [/^--color-danger/, "Danger"], [/^--color-/, "Neutrals"],
  [/^--font-size/, "Size"], [/^--font-weight/, "Weight"], [/^--line-height/, "Line height"], [/^--letter-spacing/, "Letter spacing"], [/^--font-/, "Family"],
  [/^--z-/, "Layers"], [/shadow|^--focus-ring/, "Shadows"],
  [/padding|inset/, "Padding"], [/gap|indent|^--space/, "Spacing"],
];
const subhead = (name: string) => SUBHEADS.find(([re]) => re.test(name))?.[1] ?? "Other";

/** Lists tokens, under small headings when the list is long enough to need them. */
function TokenList({ tokens, dark }: { tokens: TokenInfo[]; dark: string[] }) {
  const groups = new Map<string, TokenInfo[]>();
  for (const t of tokens) groups.set(subhead(t.name), [...(groups.get(subhead(t.name)) ?? []), t]);
  const control = (t: TokenInfo) => <TokenControl key={t.name} token={t} dark={dark.includes(t.name)} />;
  if (tokens.length <= 8 || groups.size < 2) return <>{tokens.map(control)}</>;
  return <>{[...groups].map(([h, ts]) => <section key={h} className="tp__group"><h4 className="tp__subheading">{h}</h4>{ts.map(control)}</section>)}</>;
}

const choiceLabel = (v: string) => v.replace(/var\(--font-([\w-]+)\)/, "$1").split(",")[0].replace(/"/g, "");

/** Slider bounds come from the token's original value so they stay put while dragging. */
function range(name: string, original: number, unit: string) {
  if (unit === "ms") return { min: 0, max: 1000, step: 10 };
  if (unit === "em") return { min: -0.1, max: 0.3, step: 0.005 };
  if (unit === "%") return { min: 0, max: 100, step: 1 };
  if (name.includes("weight")) return { min: 100, max: 900, step: 100 };
  if (name.includes("aspect")) return { min: 0.5, max: 3, step: 0.05 };
  if (name.includes("scale")) return { min: 0.5, max: 2, step: 0.05 };
  if (name.includes("line-height")) return { min: 0.8, max: 2.4, step: 0.05 };
  if (!unit) return original <= 1 ? { min: 0, max: 1, step: 0.05 } : { min: 0.8, max: Math.max(3, original * 2), step: 0.05 };
  if (original < 4) return { min: 0, max: 6, step: 0.5 };
  if (name === "--font-size-base") return { min: 10, max: 24, step: 1 };
  return { min: 0, max: Math.max(32, original * 3), step: 1 };
}

function TokenControl({ token, dark }: { token: TokenInfo; dark?: boolean }) {
  useTokenVersion();
  const mounted = useMounted();
  const value = (mounted && getOverride(token.name)) || token.value;
  const changed = mounted && getOverride(token.name) !== null;
  const set = (v: string) => setToken(token.name, v);
  const label = token.name.slice(2);
  let control;
  const num = token.value.match(/^(-?[\d.]+)(px|ms|em|%)?$/);
  if (/^(hsl|rgb|#|oklch)/.test(token.value) || token.name.startsWith("--color-")) {
    const hex = (mounted && resolveToken(token.name).hex?.slice(0, 7)) || "#000000";
    // A literal hsl() keeps its exact numbers; anything else (derived, rgb, hex) is read from the resolved color.
    const lit = value.match(/^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*\)$/) ?? hexToHsl(hex).match(/([\d.]+) ([\d.]+)% ([\d.]+)%/)!;
    const [h, s, l] = [+lit[1], +lit[2], +lit[3]];
    const setHsl = (i: number, v: string) => set(`hsl(${[h, s, l].map((x, j) => (j === i ? v : x)).map((x, j) => (j ? `${x}%` : x)).join(" ")})`);
    const tracks = [
      "linear-gradient(to right, hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%), hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%))",
      `linear-gradient(to right, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`,
      `linear-gradient(to right, hsl(${h} ${s}% 0%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 100%))`,
    ];
    control = (
      <>
        <div className="tp__inline">
          <input type="color" className="tp__swatch" value={hex} onChange={(e) => set(hexToHsl(e.target.value))} aria-label={label} />
          <input className="tp__text" value={value} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={`${label} value`} />
        </div>
        {(["H", "S", "L"] as const).map((n, i) => (
          <div key={n} className="tp__hsl">
            <span>{n}</span>
            <input type="range" min={0} max={i ? 100 : 360} step={1} value={[h, s, l][i]} onChange={(e) => setHsl(i, e.target.value)} style={{ background: tracks[i] }} aria-label={`${label} ${["hue", "saturation", "lightness"][i]}`} />
            <span>{Math.round([h, s, l][i])}</span>
          </div>
        ))}
      </>
    );
  } else if (CHOICES[token.name]) {
    const opts = CHOICES[token.name].includes(value) ? CHOICES[token.name] : [value, ...CHOICES[token.name]];
    control = (
      <select className="tp__select" value={value} onChange={(e) => set(e.target.value)} aria-label={label}>
        {opts.map((o) => <option key={o} value={o}>{choiceLabel(o)}</option>)}
      </select>
    );
  } else if (num) {
    // A bare "0" letter-spacing still means em.
    const unit = num[2] ?? (token.name.includes("letter-spacing") ? "em" : "");
    const r = range(token.name, parseFloat(num[1]), unit);
    const current = parseFloat(value);
    control = (
      <div className="tp__inline">
        <input type="range" className="tp__range" min={r.min} max={r.max} step={r.step} value={Number.isNaN(current) ? r.min : current} onChange={(e) => set(`${e.target.value}${unit}`)} aria-label={label} />
        <input className="tp__text tp__text--short" value={value} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={`${label} value`} />
      </div>
    );
  } else {
    control = <input className="tp__text" value={value} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={label} />;
  }
  return (
    <div className="tp__field">
      <div className="tp__label" title={token.comment}>
        <span>{label}</span>
        {changed && <button type="button" className="tp__reset" onClick={() => resetToken(token.name)} title="Reset to tokens.css"><Icon name="rotateCcw" /></button>}
      </div>
      {control}
      {dark && <p className="tp__hint">Light mode only; dark mode has its own value</p>}
      {mounted && pinned(token.name).map((n) => (
        <p key={n} className="tp__hint tp__hint--warn">
          No effect while {n.slice(2)} is set to a fixed value. <button type="button" className="tp__link" onClick={() => resetToken(n)}>Reset {n.slice(2)}</button>
        </p>
      ))}
    </div>
  );
}

const panelKey = "uizg:panel";
const panelSub = (l: () => void) => (window.addEventListener(panelKey, l), () => window.removeEventListener(panelKey, l));
const setPanelOpen = (open: boolean) => {
  localStorage.setItem(panelKey, open ? "open" : "closed");
  window.dispatchEvent(new Event(panelKey));
};

/** Theme editor: pick or create a theme, edit tokens section by section, export a tokens.css. Minimizes to a button. */
// ponytail: module-level copy of the static token list so every TokenControl can look up dependents without prop drilling.
let allTokens: TokenInfo[] = [];
/** Tokens built from `name` whose override no longer references it, so editing `name` changes nothing. */
const pinned = (name: string) =>
  allTokens.filter((t) => t.refs.includes(name)).map((t) => t.name).filter((n) => {
    const o = getOverride(n);
    return o !== null && !o.includes(`var(${name})`);
  });

export function ThemePanel({ tokens, dark }: { tokens: TokenInfo[]; dark: string[] }) {
  allTokens = tokens;
  const themes = useThemes();
  const open = useSyncExternalStore(panelSub, () => localStorage.getItem(panelKey) !== "closed", () => true);
  const [section, setSectionState] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  // null: search closed. A string (even empty): the search field replaces the title.
  const [query, setQuery] = useState<string | null>(null);
  const setSection = (id: string | null) => (setSectionState(id), setShowAll(false));
  const [copied, setCopied] = useState(false);
  useTokenVersion();
  const mounted = useMounted();
  const mode = mounted ? currentTheme() : "light";
  const theme = activeTheme(themes);
  // Base tokens only; font stacks count as base even though they reference the next/font variables.
  const base = tokens.filter((t) => !isDerived(t.value) || CHOICES[t.name]);

  useEffect(() => {
    document.documentElement.dataset.panel = open ? "open" : "closed";
  }, [open]);

  if (!open) {
    return (
      <button type="button" className="tp-fab" onClick={() => setPanelOpen(true)}>
        <Icon name="paintbrush" /> {theme.name}
      </button>
    );
  }

  const current = [...SECTIONS, ...COMPONENTS].find((s) => s.id === section);
  const inSection = current ? tokens.filter((t) => sectionOf(t) === current) : [];
  // Collapsed: base tokens plus any derived one already edited, so a change never hides.
  const shown = showAll ? inSection : inSection.filter((t) => base.includes(t) || (mounted && getOverride(t.name) !== null));
  const hidden = inSection.length - inSection.filter((t) => base.includes(t)).length;
  const q = query?.trim().toLowerCase().replace(/^-+/, "");
  const found = q ? tokens.filter((t) => t.name.slice(2).includes(q)) : [];
  const nav = (list: Section[]) => (
    <nav className="tp__sections">
      {list.map((s) => {
        const isOpen = s === current;
        return (
          <div key={s.id} className="tp__acc">
            <button type="button" className="tp__section" aria-expanded={isOpen} onClick={() => setSection(isOpen ? null : s.id)}>
              <Icon name={s.icon} /> <span>{s.title}</span>
              <span className="tp__count">{tokens.filter((t) => sectionOf(t) === s && theme.tokens[t.name] !== undefined).length || ""}</span>
              <Icon name="chevronDown" className="tp__chevron" />
            </button>
            {isOpen && (
              <div className="tp__acc-body">
                <TokenList tokens={shown} dark={dark} />
                {hidden > 0 && (
                  <button type="button" className="tp__more" onClick={() => setShowAll(!showAll)}>
                    <Icon name={showAll ? "chevronUp" : "chevronDown"} /> {showAll ? "Show basic tokens only" : `Show ${hidden} derived tokens`}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
  const download = async () => {
    const url = URL.createObjectURL(new Blob([await exportCss(theme)], { type: "text/css" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `tokens-${theme.name.toLowerCase().replace(/\W+/g, "-")}.css` });
    a.click();
    URL.revokeObjectURL(url);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(await exportCss(theme));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <aside className="tp" aria-label="Theme editor">
      <header className="tp__header">
        {query !== null ? (
          <>
            <Icon name="search" />
            <input className="tp__search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQuery(null)} placeholder="Filter tokens by name" spellCheck={false} aria-label="Filter tokens by name" />
            <button type="button" className="tp__icon-btn" onClick={() => setQuery(null)} aria-label="Close search"><Icon name="x" /></button>
          </>
        ) : (
          <>
            <h2 className="tp__title">Theme</h2>
            <button type="button" className="tp__icon-btn" onClick={() => setQuery("")} aria-label="Search tokens"><Icon name="search" /></button>
          </>
        )}
        <button type="button" className="tp__icon-btn" onClick={() => setTheme(mode === "dark" ? "light" : "dark")} aria-label={mode === "dark" ? "Light mode" : "Dark mode"}>
          <Icon name={mode === "dark" ? "sun" : "moon"} />
        </button>
        <button type="button" className="tp__icon-btn" onClick={() => setPanelOpen(false)} aria-label="Minimize theme editor"><Icon name="panelRightClose" /></button>
      </header>

      <div className="tp__body">
        {q ? (
          found.length ? <TokenList tokens={found} dark={dark} /> : <p className="tp__hint">No tokens match “{query}”.</p>
        ) : (
          <>
            <div className="tp__card">
              <div className="tp__inline">
                <select className="tp__select" value={theme.id} onChange={(e) => selectTheme(e.target.value)} aria-label="Theme">
                  <optgroup label="Built-in">{builtInThemes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
                  {themes.custom.length > 0 && <optgroup label="Yours">{themes.custom.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>}
                </select>
                <button type="button" className="tp__icon-btn" onClick={createTheme} title="New theme from this one" aria-label="New theme"><Icon name="plus" /></button>
                {!theme.builtIn && (
                  <button type="button" className="tp__icon-btn" onClick={() => confirm(`Delete “${theme.name}”?`) && deleteTheme(theme.id)} aria-label="Delete theme"><Icon name="trash2" /></button>
                )}
              </div>
              {!theme.builtIn && <input className="tp__text" value={theme.name} onChange={(e) => renameTheme(theme.id, e.target.value)} aria-label="Theme name" />}
              {Object.keys(theme.tokens).length > 0 && <p className="tp__hint">{Object.keys(theme.tokens).length} tokens changed from tokens.css</p>}
            </div>

            <h3 className="tp__heading">Essentials</h3>
            {ESSENTIALS.map((n) => base.find((t) => t.name === n)).filter((t): t is TokenInfo => !!t).map((t) => <TokenControl key={t.name} token={t} dark={dark.includes(t.name)} />)}

            <h3 className="tp__heading">All tokens</h3>
            {nav(SECTIONS)}

            <h3 className="tp__heading">Components</h3>
            {nav(COMPONENTS)}
          </>
        )}
      </div>

      <footer className="tp__footer">
        <button type="button" className="tp__btn" onClick={download}><Icon name="download" /> Download CSS</button>
        <button type="button" className="tp__btn" onClick={copy}><Icon name={copied ? "check" : "copy"} /> {copied ? "Copied" : "Copy"}</button>
      </footer>
    </aside>
  );
}
