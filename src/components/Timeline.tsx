"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "./Button";
import { useHydrated, useLocale } from "./Calendar";
import { cx } from "./cx";
import { addDays, dayKey, localeWeekend, localeWeekStart, startOfDay, startOfWeek } from "./dates";
import { Icon } from "./Icon";
import { navItems, navTarget } from "./keyboard";
import { Segmented } from "./Segmented";
import { Text } from "./Text";
import { daysBetween, endOf, shiftDays, shiftDependents, type Schedulable } from "./timelineSchedule";

export type TimelineView = "week" | "3weeks" | "month";
/** One of the theme's colors, or any CSS color, e.g. "var(--chart-2)". */
export type TimelineColor = "default" | "primary" | "success" | "warning" | "danger" | (string & {});

/** start and end are placed by day. end is exclusive: midnight on the 5th means the 4th is the last day. */
export type TimelineItem<T = unknown> = Schedulable & {
  label: string;
  /** Id of the group it is listed under. */
  group?: string;
  /** Defaults to its group's color. */
  color?: TimelineColor;
  /** 0 to 100. */
  progress?: number;
  done?: boolean;
  /** Marks it late: counted from its last day, or from due. false never does. */
  overdue?: boolean;
  /** The day it has to be finished by. Past it, the item shows as late until it is done. */
  due?: Date;
  /** Content at the end of the row label, e.g. an Avatar. */
  trailing?: ReactNode;
  /** Anything of yours, passed back in onChange and onItemClick. */
  data?: T;
};

export type TimelineGroup = { id: string; label: string; /** Defaults to the chart palette, in order. */ color?: TimelineColor };

export type TimelineProps<T = unknown> = {
  items: TimelineItem<T>[];
  /** Collapsible headings, in order. Items without one of these groups come first, under no heading. */
  groups?: TimelineGroup[];
  /** How many days fit the width: one week, three (the current one in the middle) or five. */
  view?: TimelineView;
  defaultView?: TimelineView;
  onViewChange?: (view: TimelineView) => void;
  /** The day to scroll to; the view around it is shown. */
  date?: Date;
  defaultDate?: Date;
  /** Called by Today, previous, next and a change of view, not while scrolling. */
  onDateChange?: (date: Date) => void;
  /** Lets items be moved and resized. Receives all the items with the change applied, and the ones that changed. */
  onChange?: (items: TimelineItem<T>[], changed: TimelineItem<T>[]) => void;
  onItemClick?: (item: TimelineItem<T>) => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons after the date controls. */
  actions?: ReactNode;
  /** Header of the label column. */
  rowHeader?: string;
  /** 0 is Sunday. Defaults to the locale's first day of the week. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale for dates. Defaults to the browser's. */
  locale?: string;
  /** Accessible name when there's no title. */
  label?: string;
  className?: string;
};

/** Days that fit the width, how many of them come before the current week, and how far previous and next go. */
const VIEWS: Record<TimelineView, { label: string; days: number; lead: number; step: number }> = {
  week: { label: "Week", days: 7, lead: 0, step: 7 },
  "3weeks": { label: "3 weeks", days: 21, lead: 7, step: 21 },
  month: { label: "Month", days: 35, lead: 7, step: 28 },
};
const viewItems = Object.entries(VIEWS).map(([value, { label }]) => ({ value, label }));
const LONG_PRESS = 400;
const EDGE = 40; // dragging this close to an edge of the frame scrolls it
const NAMED = ["primary", "success", "warning", "danger"];
const cssColor = (c: TimelineColor) => (c === "default" ? "var(--color-text-muted)" : NAMED.includes(c) ? `var(--color-${c})` : c);

const everyMinute = (tick: () => void) => {
  const timer = setInterval(tick, 60000);
  return () => clearInterval(timer);
};
/** Midnight today, re-rendering when the day changes. */
const useToday = () => new Date(useSyncExternalStore(everyMinute, () => startOfDay(new Date()).getTime(), () => 0));

