"use client";

import { useCallback, useSyncExternalStore, type HTMLAttributes, type Ref } from "react";
import { cx } from "./cx";
import { formatCompact, formatFullDate, formatRelative } from "./formatRelative";
import { useLabels, useProvidedLocale } from "./Locale";
import { Tooltip } from "./Tooltip";

const FAST = 30_000;
const HOUR = 3_600_000;

/* One timer for every instance on the page. It runs at the pace of the neediest one and stops while the page is hidden. */
const instances = new Map<() => void, number>();
let timer: ReturnType<typeof setTimeout> | undefined;
let due = Infinity;

/** Every 30s within an hour of now, otherwise hourly, or sooner when a future time gets within the hour. */
function delayFor(time: number) {
  const ahead = time - Date.now();
  if (Math.abs(ahead) < HOUR) return FAST;
  return ahead > 0 ? Math.min(HOUR, Math.max(FAST, ahead - HOUR)) : HOUR;
}
function stop() {
  clearTimeout(timer);
  due = Infinity;
}
/** Moves the next tick earlier if this time needs it; never later, so new instances can't postpone it. */
function schedule(time: number) {
  const delay = delayFor(time);
  if (document.hidden || Date.now() + delay >= due) return;
  clearTimeout(timer);
  due = Date.now() + delay;
  timer = setTimeout(tick, delay);
}
function tick() {
  stop();
  for (const [update, time] of [...instances]) {
    update();
    schedule(time);
  }
}
const onVisibility = () => (document.hidden ? stop() : tick());

function subscribeClock(update: () => void, time: number) {
  if (!instances.size) document.addEventListener("visibilitychange", onVisibility);
  instances.set(update, time);
  schedule(time);
  return () => {
    instances.delete(update);
    if (instances.size) return;
    document.removeEventListener("visibilitychange", onVisibility);
    stop();
  };
}
const noSubscribe = () => () => {};

export type RelativeTimeProps = Omit<HTMLAttributes<HTMLTimeElement>, "children"> & {
  date: Date | string | number;
  /** BCP 47 locale. Defaults to the browser's. */
  locale?: string;
  /** "auto" says "yesterday", "always" says "1 day ago". */
  numeric?: "auto" | "always";
  /** The shortest form: "now", "5m", "3h", "1d", "2w", "2mo", "1y". The tooltip still has the full date. */
  compact?: boolean;
  /** No tooltip with the full date, and no Tab stop for it. Use it inside buttons and links. */
  hideTooltip?: boolean;
  /** Fixed reference time instead of the clock; the text then never updates. */
  now?: Date;
  ref?: Ref<HTMLTimeElement>;
};

/**
 * A `<time>` that reads "just now", "3 min ago", "yesterday" or "in 2 hours", then a short date after
 * a week, and keeps itself up to date. The full date and time is in a tooltip on hover and focus. The
 * server renders the plain UTC date, which doesn't depend on the clock; the relative text replaces it
 * on hydration.
 */
export function RelativeTime({ date: dateProp, locale: localeProp, numeric = "auto", compact, hideTooltip, now, className, ...rest }: RelativeTimeProps) {
  const t = useLabels();
  const provided = useProvidedLocale();
  const locale = localeProp ?? provided;
  const time = new Date(dateProp).getTime();
  const valid = !Number.isNaN(time);
  const live = valid && !now;
  const subscribe = useCallback((update: () => void) => (live ? subscribeClock(update, time) : noSubscribe()), [live, time]);
  // The snapshot is the text itself, so a tick only re-renders the instances whose text changed.
  const text = useSyncExternalStore(
    subscribe,
    () => (valid ? (compact ? formatCompact(new Date(time), now, t.compactTime) : formatRelative(new Date(time), now, locale, numeric)) : ""),
    () => (valid ? new Date(time).toLocaleDateString(locale ?? "en-US", { dateStyle: "medium", timeZone: "UTC" }) : ""),
  );
  // Not a date: show what was given rather than crash the page.
  if (!valid) return <span className={className}>{String(dateProp)}</span>;

  const date = new Date(time);
  // Suppressed for callers that compute the date from the clock on both server and client ("5 minutes ago").
  const element = (
    <time suppressHydrationWarning tabIndex={hideTooltip ? undefined : 0} {...rest} dateTime={date.toISOString()} className={cx("relative-time", className)}>
      {text}
    </time>
  );
  return hideTooltip ? element : <Tooltip content={formatFullDate(date, locale)}>{element}</Tooltip>;
}
