"use client";

import { useMemo, useState } from "react";
import { cx } from "./cx";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { ColorPicker, toHsl, type HSLA } from "./ColorPicker";
import { Input } from "./Input";
import { List, ListItem, ListSection, ListText } from "./List";
import { Popover } from "./Popover";
import { Segmented } from "./Segmented";
import { Swatch } from "./Swatch";
import { Table, type Column } from "./Table";
import { Text } from "./Text";
import { TextPair } from "./TextPair";
import { Tooltip } from "./Tooltip";
import { currentTheme, getOverride, isDerived, resetAllTokens, resetToken, resolveToken, setTheme, setToken, useMounted, useTokenVersion } from "@/docs/tokens";
import type { TokenInfo, TokenUsage } from "@/docs/css";

export type TokenExplorerProps = { tokens: TokenInfo[]; dark: Record<string, string>; usage: Record<string, TokenUsage> };

export const parseHsl = (v: string): HSLA | null => {
  const m = v.match(/^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%(?:\s*\/\s*([\d.]+))?\s*\)$/);
  return m ? { h: +m[1], s: +m[2], l: +m[3], a: m[4] === undefined ? 100 : Math.round(+m[4] * 100) } : null;
};

/** How many components and tokens use a token, opening a list of them. */
function UsedBy({ name, usage, onTokenClick }: { name: string; usage: TokenUsage; onTokenClick: () => void }) {
  const { components, tokens } = usage;
  const count = components.length + tokens.length;
  if (!count) return <Text as="span" size="sm" tone="subtle">Unused</Text>;
  return (
    <Popover
      align="end"
      width={280}
      panelLabel={`Used by, ${name}`}
      panelClassName="token-usage"
      trigger={(props) => <Button {...props} size="sm" variant="ghost" trailingIcon="chevronDown" aria-label={`${count} ${count === 1 ? "use" : "uses"} of ${name}`}>{count}</Button>}
      content={(close) => (
        <List>
          {components.length > 0 && (
            <ListSection title="Components" trailing={components.length}>
              {components.map((c) => c.href ? <ListItem key={c.name} label={c.name} href={c.href} /> : <ListText key={c.name}>{c.name}</ListText>)}
            </ListSection>
          )}
          {tokens.length > 0 && (
            <ListSection title="Tokens" trailing={tokens.length}>
              {tokens.map((t) => <ListItem key={t} label={<span className="token-table__code">{t}</span>} href={`#${t}`} onClick={() => { onTokenClick(); close(); }} />)}
            </ListSection>
          )}
        </List>
      )}
    />
  );
}

