"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useLabels, useLocale, useWeekStart } from "./Locale";
import { Text } from "./Text";
import { cx } from "./cx";
import { Button } from "./Button";
import { addDays, addMonths, dayKey, sameDay, startOfDay } from "./dates";
import { Tooltip } from "./Tooltip";

export type DateRange = { start: Date; end: Date };

type CalendarBase = {
  /** Earliest selectable date. Keyboard focus does not go before it. */
  min?: Date;
  /** Latest selectable date. */
  max?: Date;
  /**
   * Marks single dates unavailable (weekends, booked days). They stay focusable but cannot be picked. Return a string
   * to say why: it shows on hover, keyboard focus and tap. Days outside min and max can have a reason too, but the
   * arrow keys don't reach them, so put what keyboard users must know here and not in min or max.
   */
  isDateDisabled?: (date: Date) => boolean | string;
  /** The day marked as today, and the month shown when nothing is picked. Defaults to the browser's; see `todayIn` for another time zone. */
  today?: Date;
  /** First visible month (controlled); any date in it works. */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Months shown side by side. */
  months?: number;
  /** BCP 47 locale for month and weekday names. Defaults to the browser's. */
  locale?: string;
  /** 0 is Sunday. Defaults to the locale's first day of the week. */
  weekStartsOn?: number;
  /** Focus the selected date (or today) on mount, e.g. when opened in a popover. */
  autoFocus?: boolean;
  className?: string;
};

export type CalendarProps = CalendarBase &
  (
    | { range?: false; value?: Date | null; defaultValue?: Date | null; onChange?: (date: Date) => void }
    | { range: true; value?: DateRange | null; defaultValue?: DateRange | null; onChange?: (range: DateRange) => void }
  );

const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

const noSubscribe = () => () => {};
/** False on the server and during hydration, for text whose formatting differs between Node's and the browser's Intl. */
export const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);

/**
 * A month grid following the WAI-ARIA date grid pattern. One day is in the tab order; arrows move by
 * day and week (following the writing direction), Home/End to the week's ends, PageUp/PageDown by
 * month and with Shift by year. Single or range selection; a range takes two picks and previews
 * between them. Month and weekday names and the first day of the week come from Intl.
 */
