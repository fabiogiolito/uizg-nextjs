"use client";

import { Children, Fragment, isValidElement, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactElement, type ReactNode } from "react";
import { cx } from "./cx";
import { useLabels } from "./Locale";

export type PaneProps = {
  /** Stable id, used for the stored sizes and to link the separator to the pane. */
  id?: string;
  /** Starting size as a percentage of the group. Panes without one share what is left. */
  defaultSize?: number;
  /** Size limits in pixels. */
  min?: number;
  max?: number;
  /** Can be collapsed to nothing: drag it below half its minimum, double-click its separator, or press Enter on it. */
  collapsible?: boolean;
  /** Controlled collapsed state, e.g. for a sidebar toggle in a TitleBar. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Names the pane for the separator next to it, e.g. "Sidebar". */
  label?: string;
  className?: string;
  children?: ReactNode;
};

/** One pane of a Panes group. Only meaningful as a direct child of Panes. */
export function Pane({ children }: PaneProps) {
  return <>{children}</>;
}

export type PanesProps = {
  /** horizontal lays panes out side by side, vertical stacks them. Nest a Panes in a Pane to mix both. */
  direction?: "horizontal" | "vertical";
  /** Persist sizes and collapsed panes in localStorage under this key. */
  storageKey?: string;
  className?: string;
  /** Pane children. */
  children: ReactNode;
};

const noop = () => () => {};
type Stored = { sizes: number[]; collapsed: boolean[] };
const STEP = 16;
const read = (key?: string): Stored | null => {
  if (!key) return null;
  try {
    return JSON.parse(localStorage.getItem(`panes:${key}`) ?? "null");
  } catch {
    return null;
  }
};

/** Sizes in percent from the panes' defaults: unset ones split whatever the set ones leave. */
const initialSizes = (panes: PaneProps[]) => {
  const set = panes.reduce((t, p) => t + (p.defaultSize ?? 0), 0);
  const unset = panes.filter((p) => p.defaultSize === undefined).length;
  return panes.map((p) => p.defaultSize ?? Math.max(0, 100 - set) / (unset || 1));
};

/**
 * Any number of resizable panes in a row or a column. Sizes are flex weights, so the group always
 * fills its container and min and max widths are enforced by layout; a collapsed pane gives its space
 * to the others in proportion. Each separator is a focusable role="separator" with its preceding
 * pane's size as aria-valuenow: arrows resize (Shift for bigger steps), Home and End jump to the
 * limits, Enter collapses and restores a collapsible neighbor.
 */
