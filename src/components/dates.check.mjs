// Self-check for the calendar date helpers: node src/components/dates.check.mjs
import assert from "node:assert/strict";
import { addDays, addMonths, checkRange, dateValidity, dayKey, eventsOn, formatDateInput, isOnDay, layoutDay, monthDays, parseDateInput, regionWeekStart, slotRange, startOfWeek, toDateValue, todayIn, weekDays } from "./dates.ts";

// Clocks change in March and November in New York, in October and April in Sydney, and at midnight itself in Santiago.
for (const zone of ["America/New_York", "Australia/Sydney", "America/Santiago", "UTC"]) {
  process.env.TZ = zone;
  for (let month = 0; month < 36; month++) {
    const first = new Date(2025, month, 1);
    for (let weekStart = 0; weekStart < 7; weekStart++) {
      const days = monthDays(new Date(2025, month, 15, 23, 30), weekStart);
      const label = `${zone} ${dayKey(first)} from ${weekStart}`;
      assert.equal(new Set(days.map(dayKey)).size, 42, `${label}: 42 different days`);
      days.forEach((d, i) => assert.equal(d.getDay(), (weekStart + i) % 7, `${label}: weekdays line up`));
      const at = days.findIndex((d) => dayKey(d) === dayKey(first));
      assert.ok(at >= 0 && at < 7, `${label}: the 1st is in the first week`);
      const last = new Date(2025, month + 1, 0);
      assert.equal(dayKey(days[at + last.getDate() - 1]), dayKey(last), `${label}: the whole month is there`);
    }
  }
}

process.env.TZ = "America/New_York";
const at = (day, h = 0, m = 0) => new Date(2026, 2, day, h, m); // March 2026; clocks go forward on Sunday the 8th
assert.equal(at(9) - at(8), 23 * 36e5, "the zone is in effect");
assert.equal(dayKey(addDays(at(8), 1)), "2026-3-9");
assert.equal(dayKey(startOfWeek(at(11), 0)), "2026-3-8");
assert.deepEqual(weekDays(at(8), 1).map((d) => d.getDate()), [2, 3, 4, 5, 6, 7, 8]);
assert.equal(dayKey(addMonths(new Date(2026, 0, 31), 1)), "2026-2-28");

const ev = (id, start, end, allDay) => ({ id, start, end, allDay });
assert.ok(!isOnDay(ev("a", at(7, 22), at(8)), at(8)), "ending at midnight stays on its day");
assert.ok(isOnDay(ev("a", at(8), at(8), true), at(8)), "an empty event is on its start day");
assert.deepEqual(eventsOn([ev("late", at(8, 15), at(8, 16)), ev("early", at(8, 9), at(8, 10)), ev("day", at(8), at(9), true)], at(8)).map((e) => e.id), ["day", "early", "late"]);

const layout = (events, day = at(8), from = 0, to = 1440) => {
  const { placed, rest } = layoutDay(events, day, from, to);
  return { placed: placed.map((p) => [p.event.id, p.start, p.end, p.column, p.columns]), rest: rest.map((e) => e.id) };
};
assert.deepEqual(layout([ev("a", at(8, 9), at(8, 10))]).placed, [["a", 540, 600, 0, 1]], "9:00 is at 9:00 on a 23-hour day");
assert.deepEqual(
  layout([ev("a", at(8, 9), at(8, 11)), ev("b", at(8, 9, 30), at(8, 10)), ev("c", at(8, 10), at(8, 12)), ev("d", at(8, 12), at(8, 13))]).placed,
  [["a", 540, 660, 0, 2], ["b", 570, 600, 1, 2], ["c", 600, 720, 1, 2], ["d", 720, 780, 0, 1]],
  "overlaps share columns, a freed column is reused, touching events don't overlap",
);
assert.deepEqual(
  layout([ev("in", at(8, 6), at(8, 8)), ev("out", at(8, 5), at(8, 6)), ev("night", at(8, 22), at(9, 2)), ev("trip", at(7, 12), at(8, 13))], at(8), 420, 1200),
  { placed: [["in", 420, 480, 0, 1]], rest: ["trip", "out", "night"] },
  "clipped to the hours; the rest is kept",
);
assert.deepEqual(layout([ev("night", at(7, 22), at(8, 1))]).placed, [["night", 0, 60, 0, 1]], "continues from the day before");
const fall = (h, m) => new Date(2026, 10, 1, h, m); // 1:00 to 2:00 happens twice
assert.deepEqual(layout([ev("a", fall(1, 30), new Date(fall(1, 15).getTime() + 36e5))], fall(0, 0)).placed, [["a", 90, 120, 0, 1]], "never ends before it starts");

