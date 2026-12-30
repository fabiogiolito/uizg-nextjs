"use client";

import { useId, useLayoutEffect, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx";
import { Badge } from "./Badge";
import { annotatedValues, annotationBox, annotationColor, categoryIndex, describeAnnotations, placeAnnotations, textWidth, type ChartAnnotation, type MarkerSize, type PlacedAnnotation } from "./chartAnnotations";
import { describeTrend } from "./describeTrend";
import type { Labels } from "./labels";
import { useLabels, useNumberFormat } from "./Locale";
import { Text } from "./Text";

/* Shared pieces of BarChart, LineChart, AreaChart, DonutChart, FunnelChart and ScatterChart: props, scales, axes, the frame with legend, tooltip and data table. */

export type ChartSeries = { key: string; label: string; color?: string };
export type ChartDatum = Record<string, string | number>;
/** One category picked out: by position in data, or by its index field (e.g. "18:00"), with an optional pill above it. */
export type ChartHighlight = { at: number | string; label?: string };

export type ChartProps = {
  /** One object per category (a month, a region), holding the index field and one number per series. */
  data: ChartDatum[];
  /** Field of each datum that names its category, shown on the axis and in the tooltip. */
  index: string;
  series: ChartSeries[];
  /** Formats values: in the data table, the summary, the legend and on the chart, and on the axis and in the tooltip unless they have their own. */
  formatter?: (value: number) => string;
  /** Formats values in the tooltip and its screen reader announcement, e.g. with cents. Defaults to formatter. */
  tooltipFormatter?: (value: number) => string;
  /** Legend below the plot, at the bottom left. Defaults to on for two or more series. */
  legend?: boolean;
  /** Visually hidden table of every value, for screen readers. */
  table?: boolean;
  /** Heading above the chart. Also its accessible name, in place of label. */
  title?: ReactNode;
  /** Muted line under the title. */
  description?: ReactNode;
  /** Any content at the top right, on the title row: a headline figure, a status word, actions. */
  trailing?: ReactNode;
  /** Accessible name when there's no title. Defaults to a summary of each series. */
  label?: string;
  /** Picks out one category with a small pill label above it. A number or string is shorthand for { at }. */
  highlight?: number | string | ChartHighlight;
  /** Plot height in px or any CSS length. Defaults to --chart-height. */
  height?: number | string;
  className?: string;
};

/** For charts with axes. xAxis, yAxis and grid default to true; false hides them. */
export type AxisProps = {
  /** Labels along the bottom. Off gives their room to the plot; "ends" shows only the first and last. */
  xAxis?: boolean | "ends";
  /** Labels up the side. Off gives their room to the plot. */
  yAxis?: boolean;
  /** Formats the labels of the value axis, e.g. "1000 €" next to a tooltip with "1000,00 €". Defaults to formatter. */
  axisFormatter?: (value: number) => string;
  /** Gridlines at each value tick. */
  grid?: boolean;
  /** Lines and shaded bands on either axis, like a target, a launch or a period, each with an optional label or marker. */
  annotations?: ChartAnnotation[];
};

export const BAR_MAX = 24;
export const GAP = 2;
const PAD = 8;

/** Series color: its own, else the next palette token. Past the 8 palette slots it falls back to a neutral rather than repeating a hue. */
export const seriesColor = (s: ChartSeries, i: number) => s.color ?? `var(--chart-${i + 1}, var(--color-text-subtle))`;
export const value = (d: ChartDatum, key: string) => {
  const n = Number(d[key]);
  return Number.isFinite(n) ? n : 0;
};
/** The highlighted index and label, or null when there's none or it matches no category. */
export function highlighted({ highlight, data, index }: ChartProps) {
  if (highlight === undefined) return null;
  const h = typeof highlight === "object" ? highlight : { at: highlight };
  const i = typeof h.at === "number" ? h.at : data.findIndex((d) => String(d[index]) === h.at);
  return i >= 0 && i < data.length ? { i, label: h.label } : null;
}
/** Room above the plot for the highlight pill. */
export const pillRoom = (props: ChartProps, font: number) => (highlighted(props)?.label ? font * 2 : 0);

/** Annotation bands and lines, drawn behind the data, with each label above the plot or to its right. */
export function Annotations({ placed, box, pill = 0, chart: { width, font } }: { placed: PlacedAnnotation[]; box: Box; pill?: number; chart: ChartState }) {
  const id = useId();
  const { x0, x1, y0, y1 } = box;
  // Upright lines run on through the highlight's room, up to their label or marker.
  const top = y0 - pill;
  return (
    <g className="chart__annotations" aria-hidden="true">
      {[...placed].sort((a, b) => Number(b.band) - Number(a.band)).map(({ annotation: { label, color, fade, marker }, i, upright, band, from, to, dashed }) => {
        const mid = (from + to) / 2;
        const half = label ? textWidth(label, font) / 2 : 0;
        const stop = (offset: number, opacity: number) => <stop offset={offset} stopColor="var(--chart-annotation-color)" stopOpacity={opacity} />;
        return (
          <g key={i} style={color ? { "--chart-annotation-color": annotationColor(color) } as CSSProperties : undefined}>
            {band && fade && (
              <linearGradient id={`${id}-${i}`} gradientUnits="userSpaceOnUse" x1={upright ? from : 0} x2={upright ? to : 0} y1={upright ? 0 : from} y2={upright ? 0 : to}>
                {fade !== "end" && <>{stop(0, 0)}{stop(0.3, 1)}</>}
                {fade !== "start" && <>{stop(0.7, 1)}{stop(1, 0)}</>}
              </linearGradient>
            )}
            {band
              ? <rect className="chart__annotation-band" x={upright ? from : x0} y={upright ? y0 : Math.min(from, to)} width={Math.max(0, upright ? to - from : x1 - x0)} height={Math.max(0, upright ? y1 - y0 : Math.abs(to - from))} fill={fade ? `url(#${id}-${i})` : "var(--chart-annotation-color)"} />
              : <line className={cx("chart__annotation-line", dashed && "chart__annotation-line--dashed")} x1={upright ? from : x0} x2={upright ? from : x1} y1={upright ? top : from} y2={upright ? y1 : from} />}
            {label && !marker && (upright
              ? <text className="chart__tick" x={Math.max(half, Math.min(width - half, mid))} y={top - PAD / 2} textAnchor="middle">{label}</text>
              : <text className="chart__tick" x={x1 + PAD} y={mid} dominantBaseline="middle">{label}</text>)}
          </g>
        );
      })}
    </g>
  );
}

/** Annotation markers, in front of the data: on top of upright lines, at the right end of the others. */
export function AnnotationMarkers({ placed, box, pill = 0, chart }: { placed: PlacedAnnotation[]; box: Box; pill?: number; chart: ChartState }) {
  return placed.map((p) => p.annotation.marker ? <AnnotationMarker key={p.i} p={p} box={box} pill={pill} chart={chart} /> : null);
}

function AnnotationMarker({ p: { annotation: { marker, label, color }, i, upright, from, to }, box, pill, chart }: { p: PlacedAnnotation; box: Box; pill: number; chart: ChartState }) {
  const [el, setEl] = useState<HTMLSpanElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const { setMarkers, setActive, width: plotWidth } = chart;
  useLayoutEffect(() => {
    if (!el) return;
    // The plot leaves room for the marker, whatever its size.
    const ro = new ResizeObserver(() => setMarkers((m) => ({ ...m, [i]: { width: el.offsetWidth, height: el.offsetHeight } })));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, i, setMarkers]);
  const { width, height } = chart.markers[i] ?? { width: 0, height: 0 };
  const mid = (from + to) / 2;
  const x = upright ? Math.max(width / 2, Math.min(plotWidth - width / 2, mid)) : box.x1 + width / 2;
  const y = upright ? box.y0 - pill - height / 2 : mid;
  const left = x > plotWidth / 2;
  return (
    <>
      <span ref={setEl} aria-hidden="true" className={cx("chart__marker", !!label && "chart__marker--labelled", !!color && "chart__marker--colored")}
        style={{ left: x, top: y, ...(color ? { "--chart-annotation-color": annotationColor(color) } : {}) } as CSSProperties}
        onPointerEnter={() => { setActive(null); setHovered(true); }} onPointerLeave={() => setHovered(false)} onPointerMove={(e) => e.stopPropagation()}>
        {marker}
      </span>
      {label && hovered && (
        <div aria-hidden="true" className={cx("tooltip__content tooltip__content--visible chart__tooltip", left && "chart__tooltip--left")} style={{ left: x + (left ? -width / 2 : width / 2), top: y }}>{label}</div>
      )}
    </>
  );
}

/** Pill over the highlighted category, at the end of its bar or above its point. */
export function HighlightPill({ label, at, horizontal }: { label?: string; at: [number, number]; horizontal?: boolean }) {
  return label ? <Badge variant="flat" color="primary" className={cx("chart__highlight", horizontal && "chart__highlight--side")} style={{ left: at[0], top: at[1] }} aria-hidden="true">{label}</Badge> : null;
}

/** Round numbers in 1/2/5 steps that cover min (0 by default) to max. */
export function niceTicks(max: number, count = 4, min = 0) {
  if (!(max > min)) return [min, min + 1];
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const r = raw / mag;
  const step = (r > 5 ? 10 : r > 2 ? 5 : r > 1 ? 2 : 1) * mag;
  const first = Math.floor(min / step + 1e-9);
  return Array.from({ length: Math.ceil(max / step - 1e-9) - first + 1 }, (_, i) => +((first + i) * step).toPrecision(12));
}

/** Line through points; curved uses monotone cubic interpolation, which never overshoots the data. */
export function linePath(pts: [number, number][], curved = false) {
  if (!pts.length) return "";
  const n = pts.length;
  const p = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  if (!curved || n < 3) return pts.map(([x, y], i) => `${i ? "L" : "M"}${p(x, y)}`).join(" ");
  const dx = pts.slice(1).map(([x], i) => x - pts[i][0]);
  const m = pts.slice(1).map(([, y], i) => (y - pts[i][1]) / (dx[i] || 1));
  const t = pts.map((_, i) => {
    if (i === 0) return m[0];
    if (i === n - 1) return m[n - 2];
    if (m[i - 1] * m[i] <= 0) return 0;
    return (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  });
  let d = `M${p(...pts[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += ` C${p(x0 + h, y0 + t[i] * h)} ${p(x1 - h, y1 - t[i + 1] * h)} ${p(x1, y1)}`;
  }
  return d;
}

/** A bar from its baseline edge, with a rounded data end when round is set. Vertical bars grow up from y + h, horizontal ones right from x. */
export function barPath(x: number, y: number, w: number, h: number, horizontal: boolean, round: boolean) {
  const r = round ? Math.min(4, horizontal ? h / 2 : w / 2, horizontal ? w : h) : 0;
  return horizontal
    ? `M${x} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x}Z`
    : `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
}

type Size = { width: number; height: number; font: number };

/** Plot box inside the SVG, leaving room for tick and category labels. edge: points sit on the plot edges (lines, areas). */
export function plotBox({ width, height, font }: Size, ticks: string[], labels: string[], horizontal = false, edge = false, { xAxis = true, yAxis = true }: AxisProps = {}) {
  const hideXAxis = !xAxis, hideYAxis = !yAxis;
  // ponytail: label widths are estimated from character count, measure with canvas if a font proves too wide.
  const w = (s: string) => s.length * font * 0.6;
  const tickW = Math.max(0, ...ticks.map(w));
  const catW = Math.min(width / 3, Math.max(0, ...labels.map(w)));
  return {
    // Lines and areas keep a few px at hidden edges so strokes and dots aren't clipped.
    x0: hideYAxis ? (edge ? PAD : 0) : (horizontal ? catW : tickW) + PAD,
    x1: width - (horizontal ? (hideXAxis ? 0 : tickW / 2) : edge ? (hideXAxis ? PAD : Math.max(PAD, w(labels[labels.length - 1] ?? "") / 2)) : PAD),
    y0: font / 2,
    y1: height - (hideXAxis ? (edge ? PAD / 2 : 0) : font + PAD),
  };
}
export type Box = ReturnType<typeof plotBox>;

/** Gridlines with value labels, then category labels. Labels thin out when they would overlap. */
export function Axes({ box, ticks, scale, format, labels, pos, horizontal, font, xAxis, yAxis, grid = true }: { box: Box; ticks: number[]; scale: (v: number) => number; format: (n: number) => string; labels: string[]; pos: (i: number) => number; horizontal?: boolean; font: number } & AxisProps) {
  const { x0, x1, y0, y1 } = box;
  const hideXAxis = xAxis === false, hideYAxis = yAxis === false;
  // Values run along the bottom when horizontal, else up the side; categories take the other axis.
  const hideTicks = horizontal ? hideXAxis : hideYAxis;
  const hideLabels = horizontal ? hideYAxis : hideXAxis;
  const room = horizontal ? (y1 - y0) / (font * 1.4) : (x1 - x0) / (Math.max(...labels.map((l) => l.length), 1) * font * 0.6 + PAD);
  const every = Math.max(1, Math.ceil(labels.length / Math.max(1, room)));
  // "ends": only the first and last label along the bottom, flush with the plot edges.
  const ends = xAxis === "ends";
  const endAnchor = (i: number) => (!ends ? "middle" : i === 0 ? "start" : "end");
  const endX = (i: number, x: number) => (!ends ? x : i === 0 ? x0 : x1);
  // Room for the category labels of a horizontal chart. Half a pixel of slack: x0 is the longest label's width plus PAD, give or take rounding.
  const side = x0 - PAD;
  const fits = (l: string) => textWidth(l, font) <= side + 0.5;
  return (
    <g className="chart__axes" aria-hidden="true">
      {ticks.map((t, k) => {
        const v = scale(t);
        const skip = ends && horizontal && k !== 0 && k !== ticks.length - 1;
        return horizontal ? (
          <g key={t}>
            {grid && <line className="chart__grid" x1={v} x2={v} y1={y0} y2={y1} />}
            {!hideTicks && !skip && <text className="chart__tick" x={endX(k, v)} y={y1 + PAD} textAnchor={endAnchor(k)} dominantBaseline="hanging">{format(t)}</text>}
          </g>
        ) : (
          <g key={t}>
            {grid && <line className="chart__grid" x1={x0} x2={x1} y1={v} y2={v} />}
            {!hideTicks && <text className="chart__tick" x={x0 - PAD} y={v} textAnchor="end" dominantBaseline="middle">{format(t)}</text>}
          </g>
        );
      })}
      {!hideLabels && labels.map((l, i) => (horizontal
        ? (i % every ? null : fits(l) ? <text key={i} className="chart__tick" x={side} y={pos(i)} textAnchor="end" dominantBaseline="middle">{l}</text>
          // The width is an estimate, so the browser decides whether to cut the name.
          : <foreignObject key={i} x={0} y={pos(i) - font * 0.7} width={Math.max(0, side)} height={font * 1.4}><div dir="auto" className="chart__tick-label" style={{ lineHeight: `${font * 1.4}px` }}>{l}</div></foreignObject>)
        : (ends ? i !== 0 && i !== labels.length - 1 : i % every) ? null
        : <text key={i} className="chart__tick" x={endX(i, pos(i))} y={y1 + PAD} textAnchor={endAnchor(i)} dominantBaseline="hanging">{l}</text>))}
    </g>
  );
}

/** Size of the plot element plus the active (hovered or focused) index, with keyboard navigation. */
export function useChart(count: number) {
  // A state callback ref, so the observer attaches whenever the plot element mounts.
  const [el, setPlot] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0, font: 12 });
  const [active, setActive] = useState<{ i: number; y?: number } | null>(null);
  const [focused, setFocused] = useState(false);
  // Measured sizes of the annotation markers, by position in annotations.
  const [markers, setMarkers] = useState<Record<number, MarkerSize>>({});
  useLayoutEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ width: e.contentRect.width, height: e.contentRect.height, font: parseFloat(getComputedStyle(el).fontSize) || 12 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  const onKeyDown = (e: KeyboardEvent) => {
    const i = active?.i ?? -1;
    const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: count - 1 }[e.key];
    if (e.key === "Escape") setActive(null);
    else if (next !== undefined && count) {
      e.preventDefault();
      setActive({ i: Math.max(0, Math.min(count - 1, next < 0 ? count - 1 : next)) });
    }
  };
  return {
    setPlot, ...size, active, setActive, focused, markers, setMarkers,
    plotProps: {
      tabIndex: 0,
      onKeyDown,
      onPointerLeave: () => setActive(null),
      onFocus: (e: FocusEvent<HTMLElement>) => { setFocused(true); if (e.target.matches(":focus-visible")) setActive((a) => a ?? (count ? { i: 0 } : null)); },
      onBlur: () => { setFocused(false); setActive(null); },
    },
  };
}
export type ChartState = ReturnType<typeof useChart>;

