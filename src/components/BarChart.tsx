"use client";

import { AnnotationMarkers, Annotations, Axes, BAR_MAX, barPath, ChartFrame, GAP, highlighted, HighlightPill, niceTicks, pillRoom, plotBox, seriesColor, useChart, value, type AxisProps, type ChartProps } from "./chart";
import { annotatedValues, annotationBox, categoryIndex, placeAnnotations } from "./chartAnnotations";
import { cx } from "./cx";
import { useLabels, useNumberFormat } from "./Locale";

export type BarChartProps = ChartProps & AxisProps & {
  /** vertical: columns rising from the bottom. horizontal: bars from the left, categories down the side. */
  orientation?: "vertical" | "horizontal";
  /** Stack the series in one bar per category instead of side by side. */
  stacked?: boolean;
  /** Widen the bars to fill each category's space, leaving a gap between categories, instead of capping them at 24px. */
  fill?: boolean;
};

/** Bars per category for one or more series, side by side or stacked, vertical or horizontal. Plain SVG that fills its container's width. */
export function BarChart(props: BarChartProps) {
  const t = useLabels();
  const number = useNumberFormat();
  const { data, index, series, formatter = number, axisFormatter = formatter, orientation = "vertical", stacked, fill, className } = props;
  const horizontal = orientation === "horizontal";
  const chart = useChart(data.length);
  const tops = data.map((d) => (stacked ? series.reduce((a, s) => a + value(d, s.key), 0) : Math.max(0, ...series.map((s) => value(d, s.key)))));
  const ticks = niceTicks(Math.max(0, ...tops, ...annotatedValues(props.annotations, "y")));
  const labels = data.map((d) => String(d[index]));
  const pill = horizontal ? 0 : pillRoom(props, chart.font);
  const box = annotationBox(plotBox(chart, ticks.map(axisFormatter), labels, horizontal, false, props), props.annotations, chart.markers, { ...chart, horizontal, pill });
  const h = highlighted(props);
  const { x0, x1, y0, y1 } = box;
  const top = ticks[ticks.length - 1];
  // Value axis runs up (vertical) or right (horizontal); categories split the other axis into bands.
  const scale = (v: number) => (horizontal ? x0 + (v / top) * (x1 - x0) : y1 - (v / top) * (y1 - y0));
  const len = (v: number) => (v / top) * (horizontal ? x1 - x0 : y1 - y0);
  const bandStart = horizontal ? y0 : x0;
  const band = ((horizontal ? y1 - y0 : x1 - x0) || 1) / Math.max(1, data.length);
  const k = stacked ? 1 : series.length;
  const bar = Math.max(1, Math.min(fill ? Infinity : BAR_MAX, (band * 0.7 - GAP * (k - 1)) / k));
  const group = k * bar + GAP * (k - 1);
  const mid = (i: number) => bandStart + band * (i + 0.5);

  // Lines cross the middle of a category; bands cover whole ones, from the start of the first to the end of the last.
  const placed = placeAnnotations(props.annotations, box, (v, side) => {
    const i = categoryIndex(labels, v);
    return mid(Number.isInteger(i) ? i + side / 2 : i);
  }, scale, horizontal);

  const a = chart.active;
  const tipAt: [number, number] | undefined = a ? (horizontal ? [x1, mid(a.i)] : [mid(a.i) + (mid(a.i) > chart.width / 2 ? -group / 2 : group / 2), a.y ?? (y0 + y1) / 2]) : undefined;

  return (
    <ChartFrame chart={chart} props={props} name={stacked ? t.stackedBarChart : t.barChart} className={cx(horizontal && "chart--horizontal", className)} tipAt={tipAt}
      onPoint={(x, y) => { const i = Math.floor(((horizontal ? y : x) - bandStart) / band); return i >= 0 && i < data.length ? i : null; }}>
      <svg width={chart.width} height={chart.height} aria-hidden="true">
        {a && (horizontal
          ? <rect className="chart__band" x={x0} y={bandStart + band * a.i} width={x1 - x0} height={band} />
          : <rect className="chart__band" x={bandStart + band * a.i} y={y0} width={band} height={y1 - y0} />)}
        <Axes box={box} ticks={ticks} scale={scale} format={axisFormatter} labels={labels} pos={mid} horizontal={horizontal} font={chart.font} xAxis={props.xAxis} yAxis={props.yAxis} grid={props.grid} />
        <Annotations placed={placed} box={box} pill={pill} chart={chart} />
        <g className={horizontal ? "chart__grow-x" : "chart__grow-y"} style={{ transformOrigin: horizontal ? `${x0}px 0` : `0 ${y1}px` }}>
          {data.map((d, i) => {
            let acc = 0;
            const last = stacked ? series.findLastIndex((s) => value(d, s.key) > 0) : -1;
            return series.map((s, j) => {
              const v = value(d, s.key);
              if (v <= 0) return null;
              const across = mid(i) - group / 2 + (stacked ? 0 : j * (bar + GAP));
              // Stacked segments start one gap past the previous one, so the surface shows between them.
              const from = len(acc) + (stacked && acc > 0 ? GAP : 0);
              const size = Math.max(0, len(acc + v) - from);
              if (stacked) acc += v;
              const along = horizontal ? x0 + from : y1 - from - size;
              const p = horizontal ? barPath(along, across, size, bar, true, !stacked || j === last) : barPath(across, along, bar, size, false, !stacked || j === last);
              return <path key={s.key} d={p} fill={seriesColor(s, j)} />;
            });
          })}
        </g>
      </svg>
      {h && <HighlightPill label={h.label} horizontal={horizontal} at={horizontal ? [scale(tops[h.i]) + 6, mid(h.i)] : [mid(h.i), scale(tops[h.i]) - 6]} />}
      <AnnotationMarkers placed={placed} box={box} pill={pill} chart={chart} />
    </ChartFrame>
  );
}
