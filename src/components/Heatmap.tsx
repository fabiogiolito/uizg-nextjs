"use client";

import { useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ChartFrame, useChart } from "./chart";
import { cx } from "./cx";
import { regionWeekStart } from "./dates";
import { intensity, shade } from "./intensity";
import { useLabels, useNumberFormat, useProvidedLocale } from "./Locale";

export type HeatmapDatum = { date: string | Date; value: number };

export type HeatmapProps = {
  /** Rows of values (data[row][column]), or one { date, value } per day, laid out a column per week with weekdays as rows. Missing days count as 0. */
  data: number[][] | HeatmapDatum[];
  /** Shades from empty to full, counting the empty one. */
  steps?: number;
  /** Color of the fullest step. Defaults to --chart-1. */
  color?: string;
  /** Names rows and columns of a plain grid in the tooltip, e.g. "Mon, 9am". */
  rowLabels?: string[];
  columnLabels?: string[];
  /** Formats values in the tooltip and the data table, e.g. n => `${n} commits`. */
  formatter?: (value: number) => string;
  /** Hides the Less / More legend. */
  hideLegend?: boolean;
  /** Visually hidden table of every cell, for screen readers. */
  table?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  /** Any content at the top right, on the title row: a total, a status word, actions. */
  trailing?: ReactNode;
  /** Accessible name when there's no title. Defaults to a summary of the values. */
  label?: string;
  className?: string;
};

type Cell = { label: string; value: number | null };

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const toDate = (d: string | Date) => {
  if (d instanceof Date) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const [y, m, day] = d.split(/\D/).map(Number);
  return new Date(y, m - 1, day || 1);
};