type TipRow = { label: string; value: string; color: string };

/** One sentence per series for the accessible name, e.g. "Revenue: up from $12K to $30K, low $11K, high $30K". */
function summarize(name: string, props: ChartProps & AxisProps, formatter: (n: number) => string, t: Labels) {
  const { data, index, series } = props;
  const range = data.length ? `, ${t.range(String(data[0][index]), String(data[data.length - 1][index]))}` : "";
  const h = highlighted(props);
  const names = data.map((d) => String(d[index]));
  // Positions between two categories, or past the ends, read as the nearest one.
  const xName = (x: number | string) => names[Math.max(0, Math.min(names.length - 1, Math.round(categoryIndex(names, x))))] ?? null;
  const extra = [...describeAnnotations(props.annotations, xName, formatter, t), ...(h ? [t.highlighted(String(data[h.i][index]), h.label)] : [])];
  return `${name}${range}. ${series.map((s) => `${s.label}: ${describeTrend(data.map((d) => value(d, s.key)), formatter, t).replace(/^\w/, (c) => c.toLowerCase())}`).join(". ")}${extra.map((e) => `. ${e}`).join("")}`;
}

/** Title and description with the trailing slot at the end. Their ids are `${id}-title` and `${id}-desc`, to name the chart with. */
export function ChartHeader({ id, title, description, trailing }: { id: string } & Pick<ChartProps, "title" | "description" | "trailing">) {
  if (!title && !description && !trailing) return null;
  return (
    <div className="chart__header">
      <div className="chart__heading">
        {title && <Text as="div" id={`${id}-title`} weight="medium">{title}</Text>}
        {description && <Text as="div" id={`${id}-desc`} size="sm" tone="muted">{description}</Text>}
      </div>
      {trailing && <div className="chart__trailing">{trailing}</div>}
    </div>
  );
}

