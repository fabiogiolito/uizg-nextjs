"use client";

import { Fragment, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "./Button";
import { useHydrated, useLocale } from "./Calendar";
import { cx } from "./cx";
import { addDays, addMonths, dayKey, eventsOn, isDayLong, layoutDay, localeWeekend, localeWeekStart, minutesOf, monthDays, sameDay, startOfDay, weekDays, type Placed } from "./dates";
import { Popover } from "./Popover";
import { Segmented } from "./Segmented";
import { Text } from "./Text";

export type CalendarView = "month" | "week" | "day";

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  /** Exclusive: an event ending at midnight is not on the next day. */
  end: Date;
  color?: "default" | "primary" | "success" | "warning" | "danger";
  allDay?: boolean;
};

export type EventCalendarProps = {
  events: CalendarEvent[];
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** The current day; the month, week or day around it is shown. Arrow keys move it. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** An empty day (midnight, in month view and the all-day row) or half-hour slot was clicked. */
  onSlotClick?: (date: Date) => void;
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
const MAX_CHIPS = 3; // what --event-calendar-row-height has room for
const views = [{ value: "month", label: "Month" }, { value: "week", label: "Week" }, { value: "day", label: "Day" }];

const everyMinute = (tick: () => void) => {
  const timer = setInterval(tick, 5000);
  return () => clearInterval(timer);
};
/** The current time, re-rendering once a minute. */
const useNow = () => new Date(useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / 60000), () => 0) * 60000);

/** The last moment of an event, never before its start, which Intl cannot format. */
const lastMoment = (e: CalendarEvent, exclusive = 0) => new Date(Math.max(e.start.getTime(), e.end.getTime() - exclusive));

/**
 * A month, week or day of events. Each view is a date grid with one Tab stop: arrow keys move the
 * current day (and time slot), Tab goes on to that day's events. Days, slots and events are buttons.
 * Rendered in the browser only, since what it shows depends on the reader's clock and time zone.
 */
