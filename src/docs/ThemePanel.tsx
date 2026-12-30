"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/Button";
import { ButtonGroup } from "@/components/ButtonGroup";
import { Collapsible, CollapsibleGroup } from "@/components/Collapsible";
import { Drawer } from "@/components/Drawer";
import { ColorPicker } from "@/components/ColorPicker";
import type { IconName } from "@/components/Icon";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { Slider } from "@/components/Slider";
import { hexToHsl } from "@/components/color";
import { contrastIssues, formatRatio, MIN_CONTRAST, type ContrastIssue } from "./contrast";
import type { TokenInfo } from "./css";
import { activeTheme, builtInThemes, createTheme, deleteTheme, exportCss, importTheme, renameTheme, selectTheme, useThemes } from "./themes";
import { currentTheme, getOverride, isDerived, resetToken, resolveLength, resolveToken, setTheme, setToken, useMounted, useTokenVersion } from "./tokens";

/*
  The editor is built from UIZG components but always in the stock dark theme: .tp-theme redeclares
  every token with its tokens.css dark value (see getPanelThemeCss), so editing tokens never restyles
  the editor itself. Nothing in here may portal out of .tp-theme (no Dropdown, Tooltip, HoverCard).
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
  { id: "activity-feed", title: "Activity feed", icon: "activity", groups: ["Sizing"], match: /^--activity-feed/ },
  { id: "app-shell", title: "App shell", icon: "layoutDashboard", groups: ["Sizing"], match: /^--app-shell/ },
  { id: "attachment", title: "Attachment", icon: "paperclip", groups: ["Sizing"], match: /^--attachment/ },
  { id: "audio-player", title: "Audio player", icon: "audioLines", groups: ["Sizing"], match: /^--audio-player/ },
  { id: "avatar", title: "Avatar", icon: "circleUser", groups: ["Sizing"], match: /^--(avatar|presence)/ },
  { id: "calendar", title: "Calendar", icon: "calendar", groups: ["Sizing"], match: /^--calendar/ },
  { id: "carousel", title: "Carousel", icon: "galleryHorizontal", groups: ["Sizing"], match: /^--carousel/ },
  { id: "chart", title: "Charts", icon: "chartColumn", groups: ["Sizing"], match: /^--chart/ },
  { id: "chat", title: "Chat", icon: "messagesSquare", groups: ["Sizing"], match: /^--chat/ },
  { id: "checkbox", title: "Checkbox", icon: "squareCheck", groups: ["Sizing"], match: /^--checkbox/ },
  { id: "circular-progress", title: "Circular progress", icon: "loaderCircle", groups: ["Sizing"], match: /^--circular-progress/ },
  { id: "command-palette", title: "Command palette", icon: "command", groups: ["Sizing"], match: /^--command-palette/ },
  { id: "compare-slider", title: "Compare slider", icon: "slidersHorizontal", groups: ["Sizing"], match: /^--compare-slider/ },
  { id: "data-label", title: "Data label", icon: "tag", groups: ["Sizing"], match: /^--data-label/ },
  { id: "document-tabs", title: "Document tabs", icon: "fileText", groups: ["Sizing"], match: /^--document-tab/ },
  { id: "drawer", title: "Drawer", icon: "panelRight", groups: ["Sizing"], match: /^--drawer/ },
  { id: "dropdown", title: "Dropdown", icon: "list", groups: ["Sizing"], match: /^--dropdown/ },
  { id: "emoji-picker", title: "Emoji picker", icon: "smile", groups: ["Sizing"], match: /^--emoji-picker/ },
  { id: "empty-state", title: "Empty state", icon: "inbox", groups: ["Sizing"], match: /^--empty-state/ },
  { id: "event-calendar", title: "Event calendar", icon: "calendar", groups: ["Sizing"], match: /^--event-calendar/ },
  { id: "feedback", title: "Feedback", icon: "thumbsUp", groups: ["Sizing"], match: /^--feedback/ },
  { id: "gauge", title: "Gauge", icon: "gauge", groups: ["Sizing"], match: /^--gauge/ },
  { id: "heatmap", title: "Heatmap", icon: "grid3x3", groups: ["Sizing"], match: /^--heatmap/ },
  { id: "hover-card", title: "Hover card", icon: "panelTop", groups: ["Sizing"], match: /^--hover-card/ },
  { id: "image-viewer", title: "Image viewer", icon: "image", groups: ["Sizing"], match: /^--image-viewer/ },
  { id: "inspector", title: "Inspector", icon: "slidersVertical", groups: ["Sizing"], match: /^--inspector/ },
  { id: "marquee", title: "Marquee", icon: "moveRight", groups: ["Sizing"], match: /^--marquee/ },
  { id: "modal", title: "Modal", icon: "appWindow", groups: ["Sizing"], match: /^--modal/ },
  { id: "notification-center", title: "Notifications", icon: "bellRing", groups: ["Sizing"], match: /^--(notification-center|unread)/ },
  { id: "number-input", title: "Number input", icon: "hash", groups: ["Sizing"], match: /^--number-input/ },
  { id: "otp", title: "One-time code", icon: "keyRound", groups: ["Sizing"], match: /^--otp/ },
  { id: "plan-card", title: "Plan card", icon: "creditCard", groups: ["Sizing"], match: /^--plan-card/ },
  { id: "popover", title: "Popover", icon: "messageSquareMore", groups: ["Sizing"], match: /^--popover/ },
  { id: "progress", title: "Progress", icon: "loader", groups: ["Sizing"], match: /^--progress/ },
  { id: "rating", title: "Rating", icon: "star", groups: ["Sizing"], match: /^--rating/ },
  { id: "reactions", title: "Reactions", icon: "smilePlus", groups: ["Sizing"], match: /^--reactions/ },
  { id: "skeleton", title: "Skeleton", icon: "rectangleHorizontal", groups: ["Sizing"], match: /^--skeleton/ },
  { id: "slider", title: "Slider", icon: "slidersHorizontal", groups: ["Sizing"], match: /^--slider/ },
  { id: "sortable-list", title: "Sortable list", icon: "gripVertical", groups: ["Sizing"], match: /^--sortable-list/ },
  { id: "sparkline", title: "Sparkline", icon: "trendingUp", groups: ["Sizing"], match: /^--sparkline/ },
  { id: "status-bar", title: "Status bar", icon: "panelBottom", groups: ["Sizing"], match: /^--status-bar/ },
  { id: "switch", title: "Switch", icon: "toggleLeft", groups: ["Sizing"], match: /^--switch/ },
  { id: "table", title: "Table", icon: "table", groups: ["Sizing"], match: /^--table/ },
  { id: "tilt", title: "Tilt", icon: "rotate3d", groups: ["Sizing"], match: /^--tilt/ },
  { id: "time-picker", title: "Time picker", icon: "clock", groups: ["Sizing"], match: /^--time-(picker|list)/ },
  { id: "timeline", title: "Timeline", icon: "chartGantt", groups: ["Sizing"], match: /^--timeline/ },
  { id: "title-bar", title: "Title bar", icon: "appWindowMac", groups: ["Sizing"], match: /^--title-bar/ },
  { id: "toast", title: "Toast", icon: "bell", groups: ["Sizing"], match: /^--toast/ },
  { id: "tour", title: "Tour", icon: "mapPin", groups: ["Sizing"], match: /^--tour/ },
  { id: "tooltip", title: "Tooltip", icon: "messageSquare", groups: ["Sizing"], match: /^--tooltip/ },
  { id: "video-player", title: "Video player", icon: "video", groups: ["Sizing"], match: /^--video-player/ },
  { id: "waveform", title: "Waveform", icon: "audioWaveform", groups: ["Sizing"], match: /^--waveform/ },
];
const sectionOf = (t: TokenInfo) =>
  COMPONENTS.find((s) => s.groups.includes(t.group) && s.match!.test(t.name)) ?? SECTIONS.find((s) => s.groups.includes(t.group));
const ESSENTIALS = ["--color-primary", "--color-bg-light-mode", "--color-bg-dark-mode", "--font-primary", "--font-size-base", "--space-unit", "--radius", "--border-width"];
const CURVE_NAMES: Record<string, string> = { "cubic-bezier(0.2, 0.8, 0, 1)": "Ease out", "cubic-bezier(0.1, 1.25, 0, 1)": "Ease out spring", "cubic-bezier(0.2, 0.2, 0, 1)": "Ease in-out", "cubic-bezier(0.25, 1.25, 0.1, 1)": "Ease in-out spring", ease: "ease", linear: "linear" };
const CURVES = Object.keys(CURVE_NAMES);
const CHOICES: Record<string, string[]> = {
  "--font-primary": ["var(--font-inter), system-ui, sans-serif", "system-ui, sans-serif", "ui-rounded, system-ui, sans-serif", '"Helvetica Neue", Helvetica, Arial, sans-serif', "Georgia, ui-serif, serif", "var(--font-ibm-plex-mono), ui-monospace, monospace"],
  "--font-heading": ["var(--font-primary)", "Georgia, ui-serif, serif", "var(--font-inter), system-ui, sans-serif", "system-ui, sans-serif", "ui-rounded, system-ui, sans-serif", "var(--font-ibm-plex-mono), ui-monospace, monospace"],
  "--font-secondary": ["var(--font-ibm-plex-mono), ui-monospace, monospace", "ui-monospace, monospace", "var(--font-inter), system-ui, sans-serif"],
  ...Object.fromEntries(["--ease-snap", "--ease-out", "--ease-out-spring", "--ease-in-out", "--ease-in-out-spring"].map((t) => [t, CURVES])),
};
/** Tokens that follow another one until set, shown with the basic tokens rather than behind "derived". */
const FOLLOWERS = new Set(["--heading-weight", "--heading-letter-spacing", "--field-border-color", "--focus-ring-color", "--control-radius", "--container-radius"]);
/** Small headings inside a long section, first match wins; anything unmatched goes under "Other". */
const SUBHEADS: [RegExp, string][] = [
  [/^--color-(primary|focus)/, "Primary"], [/^--color-success/, "Success"], [/^--color-warning/, "Warning"], [/^--color-danger/, "Danger"], [/^--(color|field)-/, "Neutrals"],
  [/heading/, "Headings"], [/^--font-size/, "Size"], [/^--font-weight/, "Weight"], [/^--line-height/, "Line height"], [/^--letter-spacing/, "Letter spacing"], [/^--font-/, "Family"],
  [/^--z-/, "Layers"], [/^--focus-ring/, "Focus ring"], [/shadow/, "Shadows"],
  [/padding|inset/, "Padding"], [/gap|indent|^--space/, "Spacing"],
];
/** The full static token list, for looking up a token's dependents. */
const TokensContext = createContext<TokenInfo[]>([]);
/** Color pairs of the edited theme that are hard to read in the current mode. */
const ContrastContext = createContext<ContrastIssue[]>([]);
const subhead = (name: string) => SUBHEADS.find(([re]) => re.test(name))?.[1] ?? "Other";

