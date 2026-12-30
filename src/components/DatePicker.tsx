"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { Calendar, useHydrated, type DateRange } from "./Calendar";
import { DateInput, datePlaceholder, useDateEntries, type DateDetails } from "./DateInput";
import { addDays, addMonths, checkRange, startOfDay, toDateValue, type DateValidity } from "./dates";
import { Icon, type IconType } from "./Icon";
import { Field, useFieldControl } from "./Input";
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

/** What a form submits. The time zone decides the day, so the server leaves it empty. */
function HiddenDate({ name, value, time, disabled }: { name?: string; value: Date | null; time?: boolean; disabled?: boolean }) {
  const hydrated = useHydrated();
  return name ? <input type="hidden" name={name} value={hydrated ? toDateValue(value, time) : ""} disabled={disabled} /> : null;
}

/** The calendar button at the end of an editable field. */
function OpenButton({ props, size = "md", icon = "calendar", disabled }: { props: Omit<PopoverTriggerProps, "style">; size?: PickerBase["size"]; icon?: IconType; disabled?: boolean }) {
  const t = useLabels();
  return <Button {...props} size={size === "lg" ? "md" : size === "md" ? "sm" : size} variant="ghost" icon={icon} disabled={disabled} aria-label={t.openCalendar} className="date-picker__button" />;
}

type ButtonOnly = {
  /** Type the date as well: a text input with a calendar button at the end. */
  editable?: false;
  /** How the value is written in the field. Not with `editable`, where the text must also be readable back. */
  format?: Intl.DateTimeFormatOptions;
  required?: undefined;
};
type Editable = {
  editable: true;
  format?: undefined;
  /** A native form doesn't submit while the field is empty. */
  required?: boolean;
};

export type DatePickerProps = PickerBase & {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Also pick a time of day: a list of times every 15 minutes beside the calendar. Picking a time closes it. `min` and `max` still compare whole days. */
  time?: boolean;
  /** Adds a hidden input for forms: "2027-12-31", or "2027-12-31T14:30" with `time`, in local time. Empty without a date. */
  name?: string;
} & (
    | (ButtonOnly & { onChange?: (date: Date) => void })
    | (Editable & {
        /** Null when the field is empty or its text is rejected; `validity` and `message` then say why. The text stays to be corrected. */
        onChange?: (date: Date | null, details: DateDetails) => void;
      })
  );

/**
 * A date field that opens a Calendar in a Popover. Picking a day (or with `time`, a time) closes it and returns focus to the field.
 * With `editable` the date can be typed too, in the locale's order: "31/12/2027", "311227", "31/12". It is read on blur or Enter,
 * Escape restores the last date and ArrowDown opens the calendar.
 */
export function DatePicker({ value: valueProp, defaultValue = null, onChange, placeholder, min, max, isDateDisabled, today, locale: localeProp, weekStartsOn, time, format = time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }, size, icon, disabled, block, editable, name, required, "aria-label": ariaLabel, className }: DatePickerProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const locale = useLocale(localeProp);
  const text = value ? new Intl.DateTimeFormat(locale, format).format(value) : null;
  const [open, setOpen] = useState(false);
  const entry = useDateEntries(
    { date: value },
    {
      locale, today, time, min, max, isDateDisabled,
      onChange: ({ date }, { date: details }) => {
        setValueState(date);
        (onChange as ((date: Date | null, details: DateDetails) => void) | undefined)?.(date, details as DateDetails);
      },
    },
  );
  const set = (d: Date) => {
    if (editable) return entry.pick({ date: d });
    setValueState(d);
    (onChange as ((date: Date) => void) | undefined)?.(d);
  };
  // After a rejected entry the value is empty, but the time picked before still counts.
  const current = editable ? entry.last("date") : value;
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
        set(time && current ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), current.getHours(), current.getMinutes()) : d);
        if (!time) close();
      }}
    />
  );
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      className={cx("date-picker", block && "date-picker--block")}
      panelClassName="date-picker__panel"
      panelLabel={editable ? (time ? t.pickDateTime : t.pickDate) : undefined}
      trigger={({ style, ...props }, open) => (
        <>
          {editable ? (
            <DateInput
              field={entry.field("date")}
              onOpen={() => setOpen(true)}
              size={size}
              disabled={disabled}
              required={required}
              inputMode={time ? undefined : "numeric"}
              placeholder={placeholder ?? datePlaceholder(locale, t, time)}
              aria-label={ariaLabel}
              className={cx("date-picker__field", time && "date-picker__field--time", className)}
              containerStyle={style as CSSProperties}
              trailing={<OpenButton props={props} size={size} icon={icon} disabled={disabled} />}
            />
          ) : (
            <Trigger props={{ style, ...props }} open={open} text={text} placeholder={placeholder ?? (time ? t.pickDateTime : t.pickDate)} icon={icon} size={size} disabled={disabled} block={block} label={ariaLabel} className={className} />
          )}
          <HiddenDate name={name} value={value} time={time} disabled={disabled} />
        </>
      )}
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
                const d = startOfDay(current ?? today ?? new Date());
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