/** Cells in column order: a column per week from weekStart, padded with null cells before the first and after the last day. */
function dayCells(data: HeatmapDatum[], weekStart: number, locale?: string): Cell[] {
  const sums = new Map<string, number>();
  for (const d of data) sums.set(dayKey(toDate(d.date)), (sums.get(dayKey(toDate(d.date))) ?? 0) + d.value);
  const times = data.map((d) => toDate(d.date).getTime());
  if (!times.length) return [];
  const first = new Date(Math.min(...times)), last = new Date(Math.max(...times));
  const cells: Cell[] = [];
  for (let i = -((first.getDay() - weekStart + 7) % 7); ; i++) {
    const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
    if (d > last && d.getDay() === weekStart) break;
    const inRange = i >= 0 && d <= last;
    cells.push({ label: d.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric", year: "numeric" }), value: inRange ? sums.get(dayKey(d)) ?? 0 : null });
  }
  return cells;
}

/**
 * A grid of cells shaded by value, like a contribution graph. One image to assistive tech with a summary and a
 * hidden table; hover or tab to it and use the arrow keys to move between cells, with a tooltip for each.
 */
export function Heatmap({ data, steps = 5, color = "var(--chart-1)", rowLabels, columnLabels, formatter: ownFormatter, hideLegend, table = true, title, description, trailing, label, className }: HeatmapProps) {
  const t = useLabels();
  const locale = useProvidedLocale();
  const number = useNumberFormat();
  const formatter = ownFormatter ?? number;
  const byDate = data.length > 0 && !Array.isArray(data[0]);
  const rows = byDate ? 7 : data.length;
  const grid = data as number[][];
  // Plain grids go column by column too, so arrow keys work the same for both.
  const cells: Cell[] = byDate ? dayCells(data as HeatmapDatum[], locale ? regionWeekStart(locale) : 0, locale) : Array.from({ length: (grid[0]?.length ?? 0) * rows }, (_, i) => {
    const r = i % rows, c = Math.floor(i / rows);
    return { label: [rowLabels?.[r] ?? t.heatmapRow(r + 1), columnLabels?.[c] ?? t.heatmapColumn(c + 1)].join(", "), value: grid[r]?.[c] ?? 0 };
  });
  const cols = Math.ceil(cells.length / rows) || 0;
  const real = cells.filter((c) => c.value !== null) as { label: string; value: number }[];
  const firstReal = cells.findIndex((c) => c.value !== null);
  const lastReal = cells.findLastIndex((c) => c.value !== null);
  const max = Math.max(0, ...real.map((c) => c.value));

  const chart = useChart(cells.length);
  const gridRef = useRef<HTMLDivElement>(null);
  const clamp = (i: number) => Math.max(firstReal, Math.min(lastReal, i));
  const a = chart.active && firstReal >= 0 ? clamp(chart.active.i) : undefined;
  const onKeyDown = (e: KeyboardEvent) => {
    const step = ({ ArrowDown: 1, ArrowUp: -1, ArrowRight: rows, ArrowLeft: -rows } as Record<string, number>)[e.key];
    const next = e.key === "Home" ? firstReal : e.key === "End" ? lastReal : step === undefined ? undefined : a === undefined ? firstReal : a + step;
    if (next === undefined || firstReal < 0) return chart.plotProps.onKeyDown(e);
    e.preventDefault();
    chart.setActive({ i: clamp(next) });
  };

  const total = real.reduce((s, c) => s + c.value, 0);
  const top = real.reduce<{ label: string; value: number } | undefined>((b, c) => (c.value > (b?.value ?? 0) ? c : b), undefined);
  const summary = real.length ? t.heatmapSummary({ from: real[0].label, to: real[real.length - 1].label, total: formatter(total), highest: top && { value: formatter(top.value), label: top.label } }) : t.heatmapEmpty;
  const name = typeof title === "string" ? title : t.heatmap;
  const active = a === undefined ? undefined : cells[a];

  return (
    <ChartFrame
      chart={{ ...chart, plotProps: { ...chart.plotProps, onKeyDown } }}
      props={{ data: real, index: "label", series: [{ key: "value", label: t.value }], formatter, legend: false, table, label, height: "auto", title, description, trailing }}
      tableData={{ head: [t.heatmapCell, t.value], rows: real.map((c) => [c.label, formatter(c.value)]) }}
      name={name} summary={summary} className={cx("heatmap", className)}
      tip={active ? { title: active.label, rows: [{ label: "", value: formatter(active.value ?? 0), color: "" }] } : undefined}
      onPoint={(x, y) => {
        // The grid starts at the plot's corner; between cells the active one stays put.
        const r = gridRef.current?.getBoundingClientRect();
        const el = r && document.elementFromPoint(r.left + x, r.top + y)?.closest<HTMLElement>("[data-i]");
        return el ? clamp(Number(el.dataset.i)) : chart.active?.i ?? null;
      }}
      footer={!hideLegend && (
        <div className="heatmap__legend" aria-hidden="true">
          {t.less}
          {Array.from({ length: steps }, (_, l) => <span key={l} className="heatmap__cell" style={{ background: shade(l, steps, color) }} />)}
          {t.more}
        </div>
      )}>
      <div ref={gridRef} className="heatmap__grid" style={{ gridTemplateRows: `repeat(${rows}, auto)`, gridTemplateColumns: `repeat(${cols}, minmax(0, var(--heatmap-cell-size)))` } as CSSProperties}>
        {cells.map((c, i) => (
          <span key={i} data-i={c.value === null ? undefined : i} className={cx("heatmap__cell", c.value === null && "heatmap__cell--blank", i === a && "heatmap__cell--active")} style={{ background: c.value === null ? undefined : shade(intensity(c.value, max, steps), steps, color) }}>
            {i === a && (
              <span className={cx("tooltip__content tooltip__content--visible chart__tooltip heatmap__tooltip", Math.floor(i / rows) >= cols / 2 && "chart__tooltip--left")}>
                <span className="chart__tooltip-title">{c.label}</span>
                <strong>{formatter(c.value ?? 0)}</strong>
              </span>
            )}
          </span>
        ))}
      </div>
    </ChartFrame>
  );
}