/** Days covered: 0 for a milestone, else at least 1. An end after midnight takes that day too. */
const lengthOf = (item: Schedulable) => {
  const end = endOf(item);
  return end > item.start ? Math.max(1, daysBetween(item.start, end) + (end > startOfDay(end) ? 1 : 0)) : 0;
};

type Mode = "move" | "start" | "end";
type Change = { id: string; mode: Mode; days: number };

/** The items with one moved or resized by some days, and its dependents pushed if it now ends later. */
function applyChange<T>(items: TimelineItem<T>[], { id, mode, days }: Change) {
  const item = items.find((i) => i.id === id);
  if (!item) return items;
  const length = lengthOf(item);
  if (mode === "start") days = Math.min(days, length - 1);
  if (mode === "end") days = Math.max(days, 1 - length);
  if (!days || (mode !== "move" && !length)) return items;
  const next = { ...item, start: mode === "end" ? item.start : shiftDays(item.start, days), end: item.end && mode !== "start" ? shiftDays(item.end, days) : item.end };
  const changed = items.map((i) => (i === item ? next : i));
  return endOf(next) > endOf(item) ? shiftDependents(changed, id) : changed;
}

/** An SVG path through right-angled points, with rounded corners and an arrowhead at the end. */
function arrowPath(points: [number, number][]) {
  const p = points.filter((a, i) => !i || a[0] !== points[i - 1][0] || a[1] !== points[i - 1][1]);
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [[ax, ay], [bx, by], [nx, ny]] = [p[i - 1], p[i], p[i + 1]];
    const r = Math.min(5, Math.hypot(bx - ax, by - ay) / 2, Math.hypot(nx - bx, ny - by) / 2);
    d += `L${bx - Math.sign(bx - ax) * r},${by - Math.sign(by - ay) * r}Q${bx},${by} ${bx + Math.sign(nx - bx) * r},${by + Math.sign(ny - by) * r}`;
  }
  const [x, y] = p[p.length - 1];
  const back = y - Math.sign(y - p[p.length - 2][1]) * 4;
  return `${d}L${x},${y}M${x - 4},${back}L${x},${y}L${x + 4},${back}`;
}

/** What the arrows and labels need from the layout, in px. */
type Layout = { day: number; bar: number; rows: Record<string, { y: number; height: number; text: number }> };

/**
 * Items as bars on a day axis, one row each, with groups, milestones and dependencies. With onChange,
 * a bar can be dragged to move it and by its edges to resize it (after a long press on touch), or with
 * Alt+Arrow and Alt+Shift+Arrow; items that depend on it are pushed along. The rows are one Tab stop.
 * Rendered in the browser only, since what it shows depends on the reader's clock and time zone.
 */
