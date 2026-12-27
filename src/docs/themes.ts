"use client";

import { useSyncExternalStore } from "react";
import { getOverrides, replaceTokens } from "./tokens";

/** A theme is a set of token overrides on top of tokens.css. Built-ins ship here; custom ones live in localStorage. */
export type Theme = { id: string; name: string; tokens: Record<string, string>; builtIn?: boolean };

const shadow = (x: number) => `${x}px ${x}px 0 hsl(0 0% 0%)`;
export const builtInThemes: Theme[] = [
  { id: "default", name: "Default", builtIn: true, tokens: {} },
  {
    id: "compact", name: "Compact", builtIn: true,
    tokens: { "--font-size-base": "13px", "--space-unit": "3px", "--radius": "4px", "--color-primary": "hsl(211 90% 48%)", "--color-bg-light-mode": "hsl(210 10% 99%)", "--color-bg-dark-mode": "hsl(215 14% 8%)" },
  },
  {
    id: "soft", name: "Soft", builtIn: true,
    tokens: { "--font-size-base": "15px", "--space-unit": "5px", "--radius": "12px", "--font-primary": "ui-rounded, system-ui, sans-serif", "--color-primary": "hsl(262 83% 60%)", "--color-bg-light-mode": "hsl(260 40% 98%)", "--color-bg-dark-mode": "hsl(262 18% 9%)" },
  },
  {
    id: "brutal", name: "Brutal", builtIn: true,
    tokens: { "--font-primary": "var(--font-ibm-plex-mono), ui-monospace, monospace", "--radius": "0px", "--border-width": "2px", "--color-primary": "hsl(0 0% 8%)", "--color-bg-light-mode": "hsl(48 100% 96%)", "--font-weight-bold": "700", "--shadow-sm": shadow(2), "--shadow": shadow(3), "--shadow-lg": shadow(5), "--ease-snap-duration": "0ms", "--ease-out-duration": "0ms", "--ease-out-spring-duration": "0ms", "--ease-in-out-duration": "0ms", "--ease-in-out-spring-duration": "0ms" },
  },
  {
    id: "roundy", name: "Roundy", builtIn: true,
    tokens: {
      "--font-size-base": "16px", "--color-primary": "hsl(0 0% 0%)", "--space-unit": "6px", "--list-gap": "1px", "--radius": "20px",
      // 18px icons at 16px text, as a scale so icons still follow the text size.
      "--icon-scale": "1.125",
      "--switch-height": "25px", "--switch-width": "54px",
      "--slider-track-height": "37px", "--slider-handle-size": "26px", "--slider-track-height-sm": "17px", "--slider-handle-size-sm": "29px",
      "--avatar-size-xs": "24px",
    },
  },
  {
    id: "editorial", name: "Editorial", builtIn: true,
    tokens: { "--font-primary": "Georgia, ui-serif, serif", "--font-size-base": "15px", "--radius": "2px", "--color-primary": "hsl(14 64.2% 47.1%)", "--color-bg-light-mode": "hsl(40 33% 97%)", "--color-bg-dark-mode": "hsl(30 10% 8%)", "--letter-spacing-tight": "-0.03em", "--line-height": "1.3" },
  },
  {
    id: "airy", name: "Airy", builtIn: true,
    tokens: {
      "--color-primary": "hsl(192 85% 40%)", "--color-bg-light-mode": "hsl(200 30% 98.5%)", "--color-bg-dark-mode": "hsl(212 32% 8%)",
      "--radius": "10px", "--card-padding-scale": "1.5", "--layout-gap": "24px", "--letter-spacing-tight": "-0.03em",
      "--shadow-sm": "0 1px 3px hsl(212 40% 20% / 0.06)", "--shadow": "0 6px 20px hsl(212 40% 20% / 0.08)", "--shadow-lg": "0 20px 48px hsl(212 40% 20% / 0.14)",
    },
  },
  {
    id: "forest", name: "Forest", builtIn: true,
    tokens: {
      "--color-primary": "hsl(152 52% 30%)", "--color-bg-light-mode": "hsl(80 18% 97%)", "--color-bg-dark-mode": "hsl(140 14% 7%)",
      "--color-warning": "hsl(32 90% 42%)", "--radius": "8px", "--border-width": "1px", "--font-size-base": "15px",
    },
  },
  {
    id: "playful", name: "Playful", builtIn: true,
    tokens: {
      "--font-primary": "ui-rounded, system-ui, sans-serif", "--font-weight-bold": "700",
      "--color-primary": "hsl(330 82% 55%)", "--color-bg-light-mode": "hsl(45 70% 97%)", "--color-bg-dark-mode": "hsl(280 20% 9%)",
      "--radius": "14px", "--border-width": "1.5px", "--slider-handle-aspect": "1.6",
      // Bigger overshoot so marks and knobs bounce.
      "--ease-out-spring": "cubic-bezier(0.2, 1.8, 0.3, 1)",
    },
  },
  {
    id: "terminal", name: "Terminal", builtIn: true,
    tokens: {
      "--font-primary": "var(--font-ibm-plex-mono), ui-monospace, monospace", "--font-size-base": "13px", "--letter-spacing-tight": "0",
      "--color-primary": "hsl(142 70% 38%)", "--color-bg-light-mode": "hsl(120 10% 97%)", "--color-bg-dark-mode": "hsl(150 20% 5%)",
      "--radius": "2px", "--border-width": "1px", "--shadow-sm": "none", "--shadow": "none", "--shadow-lg": "0 0 0 1px hsl(142 70% 38% / 0.4)",
      "--ease-out-duration": "120ms", "--ease-in-out-duration": "160ms",
    },
  },
];

