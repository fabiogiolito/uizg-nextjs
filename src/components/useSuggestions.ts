"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { IconType } from "./Icon";

export type Option = {
  value: string;
  label: string;
  description?: ReactNode;
  icon?: IconType;
  /** Shown at the end of the row, e.g. a code. */
  trailing?: ReactNode;
  /** Extra text the query matches besides the label. */
  keywords?: string;
  disabled?: boolean;
};

export type SuggestionSource = {
  /** Fixed list, filtered by label as the user types. */
  options?: Option[];
  /** Async source, called with the query after a short debounce. Replaces `options` results. */
  loadOptions?: (query: string) => Promise<Option[]>;
  /** Show suggestions as soon as the input is focused, even with an empty query. */
  openOnFocus?: boolean;
  /** Offer a "Create …" item for a query that matches nothing. */
  allowCreate?: boolean;
  /** Minimum query length before async loading starts. */
  minQuery?: number;
};

const supportsAnchor = typeof CSS !== "undefined" && CSS.supports("anchor-name", "--a");

/**
 * Shared state for Autocomplete, TokenInput and mentions: query, filtered or loaded results, loading, open, active item.
 * `scope` names the source when it can change (a mention trigger), so results loaded for one never show for another.
 * `startInactive` leaves every item inactive (-1) until an arrow key is pressed, instead of starting on the first.
 */
export function useSuggestions({ options, loadOptions, openOnFocus, allowCreate, minQuery = 1, startInactive }: SuggestionSource & { startInactive?: boolean }, scope = "") {
  const rest = startInactive ? -1 : 0;
  const [query, setQueryState] = useState("");
  const [open, setOpen] = useState(false);
  // Async results are stored with the query they answer, so "loading" is derived: the current query has no answer yet.
  const [loaded, setLoaded] = useState<{ scope: string; query: string; options: Option[] } | null>(null);
  const [activeState, setActive] = useState(rest);
  const requestRef = useRef(0);

  const setQuery = (q: string) => {
    setQueryState(q);
    setActive(rest);
  };

  const wantsLoad = !!loadOptions && open && query.length >= minQuery;
  const answer = loaded?.scope === scope && loaded.query === query ? loaded.options : undefined;
  const loading = wantsLoad && !answer;

  // Debounced fetch; state is only set inside the async callback, and stale responses are ignored.
  useEffect(() => {
    if (!wantsLoad || !loading) return;
    const id = ++requestRef.current;
    const t = setTimeout(() => {
      loadOptions!(query).then((result) => {
        if (requestRef.current === id) setLoaded({ scope, query, options: result });
      });
    }, 200);
    return () => clearTimeout(t);
  }, [wantsLoad, loading, scope, query, loadOptions]);

  const q = query.trim().toLowerCase();
  const results = loadOptions
    ? (query.length >= minQuery ? answer ?? [] : [])
    : (options ?? []).filter((o) => !q || `${o.label} ${o.keywords ?? ""}`.toLowerCase().includes(q));
  const exact = results.some((o) => o.label.toLowerCase() === q);
  const canCreate = !!allowCreate && q.length > 0 && !exact;
  const count = results.length + (canCreate ? 1 : 0);
  const active = count ? Math.min(activeState, count - 1) : rest;
  const shouldShow = open && (q.length > 0 || openOnFocus || loading) && (count > 0 || loading || q.length > 0);

  return {
    query, setQuery, open, setOpen, loading, results, canCreate, count, active, setActive, shouldShow,
    // With nothing active, down goes to the first item and up to the last.
    move: (delta: number) => setActive(!count ? rest : active < 0 ? (delta > 0 ? 0 : count - 1) : (active + delta + count) % count),
  };
}

/** Anchors a popover menu to an element with CSS anchor positioning, measuring as a fallback. */
export function useAnchoredMenu(open: boolean, anchorRef: React.RefObject<HTMLElement | null>) {
  const id = useId();
  const anchorName = `--anchor-${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const menuRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState<CSSProperties>();

  useLayoutEffect(() => {
    const el = menuRef.current;
    if (!open || !el) return;
    if (!el.matches(":popover-open")) el.showPopover();
    if (supportsAnchor) return;
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const height = el.getBoundingClientRect().height;
    const below = rect.bottom + 4 + height <= window.innerHeight;
    setFallback({ left: rect.left, width: rect.width, top: below ? rect.bottom + 4 : rect.top - 4 - height });
  }, [open, anchorRef]);

  return {
    menuRef,
    anchorStyle: { anchorName } as CSSProperties,
    menuStyle: { ...fallback, positionAnchor: anchorName } as CSSProperties,
  };
}
