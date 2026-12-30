/*
  Local calendar math shared by Calendar, DatePicker and EventCalendar. Days are stepped through the
  Date constructor, never by adding 24 hours, so days that are 23 or 25 hours long (DST) stay whole.
  Self-check: node src/components/dates.check.mjs
*/
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Same day n months later, clamped to the month's length (Jan 31 + 1 month is Feb 28). */
export const addMonths = (d: Date, n: number) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.toDateString() === b.toDateString();
export const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** Today in a time zone ("Europe/Lisbon"), as midnight of that day in the browser's zone, for `today` and `min`. Throws for a zone Intl doesn't know. */
export function todayIn(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, calendar: "gregory", numberingSystem: "latn", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date());
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return new Date(get("year"), get("month") - 1, get("day"));
}

type WeekInfo = { firstDay: number; weekend?: number[] };
type WeekLocale = Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
export function localeWeekStart(locale: string) {
  try {
    const l = new Intl.Locale(locale) as WeekLocale;
    const first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
    if (first) return first % 7; // Intl counts 1 (Monday) to 7 (Sunday)
  } catch {}
  return 0; // ponytail: browsers without Intl week info start on Sunday; pass weekStartsOn to override
}

/** Regions where people start the week on another day than Intl's data says. */
const WEEK_START: Record<string, number> = { PT: 1 };
/** For browsers without Intl week info; every other region starts on Monday. */
const SUNDAY = "AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW";
const SATURDAY = "AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY";

/** Like localeWeekStart, with a table for what Intl doesn't say or gets wrong. Used when a LocaleProvider sets the locale. */
export function regionWeekStart(locale: string) {
  let region = "";
  let first: number | undefined;
  try {
    const l = new Intl.Locale(locale) as WeekLocale;
    region = l.maximize().region ?? "";
    // An explicit "-u-fw-" wins over what the region usually does.
    if (!/-u-.*\bfw-/.test(locale) && region in WEEK_START) return WEEK_START[region];
    first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
  } catch {}
  if (first) return first % 7;
  return region === "MV" ? 5 : SATURDAY.includes(region || "-") ? 6 : SUNDAY.includes(region || "-") ? 0 : 1;
}

/** The locale's weekend as Date.getDay() numbers, e.g. [6, 0]; Saturday and Sunday where Intl doesn't say. */
export function localeWeekend(locale: string) {
  try {
    const l = new Intl.Locale(locale) as WeekLocale;
    const weekend = (l.getWeekInfo?.() ?? l.weekInfo)?.weekend;
    if (weekend?.length) return weekend.map((d) => d % 7);
  } catch {}
  return [6, 0];
}

export const startOfWeek = (d: Date, weekStart: number) => addDays(d, -((d.getDay() - weekStart + 7) % 7));
/** The 7 days of the week around d. */
export const weekDays = (d: Date, weekStart: number) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(d, weekStart), i));
/** The 6 weeks shown for d's month, always 42 days, starting on or before the 1st. */
export const monthDays = (d: Date, weekStart: number) => {
  const first = startOfWeek(new Date(d.getFullYear(), d.getMonth(), 1), weekStart);
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
};

type Span = { start: Date; end: Date; allDay?: boolean };
/** Wall-clock minutes since midnight, which is where a time sits on an hour grid on any day. */
export const minutesOf = (d: Date) => d.getHours() * 60 + d.getMinutes();
/** The end is exclusive, so an event ending at midnight is not on the next day. Every event is on its start day. */
export const isOnDay = (e: Span, day: Date) => e.start < addDays(day, 1) && (e.end > day || e.start >= day);
/** All-day events and timed ones of a day or longer, which have no useful place among the hours. */
export const isDayLong = (e: Span) => !!e.allDay || e.end >= new Date(e.start.getFullYear(), e.start.getMonth(), e.start.getDate() + 1, e.start.getHours(), e.start.getMinutes());
/** The events on a day: day-long ones first, then by start. */
export const eventsOn = <T extends Span>(events: T[], day: Date) =>
  events.filter((e) => isOnDay(e, day)).sort((a, b) => Number(isDayLong(b)) - Number(isDayLong(a)) || a.start.getTime() - b.start.getTime());