type State = { custom: Theme[]; active: string };
const KEY = "uizg:themes";
const serverState: State = { custom: [], active: "default" };
let state = serverState;
let loaded = false;
const listeners = new Set<() => void>();

export const allThemes = (s: State) => [...builtInThemes, ...s.custom];
export const activeTheme = (s: State) => allThemes(s).find((t) => t.id === s.active) ?? builtInThemes[0];

function commit(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep it in memory */ }
  listeners.forEach((l) => l());
}
const apply = () => replaceTokens(activeTheme(state).tokens);
const same = (a: Record<string, string>, b: Record<string, string>) => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};
const uniqueName = (base: string) => {
  const names = new Set(allThemes(state).map((t) => t.name));
  let n = base, i = 2;
  while (names.has(n)) n = `${base} ${i++}`;
  return n;
};
const newTheme = (name: string, tokens: Record<string, string>): Theme => ({ id: `c${Date.now().toString(36)}`, name: uniqueName(name), tokens });

/**
 * The token store is the source of truth: every edit (from the panel or the Tokens and Colors pages)
 * lands here and is saved into the active theme. Editing a built-in forks it into a custom copy.
 */
function sync() {
  const tokens = getOverrides();
  const t = activeTheme(state);
  if (same(tokens, t.tokens)) return;
  if (t.builtIn) {
    const copy = newTheme(`${t.name} copy`, tokens);
    commit({ custom: [...state.custom, copy], active: copy.id });
  } else {
    commit({ ...state, custom: state.custom.map((c) => (c.id === t.id ? { ...c, tokens } : c)) });
  }
}

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved && Array.isArray(saved.custom)) state = { custom: saved.custom, active: String(saved.active ?? "default") };
  } catch { /* corrupt entry: start fresh */ }
  apply();
  window.addEventListener("uizg:tokens-changed", sync);
}

export function selectTheme(id: string) {
  commit({ ...state, active: id });
  apply();
}
/** Starts a new custom theme from the one being viewed. */
export function createTheme() {
  const t = newTheme(state.active === "default" ? "Untitled" : `${activeTheme(state).name} copy`, { ...activeTheme(state).tokens });
  commit({ custom: [...state.custom, t], active: t.id });
}
/** Adds a custom theme with these tokens (e.g. read from a website) and switches to it. */
export function importTheme(name: string, tokens: Record<string, string>) {
  const t = newTheme(name, tokens);
  commit({ custom: [...state.custom, t], active: t.id });
  apply();
}
export function renameTheme(id: string, name: string) {
  commit({ ...state, custom: state.custom.map((c) => (c.id === id ? { ...c, name } : c)) });
}
export function deleteTheme(id: string) {
  commit({ custom: state.custom.filter((c) => c.id !== id), active: state.active === id ? "default" : state.active });
  apply();
}

const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useThemes = () => useSyncExternalStore(subscribe, () => state, () => serverState);

/** tokens.css with the theme's values written in, ready to drop into a project. */
export async function exportCss(theme: Theme): Promise<string> {
  let css = await (await fetch("/tokens.css")).text();
  const end = css.indexOf("\n}\n");
  let root = css.slice(0, end);
  for (const [name, value] of Object.entries(theme.tokens)) {
    const re = new RegExp(`(\\n\\s*${name}:\\s*)[^;]+;`);
    root = re.test(root) ? root.replace(re, (_, lead: string) => `${lead}${value};`) : `${root}\n  ${name}: ${value};`;
  }
  css = `/* Theme: ${theme.name}, generated by the uizg theme editor. */\n${root}${css.slice(end)}`;
  return css;
}
