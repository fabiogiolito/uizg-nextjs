"use client";

import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChartHeader, defaultFormat } from "./chart";
import { cx } from "./cx";
import { intensity, shade, weightedAverages } from "./intensity";
import { getPortalRoot } from "./portal";

/** One row: who joined together, how many, and a value per period since. Leave out periods it hasn't reached; null skips one. */
export type Cohort = { label: string; size: number; values: (number | null)[] };
export type CohortHighlight = {
  /** Rows to emphasize, by position or label. Each takes the chart's color unless it has its own, e.g. { at: "Jun", color: "var(--chart-2)" }. */
  cohorts?: (number | string | { at: number | string; color?: string })[];
  /** Column to emphasize, by position (0 is the first period). */
  period?: number;
};

export type CohortChartProps = {
  cohorts: Cohort[];
  /** Unit of a period: "Month" heads the columns Month 1, 2, 3, …. Or a function naming each one, e.g. i => ["D1", "D7", "D30"][i]. */
  periodLabel?: string | ((index: number) => string);
  /** Header of the label column. */
  labelHeader?: string;
  /** Header of the size column. Also what the tooltip counts ("876 people"). */
  sizeHeader?: string;
  /** Formats raw values, e.g. revenue per cohort. Without it values are percentages of size. */
  formatter?: (value: number) => string;
  /** Color of the strongest cells. */
  color?: string;
  /** What the strongest color stands for: the highest value in the table, or in each column. */
  scale?: "table" | "column";
  /** Emphasizes some cohorts and/or one period and dims the rest. */
  highlight?: CohortHighlight;
  hideSize?: boolean;
  /** Adds an Average row, weighted by cohort size. */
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
const percent = (n: number) => `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;

type Pos = { r: number; c: number };

/**
 * Retention by cohort: a row per group that joined together, a cell per period since, shaded by value.
 * One tab stop, then arrow keys between cells; hover or focus picks out the cell's row and column and
 * shows a tooltip. Scrolls sideways when it doesn't fit, with the label and size columns in place.
 */
export function CohortChart({ cohorts, periodLabel = "Month", labelHeader = "Joined", sizeHeader = "People", formatter, color = "var(--chart-1)", scale = "table", highlight, hideSize, showAverage, title, description, trailing, label, className }: CohortChartProps) {
  const id = useId();
  const anchor = `--cohort-${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLTableCellElement>(null);
  const sizeRef = useRef<HTMLTableCellElement>(null);
  const [active, setActive] = useState<Pos | null>(null);
  const [lastFocus, setLastFocus] = useState<Pos | null>(null);

  // The size column sticks right after the label column, and focused cells scroll clear of both.
  useLayoutEffect(() => {
    const box = scrollRef.current, first = labelRef.current;
    if (!box || !first) return;
    const ro = new ResizeObserver(() => {
      box.style.setProperty("--cohort-label-width", `${first.offsetWidth}px`);
      box.style.setProperty("--cohort-sticky-width", `${first.offsetWidth + (sizeRef.current?.offsetWidth ?? 0)}px`);
    });
    ro.observe(first);
    if (sizeRef.current) ro.observe(sizeRef.current);
    return () => ro.disconnect();
  }, [hideSize]);

  const averages = weightedAverages(cohorts);
  const rows: { label: string; size?: number; values: (number | null)[] }[] = showAverage ? [...cohorts, { label: "Average", values: averages }] : cohorts;
  const periods = averages.map((_, c) => c);
  const format = formatter ?? percent;
  const name = (c: number) => (typeof periodLabel === "string" ? `${periodLabel} ${c + 1}` : periodLabel(c));
  const heading = (c: number) => (typeof periodLabel === "string" && c > 0 ? String(c + 1) : name(c));
  const valueAt = ({ r, c }: Pos) => rows[r]?.values[c] ?? null;
  const peak = (values: (number | null | undefined)[]) => Math.max(0, ...values.map((v) => v ?? 0));
  const tableMax = peak(cohorts.flatMap((c) => c.values));
  const maxes = periods.map((c) => (scale === "column" ? peak(cohorts.map((row) => row.values[c])) : tableMax));

  const rowColors = new Map((highlight?.cohorts ?? []).map((h) => {
    const { at, color: own } = typeof h === "object" ? h : { at: h };
    return [typeof at === "number" ? at : cohorts.findIndex((c) => c.label === at), own ?? color] as const;
  }));
  // The hovered or focused row and column take over from the highlighted ones.
  const cell = active && valueAt(active) !== null ? active : null;
  const rowOn = (r: number) => (cell ? cell.r === r : rowColors.has(r));
  const colOn = (c: number) => (cell ? cell.c === c : highlight?.period === c);
  const dimRows = !!cell || rowColors.size > 0;
  const dimCols = !!cell || highlight?.period !== undefined;

  const firstRow = rows.findIndex((row) => row.values.some((v) => v != null));
  const tabStop = lastFocus && valueAt(lastFocus) !== null ? lastFocus : { r: firstRow, c: rows[firstRow]?.values.findIndex((v) => v != null) ?? 0 };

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
    if (e.key === "End") next.c = periods.length;
    // Steps over missing cells; stays put when there's nothing further that way.
    do { next.r += step[0]; next.c += step[1]; } while (rows[next.r] && periods[next.c] !== undefined && valueAt(next) === null);
    if (valueAt(next) !== null) e.currentTarget.querySelector<HTMLElement>(`[data-cell="${next.r}-${next.c}"]`)?.focus();
  };

  const describe = ({ r, c }: Pos) => {
    const { label: who, size } = rows[r], v = valueAt({ r, c })!;
    const of = !formatter && size !== undefined ? ` of ${defaultFormat(size)} = ${defaultFormat(Math.round((v / 100) * size))} ${sizeHeader.toLowerCase()}` : "";
    return `${who}${size === undefined ? "" : " cohort"} · ${name(c)}: ${format(v)}${of}`;
  };

  const renderRow = (row: (typeof rows)[number], r: number) => (
    <tr key={r}>
      <th scope="row" className={cx("cohort__label", dimRows && !rowOn(r) && "cohort__dim")}>
        <span>{rowColors.has(r) && <span className="cohort__dot" style={{ background: rowColors.get(r) }} />}{row.label}</span>
      </th>
      {!hideSize && <td className={cx("cohort__size", dimRows && !rowOn(r) && "cohort__dim")}>{row.size !== undefined && defaultFormat(row.size)}</td>}
      {periods.map((c) => {
        const v = valueAt({ r, c });
        if (v === null) return <td key={c} />;
        const on = cell?.r === r && cell.c === c;
        return (
          <td key={c} data-cell={`${r}-${c}`} className="cohort__cell" tabIndex={tabStop.r === r && tabStop.c === c ? 0 : -1} aria-describedby={on ? `${id}-tip` : undefined}
            onPointerEnter={() => setActive({ r, c })}
            onFocus={() => { setLastFocus({ r, c }); setActive({ r, c }); }}>
            <span className={cx("cohort__tile", (dimRows || dimCols) && !rowOn(r) && !colOn(c) && "cohort__tile--dim", on && "cohort__tile--active")}
              style={{ "--cohort-shade": shade(intensity(v, maxes[c], STEPS), STEPS, rowColors.get(r) ?? color), anchorName: on ? anchor : undefined } as CSSProperties}>
              {format(v)}
            </span>
          </td>
        );
      })}
    </tr>
  );

  return (
    <div className={cx("chart cohort", className)}>
      <ChartHeader id={id} title={title} description={description} trailing={trailing} />
      <div ref={scrollRef} className="cohort__scroll">
        {/* A grid, so screen readers pass the arrow keys through; rows, cells and headers keep their table roles. */}
        <table role="grid" aria-readonly="true" className="cohort__table" onKeyDown={onKeyDown} onPointerLeave={() => setActive(null)} onBlur={() => setActive(null)}
          aria-labelledby={title ? `${id}-title` : undefined} aria-describedby={description ? `${id}-desc` : undefined}
          aria-label={title ? undefined : label ?? `Cohorts by ${labelHeader.toLowerCase()}${cohorts.length ? `, ${cohorts[0].label} to ${cohorts[cohorts.length - 1].label}` : ""}`}>
          <thead>
            <tr>
              <th ref={labelRef} scope="col" className="cohort__label">{labelHeader}</th>
              {!hideSize && <th ref={sizeRef} scope="col" className="cohort__size">{sizeHeader}</th>}
              {periods.map((c) => <th key={c} scope="col" aria-label={name(c)} className={cx(dimCols && (colOn(c) ? "cohort__on" : "cohort__dim"))}>{heading(c)}</th>)}
            </tr>
          </thead>
          <tbody>{cohorts.map(renderRow)}</tbody>
          {showAverage && <tfoot>{renderRow(rows[cohorts.length], cohorts.length)}</tfoot>}
        </table>
      </div>
      {/* Portaled, so the scroll box can't clip it. ponytail: needs CSS anchor positioning; older browsers go without the bubble. */}
      {cell && createPortal(<span id={`${id}-tip`} role="tooltip" className="tooltip__content tooltip__content--top tooltip__content--visible cohort__tooltip" style={{ positionAnchor: anchor } as CSSProperties}>{describe(cell)}</span>, getPortalRoot())}
    </div>
  );
}
