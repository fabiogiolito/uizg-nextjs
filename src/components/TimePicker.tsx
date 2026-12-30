"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cx } from "./cx";
import { Button } from "./Button";
import { useLocale } from "./Calendar";
import { Input } from "./Input";
import { List, ListItem } from "./List";
import { useLabels } from "./Locale";
import { Popover } from "./Popover";

/** "14:30" → 870 minutes after midnight. */
export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
/** 870 → "14:30". */
export const fromMinutes = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export function formatTime(min: number, hour12: boolean) {
  const h = Math.floor(min / 60);
  const mm = String(min % 60).padStart(2, "0");
  return hour12 ? `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}` : `${String(h).padStart(2, "0")}:${mm}`;
}

/** Reads what people type: "9", "930", "9:30", "21:30", "9pm", "9:30 a.m.". Null when it is not a time. */
export function parseTime(text: string): number | null {
  const m = /^\s*(\d{1,2})(?:[:.h]?(\d{2}))?\s*(?:([ap])\.?\s*m?\.?)?\s*$/i.exec(text);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (min > 59) return null;
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (m[3].toLowerCase() === "p" ? 12 : 0);
  } else if (h > 23) return null;
  return h * 60 + min;
}

/** Whether the locale writes times with AM/PM. */
export const localeHour12 = (locale: string) => !!new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12;

/** A listbox of times every `step` minutes. One Tab stop on the picked time (or the first); arrows and typeahead move. */
export function TimeList({ value, step, hour12, onSelect, className }: { value: number | null; step: number; hour12: boolean; onSelect: (min: number) => void; className?: string }) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  const times = Array.from({ length: Math.ceil(1440 / step) }, (_, i) => i * step);
  // The closest listed time to the value is the selected one, so a typed 9:10 still lands near 9:15.
  const selected = value === null ? null : times.reduce((a, b) => (Math.abs(b - value) < Math.abs(a - value) ? b : a));
  // Open with the picked time in the middle of the list.
  useLayoutEffect(() => {
    const list = ref.current;
    const el = list?.querySelector<HTMLElement>(".list__item--selected");
    if (list && el) list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
  }, []);
  return (
    <List ref={ref} role="listbox" navigable aria-label={labels.times} className={cx("time-list", className)}>
      {times.map((t) => (
        <ListItem key={t} label={formatTime(t, hour12)} selected={t === selected} aria-selected={t === selected} onClick={() => onSelect(t)} />
      ))}
    </List>
  );
}

export type TimePickerProps = {
  /** "HH:mm" in 24-hour time, as `<input type="time">`; null when empty. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (time: string | null) => void;
  placeholder?: string;
  /** Minutes between the times in the list. Typing takes any minute. */
  step?: number;
  /** AM/PM or 24-hour. Defaults to the locale's. */
  hour12?: boolean;
  locale?: string;
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  block?: boolean;
  /** Accessible name when there is no Field label. */
  "aria-label"?: string;
  className?: string;
};

/**
 * A time field: type a time ("930", "9:30pm", "21:30") or pick one from the list the clock button
 * opens. Typing is read on blur or Enter; Escape reverts it. ArrowDown opens the list.
 */
export function TimePicker({ value: valueProp, defaultValue = null, onChange, placeholder, step = 15, hour12: hour12Prop, locale: localeProp, size = "md", disabled, block, "aria-label": ariaLabel, className }: TimePickerProps) {
  const t = useLabels();
  const [valueState, setValueState] = useState(defaultValue);
  const value = valueProp === undefined ? valueState : valueProp;
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const locale = useLocale(localeProp);
  const hour12 = hour12Prop ?? localeHour12(locale);
  const minutes = value ? toMinutes(value) : null;

  const commit = (min: number | null) => {
    setDraft(null);
    const next = min === null ? null : fromMinutes(min);
    if (next === value) return;
    setValueState(next);
    onChange?.(next);
  };
  const commitDraft = () => {
    if (draft === null) return;
    if (draft.trim() === "") return commit(null);
    const min = parseTime(draft);
    // Unreadable text goes back to the last good value.
    if (min === null) setDraft(null);
    else commit(min);
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      className={cx("time-picker", block && "time-picker--block")}
      panelClassName="time-picker__panel"
      trigger={({ style, ...props }) => (
        <Input
          size={size}
          disabled={disabled}
          className={cx("time-picker__field", className)}
          containerStyle={style as CSSProperties}
          aria-label={ariaLabel}
          placeholder={placeholder ?? (hour12 ? "9:00 AM" : "09:00")}
          autoComplete="off"
          value={draft ?? (minutes === null ? "" : formatTime(minutes, hour12))}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitDraft();
            else if (e.key === "Escape" && draft !== null) {
              e.preventDefault();
              e.stopPropagation();
              setDraft(null);
            } else if (e.key === "ArrowDown" && !open) {
              e.preventDefault();
              commitDraft();
              setOpen(true);
            }
          }}
          trailing={<Button {...props} size={size === "lg" ? "md" : size === "md" ? "sm" : size} variant="ghost" icon="clock" disabled={disabled} aria-label={t.chooseTime} className="time-picker__button" />}
        />
      )}
      content={(close) => (
        <TimeList
          value={minutes}
          step={step}
          hour12={hour12}
          onSelect={(t) => {
            commit(t);
            close();
          }}
        />
      )}
    />
  );
}
