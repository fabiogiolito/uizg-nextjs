/*
  Scheduling behind Timeline: whole-day shifts, and the cascade that pushes dependent items.
  Imports nothing, so the self-check runs as is: node src/components/timelineSchedule.check.mjs
*/
export type Schedulable = {
  id: string;
  start: Date;
  /** Exclusive. Without one, or when it equals start, the item is a milestone. */
  end?: Date;
  /** Ids of the items that have to end before this one starts. */
  dependsOn?: string[];
};

/** n days later at the same clock time, whatever the clocks do in between. */
export const shiftDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());

/** Calendar days from a to b, ignoring the time of day. Counted in UTC, where every day has 24 hours. */
export const daysBetween = (a: Date, b: Date) => (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5;

/** When an item is over: its end, or its start for a milestone. */
export const endOf = (item: Schedulable) => (item.end && item.end > item.start ? item.end : item.start);

/**
 * After an item moved or grew, pushes the items that depend on it, directly or through others, and
 * would now start before it ends. They move by whole days and keep their length; nothing is ever
 * pulled earlier. `items` already holds the change. In a dependency cycle, the link that closes the
 * loop is ignored. Items that stay put are returned as the same objects.
 */
export function shiftDependents<T extends Schedulable>(items: T[], changedId: string): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const dependents = new Map<string, string[]>();
  for (const item of items) for (const id of item.dependsOn ?? []) dependents.set(id, [...(dependents.get(id) ?? []), item.id]);

  // Everything downstream, each item after all that lead to it, so one pass settles every push.
  const order: string[] = [];
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id) || !byId.has(id)) return;
    seen.add(id);
    dependents.get(id)?.forEach(visit);
    order.unshift(id);
  };
  visit(changedId);
  const position = new Map(order.map((id, i) => [id, i]));

  const moved = new Set([changedId]);
  for (const id of order) {
    if (!moved.has(id)) continue;
    const end = endOf(byId.get(id)!);
    for (const next of dependents.get(id) ?? []) {
      const item = byId.get(next)!;
      if (position.get(next)! <= position.get(id)! || item.start >= end) continue;
      let days = daysBetween(item.start, end);
      if (shiftDays(item.start, days) < end) days++;
      byId.set(next, { ...item, start: shiftDays(item.start, days), end: item.end && shiftDays(item.end, days) });
      moved.add(next);
    }
  }
  return items.map((item) => byId.get(item.id)!);
}