export function Panes({ direction = "horizontal", storageKey, className, children }: PanesProps) {
  const t = useLabels();
  const uid = useId();
  const ref = useRef<HTMLDivElement>(null);
  const panes = Children.toArray(children).filter(isValidElement) as ReactElement<PaneProps>[];
  const props = panes.map((p) => p.props);
  const [sizes, setSizes] = useState(() => initialSizes(props));
  const [collapsedState, setCollapsedState] = useState(() => props.map((p) => !!p.defaultCollapsed));
  const [dragging, setDragging] = useState(false);
  // Collapsing and restoring animate; drags and key steps apply at once so the next step measures the real size.
  const [animating, setAnimating] = useState(false);
  const collapsed = props.map((p, i) => p.collapsed ?? collapsedState[i] ?? false);
  // Read by drag handlers, which outlive the render they started in.
  const live = useRef(collapsed);
  useLayoutEffect(() => {
    live.current = collapsed;
  });
  const horizontal = direction === "horizontal";
  const paneId = (i: number) => `${uid}-${props[i].id ?? i}`;

  // Stored sizes load once on the client (the server render uses the defaults), and again for a new key.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [loadedKey, setLoadedKey] = useState<string>();
  if (mounted && storageKey && storageKey !== loadedKey) {
    setLoadedKey(storageKey);
    const stored = read(storageKey);
    if (stored?.sizes?.length === props.length) setSizes(stored.sizes);
    if (stored?.collapsed?.length === props.length) setCollapsedState(stored.collapsed);
  }

  const save = (next: Partial<Stored>) => {
    if (!storageKey) return;
    try {
      localStorage.setItem(`panes:${storageKey}`, JSON.stringify({ sizes, collapsed, ...next }));
    } catch {}
  };
  const setCollapsed = (i: number, value: boolean) => {
    if (live.current[i] === value) return;
    const next = live.current.map((c, j) => (j === i ? value : c));
    live.current = next;
    setAnimating(true);
    setCollapsedState(next);
    props[i].onCollapsedChange?.(value);
    save({ collapsed: next });
  };

  /** Rendered pixel sizes along the axis, read from the DOM so min, max and collapsed panes are accounted for. */
  const measure = () =>
    Array.from(ref.current?.querySelectorAll<HTMLElement>(`:scope > .panes__pane`) ?? []).map((el) => {
      const r = el.getBoundingClientRect();
      return horizontal ? r.width : r.height;
    });
  const clamp = (i: number, px: number) => Math.min(props[i].max ?? Infinity, Math.max(props[i].min ?? 0, px));

  /**
   * Moves separator i (between panes i and i + 1) by delta pixels. Only those two panes change; the
   * rest keep their measured size. Pulling a collapsible pane under half its minimum collapses it,
   * and pulling a collapsed one open restores it.
   */
  const resize = (i: number, delta: number, base = measure()) => {
    const pair = base[i] + base[i + 1];
    let a = base[i] + delta;
    for (const [k, raw] of [[i, a], [i + 1, pair - a]] as const) {
      if (!props[k].collapsible) continue;
      const shut = raw < (props[k].min ?? 0) / 2;
      setCollapsed(k, shut);
      if (shut) return;
    }
    a = clamp(i, a);
    a = pair - clamp(i + 1, pair - a);
    const next = base.map((px, k) => (k === i ? a : k === i + 1 ? pair - a : px));
    const total = next.reduce((t, px) => t + px, 0) || 1;
    // Collapsed panes keep their stored size, so they come back where they were.
    const pct = next.map((px, k) => (live.current[k] ? sizes[k] : (px / total) * 100));
    setSizes(pct);
    return pct;
  };

  const rtl = () => !!ref.current && getComputedStyle(ref.current).direction === "rtl";
  const onPointerDown = (i: number, e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).focus();
    setDragging(true);
    const start = horizontal ? e.clientX : e.clientY;
    const flip = horizontal && rtl() ? -1 : 1;
    const base = measure();
    let last = sizes;
    const move = (ev: globalThis.PointerEvent) => {
      last = resize(i, ((horizontal ? ev.clientX : ev.clientY) - start) * flip, base) ?? last;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDragging(false);
      save({ sizes: last });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  /** The neighbor a separator collapses: the one before it if it can, otherwise the one after. */
  const collapsibleSide = (i: number) => (props[i].collapsible ? i : props[i + 1].collapsible ? i + 1 : -1);
  const toggle = (i: number) => {
    const k = collapsibleSide(i);
    if (k >= 0) setCollapsed(k, !collapsed[k]);
  };

  const onKeyDown = (i: number, e: KeyboardEvent) => {
    const grow = horizontal ? (rtl() ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
    const shrink = horizontal ? (rtl() ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
    const base = measure();
    const step = e.shiftKey ? STEP * 4 : STEP;
    let delta: number | null = null;
    if (e.key === grow) delta = step;
    else if (e.key === shrink) delta = -step;
    else if (e.key === "Home") delta = (props[i].min ?? 0) - base[i];
    else if (e.key === "End") delta = Math.min(props[i].max ?? Infinity, base[i] + base[i + 1] - (props[i + 1].min ?? 0)) - base[i];
    else if (e.key === "Enter") {
      e.preventDefault();
      return toggle(i);
    }
    if (delta === null) return;
    e.preventDefault();
    // A collapsed pane opens again with the first key that grows it, at its minimum or more.
    if (collapsed[i] && delta > 0) return setCollapsed(i, false);
    if (collapsed[i + 1] && delta < 0) return setCollapsed(i + 1, false);
    // Keys never collapse a pane; only Enter, double-click and dragging do.
    const floor = (k: number) => props[k].min ?? 0;
    const d = Math.max(floor(i) - base[i], Math.min(base[i + 1] - floor(i + 1), delta));
    save({ sizes: resize(i, d, base) ?? sizes });
  };

  const total = sizes.reduce((t, s, k) => t + (collapsed[k] ? 0 : s), 0) || 100;

  return (
    <div
      ref={ref}
      className={cx("panes", `panes--${direction}`, dragging && "panes--dragging", animating && "panes--animating", className)}
      onTransitionEnd={(e) => {
        if ((e.target as HTMLElement).parentElement === e.currentTarget) setAnimating(false);
      }}
    >
      {panes.map((pane, i) => {
        const p = pane.props;
        const style = { flexGrow: collapsed[i] ? 0 : sizes[i], minWidth: horizontal && !collapsed[i] ? p.min : undefined, maxWidth: horizontal ? p.max : undefined, minHeight: !horizontal && !collapsed[i] ? p.min : undefined, maxHeight: !horizontal ? p.max : undefined } as CSSProperties;
        return (
          <Fragment key={pane.key ?? i}>
            {i > 0 && (
              <div
                role="separator"
                tabIndex={0}
                aria-orientation={horizontal ? "vertical" : "horizontal"}
                aria-controls={paneId(i - 1)}
                aria-label={props[i - 1].label ? t.resizePane(props[i - 1].label!) : undefined}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(collapsed[i - 1] ? 0 : (sizes[i - 1] / total) * 100)}
                className="panes__separator"
                onPointerDown={(e) => onPointerDown(i - 1, e)}
                onDoubleClick={() => toggle(i - 1)}
                onKeyDown={(e) => onKeyDown(i - 1, e)}
              />
            )}
            <div id={paneId(i)} className={cx("panes__pane", collapsed[i] && "panes__pane--collapsed", p.className)} style={style} inert={collapsed[i]} aria-label={p.label} role={p.label ? "region" : undefined}>
              {p.children}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
