"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "./Button";
import { useHydrated, useLocale } from "./Calendar";
import { cx } from "./cx";
import { addDays, addMonths, dayKey, eventsOn, isDayLong, isOnDay, layoutDay, localeWeekend, localeWeekStart, minutesOf, monthDays, sameDay, slotRange, startOfDay, weekDays, type Placed, type Slot } from "./dates";
import { useLabels } from "./Locale";
import { Popover, type PopoverTriggerProps } from "./Popover";
import { Segmented } from "./Segmented";
import { Text } from "./Text";

export type CalendarView = "month" | "week" | "day";

export type CalendarEvent<T = unknown> = {
  id: string;
  title: string;
  start: Date;
  /** Exclusive: an event ending at midnight is not on the next day. */
  end: Date;
  color?: "default" | "primary" | "success" | "warning" | "danger";
  allDay?: boolean;
  /** Your own data, typed in renderEvent and the callbacks. */
  data?: T;
};

/** Where renderEvent is drawing an event. */
export type CalendarEventInfo = {
  view: CalendarView;
  /** An all-day event, or one listed in the all-day row. */
  allDay: boolean;
  /** Room for one line or so: a chip, or a timed event shorter than an hour. */
  compact: boolean;
};

/** The end is exclusive: midnight after the last day when allDay. */
export type CalendarRange = { start: Date; end: Date; allDay: boolean };

export type EventCalendarProps<T = unknown> = {
  events: CalendarEvent<T>[];
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** The current day; the month, week or day around it is shown. Arrow keys move it. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent<T>) => void;
  /** An empty day (midnight, in month view and the all-day row) or half-hour slot was clicked. */
  onSlotClick?: (date: Date) => void;
  /**
   * Slots of a day or whole days were selected, by dragging or with Shift+Arrow and Enter.
   * Without onSlotClick, a click selects that one slot or day.
   */
  onRangeSelect?: (range: CalendarRange) => void;
  /** Content of a popover anchored to an event, e.g. its details or a form. Clicking an event opens it. */
  renderEventPopover?: (event: CalendarEvent<T>, close: () => void) => ReactNode;
  /** The event whose popover is open, null for none. Set it to open one from code, such as for an event just created. */
  openEventId?: string | null;
  onOpenEventChange?: (id: string | null) => void;
  /**
   * Replaces the title and time inside each event; the box, its place and its click stay. The content gets the
   * full height and is clipped to it. Buttons and links in it work on their own, anywhere else opens the event.
   */
  renderEvent?: (event: CalendarEvent<T>, info: CalendarEventInfo) => ReactNode;
  /** 0 is Sunday. Defaults to the locale's first day of the week. */
  weekStartsOn?: 0 | 1;
  /** BCP 47 locale for names and times. Defaults to the browser's. */
  locale?: string;
  /** Hours shown in week and day view. Events outside them are listed in the all-day row. */
  hours?: { start: number; end: number };
  /** Weekend days in month and week view: shown like any day, shaded with the surface color, or left out. Uses the locale's weekend. */
  weekends?: "show" | "shade" | "hide";
  className?: string;
};

const DEFAULT_HOURS = { start: 7, end: 20 };
const SLOT = 30; // minutes per slot
const ALL_DAY = -1; // the all-day row, above the first slot
const PRESS = 300; // ms a finger holds still before it selects instead of scrolling
const MAX_CHIPS = 3; // what --event-calendar-row-height has room for

const everyMinute = (tick: () => void) => {
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
};
/** The current time, re-rendering once a minute. */
const useNow = () => new Date(useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / 60000), () => 0) * 60000);

const slotKey = ({ day, at }: Slot) => `${dayKey(day)}/${at}`;
const parseSlot = (key: string): Slot => {
  const [day, at] = key.split("/");
  const [y, m, d] = day.split("-").map(Number);
  return { day: new Date(y, m - 1, d), at: Number(at) };
};