const slots = (a, b) => slotRange(a, b, 30);
assert.deepEqual(slots({ day: at(9), at: 540 }, { day: at(9), at: 660 }), { start: at(9, 9), end: at(9, 11, 30), allDay: false }, "both slots are included");
assert.deepEqual(slots({ day: at(9), at: 660 }, { day: at(9), at: 540 }), slots({ day: at(9), at: 540 }, { day: at(9), at: 660 }), "dragging up is the same as down");
assert.deepEqual(slots({ day: at(9), at: 1410 }, { day: at(9), at: 1410 }).end, at(10), "the last slot ends at midnight");
assert.deepEqual(slots({ day: at(10), at: -1 }, { day: at(7), at: -1 }), { start: at(7), end: at(11), allDay: true }, "whole days end at the next midnight, across a clock change");
const skipped = slots({ day: at(8), at: 150 }, { day: at(8), at: 150 });
assert.ok(skipped.end > skipped.start, "never empty in the skipped hour");

// With and without Intl's week info: Portugal is on Monday whatever it says, and "-u-fw-" wins.
const weekStarts = { "pt-PT": 1, "pt-BR": 0, pt: 0, "en-US": 0, "en-GB": 1, "de-DE": 1, "ja-JP": 0, "ar-EG": 6, "dv-MV": 5, "zz-bad-locale-": 1 };
const { getWeekInfo } = Intl.Locale.prototype;
for (const intl of [true, false]) {
  if (!intl) for (const k of ["getWeekInfo", "weekInfo"]) delete Intl.Locale.prototype[k];
  for (const [locale, day] of Object.entries(weekStarts)) assert.equal(regionWeekStart(locale), day, `${locale} week start, ${intl ? "with" : "without"} Intl`);
}
if (getWeekInfo) {
  Intl.Locale.prototype.getWeekInfo = getWeekInfo;
  assert.equal(regionWeekStart("pt-PT-u-fw-sun"), 0);
}
// 25 hours apart, so never on the same day, wherever this runs.
for (const zone of ["America/New_York", "Pacific/Kiritimati", "Pacific/Pago_Pago", "UTC"]) {
  process.env.TZ = zone;
  const [ahead, behind] = [todayIn("Pacific/Kiritimati"), todayIn("Pacific/Pago_Pago")];
  assert.ok(ahead > behind, `todayIn differs between zones, from ${zone}`);
  assert.equal(ahead.getTime(), new Date(ahead.getFullYear(), ahead.getMonth(), ahead.getDate()).getTime(), "local midnight");
  assert.equal(dayKey(todayIn(zone)), dayKey(new Date()), "the browser's own zone is its own today");
}
assert.throws(() => todayIn("Europe/Nowhere"), RangeError);