/** Shorter events take this much room, so they stay readable and clickable. */
const MIN_MINUTES = 30;
export type Placed<T> = { event: T; start: number; end: number; column: number; columns: number };
/**
 * Places a day's events between two times (minutes since midnight). Events that overlap, directly or
 * through others, share the width in equal columns. What has no place there is returned in `rest`.
 */
export function layoutDay<T extends Span>(events: T[], day: Date, from: number, to: number): { placed: Placed<T>[]; rest: T[] } {
  const placed: Placed<T>[] = [];
  const rest: T[] = [];
  for (const event of eventsOn(events, day)) {
    const start = event.start < day ? 0 : minutesOf(event.start);
    const end = event.end >= addDays(day, 1) ? 24 * 60 : minutesOf(event.end);
    if (isDayLong(event) || start >= to || (end <= from && start < from)) rest.push(event);
    else {
      const top = Math.max(start, from);
      placed.push({ event, start: top, end: Math.max(Math.min(end, to), top + MIN_MINUTES), column: 0, columns: 1 });
    }
  }
  placed.sort((a, b) => a.start - b.start || b.end - a.end);
  let group: Placed<T>[] = [];
  let ends: number[] = []; // when each column of the group is free again
  const close = () => {
    for (const p of group) p.columns = ends.length;
    group = [];
    ends = [];
  };
  for (const p of placed) {
    if (ends.every((end) => end <= p.start)) close();
    const free = ends.findIndex((end) => end <= p.start);
    p.column = free < 0 ? ends.length : free;
    ends[p.column] = p.end;
    group.push(p);
  }
  close();
  return { placed, rest };
}

/** A day and the minutes since midnight its slot starts at; negative for the whole day. */
export type Slot = { day: Date; at: number };
/** The time from one slot through another, whichever comes first. The end is exclusive: midnight after the last day for whole days. */
export function slotRange(a: Slot, b: Slot, minutes: number): { start: Date; end: Date; allDay: boolean } {
  const [first, last] = a.day < b.day || (sameDay(a.day, b.day) && a.at <= b.at) ? [a, b] : [b, a];
  if (a.at < 0) return { start: startOfDay(first.day), end: addDays(last.day, 1), allDay: true };
  const on = ({ day }: Slot, min: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min);
  const start = on(first, first.at);
  // In the hour skipped when clocks go forward, the wall-clock end can come before the start.
  return { start, end: new Date(Math.max(on(last, last.at + minutes).getTime(), start.getTime() + minutes * 60000)), allDay: false };
}

/* ---- Typed dates ----
   What DatePicker and DateRangePicker with `editable` show, read back and check. */
/** Minutes after midnight as "14:30" or "2:30 PM". */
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

