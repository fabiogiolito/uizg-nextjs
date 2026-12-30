/** The geometry behind useSortable. No React, so the self-check runs as is: node src/components/sortable.check.mjs */

type Box = { left: number; right: number; top: number; bottom: number };

/** The ids with the one at `from` moved to `to`. */
export function moveItem(ids: string[], from: number, to: number) {
  const next = [...ids];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Splits items in reading order into lines: a new one starts below everything on the line before it. */
export function rowsOf<T extends Box>(rects: T[]) {
  const rows: { top: number; bottom: number; rects: T[] }[] = [];
  for (const r of rects) {
    const row = rows[rows.length - 1];
    if (row && r.top < row.bottom - 1) {
      row.rects.push(r);
      row.top = Math.min(row.top, r.top);
      row.bottom = Math.max(row.bottom, r.bottom);
    } else rows.push({ top: r.top, bottom: r.bottom, rects: [r] });
  }
  return rows;
}

/**
 * Where the item at `from` goes when the pointer is at `point`: after every other item whose middle the pointer has
 * passed. `rects` are the items as laid out now, in order. Vertical lists only look at y. Horizontal ones look at x
 * within the line nearest to the pointer, and at whole lines above and below it.
 */
export function targetIndex(rects: Box[], point: { x: number; y: number }, from: number, orientation: "horizontal" | "vertical", rtl = false) {
  const others = (list: Box[]) => list.filter((r) => r !== rects[from]);
  if (orientation === "vertical") return others(rects).filter((r) => point.y > (r.top + r.bottom) / 2).length;
  let index = 0;
  let best = { away: Infinity, index: 0 };
  for (const row of rowsOf(rects)) {
    const away = Math.max(row.top - point.y, point.y - row.bottom, 0);
    const list = others(row.rects);
    const passed = list.filter((r) => (rtl ? point.x < (r.left + r.right) / 2 : point.x > (r.left + r.right) / 2)).length;
    if (away < best.away) best = { away, index: index + passed };
    index += list.length;
  }
  return best.index;
}
