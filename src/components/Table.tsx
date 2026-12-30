"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { cx } from "./cx";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { ContextMenu } from "./ContextMenu";
import { Dropdown } from "./Dropdown";
import { Icon } from "./Icon";
import { ListDivider, ListItem } from "./List";
import { useLabels, useProvidedLocale } from "./Locale";
import { nextSort, type TableSort } from "./tableSort";

export type { TableSort };

export type Column<Row> = {
  key: string;
  header: ReactNode;
  /**
   * Initial width in px. "auto" measures the widest cell and never stretches beyond it.
   * With layout="auto": the preferred width, and "auto" is as narrow as the content, without wrapping.
   */
  width?: number | "auto";
  minWidth?: number;
  /** With `fill`, this column absorbs the extra width; its width then acts as a minimum. */
  flex?: boolean;
  align?: "start" | "center" | "end";
  /** Keep this column visible while the table scrolls horizontally. */
  sticky?: "left" | "right";
  /** Cells open an inline editor on click or Enter. */
  editable?: boolean;
  /**
   * Custom editor instead of the text input. Call `setValue` as the value changes; the table
   * commits when focus leaves the cell or Enter is pressed, and cancels on Escape.
   */
  editor?: (props: { row: Row; rowIndex: number; value: unknown; setValue: (value: unknown) => void; commit: () => void; cancel: () => void }) => ReactNode;
  mono?: boolean;
  /** Custom cell renderer. Defaults to the row value at `key`. */
  /** Custom cell content. With `rowAnchors`, the third argument carries the row's anchor name. */
  render?: (row: Row, rowIndex: number, ctx: { anchor?: string }) => ReactNode;
  /** Value used for sorting. Defaults to the row value at `key`. */
  sortValue?: (row: Row) => string | number;
  /** false: no sort controls in this column's header or menu. Default true. */
  sortable?: boolean;
  /**
   * In cards (`stack`): true shows the value smaller and muted, "hide" leaves it out, for screen readers too. Only hide
   * what people can find elsewhere, such as on the row's own page. No effect while the table is a table.
   */
  secondary?: boolean | "hide";
  /** Hide the header menu for this column. */
  noMenu?: boolean;
  /** Right-click menu for cells in this column. `edit` opens the inline editor when the column is editable. */
  contextMenu?: (row: Row, rowIndex: number, actions: { edit: () => void }) => ReactNode;
};

export type TableProps<Row> = {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row, index: number) => string;
  /** Lets columns marked `editable` be edited in place. Off: every cell is plain text. Default true. */
  editable?: boolean;
  /** Called when an editable cell is committed, with the index in the original `rows`. */
  onCellChange?: (rowIndex: number, key: string, value: unknown) => void;
  /** Called after a reorder, resize, hide or rename, with the visible columns in order. */
  onColumnsChange?: (columns: { key: string; width: number; hidden: boolean; label?: string }[]) => void;
  /**
   * "fixed": columns have pixel widths and text is cut off. "auto": the table fills its container, the browser
   * sizes the columns and text wraps. `resizable`, `fill` and the columns' `flex`, `minWidth` and `sticky` need
   * known pixel widths, so they have no effect with "auto". Default "fixed".
   */
  layout?: "fixed" | "auto";
  reorderable?: boolean;
  resizable?: boolean;
  /** Stretch to the container width; the `flex` column (or the last non-sticky one) takes the extra space. */
  fill?: boolean;
  /** Give each row an anchor-name (--table-row-<key>) that cells can hand to a HoverCard, so a panel aligns to the whole row. */
  rowAnchors?: boolean;
  /** Show the hover "more" menu on headers with sort, hide and rename. */
  columnMenu?: boolean;
  /**
   * Controlled sort, null for none. The app owns the order: rows show as given, with the arrow on this column.
   * Leave it out and the table sorts the rows itself.
   */
  sort?: TableSort | null;
  /** Called on every sort change. Makes the header labels buttons: ascending, descending, then no sort. */
  onSortChange?: (sort: TableSort | null) => void;
  /**
   * URL of a sort. Makes the header labels and the menu's sort items links: ascending, then descending, then ascending.
   * Wins over `onSortChange`. A function, so a server component can't pass it: wrap the Table in a client component.
   */
  sortHref?: (key: string, dir: "asc" | "desc") => string;
  /**
   * Rows become cards, with the column name beside each value, while the table is under 640px wide. It goes by the
   * table's own width, not the window's. `maxHeight`, `sticky` and `resizable` don't apply to cards.
   */
  stack?: boolean;
  /**
   * Print styles: full page width, wrapping text, the header on every page, rows kept whole and black on white, without
   * inner scrolling. Safari can't repeat a header or keep table rows whole, so there the header comes once and a tall row can
   * split. A parent with a fixed height or its own scrolling can still cut the table off; release it in your print styles.
   */
  printable?: boolean;
  /** Footer cells by column key, rendered in a sticky tfoot. */
  footer?: Partial<Record<string, ReactNode>>;
  /** Enables vertical scrolling with a sticky header and footer. Any CSS length. */
  maxHeight?: string | number;
  /** Show a checkbox column. Shift-click selects a range, the header checkbox toggles all. */
  selectable?: boolean;
  /** Controlled selection, as row keys. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Borders around every cell. Text is clipped instead of truncated with an ellipsis. */
  bordered?: boolean;
  /** Less cell padding. */
  compact?: boolean;
  /** Taller rows. */
  spacious?: boolean;
  /** No frame or fills: rows separated by lines, header and cells on the page background, edges flush with the text. */
  plain?: boolean;
  className?: string;
};