export function EventCalendar({ events, view: viewProp, defaultView = "month", onViewChange, date: dateProp, defaultDate, onDateChange, onEventClick, onSlotClick, weekStartsOn, locale: localeProp, hours = DEFAULT_HOURS, weekends = "show", className }: EventCalendarProps) {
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
      return sameDay(e.start, last) ? "all day" : `all day, ${dates.formatRange(e.start, last)}`;
    }
    return (sameDay(e.start, e.end) ? time : datesTimes).formatRange(e.start, lastMoment(e));
  };
  const title = month ? format({ month: "long", year: "numeric" }).format(date) : view === "week" ? dates.formatRange(days[0], days[days.length - 1]) : format({ dateStyle: "long" }).format(date);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>, day: Date, at: number) => {
    // Keys pressed in the "more" popover bubble here through React, but are not in the cell.
    if (e.altKey || e.ctrlKey || e.metaKey || !e.currentTarget.contains(e.target as Node)) return;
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
    // Rendered right away, so the day to focus exists even when it is in another month.
    flushSync(() => {
      if (!month) setSlot(nextSlot);
      if (!sameDay(nextDay, date)) setDate(nextDay);
    });
    gridRef.current?.querySelector<HTMLElement>(`[data-slot="${dayKey(nextDay)}/${month ? ALL_DAY : nextSlot}"]`)?.focus();
  };

  const eventButton = (event: CalendarEvent, day: Date, { placed, tabbable = true, onOpen }: { placed?: Placed<CalendarEvent>; tabbable?: boolean; onOpen?: () => void } = {}) => {
    const label = `${event.title}, ${range(event)}`;
    return (
      <button
        key={event.id}
        type="button"
        title={label}
        aria-label={label}
        tabIndex={tabbable ? undefined : -1}
        className={cx("event-calendar__event", event.color && event.color !== "default" && `event-calendar__event--${event.color}`, placed && "event-calendar__event--placed", placed && placed.end - placed.start < 60 && "event-calendar__event--short")}
        style={placed && ({ "--event-offset": ((placed.start - from) % SLOT) / 60, "--event-hours": (placed.end - placed.start) / 60, "--event-column": placed.column, "--event-columns": placed.columns } as CSSProperties)}
        onClick={() => {
          onOpen?.();
          onEventClick?.(event);
        }}
      >
        {placed ? (
          <>
            <span className="event-calendar__event-title">{event.title}</span>
            <span className="event-calendar__event-time">{time.formatRange(event.start, lastMoment(event))}</span>
          </>
        ) : (
          <>
            {!isDayLong(event) && sameDay(event.start, day) && <span className="event-calendar__event-time">{short(event.start)}</span>}
            <span className="event-calendar__event-title">{event.title}</span>
          </>
        )}
      </button>
    );
  };

  /** A grid cell: a button filling it for the day or slot, with that cell's events on top. */
  const cell = (day: Date, at: number, { className: cellClass, label, children }: { className?: string; label: string; children?: ReactNode }) => {
    const value = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Math.max(at, 0));
    return (
      <td key={`${dayKey(day)}/${at}`} role="gridcell" className={cx("event-calendar__cell", weekendClass(day), cellClass)} onKeyDown={(e) => onKeyDown(e, day, at)}>
        <button
          type="button"
          data-slot={`${dayKey(day)}/${at}`}
          tabIndex={sameDay(day, focusDay) && (month || at === slot) ? 0 : -1}
          aria-label={label}
          aria-current={month && sameDay(day, now) ? "date" : undefined}
          aria-disabled={!onSlotClick || undefined}
          className="event-calendar__slot"
          onClick={() => onSlotClick?.(value)}
        />
        {children}
      </td>
    );
  };

  const dayNumber = (d: Date) => <span className={cx("event-calendar__number", sameDay(d, now) && "event-calendar__number--today")}>{number.format(d.getDate())}</span>;

  const monthGrid = () => (
    <table ref={gridRef} role="grid" aria-labelledby={titleId} className="event-calendar__grid">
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
              const more = list.slice(shown.length);
              const tabbable = sameDay(day, focusDay);
              return cell(day, ALL_DAY, {
                className: cx("event-calendar__cell--day", day.getMonth() !== date.getMonth() && "event-calendar__cell--outside"),
                label: `${full.format(day)}${list.length ? `, ${list.length} ${list.length === 1 ? "event" : "events"}` : ""}`,
                children: (
                  <div className="event-calendar__stack">
                    <span aria-hidden className="event-calendar__date">{dayNumber(day)}</span>
                    {shown.map((e) => eventButton(e, day, { tabbable }))}
                    {more.length > 0 && (
                      <Popover
                        className="event-calendar__more"
                        panelLabel={full.format(day)}
                        trigger={(props) => (
                          <button {...props} type="button" tabIndex={tabbable ? undefined : -1} aria-label={`+${more.length} more on ${full.format(day)}`} className="event-calendar__more-button">
                            +{number.format(more.length)} more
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
      <table ref={gridRef} role="grid" aria-labelledby={titleId} className={cx("event-calendar__grid", "event-calendar__grid--time", view === "week" && "event-calendar__grid--week")} style={view === "week" ? ({ "--event-calendar-columns": columns } as CSSProperties) : undefined}>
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
            <th scope="row" className="event-calendar__gutter">All day</th>
            {days.map((day, i) =>
              cell(day, ALL_DAY, {
                className: "event-calendar__cell--all-day",
                label: `${full.format(day)}, all day`,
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
    <div className={cx("event-calendar", className)}>
      <div className="event-calendar__header">
        <Button onClick={() => setDate(startOfDay(new Date()))}>Today</Button>
        <div className="event-calendar__nav">
          <Button variant="ghost" icon="chevronLeft" aria-label={`Previous ${view}`} className="calendar__nav" onClick={() => setDate(step(date, -1))} />
          <Button variant="ghost" icon="chevronRight" aria-label={`Next ${view}`} className="calendar__nav" onClick={() => setDate(step(date, 1))} />
        </div>
        <Text as="span" id={titleId} size="lg" weight="medium" aria-live="polite" className="event-calendar__title">{title}</Text>
        <Segmented
          aria-label="View"
          items={views}
          value={view}
          onChange={(v) => {
            setViewState(v as CalendarView);
            onViewChange?.(v as CalendarView);
          }}
        />
      </div>
      <div className="event-calendar__frame">{month ? monthGrid() : timeGrid()}</div>
    </div>
  );
}