type DatePart = "day" | "month" | "year";
/** The order in which the locale writes a numeric date, and what it puts between the parts. */
export function dateParts(locale: string): { order: DatePart[]; separator: string } {
  const parts = new Intl.DateTimeFormat(locale, { calendar: "gregory", numberingSystem: "latn", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(2027, 11, 31));
  const order = parts.map((p) => p.type).filter((type): type is DatePart => type === "day" || type === "month" || type === "year");
  const between = parts.slice(parts.findIndex((p) => p.type === order[0]) + 1).find((p) => p.type === "literal");
  // Arabic and Hebrew put invisible direction marks around the separator.
  return { order, separator: between?.value.replace(/[\u200e\u200f\u061c]/g, "") || "/" };
}

const pad = (n: number, length = 2) => String(n).padStart(length, "0");

/** "31/12/2027" in the locale's order, with "14:30" or "2:30 PM" after it when `hour12` is given. parseDateInput reads it back. */
export function formatDateInput(date: Date, locale: string, hour12?: boolean) {
  const { order, separator } = dateParts(locale);
  const text = { day: pad(date.getDate()), month: pad(date.getMonth() + 1), year: pad(date.getFullYear(), 4) };
  const day = order.map((part) => text[part]).join(separator);
  return hour12 === undefined ? day : `${day} ${formatTime(minutesOf(date), hour12)}`;
}

/** A day typed with any separator, or as digits only. Null when it is not one, or not a real one (31/02). */
function parseDay(text: string, order: DatePart[], today: Date): Date | null {
  if (!/^\d+([^\p{L}\d]+\d+){0,2}[^\p{L}\d]*$/u.test(text)) return null;
  let groups: string[] = text.match(/\d+/g)!;
  const short = order.filter((part) => part !== "year");
  let parts = groups.length === 2 ? short : order;
  if (groups.length === 1) {
    // Digits only, from a number keypad: 31122027, 311227 or 3112.
    const digits = groups[0];
    if (![4, 6, 8].includes(digits.length)) return null;
    parts = digits.length === 4 ? short : order;
    let at = 0;
    groups = parts.map((part) => digits.slice(at, (at += part === "year" ? digits.length - 4 : 2)));
  } else if (groups.length === 3 && groups[0].length === 4) parts = ["year", "month", "day"];
  if (groups.some((g, i) => (parts[i] === "year" ? g.length !== 2 && g.length !== 4 : g.length > 2))) return null;
  const typed = (part: DatePart) => groups[parts.indexOf(part)];
  let year = today.getFullYear();
  if (parts.includes("year")) {
    // Two digits are a year between 80 before and 19 after this one.
    const from = year - 80;
    year = typed("year").length === 4 ? Number(typed("year")) : from + ((((Number(typed("year")) - from) % 100) + 100) % 100);
  }
  const [month, day] = [Number(typed("month")) - 1, Number(typed("day"))];
  const date = new Date(year, month, day);
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
}

export type ParseDateOptions = {
  locale: string;
  /** Gives the year when none is typed. */
  today: Date;
  /** Read a time after the date too. It needs a separator or am/pm: "14:30", "9pm". */
  time?: boolean;
  /** Its time is kept when only a date is typed. Without it a date alone is not readable, never a silent midnight. */
  current?: Date | null;
};

/** Reads what people type in a date field, in the locale's order or year first: "31/12/2027", "31-12-27", "31122027", "31/12", "2027-12-31". Null when it is not a date. */
export function parseDateInput(text: string, { locale, today, time, current }: ParseDateOptions): Date | null {
  const typed = text.replace(/[\u200e\u200f\u061c]/g, "").trim();
  const { order } = dateParts(locale);
  if (!time) return parseDay(typed, order, today);
  const at = (day: Date | null, minutes: number | null) => day && minutes !== null ? new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes) : null;
  const split = /^(.*?\d)(?:[.,]?\s+|\s*[,T]\s*)(\d{1,2}[:.h]\d{2}(?:\s*[ap]\.?\s*m?\.?)?|\d{1,4}\s*[ap]\.?\s*m?\.?)$/i.exec(typed);
  const both = split && at(parseDay(split[1], order, today), parseTime(split[2]));
  return both || at(parseDay(typed, order, today), current ? minutesOf(current) : null);
}

export type DateValidity = "unreadable" | "too-early" | "too-late" | "unavailable";
export type DateBounds = { min?: Date; max?: Date; isDateDisabled?: (date: Date) => boolean | string };
/** What is wrong with a date, comparing whole days as Calendar does, and the reason isDateDisabled gives. */
export function dateValidity(date: Date, { min, max, isDateDisabled }: DateBounds): { validity: DateValidity | null; reason?: string } {
  const day = startOfDay(date);
  if (min && day < startOfDay(min)) return { validity: "too-early" };
  if (max && day > startOfDay(max)) return { validity: "too-late" };
  const blocked = isDateDisabled?.(day);
  return blocked ? { validity: "unavailable", reason: typeof blocked === "string" ? blocked : undefined } : { validity: null };
}

/** The end to reject when the start is after the end: the one edited last. The same day for both is fine. */
export const checkRange = (start: Date | null, end: Date | null, edited: "start" | "end") => (start && end && startOfDay(start) > startOfDay(end) ? edited : null);

/** "2027-12-31", or "2027-12-31T14:30" with time: local, as native date inputs submit. Empty without a date. */
export function toDateValue(date: Date | null | undefined, time?: boolean) {
  if (!date) return "";
  const day = `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return time ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}