// Typed dates.
const day = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min);
for (const zone of ["America/New_York", "America/Santiago", "Asia/Tokyo", "UTC"]) {
  process.env.TZ = zone;
  const today = day(2027, 6, 15);
  const read = (text, locale = "pt-PT", more) => toDateValue(parseDateInput(text, { locale, today, ...more }), more?.time);
  const reads = {
    "pt-PT": { "31/12/2027": "2027-12-31", "31-12-27": "2027-12-31", "31.12.2027": "2027-12-31", "31 12 2027": "2027-12-31", "1/2/2027": "2027-02-01", "31122027": "2027-12-31", "311227": "2027-12-31", "3112": "2027-12-31", "31/12": "2027-12-31", "2027-12-31": "2027-12-31", " 31/12/2027 ": "2027-12-31" },
    "en-US": { "12/31/2027": "2027-12-31", "12312027": "2027-12-31", "123127": "2027-12-31", "1231": "2027-12-31", "1/2": "2027-01-02", "2027-12-31": "2027-12-31", "31/12/2027": "" },
    "de-DE": { "31.12.2027": "2027-12-31", "31.12.": "2027-12-31", "31122027": "2027-12-31" },
    "sv-SE": { "2027-12-31": "2027-12-31", "20271231": "2027-12-31", "27-12-31": "2027-12-31", "271231": "2027-12-31", "12-31": "2027-12-31", "1231": "2027-12-31" },
  };
  for (const [locale, cases] of Object.entries(reads)) for (const [text, date] of Object.entries(cases)) assert.equal(read(text, locale), date, `${locale} ${text}`);
  for (const text of ["31/02/2027", "29/02/2027", "29/02", "0/1/2027", "32/1", "1/13", "31/12/202", "31/12/2027/1", "31", "311", "31/12/2027 14:30", "31 dez 2027", "tomorrow", "-1/2/2027", "0001/01/01"]) assert.equal(read(text), "", `${text} is not a date`);
  assert.equal(read("29/02/2028"), "2028-02-29");
  // 80 years back to 19 ahead of 2027.
  assert.deepEqual(["1/1/47", "1/1/46", "1/1/99", "1/1/00"].map((t) => read(t).slice(0, 4)), ["1947", "2046", "1999", "2000"]);

  const time = { time: true };
  for (const [text, date] of Object.entries({ "31/12/2027 14:30": "14:30", "31/12/2027, 14:30": "14:30", "31/12 9pm": "21:00", "31122027 9.30": "09:30", "31.12.27 930 a.m.": "09:30", "2027-12-31T14:30": "14:30", "31/12/2027 14h30": "14:30", "31. 12. 2027 14:30": "14:30" })) assert.equal(read(text, "pt-PT", time), `2027-12-31T${date}`, text);
  for (const text of ["31/12/2027", "31/12/2027 9", "31/12/2027 25:00", "14:30", "31/02/2027 14:30", "31 12.27"]) assert.equal(read(text, "pt-PT", time), "", `${text} has no readable date and time`);
  const current = { time: true, current: day(2027, 1, 1, 14, 30) };
  assert.equal(read("31/12/2027", "pt-PT", current), "2027-12-31T14:30", "a date alone keeps the time");
  assert.equal(read("31. 12.27", "pt-PT", current), "2027-12-31T14:30", "the end of a date is not taken for a time");
  assert.equal(read("31/12/2027 8:00", "pt-PT", current), "2027-12-31T08:00");

  for (const locale of ["pt-PT", "en-US", "de-DE", "sv-SE", "ar-EG", "th-TH", "ja-JP", "ko-KR", "cs-CZ", "hu-HU", "bg-BG", "fa-IR", "he-IL", "lt-LT", "fr-CA", "en-GB", "hr-HR", "lv-LV", "zh-TW", "ar-SA", "hi-IN", "th-TH-u-ca-buddhist-nu-thai"]) {
    for (const d of [day(2027, 12, 31, 14, 30), day(2027, 2, 3), day(1987, 11, 9, 12, 5), day(2028, 2, 29, 23, 59)]) {
      const text = formatDateInput(d, locale);
      assert.match(text, /^[0-9./ -]+$/, `${locale} ${text}: only Latin digits and separators`);
      assert.equal(read(text, locale), toDateValue(d), `${locale} ${text} reads back`);
      for (const hour12 of [true, false]) assert.equal(read(formatDateInput(d, locale, hour12), locale, time), toDateValue(d, true), `${locale} ${formatDateInput(d, locale, hour12)} reads back`);
    }
  }
}
assert.equal(formatDateInput(day(2027, 12, 31), "pt-PT"), "31/12/2027");
assert.equal(formatDateInput(day(2027, 12, 31, 14, 30), "en-US", true), "12/31/2027 2:30 PM");

const bounds = { min: day(2027, 6, 10, 18), max: day(2027, 6, 20, 9), isDateDisabled: (d) => (d.getDate() === 15 ? "Closed for stocktaking" : d.getDate() === 16) };
const validity = (d, h = 0) => dateValidity(day(2027, 6, d, h), bounds);
assert.deepEqual([9, 10, 20, 21].map((d) => validity(d, 12).validity), ["too-early", null, null, "too-late"], "whole days: min and max themselves are fine at any time");
assert.deepEqual(validity(15), { validity: "unavailable", reason: "Closed for stocktaking" });
assert.deepEqual(validity(16), { validity: "unavailable", reason: undefined });
assert.equal(dateValidity(day(2027, 1, 1), {}).validity, null);

assert.equal(checkRange(day(2027, 6, 2), day(2027, 6, 1), "start"), "start");
assert.equal(checkRange(day(2027, 6, 2), day(2027, 6, 1), "end"), "end");
assert.equal(checkRange(day(2027, 6, 1, 18), day(2027, 6, 1), "end"), null, "the same day is fine");
assert.equal(checkRange(null, day(2027, 6, 1), "end"), null);
assert.equal(toDateValue(null, true), "");
console.log("dates ok");