export function Timeline<T = unknown>({ items, groups, view: viewProp, defaultView = "3weeks", onViewChange, date: dateProp, defaultDate, onDateChange, onChange, onItemClick, title, description, actions, rowHeader = "Item", weekStartsOn, locale: localeProp, label = "Timeline", className }: TimelineProps<T>) {
  const [viewState, setViewState] = useState(defaultView);
  const view = viewProp ?? viewState;
  const [dateState, setDateState] = useState(() => defaultDate ?? new Date());
  const [jump, setJump] = useState(0); // scrolls to the date again, even when it stayed the same
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null); // the row holding the Tab stop
  const [drag, setDrag] = useState<Change | null>(null);
  const [message, setMessage] = useState("");
  const [layout, setLayout] = useState<Layout | null>(null);
  const locale = useLocale(localeProp);
  const hydrated = useHydrated();
  const today = useToday();
  const titleId = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const press = useRef<{ mode: Mode; id: string; bar: HTMLElement; pointer: number; x: number; y: number; at: number; scroll: number; timer?: ReturnType<typeof setTimeout>; active: boolean } | null>(null);
  const swallowClick = useRef(false);

  const { days: fit, lead, step } = VIEWS[view];
  const weekStart = weekStartsOn ?? localeWeekStart(locale);
  const windowStart = addDays(startOfWeek(dateProp ?? dateState, weekStart), -lead);
  const shown = drag ? applyChange(items, drag) : items;

  // The axis: every week with an item or in view, and one more on each side. Its start waits for the
  // drop while dragging, so the days don't slide under the pointer.
  // ponytail: every day is in the DOM; draw only the days in view if ranges run to several years.
  const first = startOfWeek(items.reduce((min, i) => (i.start < min ? i.start : min), windowStart), weekStart);
  const origin = addDays(first, -7);
  const last = shown.reduce((max, i) => (endOf(i) > max ? endOf(i) : max), addDays(windowStart, fit));
  const weeks = Math.ceil((daysBetween(origin, last) + 1) / 7) + 1;
  const count = weeks * 7;
  const originTime = origin.getTime();
  const windowTime = windowStart.getTime();

  const known = new Set(groups?.map((g) => g.id));
  const loose = shown.filter((i) => !i.group || !known.has(i.group));
  const sections = [
    ...(loose.length ? [{ group: null, color: "var(--chart-1)", list: loose }] : []),
    ...(groups ?? []).map((group, i) => ({ group, color: cssColor(group.color ?? `var(--chart-${(i % 8) + 1})`), list: shown.filter((item) => item.group === group.id) })),
  ];
  const isOpen = (id: string) => !collapsed.includes(id);
  const visible = sections.flatMap((s) => (!s.group || isOpen(s.group.id) ? s.list : []));
  const navIds = sections.flatMap((s) => [...(s.group ? [`group:${s.group.id}`] : []), ...(!s.group || isOpen(s.group.id) ? s.list.map((i) => `item:${i.id}`) : [])]);
  const tabStop = current && navIds.includes(current) ? current : navIds[0];

  const dayWidth = () => (bodyRef.current ? bodyRef.current.querySelector(".timeline__columns")!.getBoundingClientRect().width / count : 0);
  const forward = () => (frameRef.current && getComputedStyle(frameRef.current).direction === "rtl" ? -1 : 1);

  // Keeps what is in view in place when the axis starts on another day, or the days change width.
  const scrolled = useRef({ origin: originTime, view, day: 0 });
  useLayoutEffect(() => {
    const was = scrolled.current;
    if (!hydrated || !was.day || was.origin === originTime) return;
    frameRef.current!.scrollLeft += forward() * daysBetween(new Date(originTime), new Date(was.origin)) * was.day;
    was.origin = originTime;
  }, [hydrated, originTime]);

  // Scrolls to the current date: at once at first and when zooming, smoothly from one date to another.
  useLayoutEffect(() => {
    if (!hydrated) return;
    const was = scrolled.current;
    const smooth = was.day > 0 && was.view === view && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrolled.current = { origin: originTime, view, day: dayWidth() };
    frameRef.current!.scrollTo({ left: forward() * daysBetween(new Date(originTime), new Date(windowTime)) * scrolled.current.day, behavior: smooth ? "smooth" : "instant" });
    // Only a new date or view scrolls; the axis growing is handled above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, windowTime, view, jump]);

  // Sizes the arrows and the labels that don't fit their bar depend on.
  const rowKey = visible.map((i) => i.id).join("\n");
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const observer = new ResizeObserver(() => {
      const day = body.querySelector(".timeline__columns")!.getBoundingClientRect().width / body.querySelectorAll(".timeline__column").length;
      const was = scrolled.current;
      if (was.day && Math.abs(was.day - day) > 0.01) frameRef.current!.scrollLeft *= day / was.day;
      was.day = day;
      const rows: Layout["rows"] = {};
      let bar = 0;
      for (const row of body.querySelectorAll<HTMLElement>("[data-row]")) {
        const el = row.querySelector<HTMLElement>(".timeline__bar")!;
        const parts = Array.from(el.querySelectorAll<HTMLElement>(".timeline__dot, .timeline__label, .timeline__meta"));
        const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
        bar = el.offsetHeight;
        // A gap between the parts and around them.
        rows[row.dataset.row!] = { y: row.offsetTop + row.offsetHeight / 2, height: row.offsetHeight, text: parts.reduce((sum, p) => sum + p.offsetWidth, gap * (parts.length + 1)) };
      }
      setLayout({ day, bar, rows });
    });
    observer.observe(body);
    body.querySelectorAll(".timeline__label, .timeline__meta").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [hydrated, rowKey]);

  const endPress = () => {
    clearTimeout(press.current?.timer);
    press.current = null;
    setDrag(null);
  };
  /** Follows the pointer, in whole days. */
  const track = (x: number) => {
    const p = press.current;
    if (!p) return;
    p.at = x;
    const moved = x - p.x + frameRef.current!.scrollLeft - p.scroll;
    const days = Math.round((forward() * moved) / scrolled.current.day) || 0;
    setDrag((d) => (d?.id === p.id && d.mode === p.mode && d.days === days ? d : { id: p.id, mode: p.mode, days }));
  };
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    // Escape is for the drag, not for a dialog around the timeline.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      endPress();
    };
    // Held near an edge of the frame, it keeps scrolling that way.
    const timer = setInterval(() => {
      const frame = frameRef.current;
      const p = press.current;
      if (!frame || !p) return;
      const box = frame.getBoundingClientRect();
      const labels = frame.querySelector<HTMLElement>(".timeline__corner")!.offsetWidth;
      const rtl = forward() < 0;
      const left = box.left + (rtl ? 0 : labels);
      const right = box.right - (rtl ? labels : 0);
      const by = p.at < left + EDGE ? -8 : p.at > right - EDGE ? 8 : 0;
      // Not from where it was picked up, only once the pointer heads for that edge.
      if (!by || Math.sign(p.at - p.x) !== Math.sign(by)) return;
      frame.scrollLeft += by;
      track(p.at);
    }, 16);
    window.addEventListener("keydown", onKey, true);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", onKey, true);
    };
    // track only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  // Once a long press picked an item up, the finger moves it instead of scrolling. React's own
  // touch listeners are passive, so this one is added by hand.
  useEffect(() => {
    const frame = frameRef.current;
    const onTouchMove = (e: TouchEvent) => press.current?.active && e.cancelable && e.preventDefault();
    frame?.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => frame?.removeEventListener("touchmove", onTouchMove);
  }, [hydrated]);

  if (!hydrated) return <div className={cx("timeline", "timeline--pending", className)} style={{ "--timeline-rows": items.length + (groups?.length ?? 0) } as CSSProperties} />;

  const setDate = (d: Date) => {
    setDateState(d);
    setJump((n) => n + 1);
    onDateChange?.(d);
  };
  /** The date whose view is what is scrolled into view now. */
  const inView = () => addDays(origin, Math.round(Math.abs(frameRef.current!.scrollLeft) / dayWidth()) + lead);

  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
  const dates = format({ month: "short", day: "numeric" });
  const fullDates = format({ dateStyle: "medium" });
  const monthName = format({ month: "long", year: "numeric" });
  const weekday = format({ weekday: "narrow" });
  const number = new Intl.NumberFormat(locale);
  const inDays = (n: number, unitDisplay: "narrow" | "long") => new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay }).format(n);
  const weekend = localeWeekend(locale);
  const columns = Array.from({ length: count }, (_, i) => addDays(origin, i));
  const todayAt = daysBetween(origin, today);
  /** Intl adds the years to a range across New Year, which a week has no room for. */
  const weekRange = (a: Date, b: Date) => (a.getFullYear() === b.getFullYear() ? dates.formatRange(a, b) : `${dates.format(a)} – ${dates.format(b)}`);
  const isWeekend = (d: Date) => weekend.includes(d.getDay());

  const lastDay = (item: TimelineItem<T>) => shiftDays(item.start, Math.max(0, lengthOf(item) - 1));
  /** Days past due, 0 when marked late without any, null when not late. */
  const lateBy = (item: TimelineItem<T>) => {
    if (item.done || item.overdue === false) return null;
    const end = lastDay(item);
    const due = item.due ?? (item.overdue ? end : null);
    const late = due ? Math.max(daysBetween(due, end), daysBetween(due, today)) : 0;
    return late > 0 ? late : item.overdue ? 0 : null;
  };
  const span = (item: TimelineItem<T>, f = fullDates) => (lengthOf(item) ? f.formatRange(item.start, lastDay(item)) : f.format(item.start));
  const describe = (item: TimelineItem<T>) => {
    const late = lateBy(item);
    const after = item.dependsOn?.map((id) => items.find((i) => i.id === id)?.label).filter(Boolean);
    return [
      item.label, lengthOf(item) ? "" : "milestone", span(item), lengthOf(item) ? inDays(lengthOf(item), "long") : "",
      item.done ? "done" : item.progress !== undefined ? `${number.format(Math.round(item.progress))}% complete` : "",
      late === null ? "" : late ? `${inDays(late, "long")} late` : "late", after?.length ? `after ${after.join(" and ")}` : "",
    ].filter(Boolean).join(", ");
  };

  const commit = (change: Change) => {
    const next = applyChange(items, change);
    const changed = next.filter((item, i) => item !== items[i]);
    if (!changed.length) return;
    onChange?.(next, changed);
    const pushed = changed.length - 1;
    setMessage(`${span(changed.find((i) => i.id === change.id)!)}${pushed ? `. ${pushed} dependent ${pushed === 1 ? "item" : "items"} moved` : ""}`);
  };

  const pickUp = () => {
    const p = press.current;
    if (!p) return;
    p.active = true;
    swallowClick.current = true;
    try { p.bar.setPointerCapture(p.pointer); } catch {} // the pointer may be gone by the time a long press ends
    setDrag({ id: p.id, mode: p.mode, days: 0 });
  };
  const dragProps = (id: string) => onChange && {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !e.isPrimary || press.current) return;
      swallowClick.current = false;
      const mode = ((e.target as HTMLElement).closest<HTMLElement>("[data-edge]")?.dataset.edge ?? "move") as Mode;
      press.current = { mode, id, bar: e.currentTarget, pointer: e.pointerId, x: e.clientX, y: e.clientY, at: e.clientX, scroll: frameRef.current!.scrollLeft, active: false };
      if (e.pointerType === "touch") press.current.timer = setTimeout(pickUp, LONG_PRESS);
      else e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      if (!p || p.pointer !== e.pointerId) return;
      if (!p.active) {
        const far = Math.hypot(e.clientX - p.x, e.clientY - p.y);
        if (e.pointerType === "touch") {
          if (far > 8) endPress(); // a scroll, not a long press
          return;
        }
        if (far < 4) return;
        pickUp();
      }
      track(e.clientX);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      if (press.current?.pointer !== e.pointerId) return;
      if (press.current.active && drag) commit(drag);
      endPress();
    },
    onPointerCancel: endPress,
    onLostPointerCapture: () => press.current?.active && endPress(),
    // A long press would also open the browser's menu.
    onContextMenu: (e: { preventDefault: () => void }) => press.current && e.preventDefault(),
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const id = target.closest<HTMLElement>("[data-nav]")?.dataset.nav;
    if (!id) return;
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      if (!onChange || dragging || !id.startsWith("item:")) return;
      e.preventDefault(); // Alt+Left is also the browser's Back
      // Rendered right away, so the bar can be scrolled to where it is now.
      flushSync(() => commit({ id: id.slice(5), mode: e.shiftKey ? "end" : "move", days: (e.key === "ArrowRight" ? 1 : -1) * forward() }));
      target.scrollIntoView({ block: "nearest", inline: "nearest" });
      return;
    }
    const next = navTarget(e, navItems(e.currentTarget, "[data-nav]"), "vertical");
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  const day = layout?.day ?? 0;
  /** Whether the label goes after the bar because it doesn't fit inside. */
  const isOutside = (item: TimelineItem<T>) => !lengthOf(item) || (!!layout?.rows[item.id] && lengthOf(item) * day < layout.rows[item.id].text);

  const arrows = !layout ? [] : visible.flatMap((to) => (to.dependsOn ?? []).flatMap((id) => {
    const from = visible.find((i) => i.id === id);
    const a = from && layout.rows[from.id];
    const b = layout.rows[to.id];
    if (!a || !b || from === to) return [];
    const half = layout.bar / 2;
    const inset = Math.min(half, day / 2); // how far inside a bar's ends arrows leave and arrive
    const down = Math.sign(b.y - a.y);
    const startX = daysBetween(origin, from.start) * day;
    const length = lengthOf(from) * day;
    const targetX = (daysBetween(origin, to.start) + (lengthOf(to) ? 0 : 0.5)) * day + (lengthOf(to) ? inset : 0);
    const target: [number, number] = [targetX, b.y - down * (half + 1)];
    const endX = startX + length;
    // From the end of the bar, unless its label is there or the dependent starts before that. Then
    // from its underside, running between the rows.
    if (length && !isOutside(from) && targetX > endX + 4) return [{ key: `${id}>${to.id}`, d: arrowPath([[endX - 1, a.y], [targetX, a.y], target]) }];
    const x = length ? Math.max(startX + inset, Math.min(targetX, endX - inset)) : startX + day / 2;
    const lane = a.y + (down * (a.height + 1)) / 2;
    return [{ key: `${id}>${to.id}`, d: arrowPath([[x, a.y + down * half], [x, lane], [targetX, lane], target]) }];
  }));

  const row = (item: TimelineItem<T>, groupColor: string) => {
    const length = lengthOf(item);
    const late = lateBy(item);
    const outside = isOutside(item);
    const meta = late !== null ? (late ? `${inDays(late, "narrow")} late` : "Late") : item.done ? <Icon name="check" /> : length ? inDays(length, "narrow") : dates.format(item.start);
    const progress = Math.min(100, Math.max(0, item.progress ?? 0));
    return (
      <div key={item.id} role="row" data-row={item.id} className={cx("timeline__row", item.done && "timeline__row--done")}>
        <div role="rowheader" className="timeline__name">
          <span className="timeline__name-label" title={item.label}>{item.label}</span>
          {item.trailing}
        </div>
        <div role="gridcell" className="timeline__track">
          <button
            type="button"
            data-nav={`item:${item.id}`}
            tabIndex={tabStop === `item:${item.id}` ? 0 : -1}
            aria-label={describe(item)}
            aria-keyshortcuts={onChange ? `Alt+ArrowLeft Alt+ArrowRight${length ? " Alt+Shift+ArrowLeft Alt+Shift+ArrowRight" : ""}` : undefined}
            className={cx("timeline__bar", !length && "timeline__bar--milestone", outside && "timeline__bar--outside", item.done && "timeline__bar--done", late !== null && "timeline__bar--late", onChange && "timeline__bar--movable", drag?.id === item.id && `timeline__bar--dragging timeline__bar--${drag.mode}`)}
            style={{ "--timeline-at": daysBetween(origin, item.start), "--timeline-length": length || 1, "--timeline-accent": item.color ? cssColor(item.color) : groupColor } as CSSProperties}
            onFocus={() => setCurrent(`item:${item.id}`)}
            onClick={(e) => {
              // The click that ends a drag is not one; Enter and Space (no detail) always are.
              if (swallowClick.current && e.detail) return;
              onItemClick?.(item);
            }}
            {...dragProps(item.id)}
          >
            {length > 0 && progress > 0 && !item.done && <span className="timeline__progress" style={{ "--timeline-progress": `${progress}%` } as CSSProperties} />}
            {length > 0 ? <span className="timeline__dot" /> : <span className="timeline__diamond" />}
            <span className="timeline__text">
              <span className="timeline__label">{item.label}</span>
              <span className="timeline__meta">{meta}</span>
            </span>
            {onChange && length > 0 && <><span data-edge="start" className="timeline__edge" /><span data-edge="end" className="timeline__edge timeline__edge--end" /></>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={cx("timeline", className)}>
      <div className="timeline__header">
        <div className="timeline__heading">
          {title && <Text as="div" id={titleId} size="lg" weight="medium">{title}</Text>}
          {description && <Text as="div" size="sm" tone="muted">{description}</Text>}
        </div>
        <Segmented
          aria-label="View"
          items={viewItems}
          value={view}
          onChange={(v) => {
            // Zooms around the middle of what is in view, which may have been scrolled.
            setDate(inView());
            setViewState(v as TimelineView);
            onViewChange?.(v as TimelineView);
          }}
        />
        <div className="timeline__nav">
          <Button variant="ghost" icon="chevronLeft" aria-label="Previous dates" onClick={() => setDate(addDays(inView(), -step))} />
          <Button onClick={() => setDate(startOfDay(new Date()))}>Today</Button>
          <Button variant="ghost" icon="chevronRight" aria-label="Next dates" onClick={() => setDate(addDays(inView(), step))} />
        </div>
        {actions}
      </div>
      <div ref={frameRef} className="timeline__frame">
        <div role="grid" aria-label={title ? undefined : label} aria-labelledby={title ? titleId : undefined} className="timeline__grid" style={{ "--timeline-fit": fit, "--timeline-count": count } as CSSProperties} onKeyDown={onKeyDown}>
          <div role="rowgroup" className="timeline__head">
            <div role="row" className="timeline__head-row">
              <div role="columnheader" className="timeline__corner">{rowHeader}</div>
              <div role="columnheader" aria-label={fullDates.formatRange(origin, columns[count - 1])} className="timeline__axis">
                {Array.from({ length: weeks }, (_, w) => (
                  <div key={dayKey(columns[w * 7])} aria-hidden className="timeline__week">
                    <span className="timeline__week-label" title={monthName.formatRange(columns[w * 7], columns[w * 7 + 6])}>{weekRange(columns[w * 7], columns[w * 7 + 6])}</span>
                    {columns.slice(w * 7, w * 7 + 7).map((d, i) => (
                      <span key={i} className={cx("timeline__day", isWeekend(d) && "timeline__day--weekend", w * 7 + i === todayAt && "timeline__day--today")}>
                        <span>{weekday.format(d)}</span>
                        <span>{number.format(d.getDate())}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div ref={bodyRef} role="presentation" className="timeline__body">
            <div aria-hidden className="timeline__columns">
              {columns.map((d) => <span key={dayKey(d)} className={cx("timeline__column", isWeekend(d) && "timeline__column--weekend")} />)}
              {todayAt >= 0 && todayAt < count && <span className="timeline__today" style={{ "--timeline-at": todayAt } as CSSProperties} />}
              <svg className="timeline__arrows">{arrows.map((a) => <path key={a.key} d={a.d} />)}</svg>
            </div>
            {sections.map(({ group, color, list }) => (
              <div key={group?.id ?? ""} role="rowgroup">
                {group && (
                  <div role="row" className="timeline__row timeline__row--group">
                    <div role="gridcell" aria-colspan={2} className="timeline__name">
                      <button
                        type="button"
                        data-nav={`group:${group.id}`}
                        tabIndex={tabStop === `group:${group.id}` ? 0 : -1}
                        aria-expanded={isOpen(group.id)}
                        aria-label={`${group.label}, ${list.length} ${list.length === 1 ? "item" : "items"}`}
                        className="timeline__toggle"
                        style={{ "--timeline-accent": color } as CSSProperties}
                        onFocus={() => setCurrent(`group:${group.id}`)}
                        onClick={() => setCollapsed((c) => (c.includes(group.id) ? c.filter((id) => id !== group.id) : [...c, group.id]))}
                      >
                        <span className="timeline__dot" />
                        <span className="timeline__name-label">{group.label}</span>
                        <span className="timeline__count">{number.format(list.length)}</span>
                        <Icon name="chevronDown" className="timeline__chevron" />
                      </button>
                    </div>
                  </div>
                )}
                {(!group || isOpen(group.id)) && list.map((item) => row(item, color))}
              </div>
            ))}
          </div>
        </div>
      </div>
      {onChange && <span role="status" className="visually-hidden">{message}</span>}
    </div>
  );
}
