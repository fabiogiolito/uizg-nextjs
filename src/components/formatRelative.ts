import type { Labels } from "./labels";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * "just now", "3 min ago", "in 2 hours", "yesterday", then after a week a short date: "Mar 4", or
 * "Mar 4, 2025" in another year. Days are calendar days in the local time zone.
 */
export function formatRelative(date: Date, now = new Date(), locale?: string, numeric: "auto" | "always" = "auto") {
  const ms = date.getTime() - now.getTime();
  const rtf = (style?: "short") => new Intl.RelativeTimeFormat(locale, { numeric, style });
  const minutes = Math.round(ms / MINUTE);
  if (!minutes) {
    const auto = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    return auto.resolvedOptions().locale.startsWith("en") ? "just now" : auto.format(0, "second");
  }
  // English abbreviates to "min." with a period in some ICU versions and without in others.
  if (Math.abs(minutes) < 60) return rtf("short").format(minutes, "minute").replace("min.", "min");
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(date) - midnight(now)) / DAY);
  const hours = Math.round(ms / HOUR);
  if (Math.abs(hours) < 24 || !days) return rtf().format(hours, "hour");
  if (Math.abs(days) < 7) return rtf().format(days, "day");
  return date.toLocaleDateString(locale, { month: "short", day: "numeric", year: date.getFullYear() === now.getFullYear() ? undefined : "numeric" });
}

/**
 * The shortest form, for dense lists: "now", "5m", "3h", "1d", "2w", "2mo", "1y", the same either side of now.
 * It never switches to a date. `label` writes the unit, from the labels.
 */
export function formatCompact(date: Date, now: Date | undefined, label: Labels["compactTime"]) {
  const s = Math.abs(date.getTime() - (now ?? new Date()).getTime()) / 1000;
  const units: [number, Parameters<typeof label>[1]][] = [[31_536_000, "year"], [2_592_000, "month"], [604_800, "week"], [86_400, "day"], [3_600, "hour"], [60, "minute"]];
  const [size, unit] = units.find(([size]) => s >= size) ?? [1, "now" as const];
  return label(Math.floor(s / size), unit);
}

/** The full date and time, for a tooltip: "Wednesday, March 4, 2026 at 9:30 AM". */
export const formatFullDate = (date: Date, locale?: string) => date.toLocaleString(locale, { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
