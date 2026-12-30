"use client";

import { useState, type ReactNode } from "react";
import { cx } from "./cx";
import { Calendar, useHydrated, type DateRange } from "./Calendar";
import { addDays, addMonths, startOfDay } from "./dates";
import { Icon, type IconType } from "./Icon";
import { useFieldControl } from "./Input";
import type { Labels } from "./labels";
import { List, ListItem } from "./List";
import { useLabels, useLocale } from "./Locale";
import { Popover, type PopoverTriggerProps } from "./Popover";
import { localeHour12, TimeList } from "./TimePicker";

type PickerBase = {
  placeholder?: string;
  min?: Date;
  max?: Date;
  /** Marks single dates unavailable. Return a string to say why, as on Calendar. */
  isDateDisabled?: (date: Date) => boolean | string;
  /** The day marked as today, the month shown when nothing is picked, and what presets count from. Defaults to the browser's; see `todayIn` for another time zone. */
  today?: Date;
  locale?: string;
  weekStartsOn?: number;
  /** How the value is written in the field. */
  format?: Intl.DateTimeFormatOptions;
  size?: "xs" | "sm" | "md" | "lg";
  icon?: IconType;
  disabled?: boolean;
  block?: boolean;
  /** Accessible name when there is no Field label. */
  "aria-label"?: string;
  className?: string;
};

/** An input-looking button that opens a Popover; its name is the field label plus the value. */
function Trigger({ props, open, text, placeholder, icon = "calendar", size = "md", disabled, block, label, className }: { props: PopoverTriggerProps; open: boolean; text: string | null; placeholder: string; icon?: IconType; size?: PickerBase["size"]; disabled?: boolean; block?: boolean; label?: string; className?: string }) {
  const field = useFieldControl();
  const name = field.label ?? label;
  // The value is written after hydration: the server's ICU can space ranges differently from the browser's.
  const hydrated = useHydrated();
  const shown = text && !hydrated ? "" : (text ?? placeholder);
  return (
    <button
      type="button"
      {...props}
      disabled={disabled}
      aria-label={[name, shown].filter(Boolean).join(", ")}
      aria-describedby={field.aria["aria-describedby"]}
      className={cx("input", "date-picker__trigger", size !== "md" && `input--${size}`, block && "date-picker__trigger--block", open && "date-picker__trigger--open", className)}
    >
      <Icon name={icon} className="input__icon" />
      <span className={cx("date-picker__value", !text && "date-picker__value--placeholder")}>{shown}</span>
    </button>
  );
}

export type DatePickerProps = PickerBase & {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  /** Also pick a time of day: a list of times every 15 minutes beside the calendar. Picking a time closes it. */
  time?: boolean;
};

/** A date field that opens a Calendar in a Popover. Picking a day (or with `time`, a time) closes it and returns focus to the field. */
export function DatePicker({ value: valueProp, defaultValue = null, onChange, placeholder, min, max, isDateDisabled, today, locale: localeProp, weekStartsOn, time, format = time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }, size, icon, disabled, block, "aria-label": ariaLabel, className }: DatePickerProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const locale = useLocale(localeProp);
  const text = value ? new Intl.DateTimeFormat(locale, format).format(value) : null;
  const set = (d: Date) => {
    setValueState(d);
    onChange?.(d);
  };
  const calendar = (close: () => void) => (
    <Calendar
      autoFocus
      value={value}
      min={min}
      max={max}
      isDateDisabled={isDateDisabled}
      today={today}
      locale={locale}
      weekStartsOn={weekStartsOn}
      onChange={(d) => {
        // With a time, the day keeps the picked time and the panel stays open for it.
        set(time && value ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), value.getHours(), value.getMinutes()) : d);
        if (!time) close();
      }}
    />
  );
  return (
    <Popover
      className={cx("date-picker", block && "date-picker--block")}
      panelClassName="date-picker__panel"
      trigger={(props, open) => <Trigger props={props} open={open} text={text} placeholder={placeholder ?? (time ? t.pickDateTime : t.pickDate)} icon={icon} size={size} disabled={disabled} block={block} label={ariaLabel} className={className} />}
      content={(close) =>
        time ? (
          <div className="date-picker__layout">
            {calendar(close)}
            <TimeList
              className="date-picker__times"
              value={value ? value.getHours() * 60 + value.getMinutes() : null}
              step={15}
              hour12={localeHour12(locale)}
              onSelect={(t) => {
                const d = startOfDay(value ?? today ?? new Date());
                d.setHours(Math.floor(t / 60), t % 60);
                set(d);
                close();
              }}
            />
          </div>
        ) : (
          calendar(close)
        )
      }
    />
  );
}

