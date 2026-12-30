"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useHydrated } from "./Calendar";
import { cx } from "./cx";
import { dateParts, dateValidity, formatDateInput, formatTime, parseDateInput, toDateValue, type DateBounds, type DateValidity } from "./dates";
import { Input, type InputProps } from "./Input";
import type { Labels } from "./labels";
import { useLabels } from "./Locale";
import { localeHour12 } from "./TimePicker";

/** What onChange says about a typed date: `validity` is null when it is fine or empty, `message` is the sentence for a Field's hint. */
export type DateDetails<V extends string = DateValidity> = { validity: V | null; message?: string };

type AnyDetails = DateDetails<DateValidity | "out-of-order">;
const OK: AnyDetails = { validity: null };

/** What is in a field when it isn't just its value: text being typed, or text that was rejected and stays to be corrected. */
type Entry = {
  text: string;
  /** Changed since it was last read. */
  typing: boolean;
  /** From the last time it was read. */
  details: AnyDetails;
  /** The last good value, for Escape and for the time a date typed alone keeps. */
  last: Date | null;
};

type Options<K extends string> = DateBounds & {
  locale: string;
  today?: Date;
  time?: boolean;
  /** Checks the dates against each other, given the field edited last: the one to reject and why. */
  check?: (dates: Record<K, Date | null>, edited: K) => [K, AnyDetails] | null;
  onChange: (dates: Record<K, Date | null>, details: Record<K, AnyDetails>) => void;
};

/** The typed text of one or more date fields: reads it on commit, reports what is wrong and keeps rejected text. */
export function useDateEntries<K extends string>(values: Record<K, Date | null>, { locale, today, time, check, onChange, ...bounds }: Options<K>) {
  const t = useLabels();
  // The date's day depends on the time zone, so the server leaves it out, as DatePicker's button does.
  const hydrated = useHydrated();
  const hour12 = time ? localeHour12(locale) : undefined;
  const keys = Object.keys(values) as K[];
  const each = <T,>(make: (k: K) => T) => Object.fromEntries(keys.map((k) => [k, make(k)])) as Record<K, T>;
  const [entries, setEntries] = useState<Partial<Record<K, Entry>>>({});
  const show = (d: Date | null) => (d ? formatDateInput(d, locale, hour12) : "");

  // Another date from outside replaces what is in the field; the null of a rejected entry doesn't.
  const stamps = each((k) => toDateValue(values[k], time));
  const [seen, setSeen] = useState(stamps);
  const moved = keys.filter((k) => stamps[k] !== seen[k]);
  if (moved.length) {
    setSeen(stamps);
    const replaced = moved.filter((k) => stamps[k] && entries[k]);
    if (replaced.length) setEntries({ ...entries, ...Object.fromEntries(replaced.map((k) => [k, undefined])) });
  }

  const last = (k: K) => values[k] ?? entries[k]?.last ?? null;

  const read = (text: string, current: Date | null): { date: Date | null; details: AnyDetails } => {
    if (!text.trim()) return { date: null, details: OK };
    const now = today ?? new Date();
    const date = current && text === show(current) ? current : parseDateInput(text, { locale, today: now, time, current });
    const reject = (validity: DateValidity, message: string) => ({ date: null, details: { validity, message } });
    if (!date) {
      const timeMissing = time && parseDateInput(text, { locale, today: now });
      return reject("unreadable", timeMissing ? t.timeMissing(formatTime(14 * 60 + 30, !!hour12)) : t.dateUnreadable(show(new Date(now.getFullYear(), 11, 31, 14, 30))));
    }
    const { validity, reason } = dateValidity(date, bounds);
    if (validity === "too-early") return reject(validity, t.dateTooEarly(formatDateInput(bounds.min!, locale)));
    if (validity === "too-late") return reject(validity, t.dateTooLate(formatDateInput(bounds.max!, locale)));
    if (validity) return reject(validity, reason ?? t.dateUnavailable);
    return { date, details: OK };
  };

  /** Reads every field again, from `texts`, its entry or its value, and reports what changed. */
  const commit = (texts: Partial<Record<K, string>>, edited: K) => {
    const next = each((k) => {
      const entry = entries[k];
      const text = texts[k] ?? entry?.text ?? show(values[k]);
      // A value nobody edited is left alone, even one the app set outside min and max.
      const untouched = !entry?.details.validity && text === show(values[k]);
      return { text, ...(untouched ? { date: values[k], details: OK } : read(text, last(k))) };
    });
    const rejected = check?.(each((k) => next[k].date), edited);
    if (rejected) next[rejected[0]] = { ...next[rejected[0]], date: null, details: rejected[1] };
    setEntries(each((k) => (next[k].details.validity ? { text: next[k].text, typing: false, details: next[k].details, last: last(k) } : undefined)));
    // Also when only a problem went away, so the app can clear its error.
    const changed = keys.some((k) => toDateValue(next[k].date, time) !== stamps[k] || next[k].details.validity || entries[k]?.details.validity);
    if (changed) onChange(each((k) => next[k].date), each((k) => next[k].details));
  };

  return {
    last,
    /** Sets dates picked in the panel. They are checked too: a time list or a preset can give one that isn't allowed. */
    pick: (dates: Partial<Record<K, Date>>) => commit(Object.fromEntries(Object.entries<Date | undefined>(dates).map(([k, d]) => [k, show(d ?? null)])) as Partial<Record<K, string>>, keys[keys.length - 1]),
    /** Props for the DateInput of one field. */
    field: (k: K) => {
      const entry = entries[k];
      return {
        text: entry?.text ?? (hydrated ? show(values[k]) : ""),
        details: entry?.details ?? OK,
        onType: (text: string) => setEntries({ ...entries, [k]: { text, typing: true, details: entry?.details ?? OK, last: last(k) } }),
        onCommit: () => {
          if (entry?.typing) commit({}, k);
        },
        onRevert: () => {
          if (entry?.details.validity) commit({ [k]: show(entry.last) } as Partial<Record<K, string>>, k);
          else setEntries({ ...entries, [k]: undefined });
          return !!entry;
        },
      };
    },
  };
}