/** Renders a column's custom editor. A component so the callbacks reach the editor as props. */
function CellEditor<Row>({ editor, ...props }: { editor: NonNullable<Column<Row>["editor"]> } & Parameters<NonNullable<Column<Row>["editor"]>>[0]) {
  return <>{editor(props)}</>;
}

const DEFAULT_WIDTH = 160;
const DEFAULT_MIN_WIDTH = 64;

type ColumnState = { key: string; width: number; hidden: boolean; label?: string };
/** Auto columns start at 0 and get their measured width from the layout effect. */
const initialWidth = (width: Column<unknown>["width"]) => (width === "auto" ? 0 : width ?? DEFAULT_WIDTH);
type Editing = { row: number; key: string; value: unknown } | null;
/** Sort links stay where they are on the page, and don't load every column's order ahead. */
const sortLink = { scroll: false, prefetch: false };
const isEmpty = (node: ReactNode) => node === undefined || node === null || node === "" || typeof node === "boolean";

export function Table<Row extends Record<string, unknown>>({
  columns,
  rows,
  rowKey,
  editable = true,
  onCellChange,
  onColumnsChange,
  layout = "fixed",
  reorderable,
  resizable,
  fill,
  rowAnchors,
  columnMenu,
  sort: controlledSort,
  onSortChange,
  sortHref,
  stack,
  printable,
  footer,
  maxHeight,
  selectable,
  selected,
  defaultSelected,
  onSelectionChange,
  bordered,
  compact,
  spacious,
  plain,
  className,
}: TableProps<Row>) {
  const t = useLabels();
  const locale = useProvidedLocale();
  const browserSized = layout === "auto";
  const canEdit = (c: Column<Row>) => editable && !!c.editable;
  const [state, setState] = useState<ColumnState[]>(() =>
    columns.map((c) => ({ key: c.key, width: initialWidth(c.width), hidden: false })),
  );
  const [editing, setEditing] = useState<Editing>(null);
  // Mirror of the editing state for commit handlers created before the last keystroke (blur after typing).
  const editingRef = useRef<Editing>(null);
  useEffect(() => {
    editingRef.current = editing;
  }, [editing]);
  const [renaming, setRenaming] = useState<{ key: string; value: string } | null>(null);
  const [internalSort, setInternalSort] = useState<TableSort | null>(null);
  const appSorts = controlledSort !== undefined;
  const sort = appSorts ? controlledSort : internalSort;
  const changeSort = (next: TableSort | null) => {
    if (!appSorts) setInternalSort(next);
    onSortChange?.(next);
  };
  const [drag, setDrag] = useState<{ from: number; over: number | null } | null>(null);
  const [internalSelected, setInternalSelected] = useState<string[]>(defaultSelected ?? []);
  const selectedKeys = useMemo(() => new Set(selected ?? internalSelected), [selected, internalSelected]);
  const lastClickedRef = useRef<number | null>(null);

  const byKey = useMemo(() => Object.fromEntries(columns.map((c) => [c.key, c])), [columns]);
  const isAuto = (key: string) => byKey[key]?.width === "auto";
  // Reconcile stored state with the current column set: drop removed columns, append new ones.
  const reconcile = useCallback(
    (prev: ColumnState[]): ColumnState[] => [
      ...prev.filter((s) => byKey[s.key]),
      ...columns
        .filter((c) => !prev.some((s) => s.key === c.key))
        .map((c) => ({ key: c.key, width: initialWidth(c.width), hidden: false })),
    ],
    [byKey, columns],
  );
  const current = useMemo(() => reconcile(state), [state, reconcile]);
  const visible = useMemo(() => current.filter((s) => !s.hidden), [current]);
  const ordered = useMemo(() => visible.map((s) => ({ ...byKey[s.key], width: s.width, label: s.label, sticky: browserSized ? undefined : byKey[s.key].sticky })), [visible, byKey, browserSized]);
  const hiddenCount = current.length - visible.length;

  const commitColumns = useCallback(
    (update: (prev: ColumnState[]) => ColumnState[]) => {
      setState((prev) => {
        const next = update(reconcile(prev));
        onColumnsChange?.(next);
        return next;
      });
    },
    [onColumnsChange, reconcile],
  );

  /* ---- Auto width: measure the max-content spans of each auto column and write it into its state width. ---- */
  const tableRef = useRef<HTMLTableElement>(null);
  // Auto columns the user has resized by hand keep that width until the resizer is double-clicked.
  const [manual, setManual] = useState<string[]>([]);
  const autoKeys = browserSized ? "" : visible.filter((s) => isAuto(s.key) && !manual.includes(s.key)).map((s) => s.key).join(",");
  // Measured as cards, the widths would be wrong, so wait until the table is a table. Same width as the container query.
  const [asCards, setAsCards] = useState(false);
  const watchWidth = stack && !!autoKeys;
  useEffect(() => {
    const container = tableRef.current?.closest(".table-container");
    if (!container || !watchWidth) return;
    const observer = new ResizeObserver(([entry]) => setAsCards(entry.contentRect.width < 640));
    observer.observe(container);
    return () => observer.disconnect();
  }, [watchWidth]);
  const measurable = !(watchWidth && asCards);
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table || !autoKeys || !measurable) return;
    const widths: Record<string, number> = {};
    for (const key of autoKeys.split(",")) {
      let w = 0;
      for (const el of table.querySelectorAll<HTMLElement>(`[data-fit="${key}"]`)) {
        const cs = getComputedStyle(el.closest("td, th")!);
        w = Math.max(w, el.offsetWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 1);
      }
      widths[key] = Math.ceil(w);
    }
    setState((prev) => {
      const next = reconcile(prev);
      return next.some((c) => widths[c.key] !== undefined && widths[c.key] !== c.width) ? next.map((c) => (widths[c.key] === undefined ? c : { ...c, width: widths[c.key] })) : prev;
    });
    // ponytail: re-measures on every state/rows change; guard above makes it a no-op when nothing moved.
  }, [rows, autoKeys, measurable, current, compact, spacious, plain, bordered, reconcile]);

  /* Sorted view keeps the original index so edits map back to `rows`. */
  const view = useMemo(() => {
    const indexed = rows.map((row, index) => ({ row, index }));
    if (!sort || appSorts) return indexed;
    const col = byKey[sort.key];
    const value = (r: Row) => col?.sortValue?.(r) ?? (r[sort.key] as string | number | undefined) ?? "";
    const dir = sort.dir === "asc" ? 1 : -1;
    return indexed.sort((a, b) => {
      const va = value(a.row);
      const vb = value(b.row);
      return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), locale)) * dir;
    });
  }, [rows, sort, appSorts, byKey, locale]);

  /* ---- Selection ---- */
  const setSelection = (keys: Set<string>) => {
    const list = [...keys];
    if (selected === undefined) setInternalSelected(list);
    onSelectionChange?.(list);
  };
  const allKeys = useMemo(() => rows.map((r, i) => rowKey(r, i)), [rows, rowKey]);
  const allSelected = allKeys.length > 0 && allKeys.every((k) => selectedKeys.has(k));
  const someSelected = !allSelected && allKeys.some((k) => selectedKeys.has(k));
  /** `viewIndex` is the position in the sorted view, so shift ranges follow what the user sees. */
  const toggleRow = (viewIndex: number, shift: boolean) => {
    const next = new Set(selectedKeys);
    const key = rowKey(view[viewIndex].row, view[viewIndex].index);
    const checked = !next.has(key);
    const from = shift && lastClickedRef.current !== null ? lastClickedRef.current : viewIndex;
    const [a, b] = from < viewIndex ? [from, viewIndex] : [viewIndex, from];
    for (let i = a; i <= b; i++) {
      const k = rowKey(view[i].row, view[i].index);
      if (checked) next.add(k);
      else next.delete(k);
    }
    lastClickedRef.current = viewIndex;
    setSelection(next);
  };
  const toggleAll = () => setSelection(allSelected ? new Set() : new Set(allKeys));
  const selectStickyLeft = selectable && ordered[0]?.sticky === "left";
  const selectWidth = 40;

  /* Sticky offsets: each sticky column is offset by the widths of the sticky columns before it. */
  const offsets = useMemo(() => {
    const left: Record<string, number> = {};
    const right: Record<string, number> = {};
    let acc = selectStickyLeft ? selectWidth : 0;
    for (const c of ordered) if (c.sticky === "left") { left[c.key] = acc; acc += c.width; }
    acc = 0;
    for (const c of [...ordered].reverse()) if (c.sticky === "right") { right[c.key] = acc; acc += c.width; }
    return { left, right };
  }, [ordered, selectStickyLeft]);
  const lastLeft = [...ordered].reverse().find((c) => c.sticky === "left")?.key ?? (selectStickyLeft ? "__select" : undefined);
  const firstRight = ordered.find((c) => c.sticky === "right")?.key;

  /* ---- Resize ---- */
  const resizeRef = useRef<{ key: string; startX: number; startWidth: number } | null>(null);
  const onResizeStart = (key: string, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizeRef.current = { key, startX: e.clientX, startWidth: current.find((c) => c.key === key)!.width };
    if (isAuto(key)) setManual((m) => (m.includes(key) ? m : [...m, key]));
    const move = (ev: PointerEvent) => {
      const r = resizeRef.current;
      if (!r) return;
      const min = byKey[r.key].minWidth ?? DEFAULT_MIN_WIDTH;
      const width = Math.max(min, r.startWidth + ev.clientX - r.startX);
      setState((prev) => reconcile(prev).map((c) => (c.key === r.key ? { ...c, width } : c)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      resizeRef.current = null;
      commitColumns((prev) => prev);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  /* ---- Reorder (native drag and drop on header cells, indexes are into `visible`) ---- */
  const onDrop = (to: number) => {
    if (!drag || drag.from === to) return setDrag(null);
    const fromKey = visible[drag.from].key;
    const toKey = visible[to].key;
    commitColumns((prev) => {
      const next = [...prev];
      const [moved] = next.splice(next.findIndex((c) => c.key === fromKey), 1);
      next.splice(next.findIndex((c) => c.key === toKey) + (drag.from < to ? 1 : 0), 0, moved);
      return next;
    });
    setDrag(null);
  };

  /* ---- Editing ---- */
  const startEdit = (rowIndex: number, col: Column<Row>) => {
    if (!canEdit(col) || (editing?.row === rowIndex && editing.key === col.key)) return;
    const raw = rows[rowIndex][col.key];
    setEditing({ row: rowIndex, key: col.key, value: col.editor ? raw : String(raw ?? "") });
  };
  const setEditValue = (value: unknown) => {
    const prev = editingRef.current;
    if (prev) setEditing({ ...prev, value });
  };
  const cancelEdit = () => setEditing(null);
  const commitEdit = () => {
    const e = editingRef.current;
    if (!e) return;
    onCellChange?.(e.row, e.key, e.value);
    setEditing(null);
  };
  const onCellKey = (e: KeyboardEvent<HTMLTableCellElement>, rowIndex: number, col: Column<Row>) => {
    if (e.key === "Enter" && canEdit(col) && !editing) {
      e.preventDefault();
      startEdit(rowIndex, col);
    }
  };

  /* ---- Column menu actions ---- */
  const hide = (key: string) => commitColumns((prev) => prev.map((c) => (c.key === key ? { ...c, hidden: true } : c)));
  const showAll = () => commitColumns((prev) => prev.map((c) => ({ ...c, hidden: false })));
  const commitRename = () => {
    if (!renaming) return;
    const label = renaming.value.trim();
    commitColumns((prev) => prev.map((c) => (c.key === renaming.key ? { ...c, label: label || undefined } : c)));
    setRenaming(null);
  };

  const cellStyle = (c: Column<Row>): CSSProperties | undefined => {
    if (c.sticky === "left") return { left: offsets.left[c.key] };
    if (c.sticky === "right") return { right: offsets.right[c.key] };
    return undefined;
  };
  const cellClass = (c: Column<Row>, base: string) =>
    cx(
      base,
      c.align && c.align !== "start" && `${base}--${c.align}`,
      c.mono && `${base}--mono`,
      c.sticky && `${base}--sticky ${base}--sticky-${c.sticky}`,
      c.key === lastLeft && `${base}--sticky-edge-left`,
      c.key === firstRight && `${base}--sticky-edge-right`,
    );

  const totalWidth = ordered.reduce((w, c) => w + c.width, 0) + (selectable ? selectWidth : 0);
  // Fill: the table is as wide as its wrapper (never narrower than its columns) and one column has no fixed width.
  // Auto columns are never the flex column: they must stay at their measured width.
  const flexKey = fill ? (ordered.find((c) => c.flex && !isAuto(c.key)) ?? [...ordered].reverse().find((c) => !c.sticky && !isAuto(c.key)) ?? [...ordered].reverse().find((c) => !isAuto(c.key)))?.key : undefined;
  const colStyle = (c: { key: string; width: number }): CSSProperties | undefined => {
    // The browser sizes from the column definition: state holds the 160px default.
    const width = browserSized ? byKey[c.key].width : c.key === flexKey ? undefined : c.width;
    return typeof width === "number" && width ? { width } : undefined;
  };
  const selectClass = (base: string) =>
    cx(base, `${base}--select`, selectStickyLeft && `${base}--sticky ${base}--sticky-left`, lastLeft === "__select" && `${base}--sticky-edge-left`);
  const selectStyle = selectStickyLeft ? { left: 0 } : undefined;

  /** The column name beside a value, shown in cards. It also names the value where cards lose the table's semantics. */
  const cardLabel = (c: Column<Row> & { label?: string }) => {
    const label = c.label ?? c.header;
    return stack && !isEmpty(label) ? <span className="table__cell-label">{label}</span> : null;
  };
  const cardClass = (c: Column<Row>) => stack && c.secondary && (c.secondary === "hide" ? "table__cell--card-hidden" : "table__cell--secondary");

  const table = (
    <div
      className={cx("table-wrap", stack && "table-wrap--stack", printable && "table-wrap--printable", plain && "table-wrap--plain", maxHeight !== undefined && "table-wrap--scroll", className)}
      style={maxHeight !== undefined ? { maxHeight } : undefined}
    >
      <table
        ref={tableRef}
        className={cx("table", browserSized ? "table--auto" : "table--fixed", bordered && "table--bordered", compact && "table--compact", spacious && "table--spacious", plain && "table--plain", stack && "table--stack", printable && "table--printable")}
        style={browserSized ? undefined : fill ? { width: "100%", minWidth: totalWidth } : { width: totalWidth, minWidth: "100%" }}
      >
        <colgroup>
          {selectable && <col style={{ width: selectWidth }} />}
          {ordered.map((c) => (
            <col key={c.key} style={colStyle(c)} />
          ))}
        </colgroup>
        <thead className="table__head">
          <tr>
            {selectable && (
              <th className={selectClass("table__head-cell")} style={selectStyle}>
                <Checkbox size="sm" checked={allSelected} indeterminate={someSelected} onChange={toggleAll} aria-label={t.selectAllRows} />
              </th>
            )}
            {ordered.map((c, i) => {
              const isRenaming = renaming?.key === c.key;
              const sorted = sort?.key === c.key ? sort.dir : null;
              // A sort only the app can change needs a way to tell it.
              const canSort = c.sortable !== false && (!appSorts || !!onSortChange || !!sortHref);
              const label = c.label ?? c.header;
              const sortControl = canSort && (!!onSortChange || !!sortHref) && !isEmpty(label);
              const sortIcon = sorted && <Icon name={sorted === "asc" ? "arrowUp" : "arrowDown"} className="table__sort-icon" />;
              const sortItem = (dir: "asc" | "desc") => (sortHref ? { href: sortHref(c.key, dir), ...sortLink } : { onClick: () => changeSort({ key: c.key, dir }) });
              return (
                <th
                  key={c.key}
                  className={cx(
                    cellClass(c, "table__head-cell"),
                    isAuto(c.key) && "table__head-cell--fit",
                    stack && (sortControl || (columnMenu && !c.noMenu)) && "table__head-cell--control",
                    reorderable && "table__head-cell--draggable",
                    drag?.over === i && drag.from !== i && (drag.from < i ? "table__head-cell--drop-after" : "table__head-cell--drop-before"),
                    drag?.from === i && "table__head-cell--dragging",
                  )}
                  style={cellStyle(c)}
                  aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                  draggable={reorderable && !isRenaming}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    setDrag({ from: i, over: null });
                  }}
                  onDragOver={(e) => {
                    if (!drag) return;
                    e.preventDefault();
                    if (drag.over !== i) setDrag({ ...drag, over: i });
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    onDrop(i);
                  }}
                  onDragEnd={() => setDrag(null)}
                >
                  <div className="table__head-inner" data-fit={isAuto(c.key) ? c.key : undefined}>
                    {isRenaming ? (
                      <input
                        className="table__editor table__editor--header"
                        autoFocus
                        value={renaming.value}
                        onChange={(e) => setRenaming({ ...renaming, value: e.target.value })}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename();
                          if (e.key === "Escape") setRenaming(null);
                        }}
                      />
                    ) : sortControl && sortHref ? (
                      <Link href={sortHref(c.key, nextSort(sort, c.key, false)!.dir)} {...sortLink} draggable={false} className="table__sort">
                        <span className="table__head-label">{label}</span>
                        {sortIcon}
                      </Link>
                    ) : sortControl ? (
                      <button type="button" className="table__sort" onClick={() => changeSort(nextSort(sort, c.key, true))}>
                        <span className="table__head-label">{label}</span>
                        {sortIcon}
                      </button>
                    ) : (
                      <span className="table__head-label">{label}</span>
                    )}
                    {!sortControl && (!canSort || sortHref) && sortIcon}
                    {sorted && !sortControl && canSort && !sortHref && <Button size="sm" variant="ghost" icon={sorted === "asc" ? "arrowUp" : "arrowDown"} className="table__head-sort" aria-label={t.sorted} onClick={() => changeSort(null)} />}
                    {columnMenu && !c.noMenu && !isRenaming && (
                      <Dropdown size="sm" variant="ghost" icon="moreVertical" hideChevron triggerLabel={t.columnOptions} align={c.sticky === "right" ? "right" : "left"} className="table__head-menu">
                        {canSort && (
                          <>
                            <ListItem icon="arrowUp" label={t.sortAscending} selected={sorted === "asc"} {...sortItem("asc")} />
                            <ListItem icon="arrowDown" label={t.sortDescending} selected={sorted === "desc"} {...sortItem("desc")} />
                            <ListDivider />
                          </>
                        )}
                        <ListItem icon="edit" label={t.rename} onClick={() => setRenaming({ key: c.key, value: typeof (c.label ?? c.header) === "string" ? String(c.label ?? c.header) : "" })} />
                        <ListItem icon="eyeOff" label={t.hideColumn} onClick={() => hide(c.key)} />
                        {hiddenCount > 0 && <ListItem icon="eye" label={t.showHidden(hiddenCount)} onClick={showAll} />}
                      </Dropdown>
                    )}
                  </div>
                  {resizable && !browserSized && (
                    <span
                      className="table__resizer"
                      onPointerDown={(e) => onResizeStart(c.key, e)}
                      onDoubleClick={() => {
                        setManual((m) => m.filter((k) => k !== c.key));
                        commitColumns((prev) => prev.map((s) => (s.key === c.key ? { ...s, width: initialWidth(byKey[s.key].width) } : s)));
                      }}
                      aria-hidden
                    />
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {view.map(({ row, index }, viewIndex) => {
            const key = rowKey(row, index);
            const isSelected = selectedKeys.has(key);
            // Anchor names are dashed-idents: anything outside [A-Za-z0-9_-] becomes a dash.
            const anchor = rowAnchors ? `--table-row-${key.replace(/[^A-Za-z0-9_-]/g, "-")}` : undefined;
            return (
            <tr key={key} className={cx("table__row", isSelected && "table__row--selected")} aria-selected={selectable ? isSelected : undefined} style={anchor ? ({ anchorName: anchor } as CSSProperties) : undefined}>
              {selectable && (
                <td className={selectClass("table__cell")} style={selectStyle}>
                  <Checkbox
                    size="sm"
                    checked={isSelected}
                    onChange={(e) => toggleRow(viewIndex, (e.nativeEvent as MouseEvent).shiftKey)}
                    // Shift-click would otherwise extend a text selection across the rows.
                    onMouseDown={(e) => e.shiftKey && e.preventDefault()}
                    aria-label={t.selectRow}
                  />
                </td>
              )}
              {ordered.map((c) => {
                const isEditing = editing?.row === index && editing.key === c.key;
                const cell = (trigger?: { onContextMenu: (e: React.MouseEvent) => void }) => (
                  <td
                    key={c.key}
                    className={cx(cellClass(c, "table__cell"), isAuto(c.key) && "table__cell--fit", cardClass(c), canEdit(c) && "table__cell--editable", isEditing && "table__cell--editing")}
                    style={cellStyle(c)}
                    tabIndex={canEdit(c) ? 0 : undefined}
                    onClick={() => startEdit(index, c)}
                    onKeyDown={(e) => onCellKey(e, index, c)}
                    {...trigger}
                  >
                    {cardLabel(c)}
                    {isEditing && c.editor ? (
                      <div
                        className="table__editor-custom"
                        onBlur={(e) => {
                          // Commit when focus leaves the cell entirely (popovers keep focus on the input).
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) commitEdit();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") { e.stopPropagation(); setEditing(null); }
                        }}
                      >
                        <CellEditor
                          editor={c.editor}
                          row={row}
                          rowIndex={index}
                          value={editing.value}
                          setValue={setEditValue}
                          commit={commitEdit}
                          cancel={cancelEdit}
                        />
                      </div>
                    ) : isEditing ? (
                      <input
                        className="table__editor"
                        autoFocus
                        value={String(editing.value ?? "")}
                        onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                        onBlur={commitEdit}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitEdit();
                          if (e.key === "Escape") setEditing(null);
                        }}
                      />
                    ) : (
                      <span className="table__value" data-fit={isAuto(c.key) ? c.key : undefined}>{c.render ? c.render(row, index, { anchor }) : String(row[c.key] ?? "")}</span>
                    )}
                  </td>
                );
                return c.contextMenu ? (
                  <ContextMenu key={c.key} menu={c.contextMenu(row, index, { edit: () => startEdit(index, c) })}>
                    {(trigger) => cell(trigger)}
                  </ContextMenu>
                ) : (
                  cell()
                );
              })}
            </tr>
            );
          })}
        </tbody>
        {footer && (
          <tfoot className="table__foot">
            <tr>
              {selectable && <td className={selectClass("table__foot-cell")} style={selectStyle} />}
              {ordered.map((c) => (
                <td key={c.key} className={cx(cellClass(c, "table__foot-cell"), cardClass(c), stack && isEmpty(footer[c.key]) && "table__cell--card-hidden")} style={cellStyle(c)}>
                  {!isEmpty(footer[c.key]) && cardLabel(c)}
                  {stack ? <span className="table__value">{footer[c.key]}</span> : footer[c.key]}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
  // An element can't be styled by its own container query, so cards need one around the table.
  return stack ? <div className="table-container">{table}</div> : table;
}
