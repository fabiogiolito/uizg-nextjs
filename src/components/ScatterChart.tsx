"use client";

import { useState } from "react";
import { AnnotationMarkers, Annotations, Axes, ChartFrame, niceTicks, plotBox, seriesColor, useChart, type AxisProps, type ChartProps } from "./chart";
import { annotatedValues, annotationBox, describeAnnotations, placeAnnotations, type ChartAnnotation } from "./chartAnnotations";
import { leastSquares } from "./leastSquares";
import { useLabels, useNumberFormat } from "./Locale";

export type ScatterPoint = { x: number; y: number; label?: string; size?: number };
export type ScatterSeries = { name: string; points: ScatterPoint[]; color?: string };

export type ScatterChartProps = Pick<ChartProps, "tooltipFormatter" | "legend" | "table" | "title" | "description" | "trailing" | "label" | "height" | "className"> & Omit<AxisProps, "annotations"> & {
  /** Lines and shaded bands on either axis, like a target or a range, each with an optional label or marker. */
  annotations?: ChartAnnotation<number>[];
  /** Points with a size are drawn as bubbles, their area in proportion to it. */
  series: ScatterSeries[];
  /** Names of the axes, also used in the tooltip and the data table. */
  xLabel?: string;
  yLabel?: string;
  /** What size stands for, in the tooltip and the data table. */
  sizeLabel?: string;
  /** Formats y values in the data table and the summary, and on the axis and in the tooltip unless they have their own. */
  formatter?: (value: number) => string;
  /** The same for x values. */
  xFormatter?: (value: number) => string;
  /** Formats the labels of the x axis. Defaults to xFormatter. */
  xAxisFormatter?: (value: number) => string;
  /** Formats x values in the tooltip. Defaults to xFormatter. */
  xTooltipFormatter?: (value: number) => string;
  /** A least-squares line through each series. */
  showTrend?: boolean;
};

const DOT = 4;
const BUBBLE_MAX = 20;
/** How far from a point's edge the pointer still picks it. */
const REACH = 24;

/** Ticks around the values, not forced to start at 0. A single value gets room on both sides. */
const ticksFor = (values: number[], count: number) => {
  if (!values.length) return niceTicks(0);
  const lo = Math.min(...values), hi = Math.max(...values);
  return lo === hi ? niceTicks(hi + 1, count, lo - 1) : niceTicks(hi, count, lo);
};

