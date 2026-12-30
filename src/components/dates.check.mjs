// Self-check for the calendar date helpers: node src/components/dates.check.mjs
import assert from "node:assert/strict";
import { addDays, addMonths, dayKey, eventsOn, isOnDay, layoutDay, monthDays, regionWeekStart, slotRange, startOfWeek, todayIn, weekDays } from "./dates.ts";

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
console.log("dates ok");
