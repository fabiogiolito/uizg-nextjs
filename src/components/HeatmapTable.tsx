"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChartHeader } from "./chart";
import { cx } from "./cx";
import { averages, intensity, percentOfSize, shade } from "./intensity";
import { useLabels, useNumberFormat } from "./Locale";
import { getPortalRoot } from "./portal";

/** One row. Leave values off the end when it has fewer than there are columns; null skips one. */
export type HeatmapTableRow = {
  label: string;
  values: (number | null)[];
  /** The total behind the row, e.g. how many people it covers. Shows in its own column and weights the average. */
  size?: number;
};
export type HeatmapTableHighlight = {
  /** Rows to emphasize, by position or label. Each takes the table's color unless it has its own, e.g. { at: "Jun", color: "var(--chart-2)" }. */
  rows?: (number | string | { at: number | string; color?: string })[];
  /** Column to emphasize, by position (0 is the first) or label. */
  column?: number | string;
};

export type HeatmapTableProps = {
  rows: HeatmapTableRow[];
  /** Column headers, or a function naming each column by position, e.g. i => `Week ${i + 1}`; there are then as many as the longest row has values. */
  columns: string[] | ((index: number) => string);
  /** Header of the label column. */
  rowHeader?: string;
  /** Header of the size column, which shows when rows have a size. Also names what the tooltip counts: "People" gives "670 people". */
  sizeHeader?: string;
  /** Shows values as they are, or divided by their row's size as a percentage. Rows without a size are then blank. */
  valueAs?: "value" | "percentOfSize";
  /** Formats what the cells show: the value, or the percentage (0 to 100) with valueAs="percentOfSize". */
  formatter?: (value: number) => string;
  /** Color of the strongest cells. */
  color?: string;
  /** What the strongest color stands for: the highest value in the table, or in each column. */
  scale?: "table" | "column";
  /** Emphasizes some rows and/or one column and dims the rest. */
  highlight?: HeatmapTableHighlight;
  /** Hides the size column. */
  hideSize?: boolean;
  /** Adds an Average row, weighted by size when every row has one. */
  showAverage?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  /** Any content at the top right, on the title row: a headline figure, a caption, actions. */
  trailing?: ReactNode;
  /** Accessible name when there's no title. */
  label?: string;
  className?: string;
};

const STEPS = 9;

type Pos = { r: number; c: number };

/**
 * A table of numbers shaded by value: any rows by columns, such as activity by weekday and hour, sales by
 * region and month, or retention by signup month. Rows may be shorter than the columns.
 * One tab stop, then arrow keys between cells; hover or focus picks out the cell's row and column and
 * shows a tooltip. Scrolls sideways when it doesn't fit, with the label and size columns in place.
 */