/** Points of one or more series on two value axes, with optional bubble sizes and trend lines. Legend items show and hide their series. */
export function ScatterChart({ series, xLabel, yLabel, sizeLabel: sizeProp, formatter: yFormatter, xFormatter: ownXFormatter, axisFormatter: ownAxisFormatter, tooltipFormatter: ownTooltipFormatter, xAxisFormatter: ownXAxisFormatter, xTooltipFormatter: ownXTooltipFormatter, showTrend, xAxis, yAxis, grid, annotations, ...rest }: ScatterChartProps) {
  const t = useLabels();
  const number = useNumberFormat();
  const formatter = yFormatter ?? number;
  const xFormatter = ownXFormatter ?? number;
  const axisFormatter = ownAxisFormatter ?? formatter, tooltipFormatter = ownTooltipFormatter ?? formatter;
  const xAxisFormatter = ownXAxisFormatter ?? xFormatter, xTooltipFormatter = ownXTooltipFormatter ?? xFormatter;
  const sizeLabel = sizeProp ?? t.size;
  const [hidden, setHidden] = useState<string[]>([]);
  const legendSeries = series.map((s, i) => ({ key: String(i), label: s.name, color: s.color }));
  const colors = legendSeries.map(seriesColor);
  const all = series.flatMap((s, si) => s.points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).map((p) => ({ ...p, si })));
  // Left to right, so the arrow keys move the way the points lie.
  const points = all.filter((p) => !hidden.includes(String(p.si))).sort((a, b) => a.x - b.x || a.y - b.y);
  const chart = useChart(points.length);
  const { width, height, font } = chart;

  // Axes and bubble sizes cover hidden series too, so nothing moves when one is toggled.
  const sizeMax = Math.max(0, ...all.map((p) => p.size ?? 0));
  const bubbles = sizeMax > 0;
  const rMax = bubbles ? Math.max(DOT, Math.min(BUBBLE_MAX, height / 12)) : DOT;
  const radius = (p: ScatterPoint) => (bubbles && p.size !== undefined ? Math.max(3, Math.sqrt(Math.max(0, p.size) / sizeMax) * rMax) : DOT);
  const xTicks = ticksFor([...all.map((p) => p.x), ...annotatedValues(annotations, "x")], 5);
  const yTicks = ticksFor([...all.map((p) => p.y), ...annotatedValues(annotations, "y")], 4);
  const xLabels = xTicks.map(xAxisFormatter);
  const plot = plotBox(chart, yTicks.map(axisFormatter), xLabels, false, true, { xAxis, yAxis });
  if (yLabel) plot.y0 += font * 1.75;
  if (xLabel) plot.y1 -= font * 1.75;
  const box = annotationBox(plot, annotations, chart.markers, chart);
  const { x0, x1, y0, y1 } = box;
  // Inset by the largest mark, so points on the first and last tick stay inside the plot.
  const x = (v: number) => x0 + rMax + ((v - xTicks[0]) / (xTicks[xTicks.length - 1] - xTicks[0])) * (x1 - x0 - 2 * rMax);
  const y = (v: number) => y1 - rMax - ((v - yTicks[0]) / (yTicks[yTicks.length - 1] - yTicks[0])) * (y1 - y0 - 2 * rMax);

  const placed = placeAnnotations(annotations, box, (v) => x(Number(v)), y);

  const trends = series.map((_, i) => {
    const pts = showTrend ? all.filter((p) => p.si === i) : [];
    const fit = leastSquares(pts);
    if (!fit) return null;
    const ends = [Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x))];
    return { slope: fit.slope, ends: ends.map((v) => [v, fit.slope * v + fit.intercept]) };
  });
  const range = (values: number[], format: (n: number) => string) => t.range(format(Math.min(...values)), format(Math.max(...values)));
  const notes = describeAnnotations(annotations, (v) => `${xLabel ?? "x"} ${xFormatter(Number(v))}`, (v) => `${yLabel ?? "y"} ${formatter(v)}`, t);
  const summary = `${t.scatterChart}. ${[...series.map((s, i) => {
    const pts = all.filter((p) => p.si === i);
    if (!pts.length) return `${s.name}: ${t.noPoints}`;
    const fit = trends[i];
    return `${s.name}: ${t.pointCount(pts.length)}, ${xLabel ?? "x"} ${range(pts.map((p) => p.x), xFormatter)}, ${yLabel ?? "y"} ${range(pts.map((p) => p.y), formatter)}${fit ? `, ${t.trendLine(fit.slope > 0 ? "up" : fit.slope < 0 ? "down" : "flat")}` : ""}`;
  }), ...notes].join(". ")}`;

  const a = chart.active ? points[chart.active.i] : undefined;
  const ax = a ? x(a.x) : 0;
  const tip = a && {
    title: a.label ? (series.length > 1 ? `${a.label} · ${series[a.si].name}` : a.label) : series[a.si].name,
    rows: [
      { label: xLabel ?? "x", value: xTooltipFormatter(a.x) },
      { label: yLabel ?? "y", value: tooltipFormatter(a.y) },
      ...(a.size === undefined ? [] : [{ label: sizeLabel, value: number(a.size) }]),
    ].map((r) => ({ ...r, color: colors[a.si] })),
  };

  return (
    <ChartFrame chart={chart} name={t.scatterChart} summary={summary} tip={tip}
      props={{ ...rest, data: [], index: t.series, series: legendSeries }}
      hiddenSeries={hidden} onToggleSeries={(key) => setHidden((h) => (h.includes(key) ? h.filter((k) => k !== key) : [...h, key]))}
      tableData={{
        head: [t.series, t.point, xLabel ?? "x", yLabel ?? "y", ...(bubbles ? [sizeLabel] : [])],
        rows: all.map((p) => [series[p.si].name, p.label ?? "", xFormatter(p.x), formatter(p.y), ...(bubbles ? [p.size === undefined ? "" : number(p.size)] : [])]),
      }}
      tipAt={a ? [ax + (ax > width / 2 ? -radius(a) : radius(a)), y(a.y)] : undefined}
      onPoint={(px, py) => {
        const near = points.map((p) => Math.hypot(x(p.x) - px, y(p.y) - py) - radius(p));
        const best = Math.min(...near);
        return best <= REACH ? near.indexOf(best) : null;
      }}>
      <svg width={width} height={height} aria-hidden="true">
        {grid !== false && xTicks.map((t) => <line key={t} className="chart__grid" x1={x(t)} x2={x(t)} y1={y0} y2={y1} />)}
        <Axes box={box} ticks={yTicks} scale={y} format={axisFormatter} labels={xLabels} pos={(i) => x(xTicks[i])} font={font} xAxis={xAxis} yAxis={yAxis} grid={grid} />
        <Annotations placed={placed} box={box} chart={chart} />
        {yLabel && <text className="chart__tick" x={0} y={0} dominantBaseline="hanging">{yLabel}</text>}
        {xLabel && <text className="chart__tick" x={(x0 + x1) / 2} y={height} textAnchor="middle">{xLabel}</text>}
        <g className="chart__reveal">
          {/* Largest first, so small points stay visible on top of big bubbles. */}
          {[...points].sort((p, q) => radius(q) - radius(p)).map((p, i) => (
            <circle key={i} className={bubbles ? "chart__point scatter__bubble" : "chart__point"} cx={x(p.x)} cy={y(p.y)} r={radius(p)} fill={colors[p.si]} />
          ))}
        </g>
        {/* A nested svg clips the lines to the plot. */}
        <svg x={x0} y={y0} width={Math.max(0, x1 - x0)} height={Math.max(0, y1 - y0)}>
          {trends.map((t, i) => t && !hidden.includes(String(i)) && (
            <line key={i} className="chart__line scatter__trend" x1={x(t.ends[0][0]) - x0} y1={y(t.ends[0][1]) - y0} x2={x(t.ends[1][0]) - x0} y2={y(t.ends[1][1]) - y0} stroke={colors[i]} />
          ))}
        </svg>
        {a && <circle className="chart__point scatter__active" cx={ax} cy={y(a.y)} r={radius(a)} fill={colors[a.si]} />}
      </svg>
      <AnnotationMarkers placed={placed} box={box} chart={chart} />
    </ChartFrame>
  );
}