export function Calendar(props: CalendarProps) {
  const t = useLabels();
  const { min: minProp, max: maxProp, isDateDisabled, today: todayProp, month: monthProp, defaultMonth, onMonthChange, months = 1, locale: localeProp, weekStartsOn, autoFocus, className } = props;
  const range = !!props.range;
  const locale = useLocale(localeProp);
  const weekStart = useWeekStart(locale, weekStartsOn);
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const focusPending = useRef(!!autoFocus);
  const min = minProp && startOfDay(minProp);
  const max = maxProp && startOfDay(maxProp);
  const today = startOfDay(todayProp ?? new Date());

  // Single values are stored as a one-day range, so both modes share the rendering.
  const toRange = (v: Date | DateRange | null | undefined): DateRange | null => (!v ? null : v instanceof Date ? { start: startOfDay(v), end: startOfDay(v) } : { start: startOfDay(v.start), end: startOfDay(v.end) });
  const [valueState, setValueState] = useState(() => toRange(props.defaultValue));
  const selected = props.value === undefined ? valueState : toRange(props.value);
  const [anchor, setAnchor] = useState<Date | null>(null);
  const [hover, setHover] = useState<Date | null>(null);

  const clamp = (d: Date) => (min && d < min ? min : max && d > max ? max : d);
  const [focused, setFocused] = useState(() => {
    const day = selected?.start ?? today;
    // A default month without that day in it starts on its own date, so autoFocus finds a day on screen.
    const ahead = defaultMonth && !monthProp ? monthIndex(day) - monthIndex(defaultMonth) : 0;
    return clamp(ahead < 0 || ahead >= months ? startOfDay(defaultMonth!) : day);
  });
  const [monthState, setMonthState] = useState(() => monthStart(defaultMonth ?? focused));
  const first = monthStart(monthProp ?? monthState);
  const visible = (d: Date) => monthIndex(d) >= monthIndex(first) && monthIndex(d) < monthIndex(first) + months;

  const setMonth = (m: Date) => {
    setMonthState(monthStart(m));
    onMonthChange?.(monthStart(m));
  };
  /** Moves the focused day, scrolling the visible months to keep it on screen. */
  const moveFocus = (d: Date) => {
    const next = clamp(d);
    if (monthIndex(next) < monthIndex(first)) setMonth(next);
    else if (monthIndex(next) >= monthIndex(first) + months) setMonth(addMonths(monthStart(next), 1 - months));
    focusPending.current = true;
    setFocused(next);
  };
  /** Prev / next buttons: the focused day follows, but focus stays on the button. */
  const page = (n: number) => {
    setMonth(addMonths(first, n));
    setFocused(clamp(addMonths(focused, n)));
  };

  // Clicking the month or year in a header swaps the day grid for a grid of months or years.
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [offset, setOffset] = useState(0); // which shown month the pick applies to, when several are shown
  const [yearPage, setYearPage] = useState(0); // first year of the 12 in the year grid
  const pickerFocus = useRef(false);
  const shownMonth = addMonths(first, offset);
  const openPicker = (v: "months" | "years", m: number) => {
    setOffset(m);
    const y = addMonths(first, m).getFullYear();
    setYearPage(y - (((y % 12) + 12) % 12));
    pickerFocus.current = true;
    setView(v);
  };
  /** Shows the picked month (and keeps the focused day in it), then goes back to the day grid. */
  const pickMonth = (year: number, monthNo: number) => {
    const picked = new Date(year, monthNo, 1);
    setMonth(addMonths(picked, -offset));
    const last = new Date(year, monthNo + 1, 0).getDate();
    focusPending.current = true;
    setFocused(clamp(new Date(year, monthNo, Math.min(focused.getDate(), last))));
    setView("days");
  };
  const pickYear = (year: number) => {
    setMonth(addMonths(new Date(year, shownMonth.getMonth(), 1), -offset));
    pickerFocus.current = true;
    setView("months");
  };
  const monthOut = (y: number, mo: number) => (!!min && y * 12 + mo < monthIndex(min)) || (!!max && y * 12 + mo > monthIndex(max));
  const yearOut = (y: number) => (!!min && y < min.getFullYear()) || (!!max && y > max.getFullYear());

  useEffect(() => {
    if (!pickerFocus.current || view === "days") return;
    pickerFocus.current = false;
    (rootRef.current?.querySelector<HTMLElement>(".calendar__option--selected:not(:disabled)") ?? rootRef.current?.querySelector<HTMLElement>(".calendar__option:not(:disabled)"))?.focus({ preventScroll: true });
  }, [view]);

  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${dayKey(focused)}"]`)?.focus({ preventScroll: true });
  }, [focused, view]);

  // Tooltips don't open on touch, so a tap on an unavailable day shows its reason for a moment.
  const [tapped, setTapped] = useState<string | null>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(tapTimer.current), []);
  const showReason = (d: Date) => {
    clearTimeout(tapTimer.current);
    setTapped(dayKey(d));
    tapTimer.current = setTimeout(() => setTapped(null), 2500);
  };
  /** Pointing at or focusing another day hides it, so two reasons never show at once. */
  const hideReason = (d: Date) => {
    if (tapped && tapped !== dayKey(d)) setTapped(null);
  };

  const pick = (d: Date) => {
    setFocused(d);
    if (!range) {
      setValueState({ start: d, end: d });
      (props.onChange as ((d: Date) => void) | undefined)?.(d);
      return;
    }
    if (!anchor) {
      setAnchor(d);
      return;
    }
    const next = d < anchor ? { start: d, end: anchor } : { start: anchor, end: d };
    setAnchor(null);
    setValueState(next);
    (props.onChange as ((r: DateRange) => void) | undefined)?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const fromStart = (focused.getDay() - weekStart + 7) % 7;
    const target = {
      ArrowRight: () => addDays(focused, rtl ? -1 : 1),
      ArrowLeft: () => addDays(focused, rtl ? 1 : -1),
      ArrowDown: () => addDays(focused, 7),
      ArrowUp: () => addDays(focused, -7),
      Home: () => addDays(focused, -fromStart),
      End: () => addDays(focused, 6 - fromStart),
      PageUp: () => addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, e.shiftKey ? 12 : 1),
    }[e.key];
    if (target) {
      e.preventDefault();
      moveFocus(target());
    } else if (e.key === "Escape" && anchor) {
      // Cancels a half-picked range; a second Escape closes a surrounding popover.
      e.preventDefault();
      e.stopPropagation();
      setAnchor(null);
    }
  };

  // While a range is half-picked, preview it up to the hovered or focused day.
  const end = anchor ? (hover ?? focused) : null;
  const shown: DateRange | null = anchor && end ? (end < anchor ? { start: end, end: anchor } : { start: anchor, end }) : selected;
  const tabDay = visible(focused) ? focused : first;

  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const monthName = new Intl.DateTimeFormat(locale, { month: "short" });
  const yearName = new Intl.DateTimeFormat(locale, { year: "numeric" });
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((weekStart + i) % 7))); // Jan 1, 2023 was a Sunday
  const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const dayNumber = new Intl.NumberFormat(locale); // the locale's digits, without the "日" a day format adds in Japanese

  if (view !== "days") {
    const years = view === "years";
    const y = shownMonth.getFullYear();
    const cells = years ? Array.from({ length: 12 }, (_, i) => yearPage + i) : Array.from({ length: 12 }, (_, i) => i);
    const prevOut = years ? yearOut(yearPage - 1) : yearOut(y - 1);
    const nextOut = years ? yearOut(yearPage + 12) : yearOut(y + 1);
    return (
      <div
        ref={rootRef}
        className={cx("calendar", className)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          // Back to the days; a second Escape closes a surrounding popover.
          e.preventDefault();
          e.stopPropagation();
          focusPending.current = true;
          setView("days");
        }}
      >
        <div className="calendar__month">
          <div className="calendar__header">
            <Button size="sm" variant="ghost" icon="chevronLeft" aria-label={years ? t.previousYears : t.previousYear} className="calendar__nav" disabled={prevOut} onClick={() => (years ? setYearPage(yearPage - 12) : setMonth(addMonths(first, -12)))} />
            {years ? (
              <Text as="span" weight="medium" aria-live="polite" className="calendar__title">
                {yearName.format(new Date(yearPage, 0, 1))} – {yearName.format(new Date(yearPage + 11, 0, 1))}
              </Text>
            ) : (
              <Text as="span" weight="medium" aria-live="polite" className="calendar__title">
                <Button size="sm" variant="ghost" aria-label={t.chooseYear(yearName.format(shownMonth))} className="calendar__title-part" onClick={() => openPicker("years", offset)}>
                  {yearName.format(shownMonth)}
                </Button>
              </Text>
            )}
            <Button size="sm" variant="ghost" icon="chevronRight" aria-label={years ? t.nextYears : t.nextYear} className="calendar__nav" disabled={nextOut} onClick={() => (years ? setYearPage(yearPage + 12) : setMonth(addMonths(first, 12)))} />
          </div>
          <div role="group" aria-label={years ? t.years : t.months} className="calendar__options">
            {cells.map((c) => {
              const sel = years ? c === y : c === shownMonth.getMonth();
              const out = years ? yearOut(c) : monthOut(y, c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={sel}
                  aria-label={years ? undefined : monthLabel.format(new Date(y, c, 1))}
                  disabled={out}
                  className={cx("calendar__day", "calendar__option", sel && "calendar__day--selected calendar__option--selected", (years ? c === today.getFullYear() : y === today.getFullYear() && c === today.getMonth()) && "calendar__day--today")}
                  onClick={() => (years ? pickYear(c) : pickMonth(y, c))}
                >
                  {years ? yearName.format(new Date(c, 0, 1)) : monthName.format(new Date(y, c, 1))}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={cx("calendar", range && "calendar--range", className)} onPointerLeave={() => setHover(null)}>
      {Array.from({ length: months }, (_, m) => {
        const month = addMonths(first, m);
        const titleId = `${id}-title-${m}`;
        const offset = (month.getDay() - weekStart + 7) % 7;
        const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        const cells = Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, i) => (i < offset || i >= offset + count ? null : new Date(month.getFullYear(), month.getMonth(), i - offset + 1)));
        const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
        return (
          <div key={m} className="calendar__month">
            <div className="calendar__header">
              {m === 0 ? <Button size="sm" variant="ghost" icon="chevronLeft" aria-label={t.previousMonth} className="calendar__nav" disabled={!!min && monthIndex(addMonths(first, -1)) < monthIndex(min)} onClick={() => page(-1)} /> : <span />}
              <Text as="span" id={titleId} weight="medium" aria-live="polite" className="calendar__title">
                {title.formatToParts(month).map((part, i) =>
                  part.type === "month" || part.type === "year" ? (
                    <Button key={i} size="sm" variant="ghost" aria-label={part.type === "month" ? t.chooseMonth(part.value) : t.chooseYear(part.value)} className="calendar__title-part" onClick={() => openPicker(part.type === "month" ? "months" : "years", m)}>
                      {part.value}
                    </Button>
                  ) : (
                    <span key={i} className="calendar__title-literal">{part.value.trim() ? part.value : ""}</span>
                  ),
                )}
              </Text>
              {m === months - 1 ? <Button size="sm" variant="ghost" icon="chevronRight" aria-label={t.nextMonth} className="calendar__nav" disabled={!!max && monthIndex(addMonths(first, months)) > monthIndex(max)} onClick={() => page(1)} /> : <span />}
            </div>
            <table role="grid" aria-labelledby={titleId} className="calendar__grid">
              <thead>
                <tr>
                  {weekdays.map((d) => (
                    <th key={d.getDay()} scope="col" abbr={long.format(d)} className="calendar__weekday">
                      {narrow.format(d)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks.map((week, w) => (
                  <tr key={w}>
                    {week.map((d, i) => {
                      if (!d) return <td key={i} role="gridcell" className="calendar__cell" />;
                      const isStart = sameDay(d, shown?.start);
                      const isEnd = sameDay(d, shown?.end);
                      const inRange = !!shown && d >= shown.start && d <= shown.end;
                      const blocked = isDateDisabled?.(d);
                      const off = (!!min && d < min) || (!!max && d > max) || !!blocked;
                      const day = (
                        <button
                          type="button"
                          data-date={dayKey(d)}
                          tabIndex={sameDay(d, tabDay) ? 0 : -1}
                          aria-label={full.format(d)}
                          aria-current={sameDay(d, today) ? "date" : undefined}
                          aria-disabled={off || undefined}
                          className={cx("calendar__day", sameDay(d, today) && "calendar__day--today", (isStart || isEnd) && "calendar__day--selected", off && "calendar__day--disabled")}
                          onClick={() => (off ? showReason(d) : pick(d))}
                          onKeyDown={onKeyDown}
                          onFocus={() => {
                            setFocused(d);
                            hideReason(d);
                          }}
                          onPointerEnter={() => {
                            if (anchor) setHover(d);
                            hideReason(d);
                          }}
                        >
                          {dayNumber.format(d.getDate())}
                        </button>
                      );
                      return (
                        <td
                          key={i}
                          role="gridcell"
                          aria-selected={inRange}
                          className={cx("calendar__cell", range && inRange && "calendar__cell--in-range", range && isStart && "calendar__cell--range-start", range && isEnd && "calendar__cell--range-end")}
                        >
                          {typeof blocked === "string" && blocked ? <Tooltip content={blocked} open={tapped === dayKey(d)}>{day}</Tooltip> : day}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