export function HeatmapTable({ rows, columns, rowHeader, sizeHeader, valueAs = "value", formatter: ownFormatter, color = "var(--chart-1)", scale = "table", highlight, hideSize, showAverage, title, description, trailing, label, className }: HeatmapTableProps) {
  const t = useLabels();
  const number = useNumberFormat();
  const oneDecimal = useNumberFormat(1);
  const formatter = ownFormatter ?? (valueAs === "percentOfSize" ? (n: number) => `${oneDecimal(n)}%` : number);
  const id = useId();
  const anchor = `--heatmap-table-${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLTableCellElement>(null);
  const sizeRef = useRef<HTMLTableCellElement>(null);
  const [active, setActive] = useState<Pos | null>(null);
  const [lastFocus, setLastFocus] = useState<Pos | null>(null);

  const showSize = !hideSize && rows.some((row) => row.size !== undefined);

  // The size column sticks right after the label column, and focused cells scroll clear of both.
  useLayoutEffect(() => {
    const box = scrollRef.current, first = labelRef.current;
    if (!box || !first) return;
    const ro = new ResizeObserver(() => {
      box.style.setProperty("--heatmap-table-label-width", `${first.offsetWidth}px`);
      box.style.setProperty("--heatmap-table-sticky-width", `${first.offsetWidth + (sizeRef.current?.offsetWidth ?? 0)}px`);
    });
    ro.observe(first);
    if (sizeRef.current) ro.observe(sizeRef.current);
    return () => ro.disconnect();
  }, [showSize]);

  const shown = valueAs === "percentOfSize" ? rows.map((row) => ({ ...row, values: percentOfSize(row) })) : rows;
  const count = Math.max(0, typeof columns === "function" ? 0 : columns.length, ...rows.map((row) => row.values.length));
  const names = Array.from({ length: count }, (_, c) => (typeof columns === "function" ? columns(c) : columns[c] ?? String(c + 1)));
  const all: HeatmapTableRow[] = showAverage ? [...shown, { label: t.average, values: averages(shown) }] : shown;
  const valueAt = ({ r, c }: Pos) => all[r]?.values[c] ?? null;
  const peak = (values: (number | null | undefined)[]) => Math.max(0, ...values.map((v) => v ?? 0));
  const tableMax = peak(shown.flatMap((row) => row.values));
  const maxes = names.map((_, c) => (scale === "column" ? peak(shown.map((row) => row.values[c])) : tableMax));

  const rowColors = new Map((highlight?.rows ?? []).map((h) => {
    const { at, color: own } = typeof h === "object" ? h : { at: h };
    return [typeof at === "number" ? at : rows.findIndex((row) => row.label === at), own ?? color] as const;
  }));
  const column = typeof highlight?.column === "string" ? names.indexOf(highlight.column) : highlight?.column;
  // The hovered or focused row and column take over from the highlighted ones.
  const cell = active && valueAt(active) !== null ? active : null;
  const rowOn = (r: number) => (cell ? cell.r === r : rowColors.has(r));
  const colOn = (c: number) => (cell ? cell.c === c : column === c);
  const dimRows = !!cell || rowColors.size > 0;
  const dimCols = !!cell || column !== undefined;

  const firstRow = all.findIndex((row) => row.values.some((v) => v != null));
  const tabStop = lastFocus && valueAt(lastFocus) !== null ? lastFocus : { r: firstRow, c: all[firstRow]?.values.findIndex((v) => v != null) ?? 0 };

  const onKeyDown = (e: KeyboardEvent<HTMLTableElement>) => {
    if (e.key === "Escape") return setActive(null);
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const forward = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const step = ({ ArrowRight: [0, forward], ArrowLeft: [0, -forward], ArrowDown: [1, 0], ArrowUp: [-1, 0], Home: [0, 1], End: [0, -1] } as Record<string, [number, number]>)[e.key];
    if (!step) return;
    e.preventDefault();
    const next = { ...tabStop };
    // Home and End walk in from just outside the row.
    if (e.key === "Home") next.c = -1;
    if (e.key === "End") next.c = count;
    // Steps over missing cells; stays put when there's nothing further that way.
    do { next.r += step[0]; next.c += step[1]; } while (all[next.r] && names[next.c] !== undefined && valueAt(next) === null);
    if (valueAt(next) !== null) e.currentTarget.querySelector<HTMLElement>(`[data-cell="${next.r}-${next.c}"]`)?.focus();
  };

  const describe = ({ r, c }: Pos) => {
    const { label: row, size } = all[r];
    const of = valueAs === "percentOfSize" && size !== undefined ? ` ${t.shareOfSize(number(size), number(rows[r].values[c]!), sizeHeader)}` : "";
    return `${row} · ${names[c]}: ${formatter(valueAt({ r, c })!)}${of}`;
  };

  const renderRow = (row: HeatmapTableRow, r: number) => (
    <tr key={r}>
      <th scope="row" className={cx("heatmap-table__label", dimRows && !rowOn(r) && "heatmap-table__dim")}>
        <span>{rowColors.has(r) && <span className="heatmap-table__dot" style={{ background: rowColors.get(r) }} />}{row.label}</span>
      </th>
      {showSize && <td className={cx("heatmap-table__size", dimRows && !rowOn(r) && "heatmap-table__dim")}>{row.size !== undefined && number(row.size)}</td>}
      {names.map((_, c) => {
        const v = valueAt({ r, c });
        if (v === null) return <td key={c} />;
        const on = cell?.r === r && cell.c === c;
        return (
          <td key={c} data-cell={`${r}-${c}`} className="heatmap-table__cell" tabIndex={tabStop.r === r && tabStop.c === c ? 0 : -1} aria-describedby={on ? `${id}-tip` : undefined}
            onPointerEnter={() => setActive({ r, c })}
            onFocus={() => { setLastFocus({ r, c }); setActive({ r, c }); }}>
            <span className={cx("heatmap-table__tile", (dimRows || dimCols) && !rowOn(r) && !colOn(c) && "heatmap-table__tile--dim", on && "heatmap-table__tile--active")}
              style={{ "--heatmap-table-shade": shade(intensity(v, maxes[c], STEPS), STEPS, rowColors.get(r) ?? color), anchorName: on ? anchor : undefined } as CSSProperties}>
              {formatter(v)}
            </span>
          </td>
        );
      })}
    </tr>
  );

  return (
    <div className={cx("chart heatmap-table", className)}>
      <ChartHeader id={id} title={title} description={description} trailing={trailing} />
      <div ref={scrollRef} className="heatmap-table__scroll">
        {/* A grid, so screen readers pass the arrow keys through; rows, cells and headers keep their table roles. */}
        <table role="grid" aria-readonly="true" className="heatmap-table__grid" onKeyDown={onKeyDown} onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}
          aria-labelledby={title ? `${id}-title` : undefined} aria-describedby={description ? `${id}-desc` : undefined}
          aria-label={title ? undefined : label ?? t.heatmapTable(rows[0]?.label, rows[rows.length - 1]?.label)}>
          <thead>
            <tr>
              <th ref={labelRef} scope="col" className="heatmap-table__label">{rowHeader}</th>
              {showSize && <th ref={sizeRef} scope="col" className="heatmap-table__size">{sizeHeader ?? t.size}</th>}
              {names.map((name, c) => <th key={c} scope="col" className={cx(dimCols && (colOn(c) ? "heatmap-table__on" : "heatmap-table__dim"))}>{name}</th>)}
            </tr>
          </thead>
          <tbody>{shown.map(renderRow)}</tbody>
          {showAverage && <tfoot>{renderRow(all[rows.length], rows.length)}</tfoot>}
        </table>
      </div>
      {/* Portaled, so the scroll box can't clip it. ponytail: needs CSS anchor positioning; older browsers go without the bubble. */}
      {cell && createPortal(<span id={`${id}-tip`} role="tooltip" className="tooltip__content tooltip__content--top tooltip__content--visible heatmap-table__tooltip" style={{ positionAnchor: anchor } as CSSProperties}>{describe(cell)}</span>, getPortalRoot())}
    </div>
  );
}
