"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { hexToHsl } from "@/components/color";
import type { TokenInfo } from "./css";
import { activeTheme, allThemes, builtInThemes, createTheme, deleteTheme, exportCss, renameTheme, selectTheme, useThemes } from "./themes";
import { currentTheme, getOverride, isDerived, resetToken, resolveToken, setTheme, setToken, useMounted, useTokenVersion } from "./tokens";

/*
  The editor's own chrome uses literal values (see .tp in docs.css), not tokens: it must stay
  usable while you set the font size to 30px or the radius to 0.
*/

const SECTIONS: { id: string; title: string; icon: IconName; groups: string[] }[] = [
  { id: "colors", title: "Colors", icon: "palette", groups: ["Color: base"] },
  { id: "typography", title: "Typography", icon: "type", groups: ["Typography"] },
  { id: "spacing", title: "Spacing & padding", icon: "moveHorizontal", groups: ["Spacing", "Padding"] },
  { id: "sizing", title: "Sizing", icon: "ruler", groups: ["Sizing"] },
  { id: "borders", title: "Corners & borders", icon: "squareRoundCorner", groups: ["Borders"] },
  { id: "effects", title: "Shadows & effects", icon: "layers", groups: ["Effects"] },
  { id: "motion", title: "Motion", icon: "spline", groups: ["Motion"] },
];
const ESSENTIALS = ["--color-primary", "--color-bg-light-mode", "--color-bg-dark-mode", "--font-primary", "--font-size-base", "--space-unit", "--radius", "--border-width"];
const CHOICES: Record<string, string[]> = {
  "--font-primary": ["var(--font-inter), system-ui, sans-serif", "system-ui, sans-serif", "ui-rounded, system-ui, sans-serif", '"Helvetica Neue", Helvetica, Arial, sans-serif', "Georgia, ui-serif, serif", "var(--font-ibm-plex-mono), ui-monospace, monospace"],
  "--font-secondary": ["var(--font-ibm-plex-mono), ui-monospace, monospace", "ui-monospace, monospace", "var(--font-inter), system-ui, sans-serif"],
  "--easing": ["cubic-bezier(0.2, 0, 0, 1)", "cubic-bezier(0.4, 0, 0.2, 1)", "cubic-bezier(0.34, 1.56, 0.64, 1)", "ease", "ease-out", "linear"],
};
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

function TokenControl({ token }: { token: TokenInfo }) {
  useTokenVersion();
  const mounted = useMounted();
  const value = (mounted && getOverride(token.name)) || token.value;
  const changed = mounted && getOverride(token.name) !== null;
  const set = (v: string) => setToken(token.name, v);
  const label = token.name.slice(2);
  let control;
  const num = token.value.match(/^(-?[\d.]+)(px|ms|em|%)?$/);
  if (/^(hsl|rgb|#|oklch)/.test(token.value)) {
    const hex = (mounted && resolveToken(token.name).hex?.slice(0, 7)) || "#000000";
    control = (
      <div className="tp__inline">
        <input type="color" className="tp__swatch" value={hex} onChange={(e) => set(hexToHsl(e.target.value))} aria-label={label} />
        <input className="tp__text" value={value} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={`${label} value`} />
      </div>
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
export function ThemePanel({ tokens }: { tokens: TokenInfo[] }) {
  const themes = useThemes();
  const open = useSyncExternalStore(panelSub, () => localStorage.getItem(panelKey) !== "closed", () => true);
  const [section, setSection] = useState<string | null>(null);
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

  const current = SECTIONS.find((s) => s.id === section);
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
        {current ? (
          <button type="button" className="tp__icon-btn" onClick={() => setSection(null)} aria-label="Back"><Icon name="arrowLeft" /></button>
        ) : null}
        <h2 className="tp__title">{current ? current.title : "Theme"}</h2>
        <button type="button" className="tp__icon-btn" onClick={() => setTheme(mode === "dark" ? "light" : "dark")} aria-label={mode === "dark" ? "Light mode" : "Dark mode"}>
          <Icon name={mode === "dark" ? "sun" : "moon"} />
        </button>
        <button type="button" className="tp__icon-btn" onClick={() => setPanelOpen(false)} aria-label="Minimize theme editor"><Icon name="panelRightClose" /></button>
      </header>

      <div className="tp__body">
        {current ? (
          base.filter((t) => current.groups.includes(t.group)).map((t) => <TokenControl key={t.name} token={t} />)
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
              {theme.builtIn ? (
                <p className="tp__hint">Built-in themes are read-only. Edit anything and a copy is saved in this browser.</p>
              ) : (
                <input className="tp__text" value={theme.name} onChange={(e) => renameTheme(theme.id, e.target.value)} aria-label="Theme name" />
              )}
              <p className="tp__hint">{Object.keys(theme.tokens).length} tokens changed from tokens.css · {allThemes(themes).length} themes</p>
            </div>

            <h3 className="tp__heading">Essentials</h3>
            {ESSENTIALS.map((n) => base.find((t) => t.name === n)).filter((t): t is TokenInfo => !!t).map((t) => <TokenControl key={t.name} token={t} />)}

            <h3 className="tp__heading">All tokens</h3>
            <nav className="tp__sections">
              {SECTIONS.map((s) => (
                <button key={s.id} type="button" className="tp__section" onClick={() => setSection(s.id)}>
                  <Icon name={s.icon} /> <span>{s.title}</span>
                  <span className="tp__count">{base.filter((t) => s.groups.includes(t.group) && theme.tokens[t.name] !== undefined).length || ""}</span>
                  <Icon name="chevronRight" />
                </button>
              ))}
            </nav>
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