export type DateRangePreset = {
  label: ReactNode;
  /** Gets the picker's `today`. */
  range: (today?: Date) => DateRange;
};

/** Common ranges ending today. LocaleProvider translates them; pass your own list to change them. */
export const dateRangePresets: DateRangePreset[] = [
  { label: "Today", range: (today = new Date()) => ({ start: startOfDay(today), end: startOfDay(today) }) },
  { label: "Last 7 days", range: (today = new Date()) => ({ start: addDays(today, -6), end: startOfDay(today) }) },
  { label: "Last 30 days", range: (today = new Date()) => ({ start: addDays(today, -29), end: startOfDay(today) }) },
  { label: "This month", range: (t = new Date()) => ({ start: new Date(t.getFullYear(), t.getMonth(), 1), end: new Date(t.getFullYear(), t.getMonth() + 1, 0) }) },
  { label: "Last month", range: (t = new Date()) => ({ start: new Date(t.getFullYear(), t.getMonth() - 1, 1), end: new Date(t.getFullYear(), t.getMonth(), 0) }) },
  { label: "This year", range: (t = new Date()) => ({ start: new Date(t.getFullYear(), 0, 1), end: new Date(t.getFullYear(), 11, 31) }) },
];

/** The built-in presets follow the language; your own keep their label. */
const presetLabel = (preset: DateRangePreset, t: Labels) =>
  [t.today, t.last7Days, t.last30Days, t.thisMonth, t.lastMonth, t.thisYear][dateRangePresets.indexOf(preset)] ?? preset.label;

export type DateRangePickerProps = PickerBase & {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (range: DateRange) => void;
  /** Months shown side by side. */
  months?: number;
  /** Quick ranges listed beside the calendar. Pass dateRangePresets for the common ones. */
  presets?: DateRangePreset[];
};

/** A range field: two months side by side, pick the start then the end, or a preset. Closes once the range is complete. */
export function DateRangePicker({ value: valueProp, defaultValue = null, onChange, placeholder, min, max, isDateDisabled, today, locale: localeProp, weekStartsOn, format = { dateStyle: "medium" }, size, icon, disabled, block, months = 2, presets, "aria-label": ariaLabel, className }: DateRangePickerProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const locale = useLocale(localeProp);
  const text = value ? new Intl.DateTimeFormat(locale, format).formatRange(value.start, value.end) : null;
  const commit = (r: DateRange, close: () => void) => {
    setValueState(r);
    onChange?.(r);
    close();
  };
  return (
    <Popover
      className={cx("date-picker", block && "date-picker--block")}
      panelClassName="date-picker__panel"
      trigger={(props, open) => <Trigger props={props} open={open} text={text} placeholder={placeholder ?? t.pickDates} icon={icon} size={size} disabled={disabled} block={block} label={ariaLabel} className={className} />}
      content={(close) => (
        <div className="date-picker__layout">
          {presets && (
            <List className="date-picker__presets" aria-label={t.presets}>
              {presets.map((p, i) => (
                <ListItem key={i} label={presetLabel(p, t)} onClick={() => commit(p.range(today), close)} />
              ))}
            </List>
          )}
          <Calendar
            range
            autoFocus
            months={months}
            // Show the start month first, or this month and the ones before it when nothing is picked yet.
            defaultMonth={value?.start ?? addMonths(today ?? new Date(), 1 - months)}
            value={value}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            today={today}
            locale={locale}
            weekStartsOn={weekStartsOn}
            onChange={(r) => commit(r, close)}
          />
        </div>
      )}
    />
  );
}