/**
 * Legend, the focusable plot with its tooltip, and the hidden data table. The plot is one image to
 * assistive tech; arrow keys step through categories and the tooltip text is announced.
 */
export function ChartFrame({ chart, props, name, tipAt, tip, summary, onPoint, legendSide, legendValues, hiddenSeries, onToggleSeries, tableData, footer, className, children }: {
  chart: ChartState; props: ChartProps & AxisProps; name: string;
  /** right: the plot on the left and the legend stacked beside it, with legendValues next to each item. */
  legendSide?: "bottom" | "right";
  legendValues?: string[];
  /** Makes each legend item a button that shows or hides its series; hiddenSeries holds the keys that are off. */
  onToggleSeries?: (key: string) => void;
  hiddenSeries?: string[];
  /** Data table for charts whose data isn't one row per category; the first cell of each row names it. */
  tableData?: { head: string[]; rows: string[][] };
  /** Where the tooltip points at for the active index. */
  tipAt?: [number, number];
  /** Tooltip content; defaults to the active category with every series. */
  tip?: { title: string; rows: TipRow[] };
  summary?: string;
  /** Maps a pointer position inside the plot to an index. */
  onPoint: (x: number, y: number) => number | null;
  /** Content under the plot and legend, such as a Heatmap's Less / More scale. */
  footer?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const t = useLabels();
  const number = useNumberFormat();
  const { data, index, series, formatter = number, tooltipFormatter = formatter, legend = series.length > 1, table = true, label, height, title, description, trailing } = props;
  const id = useId();
  const { setPlot, plotProps, setActive, active, width, height: plotHeight, focused } = chart;
  const d = active ? data[active.i] : undefined;
  const content = tip ?? (d && { title: String(d[index]), rows: series.map((s, i) => ({ label: s.label, value: tooltipFormatter(value(d, s.key)), color: seriesColor(s, i) })) });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - r.top;
    const i = onPoint(e.clientX - r.left, y);
    setActive(i === null ? null : { i, y });
  };
  const left = tipAt ? tipAt[0] > width / 2 : false;
  const cells = tableData ?? { head: [index, ...series.map((s) => s.label)], rows: data.map((row) => [String(row[index] ?? ""), ...series.map((s) => formatter(value(row, s.key)))]) };
  const summaryText = summary ?? summarize(name, props, formatter, t);
  // With a title, the title names the plot and the description and series summary describe it.
  const a11y = title
    ? { "aria-labelledby": `${id}-title`, "aria-describedby": cx(!!description && `${id}-desc`, `${id}-summary`) }
    : { "aria-label": label ?? summaryText };
  return (
    <div className={cx("chart", className)}>
      <ChartHeader id={id} title={title} description={description} trailing={trailing} />
      <div className={cx("chart__body", legendSide === "right" && "chart__body--side")}>
      <div ref={setPlot} role="img" {...a11y} className="chart__plot" style={{ height }} onPointerMove={move} {...plotProps}>
        {width > 0 && children}
        {content && tipAt && (
          <div className={cx("tooltip__content tooltip__content--visible chart__tooltip", left && "chart__tooltip--left")} style={{ left: tipAt[0], top: Math.max(0, Math.min(plotHeight, tipAt[1])) }}>
            <div className="chart__tooltip-title">{content.title}</div>
            {content.rows.map((r) => (
              <div key={r.label} className="chart__tooltip-row"><span className="chart__key chart__key--line" style={{ background: r.color }} /><strong>{r.value}</strong><span>{r.label}</span></div>
            ))}
          </div>
        )}
      </div>
      {legend && (
        <ul className="chart__legend">
          {series.map((s, i) => onToggleSeries ? (
            <li key={s.key}><button type="button" className="chart__legend-toggle" aria-pressed={!hiddenSeries?.includes(s.key)} onClick={() => onToggleSeries(s.key)}><span className="chart__key" style={{ background: seriesColor(s, i) }} />{s.label}</button></li>
          ) : (
            <li key={s.key}><span className="chart__key" style={{ background: seriesColor(s, i) }} />{s.label}{legendSide === "right" && legendValues && <span className="chart__legend-value">{legendValues[i]}</span>}</li>
          ))}
        </ul>
      )}
      {footer}
      </div>
      {title && <span id={`${id}-summary`} className="visually-hidden">{summaryText}</span>}
      {/* Announces the tooltip while stepping through with the keyboard. */}
      <div className="visually-hidden" aria-live="polite">{focused && content ? `${content.title}: ${content.rows.map((r) => `${r.label} ${r.value}`).join(", ")}` : ""}</div>
      {table && (
        <table className="visually-hidden">
          <caption>{name}</caption>
          <thead><tr>{cells.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
          <tbody>{cells.rows.map(([head, ...row], r) => <tr key={r}><th scope="row">{head}</th>{row.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

/** Shared body of LineChart and AreaChart: one point per category on a shared x axis, with a crosshair on hover. */
export function TrendChart({ props, name, area, stacked, curved, points }: { props: ChartProps & AxisProps; name: string; area?: boolean; stacked?: boolean; curved?: boolean; points?: boolean }) {
  const number = useNumberFormat();
  const { data, index, series, formatter = number, axisFormatter = formatter, className } = props;
  const chart = useChart(data.length);
  // Stacked areas sit on the running total of the series below them.
  const base = data.map(() => 0);
  const layers = series.map((s) => data.map((d, i) => {
    const lo = stacked ? base[i] : 0;
    const hi = lo + value(d, s.key);
    if (stacked) base[i] = hi;
    return [lo, hi] as const;
  }));
  const ticks = niceTicks(Math.max(0, ...layers.flat().map(([, hi]) => hi), ...annotatedValues(props.annotations, "y")));
  const labels = data.map((d) => String(d[index]));
  const pill = pillRoom(props, chart.font);
  const box = annotationBox(plotBox(chart, ticks.map(axisFormatter), labels, false, true, props), props.annotations, chart.markers, { ...chart, pill });
  const h = highlighted(props);
  const hTop = h ? Math.max(...layers.map((pts) => pts[h.i][1])) : 0;
  const { x0, x1, y0, y1 } = box;
  const top = ticks[ticks.length - 1];
  const step = data.length > 1 ? (x1 - x0) / (data.length - 1) : 0;
  const x = (i: number) => (data.length > 1 ? x0 + i * step : (x0 + x1) / 2);
  const y = (v: number) => y1 - (v / top) * (y1 - y0);
  const placed = placeAnnotations(props.annotations, box, (v) => x(categoryIndex(labels, v)), y);
  const a = chart.active;
  return (
    <ChartFrame chart={chart} props={props} name={name} className={className}
      tipAt={a ? [x(a.i), a.y ?? (y0 + y1) / 2] : undefined}
      onPoint={(px) => (data.length ? Math.max(0, Math.min(data.length - 1, Math.round(step ? (px - x0) / step : 0))) : null)}>
      <svg width={chart.width} height={chart.height} aria-hidden="true">
        <Axes box={box} ticks={ticks} scale={y} format={axisFormatter} labels={labels} pos={x} font={chart.font} xAxis={props.xAxis} yAxis={props.yAxis} grid={props.grid} />
        <Annotations placed={placed} box={box} pill={pill} chart={chart} />
        {a && <line className="chart__crosshair" x1={x(a.i)} x2={x(a.i)} y1={y0} y2={y1} />}
        <g className="chart__reveal">
          {layers.map((pts, j) => {
            const color = seriesColor(series[j], j);
            const upper = linePath(pts.map(([, hi], i): [number, number] => [x(i), y(hi)]), curved);
            const lower = linePath(pts.map(([lo], i): [number, number] => [x(i), y(lo)]).reverse(), curved).replace(/^M/, "L");
            return (
              <g key={series[j].key}>
                {area && <path className="chart__area" d={`${upper} ${lower} Z`} fill={color} />}
                <path className="chart__line" d={upper} stroke={color} />
              </g>
            );
          })}
        </g>
        {layers.map((pts, j) => pts.map(([, hi], i) => ((points || a?.i === i || h?.i === i) ? <circle key={`${j}-${i}`} className="chart__point" cx={x(i)} cy={y(hi)} r={4} fill={seriesColor(series[j], j)} /> : null)))}
      </svg>
      {h && <HighlightPill label={h.label} at={[x(h.i), y(hTop) - 8]} />}
      <AnnotationMarkers placed={placed} box={box} pill={pill} chart={chart} />
    </ChartFrame>
  );
}