/** A range being filled in: either end can be missing. */
export type PartialDateRange = { start: Date | null; end: Date | null };
export type DateRangeDetails = Record<"start" | "end", DateDetails<DateValidity | "out-of-order">>;

export type DateRangePickerProps = PickerBase & {
  /** Months shown side by side. */
  months?: number;
  /** Quick ranges listed beside the calendar. Pass dateRangePresets for the common ones. */
  presets?: DateRangePreset[];
  /** Adds hidden inputs for forms, with each end as "2027-12-31". */
  startName?: string;
  endName?: string;
} & (
    | (ButtonOnly & { value?: DateRange | null; defaultValue?: DateRange | null; onChange?: (range: DateRange) => void; errors?: undefined })
    | (Editable & {
        value?: PartialDateRange | null;
        defaultValue?: PartialDateRange | null;
        /** An end is null when its field is empty or its text is rejected; its details then say why. */
        onChange?: (range: PartialDateRange, details: DateRangeDetails) => void;
        /** A message under one end, which it marks invalid: the ones onChange gives, or your own. */
        errors?: { start?: string; end?: string };
      })
  );

/**
 * A range field: two months side by side, pick the start then the end, or a preset. Closes once the range is complete.
 * With `editable`, two inputs to type in as in DatePicker; if the start is after the end, the one edited last is rejected.
 */
export function DateRangePicker({ value: valueProp, defaultValue = null, onChange, placeholder, min, max, isDateDisabled, today, locale: localeProp, weekStartsOn, format = { dateStyle: "medium" }, size, icon, disabled, block, months = 2, presets, editable, startName, endName, required, errors, "aria-label": ariaLabel, className }: DateRangePickerProps) {
  const t = useLabels();
  const group = useFieldControl();
  const [open, setOpen] = useState(false);
  const [valueState, setValueState] = useState<PartialDateRange | null>(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const locale = useLocale(localeProp);
  const { start = null, end = null } = value ?? {};
  const range = start && end ? { start, end } : null;
  const text = range ? new Intl.DateTimeFormat(locale, format).formatRange(range.start, range.end) : null;
  const entry = useDateEntries<"start" | "end">(
    { start, end },
    {
      locale, today, min, max, isDateDisabled,
      check: (dates, edited) => {
        const rejected = checkRange(dates.start, dates.end, edited);
        return rejected && [rejected, { validity: "out-of-order", message: rejected === "start" ? t.startAfterEnd : t.endBeforeStart }];
      },
      onChange: (dates, details) => {
        setValueState(dates);
        (onChange as ((range: PartialDateRange, details: DateRangeDetails) => void) | undefined)?.(dates, details);
      },
    },
  );
  const commit = (r: DateRange, close: () => void) => {
    if (editable) entry.pick(r);
    else {
      setValueState(r);
      (onChange as ((range: DateRange) => void) | undefined)?.(r);
    }
    close();
  };
  const name = group.label ?? ariaLabel;
  /** One end of an editable range, in a Field of its own so its message and red border are only its own. */
  const input = (k: "start" | "end", trailing?: ReactNode) => (
    <Field hint={errors?.[k]} error={!!errors?.[k]}>
      <DateInput
        field={entry.field(k)}
        onOpen={() => setOpen(true)}
        size={size}
        disabled={disabled}
        required={required}
        inputMode="numeric"
        placeholder={placeholder ?? datePlaceholder(locale, t)}
        aria-label={[name, k === "start" ? t.startDate : t.endDate].filter(Boolean).join(", ")}
        {...(group.aria["aria-invalid"] && { "aria-invalid": true })}
        trailing={trailing}
      />
    </Field>
  );
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      className={cx("date-picker", block && "date-picker--block")}
      panelClassName="date-picker__panel"
      panelLabel={editable ? t.pickDates : undefined}
      trigger={({ style, ...props }, open) => (
        <>
          {editable ? (
            <div role="group" aria-label={name} aria-describedby={group.aria["aria-describedby"]} style={style} className={cx("date-picker__range", size && size !== "md" && `date-picker__range--${size}`, className)}>
              <div className="date-picker__end">
                {input("start")}
                {/* With the start, so it never wraps onto a line of its own. */}
                <span aria-hidden="true" className="date-picker__dash">–</span>
              </div>
              <div className="date-picker__end">{input("end", <OpenButton props={props} size={size} icon={icon} disabled={disabled} />)}</div>
            </div>
          ) : (
            <Trigger props={{ style, ...props }} open={open} text={text} placeholder={placeholder ?? t.pickDates} icon={icon} size={size} disabled={disabled} block={block} label={ariaLabel} className={className} />
          )}
          <HiddenDate name={startName} value={start} disabled={disabled} />
          <HiddenDate name={endName} value={end} disabled={disabled} />
        </>
      )}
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
            // Show the start month first (or the end's, when only that is set), or this month and the ones before it when nothing is picked yet.
            defaultMonth={start ?? end ?? addMonths(today ?? new Date(), 1 - months)}
            value={range}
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