/** "dd/mm/yyyy" in the locale's order, for a field's placeholder. */
export function datePlaceholder(locale: string, t: Labels, time?: boolean) {
  const { order, separator } = dateParts(locale);
  const parts = { day: t.dayPlaceholder, month: t.monthPlaceholder, year: t.yearPlaceholder };
  return `${order.map((part) => parts[part]).join(separator)}${time ? ` ${t.timePlaceholder}` : ""}`;
}

export type DateInputProps = Omit<InputProps, "value" | "defaultValue" | "onChange" | "ref"> & {
  field: ReturnType<ReturnType<typeof useDateEntries>["field"]>;
  /** Opens the calendar; ArrowDown does too. */
  onOpen: () => void;
};

/** The text input of DatePicker and DateRangePicker with `editable`. Read on blur and Enter, reverted with Escape. */
export function DateInput({ field, onOpen, className, ...rest }: DateInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  const { validity, message } = field.details;
  // Before the browser checks the form, when Enter both reads the text and submits.
  useLayoutEffect(() => {
    ref.current?.setCustomValidity(message ?? "");
  }, [message]);
  return (
    <Input
      autoComplete="off"
      {...rest}
      {...(validity && { "aria-invalid": true })}
      ref={ref}
      className={cx("date-input", validity && "input--error", className)}
      value={field.text}
      onChange={(e) => field.onType(e.target.value)}
      onBlur={field.onCommit}
      onKeyDown={(e) => {
        if (e.key === "Enter") field.onCommit();
        else if (e.key === "Escape" && field.onRevert()) {
          e.preventDefault();
          e.stopPropagation();
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          field.onCommit();
          onOpen();
        }
      }}
    />
  );
}
