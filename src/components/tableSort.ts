export type TableSort = { key: string; dir: "asc" | "desc" };

/** The sort after a click on a column's header: ascending, descending, then none, or ascending again when it can't be cleared. */
export function nextSort(current: TableSort | null, key: string, clearable: boolean): TableSort | null {
  if (current?.key !== key) return { key, dir: "asc" };
  if (current.dir === "asc") return { key, dir: "desc" };
  return clearable ? null : { key, dir: "asc" };
}