/** The failing pairs, each drawn in its own colors. */
function ContrastCheck({ issues, mode }: { issues: ContrastIssue[]; mode: string }) {
  if (!issues.length) return <p className="tp__hint">Text and accent colors all reach {MIN_CONTRAST}:1 in {mode} mode.</p>;
  return (
    <Collapsible variant="panel" icon="triangleAlert" title={`${issues.length} color ${issues.length === 1 ? "pair" : "pairs"} under ${MIN_CONTRAST}:1 in ${mode} mode`}>
      <ul className="tp__contrast">
        {issues.map((i) => (
          <li key={i.label}>
            <span className="tp__contrast-sample" style={{ color: i.fgHex, background: i.bgHex }} aria-hidden>Aa</span>
            <span className="tp__grow">{i.label}<span className="tp__hint"> on {i.bg.replace("--color-", "")}</span></span>
            <span>{formatRatio(i.ratio)}</span>
          </li>
        ))}
      </ul>
    </Collapsible>
  );
}

/** Lists tokens, under small headings when the list is long enough to need them. */
function TokenList({ tokens, dark }: { tokens: TokenInfo[]; dark: string[] }) {
  const groups = new Map<string, TokenInfo[]>();
  for (const t of tokens) groups.set(subhead(t.name), [...(groups.get(subhead(t.name)) ?? []), t]);
  const control = (t: TokenInfo) => <TokenControl key={t.name} token={t} dark={dark.includes(t.name)} />;
  if (tokens.length <= 8 || groups.size < 2) return <>{tokens.map(control)}</>;
  return <>{[...groups].map(([h, ts]) => <section key={h} className="tp__group"><h4 className="tp__subheading">{h}</h4>{ts.map(control)}</section>)}</>;
}