const CONTROLS = 'a[href], button, input, select, textarea, [tabindex="0"]';
/** What renderEvent returned. Off the current day its controls leave the Tab order, like the events themselves. */
function EventContent({ tabbable, children }: { tabbable: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (tabbable) return;
    const controls = Array.from(ref.current?.querySelectorAll<HTMLElement>(CONTROLS) ?? [], (el) => [el, el.getAttribute("tabindex")] as const);
    for (const [el] of controls) el.setAttribute("tabindex", "-1");
    return () => {
      for (const [el, before] of controls) {
        if (before === null) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", before);
      }
    };
  });
  return <div ref={ref} className="event-calendar__event-content">{children}</div>;
}

/** The last moment of an event, never before its start, which Intl cannot format. */
const lastMoment = (e: CalendarEvent, exclusive = 0) => new Date(Math.max(e.start.getTime(), e.end.getTime() - exclusive));

/**
 * A month, week or day of events. Each view is a date grid with one Tab stop: arrow keys move the
 * current day (and time slot), Tab goes on to that day's events. Days, slots and events are buttons.
 * Dragging over empty slots or days, or Shift+Arrow, selects a range.
 * Rendered in the browser only, since what it shows depends on the reader's clock and time zone.
 */
export function EventCalendar<T = unknown>({ events, view: viewProp, defaultView = "month", onViewChange, date: dateProp, defaultDate, onDateChange, onEventClick, onSlotClick, onRangeSelect, renderEventPopover, openEventId, onOpenEventChange, renderEvent, weekStartsOn, locale: localeProp, hours = DEFAULT_HOURS, weekends = "show", className }: EventCalendarProps<T>) {
  const t = useLabels();
  const [viewState, setViewState] = useState(defaultView);
  const view = viewProp ?? viewState;
  const [dateState, setDateState] = useState(() => defaultDate ?? new Date());
  const date = startOfDay(dateProp ?? dateState);
  const from = hours.start * 60;
  const to = hours.end * 60;
  const [slotState, setSlot] = useState(from);
  const slot = slotState === ALL_DAY ? ALL_DAY : Math.max(from, Math.min(slotState, to - SLOT));
  const locale = useLocale(localeProp);
  const hydrated = useHydrated();
  const now = useNow();
  const titleId = useId();
  const gridRef = useRef<HTMLTableElement>(null);

  const [selected, setSelected] = useState<{ anchor: Slot; head: Slot; dragging: boolean } | null>(null);
  const dragging = !!selected?.dragging;
  /** The pointer held down on a slot. It selects once active: a mouse on reaching another slot, a finger after a short press. */
  const press = useRef<{ id: number; anchor: Slot; x: number; y: number; active: boolean; timer?: ReturnType<typeof setTimeout> } | null>(null);
  /** The click that ends the current press is not a click on the slot. */
  const skipClick = useRef(false);
  const release = () => {
    clearTimeout(press.current?.timer);
    press.current = null;
    setSelected(null);
  };

  const [openState, setOpenState] = useState<string | null>(null);
  const openId = openEventId === undefined ? openState : openEventId;
  /** The event opened last, and the day it was clicked on: a longer event has a button on each of its days. */
  const [opened, setOpened] = useState<{ id: string; day?: string } | null>(null);
  if (openId && opened?.id !== openId) setOpened({ id: openId });

  const selectable = !!onRangeSelect;
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !selectable) return;
    // Native, because React's touch listeners are passive and cannot stop the page from scrolling.
    const onTouchMove = (e: TouchEvent) => press.current?.active && e.cancelable && e.preventDefault();
    // Without the mouse events a browser sends after a touch, which would take focus from what the selection opened.
    const onTouchEnd = (e: TouchEvent) => skipClick.current && e.cancelable && e.preventDefault();
    grid.addEventListener("touchmove", onTouchMove, { passive: false });
    grid.addEventListener("touchend", onTouchEnd, { passive: false });
    return () => {
      grid.removeEventListener("touchmove", onTouchMove);
      grid.removeEventListener("touchend", onTouchEnd);
    };
  }, [selectable, hydrated, view]);

  useEffect(() => {
    if (!dragging) return;
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault(); // also keeps a surrounding dialog open
      e.stopPropagation();
      skipClick.current = true;
      release();
    };
    document.addEventListener("keydown", onEscape, true);
    return () => document.removeEventListener("keydown", onEscape, true);
  }, [dragging]);

  // The popover gives focus back to its event. When that is gone (deleted), the current day or slot takes it.
  useEffect(() => {
    if (!openId) return;
    const grid = gridRef.current;
    return () => {
      if (document.activeElement === document.body) grid?.querySelector<HTMLElement>('[data-slot][tabindex="0"]')?.focus({ preventScroll: true });
    };
  }, [openId]);

  if (!hydrated) return <div className={cx("event-calendar", "event-calendar--pending", className)} />;

  const weekStart = weekStartsOn ?? localeWeekStart(locale);
  const month = view === "month";
  const weekend = localeWeekend(locale);
  const isWeekend = (d: Date) => weekend.includes(d.getDay());
  const hide = weekends === "hide" && view !== "day";
  const allDays = month ? monthDays(date, weekStart) : view === "week" ? weekDays(date, weekStart) : [date];
  const days = hide ? allDays.filter((d) => !isWeekend(d)) : allDays;
  const columns = days.length / (month ? 6 : 1);
  /** With weekends hidden, a weekend current day hands its Tab stop to the next weekday. */
  const skipWeekend = (d: Date, dir = 1) => {
    for (let i = 0; hide && isWeekend(d) && i < 7; i++) d = addDays(d, dir);
    return d;
  };
  const focusDay = skipWeekend(date);
  const weekendClass = (d: Date) => weekends === "shade" && view !== "day" && isWeekend(d) && "event-calendar__cell--weekend";

  const openEvent = renderEventPopover && openId ? events.find((e) => e.id === openId) : undefined;
  const openDay = openEvent && (days.find((d) => dayKey(d) === opened?.day && isOnDay(openEvent, d)) ?? days.find((d) => isOnDay(openEvent, d)));
  const setOpenEvent = (id: string | null, day?: Date) => {
    if (id && day) setOpened({ id, day: dayKey(day) });
    setOpenState(id);
    onOpenEventChange?.(id);
  };

  const setDate = (d: Date) => {
    setDateState(d);
    onDateChange?.(d);
  };
  const step = (d: Date, n: number) => (month ? addMonths(d, n) : addDays(d, view === "week" ? n * 7 : n));

  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
  const full = format({ dateStyle: "full" });
  const time = format({ timeStyle: "short" });
  const hour = format({ hour: "numeric" });
  const fullTime = format({ dateStyle: "full", timeStyle: "short" });
  const dates = format({ dateStyle: "medium" });
  const datesTimes = format({ dateStyle: "medium", timeStyle: "short" });
  const weekday = format({ weekday: "short" });
  const longWeekday = format({ weekday: "long" });
  const number = new Intl.NumberFormat(locale);
  /** "9 AM" and "9:30 AM", but always "09:00" on a 24-hour clock. */
  const short = (d: Date) => (d.getMinutes() === 0 && hour.resolvedOptions().hour12 ? hour : time).format(d);
  const range = (e: CalendarEvent) => {
    if (e.allDay) {
      const last = lastMoment(e, 1);
      return sameDay(e.start, last) ? t.allDay : `${t.allDay}, ${dates.formatRange(e.start, last)}`;
    }
    return (sameDay(e.start, e.end) ? time : datesTimes).formatRange(e.start, lastMoment(e));
  };
  /** "9:00 – 11:30 AM", without dates also when it ends at midnight or later. */
  const times = (start: Date, end: Date) => (sameDay(start, end) ? time.formatRange(start, end) : `${time.format(start)} – ${time.format(end)}`);
  const title = month ? format({ month: "long", year: "numeric" }).format(date) : view === "week" ? dates.formatRange(days[0], days[days.length - 1]) : format({ dateStyle: "long" }).format(date);

  const selection = selected && slotRange(selected.anchor, selected.head, SLOT);
  const selectionText = selection && t.rangeSelected(selection.allDay ? full.formatRange(selection.start, addDays(selection.end, -1)) : `${full.format(selection.start)}, ${times(selection.start, selection.end)}`);

  /** The slot nearest to the pointer, so dragging out of the grid stops at its edge. Times stay within their day. */
  const slotAt = (anchor: Slot, x: number, y: number) => {
    let nearest = anchor;
    let min = Infinity;
    const allDay = `[data-slot$="/${ALL_DAY}"]`;
    gridRef.current?.querySelectorAll<HTMLElement>(anchor.at === ALL_DAY ? allDay : `[data-slot^="${dayKey(anchor.day)}/"]:not(${allDay})`).forEach((el) => {
      const r = el.getBoundingClientRect();
      const distance = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (distance >= min) return;
      min = distance;
      nearest = parseSlot(el.dataset.slot!);
    });
    return nearest;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!e.isPrimary) return;
    clearTimeout(press.current?.timer);
    press.current = null;
    skipClick.current = false;
    const el = (e.target as Element).closest<HTMLElement>("[data-slot]");
    if (!el) return;
    // Pressing outside an open popover only closes it.
    if (openDay) {
      skipClick.current = true;
      return;
    }
    if (!onRangeSelect || e.button !== 0 || e.ctrlKey) return;
    const anchor = parseSlot(el.dataset.slot!);
    // Captured by the slot itself, so a press that never moves is still its click.
    el.setPointerCapture(e.pointerId);
    press.current = { id: e.pointerId, anchor, x: e.clientX, y: e.clientY, active: false };
    if (e.pointerType === "mouse") return;
    press.current.timer = setTimeout(() => {
      if (!press.current) return;
      press.current.active = true;
      setSelected({ anchor, head: anchor, dragging: true });
    }, PRESS);
  };
  const onPointerMove = (e: PointerEvent) => {
    const p = press.current;
    if (!p || e.pointerId !== p.id) return;
    const moved = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (!p.active && p.timer) {
      if (moved > 10) release(); // scrolling
      return;
    }
    const head = slotAt(p.anchor, e.clientX, e.clientY);
    if (!p.active && (moved < 4 || slotKey(head) === slotKey(p.anchor))) return;
    p.active = true;
    setSelected((s) => (s && slotKey(s.head) === slotKey(head) ? s : { anchor: p.anchor, head, dragging: true }));
  };
  const onPointerUp = (e: PointerEvent) => {
    const p = press.current;
    if (!p || e.pointerId !== p.id) return;
    release();
    if (!p.active) return;
    skipClick.current = true;
    onRangeSelect?.(slotRange(p.anchor, slotAt(p.anchor, e.clientX, e.clientY), SLOT));
  };
  const onPointerLost = (e: PointerEvent) => {
    if (press.current?.id === e.pointerId) release();
  };
  const gridProps = {
    ref: gridRef,
    role: "grid",
    "aria-labelledby": titleId,
    "aria-multiselectable": selectable || undefined,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerLost,
    onLostPointerCapture: onPointerLost,
    // The menu a long press opens would end the drag.
    onContextMenu: (e: MouseEvent) => press.current && e.preventDefault(),
  };

  const onSlot = (e: MouseEvent, slot: Slot, value: Date) => {
    // Enter and Space click with a detail of 0, and never follow a drag.
    if (e.detail > 0 && skipClick.current) return;
    setSelected(null);
    if (selected && slotKey(selected.head) === slotKey(slot)) onRangeSelect?.(slotRange(selected.anchor, slot, SLOT));
    else if (onSlotClick) onSlotClick(value);
    else onRangeSelect?.(slotRange(slot, slot, SLOT));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, day: Date, at: number) => {
    // Keys pressed in the "more" popover bubble here through React, but are not in the cell.
    if (e.altKey || e.ctrlKey || e.metaKey || !e.currentTarget.contains(e.target as Node)) return;
    if ((e.target as Element).closest(".event-calendar__event-content")) return; // a control in a custom event
    if (e.key === "Escape" && selected) {
      e.preventDefault();
      e.stopPropagation();
      return setSelected(null);
    }
    const forward = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const fromStart = (day.getDay() - weekStart + 7) % 7;
    const vertical = (n: number): [Date, number] => {
      if (month) return [addDays(day, n * 7), at];
      if (at === ALL_DAY) return [day, n > 0 ? from : ALL_DAY];
      return [day, at + n * SLOT < from ? ALL_DAY : Math.min(at + n * SLOT, to - SLOT)];
    };
    const moves: Record<string, () => [Date, number]> = {
      ArrowRight: () => [addDays(day, forward), at],
      ArrowLeft: () => [addDays(day, -forward), at],
      ArrowDown: () => vertical(1),
      ArrowUp: () => vertical(-1),
      Home: () => [view === "day" ? day : addDays(day, -fromStart), at],
      End: () => [view === "day" ? day : addDays(day, 6 - fromStart), at],
      PageUp: () => [step(day, -1), at],
      PageDown: () => [step(day, 1), at],
    };
    const target = moves[e.key]?.();
    if (!target) return;
    e.preventDefault();
    const [targetDay, nextSlot] = target;
    const nextDay = skipWeekend(targetDay, e.key === "ArrowLeft" ? -forward : e.key === "ArrowRight" ? forward : e.key === "End" ? -1 : 1);
    const head = { day: nextDay, at: nextSlot };
    const extend = selectable && e.shiftKey && e.key.startsWith("Arrow");
    // A selection is either whole days or times within one day.
    if (extend && (at === ALL_DAY ? nextSlot !== ALL_DAY : nextSlot === ALL_DAY || !sameDay(day, nextDay))) return;
    const anchor = selected && slotKey(selected.head) === slotKey({ day, at }) ? selected.anchor : { day, at };
    // Rendered right away, so the day to focus exists even when it is in another month.
    flushSync(() => {
      setSelected(extend ? { anchor, head, dragging: false } : null);
      if (!month) setSlot(nextSlot);
      if (!sameDay(nextDay, date)) setDate(nextDay);
    });
    gridRef.current?.querySelector<HTMLElement>(`[data-slot="${slotKey(head)}"]`)?.focus();
  };

  const eventButton = (event: CalendarEvent<T>, day: Date, { placed, tabbable = true, onOpen }: { placed?: Placed<CalendarEvent<T>>; tabbable?: boolean; onOpen?: () => void } = {}) => {
    const name = event.title || t.untitledEvent;
    const label = `${name}, ${range(event)}`;
    const isShort = !!placed && placed.end - placed.start < 60;
    const box = cx("event-calendar__event", event.color && event.color !== "default" && `event-calendar__event--${event.color}`, placed && "event-calendar__event--placed", isShort && "event-calendar__event--short");
    const place = placed && ({ "--event-offset": ((placed.start - from) % SLOT) / 60, "--event-hours": (placed.end - placed.start) / 60, "--event-column": placed.column, "--event-columns": placed.columns } as CSSProperties);
    const buttonProps = (trigger?: PopoverTriggerProps) => ({
      ...trigger,
      type: "button" as const,
      title: label,
      "aria-label": label,
      tabIndex: tabbable ? undefined : -1,
      onClick: (e: MouseEvent) => {
        onOpen?.();
        if (trigger) trigger.onClick(e);
        else if (renderEventPopover) setOpenEvent(event.id, day);
        onEventClick?.(event);
      },
    });
    // Custom content can hold controls, which a button cannot: a button covers the box under it instead.
    const custom = (trigger?: PopoverTriggerProps) => (
      <div key={event.id} className={cx(box, "event-calendar__event--custom")} style={place}>
        <button {...buttonProps(trigger)} className="event-calendar__event-open" />
        <EventContent tabbable={tabbable}>{renderEvent?.(event, { view, allDay: isDayLong(event) || (!month && !placed), compact: !placed || isShort })}</EventContent>
      </div>
    );
    const plain = (trigger?: PopoverTriggerProps) => (
      <button key={event.id} {...buttonProps(trigger)} className={box} style={{ ...trigger?.style, ...place }}>
        {placed ? (
          <>
            <span className="event-calendar__event-title">{name}</span>
            <span className="event-calendar__event-time">{times(event.start, lastMoment(event))}</span>
          </>
        ) : (
          <>
            {!isDayLong(event) && sameDay(event.start, day) && <span className="event-calendar__event-time">{short(event.start)}</span>}
            <span className="event-calendar__event-title">{name}</span>
          </>
        )}
      </button>
    );
    const button = renderEvent ? custom : plain;
    // From the "more" list, which closes, the popover opens on the event in its day instead.
    if (!renderEventPopover || onOpen) return button();
    return (
      <Popover
        key={event.id}
        className="event-calendar__event-popover"
        panelClassName="event-calendar__event-panel"
        open={event.id === openEvent?.id && sameDay(day, openDay)}
        onOpenChange={(open) => setOpenEvent(open ? event.id : null, day)}
        trigger={button}
        content={(close) => renderEventPopover(event, close)}
      />
    );
  };

  /** A grid cell: a button filling it for the day or slot, with that cell's events on top. */
  const cell = (day: Date, at: number, { className: cellClass, label, children }: { className?: string; label: string; children?: ReactNode }) => {
    const value = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Math.max(at, 0));
    const key = slotKey({ day, at });
    const isSelected = !!selection && selection.allDay === (at === ALL_DAY) && value >= selection.start && value < selection.end;
    return (
      <td key={key} role="gridcell" aria-selected={selectable ? isSelected : undefined} className={cx("event-calendar__cell", weekendClass(day), isSelected && at === ALL_DAY && "event-calendar__cell--selected", cellClass)} onKeyDown={(e) => onKeyDown(e, day, at)}>
        <button
          type="button"
          data-slot={key}
          tabIndex={sameDay(day, focusDay) && (month || at === slot) ? 0 : -1}
          aria-label={label}
          aria-current={month && sameDay(day, now) ? "date" : undefined}
          aria-disabled={(!onSlotClick && !selectable) || undefined}
          className="event-calendar__slot"
          onClick={(e) => onSlot(e, { day, at }, value)}
        />
        {children}
        {selected && isSelected && at !== ALL_DAY && at === Math.min(selected.anchor.at, selected.head.at) && (
          <div
            aria-hidden
            className={cx("event-calendar__event", "event-calendar__event--primary", "event-calendar__event--placed", "event-calendar__event--selection", selected.anchor.at === selected.head.at && "event-calendar__event--short")}
            style={{ "--event-offset": 0, "--event-hours": (Math.abs(selected.anchor.at - selected.head.at) + SLOT) / 60, "--event-column": 0, "--event-columns": 1 } as CSSProperties}
          >
            <span className="event-calendar__event-title">{times(selection.start, selection.end)}</span>
          </div>
        )}
      </td>
    );
  };

  const dayNumber = (d: Date) => <span className={cx("event-calendar__number", sameDay(d, now) && "event-calendar__number--today")}>{number.format(d.getDate())}</span>;

  const monthGrid = () => (
    <table {...gridProps} className={cx("event-calendar__grid", selectable && "event-calendar__grid--selectable")}>
      <thead>
        <tr>
          {days.slice(0, columns).map((d) => <th key={d.getDay()} scope="col" abbr={longWeekday.format(d)} className="event-calendar__head">{weekday.format(d)}</th>)}
        </tr>
      </thead>
      <tbody>
        {[0, 1, 2, 3, 4, 5].map((w) => (
          <tr key={w}>
            {days.slice(w * columns, w * columns + columns).map((day) => {
              const list = eventsOn(events, day);
              const shown = list.length > MAX_CHIPS ? list.slice(0, MAX_CHIPS - 1) : list;
              // The event opened last is never behind "+N more", where its popover would have no anchor (or focus to give back).
              const hidden = renderEventPopover && list.slice(shown.length).find((e) => e.id === opened?.id);
              if (hidden) shown[shown.length - 1] = hidden;
              const more = list.filter((e) => !shown.includes(e));
              const tabbable = sameDay(day, focusDay);
              return cell(day, ALL_DAY, {
                className: cx("event-calendar__cell--day", day.getMonth() !== date.getMonth() && "event-calendar__cell--outside"),
                label: `${full.format(day)}${list.length ? `, ${t.eventCount(list.length)}` : ""}`,
                children: (
                  <div className="event-calendar__stack">
                    <span aria-hidden className="event-calendar__date">{dayNumber(day)}</span>
                    {shown.map((e) => eventButton(e, day, { tabbable }))}
                    {more.length > 0 && (
                      <Popover
                        className="event-calendar__more"
                        panelLabel={full.format(day)}
                        trigger={(props) => (
                          <button {...props} type="button" tabIndex={tabbable ? undefined : -1} aria-label={t.moreEventsOn(more.length, full.format(day))} className="event-calendar__more-button">
                            {t.moreEvents(number.format(more.length))}
                          </button>
                        )}
                        content={(close) => (
                          <div className="event-calendar__list">
                            <Text weight="medium">{full.format(day)}</Text>
                            {more.map((e) => eventButton(e, day, { onOpen: close }))}
                          </div>
                        )}
                      />
                    )}
                  </div>
                ),
              });
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const timeGrid = () => {
    const layouts = days.map((day) => layoutDay(events, day, from, to));
    const slots = Array.from({ length: Math.max(0, (to - from) / SLOT) }, (_, i) => from + i * SLOT);
    const nowAt = minutesOf(now);
    return (
      <table {...gridProps} className={cx("event-calendar__grid", "event-calendar__grid--time", selectable && "event-calendar__grid--selectable", view === "week" && "event-calendar__grid--week")} style={view === "week" ? ({ "--event-calendar-columns": columns } as CSSProperties) : undefined}>
        <thead>
          <tr>
            <td className="event-calendar__gutter" />
            {days.map((d) => (
              <th key={dayKey(d)} scope="col" aria-label={full.format(d)} aria-current={sameDay(d, now) ? "date" : undefined} className="event-calendar__head">
                {weekday.format(d)} {dayNumber(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="event-calendar__gutter">{t.allDayRow}</th>
            {days.map((day, i) =>
              cell(day, ALL_DAY, {
                className: "event-calendar__cell--all-day",
                label: `${full.format(day)}, ${t.allDay}`,
                children: layouts[i].rest.length > 0 && <div className="event-calendar__stack">{layouts[i].rest.map((e) => eventButton(e, day, { tabbable: sameDay(day, focusDay) }))}</div>,
              }),
            )}
          </tr>
          {slots.map((at) => (
            <tr key={at}>
              {(at - from) % 60 === 0 && <th scope="rowgroup" rowSpan={2} className="event-calendar__gutter event-calendar__gutter--hour">{short(new Date(2023, 0, 1, 0, at))}</th>}
              {days.map((day, i) =>
                cell(day, at, {
                  className: cx("event-calendar__cell--slot", (at - from) % 60 === 0 && "event-calendar__cell--hour"),
                  label: fullTime.format(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, at)),
                  children: (
                    <Fragment>
                      {layouts[i].placed.filter((p) => p.start >= at && p.start < at + SLOT).map((p) => eventButton(p.event, day, { placed: p, tabbable: sameDay(day, focusDay) }))}
                      {sameDay(day, now) && nowAt >= at && nowAt < at + SLOT && <span aria-hidden className="event-calendar__now" style={{ "--event-offset": (nowAt - at) / 60 } as CSSProperties} />}
                    </Fragment>
                  ),
                }),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div
      className={cx("event-calendar", className)}
      onPointerDown={() => setSelected(null)}
      onBlur={(e) => {
        // Not when the focused day is replaced by another month's, which has no relatedTarget.
        if (e.relatedTarget && !e.relatedTarget.matches("[data-slot]")) setSelected(null);
      }}
    >
      <div className="event-calendar__header">
        <Button onClick={() => setDate(startOfDay(new Date()))}>{t.today}</Button>
        <div className="event-calendar__nav">
          <Button variant="ghost" icon="chevronLeft" aria-label={t.previousView(view)} className="calendar__nav" onClick={() => setDate(step(date, -1))} />
          <Button variant="ghost" icon="chevronRight" aria-label={t.nextView(view)} className="calendar__nav" onClick={() => setDate(step(date, 1))} />
        </div>
        <Text as="span" id={titleId} size="lg" weight="medium" aria-live="polite" className="event-calendar__title">{title}</Text>
        <Segmented
          aria-label={t.view}
          items={[{ value: "month", label: t.viewMonth }, { value: "week", label: t.viewWeek }, { value: "day", label: t.viewDay }]}
          value={view}
          onChange={(v) => {
            setViewState(v as CalendarView);
            onViewChange?.(v as CalendarView);
          }}
        />
      </div>
      <div className="event-calendar__frame">{month ? monthGrid() : timeGrid()}</div>
      {selectable && <div className="visually-hidden" aria-live="polite">{selectionText}</div>}
    </div>
  );
}
