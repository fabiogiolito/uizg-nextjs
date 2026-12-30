"use client";

import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import { ChartFrame, GAP, seriesColor, useChart, value, type ChartProps } from "./chart";
import { useLabels, useNumberFormat } from "./Locale";

export type DonutChartProps = ChartProps & {
  /** donut: a ring with room for a centre label. pie: a full disc. */
  variant?: "donut" | "pie";
  /** Large figure in the middle of the donut, e.g. the formatted total. */
  centerValue?: ReactNode;
  /** Caption under centerValue. */
  centerLabel?: ReactNode;
  /** A thin line of the surface colour between slices. */
  gap?: boolean;
  /** bottom: the legend under the chart. right: the chart on the left and the legend stacked beside it, with each slice's value. */
  legendPosition?: "bottom" | "right";
};

/** Share of each series in the whole, as a donut or pie. Each slice is a series summed over every datum, so one datum works as well as many. */
export function DonutChart(props: DonutChartProps) {
  const t = useLabels();
  const number = useNumberFormat();
  const { data, series, formatter = number, tooltipFormatter = formatter, variant = "donut", centerValue, centerLabel, gap = true, legendPosition = "bottom", className } = props;
  const name = variant === "pie" ? t.pieChart : t.donutChart;
  const chart = useChart(series.length);
  const totals = series.map((s) => data.reduce((a, d) => a + Math.max(0, value(d, s.key)), 0));
  const total = totals.reduce((a, b) => a + b, 0) || 1;
  const pct = (v: number) => `${Math.round((v / total) * 100)}%`;
  const { width, height, active } = chart;
  const mx = width / 2;
  const my = height / 2;
  const R = Math.max(0, Math.min(width, height) / 2 - 2);
  const thick = variant === "pie" ? R : Math.max(8, R * 0.28);
  const r = R - thick / 2;
  const C = 2 * Math.PI * r;
  const starts = totals.map((_, i) => totals.slice(0, i).reduce((a, b) => a + b, 0) / total);
  const mid = (i: number) => (starts[i] + totals[i] / total / 2) * 2 * Math.PI - Math.PI / 2;
  const at = (i: number): [number, number] => [mx + Math.cos(mid(i)) * r, my + Math.sin(mid(i)) * r];
  const a = active?.i;
  // Slice edges, where the gap lines go; none for a single slice.
  const edges = gap && totals.filter(Boolean).length > 1 ? starts.filter((_, i) => totals[i]) : [];

  return (
    <ChartFrame chart={chart} props={props} name={name} className={cx("chart--donut", className)} legendSide={legendPosition} legendValues={totals.map(formatter)}
      summary={`${name}. ${series.map((s, i) => `${s.label} ${pct(totals[i])} (${formatter(totals[i])})`).join(", ")}`}
      tipAt={a === undefined ? undefined : at(a)}
      tip={a === undefined ? undefined : { title: series[a].label, rows: [{ label: pct(totals[a]), value: tooltipFormatter(totals[a]), color: seriesColor(series[a], a) }] }}
      onPoint={(x, y) => {
        const d = Math.hypot(x - mx, y - my);
        if (d > R || d < R - thick) return null;
        const turn = ((Math.atan2(y - my, x - mx) + Math.PI / 2) / (2 * Math.PI) + 1) % 1;
        const i = starts.findIndex((s, j) => turn >= s && turn < s + totals[j] / total);
        return i < 0 ? null : i;
      }}>
      <svg width={width} height={height} aria-hidden="true" className={a === undefined ? undefined : "chart__slices--active"}>
        <g transform={`rotate(-90 ${mx} ${my})`}>
          {series.map((s, i) => {
            if (!totals[i]) return null;
            // A slice is a dash of the ring's stroke.
            const len = (totals[i] / total) * C;
            return (
              <circle key={s.key} className={i === a ? "chart__slice chart__slice--active" : "chart__slice"} cx={mx} cy={my} r={r} fill="none" stroke={seriesColor(s, i)} strokeWidth={thick}
                strokeDasharray={`${len} ${C}`} strokeDashoffset={-starts[i] * C} style={{ "--chart-arc": `${C}px` } as CSSProperties} />
            );
          })}
          {/* The gap: a surface-coloured stroke along each slice edge, so it keeps one width from the inner to the outer edge, even on thin slices. */}
          {edges.map((s, i) => {
            const t = s * 2 * Math.PI;
            const [from, to] = [Math.max(0, R - thick - 1), R + 1];
            return <line key={i} className="chart__slice-gap" x1={mx + Math.cos(t) * from} y1={my + Math.sin(t) * from} x2={mx + Math.cos(t) * to} y2={my + Math.sin(t) * to} strokeWidth={GAP} />;
          })}
        </g>
      </svg>
      {variant === "donut" && (centerValue || centerLabel) && (
        <div className="chart__center" aria-hidden="true">
          {centerValue && <span className="chart__center-value">{centerValue}</span>}
          {centerLabel && <span className="chart__center-label">{centerLabel}</span>}
        </div>
      )}
    </ChartFrame>
  );
}