const choiceLabel = (v: string) => CURVE_NAMES[v] ?? (v === "var(--font-primary)" ? "Same as primary" : undefined) ?? v.replace(/var\(--font-([\w-]+)\)/, "$1").split(",")[0].replace(/"/g, "");

/** The value behind a plain `var(--other)`, however many steps away; anything else as is. */
function follow(value: string, all: TokenInfo[], live: boolean): string {
  const ref = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  const next = ref && ((live && getOverride(ref)) || all.find((t) => t.name === ref)?.value);
  return next ? follow(next, all, live) : value;
}

/** What a follower currently comes to. A calculated length (--radius-lg) is measured. */
function behind(value: string, all: TokenInfo[], live: boolean) {
  const v = follow(value, all, live);
  return v.startsWith("round(") ? resolveLength(value.slice(4, -1)) : v;
}

/** Slider bounds come from the token's original value so they stay put while dragging. */
function range(name: string, original: number, unit: string) {
  if (unit === "ms") return { min: 0, max: Math.max(1000, original * 2), step: 10 };
  if (unit === "em") return { min: -0.1, max: 0.3, step: 0.005 };
  if (unit === "%") return { min: 0, max: 100, step: 1 };
  if (name.includes("weight")) return { min: 100, max: 900, step: 100 };
  if (name === "--shadow-strength") return { min: 0, max: 4, step: 0.1 };
  if (name.includes("aspect")) return { min: 0.5, max: 3, step: 0.05 };
  if (name.includes("scale")) return { min: 0.5, max: 2, step: 0.05 };
  if (name.includes("line-height")) return { min: 0.8, max: 2.4, step: 0.05 };
  if (!unit) return original <= 1 ? { min: 0, max: 1, step: 0.05 } : { min: 0.8, max: Math.max(3, original * 2), step: 0.05 };
  if (original < 4) return { min: 0, max: 6, step: 0.5 };
  if (name === "--font-size-base") return { min: 10, max: 24, step: 1 };
  if (name === "--space-unit") return { min: 4, max: 8, step: 1 };
  return { min: 0, max: Math.max(32, original * 3), step: 1 };
}

function TokenControl({ token, dark }: { token: TokenInfo; dark?: boolean }) {
  useTokenVersion();
  const allTokens = useContext(TokensContext);
  const issues = useContext(ContrastContext).filter((i) => i.token === token.name);
  const mounted = useMounted();
  const value = (mounted && getOverride(token.name)) || token.value;
  const changed = mounted && getOverride(token.name) !== null;
  const set = (v: string) => setToken(token.name, v);
  const label = token.name.slice(2);
  let control;
  // A follower gets the control its target would have, set to the value it currently follows.
  const followed = FOLLOWERS.has(token.name);
  const original = followed ? behind(token.value, allTokens, false) : token.value;
  const now = followed && !changed ? behind(value, allTokens, mounted) : value;
  const num = original.match(/^(-?[\d.]+)(px|ms|em|%)?$/);
  if (/^(hsl|rgb|#|oklch)/.test(token.value) || /^--color-|-color(-hover)?$/.test(token.name)) {
    const hex = (mounted && resolveToken(token.name).hex?.slice(0, 7)) || "#000000";
    // A literal hsl() keeps its exact numbers; anything else (derived, rgb, hex) is read from the resolved color.
    const lit = value.match(/^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*(?:\/\s*([\d.]+)\s*)?\)$/) ?? hexToHsl(hex).match(/([\d.]+) ([\d.]+)% ([\d.]+)%/)!;
    const hsla = { h: Math.round(+lit[1]), s: Math.round(+lit[2]), l: Math.round(+lit[3]), a: lit[4] ? Math.round(+lit[4] * 100) : 100 };
    control = <ColorPicker size="sm" align="right" className="tp__color" value={hsla} label={value} onChange={(_, css) => set(css)} />;
  } else if (CHOICES[token.name]) {
    const opts = CHOICES[token.name].includes(value) ? CHOICES[token.name] : [value, ...CHOICES[token.name]];
    control = (
      <Select size="sm" block value={value} onChange={(e) => set(e.target.value)} aria-label={label} options={opts.map((o) => ({ value: o, label: choiceLabel(o) }))} />
    );
  } else if (num) {
    // A bare "0" letter-spacing still means em.
    const unit = num[2] ?? (token.name.includes("letter-spacing") ? "em" : "");
    const r = range(token.name, parseFloat(num[1]), unit);
    const current = parseFloat(now);
    control = (
      <div className="tp__inline">
        <Slider size="sm" className="tp__grow" min={r.min} max={r.max} step={r.step} value={Number.isNaN(current) ? r.min : Math.min(r.max, Math.max(r.min, current))} onChange={(v) => set(`${v}${unit}`)} aria-label={label} />
        <Input size="sm" mono className="tp__short" value={now} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={`${label} value`} />
      </div>
    );
  } else {
    control = <Input size="sm" mono value={value} onChange={(e) => set(e.target.value)} spellCheck={false} aria-label={label} />;
  }
  return (
    <div className="tp__field">
      <div className="tp__label" title={token.comment}>
        <span>{label}</span>
        {changed && <Button variant="ghost" color="primary" size="sm" icon="rotateCcw" className="tp__reset" onClick={() => resetToken(token.name)} title="Reset to tokens.css" aria-label={`Reset ${label}`} />}
      </div>
      {control}
      {dark && <p className="tp__hint">Light mode only; dark mode has its own value</p>}
      {issues.map((i) => <p key={i.label} className="tp__hint tp__hint--warn">{i.label} is {formatRatio(i.ratio)} on {i.bg.slice(2)}, under {MIN_CONTRAST}:1</p>)}
      {mounted && pinned(token.name, allTokens).map((n) => (
        <p key={n} className="tp__hint tp__hint--warn">
          {n.slice(2)} is set to its own value, so this doesn&apos;t change it. <Button variant="ghost" color="primary" size="sm" onClick={() => resetToken(n)}>Reset {n.slice(2)}</Button>
        </p>
      ))}
    </div>
  );
}

const panelKey = "uizg:panel";
const panelSub = (l: () => void) => (window.addEventListener(panelKey, l), () => window.removeEventListener(panelKey, l));
/* Pages that start with the editor minimized, remembered apart from the rest: full-width previews need the room. */
const minimizedPages = ["/sample-screens"];
const keyFor = (path: string) => (minimizedPages.includes(path) ? `${panelKey}:${path}` : panelKey);
const isOpen = (path: string) => {
  const v = localStorage.getItem(keyFor(path));
  return minimizedPages.includes(path) ? v === "open" : v !== "closed";
};
const setPanelOpen = (open: boolean) => {
  localStorage.setItem(keyFor(location.pathname), open ? "open" : "closed");
  window.dispatchEvent(new Event(panelKey));
};
/** Whether the editor is open on the current page. */
function usePanelOpen() {
  const path = usePathname();
  return useSyncExternalStore(panelSub, () => isOpen(path), () => !minimizedPages.includes(path));
}

/** Opens the theme editor; shown in the top bar while the editor is minimized. */
export function ThemePanelButton() {
  const open = usePanelOpen();
  const themes = useThemes();
  const mounted = useMounted();
  if (open) return null;
  const all = [...builtInThemes, ...themes.custom];
  const theme = activeTheme(themes);
  // Previous / next through every theme, wrapping around at the ends.
  const step = (by: number) => selectTheme(all[(all.findIndex((t) => t.id === theme.id) + by + all.length) % all.length].id);
  return (
    <span className="tp-theme tp-bar">
      <Button icon="paintbrush" onClick={() => setPanelOpen(true)}>Theme</Button>
      {mounted && (
        <>
          <Select value={theme.id} onChange={(e) => selectTheme(e.target.value)} aria-label="Theme">
            <optgroup label="Built-in">{builtInThemes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
            {themes.custom.length > 0 && <optgroup label="Yours">{themes.custom.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>}
          </Select>
          <ButtonGroup>
            <Button icon="chevronLeft" aria-label="Previous theme" onClick={() => step(-1)} />
            <Button icon="chevronRight" aria-label="Next theme" onClick={() => step(1)} />
          </ButtonGroup>
        </>
      )}
    </span>
  );
}

/** Theme editor: pick or create a theme, edit tokens section by section, export a tokens.css. Minimizes to a button. */
/** Tokens built from `name` whose override no longer references it, so editing `name` changes nothing. */
const pinned = (name: string, allTokens: TokenInfo[]) =>
  allTokens.filter((t) => t.refs.includes(name)).map((t) => t.name).filter((n) => {
    const o = getOverride(n);
    return o !== null && !o.includes(`var(${name})`);
  });

export function ThemePanel({ tokens, dark }: { tokens: TokenInfo[]; dark: string[] }) {
  const themes = useThemes();
  const open = usePanelOpen();
  const [section, setSectionState] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  // null: search closed. A string (even empty): the search field replaces the title.
  const [query, setQuery] = useState<string | null>(null);
  const setSection = (id: string | null) => (setSectionState(id), setShowAll(false));
  const [copied, setCopied] = useState(false);
  const [site, setSite] = useState<{ url: string; busy?: boolean; error?: string; notes?: string[] } | null>(null);
  useTokenVersion();
  const mounted = useMounted();
  const mode = mounted ? currentTheme() : "light";
  const theme = activeTheme(themes);
  // Base tokens only; font stacks count as base even though they reference the next/font variables.
  const base = tokens.filter((t) => !isDerived(t.value) || CHOICES[t.name] || FOLLOWERS.has(t.name));

  useEffect(() => {
    document.documentElement.dataset.panel = open ? "open" : "closed";
  }, [open]);

  if (!open) return null;

  const issues = mounted ? contrastIssues((t) => resolveToken(t).hex?.slice(0, 7) ?? null) : [];
  const current = [...SECTIONS, ...COMPONENTS].find((s) => s.id === section);
  const inSection = current ? tokens.filter((t) => sectionOf(t) === current) : [];
  // Collapsed: base tokens plus any derived one already edited, so a change never hides.
  const shown = showAll ? inSection : inSection.filter((t) => base.includes(t) || (mounted && getOverride(t.name) !== null));
  const hidden = inSection.length - inSection.filter((t) => base.includes(t)).length;
  const q = query?.trim().toLowerCase().replace(/^-+/, "");
  const found = q ? tokens.filter((t) => t.name.slice(2).includes(q)) : [];
  const nav = (list: Section[]) => (
    <CollapsibleGroup className="tp__sections" value={section} onChange={setSection}>
      {list.map((s) => {
        const count = tokens.filter((t) => sectionOf(t) === s && theme.tokens[t.name] !== undefined).length;
        return (
          <Collapsible key={s.id} value={s.id} icon={s.icon} title={<>{s.title} {count > 0 && <span className="tp__count">{count}</span>}</>}>
            {s === current ? (
              <div className="tp__acc-body">
                <TokenList tokens={shown} dark={dark} />
                {hidden > 0 && (
                  <Button size="sm" className="tp__more" icon={showAll ? "chevronUp" : "chevronDown"} onClick={() => setShowAll(!showAll)}>
                    {showAll ? "Show basic tokens only" : `Show ${hidden} derived tokens`}
                  </Button>
                )}
              </div>
            ) : null}
          </Collapsible>
        );
      })}
    </CollapsibleGroup>
  );
  const download = async () => {
    const url = URL.createObjectURL(new Blob([await exportCss(theme)], { type: "text/css" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `tokens-${theme.name.toLowerCase().replace(/\W+/g, "-")}.css` });
    a.click();
    URL.revokeObjectURL(url);
  };
  const importSite = async () => {
    if (!site?.url.trim()) return;
    setSite({ url: site.url, busy: true });
    try {
      const res = await fetch(`/api/site-theme?url=${encodeURIComponent(site.url.trim())}`);
      const data = await res.json();
      if (!res.ok) return setSite({ url: site.url, error: data.error ?? "Couldn't read that site." });
      importTheme(data.name, data.tokens);
      setSite({ url: "", notes: data.notes });
    } catch {
      setSite({ url: site.url, error: "Couldn't reach the importer." });
    }
  };
  const copy = async () => {
    await navigator.clipboard.writeText(await exportCss(theme));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <TokensContext.Provider value={tokens}>
    <ContrastContext.Provider value={issues}>
    <Drawer
      open
      modal={false}
      inset
      hideClose
      onClose={() => setPanelOpen(false)}
      aria-label="Theme editor"
      className="tp tp-theme"
      header={<div className="tp__header">
        {query !== null ? (
          <>
            <Input size="sm" icon="search" className="tp__grow" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQuery(null)} placeholder="Filter tokens by name" spellCheck={false} aria-label="Filter tokens by name" />
            <Button variant="ghost" size="sm" icon="x" onClick={() => setQuery(null)} aria-label="Close search" />
          </>
        ) : (
          <>
            <h2 className="tp__title">Theme</h2>
            <Button variant="ghost" size="sm" icon="search" onClick={() => setQuery("")} aria-label="Search tokens" />
          </>
        )}
        <Button variant="ghost" size="sm" icon={mode === "dark" ? "sun" : "moon"} onClick={() => setTheme(mode === "dark" ? "light" : "dark")} aria-label={mode === "dark" ? "Light mode" : "Dark mode"} />
        <Button variant="ghost" size="sm" icon="panelRightClose" onClick={() => setPanelOpen(false)} aria-label="Minimize theme editor" />
      </div>}
      footer={<>
        <Button variant="fill" color="primary" icon="download" className="tp__grow" onClick={download}>Download CSS</Button>
        <Button icon={copied ? "check" : "copy"} onClick={copy}>{copied ? "Copied" : "Copy"}</Button>
      </>}
    >
      <div className="tp__body">
        {q ? (
          found.length ? <TokenList tokens={found} dark={dark} /> : <p className="tp__hint">No tokens match “{query}”.</p>
        ) : (
          <>
            <div className="tp__card">
              <div className="tp__inline">
                <Select size="sm" className="tp__grow" value={theme.id} onChange={(e) => selectTheme(e.target.value)} aria-label="Theme">
                  <optgroup label="Built-in">{builtInThemes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
                  {themes.custom.length > 0 && <optgroup label="Yours">{themes.custom.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>}
                </Select>
                <Button variant="ghost" size="sm" icon="plus" onClick={createTheme} title="New theme from this one" aria-label="New theme" />
                <Button variant="ghost" size="sm" icon="globe" onClick={() => setSite(site ? null : { url: "" })} title="New theme from a website" aria-label="New theme from a website" aria-pressed={site !== null} />
                {!theme.builtIn && (
                  <Button variant="ghost" size="sm" icon="trash2" onClick={() => confirm(`Delete “${theme.name}”?`) && deleteTheme(theme.id)} aria-label="Delete theme" />
                )}
              </div>
              {site && (
                <form className="tp__inline" onSubmit={(e) => (e.preventDefault(), importSite())}>
                  <Input size="sm" className="tp__grow" autoFocus inputMode="url" placeholder="example.com" value={site.url} onChange={(e) => setSite({ url: e.target.value })} aria-label="Website to build a theme from" spellCheck={false} />
                  <Button size="sm" type="submit" disabled={site.busy || !site.url.trim()}>{site.busy ? "Reading…" : "Import"}</Button>
                </form>
              )}
              {site?.error && <p className="tp__hint" role="alert">{site.error}</p>}
              {site?.notes && <p className="tp__hint">Read {site.notes.length} values from the site: {site.notes.map((n) => n.split(":")[0].replace(/^--/, "")).join(", ")}. Fonts only show if they&apos;re installed or loaded in your app.</p>}
              {!theme.builtIn && <Input size="sm" value={theme.name} onChange={(e) => renameTheme(theme.id, e.target.value)} aria-label="Theme name" />}
              {Object.keys(theme.tokens).length > 0 && <p className="tp__hint">{Object.keys(theme.tokens).length} tokens changed from tokens.css</p>}
            </div>

            {mounted && <ContrastCheck issues={issues} mode={mode} />}

            <h3 className="tp__heading">Essentials</h3>
            {ESSENTIALS.map((n) => base.find((t) => t.name === n)).filter((t): t is TokenInfo => !!t).map((t) => <TokenControl key={t.name} token={t} dark={dark.includes(t.name)} />)}

            <h3 className="tp__heading">All tokens</h3>
            {nav(SECTIONS)}

            <h3 className="tp__heading">Components</h3>
            {nav(COMPONENTS)}
          </>
        )}
      </div>
    </Drawer>
    </ContrastContext.Provider>
    </TokensContext.Provider>
  );
}