/** Every token, grouped, with what it derives from and what uses it. Edits apply to the whole page live. */
export function TokenExplorer({ tokens, dark, usage }: TokenExplorerProps) {
  const version = useTokenVersion();
  const [filter, setFilter] = useState("");
  const [show, setShow] = useState<"all" | "base" | "derived">("all");
  const mounted = useMounted();
  const theme = mounted ? currentTheme() : "light";

  // Client-only reads of computed styles and inline overrides, refreshed whenever a token changes.
  const { resolved, overrides } = useMemo(() => {
    if (!mounted) return { resolved: {} as Record<string, { value: string; hex: string | null }>, overrides: {} as Record<string, string> };
    return {
      resolved: Object.fromEntries(tokens.map((t) => [t.name, resolveToken(t.name)])),
      overrides: Object.fromEntries(tokens.map((t) => [t.name, getOverride(t.name) ?? ""]).filter(([, v]) => v)),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokens, version, mounted, theme]);

  const groups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const out: Record<string, TokenInfo[]> = {};
    for (const t of tokens) {
      if (q && !t.name.includes(q) && !t.value.toLowerCase().includes(q)) continue;
      const derived = isDerived(t.value);
      if (show === "base" && derived) continue;
      if (show === "derived" && !derived) continue;
      (out[t.group] ??= []).push(t);
    }
    return out;
  }, [tokens, filter, show]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");
  const changed = Object.keys(overrides).length;

  // In dark mode the dark block is in charge of these tokens; show its formula, not the light input.
  const isDarkRuled = (t: TokenInfo) => theme === "dark" && !!dark[t.name];
  const columns: Column<TokenInfo>[] = [
    {
      key: "name", header: "Token", width: 290,
      render: (t) => (
        <>
          <span className="row">
            <code id={t.name} className={cx("token-table__code", overrides[t.name] && "token-table__code--changed")}>{t.name}</code>
            {(isDerived(t.value) || isDarkRuled(t)) && <Tooltip content="Derived: computed from other tokens"><Badge variant="ghost">ƒ</Badge></Tooltip>}
          </span>
          {t.comment && <span className="token-table__comment">{t.comment}</span>}
        </>
      ),
    },
    {
      key: "value", header: "Value", width: 280, flex: true,
      render: (t) => {
        const darkRuled = isDarkRuled(t);
        const value = darkRuled ? dark[t.name] : (overrides[t.name] ?? t.value);
        const hsla = darkRuled ? null : parseHsl(value);
        return (
          <>
            <span className="row token-table__edit">
              {hsla ? (
                <ColorPicker size="sm" noAlpha value={hsla} onChange={(v) => setToken(t.name, toHsl(v))} label={value} />
              ) : darkRuled ? (
                <code className="token-table__code" title="Set by the dark-mode block">{value}</code>
              ) : (
                <Input size="sm" mono value={value} title={value} onChange={(e) => setToken(t.name, e.target.value)} aria-label={t.name} className="grow" />
              )}
              {overrides[t.name] && <Button size="sm" variant="ghost" icon="x" aria-label={`Reset ${t.name}`} onClick={() => resetToken(t.name)} />}
            </span>
            {dark[t.name] && !darkRuled && <span className="token-table__comment">dark: <code>{dark[t.name]}</code></span>}
            {darkRuled && <span className="token-table__comment">light: <code>{overrides[t.name] ?? t.value}</code></span>}
          </>
        );
      },
    },
    {
      key: "resolved", header: "Resolves to", width: 220,
      render: (t) => {
        const res = resolved[t.name];
        return (
          <span className="row">
            {res?.hex && <Swatch color={res.hex} size="sm" label="" />}
            <code className="token-table__code">{res?.hex ?? res?.value ?? "…"}</code>
          </span>
        );
      },
    },
    {
      key: "refs", header: "Derives from", width: 240,
      render: (t) => <span className="row">{t.refs.map((r) => <Badge key={r} variant="outline">{r}</Badge>)}</span>,
    },
    {
      key: "usage", header: "Used by", width: 100, align: "end",
      // A linked token may be filtered out of the table, so following the link clears the filters.
      render: (t) => <UsedBy name={t.name} usage={usage[t.name]} onTokenClick={() => { setFilter(""); setShow("all"); }} />,
    },
  ];

  return (
    <div className="token-explorer">
      <div className="row">
        <Input size="sm" icon="search" placeholder="Filter tokens…" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter tokens" />
        <Segmented size="sm" value={show} onChange={(v) => setShow(v as never)} items={[{ value: "all", label: "All" }, { value: "base", label: "Base" }, { value: "derived", label: "Derived" }]} />
        <Button size="sm" icon={theme === "dark" ? "sun" : "moon"} onClick={toggleTheme}>{theme === "dark" ? "Light" : "Dark"} mode</Button>
        <Button size="sm" variant="ghost" icon="x" disabled={!changed} onClick={resetAllTokens}>Reset{changed ? ` (${changed})` : ""}</Button>
      </div>
      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="token-group">
          <TextPair title={group} description={`${items.length} tokens`} titleAs="h2" />
          <Table columns={columns} rows={items} rowKey={(t) => t.name} editable={false} fill className="docs-table token-table" />
        </section>
      ))}
    </div>
  );
}
